"use client";

import { useEffect, useState } from "react";

const HEADLINES = [
  { lead: "Your next role is", accent: "one click away." },
  { lead: "Audition anywhere.", accent: "Shine everywhere." },
  { lead: "Step into the", accent: "spotlight." },
  { lead: "Your stage is", accent: "waiting." },
  { lead: "From dream to", accent: "call-back." },
  { lead: "Be seen. Be cast.", accent: "Be unforgettable." },
  { lead: "Casting calls,", accent: "delivered to you." },
] as const;

export function AnimatedHeroHeading() {
  const [index, setIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setPreviousIndex(null);
      return;
    }

    const timer = window.setTimeout(() => {
      setPreviousIndex(index);
      setIndex((current) => (current + 1) % HEADLINES.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [index, reducedMotion]);

  return (
    <h1 className="mt-4 min-h-[3.2em] font-display text-3xl leading-tight font-bold sm:min-h-[2.4em] sm:text-5xl xl:text-5xl">
      <span className="grid">
        {previousIndex !== null && !reducedMotion && (
          <span
            key={`exit-${previousIndex}`}
            aria-hidden="true"
            onAnimationEnd={() => setPreviousIndex(null)}
            className="hero-copy-exit col-start-1 row-start-1"
          >
            {HEADLINES[previousIndex].lead}
            {" "}
            <span className="block text-amber-400">{HEADLINES[previousIndex].accent}</span>
          </span>
        )}
        <span
          key={`enter-${index}`}
          aria-live="off"
          className={`${reducedMotion ? "" : "hero-copy-enter"} col-start-1 row-start-1`}
        >
          {HEADLINES[index].lead}
          {" "}
          <span className="block text-amber-400">{HEADLINES[index].accent}</span>
        </span>
      </span>
    </h1>
  );
}
