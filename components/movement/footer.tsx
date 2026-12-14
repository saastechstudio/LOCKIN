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
    <footer className="relative border-t border-mv-ink/[0.06] bg-white/85 py-12 backdrop-blur-xl">
      <div className="mv-container flex flex-col items-center justify-between gap-8 md:flex-row">
        <LockinWordmark className="text-[13px] text-mv-ink" />
        <nav aria-label="Liens secondaires">
          <ul className="flex flex-wrap justify-center gap-x-7 gap-y-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-[12px] tracking-[0.12em] text-mv-ink/45 uppercase transition-colors hover:text-mv-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-[12px] text-mv-ink/35">© {new Date().getFullYear()} LOCKIN</p>
      </div>
    </footer>
  );
}
