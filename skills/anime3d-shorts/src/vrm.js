// Characters built on a professional anime base model (VRM, e.g. a VRoid export) instead of the
// procedural body. The model gives the look (sculpted face, layered hair, clothes, MToon shading);
// this file makes it act like a procedural character for the director:
//   - the motion poses (written for arms hanging down) are retargeted to the VRM T-pose rig;
//   - our expression names map to the VRM expression presets;
//   - fists curl the finger bones; spring bones (hair, skirt) run with a warm-up after a seek;
//   - parts are recoloured (hair, top, bottom, shoes, eyes) by desaturating their texture and tinting;
//   - accessories from character.js (headband, scarf, weapon...) attach to the head and chest bones.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils, MToonMaterialOutlineWidthMode } from '@pixiv/three-vrm';
import { V3, col, DEG } from './util.js';
import { SHARED } from './toon.js';

/** Load a VRM file (models/<name>.vrm). One load per actor, so two actors never share bones. */
export async function loadVRM(name) {
  const loader = new GLTFLoader();
  loader.register(p => new VRMLoaderPlugin(p));
  const url = /\.vrm$/.test(name) ? name : `/models/${name}.vrm`;
  const gltf = await loader.loadAsync(url);
  const vrm = gltf.userData.vrm;
  if (!vrm) throw new Error(`${url} is not a VRM file`);
  VRMUtils.removeUnnecessaryVertices(gltf.scene);
  if (vrm.meta?.metaVersion === '0') VRMUtils.rotateVRM0(vrm); // VRM 0.x faces -z
  return vrm;
}

// our bone names -> VRM humanoid bone names
const MAP = {
  hips: 'hips', spine: 'spine', chest: 'chest', neck: 'neck', head: 'head',
  'shoulder.L': 'leftShoulder', 'shoulder.R': 'rightShoulder',
  'upperArm.L': 'leftUpperArm', 'upperArm.R': 'rightUpperArm',
  'lowerArm.L': 'leftLowerArm', 'lowerArm.R': 'rightLowerArm',
  'hand.L': 'leftHand', 'hand.R': 'rightHand',
  'thigh.L': 'leftUpperLeg', 'thigh.R': 'rightUpperLeg',
  'shin.L': 'leftLowerLeg', 'shin.R': 'rightLowerLeg',
  'foot.L': 'leftFoot', 'foot.R': 'rightFoot',
};
// Our arms rest hanging down; VRM arms rest along +x (left) / -x (right). A maps one onto the other.
const A = { L: new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), -90 * DEG), R: new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), 90 * DEG) };
const Ai = { L: A.L.clone().invert(), R: A.R.clone().invert() };

// our expression names -> weights of VRM presets
const EXPR = {
  neutral: {}, calm: { relaxed: 0.55 }, determined: { angry: 0.45 }, angry: { angry: 1 },
  shout: { angry: 0.8, aa: 1 }, smile: { happy: 0.75 }, grin: { happy: 1, ee: 0.25 }, smirk: { happy: 0.35, relaxed: 0.3 },
  blink: { blink: 1 }, hurt: { sad: 0.7, ih: 0.4, blink: 0.3 }, surprised: { surprised: 1 }, sad: { sad: 1 },
};
const PRESETS = ['happy', 'angry', 'sad', 'relaxed', 'surprised', 'aa', 'ih', 'ou', 'ee', 'oh', 'blink', 'blinkLeft', 'blinkRight', 'neutral'];

// which materials a recolour key changes (VRoid material names, plus common names in other exports)
const PART = {
  hair: /hair/i, top: /tops?_|huku|shirt|jacket|coat|onepiece/i, bottom: /bottoms?_|pants|skirt/i,
  shoes: /shoes?_|boots?/i, eyes: /eyeiris|iris/i, skin: /_skin|body_bake|face_00/i, accessory: /accessory|acce/i,
};

/** A greyscale copy of a texture, levelled so its brightest areas are near white: tinting it gives the new colour. */
function greyTexture(tex) {
  const img = tex?.image; if (!img) return null;
  const w = img.width, h = img.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h), p = d.data;
  let hi = 0; const L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const l = 0.3 * p[i * 4] + 0.59 * p[i * 4 + 1] + 0.11 * p[i * 4 + 2]; L[i] = l; if (p[i * 4 + 3] > 8 && l > hi) hi = l; }
  const k = 255 / Math.max(hi, 1);
  for (let i = 0; i < w * h; i++) { const v = Math.min(255, Math.pow(L[i] * k / 255, 0.8) * 255); p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = v; }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = tex.flipY; t.wrapS = tex.wrapS; t.wrapT = tex.wrapT;
  return t;
}
const shadeFor = c => { const h = {}; c.getHSL(h); return new THREE.Color().setHSL(h.h + 0.03, Math.min(1, h.s * 1.05 + 0.05), h.l * 0.72); };

