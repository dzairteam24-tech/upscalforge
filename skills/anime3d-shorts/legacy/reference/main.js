// char3d: a 3D anime character (VRM, MToon toon shading) driven by CC0 motion clips, cut with the
// approved 9-shot multi-angle edit. Poses step at 12 fps (anime "on twos"); camera and hair physics run at 60 fps.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

const W = 1080, H = 1920, HERO_H = 1.78;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t), easeOut = t => 1 - Math.pow(1 - t, 3);
const back = t => { const c = 2.2; t -= 1; return 1 + (c + 1) * t * t * t + c * t * t; };
function rnd(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- renderer, output canvas ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
const out = document.getElementById('c'), g = out.getContext('2d');
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xc9786a, 45, 230);
const cam = new THREE.PerspectiveCamera(45, W / H, 0.03, 2000);
const SUN = V3(0.75, 0.42, -0.52).normalize();
const sunLight = new THREE.DirectionalLight(0xffe2c0, 2.4); sunLight.position.copy(SUN).multiplyScalar(50); scene.add(sunLight, sunLight.target);
scene.add(new THREE.HemisphereLight(0x8fa0ff, 0x7a4a2a, 1.1));

// ---------- world (toon materials + inked outlines) ----------
const INK = 0x16110f;
const grad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
function inked(geo, mat, k = 1.04) { const grp = new THREE.Group(); const m = new THREE.Mesh(geo, mat); const o = new THREE.Mesh(geo, inkMat); o.scale.setScalar(k); grp.add(o, m); return grp; }

const TAKE = 4.25, LANDT = 5.25;
function rootX(s) {
  if (s < 1.15) return 0; const d = s - 1.15;
  const x = d < 0.4 ? 0.5 * 17.5 * d * d : 1.4 + 7 * (d - 0.4);
  if (s <= LANDT) return x;
  const x0 = 1.4 + 7 * (LANDT - 1.55), e = s - LANDT; return x0 + 7 * (1 - Math.exp(-6 * e)) / 6;
}
const airY = s => (s > TAKE && s < LANDT) ? 4 * 1.4 * (s - TAKE) * (1 - (s - TAKE)) : 0;
const XT = rootX(TAKE) + 3.5, TW = 1.7;

