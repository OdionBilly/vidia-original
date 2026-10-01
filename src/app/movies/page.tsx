import Link from "next/link";
import { PageHeader } from "@/components/cards";
import { fieldClass } from "@/components/ui";
import { countryByCode } from "@/lib/countries";
import { listMovies } from "@/server/modules/industry";

export const metadata = { title: "Movies" };

export default async function MoviesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const films = await listMovies(q);
  return (
    <div>
      <PageHeader kicker="Screen" title="Movies" lede="Titles shaping the current African slate, from streaming hits to films still in production." />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <form>
          <input name="q" defaultValue={q} placeholder="Search movies, directors..." className={`${fieldClass} max-w-md`} />
        </form>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {films.map((movie) => (
            <Link key={movie.id} href={`/movies/${movie.id}`} className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/40 hover:border-amber-400/40">
              <img src={movie.posterUrl || "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&h=600&fit=crop"} alt="" className="aspect-[2/3] w-full object-cover" />
              <div className="p-4">
                <p className="text-xs text-amber-400">{movie.status} · {countryByCode(movie.countryCode).name}</p>
                <h2 className="mt-1 font-display text-xl">{movie.title}</h2>
                <p className="text-sm text-zinc-500">{movie.director}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
