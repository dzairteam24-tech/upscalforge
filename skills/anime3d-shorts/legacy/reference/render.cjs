// node render.cjs [out.mp4] [stills t,t,...]: serves this folder, renders 10 s at 60 fps, 1080x1920 (frames in order, so hair physics flows)
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const [OUT = 'out/test.mp4', stills] = process.argv.slice(2), FPS = 60, ROOT = __dirname;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
(async () => {
  fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 540, height: 960 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?render${process.env.HERO ? '&hero=' + process.env.HERO : ''}${process.env.CUT ? '&cut=' + process.env.CUT : ''}`);
  await pg.waitForFunction('window.READY===true || window.LOADERR', null, { timeout: 120000 });
  const le = await pg.evaluate('window.LOADERR'); if (le) { console.error('LOAD', le, errs); process.exit(1); }
  console.log(JSON.stringify(await pg.evaluate('window.DEBUG')));
  const grab = async t => Buffer.from((await pg.evaluate(t => { window.seek(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, t)).split(',')[1], 'base64');
  if (stills) { for (const t of stills.split(',')) { for (let k = 8; k >= 1; k--) await pg.evaluate(t => window.seek(t), +t - k / FPS); fs.writeFileSync(path.join(ROOT, `out/s_${t}.jpg`), await grab(+t)); } }
  else { const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-r', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT]);
    const N = Math.round((await pg.evaluate('window.DUR')) * FPS); for (let i = 0; i < N; i++) { const buf = await grab(i / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 120 === 0) console.log('frame', i); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  if (errs.length) console.error('PAGE ERRORS', errs.slice(0, 5));
  await b.close(); srv.close(); console.log('done');
})();
