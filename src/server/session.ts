import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "./db";
import { sessions, users, type User } from "./db/schema";

const COOKIE = "hub_session";
const MARKET = "hub_market";

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.token, token))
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
