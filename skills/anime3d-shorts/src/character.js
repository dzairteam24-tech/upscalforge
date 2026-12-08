// Build a character from a JSON spec (see characters/*.json and SKILL.md "Character spec").
// Body + anime face (drawn on a canvas, one texture per expression) + hair from curved strands + accessories.
import * as THREE from 'three';
import { V3, rnd, col, css, lerp, clamp, DEG } from './util.js';
import { toon, inked } from './toon.js';
import { buildRig, buildBody, headGeo, skinShade, skinShade as skinShadeOf } from './body.js';

// ---------------------------------------------------------------- geometry helpers
/** A tapered, slightly flat strand along a quadratic curve, ending in a point. out = the head's outward direction. */
export function strandGeo(p0, p1, p2, r0, flat = 0.6, out = V3(0, 1, 0), seg = 12, rad = 7, tipR = 0) {
  const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2), pos = [], idx = [];
  const T = new THREE.Vector3(), N = new THREE.Vector3(), Bn = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, c = curve.getPoint(t); curve.getTangent(t, T);
    N.crossVectors(T, out); if (N.lengthSq() < 1e-6) N.set(1, 0, 0); N.normalize(); Bn.crossVectors(N, T).normalize();
    const r = lerp(r0, tipR, Math.pow(t, 1.15)) * (t < 0.15 ? lerp(0.75, 1, t / 0.15) : 1);
    for (let j = 0; j < rad; j++) { const a = j / rad * Math.PI * 2; pos.push(...c.clone().addScaledVector(N, Math.cos(a) * r).addScaledVector(Bn, Math.sin(a) * r * flat).toArray()); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad, c = a + rad, d = b + rad; idx.push(a, c, b, b, c, d); }
  const base = pos.length / 3; pos.push(...p0.toArray());
  for (let j = 0; j < rad; j++) idx.push(base, j, (j + 1) % rad);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Keep only the triangles of a geometry whose three vertices pass keep(v). */
function cut(geo, keep) {
  const g = geo.toNonIndexed(), p = g.attributes.position, uv = g.attributes.uv, out = [], ouv = [], v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    let ok = true; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, i + k); if (!keep(v)) ok = false; }
    if (!ok) continue;
    for (let k = 0; k < 3; k++) { out.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); if (uv) ouv.push(uv.getX(i + k), uv.getY(i + k)); }
  }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); if (uv) r.setAttribute('uv', new THREE.Float32BufferAttribute(ouv, 2)); r.computeVertexNormals();
  return r;
}

/** Direction from azimuth (0 = front, + = character's left) and elevation, in degrees. */
const dirAE = (az, el) => V3(Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG));

// ---------------------------------------------------------------- face
const FACE_PX = 1024, PHI_SPAN = 1.8, TH0 = 0.85, TH_SPAN = 1.6;
const PX = 1024 / PHI_SPAN, PY = 1024 / TH_SPAN;
const fx = dphi => 512 + dphi * PX, fy = th => (th - TH0) * PY;

export const EXPRESSIONS = {
  neutral:    { open: 1, angry: 0, brow: 0, mouth: 'line' },
  calm:       { open: 0.8, angry: 0, brow: 0.1, mouth: 'line' },
  determined: { open: 0.88, angry: 0.45, brow: -0.25, mouth: 'flat' },
  angry:      { open: 0.85, angry: 0.95, brow: -0.6, mouth: 'grit' },
  shout:      { open: 1, angry: 0.8, brow: -0.5, mouth: 'shout' },
  smile:      { open: 0, happy: true, brow: 0.3, mouth: 'grin' },
  grin:       { open: 0.9, angry: 0.1, brow: 0.1, mouth: 'grin' },
  smirk:      { open: 0.8, angry: 0.3, brow: -0.1, mouth: 'smirk' },
  blink:      { open: 0, brow: 0, mouth: 'line' },
  hurt:       { open: 0.35, angry: 0.3, brow: 0.6, mouth: 'hurt' },
  surprised:  { open: 1.12, iris: 0.72, brow: 0.7, mouth: 'o' },
  sad:        { open: 0.7, brow: 0.8, mouth: 'sad' },
  talk:       { open: 1, brow: 0.15, mouth: 'o' },     // an open mouth for lip flaps during dialogue
};

