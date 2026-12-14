"use client";

import { useRef } from "react";
import { gsap } from "gsap";

import { PILLARS } from "@/lib/movement/content";
import { InvestVisual, PlatformVisual, TripVisual } from "./pillar-visuals";
import { useMotion } from "./use-motion";

const VISUALS = { plateforme: PlatformVisual, trip: TripVisual, invest: InvestVisual };
const AMBIENT = {
  plateforme: "radial-gradient(50% 50% at 70% 50%, rgba(18,214,111,0.28), transparent 70%)",
  trip: "radial-gradient(50% 50% at 70% 60%, rgba(92,242,160,0.24), transparent 70%)",
  invest: "radial-gradient(50% 50% at 70% 40%, rgba(201,255,223,0.2), transparent 70%)",
};

/**
 * Comment LOCKIN fonctionne : sur grand écran, un vol en profondeur — chaque
 * pilier arrive du fond de l'espace, se pose, puis passe derrière toi.
 * Sur mobile, les trois piliers se suivent simplement.
 */
export function Pillars() {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ reduced, desktop }, root) => {
    if (reduced) return;
    const panels = gsap.utils.toArray<HTMLElement>("[data-pillar]", root);
    const ambients = gsap.utils.toArray<HTMLElement>("[data-ambient]", root);

    gsap.fromTo(
      "[data-pillars-head] > *",
      { opacity: 0, y: 50, filter: "blur(10px)" },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        stagger: 0.12,
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-pillars-head]", start: "top 80%" },
      },
    );

    if (!desktop) {
      panels.forEach((p) =>
        gsap.fromTo(
          p,
          { opacity: 0, y: 80 },
          { opacity: 1, y: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: p, start: "top 85%" } },
        ),
      );
      return;
    }

    gsap.set(panels, { z: -2200, opacity: 0, rotateX: 10 });
    gsap.set(ambients, { opacity: 0 });

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: { trigger: "[data-stage]", start: "top top", end: "bottom bottom", scrub: 1 },
    });

    panels.forEach((panel, i) => {
      const at = i * 1.6;
      tl.to(panel, { z: 0, opacity: 1, rotateX: 0, duration: 0.9, ease: "power3.out" }, at);
      tl.to(ambients[i], { opacity: 1, duration: 0.8 }, at);
      tl.fromTo(
        panel.querySelectorAll("[data-chip]"),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, stagger: 0.05, duration: 0.4 },
        at + 0.45,
      );
      const path = panel.querySelector("[data-draw]");
      if (path) tl.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8 }, at + 0.4);
      tl.to(root.querySelectorAll(`[data-dot="${i}"]`), { backgroundColor: "#0a0a0a", scale: 1.6, duration: 0.3 }, at + 0.3);
      if (i < panels.length - 1) {
        tl.to(panel, { z: 700, opacity: 0, rotateX: -6, duration: 0.8, ease: "power2.in" }, at + 1.35);
        tl.to(ambients[i], { opacity: 0, duration: 0.6 }, at + 1.35);
        tl.to(root.querySelectorAll(`[data-dot="${i}"]`), { backgroundColor: "rgba(10,10,10,0.2)", scale: 1, duration: 0.3 }, at + 1.5);
      }
    });
    tl.to({}, { duration: 0.6 });
  });

  return (
    <section id="piliers" ref={ref} aria-labelledby="piliers-title" className="relative">
      <div data-pillars-head className="mv-container pt-[18vh] pb-[8vh] text-center lg:pb-0">
        <p className="mv-eyebrow">Comment LOCKIN fonctionne</p>
        <h2 id="piliers-title" className="mv-display mv-h2 mt-6 text-balance">
          Trois piliers. <span className="mv-serif !font-normal text-mv-ink/70">Un seul environnement.</span>
        </h2>
      </div>

      <div data-stage className="relative lg:h-[520vh]">
        <div className="lg:sticky lg:top-0 lg:h-[100svh] lg:overflow-hidden">
          {PILLARS.map((p) => (
            <div
              key={p.id}
              data-ambient
              aria-hidden
              className="pointer-events-none absolute inset-0 hidden lg:block"
              style={{ background: AMBIENT[p.id] }}
            />
          ))}

          <div className="relative flex flex-col gap-10 px-4 pb-24 lg:absolute lg:inset-0 lg:block lg:p-0 lg:[perspective:1400px] lg:[transform-style:preserve-3d]">
            {PILLARS.map((p) => {
              const Visual = VISUALS[p.id];
              return (
                <article
                  key={p.id}
                  data-pillar
                  aria-labelledby={`pilier-${p.id}`}
                  className="lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center lg:[transform-style:preserve-3d]"
                >
                  <div className="mv-glass mv-aura mx-auto grid w-full max-w-[1180px] items-center gap-8 overflow-hidden rounded-[36px] p-6 sm:p-10 lg:w-[min(1180px,88vw)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:p-14">
                    <div className="relative z-10">
                      <div className="flex items-baseline gap-4">
                        <span className="mv-display mv-mint-text text-[15px] tracking-[0.2em]">{p.index}</span>
                        <span className="mv-eyebrow">{p.kicker}</span>
                      </div>
                      <h3 id={`pilier-${p.id}`} className="mv-display mt-5 text-[clamp(2.4rem,5.2vw,5rem)]">
                        {p.name}
                      </h3>
                      <p className="mt-5 max-w-[30rem] text-[17px] leading-relaxed text-mv-ink/70">{p.lead}</p>
                      {"destinations" in p ? (
                        <p className="mt-6 text-[13px] tracking-[0.22em] text-mv-ink uppercase">
                          {p.destinations.join("  ·  ")}
                        </p>
                      ) : null}
                      <ul className="mt-7 flex flex-wrap gap-2">
                        {p.items.map((item) => (
                          <li
                            key={item}
                            data-chip
                            className="rounded-full border border-mv-ink/12 bg-mv-ink/[0.04] px-3.5 py-1.5 text-[12.5px] text-mv-ink/85"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
                      <Visual />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div aria-hidden className="absolute bottom-10 left-1/2 hidden -translate-x-1/2 items-center gap-3 lg:flex">
            {PILLARS.map((p, i) => (
              <span key={p.id} data-dot={i} className="size-1.5 rounded-full bg-mv-ink/20" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
