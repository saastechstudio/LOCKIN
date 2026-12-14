import { cn } from "@/lib/utils";

/**
 * Monogramme LOCKIN : un anneau (l'environnement) traversé par une orbite,
 * avec un point qui s'y accroche (toi, relié aux autres).
 */
export function LockinMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden className={className}>
      <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="1.5" />
      <ellipse cx="16" cy="16" rx="15" ry="5.2" stroke="currentColor" strokeWidth="1" opacity=".5" transform="rotate(-24 16 16)" />
      <circle cx="28.6" cy="10.4" r="1.9" fill="var(--mv-mint)" />
    </svg>
  );
}

export function LockinWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-semibold tracking-[0.28em]", className)}>
      <LockinMark className="size-6" />
      <span>LOCKIN</span>
    </span>
  );
}
