/**
 * État partagé entre le DOM et la scène WebGL de /mouvement.
 * Le canevas lit ces valeurs à chaque image ; les sections les écrivent.
 * Un objet mutable plutôt qu'un état React : zéro rendu pendant le scroll.
 */
export const universe = {
  /** Ville mise en avant sur le globe (index dans HUBS), -1 = aucune. */
  focus: 0,
  /** Pointeur normalisé (-1..1), pour la parallaxe. */
  pointerX: 0,
  pointerY: 0,
};

/** Écritures depuis le DOM (fonctions plutôt qu'affectations : lisible par le React Compiler). */
export function setFocus(i: number) {
  universe.focus = i;
}

export function setPointer(x: number, y: number) {
  universe.pointerX = x;
  universe.pointerY = y;
}

/** Une étape de la chorégraphie, ancrée sur une section du DOM. */
export type UniverseState = {
  disperse: number; // 0 nuée → 1 individus éparpillés
  globe: number; // 1 = humanité posée sur les continents
  heroLines: number; // liens de la nuée
  netLines: number; // liens du globe
  hubs: number; // villes allumées (0..1)
  arcs: number; // connexions entre villes
  camZ: number; // distance caméra
  offX: number; // décalage horizontal du globe (desktop)
  offY: number; // descente du globe (la Terre comme horizon)
  bright: number; // intensité générale
};

export type Keyframe = { section: string; at: number; state: UniverseState };

const base: UniverseState = {
  disperse: 0,
  globe: 0,
  heroLines: 1,
  netLines: 0,
  hubs: 0,
  arcs: 0,
  camZ: 9,
  offX: 0,
  offY: 0,
  bright: 0.85,
};

const s = (patch: Partial<UniverseState>): UniverseState => ({ ...base, ...patch });

const lonely = s({ disperse: 1, heroLines: 0, camZ: 10.5, bright: 0.4 });
const network = s({ disperse: 1, globe: 1, heroLines: 0, netLines: 1, camZ: 7.4, bright: 1.15 });
const backdrop = s({ disperse: 1, globe: 1, heroLines: 0, netLines: 0.35, camZ: 12.5, bright: 0.3 });
const hubs = s({ disperse: 1, globe: 1, heroLines: 0, netLines: 0.7, hubs: 1, arcs: 0.7, camZ: 7.6, offX: 2.5, bright: 1 });
const quiet = s({ disperse: 1, globe: 1, heroLines: 0, netLines: 0.3, camZ: 15, bright: 0.2 });
const finale = s({ disperse: 1, globe: 1, heroLines: 0, netLines: 1, hubs: 1, arcs: 1, camZ: 6.4, offY: 2.6, bright: 1.15 });

/**
 * La chorégraphie : `at` = fraction de la section (0 = son haut, 1 = son bas)
 * au moment où ce point passe au milieu de l'écran.
 */
export const KEYFRAMES: Keyframe[] = [
  { section: "hero", at: 0.5, state: base },
  { section: "probleme", at: 0.12, state: lonely },
  { section: "probleme", at: 0.9, state: lonely },
  { section: "revelation", at: 0.15, state: lonely },
  { section: "revelation", at: 0.55, state: network },
  { section: "revelation", at: 0.9, state: network },
  { section: "piliers", at: 0.06, state: backdrop },
  { section: "piliers", at: 0.94, state: backdrop },
  { section: "hubs", at: 0.25, state: hubs },
  { section: "hubs", at: 0.75, state: hubs },
  { section: "communaute", at: 0.3, state: quiet },
  { section: "adhesion", at: 0.7, state: quiet },
  { section: "final", at: 0.35, state: finale },
];

export const STATE_KEYS = Object.keys(base) as (keyof UniverseState)[];
export const INITIAL_STATE = base;
