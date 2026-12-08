// Procedural motion: key poses (joint angles in degrees), clips made of keys, and an action timeline
// per character in story time. Axes, for a character facing +z:
//   arms hang down; arm forward = x < 0; left arm out to the side = z > 0 (right arm: z < 0)
//   thigh forward = x < 0; knee bends with shin x > 0; spine/chest/head lean forward = x > 0; twist = y
import * as THREE from 'three';
import { clamp, lerp, ease, DEG } from './util.js';

const mir = ([x, y, z]) => [x, -y, -z];
/** Pose from a compact description: L-side values are mirrored to R when R is not given. */
function P(o) {
  const p = { hipY: o.hipY || 0, hipZ: o.hipZ || 0, b: {} };
  const map = { hips: 'hips', spine: 'spine', chest: 'chest', neck: 'neck', head: 'head',
    ua: 'upperArm', la: 'lowerArm', hand: 'hand', th: 'thigh', sh: 'shin', ft: 'foot', so: 'shoulder' };
  for (const k in o) {
    if (k === 'hipY' || k === 'hipZ') continue;
    const m = k.match(/^(\w+?)(L|R)?$/), base = map[m[1]]; if (!base) continue;
    if (!m[2]) { p.b[base] = o[k]; continue; }
    p.b[base + '.' + m[2]] = o[k];
    const other = m[2] === 'L' ? 'R' : 'L';
    if (o[m[1] + other] === undefined && o[m[1] + other] !== null && !o.noMirror) p.b[base + '.' + other] = mir(o[k]);
  }
  return p;
}

