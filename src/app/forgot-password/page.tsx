import { headers } from "next/headers";
import { ForgotForm } from "@/components/auth-forms";

export const metadata = { title: "Forgot Password" };

export default async function ForgotPage() {
  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-4xl font-bold">Reset password</h1>
      <p className="mt-2 text-sm text-zinc-400">We will prepare a one-hour link for that email.</p>
      <div className="mt-8"><ForgotForm origin={`${proto}://${host}`} /></div>
    </div>
  );
}
