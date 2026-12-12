import Link from "next/link";
import { ResendVerificationForm, VerifyEmailForm } from "@/components/auth-forms";

export const metadata = { title: "Verify Email" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <p className="text-xs tracking-[0.25em] text-amber-400 uppercase">Account security</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Verify your email</h1>
      <p className="mt-2 text-sm text-zinc-400">
        {token
          ? "Confirm that this email address belongs to you."
          : "Enter your email and we will send a fresh verification link if your account needs one."}
      </p>
      <div className="mt-8">
        {token ? <VerifyEmailForm token={token} /> : <ResendVerificationForm />}
      </div>
      <p className="mt-4 text-sm text-zinc-500">
        <Link href="/login" className="text-amber-400">Back to sign in</Link>
      </p>
    </div>
  );
}
