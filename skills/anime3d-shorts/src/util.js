// Small shared helpers: maths, easing, seeded random, colours.
import * as THREE from 'three';

export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t);
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const easeIn = t => t * t * t;
/** Overshoot ease, for things that pop in. */
export const back = t => { const c = 2.2; t -= 1; return 1 + (c + 1) * t * t * t + c * t * t; };
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const DEG = Math.PI / 180;

/** Deterministic random numbers in [0, 1): the same seed always gives the same frame. */
export function rnd(seed) {
  let s = (Math.floor(seed) * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

/** Accepts '#ff8800', 'ff8800', 0xff8800 or [r, g, b] (0..1). */
export function col(c) {
  if (c instanceof THREE.Color) return c.clone();
  if (Array.isArray(c)) return new THREE.Color(c[0], c[1], c[2]);
  if (typeof c === 'number') return new THREE.Color(c);
  return new THREE.Color(String(c).startsWith('#') ? c : '#' + c);
}

/** The anime shadow colour of a base colour: darker, more saturated, hue pulled toward cool violet. */
export function shadeOf(c, k = 1) {
  const base = col(c), hsl = {}; base.getHSL(hsl);
  const target = 0.72; // violet
  let dh = target - hsl.h; if (dh > 0.5) dh -= 1; if (dh < -0.5) dh += 1;
  return new THREE.Color().setHSL((hsl.h + dh * 0.05 * k + 1) % 1, clamp(hsl.s * (1 - 0.08 * k) + 0.03), hsl.l * (1 - 0.24 * k));
}

export const css = c => '#' + col(c).getHexString();
