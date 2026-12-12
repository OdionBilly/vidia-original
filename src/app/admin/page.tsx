import Link from "next/link";
import { redirect } from "next/navigation";
import Image from "next/image";
import {
  ArrowUpRight,
  Clapperboard,
  Film,
  LayoutDashboard,
  Newspaper,
  Plus,
  Sparkles,
  UsersRound,
  Video,
} from "lucide-react";
import { count } from "drizzle-orm";
import { featureAction } from "@/server/actions";
import { db } from "@/server/db";
import { users } from "@/server/db/schema";
import { listPractitioners } from "@/server/modules/directory";
import { listNews, listAuditions, listStudioApplications } from "@/server/modules/industry";
import { currentUser } from "@/server/session";

export const metadata = { title: "Admin" };

const navigation = [
  { label: "Overview", href: "#overview", icon: LayoutDashboard },
  { label: "Talent & requests", href: "#talent", icon: UsersRound },
  { label: "Auditions & casting", href: "#casting", icon: Video },
  { label: "Editorial", href: "#editorial", icon: Newspaper },
];

function formatDate(value: Date | string | null | undefined) {
  if (!value) return "Date not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  href,
}: {
  label: string;
  value: number;
  detail: string;
  icon: typeof UsersRound;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-white/10 bg-zinc-900/50 p-5 transition hover:border-amber-400/40 hover:bg-zinc-900/80"
    >
      <div className="flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-amber-300">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <ArrowUpRight className="h-4 w-4 text-zinc-600 transition group-hover:text-amber-300" aria-hidden="true" />
      </div>
      <p className="mt-5 font-display text-3xl font-bold tabular-nums">{value.toLocaleString("en-NG")}</p>
      <p className="mt-1 text-sm font-medium text-zinc-200">{label}</p>
      <p className="mt-1 text-xs text-zinc-500">{detail}</p>
    </Link>
  );
}

