"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { JOIN_HREF } from "@/lib/movement/content";
import { LockinWordmark } from "./logo";

const LINKS = [
  { href: "#probleme", label: "Le mouvement" },
  { href: "#piliers", label: "Piliers" },
  { href: "#hubs", label: "Hubs" },
  { href: "#communaute", label: "Communauté" },
  { href: "#adhesion", label: "Adhésion" },
];

/** Barre de verre : se retire quand on descend, revient quand on remonte. */
export function MovementNav() {
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        setSolid(y > 40);
        setHidden(y > last && y > 400);
        last = y;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.current?.style.setProperty("transform", `scaleX(${max > 0 ? y / max : 0})`);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-transform duration-700 [transition-timing-function:var(--mv-ease)]"
      style={{ transform: hidden ? "translateY(-110%)" : "translateY(0)" }}
    >
      <div
        className={`transition-colors duration-700 ${solid ? "border-b border-mv-ink/[0.06] bg-white/75 backdrop-blur-2xl" : ""}`}
      >
        <nav aria-label="Navigation principale" className="mv-container flex h-[72px] items-center justify-between">
          <Link href="#hero" aria-label="LOCKIN, retour en haut" className="text-[13px] text-mv-ink">
            <LockinWordmark />
          </Link>
          <ul className="hidden items-center gap-9 lg:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="text-[12px] font-medium tracking-[0.16em] text-mv-ink/55 uppercase transition-colors hover:text-mv-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <Link href={JOIN_HREF} className="mv-btn mv-btn-primary !h-10 !px-5 !text-[11px]">
            Rejoindre
          </Link>
        </nav>
      </div>
      <div
        ref={bar}
        aria-hidden
        className="h-px origin-left bg-gradient-to-r from-mv-green via-mv-mint-soft to-mv-mint"
        style={{ transform: "scaleX(0)" }}
      />
    </header>
  );
}
