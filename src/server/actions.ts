"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { getViewerAccess, settlePayment, startCheckout } from "./modules/billing";
import {
  addComment,
  requestFeatured,
  saveProfile,
  setFeatured,
  togglePractitionerLike,
  updatePractitionerProfile,
  upsertRating,
} from "./modules/directory";
import {
  loginUser,
  logoutUser,
  registerUser,
  requestEmailVerification,
  requestPasswordReset,
  resetPassword,
  updateState,
  verifyEmail,
} from "./modules/identity";
import { applyToAudition, createAudition, publishNews, saveContact, updateApplicationStatus } from "./modules/industry";
import { homeForRole, openAccess } from "./auth-guard";
import { clearSessionCookie, currentUser, setSessionCookie } from "./session";
import {
  applicationSchema,
  applicationStatusSchema,
  auditionSchema,
  commentSchema,
  contactSchema,
  loginSchema,
  newsSchema,
  profileSchema,
  ratingSchema,
  registerSchema,
} from "./validators";

export type FormState = { error?: string; message?: string; preview?: string; liked?: boolean; likeCount?: number } | null;

function issue(error: { issues: { message: string }[] }) {
  return { error: error.issues[0]?.message ?? "Check the form and try again." };
}

function requestOrigin(headerList: Awaited<ReturnType<typeof headers>>) {
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "localhost:3000";
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  return new URL(process.env.APP_URL || `${proto}://${host}`).origin;
}

function profileFormData(formData: FormData) {
  return {
    fullName: formData.get("fullName"),
    category: formData.get("category"),
    location: formData.get("location"),
    countryCode: "NG",
    experienceYears: formData.get("experienceYears"),
    availability: formData.get("availability"),
    rateRange: formData.get("rateRange"),
    bio: formData.get("bio"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    instagram: formData.get("instagram"),
    website: formData.get("website"),
    showreelUrl: formData.get("showreelUrl"),
    clipUrl: formData.get("clipUrl"),
    profilePhoto: formData.get("profilePhoto"),
    notableWorks: formData.get("notableWorks"),
    secondaryRoles: String(formData.get("secondaryRoles") ?? ""),
  };
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    accountType: formData.get("accountType"),
    practitionerType: formData.get("practitionerType") || undefined,
    state: formData.get("state"),
  });
  if (!parsed.success) return issue(parsed.error);
  const result = await registerUser(parsed.data, requestOrigin(await headers()));
  if (!result.ok) return { error: result.error };
  const emailStatus = result.data.emailStatus;
  return {
    message: emailStatus === "sent"
      ? "We sent a verification link to your email. It expires in 24 hours."
      : emailStatus === "failed"
        ? "Your account was created, but the verification email could not be sent. Please request another link."
        : "Your account was created, but email delivery is not configured. Use the link below to verify your email.",
    preview: process.env.NODE_ENV === "production" ? undefined : result.data.verificationUrl,
  };
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return issue(parsed.error);
  const result = await loginUser(parsed.data.email, parsed.data.password);
  if (!result.ok) return { error: result.error };
  await setSessionCookie(result.data.token, result.data.role, result.data.accountType);
  redirect(homeForRole(result.data.role, result.data.accountType));
}

export async function logoutAction() {
  const sealed = (await cookies()).get("hub_session")?.value;
  const access = await openAccess(sealed);
  await logoutUser(access?.token);
  await clearSessionCookie();
  redirect("/");
}

export async function forgotAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "");
  const parsed = loginSchema.pick({ email: true }).safeParse({ email });
  if (!parsed.success) return issue(parsed.error);
  const origin = String(formData.get("origin") ?? "http://localhost:3000");
  const result = await requestPasswordReset(parsed.data.email, origin);
  return {
    message: "If that email has an account, a reset link is ready.",
    preview: result.preview ?? undefined,
  };
}

export async function resetAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { error: "Use at least 8 characters." };
  const result = await resetPassword(token, password);
  if (!result.ok) return { error: result.error };
  await setSessionCookie(result.data.token, result.data.role, result.data.accountType);
  redirect(homeForRole(result.data.role, result.data.accountType));
}