// ---------------------------------------------------------------- key poses
const K = {
  stand: P({ uaL: [0, 0, 13], laL: [-10, 0, 0], thL: [0, 0, 3], shL: [2, 0, 0] }),
  breathe: P({ chest: [-2, 0, 0], uaL: [0, 0, 15], laL: [-12, 0, 0], head: [-2, 0, 0], thL: [0, 0, 3] }),
  stance: P({ hipY: -0.06, hips: [0, -20, 0], spine: [8, 5, 0], chest: [6, 10, 0], head: [-8, 18, 0], uaL: [-55, 0, 20], laL: [-95, 0, 0], uaR: [-35, 0, -25], laR: [-120, 0, 0], thL: [-25, 10, 6], shL: [30, 0, 0], ftL: [-5, 0, 0], thR: [12, 0, -6], shR: [22, 0, 0] }),
  // run cycle, 4 keys (contact, pass, contact, pass)
  run1: P({ hipY: -0.04, spine: [14, 8, 0], chest: [8, 10, 0], head: [-14, -10, 0], uaL: [40, 0, 10], laL: [-60, 0, 0], uaR: [-60, 0, -10], laR: [-80, 0, 0], thL: [-55, 0, 0], shL: [25, 0, 0], ftL: [10, 0, 0], thR: [25, 0, 0], shR: [70, 0, 0], ftR: [20, 0, 0] }),
  run2: P({ hipY: 0.03, spine: [14, 0, 0], chest: [8, 0, 0], head: [-14, 0, 0], uaL: [-10, 0, 10], laL: [-80, 0, 0], uaR: [-10, 0, -10], laR: [-80, 0, 0], thL: [-10, 0, 0], shL: [100, 0, 0], ftL: [20, 0, 0], thR: [-50, 0, 0], shR: [60, 0, 0], ftR: [0, 0, 0] }),
  // ninja run: body low and forward, arms trailing straight back
  nrun1: P({ hipY: -0.08, spine: [32, 0, 0], chest: [14, 0, 0], head: [-38, 0, 0], uaL: [65, 0, 14], laL: [-5, 0, 0], handL: [20, 0, 0], thL: [-70, 0, 0], shL: [35, 0, 0], ftL: [10, 0, 0], thR: [30, 0, 0], shR: [80, 0, 0], ftR: [25, 0, 0] }),
  nrun2: P({ hipY: -0.03, spine: [32, 0, 0], chest: [14, 0, 0], head: [-38, 0, 0], uaL: [62, 0, 12], laL: [-5, 0, 0], handL: [20, 0, 0], thL: [-15, 0, 0], shL: [110, 0, 0], ftL: [20, 0, 0], thR: [-55, 0, 0], shR: [60, 0, 0] }),
  crouch: P({ hipY: -0.34, spine: [30, 0, 0], chest: [10, 0, 0], head: [-30, 0, 0], uaL: [45, 0, 12], laL: [-20, 0, 0], thL: [-95, 0, 4], shL: [120, 0, 0], ftL: [-25, 0, 0] }),
  launch: P({ hipY: 0.05, spine: [-6, 0, 0], chest: [-8, 0, 0], head: [-10, 0, 0], uaL: [-160, 0, 18], laL: [-15, 0, 0], thL: [-10, 0, 0], shL: [10, 0, 0], ftL: [40, 0, 0], thR: [15, 0, 0], shR: [40, 0, 0], ftR: [45, 0, 0] }),
  tuck: P({ hipY: 0.1, spine: [22, 0, 0], chest: [10, 0, 0], head: [-20, 0, 0], uaL: [-30, 0, 45], laL: [-70, 0, 0], thL: [-100, 0, 0], shL: [120, 0, 0], thR: [-60, 0, 0], shR: [130, 0, 0] }),
  // superhero landing: one knee down, one fist on the ground
  land: P({ hipY: -0.5, spine: [38, 0, 0], chest: [16, -10, 0], head: [-45, 0, 0], uaR: [-60, 0, -8], laR: [-5, 0, 0], uaL: [40, 0, 40], laL: [-30, 0, 0], thL: [-95, 0, 8], shL: [95, 0, 0], ftL: [-5, 0, 0], thR: [10, 0, -8], shR: [120, 0, 0], ftR: [60, 0, 0] }),
  windup: P({ hipY: -0.08, hips: [0, -25, 0], spine: [6, -15, 0], chest: [0, -25, 0], head: [-6, 35, 0], uaR: [30, 0, -40], laR: [-130, 0, 0], uaL: [-75, 0, 25], laL: [-30, 0, 0], thL: [-30, 0, 6], shL: [30, 0, 0], thR: [15, 0, -6], shR: [20, 0, 0] }),
  punch: P({ hipY: -0.1, hips: [0, 25, 0], spine: [10, 15, 0], chest: [4, 30, 0], head: [-10, -40, 0], uaR: [-88, 0, -5], laR: [-5, 0, 0], uaL: [20, 0, 30], laL: [-110, 0, 0], thL: [-45, 0, 6], shL: [40, 0, 0], thR: [30, 0, -6], shR: [10, 0, 0], ftR: [20, 0, 0] }),
  kickUp: P({ hipY: -0.02, spine: [-12, 0, 0], chest: [-6, 0, 0], head: [10, 0, 0], uaL: [10, 0, 60], laL: [-40, 0, 0], thR: [-60, 0, 0], shR: [110, 0, 0], thL: [5, 0, 3], shL: [10, 0, 0] }),
  kick: P({ hipY: 0.02, spine: [-20, 0, 0], chest: [-8, 0, 0], head: [14, 0, 0], uaL: [10, 0, 70], laL: [-20, 0, 0], thR: [-100, 0, 0], shR: [5, 0, 0], ftR: [30, 0, 0], thL: [5, 0, 3], shL: [10, 0, 0] }),
  hit: P({ hipY: -0.05, spine: [-25, 10, 0], chest: [-20, 0, 0], head: [-30, -20, 10], uaL: [-40, 0, 55], laL: [-40, 0, 0], uaR: [-30, 0, -60], laR: [-30, 0, 0], thL: [-30, 0, 6], shL: [40, 0, 0], thR: [20, 0, -6], shR: [25, 0, 0] }),
  fall1: P({ hipY: -0.4, hips: [-50, 0, 0], spine: [-10, 0, 0], head: [-20, 0, 0], uaL: [-150, 0, 40], laL: [-20, 0, 0], thL: [-70, 0, 0], shL: [60, 0, 0], thR: [-40, 0, 0], shR: [30, 0, 0] }),
  lie: P({ hipY: -0.83, hipZ: -0.3, hips: [-88, 0, 0], spine: [-4, 0, 0], head: [-10, 25, 0], uaL: [-120, 0, 30], laL: [-30, 0, 0], uaR: [-20, 0, -40], laR: [-20, 0, 0], thL: [-30, 0, 4], shL: [50, 0, 0], thR: [-5, 0, -4], shR: [5, 0, 0], ftL: [40, 0, 0], ftR: [40, 0, 0] }),
  hero: P({ hipY: -0.02, hips: [0, -10, 0], chest: [-6, 10, 0], head: [-4, -8, 0], uaR: [-70, 0, -30], laR: [-60, 0, 0], uaL: [10, 0, 14], laL: [-15, 0, 0], thL: [-8, 0, 10], shL: [8, 0, 0], thR: [4, 0, -12], shR: [4, 0, 0] }),
  point: P({ chest: [-4, 10, 0], head: [-6, -6, 0], uaR: [-85, 0, -10], laR: [-4, 0, 0], uaL: [0, 0, 10], laL: [-12, 0, 0], thL: [0, 0, 6], thR: [0, 0, -6] }),
  crossArms: P({ chest: [-4, 0, 0], head: [-6, 0, 0], uaL: [-28, 0, -6], laL: [-95, -72, 0], uaR: [-22, 0, 6], laR: [-88, 75, 0], thL: [0, 0, 6], thR: [0, 0, -6] }),
  handSign: P({ hipY: -0.04, chest: [6, 0, 0], head: [6, 0, 0], uaL: [-35, 30, 15], laL: [-120, 0, -40], uaR: [-35, -30, -15], laR: [-120, 0, 40], thL: [-10, 0, 8], shL: [12, 0, 0], thR: [-2, 0, -8], shR: [10, 0, 0] }),
  charge: P({ hipY: -0.12, spine: [-4, 0, 0], chest: [-14, 0, 0], head: [-18, 0, 0], uaL: [10, 0, 38], laL: [-40, 0, 0], thL: [-28, 0, 22], shL: [40, 0, 0], ftL: [-8, 0, 0] }),
  talk1: P({ chest: [-2, 6, 0], head: [-4, -6, 0], uaR: [-30, 0, -14], laR: [-80, 0, 0], uaL: [0, 0, 10], laL: [-14, 0, 0], thL: [0, 0, 3] }),
  talk2: P({ chest: [-2, -4, 0], head: [2, 4, 4], uaR: [-24, 0, -18], laR: [-95, 0, 0], uaL: [-12, 0, 12], laL: [-40, 0, 0], thL: [0, 0, 3] }),
  wave1: P({ uaR: [0, 0, -150], laR: [-10, 0, -25], head: [-4, -8, 0], uaL: [0, 0, 10], laL: [-10, 0, 0], thL: [0, 0, 3] }),
  wave2: P({ uaR: [0, 0, -150], laR: [-10, 0, 25], head: [-4, -8, 0], uaL: [0, 0, 10], laL: [-10, 0, 0], thL: [0, 0, 3] }),
};

