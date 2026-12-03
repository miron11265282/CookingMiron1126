// Ядро: сцена PixiJS, готовка, гости, подача.
'use strict';
const G = window.G = {
  st: null, board: [], pan: null, pot: null, bowl: null, plate: null, orders: [], tool: 5,
  drag: null, stroke: null, stir: null, ptr: { x: 0, y: 0, down: false }, paused: true, t: 0, uid: 1, focus: 0,
  floats: [], parts: [], steam: [], guest: null, react: null, busy: false,
  mod: { cut: 1, fry: 1, boil: 1, stir: 1, burn: 0, saltTol: 0, knifeR: 40 }
};
const SAVE_KEY = 'cookingmiron1126';
const HOOK = { judge: [], ach: [], build: [], frame: [], serve: [], pay: [], day: [], down: [], move: [], up: [], key: [], take: [], refund: [], order: [], start: [], plate: [] };
const DEF = () => ({ day: 1, money: 0, served: 0, dayServed: 0, stars3: 0, tut: 0, gp: 0, table: 1, lang: 'ru', vol: .8, q: 2, best: {} });

let app, root, L = {}, bgS, guestS, bubbleS, ticketS = [], bellS, knobS = [], toolS = [], cursorS, moneyT, dayT, cardTs = [], fx, fxSteam, potBroth, slashG;
const isIn = (p, z) => z.w ? (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) : Math.hypot(p.x - z.x, p.y - z.y) <= z.r;
const cont = n => G[n];
const emptyC = (heat) => ({ items: [], salt: 0, stir: 0, heat: heat || 0, boil: 0 });

async function boot() {
  app = new PIXI.Application();
  await app.init({ resizeTo: window, background: '#1a1210', antialias: true, resolution: Math.min(2, window.devicePixelRatio || 1), autoDensity: true });
  document.getElementById('stage').appendChild(app.canvas);
  root = new PIXI.Container(); app.stage.addChild(root);
  for (const n of ['bg', 'board', 'pan', 'pot', 'bowl', 'plate', 'ui', 'fx', 'drag', 'light', 'cursor']) { L[n] = new PIXI.Container(); root.addChild(L[n]); }
  load(); Q = G.st.q; LANG = G.st.lang; SND.vol = G.st.vol;
  build(); resetKitchen(); fit(); addEventListener('resize', fit);
  const cv = app.canvas;
  cv.addEventListener('pointerdown', e => { SND.init(); down(world(e)); });
  addEventListener('pointermove', e => move(world(e)));
  addEventListener('pointerup', e => up(world(e)));
  cv.addEventListener('contextmenu', e => { e.preventDefault(); setTool(5); });
  addEventListener('keydown', key);
  app.ticker.add(tk => frame(Math.min(.05, tk.deltaMS / 1000)));
}
function drawCrates() { G.crates.removeChildren(); PANTRY.forEach((k, i) => { const x = Z.pantry.x + (i % 5) * Z.pantry.cw + 48, y = Z.pantry.y + (i / 5 | 0) * Z.pantry.ch + 40; spr(crateTex(k), x, y, G.crates).scale.set(.9); }); }
function world(e) { const r = app.canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - root.x) / root.scale.x, y: (e.clientY - r.top - root.y) / root.scale.y }; }
function fit() { const w = app.screen.width, h = app.screen.height, s = Math.min(w / W, h / H); root.scale.set(s); root.x = (w - W * s) / 2; root.y = (h - H * s) / 2; if (window.UI) UI.place(); }
function spr(tex, x, y, layer) { const s = new PIXI.Sprite(tex); s.anchor.set(.5); s.x = x; s.y = y; (layer || L.ui).addChild(s); return s; }
function text(s, x, y, size, col, layer, opt = {}) { const t = new PIXI.Text({ text: s, style: { fontFamily: FONT, fontSize: size, fill: col, align: opt.align || 'left', wordWrap: !!opt.wrap, wordWrapWidth: opt.wrap || 0, lineHeight: size * 1.15 } }); t.resolution = Q; t.x = x; t.y = y; if (opt.ax !== undefined) t.anchor.set(opt.ax, opt.ay || 0); (layer || L.ui).addChild(t); return t; }

