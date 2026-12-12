import { and, eq, gt } from "drizzle-orm";
import { db } from "../db";
import { sessions, users } from "../db/schema";
import { hashPassword, hashToken, newToken, verifyPassword } from "../passwords";
import { fail, type Result } from "../validators";
import { sendNotification, type NotificationStatus } from "./notifications";
import type { AccountType } from "@/lib/constants";

const SESSION_DAYS = 30;

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  state: string;
  accountType: AccountType;
  practitionerType?: string;
}, origin: string): Promise<Result<{ verificationUrl: string; emailStatus: NotificationStatus }>> {
  const email = input.email.toLowerCase();
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return fail("An account with that email already exists.");
  const passwordHash = await hashPassword(input.password);
  const token = newToken();
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24);
  const [user] = await db
    .insert(users)
    .values({
      email,
      name: input.name,
      passwordHash,
      countryCode: "NG",
      state: input.state,
      accountType: input.accountType,
      practitionerType: input.accountType === "practitioner" ? input.practitionerType ?? null : null,
      emailVerified: false,
      emailVerificationToken: hashToken(token),
      emailVerificationExpires: expires,
    })
    .returning();
  const verificationUrl = `${origin}/verify-email?token=${encodeURIComponent(token)}`;
  const emailStatus = await sendNotification({
    userId: user.id,
    recipient: user.email,
    subject: "Verify your TheNollyWoodHub email",
    body: `Use this link within 24 hours to verify your email address: ${verificationUrl}`,
  });
  return { ok: true, data: { verificationUrl, emailStatus } };
}

export async function loginUser(email: string, password: string): Promise<Result<{ token: string; role: string; accountType: AccountType }>> {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return fail("Email or password is incorrect.");
  }
  if (!user.emailVerified) {
    return fail("Please verify your email address before signing in. You can request a new link from the verification page.");
  }
  const token = await openSession(user.id);
  return { ok: true, data: { token, role: user.role, accountType: normalizeAccountType(user.accountType) } };
}

export async function verifyEmail(token: string): Promise<Result<null>> {
  const now = new Date();
  const [user] = await db
    .update(users)
    .set({
      emailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpires: null,
    })
    .where(and(
      eq(users.emailVerificationToken, hashToken(token)),
      gt(users.emailVerificationExpires, now),
    ))
    .returning({ id: users.id });
  if (!user) return fail("That verification link is invalid or has expired.");
  return { ok: true, data: null };
}

export async function requestEmailVerification(email: string, origin: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  if (!user || user.emailVerified) return { emailStatus: "logged", preview: null as string | null };

  const token = newToken();
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24);
  await db.update(users).set({
    emailVerificationToken: hashToken(token),
    emailVerificationExpires: expires,
  }).where(eq(users.id, user.id));

  const verificationUrl = `${origin}/verify-email?token=${encodeURIComponent(token)}`;
  const emailStatus = await sendNotification({
    userId: user.id,
    recipient: user.email,
    subject: "Verify your TheNollyWoodHub email",
    body: `Use this link within 24 hours to verify your email address: ${verificationUrl}`,
  });
  return {
    emailStatus,
    preview: process.env.NODE_ENV === "production" ? null : verificationUrl,
  };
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

export async function resetPassword(token: string, password: string): Promise<Result<{ token: string; role: string; accountType: AccountType }>> {
  const [user] = await db.select().from(users).where(eq(users.resetToken, token)).limit(1);
  if (!user || !user.resetExpires || user.resetExpires.getTime() < Date.now()) {
    return fail("That reset link is invalid or has expired.");
  }
  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(password),
      resetToken: null,
      resetExpires: null,
      emailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpires: null,
    })
    .where(eq(users.id, user.id));
  const session = await openSession(user.id);
  return { ok: true, data: { token: session, role: user.role, accountType: normalizeAccountType(user.accountType) } };
}

export async function updateState(userId: string, state: string) {
  await db.update(users).set({ state, countryCode: "NG" }).where(eq(users.id, userId));
}

async function openSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ userId, token, expiresAt });
  return token;
}

function normalizeAccountType(value: string): AccountType {
  return value === "practitioner" ? "practitioner" : "fan";
}

export async function sessionUserId(token: string) {
  const [row] = await db
    .select({ userId: sessions.userId })
    .from(sessions)
    .where(and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return row?.userId ?? null;
}
