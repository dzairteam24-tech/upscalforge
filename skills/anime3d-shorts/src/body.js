// A procedural anime body as ONE smooth skinned mesh.
// 1. A bone tree (THREE.Bone) with anime proportions.
// 2. The body surface is a smooth union of simple shapes (signed distance field: pelvis, ribcage, pecs,
//    deltoids, biceps, calves...) meshed once with marching cubes, so shoulders, elbows and knees blend
//    like a sculpted model instead of a stack of tubes.
// 3. Skin weights from the distance to each bone, so the mesh bends with the pose.
// 4. Clothes are drawn in the shader from per-vertex "garment fields" (signed distances to each hem),
//    which gives crisp hems at any resolution, plus a thin ink seam wherever the colour changes.
// The character faces +z; its left side is +x.
import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { V3, lerp, clamp, col, DEG } from './util.js';
import { SHARED, toon, inked, outlineMat, SKIN_VERT_BODY } from './toon.js';

export const BONES = ['hips', 'spine', 'chest', 'neck', 'head',
  'shoulder.L', 'upperArm.L', 'lowerArm.L', 'hand.L', 'shoulder.R', 'upperArm.R', 'lowerArm.R', 'hand.R',
  'thigh.L', 'shin.L', 'foot.L', 'thigh.R', 'shin.R', 'foot.R'];

/** Body measurements from the spec's body block (metres). */
export function measure(b = {}) {
  const h = b.height ?? 1.74, build = b.build ?? 'athletic', sc = h / 1.74;
  const k = { slim: 0.88, athletic: 1, muscular: 1.16, heavy: 1.3, child: 0.92 }[build] ?? 1;
  const female = !!b.female;
  const head = (b.headScale ?? 1) * h / 7.3;
  if (b.style === 'chibi') { // house style: about 2.8 heads tall, short chunky limbs, round body
    const hd = (b.headScale ?? 1) * h * 0.34, fat = b.chunk ?? 1;
    return {
      h, sc, k, build, head: hd, female, chibi: true,
      legs: h * 0.29, thigh: h * 0.135, shin: h * 0.125, footH: h * 0.035,
      spine: h * 0.075, chest: h * 0.115, neck: h * 0.03,
      shoulderW: (b.shoulders ?? 1) * h * 0.115 * (female ? 0.92 : 1),
      hipW: h * 0.062 * (b.hips ?? 1),
      upperArm: h * 0.12, lowerArm: h * 0.1, hand: h * 0.075,
      limbR: 0.05 * sc * k * 1.45 * fat,
      muscle: b.muscles ?? 0.15,
    };
  }
  return {
    h, sc, k, build, head, female,
    legs: h * 0.5, thigh: h * 0.232, shin: h * 0.218, footH: h * 0.03,
    spine: h * 0.1, chest: h * 0.16, neck: h * 0.028,
    shoulderW: (b.shoulders ?? 1) * h * 0.112 * lerp(1, k, 0.6) * (female ? 0.86 : 1),
    hipW: h * 0.05 * (b.hips ?? 1) * (female ? 1.12 : 1),
    upperArm: h * 0.17, lowerArm: h * 0.15, hand: h * 0.085,
    limbR: 0.05 * sc * k,
    muscle: b.muscles ?? (build === 'muscular' ? 1.25 : build === 'slim' ? 0.55 : female ? 0.45 : 0.85),
  };
}

/** An anime head shape: narrow pointed chin, flatter back. */
export function headShape(r, chin = 1) {
  return v => {
    const y = v.y / r;
    if (y < 0.1) { const t = Math.min(1, (0.1 - y) / 1.1); v.x *= 1 - 0.4 * t * t * chin; v.z *= 1 - 0.12 * t; if (v.z > 0) v.z += r * 0.08 * t * t * chin; }
    if (v.z < 0) v.z *= 0.94;
    v.y *= 1.08;
    return v;
  };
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
  const bone = (name, parent, x, y, z) => { const o = new THREE.Bone(); o.name = name; o.position.set(x, y, z); (parent || root).add(o); B[name] = o; return o; };
  bone('hips', null, 0, d.legs, 0);
  bone('spine', B.hips, 0, d.h * 0.035, 0);
  bone('chest', B.spine, 0, d.spine, 0);
  bone('neck', B.chest, 0, d.chest, -0.012);
  bone('head', B.neck, 0, d.neck + d.head * 0.12, 0.012);
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    bone('shoulder.' + s, B.chest, sx * d.shoulderW * 0.3, d.chest * 0.8, -0.012);
    bone('upperArm.' + s, B['shoulder.' + s], sx * d.shoulderW * 0.7, 0, 0);
    bone('lowerArm.' + s, B['upperArm.' + s], 0, -d.upperArm, 0);
    bone('hand.' + s, B['lowerArm.' + s], 0, -d.lowerArm, 0);
    bone('thigh.' + s, B.hips, sx * d.hipW * 1.15, -d.h * 0.02, 0);
    bone('shin.' + s, B['thigh.' + s], 0, -d.thigh, 0);
    bone('foot.' + s, B['shin.' + s], 0, -d.shin, 0);
  }
  for (const n in B) B[n].userData.rest = B[n].quaternion.clone();
  return { root, bones: B, dims: d };
}