export default async function AdminPage() {
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect("/");

  const [people, calls, articles, applications, memberRows] = await Promise.all([
    listPractitioners({}),
    listAuditions({}),
    listNews({}),
    listStudioApplications(user.id, user.role),
    db.select({ count: count() }).from(users),
  ]);
  const featureRequests = people
    .filter((person) => person.featureRequested)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const openCalls = calls.filter((call) => call.status === "Open");
  const newApplications = applications.filter((application) => application.applicationStatus === "New");
  const recentApplications = applications.slice(0, 5);
  const recentArticles = articles.slice(0, 4);
  const memberCount = memberRows[0]?.count ?? 0;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.2em] text-zinc-500 uppercase">
        <Image
          src="/afrovidia-logo.jpeg"
          alt="Afrovidia Entertainment Hub"
          width={36}
          height={40}
          className="h-8 w-8 object-contain"
        />
        <span className="text-zinc-700">/</span>
        <span className="text-amber-300">Admin studio</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="mb-5 hidden rounded-2xl border border-white/10 bg-zinc-900/40 p-4 lg:block">
            <p className="text-[10px] font-semibold tracking-[0.22em] text-amber-400 uppercase">Control room</p>
            <p className="mt-2 font-display text-lg font-bold">Studio desk</p>
            <p className="mt-1 text-xs text-zinc-500">A clear view of what needs your attention.</p>
          </div>
          <nav aria-label="Admin dashboard sections" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {navigation.map(({ label, href, icon: Icon }, index) => (
              <a
                key={label}
                href={href}
                aria-current={index === 0 ? "page" : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition lg:w-full ${
                  index === 0
                    ? "border border-amber-400/20 bg-amber-400/10 font-medium text-amber-200"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </a>
            ))}
          </nav>
          <div className="mt-6 hidden rounded-2xl border border-amber-400/15 bg-gradient-to-br from-amber-400/10 to-transparent p-4 lg:block">
            <Sparkles className="h-5 w-5 text-amber-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium">Keep the spotlight moving.</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">Feature standout professionals so the industry can find them.</p>
            <a href="#talent" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200">
              Review requests <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </aside>

        <div className="min-w-0 space-y-8">
          <section id="overview" className="scroll-mt-28">
            <div className="relative overflow-hidden rounded-3xl border border-amber-300/15 bg-zinc-900/70 p-6 sm:p-8">
              <div className="pointer-events-none absolute -top-32 right-0 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />
              <div className="relative flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="text-xs font-semibold tracking-[0.22em] text-amber-400 uppercase">Your industry, in focus</p>
                  <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Good to see you, {user.name.split(" ")[0]}.</h1>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                    Here&apos;s what&apos;s happening across the talent community. Pick up where the next story starts.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/admin/practitioners"
                    className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-sm font-medium text-amber-200 transition hover:bg-amber-400/20"
                  >
                    <UsersRound className="h-4 w-4" aria-hidden="true" /> Manage profiles
                  </Link>
                  <Link
                    href="/admin/news"
                    className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" /> Publish a story
                  </Link>
                  <Link
                    href="/auditions/new"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-100 transition hover:border-amber-400/50 hover:bg-white/10"
                  >
                    <Video className="h-4 w-4" aria-hidden="true" /> Post an audition
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard label="Community members" value={memberCount} detail="Registered across the Hub" icon={UsersRound} href="/discover" />
              <MetricCard label="Talent profiles" value={people.length} detail="Professionals in the directory" icon={Sparkles} href="/admin/practitioners" />
              <MetricCard label="Open auditions" value={openCalls.length} detail={`${calls.length} total calls listed`} icon={Video} href="#casting" />
              <MetricCard label="New applications" value={newApplications.length} detail="Waiting in the casting desk" icon={Clapperboard} href="/casting" />
            </div>
          </section>

          <section id="talent" className="scroll-mt-28">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] text-amber-400 uppercase">Talent desk</p>
                <h2 className="mt-1 font-display text-2xl font-bold">Feature requests</h2>
              </div>
              <div className="flex items-center gap-4">
                <Link href="/admin/practitioners" className="inline-flex items-center gap-1 text-sm text-amber-300 hover:text-amber-200">
                  Manage profiles <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/discover" className="inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-amber-300">
                  Browse directory <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/40">
              {featureRequests.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Sparkles className="mx-auto h-6 w-6 text-zinc-600" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium text-zinc-300">No feature requests waiting</p>
                  <p className="mt-1 text-xs text-zinc-500">New requests from talent will appear here.</p>
                </div>
              ) : (
                <ul className="divide-y divide-white/5">
                  {featureRequests.slice(0, 5).map((person) => (
                    <li key={person.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400/10 font-display text-sm font-bold text-amber-300">
                          {person.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{person.fullName}</p>
                          <p className="mt-0.5 truncate text-xs text-zinc-500">{person.category} <span className="px-1 text-zinc-700">·</span> {person.location || "Nigeria"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="hidden text-xs text-zinc-500 sm:inline">{formatDate(person.createdAt)}</span>
                        <form action={featureAction}>
                          <input type="hidden" name="id" value={person.id} />
                          <input type="hidden" name="featured" value={person.featured ? "false" : "true"} />
                          <button className="rounded-full border border-amber-400/25 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-400/10">
                            {person.featured ? "Remove feature" : "Feature profile"}
                          </button>
                        </form>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {featureRequests.length > 5 && (
                <p className="border-t border-white/5 px-5 py-3 text-xs text-zinc-500">
                  Showing 5 of {featureRequests.length} requests.
                </p>
              )}
            </div>
          </section>

          <section id="casting" className="scroll-mt-28">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] text-amber-400 uppercase">Casting floor</p>
                <h2 className="mt-1 font-display text-2xl font-bold">Recent applications</h2>
              </div>
              <Link href="/casting" className="inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-amber-300">
                Open casting desk <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/40">
              {recentApplications.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Video className="mx-auto h-6 w-6 text-zinc-600" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium text-zinc-300">No applications yet</p>
                  <p className="mt-1 text-xs text-zinc-500">Applications to auditions will show up in the casting desk.</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {recentApplications.map((application) => (
                    <div key={application.applicationId} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{application.applicantName}</p>
                        <p className="mt-0.5 truncate text-xs text-zinc-500">
                          {application.auditionTitle}
                          {application.productionTitle && <><span className="px-1 text-zinc-700">·</span>{application.productionTitle}</>}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          application.applicationStatus === "New"
                            ? "bg-amber-400/10 text-amber-200"
                            : "bg-white/5 text-zinc-400"
                        }`}>
                          {application.applicationStatus}
                        </span>
                        <span className="hidden text-xs text-zinc-500 sm:inline">{formatDate(application.applicationCreatedAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <div className="grid gap-8 xl:grid-cols-2">
            <section aria-labelledby="auditions-heading">
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-amber-400 uppercase">On the call sheet</p>
                  <h2 id="auditions-heading" className="mt-1 font-display text-xl font-bold">Open auditions</h2>
                </div>
                <Link href="/auditions" className="text-xs text-zinc-400 hover:text-amber-300">All calls</Link>
              </div>
              <div className="space-y-3">
                {openCalls.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-zinc-900/40 p-5 text-sm text-zinc-500">No open auditions at the moment.</div>
                ) : openCalls.slice(0, 4).map((call) => (
                  <article key={call.id} className="rounded-2xl border border-white/10 bg-zinc-900/40 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold">{call.title}</h3>
                        <p className="mt-1 truncate text-xs text-zinc-500">{call.productionTitle || call.productionType} <span className="px-1 text-zinc-700">·</span> {call.location || "Online"}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-300">Open</span>
                    </div>
                    <p className="mt-3 text-xs text-zinc-500">Deadline: {formatDate(call.deadline)}</p>
                  </article>
                ))}
              </div>
            </section>

            <section id="editorial" className="scroll-mt-28">
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-amber-400 uppercase">Editorial desk</p>
                  <h2 className="mt-1 font-display text-xl font-bold">Latest stories</h2>
                </div>
                <Link href="/admin/news" className="text-xs text-zinc-400 hover:text-amber-300">Publish story</Link>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/40">
                {recentArticles.length === 0 ? (
                  <div className="p-5 text-sm text-zinc-500">No stories published yet.</div>
                ) : (
                  <ul className="divide-y divide-white/5">
                    {recentArticles.map((article) => (
                      <li key={article.id} className="flex items-center justify-between gap-4 px-4 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 text-zinc-400">
                            {article.coverImage ? <Film className="h-4 w-4" aria-hidden="true" /> : <Newspaper className="h-4 w-4" aria-hidden="true" />}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{article.title}</p>
                            <p className="mt-1 text-xs text-zinc-500">{article.category} <span className="px-1 text-zinc-700">·</span> {formatDate(article.publishedAt)}</p>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs tabular-nums text-zinc-500">{article.views.toLocaleString("en-NG")} views</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <Link href="/movies" className="mt-3 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-amber-300">
                Browse the film catalog <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </section>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-zinc-600">
            <span>Admin studio <span className="px-1 text-zinc-700">·</span> TheNollyWoodHub</span>
            <Link href="/" className="hover:text-zinc-300">View public site</Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
