"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin, Pause, Play } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Portrait } from "./portrait";

export type HeroActor = {
  id: string;
  fullName: string;
  location: string;
  profilePhoto: string;
};

export function HeroStage({
  children,
  actors,
  footer,
}: {
  children: ReactNode;
  actors: HeroActor[];
  footer?: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const actor = actors[index];
  const playing = !paused && !hovered && !focused && !reducedMotion;
  const showActor = (nextIndex: number) => {
    setIndex((nextIndex + actors.length) % actors.length);
  };

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!playing || actors.length < 2) return;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % actors.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [actors.length, index, playing]);

  return (
    <section className="hero-stage relative isolate overflow-hidden border-b border-white/10 bg-[#09090b]">
      <div className="hero-glow absolute inset-0 opacity-80" />
      <div className="hero-accent-glow absolute inset-0 bg-[radial-gradient(ellipse_at_80%_50%,rgba(245,180,0,0.08),transparent_42%)]" />
      <div className="relative mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:py-10">
        <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(220px,280px)] md:gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div className="relative z-10">{children}</div>
          <div className="mx-auto w-full max-w-xs">
            {actor ? (
              <div
                data-theme-surface="dark"
                className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-900/70 p-2 shadow-2xl shadow-black/40"
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
              >
                <Link
                  key={actor.id}
                  href={`/practitioner/${actor.id}`}
                  aria-label={`View ${actor.fullName}'s profile`}
                  aria-roledescription="slide"
                  aria-live="off"
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  className="hero-actor-enter group relative block overflow-hidden rounded-[1.25rem]"
                >
                  <Portrait
                    src={actor.profilePhoto}
                    name={actor.fullName}
                    className="aspect-[16/9] w-full bg-zinc-800 transition-transform duration-500 group-hover:scale-[1.03] sm:aspect-[5/4]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-xs font-semibold tracking-[0.2em] text-amber-400 uppercase">Featured actor</p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-white">{actor.fullName}</h2>
                    <p className="mt-1 flex min-w-0 items-center gap-1.5 text-sm text-zinc-300">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="truncate">{actor.location}</span>
                    </p>
                  </div>
                </Link>
                <div className="flex items-center justify-between gap-1 px-1 py-2 sm:gap-3 sm:px-2 sm:py-3">
                  <button
                    type="button"
                    onClick={() => showActor(index - 1)}
                    aria-label="Show previous actor"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-200 transition hover:border-amber-400 hover:text-amber-400 sm:h-9 sm:w-9"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  </button>
                  <div
                    role="group"
                    aria-label={`Choose a featured actor, ${index + 1} of ${actors.length}`}
                    className="flex items-center justify-center gap-1.5 sm:gap-2"
                  >
                    {actors.map((item, itemIndex) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => showActor(itemIndex)}
                        aria-label={`Show ${item.fullName}`}
                        aria-current={itemIndex === index ? "true" : undefined}
                        className={`h-1.5 rounded-full transition-all ${
                          itemIndex === index ? "w-6 bg-amber-400 sm:w-7" : "w-2.5 bg-white/30 hover:bg-white/60 sm:w-3"
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => showActor(index + 1)}
                    aria-label="Show next actor"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-200 transition hover:border-amber-400 hover:text-amber-400 sm:h-9 sm:w-9"
                  >
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  </button>
                  {!reducedMotion && actors.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (paused) setHovered(false);
                        setPaused((current) => !current);
                      }}
                      aria-label={paused ? "Play actor carousel" : "Pause actor carousel"}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-200 transition hover:border-amber-400 hover:text-amber-400 sm:h-9 sm:w-9"
                    >
                      {paused
                        ? <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                        : <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <Link
                href="/discover?category=Actor"
                data-theme-surface="dark"
                className="flex aspect-[16/9] flex-col justify-end rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-amber-400/15 via-zinc-900 to-zinc-950 p-6 sm:aspect-[5/4]"
              >
                <p className="text-xs font-semibold tracking-[0.2em] text-amber-400 uppercase">The spotlight is yours</p>
                <p className="mt-2 font-display text-2xl font-bold">Meet the next face of Nigerian cinema.</p>
                <span className="mt-4 text-sm text-zinc-300">Explore actors <ArrowRight className="ml-1 inline h-4 w-4" /></span>
              </Link>
            )}
          </div>
        </div>
        {footer && <div className="relative mt-6 border-t border-white/10 pt-4 sm:mt-6 sm:pt-4">{footer}</div>}
      </div>
    </section>
  );
}
