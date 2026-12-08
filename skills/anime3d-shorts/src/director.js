// The director: turns an episode JSON into a frame at film time f.
// Story time (the action) and film time (the edit) are separate: each shot maps film time to story time
// with s (start) and rate, which gives slow motion (rate < 1), freeze frames (rate 0) and replays.
import * as THREE from 'three';
import { W, H, V3, clamp, lerp, ease, easeOut, back, DEG, rnd } from './util.js';
import { buildCharacter, buildAccessories } from './character.js';
import { buildVRMCharacter, vrmLights } from './vrm.js';
import { buildSoftCharacter, softLights, toonLights } from './soft.js';
import { STYLE } from './toon.js';
import { timeline, actorState, applyPose } from './motion.js';
import { buildWorld, makeAura } from './world.js';
import * as O from './overlay.js';

const CONTACT = { punch: 0.24, kick: 0.22, land: 0, hit: 0, fall: 0 };
const FIST = new Set(['punch', 'kick', 'stance', 'land', 'charge', 'hero', 'hit', 'run', 'jump', 'air']);
const CONTACT_JOINT = { punch: 'fist.R', kick: 'foot.R', land: 'hips' };

export function makeDirector(ep, specs, renderer, out) {
  const g = out.getContext('2d');
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.03, 900);
  STYLE.soft = ep.style === 'soft' || Object.values(specs).some(sp => sp.body?.style === 'soft' && sp.body?.render !== 'toon');
  const inkSoft = !STYLE.soft && Object.values(specs).some(sp => sp.body?.style === 'soft');
  const { look, dust } = buildWorld(scene, ep.world || {});

  // ---------------------------------------------------------------- cast
  const cast = {};
  for (const [id, a] of Object.entries(ep.cast || {})) {
    const sp = specs[id];
    const ch = sp._vrm ? buildVRMCharacter(sp, sp._vrm, c => buildAccessories(sp, c)) : sp.body?.style === 'soft' ? buildSoftCharacter(sp) : buildCharacter(sp);
    const holder = new THREE.Group(); holder.add(ch.root); scene.add(holder);
    const aura = makeAura(a.aura || specs[id].aura || '#4aa8ff'); scene.add(aura);
    cast[id] = { id, ch, holder, aura, segs: timeline(a), name: a.name || specs[id].name || id };
  }
  const ids = Object.keys(cast), first = ids[0];
  const softSync = STYLE.soft ? softLights(scene, renderer) : inkSoft ? toonLights(scene) : null;
  const syncLights = softSync ? () => softSync(tmpPose.get(first)?.anchors.hips || V3()) : Object.values(cast).some(c => c.ch.isVRM) ? vrmLights(scene) : () => {};

  // ---------------------------------------------------------------- shots and events
  let a = 0, sPrev = 0;
  const shots = (ep.shots || []).map((s, i) => {
    const len = s.len ?? 1.2, rate = s.rate ?? 1, s0 = s.s ?? sPrev;
    const shot = { ...s, i, a, b: a + len, s0, rate, on: s.on || first };
    a += len; sPrev = s0 + len * rate; return shot;
  });
  const DUR = a;
  const storyEvents = [];
  for (const c of Object.values(cast)) for (const sg of c.segs) {
    if (sg.impact === undefined || sg.impact === false) continue;
    const at = sg.impact === true ? (CONTACT[sg.do] ?? 0) : sg.impact;
    storyEvents.push({ s: sg.t0 + at, kind: sg.do === 'land' ? 'land' : sg.do, who: c.id, joint: sg.joint || CONTACT_JOINT[sg.do] || 'chest', flash: sg.flash !== false });
  }
  const filmEvents = [];
  for (const e of storyEvents) for (const sh of shots) {
    if (sh.card || !(sh.rate > 0)) continue; const f = sh.a + (e.s - sh.s0) / sh.rate;
    if (f >= sh.a - 1e-6 && f < sh.b) filmEvents.push({ ...e, t: f, shot: sh.i });
  }
  filmEvents.sort((p, q) => p.t - q.t);

  // ---------------------------------------------------------------- captions
  g.font = `900 84px ${O.FONT}`;
  const words = O.prepareCaptions(g, ep.captions, ep.captionWords ?? 3);

  // ---------------------------------------------------------------- per-actor update
  const tmpPose = new Map();
  function place(c, s, sq) {
    const st = actorState(c.segs, s), stq = sq === s ? st : actorState(c.segs, sq);
    c.holder.position.set(st.x, st.y, st.z); c.holder.rotation.y = st.yaw * DEG;
    applyPose(c.ch, st.pose); c.holder.updateMatrixWorld(true);       // smooth pose: camera anchors
    const anchors = {}; for (const j of ['eyes', 'head', 'headTop', 'chest', 'hips', 'fist.R', 'fist.L', 'foot.L', 'foot.R', 'hand.R']) anchors[j] = c.ch.joint(j);
    applyPose(c.ch, stq.pose); c.holder.updateMatrixWorld(true);      // stepped pose: what we draw
    c.ch.speed = st.speed; c.ch.update(s);
    c.ch.setFist(FIST.has(stq.seg.do) ? 0.95 : 0.45);
    tmpPose.set(c.id, { st, anchors });
    return { st, anchors };
  }

  // ---------------------------------------------------------------- camera presets
  function camera(sh, u, f) {
    const c = cast[sh.on], { st, anchors: A } = tmpPose.get(sh.on);
    const yaw = st.yaw * DEG, F = V3(Math.sin(yaw), 0, Math.cos(yaw)), L = V3(Math.cos(yaw), 0, -Math.sin(yaw));
    const root = V3(st.x, st.y, st.z), side = sh.side ?? -1, push = sh.push ?? 0.08, e = ease(u);
    const other = sh.with ? tmpPose.get(sh.with) : null;
    const orbitPos = (tgt, angDeg, dist, h, camY) => { const an = angDeg * DEG; const p = tgt.clone().addScaledVector(F, Math.cos(an) * dist).addScaledVector(L, side * Math.sin(an) * dist); p.y = camY ?? tgt.y + h; return p; };
    const hs = Math.max(1, (c.ch.headR || 0.11) / 0.11); // big heads (house style) need the close-ups further back
    const P = { // name: [target, angle, dist, height, fov, camY]
      eyes: () => [A.eyes, 22, 0.5 * hs, 0, 26], face: () => [A.head, 28, 0.95 * hs, 0.03, 30],
      medium: () => [A.chest.clone().add(V3(0, 0.12, 0)), 35, 2.0, 0.06, 36], full: () => [A.hips.clone().add(V3(0, 0.12, 0)), 35, 4.3, 0, 40],
      lowWide: () => [A.chest, 22, 3.3, 0, 54, 0.3], wide: () => [A.hips, 40, 12, 0, 40, 4],
      side: () => [A.hips.clone().addScaledVector(F, sh.lead ?? 0.8), 90, 4.6, 0, 42],
      sideLow: () => [A.hips.clone().addScaledVector(F, sh.lead ?? 1.2), 95, 3.0, 0, 58, 0.18],
      front: () => [A.chest, 0, 3.2, 0, 44, 0.9],
    };
    let pos, tgt, fov, roll = sh.roll ?? ((sh.i % 2 ? 1 : -1) * 0.05);
    const kind = sh.cam || 'medium';
    if (P[kind]) {
      const [t0, ang, dist, h, fv, camY] = P[kind]();
      tgt = t0.clone(); const d = (sh.dist ?? dist) * (1 - push * e);
      pos = orbitPos(tgt, sh.angle ?? ang, d, sh.height ?? h, sh.camY ?? camY); fov = sh.fov ?? fv;
    } else if (kind === 'orbit') {
      tgt = A.chest.clone(); const [a0, a1] = sh.orbit || [90, 20];
      pos = orbitPos(tgt, lerp(a0, a1, e), (sh.dist ?? 3) * (1 - push * e), sh.height ?? 0.25, sh.camY); fov = sh.fov ?? 44;
    } else if (kind === 'hero') {
      tgt = A.head.clone().add(V3(0, -0.15, 0)); pos = orbitPos(tgt, sh.angle ?? 25, lerp(3.0, 1.7, e), 0, lerp(0.3, 0.95, e)); fov = lerp(48, 38, e);
    } else if (kind === 'behind') {
      tgt = A.head.clone().addScaledVector(F, 6).add(V3(0, -0.4, 0)); pos = A.head.clone().addScaledVector(F, -1.3 + 0.3 * e).addScaledVector(L, side * 0.45).add(V3(0, 0.15, 0)); fov = sh.fov ?? 50;
    } else if (kind === 'top') {
      tgt = root.clone().addScaledVector(F, 0.6); pos = root.clone().add(V3(0, 6.5 - 0.6 * e, 0)).addScaledVector(F, -1.0); fov = sh.fov ?? 46;
    } else if (kind === 'two' && other) {
      const B = other.anchors, mid = A.chest.clone().lerp(B.chest, 0.5), d = A.chest.distanceTo(B.chest);
      const axis = B.chest.clone().sub(A.chest).setY(0).normalize(), perp = V3(-axis.z, 0, axis.x).multiplyScalar(side);
      tgt = mid; pos = mid.clone().addScaledVector(perp, (sh.dist ?? Math.max(4.6, d * 2.8)) * (1 - push * e)).add(V3(0, sh.height ?? 0.15, 0)); fov = sh.fov ?? 42;
    } else if (kind === 'ots' && other) {
      const B = other.anchors, axis = B.head.clone().sub(A.head).setY(0).normalize(), perp = V3(-axis.z, 0, axis.x).multiplyScalar(side);
      pos = A.head.clone().addScaledVector(axis, -1.1).addScaledVector(perp, 0.5).add(V3(0, 0.12, 0)); tgt = B.head.clone().add(V3(0, -0.1, 0)); fov = sh.fov ?? 38;
    } else if (kind === 'fixed') {
      pos = V3(...sh.pos); tgt = V3(...sh.target); fov = sh.fov ?? 45;
    } else { tgt = A.chest.clone(); pos = orbitPos(tgt, 35, 2.2, 0.05); fov = 38; }
    // punch-in on the cut, shake from impacts
    fov *= 1 - 0.09 * (1 - easeOut(clamp((f - sh.a) / 0.13)));
    let shake = sh.shake ?? 0;
    if ((sh.fx || []).includes('speed')) shake += 0.012;
    for (const ev of filmEvents) { const dt = f - ev.t; if (dt < 0 || dt > 0.6) continue; shake += (ev.kind === 'land' ? 0.09 : 0.06) * Math.exp(-dt * (ev.kind === 'land' ? 7 : 8)); }
    if (shake) pos.add(V3(Math.sin(f * 91) * shake, Math.sin(f * 77 + 1) * shake, Math.sin(f * 63 + 2) * shake));
    cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.rotateZ(roll); cam.fov = fov; cam.updateProjectionMatrix();
    void c;
  }
  const scr = p => { if (!p) return null; const v = p.clone().project(cam); return v.z > 1 ? null : { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };

  // ---------------------------------------------------------------- dust (a function of story time, so any frame renders alone)
  function makeDust(s) {
    dust.begin();
    for (const c of Object.values(cast)) for (const sg of c.segs) {
      if ((sg.do === 'run' || sg.do === 'ninjaRun') && s > sg.t0 && s < sg.t1 + 0.5) {
        const step = sg.do === 'ninjaRun' ? 0.26 : 0.3;
        for (let k = 0; ; k++) { const sk = sg.t0 + step * (k + 0.5); if (sk > sg.t1 || sk > s) break; const age = s - sk; if (age > 0.5) continue;
          const u = (sk - sg.t0) / (sg.t1 - sg.t0), x = lerp(sg.x0, sg.x1, u), z = lerp(sg.z0, sg.z1, u), back = V3(Math.sin(sg.yaw * DEG), 0, Math.cos(sg.yaw * DEG)).multiplyScalar(-1);
          for (let j = 0; j < 3; j++) dust.put(V3(x, 0.1 + age * 0.4 * (j + 1), z).addScaledVector(back, 0.2 + age * 0.6 + j * 0.15).add(V3(0, 0, (k % 2 ? 0.1 : -0.1))), 0.25 + age * 1.0, 0.6 * (1 - age / 0.5)); }
      }
      if (sg.do === 'land' && s >= sg.t0 && s < sg.t0 + 1.2) { const age = s - sg.t0, r = rnd(9);
        for (let j = 0; j < 24; j++) { const an = j / 24 * Math.PI * 2 + r() * 0.2, d = (0.4 + 3.0 * (1 - Math.exp(-3.5 * age))) * (0.7 + r() * 0.5);
          dust.put(V3(sg.x0 + Math.cos(an) * d, 0.12 + age * 0.4 * r(), sg.z0 + Math.sin(an) * d * 0.6), 0.3 + age * 0.7, 0.55 * clamp(1 - age / 1.1)); } }
    }
    dust.end();
  }

  // ---------------------------------------------------------------- dialogue: [{ who, text, at, for, expr }] in film time
  const lines = (ep.dialogue || []).map(l => ({ ...l, for: l.for ?? Math.max(1.2, l.text.split(/\s+/).length * 0.38) }));
  const speaking = (id, f) => lines.find(l => l.who === id && f >= l.at && f < l.at + l.for);
  // mouth opening 0..1: syllable rhythm, closed between words and at the end of the line
  const mouth = (l, f) => { const t = f - l.at; if (t > l.for - 0.15) return 0;
    const v = Math.abs(Math.sin(t * 15.5)) * (0.55 + 0.45 * Math.abs(Math.sin(t * 4.1 + 1.3))); return v * (Math.sin(t * 2.3) > -0.85 ? 1 : 0.15); };

  // ---------------------------------------------------------------- one frame
  const grade = sh => O.GRADES[sh.grade || ep.grade || 'warm'] || 'none';
  function frame(f) {
    f = clamp(f, 0, DUR - 0.0001);
    const sh = shots.find(x => f >= x.a && f < x.b) || shots[shots.length - 1], t = f - sh.a, u = t / (sh.b - sh.a);
    if (sh.card) { O.card(g, t, f, sh.card); O.titleStrip(g, t, sh.title); O.captions(g, words, f, H * 0.86); O.banner(g, f - (ep.banner?.at ?? 1e9), ep.banner?.text); O.finish(g, f); return; }
    const s = sh.s0 + t * sh.rate;
    const twos = (sh.twos ?? ep.twos ?? true) && sh.rate > 0;
    const sq = twos ? sh.s0 + Math.floor(t * 12 + 1e-6) / 12 * sh.rate : s;
    for (const c of Object.values(cast)) {
      c.holder.visible = !(sh.hide || []).includes(c.id);
      const { st } = place(c, s, sq);
      const ln = speaking(c.id, f);
      const ex = ln?.expr || sh.expr?.[c.id] || st.expr || c.ch.spec.face?.expression || 'neutral';
      const blink = !sh.expr?.[c.id] && !st.expr && ((s + c.id.length * 0.7) % 3.3) < 0.09;
      c.ch.setExpression(blink ? 'blink' : ex);
      const mv = ln ? mouth(ln, f) : 0;
      if (c.ch.setMouth) c.ch.setMouth(mv); else if (mv > 0.45) c.ch.setExpression('talk');
      const auraOn = (sh.aura || []).includes(c.id) || st.seg.aura;
      c.aura.visible = !!auraOn && c.holder.visible;
      if (c.aura.visible) { const p = tmpPose.get(c.id).anchors.chest.clone(), away = p.clone().sub(cam.position).setY(0).normalize(); c.aura.position.copy(p).addScaledVector(away, 0.35).add(V3(0, 0.1, 0)); c.aura.userData.draw(f); }
    }
    camera(sh, u, f);
    // re-aim auras now the camera is placed
    for (const c of Object.values(cast)) if (c.aura.visible) { const p = tmpPose.get(c.id).anchors.chest.clone(), away = p.clone().sub(cam.position).setY(0).normalize(); c.aura.position.copy(p).addScaledVector(away, 0.35).add(V3(0, 0.1, 0)); }
    makeDust(s);
    syncLights(); renderer.render(scene, cam);

    // 2D compositing
    const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    O.sky(g, look, { dir, fov: cam.fov }, f);
    g.filter = grade(sh); g.drawImage(renderer.domElement, 0, 0); g.filter = 'none';
    O.glow(g, out, sh.glow ?? ep.glow ?? 0.22);
    const fx = sh.fx || [], A = tmpPose.get(sh.on).anchors;
    if (fx.includes('speed')) O.speedLines(g, f, sh.speedDir ?? 0);
    if (fx.includes('focus')) { const p = scr(A.chest); if (p) O.focusLines(g, f, p.x, p.y, 520, 0.22); }
    if (fx.includes('glint')) { const p = scr(A.eyes); const k = Math.sin(clamp((u - 0.35) / 0.3) * Math.PI); if (p) O.glint(g, p.x + 40, p.y - 10, k); }
    for (const c of Object.values(cast)) { const st = tmpPose.get(c.id).st, o = st.seg.orb || (sh.orb && sh.orb.on === c.id && sh.orb.color);
      if (o && c.holder.visible) { const p = scr(tmpPose.get(c.id).anchors[st.seg.orbHand === 'L' ? 'fist.L' : 'fist.R']); const pr = scr(tmpPose.get(c.id).anchors.head);
        const rad = p && pr ? clamp(Math.hypot(p.x - pr.x, p.y - pr.y) * 0.28, 25, 260) * (st.seg.orbSize ?? 1) : 0; if (p) O.orb(g, p.x, p.y, rad, f, typeof o === 'string' ? o : '#7fd0ff'); } }
    for (const ev of filmEvents) { const dt = f - ev.t; if (dt < 0 || dt > 0.6 || ev.shot !== sh.i) continue;
      const p = scr(tmpPose.get(ev.who).anchors[ev.joint] || tmpPose.get(ev.who).anchors.chest);
      if (p && ev.kind !== 'land' && dt < 0.45) { const k = dt / 0.45; O.focusLines(g, f, p.x, p.y, 260 + 500 * k, 0.45 * (1 - k)); O.shockRing(g, p.x, p.y, k); }
      if (ev.flash) O.impactFrame(g, dt); }
    if (fx.includes('freeze')) { O.freezeGrid(g); (sh.arrows || []).forEach((ar, i) => { const p = scr(A[ar.to] || A.chest); if (p) O.arrowTo(g, p.x + (ar.dx ?? (i % 2 ? -220 : 220)), p.y + (ar.dy ?? -230), p.x, p.y, ar.text, clamp((t - 0.2 - i * 0.5) / 0.2)); }); }
    for (const tg of sh.tags || []) { const c = tmpPose.get(tg.on || sh.on); const p = c && scr(c.anchors.headTop.clone().add(V3(0, 0.25, 0))); if (p) O.tag(g, p.x, p.y, tg.text, back01(t - (tg.at ?? 0.2)), tg.bg, tg.fg, tg.size); }
    O.titleStrip(g, t, sh.title);
    for (const l of lines) { if (f < l.at || f >= l.at + l.for + 0.1 || (sh.bubbles === false)) continue;
      const c = cast[l.who]; const p = c && c.holder.visible ? scr(tmpPose.get(l.who).anchors.headTop.clone().add(V3(0, 0.12, 0))) : null;
      const k = clamp((f - l.at) / 0.2) * clamp((l.at + l.for + 0.1 - f) / 0.1);
      O.bubble(g, p ? p.x : W / 2, p ? p.y : H * 0.55, l.text, k, l.name ?? c?.name ?? '', l.color); }
    O.captions(g, words, f, H * (sh.captionY ?? ep.captionY ?? 0.8));
    O.banner(g, f - (ep.banner?.at ?? 1e9), ep.banner?.text);
    O.finish(g, f, ep.finish);
  }
  const back01 = t => t <= 0 ? 0 : back(clamp(t / 0.25));

  return { frame, DUR, events: filmEvents.map(e => ({ t: +e.t.toFixed(3), kind: e.kind })), cuts: shots.map(s => +s.a.toFixed(3)), shots, cast };
}
