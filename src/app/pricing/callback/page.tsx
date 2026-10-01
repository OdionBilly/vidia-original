import { redirect } from "next/navigation";
import { completePaystackPayment } from "@/server/modules/billing";
import { currentUser } from "@/server/session";

export const metadata = { title: "Payment received" };

export default async function PaystackCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const reference = params.reference || params.trxref;
  if (!reference) redirect("/pricing?error=Paystack%20did%20not%20return%20a%20reference.");
  const result = await completePaystackPayment(reference, user.id);
  if (!result.ok) redirect(`/pricing?error=${encodeURIComponent(result.error)}`);
  redirect("/account?subscribed=1");
}
