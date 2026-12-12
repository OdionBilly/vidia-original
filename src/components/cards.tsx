import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Practitioner } from "@/server/db/schema";
import { Portrait } from "./portrait";

export function TalentCard({ person }: { person: Practitioner }) {
  return (
    <Link href={`/practitioner/${person.id}`} className="group hover-lift overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60">
      <div className="relative aspect-[4/5] overflow-hidden">
        <Portrait src={person.profilePhoto} name={person.fullName} className="h-full w-full transition duration-500 ease-out group-hover:scale-105" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {person.featured && <span className="rounded-full bg-amber-400 px-2 py-1 text-[10px] font-bold tracking-wider text-zinc-950 uppercase">Featured</span>}
          <span className="availability-badge rounded-full bg-black/70 px-2 py-1 text-[10px] text-white">{person.availability}</span>
        </div>
      </div>
      <div className="space-y-1 p-4">
        <h3 className="font-display text-lg font-semibold group-hover:text-amber-400">{person.fullName}</h3>
        <p className="text-sm text-amber-400">{person.category}</p>
        <p className="flex items-center gap-1 text-xs text-zinc-500">
          <MapPin className="h-3 w-3" />
          {person.location} · {person.experienceYears} yrs
        </p>
      </div>
    </Link>
  );
}

export function PageHeader({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <div className="border-b border-white/10 bg-zinc-900/40">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <p className="text-xs font-semibold tracking-[0.25em] text-amber-400 uppercase">{kicker}</p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">{title}</h1>
        {lede && <p className="mt-3 max-w-2xl text-zinc-400">{lede}</p>}
      </div>
    </div>
  );
}
