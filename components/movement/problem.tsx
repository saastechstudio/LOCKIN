"use client";

import { useRef } from "react";
import { gsap } from "gsap";

import { NOISE, STATS } from "@/lib/movement/content";
import { useMotion } from "./use-motion";

const LINES = [
  "Des millions de personnes veulent progresser.",
  "La plupart abandonnent.",
  "Non pas par manque de talent.",
  "Mais parce qu'elles avancent seules.",
];

/** Positions des notifications autour de « toi » (en % du cadre), flou de profondeur. */
const SPOTS = [
  { x: 14, y: 18, blur: 2, rot: -4 },
  { x: 72, y: 14, blur: 0, rot: 3 },
  { x: 82, y: 42, blur: 4, rot: -2 },
  { x: 8, y: 52, blur: 1, rot: 2 },
  { x: 66, y: 60, blur: 3, rot: -3 },
  { x: 22, y: 64, blur: 0, rot: 4 },
  { x: 40, y: 10, blur: 6, rot: -1 },
  { x: 86, y: 58, blur: 7, rot: 5 },
  { x: 2, y: 30, blur: 8, rot: -6 },
  { x: 44, y: 66, blur: 5, rot: 2 },
];

/**
 * Le problème : un point seul au milieu du bruit. Les notifications
 * s'accumulent, les phrases tombent une à une, puis tout s'effondre
 * vers le centre — la scène passe la main à la révélation.
 */
export function Problem() {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ reduced }, root) => {
    if (reduced) return;
    const lines = gsap.utils.toArray<HTMLElement>("[data-line]", root);
    const cards = gsap.utils.toArray<HTMLElement>("[data-noise]", root);

    gsap.set(lines, { opacity: 0, y: 40, filter: "blur(10px)" });
    gsap.set(cards, { opacity: 0, scale: 0.85 });
    gsap.set("[data-stat]", { opacity: 0, y: 40 });

    const tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.8 },
    });

    const show = (el: HTMLElement, at: number) =>
      tl.to(el, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6 }, at);
    const hide = (el: HTMLElement, at: number) =>
      tl.to(el, { opacity: 0, y: -40, filter: "blur(10px)", duration: 0.5, ease: "power2.in" }, at);

    // Le bruit monte.
    cards.forEach((card, i) => {
      tl.to(card, { opacity: 1, scale: 1, duration: 0.6 }, 0.5 + i * 0.32);
      tl.to(card, { x: () => gsap.utils.random(-30, 30), y: () => gsap.utils.random(-24, 24), duration: 2.6, ease: "sine.inOut" }, 0.5 + i * 0.32);
    });
    tl.to("[data-static]", { opacity: 0.5, duration: 3.5 }, 0.5);

    show(lines[0], 0.2);
    hide(lines[0], 1.6);
    show(lines[1], 2.0);
    hide(lines[1], 3.2);
    show(lines[2], 3.6);
    hide(lines[2], 4.8);
    show(lines[3], 5.2);
    tl.to("[data-you-ring]", { scale: 3.5, opacity: 0, duration: 1.4, ease: "none" }, 5.2);

    // Les chiffres.
    tl.to("[data-stat]", { opacity: 1, y: 0, stagger: 0.25, duration: 0.6 }, 6.0);
    tl.to({}, { duration: 1 });

    // Le chaos s'effondre vers le centre.
    tl.to(cards, { left: "50%", top: "50%", x: 0, y: 0, scale: 0, opacity: 0, rotate: 0, filter: "blur(12px)", duration: 1.1, stagger: 0.03, ease: "power3.in" }, 7.6);
    tl.to("[data-static]", { opacity: 0, duration: 0.8 }, 7.8);
    hide(lines[3], 7.9);
    tl.to("[data-stat]", { opacity: 0, y: -30, duration: 0.5, stagger: 0.1 }, 7.9);
    tl.to("[data-you]", { scale: 0, opacity: 0, duration: 0.6, ease: "power3.in" }, 8.6);
  });

  return (
    <section id="probleme" ref={ref} aria-labelledby="probleme-title" className="relative h-[520vh]">
      <h2 id="probleme-title" className="sr-only">
        Le problème
      </h2>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Bruit visuel : le grain s'épaissit avec les distractions. */}
        <div
          data-static
          aria-hidden
          className="absolute inset-0 opacity-0 mix-blend-multiply"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(10,10,10,0.05) 0 1px, transparent 1px 3px), radial-gradient(circle at 50% 50%, transparent 30%, rgba(10,10,10,0.12) 85%)",
          }}
        />

        <ul aria-label="Le bruit du quotidien" className="absolute inset-0">
          {NOISE.map((n, i) => {
            const s = SPOTS[i % SPOTS.length];
            return (
              <li
                key={n.text}
                data-noise
                className={`mv-glass absolute flex w-[min(70vw,300px)] items-center gap-3 rounded-2xl px-4 py-3 ${i >= 6 ? "max-sm:hidden" : ""}`}
                style={{ left: `${s.x}%`, top: `${s.y}%`, filter: `blur(${s.blur}px)`, rotate: `${s.rot}deg` }}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mv-ink/10 text-[11px] font-semibold text-mv-ink/80">
                  {n.app.slice(0, 1)}
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] tracking-[0.18em] text-mv-ink/40 uppercase">{n.app}</span>
                  <span className="block truncate text-[13px] text-mv-ink/85">{n.text}</span>
                </span>
              </li>
            );
          })}
        </ul>

        {/* Toi. */}
        <div data-you aria-hidden className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <span data-you-ring className="absolute inset-0 m-auto size-4 rounded-full border border-mv-ink/50" />
          <span className="relative block size-2.5 rounded-full bg-mv-ink shadow-[0_0_24px_6px_rgba(0,196,106,0.45)]" />
          <span className="absolute top-6 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.4em] text-mv-ink/50 uppercase">
            toi
          </span>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-[18%] flex justify-center sm:top-[22%]">
          <div className="mv-container relative grid text-center">
            {LINES.map((line, i) => (
              <p
                key={line}
                data-line
                className={`mv-display col-start-1 row-start-1 text-[clamp(2rem,5.4vw,4.8rem)] text-balance ${
                  i === 3 ? "mv-serif !font-normal !tracking-[-0.02em]" : ""
                }`}
              >
                {i === 3 ? (
                  <>
                    Mais parce qu&apos;elles avancent <span className="mv-mint-text pr-2">seules.</span>
                  </>
                ) : (
                  line
                )}
              </p>
            ))}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-[8%] z-10 sm:bottom-[10%]">
          <dl className="mv-container grid gap-4 sm:grid-cols-2 sm:gap-6 lg:max-w-[980px]">
            {STATS.map((s) => (
              <div key={s.value} data-stat className="mv-glass rounded-3xl p-5 sm:p-7">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="mv-display block text-[clamp(2.4rem,5vw,4rem)] text-mv-ink">{s.value}</span>
                  <span className="mt-2 block text-[15px] leading-snug text-mv-ink/75">{s.label}</span>
                  <span className="mt-3 block text-[11px] text-mv-ink/35">Source : {s.source}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
