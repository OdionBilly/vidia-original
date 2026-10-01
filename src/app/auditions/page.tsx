import Link from "next/link";
import { PageHeader } from "@/components/cards";
import { fieldClass } from "@/components/ui";
import { AUDITION_STATUSES, PRODUCTION_TYPES } from "@/lib/constants";
import { AFRICAN_COUNTRIES } from "@/lib/countries";
import { formatDate } from "@/lib/format";
import { getViewerAccess } from "@/server/modules/billing";
import { listAuditions } from "@/server/modules/industry";
import { currentUser } from "@/server/session";

export const metadata = { title: "Auditions" };

export default async function AuditionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string; country?: string }>;
}) {
  const params = await searchParams;
  const user = await currentUser();
  const access = user ? await getViewerAccess(user.id, user.role, user.countryCode) : null;
  const calls = await listAuditions(params);
  return (
    <div>
      <PageHeader kicker="Opportunities" title="Auditions" lede="Find your next role — in person or online." />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <form className="flex flex-wrap gap-3">
            <select name="status" defaultValue={params.status ?? ""} className={fieldClass}>
              <option value="">All status</option>
              {AUDITION_STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
            <select name="type" defaultValue={params.type ?? ""} className={fieldClass}>
              <option value="">All types</option>
              {PRODUCTION_TYPES.map((type) => <option key={type}>{type}</option>)}
            </select>
            <select name="country" defaultValue={params.country ?? "ALL"} className={fieldClass}>
              <option value="ALL">All Africa</option>
              {AFRICAN_COUNTRIES.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
            </select>
            <button className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950">Filter</button>
          </form>
          {access?.entitlements.postAuditions && (
            <Link href="/auditions/new" className="rounded-full border border-amber-400 px-4 py-2 text-sm text-amber-400">Post an audition</Link>
          )}
        </div>
        <p className="mt-6 text-sm text-zinc-500">{calls.length} auditions found</p>
        <div className="mt-4 space-y-4">
          {calls.map((call) => (
            <Link key={call.id} href={`/auditions/${call.id}`} className="block rounded-2xl border border-white/10 bg-zinc-900/40 p-5 hover:border-amber-400/40">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-amber-400 px-2 py-1 font-semibold text-zinc-950">{call.status}</span>
                <span className="rounded-full border border-white/10 px-2 py-1">{call.productionType}</span>
                {call.isOnline && <span className="rounded-full border border-white/10 px-2 py-1">Online</span>}
              </div>
              <h2 className="mt-3 font-display text-2xl">{call.title}</h2>
              <p className="text-sm text-zinc-400">for &quot;{call.productionTitle}&quot;</p>
              <p className="mt-2 text-sm text-zinc-500">{formatDate(call.auditionDate)} · {call.location} · Deadline {formatDate(call.deadline)}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
