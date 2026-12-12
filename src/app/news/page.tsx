import Link from "next/link";
import { PageHeader } from "@/components/cards";
import { fieldClass } from "@/components/ui";
import { NEWS_CATEGORIES } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { listNews } from "@/server/modules/industry";

export const metadata = { title: "News & Gist" };

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  const articles = await listNews({ q: params.q, category: params.category });
  return (
    <div>
      <PageHeader kicker="Desk" title="News & Gist" lede="Industry reporting, interviews, and the conversations around Nigerian film." />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <form className="flex flex-wrap gap-3">
          <input name="q" defaultValue={params.q} placeholder="Search articles..." className={`${fieldClass} max-w-sm`} />
          <select name="category" defaultValue={params.category ?? ""} className={`${fieldClass} max-w-xs`}>
            <option value="">All</option>
            {NEWS_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
          <button className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950">Search</button>
        </form>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {articles.map((article) => (
            <Link key={article.id} href={`/news/${article.slug}`} className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/40 hover:border-amber-400/40">
              {article.coverImage && <img src={article.coverImage} alt="" className="h-48 w-full object-cover" />}
              <div className="p-5">
                <p className="text-xs tracking-widest text-amber-400 uppercase">{article.category}</p>
                <h2 className="mt-2 font-display text-2xl">{article.title}</h2>
                <p className="mt-2 text-sm text-zinc-400">{article.excerpt}</p>
                <p className="mt-3 text-xs text-zinc-600">{formatDate(article.publishedAt)} · {article.authorName}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
