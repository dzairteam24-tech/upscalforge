// The 2D layer: painted sky, anime effects, captions, titles, cards, glow, grain and vignette.
import { W, H, clamp, lerp, back, easeOut, rnd, css, col } from './util.js';

export const FONT = '"Cairo", "Noto Sans Arabic", "DejaVu Sans", sans-serif';
export const INK = '#17121a', PAPER = '#f3e6c8', YELLOW = '#ffd23a';
const isRTL = s => /[֐-ࣿ]/.test(s);

/** Colour grades for drawImage of the 3D layer. */
export const GRADES = {
  none: 'none',
  warm: 'saturate(1.12) contrast(1.04) sepia(.08)',
  cool: 'saturate(1.05) hue-rotate(-8deg) contrast(1.05)',
  vivid: 'saturate(1.3) contrast(1.08)',
  blueprint: 'grayscale(1) sepia(.5) hue-rotate(170deg) saturate(1.8) contrast(1.15) brightness(.95)',
  mono: 'grayscale(1) contrast(1.35)',
  manga: 'grayscale(1) contrast(1.9) brightness(1.05)',
  flashback: 'sepia(.65) saturate(.8) contrast(.95) brightness(1.05)',
  night: 'saturate(.9) brightness(.92) hue-rotate(8deg)',
};

// ---------------------------------------------------------------- sky
export function sky(g, look, cam, f) {
  // horizon height on screen from the camera pitch; clouds slide with the camera yaw
  const pitch = Math.asin(clamp(cam.dir.y, -1, 1)), yaw = Math.atan2(cam.dir.x, cam.dir.z);
  const horizon = H / 2 + Math.tan(pitch) / Math.tan(cam.fov * Math.PI / 360) * H / 2;
  const [top, mid, low] = look.sky;
  const gr = g.createLinearGradient(0, horizon - H * 1.1, 0, horizon); gr.addColorStop(0, top); gr.addColorStop(0.65, mid); gr.addColorStop(1, low);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const pxPerRad = H / 2 / Math.tan(cam.fov * Math.PI / 360);
  if (look.stars) { const r = rnd(41); g.fillStyle = '#ffffff'; for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, e = r() * 1.2; const x = ((a - yaw) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; const sx = W / 2 + x * pxPerRad, sy = horizon - e * pxPerRad; if (sx > -5 && sx < W + 5 && sy < horizon) { g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(f * 2 + i)); g.fillRect(sx, sy, 3, 3); } } g.globalAlpha = 1; }
  // sun or moon
  { const a = Math.atan2(look.light[0], look.light[2]), e = 0.35; let x = ((a - yaw) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    const sx = W / 2 + x * pxPerRad, sy = horizon - e * pxPerRad;
    if (Math.abs(x) < 1.2) { const rg = g.createRadialGradient(sx, sy, 10, sx, sy, 420); rg.addColorStop(0, look.sun); rg.addColorStop(0.15, look.sun + 'cc'); rg.addColorStop(1, look.sun + '00'); g.fillStyle = rg; g.fillRect(sx - 420, sy - 420, 840, 840);
      g.fillStyle = look.sun; g.beginPath(); g.arc(sx, sy, 70, 0, 7); g.fill(); } }
  // anime cumulus: soft blobs with a flat shaded base, parallax by distance
  const r = rnd(19);
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2, e = 0.08 + r() * 0.5, s = 0.6 + r() * 1.2, drift = f * 0.004 * (1 + r());
    let x = ((a + drift - yaw) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    const cx = W / 2 + x * pxPerRad, cy = horizon - e * pxPerRad, sz = 160 * s * (pxPerRad / 1300);
    if (cx < -sz * 4 || cx > W + sz * 4) continue;
    const c = col(look.clouds), shade = css(c.clone().multiplyScalar(0.82).lerp(col(look.sky[1]), 0.25));
    const blobs = [[0, 0, 1], [-1.1, 0.25, 0.75], [1.1, 0.2, 0.8], [-0.5, -0.45, 0.7], [0.55, -0.5, 0.75], [1.9, 0.35, 0.5], [-1.9, 0.4, 0.5]];
    g.fillStyle = shade; for (const [bx, by, br] of blobs) { g.beginPath(); g.arc(cx + bx * sz, cy + by * sz + sz * 0.12, br * sz, 0, 7); g.fill(); }
    g.fillStyle = css(c); for (const [bx, by, br] of blobs) { g.beginPath(); g.arc(cx + bx * sz - sz * 0.05, cy + by * sz - sz * 0.05, br * sz * 0.92, 0, 7); g.fill(); }
  }
}

