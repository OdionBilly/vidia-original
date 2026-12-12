import type { Metadata } from "next";
import { Outfit, Syne } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { currentUser } from "@/server/session";
import { getViewerAccess } from "@/server/modules/billing";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const syne = Syne({ subsets: ["latin"], variable: "--font-syne" });

export const metadata: Metadata = {
  title: { default: "TheNollyWoodHub", template: "%s | TheNollyWoodHub" },
  description: "Where Nollywood talent meets opportunity. Discover actors, directors, producers, and the crew powering Nigeria's film industry.",
  icons: {
    icon: "/afrovidia-logo.jpeg",
    shortcut: "/afrovidia-logo.jpeg",
    apple: "/afrovidia-logo.jpeg",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const access = user ? await getViewerAccess(user.id, user.role, user.countryCode) : null;
  return (
    <html lang="en" data-theme="dark" className={`${outfit.variable} ${syne.variable}`}>
      <body>
        <SiteHeader
          user={user ? {
            name: user.name,
            role: user.role,
            accountType: user.accountType,
            canManageCasting: Boolean(access?.entitlements.viewApplicants),
          } : null}
        />
        <main className="min-h-screen pt-16 md:pt-20">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
