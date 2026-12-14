"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";

import { JOIN_HREF } from "@/lib/movement/content";
import { SplitWords } from "./split-words";
import { useMotion } from "./use-motion";

/**
 * Le moment épique : la Terre vue de l'espace, les hubs allumés sur les
 * continents, et un seul geste possible.
 */
export function Finale() {
  const ref = useRef<HTMLElement>(null);
  const button = useRef<HTMLAnchorElement>(null);

  useMotion(ref, ({ reduced }, root) => {
    if (reduced) return;
    const tl = gsap.timeline({
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.8 },
    });
    tl.fromTo("[data-f1] .mv-w", { opacity: 0, y: 40, filter: "blur(12px)" }, { opacity: 1, y: 0, filter: "blur(0px)", stagger: 0.08, duration: 1 }, 0.2)
      .to("[data-f1]", { opacity: 0.6, scale: 0.94, y: -20, duration: 0.8 }, 1.8)
      .fromTo("[data-f2]", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8 }, 1.9)
      .fromTo("[data-f3]", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8 }, 2.5)
      .fromTo("[data-f-logo]", { opacity: 0, letterSpacing: "0.6em", filter: "blur(20px)" }, { opacity: 1, letterSpacing: "-0.04em", filter: "blur(0px)", duration: 1.2 }, 3.1)
      .fromTo("[data-f-cta]", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.9, ease: "back.out(1.6)" }, 3.7)
      .to({}, { duration: 1 });

    // Bouton magnétique : il vient à la rencontre du curseur.
    const el = button.current;
    if (!el || !window.matchMedia("(hover: hover)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  });

  return (
    <section id="final" ref={ref} aria-labelledby="final-title" className="relative h-[300vh]">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        <div className="mv-container relative text-center">
          <div
            aria-hidden
            className="absolute top-1/2 left-1/2 -z-10 h-[80%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-mv-deep/50 blur-[90px]"
          />
          <p data-f1 className="mv-display mx-auto max-w-[1000px] text-[clamp(1.9rem,4.6vw,4.4rem)] leading-[1.02] text-balance">
            <SplitWords text="Ton futur dépend des personnes que tu rencontres aujourd'hui." />
          </p>
          <p data-f2 className="mv-serif mt-6 text-[clamp(1.6rem,3.4vw,3rem)] text-white/80">Trouve ton environnement.</p>
          <p data-f3 className="mt-2 text-[clamp(1rem,1.6vw,1.25rem)] tracking-[0.3em] text-mv-mint-soft uppercase">
            Rejoins le mouvement.
          </p>
          <h2 id="final-title" data-f-logo className="mv-display mt-10 text-[clamp(4rem,14vw,12rem)] leading-[0.85]">
            LOCKIN
          </h2>
          <div data-f-cta className="mt-12">
            <Link ref={button} href={JOIN_HREF} className="mv-btn mv-btn-primary mv-btn-giant">
              Je rejoins LOCKIN
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
