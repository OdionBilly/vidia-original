import { PageHeader } from "@/components/cards";
import { listAwards } from "@/server/modules/industry";

export const metadata = { title: "Awards" };

export default async function AwardsPage() {
  const rows = await listAwards();
  return (
    <div>
      <PageHeader kicker="Recognition" title="Awards" lede="Wins and the films they came from." />
      <div className="mx-auto grid max-w-5xl gap-4 px-4 py-10 sm:px-6">
        {rows.map((award) => (
          <article key={award.id} className="rounded-2xl border border-white/10 bg-zinc-900/40 p-5">
            <p className="text-xs tracking-widest text-amber-400 uppercase">{award.year} · {award.category}</p>
            <h2 className="mt-2 font-display text-2xl">{award.winnerName}</h2>
            <p className="text-sm text-zinc-400">{award.movieTitle}</p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">{award.description}</p>
            {award.nominees.length > 0 && (
              <p className="mt-3 text-xs text-zinc-500">Also in the conversation: {award.nominees.join(", ")}</p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