{ // sky dome
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { sun: { value: SUN } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 vD; uniform vec3 sun;
      void main(){ float h = vD.y; vec3 top = vec3(.09,.11,.29), mid = vec3(.43,.17,.38), low = vec3(.96,.43,.25), hor = vec3(1.,.72,.42);
        vec3 c = h > .35 ? mix(mid, top, clamp((h-.35)/.5,0.,1.)) : h > .08 ? mix(low, mid, (h-.08)/.27) : mix(hor, low, clamp(h/.08,0.,1.));
        float sd = max(dot(normalize(vD), sun), 0.); c += vec3(1.,.8,.55) * (pow(sd, 18.) * .6 + smoothstep(.9985,.999,sd) * .8);
        gl_FragColor = vec4(c, 1.); }` });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), m); sky.renderOrder = -1; scene.add(sky);
}
{ // ground with a real trench
  const sand = toon(0xc99d64), dark = toon(0x3a2618), wall = toon(0x5a3b24);
  const a = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), sand); a.rotation.x = -Math.PI / 2;
  // cut: two big planes either side of the trench
  const left = new THREE.Mesh(new THREE.PlaneGeometry(500, 1000), sand); left.rotation.x = -Math.PI / 2; left.position.set(XT - TW - 250, 0, 0);
  const right = left.clone(); right.position.set(XT + TW + 250, 0, 0);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(TW * 2, 1000), dark); floor.rotation.x = -Math.PI / 2; floor.position.set(XT, -1.6, 0);
  const w1 = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1.6), wall); w1.rotation.y = Math.PI / 2; w1.position.set(XT - TW, -0.8, 0);
  const w2 = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1.6), wall); w2.rotation.y = -Math.PI / 2; w2.position.set(XT + TW, -0.8, 0);
  scene.add(left, right, floor, w1, w2);
  const grid = new THREE.GridHelper(200, 100, 0x7a5530, 0x7a5530); grid.material.transparent = true; grid.material.opacity = 0.18; grid.position.set(XT, 0.005, 0); scene.add(grid);
  // sandbags on both lips
  const bagGeo = new THREE.SphereGeometry(1, 10, 6); bagGeo.scale(0.3, 0.13, 0.17);
  const r = rnd(4), bagMat = toon(0xb08c5a), N = 2 * 2 * 40, im = new THREE.InstancedMesh(bagGeo, bagMat, N), io = new THREE.InstancedMesh(bagGeo, inkMat, N);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sx = new THREE.Vector3(); let i = 0;
  for (const x of [XT - TW - 0.2, XT + TW + 0.2]) for (let row = 0; row < 2; row++) for (let k = 0; k < 40; k++) {
    const p = V3(x, 0.12 + row * 0.22, -12 + k * 0.62 + row * 0.31); Q.setFromAxisAngle(V3(0, 1, 0), Math.PI / 2 + (r() - 0.5) * 0.3);
    M.compose(p, Q, Sx.set(1, 1, 1)); im.setMatrixAt(i, M); M.compose(p, Q, Sx.set(1.08, 1.15, 1.12)); io.setMatrixAt(i, M); i++; }
  scene.add(io, im);
}
{ // paper-cut pines, mountains
  const r = rnd(7);
  const trunkG = new THREE.CylinderGeometry(0.1, 0.14, 1, 6), coneG = new THREE.ConeGeometry(1, 1, 7);
  const greens = [toon(0x2f5d3a), toon(0x3b6e43), toon(0x294f35)], brown = toon(0x5b3a24);
  for (let n = 0; n < 80; n++) {
    const side = r() < 0.6 ? -1 : 1, x = -25 + r() * 90, z = side * (side < 0 ? 6 + r() * 26 : 9 + r() * 20), h = 2.6 + r() * 4, gm = greens[Math.floor(r() * 3)];
    if (Math.abs(x - XT) < TW + 1 && Math.abs(z) < 14) continue;
    const t = new THREE.Group(); const tr = inked(trunkG, brown, 1.25); tr.scale.set(1, h * 0.3, 1); tr.position.y = h * 0.15; t.add(tr);
    for (let k = 0; k < 3; k++) { const c = inked(coneG, gm, 1.06); const w = h * (0.34 - k * 0.08); c.scale.set(w, h * 0.42, w); c.position.y = h * (0.22 + k * 0.25) + h * 0.21; c.rotation.y = r() * 3; t.add(c); }
    t.position.set(x, 0, z); scene.add(t);
  }
  const mg = new THREE.ConeGeometry(1, 1, 5), mm = [toon(0x6b4a78), toon(0x82597f), toon(0x5d4470)];
  for (let n = 0; n < 30; n++) { const a = n / 30 * Math.PI * 2 + r() * 0.2, d = 120 + r() * 50, h = 22 + r() * 34;
    const m = new THREE.Mesh(mg, mm[n % 3]); m.material.flatShading = true; m.scale.set(h * (0.9 + r() * 0.7), h, h * (0.9 + r() * 0.7)); m.position.set(25 + Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d); m.rotation.y = r() * 3; scene.add(m); }
}
// soft sprite for dust / smoke
const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const PUFFS = []; for (let i = 0; i < 160; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xe9cfa0, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); PUFFS.push(s); }
const SMOKE = []; for (const [x, z] of [[70, -45], [-25, -60], [45, 55], [5, 70], [95, 20]]) for (let i = 0; i < 7; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0x4a3640, transparent: true, opacity: 0.75 - i * 0.07, depthWrite: false, fog: false })); s.userData = { x, z, i }; scene.add(s); SMOKE.push(s); }

// ---------- character ----------
const loader = new GLTFLoader(); loader.register(p => new VRMLoaderPlugin(p));
const MALE = location.search.includes('hero=male'); let MB = {};
let vrm, charRoot, ual, mixer, CL, UB = {}, REST = {}, hipScale = 1, ualHipRest;
const MAP = { pelvis: 'hips', spine_01: 'spine', spine_02: 'chest', spine_03: 'upperChest', neck_01: 'neck', Head: 'head' };
for (const [s, S] of [['l', 'left'], ['r', 'right']]) {
  Object.assign(MAP, { [`clavicle_${s}`]: `${S}Shoulder`, [`upperarm_${s}`]: `${S}UpperArm`, [`lowerarm_${s}`]: `${S}LowerArm`, [`hand_${s}`]: `${S}Hand`,
    [`thigh_${s}`]: `${S}UpperLeg`, [`calf_${s}`]: `${S}LowerLeg`, [`foot_${s}`]: `${S}Foot`, [`ball_${s}`]: `${S}Toes`,
    [`thumb_01_${s}`]: `${S}ThumbMetacarpal`, [`thumb_02_${s}`]: `${S}ThumbProximal`, [`thumb_03_${s}`]: `${S}ThumbDistal` });
  for (const [f, F] of [['index', 'Index'], ['middle', 'Middle'], ['ring', 'Ring'], ['pinky', 'Little']])
    Object.assign(MAP, { [`${f}_01_${s}`]: `${S}${F}Proximal`, [`${f}_02_${s}`]: `${S}${F}Intermediate`, [`${f}_03_${s}`]: `${S}${F}Distal` });
}
const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
function sample(name, t) { // one CC0 clip at time t -> pose in VRM normalized space
  const clip = CL[name]; mixer.stopAllAction(); const a = mixer.clipAction(clip); a.play(); a.time = clamp(t, 0, clip.duration - 1e-4); a.weight = 1; mixer.update(0);
  ual.scene.updateMatrixWorld(true);
  const pose = { q: {}, p: null };
  for (const n in UB) pose.q[MAP[n]] = UB[n].quaternion.clone().premultiply(REST[n].pW).multiply(REST[n].wInv);
  pose.p = UB.pelvis.getWorldPosition(new THREE.Vector3()).multiplyScalar(hipScale);
  pose.lq = {}; for (const n in UB) pose.lq[n] = UB[n].quaternion.clone(); pose.lp = UB.pelvis.position.clone();
  return pose;
}
const loopT = (name, t) => ((t % CL[name].duration) + CL[name].duration) % CL[name].duration;
function mixPose(a, b, t) { const o = { q: {}, p: a.p.clone().lerp(b.p, t), lq: {}, lp: a.lp.clone().lerp(b.lp, t) }; for (const k in a.q) o.q[k] = a.q[k].clone().slerp(b.q[k], t); for (const k in a.lq) o.lq[k] = a.lq[k].clone().slerp(b.lq[k], t); return o; }
function poseAt(s) {
  const idle = t => sample('Idle_Loop', loopT('Idle_Loop', t)), sprint = t => sample('Sprint_Loop', loopT('Sprint_Loop', t * 1.05));
  if (s < 1.0) return idle(s + 0.4);
  if (s < 1.15) return mixPose(idle(1.4), sprint(0), ease((s - 1) / 0.15));
  if (s < 4.0) return sprint(s - 1.15);
  const JS = CL.Jump_Start.duration, JL = CL.Jump_Land.duration, PC = CL.Punch_Cross.duration;
  if (s < TAKE) return mixPose(sprint(4.0 - 1.15), sample('Jump_Start', JS * 0.35 + (s - 4) / 0.25 * JS * 0.65), ease((s - 4) / 0.12));
  if (s < LANDT) return sample('Jump_Loop', loopT('Jump_Loop', s - TAKE));
  const land = (s - LANDT) * 1.2;
  if (land < JL) return sample('Jump_Land', land);
  const P0 = 6.45, hit = PC * 0.5;
  if (s < P0) return mixPose(sample('Jump_Land', JL), idle(s), ease((s - LANDT - JL / 1.2) / 0.3));
  return sample('Punch_Cross', Math.min((s - P0) * 1.1, hit));
}
let lastS = 0;
function applyPose(pose, s) {
  if (MALE) { for (const n in pose.lq) if (MB[n]) MB[n].quaternion.copy(pose.lq[n]); MB.pelvis.position.copy(pose.lp); return; }
  for (const k in pose.q) { const nb = vrm.humanoid.getNormalizedBoneNode(k); if (nb) nb.quaternion.copy(pose.q[k]); }
  const hips = vrm.humanoid.getNormalizedBoneNode('hips'); hips.position.copy(pose.p);
  const em = vrm.expressionManager;
  em.setValue('blink', s < 0.38 ? 1 : s < 0.45 ? 1 - (s - 0.38) / 0.07 : 0);
  em.setValue('angry', s < 0.45 ? 0.3 : 0.85);
  em.setValue('aa', s > 6.5 && s < 7.6 ? 0.9 : (s > 1.15 && s < 4.3 ? 0.35 : 0));
  const dt = clamp(Math.abs(s - lastS), 1 / 400, 1 / 30); lastS = s; vrm.update(dt);
}
const J = {};
const MJ = { head: 'Head', chest: 'spine_03', hips: 'pelvis', rightHand: 'hand_r', leftFoot: 'foot_l', neck: 'neck_01' };
function readJoints() { if (MALE) { for (const k in MJ) J[k] = MB[MJ[k]].getWorldPosition(new THREE.Vector3()); J.head.y += 0.085; return; } for (const k of ['head', 'chest', 'hips', 'rightHand', 'leftFoot']) J[k] = vrm.humanoid.getRawBoneNode(k).getWorldPosition(new THREE.Vector3()); }

// ---------- signature red scarf (ring + two flying tails), ink outlines ----------
const SCARF_RED = toon(0xc8161f); SCARF_RED.side = THREE.DoubleSide;
const scarfRing = inked(new THREE.TorusGeometry(0.075, 0.035, 8, 20), SCARF_RED, 1.0);
scarfRing.children[0].scale.setScalar(1.12); scene.add(scarfRing);
const TAILS = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), SCARF_RED), o = new THREE.Mesh(new THREE.BufferGeometry(), inkMat); scene.add(o, m); return { m, o }; });
const RING = 8, NPT = 12;
function ribbon(geo, pts, w0, th, grow) {
  const pos = new Float32Array(pts.length * RING * 3), idx = [];
  for (let i = 0; i < pts.length; i++) {
    const t = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize();
    let side = new THREE.Vector3(0, 1, 0).cross(t); if (side.lengthSq() < 1e-4) side.set(0, 0, 1); side.normalize(); const nrm = t.clone().cross(side).normalize();
    const w = w0 * (1 - 0.55 * i / (pts.length - 1)) + grow, h = th + grow;
    for (let k = 0; k < RING; k++) { const a = k / RING * Math.PI * 2, p = pts[i].clone().addScaledVector(side, Math.cos(a) * w).addScaledVector(nrm, Math.sin(a) * h); pos.set([p.x, p.y, p.z], (i * RING + k) * 3); }
  }
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < RING; k++) { const a = i * RING + k, b = i * RING + (k + 1) % RING; idx.push(a, b, a + RING, b, b + RING, a + RING); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere();
}
const speedAt = s => Math.abs(rootX(s + 0.02) - rootX(s - 0.02)) / 0.04;
function updateScarf(s) {
  if (MALE) { scarfRing.visible = false; TAILS.forEach(t => { t.m.visible = t.o.visible = false; }); return; }
  const neck = vrm.humanoid.getRawBoneNode('neck').getWorldPosition(new THREE.Vector3()), chest = J.chest, up = neck.clone().sub(chest).normalize();
  const c = neck.clone().lerp(chest, 0.25); scarfRing.position.copy(c); scarfRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), up);
  const sp = clamp(speedAt(s) / 7 + (airY(s) > 0 ? 0.7 : 0)), wind = 0.6 + 0.5 * sp, droop = lerp(0.85, 0.08, sp);
  TAILS.forEach(({ m, o }, n) => {
    const off = n ? -0.035 : 0.035, pts = [c.clone().add(V3(-0.07, -0.01, off))];
    for (let i = 1; i < NPT; i++) { const a = droop + 0.42 * wind * Math.sin(s * 14 - i * 0.8 + n * 1.7) * (i / NPT);
      const d = V3(-Math.cos(a), -Math.sin(a), 0.28 * Math.sin(s * 8.5 - i * 0.65 + n * 2.3) * (i / NPT) + off * 1.5).normalize();
      pts.push(pts[i - 1].clone().addScaledVector(d, n ? 0.105 : 0.125)); }
    ribbon(m.geometry, pts, 0.07, 0.012, 0); ribbon(o.geometry, pts, 0.07, 0.012, 0.011); o.renderOrder = 0; m.renderOrder = 1;
  });
}
// inked outline for skinned meshes (inverted hull pushed along the skinned normal)
const LOOSE_SH = [];
const looseGLSL = sh => { sh.uniforms.uT = { value: 0 }; LOOSE_SH.push(sh);
  sh.vertexShader = 'uniform float uT; attribute float loose;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * loose * (0.05 + 0.014 * sin(uT * 17.0 + position.y * 22.0));'); };
function inkSkinned(mesh, width) {
  const mat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  mat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <skinning_vertex>', `#include <skinning_vertex>\n transformed += normalize(objectNormal) * ${width.toFixed(4)} * OWV;`).replace('void main() {', (mesh.geometry.attributes.ow ? 'attribute float ow;\n#define OWV ow\n' : '#define OWV 1.0\n') + 'void main() {'); if (mesh.geometry.attributes.loose) looseGLSL(sh); };
  const o = new THREE.SkinnedMesh(mesh.geometry, mat); o.bind(mesh.skeleton, mesh.bindMatrix); o.frustumCulled = false;
  if (mesh.morphTargetInfluences) o.morphTargetInfluences = mesh.morphTargetInfluences;
  mesh.parent.add(o); o.position.copy(mesh.position); o.quaternion.copy(mesh.quaternion); o.scale.copy(mesh.scale);
}

// ---------- the approved cut: 9 shots in 10 s (cameras from char-lab) ----------
const SHOTS = [
  { a: 0.0, b: 1.1, s0: 0.0, rate: 0.9, fx: 'glint', cam: (u, x) => [J.head.clone().add(MALE ? V3(0.95 - 0.15 * u, -0.04, 0.22) : V3(0.62 - 0.12 * u, -0.05, 0.16)), J.head.clone().add(V3(0, 0.0, 0)), 30, -0.07] },
  { a: 1.1, b: 2.1, s0: 0.95, rate: 1.0, cam: (u, x) => [V3(x * 0.6 + 1.4, 0.8, 5.0), V3(x + 1.0, 0.95, 0), 46, 0.03] },
  { a: 2.1, b: 2.9, s0: 1.95, rate: 1.0, cam: (u, x) => [V3(rootX(1.95) + 5.8 + 2.4 * u, 0.2, 0.95), V3(x, 0.8, 0), 56, 0.04] },
  { a: 2.9, b: 3.9, s0: 2.75, rate: 1.0, fx: 'speed', cam: (u, x) => [V3(x + 0.5, 1.2, 2.5), V3(x + 0.1, 1.05, 0), 50, 0.13] },
  { a: 3.9, b: 4.5, s0: 3.75, rate: 0.75, cam: (u, x) => [V3(x - 2.3, 0.75, 0.85), V3(x + 6, 0.45, -0.2), 52, -0.05] },
  { a: 4.5, b: 6.0, s0: 4.2, rate: 0.5, fx: 'focus', cam: (u, x) => [V3(XT + 0.5, 0.14, 1.75), J.chest.clone().add(V3(0, 0.1, 0)), 62, lerp(-0.16, 0.12, ease(u))] },
  { a: 6.0, b: 6.6, s0: 4.95, rate: 0.45, cam: (u, x) => [V3(x - 2.2, 6.6, 3.0), V3(x + 1.2, 0.5, 0), 44, 0] },
  { a: 6.6, b: 7.6, s0: 5.22, rate: 0.8, cam: (u, x) => [V3(rootX(5.25) + 4.0 - 0.5 * u, 0.35, 3.2), V3(rootX(5.25) + 1.3, 0.7, 0.3), 48, -0.04] },
  { a: 7.6, b: 10.0, s0: 6.02, rate: 1.0, fx: 'hero', cam: (u, x) => { const e = ease(u); return [V3(x + lerp(2.4, 1.5, e), lerp(0.35, 0.85, e), lerp(2.6, 1.6, e)), V3(x + 0.35, lerp(1.2, 1.35, e), 0), lerp(46, 38, e), lerp(0.06, -0.03, e)]; } },
];
// explainer cut: same grammar, plus a bullet-time freeze with arrows and on-screen text (no voice)
const EXPL = [
  { a: 0.0, b: 1.2, s0: 0.0, rate: 0.8, fx: 'glint', txt: ['قوة بلا طاقة', 'شرح القدرة'], cam: SHOTS[0].cam },
  { a: 1.2, b: 2.2, s0: 0.95, rate: 1.0, fx: 'meter', cam: SHOTS[1].cam },
  { a: 2.2, b: 3.6, s0: 1.95, rate: 1.0, fx: 'speed meter', txt: ['١ — الجسد وحده', 'لا تقنية ولا طاقة'], cam: SHOTS[3].cam },
  { a: 3.6, b: 5.6, s0: 3.0, rate: 0.0, fx: 'freeze', txt: ['٢ — كيف يتحرك؟', 'لقطة مجمّدة'], cam: (u, x) => { const a = lerp(Math.PI * 0.5, Math.PI * 0.12, ease(u)), r = lerp(3.4, 2.6, ease(u));
    return [V3(x + r * Math.cos(a), lerp(1.3, 0.9, u), r * Math.sin(a)), J.chest.clone(), 44, 0]; } },
  { a: 5.6, b: 6.4, s0: 4.3, rate: 0.5, fx: 'focus', txt: ['٣ — قفزة واحدة', ''], cam: SHOTS[5].cam },
  { a: 6.4, b: 7.2, s0: 5.22, rate: 0.8, cam: SHOTS[7].cam },
  { a: 7.2, b: 10.0, s0: 6.02, rate: 1.0, fx: 'hero', txt: ['٤ — ضربة قبل أن تُرى', ''], cam: SHOTS[8].cam },
];
const AR = '"DejaVu Sans", sans-serif';
const REMAKE = location.search.includes('cut=remake'), EPISODE = REMAKE || location.search.includes('cut=episode');
// ---------- episode cut (about 62 s): an original explainer, on-screen Algerian-darija captions word by word, no voice ----------
const camIdle = (dx, dy, dz, ty, fov, roll = 0) => (u, x) => [V3(x + dx * (1 - 0.08 * u), dy, dz * (1 - 0.08 * u)), V3(x, ty, 0), fov, roll];
const B = (a, b, board, txt) => ({ a, b, board, txt });
const EPI = [
  { a: 0.0, b: 1.5, s0: 0.0, rate: 0.8, fx: 'glint', cam: SHOTS[0].cam },
  { a: 1.5, b: 3.0, s0: 0.2, rate: 0.5, fx: 'meter', cam: camIdle(1.9, 0.3, 1.2, 1.05, 50, 0.05) },
  { a: 3.0, b: 4.8, s0: 2.6, rate: 1.0, fx: 'speed', cam: SHOTS[3].cam },
  { a: 4.8, b: 6.6, s0: 0.2, rate: 0.3, rival: { aura: true }, fx: 'tags', txt: ['عالم جوجوتسو', 'الكل عندو طاقة ملعونة'], cam: (u, x) => [V3(3.4 - 0.4 * u, 1.25, -0.62), V3(0, 1.05, -0.62), 44, 0.03] },
  { a: 6.6, b: 8.2, s0: 0.75, rate: 0.25, rival: { aura: true }, fx: 'tags', cam: (u, x) => [V3(1.5 - 0.15 * u, 1.7, -0.75), V3(0.15, 1.62, -1.25), 34, -0.05] },
  { a: 8.2, b: 10.6, s0: 0.4, rate: 0.3, fx: 'meter', txt: ['توجي', 'الطاقة: صفر'], cam: camIdle(1.25, 1.45, -1.0, 1.4, 40, -0.04) },
  B(10.6, 16.4, 'scale', ['القيد السماوي', 'ياخذ حاجة… ويعطي حاجة']),
  { a: 16.4, b: 18.2, s0: 1.95, rate: 1.0, cam: SHOTS[2].cam },
  { a: 18.2, b: 21.6, s0: 3.0, rate: 0.0, fx: 'freeze', arrows: ['رجلين فولاذ', 'توازن كامل', 'سرعة'], txt: ['جسم فوق البشر', 'بلا ذرة طاقة'], cam: EXPL[3].cam },
  { a: 21.6, b: 24.6, s0: 0.6, rate: 0.18, fx: 'ghosts', cam: camIdle(-2.6, 1.6, 2.6, 1.0, 48, 0.03) },
  B(24.6, 27.6, 'barrier', ['حاجز المدرسة', 'ما كشفوش']),
  { a: 27.6, b: 29.2, s0: 4.2, rate: 0.5, fx: 'focus', cam: SHOTS[5].cam },
  { a: 29.2, b: 30.6, s0: 5.22, rate: 0.8, cam: SHOTS[7].cam },
  { a: 30.6, b: 32.2, s0: 6.02, rate: 1.0, fx: 'hero', rival: { fight: true }, cam: (u, x) => { const e = ease(u), m = rootX(6.7) + 0.4; return [V3(m + 0.3 * e, lerp(0.9, 1.15, e), lerp(3.3, 2.7, e)), V3(m, 1.15, 0), 40, lerp(0.05, -0.03, e)]; } },
  { a: 32.2, b: 33.4, s0: 7.62, rate: 1.0, rival: { fight: true }, fx: 'gojo', cam: (u, x) => [V3(rootX(6.7) + 3.0, 1.0, 3.8), V3(rootX(6.7) + 1.5, 0.45 - 0.1 * u, 0), 44, 0.08] },
  B(33.4, 37.6, 'question', ['فالواقع؟', 'العلم عندو جواب']),
  B(37.6, 45.0, 'limiter', ['الميوستاتين', 'محدّد العضلات']),
  B(45.0, 51.6, 'germany', ['طفل فألمانيا', 'الجين ما يخدمش']),
  B(51.6, 56.6, 'cow', ['البلجيكي الأزرق', 'نفس الجين']),
  { a: 56.6, b: 58.8, s0: 3.75, rate: 0.75, txt: ['توجي', '= جسم بلا محدّد'], cam: SHOTS[4].cam },
  { a: 58.8, b: 62.0, s0: 0.3, rate: 0.25, fx: 'end', cam: camIdle(2.2, 0.35, 1.5, 1.2, 46, 0.04) },
];

// ---- remake cut (78.66 s): the user's own channel video, re-made on our 3D look, with the user's own voice track muxed in after rendering ----
// captions: the user's own words, read from the user's video, two words at a time from the time they appear
const PAIRS = [[0.0, 'كيفاش يجيك'], [0.75, 'جسم قوي'], [1.25, 'بلا ما'], [1.75, 'تروح للصالة'], [2.5, 'في جوجوتسو'], [3.0, 'كايسن كل'], [3.75, 'واحد عندو'], [4.25, 'الطاقة الملعونة'], [5.0, 'باش يقاتل'],
  [5.5, 'بيها اللعنات'], [6.0, 'بصح طوجي'], [6.75, 'ما عندو'], [7.25, 'حتى قطرة'], [7.75, 'منها'], [8.0, 'وهذا ماشي'], [9.0, 'مرض هذا'], [9.75, 'عقد اسمو'], [10.5, 'Heavenly_Restriction'], [11.75, 'الطاقة الملعونة'],
  [12.75, 'تتنحّى كاملة'], [13.5, 'وفي بلاصتها'], [14.0, 'الجسم تاعو'], [14.75, 'تمدّتلو قوة'], [15.5, 'أخرى'], [16.0, 'عضلات سرعة'], [17.25, 'وحواس أقوى'], [18.25, 'من أي'], [18.75, 'واحد'], [19.25, 'وبما أنو'],
  [19.75, 'ما عندو'], [20.25, 'حتى طاقة'], [20.75, 'ملعونة'], [21.25, 'اللعنات والسحرة'], [22.5, 'ما يحسّوش'], [23.0, 'بيه كامل'], [23.75, 'كيما الجن'], [24.5, 'يمشي قدامهم'], [25.25, 'وما يحسّوش'],
  [25.75, 'المدرسة تاع'], [27.0, 'السحرة محمية'], [27.75, 'بحاجز يحسّ'], [28.75, 'بأي واحد'], [29.5, 'يدخل'], [29.75, 'طوجي دخل'], [30.5, 'والحاجز ما'], [31.25, 'حسّ بوالو'], [31.75, 'غوجو كان'],
  [32.25, 'داخل نحّى'], [33.25, 'الفران تاعو'], [33.75, 'وطلّق روحو'], [34.5, 'آلاز'], [35.0, 'وطوجي جاه'], [35.75, 'من التالي'], [36.25, 'وضربو بالسيف'], [37.0, 'هكذا طوجي'], [37.75, 'غلب غوجو'],
  [38.5, 'وهو صغير'], [39.25, 'غوجو اللي'], [39.75, 'ولّى من'], [40.0, 'بعد أقوى'], [41.0, 'واحد في'], [41.5, 'الأنيمي'], [41.75, 'وكيفاش جسم'], [42.5, 'يقوى بلا'], [43.5, 'تمرين'], [44.0, 'في جسمك'],
  [44.75, 'كاين جين'], [46.5, 'يحبس العضلات'], [48.25, 'اسمو الميوستاتين'], [48.75, 'هو كيما'], [49.5, 'الفران يقول'], [50.25, 'للعضلات بركاو'], [51.25, 'ما تزيدوش'], [51.75, 'تكبرو'], [52.25, 'في ألمانيا'],
  [53.0, 'في عام'], [53.25, 'ألفين وربعة'], [56.0, 'تزاد طفل'], [56.75, 'الفران تاعو'], [57.5, 'ما يخدمش'], [58.0, 'العضلات تاعو'], [59.0, 'كانو قد'], [59.5, 'زوج مرات'], [60.0, 'تاع الأطفال'], [60.5, 'اللي في'],
  [60.75, 'عمرو'], [61.25, 'وفي بلجيكا'], [62.0, 'كاين بقر'], [62.75, 'الجين تاعو'], [63.5, 'مكسور حتى'], [64.0, 'هو'], [64.25, 'يجي بعضلات'], [65.5, 'مضاعفة كأنو'], [66.75, 'يدير ليزابدو'], [67.5, 'من نهار'],
  [68.0, 'تزاد'], [68.25, 'يعني طوجي'], [69.5, 'جسم ما'], [70.0, 'عندوش فران'], [71.25, 'وانت لو'], [71.5, 'كان عندك'], [72.0, 'Heavenly_Restriction'], [73.0, 'واش دير'], [73.5, 'بيها'], [74.0, 'أنا نصدم'],
  [74.5, 'للحومة ونعطي'], [76.25, 'طريحة لكامل'], [76.5, 'وانت اكتبلي'], [77.25, 'في التعليقات'], [78.0, '']];
const REM = [
  { a: 0.0, b: 1.25, s0: 0.0, rate: 0.8, fx: 'glint', cam: SHOTS[0].cam },
  { a: 1.25, b: 2.5, s0: 0.2, rate: 0.5, fx: 'meter', cam: camIdle(1.9, 0.3, 1.2, 1.05, 50, 0.05) },
  { a: 2.5, b: 4.25, s0: 0.2, rate: 0.3, rival: { aura: true }, fx: 'tags', txt: ['جوجوتسو كايسن', 'الكل عندو طاقة ملعونة'], cam: (u, x) => [V3(3.4 - 0.4 * u, 1.25, -0.62), V3(0, 1.05, -0.62), 44, 0.03] },
  { a: 4.25, b: 5.0, s0: 0.75, rate: 0.25, rival: { aura: true }, cam: (u, x) => [V3(1.5 - 0.15 * u, 1.7, -0.75), V3(0.15, 1.62, -1.25), 34, -0.05] },
  { a: 5.0, b: 6.0, s0: 0.6, rate: 0.18, fx: 'ghosts', cam: camIdle(-2.6, 1.6, 2.6, 1.0, 48, 0.03) },
  { a: 6.0, b: 8.0, s0: 0.4, rate: 0.3, fx: 'meter', txt: ['طوجي', 'الطاقة: صفر'], cam: camIdle(1.25, 1.45, -1.0, 1.4, 40, -0.04) },
  { a: 8.0, b: 9.75, s0: 0.1, rate: 0.4, cam: camIdle(2.2, 0.35, 1.5, 1.2, 46, 0.04) },
  { a: 9.75, b: 14.0, board: 'scale', ts: 1.36, txt: ['Heavenly Restriction', 'عقد: ياخذ ويعطي'] },
  { a: 14.0, b: 15.5, s0: 2.6, rate: 1.0, fx: 'speed', cam: SHOTS[3].cam },
  { a: 15.5, b: 17.25, s0: 3.0, rate: 0.0, fx: 'freeze', arrows: ['عضلات', 'سرعة', 'حواس'], txt: ['قوة أخرى', 'جسم فوق البشر'], cam: EXPL[3].cam },
  { a: 17.25, b: 19.25, s0: 1.95, rate: 1.0, cam: SHOTS[2].cam },
  { a: 19.25, b: 22.5, s0: 0.6, rate: 0.18, fx: 'ghosts', cam: camIdle(-2.6, 1.6, 2.6, 1.0, 48, 0.03) },
  { a: 22.5, b: 24.5, s0: 0.75, rate: 0.25, rival: { aura: true }, cam: (u, x) => [V3(1.5 - 0.15 * u, 1.7, -0.75), V3(0.15, 1.62, -1.25), 34, -0.05] },
  { a: 24.5, b: 25.75, s0: 1.2, rate: 0.18, fx: 'ghosts', cam: camIdle(2.2, 1.2, -2.2, 1.0, 46, -0.03) },
  { a: 25.75, b: 29.75, board: 'barrier', ts: 0.75, txt: ['مدرسة السحرة', 'محمية بحاجز'] },
  { a: 29.75, b: 31.75, s0: 4.2, rate: 0.5, fx: 'focus', cam: SHOTS[5].cam },
  { a: 31.75, b: 33.25, s0: 0.75, rate: 0.25, rival: { aura: false }, fx: 'gojo', cam: (u, x) => [V3(1.5 - 0.15 * u, 1.7, -0.75), V3(0.15, 1.62, -1.25), 34, -0.05] },
  { a: 33.25, b: 35.0, s0: 0.2, rate: 0.3, rival: { aura: false }, fx: 'gojo', cam: (u, x) => [V3(2.6, 1.0, -1.25), V3(0.15, 1.0, -1.25), 44, 0.04] },
  { a: 35.0, b: 35.75, s0: 3.75, rate: 0.75, fx: 'speed', cam: SHOTS[4].cam },
  { a: 35.75, b: 37.3, s0: 6.02, rate: 1.0, fx: 'hero', rival: { fight: true }, cam: (u, x) => { const e = ease(u), m = rootX(6.7) + 0.4; return [V3(m + 0.3 * e, lerp(0.9, 1.15, e), lerp(3.3, 2.7, e)), V3(m, 1.15, 0), 40, lerp(0.05, -0.03, e)]; } },
  { a: 37.3, b: 39.25, s0: 7.57, rate: 1.0, rival: { fight: true }, fx: 'gojo', cam: (u, x) => [V3(rootX(6.7) + 3.0, 1.0, 3.8), V3(rootX(6.7) + 1.5, 0.45 - 0.1 * u, 0), 44, 0.08] },
  { a: 39.25, b: 41.75, s0: 0.3, rate: 0.3, rival: { aura: true }, fx: 'tags2', cam: (u, x) => [V3(1.2, 0.7 + 0.2 * u, -0.85), V3(0.15, 1.6, -1.25), 44, 0.06] },
  { a: 41.75, b: 44.0, board: 'question', ts: 1.87, txt: ['بلا تمرين؟', 'العلم عندو جواب'] },
  { a: 44.0, b: 52.0, board: 'limiter', ts: 0.95, txt: ['الميوستاتين', 'الفران تاع العضلات'] },
  { a: 52.0, b: 61.25, board: 'germany', ts: 0.71, txt: ['ألمانيا 2004', 'الفران ما يخدمش'] },
  { a: 61.25, b: 68.25, board: 'cow', ts: 0.71, txt: ['بلجيكا', 'نفس الجين مكسور'] },
  { a: 68.25, b: 71.25, s0: 3.75, rate: 0.75, txt: ['طوجي', '= جسم بلا فران'], cam: SHOTS[4].cam },
  { a: 71.25, b: 74.0, s0: 0.0, rate: 0.8, fx: 'glint', cam: SHOTS[0].cam },
  { a: 74.0, b: 76.5, s0: 6.02, rate: 1.0, fx: 'hero', cam: SHOTS[8].cam },
  { a: 76.5, b: 78.66, s0: 0.3, rate: 0.25, fx: 'end', cam: camIdle(2.2, 0.35, 1.5, 1.2, 46, 0.04) },
];
// what is written on screen, word by word: [from, to, words]
const SCRIPT = [
  [0.2, 4.7, 'تخيّل تتزاد بلا حتى ذرة طاقة… وتولي من أخطر الناس فالعالم'],
  [4.9, 10.5, 'فعالم جوجوتسو كايزن، كامل المشعوذين عندهم طاقة ملعونة… غير واحد: توجي. الطاقة تاعو صفر'],
  [10.7, 16.3, 'هذا اسمو القيد السماوي: قيد يتولد معاك، ياخذ منك حاجة ويعطيك حاجة'],
  [16.5, 21.5, 'خذا منو الطاقة كاملة… وعطاه جسم وحواس فوق البشر'],
  [21.7, 27.5, 'والغريب؟ اللعنات ما يحسوش بيه، وحتى حاجز المدرسة ما كشفوش'],
  [27.7, 33.3, 'دخل كي الشبح… وطيّح غوجو وهو صغير'],
  [33.5, 37.5, 'بصح… كاين حاجة كيما هكا فالواقع؟ إيه، كاينة'],
  [37.7, 44.9, 'فجسمنا كاين جين اسمو الميوستاتين، يخدم كي المحدّد: يقول للعضلات حبسي، ما تكبريش بزاف'],
  [45.1, 51.5, 'فـ2004، أطباء فألمانيا لقاو طفل الجين هذا عندو ما يخدمش… وعضلاتو قريب ضعف العادي'],
  [51.7, 56.5, 'ونفس الشي فبقر البلجيكي الأزرق: سماوهم أصحاب العضلات المزدوجة'],
  [56.7, 58.7, 'يعني توجي… جسم بلا محدّد'],
  [58.9, 61.9, 'وانت، شكون تحب نشرحو من بعد؟'],
];
const WORDS = []; // {w, a, b, line}
if (REMAKE) { PAIRS.forEach(([a, text], i) => { if (!text) return; const b = PAIRS[i + 1][0], ws = text.split(' '), tot = ws.reduce((n, w) => n + w.length + 2, 0); let t = a;
  for (const w of ws) { const d = (b - a) * (w.length + 2) / tot; WORDS.push({ w: w.replace('_', ' '), a: t, b: t + d, line: i }); t += d; } }); }
else { g.font = `bold 84px ${AR}`; let line = 0;
  for (const [a, b, text] of SCRIPT) { const ws = text.split(' '), tot = ws.reduce((n, w) => n + w.length + 2, 0); let t = a, cur = [], cw = 0;
    for (const w of ws) { const d = (b - a) * (w.length + 2) / tot, ww = g.measureText(w + ' ').width;
      if (cur.length && (cur.length >= 3 || cw + ww > 900)) { line++; cur = []; cw = 0; }
      cur.push(w); cw += ww; WORDS.push({ w, a: t, b: t + d, line }); t += d; }
    line++; } }
function captions(f, low) {
  const i = WORDS.findIndex(x => f >= x.a && f < x.b + 0.12); if (i < 0) return; const cur = WORDS[i], ln = WORDS.filter(x => x.line === cur.line);
  const y = H * (low ? 0.905 : 0.735); g.save(); g.font = `bold 84px ${AR}`; g.textBaseline = 'middle'; g.direction = 'rtl'; g.textAlign = 'right'; g.lineJoin = 'round';
  const ws = ln.map(x => g.measureText(x.w).width), gap = 26, tw = ws.reduce((p, q) => p + q, 0) + gap * (ln.length - 1); let xr = W / 2 + tw / 2;
  ln.forEach((x, k) => { const on = x === cur, k2 = on ? back(clamp((f - x.a) / 0.12)) : 1, sc = on ? lerp(0.85, 1.08, k2) : 1, shown = f >= x.a;
    g.save(); g.translate(xr - ws[k] / 2, y); g.scale(sc, sc); g.globalAlpha = shown ? 1 : 0.35; g.textAlign = 'center';
    g.strokeStyle = '#0d0a08'; g.lineWidth = 18; g.strokeText(x.w, 0, 0); g.fillStyle = on ? '#ffd23a' : '#ffffff'; g.fillText(x.w, 0, 0); g.restore(); xr -= ws[k] + gap; });
  g.restore();
}
// ---- 2D board kit (ink on paper) ----
const INKC = '#16110f', PAPER = '#efe2c4', RED = '#c8202b', BLUE = '#3f8cff';
const pop = (t, d, len = 0.25) => back(clamp((t - d) / len));
function paperBG(f, dark) {
  g.fillStyle = dark ? '#15101a' : PAPER; g.fillRect(0, 0, W, H);
  g.fillStyle = dark ? 'rgba(120,90,200,.10)' : 'rgba(22,17,15,.07)'; for (let y = 0; y < H; y += 26) for (let x = (y / 26 % 2) * 13; x < W; x += 26) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); }
  const r = rnd(Math.floor(f * 6) + 3); g.strokeStyle = dark ? 'rgba(255,255,255,.05)' : 'rgba(22,17,15,.06)'; g.lineWidth = 3;
  for (let i = 0; i < 14; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y - 120); g.stroke(); }
}
function seg(x1, y1, x2, y2, w, col) { g.lineCap = 'round'; g.strokeStyle = INKC; g.lineWidth = w + 12; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function blob(x, y, r, col) { g.fillStyle = INKC; g.beginPath(); g.arc(x, y, r + 6, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
// a standing figure, feet at (x,y); m = muscle (limb thickness), flex = arms up
function fig(x, y, s, col, m = 1, flex = 0, hair) {
  const h = 300 * s, hip = y - h * 0.47, sh = y - h * 0.8, lw = 30 * s * m;
  seg(x - 22 * s, hip, x - 34 * s, y, lw, col); seg(x + 22 * s, hip, x + 34 * s, y, lw, col);
  for (const k of [-1, 1]) { const ex = x + k * (60 * s + 18 * s * m), ey = sh + lerp(70, -10, flex) * s, hx = x + k * lerp(64, 120, flex) * s * (1 + 0.2 * m), hy = sh + lerp(140, -40, flex) * s;
    seg(x + k * 40 * s * m, sh, ex, ey, lw * 0.92, col); seg(ex, ey, hx, hy, lw * 0.85, col); }
  g.fillStyle = INKC; g.beginPath(); g.roundRect(x - (48 * m + 6) * s, sh - 14 * s, (96 * m + 12) * s, hip - sh + 30 * s, 26 * s); g.fill();
  g.fillStyle = col; g.beginPath(); g.roundRect(x - 48 * m * s, sh - 8 * s, 96 * m * s, hip - sh + 18 * s, 22 * s); g.fill();
  blob(x, sh - 52 * s, 38 * s, col);
  if (hair) { g.fillStyle = hair; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 9; i++) { const a = Math.PI * (1.05 + i / 9 * 0.9), rr = (i % 2 ? 62 : 44) * s; g.lineTo(x + Math.cos(a) * rr, sh - 58 * s + Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); }
}
function aura(x, y, s, f, col, k = 1) { const h = 300 * s; g.save(); g.globalAlpha = 0.55 * k; g.fillStyle = col; g.beginPath();
  for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, n = 1 + 0.18 * Math.sin(a * 7 + f * 14) + 0.1 * Math.sin(a * 13 - f * 22), up = Math.sin(a) < 0 ? 1.35 : 1;
    g.lineTo(x + Math.cos(a) * 120 * s * n, y - h * 0.5 + Math.sin(a) * h * 0.62 * n * up); } g.closePath(); g.fill(); g.restore(); }
function tag(x, y, text, bg = INKC, fg = '#ffd34d', size = 52, rot = -0.04) { g.save(); g.translate(x, y); g.rotate(rot); g.font = `bold ${size}px ${AR}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  const w = g.measureText(text).width + 44; g.fillStyle = bg; g.fillRect(-w / 2, -size * 0.85, w, size * 1.7); g.fillStyle = fg; g.fillText(text, 0, 2); g.restore(); }
function stamp(x, y, text, k, size = 96) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(-0.16); const sc = lerp(2.2, 1, clamp(k)); g.scale(sc, sc); g.globalAlpha = clamp(k * 2);
  g.font = `bold ${size}px ${AR}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; const w = g.measureText(text).width + 60;
  g.strokeStyle = RED; g.lineWidth = 10; g.strokeRect(-w / 2, -size * 0.8, w, size * 1.6); g.fillStyle = RED; g.fillText(text, 0, 4); g.restore(); }
function bigNum(x, y, text, k, col = RED, size = 220) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.font = `900 ${size}px "Inter Display", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = INKC; g.lineWidth = 22; g.strokeText(text, 0, 0); g.fillStyle = col; g.fillText(text, 0, 0); g.restore(); }
function dna(cx, cy, hgt, f, w = 120, alpha = 1) { g.save(); g.globalAlpha = alpha; const n = 26;
  for (let i = 0; i < n; i++) { const y = cy - hgt / 2 + i / (n - 1) * hgt, ph = i * 0.55 + f * 3, a = Math.sin(ph) * w, b = -a, z = Math.cos(ph);
    g.strokeStyle = 'rgba(22,17,15,.6)'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + a, y); g.lineTo(cx + b, y); g.stroke();
    blob(cx + a, y, 13 + 4 * z, z > 0 ? BLUE : '#7fb2ff'); blob(cx + b, y, 13 - 4 * z, z > 0 ? '#ff9a3c' : RED); } g.restore(); }
function gauge(cx, cy, r, val, limit, f, broken) {
  g.save(); g.lineCap = 'butt';
  g.strokeStyle = INKC; g.lineWidth = 70; g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.stroke();
  g.strokeStyle = '#f7efdc'; g.lineWidth = 54; g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.stroke();
  g.strokeStyle = '#ff6b4a'; g.beginPath(); g.arc(cx, cy, r, Math.PI * (1 + 0.8), 0); g.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 + i / 10); g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r - 27), cy + Math.sin(a) * (r - 27)); g.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); g.stroke(); }
  if (limit != null) { const a = Math.PI * (1 + limit), dx = Math.cos(a), dy = Math.sin(a);
    if (!broken) seg(cx + dx * (r - 70), cy + dy * (r - 70), cx + dx * (r + 70), cy + dy * (r + 70), 26, RED);
    else { seg(cx + dx * (r - 70), cy + dy * (r - 70), cx + dx * (r - 10), cy + dy * (r - 10) + 30, 26, RED); seg(cx + dx * (r + 20) - 40, cy + dy * (r + 20) + 60, cx + dx * (r + 80) - 70, cy + dy * (r + 80) + 90, 26, RED); } }
  const a = Math.PI * (1 + val); seg(cx, cy, cx + Math.cos(a) * (r - 40), cy + Math.sin(a) * (r - 40), 16, '#ffd34d'); blob(cx, cy, 30, INKC);
  g.restore();
}
function flag(x, y, w, h, cols, vertical, f) { g.save(); g.fillStyle = INKC; g.fillRect(x - 10, y - 10, 16, h + 260);
  const n = cols.length, N = 24; for (let i = 0; i < n; i++) for (let j = 0; j < N; j++) { const u0 = j / N, u1 = (j + 1) / N, wav = u => Math.sin(u * 6 - f * 7) * 16 * u;
    g.fillStyle = cols[i]; g.beginPath();
    if (vertical) { const ua = i / n, ub = (i + 1) / n; g.moveTo(x + ua * w, y + u0 * h + wav(ua)); g.lineTo(x + ub * w, y + u0 * h + wav(ub)); g.lineTo(x + ub * w, y + u1 * h + wav(ub) + 1); g.lineTo(x + ua * w, y + u1 * h + wav(ua) + 1); }
    else { g.moveTo(x + u0 * w, y + i / n * h + wav(u0)); g.lineTo(x + u1 * w + 1, y + i / n * h + wav(u1)); g.lineTo(x + u1 * w + 1, y + (i + 1) / n * h + wav(u1)); g.lineTo(x + u0 * w, y + (i + 1) / n * h + wav(u0)); }
    g.fill(); }
  g.strokeStyle = INKC; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); for (let j = 0; j <= N; j++) g.lineTo(x + j / N * w, y + Math.sin(j / N * 6 - f * 7) * 16 * (j / N)); g.lineTo(x + w, y + h + Math.sin(6 - f * 7) * 16); for (let j = N; j >= 0; j--) g.lineTo(x + j / N * w, y + h + Math.sin(j / N * 6 - f * 7) * 16 * (j / N)); g.closePath(); g.stroke();
  g.restore(); }
function cow(x, y, s, f, m) { // stylised cow, (x,y) = ground under its middle, m = muscle bulge
  g.save(); g.translate(x, y); g.scale(s, s); const bob = Math.sin(f * 5) * 4;
  for (const lx of [-150, -95, 95, 150]) seg(lx, -150, lx + (lx > 0 ? 6 : -6), 0, 40 * m, '#dfe6f0');
  g.fillStyle = INKC; g.beginPath(); g.ellipse(0, -210 + bob, 230 * (0.9 + 0.1 * m) + 8, 105 * m + 8, 0, 0, 7); g.fill();
  g.fillStyle = '#dfe6f0'; g.beginPath(); g.ellipse(0, -210 + bob, 230 * (0.9 + 0.1 * m), 105 * m, 0, 0, 7); g.fill();
  g.fillStyle = '#5b6b86'; for (const [sx, sy, sr] of [[-90, -240, 46], [40, -190, 38], [120, -250, 30], [-20, -170, 26]]) { g.beginPath(); g.ellipse(sx, sy + bob, sr * 1.3, sr, 0.3, 0, 7); g.fill(); }
  g.strokeStyle = INKC; g.lineWidth = 8; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * 120, -220 + bob, 70 * m, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); } // muscle lines
  g.translate(250, -250 + bob); g.fillStyle = INKC; g.beginPath(); g.ellipse(0, 0, 78, 62, 0.3, 0, 7); g.fill(); g.fillStyle = '#dfe6f0'; g.beginPath(); g.ellipse(0, 0, 70, 54, 0.3, 0, 7); g.fill();
  g.fillStyle = '#f2b8a8'; g.beginPath(); g.ellipse(40, 22, 36, 26, 0.3, 0, 7); g.fill(); blob(-12, -12, 9, INKC);
  g.strokeStyle = INKC; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, -48); g.quadraticCurveTo(-30, -100, 10, -110); g.stroke();
  g.restore(); }
function ghost(x, y, s, f, k, look) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(s * k, s * k); g.rotate(Math.sin(f * 1.7 + x) * 0.12);
  // a cursed spirit: a torn smoke wisp with one big eye and a jagged mouth
  const body = (w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, -120 - w);
    for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + i / 20 * Math.PI * 2, tail = Math.max(0, Math.sin(a)), r = (58 + w) * (1 + 0.12 * Math.sin(i * 2.7 + f * 8));
      g.lineTo(Math.cos(a) * r * (1 - 0.55 * tail) + Math.sin(f * 4 + i) * 10 * tail, Math.sin(a) * r * 0.9 - 30 + tail * (90 + 30 * Math.sin(f * 6 + i))); } g.closePath(); g.fill(); };
  g.globalAlpha = 0.92; body(8, INKC); body(0, '#5b2a8c');
  g.fillStyle = 'rgba(200,120,255,.35)'; g.beginPath(); g.ellipse(-14, -70, 22, 34, -0.3, 0, 7); g.fill();
  blob(0, -48, 24, '#f6f0d8'); blob(look * 10, -46, 10, '#d1141f'); blob(look * 10, -46, 4, INKC);
  g.fillStyle = INKC; g.beginPath(); g.moveTo(-28, 2); for (let i = 0; i <= 6; i++) g.lineTo(-28 + i * 9.3, i % 2 ? 16 : 4); g.lineTo(28, 2); g.lineTo(26, 22); g.lineTo(-26, 22); g.closePath(); g.fill();
  g.font = `bold 70px "Inter Display", sans-serif`; g.fillStyle = '#ffd34d'; g.strokeStyle = INKC; g.lineWidth = 10; g.textAlign = 'center'; const q = Math.floor(f * 3) % 2 ? '?' : '??'; g.strokeText(q, 70, -120); g.fillText(q, 70, -120);
  g.restore(); }
const BOARDS = {
  crowd(t, f, d) { paperBG(f);
    const xs = [150, 345, 540, 735, 930], ys = [1390, 1330, 1400, 1330, 1390];
    xs.forEach((x, i) => { const k = pop(t, 0.15 + i * 0.12); if (k <= 0) return; g.save(); g.translate(x, ys[i]); g.scale(k, k); g.translate(-x, -ys[i]);
      if (i !== 2) { aura(x, ys[i], 0.95, f + i, BLUE, clamp((t - 0.6) / 0.3)); fig(x, ys[i], 0.95, '#d8d0c0'); } g.restore(); });
    const kT = pop(t, 1.6, 0.3); if (kT > 0) { g.save(); g.translate(540, 1400); g.scale(kT, kT); g.translate(-540, -1400); fig(540, 1400, 1.1, '#2a2a30', 1.25, 0, '#111'); g.restore();
      bigNum(540, 860, '0', pop(t, 2.2), RED, 260); tag(540, 1480, 'توجي', INKC, '#ffd34d', 60);
      if (t > 1.7 && t < 2.0) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 0, W, H); } } },
  scale(t, f, d) { paperBG(f); const cx = 540, cy = 980, tilt = lerp(0, 0.32, ease(clamp((t - 2.2) / 1.0))) + Math.sin(f * 3) * 0.015;
    seg(cx, cy, cx, 1500, 30, '#8a6a4a'); seg(cx - 160, 1500, cx + 160, 1500, 30, '#8a6a4a');
    const L = 360, lx = cx - Math.cos(tilt) * L, ly = cy - Math.sin(tilt) * L, rx = cx + Math.cos(tilt) * L, ry = cy + Math.sin(tilt) * L;
    seg(lx, ly, rx, ry, 26, '#b38a5c'); blob(cx, cy, 26, '#b38a5c');
    for (const [px, py] of [[lx, ly], [rx, ry]]) { seg(px, py, px - 90, py + 220, 6, INKC); seg(px, py, px + 90, py + 220, 6, INKC);
      g.fillStyle = INKC; g.beginPath(); g.ellipse(px, py + 225, 130, 34, 0, 0, Math.PI); g.fill(); }
    const kL = pop(t, 0.4); if (kL > 0) { g.save(); g.translate(lx, ly + 150); g.scale(kL, kL); aura(0, 60, 0.45, f, BLUE, 1); tag(0, -10, 'طاقة', INKC, '#9cc4ff', 46);
      if (t > 1.6) { const k = clamp((t - 1.6) / 0.2); g.strokeStyle = RED; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(-90, -90); g.lineTo(-90 + 180 * k, -90 + 180 * k); g.moveTo(90, -90); g.lineTo(90 - 180 * k, -90 + 180 * k); g.stroke(); } g.restore(); }
    const kR = pop(t, 2.2); if (kR > 0) { g.save(); g.translate(rx, ry + 222); g.scale(kR, kR); fig(0, 0, 0.62, '#2a2a30', 1.5, 1, '#111'); g.restore();
      tag(rx, ry + 290, 'جسم + حواس', RED, '#fff', 44, 0.05); } },
  barrier(t, f, d) { paperBG(f); const cx = 540, cy = 1450, R = 430;
    g.fillStyle = '#c9b48f'; g.fillRect(0, cy, W, H - cy);
    g.fillStyle = INKC; g.fillRect(cx - 230, cy - 240, 460, 240); g.fillStyle = '#d9c7a4'; g.fillRect(cx - 220, cy - 230, 440, 230);
    g.fillStyle = INKC; g.beginPath(); g.moveTo(cx - 270, cy - 230); g.lineTo(cx, cy - 360); g.lineTo(cx + 270, cy - 230); g.closePath(); g.fill();
    for (let i = 0; i < 4; i++) { g.fillStyle = INKC; g.fillRect(cx - 190 + i * 100, cy - 190, 60, 70); g.fillStyle = '#7aa6d8'; g.fillRect(cx - 184 + i * 100, cy - 184, 48, 58); }
    g.save(); g.globalAlpha = 0.25 + 0.05 * Math.sin(f * 6); g.fillStyle = '#5ad1ff'; g.beginPath(); g.arc(cx, cy, R, Math.PI, 0); g.fill(); g.globalAlpha = 0.8; g.strokeStyle = '#1b6f9a'; g.lineWidth = 10; g.stroke();
    g.globalAlpha = 0.3; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.arc(cx, cy, R, Math.PI + i * 0.39, Math.PI + i * 0.39 + 0.01); g.lineTo(cx, cy); g.stroke(); } g.restore();
    const ax = cx, ay = cy - R - 60; blob(ax, ay, 46, t > 0.4 ? '#46c46a' : '#888'); tag(ax + 210, ay, 'إنذار: لا شيء', INKC, '#7cff9a', 40);
    const px = lerp(-80, 860, ease(clamp((t - 0.3) / 2.0))); fig(px, cy + 120, 0.8, '#2a2a30', 1.25, 0, '#111');
    stamp(540, 520, 'ما كشفوش', pop(t, 2.1, 0.2)); },
  gojo(t, f, d) { const k = clamp(t / 0.5), fall = easeOut(k);
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fd8ff'); gr.addColorStop(1, '#eaf6ff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    focusLines(f, 540, 1000, 330, 0.55);
    g.save(); g.translate(560 + 120 * fall, 1560); g.rotate(-0.55 * fall); fig(0, 0, 1.9, '#0b0b10', 1.1, 0, '#ffffff'); g.restore();
    g.strokeStyle = RED; g.lineWidth = 14 * (1 - k) + 4; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.moveTo(560 + Math.cos(a) * 80, 1150 + Math.sin(a) * 80); g.lineTo(560 + Math.cos(a) * (140 + 360 * fall), 1150 + Math.sin(a) * (140 + 360 * fall)); } g.stroke();
    tag(540, 520, 'غوجو (صغير)', INKC, '#ffffff', 72); if (t < 0.06) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; } },
  question(t, f, d) { paperBG(f); dna(540, 1150, 900, f, 150, clamp((t - 1.2) / 0.5));
    const k = pop(t, 0.2, 0.3), up = ease(clamp((t - 1.2) / 0.6)); bigNum(540, lerp(1050, 600, up), '?', k * lerp(1, 0.6, up), '#ffd34d', 520);
    stamp(540, 1680, 'إيه، كاينة', pop(t, 2.8, 0.2), 80); },
  limiter(t, f, d) { paperBG(f); dna(170, 950, 520, f, 60, 0.9); tag(170, 1260, 'جين', INKC, '#9cc4ff', 42);
    const up = clamp((t - 1.4) / 1.4), hit = t > 2.8; let val = lerp(0.05, 0.58, ease(up)); if (hit) val = 0.58 - 0.05 * Math.exp(-(t - 2.8) * 5) * Math.abs(Math.sin((t - 2.8) * 30));
    const sh = hit && t < 3.3 ? Math.sin(t * 90) * 10 * (3.3 - t) : 0; g.save(); g.translate(sh, 0); gauge(600, 1250, 330, val, 0.6, f, false); g.restore();
    tag(600, 1340, 'العضلات', INKC, '#fff', 50); const k = pop(t, 0.8); if (k > 0) { g.save(); g.translate(820, 830); g.scale(k, k); tag(0, 0, 'ميوستاتين = حد', RED, '#fff', 50, 0.06); g.restore(); }
    if (t > 4.6) stamp(600, 1630, 'حبسي!', pop(t, 4.6, 0.2), 80); },
  germany(t, f, d) { paperBG(f); flag(110, 360, 430, 260, ['#111', '#dd0000', '#ffce00'], false, f); bigNum(800, 470, '2004', pop(t, 0.3), '#ffd34d', 170);
    const k1 = pop(t, 1.0), k2 = pop(t, 2.2, 0.35);
    if (k1 > 0) { g.save(); g.translate(300, 1500); g.scale(k1, k1); fig(0, 0, 0.95, '#d8d0c0', 0.85); g.restore(); tag(300, 1600, 'عادي', INKC, '#fff', 46); }
    if (k2 > 0) { g.save(); g.translate(770, 1500); g.scale(k2, k2); fig(0, 0, 0.95, '#e0a77a', 1.75, 1); g.restore(); tag(770, 1600, 'الطفل', RED, '#fff', 46);
      bigNum(770, 940, '×2', pop(t, 3.4), RED, 190); }
    if (t > 4.2) { g.save(); g.translate(300, 920); g.scale(0.4, 0.4); gauge(0, 0, 330, 0.95, 0.6, f, true); g.restore(); } },
  cow(t, f, d) { paperBG(f); flag(110, 330, 330, 240, ['#111', '#fdda24', '#ef3340'], true, f);
    const k = pop(t, 0.3, 0.35); if (k > 0) { g.save(); g.translate(560, 1400); g.scale(k, k); cow(0, 0, 1.45, f, lerp(1, 1.35, ease(clamp((t - 1.2) / 1.0)))); g.restore(); }
    tag(540, 1550, 'البلجيكي الأزرق', INKC, '#9cc4ff', 60); stamp(700, 700, 'عضلات مزدوجة', pop(t, 2.4, 0.2), 70); },
};
function ghostsOverlay(f, sh) { const t = f - sh.a, c = scr(J.chest); if (!c) return;
  [[-330, -420, 1.1, 0.2], [300, -360, 0.95, 0.5], [-260, 260, 0.9, 0.8], [330, 300, 1.05, 1.1]].forEach(([dx, dy, s, d], i) => ghost(c.x + dx + Math.sin(f * 2 + i) * 20, c.y + dy + Math.cos(f * 2.3 + i) * 16, s, f + i, pop(t, d), Math.sin(f * 4 + i * 2)));
  const k = clamp((t - 1.4) / 0.3); if (k > 0) { g.save(); g.globalAlpha = k; g.strokeStyle = '#7cff9a'; g.lineWidth = 6; g.setLineDash([24, 18]); g.beginPath(); g.arc(c.x, c.y, 220 + 30 * Math.sin(f * 6), 0, 7); g.stroke(); g.restore();
    tag(c.x, c.y + 330, 'رادار الطاقة: فارغ', INKC, '#7cff9a', 44); } }
const CUT = REMAKE ? REM : EPISODE ? EPI : location.search.includes('cut=explain') ? EXPL : SHOTS;
const DUR = CUT[CUT.length - 1].b; window.DUR = DUR;
const filmAll = sv => { const o = []; for (const x of CUT) if (x.rate > 0) { const f = x.a + (sv - x.s0) / x.rate; if (f >= x.a && f < x.b) o.push(f); } return o; };
const IMPACTS = filmAll(LANDT), PUNCHES = filmAll(6.45 + 0.25 / 1.1);
const BANNER = REMAKE ? { t: 76.6, text: 'اكتبلي في التعليقات', font: `bold 120px ${AR}` } : EPISODE ? { t: 59.3, text: 'كتبلنا فالتعليقات', font: `bold 120px ${AR}` } : CUT === EXPL ? { t: 8.6, text: 'قوة خالصة', font: `bold 150px ${AR}` } : { t: 8.35, text: 'LEAP.', font: '900 230px "Inter Display", Inter, sans-serif' };
function paperText(f, sh) {
  if (!sh.txt) return; const t = f - sh.a, k = back(clamp(t / 0.25)), [big, small] = sh.txt;
  g.save(); g.translate(W / 2, H * 0.115); g.rotate(-0.025); g.scale(lerp(0.6, 1, k), lerp(0.6, 1, k)); g.globalAlpha = clamp(t / 0.08);
  g.fillStyle = '#f3e6c8'; g.strokeStyle = '#16110f'; g.lineWidth = 7; g.beginPath(); g.moveTo(-470, -95); g.lineTo(465, -88); g.lineTo(478, small ? 120 : 70); g.lineTo(-462, small ? 128 : 78); g.closePath(); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#16110f'; g.font = `bold 92px ${AR}`; const bw = g.measureText(big).width; if (bw > 860) g.font = `bold ${Math.floor(92 * 860 / bw)}px ${AR}`; g.fillText(big, 0, -14);
  if (small) { g.fillStyle = '#b3141f'; g.font = `bold 50px ${AR}`; g.fillText(small, 0, 78); }
  g.restore();
}
function meter(f) {
  const x = W - 330, y = H * 0.26; g.save(); g.translate(x + 290, y); g.scale(1.45, 1.45); g.translate(-(x + 290), -y); g.fillStyle = 'rgba(15,12,20,.78)'; g.strokeStyle = '#f3e6c8'; g.lineWidth = 4; g.fillRect(x, y, 290, 120); g.strokeRect(x, y, 290, 120);
  g.fillStyle = '#f3e6c8'; g.font = `bold 40px ${AR}`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText('الطاقة', x + 270, y + 34);
  g.strokeRect(x + 20, y + 70, 250, 30); const on = Math.floor(f * 4) % 2 === 0;
  g.fillStyle = on ? '#ff3b30' : '#7a1a14'; g.font = 'bold 44px "Inter Display", sans-serif'; g.textAlign = 'left'; g.fillText('0%', x + 22, y + 34); g.restore();
}
function arrowTo(ax, ay, bx, by, label, alpha) {
  g.save(); g.globalAlpha = alpha; g.lineCap = 'round';
  for (const [c, w] of [['#16110f', 16], ['#fffaf0', 8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    const a = Math.atan2(by - ay, bx - ax); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - 40 * Math.cos(a - 0.5), by - 40 * Math.sin(a - 0.5)); g.moveTo(bx, by); g.lineTo(bx - 40 * Math.cos(a + 0.5), by - 40 * Math.sin(a + 0.5)); g.stroke(); }
  g.font = `bold 46px ${AR}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(label).width + 40, lx = clamp(ax, tw / 2 + 20, W - tw / 2 - 20), ly = ay;
  g.fillStyle = '#16110f'; g.fillRect(lx - tw / 2, ly - 38, tw, 76); g.fillStyle = '#ffd34d'; g.fillText(label, lx, ly + 2); g.restore();
}
function freezeOverlay(f, sh) {
  const t = f - sh.a;
  g.save(); g.strokeStyle = 'rgba(220,240,255,.12)'; g.lineWidth = 2; for (let x = 0; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.restore();
  const foot = scr(J.leftFoot), hip = scr(J.hips), head = scr(J.head), hand = scr(J.rightHand);
  if (foot) arrowTo(foot.x + 220, foot.y - 230, foot.x + 10, foot.y - 10, (sh.arrows || [])[0] || 'دفع القدم', clamp((t - 0.2) / 0.2));
  if (hip && head) arrowTo(hip.x - 200, hip.y - 260, head.x + (head.x - hip.x) * 0.3, head.y + (head.y - hip.y) * 0.3, (sh.arrows || [])[1] || 'الوزن للأمام', clamp((t - 0.7) / 0.2));
  if (hand) arrowTo(hand.x - 140, hand.y + 260, hand.x, hand.y + 20, (sh.arrows || [])[2] || 'الذراع للتوازن', clamp((t - 1.2) / 0.2));
}

// ---------- 2D overlays (from char-lab) ----------
const scr = p => { const v = p.clone().project(cam); return v.z > 1 ? null : { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };
const NOISE = document.createElement('canvas'); NOISE.width = NOISE.height = 512;
{ const c = NOISE.getContext('2d'), d = c.createImageData(512, 512), r = rnd(3); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }
function speedLines(f) { const r = rnd(Math.floor(f * 30) + 11); g.strokeStyle = 'rgba(255,248,235,.7)'; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const y = r() * H, x = r() * W * 1.4 - W * 0.2, L = 150 + r() * 650; g.lineWidth = 2 + r() * 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x - L, y - L * 0.12); g.stroke(); } }
function focusLines(f, cx, cy, inner, alpha) { const r = rnd(Math.floor(f * 20) + 5); g.fillStyle = `rgba(20,12,10,${alpha})`;
  for (let i = 0; i < 90; i++) { const a = r() * Math.PI * 2, w = 0.004 + r() * 0.012, r0 = inner * (0.9 + r() * 0.6), r1 = 2000;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1); g.lineTo(cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1); g.closePath(); g.fill(); } }
