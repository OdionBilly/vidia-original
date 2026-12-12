import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/cards";
import { formatDate } from "@/lib/format";
import { listTalentApplications } from "@/server/modules/industry";
import { currentUser } from "@/server/session";

export const metadata = { title: "My Applications" };

export default async function MyApplicationsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.accountType !== "practitioner") redirect("/discover");
  const applications = await listTalentApplications(user.id);
  return (
    <div>
      <PageHeader kicker="Talent" title="My Applications" lede="Track the status of every audition you have applied to." />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {applications.length === 0 ? (
          <p className="text-zinc-400">You have not applied to any auditions yet. <Link href="/auditions" className="text-amber-400">Find an audition</Link></p>
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <Link
                key={application.applicationId}
                href={`/auditions/${application.auditionId}`}
                className="block rounded-2xl border border-white/10 bg-zinc-900/40 p-5 hover:border-amber-400/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-zinc-500">{application.productionTitle}</p>
                    <h2 className="mt-1 font-display text-xl">{application.auditionTitle}</h2>
                  </div>
                  <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-zinc-950">
                    {application.applicationStatus}
                  </span>
                </div>
                <p className="mt-3 text-sm text-zinc-500">
                  Applied {formatDate(application.applicationCreatedAt)}
                  {application.deadline ? ` · Deadline ${formatDate(application.deadline)}` : ""}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
