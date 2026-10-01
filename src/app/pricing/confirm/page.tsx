import { redirect } from "next/navigation";
import { confirmPaymentAction } from "@/server/actions";
import { formatMoney } from "@/lib/format";
import { getPaymentForUser } from "@/server/modules/billing";
import { currentUser } from "@/server/session";

export const metadata = { title: "Confirm subscription" };

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ payment?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const { payment: paymentId } = await searchParams;
  if (!paymentId) redirect("/pricing");
  const payment = await getPaymentForUser(paymentId, user.id);
  if (!payment) redirect("/pricing");
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <p className="text-xs tracking-[0.25em] text-amber-400 uppercase">{payment.provider === "paystack" ? "Paystack" : "Sandbox checkout"}</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Confirm {payment.planCode}</h1>
      <p className="mt-4 text-zinc-300">{formatMoney(payment.amountMinor, payment.currency)} for 30 days in {payment.countryCode}.</p>
      <p className="mt-2 text-sm text-zinc-500">
        {payment.status === "success"
          ? "This payment is already active."
          : payment.provider === "paystack"
            ? "This charge is collected by Paystack. After payment, Paystack sends you back here to activate the subscription."
            : "No Paystack secret is set, so this local confirmation activates the plan without charging a card."}
      </p>
      {payment.status !== "success" && payment.provider === "sandbox" && (
        <form action={confirmPaymentAction} className="mt-6">
          <input type="hidden" name="paymentId" value={payment.id} />
          <button className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950">Activate subscription</button>
        </form>
      )}
    </div>
  );
}