function banner(f) {
  const t = f - BANNER.t; if (t < 0) return; const k = back(clamp(t / 0.35)), y = H * 0.87;
  g.save(); g.translate(W / 2, y); g.rotate(-0.07); g.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); g.globalAlpha = clamp(t / 0.08);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-470, -120, 960, 260);
  g.fillStyle = '#f3e6c8'; g.strokeStyle = '#16110f'; g.lineWidth = 8; g.beginPath(); g.moveTo(-500, -140); g.lineTo(490, -128); g.lineTo(505, 118); g.lineTo(-488, 132); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d42a2a'; g.fillRect(-470, 70, 940, 26);
  g.font = BANNER.font; { const bw = g.measureText(BANNER.text).width; if (bw > 900) g.font = BANNER.font.replace(/\d+px/, Math.floor(parseInt(BANNER.font.match(/(\d+)px/)[1]) * 900 / bw) + 'px'); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#16110f'; g.fillText(BANNER.text, 0, -18);
  g.restore(); if (t < 2 / 60) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, 0, W, H); }
}

// ---------- frame ----------
function frame(f) {
  f = clamp(f, 0, DUR - 0.001); const sh = CUT.find(x => f >= x.a && f < x.b) || CUT[CUT.length - 1];
  if (sh.board) { const t = f - sh.a, k = 1 + 0.08 * (1 - easeOut(clamp(t / 0.15))) + 0.02 * t / (sh.b - sh.a);
    g.save(); g.translate(W / 2, H / 2); g.scale(k, k); g.rotate(0.008 * Math.sin(f * 1.3)); g.translate(-W / 2, -H / 2); BOARDS[sh.board](t * (sh.ts || 1), f, sh.b - sh.a); g.restore();
    paperText(f, sh); captions(f, true); return finish(f); }
  const s = sh.s0 + (f - sh.a) * sh.rate, fq = sh.a + Math.floor((f - sh.a) * 12 + 1e-6) / 12, sq = sh.s0 + (fq - sh.a) * sh.rate;
  const x = rootX(s); charRoot.position.set(x, airY(s), 0);
  applyPose(poseAt(sq), s); charRoot.updateMatrixWorld(true); readJoints();
  const u = (f - sh.a) / (sh.b - sh.a); let [pos, tgt, fov, roll] = sh.cam(u, x);
  fov *= 1 - 0.09 * (1 - easeOut(clamp((f - sh.a) / 0.13)));
  const IMPACT = IMPACTS.find(t => f >= t - 0.01 && f < t + 0.6) ?? -9, PUNCH_F = PUNCHES.find(t => f >= t - 0.01 && f < t + 0.6) ?? -9;
  let shake = f >= IMPACT && f < IMPACT + 0.6 ? 0.09 * Math.exp(-(f - IMPACT) * 7) : 0;
  if (f >= PUNCH_F && f < PUNCH_F + 0.5) shake += 0.06 * Math.exp(-(f - PUNCH_F) * 8);
  if ((sh.fx || '').includes('speed')) shake += 0.012;
  if (shake) pos.add(V3(Math.sin(f * 91) * shake, Math.sin(f * 77 + 1) * shake, Math.sin(f * 63 + 2) * shake));
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.rotateZ(roll); cam.fov = fov; cam.updateProjectionMatrix();
  // dust
  let pi = 0; const put = (p, size, op) => { if (pi >= PUFFS.length) return; const sp = PUFFS[pi++]; sp.visible = true; sp.position.copy(p); sp.scale.setScalar(size); sp.material.opacity = op; };
  if (s > 1.15 && s < TAKE + 0.4) for (let k = 0; k < 40; k++) { const sk = 1.15 + (0.25 + 0.5 * k) / 2.6, a = s - sk; if (a < 0 || a > 0.45 || sk > TAKE) continue;
    for (let j = 0; j < 3; j++) put(V3(rootX(sk) + 0.2 - a * 0.6 - j * 0.18, 0.1 + a * 0.5 * (j + 1), (k % 2 ? 0.1 : -0.1) + (j - 1) * 0.12), 0.25 + a * 1.0, 0.6 * (1 - a / 0.45)); }
  if (s >= LANDT) { const a = s - LANDT, rr = rnd(9); for (let j = 0; j < 22; j++) { const ang = j / 22 * Math.PI * 2 + rr() * 0.2, d = (0.4 + 3.2 * (1 - Math.exp(-3.5 * a))) * (0.7 + rr() * 0.5);
    const op = 0.5 * clamp(1 - a / 1.1); if (op > 0) put(V3(rootX(LANDT) + Math.cos(ang) * d, 0.12 + a * 0.4 * rr(), Math.sin(ang) * d * 0.5), 0.3 + a * 0.7, op); } }
  for (; pi < PUFFS.length; pi++) PUFFS[pi].visible = false;
  for (const sm of SMOKE) { const { x: sx, z, i } = sm.userData; sm.position.set(sx + Math.sin(s * 0.6 + i * 0.9) * i * 0.8 + i * 1.2, 2 + i * 4.2, z); sm.scale.setScalar(6 + i * 2.2); }
  updateScarf(s); for (const sh of LOOSE_SH) sh.uniforms.uT.value = s; placeRival(f, sh, s);
  renderer.render(scene, cam);
  const FX = sh.fx || '';
  if (FX.includes('freeze')) g.filter = 'grayscale(1) sepia(.5) hue-rotate(170deg) saturate(1.8) contrast(1.15) brightness(.95)';
  g.drawImage(renderer.domElement, 0, 0); g.filter = 'none';
  // overlays
  if ((sh.fx || '').includes('speed')) speedLines(f);
  if (sh.fx === 'focus') { const c = scr(J.chest); if (c) focusLines(f, c.x, c.y, 520, 0.22); }
  if (f >= PUNCH_F && f < PUNCH_F + 0.45) { const c = scr(J.rightHand); if (c) { const t = (f - PUNCH_F) / 0.45; focusLines(f, c.x, c.y, 260 + 500 * t, 0.45 * (1 - t));
    g.strokeStyle = `rgba(255,250,235,${0.9 * (1 - t)})`; g.lineWidth = 26 * (1 - t) + 4; g.beginPath(); g.ellipse(c.x, c.y, 60 + 520 * easeOut(t), 40 + 360 * easeOut(t), -0.3, 0, 7); g.stroke(); } }
  if (sh.fx === 'hero' && f - sh.a < 0.6) { const c = scr(J.head); if (c) focusLines(f, c.x, c.y, 600, 0.3 * clamp((sh.a + 0.6 - f) / 0.3)); }
  if (sh.fx === 'glint') { const t = s - 0.45; if (t > 0 && t < 0.3) { const E = scr(J.head.clone().add(MALE ? V3(0.1, -0.012, 0.035) : V3(0.08, 0.02, 0.03))); if (E) { const k = Math.sin(t / 0.3 * Math.PI) * 260;
    g.fillStyle = '#fffdf0'; g.beginPath(); g.moveTo(E.x - k, E.y); g.lineTo(E.x, E.y - k * 0.12); g.lineTo(E.x + k, E.y); g.lineTo(E.x, E.y + k * 0.12); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(E.x, E.y - k * 0.6); g.lineTo(E.x + k * 0.08, E.y); g.lineTo(E.x, E.y + k * 0.6); g.lineTo(E.x - k * 0.08, E.y); g.closePath(); g.fill(); } } }
  const inv = (f >= IMPACT && f < IMPACT + 0.06) || (f >= PUNCH_F && f < PUNCH_F + 0.05);
  if (inv) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  else if ((f >= IMPACT + 0.06 && f < IMPACT + 0.12) || (f >= PUNCH_F + 0.05 && f < PUNCH_F + 0.1)) { g.fillStyle = 'rgba(255,240,210,.5)'; g.fillRect(0, 0, W, H); }
  if (FX.includes('meter')) meter(f);
  if (FX.includes('freeze')) freezeOverlay(f, sh);
  if (FX.includes('ghosts')) ghostsOverlay(f, sh);
  if (FX === 'tags' && RB.Head) { const t = f - sh.a, a = scr(J.head.clone().add(V3(0, 0.3, 0))), b = scr(RB.Head.getWorldPosition(new THREE.Vector3()).add(V3(0, 0.4, 0)));
    if (b && t > 0.3) tag(clamp(b.x, 220, W - 220), clamp(b.y, 420, H),  'طاقة ملعونة', '#1b3f9a', '#bfe2ff', 44 * pop(t, 0.3)); if (a && t > 0.8) tag(clamp(a.x, 220, W - 220), clamp(a.y, 420, H), 'توجي: 0', INKC, '#ff5a4a', 50 * pop(t, 0.8)); }
  if (FX === 'tags2' && RB.Head) { const b = scr(RB.Head.getWorldPosition(new THREE.Vector3()).add(V3(0, 0.45, 0))); if (b) tag(clamp(b.x, 300, W - 300), clamp(b.y, 420, H), 'أقوى واحد في الأنيمي', '#1b3f9a', '#bfe2ff', 50); }
  if (FX === 'gojo' && RB.Head) { const b = scr(RB.Head.getWorldPosition(new THREE.Vector3()).add(V3(0, 0.45, 0))); if (b) tag(clamp(b.x, 260, W - 260), clamp(b.y, 380, H), REMAKE && f < 35 ? 'غوجو' : 'غوجو (صغير)', '#f3e6c8', INKC, 64); }
  paperText(f, sh);
  if (EPISODE) captions(f);
  finish(f);
}
function finish(f) {
  banner(f);
  g.globalAlpha = 0.06; const o = rnd(Math.floor(f * 60) + 1); g.drawImage(NOISE, -o() * 512, -o() * 512, W + 1024, H + 1024); g.globalAlpha = 1;
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,5,10,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}