function build() {
  if (typeof PROG !== 'undefined') PROG.applyDecor();
  for (const k in L) L[k].removeChildren();
  clearTex(); ticketS = []; knobS = []; toolS = []; cardTs = [];
  bgS = spr(mkTex('bg', W, H, c => { c.translate(-W / 2, -H / 2); drawStatic(c); }), W / 2, H / 2, L.bg);
  // кладовая
  G.crates = new PIXI.Container(); L.bg.addChild(G.crates); drawCrates();
  // ручки плиты
  for (const z of [Z.knobPan, Z.knobPot]) { const s = spr(mkTex('knob', 70, 70, c => { body(c, blob(0, 0, 22, 22, .06, 60, 16), PAL.knob, { k: .35, f: .2 }); c.strokeStyle = PAL.stove; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -16); c.stroke(); }), z.x, z.y, L.bg); knobS.push(s); }
  // звонок
  bellS = spr(bellTex(0), Z.bell.x, Z.bell.y - 14, L.ui);
  // инструменты
  for (let i = 0; i < 6; i++) { const x = Z.tray.x + i * Z.tray.dx, y = Z.tray.y; const s = spr(toolTex(i), x, y, L.ui); s.scale.set(.95); toolS.push(s); s.lbl = text(`${i < 5 ? i + 1 : 'Q'} ${T(TOOLS[i].ru, TOOLS[i].en)}`, x, y + 30, 16, '#e9d8bb', L.ui, { ax: .5 }); }
  toolS.mark = new PIXI.Graphics(); L.ui.addChild(toolS.mark);
  // гость и облачко
  guestS = spr(PIXI.Texture.EMPTY, 830, 140, L.ui); guestS.mask = new PIXI.Graphics().rect(Z.hatch.x, Z.hatch.y, Z.hatch.w, Z.hatch.h).fill(0xffffff); L.ui.addChild(guestS.mask);
  bubbleS = spr(PIXI.Texture.EMPTY, 1072, 92, L.ui);
  moneyT = text('', 40, 6, 34, '#f6e9cf', L.ui); moneyT.style.stroke = { color: PAL.ink, width: 6, join: 'round' }; dayT = text('', 200, 14, 20, '#e9d8bb', L.ui); dayT.style.stroke = { color: PAL.ink, width: 5, join: 'round' };
  fx = new PIXI.Graphics(); L.fx.addChild(fx);
  fxSteam = new PIXI.Graphics(); fxSteam.filters = [new PIXI.BlurFilter({ strength: 3, quality: 2 })]; L.fx.addChild(fxSteam);
  slashG = new PIXI.Graphics(); L.fx.addChild(slashG);
  potBroth = new PIXI.Graphics(); L.pot.addChild(potBroth);
  // свет: солнечный луч, виньетка, зерно бумаги
  const beam = G.beam = spr(beamTex(), W / 2, H / 2, L.light); beam.alpha = .07; beam.blendMode = 'add';
  spr(vignetteTex(), W / 2, H / 2, L.light).alpha = .9;
  const gr = new PIXI.TilingSprite({ texture: noiseTex(), width: W, height: H }); gr.alpha = .045; L.light.addChild(gr);
  L.light.eventMode = 'none';
  cursorS = spr(PIXI.Texture.EMPTY, 0, 0, L.cursor);
  setTool(G.tool); refreshTickets(); refreshCard();
  HOOK.build.forEach(f => f());
}

/* ---------- сохранение ---------- */
function load() { try { G.st = Object.assign(DEF(), JSON.parse(localStorage.getItem(G.saveKey || SAVE_KEY)) || {}); } catch (e) { G.st = DEF(); } }
function save() { if (G.noSave) return; try { localStorage.setItem(G.saveKey || SAVE_KEY, JSON.stringify(G.st)); } catch (e) { } }
function hasSave() { try { return !!JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')?.served || !!JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')?.tut; } catch (e) { return false; } }

function resetKitchen() {
  G.board = []; G.pan = emptyC(); G.pot = emptyC(); G.bowl = emptyC(); G.plate = { parts: [], salt: 0 };
  for (const n of ['board', 'pan', 'pot', 'bowl', 'plate']) L[n].children.filter(c => c.isItem).forEach(c => c.destroy());
  G.orders = []; G.focus = 0; G.react = null; G.busy = false;
}
function startGame(fresh) {
  if (fresh) { const keep = { lang: G.st.lang, vol: G.st.vol, q: G.st.q }; G.st = Object.assign(DEF(), keep); save(); }
  resetKitchen();
  while (G.orders.length < 3) G.orders.push(newOrder());
  G.guest = { y: 260, mood: 1, blinkT: 0, line: G.orders[0].g.hi, phase: 'in' };
  refreshTickets(); refreshCard(); G.paused = false; HOOK.start.forEach(f => f());
  if (G.st.tut < TUT.length) TUTOR.start();
}
function newOrder() {
  const st = G.st, tutorial = st.tut < TUT.length && G.orders.length === 0 && st.served === 0;
  const g = tutorial ? GUESTS[0] : GUESTS[1 + (st.gp++ % (GUESTS.length - 1))];
  let pool = RECIPES.filter(r => r.day <= st.day); const all = pool; HOOK.order.forEach(f => pool = f(pool)); if (!pool.length) pool = all;
  const nd = Math.max(...pool.map(r => r.day)), nw = pool.filter(r => r.day === nd), newest = nw[Math.random() * nw.length | 0];
  const r = tutorial ? RBY.eggs : (Math.random() < .35 ? newest : pool[Math.random() * pool.length | 0]);
  return { uid: G.uid++, g, r, table: 1 + (st.table++ % 9), wish: tutorial ? null : WISH[Math.random() * WISH.length | 0] };
}