// ---------------------------------------------------------------- signed distance helpers
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); }
/** A capsule whose radius goes from ra (at a) to rb (at b). */
function roundCone(a, b, ra, rb) {
  const ab = b.clone().sub(a), L2 = ab.lengthSq();
  return { box: [Math.min(a.x, b.x) - Math.max(ra, rb), Math.min(a.y, b.y) - Math.max(ra, rb), Math.min(a.z, b.z) - Math.max(ra, rb), Math.max(a.x, b.x) + Math.max(ra, rb), Math.max(a.y, b.y) + Math.max(ra, rb), Math.max(a.z, b.z) + Math.max(ra, rb)],
    f: (x, y, z) => { const px = x - a.x, py = y - a.y, pz = z - a.z; const t = clamp((px * ab.x + py * ab.y + pz * ab.z) / L2);
      const dx = px - ab.x * t, dy = py - ab.y * t, dz = pz - ab.z * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - lerp(ra, rb, t); } };
}
function ellipsoid(c, rx, ry, rz) {
  return { box: [c.x - rx, c.y - ry, c.z - rz, c.x + rx, c.y + ry, c.z + rz],
    f: (x, y, z) => { const px = (x - c.x) / rx, py = (y - c.y) / ry, pz = (z - c.z) / rz; const k0 = Math.sqrt(px * px + py * py + pz * pz);
      const k1 = Math.sqrt(px * px / (rx * rx) + py * py / (ry * ry) + pz * pz / (rz * rz)); return k1 > 1e-6 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz); } };
}

/**
 * Put the body on the rig. Returns { mesh, outline, setFist }.
 * spec: the whole character spec (body, outfit).
 */