// ---------- load ----------
(async () => {
  if (MALE) return loadMale();
  const [gv, gu] = await Promise.all([loader.loadAsync('models/hero.vrm'), new GLTFLoader().loadAsync('models/ual.glb')]);
  vrm = gv.userData.vrm; VRMUtils.rotateVRM0(vrm);
  vrm.scene.traverse(o => { o.frustumCulled = false; });
  // our outfit: navy jacket top, dark olive shorts (MToon lit + shade colours)
  const TINT = { Hair: [0x7a4a3c, 0x3a1c18], Tops_01_CLOTH: [0x2c4f86, 0x15243f], Bottoms_01_CLOTH: [0x3d3a2c, 0x1f1d15], Shoes_01_CLOTH: [0x7a2a1e, 0x3a120c] };
  vrm.scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { const k = Object.keys(TINT).find(n => m.name.startsWith(n)); if (!k) continue;
    m.color?.setHex(TINT[k][0]); if (m.shadeColorFactor) m.shadeColorFactor.setHex(TINT[k][1]); if (m.map && m.color && k !== 'Hair') m.map = null; m.needsUpdate = true; } });
  vrm.scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (m.parametricRimColorFactor) { m.parametricRimColorFactor.setRGB(1.0, 0.55, 0.3); m.parametricRimFresnelPowerFactor = 3.5; m.parametricRimLiftFactor = 0.05; } } });
  const skinned = []; vrm.scene.traverse(o => { if (o.isSkinnedMesh && ![].concat(o.material).some(m => /FACE|EYE|Face_/.test(m.name))) skinned.push(o); });
  skinned.forEach(o => inkSkinned(o, 0.0055));
  charRoot = new THREE.Group(); charRoot.add(vrm.scene); charRoot.rotation.y = Math.PI / 2; scene.add(charRoot);
  vrm.scene.updateMatrixWorld(true);
  const headY = vrm.humanoid.getNormalizedBoneNode('head').getWorldPosition(new THREE.Vector3()).y;
  vrm.scene.scale.setScalar(HERO_H * 0.93 / headY);
  setupUal(gu);
  hipScale = vrm.humanoid.normalizedRestPose.hips.position[1] / ualHipRest.y;
  window.DEBUG = { hipScale, headY };
  await document.fonts.load('900 100px "Inter Display"');
  window.seek = frame; window.READY = true;
  if (!location.search.includes('render')) { const t0 = performance.now(); (function loop() { frame(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); })(); }
})().catch(e => { window.LOADERR = String(e && e.stack || e); console.error(e); });