/* ---------- ввод ---------- */
function setTool(i) { G.tool = i; app.canvas.style.cursor = i === 5 ? 'grab' : 'none'; cursorS.texture = i === 5 ? PIXI.Texture.EMPTY : toolTex(i, true); const x = Z.tray.x + i * Z.tray.dx; toolS.mark.clear().moveTo(x - 34, Z.tray.y + 52).lineTo(x + 34, Z.tray.y + 52).stroke({ width: 4, color: PAL.accent, cap: 'round' }); }
function key(e) {
  if (e.key === 'Escape') { UI.togglePause(); return; }
  if (HOOK.key.some(f => f(e))) return;
  if (G.paused) return;
  const n = '12345'.indexOf(e.key); if (n >= 0) setTool(n);
  if (e.key === 'q' || e.key === 'й' || e.key === '6') setTool(5);
}
function crateAt(p) { const z = Z.pantry; if (p.x < z.x || p.y < z.y) return null; const c = (p.x - z.x) / z.cw | 0, r = (p.y - z.y) / z.ch | 0; if (c >= 5 || r >= 3) return null; return PANTRY[r * 5 + c]; }
function boardItemAt(p) { for (let i = G.board.length - 1; i >= 0; i--) { const it = G.board[i]; if (Math.hypot(p.x - it.x, p.y - it.y) < 52) return it; } return null; }
function target(p) { for (const n of ['pan', 'pot', 'bowl', 'plate', 'bin']) if (isIn(p, Z[n])) return n; if (isIn(p, Z.board)) return 'board'; return null; }
function down(p) {
  if (G.paused || G.busy) return; G.ptr.down = true; G.ptr.x = p.x; G.ptr.y = p.y;
  if (HOOK.down.some(f => f(p))) return;
  for (let i = 0; i < 6; i++) if (Math.hypot(p.x - (Z.tray.x + i * Z.tray.dx), p.y - Z.tray.y) < 44) { setTool(i); SND.click(); return; }
  if (isIn(p, Z.knobPan) || isIn(p, Z.knobPot)) { const c = isIn(p, Z.knobPan) ? G.pan : G.pot; c.heat = (c.heat + 1) % 4; SND.click(); TUTOR.check(); return; }
  if (isIn(p, Z.bell)) { serve(); return; }
  for (let i = 0; i < ticketS.length; i++) { const s = ticketS[i]; if (s.visible && Math.abs(p.x - s.x) < 90 && Math.abs(p.y - s.y) < 72) { G.focus = i; refreshCard(); SND.click(); return; } }
  const tg = target(p);
  switch (G.tool) {
    case 5: { // рука
      const k = crateAt(p); if (k) { if (HOOK.take.some(f => !f(k, p))) return; G.drag = { type: 'new', k, s: dragSprite(itemTex({ k, cut: 0, id: 0 }), p) }; app.canvas.style.cursor = 'grabbing'; return; }
      const it = isIn(p, Z.board) && boardItemAt(p); if (it) { G.drag = { type: 'item', it, s: dragSprite(itemTex(it), p) }; it.hidden = true; app.canvas.style.cursor = 'grabbing'; return; }
      if (tg && ['pan', 'pot', 'bowl'].includes(tg) && G[tg].items.length) { G.drag = { type: 'cont', from: tg, s: dragSprite(contTex(tg), p) }; app.canvas.style.cursor = 'grabbing'; return; }
      if (tg === 'plate' && G.plate.parts.length) { G.drag = { type: 'plate', s: dragSprite(mkTex('plateghost', 200, 200, c => body(c, blob(0, 0, 90, 84, .02, 71, 30), PAL.plate, { cast: false })), p) }; return; }
      return;
    }
    case 0: if (isIn(p, Z.board)) G.stroke = { pts: [p] }; return;
    case 1: if (tg === 'pan') flip(); return;
    case 2: if (tg && ['pot', 'bowl', 'pan', 'plate'].includes(tg)) G.stir = { c: tg, ang: null, moved: 0 }; return;
    case 3: if (tg === 'bowl' || tg === 'pot') G.stir = { c: tg, ang: null, moved: 0, whisk: true }; return;
    case 4: if (tg && ['pan', 'pot', 'bowl', 'plate'].includes(tg)) { (tg === 'plate' ? G.plate : G[tg]).salt++; SND.salt(); saltFx(p); TUTOR.check(); } return;
  }
}
function dragSprite(tex, p) { const s = spr(tex, p.x, p.y, L.drag); s.scale.set(.9); s.alpha = .95; return s; }
function move(p) {
  HOOK.move.forEach(f => f(p));
  G.ptr.x = p.x; G.ptr.y = p.y; cursorS.x = p.x + 10; cursorS.y = p.y - 10;
  if (G.drag) { G.drag.s.x = p.x; G.drag.s.y = p.y; }
  if (G.stroke) G.stroke.pts.push(p);
  if (G.stir) {
    const z = Z[G.stir.c], a = Math.atan2(p.y - z.y, p.x - z.x);
    if (G.stir.ang !== null) { let d = a - G.stir.ang; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; const dist = Math.hypot(p.x - z.x, p.y - z.y); if (dist < z.r + 20 && dist > 12) { G.stir.moved += Math.abs(d); const c = G.stir.c === 'plate' ? null : G[G.stir.c]; if (c && c.items.length) { const prev = c.stir; c.stir = Math.min(1.2, c.stir + Math.abs(d) * G.mod.stir / (TAU * (G.stir.whisk ? 4 : 5))); if ((c.stir * 10 | 0) !== (prev * 10 | 0)) G.stir.whisk ? SND.whisk() : SND.pop(); } } }
    G.stir.ang = a;
  }
}
function up(p) {
  G.ptr.down = false; HOOK.up.forEach(f => f(p));
  if (G.drag) { drop(G.drag, p); if (G.drag.type === 'new' && !G.drag.ok) HOOK.refund.forEach(f => f(G.drag.k)); G.drag.s.destroy(); G.drag = null; app.canvas.style.cursor = G.tool === 5 ? 'grab' : 'none'; }
  if (G.stroke) { cutStroke(G.stroke.pts); G.stroke = null; }
  if (G.stir) { if (G.stir.moved < .6) taste(G.stir.c, p); G.stir = null; TUTOR.check(); }
}

