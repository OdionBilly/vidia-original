import Link from "next/link";
import { redirect } from "next/navigation";
import { featureAction } from "@/server/actions";
import { listPractitioners } from "@/server/modules/directory";
import { currentUser } from "@/server/session";

export const metadata = { title: "Admin" };

export default async function AdminPage() {
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect("/");
  const people = await listPractitioners({});
  const requests = people.filter((person) => person.featureRequested);
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">Editorial desk</h1>
      <div className="mt-4 flex gap-4 text-sm">
        <Link href="/admin/news" className="text-amber-400">Publish news</Link>
        <Link href="/auditions/new" className="text-amber-400">Post audition</Link>
      </div>
      {requests.length > 0 && <p className="mt-6 text-sm text-amber-300">{requests.length} feature request{requests.length === 1 ? "" : "s"} waiting.</p>}
      <ul className="mt-6 divide-y divide-white/10">
        {people.map((person) => (
          <li key={person.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="font-medium">{person.fullName}</p>
              <p className="text-xs text-zinc-500">{person.category} · {person.countryCode} {person.featureRequested ? "· requested" : ""}</p>
            </div>
            <form action={featureAction}>
              <input type="hidden" name="id" value={person.id} />
              <input type="hidden" name="featured" value={person.featured ? "false" : "true"} />
              <button className="rounded-full border border-white/15 px-3 py-1 text-xs">{person.featured ? "Unfeature" : "Feature"}</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
