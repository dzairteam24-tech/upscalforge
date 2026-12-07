// Page entry. URL parameters:
//   ?ep=episodes/demo.json      an episode
//   ?char=ren                a turntable of one character (characters/ren.json), with its expressions
//   &render                     no live playback; the renderer calls window.seek(t) frame by frame
// Preview keys: space = pause, left/right = step 1/12 s, Home = start.
import * as THREE from 'three';
import { W, H } from './util.js';
import { makeDirector } from './director.js';
import { loadVRM } from './vrm.js';

const q = new URLSearchParams(location.search);
const loadJSON = async p => { const r = await fetch('/' + p.replace(/^\//, '')); if (!r.ok) throw new Error(`cannot load ${p} (${r.status})`); return r.json(); };

/** A character turntable as an episode: full body orbit, then face close-ups through the expressions. */
function turntable(name) {
  const ex = ['neutral', 'determined', 'shout', 'smile', 'angry', 'surprised'];
  return {
    world: { look: q.get('look') || 'day' }, glow: 0.25,
    cast: { hero: { character: name, at: [0, 0], face: 0, actions: [{ do: 'idle', for: 2.6 }, { do: 'stance', for: 1.4 }, { do: 'hero', for: 99 }] } },
    shots: [
      { len: 4, cam: 'orbit', orbit: [0, 360], dist: 4.2, height: 0.1, push: 0, roll: 0, twos: false },
      ...ex.map((e, i) => ({ len: 0.8, s: 4, rate: 0.3, cam: 'face', angle: [20, -25, 30, 0, -30, 15][i], expr: { hero: e }, roll: 0, title: [e] })),
    ],
  };
}

(async () => {
  try { const f = new FontFace('Cairo', 'url(/node_modules/@fontsource/cairo/files/cairo-arabic-900-normal.woff2)', { weight: '900' }); await f.load(); document.fonts.add(f);
    const f2 = new FontFace('Cairo', 'url(/node_modules/@fontsource/cairo/files/cairo-latin-900-normal.woff2)', { weight: '900', unicodeRange: 'U+0000-00FF' }); await f2.load(); document.fonts.add(f2);
    const f3 = new FontFace('Cairo', 'url(/node_modules/@fontsource/cairo/files/cairo-arabic-700-normal.woff2)', { weight: '700' }); await f3.load(); document.fonts.add(f3); } catch (e) { console.warn('font', e); }
  const ep = q.get('char') ? turntable(q.get('char')) : await loadJSON(q.get('ep') || 'episodes/demo.json');
  const specs = {};
  for (const [id, a] of Object.entries(ep.cast || {})) {
    const sp = typeof a.character === 'string' ? await loadJSON(`characters/${a.character}.json`) : a.character;
    specs[id] = { ...sp };
    if (sp.model) specs[id]._vrm = await loadVRM(sp.model); // a professional base model (models/<name>.vrm)
  }
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0x000000, 0);
  const out = document.getElementById('c');
  const D = makeDirector(ep, specs, renderer, out);
  window.DUR = D.DUR; window.EVENTS = D.events; window.CUTS = D.cuts; window.seek = D.frame;
  window.READY = true;
  if (q.has('render')) return;
  let t = 0, last = performance.now(), paused = false; const hud = document.getElementById('hud');
  addEventListener('keydown', e => { if (e.code === 'Space') paused = !paused; if (e.code === 'ArrowRight') t += 1 / 12; if (e.code === 'ArrowLeft') t -= 1 / 12; if (e.code === 'Home') t = 0; });
  (function loop(now) { if (!paused) t += (now - last) / 1000; last = now; t = ((t % D.DUR) + D.DUR) % D.DUR; D.frame(t); hud.textContent = t.toFixed(2) + ' / ' + D.DUR.toFixed(2) + (paused ? '  (paused)' : ''); requestAnimationFrame(loop); })(last);
})().catch(e => { window.LOADERR = String(e && e.stack || e); console.error(e); document.getElementById('hud').textContent = 'ERROR: ' + e; });
