import Link from "next/link";
import { redirect } from "next/navigation";
import { Portrait } from "@/components/portrait";
import { listPractitioners } from "@/server/modules/directory";
import { currentUser } from "@/server/session";

export const metadata = { title: "Manage Practitioner Profiles" };

export default async function AdminPractitionersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect(user ? "/" : "/login");
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 120);
  const people = await listPractitioners({ q: query || undefined });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/admin" className="text-sm text-zinc-400 hover:text-amber-300">Back to admin dashboard</Link>
      <p className="mt-8 text-xs font-semibold tracking-[0.22em] text-amber-400 uppercase">Talent desk</p>
      <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Manage practitioner profiles</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
        Review profile completeness, edit professional details, and upload profile photos or video reels.
      </p>

      <form action="/admin/practitioners" role="search" className="mt-8 flex gap-2">
        <label htmlFor="profile-search" className="sr-only">Search practitioner profiles</label>
        <input
          id="profile-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search by name, role, location, or bio"
          className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-amber-400"
        />
        <button type="submit" className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-zinc-950">
          Search
        </button>
      </form>

      <p className="mt-6 text-sm text-zinc-500">
        {people.length} {people.length === 1 ? "profile" : "profiles"}{query ? ` matching "${query}"` : ""}
      </p>
      {people.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-white/10 bg-zinc-900/40 px-5 py-10 text-center">
          <p className="font-medium text-zinc-200">No profiles found</p>
          <p className="mt-1 text-sm text-zinc-500">Try a different search term.</p>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/40">
          {people.map((person) => {
            const checklist = [
              Boolean(person.profilePhoto),
              person.bio.trim().length >= 20,
              Boolean(person.clipUrl || person.showreelUrl),
              Boolean(person.email || person.phone),
              person.notableWorks.length > 0,
            ];
            const completed = checklist.filter(Boolean).length;
            return (
              <li key={person.id} className="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/10">
                  <Portrait src={person.profilePhoto} name={person.fullName} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-semibold text-zinc-100">{person.fullName}</h2>
                    {person.featured && (
                      <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm text-zinc-400">
                    {person.category} · {person.location || "Location not set"}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {completed}/5 profile essentials: photo, bio, reel, contact, and notable works
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Link href={`/practitioner/${person.id}`} className="text-sm text-zinc-400 hover:text-white">
                    View
                  </Link>
                  <Link
                    href={`/admin/practitioners/${person.id}`}
                    className="rounded-full border border-amber-400/30 px-4 py-2 text-sm font-medium text-amber-200 hover:bg-amber-400/10"
                  >
                    Edit profile
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
