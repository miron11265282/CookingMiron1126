// Рисовка от руки: всё рисуется кодом в стиле «гуашь» (толстый контур, мазки, объём).
'use strict';
const TAU = Math.PI * 2, W = 1600, H = 900;
const PAL = {
  wall: '#2f4a3a', grout: '#223629', counter: '#6b4128', counterDk: '#3f2414', lip: '#4a2a17',
  board: '#c98f55', boardDk: '#8a5a30', ink: '#21160f', lw: 4, sh: [12, 16], shadow: 'rgba(25,12,4,.38)', form: .55, hl: .22,
  egg: '#fbf6ea', yolk: '#f2a516', brown: '#b8742e', pan: '#2b2a2e', panIn: '#3b3a40', pot: '#b8322b', water: '#9fc3c9',
  stove: '#d9cdb6', knob: '#2b2a2e', steam: '#fffaf0', paper: '#efdcae', paperInk: '#2a1d12', accent: '#d8402b',
  plate: '#f4efe4', plateRim: '#2f4a3a', sky: '#f0b35d', skyFar: '#c9783a', frame: '#4a2a17', hatchIn: '#1c130d',
  tray: '#4a2a17', trayDk: '#2b170b', coin: '#e0a83a', leaf: '#3f7a34', bowl: '#e9d9b8', bowlIn: '#f6ecd6'
};
const FONT = 'Neucha';

const R = s => { s = s >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function blob(cx, cy, rx, ry, j, seed, n = 26, rot = 0) { const r = R(seed), p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + (r() - .5) * j; const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; p.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return p; }
function rrect(x, y, w, h, rad, j, seed) {
  const r = R(seed), c = [[x + w - rad, y + rad, -Math.PI / 2], [x + w - rad, y + h - rad, 0], [x + rad, y + h - rad, Math.PI / 2], [x + rad, y + rad, Math.PI]], p = [];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= 4; i++) { const a = a0 + i / 4 * Math.PI / 2; p.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); }
  const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 38)); for (let k = 0; k < n; k++)o.push([a[0] + (b[0] - a[0]) * k / n + (r() - .5) * j, a[1] + (b[1] - a[1]) * k / n + (r() - .5) * j]); } return o;
}
function path(c, p) { const n = p.length; c.beginPath(); c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); }
function bb(p) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
function mix(h, k) { const n = parseInt(h.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const t = k < 0 ? 0 : 255, a = Math.abs(k); r = Math.round(r + (t - r) * a); g = Math.round(g + (t - g) * a); b = Math.round(b + (t - b) * a); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }
function lum(h) { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255; }
function lerpHex(a, b, t) { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const f = s => Math.round(((A >> s) & 255) + (((B >> s) & 255) - ((A >> s) & 255)) * t); return (f(16) << 16) | (f(8) << 8) | f(0); }

// объект: падающая тень, заливка, объём, сухая кисть, блик, контур
function body(c, p, fill, o = {}) {
  const b = bb(p), seed = o.seed || 7;
  if (o.cast !== false) { c.save(); c.translate(PAL.sh[0] * (o.k ?? 1), PAL.sh[1] * (o.k ?? 1)); path(c, p); c.fillStyle = PAL.shadow; c.fill(); c.restore(); }
  path(c, p); c.fillStyle = fill; c.fill();
  c.save(); path(c, p); c.clip();
  const d = Math.min(b.w, b.h) * (o.f ?? .1);
  c.globalAlpha = PAL.form * (o.fa ?? 1); c.fillStyle = mix(fill, -.45); c.fillRect(b.x - 5, b.y - 5, b.w + 10, b.h + 10); c.globalAlpha = 1;
  c.save(); c.translate(-d, -d * .9); path(c, p); c.fillStyle = fill; c.fill(); c.restore();
  brush(c, b, seed);
  if (o.tex) o.tex(b);
  if (o.hl !== false) { c.globalAlpha = PAL.hl; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(b.x + b.w * .3, b.y + b.h * .26, b.w * .18, b.h * .08 + 2, -.5, 0, TAU); c.fill(); c.globalAlpha = 1; }
  c.restore();
  line(c, p, o.lw);
}
function line(c, p, lw) { if (lw === 0) return; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = PAL.ink; c.lineWidth = lw || PAL.lw; path(c, p); c.stroke(); c.save(); c.globalAlpha = .35; c.translate(1.5, -1); c.lineWidth = (lw || PAL.lw) * .5; path(c, p); c.stroke(); c.restore(); }
function brush(c, b, seed) { const r = R(seed * 13 + 5); for (let i = 0; i < 9; i++) { c.globalAlpha = .03 + r() * .05; c.strokeStyle = r() < .5 ? '#fff' : '#000'; c.lineWidth = 3 + r() * 9; c.beginPath(); const x = b.x + r() * b.w * .6, y = b.y + r() * b.h, L = b.w * (.2 + r() * .4), a = (r() - .5) * .8; c.moveTo(x, y); c.quadraticCurveTo(x + L * .5, y + Math.sin(a) * L * .5 + (r() - .5) * 20, x + L * Math.cos(a), y + L * Math.sin(a)); c.stroke(); } c.globalAlpha = 1; }
function grain(c, x, y, w, h, dark, seed, dens = 1, amp = 6) {
  const r = R(seed); c.strokeStyle = dark;
  for (let i = 0; i < h / 7 * dens; i++) { const yy = y + r() * h; c.globalAlpha = .06 + r() * .16; c.lineWidth = .8 + r() * 2.4; c.beginPath(); const f = .002 + r() * .01, a = 2 + r() * amp, ph = r() * 9; c.moveTo(x - 20, yy); for (let px = x - 20; px <= x + w + 20; px += 18)c.lineTo(px, yy + Math.sin(px * f + ph) * a); c.stroke(); }
  for (let k = 0; k < 2; k++) { const kx = x + r() * w, ky = y + r() * h; for (let i = 1; i < 5; i++) { c.globalAlpha = .12; c.lineWidth = 1.5; c.beginPath(); c.ellipse(kx, ky, i * 9, i * 3.5, 0, 0, TAU); c.stroke(); } }
  c.globalAlpha = 1;
}
function txt(c, s, x, y, size, col, al = 'left', wt = 400) { c.font = `${wt} ${size}px "${FONT}"`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); }
function wrap(c, s, x, y, w, size, col, al = 'left') { c.font = `400 ${size}px "${FONT}"`; const ws = s.split(' '); let ln = '', yy = y; for (const wd of ws) { const t = ln ? ln + ' ' + wd : wd; if (c.measureText(t).width > w && ln) { txt(c, ln, x, yy, size, col, al); ln = wd; yy += size * 1.15; } else ln = t; } txt(c, ln, x, yy, size, col, al); return yy; }

