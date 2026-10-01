import Link from "next/link";
import { notFound } from "next/navigation";
import { countryByCode } from "@/lib/countries";
import { formatDate } from "@/lib/format";
import { getMovie } from "@/server/modules/industry";

export const metadata = { title: "Movie" };

export default async function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const movie = await getMovie(id);
  if (!movie) notFound();
  return (
    <article className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[240px_1fr]">
      <img src={movie.posterUrl || "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&h=600&fit=crop"} alt="" className="w-full rounded-2xl object-cover" />
      <div>
        <Link href="/movies" className="text-sm text-zinc-500">Back to movies</Link>
        <p className="mt-4 text-xs tracking-widest text-amber-400 uppercase">{movie.status}</p>
        <h1 className="mt-2 font-display text-4xl font-bold">{movie.title}</h1>
        {movie.tagline && <p className="mt-2 text-zinc-400 italic">{movie.tagline}</p>}
        <p className="mt-4 text-sm text-zinc-300">Directed by {movie.director || "TBC"} · {movie.producer}</p>
        <p className="mt-1 text-sm text-zinc-500">{countryByCode(movie.countryCode).name} · {formatDate(movie.releaseDate)} {movie.rating ? `· ${movie.rating}/5` : ""}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {movie.genres.map((genre) => <span key={genre} className="rounded-full border border-white/10 px-3 py-1 text-xs">{genre}</span>)}
        </div>
        <p className="mt-6 leading-relaxed text-zinc-300">{movie.synopsis}</p>
        {movie.platforms.length > 0 && <p className="mt-4 text-sm text-zinc-400">Watch on {movie.platforms.join(", ")}</p>}
        {movie.trailerUrl && <a href={movie.trailerUrl} className="mt-4 inline-block text-amber-400">Trailer</a>}
      </div>
    </article>
  );
}