function setupUal(gu) {
  ual = gu; mixer = new THREE.AnimationMixer(ual.scene); CL = Object.fromEntries(ual.animations.map(c => [c.name, c]));
  ual.scene.traverse(o => { if (MAP[o.name]) UB[o.name] = o; });
  const a = mixer.clipAction(CL.A_TPose); a.play(); a.time = 0; mixer.update(0); ual.scene.updateMatrixWorld(true);
  for (const n in UB) REST[n] = { wInv: UB[n].getWorldQuaternion(new THREE.Quaternion()).invert(), pW: UB[n].parent.getWorldQuaternion(new THREE.Quaternion()) };
  ualHipRest = UB.pelvis.getWorldPosition(new THREE.Vector3());
}

// short messy black hair, built from inked toon cones and attached to the head bone
function buildHair() {
  const H = MB.Head.getWorldPosition(new THREE.Vector3()), up = V3(0, 1, 0), fw = V3(1, 0, 0), sd = V3(0, 0, 1);
  const c = H.clone().addScaledVector(up, 0.115).addScaledVector(fw, 0.0), R = 0.112, hair = toon(0x1c1c22), r = rnd(21);
  const cap = inked(new THREE.SphereGeometry(R, 24, 14, 0, Math.PI * 2, 0, 1.25), hair, 1.06);
  cap.position.copy(c).addScaledVector(up, 0.012).addScaledVector(fw, -0.012); cap.rotation.z = 0.2; scene.add(cap); MB.Head.attach(cap);
  const cap2 = inked(new THREE.SphereGeometry(R * 1.1, 24, 10, 0, Math.PI * 2, 0, 0.95), hair, 1.06);   // front cap: closes the forehead gap above the fringe
  cap2.position.copy(c).addScaledVector(fw, 0.005); cap2.rotation.z = -0.55; scene.add(cap2); MB.Head.attach(cap2);
  const cone = new THREE.ConeGeometry(1, 1, 5); cone.translate(0, 0.5, 0);
  for (let i = 0; i < 70; i++) {
    const th = r() * 1.35, ph = r() * Math.PI * 2, d = V3(Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
    const n = d.x * 1 > 0.55 ? null : d; if (!n) continue;                                  // keep the face clear
    const dir = n.clone().add(V3(-0.35, -0.2, 0)).normalize(), L = 0.035 + r() * 0.035, w = 0.026 + r() * 0.014;   // short, messy, lying down
    const m = inked(cone, hair, 1.12); m.scale.set(w, L, w);
    m.position.copy(c).addScaledVector(n, R * 0.92); m.quaternion.setFromUnitVectors(up, dir); scene.add(m); MB.Head.attach(m);
  }
  for (const z of [-0.07, -0.05, -0.03, -0.012, 0.012, 0.03, 0.05, 0.07]) {   // fringe parted in the middle, hanging to the brows                                         // a few strands over the forehead
    const m = inked(cone, hair, 1.12); m.scale.set(0.024, 0.05 + Math.abs(Math.sin(z * 90)) * 0.02, 0.02);
    m.position.copy(c).addScaledVector(fw, 0.085).addScaledVector(up, 0.07).addScaledVector(sd, z); m.quaternion.setFromUnitVectors(up, V3(0.3, -1, Math.sign(z) * (0.25 + Math.abs(z) * 4)).normalize()); scene.add(m); MB.Head.attach(m);
  }
}

// scar across the right side of the mouth; a long black staff with a short blade, slung across the back
function buildGear() {
  const H = MB.Head.getWorldPosition(new THREE.Vector3()), up = V3(0, 1, 0);
  const scarM = new THREE.MeshBasicMaterial({ color: 0xe8ab9b });
  const scar = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.003, 0.02, 6), scarM);
  { const o = H.clone().add(V3(0.6, 0.004, 0.03)), rc = new THREE.Raycaster(o, V3(-1, 0, 0), 0, 1); let best = null;   // stick the scar on the skin surface
    charRoot.traverse(m => { if (m.isSkinnedMesh && !/Eye/.test(m.name)) for (const h of rc.intersectObject(m, false)) if (!best || h.distance < best.distance) best = h; });
    scar.position.copy(best ? best.point.add(V3(-0.0008, 0, 0)) : H.clone().add(V3(0.118, 0.012, 0.02))); window.SCARHIT = best ? best.point.toArray() : null; } scar.quaternion.setFromUnitVectors(up, V3(-0.4, 1, -0.25).normalize()); scene.add(scar); MB.Head.attach(scar);   // across the right corner of the mouth
  { const P = MB.pelvis.getWorldPosition(new THREE.Vector3()), navy = toon(0x1c2448);
    const belt = inked(new THREE.TorusGeometry(0.165, 0.028, 8, 28), navy, 1.08); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.78, 1); belt.position.copy(P).add(V3(0, 0.1, 0)); scene.add(belt); MB.pelvis.attach(belt);
    for (const k of [-1, 1]) { const end = inked(new THREE.BoxGeometry(0.012, 0.11, 0.032), navy, 1.1); end.position.copy(P).add(V3(0.165, 0.04, k * 0.03)); end.rotation.x = k * 0.12; scene.add(end); MB.pelvis.attach(end); } }
  const C = MB.spine_03.getWorldPosition(new THREE.Vector3()), staff = new THREE.Group();
  const pole = inked(new THREE.CylinderGeometry(0.017, 0.017, 1.7, 8), toon(0x15151a), 1.25); staff.add(pole);
  const wrap = inked(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8), toon(0xa81e22), 1.2); wrap.position.y = -0.35; staff.add(wrap);
  const bladeG = new THREE.ConeGeometry(0.035, 0.3, 4); bladeG.scale(1, 1, 0.25);
  const blade = inked(bladeG, toon(0xc9d3de), 1.12); blade.position.y = 1.0; staff.add(blade);
  staff.position.copy(C).add(V3(-0.17, 0.02, 0)); staff.quaternion.setFromUnitVectors(up, V3(0, 1, -0.75).normalize()); scene.add(staff); MB.spine_03.attach(staff);
}