function materials(root) { const out = new Set(); root.traverse(o => { if (o.material) for (const m of [].concat(o.material)) out.add(m); }); return [...out]; }

/** Recolour parts and set the outline (ink) to the engine's style. */
function restyle(vrm, spec) {
  const V = spec.vrm || {}, colors = V.colors || {}, grey = new Map();
  const ink = col(V.ink || '#1d1420'), inkW = V.outline ?? 0.0021;
  for (const m of materials(vrm.scene)) {
    if (!m.isMToonMaterial) continue;
    // ink: a constant screen-width line like the procedural characters, darker than the model's own
    if (m.isOutline || m.outlineWidthMode !== undefined) {
      if (inkW > 0) { m.outlineWidthMode = MToonMaterialOutlineWidthMode.ScreenCoordinates; m.outlineWidthFactor = inkW; m.outlineColorFactor.copy(ink); m.outlineLightingMixFactor = 0.2; }
      else m.outlineWidthMode = MToonMaterialOutlineWidthMode.None;
    }
    // harder cel bands than VRoid's soft defaults, and a light rim
    if (V.toony !== false) { m.shadingToonyFactor = Math.max(m.shadingToonyFactor ?? 0.9, 0.95); }
    m.parametricRimColorFactor?.copy(col(V.rim || '#000000'));
    for (const [part, c] of Object.entries(colors)) {
      const re = PART[part] || new RegExp(part, 'i'); if (!re.test(m.name)) continue;
      const cc = col(c);
      if (m.map) { if (!grey.has(m.map)) grey.set(m.map, greyTexture(m.map)); const gt = grey.get(m.map); if (gt) m.map = gt; }
      if (m.shadeMultiplyTexture) { if (!grey.has(m.shadeMultiplyTexture)) grey.set(m.shadeMultiplyTexture, greyTexture(m.shadeMultiplyTexture)); const gt = grey.get(m.shadeMultiplyTexture); if (gt) m.shadeMultiplyTexture = gt; }
      m.color.copy(cc); m.shadeColorFactor.copy(shadeFor(cc));
      m.needsUpdate = true;
    }
  }
}

/**
 * Build a character on a loaded VRM. Same interface as buildCharacter():
 *   root, bones, dims, spec, setExpression, setFist, joint, update, applyPose
 */
