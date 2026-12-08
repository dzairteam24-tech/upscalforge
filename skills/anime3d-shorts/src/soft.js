// Soft 3D characters: the polished look of kids' CG series, all in code.
// Smooth primitives (lathe, swept tubes, bevelled extrusions) as rigid parts on the shared bone rig, physical
// materials (skin sheen, cloth sheen, rubber, glossy eyes), real 3D eyes with lids and highlights, a mouth decal
// per expression, and scene lights with soft shadows (softLights). Same interface as buildCharacter().
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { V3, col, clamp, lerp, DEG } from './util.js';
import { buildRig } from './body.js';
import { SHARED, outlineMat } from './toon.js';

const PI = Math.PI;
// ---------------------------------------------------------------- materials
// INK mode (body.render: "toon"): the anime3d-shorts look: MeshToonMaterial with a 3-step gradient (90, 170, 255) and an
// inverted-hull ink outline on every part. Otherwise the soft CG look (physical materials).
let INK = false, GRAD = null;
const grad = () => { if (!GRAD) { GRAD = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat); GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true; } return GRAD; };
const toonM = (c, o = {}) => new THREE.MeshToonMaterial({ color: col(c), gradientMap: grad(), map: o.map || null, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent });
let FGRAD = null;
const faceToon = c => { if (!FGRAD) { FGRAD = new THREE.DataTexture(new Uint8Array([185, 255, 255]), 3, 1, THREE.RedFormat); FGRAD.minFilter = FGRAD.magFilter = THREE.NearestFilter; FGRAD.needsUpdate = true; } return new THREE.MeshToonMaterial({ color: col(c), gradientMap: FGRAD }); };
const pick = (soft, ink) => (...a) => INK ? ink(...a) : soft(...a);
const _skinMat = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.55, sheen: 0.5, sheenRoughness: 0.6, sheenColor: col(c).lerp(col('#ff9a8a'), 0.5), emissive: col(c).multiplyScalar(0.06) });
const _cloth = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.82, sheen: 1, sheenRoughness: 0.45, sheenColor: col(c).lerp(col('#ffffff'), 0.45), map: o.map || null, side: o.side ?? THREE.FrontSide });
const _rubber = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.35 });
const _gloss = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
const _hairMat = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, sheen: 0.8, sheenRoughness: 0.3, sheenColor: col(c).lerp(col('#ffd8b0'), 0.5), clearcoat: 0.25, clearcoatRoughness: 0.5 });

const skinMat = pick(_skinMat, c => toonM(c)), cloth = pick(_cloth, (c, o = {}) => toonM(c, { map: o.map, side: o.side })), rubber = pick(_rubber, c => toonM(c));
const gloss = pick(_gloss, c => new THREE.MeshBasicMaterial({ color: col(c) })), hairMat = pick(_hairMat, c => toonM(c));

