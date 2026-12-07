// A procedural anime body: a bone tree (plain Object3Ds) and smooth rigid parts on the bones.
// No downloaded model, no licence to check. The character faces +z; its left side is +x.
import * as THREE from 'three';
import { V3, lerp } from './util.js';
import { inked } from './toon.js';

export const BONES = ['hips', 'spine', 'chest', 'neck', 'head',
  'shoulder.L', 'upperArm.L', 'lowerArm.L', 'hand.L', 'shoulder.R', 'upperArm.R', 'lowerArm.R', 'hand.R',
  'thigh.L', 'shin.L', 'foot.L', 'thigh.R', 'shin.R', 'foot.R'];

/** Body measurements from the spec's body block. */
export function measure(b = {}) {
  const h = b.height ?? 1.74, build = b.build ?? 'athletic';
  const k = { slim: 0.86, athletic: 1, muscular: 1.18, heavy: 1.3, child: 0.9 }[build] ?? 1;
  const head = (b.headScale ?? 1) * h / 7.3;      // head height (anime: a bit large)
  const legs = h * 0.48;                              // hip joint height
  return {
    h, k, build, head, legs,
    thigh: h * 0.225, shin: h * 0.2, footH: h * 0.035,   // ankle sits footH above the ground
    spine: h * 0.1, chest: h * 0.14, neck: head * 0.2,
    shoulderW: (b.shoulders ?? 1) * h * 0.112 * lerp(1, k, 0.7),
    hipW: h * 0.052 * (b.hips ?? 1),
    upperArm: h * 0.17, lowerArm: h * 0.15, hand: h * 0.085,
    limbR: 0.054 * h / 1.74 * k,
    female: !!b.female,
  };
}

/** Lathe profile helper: points (radius, y) with rounded caps, from y=0 down to y=-len. */
function limbGeo(r0, r1, len, bulge = 0, seg = 18) {
  const pts = [];
  const N = 8;
  for (let i = 0; i <= N; i++) { const a = Math.PI / 2 * (1 - i / N); pts.push(new THREE.Vector2(Math.cos(a) * r0, Math.sin(a) * r0 * 0.9)); }
  const M = 10;
  for (let i = 1; i < M; i++) { const t = i / M; const r = lerp(r0, r1, t) * (1 + bulge * Math.sin(Math.PI * Math.min(1, t * 1.5))); pts.push(new THREE.Vector2(r, -len * t)); }
  for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 * (i / N); pts.push(new THREE.Vector2(Math.cos(a) * r1, -len + Math.sin(a) * r1 * 0.9)); }
  pts.reverse();
  const g = new THREE.LatheGeometry(pts, seg);
  g.computeVertexNormals();
  return g;
}

/** Torso piece from a radius profile [[y, rx, rz], ...] (y from bottom to top), with closed ends. */
function torsoGeo(profile, seg = 28) {
  const pts = profile.map(([y, r]) => new THREE.Vector2(r, y));
  const first = profile[0], last = profile[profile.length - 1];
  pts.unshift(new THREE.Vector2(0.0001, first[0] - first[1] * 0.25));
  pts.push(new THREE.Vector2(0.0001, last[0] + last[1] * 0.2));
  const g = new THREE.LatheGeometry(pts, seg);
  // flatten front-to-back, with a per-height ratio taken from rz/rx
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i); let ratio = 0.7;
    for (let j = 0; j < profile.length - 1; j++) { const [y0, r0, z0] = profile[j], [y1, r1, z1] = profile[j + 1];
      if (y >= y0 && y <= y1) { const t = (y - y0) / (y1 - y0 || 1); ratio = lerp(z0 / r0, z1 / r1, t); } }
    if (y > last[0]) ratio = last[2] / last[1]; if (y < first[0]) ratio = first[2] / first[1];
    p.setZ(i, p.getZ(i) * ratio);
  }
  g.computeVertexNormals();
  return g;
}

