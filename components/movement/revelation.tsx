"use client";

import { useRef } from "react";
import { gsap } from "gsap";

import { CONTAGION_STAT } from "@/lib/movement/content";
import { SplitWords } from "./split-words";
import { useMotion } from "./use-motion";

/**
 * La révélation : pendant que les individus se posent sur les continents
 * et se relient, la phrase renverse la culpabilité.
 */
export function Revelation() {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ reduced }, root) => {
    if (reduced) return;
    const tl = gsap.timeline({
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.8 },
    });
    tl.fromTo(
      "[data-r1] .mv-w",
      { opacity: 0, y: 60, filter: "blur(16px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", stagger: 0.12, duration: 1 },
      0.3,
    )
      .fromTo("[data-flash]", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.4, duration: 1.2, ease: "power2.out" }, 1.6)
      .to("[data-flash]", { opacity: 0, duration: 1 }, 2.8)
      .fromTo(
        "[data-r2] .mv-w",
        { opacity: 0, y: 70, scale: 0.9, filter: "blur(18px)" },
        { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", stagger: 0.14, duration: 1.2 },
        1.9,
      )
      .fromTo("[data-contagion]", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1 }, 3.8)
      .to({}, { duration: 1.2 })
      .to("[data-r-inner]", { opacity: 0, y: -60, filter: "blur(10px)", duration: 1 });
  });

  return (
    <section id="revelation" ref={ref} aria-labelledby="revelation-title" className="relative h-[340vh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div
          data-flash
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 size-[80vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
          style={{ background: "radial-gradient(circle, rgba(154,247,195,0.35), rgba(18,214,111,0.08) 45%, transparent 70%)" }}
        />
        <div data-r-inner className="mv-container relative text-center">
          {/* Halo sombre : le texte reste lisible devant le globe. */}
          <div
            aria-hidden
            className="absolute top-1/2 left-1/2 -z-10 h-[70%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/75 blur-[80px]"
          />
          <h2 id="revelation-title" className="mv-display">
            <span data-r1 className="block text-[clamp(1.8rem,4.6vw,4.2rem)] text-mv-ink/80">
              <SplitWords text="Le problème n'est pas toi." />
            </span>
            <span data-r2 className="mt-3 block text-[clamp(2.6rem,8.4vw,8.6rem)] leading-[0.92]">
              <SplitWords text="Le problème est" />{" "}
              <span className="mv-w mv-serif mv-green-text pr-3 !font-normal">ton environnement.</span>
            </span>
          </h2>
          <figure
            data-contagion
            className="mv-glass mx-auto mt-12 max-w-[640px] rounded-3xl px-6 py-5 text-left sm:flex sm:items-center sm:gap-7 sm:px-8"
          >
            <span className="mv-display mv-mint-text block shrink-0 text-[clamp(2.6rem,5vw,3.6rem)]">
              {CONTAGION_STAT.value}
            </span>
            <figcaption>
              <span className="block text-[14px] leading-snug text-mv-ink/80">{CONTAGION_STAT.label}</span>
              <span className="mt-2 block text-[11px] text-mv-ink/35">Source : {CONTAGION_STAT.source}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
