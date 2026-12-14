"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";

import { HUBS } from "@/lib/movement/content";
import { LAND_POINTS } from "@/lib/movement/land-points";
import {
  INITIAL_STATE,
  KEYFRAMES,
  STATE_KEYS,
  universe,
  type UniverseState,
} from "@/lib/movement/universe";

/**
 * L'univers de /mouvement : une seule scène WebGL, fixe derrière la page.
 * Chaque particule est un individu. Elle a trois positions — la nuée du hero,
 * l'isolement du « problème », sa place sur les continents — et le shader
 * passe de l'une à l'autre selon le scroll (KEYFRAMES). Aucun calcul de
 * position côté CPU pendant l'animation : tout vit dans le GPU.
 */

const R = 2.4; // rayon du globe

const WHITE = new THREE.Color("#ffffff");
const EMERALD = new THREE.Color("#12d66f");
const MINT = new THREE.Color("#5cf2a0");
const LIME = new THREE.Color("#b6ff6e");
const FOREST = new THREE.Color("#1f9d55");

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function latLon(lat: number, lon: number, r = R) {
  const phi = (lat * Math.PI) / 180;
  const lam = (lon * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(phi) * Math.sin(lam), r * Math.sin(phi), r * Math.cos(phi) * Math.cos(lam));
}

/* ------------------------------------------------------------------ */
/* Données                                                             */
/* ------------------------------------------------------------------ */

type Cloud = {
  count: number;
  scatter: Float32Array;
  disperse: Float32Array;
  globe: Float32Array;
  color: Float32Array;
  size: Float32Array;
  seed: Float32Array;
};

function buildCloud(stride: number): Cloud {
  const rand = rng(7);
  const total = LAND_POINTS.length / 2;
  const count = Math.floor(total / stride);
  const scatter = new Float32Array(count * 3);
  const disperse = new Float32Array(count * 3);
  const globe = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const seed = new Float32Array(count);
  const dir = new THREE.Vector3();
  const c = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const j = i * stride;
    const g = latLon(LAND_POINTS[j * 2], LAND_POINTS[j * 2 + 1], R * (1 + (rand() - 0.5) * 0.012));
    globe.set([g.x, g.y, g.z], i * 3);

    // La nuée : un vide au centre (le texte respire), dense autour, infinie au loin.
    dir.set(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize();
    const r = 2.6 + 10.5 * Math.pow(rand(), 1.15);
    const sx = dir.x * r * 1.3;
    const sy = dir.y * r * 0.72;
    const sz = dir.z * r * 0.8 - 1.5;
    scatter.set([sx, sy, sz], i * 3);

    // L'isolement : chacun part de son côté, loin des autres.
    const k = 2.1 + rand() * 1.6;
    disperse.set([sx * k + (rand() - 0.5) * 6, sy * k + (rand() - 0.5) * 4, sz * 1.4 - 4 - rand() * 8], i * 3);

    const roll = rand();
    // Blanc pour la lumière, plusieurs verts pour la vie du réseau.
    c.copy(roll < 0.04 ? LIME : roll < 0.12 ? MINT : roll < 0.26 ? EMERALD : roll < 0.34 ? FOREST : WHITE);
    color.set([c.r, c.g, c.b], i * 3);
    size[i] = rand() > 0.985 ? 2.8 : 0.55 + rand() * 1.05;
    seed[i] = rand();
  }
  return { count, scatter, disperse, globe, color, size, seed };
}

/** k plus proches voisins (dans un sous-ensemble), sans doublons. */
function linkPairs(
  pos: Float32Array,
  count: number,
  step: number,
  k: number,
  maxDist: number,
  minDist = 0,
): [number, number][] {
  const idx: number[] = [];
  for (let i = 0; i < count; i += step) idx.push(i);
  const seen = new Set<string>();
  const pairs: [number, number][] = [];
  const max2 = maxDist * maxDist;
  const min2 = minDist * minDist;
  for (const a of idx) {
    const best: { b: number; d: number }[] = [];
    const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2];
    for (const b of idx) {
      if (a === b) continue;
      const dx = pos[b * 3] - ax, dy = pos[b * 3 + 1] - ay, dz = pos[b * 3 + 2] - az;
      const d = dx * dx + dy * dy + dz * dz;
      if (d > max2 || d < min2) continue;
      if (best.length < k) best.push({ b, d });
      else {
        let w = 0;
        for (let q = 1; q < best.length; q++) if (best[q].d > best[w].d) w = q;
        if (d < best[w].d) best[w] = { b, d };
      }
    }
    for (const { b } of best) {
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (seen.has(key)) continue;
      seen.add(key);
      pairs.push([a, b]);
    }
  }
  return pairs;
}

