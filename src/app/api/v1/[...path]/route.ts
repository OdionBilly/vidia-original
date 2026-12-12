import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { getViewerAccess, plansForCountry, settlePayment, startCheckout } from "@/server/modules/billing";
import { addComment, getPractitioner, listPractitioners, saveProfile, togglePractitionerLike, upsertRating } from "@/server/modules/directory";
import { loginUser, logoutUser, registerUser } from "@/server/modules/identity";
import { applyToAudition, getAudition, listAuditions, listAwards, listGuilds, listMovies, listNews, saveContact } from "@/server/modules/industry";
import { openAccess } from "@/server/auth-guard";
import { clearSessionCookie, currentUser, setSessionCookie } from "@/server/session";
import {
  applicationSchema,
  commentSchema,
  contactSchema,
  loginSchema,
  profileSchema,
  ratingSchema,
  registerSchema,
} from "@/server/validators";

export const runtime = "nodejs";

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

async function readBody(request: Request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export async function GET(request: Request, context: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await context.params;
  const url = new URL(request.url);
  const key = path.join("/");

  if (key === "health") {
    return json({ ok: true, data: { service: "thenollywoodhub", streaming: false } });
  }

  if (key === "me") {
    const user = await currentUser();
    if (!user) return json({ ok: false, error: "Sign in required." }, 401);
    const access = await getViewerAccess(user.id, user.role, user.countryCode);
    return json({
      ok: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        countryCode: user.countryCode,
        state: user.state,
        accountType: user.accountType,
        practitionerType: user.practitionerType,
        access,
      },
    });
  }

  if (key === "practitioners") {
    const data = await listPractitioners({
      q: url.searchParams.get("q") ?? undefined,
      category: url.searchParams.get("category") ?? undefined,
      group: url.searchParams.get("group") ?? undefined,
      availability: url.searchParams.get("availability") ?? undefined,
    });
    return json({ ok: true, data });
  }

  if (path[0] === "practitioners" && path[1]) {
    const data = await getPractitioner(path[1]);
    if (!data) return json({ ok: false, error: "Not found." }, 404);
    return json({ ok: true, data });
  }

  if (key === "auditions") {
    const data = await listAuditions({
      status: url.searchParams.get("status") ?? undefined,
      type: url.searchParams.get("type") ?? undefined,
    });
    return json({ ok: true, data });
  }

  if (path[0] === "auditions" && path[1]) {
    const data = await getAudition(path[1]);
    if (!data) return json({ ok: false, error: "Not found." }, 404);
    return json({ ok: true, data });
  }

  if (key === "news") return json({ ok: true, data: await listNews({ q: url.searchParams.get("q") ?? undefined }) });
  if (key === "movies") return json({ ok: true, data: await listMovies(url.searchParams.get("q") ?? undefined) });
  if (key === "awards") return json({ ok: true, data: await listAwards() });
  if (key === "guilds") return json({ ok: true, data: await listGuilds() });
  if (key === "plans") {
    const country = url.searchParams.get("country") ?? "NG";
    return json({ ok: true, data: await plansForCountry(country) });
  }

  return json({ ok: false, error: "Not found." }, 404);
}

export async function POST(request: Request, context: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await context.params;
  const key = path.join("/");
  const body = await readBody(request);
  const user = await currentUser();

  if (key === "auth/register") {
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) return json({ ok: false, error: parsed.error.issues[0]?.message }, 400);
    const result = await registerUser(parsed.data);
    if (!result.ok) return json(result, 400);
    await setSessionCookie(result.data.token, result.data.role, result.data.accountType);
    return json({ ok: true, data: { signedIn: true } });
  }

  if (key === "auth/login") {
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return json({ ok: false, error: parsed.error.issues[0]?.message }, 400);
    const result = await loginUser(parsed.data.email, parsed.data.password);
    if (!result.ok) return json(result, 401);
    await setSessionCookie(result.data.token, result.data.role, result.data.accountType);
    return json({ ok: true, data: { signedIn: true, role: result.data.role, accountType: result.data.accountType } });
  }

  if (key === "auth/logout") {
    const sealed = (await cookies()).get("hub_session")?.value;
    const access = await openAccess(sealed);
    await logoutUser(access?.token);
    await clearSessionCookie();
    return json({ ok: true, data: { signedIn: false } });
  }

  if (key === "contact") {
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) return json({ ok: false, error: parsed.error.issues[0]?.message }, 400);
    await saveContact(parsed.data);
    return json({ ok: true, data: { sent: true } });
  }

  if (!user) return json({ ok: false, error: "Sign in required." }, 401);

  if (key === "practitioners") {
    const access = await getViewerAccess(user.id, user.role, user.countryCode);
    if (!access.entitlements.publishProfile) {
      return json({ ok: false, error: "Only practitioner accounts can create a profile." }, 403);
    }
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) return json({ ok: false, error: parsed.error.issues[0]?.message }, 400);
    const result = await saveProfile(user.id, parsed.data);
    return json(result, result.ok ? 200 : 400);
  }

  if (path[0] === "practitioners" && path[2] === "ratings") {
    const parsed = ratingSchema.safeParse({ ...body, practitionerId: path[1] });
    if (!parsed.success) return json({ ok: false, error: parsed.error.issues[0]?.message }, 400);
    const result = await upsertRating(user.id, parsed.data);
    return json(result, result.ok ? 200 : 400);
  }

  if (path[0] === "practitioners" && path[2] === "comments") {
    const parsed = commentSchema.safeParse({
      targetType: "practitioner",
      targetId: path[1],
      body: body.body,
      constructive: Boolean(body.constructive),
    });
    if (!parsed.success) return json({ ok: false, error: parsed.error.issues[0]?.message }, 400);
    const result = await addComment(user.id, parsed.data);
    return json(result, result.ok ? 200 : 400);
  }

  if (path[0] === "practitioners" && path[2] === "likes") {
    const practitionerId = z.string().uuid().safeParse(path[1]);
    if (!practitionerId.success) return json({ ok: false, error: "Practitioner id must be a UUID." }, 400);
    const result = await togglePractitionerLike(user.id, practitionerId.data);
    return json(result, result.ok ? 200 : 400);
  }

  if (path[0] === "auditions" && path[2] === "applications") {
    const parsed = applicationSchema.safeParse({ auditionId: path[1], note: body.note ?? "" });
    if (!parsed.success) return json({ ok: false, error: parsed.error.issues[0]?.message }, 400);
    const result = await applyToAudition(user.id, user.role, parsed.data.auditionId, parsed.data.note);
    return json(result, result.ok ? 200 : 400);
  }

  if (key === "billing/checkout") {
    const planCode = z.enum(["talent", "studio"]).safeParse(body.planCode);
    if (!planCode.success) return json({ ok: false, error: "Choose Talent or Studio." }, 400);
    const origin = process.env.APP_URL || new URL(request.url).origin;
    const result = await startCheckout(user.id, user.countryCode, planCode.data, user.email, origin);
    return json(result, result.ok ? 200 : 400);
  }

  if (key === "billing/confirm") {
    const paymentId = z.string().uuid().safeParse(body.paymentId);
    if (!paymentId.success) return json({ ok: false, error: "Payment id is required." }, 400);
    if (process.env.PAYSTACK_SECRET_KEY) {
      return json({ ok: false, error: "Sandbox confirm is disabled when Paystack is configured." }, 400);
    }
    const result = await settlePayment(paymentId.data, user.id, `sandbox_${Date.now()}`);
    return json(result, result.ok ? 200 : 400);
  }

  return json({ ok: false, error: "Not found." }, 404);
}
