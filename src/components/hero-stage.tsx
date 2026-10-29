"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

const CLIPS = [
  { src: "/hero/nairobi-dusk.mp4", label: "Nairobi at dusk" },
  { src: "/hero/film-set.mp4", label: "A film set" },
  { src: "/hero/spotlight.mp4", label: "A stage spotlight" },
] as const;

const HOLD_MS = 7000;

export function HeroStage({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduced || paused) return;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % CLIPS.length);
    }, HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduced]);

  useEffect(() => {
    videos.current.forEach((video, clipIndex) => {
      if (!video) return;
      const nearby = clipIndex === index || clipIndex === (index + 1) % CLIPS.length;
      if (reduced || paused || !nearby) {
        video.pause();
        return;
      }
      void video.play().catch(() => undefined);
    });
  }, [index, paused, reduced]);

  return (
    <section className="relative isolate overflow-hidden border-b border-white/10 bg-[#09090b]">
      {!reduced &&
        CLIPS.map((clip, clipIndex) => (
          <video
            key={clip.src}
            ref={(node) => {
              videos.current[clipIndex] = node;
            }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              clipIndex === index ? "hero-drift opacity-100" : "scale-110 opacity-0"
            }`}
            src={clip.src}
            muted
            loop
            playsInline
            preload={clipIndex === 0 ? "auto" : "metadata"}
            aria-hidden="true"
          />
        ))}
      <div className="absolute inset-0 bg-zinc-950/70" />
      <div className="hero-glow absolute inset-0 opacity-80 mix-blend-screen" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#09090b] to-transparent" />

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 sm:py-28">
        {children}
        <div className="mt-8 flex items-center justify-center gap-3">
          {CLIPS.map((clip, clipIndex) => (
            <button
              key={clip.src}
              type="button"
              aria-label={`Show ${clip.label}`}
              aria-current={clipIndex === index ? "true" : undefined}
              onClick={() => setIndex(clipIndex)}
              className={`h-1.5 rounded-full transition-all ${
                clipIndex === index ? "w-10 bg-amber-400" : "w-5 bg-white/30 hover:bg-white/50"
              }`}
            />
          ))}
          <button
            type="button"
            onClick={() => setPaused((current) => !current)}
            className="ml-2 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-zinc-200 hover:border-amber-400/50 hover:text-amber-400"
            aria-label={paused || reduced ? "Play background reel" : "Pause background reel"}
          >
            {paused || reduced ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
        </div>
        {footer}
      </div>
    </section>
  );
}
