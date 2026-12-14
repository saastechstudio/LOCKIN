import Link from "next/link";

import { LockinWordmark } from "./logo";

const LINKS = [
  { href: "/lockintrip", label: "LOCKIN TRIP" },
  { href: "/methode", label: "La méthode" },
  { href: "/legal/mentions", label: "Mentions légales" },
  { href: "/legal/cgu", label: "CGU" },
  { href: "/legal/confidentialite", label: "Confidentialité" },
];

export function MovementFooter() {
  return (
    <footer className="relative border-t border-white/[0.06] bg-mv-deep/70 py-12 backdrop-blur-xl">
      <div className="mv-container flex flex-col items-center justify-between gap-8 md:flex-row">
        <LockinWordmark className="text-[13px] text-white" />
        <nav aria-label="Liens secondaires">
          <ul className="flex flex-wrap justify-center gap-x-7 gap-y-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-[12px] tracking-[0.12em] text-white/45 uppercase transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-[12px] text-white/35">© {new Date().getFullYear()} LOCKIN</p>
      </div>
    </footer>
  );
}