export function buildBody(rig, spec) {
  const { bones: B, dims: d, root } = rig, k = d.k, m = d.muscle, sc = d.sc, fem = d.female;
  const O = spec.outfit || {}, top = O.top || {}, bot = O.bottom || {};

  // ---- bind pose: arms out and down, legs a little apart, so every limb stands clear of the body
  const ARM = 55 * DEG, LEG = 4 * DEG;
  B['upperArm.L'].rotation.z = ARM; B['upperArm.R'].rotation.z = -ARM;
  B['thigh.L'].rotation.z = LEG; B['thigh.R'].rotation.z = -LEG;
  root.updateMatrixWorld(true);
  const P = n => B[n].getWorldPosition(new THREE.Vector3());
  const J = {}; for (const n of BONES) J[n] = P(n);
  for (const s of ['L', 'R']) {
    const dir = J['hand.' + s].clone().sub(J['lowerArm.' + s]).normalize(); J['handEnd.' + s] = J['hand.' + s].clone().addScaledVector(dir, d.hand * 0.6);
    J['toe.' + s] = J['foot.' + s].clone().add(V3(0, -d.footH * 0.6, d.h * 0.07));
  }
  const neckBase = J.neck.clone(), headBase = J.head.clone();

  // ---- the shapes (all sizes scale with height and build)
  const wide = bot.type === 'wide' ? 1.32 : bot.type === 'baggy' ? 1.16 : 1;
  let hw = d.hipW * (fem ? 1.9 : 1.5), waist = 0.13 * sc * lerp(1, k, 0.5) * (fem ? 0.8 : 1), rib = d.shoulderW * (fem ? 0.78 : 0.86);
  const torso = [], limbs = [];
  if (d.chibi) { hw = Math.min(hw, rib * 0.88); waist = rib * 0.9; } // a kid: a straight bean torso, no hourglass
  torso.push(ellipsoid(J.hips.clone().add(V3(0, -0.01 * sc, -0.004)), hw, 0.115 * sc, 0.105 * sc * (fem ? 1.06 : 1)));
  torso.push(ellipsoid(J.spine.clone().add(V3(0, 0.05 * sc, 0.002)), waist, 0.12 * sc, waist * 0.72));
  if (!fem) torso.push(ellipsoid(J.spine.clone().add(V3(0, d.spine * 0.9, 0)), rib * 0.86, 0.1 * sc, rib * 0.6)); // lats: a V from the waist up
  torso.push(ellipsoid(J.chest.clone().add(V3(0, d.chest * 0.5, -0.006)), rib, d.chest * 0.56, rib * 0.66));
  if (!fem && m > 0.6) for (const sx of [1, -1]) torso.push(ellipsoid(J.chest.clone().add(V3(sx * rib * 0.42, d.chest * 0.62, rib * 0.44)), 0.068 * sc * m, 0.05 * sc * m, 0.034 * sc * m));
  if (fem && spec.body?.bust !== false) for (const sx of [1, -1]) torso.push(ellipsoid(J.chest.clone().add(V3(sx * rib * 0.38, d.chest * 0.5, rib * 0.46)), 0.062 * sc, 0.058 * sc, 0.052 * sc));
  for (const sx of [1, -1]) torso.push(ellipsoid(J.hips.clone().add(V3(sx * hw * 0.4, -0.045 * sc, -0.05 * sc)), hw * (fem ? 0.58 : 0.5), 0.08 * sc, 0.07 * sc)); // glutes
  for (const s of ['L', 'R']) { // trapezius slope to the shoulder, and the deltoid
    const sh = J['upperArm.' + s];
    torso.push(roundCone(neckBase.clone().add(V3(0, -0.015 * sc, -0.02 * sc)), sh.clone().add(V3(0, 0.01 * sc, -0.006)), 0.055 * sc, 0.05 * sc * lerp(1, k, 0.6)));
    limbs.push(ellipsoid(sh.clone().add(V3(Math.sign(sh.x) * 0.012, -0.03 * sc, 0)), 0.052 * sc * lerp(1, k, 0.8), 0.064 * sc * lerp(1, k, 0.6), 0.052 * sc * lerp(1, k, 0.8)));
  }
  torso.push(roundCone(neckBase.clone().add(V3(0, -0.03 * sc, 0)), headBase.clone().add(V3(0, 0.05 * sc, 0.006)), 0.048 * sc * lerp(1, k, 0.5) * (fem ? 0.86 : 1), 0.042 * sc * (fem ? 0.88 : 1)));
  const r = d.limbR;
  for (const s of ['L', 'R']) {
    const sh = J['upperArm.' + s], el = J['lowerArm.' + s], wr = J['hand.' + s];
    limbs.push(roundCone(sh, el, r * 1.0, r * 0.76));
    limbs.push(ellipsoid(sh.clone().lerp(el, 0.5).add(V3(0, 0, 0.012 * sc)), r * 0.8 * (0.82 + 0.22 * m), d.upperArm * 0.3, r * 0.78 * (0.82 + 0.22 * m)));  // biceps
    limbs.push(roundCone(el, wr, r * 0.8, r * 0.52));
    limbs.push(ellipsoid(el.clone().lerp(wr, 0.28), r * 0.76 * (0.88 + 0.16 * m), d.lowerArm * 0.3, r * 0.68 * (0.88 + 0.16 * m)));                          // forearm
    const hp = J['thigh.' + s], kn = J['shin.' + s], an = J['foot.' + s];
    limbs.push(roundCone(hp.clone().add(V3(0, 0.03 * sc, 0)), kn, r * 1.85 * wide, r * 1.12 * wide));
    limbs.push(ellipsoid(hp.clone().lerp(kn, 0.35).add(V3(-Math.sign(hp.x) * 0.004, 0, 0.01 * sc)), r * 1.6 * wide * (0.9 + 0.1 * m), d.thigh * 0.36, r * 1.6 * wide * (0.9 + 0.1 * m)));
    limbs.push(roundCone(kn, an, r * 1.12 * (wide > 1 ? wide * 0.95 : 1), r * 0.7 * (wide > 1 ? wide * 0.95 : 1)));
    if (wide === 1) limbs.push(ellipsoid(kn.clone().lerp(an, 0.3).add(V3(0, 0, -0.022 * sc)), r * 1.05, d.shin * 0.28, r * 1.0));  // calf
    limbs.push(ellipsoid(an.clone().add(V3(0, 0.004, 0)), r * 0.72, r * 0.8, r * 0.75));
  }

  // ---- mesh the field once with marching cubes
  const lo = V3(1e9, 1e9, 1e9), hi = V3(-1e9, -1e9, -1e9);
  for (const p of [...torso, ...limbs]) { lo.min(V3(p.box[0], p.box[1], p.box[2])); hi.max(V3(p.box[3], p.box[4], p.box[5])); }
  lo.addScalar(-0.04); hi.addScalar(0.04);
  const C = lo.clone().add(hi).multiplyScalar(0.5), S = Math.max(hi.x - lo.x, hi.y - lo.y, hi.z - lo.z) / 2;
  const N = spec.body?.resolution ?? 150, field = new Float32Array(N * N * N).fill(-1), half = N / 2;
  const toIdx = (v, c) => Math.round((v - c) / S * half + half);
  const fill = (prims, kk) => { for (const p of prims) {
    const x0 = clamp(toIdx(p.box[0] - kk, C.x), 1, N - 2), x1 = clamp(toIdx(p.box[3] + kk, C.x), 1, N - 2);
    const y0 = clamp(toIdx(p.box[1] - kk, C.y), 1, N - 2), y1 = clamp(toIdx(p.box[4] + kk, C.y), 1, N - 2);
    const z0 = clamp(toIdx(p.box[2] - kk, C.z), 1, N - 2), z1 = clamp(toIdx(p.box[5] + kk, C.z), 1, N - 2);
    for (let z = z0; z <= z1; z++) { const wz = C.z + (z - half) / half * S;
      for (let y = y0; y <= y1; y++) { const wy = C.y + (y - half) / half * S, row = z * N * N + y * N;
        for (let x = x0; x <= x1; x++) { const q = row + x, cur = -field[q], dd = p.f(C.x + (x - half) / half * S, wy, wz);
          field[q] = -(cur >= 0.999 ? dd : smin(cur, dd, kk)); } } } } };
  fill(torso, 0.045 * sc); fill(limbs, 0.034 * sc);
  const mc = new MarchingCubes(N, new THREE.MeshBasicMaterial(), false, false, 400000);
  mc.field = field; mc.isolation = 0; mc.update();
  let geo = new THREE.BufferGeometry();
  const pos = mc.positionArray.slice(0, mc.count * 3), nor = mc.normalArray.slice(0, mc.count * 3);
  for (let i = 0; i < pos.length; i += 3) { pos[i] = C.x + pos[i] * S; pos[i + 1] = C.y + pos[i + 1] * S; pos[i + 2] = C.z + pos[i + 2] * S; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo = mergeVertices(geo, 1e-5);
  { const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) { tmpA.fromBufferAttribute(n, i).normalize(); n.setXYZ(i, tmpA.x, tmpA.y, tmpA.z); } }

  // ---- skin weights and garment fields
  const boneList = BONES.map(n => B[n]);
  const segs = [ // [bone, a, b, radius]
    ['hips', J.hips.clone().add(V3(0, -0.07 * sc, 0)), J.spine, hw * 0.8], ['spine', J.spine, J.chest, waist], ['chest', J.chest, neckBase.clone().add(V3(0, -0.03 * sc, 0)), rib * 0.8],
    ['neck', neckBase, headBase, 0.045 * sc], ['head', headBase, headBase.clone().add(V3(0, 0.1, 0)), 0.06 * sc],
  ];
  for (const s of ['L', 'R']) segs.push(
    ['upperArm.' + s, J['upperArm.' + s], J['lowerArm.' + s], r], ['lowerArm.' + s, J['lowerArm.' + s], J['hand.' + s], r * 0.7], ['hand.' + s, J['hand.' + s], J['handEnd.' + s], r * 0.5],
    ['thigh.' + s, J['thigh.' + s], J['shin.' + s], r * 1.5 * wide], ['shin.' + s, J['shin.' + s], J['foot.' + s], r * 0.95 * wide], ['foot.' + s, J['foot.' + s], J['toe.' + s], r * 0.7]);
  const segIdx = segs.map(sg => BONES.indexOf(sg[0]));
  const p = geo.attributes.position, cnt = p.count;
  const sIdx = new Uint16Array(cnt * 4), sW = new Float32Array(cnt * 4), R1 = new Float32Array(cnt * 4), R2 = new Float32Array(cnt * 4), R3 = new Float32Array(cnt * 4);
  const v = new THREE.Vector3();
  const segDist = (sg, q) => { const [, a, b, rr] = sg; tmpA.copy(b).sub(a); const t = clamp(tmpB.copy(q).sub(a).dot(tmpA) / tmpA.lengthSq()); return { d: tmpB.sub(tmpA.multiplyScalar(t)).length() / rr, t }; };
  // garment lengths (metres along the limb from the shoulder or hip joint)
  const armLen = d.upperArm + d.lowerArm, legLen = d.thigh + d.shin;
  const sleeves = top.sleeves || 'long';
  const sleeveLen = sleeves === 'long' ? armLen - 0.004 : sleeves === 'short' ? d.upperArm * (top.sleeveLength ?? 0.5) : sleeves === 'three-quarter' ? d.upperArm + d.lowerArm * 0.55 : -0.02;
  const hemY = J.hips.y + (top.tucked === false ? -0.07 : 0.02) * sc - (top.hem ?? 0) * d.h;
  const pantsTop = J.hips.y + 0.055 * sc;
  const pantsLen = bot.type === 'shorts' ? d.thigh * (bot.length ?? 0.82) : bot.type === 'capri' ? d.thigh + d.shin * 0.62 : legLen;
  const shoeTop = legLen - (O.boots ? d.shin * 0.45 : 0.006);
  const gloveLen = O.gloves ? (O.gloveLength ?? 0.07 * sc) : -1;
  const accentY = J.chest.y + d.chest * (top.accentFrom ?? 0.62), accentArm = top.accentSleeves === 'full' ? sleeveLen : top.accentSleeves ? d.upperArm * 0.98 : 0.035 * sc;
  const cuffW = 0.045 * sc, beltW = 0.042 * sc;
  const wrapW = bot.rollup ? 0.05 * sc : d.shin * 0.3, wrapAt = bot.rollup ? pantsLen - wrapW / 2 : d.thigh + d.shin * 0.58;
  // overalls: a bib on the chest front and two straps over the shoulders, drawn over the top; an optional star patch and buttons
  const over = bot.type === 'overalls', bibW = d.shoulderW * (bot.bibWidth ?? 0.5), bibTop = J.chest.y + d.chest * (bot.bibTop ?? 0.62);
  const strapX = d.shoulderW * 0.52, strapW = 0.032 * sc * (bot.strapWidth ?? 1);
  const starC = [0, pantsTop + (bibTop - pantsTop) * 0.55], starR = bibW * 0.5;
  const starF = (x, y) => { const dx = x - starC[0], dy = y - starC[1], r = Math.hypot(dx, dy), a = Math.atan2(dx, dy);
    const seg = Math.PI / 5, u = Math.abs(((a % (2 * seg)) + 2 * seg) % (2 * seg) - seg) / seg; return lerp(starR * 0.45, starR, u) - r; };
  for (let i = 0; i < cnt; i++) {
    v.fromBufferAttribute(p, i);
    const ds = segs.map(sg => segDist(sg, v));
    const order = ds.map((x, j) => j).sort((a, b) => ds[a].d - ds[b].d).slice(0, 4);
    let tot = 0; const w = order.map(j => { const ww = Math.exp(-(ds[j].d - ds[order[0]].d) * 7); tot += ww; return ww; });
    order.forEach((j, n) => { sIdx[i * 4 + n] = segIdx[j]; sW[i * 4 + n] = w[n] / tot; });
    // garment fields from the dominant limb
    const dom = segs[order[0]][0], side = dom.slice(-1), base = dom.split('.')[0];
    let sArm = -1, sLeg = -1, kind = 'torso';
    if (base === 'upperArm' || base === 'lowerArm' || base === 'hand') {
      kind = 'arm'; const ua = J['upperArm.' + side], el = J['lowerArm.' + side], wr = J['hand.' + side];
      sArm = base === 'upperArm' ? segDist(segs[order[0]], v).t * d.upperArm : base === 'lowerArm' ? d.upperArm + ds[order[0]].t * d.lowerArm : armLen + ds[order[0]].t * d.hand * 0.6;
      void ua; void el; void wr;
    } else if (base === 'thigh' || base === 'shin' || base === 'foot') {
      kind = 'leg'; sLeg = base === 'thigh' ? ds[order[0]].t * d.thigh : base === 'shin' ? d.thigh + ds[order[0]].t * d.shin : legLen + ds[order[0]].t * 0.05;
    } else if (base === 'neck' || base === 'head') kind = 'neck';
    // a shoulder vertex owned by the chest still belongs to the sleeve where it lies beyond the shoulder joint
    if (kind === 'torso' && Math.abs(v.x) > d.shoulderW * 0.92 && v.y > J.chest.y + d.chest * 0.45) { kind = 'arm'; sArm = 0.001; }
    const y = v.y;
    let fTop, fPants, fShoes = -1, fGloves = -1, fAccent, fCuff = -1, fBelt = -1, fZip = -1, fWrap = -1, fNeck = -1, fOver = -1, fPatch = -1;
    if (over && (kind === 'torso' || (kind === 'arm' && sArm < 0.01))) {
      const bib = Math.min(bibW - Math.abs(v.x), bibTop - y, v.z - 0.004 * sc);
      const strap = Math.min(strapW / 2 - Math.abs(Math.abs(v.x) - strapX * (v.z > 0 ? 1 - clamp((bibTop - y) / 0.05, 0, 1) * 0.0 : 1)), y - pantsTop);
      fOver = Math.max(bib, strap, pantsTop + 0.01 * sc - y);
      if (bot.patch !== false && v.z > 0) fPatch = Math.max(starF(v.x, y), 0.013 * sc - Math.hypot(Math.abs(v.x) - bibW * 0.72, y - (bibTop - 0.018 * sc)));
    }
    if (kind === 'torso') {
      fTop = Math.min(y - hemY, neckBase.y + 0.02 * sc - y); fPants = pantsTop - y; fAccent = y - accentY;
      if (bot.belt || spec.accessories?.some?.(a => a.type === 'belt')) fBelt = beltW / 2 - Math.abs(y - pantsTop + beltW * 0.3);
      if (top.zip) fZip = Math.min(0.006 * sc - Math.abs(v.x), v.z - 0.02 * sc, y - hemY - 0.01, accentY + d.chest - y);
    } else if (kind === 'arm') {
      fTop = sleeveLen - sArm; fPants = -1; fAccent = accentArm - sArm; fGloves = gloveLen > 0 ? sArm - (armLen - gloveLen) : -1;
      if (top.cuffs && sleeves !== 'none') fCuff = cuffW / 2 - Math.abs(sArm - (sleeveLen - cuffW / 2 + 0.004));
    } else if (kind === 'leg') {
      fTop = -1; fPants = pantsLen - sLeg; fAccent = -1; fShoes = sLeg - shoeTop;
      if (bot.wrap) fWrap = wrapW / 2 - Math.abs(sLeg - wrapAt);
      fTop = y - hemY; // the top covers the upper thigh only where its hem hangs that low
    } else { fTop = (top.collar === 'turtle') ? neckBase.y + d.neck * 2 - y : -1; fPants = -1; fAccent = -1; fNeck = v.z > -0.01 ? y - (headBase.y - 0.055 * sc) : -1; }
    R1.set([fTop, fPants, fShoes, fGloves], i * 4); R2.set([fAccent, fCuff, fBelt, fZip], i * 4); R3.set([fWrap, fNeck, fOver, fPatch], i * 4);
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sW, 4));
  geo.setAttribute('aR1', new THREE.Float32BufferAttribute(R1, 4));
  geo.setAttribute('aR2', new THREE.Float32BufferAttribute(R2, 4));
  geo.setAttribute('aR3', new THREE.Float32BufferAttribute(R3, 4));

  // ---- material and skinned meshes
  const mat = bodyMaterial(spec);
  const skeleton = new THREE.Skeleton(boneList);
  const mesh = new THREE.SkinnedMesh(geo, mat); mesh.frustumCulled = false;
  const outline = new THREE.SkinnedMesh(geo, outlineMat(2.3)); outline.frustumCulled = false; outline.renderOrder = -1;
  root.add(mesh, outline);
  mesh.bind(skeleton); outline.bind(skeleton, mesh.bindMatrix);

  // back to the rest pose (arms down); the skeleton remembers the bind pose
  for (const n in B) B[n].quaternion.copy(B[n].userData.rest);
  root.updateMatrixWorld(true);

  // ---- hands with fingers, and shoes (rigid on their bones)
  const skinC = col(spec.body?.skin || '#f3cfb3');
  const handMat = O.gloves ? toon(col(O.gloves)) : toon(skinC, { shade: skinShade(spec), band: -0.15 });
  const fingers = [];
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    const hb = B['hand.' + s], hl = d.hand, pw = 0.036 * sc * lerp(1, k, 0.4), pt = 0.019 * sc * lerp(1, k, 0.4);
    const palm = new THREE.SphereGeometry(1, 16, 12); palm.scale(pt, hl * 0.3, pw); palm.translate(0, -hl * 0.26, 0);
    hb.add(inked(palm, handMat, 1.4));
    for (let f = 0; f < 4; f++) {
      const z = lerp(pw * 0.68, -pw * 0.72, f / 3), len = hl * [0.21, 0.23, 0.22, 0.18][f], fr = 0.0078 * sc * lerp(1, k, 0.3);
      const k1 = new THREE.Group(); k1.position.set(0, -hl * 0.5, z); hb.add(k1);
      const g1 = new THREE.CapsuleGeometry(fr, len * 0.5, 4, 8); g1.translate(0, -len * 0.3, 0); k1.add(inked(g1, handMat, 1.0));
      const k2 = new THREE.Group(); k2.position.set(0, -len * 0.58, 0); k1.add(k2);
      const g2 = new THREE.CapsuleGeometry(fr * 0.92, len * 0.42, 4, 8); g2.translate(0, -len * 0.26, 0); k2.add(inked(g2, handMat, 1.0));
      fingers.push({ k1, k2, sx });
    }
    const th = new THREE.Group(); th.position.set(-sx * pt * 0.3, -hl * 0.16, pw * 0.75); th.rotation.set(-0.6, 0, -sx * 0.35); hb.add(th);
    const gt = new THREE.CapsuleGeometry(0.0088 * sc, hl * 0.2, 4, 8); gt.translate(0, -hl * 0.14, 0); th.add(inked(gt, handMat, 1.0));
    // shoe: a rounded body with a toe cap, a sole, and a tongue line
    const shoeMat = toon(col(O.shoes || '#1e1e24')), soleMat = toon(col(O.sole || '#ece8e0'));
    const fb = B['foot.' + s], fl = d.h * 0.15, fh = d.footH;
    const shoe = new THREE.SphereGeometry(1, 24, 14); shoe.scale(r * 0.95, fh * 1.25, fl * 0.5); shoe.translate(0, -fh * 0.28, fl * 0.24);
    fb.add(inked(shoe, shoeMat, 1.8));
    const sole = new THREE.CylinderGeometry(1, 1, fh * 0.42, 24); sole.scale(r * 1.0, 1, fl * 0.52); sole.translate(0, -fh * 1.0 + fh * 0.21, fl * 0.24);
    fb.add(inked(sole, soleMat, 1.6));
  }
  const setFist = (amount = 0.5) => { for (const f of fingers) { f.k1.rotation.z = -f.sx * lerp(0.35, 1.45, amount); f.k2.rotation.z = -f.sx * lerp(0.4, 1.6, amount); } };
  setFist(spec.body?.fist ?? 0.45);
  return { mesh, outline, setFist };
}