function drawFace(spec, exprName) {
  const F = spec.face || {}, E = EXPRESSIONS[exprName] || EXPRESSIONS.neutral;
  const cv = document.createElement('canvas'); cv.width = cv.height = FACE_PX; const g = cv.getContext('2d');
  const style = F.eyes || 'round';
  const eyeCol = col(F.eyeColor || '#3d6fd6'), lash = css(F.lashColor || '#1b1416');
  const skinShade = css(skinShadeOf(spec));
  const ES = F.eyeSize ?? 1.18, EW = ({ round: 178, sharp: 190, cute: 190, narrow: 190, dot: 170 }[style] ?? 178) * ES;
  const EH = ({ round: 165, sharp: 112, cute: 190, narrow: 70, dot: 200 }[style] ?? 165) * ES;
  const ex = 0.37 * (F.eyeSpacing ?? 1), eth = 1.63 + (F.eyeHeight ?? 0);
  const ang = E.angry || 0, open = E.open ?? 1;
  g.lineCap = g.lineJoin = 'round';
  // hair shadow on the forehead: a jagged band that follows the fringe (shows between the locks)
  if ((spec.hair?.style || 'spiky') !== 'bald' && F.hairShadow !== false) {
    const r0 = rnd((spec.hair?.seed ?? 7) + 3); g.fillStyle = skinShade; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(0, 0);
    const base = fy(eth - 0.36 + (F.hairShadowDrop ?? 0));
    for (let x = 0; x <= FACE_PX; x += 48) { g.lineTo(x, base + (x / 48 % 2 ? 46 + r0() * 40 : -10 - r0() * 20) - Math.pow((x - 512) / 512, 2) * 120); }
    g.lineTo(FACE_PX, 0); g.closePath(); g.fill(); g.globalAlpha = 1;
  }

  for (const sx of [-1, 1]) {
    const cx = fx(sx * ex * PHI_SPAN / 1.8), cy = fy(eth);
    const inner = [cx - sx * EW * 0.5, cy + EH * 0.08], outer = [cx + sx * EW * 0.52, cy - EH * 0.02];
    const topY = cy - EH * 0.55 * open + ang * EH * 0.1, botY = cy + EH * 0.42 * Math.min(1, open + 0.2);
    // brows
    {
      const by = fy(eth - 0.27 - (F.browHeight ?? 0)) - (E.brow || 0) * 22 + ang * 18;
      const ix = cx - sx * EW * 0.45, ox = cx + sx * EW * 0.55;
      const iy = by + ang * 34 - (E.brow > 0.4 ? 18 : 0), oy = by - ang * 10 + (E.brow > 0.4 ? 14 : 0);
      g.fillStyle = css(F.browColor || spec.hair?.color || '#2a2024');
      const th = F.browThick ?? 1;
      g.beginPath(); g.moveTo(ix, iy + 10 * th); g.quadraticCurveTo((ix + ox) / 2, Math.min(iy, oy) - 22, ox, oy);
      g.quadraticCurveTo((ix + ox) / 2, Math.min(iy, oy) - 6 + 6 * th, ix, iy + 22 * th); g.closePath(); g.fill();
    }
    if (open < 0.08 || E.happy) { // closed: a lash arc (happy = arch up)
      g.strokeStyle = lash; g.lineWidth = 15; g.beginPath(); g.moveTo(inner[0], cy + 6);
      g.quadraticCurveTo(cx, E.happy ? cy - EH * 0.38 : cy + EH * 0.2, outer[0], cy + (E.happy ? 10 : -4)); g.stroke();
      continue;
    }
    if (style === 'dot') { // house style: one glossy oval per eye, two highlights, a thin lid line
      const rx = EW * 0.36, ry = EH * 0.5 * Math.min(1, open), ey = cy + EH * 0.06 + ang * EH * 0.05;
      const dk = eyeCol.clone().multiplyScalar(0.35);
      const gr = g.createLinearGradient(0, ey - ry, 0, ey + ry); gr.addColorStop(0, css(dk)); gr.addColorStop(1, css(eyeCol));
      g.fillStyle = gr; g.beginPath(); g.ellipse(cx, ey, rx, ry, 0, 0, 7); g.fill();
      g.strokeStyle = lash; g.lineWidth = 9; g.stroke();
      if (ang > 0.2) { g.fillStyle = css(skinShadeOf(spec)); g.beginPath(); g.moveTo(cx - rx * 1.3, ey - ry * 1.3); g.lineTo(cx + rx * 1.3, ey - ry * 1.3);
        g.lineTo(cx + sx * rx * 1.3, ey - ry * (1.2 - ang)); g.lineTo(cx - sx * rx * 1.3, ey - ry * (0.2 + 0.4 * (1 - ang))); g.closePath();
        g.fillStyle = css(spec.body?.skin || '#f3cfb3'); g.fill(); g.strokeStyle = lash; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - sx * rx * 1.1, ey - ry * (0.2 + 0.4 * (1 - ang))); g.lineTo(cx + sx * rx * 1.1, ey - ry * (1.2 - ang)); g.stroke(); }
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx - rx * 0.32, ey - ry * 0.4, rx * 0.34, ry * 0.26, -0.3, 0, 7); g.fill();
      g.beginPath(); g.arc(cx + rx * 0.35, ey + ry * 0.35, rx * 0.14, 0, 7); g.fill();
      continue;
    }
    // eye white
    g.save(); g.beginPath(); g.moveTo(...inner);
    g.bezierCurveTo(cx - sx * EW * 0.25, topY - EH * 0.05, cx + sx * EW * 0.25, topY - EH * 0.02, ...outer);
    g.bezierCurveTo(cx + sx * EW * 0.32, botY, cx - sx * EW * 0.2, botY + 6, ...inner); g.closePath();
    g.fillStyle = '#fdfaf6'; g.fill(); g.clip();
    // iris: dark top, eye colour, light bottom
    const ir = (E.iris ?? 1) * (F.irisSize ?? 1), irx = EW * 0.3 * ir, iry = Math.max(EH, 120) * 0.46 * ir, icx = cx + sx * EW * 0.02 + (F.lookX ?? 0) * 30, icy = cy + EH * 0.04;
    const gr = g.createLinearGradient(0, icy - iry, 0, icy + iry);
    const dark = eyeCol.clone().multiplyScalar(0.28), light = eyeCol.clone().lerp(new THREE.Color(1, 1, 1), 0.45);
    gr.addColorStop(0, css(dark)); gr.addColorStop(0.45, css(eyeCol)); gr.addColorStop(1, css(light));
    g.fillStyle = gr; g.beginPath(); g.ellipse(icx, icy, irx, iry, 0, 0, 7); g.fill();
    g.strokeStyle = css(dark); g.lineWidth = 7; g.stroke();
    g.fillStyle = css(eyeCol.clone().multiplyScalar(0.15)); g.beginPath(); g.ellipse(icx, icy - iry * 0.05, irx * 0.42 * (F.pupil ?? 1), iry * 0.45 * (F.pupil ?? 1), 0, 0, 7); g.fill();
    g.strokeStyle = css(eyeCol.clone().lerp(new THREE.Color(1, 1, 1), 0.25)); g.lineWidth = 3; g.globalAlpha = 0.55;
    for (let a = 0.3; a < Math.PI - 0.3; a += 0.32) { g.beginPath(); g.moveTo(icx + Math.cos(a) * irx * 0.5, icy + Math.sin(a) * iry * 0.5); g.lineTo(icx + Math.cos(a) * irx * 0.9, icy + Math.sin(a) * iry * 0.9); g.stroke(); }
    g.globalAlpha = 1;
    if (F.glow) { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(icx, icy + iry * 0.45, irx * 0.75, iry * 0.3, 0, 0, 7); g.fill(); }
    // lid shadow and highlights
    g.fillStyle = 'rgba(40,30,60,.28)'; g.fillRect(cx - EW, topY - 40, EW * 2, EH * 0.28 + 40);
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(icx - sx * irx * 0.35, icy - iry * 0.42, irx * 0.32, iry * 0.22, -0.4 * sx, 0, 7); g.fill();
    g.beginPath(); g.arc(icx + sx * irx * 0.4, icy + iry * 0.45, irx * 0.13, 0, 7); g.fill();
    if (style === 'cute') { g.beginPath(); g.arc(icx + sx * irx * 0.1, icy - iry * 0.05, irx * 0.08, 0, 7); g.fill(); }
    g.restore();
    // upper lash line: thick, heavier at the outer corner, with a flick
    g.fillStyle = lash; g.beginPath(); g.moveTo(inner[0], inner[1] - 2);
    g.bezierCurveTo(cx - sx * EW * 0.25, topY - EH * 0.08, cx + sx * EW * 0.25, topY - EH * 0.06, outer[0] + sx * 12, outer[1] - 6);
    g.lineTo(outer[0] + sx * (F.lashFlick ?? 26), outer[1] - 30 + ang * 8);
    g.lineTo(outer[0] - sx * 4, outer[1] + 14);
    g.bezierCurveTo(cx + sx * EW * 0.25, topY + 14, cx - sx * EW * 0.25, topY + 16, inner[0], inner[1] + 6); g.closePath(); g.fill();
    g.strokeStyle = skinShade; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - sx * EW * 0.18, topY - 20 + ang * 6);
    g.quadraticCurveTo(cx + sx * EW * 0.15, topY - 34 + ang * 10, cx + sx * EW * 0.48, topY - 6 + ang * 12); g.stroke();
    // lower lash: a short line at the outer half
    g.strokeStyle = lash; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + sx * EW * 0.1, botY + 3); g.quadraticCurveTo(cx + sx * EW * 0.38, botY, outer[0] - sx * 6, outer[1] + 22); g.stroke();
  }
  // nose: a small shadow tick (none in the house style)
  if (F.nose !== false && F.nose !== 'ball' && style !== 'dot') {
  g.fillStyle = skinShade; g.globalAlpha = 0.7; g.beginPath(); g.moveTo(fx(0.01), fy(1.78)); g.lineTo(fx(0.05), fy(1.93)); g.lineTo(fx(0.0), fy(1.94)); g.closePath(); g.fill(); g.globalAlpha = 1;
  g.strokeStyle = skinShade; g.lineWidth = 7; g.beginPath(); g.moveTo(fx(0.012), fy(1.9)); g.lineTo(fx(-0.016), fy(1.945)); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(fx(-0.004), fy(1.9), 5, 0, 7); g.fill();
  }
  // mouth
  const my = fy(2.1 + (F.mouthHeight ?? 0)), mx = fx(0), mw = 105 * (F.mouthWidth ?? 1);
  const msc = F.mouthScale ?? (style === 'dot' ? 1.15 : 1.5); g.save(); g.translate(mx, my); g.scale(msc, msc); g.translate(-mx, -my);
  g.strokeStyle = '#3a1a1c'; g.lineWidth = 8; g.fillStyle = '#7a2630';
  const m = E.mouth;
  if (m === 'line') { g.beginPath(); g.moveTo(mx - mw * 0.5, my); g.quadraticCurveTo(mx, my + 6, mx + mw * 0.5, my - 2); g.stroke(); }
  if (m === 'flat') { g.beginPath(); g.moveTo(mx - mw * 0.55, my + 2); g.lineTo(mx + mw * 0.55, my - 2); g.stroke(); }
  if (m === 'smirk') { g.beginPath(); g.moveTo(mx - mw * 0.5, my + 4); g.quadraticCurveTo(mx + mw * 0.2, my + 8, mx + mw * 0.6, my - 14); g.stroke(); }
  if (m === 'sad') { g.beginPath(); g.moveTo(mx - mw * 0.5, my + 8); g.quadraticCurveTo(mx, my - 10, mx + mw * 0.5, my + 8); g.stroke(); }
  if (m === 'hurt') { g.beginPath(); g.moveTo(mx - mw * 0.6, my + 6); for (let i = 1; i <= 4; i++) g.lineTo(mx - mw * 0.6 + i * mw * 0.3, my + (i % 2 ? -6 : 6)); g.stroke(); }
  if (m === 'o') { g.beginPath(); g.ellipse(mx, my + 8, 22, 30, 0, 0, 7); g.fill(); g.stroke(); }
  if (m === 'grin' || m === 'grit') {
    g.beginPath(); g.moveTo(mx - mw * 0.75, my - 8); g.quadraticCurveTo(mx, my + (m === 'grin' ? 52 : 26), mx + mw * 0.75, my - 8); g.closePath();
    g.fillStyle = '#fbf6f0'; g.fill(); g.stroke();
    if (m === 'grit') { g.lineWidth = 4; g.beginPath(); g.moveTo(mx - mw * 0.6, my + 2); g.lineTo(mx + mw * 0.6, my + 2); g.stroke(); }
    if (F.fangs) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(mx + mw * 0.35, my - 6); g.lineTo(mx + mw * 0.45, my + 16); g.lineTo(mx + mw * 0.55, my - 6); g.fill(); }
  }
  if (m === 'shout') {
    g.beginPath(); g.moveTo(mx - mw * 0.7, my - 14); g.quadraticCurveTo(mx, my - 26, mx + mw * 0.7, my - 14); g.quadraticCurveTo(mx + mw * 0.5, my + 70, mx, my + 76); g.quadraticCurveTo(mx - mw * 0.5, my + 70, mx - mw * 0.7, my - 14); g.closePath();
    g.fill(); g.stroke(); g.fillStyle = '#c4505a'; g.beginPath(); g.ellipse(mx, my + 52, mw * 0.32, 16, 0, 0, 7); g.fill();
    g.fillStyle = '#fbf6f0'; g.fillRect(mx - mw * 0.5, my - 18, mw, 14);
    if (F.fangs) { g.beginPath(); g.moveTo(mx + mw * 0.3, my - 6); g.lineTo(mx + mw * 0.4, my + 14); g.lineTo(mx + mw * 0.5, my - 6); g.fill(); }
  }
  if (m === 'line' || m === 'flat' || m === 'smirk') { g.strokeStyle = skinShade; g.lineWidth = 6; g.beginPath(); g.moveTo(mx - mw * 0.18, my + 22); g.quadraticCurveTo(mx, my + 28, mx + mw * 0.18, my + 22); g.stroke(); }
  g.restore();
  // blush and marks
  if (F.blush) { g.fillStyle = 'rgba(255,110,120,.22)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(fx(sx * 0.4), fy(1.86), 70, 26, 0, 0, 7); g.fill(); } }
  for (const mk of [].concat(F.marks || [])) {
    const t = typeof mk === 'string' ? { type: mk } : mk;
    g.strokeStyle = css(t.color || '#3b2420'); g.fillStyle = g.strokeStyle;
    if (t.type === 'freckles') { g.fillStyle = css(t.color || '#b8744e'); g.globalAlpha = 0.7; const r0 = rnd(5);
      for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(fx(sx * (0.3 + r0() * 0.16)), fy(1.86 + r0() * 0.09), 6 + r0() * 4, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (t.type === 'whiskers') for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
      const y = fy(1.9 + i * 0.065), x0 = fx(sx * 0.3), x1 = fx(sx * 0.53);
      g.lineWidth = 9 - i; g.beginPath(); g.moveTo(x0, y + 4 - i * 2); g.quadraticCurveTo((x0 + x1) / 2, y - 6 + i * 3, x1, y - 2 + i * 6); g.stroke(); }
    if (t.type === 'scar-mouth') { g.strokeStyle = css(t.color || '#c98579'); g.lineWidth = 9; g.beginPath(); g.moveTo(mx + mw * 0.3, my - 46); g.lineTo(mx + mw * 0.42, my + 36); g.stroke(); }
    if (t.type === 'scar-eye') { g.strokeStyle = css(t.color || '#b56f68'); g.lineWidth = 10; const x = fx((t.side ?? 1) * ex); g.beginPath(); g.moveTo(x - 30, fy(eth - 0.35)); g.lineTo(x + 26, fy(eth + 0.3)); g.stroke(); }
    if (t.type === 'cheek-stripes') for (const sx of [-1, 1]) { g.fillStyle = css(t.color || '#b02a3a'); g.beginPath(); g.moveTo(fx(sx * 0.33), fy(1.86)); g.lineTo(fx(sx * 0.52), fy(1.84)); g.lineTo(fx(sx * 0.4), fy(2.0)); g.closePath(); g.fill(); }
    if (t.type === 'forehead-mark') { g.fillStyle = css(t.color || '#7a3fd0'); g.beginPath(); g.moveTo(fx(0), fy(1.18)); g.lineTo(fx(0.05), fy(1.27)); g.lineTo(fx(0), fy(1.36)); g.lineTo(fx(-0.05), fy(1.27)); g.closePath(); g.fill(); }
    if (t.type === 'mole') { g.beginPath(); g.arc(fx(t.x ?? 0.25), fy(t.th ?? 1.9), 8, 0, 7); g.fill(); }
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

// ---------------------------------------------------------------- hair
/** Hair style presets: groups of strands. az/el in degrees, len and rad in head radii. */
const HAIR = {
  spiky: [ // big shonen spikes, fringe over the forehead, locks by the ears
    { n: 16, az: [-150, 150], el: [35, 80], len: [0.8, 1.15], rad: 0.34, out: 1, up: 0.25, back: 0.45, droop: 0.05 },
    { n: 13, az: [110, 250], el: [-15, 40], len: [0.8, 1.2], rad: 0.32, out: 1, up: 0.15, back: 0.2, droop: 0.15 },
    { n: 6, az: [55, 110], el: [5, 40], len: [0.65, 0.95], rad: 0.3, out: 1, up: 0.25, droop: 0.1, mirror: true },
    { n: 7, az: [-42, 42], el: [30, 52], len: [0.75, 0.95], rad: 0.29, out: 0.25, front: 0.55, down: 1, flat: 0.45, fringe: true },
    { n: 1, az: [68, 68], el: [12, 12], len: [1.25, 1.25], rad: 0.27, out: 0.2, down: 1, front: 0.15, flat: 0.45, mirror: true },
  ],
  swept: [ // swept up and back, tall
    { n: 26, az: [-170, 170], el: [35, 85], len: [0.8, 1.3], rad: 0.27, out: 0.5, up: 1, back: 0.45, droop: -0.1 },
    { n: 10, az: [100, 260], el: [-10, 30], len: [0.6, 0.9], rad: 0.26, out: 1, up: 0.3, back: 0.3 },
    { n: 7, az: [-40, 40], el: [30, 50], len: [0.6, 0.85], rad: 0.24, out: 0.3, front: 0.4, down: 1, flat: 0.45, fringe: true },
  ],
  messy: [ // short dark hair lying down
    { n: 34, az: [-180, 180], el: [20, 85], len: [0.45, 0.8], rad: 0.24, out: 0.55, back: 0.45, down: 0.4, droop: 0.1 },
    { n: 8, az: [-40, 40], el: [28, 50], len: [0.65, 0.85], rad: 0.25, out: 0.2, front: 0.35, down: 1, flat: 0.45, fringe: true },
    { n: 2, az: [72, 72], el: [10, 10], len: [0.9, 0.9], rad: 0.22, out: 0.2, down: 1, flat: 0.5, mirror: true },
  ],
  short: [
    { n: 24, az: [-180, 180], el: [25, 85], len: [0.35, 0.55], rad: 0.22, out: 0.6, back: 0.4, down: 0.3 },
    { n: 6, az: [-35, 35], el: [32, 50], len: [0.5, 0.65], rad: 0.22, out: 0.3, front: 0.3, down: 1, flat: 0.45, fringe: true },
  ],
  long: [
    { n: 24, az: [80, 280], el: [-20, 60], len: [2.6, 3.6], rad: 0.34, out: 0.35, down: 1, back: 0.25, flat: 0.5, droop: 0.2 },
    { n: 8, az: [-38, 38], el: [30, 50], len: [0.7, 0.9], rad: 0.26, out: 0.25, front: 0.4, down: 1, flat: 0.4, fringe: true },
    { n: 2, az: [70, 75], el: [10, 20], len: [2.0, 2.4], rad: 0.3, out: 0.15, down: 1, front: 0.1, flat: 0.45, mirror: true },
  ],
  bob: [
    { n: 22, az: [70, 290], el: [-10, 60], len: [1.2, 1.5], rad: 0.33, out: 0.5, down: 1, flat: 0.55, curl: 0.3 },
    { n: 9, az: [-40, 40], el: [30, 50], len: [0.65, 0.85], rad: 0.25, out: 0.25, front: 0.4, down: 1, flat: 0.4, fringe: true },
  ],
  ponytail: [
    { n: 20, az: [-180, 180], el: [30, 85], len: [0.3, 0.5], rad: 0.22, out: 0.3, back: 0.8, down: 0.2 },
    { n: 7, az: [-38, 38], el: [30, 50], len: [0.65, 0.85], rad: 0.24, out: 0.25, front: 0.4, down: 1, flat: 0.4, fringe: true },
    { n: 9, az: [170, 190], el: [40, 50], len: [2.2, 2.8], rad: 0.3, out: 0.6, back: 0.7, down: 1, droop: 0.4, flat: 0.7, tail: true },
  ],
  bald: [],
};

function buildHair(spec, head, C, R) {
  const H = spec.hair || {}; const style = H.style || 'spiky';
  const groups = H.groups || HAIR[style] || HAIR.spiky;
  const hairCol = col(H.color || '#2a2430');
  const mat = toon(hairCol, { ring: H.highlight || hairCol.clone().lerp(new THREE.Color(1, 1, 1), 0.5), band: 0.0 });
  const r = rnd(H.seed ?? 7), vol = H.volume ?? 1, L = H.length ?? 1;
  const group = new THREE.Group(); head.add(group);
  if (style === 'bald') return group;
  // cap: the head shape, a little larger, cut away over the face
  const capR = R * 1.075 * (0.97 + 0.03 * vol);
  const hairline = H.hairline ?? 0.34;
  const cap = cut(headGeo(capR, 0.9, 40, 30, 0, Math.PI * 2, 0, Math.PI * 0.78), v => {
    const front = v.z / capR, y = v.y / capR;
    if (front > 0.25 && y < hairline + 0.15 * (1 - front)) return false; // the face
    if (Math.abs(v.x) / capR > 0.72 && y < -0.25 && v.z > -0.2 * capR) return false; // below the ears
    return true;
  });
  const capM = inked(cap, mat, 2.2); capM.position.copy(C); group.add(capM);
  for (const gp of groups) {
    const reps = gp.mirror ? [1, -1] : [1];
    for (let i = 0; i < gp.n; i++) for (const m of reps) {
      const az = m * lerp(gp.az[0], gp.az[1], gp.n === 1 ? 0.5 : (gp.fringe ? i / (gp.n - 1) : r())), el = lerp(gp.el[0], gp.el[1], r());
      const n = dirAE(az, el), S = C.clone().addScaledVector(n, capR * 0.93);
      const len = R * lerp(gp.len[0], gp.len[1], r()) * (gp.fringe ? 1 : L) * (gp.tail ? L : 1);
      const d = n.clone().multiplyScalar(gp.out ?? 1)
        .add(V3(0, (gp.up || 0) - (gp.down || 0), 0)).add(V3(0, 0, -(gp.back || 0) + (gp.front || 0)))
        .add(V3((r() - 0.5) * 0.3, (r() - 0.5) * 0.2, (r() - 0.5) * 0.2)).normalize();
      const E = S.clone().addScaledVector(d, len).add(V3(0, -(gp.droop || 0) * len, 0));
      if (gp.fringe) { E.z = Math.max(E.z, C.z + R * 0.98); E.x *= 1.05; } // fringe lies in front of the forehead
      if (gp.curl) E.add(V3(-E.x * gp.curl * 0.3, 0, -(E.z - C.z) * gp.curl * 0.3));
      const P1 = S.clone().addScaledVector(n, len * (gp.fringe ? 0.45 : 0.35)).addScaledVector(d, len * 0.2);
      const rad = R * (gp.rad ?? 0.3) * vol * lerp(0.8, 1.15, r());
      const geo = strandGeo(S, P1, E, rad, gp.flat ?? 0.62, n, 12, 7);
      group.add(inked(geo, mat, 2));
    }
  }
  return group;
}

// ---------------------------------------------------------------- accessories
function symbolTex(symbol, ink = '#2d3440') {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#f2f5f8'); gr.addColorStop(0.5, '#c4ccd6'); gr.addColorStop(1, '#8e98a6');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#5b6574'; for (const x of [40, 472]) for (const y of [60, 196]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); }
  g.strokeStyle = ink; g.lineWidth = 16; g.lineCap = 'round';
  if (symbol === 'swirl') { g.beginPath(); for (let a = 0; a < Math.PI * 4.2; a += 0.05) { const rr = 8 + a * 11; g.lineTo(256 + Math.cos(a) * rr, 132 + Math.sin(a) * rr * 0.85); } g.stroke();
    g.beginPath(); g.moveTo(330, 70); g.lineTo(372, 34); g.lineTo(356, 96); g.stroke(); }
  else if (symbol === 'wave') { for (const y of [100, 160]) { g.beginPath(); for (let x = 150; x <= 362; x += 6) g.lineTo(x, y + Math.sin(x / 22) * 18); g.stroke(); } }
  else if (symbol === 'cross') { g.beginPath(); g.moveTo(190, 70); g.lineTo(322, 190); g.moveTo(322, 70); g.lineTo(190, 190); g.stroke(); }
  else if (symbol && symbol !== 'none') { g.fillStyle = ink; g.font = 'bold 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(symbol, 256, 134); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildAccessories(spec, ch) {
  const { bones: B, dims: d } = ch, head = B.head, C = ch.headC, R = ch.headR, tails = [];
  for (const a of spec.accessories || []) {
    const c = col(a.color || '#20242c');
    if (a.type === 'headband' || a.type === 'blindfold') {
      const blind = a.type === 'blindfold';
      const y = C.y + R * (blind ? 0.18 : 0.42), hgt = R * (blind ? 0.36 : 0.26), rr = R * (blind ? 1.07 : 1.1);
      const band = new THREE.CylinderGeometry(rr, rr * 1.01, hgt, 40, 1, true); band.scale(1, 1, 1.04);
      const bm = inked(band, toon(c, { side: THREE.DoubleSide }), 1.8); bm.position.set(0, y, C.z); bm.rotation.x = blind ? 0.05 : -0.18; head.add(bm);
      if (a.plate) { const pg = new THREE.CylinderGeometry(rr * 1.03, rr * 1.03, hgt * 0.95, 20, 1, true, -0.62, 1.24); pg.scale(1, 1, 1.04);
        const pm = inked(pg, toon('#ffffff', { map: symbolTex(a.symbol || 'swirl', a.symbolColor), side: THREE.DoubleSide, band: -0.3 }), 1.8);
        pm.position.copy(bm.position); pm.rotation.copy(bm.rotation); head.add(pm); }
      if (a.tails !== false) for (const s of [-1, 1]) {
        const S = V3(s * R * 0.12, y - R * 0.02, C.z - rr * 1.02);
        const tail = inked(strandGeo(S, S.clone().add(V3(s * R * 0.2, -R * 0.2, -R * 0.35)), S.clone().add(V3(s * R * 0.35, -R * 1.1, -R * 0.55)), hgt * 0.45, 0.25, V3(0, 0, -1), 10, 6, hgt * 0.35), toon(c, { side: THREE.DoubleSide }), 1.6);
        head.add(tail); tails.push({ obj: tail, phase: s, amp: 0.35 }); }
    }
    if (a.type === 'glasses') {
      const fm = toon(c), lens = toon(a.lens || '#0d0d12', { band: -1 });
      for (const s of [-1, 1]) { const ring = inked(new THREE.TorusGeometry(R * 0.2, R * 0.025, 8, 28), fm, 1.2); const lz = C.z + R * 1.0, lx = s * R * 0.34, ly = C.y + R * (a.y ?? 0.04);
        ring.position.set(lx, ly, lz); head.add(ring);
        if (a.dark !== false) { const l = new THREE.Mesh(new THREE.CircleGeometry(R * 0.2, 28), lens); l.position.set(lx, ly, lz + 0.001); head.add(l); }
        const arm = new THREE.Mesh(new THREE.BoxGeometry(R * 0.03, R * 0.03, R * 0.95), fm); arm.position.set(s * R * 0.62, ly + R * 0.02, C.z + R * 0.5); head.add(arm); }
      const br = new THREE.Mesh(new THREE.BoxGeometry(R * 0.22, R * 0.03, R * 0.03), fm); br.position.set(0, C.y + R * ((a.y ?? 0.04) + 0.05), C.z + R * 1.02); head.add(br);
    }
    if (a.type === 'scarf') {
      const sm = toon(c, { side: THREE.DoubleSide });
      const ring = inked(new THREE.TorusGeometry(d.head * 0.3, d.head * 0.11, 10, 28), sm, 2); ring.rotation.x = Math.PI / 2 - 0.15; ring.position.set(0, d.neck * 1.2, 0.0); B.neck.add(ring);
      for (const s of [-1, 1]) { const S = V3(s * d.head * 0.12, d.neck * 1.1, -d.head * 0.3);
        const tail = inked(strandGeo(S, S.clone().add(V3(s * 0.04, -0.06, -0.12)), S.clone().add(V3(s * 0.1, -0.5 * (a.length ?? 1), -0.28 * (a.length ?? 1))), d.head * 0.12, 0.25, V3(0, 1, 0), 12, 6, d.head * 0.09), sm, 1.8);
        B.neck.add(tail); tails.push({ obj: tail, phase: s, amp: 0.5 }); }
    }
    if (a.type === 'weapon') {
      const grp = new THREE.Group();
      if (a.kind === 'staff') { grp.add(inked(new THREE.CylinderGeometry(0.017, 0.017, 1.7, 8), toon(a.color || '#2a2a33'), 2));
        const w = inked(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8), toon(a.accent || '#a81e22'), 2); w.position.y = -0.35; grp.add(w); }
      else { // sword: blade, guard, handle
        const blade = new THREE.BoxGeometry(0.05, 0.85, 0.012); blade.translate(0, 0.52, 0);
        grp.add(inked(blade, toon(a.blade || '#d9e1ea', { ring: '#ffffff' }), 1.6));
        grp.add(inked(new THREE.BoxGeometry(0.16, 0.03, 0.05), toon(a.accent || '#b08a2e'), 1.6));
        const h = new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8); h.translate(0, -0.12, 0); grp.add(inked(h, toon(a.color || '#3a1f1a'), 1.6)); }
      grp.position.set(-d.shoulderW * 0.25, d.chest * 0.35, -d.shoulderW * 0.62); grp.rotation.set(-0.25, 0, a.kind === 'staff' ? 0.6 : -0.7); B.chest.add(grp);
    }
    if (a.type === 'pouch') { const p = inked(new THREE.BoxGeometry(0.05, 0.07, 0.06), toon(c), 1.4); p.position.set(-d.limbR * 1.7, -d.thigh * 0.18, -d.limbR * 0.3); B['thigh.R'].add(p); }
    if (a.type === 'cap') { // a baseball cap: crown, brim (backwards: brim at the back), top button, optional star on the front panel
      const cm = toon(c), back = a.backwards !== false, grp = new THREE.Group();
      const cr = R * (a.size ?? 1.24); const crown = inked(new THREE.SphereGeometry(cr, 36, 18, 0, Math.PI * 2, 0, 1.3), cm, 1.8); crown.scale.set(1, 0.9, 1.04); grp.add(crown);
      const sh = new THREE.Shape(); sh.absellipse(0, 0, R * 0.62, R * 0.72, Math.PI, 2 * Math.PI, false); sh.lineTo(R * 0.62, R * 0.02); sh.lineTo(-R * 0.62, R * 0.02);
      const bg = new THREE.ExtrudeGeometry(sh, { depth: R * 0.05, bevelEnabled: false, curveSegments: 24 }); bg.rotateX(-Math.PI / 2); bg.translate(0, 0, cr * 0.8);
      const brim = inked(bg, toon(a.brim || c), 1.8); brim.rotation.x = 0.1; brim.position.y = cr * 0.24; grp.add(brim);
      const btn = inked(new THREE.SphereGeometry(R * 0.08, 10, 8), cm, 1.2); btn.position.y = cr * 0.9; grp.add(btn);
      if (a.star) { const st = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const an = i / 10 * Math.PI * 2, rr = (i % 2 ? 0.45 : 1) * R * 0.2; (i ? st.lineTo : st.moveTo).call(st, Math.sin(an) * rr, Math.cos(an) * rr); }
        const sg = new THREE.ExtrudeGeometry(st, { depth: R * 0.03, bevelEnabled: false }); const sm = inked(sg, toon(a.star, { band: -0.5 }), 1.2);
        sm.position.set(0, cr * 0.5, cr * 0.9); sm.rotation.x = -0.55; grp.add(sm); }
      grp.position.copy(C).add(V3(0, R * (a.y ?? 0.22), -R * 0.02)); grp.rotation.set(a.pitch ?? (back ? -0.12 : 0.12), back ? Math.PI : 0, a.tilt ?? 0); head.add(grp);
    }
    if (a.type === 'hood') { // a hoodie's hood lying on the upper back
      const hg = new THREE.SphereGeometry(1, 20, 14); hg.scale(d.shoulderW * 0.62, d.chest * 0.3, d.shoulderW * 0.32);
      const hm = inked(hg, toon(c), 1.8); hm.position.set(0, d.chest * 0.98, -d.shoulderW * 0.42); hm.rotation.x = -0.35; B.chest.add(hm);
    }
    if (a.type === 'band' || a.type === 'watch') { // a wristband or a watch on the forearm, near the wrist
      const side = a.side || (a.type === 'watch' ? 'L' : 'R'), lr = d.limbR * (a.size ?? 0.62);
      const tg = new THREE.TorusGeometry(lr, lr * 0.28, 8, 24); tg.rotateX(Math.PI / 2);
      const bm = inked(tg, toon(c), 1.2); bm.position.set(0, -d.lowerArm * 0.86, 0); B['lowerArm.' + side].add(bm);
      if (a.type === 'watch') { const f = inked(new THREE.BoxGeometry(lr * 0.9, lr * 0.3, lr * 0.9), toon(a.face || '#ffd23a', { band: -0.5 }), 1.2); f.position.set(0, -d.lowerArm * 0.86, lr * 1.1); B['lowerArm.' + side].add(f); }
    }
    // belts are drawn on the body by the garment shader (body.js)
    if (a.type === 'ears' || a.type === 'horns') {
      for (const s of [-1, 1]) { const S = C.clone().add(V3(s * R * 0.55, R * 0.75, -R * 0.1)), n = S.clone().sub(C).normalize();
        const geo = strandGeo(S, S.clone().addScaledVector(n, R * 0.3), S.clone().addScaledVector(n, R * 0.55).add(V3(s * R * 0.1, R * 0.2, 0)), R * (a.type === 'ears' ? 0.28 : 0.12), a.type === 'ears' ? 0.4 : 1, V3(0, 0, 1));
        head.add(inked(geo, toon(c), 2)); }
    }
  }
  return tails;
}

// ---------------------------------------------------------------- character
/**
 * Build a character. Returns an object with:
 *   root, bones, dims, setExpression(name), joint(name) -> world Vector3, update(time), spec
 */
export function buildCharacter(spec) {
  const rig = buildRig(spec.body || {});
  const { bones: B, dims: d } = rig;
  const O = spec.outfit || {}, top = O.top || {}, bot = O.bottom || {};
  const skinC = col(spec.body?.skin || '#f3cfb3');
  const skin = toon(skinC, { shade: skinShade(spec), band: -0.15 });
  const body = buildBody(rig, spec);
  // collar: a short tube round the neck base
  if (top.collar === 'high' || top.collar === 'popped') {
    const popped = top.collar === 'popped', sc = d.sc, hgt = (popped ? 0.11 : 0.07) * sc;
    const g = new THREE.CylinderGeometry(0.058 * sc * (popped ? 1.15 : 1), 0.072 * sc * (popped ? 1.25 : 1), hgt, 32, 1, true);
    const c = inked(g, toon(col(top.collarColor || top.accent || top.color || '#2f3e5c'), { side: THREE.DoubleSide }), 1.8);
    c.position.set(0, hgt * 0.62, 0.004); B.neck.add(c);
  }

  // head: anime shape + ears + face decal
  const R = d.head / 2.16, C = V3(0, R * 0.95, R * 0.04);
  const head = B.head;
  const headSkin = toon(skinC, { shade: skin.uniforms.uShade.value, band: d.chibi ? -1.6 : -0.8 }); // house style: no shadow across the face
  const hm = inked(headGeo(R, spec.face?.chin ?? 1), headSkin, 2.2); hm.position.copy(C); head.add(hm);
  if (!d.chibi || spec.face?.ears) for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(1, 12, 10); const ek = d.chibi ? 1.25 : 1; e.scale(R * 0.12 * ek, R * 0.2 * ek, R * 0.09 * ek);
    const em = inked(e, headSkin, 1.6); em.position.copy(C).add(V3(s * R * 0.9, -R * 0.08, -R * 0.08)); em.rotation.y = s * 0.5; head.add(em); }
  const faceGeo = headGeo(R * 1.004, spec.face?.chin ?? 1, 48, 40, Math.PI / 2 - PHI_SPAN / 2, PHI_SPAN, TH0, TH_SPAN);
  const faceTex = {}; const faceMat = toon('#ffffff', { map: null, transparent: true, band: d.chibi ? -1.6 : -0.8, polygonOffset: true, depthWrite: false });
  const face = new THREE.Mesh(faceGeo, faceMat); face.position.copy(C); face.renderOrder = 2; head.add(face);
  const setExpression = name => { if (!faceTex[name]) faceTex[name] = drawFace(spec, name); faceMat.uniforms.uMap.value = faceTex[name]; faceMat.uniforms.uHasMap.value = 1; };
  setExpression(spec.face?.expression || 'neutral');

  if (spec.face?.nose === 'ball') { const ng = new THREE.SphereGeometry(R * 0.085, 16, 12); ng.scale(1.15, 0.95, 0.9);
    const nm = inked(ng, headSkin, 1.0); nm.position.copy(C).add(V3(0, -R * 0.17, R * 0.99)); head.add(nm); }
  const ch = { ...rig, spec, headC: C, headR: R, setExpression, setFist: body.setFist };
  buildHair(spec, head, C, d.chibi ? R * 1.07 : R); // big round heads: keep side locks outside the cheeks
  const tails = buildAccessories(spec, ch);
  rig.root.traverse(o => { o.frustumCulled = false; });

  const tmp = new THREE.Vector3();
  ch.joint = name => {
    if (name === 'eyes') return head.localToWorld(C.clone().add(V3(0, -R * 0.05, R * 0.9)));
    if (name === 'headTop') return head.localToWorld(C.clone().add(V3(0, R * 1.1, 0)));
    if (name === 'head') return head.localToWorld(C.clone());
    if (name === 'fist.R' || name === 'fist.L') return B['hand.' + name.slice(-1)].localToWorld(V3(0, -d.hand * 0.45, 0));
    return B[name].getWorldPosition(tmp.clone());
  };
  ch.update = t => { for (const tl of tails) { tl.obj.rotation.x = Math.sin(t * 7 + tl.phase) * 0.08 * tl.amp + (ch.speed || 0) * -0.05; tl.obj.rotation.z = Math.sin(t * 5.3 + tl.phase * 2) * 0.1 * tl.amp; } };
  return ch;
}
