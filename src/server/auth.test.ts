import assert from "node:assert/strict";
import { after } from "node:test";
import test from "node:test";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";
import { authorizeRequest, homeForRole, sealAccess, SESSION_COOKIE } from "./auth-guard";
import { db } from "./db";
import { users } from "./db/schema";
import { loginUser, logoutUser, verifyEmail } from "./modules/identity";
import { hashPassword, hashToken, newToken } from "./passwords";
import { registerSchema } from "./validators";
import { resolveEntitlements } from "@/lib/entitlements";

const ADMIN_EMAIL = "admin@thenollywoodhub.test";
const ADMIN_PASSWORD = "HubAdmin!2026";
const TALENT_EMAIL = "talent@thenollywoodhub.test";
const TALENT_PASSWORD = "Talent!2026";

const tokens: string[] = [];

test("registration requires a Nigerian state", () => {
  const account = {
    name: "Ada Okafor",
    email: "ada@example.com",
    password: "password123",
    accountType: "practitioner",
    practitionerType: "Actor",
  };
  assert.equal(registerSchema.safeParse({ ...account, state: "Lagos" }).success, true);
  assert.equal(registerSchema.safeParse({ ...account, state: "Accra" }).success, false);
  assert.equal(
    registerSchema.safeParse({ ...account, accountType: "fan", practitionerType: undefined, state: "Lagos" }).success,
    true,
  );
  assert.equal(
    registerSchema.safeParse({ ...account, accountType: "practitioner", practitionerType: undefined, state: "Lagos" }).success,
    false,
  );
});

test("account types get their assigned permissions", () => {
  const fanAccess = resolveEntitlements("member", null, false, "fan");
  assert.equal(fanAccess.publishProfile, false);
  assert.equal(fanAccess.applyToAuditions, false);
  assert.equal(fanAccess.postAuditions, false);

  const actorAccess = resolveEntitlements("member", null, false, "practitioner", "Actor");
  assert.equal(actorAccess.publishProfile, true);
  assert.equal(actorAccess.applyToAuditions, true);
  assert.equal(actorAccess.postAuditions, false);

  const producerAccess = resolveEntitlements("member", null, false, "practitioner", "Producer");
  assert.equal(producerAccess.publishProfile, true);
  assert.equal(producerAccess.applyToAuditions, true);
  assert.equal(producerAccess.postAuditions, true);
  assert.equal(producerAccess.viewApplicants, true);

  assert.deepEqual(
    authorizeRequest("/create-profile", { role: "member", accountType: "fan" }),
    { allow: false, redirect: "/discover" },
  );
  assert.equal(homeForRole("member", "fan"), "/discover");
});

after(async () => {
  for (const token of tokens) await logoutUser(token);
  const pool = (globalThis as { sql?: { end: (options?: { timeout?: number }) => Promise<void> } }).sql;
  await pool?.end({ timeout: 1 });
});

test("successful login sends admin and practitioner to different dashboards", async () => {
  const admin = await loginUser(ADMIN_EMAIL, ADMIN_PASSWORD);
  assert.equal(admin.ok, true);
  if (!admin.ok) return;
  tokens.push(admin.data.token);
  assert.equal(admin.data.role, "admin");
  assert.equal(homeForRole(admin.data.role), "/admin");

  const talent = await loginUser(TALENT_EMAIL, TALENT_PASSWORD);
  assert.equal(talent.ok, true);
  if (!talent.ok) return;
  tokens.push(talent.data.token);
  assert.equal(talent.data.role, "member");
  assert.equal(homeForRole(talent.data.role), "/my-profile");

  const sealed = await sealAccess({ token: admin.data.token, role: admin.data.role, exp: Date.now() + 60_000 });
  const response = await middleware(adminRequest("/admin", sealed));
  assert.equal(response.headers.get("x-middleware-next"), "1");
});

test("invalid credentials are rejected", async () => {
  const result = await loginUser(ADMIN_EMAIL, "wrong-password");
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.error, /incorrect/i);
});

test("unverified accounts cannot sign in until their single-use verification token is confirmed", async () => {
  const email = `verification-${Date.now()}@thenollywoodhub.test`;
  const password = "verification-test-password";
  const verificationToken = newToken();
  const [user] = await db.insert(users).values({
    email,
    name: "Verification Test",
    passwordHash: await hashPassword(password),
    state: "Lagos",
    accountType: "fan",
    emailVerified: false,
    emailVerificationToken: hashToken(verificationToken),
    emailVerificationExpires: new Date(Date.now() + 60_000),
  }).returning({ id: users.id });

  try {
    const blockedLogin = await loginUser(email, password);
    assert.equal(blockedLogin.ok, false);
    if (!blockedLogin.ok) assert.match(blockedLogin.error, /verify your email/i);

    const verified = await verifyEmail(verificationToken);
    assert.equal(verified.ok, true);

    const replay = await verifyEmail(verificationToken);
    assert.equal(replay.ok, false);

    const login = await loginUser(email, password);
    assert.equal(login.ok, true);
    if (login.ok) tokens.push(login.data.token);
  } finally {
    await db.delete(users).where(eq(users.id, user.id));
  }
});

test("unauthorized dashboard access is redirected", async () => {
  const practitioner = await sealAccess({ token: "practitioner-session", role: "member", exp: Date.now() + 60_000 });
  const blocked = await middleware(adminRequest("/admin", practitioner));
  assert.equal(blocked.status, 307);
  assert.equal(new URL(blocked.headers.get("location") ?? "").pathname, "/my-profile");

  const guest = await middleware(new NextRequest("http://localhost:3000/admin"));
  assert.equal(guest.status, 307);
  assert.equal(new URL(guest.headers.get("location") ?? "").pathname, "/login");

  const practitionerHome = await middleware(new NextRequest("http://localhost:3000/my-profile"));
  assert.equal(practitionerHome.status, 307);
  assert.equal(new URL(practitionerHome.headers.get("location") ?? "").pathname, "/login");
});

function adminRequest(pathname: string, sealed: string) {
  return new NextRequest(`http://localhost:3000${pathname}`, {
    headers: { cookie: `${SESSION_COOKIE}=${sealed}` },
  });
}