export function skinShade(spec) {
  const c = col(spec.body?.skin || '#f3cfb3');
  return spec.body?.skinShade ? col(spec.body.skinShade) : c.clone().multiplyScalar(0.84).lerp(new THREE.Color('#d0707e'), 0.22);
}

// ---------------------------------------------------------------- the body shader
const BODY_FRAG = /* glsl */`
  uniform vec3 uLight, uLightCol, uAmbient, uRimCol, uFogCol, uInk;
  uniform float uRim, uFogNear, uFogFar;
  uniform vec3 cSkin, sSkin, cTop, cPants, cShoes, cGloves, cAccent, cCuff, cBelt, cZip, cWrap, cPatch, uTint;
  varying vec3 vN; varying vec3 vWN; varying vec3 vView; varying float vDepth;
  varying vec4 vR1; varying vec4 vR2; varying vec4 vR3;
  float on(float f) { float w = max(fwidth(f), 1e-5) * 0.7; return smoothstep(-w, w, f); }
  void main() {
    // pick the garment colour; later layers cover earlier ones
    vec3 c = cSkin; vec3 sh = sSkin; float code = 0.0;
    float pants = on(vR1.y), topm = on(vR1.x), acc = on(vR2.x) * topm, shoes = on(vR1.z), gloves = on(vR1.w);
    float cuff = on(vR2.y), belt = on(vR2.z), zip = on(vR2.w) * topm * (1.0 - acc), wrap = on(vR3.x);
    c = mix(c, cPants, pants);  code += pants * 1.0;
    c = mix(c, cTop, topm);     code += topm * 2.0;
    c = mix(c, cAccent, acc);   code += acc * 4.0;
    c = mix(c, cCuff, cuff);    code += cuff * 8.0;
    c = mix(c, cBelt, belt);    code += belt * 16.0;
    c = mix(c, cZip, zip);      code += zip * 32.0;
    float ov = on(vR3.z), ptc = on(vR3.w) * ov;
    c = mix(c, cPants, ov);     code += ov * 512.0;
    c = mix(c, cPatch, ptc);    code += ptc * 1024.0;
    c = mix(c, cWrap, wrap);    code += wrap * 64.0;
    c = mix(c, cShoes, shoes);  code += shoes * 128.0;
    c = mix(c, cGloves, gloves);code += gloves * 256.0;
    float isSkin = 1.0 - clamp(pants + topm + cuff + belt + wrap + shoes + gloves + ov, 0.0, 1.0);
    vec3 shade = mix(c * uTint, sh, isSkin);
    vec3 deep = shade * mix(vec3(0.82, 0.8, 0.9), vec3(0.9, 0.82, 0.86), isSkin);
    vec3 n = normalize(vWN);
    float d = dot(n, normalize(uLight));
    float aa = max(fwidth(d), 0.002) * 1.2;
    float band = mix(0.05, -0.15, isSkin);
    float lit = smoothstep(band - aa, band + aa, d), dp = smoothstep(-0.6 - aa, -0.6 + aa, d);
    lit *= 1.0 - on(vR3.y) * isSkin;                      // the anime shadow under the chin
    vec3 col = mix(mix(deep, shade, dp), c * uLightCol, lit);
    col += uAmbient * c;
    vec3 vn = normalize(vN);
    float fres = 1.0 - max(dot(vn, normalize(vView)), 0.0);
    float rim = smoothstep(0.62, 0.68, fres) * smoothstep(-0.1, 0.35, d) * uRim;
    col = mix(col, uRimCol * max(c, vec3(0.35)) * 1.6, clamp(rim, 0.0, 1.0) * 0.8);
    // a thin ink seam wherever the garment changes
    float seam = clamp(fwidth(code) * 2.0, 0.0, 1.0);
    col = mix(col, uInk, seam * 0.9);
    col = mix(col, uFogCol, smoothstep(uFogNear, uFogFar, vDepth));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`;

export function bodyMaterial(spec) {
  const O = spec.outfit || {}, top = O.top || {}, bot = O.bottom || {};
  const C = c => ({ value: col(c) });
  const topC = top.color || '#2f3e5c';
  return new THREE.ShaderMaterial({
    uniforms: {
      ...SHARED,
      cSkin: C(spec.body?.skin || '#f3cfb3'), sSkin: { value: skinShade(spec) },
      cTop: C(topC), cPants: C(bot.color || '#3a3a44'), cShoes: C(O.socks || O.shoes || '#1e1e24'), cGloves: C(O.gloves || '#222'),
      cAccent: C(top.accent || topC), cCuff: C(top.cuffs || topC), cBelt: C(bot.belt || (spec.accessories || []).find(a => a.type === 'belt')?.color || '#2a2a30'),
      cZip: C(top.zip === true ? '#e9e4dc' : (top.zip || '#e9e4dc')), cWrap: C(bot.wrap || '#eeeeee'), cPatch: C(bot.patch || '#ffd23a'),
      uTint: { value: new THREE.Vector3(0.74, 0.72, 0.86) },
    },
    vertexShader: SKIN_VERT_BODY, fragmentShader: BODY_FRAG,
  });
}
