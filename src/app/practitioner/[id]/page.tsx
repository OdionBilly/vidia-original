import Link from "next/link";
import { notFound } from "next/navigation";
import { CommentForm, LikeForm, RatingForm, ShareProfileButton } from "@/components/engagement-forms";
import { Portrait } from "@/components/portrait";
import { countryByCode } from "@/lib/countries";
import { formatDate } from "@/lib/format";
import { getPractitioner } from "@/server/modules/directory";
import { currentUser } from "@/server/session";

export const metadata = { title: "Practitioner Profile" };

export default async function PractitionerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  const data = await getPractitioner(id, user?.id);
  if (!data) notFound();
  const { person, score, reviews, comments, likeCount, liked } = data;

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[320px_1fr]">
      <aside className="space-y-4">
        <div className="group overflow-hidden rounded-2xl">
          <Portrait src={person.profilePhoto} name={person.fullName} className="aspect-[4/5] w-full transition duration-700 ease-out group-hover:scale-105" />
        </div>
        <div className="rounded-2xl border border-white/10 p-4 text-sm">
          <h2 className="font-display text-lg">Contact</h2>
          {person.email && <a className="mt-2 block text-amber-400" href={`mailto:${person.email}`}>{person.email}</a>}
          {person.phone && <p className="mt-1 text-zinc-300">{person.phone}</p>}
          {person.instagram && <p className="mt-1 text-zinc-400">@{person.instagram}</p>}
          {person.website && <a className="mt-1 block text-zinc-400" href={person.website}>{person.website}</a>}
          {person.showreelUrl && <a className="mt-3 inline-block text-amber-400" href={person.showreelUrl}>Watch showreel</a>}
        </div>
        <div className="rounded-2xl border border-white/10 p-4">
          <p className="text-xs tracking-widest text-zinc-500 uppercase">Professional rating</p>
          <p className="mt-2 font-display text-4xl text-amber-400">{score.count ? score.overall : "—"}</p>
          <p className="text-sm text-zinc-500">{score.count} ratings</p>
        </div>
      </aside>
      <article>
        <Link href="/discover" className="text-sm text-zinc-500 hover:text-amber-400">Back to Discover</Link>
        <div className="mt-4 flex flex-wrap gap-2">
          {person.featured && <span className="rounded-full bg-amber-400 px-2 py-1 text-[10px] font-bold tracking-wider text-zinc-950 uppercase">Featured</span>}
          <span className="availability-badge rounded-full border border-white/10 px-2 py-1 text-xs">{person.availability}</span>
        </div>
        <h1 className="mt-3 font-display text-4xl font-bold">{person.fullName}</h1>
        <p className="mt-2 text-amber-400">{person.category}</p>
        {person.secondaryRoles.length > 0 && (
          <p className="mt-1 text-sm text-zinc-400">Also works as {person.secondaryRoles.join(" · ")}</p>
        )}
        <p className="mt-1 text-sm text-zinc-400">{person.location} · {countryByCode(person.countryCode).name}</p>
        <p className="mt-1 text-sm text-zinc-500">{person.experienceYears} years experience</p>
        <div className="mt-4 flex flex-wrap items-start gap-3">
          {user ? (
            <LikeForm practitionerId={person.id} initialCount={likeCount} initialLiked={liked} />
          ) : (
            <Link href="/login" className="inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-sm">
              <span className="mr-2" aria-hidden="true">♥</span>Like · {likeCount}
            </Link>
          )}
          <ShareProfileButton />
        </div>
        {person.clipUrl && (
          <section className="mt-8">
            <h2 className="font-display text-2xl">Video reel</h2>
            <video
              src={person.clipUrl}
              controls
              playsInline
              preload="metadata"
              className="mt-3 aspect-video w-full rounded-xl border border-white/10 bg-black"
            >
              Your browser does not support video playback.
            </video>
          </section>
        )}
        {person.rateRange && <p className="mt-4 text-sm">Rate: {person.rateRange}</p>}
        <h2 className="mt-10 font-display text-2xl">About</h2>
        <p className="mt-3 leading-relaxed whitespace-pre-wrap text-zinc-300">{person.bio}</p>
        {person.notableWorks.length > 0 && (
          <>
            <h2 className="mt-10 font-display text-2xl">Body of work</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {person.notableWorks.map((work) => (
                <li key={work} className="rounded-full border border-white/10 px-3 py-1 text-sm">{work}</li>
              ))}
            </ul>
          </>
        )}
        <section className="mt-10 space-y-4">
          <h2 className="font-display text-2xl">Ratings</h2>
          {reviews.length === 0 && <p className="text-sm text-zinc-500">No ratings yet.</p>}
          {reviews.map((review) => (
            <div key={review.id} className="rounded-xl border border-white/10 p-4">
              <p className="text-sm font-medium">{review.name} · {review.overall}/5</p>
              <p className="mt-1 text-xs text-zinc-500">Professionalism {review.professionalism} · Skill {review.skillLevel} · Collaboration {review.collaboration}</p>
              {review.review && <p className="mt-2 text-sm text-zinc-300">{review.review}</p>}
              <p className="mt-2 text-xs text-zinc-600">{formatDate(review.createdAt)}</p>
            </div>
          ))}
          {user ? <RatingForm practitionerId={person.id} /> : <Link href="/login" className="text-sm text-amber-400">Sign in to rate</Link>}
        </section>
        <section className="mt-10 space-y-4">
          <h2 className="font-display text-2xl">Viewer reactions</h2>
          {comments.length === 0 && <p className="text-sm text-zinc-500">Be the first to share a reaction.</p>}
          {comments.map((comment) => (
            <div key={comment.id} className="rounded-xl border border-white/10 p-4">
              <p className="text-sm font-medium">{comment.name} {comment.constructive && <span className="text-xs text-amber-400">· constructive</span>}</p>
              <p className="mt-2 text-sm text-zinc-300">{comment.body}</p>
            </div>
          ))}
          {user ? <CommentForm targetType="practitioner" targetId={person.id} /> : <Link href="/login" className="text-sm text-amber-400">Sign in to react</Link>}
        </section>
      </article>
    </div>
  );
}