// ---------- original male hero (Quaternius CC0 base body, same skeleton as the motion library) ----------
// Look: tall muscular fighter, black tight short-sleeve shirt, loose light-grey trousers, black shoes, black hair, scar at the mouth.
const HERO_PAL = { hair: 0x2a2a30, shoes: [0.06, 0.06, 0.07], pants: [0.72, 0.72, 0.7], shirt: [0.035, 0.035, 0.045], loose: true };
function dressMale(root, P) {
  const meshes = []; root.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
  for (const m of meshes) {
    const old = m.material, name = old.name;
    if (/Hair/.test(name)) { m.material = new THREE.MeshToonMaterial({ color: P.hair, map: old.map, gradientMap: grad }); continue; }
    if (/Eye/.test(name)) { m.material = new THREE.MeshToonMaterial({ map: old.map, gradientMap: grad, color: 0x8fe0a0 }); continue; }
    // body: colour regions by the dominant bone of each vertex
    const bones = m.skeleton.bones.map(x => x.name), si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, col = new Float32Array(si.count * 3), cl = new Float32Array(si.count), ow = new Float32Array(si.count), lo = new Float32Array(si.count);
    for (let i = 0; i < si.count; i++) {
      let best = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } }
      const n = bones[best] || '';
      let c = null;
      if (/^(foot|ball)/.test(n)) c = P.shoes;                               // black shoes
      else if (/^(pelvis|thigh|calf)/.test(n)) c = P.pants;                   // loose light-grey trousers
      else if (/^(spine|clavicle|upperarm)/.test(n) || (P.sleeves && /^lowerarm/.test(n)) || (P.collar && /^neck/.test(n))) c = P.shirt;         // tight black shirt, short sleeves
      if (c) { col.set(c, i * 3); cl[i] = 1; }
      ow[i] = /^(Head|neck)/.test(n) ? 0.15 : 1;
      const y = m.geometry.attributes.position.getY(i);                                 // wide trousers, gathered at the ankle
      lo[i] = !P.loose ? 0 : /^calf/.test(n) ? clamp((y - 0.1) / 0.12) : /^thigh/.test(n) ? 0.8 : /^pelvis/.test(n) ? 0.35 : 0;                                        // thin outline on the face
    }
    m.geometry.setAttribute('clothCol', new THREE.BufferAttribute(col, 3)); m.geometry.setAttribute('cloth', new THREE.BufferAttribute(cl, 1)); m.geometry.setAttribute('ow', new THREE.BufferAttribute(ow, 1)); m.geometry.setAttribute('loose', new THREE.BufferAttribute(lo, 1));
    m.material = new THREE.MeshToonMaterial({ map: old.map, color: new THREE.Color(1.1, 1.04, 1.0), gradientMap: grad });
    m.material.onBeforeCompile = sh => {
      sh.vertexShader = 'attribute vec3 clothCol; attribute float cloth; varying vec3 vCC; varying float vCl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCC = clothCol; vCl = cloth;');
      looseGLSL(sh);
      sh.fragmentShader = 'varying vec3 vCC; varying float vCl;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vCC, vCl);'); };
  }
  return meshes;
}

