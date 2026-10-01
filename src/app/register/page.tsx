import Link from "next/link";
import { RegisterForm } from "@/components/auth-forms";
import { currentUser, getMarket } from "@/server/session";
import { redirect } from "next/navigation";

export const metadata = { title: "Join The Hub" };

export default async function RegisterPage() {
  const user = await currentUser();
  if (user) redirect("/account");
  const market = await getMarket(null);
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <p className="text-xs tracking-[0.25em] text-amber-400 uppercase">Membership</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Join The Hub</h1>
      <p className="mt-2 text-sm text-zinc-400">Your country sets the currency on your subscription.</p>
      <div className="mt-8"><RegisterForm countryCode={market} /></div>
      <p className="mt-4 text-sm text-zinc-500">Already have an account? <Link href="/login" className="text-amber-400">Sign in</Link></p>
    </div>
  );
}
