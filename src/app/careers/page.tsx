import { PageHeader } from "@/components/cards";
import { listJobs } from "@/server/modules/industry";

export const metadata = { title: "Careers" };

export default async function CareersPage() {
  const openings = await listJobs();
  return (
    <div>
      <PageHeader kicker="Join the team" title="Careers" lede="Help build the home of Nigerian screen talent. We want people who care about the films and the people who make them." />
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
        {openings.map((job) => (
          <article key={job.id} className="rounded-2xl border border-white/10 p-5">
            <h2 className="font-display text-2xl">{job.title}</h2>
            <p className="mt-2 text-sm text-zinc-400">{job.description}</p>
            <p className="mt-3 text-xs text-zinc-500">{job.type} · {job.location}</p>
            <a href={`mailto:careers@thenollywoodhub.test?subject=${encodeURIComponent(job.title)}`} className="mt-4 inline-block text-sm text-amber-400">Apply by email</a>
          </article>
        ))}
      </div>
    </div>
  );
}
