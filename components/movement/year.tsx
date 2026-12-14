"use client";

import { useRef } from "react";
import { gsap } from "gsap";

import { YEAR_ROWS } from "@/lib/movement/content";
import { useMotion } from "./use-motion";

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

function Track({ kind }: { kind: (typeof YEAR_ROWS)[number]["kind"] }) {
  if (kind === "continuous") {
    return (
      <div className="relative h-3">
        <span
          data-fill
          className="absolute inset-y-[5px] left-0 w-full origin-left rounded-full bg-gradient-to-r from-mv-green via-mv-green-soft to-mv-ink shadow-[0_0_20px_rgba(18,214,111,0.7)]"
        />
      </div>
    );
  }
  const n = kind === "monthly" ? 12 : kind === "trips" ? 10 : 1;
  return (
    <div className="relative h-3">
      <span className="absolute inset-y-[5px] left-0 w-full rounded-full bg-mv-ink/[0.06]" />
      {Array.from({ length: n }, (_, i) => {
        const left = kind === "summit" ? 96 : ((i + 0.5) / n) * 100;
        return (
          <span
            key={i}
            data-mark
            data-pos={left / 100}
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
              kind === "summit"
                ? "size-5 bg-mv-mint shadow-[0_0_30px_8px_rgba(92,242,160,0.55)]"
                : kind === "trips"
                  ? "size-2.5 rotate-45 !rounded-[2px] bg-mv-mint-soft shadow-[0_0_14px_rgba(201,255,223,0.7)]"
                  : "size-2 bg-mv-ink shadow-[0_0_12px_rgba(0,196,106,0.6)]"
            }`}
            style={{ left: `${left}%` }}
          />
        );
      })}
    </div>
  );
}

/** Une année dans LOCKIN : une ligne de lumière balaie le calendrier. */
export function Year() {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ reduced }, root) => {
    gsap.fromTo(
      "[data-year-head] > *",
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, stagger: 0.1, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: root, start: "top 70%" } },
    );
    if (reduced) return;

    const marks = gsap.utils.toArray<HTMLElement>("[data-mark]", root);
    gsap.set(marks, { opacity: 0.15, scale: 0.5 });
    gsap.set("[data-fill]", { scaleX: 0 });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: "[data-board]", start: "top 70%", end: "bottom 35%", scrub: 0.6 },
    });
    tl.fromTo("[data-head]", { left: "0%" }, { left: "100%", duration: 1 }, 0);
    tl.to("[data-fill]", { scaleX: 1, duration: 1 }, 0);
    marks.forEach((m) => {
      const at = Number(m.dataset.pos ?? 0);
      tl.to(m, { opacity: 1, scale: 1, duration: 0.04, ease: "back.out(3)" }, Math.max(0, at - 0.02));
    });
    tl.fromTo("[data-summit-label]", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.05 }, 0.95);
  });

  return (
    <section id="annee" ref={ref} aria-labelledby="annee-title" className="relative py-[18vh]">
      <div className="mv-container">
        <div data-year-head className="text-center">
          <p className="mv-eyebrow">Le rythme</p>
          <h2 id="annee-title" className="mv-display mv-h2 mt-6">
            Une année <span className="mv-serif !font-normal text-mv-ink/70">dans</span> LOCKIN
          </h2>
        </div>

        <div data-board className="mv-glass mt-16 overflow-hidden rounded-[32px] p-5 sm:p-10">
          <div className="relative">
            {/* Tête de lecture : la ligne de lumière qui traverse l'année. */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 left-[320px] hidden lg:block">
              <span
                data-head
                className="absolute inset-y-0 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-mv-ink/60 to-transparent shadow-[0_0_24px_4px_rgba(154,247,195,0.45)]"
                style={{ left: "0%" }}
              />
            </div>

            <div className="flex flex-col gap-9">
              <div className="flex lg:gap-10">
                <div className="hidden w-[280px] shrink-0 lg:block" />
                <div className="flex flex-1 justify-between px-1 text-[10px] tracking-[0.25em] text-mv-ink/35">
                  {MONTHS.map((m, i) => (
                    <span key={i}>{m}</span>
                  ))}
                </div>
              </div>

              {YEAR_ROWS.map((row) => (
                <div key={row.title} className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-10">
                  <div className="lg:w-[280px] lg:shrink-0">
                    <p className="text-[10px] tracking-[0.3em] text-mv-mint uppercase">{row.cadence}</p>
                    <p className="mt-1.5 text-[18px] font-medium text-mv-ink">{row.title}</p>
                    <p className="mt-1 text-[13px] text-mv-ink/45">{row.detail}</p>
                  </div>
                  <div className="flex-1">
                    <Track kind={row.kind} />
                    {row.kind === "summit" ? (
                      <p data-summit-label className="mt-3 text-right text-[11px] tracking-[0.2em] text-mv-mint-soft uppercase">
                        Le grand rassemblement mondial
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
