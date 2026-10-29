import { and, eq, gt } from "drizzle-orm";
import { db } from "../db";
import { sessions, users } from "../db/schema";
import { hashPassword, newToken, verifyPassword } from "../passwords";
import { fail, type Result } from "../validators";
import { sendNotification } from "./notifications";

const SESSION_DAYS = 30;

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  countryCode: string;
}): Promise<Result<{ token: string; role: string }>> {
  const email = input.email.toLowerCase();
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return fail("An account with that email already exists.");
  const passwordHash = await hashPassword(input.password);
  const [user] = await db
    .insert(users)
    .values({ email, name: input.name, passwordHash, countryCode: input.countryCode })
    .returning();
  const token = await openSession(user.id);
  return { ok: true, data: { token, role: user.role } };
}

export async function loginUser(email: string, password: string): Promise<Result<{ token: string; role: string }>> {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return fail("Email or password is incorrect.");
  }
  const token = await openSession(user.id);
  return { ok: true, data: { token, role: user.role } };
}

export async function logoutUser(token: string | undefined) {
  if (!token) return;
  await db.delete(sessions).where(eq(sessions.token, token));
}

export async function requestPasswordReset(email: string, origin: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  if (!user) return { preview: null as string | null };
  const token = newToken();
  const expires = new Date(Date.now() + 1000 * 60 * 60);
  await db.update(users).set({ resetToken: token, resetExpires: expires }).where(eq(users.id, user.id));
  const link = `${origin}/reset-password?token=${token}`;
  await sendNotification({
    userId: user.id,
    recipient: user.email,
    subject: "Reset your TheNollyWoodHub password",
    body: `Use this link within one hour to choose a new password: ${link}`,
  });
  return { preview: process.env.NODE_ENV === "production" ? null : link };
}

export async function resetPassword(token: string, password: string): Promise<Result<{ token: string; role: string }>> {
  const [user] = await db.select().from(users).where(eq(users.resetToken, token)).limit(1);
  if (!user || !user.resetExpires || user.resetExpires.getTime() < Date.now()) {
    return fail("That reset link is invalid or has expired.");
  }
  await db
    .update(users)
    .set({ passwordHash: await hashPassword(password), resetToken: null, resetExpires: null })
    .where(eq(users.id, user.id));
  const session = await openSession(user.id);
  return { ok: true, data: { token: session, role: user.role } };
}

export async function updateCountry(userId: string, countryCode: string) {
  await db.update(users).set({ countryCode }).where(eq(users.id, userId));
}

async function openSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ userId, token, expiresAt });
  return token;
}

export async function sessionUserId(token: string) {
  const [row] = await db
    .select({ userId: sessions.userId })
    .from(sessions)
    .where(and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return row?.userId ?? null;
}
