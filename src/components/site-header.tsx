import Link from "next/link";
import { Clapperboard, Search } from "lucide-react";
import { logoutAction } from "@/server/actions";
import { ThemeToggle } from "./theme-toggle";

const menus = [
  {
    label: "Actor",
    href: "/discover?category=Actor",
    items: [{ label: "All Actors", href: "/discover?category=Actor" }],
  },
  {
    label: "Producer",
    href: "/discover?category=Producer",
    items: [{ label: "All Producers", href: "/discover?category=Producer" }],
  },
  {
    label: "Crew",
    href: "/discover?group=crew",
    items: [
      { label: "All Crew", href: "/discover?group=crew" },
      { label: "Directors", href: "/discover?category=Director" },
      { label: "Writers", href: "/discover?category=Writer" },
      { label: "Editors", href: "/discover?category=Editor" },
      { label: "Cinematographers", href: "/discover?category=Cinematographer" },
      { label: "Sound Engineers", href: "/discover?category=Sound+Engineer" },
      { label: "Makeup Artists", href: "/discover?category=Makeup+Artist" },
      { label: "Costume Designers", href: "/discover?category=Costume+Designer" },
      { label: "Location Scouts", href: "/discover?category=Location+Scout" },
      { label: "Equipment Rental", href: "/discover?category=Equipment+Rental" },
      { label: "Production Managers", href: "/discover?category=Production+Manager" },
      { label: "Stunt Coordinators", href: "/discover?category=Stunt+Coordinator" },
      { label: "Art Directors", href: "/discover?category=Art+Director" },
      { label: "Casting Directors", href: "/discover?category=Casting+Director" },
    ],
  },
];

export function SiteHeader({
  user,
}: {
  user: { name: string; role: string; accountType: string; canManageCasting?: boolean } | null;
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-3 md:h-20 sm:gap-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 text-zinc-950">
            <Clapperboard className="h-5 w-5" />
          </span>
          <span className="leading-none">
            <span className="block font-display text-lg tracking-[0.18em] text-amber-400">NOLLYWOOD</span>
            <span className="block text-[10px] tracking-[0.28em] text-zinc-500 uppercase">The Hub</span>
          </span>
        </Link>
        <form action="/discover" role="search" className="relative min-w-0 max-w-xs flex-1">
          <label htmlFor="header-talent-search" className="sr-only">Search talent</label>
          <input
            id="header-talent-search"
            name="q"
            type="search"
            placeholder="Search talent..."
            className="w-full rounded-full border border-white/10 bg-white/5 py-2 pl-3 pr-9 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-amber-400"
          />
          <button
            type="submit"
            aria-label="Search talent"
            className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full p-1.5 text-zinc-400 hover:text-amber-400"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
        <nav aria-label="Talent categories" className="hidden shrink-0 items-center gap-1 lg:flex">
          {menus.map((menu) => (
            <div key={menu.label} className="group relative">
              <Link href={menu.href} className="rounded-full px-2 py-2 text-sm text-zinc-300 hover:text-white xl:px-3">
                {menu.label}
              </Link>
              <div className="invisible absolute top-full left-0 z-20 max-h-[70vh] min-w-48 overflow-y-auto rounded-xl border border-white/10 bg-zinc-950 p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
                {menu.items.map((item) => (
                  <Link key={item.href} href={item.href} className="block rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {user ? (
            <details className="relative">
              <summary className="cursor-pointer list-none rounded-full border border-white/10 px-3 py-1.5 text-sm text-zinc-200">
                {user.name.split(" ")[0]}
              </summary>
              <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-white/10 bg-zinc-950 p-2 shadow-xl">
                <Link href="/account" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/5">Account</Link>
                {user.accountType === "practitioner" && (
                  <>
                    <Link href="/my-profile" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/5">My Profile</Link>
                    <Link href="/my-applications" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/5">My Applications</Link>
                  </>
                )}
                {user.canManageCasting && (
                  <Link href="/casting" className="block rounded-lg px-3 py-2 text-sm text-amber-400 hover:bg-white/5">Casting Desk</Link>
                )}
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
            ["/discover?category=Actor", "Actors"],
            ["/discover?category=Producer", "Producers"],
            ["/discover?group=crew", "Crew"],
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
