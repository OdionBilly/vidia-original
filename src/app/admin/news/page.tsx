import { redirect } from "next/navigation";
import { NewsForm } from "@/components/content-forms";
import { currentUser } from "@/server/session";

export const metadata = { title: "Publish news" };

export default async function AdminNewsPage() {
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect("/");
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">Publish a story</h1>
      <div className="mt-8"><NewsForm countryCode={user.countryCode} /></div>
    </div>
  );
}
