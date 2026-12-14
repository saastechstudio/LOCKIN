"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

import { JOIN_HREF, MEMBERSHIP_PRICE_EUR } from "@/lib/movement/content";
import { LockinMark } from "./logo";
import { useMotion } from "./use-motion";

const KEY_OPENS = [
  "La communauté mondiale francophone",
  "Ton hub local et ses événements mensuels",
  "Podcasts, conférences et masterclass",
  "L'IA LOCKIN et la mise en relation intelligente",
  "Les groupes, les mentors, les partenaires",
];

const perMonth = (MEMBERSHIP_PRICE_EUR / 12).toFixed(2).replace(".", ",");

/** La carte de membre : du verre noir et des verts vivants, qui suit la main. */
function MemberCard() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-14, 14]), { stiffness: 120, damping: 18 });
  const glareX = useTransform(mx, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(my, [0, 1], ["0%", "100%"]);
  const glare = useTransform(
    [glareX, glareY] as never,
    ([x, y]: string[]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.28), transparent 45%)`,
  );

  return (
    <div
      className="[perspective:1200px]"
      onPointerMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        mx.set(0.5);
        my.set(0.5);
      }}
    >
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="mv-aura relative mx-auto aspect-[1.586] w-full max-w-[460px] overflow-hidden rounded-[26px] border border-white/15 p-7 shadow-[0_40px_120px_-20px_rgba(18,214,111,0.45),0_0_80px_-20px_rgba(92,242,160,0.35)]"
      >
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, #0a0a0a 0%, #161616 40%, #0a0a0a 60%, #0c1a12 100%), radial-gradient(80% 60% at 100% 0%, rgba(92,242,160,0.25), transparent)",
          }}
        />
        <motion.div aria-hidden className="absolute inset-0" style={{ background: glare }} />
        <div
          aria-hidden
          className="absolute -right-16 -bottom-24 size-72 rounded-full opacity-60 blur-2xl"
          style={{ background: "radial-gradient(circle, rgba(18,214,111,0.5), transparent 70%)" }}
        />
        <div className="relative flex h-full flex-col justify-between" style={{ transform: "translateZ(40px)" }}>
          <div className="flex items-start justify-between">
            <span className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.3em] text-white">
              <LockinMark className="size-6" /> LOCKIN
            </span>
            <span className="text-[10px] tracking-[0.3em] text-mv-mint-soft uppercase">Membre</span>
          </div>
          <div aria-hidden className="h-9 w-12 rounded-md bg-gradient-to-br from-[#c9ffdf] via-[#5cf2a0] to-[#0b6b3a] opacity-90" />
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase">Accès</p>
              <p className="mt-1 text-[15px] tracking-[0.2em] text-white">RÉSEAU MONDIAL</p>
            </div>
            <p className="mv-display text-[28px] text-white">
              {MEMBERSHIP_PRICE_EUR}€<span className="text-[13px] font-normal text-white/50">/an</span>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function Membership() {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ reduced }, root) => {
    if (reduced) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 65%" }, defaults: { ease: "expo.out" } });
    tl.fromTo("[data-price]", { opacity: 0, scale: 0.7, filter: "blur(24px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.8 })
      .fromTo("[data-price-line]", { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.15, duration: 1.2 }, 0.5)
      .fromTo("[data-card]", { opacity: 0, y: 80, rotateX: 25 }, { opacity: 1, y: 0, rotateX: 0, duration: 1.8 }, 0.3)
      .fromTo("[data-opens] li", { opacity: 0, x: -16 }, { opacity: 1, x: 0, stagger: 0.07, duration: 0.9 }, 0.9);
  });

  return (
    <section id="adhesion" ref={ref} aria-labelledby="adhesion-title" className="relative py-[20vh]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[70vh] -translate-y-1/2"
        style={{ background: "radial-gradient(50% 50% at 50% 50%, rgba(92,242,160,0.08), transparent 70%)" }}
      />
      <div className="mv-container relative grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="mv-eyebrow">Adhésion</p>
          <h2 id="adhesion-title" className="sr-only">
            Adhésion : {MEMBERSHIP_PRICE_EUR} euros par an
          </h2>
          <p data-price aria-hidden className="mv-display mv-mint-text mt-6 text-[clamp(7rem,20vw,15rem)] leading-[0.8]">
            {MEMBERSHIP_PRICE_EUR}€.
          </p>
          <div className="mt-8 space-y-2 text-[clamp(1.4rem,2.6vw,2.2rem)] leading-tight">
            <p data-price-line className="text-mv-ink/70">Moins qu&apos;un abonnement streaming.</p>
            <p data-price-line className="mv-serif text-mv-ink">Plus précieux qu&apos;une année passée seul.</p>
          </div>
          <p data-price-line className="mt-8 max-w-[34rem] text-[15px] leading-relaxed text-mv-ink/55">
            Ce n&apos;est pas une dépense. C&apos;est une clé : celle d&apos;un réseau mondial de personnes qui avancent.
            Soit {perMonth} € par mois, pour une année entière entouré des bonnes personnes.
          </p>
          <Link data-price-line href={JOIN_HREF} className="mv-btn mv-btn-primary mt-10">
            Prendre ma clé
            <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="flex flex-col gap-10">
          <div data-card>
            <MemberCard />
          </div>
          <div className="mv-glass rounded-3xl p-6 sm:p-7">
            <p className="text-[10px] tracking-[0.3em] text-mv-ink/40 uppercase">Ta clé ouvre</p>
            <ul data-opens className="mt-4 space-y-3">
              {KEY_OPENS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] text-mv-ink/85">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-mv-mint shadow-[0_0_10px_rgba(92,242,160,0.9)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
