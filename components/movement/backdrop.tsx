"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const UniverseCanvas = dynamic(() => import("./universe-canvas"), { ssr: false });

/**
 * Le ciel de /mouvement : un dégradé immédiat, puis la scène WebGL qui
 * s'allume en fondu une fois chargée (jamais bloquante pour le contenu).
 */
export function UniverseBackdrop() {
  const [env, setEnv] = useState<{ mobile: boolean; reduced: boolean } | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Montage après la première peinture : le texte du hero passe en premier.
    const id = window.requestAnimationFrame(() => {
      setEnv({ mobile, reduced });
      window.setTimeout(() => setVisible(true), 80);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div className="mv-sky absolute inset-0" />
      {env ? (
        <div
          className="absolute inset-0 transition-opacity duration-[2200ms] ease-out"
          style={{ opacity: visible ? 1 : 0 }}
        >
          <UniverseCanvas mobile={env.mobile} reduced={env.reduced} />
        </div>
      ) : null}
      <div className="mv-aurora absolute inset-0" />
      <div className="mv-vignette absolute inset-0" />
    </div>
  );
}
