import Link from "next/link";
import { redirect } from "next/navigation";
import { updateStateAction } from "@/server/actions";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { formatDate } from "@/lib/format";
import { activeSubscription } from "@/server/modules/billing";
import { currentUser } from "@/server/session";
import { fieldClass } from "@/components/ui";

export const metadata = { title: "Account" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ subscribed?: string; stateError?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const subscription = await activeSubscription(user.id);
  const { subscribed, stateError } = await searchParams;
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold">Account</h1>
      {subscribed && <p className="mt-4 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">Subscription is active.</p>}
      {stateError && <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">Choose a valid Nigerian state.</p>}
      <dl className="mt-6 space-y-2 text-sm">
        <div className="flex justify-between gap-4"><dt className="text-zinc-500">Name</dt><dd>{user.name}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-zinc-500">Email</dt><dd>{user.email}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-zinc-500">Role</dt><dd>{user.role}</dd></div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">Plan</dt>
          <dd>{subscription ? `${subscription.planCode} until ${formatDate(subscription.currentPeriodEnd)}` : "Free"}</dd>
        </div>
      </dl>
      <form action={updateStateAction} className="mt-8 space-y-3">
        <label className="block text-xs text-zinc-400">
          State in Nigeria
          <select name="state" required defaultValue={user.state} className={fieldClass}>
            <option value="" disabled>Select your state</option>
            {NIGERIAN_STATES.map((state) => <option key={state} value={state}>{state}</option>)}
          </select>
        </label>
        <button className="rounded-full border border-white/15 px-4 py-2 text-sm">Save state</button>
      </form>
      <div className="mt-6 flex gap-4 text-sm">
        <Link href="/pricing" className="text-amber-400">Change plan</Link>
        <Link href="/my-profile" className="text-amber-400">My profile</Link>
        <Link href="/my-applications" className="text-amber-400">My applications</Link>
      </div>
    </div>
  );
}