function linesGeometry(cloud: Cloud, pairs: [number, number][], reveal: (a: number, b: number) => number) {
  const n = pairs.length * 2;
  const position = new Float32Array(n * 3);
  const disp = new Float32Array(n * 3);
  const globe = new Float32Array(n * 3);
  const rev = new Float32Array(n);
  pairs.forEach(([a, b], p) => {
    const r = reveal(a, b);
    [a, b].forEach((i, e) => {
      const v = p * 2 + e;
      for (let q = 0; q < 3; q++) {
        position[v * 3 + q] = cloud.scatter[i * 3 + q];
        disp[v * 3 + q] = cloud.disperse[i * 3 + q];
        globe[v * 3 + q] = cloud.globe[i * 3 + q];
      }
      rev[v] = r;
    });
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geo.setAttribute("aDisp", new THREE.BufferAttribute(disp, 3));
  geo.setAttribute("aGlobe", new THREE.BufferAttribute(globe, 3));
  geo.setAttribute("aReveal", new THREE.BufferAttribute(rev, 1));
  return geo;
}

/* ------------------------------------------------------------------ */
/* Shaders                                                             */
/* ------------------------------------------------------------------ */

const MORPH = /* glsl */ `
  uniform float uDisperse;
  uniform float uGlobe;
  attribute vec3 aDisp;
  attribute vec3 aGlobe;
  vec3 morph(vec3 a) { return mix(mix(a, aDisp, uDisperse), aGlobe, uGlobe); }
  float facing() {
    vec3 n = normalize((modelViewMatrix * vec4(aGlobe, 0.0)).xyz);
    return mix(1.0, 0.1 + 0.9 * smoothstep(-0.25, 0.45, n.z), uGlobe);
  }
`;

const pointsVertex = /* glsl */ `
  ${MORPH}
  uniform float uTime;
  uniform float uScale;
  uniform float uPixelRatio;
  uniform float uBright;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = morph(position);
    float drift = 1.0 - uGlobe;
    p += drift * 0.07 * vec3(sin(uTime * 0.3 + aSeed * 6.28), cos(uTime * 0.25 + aSeed * 12.0), sin(uTime * 0.2 + aSeed * 3.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float twinkle = 0.72 + 0.28 * sin(uTime * 1.4 + aSeed * 40.0);
    // Seuls, les individus s'éteignent ; reliés, ils brillent.
    float isolation = uDisperse * (1.0 - uGlobe);
    gl_PointSize = aSize * mix(1.0, 0.55, uGlobe) * uScale * uPixelRatio / -mv.z;
    vColor = aColor;
    vAlpha = facing() * twinkle * uBright * (1.0 - 0.45 * isolation);
    gl_Position = projectionMatrix * mv;
  }
`;

const pointsFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = a * a + smoothstep(0.12, 0.0, d) * 0.6;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

const linesVertex = /* glsl */ `
  ${MORPH}
  attribute float aReveal;
  varying float vReveal;
  varying float vFacing;
  void main() {
    vReveal = aReveal;
    vFacing = facing();
    gl_Position = projectionMatrix * modelViewMatrix * vec4(morph(position), 1.0);
  }
`;

const linesFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uProgress;
  varying float vReveal;
  varying float vFacing;
  void main() {
    float shown = 1.0 - smoothstep(uProgress - 0.08, uProgress, vReveal);
    gl_FragColor = vec4(uColor, shown * uOpacity * vFacing);
  }
`;

const hubsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uHubs;
  uniform float uFocus;
  uniform float uScale;
  uniform float uPixelRatio;
  attribute float aOrder;
  attribute float aIndex;
  varying float vAlpha;
  varying float vPhase;
  varying float vFocus;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize((modelViewMatrix * vec4(position, 0.0)).xyz);
    float lit = smoothstep(aOrder, aOrder + 0.08, uHubs * 1.08);
    vFocus = 1.0 - step(0.5, abs(aIndex - uFocus));
    vPhase = fract(uTime * 0.55 + aOrder * 3.7);
    vAlpha = lit * smoothstep(-0.05, 0.35, n.z);
    gl_PointSize = (3.0 + vFocus * 2.6) * uScale * uPixelRatio / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const hubsFragment = /* glsl */ `
  uniform vec3 uMint;
  varying float vAlpha;
  varying float vPhase;
  varying float vFocus;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.13, 0.0, d);
    float halo = smoothstep(0.5, 0.0, d) * 0.35;
    float r = 0.14 + 0.34 * vPhase;
    float ring = smoothstep(0.035, 0.0, abs(d - r)) * (1.0 - vPhase);
    vec3 col = mix(uMint, vec3(1.0), core * 0.7 + vFocus * 0.2);
    gl_FragColor = vec4(col, (core + halo + ring) * vAlpha);
  }