/** An anime head: a sphere with a narrow pointed chin and a flatter back. Returns geometry and the shaping function. */
export function headShape(r, chin = 1) {
  const f = (v) => {
    const y = v.y / r;
    if (y < 0.1) { const t = Math.min(1, (0.1 - y) / 1.1); v.x *= 1 - 0.38 * t * t * chin; v.z *= 1 - 0.12 * t; if (v.z > 0) v.z += r * 0.08 * t * t * chin; }
    if (v.z < 0) v.z *= 0.94;
    v.y *= 1.08;
    return v;
  };
  return f;
}

export function headGeo(r, chin, wSeg = 40, hSeg = 30, phiStart, phiLen, thStart, thLen) {
  const g = new THREE.SphereGeometry(r, wSeg, hSeg, phiStart, phiLen, thStart, thLen);
  const shape = headShape(r, chin), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); shape(v); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  return g;
}

/** Build the bone tree. Returns { root, bones, dims }. */
export function buildRig(bodySpec) {
  const d = measure(bodySpec);
  const root = new THREE.Group(), B = {};
  const bone = (name, parent, x, y, z) => { const o = new THREE.Group(); o.name = name; o.position.set(x, y, z); (parent || root).add(o); B[name] = o; return o; };
  bone('hips', null, 0, d.legs, 0);
  bone('spine', B.hips, 0, d.h * 0.035, 0);
  bone('chest', B.spine, 0, d.spine, 0);
  bone('neck', B.chest, 0, d.chest, -0.01);
  bone('head', B.neck, 0, d.neck, 0.01);
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    bone('shoulder.' + s, B.chest, sx * d.shoulderW * 0.35, d.chest * 0.82, -0.01);
    bone('upperArm.' + s, B['shoulder.' + s], sx * d.shoulderW * 0.65, 0, 0);
    bone('lowerArm.' + s, B['upperArm.' + s], 0, -d.upperArm, 0);
    bone('hand.' + s, B['lowerArm.' + s], 0, -d.lowerArm, 0);
    bone('thigh.' + s, B.hips, sx * d.hipW * 1.15, -d.h * 0.02, 0);
    bone('shin.' + s, B['thigh.' + s], 0, -d.thigh, 0);
    bone('foot.' + s, B['shin.' + s], 0, -d.shin, 0);
  }
  for (const n in B) B[n].userData.rest = B[n].quaternion.clone();
  return { root, bones: B, dims: d };
}

/**
 * Put the body's parts on the rig.
 * mats: { skin, top, topAccent, sleeveUpper, sleeveLower, bottom, shinMat, shoes, hands }
 * look: { sleeves, pants, accentChest, muscles }
 */