/* ---------- текстуры ---------- */
const TEX = new Map();
let Q = 2; // плотность текстур (качество графики)
function mkTex(key, w, h, fn) {
  if (TEX.has(key)) return TEX.get(key);
  const cv = document.createElement('canvas'); cv.width = Math.ceil(w * Q); cv.height = Math.ceil(h * Q);
  const c = cv.getContext('2d'); c.scale(Q, Q); c.translate(w / 2, h / 2); fn(c);
  const t = new PIXI.Texture({ source: new PIXI.CanvasSource({ resource: cv, resolution: Q }) });
  TEX.set(key, t); return t;
}
function clearTex() { for (const t of TEX.values()) t.destroy(true); TEX.clear(); }

/* ---------- продукты ---------- */
const INGR = {
  tomato: { ru: 'Помидор', en: 'Tomato', skin: '#d8402b', flesh: '#e8604a', cut: true },
  potato: { ru: 'Картошка', en: 'Potato', skin: '#c8995a', flesh: '#f1dca0', cut: true },
  onion: { ru: 'Лук', en: 'Onion', skin: '#d9a04a', flesh: '#f3e9c8', cut: true },
  carrot: { ru: 'Морковь', en: 'Carrot', skin: '#e8792b', flesh: '#f39a3b', cut: true },
  beet: { ru: 'Свёкла', en: 'Beetroot', skin: '#6a1a36', flesh: '#a3204c', cut: true },
  cabbage: { ru: 'Капуста', en: 'Cabbage', skin: '#8fbf5a', flesh: '#d9ecb0', cut: true },
  mushroom: { ru: 'Грибы', en: 'Mushrooms', skin: '#9a6a3e', flesh: '#efe2c8', cut: true },
  cucumber: { ru: 'Огурец', en: 'Cucumber', skin: '#4f8a3a', flesh: '#cfe8a8', cut: true },
  egg: { ru: 'Яйца', en: 'Eggs', skin: '#f3e7d3', flesh: '#fbf6ea' },
  milk: { ru: 'Молоко', en: 'Milk', skin: '#f7f3ea', flesh: '#fbf8f1', liquid: true },
  flour: { ru: 'Мука', en: 'Flour', skin: '#f4efe4', flesh: '#faf6ee', liquid: true },
  tvorog: { ru: 'Творог', en: 'Cottage cheese', skin: '#f7f1e3', flesh: '#fbf6ea', liquid: true },
  buckwheat: { ru: 'Гречка', en: 'Buckwheat', skin: '#8a5a32', flesh: '#a06a3a', liquid: true },
  pelmeni: { ru: 'Пельмени', en: 'Pelmeni', skin: '#f2e6cc', flesh: '#f2e6cc', liquid: true },
  smetana: { ru: 'Сметана', en: 'Sour cream', skin: '#fffaf0', flesh: '#fffaf0', liquid: true, top: true }
};
const INGR_KEYS = Object.keys(INGR);

