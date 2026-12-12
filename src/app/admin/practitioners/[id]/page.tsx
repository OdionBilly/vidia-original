import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { ProfileForm } from "@/components/profile-form";
import { db } from "@/server/db";
import { practitioners } from "@/server/db/schema";
import { currentUser } from "@/server/session";

export const metadata = { title: "Edit Practitioner Profile" };

export default async function AdminEditPractitionerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect(user ? "/" : "/login");
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [row] = await db
    .select({ profile: practitioners })
    .from(practitioners)
    .where(eq(practitioners.id, id))
    .limit(1);
  if (!row) notFound();

  return (
    <div>
      <div className="mx-auto max-w-2xl px-4 pt-8 sm:px-6">
        <Link href="/admin/practitioners" className="text-sm text-zinc-400 hover:text-amber-300">
          All practitioner profiles
        </Link>
      </div>
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
        <p className="text-xs font-semibold tracking-[0.22em] text-amber-400 uppercase">Admin profile editor</p>
        <h1 className="mt-2 font-display text-3xl font-bold">{row.profile.fullName}</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Update the public profile and its media. These edits don&apos;t change the member&apos;s login details.
        </p>
        <div className="mt-6">
          <ProfileForm
            profile={row.profile}
            defaultCategory={row.profile.category}
            email={row.profile.email}
            adminProfileId={row.profile.id}
          />
        </div>
      </div>
    </div>
  );
}