/* ---------- действия ---------- */
function addTo(n, it) { const r = Math.sqrt(Math.random()) * (n === 'pan' ? 70 : n === 'pot' ? 46 : 32), a = Math.random() * TAU; it.ox = Math.cos(a) * r; it.oy = Math.sin(a) * r; it.jump = .35; G[n].items.push(it); }
function mkItem(k) { return { id: G.uid++, k, cut: 0, a: 0, b: 0 }; }
function drop(d, p) {
  const tg = target(p), hint = (ru, en) => float(p.x, p.y - 40, T(ru, en), '#fff6e0');
  if (d.type === 'new') {
    const I = INGR[d.k];
    if (tg === 'board') { if (I.liquid) return hint('Это сразу в посуду', 'This goes straight into a pot or pan'); if (d.k === 'egg') return hint('Яйца разбивают прямо в посуду', 'Crack eggs right into the pan or bowl'); const it = mkItem(d.k); it.x = clamp(p.x, Z.board.x + 60, Z.board.x + Z.board.w - 60); it.y = clamp(p.y, Z.board.y + 55, Z.board.y + Z.board.h - 55); it.jump = .3; G.board.push(it); SND.plop(); d.ok = true; }
    else if (['pan', 'pot', 'bowl'].includes(tg)) { if (d.k === 'smetana' && tg === 'pan') return hint('Сметану кладут на тарелку', 'Sour cream goes on the plate'); addTo(tg, mkItem(d.k)); d.ok = true; d.k === 'egg' ? SND.crack() : I.liquid ? SND.pour() : SND.plop(); }
    else if (tg === 'plate' && HOOK.plate.some(f => f())) hint('Сначала помой тарелку', 'Wash the plate first');
    else if (tg === 'plate') { if (!I.top) return hint('Сначала приготовь, потом на тарелку', 'Cook first, then plate it'); G.plate.parts.push({ src: 'top', items: [mkItem(d.k)], stir: 0 }); SND.plop(); d.ok = true; }
  } else if (d.type === 'item') {
    const it = d.it; it.hidden = false;
    if (tg === 'board') { it.x = clamp(p.x, Z.board.x + 60, Z.board.x + Z.board.w - 60); it.y = clamp(p.y, Z.board.y + 55, Z.board.y + Z.board.h - 55); }
    else if (['pan', 'pot', 'bowl'].includes(tg)) { G.board.splice(G.board.indexOf(it), 1); addTo(tg, it); SND.plop(); }
    else if (tg === 'bin') { G.board.splice(G.board.indexOf(it), 1); SND.trash(); }
    else if (tg === 'plate') hint('Сначала приготовь', 'Cook it first');
  } else if (d.type === 'cont') {
    const c = G[d.from];
    if (tg === 'plate' && HOOK.plate.some(f => f())) return hint('Сначала помой тарелку', 'Wash the plate first');
    if (tg === 'plate') { G.plate.parts.push({ src: d.from, items: c.items.map(x => ({ ...x })), stir: c.stir }); G.plate.salt += c.salt; c.items = []; c.salt = 0; c.stir = 0; SND.plop(); }
    else if (tg === 'bin') { c.items = []; c.salt = 0; c.stir = 0; SND.trash(); }
    else if (d.from === 'bowl' && (tg === 'pan' || tg === 'pot')) { pourBowl(tg); }
  } else if (d.type === 'plate') { if (tg === 'bin') { G.plate = { parts: [], salt: 0 }; SND.trash(); } }
  TUTOR.check();
}
function pourBowl(tg) {
  const b = G.bowl, mx = i => INGR[i.k]?.mx;
  const m = b.items.filter(mx), rest = b.items.filter(i => !mx(i));
  if (m.length && tg === 'pan') { const of = {}; m.forEach(i => of[i.k] = (of[i.k] || 0) + 1); const it = mkItem('mix'); it.of = of; it.mixed = b.stir >= 1; addTo('pan', it); it.ox = 0; it.oy = 0; }
  else rest.push(...m);
  rest.forEach(i => addTo(tg, i)); G[tg].salt += b.salt; G.bowl = emptyC(); SND.pour();
}
function cutStroke(pts) {
  if (pts.length < 2) return; const a = pts[0], b = pts[pts.length - 1]; const len = Math.hypot(b.x - a.x, b.y - a.y); if (len < 50) return;
  let any = false;
  for (const it of G.board) {
    if (!INGR[it.k].cut) continue;
    let dmin = 1e9; for (let i = 1; i < pts.length; i++) dmin = Math.min(dmin, segDist(it, pts[i - 1], pts[i]));
    if (dmin < G.mod.knifeR && it.cut < 8) { it.cut = Math.min(8, it.cut + G.mod.cut); it.jump = .25; any = true; juice(it.x, it.y, INGR[it.k].flesh); }
  }
  G.slash = { a, b, t: .25 };
  if (any) SND.chop(); TUTOR.check();
}
function segDist(p, a, b) { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1; let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / l; t = clamp(t, 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); }
function flip() { if (!G.pan.items.length) return; for (const it of G.pan.items) { [it.a, it.b] = [it.b, it.a]; it.jump = .5; it.flipped = true; } SND.flip(); TUTOR.check(); }
function totalSalt() { return G.plate.salt + G.pan.salt + G.pot.salt + G.bowl.salt; }
function taste(n, p) {
  const o = G.orders[G.focus] || G.orders[0]; if (!o) return; const s = totalSalt(), need = o.r.salt;
  const msg = s < need ? T('Пресновато', 'A bit bland') : s > need ? T('Пересолено!', 'Too salty!') : T('Соли в самый раз', 'Salt is just right');
  float(p.x, p.y - 50, msg, '#fff6e0'); SND.pop();
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

/* ---------- оценка блюда ---------- */
function judge(r, plate) {
  let score = 100; const notes = [], used = new Set();
  const note = (k, extra = '') => notes.push(T(NOTES[k][0], NOTES[k][1]) + extra);
  for (const part of r.parts) {
    const ok = (pp, i) => !used.has(i) && pp.src === part.src && (!part.mix || pp.items.some(x => x.k === 'mix'));
    let pi = part.src === 'top' ? plate.parts.findIndex((pp, i) => ok(pp, i) && pp.items[0]?.k === part.need[0][0]) : -1; if (pi < 0) pi = plate.parts.findIndex(ok);
    if (pi < 0) { score -= 40; note('miss', part.src === 'top' ? NAME(part.need[0][0]).toLowerCase() : T(SRC[part.src] ? 'то, что из ' + { pan: 'сковороды', pot: 'кастрюли', bowl: 'миски' }[part.src] : '', 'the ' + part.src + ' part')); continue; }
    used.add(pi); const pp = plate.parts[pi]; let items = pp.items.slice();
    if (part.need) for (const [k, cut, n = 1] of part.need) {
      const got = items.filter(x => x.k === k); if (got.length < n) { score -= 15; note('miss', NAME(k).toLowerCase()); }
      if (cut && got.some(x => x.cut < cut)) { score -= 8; note('coarse'); }
      items = items.filter(x => x.k !== k);
    }
    if (part.mix) { const mx = items.find(x => x.k === 'mix'); const ok = mx && part.mix.every(k => mx.of[k]) && Object.keys(mx.of).every(k => part.mix.includes(k)); if (!ok) { score -= 25; note('wrong'); } else if (!mx.mixed) { score -= 10; note('lumpy'); } items = items.filter(x => x !== mx); }
    if (items.length) { score -= 5 * items.length; note('extra', [...new Set(items.map(x => x.k === 'mix' ? T('тесто', 'batter') : NAME(x.k).toLowerCase()))].join(', ')); }
    if (part.cook) {
      const cooked = pp.items.filter(x => x.k !== 'smetana'); if (cooked.length) {
        const lv = cooked.map(x => part.src === 'pot' ? x.a : part.flip ? Math.min(x.a, x.b) : Math.max(x.a, x.b)).reduce((a, b) => a + b, 0) / cooked.length;
        const mx = cooked.map(x => Math.max(x.a, x.b)).reduce((a, b) => Math.max(a, b), 0);
        if (part.src !== 'pot' && mx > 1.7 + G.mod.burn) { score -= 25; note('burnt'); }
        else if (lv < part.cook[0]) { score -= 20; note(part.flip && mx >= part.cook[0] ? 'noflip' : 'raw'); }
        else if (lv > part.cook[1] + G.mod.burn) { score -= 15; note(part.src === 'pot' ? 'soft' : 'burnt'); }
      }
    }
    if (part.stir && pp.stir < 1) { score -= 8; note('nostir'); }
  }
  const extraParts = plate.parts.filter((pp, i) => !used.has(i) && !(pp.src === 'top' && INGR[pp.items[0]?.k]?.garnish)).length; if (extraParts > 0) { score -= 10 * extraParts; note('extra', T('лишнее на тарелке', 'extra stuff on the plate')); }
  let ds = plate.salt - r.salt; if (Math.abs(ds) <= G.mod.saltTol) ds = 0; if (ds) { score -= 10 * Math.min(3, Math.abs(ds)); note(ds < 0 ? 'salt0' : 'salt2'); }
  HOOK.judge.forEach(f => { score = f(score, r, plate, notes); });
  score = Math.max(0, score);
  const stars = score >= 85 ? 3 : score >= 60 ? 2 : score >= 30 ? 1 : 0;
  return { score, stars, notes };
}
function serve() {
  if (G.busy) return; const o = G.orders[0]; if (!o) return;
  if (!G.plate.parts.length) { float(Z.bell.x, Z.bell.y - 50, T('Тарелка пустая', 'The plate is empty'), '#fff6e0'); return; }
  SND.bell(); bellS.texture = bellTex(1); setTimeout(() => bellS.texture = bellTex(0), 180);
  const j = judge(o.r, G.plate);
  let pay = Math.round(o.r.price * [.3, .6, .85, 1][j.stars] + (j.stars === 3 ? 10 + Math.random() * 30 : 0));
  pay = Math.round(HOOK.pay.reduce((v, f) => f(v, o, j), pay));
  G.st.money += pay; G.st.served++; G.st.dayServed++; if (j.stars === 3) G.st.stars3++;
  G.st.best[o.r.id] = Math.max(G.st.best[o.r.id] || 0, j.stars);
  const ln = REACT[j.stars][Math.random() * REACT[j.stars].length | 0];
  G.guest.mood = j.stars >= 2 ? 2 : j.stars === 1 ? 1 : 0; G.guest.line = ln;
  G.react = { j, pay, t: 0 }; G.busy = true; G.plate = { parts: [], salt: 0 };
  coinsFx(pay); float(110, 70, '+' + pay + ' ₽', '#ffe08a', 34);
  UI.verdict(o, j, pay);
  HOOK.serve.forEach(f => f(o, j, pay)); save(); TUTOR.check('served');
  setTimeout(nextGuest, 2600);
}
function nextGuest() {
  G.guest.phase = 'out';
  setTimeout(() => {
    G.orders.shift(); G.focus = 0; G.busy = false;
    if (G.st.dayServed >= (G.dayLen || 5) && G.st.tut >= TUT.length) { G.paused = true; (G.onDayEnd || UI.dayEnd)(); return; }
    while (G.orders.length < 3) G.orders.push(newOrder());
    G.guest = { y: 260, mood: 1, blinkT: 0, line: G.orders[0].g.hi, phase: 'in' };
    refreshTickets(); refreshCard();
  }, 700);
}
function nextDay() {
  G.st.day++; G.st.dayServed = 0; HOOK.day.forEach(f => f()); save();
  const nr = RECIPES.find(r => r.day === G.st.day);
  resetKitchen(); while (G.orders.length < 3) G.orders.push(newOrder());
  G.guest = { y: 260, mood: 1, blinkT: 0, line: G.orders[0].g.hi, phase: 'in' };
  refreshTickets(); refreshCard(); G.paused = false;
  return nr;
}

/* ---------- отрисовка интерфейса на столе ---------- */
function refreshTickets() {
  ticketS.forEach(s => s.destroy()); ticketS = [];
  G.orders.slice(0, 3).forEach((o, i) => { const s = spr(ticketTex(o, i), 128 + i * 190, 150, L.ui); s.scale.set(.86); s.r0 = (i - 1) * .03; ticketS.push(s); });
}
function refreshCard() {
  cardTs.forEach(t => t.destroy()); cardTs = [];
  const o = G.orders[G.focus] || G.orders[0]; if (!o) return;
  const x = Z.card.x + 18; let y = Z.card.y + 14;
  const h = text(T(o.r.ru, o.r.en), x, y, 24, PAL.paperInk, L.ui, { wrap: 205 }); cardTs.push(h); y += h.height + 6;
  const ss = steps(o.r), fs = ss.length > 8 ? 12.5 : ss.length > 6 ? 14 : 15;
  ss.forEach((s, i) => { const t = text(`${i + 1}. ${s}`, x, y, fs, PAL.paperInk, L.ui, { wrap: 205 }); cardTs.push(t); y += t.height + 1; });
}
function contTex(n) { const c = G[n]; return mkTex('ghost|' + n + '|' + c.items.map(i => i.k + i.cut).join(), 220, 200, cx => { for (const it of c.items.slice(0, 6)) { cx.save(); cx.translate(it.ox * .7, it.oy * .7); cx.scale(.6, .6); drawIn(cx, it); cx.restore(); } }); }

/* ---------- эффекты ---------- */
function float(x, y, s, col, size = 24) { const t = text(s, x, y, size, col, L.fx, { ax: .5, ay: .5 }); t.style.stroke = { color: PAL.ink, width: 5, join: 'round' }; G.floats.push({ t, life: 1.6 }); }
function juice(x, y, col) { for (let i = 0; i < 8; i++) { const a = Math.random() * TAU; G.parts.push({ x, y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140 - 80, l: 0, m: .45, col: parseInt(col.slice(1), 16), r: 3 }); } }
function saltFx(p) { for (let i = 0; i < 14; i++) G.parts.push({ x: p.x + (Math.random() - .5) * 20, y: p.y - 10, vx: (Math.random() - .5) * 40, vy: 60 + Math.random() * 80, l: 0, m: .5, col: 0xffffff, r: 1.8 }); }
function coinsFx(n) { for (let i = 0; i < Math.min(12, 3 + n / 30); i++) G.parts.push({ x: Z.bell.x, y: Z.bell.y, vx: (90 - Z.bell.x) * (1.4 + Math.random() * .4), vy: -500 - Math.random() * 200, l: -i * .06, m: .75, col: 0xe0a83a, r: 7, g: 1300 }); }
function cookTint(v, egg) {
  if (v < 1) return lerpHex(egg ? '#ffffff' : '#ffffff', egg ? '#f4dcb0' : '#e8b070', Math.max(0, v));
  if (v < 1.6) return lerpHex(egg ? '#f4dcb0' : '#e8b070', '#9a6a3a', (v - 1) / .6);
  return lerpHex('#9a6a3a', '#3a2a22', Math.min(1, (v - 1.6) / .4));
}
function brothColor() { const ks = G.pot.items.map(i => i.k); if (ks.includes('beet')) return 0x9b1d3a; if (ks.includes('buckwheat')) return 0x8a5a32; if (ks.includes('cabbage')) return 0xd9c98a; if (ks.length) return 0xe6d8b0; return 0x9fc3c9; }

function syncItems(list, layer, place) {
  const alive = new Set();
  for (const it of list) {
    alive.add(it.id); let s = layer.children.find(c => c.itemId === it.id);
    if (!s) { s = spr(itemTex(it), 0, 0, layer); s.isItem = true; s.itemId = it.id; }
    s.texture = itemTex(it); place(it, s); s.visible = !it.hidden;
    if (it.jump > 0) { it.jump -= 1 / 60; const k = Math.sin((it.jump / .5) * Math.PI); s.scale.y *= 1 + k * .25; s.scale.x *= 1 - k * .12; s.y -= k * 18; }
  }
  for (const c of layer.children.slice()) if (c.isItem && !alive.has(c.itemId)) c.destroy();
}

/* ---------- кадр ---------- */
function frame(dt) {
  G.t += dt; const t = G.t;
  if (!G.paused) simulate(dt);
  // предметы
  syncItems(G.board, L.board, (it, s) => { s.x = it.x; s.y = it.y; s.scale.set(1); s.tint = 0xffffff; s.rotation = 0; });
  syncItems(G.pan.items, L.pan, (it, s) => { s.x = Z.pan.x + it.ox; s.y = Z.pan.y + it.oy; s.scale.set(it.k === 'mix' ? 1.1 : it.cut ? 1 : .95); s.tint = cookTint(Math.max(it.a, it.b * .6), it.k === 'egg'); s.rotation = 0; });
  const boiling = G.pot.boil >= 1;
  potBroth.clear().ellipse(Z.pot.x, Z.pot.y, 92, 86).fill({ color: brothColor(), alpha: .55 + Math.min(.4, G.pot.items.length * .08) });
  syncItems(G.pot.items, L.pot, (it, s) => { s.x = Z.pot.x + it.ox + (boiling ? Math.sin(t * 3 + it.id) * 4 : 0); s.y = Z.pot.y + it.oy + (boiling ? Math.cos(t * 2.6 + it.id) * 3 : 0); s.scale.set(.5); s.tint = lerpHex('#ffffff', '#d8c8a8', Math.min(1, it.a)); s.alpha = .92; s.rotation = boiling ? Math.sin(t + it.id) * .2 : 0; });
  syncItems(G.bowl.items, L.bowl, (it, s) => { s.x = Z.bowl.x + it.ox * (1 - Math.min(1, G.bowl.stir) * .6); s.y = Z.bowl.y + it.oy * (1 - Math.min(1, G.bowl.stir) * .6); s.scale.set(.46); s.tint = 0xffffff; s.rotation = G.bowl.stir * 6 + it.id; });
  const plateItems = []; G.plate.parts.forEach((pp, pi) => pp.items.forEach((it, ii) => plateItems.push({ ...it, id: it.id * 10 + pi, ox: pp.src === 'top' ? 0 : it.ox * .6, oy: pp.src === 'top' ? -6 : it.oy * .6, top: pp.src === 'top', src: pp.src, z: pi })));
  syncItems(plateItems, L.plate, (it, s) => { s.x = Z.plate.x + it.ox; s.y = Z.plate.y + it.oy; s.scale.set(it.top ? .9 : it.k === 'mix' ? .85 : .55); s.tint = it.top ? 0xffffff : cookTint(it.src === 'pot' ? Math.min(1, it.a) * .6 : Math.max(it.a, it.b * .6), it.k === 'egg'); s.zIndex = it.top ? 10 : it.z; });
  L.plate.sortableChildren = true;
  // ручки
  knobS[0].rotation = G.pan.heat * .9; knobS[1].rotation = G.pot.heat * .9;
  // билетики покачиваются
  ticketS.forEach((s, i) => { s.visible = !(i > 0 && G.st.tut < TUT.length); s.rotation = s.r0 + Math.sin(t * 1.3 + i * 2) * .012; s.alpha = i === G.focus ? 1 : .88; s.y = 150 + (i === G.focus ? 6 : 0); });
  // гость
  const g = G.guest;
  if (g && G.orders[0]) {
    if (g.phase === 'in') { g.y += (0 - g.y) * Math.min(1, dt * 6); if (g.y < 1) g.phase = 'idle'; }
    if (g.phase === 'out') g.y += dt * 700;
    g.blinkT -= dt; const blink = g.blinkT < 0 && g.blinkT > -.12; if (g.blinkT < -.12) g.blinkT = 2 + Math.random() * 3;
    guestS.texture = guestTex(G.orders[0].g, g.mood, blink); guestS.y = 150 + g.y + Math.sin(t * 1.6) * 3;
    bubbleS.texture = g.line && g.phase !== 'out' ? bubbleTex(T(g.line[0], g.line[1])) : PIXI.Texture.EMPTY;
  } else { guestS.texture = PIXI.Texture.EMPTY; bubbleS.texture = PIXI.Texture.EMPTY; }
  moneyT.text = G.st.money.toLocaleString('ru-RU') + ' ₽'; dayT.x = moneyT.x + moneyT.width + 18; dayT.text = T('День ', 'Day ') + G.st.day + ', ' + T('гость ', 'guest ') + (G.dayLen === Infinity ? (G.st.dayServed + 1) : Math.min(G.dayLen || 5, G.st.dayServed + 1) + '/' + (G.dayLen || 5)) + (G.modeLabel ? '  ·  ' + G.modeLabel : '') + (typeof CAFE !== 'undefined' ? '     ' + CAFE.hud() : '');
  drawFx(dt, t);
  HOOK.frame.forEach(f => f(dt, t));
}
function simulate(dt) {
  const ph = [0, .02, .045, .07][G.pan.heat];
  for (const it of G.pan.items) it.a += dt * ph * G.mod.fry * (it.k === 'mix' ? .9 : 1);
  const p = G.pot; if (p.heat) p.boil = Math.min(1.2, p.boil + dt * [0, .04, .09, .14][p.heat] * G.mod.boil); else p.boil = Math.max(0, p.boil - dt * .05);
  if (p.boil >= 1) for (const it of p.items) it.a += dt * .022 * p.heat * G.mod.boil;
  SND.set(G.pan.heat && G.pan.items.length ? G.pan.heat / 3 : 0, p.boil >= 1 ? p.heat / 3 : 0);
  TUTOR.tick();
}
function drawFx(dt, t) {
  fx.clear(); fxSteam.clear(); slashG.clear();
  // пламя
  for (const [z, h, rr] of [[Z.pan, G.pan.heat, 160], [Z.pot, G.pot.heat, 120]]) {
    if (!h) continue; const n = 24;
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU, f = (4 + h * 4) + Math.sin(t * 12 + k * 1.7) * 3 + Math.sin(t * 7 + k) * 2, bx = z.x + Math.cos(a) * (rr + 2), by = z.y + Math.sin(a) * (rr + 2);
      fx.moveTo(bx + Math.cos(a + 1.57) * 5, by + Math.sin(a + 1.57) * 5).quadraticCurveTo(bx + Math.cos(a) * f * 1.6, by + Math.sin(a) * f * 1.6, bx + Math.cos(a - 1.57) * 5, by + Math.sin(a - 1.57) * 5).fill(0x2f6bd8);
      fx.moveTo(bx + Math.cos(a + 1.57) * 2, by + Math.sin(a + 1.57) * 2).quadraticCurveTo(bx + Math.cos(a) * f * .9, by + Math.sin(a) * f * .9, bx + Math.cos(a - 1.57) * 2, by + Math.sin(a - 1.57) * 2).fill(0xf39a2b);
    }
  }
  // шипение масла
  if (G.pan.heat && G.pan.items.length) {
    if (Math.random() < dt * 14 * G.pan.heat) { const a = Math.random() * TAU, d = 30 + Math.random() * 90; G.parts.push({ x: Z.pan.x + Math.cos(a) * d, y: Z.pan.y + Math.sin(a) * d, vx: 0, vy: 0, l: 0, m: .5, col: 0xffecb4, r: 2 + Math.random() * 3, bub: 1 }); }
    if (Math.random() < dt * 3 * G.pan.heat) { const a = Math.random() * TAU; G.parts.push({ x: Z.pan.x + Math.cos(a) * 90, y: Z.pan.y + Math.sin(a) * 80, vx: Math.cos(a) * 60, vy: -150, l: 0, m: .5, col: 0xffe6a0, r: 2.2, g: 500 }); }
  }
  // пузыри в кастрюле
  if (G.pot.boil >= 1 && Math.random() < dt * 8) { const a = Math.random() * TAU, d = Math.random() * 78; G.parts.push({ x: Z.pot.x + Math.cos(a) * d, y: Z.pot.y + Math.sin(a) * d * .9, vx: 0, vy: 0, l: 0, m: .8, col: 0xffffff, r: 3 + Math.random() * 6, bub: 2 }); }
  // пар и дым
  const burnt = G.pan.items.some(i => Math.max(i.a, i.b) > 1.45);
  const src = []; if (G.pot.boil > .6) src.push([Z.pot.x, Z.pot.y - 30, 70, G.pot.boil, 0xfffaf0]); if (G.pan.heat && G.pan.items.length) src.push([Z.pan.x, Z.pan.y - 20, 60, .6, burnt ? 0x6a6260 : 0xfffaf0]);
  for (const [x, y, sp, rate, col] of src) if (Math.random() < dt * rate * 3.5) G.steam.push({ x: x + (Math.random() - .5) * sp, y, b: t, life: 3 + Math.random() * 1.5, amp: 10 + Math.random() * 16, ph: Math.random() * 9, w: 6 + Math.random() * 8, col });
  for (let i = G.steam.length - 1; i >= 0; i--) {
    const s = G.steam[i], age = (t - s.b) / s.life; if (age > 1) { G.steam.splice(i, 1); continue; }
    const head = age * 260, len = 70 + age * 60; let first = true;
    for (let k = 0; k <= 12; k++) { const yy = head - len + len * k / 12; if (yy < 0) continue; const xx = s.x + Math.sin(yy * .025 + s.ph + t * .8) * s.amp * (.4 + yy / 260); if (first) { fxSteam.moveTo(xx, s.y - yy); first = false; } else fxSteam.lineTo(xx, s.y - yy); }
    fxSteam.stroke({ width: s.w * (1 + age * 2.2), color: s.col, alpha: Math.sin(age * Math.PI) * .38, cap: 'round', join: 'round' });
  }
  // частицы
  for (let i = G.parts.length - 1; i >= 0; i--) {
    const p = G.parts[i]; p.l += dt; if (p.l < 0) continue; if (p.l > p.m) { G.parts.splice(i, 1); continue; }
    if (p.bub) { const k = p.l / p.m; if (k < .8) fx.circle(p.x, p.y, p.r * Math.min(1, k * 3)).fill({ color: p.bub === 2 ? brothColor() : p.col, alpha: p.bub === 2 ? .9 : .55 }).circle(p.x - p.r * .3, p.y - p.r * .3, p.r * .3).fill({ color: 0xffffff, alpha: .8 }); else fx.circle(p.x, p.y, p.r + (k - .8) * 30).stroke({ width: 1.5, color: 0xfff0c8, alpha: 1 - (k - .8) * 5 }); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 300) * dt; fx.circle(p.x, p.y, p.r).fill({ color: p.col, alpha: 1 - p.l / p.m });
  }
  // след ножа
  if (G.stroke && G.stroke.pts.length > 1) { const pts = G.stroke.pts; slashG.moveTo(pts[0].x, pts[0].y); for (const q of pts) slashG.lineTo(q.x, q.y); slashG.stroke({ width: 3, color: 0xffffff, alpha: .7, cap: 'round' }); }
  if (G.slash && G.slash.t > 0) { G.slash.t -= dt; slashG.moveTo(G.slash.a.x, G.slash.a.y).lineTo(G.slash.b.x, G.slash.b.y).stroke({ width: 6 * G.slash.t * 4, color: 0xffffff, alpha: G.slash.t * 3 }); }
  // всплывающие надписи
  for (let i = G.floats.length - 1; i >= 0; i--) { const f = G.floats[i]; f.life -= dt; f.t.y -= dt * 30; f.t.alpha = Math.min(1, f.life * 2); if (f.life <= 0) { f.t.destroy(); G.floats.splice(i, 1); } }
}
