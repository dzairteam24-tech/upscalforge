#!/usr/bin/env node
// Render an episode (or a character turntable) to MP4, or to still images.
//
//   node render.mjs episodes/demo.json                    full video -> out/demo.mp4
//   node render.mjs episodes/demo.json --stills 0.5,3.2   stills -> out/demo_s_0.5.jpg ...
//   node render.mjs episodes/demo.json --sheet 12         12 evenly spaced stills in one contact sheet
//   node render.mjs --char naruto                         turntable of characters/naruto.json
// Options: --out file.mp4  --fps 30 (default 30; 60 for smoother camera)  --workers N (parallel browsers)
//          --from 2 --to 5 (a time range)  --audio voice.m4a (mux a voice you own)  --sfx (auto hit/land sounds)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('playwright')); }

// ---------------------------------------------------------------- arguments
const argv = process.argv.slice(2), opt = {}; const pos = [];
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith('--')) { const k = a.slice(2), v = argv[i + 1]; if (v === undefined || v.startsWith('--')) opt[k] = true; else { opt[k] = v; i++; } } else pos.push(a); }
const EP = pos[0], CHAR = opt.char;
if (!EP && !CHAR) { console.error('usage: node render.mjs episodes/<name>.json [--stills t,t | --sheet N] [--out f.mp4] [--fps 30] [--workers N] [--audio a.m4a] [--sfx]\n       node render.mjs --char <name>'); process.exit(2); }
const NAME = CHAR ? 'char_' + CHAR : path.basename(EP, '.json');
const FPS = +(opt.fps || 30), OUT = path.resolve(opt.out || path.join(ROOT, 'out', NAME + '.mp4'));
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });

