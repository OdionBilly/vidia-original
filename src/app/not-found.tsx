import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-4xl">That page is not on the call sheet</h1>
      <Link href="/" className="mt-6 inline-block text-amber-400">Back home</Link>
    </div>
  );
}
