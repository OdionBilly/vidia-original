import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/cards";
import { requestFeatureAction } from "@/server/actions";
import { getViewerAccess } from "@/server/modules/billing";
import { profileForUser } from "@/server/modules/directory";
import { currentUser } from "@/server/session";

export const metadata = { title: "My Profile" };

export default async function MyProfilePage({ searchParams }: { searchParams: Promise<{ requested?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.accountType !== "practitioner") redirect("/discover");
  const profile = await profileForUser(user.id);
  const access = await getViewerAccess(user.id, user.role, user.countryCode);
  const params = await searchParams;
  return (
    <div>
      <PageHeader kicker="Practitioners" title="My profile" lede="This is the page casting teams see when they find you." />
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-10 sm:px-6">
        {params.requested && <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">Feature request sent to the editors.</p>}
        {profile ? (
          <>
            <Link href={`/practitioner/${profile.id}`} className="text-amber-400">View public profile</Link>
            <p className="text-sm text-zinc-400">{profile.fullName} · {profile.category} · {profile.featured ? "Featured" : "Not featured"}</p>
            <Link href="/create-profile" className="inline-flex rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950">Edit profile</Link>
            {access.entitlements.requestFeatured && !profile.featured && (
              <form action={requestFeatureAction}>
                <button className="rounded-full border border-white/15 px-4 py-2 text-sm">Request featured placement</button>
              </form>
            )}
            {!access.entitlements.requestFeatured && (
              <p className="text-sm text-zinc-500">A subscription lets you request a featured placement. <Link href="/pricing" className="text-amber-400">See plans</Link></p>
            )}
          </>
        ) : (
          <Link href="/create-profile" className="inline-flex rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950">Create your profile</Link>
        )}
      </div>
    </div>
  );
}
