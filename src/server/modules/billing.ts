import { and, eq, gt, or } from "drizzle-orm";
import { billingCurrency } from "@/lib/countries";
import { resolveEntitlements, type Entitlements } from "@/lib/entitlements";
import { db } from "../db";
import { payments, plans, subscriptions, users } from "../db/schema";
import { fail, type Result } from "../validators";
import { initializeTransaction, paystackConfigured, verifyTransaction } from "./paystack";

export type ViewerAccess = {
  userId: string | null;
  countryCode: string;
  planCode: string | null;
  active: boolean;
  entitlements: Entitlements;
};

export async function getViewerAccess(userId: string | null, role = "member", countryCode = "NG"): Promise<ViewerAccess> {
  if (!userId) {
    return {
      userId: null,
      countryCode,
      planCode: null,
      active: false,
      entitlements: resolveEntitlements(role, null, false, "fan"),
    };
  }
  const [[subscription], [account]] = await Promise.all([
    db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1),
    db
      .select({ accountType: users.accountType, practitionerType: users.practitionerType })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1),
  ]);
  const active = Boolean(
    subscription &&
      subscription.status === "active" &&
      subscription.currentPeriodEnd &&
      subscription.currentPeriodEnd.getTime() > Date.now(),
  );
  return {
    userId,
    countryCode: subscription?.countryCode || countryCode,
    planCode: active ? subscription!.planCode : null,
    active,
    entitlements: resolveEntitlements(
      role,
      subscription?.planCode ?? null,
      active,
      account?.accountType ?? "fan",
      account?.practitionerType ?? null,
    ),
  };
}

export async function plansForCountry(countryCode: string) {
  const currency = billingCurrency(countryCode);
  return db
    .select()
    .from(plans)
    .where(and(eq(plans.currency, currency), eq(plans.active, true)))
    .orderBy(plans.amountMinor);
}

export async function startCheckout(
  userId: string,
  countryCode: string,
  planCode: "talent" | "studio",
  email: string,
  origin: string,
): Promise<Result<{ paymentId: string; mode: "sandbox" | "paystack"; authorizationUrl?: string }>> {
  const currency = billingCurrency(countryCode);
  const [plan] = await db
    .select()
    .from(plans)
    .where(and(eq(plans.code, planCode), eq(plans.currency, currency), eq(plans.active, true)))
    .limit(1);
  if (!plan) return fail("That plan is not available in your market yet.");
  const mode = paystackConfigured() ? "paystack" : "sandbox";
  const [payment] = await db
    .insert(payments)
    .values({
      userId,
      planCode,
      amountMinor: plan.amountMinor,
      currency,
      countryCode,
      provider: mode,
      status: "pending",
    })
    .returning();

  if (mode === "sandbox") {
    return { ok: true, data: { paymentId: payment.id, mode } };
  }

  try {
    const transaction = await initializeTransaction({
      email,
      amountMinor: plan.amountMinor,
      currency,
      reference: payment.id,
      callbackUrl: `${origin}/pricing/callback`,
      metadata: { paymentId: payment.id, planCode, userId },
    });
    await db.update(payments).set({ providerRef: transaction.reference }).where(eq(payments.id, payment.id));
    return { ok: true, data: { paymentId: payment.id, mode, authorizationUrl: transaction.authorization_url } };
  } catch (error) {
    await db.update(payments).set({ status: "failed" }).where(eq(payments.id, payment.id));
    return fail(error instanceof Error ? error.message : "Paystack could not start checkout.");
  }
}

export async function getPaymentForUser(paymentId: string, userId: string) {
  const [payment] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.id, paymentId), eq(payments.userId, userId)))
    .limit(1);
  return payment ?? null;
}

export async function settlePayment(paymentId: string, userId: string, providerRef: string): Promise<Result<{ planCode: string }>> {
  const payment = await getPaymentForUser(paymentId, userId);
  if (!payment) return fail("Payment not found.");
  if (payment.provider !== "sandbox") return fail("This payment is confirmed by Paystack, not the sandbox.");
  if (payment.status === "success") return { ok: true, data: { planCode: payment.planCode } };
  return activateSubscription(payment, providerRef);
}

export async function completePaystackPayment(reference: string, userId?: string): Promise<Result<{ planCode: string }>> {
  let transaction;
  try {
    transaction = await verifyTransaction(reference);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Paystack could not verify that payment.");
  }
  if (transaction.status !== "success") return fail("Paystack has not marked this payment as successful.");
  const [payment] = await db
    .select()
    .from(payments)
    .where(or(eq(payments.id, reference), eq(payments.providerRef, reference)))
    .limit(1);
  if (!payment || (userId && payment.userId !== userId)) return fail("Payment not found.");
  if (payment.status === "success") return { ok: true, data: { planCode: payment.planCode } };
  if (payment.amountMinor !== transaction.amount || payment.currency.toUpperCase() !== transaction.currency.toUpperCase()) {
    return fail("The Paystack amount does not match this subscription.");
  }
  return activateSubscription(payment, transaction.reference);
}

async function activateSubscription(payment: typeof payments.$inferSelect, providerRef: string): Promise<Result<{ planCode: string }>> {
  const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await db.update(payments).set({ status: "success", providerRef }).where(eq(payments.id, payment.id));
  await db
    .insert(subscriptions)
    .values({
      userId: payment.userId,
      planCode: payment.planCode,
      currency: payment.currency,
      countryCode: payment.countryCode,
      status: "active",
      currentPeriodEnd: periodEnd,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: subscriptions.userId,
      set: {
        planCode: payment.planCode,
        currency: payment.currency,
        countryCode: payment.countryCode,
        status: "active",
        currentPeriodEnd: periodEnd,
        updatedAt: new Date(),
      },
    });
  return { ok: true, data: { planCode: payment.planCode } };
}

export async function activeSubscription(userId: string) {
  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, "active"), gt(subscriptions.currentPeriodEnd, new Date())))
    .limit(1);
  return subscription ?? null;
}