export async function verifyEmailAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const result = await verifyEmail(token);
  if (!result.ok) return { error: result.error };
  return { message: "Your email is verified. You can now sign in." };
}

export async function resendVerificationAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.pick({ email: true }).safeParse({ email: formData.get("email") });
  if (!parsed.success) return issue(parsed.error);
  const result = await requestEmailVerification(parsed.data.email, requestOrigin(await headers()));
  return {
    message: "If that address has an unverified account, we will send a verification link. If it does not arrive, contact support.",
    preview: result.preview ?? undefined,
  };
}

export async function updateStateAction(formData: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const parsedState = z.enum(NIGERIAN_STATES).safeParse(formData.get("state"));
  if (!parsedState.success) redirect("/account?stateError=1");
  await updateState(user.id, parsedState.data);
  revalidatePath("/account");
  redirect("/account");
}

export async function profileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  const access = await getViewerAccess(user.id, user.role, user.countryCode);
  if (!access.entitlements.publishProfile) return { error: "Only practitioner accounts can create a profile." };
  const parsed = profileSchema.safeParse(profileFormData(formData));
  if (!parsed.success) return issue(parsed.error);
  const result = await saveProfile(user.id, parsed.data);
  if (!result.ok) return { error: result.error };
  revalidatePath("/discover");
  redirect(`/practitioner/${result.data.id}`);
}

export async function adminProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect(user ? "/" : "/login");
  const parsedId = z.string().uuid().safeParse(formData.get("profileId"));
  if (!parsedId.success) return { error: "Select a valid practitioner profile." };
  const parsed = profileSchema.safeParse(profileFormData(formData));
  if (!parsed.success) return issue(parsed.error);
  const result = await updatePractitionerProfile(parsedId.data, parsed.data);
  if (!result.ok) return { error: result.error };
  revalidatePath("/admin");
  revalidatePath("/admin/practitioners");
  revalidatePath("/discover");
  revalidatePath(`/practitioner/${result.data.id}`);
  return { message: "Practitioner profile saved." };
}

export async function rateAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { error: "Sign in to rate a professional." };
  const parsed = ratingSchema.safeParse({
    practitionerId: formData.get("practitionerId"),
    professionalism: formData.get("professionalism"),
    skillLevel: formData.get("skillLevel"),
    collaboration: formData.get("collaboration"),
    overall: formData.get("overall"),
    review: formData.get("review"),
  });
  if (!parsed.success) return issue(parsed.error);
  const result = await upsertRating(user.id, parsed.data);
  if (!result.ok) return { error: result.error };
  revalidatePath(`/practitioner/${parsed.data.practitionerId}`);
  return { message: "Rating saved." };
}

export async function likeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { error: "Sign in to like a practitioner." };
  const parsed = ratingSchema.pick({ practitionerId: true }).safeParse({
    practitionerId: formData.get("practitionerId"),
  });
  if (!parsed.success) return issue(parsed.error);
  const result = await togglePractitionerLike(user.id, parsed.data.practitionerId);
  if (!result.ok) return { error: result.error };
  revalidatePath(`/practitioner/${parsed.data.practitionerId}`);
  return { liked: result.data.liked, likeCount: result.data.count };
}

export async function commentAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { error: "Sign in to share a reaction." };
  const parsed = commentSchema.safeParse({
    targetType: formData.get("targetType"),
    targetId: formData.get("targetId"),
    body: formData.get("body"),
    constructive: formData.get("constructive") === "on",
  });
  if (!parsed.success) return issue(parsed.error);
  const result = await addComment(user.id, parsed.data);
  if (!result.ok) return { error: result.error };
  if (parsed.data.targetType === "practitioner") {
    revalidatePath(`/practitioner/${parsed.data.targetId}`);
  } else {
    revalidatePath("/news/[slug]", "page");
  }
  return { message: "Reaction posted." };
}