/** A soft twill texture for denim and similar cloth (tiny diagonal weave + a little mottling). */
function twill(c) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let i = -256; i < 256; i += 4) { g.strokeStyle = `rgba(0,0,40,${0.07 + 0.04 * Math.sin(i)})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 8, 1); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------- geometry helpers
/** A smooth solid of revolution from [radius, y] points (spline-smoothed), closed at both ends. */
function lathe(pts, seg = 40, phiStart = 0, phiLen = 2 * PI, smooth = 48) {
  const curve = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y)));
  const p = curve.getPoints(smooth).map(v => new THREE.Vector2(Math.max(0, v.x), v.y));
  const g = new THREE.LatheGeometry(p, seg, phiStart, phiLen); g.computeVertexNormals(); return g;
}
/** A limb from y = 0 down to y = -len, radius r0 at the top to r1 at the bottom, with round ends. */
function limb(len, r0, r1, seg = 28) {
  const pts = [];
  for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; pts.push([Math.sin(a) * r1, -len - Math.cos(a) * r1 * 0.9]); }
  for (let i = 6; i >= 0; i--) { const a = i / 6 * PI / 2; pts.push([Math.sin(a) * r0, Math.cos(a) * r0 * 0.9]); }
  const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg); g.computeVertexNormals(); return g;
}
/** A tube swept along a curve with a radius function rad(t), t = 0..1 (tapered tufts, straps, brows). */
function sweep(curve, rad, seg = 20, radial = 12, flat = 1) {
  const fr = curve.computeFrenetFrames(seg, false), pos = [], idx = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, P = curve.getPointAt(t), r = rad(t), N = fr.normals[i], B = fr.binormals[i];
    for (let j = 0; j <= radial; j++) { const a = j / radial * 2 * PI, cx = Math.cos(a) * r, cy = Math.sin(a) * r * flat;
      pos.push(P.x + N.x * cx + B.x * cy, P.y + N.y * cx + B.y * cy, P.z + N.z * cx + B.z * cy); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const taper = (r, tip = 0.08) => t => r * Math.max(tip, Math.pow(Math.sin(Math.min(1, t * 6 + 0.15) * PI / 2), 0.6) * (1 - t * (1 - tip)));
function starShape(R, inner = 0.48) { const s = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const a = i / 10 * 2 * PI, r = (i % 2 ? inner : 1) * R; (i ? s.lineTo : s.moveTo).call(s, Math.sin(a) * r, Math.cos(a) * r); } return s; }
function roundRect(w, h, r) { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; }
const extrude = (shape, depth, bevel) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 24 }); g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g; };
let INKW = 2.0; // ink width for the parts being built (set lower for small details)
const mesh = (geo, mat, parent, p = [0, 0, 0], r = [0, 0, 0], s, ink = INKW) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); if (s) m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; parent.add(m);
  if (INK && ink > 0 && !mat.userData.noInk) { const o = new THREE.Mesh(geo, outlineMat(ink)); o.renderOrder = -1; m.add(o); } return m; };
const sphere = (r, w = 32, h = 24) => new THREE.SphereGeometry(r, w, h);

// ---------------------------------------------------------------- face: expressions and the mouth decal
// lid: 0 = open .. 1 = shut; low: lower lid up (smiling eyes); brow: raise (+) and inner-end angle (+ = worried, - = cross)
export const SOFT_EXPR = {
  neutral:    { mouth: 'smile', lid: -0.02, low: 0, brow: [0, 0] },
  smile:      { mouth: 'smile', lid: 0.1, low: 0.3, brow: [0.2, 0.1] },
  grin:       { mouth: 'grin', lid: 0.05, low: 0.35, brow: [0.35, 0.1] },
  happy:      { mouth: 'grin', lid: 1, low: 0, brow: [0.4, 0.15], arcs: true },
  talk:       { mouth: 'o', lid: 0.05, low: 0.15, brow: [0.25, 0] },
  surprised:  { mouth: 'O', lid: -0.15, low: 0, brow: [0.8, 0.2] },
  determined: { mouth: 'flat', lid: 0.25, low: 0.2, brow: [-0.2, -0.5] },
  angry:      { mouth: 'frown', lid: 0.3, low: 0.25, brow: [-0.35, -0.8] },
  shout:      { mouth: 'shout', lid: 0.15, low: 0.2, brow: [-0.1, -0.6] },
  sad:        { mouth: 'frown', lid: 0.35, low: 0, brow: [0.2, 0.7] },
  blink:      { mouth: 'smile', lid: 1, low: 0, brow: [0, 0] },
};
function drawMouth(spec, kind, open = 0) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
  const F = spec.face || {}, ink = F.mouthColor || '#5a1e1e', tongue = '#ff7a86', mx = 256, my = 250;
  // cheeks: soft blush and freckles
  if (F.blush !== false) for (const s of [-1, 1]) { const gr = g.createRadialGradient(mx + s * 150, 175, 4, mx + s * 150, 175, 62); gr.addColorStop(0, 'rgba(255,120,120,0.5)'); gr.addColorStop(1, 'rgba(255,120,120,0)'); g.fillStyle = gr; g.fillRect(0, 60, 512, 240); }
  if ((F.marks || []).includes('freckles')) { g.fillStyle = 'rgba(170,90,50,0.75)'; for (const s of [-1, 1]) for (const [dx, dy, r] of [[-22, -8, 5], [0, -16, 4.5], [20, -6, 5], [-8, 10, 4], [14, 12, 4.5]]) { g.beginPath(); g.arc(mx + s * 150 + dx, 168 + dy, r, 0, 7); g.fill(); } }
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = 11;
  const cavity = (w, top, bot, teeth = true, tg = true) => { // an open mouth: dark cavity, top teeth, tongue
    g.save(); g.beginPath(); g.moveTo(mx - w, my + top); g.bezierCurveTo(mx - w * 0.6, my + top - 6, mx + w * 0.6, my + top - 6, mx + w, my + top);
    g.bezierCurveTo(mx + w * 0.9, my + bot, mx - w * 0.9, my + bot, mx - w, my + top); g.closePath();
    g.fillStyle = '#4a1418'; g.fill(); g.clip();
    if (tg) { g.fillStyle = tongue; g.beginPath(); g.ellipse(mx, my + bot - 6, w * 0.62, (bot - top) * 0.42, 0, 0, 7); g.fill(); }
    if (teeth) { g.fillStyle = '#fffaf2'; g.fillRect(mx - w, my + top - 10, w * 2, 10 + (bot - top) * 0.2); }
    g.restore(); g.stroke(); };
  if (kind === 'smile') { g.beginPath(); g.moveTo(mx - 52, my - 6); g.quadraticCurveTo(mx, my + 40, mx + 52, my - 6); g.stroke(); }
  else if (kind === 'flat') { g.beginPath(); g.moveTo(mx - 38, my + 8); g.quadraticCurveTo(mx, my + 14, mx + 38, my + 8); g.stroke(); }
  else if (kind === 'frown') { g.beginPath(); g.moveTo(mx - 40, my + 22); g.quadraticCurveTo(mx, my - 6, mx + 40, my + 22); g.stroke(); }
  else if (kind === 'grin') cavity(70, -6, 78);
  else if (kind === 'shout') cavity(62, -20, 96);
  else if (kind === 'O') { g.fillStyle = '#4a1418'; g.beginPath(); g.ellipse(mx, my + 26, 30, 40, 0, 0, 7); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = tongue; g.beginPath(); g.ellipse(mx, my + 62, 26, 18, 0, 0, 7); g.fill(); g.restore(); }
  else if (kind === 'o') { const h = lerp(8, 60, open), w = lerp(40, 54, open); cavity(w, 4 - h * 0.15, 4 + h, open > 0.4, true); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------------------------------------------------------------- the character
export function buildSoftCharacter(spec) {
  INK = spec.body?.render === 'toon'; INKW = 2.0;
  const rig = buildRig({ ...spec.body, style: 'chibi' }), { bones: B, dims: d } = rig;
  const F = spec.face || {}, O = spec.outfit || {}, top = O.top || {}, bot = O.bottom || {}, shoe = O.shoes || {};
  const SK = skinMat(spec.body?.skin || '#f4c8a4');
  const topM = cloth(top.color || '#ffc928'), denimC = bot.color || '#3a66b0';
  const denim = cloth(denimC, { map: twill(denimC) }), denimLight = cloth(bot.wrap || col(denimC).lerp(col('#ffffff'), 0.3));
  const fat = spec.body?.chunk ?? 1, h = d.h;

  // ---- torso: hoodie (chest + spine) and overall pants (hips), overlapping so bends never open a gap
  const tw = d.shoulderW * 0.95 * fat, tz = tw * 0.82;
  const hoodie = lathe([[0.001, -0.1 * h], [tw * 0.7, -0.095 * h], [tw * 0.9, -0.06 * h], [tw * 0.99, -0.02 * h], [tw, 0.02 * h], [tw * 0.96, 0.07 * h], [tw * 0.78, 0.105 * h], [tw * 0.35, 0.125 * h], [0.001, 0.127 * h]]);
  mesh(hoodie, topM, B.chest, [0, 0, 0], [0, 0, 0], [1, 1, tz / tw]);
  const pw = tw * 1.04;
  const pants = lathe([[0.001, -0.075 * h], [pw * 0.8, -0.07 * h], [pw * 0.98, -0.03 * h], [pw * 1.02, 0.03 * h], [pw * 1.0, 0.1 * h], [pw * 0.94, 0.13 * h], [0.001, 0.135 * h]]);
  mesh(pants, denim, B.hips, [0, 0, 0], [0, 0, 0], [1, 1, tz / tw]);
  // bib: a curved panel on the chest following the hoodie, top edge straight; straps over the shoulders; buttons; star patch
  const bibR = tw * 1.035, bibA = 0.62;
  const bib = lathe([[pw * 1.0, -0.1 * h], [tw * 1.06, -0.05 * h], [tw * 1.03, 0.02 * h], [tw * 0.99, 0.058 * h]], 24, -bibA, 2 * bibA, 16);
  const bm = mesh(bib, denim, B.chest, [0, 0, 0], [0, 0, 0], [1, 1, tz / tw * 1.04]); bm.material = denim.clone(); bm.material.side = THREE.DoubleSide;
  const bibTopY = 0.058 * h, bibTopZ = tw * 0.99 * Math.cos(0) * tz / tw * 1.04;
  for (const s of [-1, 1]) {
    const x0 = s * Math.sin(bibA * 0.78) * tw * 0.99, z0 = Math.cos(bibA * 0.78) * tz * 1.03;
    const strap = new THREE.CatmullRomCurve3([V3(x0, bibTopY - 0.005, z0), V3(x0 * 1.05, 0.11 * h, tz * 0.75), V3(x0 * 1.08, 0.135 * h, 0), V3(x0 * 0.9, 0.1 * h, -tz * 0.95), V3(x0 * 0.55, -0.02 * h, -tz * 1.08)]);
    mesh(sweep(strap, () => 0.013 * h, 40, 8, 0.35), cloth(denimC, { side: THREE.DoubleSide }), B.chest, [0, 0, 0], [0, 0, 0], undefined, 0.6);
    mesh(new THREE.CylinderGeometry(0.012 * h, 0.012 * h, 0.006 * h, 20), rubber(bot.button || '#ffd23a'), B.chest, [x0, bibTopY - 0.012 * h, z0 + 0.004 * h], [PI / 2, 0, 0]);
  }
  const st = mesh(extrude(starShape(0.026 * h), 0.004 * h, 0.003 * h), rubber(bot.patch || '#ffd23a'), B.chest, [0, 0.005 * h, tz * 1.06 + 0.004 * h], [-0.12, 0, 0]);
  void st; void bm; void bibTopZ; void bibR;
  // hood: a soft roll behind the neck, and drawstrings
  const hoodG = sphere(1, 32, 20); mesh(hoodG, topM, B.chest, [0, 0.112 * h, -tz * 0.62], [0.5, 0, 0], [tw * 0.78, 0.045 * h, tz * 0.5]);
  mesh(new THREE.TorusGeometry(0.042 * h, 0.014 * h, 12, 32), topM, B.chest, [0, 0.122 * h, -0.004 * h], [PI / 2, 0, 0]);
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V3(s * 0.016 * h, 0.12 * h, tz * 0.55), V3(s * 0.02 * h, 0.1 * h, tz * 0.82), V3(s * 0.022 * h, 0.075 * h, tz * 0.98)]);
    mesh(sweep(c, () => 0.0035 * h, 12, 6), cloth('#fff6e0'), B.chest, [0, 0, 0], [0, 0, 0], undefined, 0); mesh(sphere(0.006 * h, 10, 8), cloth('#fff6e0'), B.chest, [s * 0.022 * h, 0.072 * h, tz * 0.99], [0, 0, 0], undefined, 0.5); }
  // neck
  mesh(limb(0.05 * h, 0.028 * h, 0.03 * h), SK, B.neck, [0, 0.045 * h, 0]);

  // ---- arms: short sleeves, skin arms, chunky four-finger hands
  const fingers = { L: [], R: [] };
  for (const s of ['L', 'R']) { const sx = s === 'L' ? 1 : -1;
    mesh(sphere(0.05 * h * fat), topM, B['upperArm.' + s], [0, -0.005 * h, 0]);
    mesh(limb(0.07 * h, 0.05 * h * fat, 0.046 * h * fat), topM, B['upperArm.' + s], [0, 0, 0]);
    mesh(new THREE.TorusGeometry(0.044 * h * fat, 0.007 * h, 10, 28), topM, B['upperArm.' + s], [0, -0.07 * h, 0], [PI / 2, 0, 0]);
    mesh(limb(d.upperArm, 0.03 * h * fat, 0.028 * h * fat), SK, B['upperArm.' + s]);
    mesh(limb(d.lowerArm, 0.028 * h * fat, 0.025 * h * fat), SK, B['lowerArm.' + s]);
    const hb = B['hand.' + s];
    mesh(sphere(1, 28, 20), SK, hb, [0, -0.028 * h, 0], [0, 0, 0], [0.022 * h, 0.03 * h, 0.032 * h]);
    for (let i = 0; i < 3; i++) { const piv = new THREE.Group(); piv.position.set(-sx * 0.004 * h, -0.05 * h, (0.016 - i * 0.016) * h); hb.add(piv);
      mesh(limb(0.026 * h, 0.0105 * h, 0.0095 * h, 16), SK, piv); fingers[s].push({ piv, thumb: false }); }
    const th = new THREE.Group(); th.position.set(-sx * 0.004 * h, -0.025 * h, 0.03 * h); th.rotation.set(-0.9, 0, sx * 0.3); hb.add(th);
    mesh(limb(0.024 * h, 0.011 * h, 0.01 * h, 16), SK, th); fingers[s].push({ piv: th, thumb: true });
  }
  const setFist = f => { for (const s of ['L', 'R']) { const sg = s === 'L' ? -1 : 1;
    for (const fg of fingers[s]) { if (fg.thumb) fg.piv.rotation.set(-0.9 + 0.5 * f, 0, (s === 'L' ? 1 : -1) * 0.3 - sg * 0.9 * f); else fg.piv.rotation.set(0, 0, sg * 1.7 * f); } } };

  // ---- legs: denim with rolled cuffs, big sneakers
  for (const s of ['L', 'R']) {
    mesh(limb(d.thigh, 0.056 * h * fat, 0.05 * h * fat), denim, B['thigh.' + s], [0, 0.01 * h, 0]);
    mesh(sphere(0.05 * h * fat), denim, B['shin.' + s]);
    mesh(limb(d.shin - 0.02 * h, 0.05 * h * fat, 0.054 * h * fat), denim, B['shin.' + s]);
    if (bot.rollup !== false) mesh(lathe([[0.05 * h * fat, -0.016 * h], [0.06 * h * fat, -0.012 * h], [0.062 * h * fat, 0.01 * h], [0.055 * h * fat, 0.016 * h]], 32, 0, 2 * PI, 12), denimLight, B['shin.' + s], [0, -d.shin + 0.04 * h, 0]);
    const fb = B['foot.' + s], up = rubber(shoe.color || '#e8322e'), sole = rubber(shoe.sole || '#ffffff');
    mesh(sphere(1, 36, 24), up, fb, [0, 0.03 * h, 0.03 * h], [0, 0, 0], [0.048 * h, 0.042 * h, 0.082 * h]);
    mesh(sphere(1, 36, 24), up, fb, [0, 0.055 * h, -0.005 * h], [0, 0, 0], [0.044 * h, 0.035 * h, 0.05 * h]);
    const sg = extrude(roundRect(0.105 * h, 0.19 * h, 0.05 * h), 0.016 * h, 0.006 * h); sg.rotateX(PI / 2);
    mesh(sg, sole, fb, [0, 0.0 * h, 0.03 * h]);
    mesh(new THREE.SphereGeometry(1, 28, 16, 0, 2 * PI, 0, PI / 2), sole, fb, [0, 0.012 * h, 0.085 * h], [PI / 2 - 0.2, 0, 0], [0.04 * h, 0.035 * h, 0.03 * h]);
    for (let i = 0; i < 3; i++) mesh(new THREE.CapsuleGeometry(0.004 * h, 0.036 * h, 4, 8), cloth('#ffffff'), fb, [0, 0.067 * h - i * 0.009 * h, 0.06 * h + i * 0.012 * h], [0, 0, PI / 2]);
  }

  // ---- head
  const R = d.head * 0.5, C = V3(0, R * 0.78, R * 0.02), head = new THREE.Group(); head.position.copy(C); B.head.add(head);
  const hg = sphere(R, 64, 48), hp = hg.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < hp.count; i++) { v.fromBufferAttribute(hp, i); const y = v.y / R; if (y < 0) { v.x *= 1 + 0.06 * Math.sin(-y * PI); v.z *= 1 + 0.04 * Math.sin(-y * PI); } if (y < -0.5) v.y *= 0.96; v.z *= 0.96; hp.setXYZ(i, v.x, v.y, v.z); }
  hg.computeVertexNormals(); mesh(hg, INK ? faceToon(spec.body?.skin || '#f4c8a4') : SK, head);
  // ears and nose
  for (const s of [-1, 1]) { const e = mesh(sphere(1, 24, 18), SK, head, [s * R * 0.98, -R * 0.08, -R * 0.06], [0, s * 0.35, 0], [R * 0.11, R * 0.17, R * 0.12]); void e; }
  if (F.nose !== false) mesh(sphere(R * 0.085, 24, 18), SK, head, [0, -R * 0.14, R * 0.95], [0, 0, 0], [1.1, 0.9, 0.85]);
  // mouth decal: a patch of the head surface (same deformation) with a transparent texture
  const mg = new THREE.SphereGeometry(R * 1.004, 48, 32, PI / 2 - 0.85, 1.7, PI * 0.47, PI * 0.36), mp = mg.attributes.position;
  for (let i = 0; i < mp.count; i++) { v.fromBufferAttribute(mp, i); const y = v.y / R; if (y < 0) { v.x *= 1 + 0.06 * Math.sin(-y * PI); v.z *= 1 + 0.04 * Math.sin(-y * PI); } if (y < -0.5) v.y *= 0.96; v.z *= 0.96; mp.setXYZ(i, v.x, v.y, v.z); }
  mg.computeVertexNormals();
  const mouthMat = INK ? new THREE.MeshToonMaterial({ transparent: true, gradientMap: grad(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }) : new THREE.MeshPhysicalMaterial({ transparent: true, roughness: 0.55, sheen: 0.5, sheenColor: col('#ff9a8a'), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
  mouthMat.userData.noInk = true;
  const mouth = new THREE.Mesh(mg, mouthMat); mouth.renderOrder = 2; head.add(mouth);
  const mtex = {}; const mouthTex = (k, o = 0) => { const key = k + (k === 'o' ? Math.round(o * 3) : ''); return mtex[key] || (mtex[key] = drawMouth(spec, k, Math.round(o * 3) / 3)); };

  // eyes: glossy sclera, iris + pupil cap, catchlights, skin lids with a lash line
  const er = R * 0.2 * (F.eyeSize ?? 1), eyes = [];
  const irisTex = (() => { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 256; const g = cv.getContext('2d'); const ic = col(F.eyeColor || '#7a4a22');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#120a06'); gr.addColorStop(0.36, '#120a06'); gr.addColorStop(0.4, '#' + ic.clone().lerp(col('#ffd49a'), 0.25).getHexString());
    gr.addColorStop(0.78, '#' + ic.getHexString()); gr.addColorStop(0.92, '#' + ic.clone().multiplyScalar(0.45).getHexString()); gr.addColorStop(1, '#' + ic.clone().multiplyScalar(0.3).getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(s * R * 0.36, R * 0.02, R * 0.8); eg.rotation.y = s * 0.28; eg.scale.set(0.88, 1.08, 0.75); head.add(eg);
    mesh(sphere(er, 40, 30), gloss('#fbfbf8'), eg, [0, 0, 0], [0, 0, 0], undefined, 0);
    const look = new THREE.Group(); eg.add(look);
    const ig = new THREE.SphereGeometry(er * 1.012, 40, 16, 0, 2 * PI, 0, 0.62 * (F.irisSize ?? 1)); ig.rotateX(PI / 2);
    const im = INK ? new THREE.MeshBasicMaterial({ map: irisTex }) : new THREE.MeshPhysicalMaterial({ map: irisTex, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }); im.userData.noInk = true; mesh(ig, im, look);
    const hl = new THREE.MeshBasicMaterial({ color: 0xffffff }); hl.userData.noInk = true;
    mesh(sphere(er * 0.17, 16, 12), hl, look, [-s * 0 + er * 0.28, er * 0.3, er * 0.97]); mesh(sphere(er * 0.08, 12, 10), hl, look, [-er * 0.2, -er * 0.22, er * 0.99]);
    const lid = (lower) => { const g = new THREE.Group(); eg.add(g);
      const lg = new THREE.SphereGeometry(er * 1.07, 40, 16, 0, 2 * PI, 0, PI / 2 + 0.05); if (lower) lg.rotateX(PI);
      mesh(lg, SK, g, [0, 0, 0], [0, 0, 0], undefined, lower ? 0 : 1.2);
      if (!lower) { const lash = new THREE.TorusGeometry(er * 1.08, er * 0.07, 8, 32, PI); lash.rotateX(PI / 2); mesh(lash, new THREE.MeshBasicMaterial({ color: col(F.lashColor || '#2a1a12') }), g, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0);
        mesh(new THREE.CapsuleGeometry(er * 0.06, er * 0.2, 4, 8), new THREE.MeshBasicMaterial({ color: col(F.lashColor || '#2a1a12') }), g, [s * er * 1.0, 0, er * 0.35], [0, 0, s * 0.9 + PI / 2], undefined, 0); }
      return g; };
    eyes.push({ eg, look, up: lid(false), low: lid(true), s });
  }
  // brows: thick soft tubes
  const brows = [];
  for (const s of [-1, 1]) { const bg = new THREE.Group(); bg.position.set(s * R * 0.36, R * 0.36 * (F.browY ?? 1), R * 0.9); head.add(bg);
    const c = new THREE.QuadraticBezierCurve3(V3(-R * 0.15, -R * 0.02, -R * 0.03), V3(0, R * 0.04, R * 0.02), V3(R * 0.15, -R * 0.03, -R * 0.04));
    mesh(sweep(c, t => R * 0.032 * (F.browThick ?? 1.3) * (0.55 + 0.45 * Math.sin(t * PI)), 16, 8, 0.6), INK ? new THREE.MeshBasicMaterial({ color: col(F.browColor || '#4a2a16') }) : new THREE.MeshStandardMaterial({ color: col(F.browColor || '#4a2a16'), roughness: 0.7 }), bg, [0, 0, 0], [0, 0, 0], undefined, 0);
    brows.push({ bg, s }); }

  // ---- hair: a skull cap plus tapered tufts (messy sides and back, a fringe peeking under the cap)
  const HC = hairMat(spec.hair?.color || '#5a3420');
  const capG = new THREE.SphereGeometry(R * 1.035, 48, 32, 0, 2 * PI, 0, PI * 0.5); mesh(capG, HC, head, [0, R * 0.02, -R * 0.03], [-0.55, 0, 0]);
  let seed = spec.hair?.seed ?? 4; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (INK) { // cone spikes on the cap (lying down, messy) and a fringe row parted in the middle
    mesh(new THREE.SphereGeometry(R * 1.03, 40, 24, 0, 2 * PI, 0, PI * 0.42), HC, head, [0, R * 0.04, R * 0.02], [-0.2, 0, 0]);
    const spike = (az, el, len, r, droop, twist) => { const a = az * DEG, e = el * DEG;
      const n = V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), P0 = n.clone().multiplyScalar(R * 0.97);
      const dir = n.clone().add(V3(0, -droop, 0)).add(V3(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(twist)).normalize();
      const g = new THREE.ConeGeometry(r, len, 10, 1); g.translate(0, len / 2, 0);
      const m = mesh(g, HC, head, [P0.x, P0.y, P0.z], [0, 0, 0], undefined, 1.6); m.quaternion.setFromUnitVectors(V3(0, 1, 0), dir); };
    for (let i = 0; i < 64; i++) { const az = (rnd() < 0.5 ? -1 : 1) * (62 + rnd() * 118), el = -8 + rnd() * 52; spike(az, el, R * (0.26 + rnd() * 0.22), R * (0.1 + rnd() * 0.05), 0.9 + rnd() * 0.6, (rnd() - 0.5) * 0.8); }
    for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, k = i % 4; spike(sd * (6 + k * 13), 44 - k * 3, R * (0.3 - k * 0.02), R * 0.1, 2.2, sd * 0.35); }
  } else {
  const tuft = (az, el, len, r, curlOut, down) => { const a = az * DEG, e = el * DEG;
    const n = V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), P0 = n.clone().multiplyScalar(R * 0.96);
    const out = V3(n.x, 0, n.z).normalize(), P1 = P0.clone().addScaledVector(n, len * 0.45).add(V3(0, -down * len * 0.25, 0)), P2 = P1.clone().addScaledVector(out, len * curlOut * 0.5).add(V3(0, -down * len * 0.6, 0));
    mesh(sweep(new THREE.CatmullRomCurve3([P0, P1, P2]), taper(r, 0.1), 20, 14, 0.55), HC, head); };
  for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, az = side * (68 + (i >> 1) / 7 * 105 + rnd() * 8), el = 4 + rnd() * 26; tuft(az, el, R * (0.3 + rnd() * 0.16), R * (0.2 + rnd() * 0.05), 0.55, 0.9); }
  for (let i = 0; i < 4; i++) tuft(-33 + i * 22 + rnd() * 5, 38 + rnd() * 4, R * (0.22 + rnd() * 0.06), R * 0.17, 0.05, 1.5);

  }
  // ---- accessories
  for (const a of spec.accessories || []) {
    const c = a.color || '#e02a2a';
    if (a.type === 'cap') { const g = new THREE.Group(); head.add(g); g.position.set(0, R * (a.y ?? 0.2), -R * 0.02); g.rotation.set(a.pitch ?? -0.32, a.backwards !== false ? PI : 0, a.tilt ?? 0);
      const cr = R * (a.size ?? 1.1), cm = cloth(c);
      mesh(new THREE.SphereGeometry(cr, 48, 24, 0, 2 * PI, 0, PI * 0.5), cm, g, [0, 0, 0], [0, 0, 0], [1, 0.86, 1.02]);
      mesh(new THREE.TorusGeometry(cr * 1.0, cr * 0.045, 12, 64), cm, g, [0, cr * 0.02, 0], [PI / 2, 0, 0], [1, 1.02, 1]);
      for (let i = 0; i < 3; i++) { const an = i / 3 * PI; const seam = new THREE.TorusGeometry(cr * 1.003, cr * 0.008, 6, 48, PI); const sm = mesh(seam, cloth(col(c).multiplyScalar(0.7)), g, [0, 0, 0], [0, an, 0], [1, 0.86, 1.02]); void sm; }
      mesh(sphere(cr * 0.09, 16, 12), cm, g, [0, cr * 0.86, 0]);
      const brim = extrude((() => { const s = new THREE.Shape(); s.absellipse(0, 0, cr * 0.72, cr * 0.85, PI, 2 * PI, false); s.lineTo(cr * 0.72, cr * 0.05); s.quadraticCurveTo(0, cr * 0.2, -cr * 0.72, cr * 0.05); return s; })(), cr * 0.035, cr * 0.02);
      brim.rotateX(-PI / 2); mesh(brim, cloth(a.brim || c), g, [0, cr * 0.04, cr * 0.8], [0.12, 0, 0]);
      if (a.star) mesh(extrude(starShape(cr * 0.2), cr * 0.02, cr * 0.012), rubber(a.star), g, [0, cr * 0.45, cr * 0.9], [-0.5, 0, 0]);
    }
    if (a.type === 'band' || a.type === 'watch') { const s = a.side || (a.type === 'watch' ? 'L' : 'R'), lb = B['lowerArm.' + s], rr = 0.031 * h * fat;
      mesh(lathe([[rr, -0.012 * h], [rr * 1.12, -0.008 * h], [rr * 1.12, 0.008 * h], [rr, 0.012 * h]], 32, 0, 2 * PI, 10), a.type === 'band' ? cloth(c) : rubber(c), lb, [0, -d.lowerArm * 0.82, 0]);
      if (a.type === 'watch') { const sx = s === 'L' ? 1 : -1; mesh(new THREE.CylinderGeometry(rr * 0.62, rr * 0.62, rr * 0.35, 24), rubber(c), lb, [sx * 0, -d.lowerArm * 0.82, rr * 1.08], [PI / 2, 0, 0]);
        mesh(new THREE.CylinderGeometry(rr * 0.5, rr * 0.5, rr * 0.38, 24), gloss(a.face || '#ffd23a'), lb, [0, -d.lowerArm * 0.82, rr * 1.1], [PI / 2, 0, 0]); } }
  }

  // ---- expressions
  let cur = SOFT_EXPR.neutral, mouthOpen = 0;
  const pose = () => { const e = cur;
    for (const E of eyes) { const lidA = lerp(-0.62, 0.55, clamp(e.lid)) - (e.lid < 0 ? 0.25 * -e.lid : 0); E.up.rotation.x = lidA; E.low.rotation.x = lerp(1.0, 0.2, clamp(e.low)); }
    for (const b of brows) { b.bg.position.y = R * (0.36 * (F.browY ?? 1) + e.brow[0] * 0.08); b.bg.rotation.z = b.s * e.brow[1] * 0.25; }
    const k = mouthOpen > 0.12 ? 'o' : e.mouth; mouthMat.map = mouthTex(k, mouthOpen); mouthMat.needsUpdate = true; };
  const setExpression = n => { cur = SOFT_EXPR[n] || SOFT_EXPR.neutral; pose(); };
  const setMouth = m => { mouthOpen = m; pose(); };
  setExpression(F.expression || 'neutral');

  rig.root.traverse(o => { o.frustumCulled = false; });
  const ch = { ...rig, spec, headC: C, headR: R * 1.25, setExpression, setMouth, setFist, soft: true };
  ch.joint = name => {
    if (name === 'eyes') return B.head.localToWorld(C.clone().add(V3(0, 0, R * 0.9)));
    if (name === 'headTop') return B.head.localToWorld(C.clone().add(V3(0, R * 1.15, 0)));
    if (name === 'head') return B.head.localToWorld(C.clone());
    if (name === 'fist.R' || name === 'fist.L') return B['hand.' + name.slice(-1)].localToWorld(V3(0, -0.04 * h, 0));
    return B[name].getWorldPosition(new THREE.Vector3());
  };
  ch.update = () => {};
  return ch;
}

/** Lights for soft characters: image-based fill, a warm key with soft shadows that follows the action, sky/ground bounce. */
export function softLights(scene, renderer) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 6;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 40 });
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x9ab87a, 1.1);
  const rim = new THREE.DirectionalLight(0xfff0dd, 1.2);
  scene.add(sun, sun.target, hemi, rim, rim.target);
  scene.fog = new THREE.Fog(SHARED.uFogCol.value.clone(), SHARED.uFogNear.value, SHARED.uFogFar.value);
  return focus => { const L = SHARED.uLight.value; sun.color.copy(SHARED.uLightCol.value); sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(L, 15);
    rim.target.position.copy(focus); rim.position.copy(focus).add(V3(-L.x * 8, 5, -L.z * 8)); };
}

/** Lights for ink mode: a key that follows the shared toon light, plus ambient (MeshToonMaterial needs scene lights). */
export function toonLights(scene) {
  const sun = new THREE.DirectionalLight(0xffffff, 2.4), amb = new THREE.AmbientLight(0xffffff, 1.15); scene.add(sun, sun.target, amb);
  return focus => { sun.color.copy(SHARED.uLightCol.value); sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(SHARED.uLight.value, 10); };
}
