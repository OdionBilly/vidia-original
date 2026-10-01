"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-3xl">The hub could not load this page</h1>
      <p className="mt-3 text-sm text-zinc-400">If this is a fresh checkout, start Postgres and run the database setup.</p>
      <button onClick={reset} className="mt-6 rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950">Try again</button>
    </div>
  );
}
