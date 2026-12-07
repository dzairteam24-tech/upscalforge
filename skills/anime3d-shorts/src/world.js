// The set: lighting presets, a toon ground, props around an open lane along x, dust and aura sprites.
// The sky itself is painted in 2D behind the WebGL layer (overlay.js: sky()).
import * as THREE from 'three';
import { V3, rnd, col, lerp, clamp } from './util.js';
import { toon, inked, SHARED } from './toon.js';

export const LOOKS = {
  day:   { sky: ['#5aa6f0', '#a9d4fb', '#eaf4ff'], ground: '#8cc46a', path: '#d9c08e', light: [0.55, 0.8, 0.45], lightCol: '#fff6ea', rim: '#ffffff', rimK: 0.45, fog: '#cfe4fb', mount: '#86a9d6', clouds: '#ffffff', sun: '#fff7d6', leaf: '#4f9a52' },
  dusk:  { sky: ['#3b2a6e', '#e0627a', '#ffc27a'], ground: '#b9876a', path: '#e2b48a', light: [0.8, 0.35, -0.5], lightCol: '#ffd9b0', rim: '#ffb070', rimK: 0.8, fog: '#f0a08a', mount: '#8a5a8e', clouds: '#ffd0b8', sun: '#ffe2a0', leaf: '#6f8a4a' },
  night: { sky: ['#070b22', '#1c2a5e', '#3d4f8f'], ground: '#3b4a6a', path: '#59688a', light: [-0.4, 0.7, 0.5], lightCol: '#b9c8ff', rim: '#8fb0ff', rimK: 0.9, fog: '#26335e', mount: '#1f2a50', clouds: '#5a6aa0', sun: '#f4f6ff', stars: true, leaf: '#24485a' },
  storm: { sky: ['#1d2230', '#3f4a5e', '#7d8798'], ground: '#5a6058', path: '#7d7a6e', light: [0.3, 0.9, 0.3], lightCol: '#dfe6f0', rim: '#cfe0ff', rimK: 0.6, fog: '#6c7484', mount: '#3a4150', clouds: '#8a93a3', sun: '#dfe6f0', leaf: '#3d5a44' },
};

