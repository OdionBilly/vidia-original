"use client";

import { Fragment, useEffect, useState } from "react";

const HEADLINES = [
  { lead: "Your next role is", accent: "one click away." },
  { lead: "Audition anywhere.", accent: "Shine everywhere." },
  { lead: "Step into the", accent: "spotlight." },
  { lead: "Your stage is", accent: "waiting." },
  { lead: "From dream to", accent: "call-back." },
  { lead: "Be seen. Be cast.", accent: "Be unforgettable." },
  { lead: "Casting calls,", accent: "delivered to you." },
] as const;

function AnimatedWords({ text, animate }: { text: string; animate: boolean }) {
  let characterOffset = 0;
  const words = text.split(" ");

  return words.map((word, wordIndex) => {
    const characters = Array.from(word);
    const firstCharacter = characterOffset;
    characterOffset += characters.length + 1;

    return (
      <Fragment key={`${word}-${wordIndex}`}>
        {wordIndex > 0 && " "}
        <span className="inline-block whitespace-nowrap">
          {characters.map((character, characterIndex) => (
            <span
              key={`${character}-${characterIndex}`}
              className={animate ? "hero-char-enter inline-block" : "inline-block"}
              style={animate ? { animationDelay: `${(firstCharacter + characterIndex) * 18}ms` } : undefined}
              aria-hidden="true"
            >
              {character}
            </span>
          ))}
        </span>
      </Fragment>
    );
  });
}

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
    <h1
      aria-label={`${HEADLINES[index].lead} ${HEADLINES[index].accent}`}
      aria-live="off"
      className="mt-4 min-h-[3.2em] font-display text-3xl leading-tight font-bold sm:min-h-[2.4em] sm:text-5xl xl:text-5xl"
    >
      <span className="grid">
        {previousIndex !== null && !reducedMotion && (
          <span
            key={`exit-${previousIndex}`}
            aria-hidden="true"
            onAnimationEnd={() => setPreviousIndex(null)}
            className="hero-copy-exit col-start-1 row-start-1"
          >
            <AnimatedWords text={HEADLINES[previousIndex].lead} animate={false} />
            {" "}
            <span className="block text-amber-400">
              <AnimatedWords text={HEADLINES[previousIndex].accent} animate={false} />
            </span>
          </span>
        )}
        <span
          key={`enter-${index}`}
          aria-hidden="true"
          className={`${reducedMotion ? "" : "hero-copy-enter"} col-start-1 row-start-1`}
        >
          <AnimatedWords text={HEADLINES[index].lead} animate={!reducedMotion} />
          {" "}
          <span className="block text-amber-400">
            <AnimatedWords text={HEADLINES[index].accent} animate={!reducedMotion} />
          </span>
        </span>
      </span>
    </h1>
  );
}
