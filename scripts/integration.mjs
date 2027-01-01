import EmbeddedPostgres from "embedded-postgres";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { createServer } from "node:net";
import { randomBytes, scryptSync } from "node:crypto";
import { mkdtempDisposable } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { TOTP, Secret } from "otpauth";
import assert from "node:assert/strict";
const password = randomBytes(18).toString("hex");
async function freePort() {
  const socket = createServer();
  await new Promise((resolve, reject) =>
    socket.once("error", reject).listen(0, "127.0.0.1", resolve),
  );
  const { port } = socket.address();
  await new Promise((resolve) => socket.close(resolve));
  return port;
}
const postgresPort = await freePort();
const webPort = await freePort();
const temp = await mkdtempDisposable(join(tmpdir(), "portfolio-test-"));
const databaseDir = temp.path;
const pg = new EmbeddedPostgres({
  databaseDir,
  port: postgresPort,
  user: "postgres",
  password,
  persistent: true,
  onLog: () => {},
});
const secret = new Secret();
const salt = randomBytes(16).toString("hex");
const base = "http://127.0.0.1:" + webPort;
const env = {
  ...process.env,
  MIGRATION_URL: "",
  DATABASE_URL:
    "postgres://postgres:" +
    password +
    "@127.0.0.1:" +
    postgresPort +
    "/postgres",
  ADMIN_TOTP_SECRET: secret.base32,
  ADMIN_PASSWORD_HASH:
    salt +
    ":" +
    scryptSync(password, salt, 64, {
      N: 65536,
      maxmem: 128 * 1024 * 1024,
    }).toString("hex"),
  SITE_URL: base,
  AI_ENABLED: "false",
  NEXT_PUBLIC_CONTACT: "false",
};
let server;
await pg.initialise();
const windows = process.platform === "win32";
const control = (...args) =>
  execFileSync(
    join(
      process.cwd(),
      "node_modules/@embedded-postgres/windows-x64/native/bin/pg_ctl.exe",
    ),
    ["-D", databaseDir, "-w", "-t", "25", ...args],
    { windowsHide: true, stdio: "inherit" },
  );
if (windows)
  control(
    "start",
    "-l",
    join(databaseDir, "test.log"),
    "-o",
    "-h 127.0.0.1 -p " + postgresPort,
  );
else await pg.start();
try {
  execFileSync(process.execPath, ["scripts/migrate.mjs"], {
    env,
    stdio: "inherit",
  });
  server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(webPort),
    ],
    { env, stdio: "inherit" },
  );
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base + "/api/health")).ok) break;
    } catch {}
    await delay(500);
  }
  let cookie = "";
  async function api(method, status, data, path = "/api/admin", origin = base) {
    const res = await fetch(base + path, {
      method,
      headers: { cookie, origin, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const obj = await res.json();
    assert.equal(res.status, status, method + path + " " + obj.error);
    if (res.headers.get("set-cookie"))
      cookie = res.headers.get("set-cookie").split(";")[0];
    return obj;
  }
  await api("GET", 401);
  await api("PUT", 403, {}, "/api/admin", "https://example.org");
  await api("POST", 400, {});
  await api("POST", 404, {}, "/api/ask");
  await api("POST", 503, {}, "/api/contact");
  const otp = new TOTP({ secret }).generate();
  await api("POST", 200, { password, otp });
  await api("POST", 401, { password, otp });
  const original = await api("GET", 200);
  const { content } = original;
  const invalid = await fetch(base + "/api/admin/upload", {
    method: "POST",
    headers: { cookie, origin: base, "Content-Type": "image/png" },
    body: "invalid",
  });
  assert.equal(invalid.status, 400);
  const media = await fetch(base + "/api/admin/upload", {
    method: "POST",
    headers: { cookie, origin: base, "Content-Type": "image/png" },
    body: await readFile("public/projects/webtracker.png"),
  });
  assert.equal(media.status, 201);
  const { url } = await media.json();
  const file = await fetch(base + url);
  assert.equal(file.headers.get("content-type"), "image/webp");
  const stored = await sharp(Buffer.from(await file.arrayBuffer())).metadata();
  const source = await sharp("public/projects/webtracker.png").metadata();
  assert.equal(stored.format, "webp");
  assert.equal(stored.width, source.width);
  assert.equal(stored.height, source.height);
  console.log("Retrieved WebP", stored.width, stored.height);
  content.projects[1].image = url;
  await api("PUT", 400, { version: 0, content: {} });
  content.posts.push({
    title: "Integration test",
    slug: "local-test",
    topic: "Test",
    body: "Local only",
    published: false,
  });
  await api("PUT", 200, { version: 0, content });
  await api("PUT", 409, { version: 0, content });
  assert.equal((await api("GET", 200)).content.projects[1].image, url);
  assert.equal((await api("GET", 200)).content.posts.length, 1);
  content.posts[0].published = true;
  await api("PUT", 200, { version: 1, content });
  assert.equal((await api("GET", 200)).content.posts[0].published, true);
  content.posts = [];
  await api("PUT", 200, { version: 2, content });
  assert.equal((await api("GET", 200)).content.posts.length, 0);
  await api("DELETE", 200);
  await api("GET", 401);
  await api("POST", 401, {}, "/api/admin/upload");
  console.log(
    "Postgres, sign-in, CSRF, validation, CRUD, revision conflict, logout and disabled integrations passed",
  );
} finally {
  server?.kill();
  if (windows) control("stop", "-m", "fast");
  else await pg.stop();
  await temp.remove();
}
