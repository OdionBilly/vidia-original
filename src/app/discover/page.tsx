import { PageHeader, TalentCard } from "@/components/cards";
import { AVAILABILITY, CATEGORIES } from "@/lib/constants";
import { AFRICAN_COUNTRIES } from "@/lib/countries";
import { fieldClass } from "@/components/ui";
import { listPractitioners } from "@/server/modules/directory";

export const metadata = { title: "Discover" };

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; group?: string; availability?: string; country?: string }>;
}) {
  const params = await searchParams;
  const people = await listPractitioners({
    q: params.q,
    category: params.category,
    group: params.group,
    availability: params.availability,
    country: params.country,
  });

  return (
    <div>
      <PageHeader kicker="Explore" title="Discover Talent" lede="Find the right professional for your next project." />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <form className="grid gap-3 rounded-2xl border border-white/10 bg-zinc-900/40 p-4 md:grid-cols-4">
          <input name="q" defaultValue={params.q} placeholder="Search by name, skill, or location..." className={fieldClass} />
          <select name="category" defaultValue={params.category ?? ""} className={fieldClass}>
            <option value="">All categories</option>
            {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
          <select name="availability" defaultValue={params.availability ?? ""} className={fieldClass}>
            <option value="">Any availability</option>
            {AVAILABILITY.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select name="country" defaultValue={params.country ?? "ALL"} className={fieldClass}>
            <option value="ALL">All Africa</option>
            {AFRICAN_COUNTRIES.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
          </select>
          <button className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 md:col-span-4 md:w-fit">Search</button>
        </form>
        <p className="mt-6 text-sm text-zinc-500">{people.length} professionals found</p>
        {people.length === 0 ? (
          <p className="mt-8 text-zinc-400">No practitioners listed yet. Be the first.</p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {people.map((person) => <TalentCard key={person.id} person={person} />)}
          </div>
        )}
      </div>
    </div>
  );
}
