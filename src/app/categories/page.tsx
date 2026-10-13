import Link from "next/link";
import { PageHeader } from "@/components/cards";
import { CategoryIcon } from "@/components/category-icon";
import { CATEGORIES } from "@/lib/constants";
import { categoryCounts } from "@/server/modules/directory";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const counts = await categoryCounts();
  return (
    <div>
      <PageHeader kicker="Browse" title="Categories" lede="Every chair on a Nollywood call sheet, from lead actor to location scout." />
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {CATEGORIES.map((category) => (
          <Link key={category} href={`/discover?category=${encodeURIComponent(category)}`} className="flex flex-col items-center rounded-2xl border border-white/10 bg-zinc-900/40 p-6 text-center hover:border-amber-400/40">
            <CategoryIcon category={category} />
            <h2 className="mt-4 font-display text-2xl">{category}</h2>
            <p className="mt-3 text-xs tracking-wider text-amber-400 uppercase">{counts.get(category) ?? 0} professionals</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