// ---------------------------------------------------------------- clips: [time, key] lists; loop or hold the last key
export const CLIPS = {
  idle:      { loop: true, keys: [[0, 'stand'], [1.2, 'breathe'], [2.4, 'stand']] },
  stance:    { loop: true, keys: [[0, 'stance'], [0.8, P({ ...pk('stance'), hipY: -0.08 })], [1.6, 'stance']] },
  run:       { loop: true, keys: [[0, 'run1'], [0.15, 'run2'], [0.3, mirP('run1')], [0.45, mirP('run2')], [0.6, 'run1']] },
  ninjaRun:  { loop: true, keys: [[0, 'nrun1'], [0.13, 'nrun2'], [0.26, mirP('nrun1')], [0.39, mirP('nrun2')], [0.52, 'nrun1']] },
  jump:      { keys: [[0, 'crouch'], [0.18, 'crouch'], [0.3, 'launch']] },
  air:       { keys: [[0, 'launch'], [0.25, 'tuck']] },
  land:      { keys: [[0, 'land'], [0.35, 'land'], [0.9, 'stance']] },
  punch:     { keys: [[0, 'windup'], [0.16, 'windup'], [0.24, 'punch']] },
  kick:      { keys: [[0, 'stance'], [0.12, 'kickUp'], [0.22, 'kick']] },
  hit:       { keys: [[0, 'hit'], [0.4, 'hit'], [0.7, 'stance']] },
  fall:      { keys: [[0, 'hit'], [0.18, 'fall1'], [0.5, 'lie']] },
  lie:       { keys: [[0, 'lie']] },
  hero:      { keys: [[0, 'stand'], [0.3, 'hero']] },
  point:     { keys: [[0, 'stand'], [0.25, 'point']] },
  crossArms: { keys: [[0, 'stand'], [0.3, 'crossArms']] },
  handSign:  { keys: [[0, 'stand'], [0.2, 'handSign']] },
  charge:    { loop: true, keys: [[0, 'charge'], [0.1, P({ ...pk('charge'), hipY: -0.13 })], [0.2, 'charge']] },
  talk:      { loop: true, keys: [[0, 'talk1'], [0.7, 'talk2'], [1.4, 'talk1']] },
  wave:      { loop: true, keys: [[0, 'wave1'], [0.3, 'wave2'], [0.6, 'wave1']] },
  crouch:    { keys: [[0, 'crouch']] },
};
function pk(name) { // a key pose back as compact values (for small variants)
  const p = K[name], o = { hipY: p.hipY, hipZ: p.hipZ, noMirror: true };
  const rev = { hips: 'hips', spine: 'spine', chest: 'chest', neck: 'neck', head: 'head', upperArm: 'ua', lowerArm: 'la', hand: 'hand', thigh: 'th', shin: 'sh', foot: 'ft', shoulder: 'so' };
  for (const b in p.b) { const [base, s] = b.split('.'); o[rev[base] + (s || '')] = p.b[b]; }
  return o;
}
function mirP(name) { // swap left and right
  const p = K[name], o = { hipY: p.hipY, hipZ: p.hipZ, b: {} };
  for (const b in p.b) { const [base, s] = b.split('.'); o.b[s ? base + '.' + (s === 'L' ? 'R' : 'L') : base] = mir(p.b[b]); } // sides swap; twists and side-bends flip
  return o;
}

