"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { HUB_REGIONS, HUBS } from "@/lib/movement/content";
import { setFocus } from "@/lib/movement/universe";
import { useMotion } from "./use-motion";

const coord = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;

/**
 * Les hubs mondiaux : le globe tourne vers chaque ville, à son rythme ou
 * à celui du visiteur (survol, clic, clavier).
 */
export function Hubs() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const touched = useRef(false);
  const inView = useRef(false);

  const select = (i: number, byUser = true) => {
    if (byUser) touched.current = true;
    setFocus(i);
    setActive(i);
  };

  // Tant que le visiteur n'a rien choisi, le globe fait le tour des hubs.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (touched.current || !inView.current) return;
      setActive((a) => {
        const next = (a + 1) % HUBS.length;
        setFocus(next);
        return next;
      });
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  useMotion(ref, ({ reduced }, root) => {
    ScrollTrigger.create({
      trigger: root,
      start: "top 60%",
      end: "bottom 40%",
      onToggle: (self) => (inView.current = self.isActive && !reduced),
    });
    if (reduced) return;
    gsap.fromTo(
      "[data-hubs-reveal]",
      { opacity: 0, y: 40, filter: "blur(8px)" },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        stagger: 0.08,
        duration: 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: root, start: "top 55%" },
      },
    );
    gsap.fromTo(
      "[data-city]",
      { opacity: 0, x: -14 },
      { opacity: 1, x: 0, stagger: 0.035, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: root, start: "top 45%" } },
    );
  });

  const hub = HUBS[active];

  return (
    <section id="hubs" ref={ref} aria-labelledby="hubs-title" className="relative h-[230vh]">
      <div className="sticky top-0 flex h-[100svh] items-end pb-8 lg:items-center lg:pb-0">
        <div className="mv-container">
          <div className="max-w-[520px] max-lg:mx-auto max-lg:rounded-3xl max-lg:bg-white/80 max-lg:p-5 max-lg:backdrop-blur-xl">
            <p data-hubs-reveal className="mv-eyebrow">
              Les hubs mondiaux
            </p>
            <h2 id="hubs-title" data-hubs-reveal className="mv-display mt-4 text-[clamp(2rem,4.4vw,4rem)] text-balance">
              Une communauté dans chaque ville.{" "}
              <span className="mv-serif !font-normal text-mv-ink/65">Un réseau sur toute la planète.</span>
            </h2>

            <div data-hubs-reveal className="mt-6 hidden items-end gap-4 sm:flex lg:mt-8">
              <span className="mv-display mv-mint-text text-[clamp(2.4rem,4vw,3.6rem)]" aria-live="polite">
                {hub.name}
              </span>
              <span className="pb-2 text-[11px] tracking-[0.2em] text-mv-ink/45 uppercase">
                {hub.country} · {coord(hub.lat, "N", "S")} · {coord(hub.lon, "E", "O")}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 lg:mt-8">
              {HUB_REGIONS.map((region) => (
                <div key={region}>
                  <p data-hubs-reveal className="mb-2 text-[10px] tracking-[0.3em] text-mv-ink/35 uppercase">
                    {region}
                  </p>
                  <ul className="flex flex-wrap gap-1.5">
                    {HUBS.map((h, i) =>
                      h.region === region ? (
                        <li key={h.name}>
                          <button
                            type="button"
                            data-city
                            aria-pressed={i === active}
                            onMouseEnter={() => select(i)}
                            onFocus={() => select(i)}
                            onClick={() => select(i)}
                            className={`rounded-full border px-2.5 py-1 text-[12px] transition-all duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mv-mint ${
                              i === active
                                ? "border-mv-mint/70 bg-mv-mint/15 text-mv-ink shadow-[0_0_24px_-4px_rgba(92,242,160,0.6)]"
                                : "border-mv-ink/10 bg-mv-ink/[0.03] text-mv-ink/65 hover:border-mv-ink/30 hover:text-mv-ink"
                            }`}
                          >
                            {h.name}
                          </button>
                        </li>
                      ) : null,
                    )}
                  </ul>
                </div>
              ))}
            </div>

            <p data-hubs-reveal className="mt-6 text-[13px] text-mv-ink/45 lg:mt-8">
              17 villes. 3 continents. <span className="text-mv-ink/75">Et ce n&apos;est que le début.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
