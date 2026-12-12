import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/components/engagement-forms";
import { countryByCode } from "@/lib/countries";
import { formatDate } from "@/lib/format";
import { getViewerAccess } from "@/server/modules/billing";
import { getAudition, listApplicants, userHasApplied } from "@/server/modules/industry";
import { currentUser } from "@/server/session";

export const metadata = { title: "Audition" };

export default async function AuditionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const audition = await getAudition(id);
  if (!audition) notFound();
  const user = await currentUser();
  const access = user ? await getViewerAccess(user.id, user.role, user.countryCode) : null;
  const applied = user ? await userHasApplied(user.id, audition.id) : false;
  const applicants = user ? await listApplicants(audition.id, user.id, user.role) : [];
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/auditions" className="text-sm text-zinc-500">Back to auditions</Link>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-amber-400 px-2 py-1 font-semibold text-zinc-950">{audition.status}</span>
        <span className="rounded-full border border-white/10 px-2 py-1">{audition.productionType}</span>
        {audition.isOnline && <span className="rounded-full border border-white/10 px-2 py-1">Online</span>}
      </div>
      <h1 className="mt-3 font-display text-4xl font-bold">{audition.title}</h1>
      <p className="mt-2 text-zinc-400">for &quot;{audition.productionTitle}&quot; · {audition.producerName}</p>
      <p className="mt-2 text-sm text-zinc-500">{formatDate(audition.auditionDate)} · {audition.location} · {countryByCode(audition.countryCode).name}</p>
      <p className="text-sm text-zinc-500">Deadline {formatDate(audition.deadline)}</p>
      <p className="mt-6 leading-relaxed text-zinc-300">{audition.description}</p>
      {audition.requirements && <p className="mt-4 text-sm text-zinc-400">{audition.requirements}</p>}
      <h2 className="mt-8 font-display text-xl">Roles available</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {audition.roles.map((role) => <li key={role} className="rounded-full border border-white/10 px-3 py-1 text-sm">{role}</li>)}
      </ul>
      <div className="mt-8 rounded-2xl border border-white/10 p-5">
        <h2 className="font-display text-xl">Apply</h2>
        {!user && <Link href="/login" className="mt-3 inline-block text-amber-400">Sign in to apply</Link>}
        {user && applied && <p className="mt-3 text-sm text-emerald-300">You have already applied.</p>}
        {user && !applied && access?.entitlements.applyToAuditions && audition.status !== "Closed" && <div className="mt-4"><ApplyForm auditionId={audition.id} /></div>}
        {user && !applied && !access?.entitlements.applyToAuditions && (
          <p className="mt-3 text-sm text-zinc-400">Audition applications are available to practitioner accounts. <Link href="/register" className="text-amber-400">Join as a practitioner</Link></p>
        )}
        <p className="mt-4 text-sm text-zinc-500">Casting contact: {audition.contactEmail} {audition.contactPhone}</p>
      </div>
      {applicants.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl">Applicants</h2>
          <ul className="mt-3 space-y-3">
            {applicants.map((applicant) => (
              <li key={applicant.id} className="rounded-xl border border-white/10 p-4 text-sm">
                <p className="font-medium">{applicant.name} · {applicant.email}</p>
                <p className="mt-1 text-zinc-400">{applicant.note}</p>
                <p className="mt-2 text-xs font-semibold text-amber-400">{applicant.status}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
