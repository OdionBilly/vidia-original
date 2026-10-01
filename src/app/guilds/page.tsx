import { PageHeader } from "@/components/cards";
import { listGuilds } from "@/server/modules/industry";

export const metadata = { title: "Industry Guilds" };

export default async function GuildsPage() {
  const rows = await listGuilds();
  return (
    <div>
      <PageHeader kicker="Industry bodies" title="Industry Guilds" lede="The organisations that hold standards, welfare, and a shared voice for the people who make the films." />
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-10 sm:px-6 md:grid-cols-2">
        {rows.map((guild) => (
          <article key={guild.id} className="rounded-2xl border border-white/10 p-5">
            <p className="text-xs tracking-widest text-amber-400 uppercase">{guild.abbreviation} · {guild.category}</p>
            <h2 className="mt-2 font-display text-2xl">{guild.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{guild.description}</p>
            {guild.foundedYear && <p className="mt-3 text-xs text-zinc-600">Founded {guild.foundedYear}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