// ---------------------------------------------------------------- action effects
export function speedLines(g, f, dir = 0, alpha = 0.7) {
  const r = rnd(Math.floor(f * 30) + 11); g.save(); g.translate(W / 2, H / 2); g.rotate(dir); g.translate(-W / 2, -H / 2);
  g.strokeStyle = `rgba(255,250,240,${alpha})`; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const y = r() * H, x = r() * W * 1.4 - W * 0.2, L = 150 + r() * 650; g.lineWidth = 2 + r() * 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x - L, y - L * 0.08); g.stroke(); }
  g.restore();
}
export function focusLines(g, f, cx, cy, inner, alpha, color = '20,12,10') {
  const r = rnd(Math.floor(f * 20) + 5); g.fillStyle = `rgba(${color},${alpha})`;
  for (let i = 0; i < 90; i++) { const a = r() * Math.PI * 2, w = 0.004 + r() * 0.012, r0 = inner * (0.9 + r() * 0.6), r1 = 2400;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1); g.lineTo(cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1); g.closePath(); g.fill(); }
}
export function shockRing(g, x, y, t, color = '255,250,235') {
  g.strokeStyle = `rgba(${color},${0.9 * (1 - t)})`; g.lineWidth = 26 * (1 - t) + 4; g.beginPath(); g.ellipse(x, y, 60 + 520 * easeOut(t), 40 + 360 * easeOut(t), -0.3, 0, 7); g.stroke();
}
/** The impact frame: invert for a frame or two, then a warm flash. */
export function impactFrame(g, t) {
  if (t < 0.05) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  else if (t < 0.1) { g.fillStyle = 'rgba(255,240,210,.55)'; g.fillRect(0, 0, W, H); }
}
export function glint(g, x, y, k) {
  if (k <= 0) return; k *= 260; g.fillStyle = '#fffdf0';
  g.beginPath(); g.moveTo(x - k, y); g.lineTo(x, y - k * 0.12); g.lineTo(x + k, y); g.lineTo(x, y + k * 0.12); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(x, y - k * 0.6); g.lineTo(x + k * 0.08, y); g.lineTo(x, y + k * 0.6); g.lineTo(x - k * 0.08, y); g.closePath(); g.fill();
}
/** A spinning energy ball in the hand (screen space), any colour. */
export function orb(g, x, y, rad, f, color = '#7fd0ff') {
  const c = col(color), rgb = `${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0}`;
  const gl = g.createRadialGradient(x, y, rad * 0.2, x, y, rad * 2.4); gl.addColorStop(0, `rgba(${rgb},.75)`); gl.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gl; g.beginPath(); g.arc(x, y, rad * 2.4, 0, 7); g.fill();
  g.fillStyle = `rgba(${rgb},.9)`; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const a0 = f * 14 + i * 0.9; g.lineWidth = 3 + (i % 3) * 2; g.beginPath(); g.ellipse(x, y, rad * (0.45 + 0.08 * i), rad * (0.25 + 0.1 * (i % 4)), a0, 0, 4.2); g.stroke(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, rad * 0.35, 0, 7); g.fill();
}

