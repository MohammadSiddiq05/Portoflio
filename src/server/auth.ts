import { cookies } from "next/headers";
import { timingSafeEqual, randomBytes, scrypt } from "node:crypto";
import { TOTP } from "otpauth";
import { db } from "./db";
import { check, hash } from "./http";
export const configured = () =>
  !!(
    process.env.DATABASE_URL &&
    /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(
      process.env.ADMIN_PASSWORD_HASH || "",
    ) &&
    /^[A-Z2-7]{32,128}$/.test(process.env.ADMIN_TOTP_SECRET || "")
  );
const name =
  process.env.NODE_ENV === "production" ? "__Host-portfolio" : "portfolio";
export async function session() {
  const token = (await cookies()).get(name)?.value;
  if (!token || !configured()) return null;
  const digest = hash(token);
  return (
    await db()`select 1 from admin_session where digest=${digest} and expires>now()`
  ).length
    ? digest
    : null;
}
export async function login(password: string, otp: string) {
  const [salt, key] = process.env.ADMIN_PASSWORD_HASH!.split(":");
  const derived = await new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 65536, maxmem: 128 * 1024 * 1024 },
      (e, b) => (e ? reject(e) : resolve(b)),
    ),
  );
  const totp = new TOTP({ secret: process.env.ADMIN_TOTP_SECRET! });
  const timestamp = Date.now();
  const offset = totp.validate({ token: otp, window: 1, timestamp });
  check(
    timingSafeEqual(derived, Buffer.from(key, "hex")) && offset !== null,
    401,
    "Invalid sign-in",
  );
  const token = randomBytes(32).toString("base64url");
  await db().begin(async (sql) => {
    await sql`delete from admin_session where expires<now()`;
    const added =
      await sql`insert into admin_session values(${hash(token)},now()+interval '4 hours',${Math.floor(timestamp / 30000) + offset}) on conflict do nothing returning step`;
    check(added.length, 401, "Wait for the next code");
    await sql`insert into audit(action) values('login')`;
  });
  (await cookies()).set(name, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 14400,
  });
}
export async function logout(digest: string) {
  await db()`delete from admin_session where digest=${digest}`;
  (await cookies()).set(name, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
