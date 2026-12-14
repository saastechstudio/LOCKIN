/**
 * Visuels des trois piliers, en SVG pur : légers, nets à toutes les
 * tailles, animés en CSS (coupés si l'utilisateur réduit les animations).
 */

const ring = (n: number, r: number, phase = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = phase + (i / n) * Math.PI * 2;
    // Arrondi : le serveur et le navigateur doivent produire le même SVG.
    return { x: Math.round((200 + Math.cos(a) * r) * 100) / 100, y: Math.round((200 + Math.sin(a) * r) * 100) / 100 };
  });

const INNER = ring(6, 92, 0.3);
const OUTER = ring(12, 168, 0.1);

/** Pilier 1 — un réseau humain intelligent, l'IA en son cœur. */
export function PlatformVisual() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="pv-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#9af7c3" />
          <stop offset="100%" stopColor="#12d66f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pv-line" x1="0" x2="1">
          <stop offset="0%" stopColor="#12d66f" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#9af7c3" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="92" fill="none" stroke="rgba(255,255,255,0.08)" />
      <circle cx="200" cy="200" r="168" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="2 6" />
      <g className="mv-orbit">
        {OUTER.map((p, i) => {
          const q = INNER[Math.floor(i / 2)];
          return (
            <g key={i}>
              <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="url(#pv-line)" strokeWidth="1" className="mv-pulse-line" />
              <circle cx={p.x} cy={p.y} r={i % 4 === 0 ? 5 : 3.2} fill={i % 5 === 0 ? "#5cf2a0" : "#ffffff"} opacity={0.9} />
            </g>
          );
        })}
      </g>
      <g className="mv-orbit" data-reverse="">
        {INNER.map((p, i) => (
          <g key={i}>
            <line x1="200" y1="200" x2={p.x} y2={p.y} stroke="rgba(154,247,195,0.5)" strokeWidth="1.2" className="mv-pulse-line" />
            <line
              x1={p.x}
              y1={p.y}
              x2={INNER[(i + 1) % INNER.length].x}
              y2={INNER[(i + 1) % INNER.length].y}
              stroke="rgba(255,255,255,0.18)"
            />
            <circle cx={p.x} cy={p.y} r="6" fill="#06240f" stroke="#ffffff" strokeWidth="1.4" />
          </g>
        ))}
      </g>
      <circle cx="200" cy="200" r="62" fill="url(#pv-core)" className="mv-breathe" opacity="0.55" />
      <circle cx="200" cy="200" r="26" fill="#06240f" stroke="rgba(255,255,255,0.7)" />
      <text x="200" y="205" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="600" letterSpacing="2">
        IA
      </text>
    </svg>
  );
}

/** Pilier 2 — l'horizon : un soleil menthe sur une mer émeraude, dix jours. */
export function TripVisual() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="tv-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#06240f" />
          <stop offset="70%" stopColor="#05361d" />
          <stop offset="100%" stopColor="#12d66f" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id="tv-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f0fff6" />
          <stop offset="45%" stopColor="#c9ffdf" />
          <stop offset="100%" stopColor="#5cf2a0" />
        </radialGradient>
        <radialGradient id="tv-glow" cx="50%" cy="100%" r="70%">
          <stop offset="0%" stopColor="#5cf2a0" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#5cf2a0" stopOpacity="0" />
        </radialGradient>
        <clipPath id="tv-clip">
          <rect x="20" y="20" width="360" height="360" rx="28" />
        </clipPath>
      </defs>
      <g clipPath="url(#tv-clip)">
        <rect x="20" y="20" width="360" height="236" fill="url(#tv-sky)" />
        <rect x="20" y="96" width="360" height="160" fill="url(#tv-glow)" />
        <circle cx="200" cy="256" r="70" fill="url(#tv-sun)" className="mv-breathe" />
        <path d="M20 256 L92 214 L140 236 L196 196 L250 232 L300 206 L380 248 L380 256 Z" fill="#06240f" opacity="0.85" />
        <rect x="20" y="256" width="360" height="124" fill="#041a0b" />
        {Array.from({ length: 11 }, (_, i) => (
          <rect
            key={i}
            x={200 - (60 - i * 4.6)}
            y={264 + i * 10}
            width={(60 - i * 4.6) * 2}
            height="2.4"
            rx="1.2"
            fill="#c9ffdf"
            opacity={0.75 - i * 0.06}
            className="mv-shimmer"
            style={{ animationDelay: `${i * 0.25}s` }}
          />
        ))}
      </g>
      <rect x="20" y="20" width="360" height="360" rx="28" fill="none" stroke="rgba(255,255,255,0.12)" />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>
          <circle cx={56 + i * 32} cy="52" r="4" fill={i === 9 ? "#5cf2a0" : "#ffffff"} opacity={0.35 + i * 0.065} />
        </g>
      ))}
      <text x="56" y="80" fill="rgba(255,255,255,0.5)" fontSize="10" letterSpacing="3">
        J1
      </text>
      <text x="344" y="80" textAnchor="end" fill="#5cf2a0" fontSize="10" letterSpacing="3">
        J10
      </text>
    </svg>
  );
}

/** Pilier 3 — une courbe qui se construit, sans promesse de rendement. */
export function InvestVisual() {
  const pts = [
    [40, 320],
    [80, 306],
    [120, 312],
    [160, 280],
    [200, 268],
    [240, 236],
    [280, 214],
    [320, 160],
    [360, 96],
  ];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="iv-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5cf2a0" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#5cf2a0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="iv-line" x1="0" x2="1">
          <stop offset="0%" stopColor="#9af7c3" />
          <stop offset="60%" stopColor="#c9ffdf" />
          <stop offset="100%" stopColor="#5cf2a0" />
        </linearGradient>
      </defs>
      {Array.from({ length: 7 }, (_, i) => (
        <line key={`h${i}`} x1="40" x2="360" y1={80 + i * 42} y2={80 + i * 42} stroke="rgba(255,255,255,0.06)" />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <line key={`v${i}`} y1="80" y2="332" x1={40 + i * 40} x2={40 + i * 40} stroke="rgba(255,255,255,0.04)" />
      ))}
      <path d={`${d} L360 332 L40 332 Z`} fill="url(#iv-area)" />
      <path d={d} fill="none" stroke="url(#iv-line)" strokeWidth="2.4" strokeLinejoin="round" pathLength={1} data-draw />
      {[
        { p: pts[2], label: "Apprendre" },
        { p: pts[5], label: "Partager" },
        { p: pts[8], label: "Bâtir" },
      ].map(({ p, label }) => (
        <g key={label}>
          <circle cx={p[0]} cy={p[1]} r="12" fill="#5cf2a0" opacity="0.18" className="mv-breathe" />
          <circle cx={p[0]} cy={p[1]} r="4.5" fill="#06240f" stroke="#c9ffdf" strokeWidth="1.6" />
          <text x={p[0]} y={p[1] - 20} textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize="11" letterSpacing="2">
            {label.toUpperCase()}
          </text>
        </g>
      ))}
    </svg>
  );
}
