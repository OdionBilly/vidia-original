import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { openAccess, sealAccess, SESSION_COOKIE } from "./auth-guard";
import { db } from "./db";
import { sessions, users, type User } from "./db/schema";

const MARKET = "hub_market";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export async function setSessionCookie(token: string, role: string) {
  const jar = await cookies();
  const sealed = await sealAccess({ token, role, exp: Date.now() + SESSION_MAX_AGE * 1000 });
  jar.set(SESSION_COOKIE, sealed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const access = await openAccess(jar.get(SESSION_COOKIE)?.value);
  if (!access) return null;
  const [row] = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.token, access.token))
    .limit(1);
  if (!row) return null;
  return row.user;
}

export async function getMarket(user?: User | null) {
  if (user?.countryCode) return user.countryCode;
  const jar = await cookies();
  return jar.get(MARKET)?.value || "NG";
}

export async function setMarketCookie(code: string) {
  const jar = await cookies();
  jar.set(MARKET, code, {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}