// ---------------------------------------------------------------- text
/** Split timed lines into timed words (2-3 per caption line). lines: [[start, end, text], ...] */
export function prepareCaptions(g, lines, maxWords = 3) {
  const words = []; let line = 0; g.font = `900 84px ${FONT}`;
  for (const [a, b, text] of lines || []) {
    const ws = text.split(/\s+/).filter(Boolean), tot = ws.reduce((n, w) => n + w.length + 2, 0); let t = a, cur = 0, cw = 0;
    for (const w of ws) { const d = (b - a) * (w.length + 2) / tot, ww = g.measureText(w + ' ').width;
      if (cur && (cur >= maxWords || cw + ww > 900)) { line++; cur = 0; cw = 0; }
      cur++; cw += ww; words.push({ w: w.replace(/_/g, ' '), a: t, b: t + d, line }); t += d; }
    line++;
  }
  return words;
}
export function captions(g, words, f, y = H * 0.78, style = {}) {
  const i = words.findIndex(x => f >= x.a && f < x.b + 0.12); if (i < 0) return; const cur = words[i], ln = words.filter(x => x.line === cur.line);
  const size = style.size || 84; g.save(); g.font = `900 ${size}px ${FONT}`; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const rtl = isRTL(ln.map(x => x.w).join(' ')); const ws = ln.map(x => g.measureText(x.w).width), gap = 26, tw = ws.reduce((p, q) => p + q, 0) + gap * (ln.length - 1);
  let xx = rtl ? W / 2 + tw / 2 : W / 2 - tw / 2;
  ln.forEach((x, k) => { const on = x === cur, k2 = on ? back(clamp((f - x.a) / 0.12)) : 1, sc = on ? lerp(0.85, 1.1, k2) : 1;
    const cx = rtl ? xx - ws[k] / 2 : xx + ws[k] / 2;
    g.save(); g.translate(cx, y); g.scale(sc, sc); g.globalAlpha = f >= x.a ? 1 : 0.4; g.textAlign = 'center'; g.direction = rtl ? 'rtl' : 'ltr';
    g.strokeStyle = '#0d0a08'; g.lineWidth = size * 0.24; g.strokeText(x.w, 0, 0); g.fillStyle = on ? (style.active || YELLOW) : '#ffffff'; g.fillText(x.w, 0, 0); g.restore();
    xx += rtl ? -(ws[k] + gap) : ws[k] + gap; });
  g.restore();
}
function fitFont(g, text, weight, size, maxW) { g.font = `${weight} ${size}px ${FONT}`; const w = g.measureText(text).width; if (w > maxW) g.font = `${weight} ${Math.floor(size * maxW / w)}px ${FONT}`; }
/** A torn-paper title strip at the top: [big, small]. */
export function titleStrip(g, t, [big, small] = []) {
  if (!big) return; const k = back(clamp(t / 0.25));
  g.save(); g.translate(W / 2, H * 0.115); g.rotate(-0.025); g.scale(lerp(0.6, 1, k), lerp(0.6, 1, k)); g.globalAlpha = clamp(t / 0.08);
  g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(-470, -95); g.lineTo(465, -88); g.lineTo(478, small ? 120 : 70); g.lineTo(-462, small ? 128 : 78); g.closePath(); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; fitFont(g, big, 900, 92, 860); g.direction = isRTL(big) ? 'rtl' : 'ltr'; g.fillText(big, 0, -14);
  if (small) { g.fillStyle = '#b3141f'; fitFont(g, small, 700, 50, 860); g.fillText(small, 0, 78); }
  g.restore();
}
/** A name tag that points at someone: an ink box with a yellow label. */
export function tag(g, x, y, text, k = 1, bg = INK, fg = YELLOW, size = 52) {
  if (k <= 0) return; g.save(); g.translate(clamp(x, 240, W - 240), clamp(y, 300, H - 300)); g.rotate(-0.04); g.scale(k, k); g.font = `900 ${size}px ${FONT}`;
  const tw = g.measureText(text).width + 50; g.fillStyle = bg; g.fillRect(-tw / 2, -size * 0.75, tw, size * 1.5); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4); g.restore();
}
export function banner(g, t, text) {
  if (t < 0 || !text) return; const k = back(clamp(t / 0.35)), y = H * 0.87;
  g.save(); g.translate(W / 2, y); g.rotate(-0.07); g.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); g.globalAlpha = clamp(t / 0.08);
  g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-500, -140); g.lineTo(490, -128); g.lineTo(505, 118); g.lineTo(-488, 132); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d42a2a'; g.fillRect(-470, 70, 940, 26);
  fitFont(g, text, 900, 120, 900); g.direction = isRTL(text) ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(text, 0, -18);
  g.restore(); if (t < 2 / 60) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, 0, W, H); }
}
/** A full-screen explainer card: ink on paper, lines pop in one by one. card: { lines: [..], big, color } */
export function card(g, t, f, c) {
  g.fillStyle = c.dark ? '#15101a' : PAPER; g.fillRect(0, 0, W, H);
  g.fillStyle = c.dark ? 'rgba(120,90,200,.10)' : 'rgba(22,17,15,.07)'; for (let y = 0; y < H; y += 26) for (let x = (y / 26 % 2) * 13; x < W; x += 26) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); }
  const z = 1 + 0.03 * t; g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.rotate(0.008 * Math.sin(f * 1.3)); g.translate(-W / 2, -H / 2);
  if (c.big) { const k = back(clamp(t / 0.3)); g.save(); g.translate(W / 2, H * 0.36); g.scale(k, k); g.rotate(-0.05); fitFont(g, c.big, 900, 260, 950); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 26; g.strokeStyle = INK; g.strokeText(c.big, 0, 0); g.fillStyle = c.color || '#d42a2a'; g.fillText(c.big, 0, 0); g.restore(); }
  (c.lines || []).forEach((ln, i) => { const k = back(clamp((t - 0.25 - i * 0.35) / 0.25)); if (k <= 0) return; g.save(); g.translate(W / 2, H * 0.55 + i * 130); g.scale(k, k);
    fitFont(g, ln, 900, 76, 920); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = isRTL(ln) ? 'rtl' : 'ltr'; g.fillStyle = c.dark ? PAPER : INK; g.fillText(ln, 0, 0); g.restore(); });
  g.restore();
}
/** Blueprint grid and labelled arrows for a freeze-frame explanation. */
export function freezeGrid(g) { g.save(); g.strokeStyle = 'rgba(220,240,255,.12)'; g.lineWidth = 2; for (let x = 0; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.restore(); }
export function arrowTo(g, ax, ay, bx, by, label, alpha) {
  if (alpha <= 0) return; g.save(); g.globalAlpha = alpha; g.lineCap = 'round';
  for (const [c, w] of [[INK, 16], ['#fffaf0', 8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    const a = Math.atan2(by - ay, bx - ax); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - 40 * Math.cos(a - 0.5), by - 40 * Math.sin(a - 0.5)); g.moveTo(bx, by); g.lineTo(bx - 40 * Math.cos(a + 0.5), by - 40 * Math.sin(a + 0.5)); g.stroke(); }
  g.font = `900 46px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(label).width + 40, lx = clamp(ax, tw / 2 + 20, W - tw / 2 - 20);
  g.fillStyle = INK; g.fillRect(lx - tw / 2, ay - 38, tw, 76); g.fillStyle = YELLOW; g.fillText(label, lx, ay + 2); g.restore();
}

// ---------------------------------------------------------------- finish: glow, grain, vignette
const small = document.createElement('canvas'); small.width = 270; small.height = 480; const sg = small.getContext('2d');
/** Soft anime "diffusion" glow: bright parts bloom a little. */
export function glow(g, src, k = 0.35) {
  if (k <= 0) return; sg.filter = 'brightness(.55) contrast(3.2) blur(5px)'; sg.clearRect(0, 0, 270, 480); sg.drawImage(src, 0, 0, 270, 480); sg.filter = 'none';
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = k; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, W, H); g.restore();
}
const NOISE = document.createElement('canvas'); NOISE.width = NOISE.height = 512;
{ const c = NOISE.getContext('2d'), d = c.createImageData(512, 512), r = rnd(3); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }
export function finish(g, f, opts = {}) {
  g.globalAlpha = opts.grain ?? 0.03; const o = rnd(Math.floor(f * 60) + 1); g.drawImage(NOISE, -o() * 512, -o() * 512, W + 1024, H + 1024); g.globalAlpha = 1;
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(20,5,15,${opts.vignette ?? 0.45})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}

/**
 * A speech bubble: paper box with an ink border and a tail pointing at (tx, ty), the speaker's head.
 * k: pop-in (0..1). name: optional speaker label on the box. Wraps the text to fit 820 px.
 */
export function bubble(g, tx, ty, text, k = 1, name = '', color = PAPER) {
  if (k <= 0 || !text) return;
  g.save(); const size = 60; g.font = `800 ${size}px ${FONT}`; const rtl = isRTL(text); g.direction = rtl ? 'rtl' : 'ltr';
  const words = text.split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > 820 && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  const lh = size * 1.35, bw = Math.max(...lines.map(l => g.measureText(l).width)) + 90, bh = lines.length * lh + 60;
  // box above the head, kept on screen and below the title strip
  let bx = clamp(tx - bw / 2, 40, W - 40 - bw), by = clamp(ty - 90 - bh, 230, H * 0.62);
  const tailX = clamp(tx, bx + 70, bx + bw - 70), tailY = Math.min(Math.max(ty - 20, by + bh + 40), by + bh + 180);
  g.translate(tailX, by + bh); g.scale(lerp(0.6, 1, back(k)), lerp(0.6, 1, back(k))); g.translate(-tailX, -(by + bh)); g.globalAlpha = clamp(k * 3);
  const r = 46;
  g.beginPath();
  g.moveTo(bx + r, by); g.lineTo(bx + bw - r, by); g.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
  g.lineTo(bx + bw, by + bh - r); g.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
  g.lineTo(tailX + 34, by + bh); g.lineTo(tailX, tailY); g.lineTo(tailX - 34, by + bh);
  g.lineTo(bx + r, by + bh); g.quadraticCurveTo(bx, by + bh, bx, by + bh - r); g.lineTo(bx, by + r); g.quadraticCurveTo(bx, by, bx + r, by); g.closePath();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.save(); g.translate(10, 12); g.fill(); g.restore();
  g.fillStyle = color; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, bx + bw / 2, by + 30 + lh * (i + 0.5)));
  if (name) { g.font = `900 40px ${FONT}`; const nw = g.measureText(name).width + 40, nx = rtl ? bx + bw - nw - 30 : bx + 30;
    g.fillStyle = INK; g.fillRect(nx, by - 30, nw, 56); g.fillStyle = YELLOW; g.fillText(name, nx + nw / 2, by - 2); }
  g.restore();
}