// ---- the rival (episode only): same base body, white spiky hair, black blindfold, navy high-collar uniform ----
const RIVAL_PAL = { hair: 0xe8eef8, shoes: [0.05, 0.05, 0.07], pants: [0.09, 0.1, 0.2], shirt: [0.08, 0.09, 0.19], sleeves: true, collar: true, loose: false };
let RB = {}, rivalRoot = null, rivalAura = null;
async function loadRival() {
  const gm = await new GLTFLoader().loadAsync('models/male/Superhero_Male_FullBody.gltf'), root = gm.scene;
  root.traverse(o => { o.frustumCulled = false; if (o.isBone || o.name) RB[o.name] = RB[o.name] || o; });
  const meshes = dressMale(root, RIVAL_PAL); meshes.filter(o => !/Eye/.test(o.name)).forEach(o => inkSkinned(o, 0.012));
  rivalRoot = new THREE.Group(); rivalRoot.add(root); scene.add(rivalRoot); root.updateMatrixWorld(true);
  root.scale.multiplyScalar(1.86 * 0.94 / RB.Head.getWorldPosition(new THREE.Vector3()).y);
  rivalRoot.updateMatrixWorld(true); for (const n in RB) if (sample('Idle_Loop', 0).lq[n]) RB[n].quaternion.copy(sample('Idle_Loop', 0).lq[n]); rivalRoot.updateMatrixWorld(true);
  const H = RB.Head.getWorldPosition(new THREE.Vector3()), up = V3(0, 1, 0), fw = V3(0, 0, 1);   // rivalRoot unrotated here: the body faces +z
  const hair = toon(0xeef2fa), c = H.clone().addScaledVector(up, 0.1), cone = new THREE.ConeGeometry(1, 1, 5); cone.translate(0, 0.5, 0); const r = rnd(77);
  const cap = inked(new THREE.SphereGeometry(0.112, 24, 14, 0, Math.PI * 2, 0, 1.3), hair, 1.06); cap.position.copy(c).addScaledVector(fw, 0.0); cap.rotation.x = 0.25;
  { const cap2 = inked(new THREE.SphereGeometry(0.135, 24, 10, 0, Math.PI * 2, 0, 0.9), hair, 1.05); cap2.position.copy(H).add(V3(0, 0.11, 0.012)); cap2.rotation.x = 0.6; scene.add(cap2); RB.Head.attach(cap2); } scene.add(cap); RB.Head.attach(cap);
  for (let i = 0; i < 80; i++) { const th = r() * 1.35, ph = r() * Math.PI * 2, n = V3(Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
    const front = n.z > 0.45, dir = n.clone().add(front ? V3(0, 0.55, 0.25) : V3(0, 0.9, -0.15)).normalize(), L = 0.07 + r() * 0.08, w = 0.024 + r() * 0.014;   // tall spikes, swept up
    const m = inked(cone, hair, 1.1); m.scale.set(w, L, w); m.position.copy(c).addScaledVector(n, 0.1); m.quaternion.setFromUnitVectors(up, dir); scene.add(m); RB.Head.attach(m); }
  for (const x of [-0.07, -0.045, -0.02, 0.005, 0.03, 0.055, 0.08]) { const m = inked(cone, hair, 1.1); m.scale.set(0.024, 0.07 + Math.abs(Math.sin(x * 70)) * 0.03, 0.024);   // white fringe falling over the band
    m.position.copy(c).add(V3(x, 0.05, 0.105)); m.quaternion.setFromUnitVectors(up, V3(x * 2, -1, 0.45).normalize()); scene.add(m); RB.Head.attach(m); }
  const blk = new THREE.MeshToonMaterial({ color: 0x050507, gradientMap: grad });   // small round black sunglasses
  for (const sx of [-0.036, 0.036]) { const l = inked(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 24), blk, 1.15); l.rotation.x = Math.PI / 2; l.position.copy(H).add(V3(sx * 1.1, 0.078, 0.124)); scene.add(l); RB.Head.attach(l); }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.004, 0.004), blk); br.position.copy(H).add(V3(0, 0.085, 0.124)); scene.add(br); RB.Head.attach(br);
  for (const sx of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.11), blk); arm.position.copy(H).add(V3(sx * 0.07, 0.082, 0.065)); scene.add(arm); RB.Head.attach(arm); }
  // blue cursed-energy flame behind him (a soft sprite; his body hides it where it overlaps)
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const x = cv.getContext('2d'), gr = x.createRadialGradient(128, 300, 20, 128, 300, 230);
  gr.addColorStop(0, 'rgba(90,170,255,.9)'); gr.addColorStop(0.45, 'rgba(30,90,240,.7)'); gr.addColorStop(1, 'rgba(30,60,255,0)'); x.fillStyle = gr;
  x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, k = Math.sin(a) < 0 ? 1.6 : 1, n = 1 + 0.2 * Math.sin(a * 7); x.lineTo(128 + Math.cos(a) * 110 * n, 300 + Math.sin(a) * 200 * n * k); } x.fill();
  rivalAura = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); rivalAura.scale.set(1.5, 3.0, 1); scene.add(rivalAura);
  rivalRoot.visible = rivalAura.visible = false;
}
function rivalPose(t) { // t = seconds since the punch lands (negative before it)
  if (t < 0) return sample('Idle_Loop', loopT('Idle_Loop', t + 3));
  const hd = CL.Hit_Chest.duration * 0.6; if (t < hd) return sample('Hit_Chest', t / 0.6 * 1.0);
  return sample('Death01', Math.min((t - hd) * 1.1, CL.Death01.duration - 0.01));
}
function placeRival(f, sh, s) {
  if (!rivalRoot) return; const R = sh.rival; rivalRoot.visible = !!R; rivalAura.visible = !!R && R.aura; if (!R) return;
  const pose = R.fight ? rivalPose(s - (6.45 + 0.25 / 1.1)) : sample('Idle_Talking_Loop', loopT('Idle_Talking_Loop', s + 1.3));
  for (const n in pose.lq) if (RB[n]) RB[n].quaternion.copy(pose.lq[n]); RB.pelvis.position.copy(pose.lp);
  if (R.fight) { rivalRoot.position.set(rootX(6.7) + 0.8, 0, 0); rivalRoot.rotation.y = -Math.PI / 2; }
  else { rivalRoot.position.set(0.15, 0, -1.25); rivalRoot.rotation.y = Math.PI / 2; }
  rivalRoot.updateMatrixWorld(true);
  if (R.aura) { const c = RB.spine_03.getWorldPosition(new THREE.Vector3()); rivalAura.position.copy(c).add(V3(-0.35, 0.1, 0)); const w = 1 + 0.06 * Math.sin(f * 17); rivalAura.scale.set(1.25 * w, 2.5 / w, 1); rivalAura.material.opacity = 0.55 + 0.12 * Math.sin(f * 23); }
}
async function loadMale() {
  const [gm, gu] = await Promise.all([new GLTFLoader().loadAsync('models/male/Superhero_Male_FullBody.gltf'), new GLTFLoader().loadAsync('models/ual.glb')]);
  setupUal(gu);
  const root = gm.scene; root.traverse(o => { o.frustumCulled = false; if (o.isBone || o.name) MB[o.name] = MB[o.name] || o; });
  const meshes = dressMale(root, HERO_PAL);
  meshes.filter(o => !/Eye/.test(o.name)).forEach(o => inkSkinned(o, 0.012));
  charRoot = new THREE.Group(); charRoot.add(root); charRoot.rotation.y = Math.PI / 2; scene.add(charRoot);
  root.updateMatrixWorld(true);
  const headY = MB.Head.getWorldPosition(new THREE.Vector3()).y; root.scale.multiplyScalar(1.86 * 0.92 / headY);
  charRoot.updateMatrixWorld(true); buildHair(); applyPose(sample('Idle_Loop', 0), 0); charRoot.updateMatrixWorld(true); buildGear();
  if (EPISODE) await loadRival();
  window.DEBUG = { male: true, headY, scar: window.SCARHIT, head: MB.Head.getWorldPosition(new THREE.Vector3()).toArray(), meshes: meshes.map(m => m.material.name || m.name) };
  await document.fonts.load('900 100px "Inter Display"');
  window.seek = frame; window.READY = true;
  if (!location.search.includes('render')) { const t0 = performance.now(); (function loop() { frame(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); })(); }
}
