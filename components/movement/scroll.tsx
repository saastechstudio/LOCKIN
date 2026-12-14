"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { setPointer } from "@/lib/movement/universe";

/**
 * Défilement fluide (Lenis) synchronisé avec ScrollTrigger sur une seule
 * horloge (le ticker GSAP), et pointeur partagé avec la scène 3D.
 */
export function MovementScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const onPointer = (e: PointerEvent) => {
      setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => window.removeEventListener("pointermove", onPointer);
    }

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: { offset: 0 },
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Les polices et la scène changent la hauteur des sections : on remesure.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    const late = window.setTimeout(refresh, 1500);

    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.clearTimeout(late);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
