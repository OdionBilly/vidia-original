import Link from "next/link";
import { redirect } from "next/navigation";
import { updateApplicationStatusAction } from "@/server/actions";
import { PageHeader } from "@/components/cards";
import { fieldClass } from "@/components/ui";
import { getViewerAccess } from "@/server/modules/billing";
import { APPLICATION_STATUSES, listStudioApplications } from "@/server/modules/industry";
import { currentUser } from "@/server/session";

export const metadata = { title: "Casting Desk" };

export default async function CastingPage({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const access = await getViewerAccess(user.id, user.role, user.countryCode);
  if (user.role !== "admin" && !access.entitlements.viewApplicants) redirect("/auditions");
  const applications = await listStudioApplications(user.id, user.role);
  const params = await searchParams;

  return (
    <div>
      <PageHeader kicker="Studio" title="Casting Desk" lede="Manage talent applications across your productions." />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {params.updated && <p className="mb-4 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">Application updated.</p>}
        {params.error && <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{params.error}</p>}
        {applications.length === 0 ? (
          <p className="text-zinc-400">No applications yet. <Link href="/auditions" className="text-amber-400">View auditions</Link></p>
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <article key={application.applicationId} className="grid gap-5 rounded-2xl border border-white/10 bg-zinc-900/40 p-5 lg:grid-cols-[1fr_340px]">
                <div>
                  <p className="text-xs text-zinc-500">{application.productionTitle}</p>
                  <h2 className="mt-1 font-display text-xl">{application.auditionTitle}</h2>
                  <p className="mt-3 font-medium">{application.applicantName}</p>
                  <a href={`mailto:${application.applicantEmail}`} className="text-sm text-amber-400">{application.applicantEmail}</a>
                  {application.applicationNote && (
                    <div className="mt-4 rounded-xl bg-black/20 p-3">
                      <p className="text-xs tracking-widest text-zinc-500 uppercase">Applicant note</p>
                      <p className="mt-1 text-sm text-zinc-300">{application.applicationNote}</p>
                    </div>
                  )}
                </div>
                <form action={updateApplicationStatusAction} className="space-y-3">
                  <input type="hidden" name="applicationId" value={application.applicationId} />
                  <label className="block text-xs text-zinc-400">
                    Status
                    <select name="status" defaultValue={application.applicationStatus} className={fieldClass}>
                      {APPLICATION_STATUSES.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </label>
                  <label className="block text-xs text-zinc-400">
                    Internal casting note
                    <textarea name="internalNote" rows={3} defaultValue={application.internalNote} className={fieldClass} />
                  </label>
                  <button className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950">Save update</button>
                </form>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
