"use client";

import { useRef } from "react";
import { gsap } from "gsap";

import { TESTIMONIALS, TESTIMONIALS_ARE_ILLUSTRATIVE, VALUES } from "@/lib/movement/content";
import { SplitWords } from "./split-words";
import { useMotion } from "./use-motion";

const MESSAGE =
  "Tu ne rejoins pas une plateforme. Tu rejoins des milliers de personnes qui refusent de construire leur vie seules.";

const GRADIENTS = [
  "linear-gradient(135deg,#12d66f,#04301a)",
  "linear-gradient(135deg,#5cf2a0,#06301a)",
  "linear-gradient(135deg,#ffffff,#3f7a5a)",
  "linear-gradient(135deg,#9af7c3,#5cf2a0)",
];

function Card({ t, i }: { t: (typeof TESTIMONIALS)[number]; i: number }) {
  return (
    <figure className="mv-glass flex w-[min(84vw,380px)] shrink-0 flex-col justify-between rounded-[28px] p-6 sm:p-7">
      <blockquote className="text-[16px] leading-relaxed text-mv-ink/85">« {t.quote} »</blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 place-items-center rounded-full text-[13px] font-semibold text-black"
          style={{ background: GRADIENTS[i % GRADIENTS.length] }}
        >
          {t.name.slice(0, 1)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-medium text-mv-ink">{t.name}</span>
          <span className="block text-[12px] text-mv-ink/45">{t.city}</span>
        </span>
        <span className="rounded-full border border-mv-mint/30 px-2.5 py-1 text-[10px] tracking-[0.16em] text-mv-mint-soft uppercase">
          {t.tag}
        </span>
      </figcaption>
    </figure>
  );
}

function Row({ items, reverse, offset }: { items: readonly (typeof TESTIMONIALS)[number][]; reverse?: boolean; offset: number }) {
  return (
    <div className="mv-marquee-wrap mv-mask-x overflow-hidden py-2">
      <div className="mv-marquee" data-reverse={reverse ? "" : undefined} style={{ ["--mv-marquee-duration" as string]: "70s" }}>
        {items.map((t, i) => (
          <Card key={t.name} t={t} i={i + offset} />
        ))}
        {/* Copie pour la boucle sans couture, ignorée des lecteurs d'écran. */}
        <div aria-hidden className="contents">
          {items.map((t, i) => (
            <Card key={`${t.name}-copy`} t={t} i={i + offset} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** La communauté : le message s'allume mot à mot, puis les histoires défilent. */
export function Community() {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ reduced }, root) => {
    if (reduced) return;
    gsap.fromTo(
      root.querySelectorAll("[data-message] .mv-w"),
      { opacity: 0.12 },
      {
        opacity: 1,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: "[data-message]", start: "top 80%", end: "bottom 40%", scrub: true },
      },
    );
    gsap.fromTo(
      "[data-value]",
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, stagger: 0.08, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: "[data-values]", start: "top 85%" } },
    );
    gsap.fromTo(
      "[data-stories]",
      { opacity: 0, y: 60 },
      { opacity: 1, y: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: "[data-stories]", start: "top 85%" } },
    );
  });

  const half = Math.ceil(TESTIMONIALS.length / 2);

  return (
    <section id="communaute" ref={ref} aria-labelledby="communaute-title" className="relative py-[22vh]">
      <div className="mv-container">
        <p className="mv-eyebrow text-center">La communauté</p>
        <h2
          id="communaute-title"
          data-message
          className="mv-display mx-auto mt-8 max-w-[1100px] text-center text-[clamp(2.2rem,5.6vw,5.4rem)] leading-[1.02] text-balance"
        >
          <SplitWords text={MESSAGE} />
        </h2>

        <div data-values className="mx-auto mt-16 max-w-[900px] text-center">
          <p className="text-[13px] tracking-[0.2em] text-mv-ink/40 uppercase">
            Sans gourou · Sans promesses irréalistes · Sans mentalité sectaire
          </p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
            {VALUES.map((v) => (
              <li
                key={v}
                data-value
                className="rounded-full border border-mv-ink/15 bg-mv-ink/[0.04] px-5 py-2.5 text-[14px] text-mv-ink backdrop-blur-md"
              >
                {v}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div data-stories className="mt-24 flex flex-col gap-5">
        <Row items={TESTIMONIALS.slice(0, half)} offset={0} />
        <Row items={TESTIMONIALS.slice(half)} reverse offset={half} />
      </div>
      {TESTIMONIALS_ARE_ILLUSTRATIVE ? (
        <p className="mv-container mt-6 text-center text-[11px] text-mv-ink/30">
          Témoignages illustratifs, en attendant les histoires des premiers membres.
        </p>
      ) : null}
    </section>
  );
}
