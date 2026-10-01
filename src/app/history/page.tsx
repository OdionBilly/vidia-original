import { PageHeader } from "@/components/cards";
import { listHistory } from "@/server/modules/industry";

const tones: Record<string, string> = {
  amber: "border-amber-500/30 bg-gradient-to-br from-amber-500/20 to-transparent text-amber-300",
  gold: "border-amber-400/30 bg-gradient-to-br from-amber-400/15 to-transparent text-amber-300",
  emerald: "border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 to-transparent text-emerald-300",
  purple: "border-purple-500/30 bg-gradient-to-br from-purple-500/15 to-transparent text-purple-300",
};

export const metadata = { title: "History of Nollywood" };

export default async function HistoryPage() {
  const eras = await listHistory();
  return (
    <div>
      <PageHeader kicker="Legacy" title="History of Nollywood" lede="From grassroots storytelling to a global industry — the people who built it." />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["2,500+", "Films / year"],
            ["1M+", "Industry workers"],
            ["100s", "Intl awards"],
            ["$1.2B", "Est. revenue"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl border border-white/10 p-4 text-center">
              <p className="font-display text-2xl text-amber-400">{value}</p>
              <p className="mt-1 text-xs text-zinc-500">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 space-y-8">
          {eras.map((era) => (
            <section key={era.id} className={`rounded-2xl border p-6 ${tones[era.tone] ?? tones.gold}`}>
              <h2 className="font-display text-2xl font-bold">{era.era}</h2>
              <p className="text-sm text-zinc-400">{era.years}</p>
              <p className="mt-4 text-sm leading-relaxed text-zinc-300">{era.description}</p>
              <ul className="mt-4 space-y-2">
                {era.events.map((event) => (
                  <li key={`${era.id}-${event.year}-${event.event}`} className="flex gap-4 text-sm">
                    <span className="w-12 shrink-0 font-semibold">{event.year}</span>
                    <span className="text-zinc-200">{event.event}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs tracking-widest text-zinc-500 uppercase">Key pioneers</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {era.pioneers.map((name) => <span key={name} className="rounded-full border border-white/15 px-2 py-1 text-xs">{name}</span>)}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
