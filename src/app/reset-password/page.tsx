import { ResetForm } from "@/components/auth-forms";

export const metadata = { title: "Choose a new password" };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-4xl font-bold">Choose a new password</h1>
      <div className="mt-8">{token ? <ResetForm token={token} /> : <p className="text-sm text-zinc-400">This reset link is missing a token.</p>}</div>
    </div>
  );
}