function drawWhole(c, k, s = 1) {
  c.save(); c.scale(s, s);
  const I = INGR[k];
  switch (k) {
    case 'tomato': body(c, blob(0, 0, 48, 44, .05, 101, 26), I.skin, { seed: 101, f: .1 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; body(c, blob(Math.cos(a) * 14, -6 + Math.sin(a) * 10, 13, 5, .2, 110 + i, 10, a), PAL.leaf, { cast: false, lw: 1.5, hl: false }); } break;
    case 'potato': body(c, blob(0, 0, 54, 38, .14, 121, 22, .2), I.skin, { seed: 121, f: .1, tex: () => { c.fillStyle = mix(I.skin, -.35); const r = R(5); for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse((r() - .5) * 70, (r() - .5) * 44, 3, 2, r() * 3, 0, TAU); c.fill(); } } }); break;
    case 'onion': body(c, blob(0, 4, 44, 42, .05, 131, 24), I.skin, { seed: 131, f: .1, tex: () => { c.strokeStyle = mix(I.skin, .3); c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(0, 4, Math.abs(i) * 12 + 4, 42, 0, 0, TAU); c.stroke(); } } }); c.strokeStyle = PAL.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -36); c.quadraticCurveTo(4, -50, -2, -58); c.stroke(); c.strokeStyle = '#a5c25a'; c.lineWidth = 2.5; c.stroke(); break;
    case 'carrot': { const p = [[-62, -15], [-30, -17], [10, -12], [50, -5], [66, 0], [50, 5], [10, 12], [-30, 17], [-62, 15], [-68, 0]]; body(c, p, I.skin, { seed: 141, f: .12, tex: () => { c.strokeStyle = mix(I.skin, -.25); c.lineWidth = 2; for (let x = -40; x < 50; x += 18) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x + 3, -4); c.stroke(); } } }); for (let i = 0; i < 4; i++) body(c, blob(-78, -12 + i * 8, 18, 4, .2, 150 + i, 8, (i - 1.5) * .3), PAL.leaf, { cast: false, lw: 1.5, hl: false }); break; }
    case 'beet': body(c, blob(0, 4, 44, 40, .06, 161, 24), I.skin, { seed: 161, f: .1 }); c.strokeStyle = PAL.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 44); c.quadraticCurveTo(8, 60, 2, 70); c.stroke(); for (let i = 0; i < 3; i++) body(c, blob(-10 + i * 10, -44, 7, 14, .1, 170 + i, 10, (i - 1) * .4), '#8a2a4a', { cast: false, lw: 1.5, hl: false }); break;
    case 'cabbage': body(c, blob(0, 0, 60, 56, .08, 181, 28), mix(I.skin, .15), { seed: 181, f: .08 }); body(c, blob(4, 2, 44, 40, .06, 182, 24), I.skin, { cast: false, seed: 182, f: .1, tex: () => { c.strokeStyle = mix(I.skin, .45); c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(4, 2); c.quadraticCurveTo(4 + Math.cos(a + .4) * 26, 2 + Math.sin(a + .4) * 26, 4 + Math.cos(a) * 42, 2 + Math.sin(a) * 38); c.stroke(); } } }); break;
    case 'mushroom': for (const [x, y, s2, sd] of [[-18, 10, .8, 191], [16, -6, 1, 192]]) { c.save(); c.translate(x, y); c.scale(s2, s2); body(c, rrect(-12, 0, 24, 34, 9, 1, sd + 5), '#efe2c8', { seed: sd + 5, f: .1, hl: false }); body(c, blob(0, -4, 40, 26, .06, sd, 20), I.skin, { seed: sd, f: .12 }); c.restore(); } break;
    case 'cucumber': body(c, blob(0, 0, 72, 21, .06, 201, 26, -.1), I.skin, { seed: 201, f: .12, tex: () => { c.fillStyle = mix(I.skin, .35); const r = R(9); for (let i = 0; i < 16; i++) { c.beginPath(); c.arc((r() - .5) * 120, (r() - .5) * 26, 2, 0, TAU); c.fill(); } } }); break;
    case 'egg': for (const [x, y, sd] of [[-16, 6, 211], [16, -4, 212]]) body(c, blob(x, y, 21, 27, .03, sd, 18, .2), I.skin, { seed: sd, f: .15 }); break;
    case 'milk': body(c, rrect(-24, -30, 48, 74, 10, 2, 221), '#f7f3ea', { seed: 221, f: .1, tex: b => { c.fillStyle = '#3f6f8f'; c.fillRect(b.x, b.y + 30, b.w, 20); } }); body(c, rrect(-12, -50, 24, 22, 4, 1, 222), '#3f6f8f', { k: .4, seed: 222, f: .1, hl: false }); break;
    case 'flour': body(c, blob(0, 6, 46, 42, .1, 231, 20), '#e8dcc2', { seed: 231, f: .08, tex: () => { txt(c, 'МУКА', 0, 14, 18, '#8a5a30', 'center'); } }); c.strokeStyle = PAL.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(-16, -34); c.lineTo(16, -34); c.stroke(); break;
    case 'tvorog': body(c, blob(0, 0, 44, 30, .05, 241, 20), '#3f6f8f', { seed: 241, f: .1 }); body(c, blob(0, -4, 34, 20, .25, 242, 18), '#fbf6ea', { cast: false, seed: 242, f: .05, lw: 2 }); break;
    case 'buckwheat': body(c, rrect(-34, -36, 68, 72, 14, 3, 251), '#c9a46a', { seed: 251, f: .1, tex: () => { grains(c, 0, 4, 24, 40, 252); } }); break;
    case 'pelmeni': body(c, rrect(-38, -32, 76, 64, 10, 2, 261), '#dbe7f0', { seed: 261, f: .08, tex: () => { for (let i = 0; i < 4; i++) dumpling(c, -14 + (i % 2) * 28, -10 + (i >> 1) * 22, .7, 262 + i); } }); break;
    case 'smetana': body(c, blob(0, 6, 36, 34, .04, 271, 22), '#fffaf0', { seed: 271, f: .1, tex: () => { c.fillStyle = '#3f6f8f'; c.fillRect(-40, -4, 80, 16); } }); body(c, blob(0, -26, 38, 10, .04, 272, 20), '#3f6f8f', { k: .3, seed: 272, f: .1, hl: false }); break;
  }
  c.restore();
}
function grains(c, x, y, n, rad, seed) { const r = R(seed); for (let i = 0; i < n * 3; i++) { const a = r() * TAU, d = Math.sqrt(r()) * rad; c.fillStyle = r() < .5 ? '#8a5a32' : '#6e4426'; c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 3.2, 2.2, r() * 3, 0, TAU); c.fill(); } }
function dumpling(c, x, y, s, seed) { c.save(); c.translate(x, y); c.scale(s, s); const p = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; p.push([Math.cos(a) * 22, Math.sin(a) * 16 + 6]); } p.push([16, 8], [-16, 8]); body(c, p, '#f2e6cc', { seed, k: .3, f: .12, lw: 2 }); c.restore(); }

