"use client";

import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { gsap } from "gsap";

import { JOIN_HREF } from "@/lib/movement/content";
import { LockinMark } from "./logo";
import { SplitWords } from "./split-words";
import { useMotion } from "./use-motion";

const LOGO = "LOCKIN".split("");

/**
 * Arrivée : la phrase s'écrit au centre de l'univers, se range, et LOCKIN
 * surgit de la profondeur. Le moindre scroll accélère l'intro.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ reduced }, root) => {
    const pre = root.querySelectorAll<HTMLElement>(".mv-pre");
    if (reduced) {
      gsap.set(pre, { opacity: 1, animation: "none" });
      return;
    }

    const quote = root.querySelector<HTMLElement>("[data-quote]");
    if (!quote) return;
    const r = quote.getBoundingClientRect();
    const dy = window.innerHeight / 2 - (r.top + r.height / 2);
    const big = window.innerWidth < 768 ? 1.18 : 1.55;

    const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.25 });
    tl.set(pre, { animation: "none" })
      .set(quote, { opacity: 1, y: dy, scale: big })
      .fromTo(
        "[data-quote-1] .mv-w",
        { opacity: 0, yPercent: 70, filter: "blur(14px)" },
        { opacity: 1, yPercent: 0, filter: "blur(0px)", stagger: 0.07, duration: 1.5 },
        0.1,
      )
      .fromTo(
        "[data-quote-2] .mv-w",
        { opacity: 0, yPercent: 70, filter: "blur(14px)" },
        { opacity: 1, yPercent: 0, filter: "blur(0px)", stagger: 0.09, duration: 1.7 },
        1.35,
      )
      .to(quote, { y: 0, scale: 1, duration: 1.7, ease: "expo.inOut" }, 3.1)
      .set("[data-logo]", { opacity: 1 }, 3.5)
      .fromTo(
        "[data-logo] .mv-l",
        { opacity: 0, yPercent: 105, rotateX: -85, filter: "blur(18px)" },
        { opacity: 1, yPercent: 0, rotateX: 0, filter: "blur(0px)", stagger: 0.075, duration: 1.8 },
        3.5,
      )
      .fromTo("[data-logo]", { "--sheen": "90%" }, { "--sheen": "-30%", duration: 2.4, ease: "power2.inOut" }, 4.3)
      .fromTo("[data-mark]", { opacity: 0, scale: 0.4, rotate: -90 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.6 }, 3.6)
      .fromTo("[data-tagline]", { opacity: 0, y: 24, letterSpacing: "0.5em" }, { opacity: 1, y: 0, letterSpacing: "0.26em", duration: 1.6 }, 4.4)
      .fromTo("[data-cta] > *", { opacity: 0, y: 26 }, { opacity: 1, y: 0, stagger: 0.12, duration: 1.2 }, 4.75)
      .fromTo("[data-cue]", { opacity: 0 }, { opacity: 1, duration: 1.2 }, 5.4);

    // Le visiteur pressé n'attend pas : l'intro s'accélère au premier geste.
    const hurry = () => tl.progress() < 1 && tl.timeScale(4);
    window.addEventListener("wheel", hurry, { once: true, passive: true });
    window.addEventListener("touchmove", hurry, { once: true, passive: true });
    window.addEventListener("keydown", hurry, { once: true });

    // En quittant le hero, le contenu recule dans la profondeur.
    gsap.to("[data-hero-inner]", {
      yPercent: -18,
      opacity: 0,
      scale: 0.96,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
    });

    return () => {
      window.removeEventListener("wheel", hurry);
      window.removeEventListener("touchmove", hurry);
      window.removeEventListener("keydown", hurry);
    };
  });

  return (
    <section
      ref={ref}
      id="hero"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden pt-24 pb-20"
    >
      <div data-hero-inner className="mv-container relative flex flex-col items-center text-center">
        <div data-quote className="mv-pre origin-center">
          <p data-quote-1 className="text-[clamp(1.05rem,2.1vw,1.6rem)] font-light tracking-[-0.01em] text-mv-ink/70">
            <SplitWords text="Tu n'as pas besoin de plus d'informations." />
          </p>
          <p data-quote-2 className="mv-serif mt-1 text-[clamp(1.5rem,3.2vw,2.6rem)] text-mv-ink">
            <SplitWords text="Tu as besoin du" /> <span className="mv-w mv-mint-text pr-1">bon</span>{" "}
            <span className="mv-w mv-mint-text pr-1">environnement.</span>
          </p>
        </div>

        <h1 id="hero-title" className="mt-10 flex flex-col items-center sm:mt-12">
          <span className="sr-only">LOCKIN — </span>
          <span data-mark className="mv-pre mb-6 text-mv-ink">
            <LockinMark className="size-12 sm:size-14" />
          </span>
          <span
            data-logo
            aria-hidden
            className="mv-pre mv-display block text-[clamp(4.6rem,19vw,17rem)] leading-[0.85] tracking-[-0.06em] [perspective:900px]"
          >
            {LOGO.map((l, i) => (
              <span
                key={i}
                className="mv-l mv-sheen-l inline-block [transform-origin:50%_100%] [backface-visibility:hidden]"
                style={{ "--i": i } as CSSProperties}
              >
                {l}
              </span>
            ))}
          </span>
          <span
            data-tagline
            className="mv-pre mt-8 block max-w-[54rem] text-[clamp(0.72rem,1.25vw,0.95rem)] font-medium tracking-[0.26em] text-mv-ink/80 uppercase"
          >
            Le premier réseau francophone mondial dédié à la progression.
          </span>
        </h1>

        <div data-cta className="mt-12 flex flex-col items-center gap-4 sm:flex-row">
          <Link href={JOIN_HREF} className="mv-pre mv-btn mv-btn-primary w-[280px] sm:w-auto">
            Rejoindre LOCKIN
          </Link>
          <a href="#probleme" className="mv-pre mv-btn mv-btn-ghost w-[280px] sm:w-auto">
            Découvrir le mouvement
          </a>
        </div>
      </div>

      <div data-cue aria-hidden className="mv-pre absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 [@media(max-height:920px)]:hidden">
        <span className="text-[10px] tracking-[0.4em] text-mv-ink/40 uppercase">Défiler</span>
        <span className="relative h-12 w-px overflow-hidden bg-mv-ink/10">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[mv-cue_2.2s_var(--mv-ease)_infinite] bg-gradient-to-b from-transparent to-mv-ink" />
        </span>
      </div>
    </section>
  );
}
