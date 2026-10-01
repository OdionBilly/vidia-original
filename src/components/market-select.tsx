"use client";

import { useRouter } from "next/navigation";
import { AFRICAN_COUNTRIES } from "@/lib/countries";

export function MarketSelect({ market }: { market: string }) {
  const router = useRouter();
  return (
    <label className="hidden items-center gap-2 text-xs text-zinc-400 md:flex">
      Market
      <select
        aria-label="Market"
        defaultValue={market}
        className="rounded-full border border-white/10 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-200 outline-none"
        onChange={(event) => {
          document.cookie = `hub_market=${event.target.value}; path=/; max-age=31536000; samesite=lax`;
          router.refresh();
        }}
      >
        {AFRICAN_COUNTRIES.map((country) => (
          <option key={country.code} value={country.code}>
            {country.name}
          </option>
        ))}
      </select>
    </label>
  );
}
