import type { Metadata } from "next";
import { Outfit, Syne } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { currentUser, getMarket } from "@/server/session";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const syne = Syne({ subsets: ["latin"], variable: "--font-syne" });

export const metadata: Metadata = {
  title: { default: "TheNollyWoodHub", template: "%s | TheNollyWoodHub" },
  description: "Where Nollywood talent meets opportunity. Discover actors, directors, producers, and the crew powering African film.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const market = await getMarket(user);
  return (
    <html lang="en" className={`${outfit.variable} ${syne.variable}`}>
      <body>
        <SiteHeader user={user ? { name: user.name, role: user.role } : null} market={market} />
        <main className="min-h-screen pt-16 md:pt-20">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