export async function contactAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) return issue(parsed.error);
  await saveContact(parsed.data);
  return { message: "Message sent. We'll get back to you." };
}

export async function applyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  const parsed = applicationSchema.safeParse({
    auditionId: formData.get("auditionId"),
    note: formData.get("note"),
  });
  if (!parsed.success) return issue(parsed.error);
  const result = await applyToAudition(user.id, user.role, parsed.data.auditionId, parsed.data.note);
  if (!result.ok) return { error: result.error };
  revalidatePath(`/auditions/${parsed.data.auditionId}`);
  return { message: "Application sent." };
}

export async function checkoutAction(formData: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const planCode = formData.get("planCode") === "studio" ? "studio" : "talent";
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "localhost:3000";
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  const origin = process.env.APP_URL || `${proto}://${host}`;
  const result = await startCheckout(user.id, user.countryCode, planCode, user.email, origin);
  if (!result.ok) redirect(`/pricing?error=${encodeURIComponent(result.error)}`);
  if (result.data.authorizationUrl) redirect(result.data.authorizationUrl);
  redirect(`/pricing/confirm?payment=${result.data.paymentId}`);
}

export async function confirmPaymentAction(formData: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const paymentId = String(formData.get("paymentId") ?? "");
  const result = await settlePayment(paymentId, user.id, `sandbox_${Date.now()}`);
  if (!result.ok) redirect(`/pricing?error=${encodeURIComponent(result.error)}`);
  revalidatePath("/account");
  redirect("/account?subscribed=1");
}

export async function auditionAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  const parsed = auditionSchema.safeParse({
    title: formData.get("title"),
    productionTitle: formData.get("productionTitle"),
    productionType: formData.get("productionType"),
    status: formData.get("status"),
    location: formData.get("location"),
    countryCode: "NG",
    isOnline: formData.get("isOnline") === "on",
    auditionDate: formData.get("auditionDate") || "",
    deadline: formData.get("deadline") || "",
    description: formData.get("description"),
    requirements: formData.get("requirements"),
    roles: formData.get("roles"),
    producerName: formData.get("producerName"),
    contactEmail: formData.get("contactEmail"),
    contactPhone: formData.get("contactPhone"),
  });
  if (!parsed.success) return issue(parsed.error);
  const result = await createAudition(user.id, user.role, parsed.data);
  if (!result.ok) return { error: result.error };
  revalidatePath("/auditions");
  redirect(`/auditions/${result.data.id}`);
}

export async function newsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user || user.role !== "admin") return { error: "Only editors can publish news." };
  const parsed = newsSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    countryCode: "NG",
    coverImage: formData.get("coverImage"),
  });
  if (!parsed.success) return issue(parsed.error);
  const article = await publishNews(parsed.data);
  revalidatePath("/news");
  redirect(`/news/${article.slug}`);
}

export async function featureAction(formData: FormData) {
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect("/");
  const id = String(formData.get("id") ?? "");
  const featured = formData.get("featured") === "true";
  await setFeatured(id, featured);
  revalidatePath("/admin");
  revalidatePath("/discover");
  redirect("/admin");
}

export async function requestFeatureAction() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const access = await getViewerAccess(user.id, user.role, user.countryCode);
  if (!access.entitlements.requestFeatured) redirect("/pricing");
  await requestFeatured(user.id);
  redirect("/my-profile?requested=1");
}

export async function updateApplicationStatusAction(formData: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const parsed = applicationStatusSchema.safeParse(formData.get("status"));
  if (!parsed.success) redirect("/casting");
  const applicationId = String(formData.get("applicationId") ?? "");
  const internalNote = String(formData.get("internalNote") ?? "");
  const result = await updateApplicationStatus(
    applicationId,
    user.id,
    user.role,
    parsed.data,
    internalNote,
  );
  if (!result.ok) redirect(`/casting?error=${encodeURIComponent(result.error)}`);
  revalidatePath("/casting");
  revalidatePath("/my-applications");
  redirect("/casting?updated=1");
}