// ---------------------------------------------------------------- static server for the studio
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const URL0 = `http://127.0.0.1:${srv.address().port}/studio/index.html?render&` + (CHAR ? 'char=' + encodeURIComponent(CHAR) + (opt.look ? '&look=' + opt.look : '') : 'ep=' + encodeURIComponent(path.relative(ROOT, path.resolve(EP)).split(path.sep).join('/')));

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function openPage() {
  const pg = await browser.newPage({ viewport: { width: 540, height: 960 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/GPU stall|GL Driver/.test(m.text())) errs.push(m.text()); });
  await pg.goto(URL0);
  await pg.waitForFunction('window.READY === true || window.LOADERR', null, { timeout: 180000 });
  const le = await pg.evaluate('window.LOADERR'); if (le) throw new Error('page failed to load:\n' + le + '\n' + errs.join('\n'));
  return { pg, errs };
}
const grab = (pg, t) => pg.evaluate(t => { window.seek(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, t).then(d => Buffer.from(d.split(',')[1], 'base64'));
function run(cmd, args, input) {
  return new Promise((res, rej) => { const p = spawn(cmd, args, { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'] }); let err = '';
    p.stderr.on('data', d => err += d); p.on('close', c => c === 0 ? res() : rej(new Error(`${cmd} failed (${c}):\n${err.slice(-2000)}`))); if (input) input(p.stdin); });
}

try {
  const first = await openPage();
  const DUR = await first.pg.evaluate('window.DUR'), EVENTS = await first.pg.evaluate('window.EVENTS');
  const t0 = +(opt.from || 0), t1 = Math.min(DUR, +(opt.to || DUR));
  console.log(`${NAME}: ${DUR.toFixed(2)} s, ${EVENTS.length} impact events`);

  if (opt.stills || opt.sheet) {
    const times = opt.stills ? String(opt.stills).split(',').map(Number) : Array.from({ length: +opt.sheet }, (_, i) => +(t0 + (t1 - t0) * (i + 0.5) / +opt.sheet).toFixed(2));
    const files = [];
    for (const t of times) { const f = path.join(ROOT, 'out', `${NAME}_s_${t}.jpg`); fs.writeFileSync(f, await grab(first.pg, t)); files.push(f); console.log('still', path.relative(process.cwd(), f)); }
    if (opt.sheet) { const cols = Math.min(times.length, 6), rows = Math.ceil(times.length / cols), sheet = path.join(ROOT, 'out', `${NAME}_sheet.jpg`);
      const inputs = files.flatMap(f => ['-i', f]), pads = Array.from({ length: cols * rows - files.length }, () => ['-f', 'lavfi', '-i', 'color=c=black:s=1080x1920']).flat();
      const n = cols * rows, layout = Array.from({ length: n }, (_, i) => `${(i % cols) * 360}_${Math.floor(i / cols) * 640}`).join('|');
      await run('ffmpeg', ['-y', '-v', 'error', ...inputs, ...pads, '-filter_complex', Array.from({ length: n }, (_, i) => `[${i}:v]scale=360:640[v${i}]`).join(';') + ';' + Array.from({ length: n }, (_, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:layout=${layout}`, '-frames:v', '1', '-q:v', '3', sheet]);
      for (const f of files) fs.unlinkSync(f);
      console.log('sheet', path.relative(process.cwd(), sheet)); }
  } else {
    const N = Math.round((t1 - t0) * FPS), W = Math.max(1, Math.min(+(opt.workers || Math.max(1, Math.floor(os.cpus().length / 2))), 8, Math.ceil(N / 30)));
    const chunks = Array.from({ length: W }, (_, i) => [Math.floor(N * i / W), Math.floor(N * (i + 1) / W)]);
    const parts = chunks.map((_, i) => path.join(ROOT, 'out', `.${NAME}_part${i}.mp4`));
    const started = Date.now(); let done = 0;
    console.log(`rendering ${N} frames at ${FPS} fps with ${W} worker(s)`);
    await Promise.all(chunks.map(async ([a, b], i) => {
      const { pg, errs } = i === 0 ? first : await openPage();
      await run('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', String(FPS), parts[i]], async stdin => {
        for (let k = a; k < b; k++) { const buf = await grab(pg, t0 + k / FPS); if (!stdin.write(buf)) await new Promise(r => stdin.once('drain', r)); done++;
          if (done % 60 === 0) { const el = (Date.now() - started) / 1000; console.log(`frame ${done}/${N}  ${(done / el).toFixed(1)} fps  eta ${Math.round((N - done) / (done / el))} s`); } }
        stdin.end(); });
      if (errs.length) console.warn(`worker ${i} page messages:`, errs.slice(0, 5));
    }));
    const list = path.join(ROOT, 'out', `.${NAME}_parts.txt`); fs.writeFileSync(list, parts.map(p => `file '${p}'`).join('\n'));
    const silent = OUT.replace(/\.mp4$/, '') + '.video.mp4';
    await run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', opt.audio || opt.sfx ? silent : OUT]);
    for (const p of [...parts, list]) fs.unlinkSync(p);
    if (opt.audio || opt.sfx) { await mux(silent, OUT, t1 - t0, EVENTS.filter(e => e.t >= t0 && e.t < t1).map(e => ({ ...e, t: e.t - t0 }))); fs.unlinkSync(silent); }
    console.log(`done in ${Math.round((Date.now() - started) / 1000)} s -> ${path.relative(process.cwd(), OUT)}`);
  }
} catch (e) { console.error(String(e.stack || e)); process.exitCode = 1; }
finally { await browser.close(); srv.close(); }

// ---------------------------------------------------------------- sound: voice + generated impact sounds
async function mux(video, out, dur, events) {
  const sfxDir = path.join(ROOT, 'out', '.sfx'); fs.mkdirSync(sfxDir, { recursive: true });
  const SFX = {
    hit: 'anoisesrc=d=0.35:c=brown:a=0.9,lowpass=f=1400,afade=t=out:st=0.02:d=0.33[a];sine=f=70:d=0.35,afade=t=out:d=0.35,volume=1.6[b];[a][b]amix=inputs=2:normalize=0',
    land: 'anoisesrc=d=0.8:c=brown:a=1,lowpass=f=600,afade=t=out:st=0.03:d=0.75[a];sine=f=48:d=0.7,afade=t=out:d=0.7,volume=2.2[b];[a][b]amix=inputs=2:normalize=0',
    whoosh: 'anoisesrc=d=0.4:c=pink:a=0.6,bandpass=f=1500:w=1200,afade=t=in:d=0.18,afade=t=out:st=0.2:d=0.2',
  };
  for (const [k, f] of Object.entries(SFX)) { const p = path.join(sfxDir, k + '.wav'); if (!fs.existsSync(p)) await run('ffmpeg', ['-y', '-v', 'error', '-filter_complex', f, '-ar', '44100', '-ac', '2', p]); }
  const inputs = ['-i', video], filters = [], mixes = []; let n = 1;
  if (opt.audio) { inputs.push('-i', path.resolve(opt.audio)); mixes.push(`[${n++}:a]`); }
  else { inputs.push('-f', 'lavfi', '-t', String(dur), '-i', 'anullsrc=r=44100:cl=stereo'); mixes.push(`[${n++}:a]`); }
  if (opt.sfx) for (const e of events) {
    const kind = e.kind === 'land' ? 'land' : 'hit';
    for (const [k, dt, vol] of [[kind, 0, 0.9], ...(kind === 'hit' ? [['whoosh', -0.18, 0.5]] : [])]) {
      const at = Math.max(0, e.t + dt); inputs.push('-i', path.join(sfxDir, k + '.wav'));
      filters.push(`[${n}:a]adelay=${Math.round(at * 1000)}|${Math.round(at * 1000)},volume=${vol}[s${n}]`); mixes.push(`[s${n}]`); n++; }
  }
  filters.push(`${mixes.join('')}amix=inputs=${mixes.length}:normalize=0:duration=first,alimiter=limit=0.95[aout]`);
  await run('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', filters.join(';'), '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
}
