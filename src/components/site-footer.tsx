import Link from "next/link";
import Image from "next/image";

export function SiteFooter() {
  const columns = [
    {
      title: "Discover",
      links: [
        ["/discover", "All Talent"],
        ["/categories", "Categories"],
        ["/guilds", "Industry Guilds"],
        ["/history", "History & Pioneers"],
      ],
    },
    {
      title: "Content",
      links: [
        ["/news", "News & Gist"],
        ["/movies", "Movies"],
        ["/auditions", "Auditions"],
        ["/awards", "Awards"],
      ],
    },
    {
      title: "For Practitioners",
      links: [
        ["/create-profile", "Create Profile"],
        ["/my-profile", "My Profile"],
        ["/auditions", "Find Auditions"],
        ["/pricing", "Subscriptions"],
      ],
    },
    {
      title: "Connect",
      links: [
        ["/contact", "Contact Us"],
        ["/careers", "Careers"],
        ["/account", "Account"],
      ],
    },
  ];
  return (
    <footer className="border-t border-white/10 bg-zinc-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-5">
        <div className="md:col-span-1">
          <Link href="/" aria-label="Afrovidia Entertainment Hub">
            <Image
              src="/afrovidia-logo.jpeg"
              alt="Afrovidia Entertainment Hub"
              width={64}
              height={72}
              className="h-16 w-16 object-contain"
            />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-zinc-500">
            The one-stop platform connecting Nollywood&apos;s finest talent with opportunities.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-semibold">{column.title}</h2>
            <ul className="mt-3 space-y-2 text-sm text-zinc-500">
              {column.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-amber-400">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/5 py-6 text-center text-xs text-zinc-600">
        <p>© {new Date().getFullYear()} TheNollyWoodHub. All rights reserved.</p>
        <p className="mt-1">Built with passion for Nollywood</p>
      </div>
    </footer>
  );
}
