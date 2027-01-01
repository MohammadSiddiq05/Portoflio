import { randomBytes, scryptSync } from "node:crypto";
import { Secret } from "otpauth";
import { writeFile } from "node:fs/promises";
const password = randomBytes(24).toString("base64url");
const salt = randomBytes(16).toString("hex");
const key = scryptSync(password, salt, 64, {
  N: 65536,
  maxmem: 128 * 1024 * 1024,
}).toString("hex");
const otp = new Secret().base32;
await writeFile(
  ".env.admin-local",
  [
    "ADMIN_PASSWORD_HASH=" + salt + ":" + key,
    "ADMIN_TOTP_SECRET=" + otp,
    "# One-time setup password: " + password,
  ].join("\n"),
  { flag: "wx", mode: 0o600 },
);
console.log(
  "Created .env.admin-local. Transfer password and TOTP to secure storage, deploy only the two variables, then remove this local setup file.",
);