`;

const arcsVertex = /* glsl */ `
  attribute float aT;
  attribute float aSeed;
  varying float vT;
  varying float vSeed;
  varying float vFacing;
  void main() {
    vT = aT;
    vSeed = aSeed;
    vec3 n = normalize((modelViewMatrix * vec4(position, 0.0)).xyz);
    vFacing = smoothstep(-0.35, 0.3, n.z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const arcsFragment = /* glsl */ `
  uniform float uTime;
  uniform float uArcs;
  uniform vec3 uGreen;
  uniform vec3 uMint;
  varying float vT;
  varying float vSeed;
  varying float vFacing;
  void main() {
    float head = fract(uTime * 0.22 + vSeed);
    float tail = smoothstep(0.22, 0.0, head - vT) * step(vT, head);
    float drawn = step(vT, uArcs * 1.2 - vSeed * 0.2);
    vec3 col = mix(uGreen, uMint, tail);
    float a = (0.16 + tail * 0.9) * drawn * uArcs * vFacing;
    gl_FragColor = vec4(col, a);
  }
`;

const atmosphereVertex = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uGreen;
  varying vec3 vNormal;
  void main() {
    // Halo au bord seulement : nul face à la caméra, maximal à la silhouette.
    float rim = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
    gl_FragColor = vec4(uGreen, pow(rim, 5.0) * uOpacity);
  }
`;

/* ------------------------------------------------------------------ */
/* Scène                                                               */
/* ------------------------------------------------------------------ */

type Anchor = { y: number; state: UniverseState };

function measureAnchors(): Anchor[] {
  const vh = window.innerHeight;
  const out: Anchor[] = [];
  for (const kf of KEYFRAMES) {
    const el = document.getElementById(kf.section);
    if (!el) continue;
    const top = el.getBoundingClientRect().top + window.scrollY;
    out.push({ y: top + kf.at * el.offsetHeight - vh / 2, state: kf.state });
  }
  return out.sort((a, b) => a.y - b.y);
}

const ease = (t: number) => t * t * (3 - 2 * t);

function targetAt(anchors: Anchor[], y: number, out: UniverseState) {
  if (!anchors.length) return Object.assign(out, INITIAL_STATE);
  if (y <= anchors[0].y) return Object.assign(out, anchors[0].state);
  const last = anchors[anchors.length - 1];
  if (y >= last.y) return Object.assign(out, last.state);
  let i = 0;
  while (y > anchors[i + 1].y) i++;
  const a = anchors[i];
  const b = anchors[i + 1];
  const t = ease((y - a.y) / Math.max(1, b.y - a.y));
  for (const key of STATE_KEYS) out[key] = a.state[key] + (b.state[key] - a.state[key]) * t;
  return out;
}

function wrapAngle(a: number) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

type Materials = {
  points: THREE.ShaderMaterial;
  hero: THREE.ShaderMaterial;
  net: THREE.ShaderMaterial;
  hubs: THREE.ShaderMaterial;
  arcs: THREE.ShaderMaterial;
  atmosphere: THREE.ShaderMaterial;
  occluder: THREE.MeshBasicMaterial;
};

/** Écrit l'état courant dans les shaders (hors du composant : pur impératif). */
function applyUniforms(m: Materials, cur: UniverseState, weave: number, time: number) {
    for (const mat of [m.points, m.hero, m.net]) {
      mat.uniforms.uDisperse.value = cur.disperse;
      mat.uniforms.uGlobe.value = cur.globe;
    }
    m.points.uniforms.uTime.value = time;
    m.points.uniforms.uBright.value = cur.bright;
    m.hero.uniforms.uOpacity.value = 0.15 * cur.heroLines * cur.bright;
    m.hero.uniforms.uProgress.value = weave;
    m.net.uniforms.uOpacity.value = 0.2 * cur.netLines * Math.min(1, cur.bright) * cur.globe;
    m.hubs.uniforms.uTime.value = time;
    m.hubs.uniforms.uHubs.value = cur.hubs;
    m.hubs.uniforms.uFocus.value = universe.focus;
    m.arcs.uniforms.uTime.value = time;
    m.arcs.uniforms.uArcs.value = cur.arcs;
    m.atmosphere.uniforms.uOpacity.value = 0.85 * cur.globe * Math.min(1.2, cur.bright);
  m.occluder.opacity = cur.globe;

}

/** Pose la caméra, la rotation et le décalage du globe pour cette image. */
function applyRig(
  r: { y: number; x: number; px: number; py: number; offX: number; offY: number },
  cur: UniverseState,
  ctx: { dt: number; k: number; reduced: boolean; portrait: boolean; group: THREE.Group | null; camera: THREE.Camera },
) {
  const { dt, k, reduced, portrait, group, camera } = ctx;
  const focus = HUBS[universe.focus];
  const kr = reduced ? 1 : 1 - Math.exp(-dt * 2.4);
  if (cur.hubs > 0.5 && focus) {
    // La ville regarde la caméra, même quand le globe est décalé sur le côté.
    const ty = (-focus.lon * Math.PI) / 180 - Math.atan2(portrait ? 0 : cur.offX, cur.camZ);
    r.y += wrapAngle(ty - r.y) * kr;
    r.x += ((focus.lat * Math.PI) / 180 * 0.85 - r.x) * kr;
  } else {
    if (!reduced) r.y += dt * 0.05;
    r.x += (0.32 - r.x) * kr;
  }

  const tx = portrait ? 0 : cur.offX;
  const ty = (portrait ? cur.offX * 0.55 : 0) - cur.offY;
  r.offX += (tx - r.offX) * k;
  r.offY += (ty - r.offY) * k;
  if (group) {
    group.rotation.set(r.x, r.y, 0);
    group.position.set(r.offX, r.offY, 0);
  }

  // Caméra : parallaxe douce sur le pointeur.
  const kp = 1 - Math.exp(-dt * 2);
  r.px += (universe.pointerX * 0.45 - r.px) * kp;
  r.py += (universe.pointerY * 0.3 - r.py) * kp;
  camera.position.set(r.px, r.py, cur.camZ * (portrait ? 1.55 : 1));
  camera.lookAt(0, 0, 0);
}

function World({ mobile, reduced }: { mobile: boolean; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { camera, size, gl } = useThree();

  const cloud = useMemo(() => buildCloud(mobile ? 2 : 1), [mobile]);

  const geometries = useMemo(() => {
    const points = new THREE.BufferGeometry();
    points.setAttribute("position", new THREE.BufferAttribute(cloud.scatter, 3));
    points.setAttribute("aDisp", new THREE.BufferAttribute(cloud.disperse, 3));
    points.setAttribute("aGlobe", new THREE.BufferAttribute(cloud.globe, 3));
    points.setAttribute("aColor", new THREE.BufferAttribute(cloud.color, 3));
    points.setAttribute("aSize", new THREE.BufferAttribute(cloud.size, 1));
    points.setAttribute("aSeed", new THREE.BufferAttribute(cloud.seed, 1));

    // Les liens de la nuée naissent au centre et gagnent les bords.
    const heroPairs = linkPairs(cloud.scatter, cloud.count, mobile ? 2 : 3, 2, 1.7);
    const hero = linesGeometry(cloud, heroPairs, (a) => {
      const x = cloud.scatter[a * 3], y = cloud.scatter[a * 3 + 1];
      return Math.min(1, Math.hypot(x, y) / 11) * 0.85 + ((a * 9301) % 97) / 97 * 0.15;
    });

    // Le réseau planétaire : des liens courts qui tissent les continents.
    const netPairs = linkPairs(cloud.globe, cloud.count, mobile ? 3 : 5, 3, 0.55, 0.08);
    const net = linesGeometry(cloud, netPairs, () => 0);

    // Villes.
    const hubs = new THREE.BufferGeometry();
    const hubPos = new Float32Array(HUBS.length * 3);
    const order = new Float32Array(HUBS.length);
    const index = new Float32Array(HUBS.length);
    HUBS.forEach((h, i) => {
      const v = latLon(h.lat, h.lon, R * 1.012);
      hubPos.set([v.x, v.y, v.z], i * 3);
      order[i] = i / HUBS.length;
      index[i] = i;
    });
    hubs.setAttribute("position", new THREE.BufferAttribute(hubPos, 3));
    hubs.setAttribute("aOrder", new THREE.BufferAttribute(order, 1));
    hubs.setAttribute("aIndex", new THREE.BufferAttribute(index, 1));

    // Arcs : Paris vers chaque hub, plus quelques ponts entre continents.
    const byName = (n: string) => HUBS.findIndex((h) => h.name === n);
    const routes: [number, number][] = HUBS.slice(1).map((_, i) => [0, i + 1]);
    routes.push(
      [byName("Londres"), byName("New York")],
      [byName("New York"), byName("Los Angeles")],
      [byName("Miami"), byName("New York")],
      [byName("Bangkok"), byName("Bali")],
      [byName("Genève"), byName("Bangkok")],
      [byName("Bruxelles"), byName("Miami")],
    );
    const SEG = 48;
    const arcPos: number[] = [];
    const arcT: number[] = [];
    const arcSeed: number[] = [];
    const rand = rng(11);
    for (const [a, b] of routes) {
      const va = latLon(HUBS[a].lat, HUBS[a].lon, 1);
      const vb = latLon(HUBS[b].lat, HUBS[b].lon, 1);
      const angle = va.angleTo(vb);
      const lift = 0.03 + angle * 0.11;
      const seed = rand();
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= SEG; s++) {
        const t = s / SEG;
        const v = new THREE.Vector3().copy(va).lerp(vb, t).normalize();
        pts.push(v.multiplyScalar(R * (1.012 + lift * Math.sin(Math.PI * t))));
      }
      for (let s = 0; s < SEG; s++) {
        arcPos.push(...pts[s].toArray(), ...pts[s + 1].toArray());
        arcT.push(s / SEG, (s + 1) / SEG);
        arcSeed.push(seed, seed);
      }
    }
    const arcs = new THREE.BufferGeometry();
    arcs.setAttribute("position", new THREE.Float32BufferAttribute(arcPos, 3));
    arcs.setAttribute("aT", new THREE.Float32BufferAttribute(arcT, 1));
    arcs.setAttribute("aSeed", new THREE.Float32BufferAttribute(arcSeed, 1));

    // Ciel profond.
    const starRand = rng(3);
    const starCount = mobile ? 700 : 1600;
    const stars = new Float32Array(starCount * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < starCount; i++) {
      v.set(starRand() * 2 - 1, starRand() * 2 - 1, starRand() * 2 - 1).normalize().multiplyScalar(40 + starRand() * 50);
      stars.set([v.x, v.y, v.z], i * 3);
    }
    const sky = new THREE.BufferGeometry();
    sky.setAttribute("position", new THREE.BufferAttribute(stars, 3));

    return { points, hero, net, hubs, arcs, sky };
  }, [cloud, mobile]);

  const pixelRatio = gl.getPixelRatio();

  const mats = useMemo(() => {
    const morph = () => ({ uDisperse: { value: 0 }, uGlobe: { value: 0 } });
    const blend = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;
    return {
      points: new THREE.ShaderMaterial({
        ...blend,
        vertexShader: pointsVertex,
        fragmentShader: pointsFragment,
        uniforms: {
          ...morph(),
          uTime: { value: 0 },
          uScale: { value: 62 },
          uPixelRatio: { value: pixelRatio },
          uBright: { value: 1 },
        },
      }),
      hero: new THREE.ShaderMaterial({
        ...blend,
        vertexShader: linesVertex,
        fragmentShader: linesFragment,
        uniforms: { ...morph(), uColor: { value: new THREE.Color("#3ee68c") }, uOpacity: { value: 0 }, uProgress: { value: 0 } },
      }),
      net: new THREE.ShaderMaterial({
        ...blend,
        vertexShader: linesVertex,
        fragmentShader: linesFragment,
        uniforms: { ...morph(), uColor: { value: new THREE.Color("#1fcf74") }, uOpacity: { value: 0 }, uProgress: { value: 1.2 } },
      }),
      hubs: new THREE.ShaderMaterial({
        ...blend,
        vertexShader: hubsVertex,
        fragmentShader: hubsFragment,
        uniforms: {
          uTime: { value: 0 },
          uHubs: { value: 0 },
          uFocus: { value: 0 },
          uScale: { value: 62 },
          uPixelRatio: { value: pixelRatio },
          uMint: { value: MINT.clone() },
        },
      }),
      arcs: new THREE.ShaderMaterial({
        ...blend,
        vertexShader: arcsVertex,
        fragmentShader: arcsFragment,
        uniforms: { uTime: { value: 0 }, uArcs: { value: 0 }, uGreen: { value: EMERALD.clone() }, uMint: { value: MINT.clone() } },
      }),
      atmosphere: new THREE.ShaderMaterial({
        ...blend,
        side: THREE.BackSide,
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        uniforms: { uOpacity: { value: 0 }, uGreen: { value: EMERALD.clone() } },
      }),
      // La Terre elle-même : un noir opaque qui masque le ciel derrière le globe.
      occluder: new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0, depthWrite: false }),
      sky: new THREE.PointsMaterial({
        size: 0.18,
        color: "#e3fff0",
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    };
  }, [pixelRatio]);

  useEffect(
    () => () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    },
    [geometries, mats],
  );

  // Ancres de la chorégraphie, recalculées quand la page change de taille.
  const anchors = useRef<Anchor[]>([]);
  useEffect(() => {
    const measure = () => (anchors.current = measureAnchors());
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    const late = window.setTimeout(measure, 1200);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.clearTimeout(late);
    };
  }, []);

  const current = useRef<UniverseState>({ ...INITIAL_STATE });
  const target = useRef<UniverseState>({ ...INITIAL_STATE });
  const rot = useRef({ y: 0.4, x: 0.35, px: 0, py: 0, offX: 0, offY: 0 });
  const start = useRef<number | null>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = reduced ? 0 : state.clock.elapsedTime;
    if (start.current === null) start.current = state.clock.elapsedTime;

    targetAt(anchors.current, window.scrollY, target.current);
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
    const cur = current.current;
    for (const key of STATE_KEYS) cur[key] += (target.current[key] - cur[key]) * k;

    // Tissage initial : les liens naissent en 3,5 s.
    const since = state.clock.elapsedTime - start.current;
    const weave = reduced ? 1.2 : Math.min(1.2, Math.max(0, (since - 0.4) / 3.4) * 1.2);

    applyUniforms(mats, cur, weave, time);

    applyRig(rot.current, cur, {
      dt,
      k,
      reduced,
      portrait: size.width < size.height,
      group: group.current,
      camera,
    });
  });

  return (
    <>
      <points geometry={geometries.sky} material={mats.sky} renderOrder={-3} />
      <group ref={group}>
        <mesh material={mats.occluder} renderOrder={-2}>
          <sphereGeometry args={[R * 0.985, 48, 48]} />
        </mesh>
        <mesh material={mats.atmosphere} renderOrder={-1}>
          <sphereGeometry args={[R * 1.16, 64, 64]} />
        </mesh>
        <lineSegments geometry={geometries.hero} material={mats.hero} />
        <lineSegments geometry={geometries.net} material={mats.net} />
        <points geometry={geometries.points} material={mats.points} />
        <lineSegments geometry={geometries.arcs} material={mats.arcs} />
        <points geometry={geometries.hubs} material={mats.hubs} />
      </group>
    </>
  );
}

export default function UniverseCanvas({ mobile, reduced }: { mobile: boolean; reduced: boolean }) {
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 1.75]}
      camera={{ fov: 45, position: [0, 0, 9], near: 0.1, far: 220 }}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
      fallback={null}
    >
      <color attach="background" args={["#000000"]} />
      <World mobile={mobile} reduced={reduced} />
      {!mobile ? (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.12} luminanceSmoothing={0.35} radius={0.75} />
        </EffectComposer>
      ) : (
        <></>
      )}
    </Canvas>
  );
}
