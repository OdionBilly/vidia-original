import Link from "next/link";
import { LoginForm } from "@/components/auth-forms";

export const metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <p className="text-xs tracking-[0.25em] text-amber-400 uppercase">Welcome back</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Sign in</h1>
      <div className="mt-8"><LoginForm /></div>
      <p className="mt-4 text-sm text-zinc-500">
        <Link href="/forgot-password" className="text-amber-400">Forgot password</Link>
        <span> · </span>
        <Link href="/verify-email" className="text-amber-400">Verify email</Link>
        <span> · </span>
        <Link href="/register" className="text-amber-400">Create an account</Link>
      </p>
    </div>
  );
}
