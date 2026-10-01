import Link from "next/link";
import { Clapperboard } from "lucide-react";
import { countryByCode } from "@/lib/countries";
import { logoutAction } from "@/server/actions";
import { MarketSelect } from "./market-select";

const menus = [
  {
    label: "Talent",
    href: "/discover?category=Actor",
    items: [
      { label: "Actors", href: "/discover?category=Actor" },
      { label: "Directors", href: "/discover?category=Director" },
      { label: "Producers", href: "/discover?category=Producer" },
    ],
  },
  {
    label: "Discover",
    href: "/discover",
    items: [
      { label: "All Talent", href: "/discover" },
      { label: "By Category", href: "/categories" },
      { label: "History & Pioneers", href: "/history" },
      { label: "Industry Guilds", href: "/guilds" },
    ],
  },
  {
    label: "Content",
    href: "/news",
    items: [
      { label: "News & Gist", href: "/news" },
      { label: "Movies", href: "/movies" },
      { label: "Auditions", href: "/auditions" },
    ],
  },
];

export function SiteHeader({
  user,
  market,
}: {
  user: { name: string; role: string } | null;
  market: string;
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-20 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 text-zinc-950">
            <Clapperboard className="h-5 w-5" />
          </span>
          <span className="leading-none">
            <span className="block font-display text-lg tracking-[0.18em] text-amber-400">NOLLYWOOD</span>
            <span className="block text-[10px] tracking-[0.28em] text-zinc-500 uppercase">The Hub</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {menus.map((menu) => (
            <div key={menu.label} className="group relative">
              <Link href={menu.href} className="rounded-full px-3 py-2 text-sm text-zinc-300 hover:text-white">
                {menu.label}
              </Link>
              <div className="invisible absolute top-full left-0 z-20 min-w-48 rounded-xl border border-white/10 bg-zinc-950 p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
                {menu.items.map((item) => (
                  <Link key={item.href} href={item.href} className="block rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <Link href="/awards" className="rounded-full px-3 py-2 text-sm text-zinc-300 hover:text-white">Awards</Link>
          <Link href="/contact" className="rounded-full px-3 py-2 text-sm text-zinc-300 hover:text-white">Contact Us</Link>
          <Link href="/careers" className="rounded-full px-3 py-2 text-sm text-zinc-300 hover:text-white">Careers</Link>
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <span className="hidden text-xs text-zinc-500 md:inline">{countryByCode(market).name}</span>
          ) : (
            <MarketSelect market={market} />
          )}
          {user ? (
            <details className="relative">
              <summary className="cursor-pointer list-none rounded-full border border-white/10 px-3 py-1.5 text-sm text-zinc-200">
                {user.name.split(" ")[0]}
              </summary>
              <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-white/10 bg-zinc-950 p-2 shadow-xl">
                <Link href="/account" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/5">Account</Link>
                <Link href="/my-profile" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/5">My Profile</Link>
                <Link href="/pricing" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/5">Pricing</Link>
                {user.role === "admin" && (
                  <Link href="/admin" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/5">Admin</Link>
                )}
                <form action={logoutAction}>
                  <button className="w-full rounded-lg px-3 py-2 text-left text-sm text-zinc-400 hover:bg-white/5">Sign out</button>
                </form>
              </div>
            </details>
          ) : (
            <>
              <Link href="/login" className="text-sm text-zinc-300 hover:text-white">Sign In</Link>
              <Link href="/register" className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-300">
                Join The Hub
              </Link>
            </>
          )}
        </div>
      </div>
      <details className="border-t border-white/5 lg:hidden">
        <summary className="cursor-pointer px-4 py-2 text-xs tracking-widest text-zinc-500 uppercase">Menu</summary>
        <div className="grid gap-1 px-4 pb-4">
          {[
            ["/discover", "All Talent"],
            ["/categories", "Categories"],
            ["/auditions", "Auditions"],
            ["/movies", "Movies"],
            ["/news", "News"],
            ["/awards", "Awards"],
            ["/guilds", "Guilds"],
            ["/history", "History"],
            ["/pricing", "Pricing"],
            ["/contact", "Contact"],
            ["/careers", "Careers"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="rounded-lg px-2 py-2 text-sm text-zinc-300">
              {label}
            </Link>
          ))}
        </div>
      </details>
    </header>
  );
}