export function buildVRMCharacter(spec, vrm, attach) {
  const root = new THREE.Group();
  const H = vrm.humanoid, nb = n => H.getNormalizedBoneNode(n);
  vrm.scene.updateMatrixWorld(true);
  // model height (head top) in model units, then scale to the spec height (default: keep the model's size)
  const headY = nb('head').getWorldPosition(new THREE.Vector3()).y;
  const hm = headY * 1.12, h = spec.body?.height ?? hm, s = h / hm;
  vrm.scene.scale.setScalar(s); root.add(vrm.scene);
  restyle(vrm, spec);
  vrm.scene.traverse(o => { o.frustumCulled = false; });

  const bones = {}; for (const k in MAP) { const b = nb(MAP[k]) || (k === 'chest' ? nb('spine') : null); if (b) { bones[k] = b; b.userData.rest = b.quaternion.clone(); } }
  const hipsRest = bones.hips.position.clone();
  const legs = hipsRest.y * s;
  const dims = { h, legs, sc: h / 1.74, head: hm * 0.13 * s, hand: 0.09 * h / 1.74, neck: 0.03 * h, chest: 0.16 * h, shoulderW: 0.11 * h, limbR: 0.05 * h / 1.74, thigh: 0.23 * h };

  // fingers for fists
  const fingers = { L: [], R: [] };
  for (const side of ['L', 'R']) { const p = side === 'L' ? 'left' : 'right';
    for (const f of ['Index', 'Middle', 'Ring', 'Little']) for (const seg of ['Proximal', 'Intermediate', 'Distal']) { const b = nb(p + f + seg); if (b) fingers[side].push({ b, rest: b.quaternion.clone(), thumb: false, k: seg === 'Proximal' ? 1 : 1.1 }); }
    for (const seg of ['Metacarpal', 'Proximal', 'Distal']) { const b = nb(p + 'Thumb' + seg); if (b) fingers[side].push({ b, rest: b.quaternion.clone(), thumb: true, k: seg === 'Metacarpal' ? 0.6 : 1 }); } }
  const tq = new THREE.Quaternion(), te = new THREE.Euler();
  const setFist = f => {
    for (const side of ['L', 'R']) { const sg = side === 'L' ? -1 : 1;
      for (const g of fingers[side]) {
        if (g.thumb) te.set(0, -sg * 28 * DEG * f * g.k, sg * 18 * DEG * f * g.k, 'XYZ');
        else te.set(0, 0, sg * 78 * DEG * f * g.k, 'XYZ');
        g.b.quaternion.copy(g.rest).multiply(tq.setFromEuler(te)); } }
  };

  // expressions: blend toward the target weights so cuts between expressions stay clean but readable
  const EM = vrm.expressionManager;
  const setExpression = name => {
    const w = EXPR[name] || EXPR.neutral; if (!EM) return;
    for (const p of PRESETS) if (EM.getExpression(p)) EM.setValue(p, w[p] || 0);
  };

  // lip flaps during dialogue: open the mouth on top of the expression (v = 0..1)
  let base = {};
  const setExpr0 = setExpression;
  const setExpr = name => { base = EXPR[name] || EXPR.neutral; setExpr0(name); };
  const setMouth = v => { if (!EM) return; if (EM.getExpression('aa')) EM.setValue('aa', Math.max(base.aa || 0, v * 0.85)); if (EM.getExpression('oh')) EM.setValue('oh', v * 0.25); };

  // retarget a motion pose (quaternions per our bone) onto the normalized VRM rig
  const tmp = new THREE.Quaternion();
  const applyPose = (pose, q) => {
    for (const k in bones) {
      const b = bones[k]; b.quaternion.copy(b.userData.rest);
      const qq = q[k]; const side = k.slice(-1);
      if (/^upperArm/.test(k)) b.quaternion.multiply(tmp.copy(qq || IDQ).multiply(A[side]));
      else if (/^(lowerArm|hand)/.test(k)) b.quaternion.multiply(tmp.copy(Ai[side]).multiply(qq || IDQ).multiply(A[side]));
      else if (qq) b.quaternion.multiply(qq);
    }
    bones.hips.position.y = hipsRest.y + (pose.hipY || 0) * h / 1.74 / s;
    bones.hips.position.z = hipsRest.z + (pose.hipZ || 0) * h / 1.74 / s;
  };

  const eyeL = nb('leftEye'), eyeR = nb('rightEye'), headB = bones.head;
  const headUp = (headY * 0.12);
  const ch = { root, bones, dims, spec, vrm, setExpression: setExpr, setMouth, setFist, applyPose, isVRM: true,
    headC: V3(0, headUp * 0.55, 0.01), headR: headUp * 1.05 };
  ch.joint = name => {
    const w = new THREE.Vector3();
    if (name === 'eyes') { if (eyeL && eyeR) return eyeL.getWorldPosition(w).add(eyeR.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5); return headB.localToWorld(V3(0, headUp * 0.45, headUp * 0.6)); }
    if (name === 'headTop') return headB.localToWorld(V3(0, headUp * 1.5, 0));
    if (name === 'head') return headB.localToWorld(V3(0, headUp * 0.6, 0));
    if (name === 'fist.R' || name === 'fist.L') { const hb = bones['hand.' + name.slice(-1)]; return hb.localToWorld(V3(name === 'fist.L' ? 0.07 : -0.07, 0, 0)); }
    return (bones[name] || bones.chest).getWorldPosition(w);
  };

  // springs: step when time moves forward by a frame; after a jump, reset and settle on the current pose
  let lastT = null;
  const tails = attach ? attach(ch) : [];
  ch.update = t => {
    for (const tl of tails) { tl.obj.rotation.x = Math.sin(t * 7 + tl.phase) * 0.08 * tl.amp + (ch.speed || 0) * -0.05; tl.obj.rotation.z = Math.sin(t * 5.3 + tl.phase * 2) * 0.1 * tl.amp; }
    const dt = lastT === null ? -1 : t - lastT; lastT = t;
    if (dt > 0 && dt < 0.12) { vrm.update(dt); return; }
    vrm.update(0); vrm.springBoneManager?.reset();
    for (let i = 0; i < 24; i++) vrm.update(1 / 30);
  };
  setExpr(spec.face?.expression || 'neutral');
  return ch;
}
const IDQ = new THREE.Quaternion();

/** Scene lights for MToon (the procedural toon shader ignores them). Follows the shared light uniforms. */
export function vrmLights(scene) {
  const sun = new THREE.DirectionalLight(0xffffff, Math.PI * 0.95); const amb = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(sun, sun.target, amb);
  return () => { sun.position.copy(SHARED.uLight.value).multiplyScalar(10); sun.color.copy(SHARED.uLightCol.value); };
}