// ---------------------------------------------------------------- sampling
const qCache = new WeakMap();
function quats(pose) {
  if (qCache.has(pose)) return qCache.get(pose);
  const q = {}; for (const b in pose.b) { const [x, y, z] = pose.b[b]; q[b] = new THREE.Quaternion().setFromEuler(new THREE.Euler(x * DEG, y * DEG, z * DEG, 'YXZ')); }
  qCache.set(pose, q); return q;
}
const IDQ = new THREE.Quaternion();
function mix(a, b, t) {
  const qa = quats(a), qb = quats(b), o = { hipY: lerp(a.hipY, b.hipY, t), hipZ: lerp(a.hipZ || 0, b.hipZ || 0, t), q: {} };
  for (const k of new Set([...Object.keys(qa), ...Object.keys(qb)])) o.q[k] = (qa[k] || IDQ).clone().slerp(qb[k] || IDQ, t);
  return o;
}
const keyPose = k => typeof k === 'string' ? K[k] : k;
const asPose = m => { const p = { hipY: m.hipY, hipZ: m.hipZ, b: {} }; const c = {}; for (const k in m.q) c[k] = m.q[k]; qCache.set(p, c); return p; };

/** Pose of a clip at time t (seconds). Returns a pose with quaternions. */
export function clipPose(name, t, speed = 1) {
  const c = CLIPS[name] || CLIPS.idle, ks = c.keys, end = ks[ks.length - 1][0];
  t *= speed;
  if (c.loop) t = ((t % end) + end) % end; else t = clamp(t, 0, end);
  let i = 0; while (i < ks.length - 2 && t >= ks[i + 1][0]) i++;
  const [t0, k0] = ks[i], [t1, k1] = ks[Math.min(i + 1, ks.length - 1)];
  const u = t1 > t0 ? ease(clamp((t - t0) / (t1 - t0))) : 0;
  return asPose(mix(keyPose(k0), keyPose(k1), u));
}
export function blend(a, b, t) { return asPose(mix(a, b, t)); }

