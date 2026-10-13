import { checkoutAction } from "@/server/actions";
import { PageHeader } from "@/components/cards";
import { countryByCode } from "@/lib/countries";
import { formatMoney } from "@/lib/format";
import { plansForCountry } from "@/server/modules/billing";
import { currentUser, getMarket } from "@/server/session";

export const metadata = { title: "Pricing" };

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await currentUser();
  const market = await getMarket(user);
  const rows = await plansForCountry(market);
  const { error } = await searchParams;
  return (
    <div>
      <PageHeader
        kicker={countryByCode(market).name}
        title="Subscriptions"
        lede="Browse and publish a profile for free. Talent unlocks applications. Studio unlocks casting calls. A future streaming catalogue will ask this same subscription whether a country and plan may play a title."
      />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {error && <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        {!user && <p className="mb-4 text-sm text-zinc-400">Sign in before you subscribe. Your account country chooses the currency.</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((plan) => (
            <article key={plan.id} className="rounded-2xl border border-white/10 bg-zinc-900/40 p-6">
              <h2 className="font-display text-3xl">{plan.name}</h2>
              <p className="mt-2 font-display text-4xl text-amber-400">{formatMoney(plan.amountMinor, plan.currency)}<span className="text-base text-zinc-500"> / {plan.interval}</span></p>
              <p className="mt-3 text-sm text-zinc-400">{plan.description}</p>
              <ul className="mt-4 space-y-2 text-sm text-zinc-300">
                {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
              <form action={checkoutAction} className="mt-6">
                <input type="hidden" name="planCode" value={plan.code} />
                <button className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950">Continue</button>
              </form>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