// нарезанное: горка кусочков, чем больше разрезов, тем мельче
function drawCut(c, k, n) {
  const I = INGR[k], r = R(300 + n * 7 + k.length), cnt = Math.min(18, 2 + n * 2), sz = 40 / (1 + n * .22);
  const pts = [];
  for (let i = 0; i < cnt; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 52; pts.push([Math.cos(a) * d, Math.sin(a) * d * .8, r() * TAU]); }
  pts.sort((a, b) => a[1] - b[1]);
  for (const [x, y, rot] of pts) {
    const p = blob(x, y, sz, sz * (k === 'carrot' || k === 'cucumber' || k === 'tomato' || k === 'beet' ? .9 : .7), .25, (x * 7 + y * 3) | 0, 12, rot);
    body(c, p, I.flesh, { seed: (x * 3 + y) | 0, k: .25, f: .12, lw: 2.2, hl: false, tex: b => { c.strokeStyle = I.skin; c.lineWidth = 4; c.beginPath(); c.arc(b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h) / 2, rot, rot + 1.6); c.stroke(); if (k === 'tomato' || k === 'cucumber') { c.fillStyle = k === 'tomato' ? '#f3d27a' : '#eef7d8'; for (let s = 0; s < 3; s++) { c.beginPath(); c.arc(b.x + b.w * (.35 + s * .15), b.y + b.h * .5, 1.8, 0, TAU); c.fill(); } } } });
  }
}
// вид продукта в посуде
function drawIn(c, it) {
  const k = it.k;
  if (k === 'egg') { // глазунья
    const p = blob(0, 0, 50, 44, .22, 301 + (it.id % 5), 22);
    c.save(); c.lineJoin = 'round'; c.strokeStyle = PAL.brown; c.lineWidth = 9; c.globalAlpha = .8; path(c, p); c.stroke(); c.restore();
    body(c, p, PAL.egg, { cast: false, seed: 301, f: .03, fa: .25, hl: false, lw: 3 });
    body(c, blob(6, -6, 18, 17, .04, 302, 16), PAL.yolk, { k: .25, seed: 302, f: .18, lw: 3 });
    c.fillStyle = '#fff'; c.globalAlpha = .75; c.beginPath(); c.ellipse(0, -13, 5, 3, -.5, 0, TAU); c.fill(); c.globalAlpha = 1; return;
  }
  if (k === 'mix') { const of = it.of || {}; const lumpy = !it.mixed;
    if (of.tvorog) { for (const [x, y] of [[-34, -10], [30, -18], [0, 28]]) body(c, blob(x, y, 28, 24, lumpy ? .3 : .05, 311 + x, 18), '#f1e2b8', { k: .3, seed: 311, f: .15, lw: 3 }); return; }
    if (of.flour) { body(c, blob(0, 0, 74, 70, lumpy ? .2 : .04, 312, 30), '#f2d79a', { cast: false, seed: 312, f: .05, lw: 3, tex: () => { c.fillStyle = 'rgba(160,100,40,.25)'; const r = R(3); for (let i = 0; i < 24; i++) { c.beginPath(); c.arc((r() - .5) * 110, (r() - .5) * 100, 2 + r() * 4, 0, TAU); c.fill(); } } }); return; }
    body(c, blob(0, 0, 62, 50, lumpy ? .3 : .12, 313, 24), '#f6d860', { cast: false, seed: 313, f: .1, lw: 3 }); return;
  }
  if (k === 'milk') { body(c, blob(0, 0, 40, 34, .15, 321, 18), '#fbf8f1', { cast: false, seed: 321, lw: 2, hl: false }); return; }
  if (k === 'flour') { body(c, blob(0, 0, 36, 30, .3, 322, 18), '#faf6ee', { cast: false, seed: 322, lw: 2, hl: false }); return; }
  if (k === 'tvorog') { for (let i = 0; i < 9; i++) { const r = R(323 + i); body(c, blob((r() - .5) * 50, (r() - .5) * 40, 12, 10, .3, 330 + i, 10), '#fbf6ea', { cast: false, seed: 330 + i, lw: 1.5, hl: false }); } return; }
  if (k === 'buckwheat') { grains(c, 0, 0, 40, 50, 340); return; }
  if (k === 'pelmeni') { for (let i = 0; i < 6; i++) dumpling(c, -36 + (i % 3) * 36, -14 + (i / 3 | 0) * 30, .9, 350 + i); return; }
  if (k === 'smetana') { body(c, blob(0, 0, 26, 22, .15, 360, 16), '#fffaf0', { k: .3, seed: 360, lw: 2.5, f: .15 }); return; }
  if (it.cut > 0) drawCut(c, k, it.cut); else drawWhole(c, k, .8);
}
function itemTex(it) {
  const key = 'it|' + it.k + '|' + (it.k === 'mix' ? Object.keys(it.of || {}).sort().join() + (it.mixed ? 'm' : 'l') : it.cut) + (it.k === 'egg' ? it.id % 5 : '');
  return mkTex(key, 180, 170, c => drawIn(c, it));
}
function crateTex(k) {
  return mkTex('crate|' + k, 96, 92, c => {
    body(c, rrect(-44, -40, 88, 78, 8, 2, 400 + k.length), '#8a5a30', { seed: 400, f: .06, k: .5, hl: false, tex: b => { grain(c, b.x, b.y, b.w, b.h, '#4e2e1b', 401, 1, 1.5); } });
    c.fillStyle = '#4e2e1b'; c.globalAlpha = .5; c.fillRect(-38, -34, 76, 64); c.globalAlpha = 1;
    drawWhole(c, k, k === 'carrot' || k === 'cucumber' ? .5 : .62);
  });
}