/** Put a pose on a character's bones. */
export function applyPose(ch, pose) {
  const q = quats(pose), B = ch.bones;
  if (ch.applyPose) return ch.applyPose(pose, q); // VRM characters retarget onto their own rig
  for (const n in B) { const rest = B[n].userData.rest; B[n].quaternion.copy(rest); if (q[n]) B[n].quaternion.multiply(q[n]); }
  const k = ch.dims.legs / 0.87; // pose offsets were written for legs of 0.87 m (1.74 m tall)
  B.hips.position.y = ch.dims.legs + pose.hipY * k;
  B.hips.position.z = (pose.hipZ || 0) * k;
}

// ---------------------------------------------------------------- action timeline (story time)
/**
 * actor: { at: [x, z], face: degrees (0 = +z, 90 = +x), actions: [{ do, for, speed, dist, height, face, expr, turn }] }
 * Builds segments with start times and root positions; actorState(s) gives pose, position, yaw, expression.
 */
export function timeline(actor) {
  const segs = []; let t = 0, x = actor.at?.[0] ?? 0, z = actor.at?.[1] ?? 0, yaw = actor.face ?? 0;
  for (const a of actor.actions || [{ do: 'idle', for: 999 }]) {
    if (a.turn !== undefined) yaw = a.turn;
    const dur = a.for ?? 1, dir = [Math.sin(yaw * DEG), Math.cos(yaw * DEG)];
    let dist = a.dist ?? 0;
    if (a.speed && !a.dist) dist = a.speed * dur;
    segs.push({ ...a, t0: t, t1: t + dur, x0: x, z0: z, x1: x + dir[0] * dist, z1: z + dir[1] * dist, yaw });
    x += dir[0] * dist; z += dir[1] * dist; t += dur;
  }
  return segs;
}

/** State of an actor at story time s: { pose, x, y, z, yaw, expr, speed, seg } */
export function actorState(segs, s, blendTime = 0.14) {
  let i = segs.findIndex(g => s < g.t1); if (i < 0) i = segs.length - 1;
  const g = segs[i], lt = Math.max(0, s - g.t0), u = clamp(lt / (g.t1 - g.t0 || 1));
  const moving = g.speed || g.dist;
  const travel = g.do === 'air' || g.height ? ease(u) * 0.15 + u * 0.85 : g.do === 'fall' || g.do === 'hit' ? 1 - Math.pow(1 - u, 3) : u;
  const x = lerp(g.x0, g.x1, travel), z = lerp(g.z0, g.z1, travel);
  const y = g.height ? g.height * 4 * u * (1 - u) : 0;
  let pose = clipPose(g.do, lt, g.rate ?? 1);
  if (i > 0 && lt < blendTime && !g.cut) { const p = segs[i - 1]; pose = blend(clipPose(p.do, p.t1 - p.t0, p.rate ?? 1), pose, ease(lt / blendTime)); }
  return { pose, x, y, z, yaw: g.yaw, expr: g.expr, speed: moving ? (Math.hypot(g.x1 - g.x0, g.z1 - g.z0) / (g.t1 - g.t0)) : 0, seg: g };
}
