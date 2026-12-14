"use client";

import { useEffect, useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type MotionConditions = { reduced: boolean; desktop: boolean };

/**
 * Monte une chorégraphie GSAP limitée à `scope`, rejouée quand le
 * viewport franchit 1024 px ou que l'utilisateur change sa préférence de
 * mouvement, et entièrement annulée au démontage.
 */
export function useMotion(
  scope: RefObject<HTMLElement | null>,
  build: (conditions: MotionConditions, root: HTMLElement) => void | (() => void),
) {
  useIsoLayoutEffect(() => {
    const root = scope.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add(
      // « always » garantit l'appel même quand aucune autre condition n'est vraie (mobile).
      { always: "all", reduced: "(prefers-reduced-motion: reduce)", desktop: "(min-width: 1024px)" },
      (ctx) => build(ctx.conditions as MotionConditions, root),
    );
    return () => mm.revert();
    // La chorégraphie est construite une fois ; matchMedia gère les changements.
  }, []);
}