export function buildWorld(scene, opts = {}) {
  const L = { ...LOOKS[opts.look || 'day'], ...(opts.colors || {}) };
  SHARED.uLight.value.set(...L.light).normalize();
  SHARED.uLightCol.value = col(L.lightCol);
  SHARED.uRimCol.value = col(L.rim); SHARED.uRim.value = L.rimK;
  SHARED.uFogCol.value = col(L.fog);
  SHARED.uFogNear.value = opts.fogNear ?? 25; SHARED.uFogFar.value = opts.fogFar ?? 140;
  const r = rnd(opts.seed ?? 5);
  const world = new THREE.Group(); scene.add(world);

  // ground: a big disc with a painted texture (grass/dirt patches and a path along x)
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d');
  g.fillStyle = L.ground; g.fillRect(0, 0, 1024, 1024);
  const gc = col(L.ground);
  for (let i = 0; i < 900; i++) { const c = gc.clone().multiplyScalar(lerp(0.86, 1.12, r())); g.fillStyle = '#' + c.getHexString(); g.globalAlpha = 0.55;
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 6 + r() * 30, 3 + r() * 10, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(24, 24); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(300, 64), toon('#ffffff', { map: tex, band: -2 }));
  ground.rotation.x = -Math.PI / 2; world.add(ground);
  if (opts.path !== false) { // the lane where the action happens
    const pc = document.createElement('canvas'); pc.width = 64; pc.height = 512; const p = pc.getContext('2d');
    const gr = p.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.2, L.path); gr.addColorStop(0.8, L.path); gr.addColorStop(1, 'rgba(0,0,0,0)');
    p.fillStyle = gr; p.fillRect(0, 0, 64, 512); const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace;
    const path = new THREE.Mesh(new THREE.PlaneGeometry(220, 4.5), toon('#ffffff', { map: pt, transparent: true, band: -2, depthWrite: false }));
    path.rotation.x = -Math.PI / 2; path.position.y = 0.005; world.add(path);
  }
  // distant mountains
  const mm = toon(L.mount, { band: -0.2 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + r() * 0.2, d = 150 + r() * 60, h = 25 + r() * 45;
    const m = new THREE.Mesh(new THREE.ConeGeometry(h * 1.2, h, 6), mm); m.position.set(Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d); m.rotation.y = r() * 3; world.add(m); }
  // props, kept out of the lane |z| < 3.5 between x = -40 and 40
  const props = opts.props ?? 'field';
  const rock = toon('#8f8a85'), trunk = toon('#7a5236'), leaf = toon(L.leaf, { ring: col(L.leaf).lerp(col('#ffffff'), 0.4) }), post = toon('#a8743f');
  const free = (x, z) => Math.abs(z) > 3.8 || Math.abs(x) > 40;
  let placed = 0;
  while (placed < (opts.density ?? 70)) {
    const x = (r() - 0.5) * 120, z = (r() - 0.5) * 120; if (!free(x, z)) continue; placed++;
    const k = r();
    if (k < 0.45) { const s = 0.4 + r() * 1.4; const m = inked(new THREE.DodecahedronGeometry(s, 0), rock, 2.4); m.position.set(x, s * 0.4, z); m.rotation.set(r(), r(), r()); world.add(m); }
    else if (k < 0.85 || props === 'forest') { // a toon tree: trunk + three leaf blobs
      const t = new THREE.Group(), h = 2.5 + r() * 3; t.add(inked(new THREE.CylinderGeometry(0.15, 0.25, h, 7), trunk, 2.4)); t.children[0].position.y = h / 2;
      for (let j = 0; j < 3; j++) { const b = inked(new THREE.IcosahedronGeometry(1.1 + r() * 0.9, 1), leaf, 2.6); b.position.set((r() - 0.5) * 1.2, h + j * 0.7, (r() - 0.5) * 1.2); t.add(b); }
      t.position.set(x, 0, z); world.add(t);
    } else { const m = inked(new THREE.CylinderGeometry(0.12, 0.14, 1.4, 8), post, 2.2); m.position.set(x, 0.7, z); world.add(m); }
  }
  // dust puffs and auras (sprites)
  const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; for (const [px, py, pr] of [[64, 70, 40], [40, 76, 26], [88, 74, 28], [64, 48, 28]]) { x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 84, 128, 44);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const dustCol = opts.dust || (opts.look === 'night' ? '#8a96b8' : opts.look === 'dusk' ? '#f0c9a0' : '#e8dcc0');
  const PUFFS = []; for (let i = 0; i < 220; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: dustCol, transparent: true, depthWrite: false })); s.visible = false; world.add(s); PUFFS.push(s); }
  let pi = 0;
  const dust = {
    begin() { pi = 0; },
    put(p, size, op) { if (pi >= PUFFS.length) return; const s = PUFFS[pi++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = clamp(op); },
    end() { for (; pi < PUFFS.length; pi++) PUFFS[pi].visible = false; },
  };
  return { world, look: L, dust };
}

/** An aura flame sprite that sits behind a character (the body hides it where they overlap). */
export function makeAura(color = '#4aa8ff') {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.NormalBlending }));
  sp.scale.set(1.9, 3.6, 1); sp.visible = false;
  const c = col(color), core = c.clone().lerp(new THREE.Color(1, 1, 1), 0.6);
  sp.userData.draw = t => {
    const x = cv.getContext('2d'); x.clearRect(0, 0, 256, 512);
    for (const [k, cc, a] of [[1, c, 0.55], [0.72, c, 0.75], [0.45, core, 0.85]]) {
      x.fillStyle = `rgba(${cc.r * 255 | 0},${cc.g * 255 | 0},${cc.b * 255 | 0},${a})`; x.beginPath();
      for (let i = 0; i <= 48; i++) { const an = i / 48 * Math.PI * 2, up = Math.sin(an) < 0;
        const flick = 1 + 0.22 * Math.sin(an * 7 + t * 21) + 0.12 * Math.sin(an * 13 - t * 33);
        const rx = 105 * k * flick, ry = (up ? 235 : 150) * k * (up ? flick * 1.1 : 1);
        x.lineTo(128 + Math.cos(an) * rx, 330 + Math.sin(an) * ry); }
      x.fill(); }
    tex.needsUpdate = true;
  };
  return sp;
}
