import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile-form";
import { PageHeader } from "@/components/cards";
import { profileForUser } from "@/server/modules/directory";
import { currentUser } from "@/server/session";

export const metadata = { title: "Create Profile" };

export default async function CreateProfilePage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.accountType !== "practitioner") redirect("/discover");
  const profile = await profileForUser(user.id);
  return (
    <div>
      <PageHeader kicker="Practitioners" title={profile ? "Edit your profile" : "List your profile"} lede="Tell casting directors where you are, what you do, and how to reach you." />
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <ProfileForm profile={profile} defaultCategory={user.practitionerType ?? "Actor"} email={user.email} />
      </div>
    </div>
  );
}
