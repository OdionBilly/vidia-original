import { redirect } from "next/navigation";
import { AuditionForm } from "@/components/content-forms";
import { PageHeader } from "@/components/cards";
import { getViewerAccess } from "@/server/modules/billing";
import { currentUser } from "@/server/session";

export const metadata = { title: "Post an audition" };

export default async function NewAuditionPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const access = await getViewerAccess(user.id, user.role, user.countryCode);
  if (!access.entitlements.postAuditions) redirect("/auditions");
  return (
    <div>
      <PageHeader kicker="Studio" title="Post an audition" lede="This call will appear to talent across Nigeria." />
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <AuditionForm email={user.email} />
      </div>
    </div>
  );
}
