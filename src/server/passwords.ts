import { createHash, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import bcrypt from "bcryptjs";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  if (hash.startsWith("scrypt$")) {
    const [, salt, stored] = hash.split("$");
    const next = scryptSync(password, salt, 64).toString("hex");
    const a = Buffer.from(stored, "hex");
    const b = Buffer.from(next, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  }
  return bcrypt.compare(password, hash);
}

export function newToken() {
  return randomBytes(32).toString("hex");
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