/* ---------- гости ---------- */
function drawGuest(c, g, mood, blink) {
  const x = 0, y = -10;
  body(c, blob(x, y + 120, 110, 70, .06, 501, 20), g.sweater, { cast: false, seed: 501, f: .08 });
  if (g.scarf) body(c, rrect(x - 60, y + 50, 120, 30, 14, 3, 502), g.scarf, { cast: false, seed: 502, f: .15, lw: 2 });
  if (g.hair && g.hat !== 'beanie') body(c, blob(x, y - 10, 58, 60, .12, 506 + g.n, 20), g.hair, { cast: false, seed: 506, f: .1, hl: false });
  body(c, blob(x, y, 52, 58, .04, 503, 20), g.skin, { cast: false, seed: 503, f: .08 });
  if (g.beard) body(c, blob(x, y + 38, 40, 26, .15, 507, 16), g.beardC || g.hair, { cast: false, seed: 507, f: .08, hl: false, lw: 2.5 });
  if (g.hat === 'beanie') { body(c, blob(x, y - 40, 58, 34, .06, 504, 18), g.hatC, { cast: false, seed: 504, f: .12, tex: b => { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(x + k * 14, b.y + 6); c.lineTo(x + k * 14, b.y + b.h); c.stroke(); } } }); body(c, blob(x, y - 78, 14, 14, .1, 505, 12), '#f6efe2', { cast: false, seed: 505, lw: 2, hl: false }); }
  else if (g.hat === 'cap') { body(c, blob(x, y - 44, 56, 26, .05, 508, 18), g.hatC, { cast: false, seed: 508, f: .1 }); body(c, rrect(x - 10, y - 36, 76, 14, 6, 1, 509), mix(g.hatC, -.2), { cast: false, seed: 509, lw: 2.5, hl: false }); }
  else if (g.hat === 'scarf') { body(c, blob(x, y - 30, 64, 44, .05, 510, 20), g.hatC, { cast: false, seed: 510, f: .1, tex: () => { c.fillStyle = 'rgba(255,255,255,.55)'; const r = R(3); for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(x + (r() - .5) * 110, y - 30 + (r() - .5) * 70, 4, 0, TAU); c.fill(); } } }); body(c, blob(x, y + 6, 46, 50, .04, 503, 20), g.skin, { cast: false, seed: 503, f: .08, hl: false }); }
  else if (g.hair) { body(c, blob(x, y - 34, 54, 30, .15, 511 + g.n, 16), g.hair, { cast: false, seed: 511, f: .1, hl: false }); }
  const ink = PAL.ink;
  c.fillStyle = ink; for (const dx of [-18, 18]) { c.beginPath(); c.ellipse(x + dx, y + 4, 5, blink ? .9 : 7, 0, 0, TAU); c.fill(); }
  if (g.glasses) { c.strokeStyle = ink; c.lineWidth = 3; for (const dx of [-18, 18]) { c.beginPath(); c.arc(x + dx, y + 4, 13, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(x - 5, y + 4); c.lineTo(x + 5, y + 4); c.stroke(); }
  c.fillStyle = 'rgba(230,90,80,.35)'; for (const dx of [-30, 30]) { c.beginPath(); c.ellipse(x + dx, y + 22, 10, 6, 0, 0, TAU); c.fill(); }
  c.strokeStyle = ink; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath();
  if (mood === 2) { c.arc(x, y + 16, 14, .2, Math.PI - .2); c.stroke(); c.fillStyle = '#7a2a2a'; c.beginPath(); c.arc(x, y + 22, 7, 0, Math.PI); c.fill(); }
  else if (mood === 0) { c.arc(x, y + 36, 11, Math.PI + .5, -.5); c.stroke(); for (const dx of [-18, 18]) { c.beginPath(); c.moveTo(x + dx - 9, y - 12 + (dx > 0 ? -3 : 3)); c.lineTo(x + dx + 9, y - 12 + (dx > 0 ? 3 : -3)); c.stroke(); } }
  else { c.moveTo(x - 10, y + 26); c.quadraticCurveTo(x, y + 30, x + 10, y + 26); c.stroke(); }
}
function guestTex(g, mood, blink) { return mkTex('g|' + g.n + '|' + mood + '|' + (blink ? 1 : 0), 260, 240, c => drawGuest(c, g, mood, blink)); }

/* ---------- статичный фон ---------- */
function drawStatic(c) {
  const r = R(3);
  c.fillStyle = PAL.wall; c.fillRect(0, 0, W, 280);
  const t = 58;
  for (let y = 0; y < 280; y += t) for (let x = (y / t % 2) * t / 2 - t / 2; x < W; x += t) { c.fillStyle = mix(PAL.wall, (r() - .5) * .16); c.fillRect(x + 2, y + 2, t - 4, t - 4); c.globalAlpha = .12; c.fillStyle = '#fff'; c.fillRect(x + 6, y + 6, t * .4, 5); c.globalAlpha = 1; }
  c.fillStyle = PAL.grout; for (let y = 0; y < 280; y += t) c.fillRect(0, y, W, 2);
  // окно
  const wx = 1180, wy = 26, ww = 360, wh = 206;
  c.fillStyle = PAL.sky; c.fillRect(wx, wy, ww, wh);
  c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(wx + 260, wy + 70, 34, 0, TAU); c.fill();
  for (let i = 0; i < 7; i++) { const h = 50 + r() * 80; c.fillStyle = mix(PAL.skyFar, -i * .03); c.fillRect(wx + i * 54, wy + wh - h, 50, h); }
  c.fillStyle = '#ffd27a'; for (let i = 0; i < 10; i++) c.fillRect(wx + 10 + r() * 340, wy + wh - 20 - r() * 70, 8, 10);
  c.lineWidth = 14; c.strokeStyle = PAL.frame; c.strokeRect(wx, wy, ww, wh); c.lineWidth = 8; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh * .45); c.lineTo(wx + ww, wy + wh * .45); c.stroke();
  c.lineWidth = PAL.lw; c.strokeStyle = PAL.ink; c.strokeRect(wx - 7, wy - 7, ww + 14, wh + 14);
  body(c, rrect(wx - 24, wy + wh + 4, ww + 48, 22, 6, 1, 4), PAL.frame, { k: .4, hl: false });
  if (!(typeof PROG !== 'undefined' && PROG.DEC('plant'))) for (let i = 0; i < 3; i++) { const px = wx + 50 + i * 120; body(c, rrect(px - 26, wy + wh - 36, 52, 44, 8, 2, 40 + i), '#b8653a', { k: .3, f: .15 }); for (let l = 0; l < 7; l++) { const a = -Math.PI / 2 + (l - 3) * .32; body(c, blob(px + Math.cos(a) * 28, wy + wh - 44 + Math.sin(a) * 26, 16, 8, .2, 90 + l + i * 9, 10, a), PAL.leaf, { cast: false, lw: 1.5, hl: false }); } }
  window.DECOR_DRAW?.(c);
  // окошко раздачи
  c.fillStyle = PAL.hatchIn; c.fillRect(700, 24, 260, 196); c.strokeStyle = PAL.ink; c.lineWidth = PAL.lw; c.strokeRect(700, 24, 260, 196);
  c.fillStyle = '#8b8f96'; c.fillRect(40, 56, 620, 8); c.strokeStyle = PAL.ink; c.lineWidth = 2; c.strokeRect(40, 56, 620, 8);
  // столешница
  c.fillStyle = PAL.counter; c.fillRect(0, 280, W, H - 280);
  for (let x = 0; x < W; x += 280) { c.fillStyle = mix(PAL.counter, (r() - .5) * .08); c.fillRect(x, 300, 278, H - 300); c.fillStyle = PAL.counterDk; c.globalAlpha = .6; c.fillRect(x + 278, 300, 2, H - 300); c.globalAlpha = 1; }
  c.save(); c.beginPath(); c.rect(0, 280, W, H - 280); c.clip(); grain(c, 0, 300, W, H - 300, PAL.counterDk, 11); c.restore();
  c.fillStyle = PAL.lip; c.fillRect(0, 272, W, 28); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 300, W, 10);
  c.strokeStyle = PAL.ink; c.lineWidth = PAL.lw; c.beginPath(); c.moveTo(0, 272); c.lineTo(W, 272); c.moveTo(0, 300); c.lineTo(W, 300); c.stroke();
  // подоконник окошка раздачи
  body(c, rrect(684, 214, 292, 26, 6, 1, 5), PAL.frame, { k: .4, hl: false });
  // доска
  body(c, rrect(Z.board.x, Z.board.y, Z.board.w, Z.board.h, 40, 5, 21), PAL.board, { seed: 21, f: .04, fa: .6, tex: b => grain(c, b.x, b.y, b.w, b.h, PAL.boardDk, 22, 1.4, 3) });
  c.fillStyle = PAL.counter; c.beginPath(); c.arc(Z.board.x + 44, Z.board.y + 44, 14, 0, TAU); c.fill(); c.lineWidth = PAL.lw; c.strokeStyle = PAL.ink; c.stroke();
  // кладовая
  body(c, rrect(18, 630, 500, 262, 14, 3, 600), '#3a2214', { seed: 600, f: .03, fa: .5, hl: false, k: .6 });
  // плита
  body(c, rrect(690, 300, 620, 460, 30, 3, 31), PAL.stove, { seed: 31, f: .03, fa: .5, hl: false });
  for (const [x, y, rr] of [[Z.pan.x, Z.pan.y, 170], [Z.pot.x, Z.pot.y, 130]]) { c.fillStyle = '#1b1b1f'; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.strokeStyle = '#5a5a60'; c.lineWidth = 5; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * rr * .5, y + Math.sin(a) * rr * .5); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); c.stroke(); } }
  // кастрюля
  body(c, blob(Z.pot.x, Z.pot.y, 118, 112, .03, 41, 30), PAL.pot, { seed: 41, f: .06, hl: false });
  c.fillStyle = '#f1e6d0'; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + .2; c.beginPath(); c.arc(Z.pot.x + Math.cos(a) * 106, Z.pot.y + Math.sin(a) * 100, 4.5, 0, TAU); c.fill(); }
  body(c, blob(Z.pot.x, Z.pot.y, 96, 90, .02, 42, 30), '#3a3a40', { cast: false, seed: 42, f: -.08, fa: .5, hl: false });
  for (const s of [-1, 1]) body(c, rrect(Z.pot.x + s * 128 - 14, Z.pot.y - 10, 28, 20, 8, 1, 43), PAL.ink, { cast: false, lw: 2, hl: false });
  // сковорода
  const hx0 = Z.pan.x + Math.cos(2.25) * 150, hy0 = Z.pan.y + Math.sin(2.25) * 150;
  c.save(); c.lineCap = 'round'; c.strokeStyle = PAL.shadow; c.lineWidth = 30; c.beginPath(); c.moveTo(hx0 + 12, hy0 + 16); c.lineTo(hx0 - 80 + 12, hy0 + 118 + 16); c.stroke();
  c.strokeStyle = PAL.ink; c.beginPath(); c.moveTo(hx0, hy0); c.lineTo(hx0 - 80, hy0 + 118); c.stroke(); c.strokeStyle = '#3a2416'; c.lineWidth = 22; c.beginPath(); c.moveTo(hx0 - 12, hy0 + 18); c.lineTo(hx0 - 80, hy0 + 118); c.stroke(); c.restore();
  body(c, blob(Z.pan.x, Z.pan.y, 160, 152, .025, 51, 34), PAL.pan, { seed: 51, f: .04, hl: false });
  body(c, blob(Z.pan.x, Z.pan.y, 138, 130, .02, 52, 34), PAL.panIn, { cast: false, seed: 52, f: -.05, fa: .6, hl: false });
  c.globalAlpha = .18; c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(Z.pan.x, Z.pan.y, 118, 3.6, 4.6); c.stroke(); c.globalAlpha = 1;
  // карточка рецепта
  body(c, rrect(1336, 300, 240, 220, 10, 3, 61), PAL.paper, { seed: 61, f: .02, fa: .3, hl: false });
  // миска
  body(c, blob(Z.bowl.x, Z.bowl.y, 82, 74, .03, 81, 28), PAL.bowl, { seed: 81, f: .06 });
  c.strokeStyle = '#3f6f8f'; c.lineWidth = 5; c.beginPath(); c.ellipse(Z.bowl.x, Z.bowl.y, 76, 68, 0, 0, TAU); c.stroke();
  body(c, blob(Z.bowl.x, Z.bowl.y, 66, 58, .02, 82, 26), PAL.bowlIn, { cast: false, seed: 82, f: -.1, fa: .4, hl: false, lw: 2 });
  // тарелка
  body(c, blob(Z.plate.x, Z.plate.y, 100, 94, .02, 71, 30), PAL.plate, { seed: 71, f: .05, fa: .4 });
  c.strokeStyle = PAL.plateRim; c.lineWidth = 6; c.beginPath(); c.ellipse(Z.plate.x, Z.plate.y, 78, 72, 0, 0, TAU); c.stroke();
  // лоток инструментов
  body(c, rrect(530, 780, 560, 104, 16, 3, 81), PAL.tray, { seed: 81, f: .08, hl: false, tex: b => grain(c, b.x, b.y, b.w, b.h, PAL.trayDk, 82, 1, 2) });
  // ведро
  body(c, blob(Z.bin.x, Z.bin.y, 44, 40, .04, 91, 22), '#5a6a5a', { seed: 91, f: .1 });
  body(c, blob(Z.bin.x, Z.bin.y, 34, 30, .04, 92, 22), '#2a302a', { cast: false, seed: 92, f: -.1, hl: false, lw: 2 });
  // жестянка выручки
  body(c, blob(Z.tin.x, Z.tin.y, 56, 40, .03, 93, 24), '#3f6f8f', { seed: 93, f: .12 });
  for (let k = 0; k < 5; k++) body(c, blob(Z.tin.x - 14 + k * 7, Z.tin.y - 10 - k * 4, 22, 12, .05, 94 + k, 16), PAL.coin, { cast: k === 0, lw: 1.5, hl: k === 4, f: .2 });
}
function toolIcon(c, i) {
  const ink = PAL.ink, m = '#c9ced8', w = '#3a2416'; c.lineCap = 'round'; c.lineJoin = 'round';
  const st = (col, lw, f) => { c.strokeStyle = ink; c.lineWidth = lw + 4; c.beginPath(); f(); c.stroke(); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); f(); c.stroke(); };
  if (i === 0) { st(w, 9, () => { c.moveTo(-34, 8); c.lineTo(-12, 0); }); c.fillStyle = m; c.beginPath(); c.moveTo(-12, -4); c.lineTo(36, -14); c.quadraticCurveTo(30, 4, -12, 6); c.closePath(); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); }
  if (i === 1) { st(w, 8, () => { c.moveTo(-34, 10); c.lineTo(6, -2); }); c.fillStyle = '#2b2a2e'; c.beginPath(); c.roundRect(4, -16, 30, 24, 5); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); }
  if (i === 2) { st(m, 6, () => { c.moveTo(-34, 8); c.lineTo(10, -2); }); c.fillStyle = m; c.beginPath(); c.ellipse(22, -5, 15, 10, -.2, 0, TAU); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); }
  if (i === 3) { st(w, 8, () => { c.moveTo(-34, 8); c.lineTo(-10, 2); }); c.strokeStyle = m; c.lineWidth = 2.5; for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(14, -2, 24, 6 + Math.abs(k) * 3, 0, 0, TAU); c.stroke(); } }
  if (i === 4) { c.fillStyle = '#f6f2ea'; c.beginPath(); c.roundRect(-14, -22, 28, 40, 8); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); c.fillStyle = m; c.beginPath(); c.roundRect(-14, -28, 28, 12, 4); c.fill(); c.stroke(); c.fillStyle = ink; for (let k = -1; k <= 1; k++) { c.beginPath(); c.arc(k * 7, -22, 1.6, 0, TAU); c.fill(); } }
  if (i === 5) { // рука
    c.fillStyle = '#e8b48c'; c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-16, -6, 32, 30, 10); c.fill(); c.stroke();
    for (let k = 0; k < 4; k++) { c.beginPath(); c.roundRect(-16 + k * 8.5, -24 + Math.abs(k - 1.5) * 3, 8, 24, 4); c.fill(); c.stroke(); }
  }
}
function toolTex(i, big) { return mkTex('tool|' + i + '|' + (big ? 1 : 0), 90, 60, c => { if (big) c.scale(1.15, 1.15); toolIcon(c, i); }); }
function knifeTex() { return mkTex('knife', 80, 380, c => { c.translate(-24, -20); c.fillStyle = PAL.shadow; c.beginPath(); c.moveTo(14, -130); c.lineTo(58, -110); c.lineTo(58, 90); c.lineTo(14, 90); c.fill(); c.fillStyle = '#cfd4dc'; c.beginPath(); c.moveTo(0, -160); c.quadraticCurveTo(46, -150, 48, -110); c.lineTo(48, 70); c.lineTo(0, 70); c.closePath(); c.fill(); c.strokeStyle = PAL.ink; c.lineWidth = PAL.lw; c.stroke(); c.fillStyle = '#fff'; c.globalAlpha = .55; c.fillRect(6, -120, 8, 180); c.globalAlpha = 1; c.fillStyle = '#3a2416'; c.beginPath(); c.roundRect(-4, 70, 56, 120, 14); c.fill(); c.stroke(); c.fillStyle = '#d9dde3'; for (const yy of [100, 135, 165]) { c.beginPath(); c.arc(24, yy, 5, 0, TAU); c.fill(); } }); }
function bellTex(press) { return mkTex('bell|' + press, 90, 80, c => { c.translate(0, press ? 4 : 0); body(c, blob(0, 22, 36, 10, .03, 700, 18), '#3a2416', { k: .5, hl: false, lw: 3 }); const p = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; p.push([Math.cos(a) * 30, 18 + Math.sin(a) * 34]); } body(c, p, '#e0a83a', { k: .4, seed: 701, f: .15, lw: 3 }); body(c, blob(0, -20, 7, 6, .05, 702, 10), '#e0a83a', { cast: false, lw: 2.5 }); }); }
function ticketTex(o, idx) {
  return mkTex('tk|' + o.uid + '|' + LANG, 220, 180, c => {
    body(c, rrect(-104, -82, 208, 164, 4, 2, 400 + idx), PAL.paper, { seed: 400 + idx, f: .02, fa: .25, hl: false, k: .5 });
    c.fillStyle = '#8b8f96'; c.fillRect(-14, -90, 28, 16);
    txt(c, T('Стол ', 'Table ') + o.table, -88, -44, 28, PAL.accent);
    wrap(c, T(o.r.ru, o.r.en), -88, -8, 180, 23, PAL.paperInk);
    if (o.wish) wrap(c, T(o.wish[0], o.wish[1]), -88, 52, 180, 16, '#6a5a48');
  });
}
function bubbleTex(text) { return mkTex('bub|' + text, 210, 110, c => { body(c, rrect(-98, -48, 196, 96, 18, 3, 510), PAL.paper, { seed: 510, f: .02, fa: .2, hl: false, k: .4 }); c.fillStyle = PAL.paper; c.beginPath(); c.moveTo(-94, 12); c.lineTo(-120, 28); c.lineTo(-86, 26); c.fill(); c.strokeStyle = PAL.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(-95, 14); c.lineTo(-120, 28); c.lineTo(-88, 28); c.stroke(); const lines = []; c.font = `400 19px "${FONT}"`; let ln = ''; for (const w of text.split(' ')) { const t = ln ? ln + ' ' + w : w; if (c.measureText(t).width > 170 && ln) { lines.push(ln); ln = w; } else ln = t; } lines.push(ln); const y0 = -((lines.length - 1) * 22) / 2 + 6; lines.slice(0, 4).forEach((l, i) => txt(c, l, 0, y0 + i * 22, 19, PAL.paperInk, 'center')); }); }
function noiseTex() { return mkTex('noise', 180, 180, c => { const d = c.createImageData(180 * Q, 180 * Q), r = R(99); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(d, 0, 0); }); }
function beamTex() { return mkTex('beam', W, H, c => { c.translate(-W / 2, -H / 2); c.fillStyle = 'rgba(255,200,120,1)'; c.beginPath(); c.moveTo(1180, 232); c.lineTo(1540, 232); c.lineTo(980, 900); c.lineTo(420, 900); c.closePath(); c.fill(); }); }
function vignetteTex() { return mkTex('vig', W, H, c => { c.translate(-W / 2, -H / 2); const g = c.createRadialGradient(800, 520, 300, 800, 520, 1000); g.addColorStop(0, 'rgba(60,30,10,0)'); g.addColorStop(1, 'rgba(60,30,10,.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }); }