export function buildBody(rig, mats, look = {}) {
  const { bones: B, dims: d } = rig, r = d.limbR, k = d.k;
  const add = (bone, geo, mat, w = 2.2, pos, rot) => { const m = inked(geo, mat, w); if (pos) m.position.copy(pos); if (rot) m.rotation.set(...rot); B[bone].add(m); return m; };
  const muscle = look.muscles ?? (d.build === 'muscular' ? 0.14 : d.build === 'slim' ? 0 : 0.07);
  const fem = d.female;

  // pelvis and belly
  const hw = d.hipW * (fem ? 2.15 : 1.95);
  add('hips', torsoGeo([[-0.1, hw * 0.92, hw * 0.62], [-0.04, hw, hw * 0.66], [0.03, hw * 0.98, hw * 0.64], [0.075, hw * 0.88, hw * 0.6]]), mats.bottom);
  const waist = d.h * (fem ? 0.068 : 0.078) * lerp(1, k, 0.6);
  add('spine', torsoGeo([[-0.04, hw * 0.9, hw * 0.6], [0.02, waist * 1.05, waist * 0.75], [d.spine * 0.85, waist * 1.12, waist * 0.8]]), mats.top);
  // chest: widens to the shoulders
  const cw = d.shoulderW * 0.8, ch = d.chest;
  const chestProf = [[-0.03, waist * 1.1, waist * 0.78], [ch * 0.35, cw * 0.88, cw * (fem ? 0.78 : 0.74)], [ch * 0.7, cw * 1.0, cw * 0.72], [ch * 0.92, cw * 0.92, cw * 0.62], [ch * 1.04, cw * 0.45, cw * 0.42]];
  add('chest', torsoGeo(chestProf), mats.top);
  if (look.accentChest) { // two-tone top: a yoke over the shoulders and upper chest
    const y0 = ch * (look.accentFrom ?? 0.62);
    const prof = chestProf.filter(p => p[0] >= y0 - 0.001).map(([y, a, b]) => [y, a * 1.025, b * 1.04]);
    const t = (y0 - chestProf[1][0]) / (chestProf[2][0] - chestProf[1][0]);
    prof.unshift([y0, lerp(chestProf[1][1], chestProf[2][1], t) * 1.025, lerp(chestProf[1][2], chestProf[2][2], t) * 1.04]);
    add('chest', torsoGeo(prof), mats.topAccent, 1.6);
  }
  if (fem && look.bust !== false) for (const sx of [1, -1]) add('chest', new THREE.SphereGeometry(cw * 0.3, 18, 14), mats.top, 1.4, V3(sx * cw * 0.36, ch * 0.5, cw * 0.38));

  // neck and head base
  add('neck', limbGeo(d.head * 0.19, d.head * 0.21, d.neck * 2.2, 0), mats.skin, 1.6, V3(0, d.neck * 1.6, 0));

  // arms
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    add('shoulder.' + s, new THREE.SphereGeometry(r * 1.35 * lerp(1, k, 0.5), 20, 16), mats.sleeveUpper, 2, V3(sx * d.shoulderW * 0.5, -0.01, 0));
    add('upperArm.' + s, limbGeo(r * 1.32, r * 1.0, d.upperArm, muscle), mats.sleeveUpper);
    add('lowerArm.' + s, limbGeo(r * 1.05, r * 0.72, d.lowerArm, muscle * 0.8), mats.sleeveLower);
    if (look.sleeves === 'short') add('upperArm.' + s, limbGeo(r * 1.45, r * 1.25, d.upperArm * 0.55, 0), mats.top, 2);
    if (look.cuffs) add('lowerArm.' + s, limbGeo(r * 0.95, r * 0.9, d.lowerArm * 0.18, 0), look.cuffs, 1.6, V3(0, -d.lowerArm * 0.78, 0));
    // hand: a soft mitten with a thumb
    const hand = new THREE.SphereGeometry(1, 16, 12); hand.scale(r * 1.05, d.hand * 0.5, r * 0.62); hand.translate(0, -d.hand * 0.42, 0);
    add('hand.' + s, hand, mats.hands, 1.6);
    const th = new THREE.SphereGeometry(1, 10, 8); th.scale(r * 0.32, d.hand * 0.22, r * 0.32); th.translate(0, -d.hand * 0.2, 0);
    add('hand.' + s, th, mats.hands, 1.2, V3(0, -d.hand * 0.06, r * 0.55), [0.5, 0, 0]);
  }

  // legs
  const wide = look.pants === 'wide' ? 1.35 : look.pants === 'baggy' ? 1.18 : 1;
  for (const [s] of [['L'], ['R']]) {
    add('thigh.' + s, limbGeo(r * 1.8 * wide, r * 1.25 * wide, d.thigh, muscle * 0.6), mats.bottom);
    add('shin.' + s, limbGeo(r * 1.3 * wide, r * 0.85 * (wide > 1 ? wide * 0.92 : 1), d.shin, muscle * 0.7), mats.shin || mats.bottom);
    if (look.shinWrap) add('shin.' + s, limbGeo(r * 1.0, r * 0.92, d.shin * 0.32, 0), look.shinWrap, 1.6, V3(0, -d.shin * 0.6, 0));
    // shoe
    const shoe = new THREE.SphereGeometry(1, 20, 12); shoe.scale(r * 1.05, d.footH * 0.62, d.h * 0.075); shoe.translate(0, -d.footH * 0.34, d.h * 0.035);
    add('foot.' + s, shoe, mats.shoes);
    const sole = new THREE.CylinderGeometry(1, 1, d.footH * 0.28, 18); sole.scale(r * 1.1, 1, d.h * 0.077); sole.translate(0, -d.footH * 0.86, d.h * 0.035);
    add('foot.' + s, sole, mats.sole || mats.shoes, 1.6);
  }
}
