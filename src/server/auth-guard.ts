export const SESSION_COOKIE = "hub_session";

const PRACTITIONER_PREFIXES = [
  "/my-profile",
  "/create-profile",
  "/account",
  "/my-applications",
];

export type SessionAccess = {
  token: string;
  role: string;
  exp: number;
};

export function homeForRole(role: string) {
  return role === "admin" ? "/admin" : "/my-profile";
}

export function authorizeRequest(
  pathname: string,
  access: Pick<SessionAccess, "role"> | null,
): { allow: true } | { allow: false; redirect: string } {
  const adminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const practitionerRoute = PRACTITIONER_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (!adminRoute && !practitionerRoute) return { allow: true };
  if (!access) return { allow: false, redirect: "/login" };
  if (adminRoute && access.role !== "admin") return { allow: false, redirect: "/my-profile" };
  return { allow: true };
}

export async function sealAccess(access: SessionAccess, secret = process.env.SESSION_SECRET) {
  if (!secret) throw new Error("SESSION_SECRET is not set");
  const payload = encodeJson(access);
  const signature = await sign(secret, payload);
  return `${payload}.${signature}`;
}

export async function openAccess(sealed: string | undefined, secret = process.env.SESSION_SECRET): Promise<SessionAccess | null> {
  if (!sealed || !secret) return null;
  const splitAt = sealed.lastIndexOf(".");
  if (splitAt <= 0) return null;
  const payload = sealed.slice(0, splitAt);
  const signature = sealed.slice(splitAt + 1);
  const expected = await sign(secret, payload);
  if (!safeEqual(signature, expected)) return null;
  const parsed = decodeJson(payload);
  if (!isAccess(parsed) || parsed.exp <= Date.now()) return null;
  return parsed;
}

function isAccess(value: unknown): value is SessionAccess {
  if (!value || typeof value !== "object") return false;
  const record = value as SessionAccess;
  return typeof record.token === "string" && record.token.length > 0 && typeof record.role === "string" && typeof record.exp === "number";
}

const encoder = new TextEncoder();

async function sign(secret: string, payload: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return bytesToBase64Url(new Uint8Array(signature));
}

function encodeJson(value: SessionAccess) {
  return bytesToBase64Url(encoder.encode(JSON.stringify(value)));
}

function decodeJson(value: string): unknown {
  const padded = value.replaceAll("-", "+").replaceAll("_", "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function safeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return diff === 0;
}
