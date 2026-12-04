import Link from "next/link";
import { PageHeader, TalentCard } from "@/components/cards";
import { CategoryIcon } from "@/components/category-icon";
import { AnimatedHeroHeading } from "@/components/animated-hero-heading";
import { HeroStage } from "@/components/hero-stage";
import { CATEGORIES } from "@/lib/constants";
import { categoryCounts, directoryStats, listPractitioners } from "@/server/modules/directory";
import { openAuditionCount } from "@/server/modules/industry";

export default async function HomePage() {
  const [featured, counts, stats, openCalls] = await Promise.all([
    listPractitioners({}),
    categoryCounts(),
    directoryStats(),
    openAuditionCount(),
  ]);
  const spotlight = featured.filter((person) => person.featured).slice(0, 4);
  const shown = spotlight.length ? spotlight : featured.slice(0, 4);
  const actors = featured.filter((person) => person.category === "Actor");
  const actorSpotlight = actors.filter((person) => person.featured).slice(0, 4);
  const heroActors = actorSpotlight.length ? actorSpotlight : actors.slice(0, 4);

  return (
    <div>
      <HeroStage
        actors={heroActors.map(({ id, fullName, location, profilePhoto }) => ({
          id,
          fullName,
          location,
          profilePhoto,
        }))}
        footer={
          <dl className="mx-auto grid max-w-3xl grid-cols-3 gap-4 text-center">
            {[
              [String(stats.practitioners), "Professionals"],
              [String(stats.countries), "Countries"],
              [String(openCalls), "Open calls"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="font-display text-2xl text-amber-400">{value}</dt>
                <dd className="mt-1 text-[10px] tracking-widest text-zinc-300 uppercase sm:text-xs">{label}</dd>
              </div>
            ))}
          </dl>
        }
      >
        <p className="text-xs font-semibold tracking-[0.28em] text-amber-400 uppercase">Nollywood&apos;s premier talent platform</p>
        <AnimatedHeroHeading />
        <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300 sm:mt-5 sm:text-lg">
          Discover actors, directors, producers, and every creative professional powering the Nigerian film industry — and the wider continent — all in one place.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 sm:mt-7">
          <Link href="/discover" className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-zinc-950">Discover Talent</Link>
          <Link href="/create-profile" className="rounded-full border border-white/20 bg-black/30 px-5 py-2.5 text-sm backdrop-blur-sm">List Your Profile</Link>
        </div>
      </HeroStage>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs tracking-[0.25em] text-amber-400 uppercase">Spotlight</p>
            <h2 className="mt-2 font-display text-3xl font-bold">Featured Talent</h2>
          </div>
          <Link href="/discover" className="text-sm text-zinc-400 hover:text-amber-400">View all</Link>
        </div>
        {shown.length === 0 ? (
          <p className="text-zinc-500">No practitioners listed yet. Be the first.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((person) => <TalentCard key={person.id} person={person} />)}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs tracking-[0.25em] text-zinc-500 uppercase">Browse by</p>
            <h2 className="mt-2 font-display text-3xl font-bold">Categories</h2>
          </div>
          <Link href="/categories" className="text-sm text-zinc-400 hover:text-amber-400">All categories</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.slice(0, 9).map((category) => (
            <Link key={category} href={`/discover?category=${encodeURIComponent(category)}`} className="group hover-lift flex flex-col items-center rounded-2xl border border-white/10 bg-zinc-900/40 p-6 text-center">
              <CategoryIcon category={category} />
              <h3 className="mt-4 font-display text-xl">{category}</h3>
              <p className="mt-1 text-sm text-zinc-500">{counts.get(category) ?? 0} professionals</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
          <p className="text-xs tracking-[0.25em] text-amber-400 uppercase">Ready to shine?</p>
          <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">Your talent deserves visibility</h2>
          <p className="mx-auto mt-4 max-w-2xl text-zinc-400">
            Whether you are an established professional or a rising star, TheNollyWoodHub is your stage. Create your profile and let the industry find you.
          </p>
          <Link href="/create-profile" className="mt-8 inline-flex rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-zinc-950">Create your profile</Link>
        </div>
      </section>
    </div>
  );
}
