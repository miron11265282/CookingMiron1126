// 0.2 Кафе: холодильник и рынок, меню и цены, звёзды кафе, мойка тарелки, кот, время суток, погода, зал.
'use strict';
const PRICE = { tomato: 8, potato: 5, onion: 4, carrot: 4, beet: 6, cabbage: 10, mushroom: 14, cucumber: 7, egg: 6, milk: 9, flour: 6, tvorog: 15, buckwheat: 8, pelmeni: 25, smetana: 12 };
const WEATHER = { sun: ['Солнечно', 'Sunny'], cloud: ['Пасмурно', 'Cloudy'], rain: ['Дождь', 'Rain'], snow: ['Снег', 'Snow'] };
const SOUPS = ['borsch', 'shchi', 'pelmeni', 'grechka'];
const CAFE = (() => {
  let badges = [], catS, dirtyS, winG, tabs, hall, hallOn = false, scrub = null, cat = { spot: 0, t: 0, pet: 0, hearts: [] };
  const CAT_SPOTS = [[1262, 258], [632, 262], [1600 - 70, 262]];
  const st = () => G.st;
  function ensure() {
    const s = st();
    if (!s.stock) { s.stock = {}; for (const k of PANTRY) s.stock[k] = [{ n: 6, d: s.day }]; }
    if (!s.menu) s.menu = {};
    for (const r of RECIPES) if (!s.menu[r.id]) s.menu[r.id] = { on: true, price: r.price };
    if (!s.rate) s.rate = [];
    if (!s.weather) s.weather = 'sun';
    if (s.dirty === undefined) s.dirty = 0;
  }
  const count = k => (st().stock[k] || []).reduce((a, b) => a + b.n, 0);
  function takeOne(k) { const b = st().stock[k]; if (!b) return false; const x = b.find(y => y.n > 0); if (!x) return false; x.n--; st().stock[k] = b.filter(y => y.n > 0); return true; }
  function addStock(k, n) { (st().stock[k] = st().stock[k] || []).push({ n, d: st().day }); }
  const rating = () => { const r = st().rate; if (!r.length) return 3; return Math.round((1 + r.reduce((a, b) => a + b, 0) / r.length * 4 / 3) * 10) / 10; };
  const phase = () => { const n = st().dayServed; return n < 2 ? 0 : n < 4 ? 1 : 2; }; // утро, день, вечер

  /* ---------- холодильник ---------- */
  HOOK.take.push((k, p) => { if (st().tut < TUT.length || G.free) return true; if (!takeOne(k)) { float(p.x, p.y - 40, T('Кончилось. Купи на рынке (R)', 'Out of stock. Buy at the market (R)'), '#fff6e0'); return false; } refreshBadges(); return true; });
  HOOK.refund.push(k => { if (st().tut < TUT.length || G.free) return; addStock(k, 1); refreshBadges(); });
  function refreshBadges() {
    badges.forEach(b => b.destroy()); badges = [];
    if (!st().stock) return;
    PANTRY.forEach((k, i) => { const x = Z.pantry.x + (i % 5) * Z.pantry.cw + 80, y = Z.pantry.y + (i / 5 | 0) * Z.pantry.ch + 66; const n = count(k);
      const t = text(String(n), x, y, 20, n ? '#fff6e0' : '#ff8a70', L.ui, { ax: .5, ay: .5 }); t.style.stroke = { color: PAL.ink, width: 5, join: 'round' }; badges.push(t); });
  }
  function spoil() {
    const lost = [];
    for (const k of Object.keys(st().stock)) { const b = st().stock[k] || []; const keep = b.filter(x => st().day - x.d < 3); const n = b.reduce((a, x) => a + x.n, 0) - keep.reduce((a, x) => a + x.n, 0); if (n > 0) lost.push(NAME(k).toLowerCase() + ' ' + n); st().stock[k] = keep; }
    if (lost.length) setTimeout(() => UI.toast(T('Испортилось за ночь: ', 'Spoiled overnight: ') + lost.join(', ')), 600);
  }

  /* ---------- меню, цены, звёзды кафе ---------- */
  HOOK.order.push(pool => { ensure();
    pool = pool.filter(r => st().menu[r.id]?.on !== false);
    const w = st().weather, out = [];
    for (const r of pool) { out.push(r); if ((w === 'rain' || w === 'snow') && SOUPS.includes(r.id)) out.push(r); if (w === 'sun' && r.id === 'salad') out.push(r); }
    return out;
  });
  HOOK.pay.push((pay, o, j) => { ensure();
    const m = st().menu[o.r.id], k = m ? m.price / o.r.price : 1;
    let v = pay * k; if (k > 1.25 && j.stars < 3) v *= .8; // дорого и не идеально: гость недоволен ценой
    return v * (.9 + rating() * .04) * (cat.pet > 0 ? 1.05 : 1);
  });
  HOOK.serve.push((o, j) => { const r = st().rate; r.push(j.stars); if (r.length > 20) r.shift(); st().dirty = 1; });
  HOOK.plate.push(() => st().dirty > 0 && st().tut >= TUT.length);
  HOOK.day.push(() => { spoil(); const ws = ['sun', 'sun', 'cloud', 'rain', st().day % 7 > 3 ? 'snow' : 'rain']; st().weather = ws[Math.random() * ws.length | 0]; st().dirty = 0; });

  /* ---------- мойка: круги губкой (рукой) по тарелке ---------- */
  HOOK.down.push(p => { if (G.tool === 5 && st().dirty > 0 && isIn(p, Z.plate) && st().tut >= TUT.length) { scrub = { ang: null }; return true; } return false; });
  HOOK.move.push(p => {
    if (!scrub || !G.ptr.down) return; const a = Math.atan2(p.y - Z.plate.y, p.x - Z.plate.x);
    if (scrub.ang !== null) { let d = a - scrub.ang; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; st().dirty = Math.max(0, st().dirty - Math.abs(d) / (TAU * 3)); if (Math.random() < .5) G.parts.push({ x: p.x + (Math.random() - .5) * 30, y: p.y + (Math.random() - .5) * 30, vx: 0, vy: 0, l: 0, m: .7, col: 0xffffff, r: 4 + Math.random() * 6, bub: 1 }); if (Math.random() < .15) SND.whisk(); }
    scrub.ang = a;
    if (st().dirty <= 0) { scrub = null; EV('wash'); SND.coin(); float(Z.plate.x, Z.plate.y - 70, T('Чисто!', 'Clean!'), '#fff6e0'); }
  });
  HOOK.up.push(() => { scrub = null; });

  /* ---------- кот ---------- */
  HOOK.down.push(p => { const [x, y] = CAT_SPOTS[cat.spot]; if (G.tool === 5 && Math.abs(p.x - x) < 60 && Math.abs(p.y - y) < 34) { cat.pet = 60; SND.purr?.(); EV('pet'); if (x > 690 && x < 1310) EV('catstove'); for (let i = 0; i < 3; i++) cat.hearts.push({ x: x + (Math.random() - .5) * 40, y: y - 20, l: -i * .2 }); if (!st().petToday) { st().petToday = 1; UI.toast(T('Кот доволен. Сегодня чаевые чуть больше.', 'The cat is happy. Tips are a bit higher today.')); } return true; } return false; });
  function catTex(fr) {
    return mkTex('cat|' + fr, 150, 90, c => {
      const col = '#e08a3a', dk = '#b8652a';
      c.save(); c.lineCap = 'round'; c.strokeStyle = PAL.ink; c.lineWidth = 15; const tw = Math.sin(fr / 8 * TAU) * 14; c.beginPath(); c.moveTo(40, 12); c.quadraticCurveTo(64, 10 + tw, 58, -10 + tw); c.stroke(); c.strokeStyle = col; c.lineWidth = 9; c.stroke(); c.restore();
      const br = 1 + Math.sin(fr / 8 * TAU) * .03;
      body(c, blob(0, 8, 52 * br, 28 * br, .05, 801, 22), col, { seed: 801, f: .12, k: .4, tex: b => { c.strokeStyle = dk; c.lineWidth = 4; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 14, b.y + 4); c.quadraticCurveTo(i * 14 + 4, b.y + 16, i * 14, b.y + 24); c.stroke(); } } });
      body(c, blob(-40, -2, 24, 20, .05, 802, 18), col, { cast: false, seed: 802, f: .1 }); const co = typeof PROG !== 'undefined' && PROG.DEC('collar'); if (co) { c.strokeStyle = co.h; c.lineWidth = 6; c.beginPath(); c.arc(-40, -2, 21, .5, 2.2); c.stroke(); body(c, blob(-44, 21, 5, 5, .05, 803, 10), '#f2c14e', { cast: false, lw: 1.5, hl: false }); }
      for (const s of [-1, 1]) { c.fillStyle = col; c.strokeStyle = PAL.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(-40 + s * 16, -12); c.lineTo(-40 + s * 10, -30); c.lineTo(-40 + s * 2, -18); c.closePath(); c.fill(); c.stroke(); }
      c.strokeStyle = PAL.ink; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.arc(-40 + s * 9, 0, 5, .3, Math.PI - .3); c.stroke(); }
      c.fillStyle = '#d8706a'; c.beginPath(); c.arc(-40, 6, 2.5, 0, TAU); c.fill();
    });
  }

  /* ---------- зал ---------- */
  function hallTex() {
    return mkTex('hall', W, H, c => {
      c.translate(-W / 2, -H / 2); const r = R(77); const D = k => (typeof PROG !== 'undefined' ? PROG.DEC(k) : null); const hw = D('hallwall')?.h || PAL.wall, fl = D('floor')?.h || '#7a4a2a', cl = D('cloth'), sg = D('sign')?.h || PAL.paper, s = st();
      c.fillStyle = hw; c.fillRect(0, 0, W, 470);
      for (let y = 0; y < 470; y += 58) for (let x = (y / 58 % 2) * 29 - 29; x < W; x += 58) { c.fillStyle = mix(hw, (r() - .5) * .16); c.fillRect(x + 2, y + 2, 54, 54); }
      c.fillStyle = '#4a2a17'; c.fillRect(0, 300, W, 170); grain(c, 0, 300, W, 170, '#2b170b', 78, .6, 2); c.fillStyle = PAL.ink; c.fillRect(0, 296, W, 6);
      for (let x = 0; x < W; x += 120) { c.fillStyle = mix(fl, (r() - .5) * .12); c.fillRect(x, 470, 118, H - 470); }
      grain(c, 0, 470, W, H - 470, mix(fl, -.45), 79); c.fillStyle = PAL.ink; c.fillRect(0, 466, W, 6);
      for (const wx of [160, 1180]) { c.fillStyle = PAL.sky; c.fillRect(wx, 60, 260, 200); c.lineWidth = 12; c.strokeStyle = PAL.frame; c.strokeRect(wx, 60, 260, 200); c.beginPath(); c.moveTo(wx + 130, 60); c.lineTo(wx + 130, 260); c.stroke(); c.lineWidth = 4; c.strokeStyle = PAL.ink; c.strokeRect(wx - 6, 54, 272, 212); }
      body(c, rrect(620, 70, 360, 150, 10, 3, 80), sg, { seed: 80, f: .02, hl: false }); const dark = sg !== PAL.paper && lum(sg) < .5;
      txt(c, s.cafeName || T('Бабушкино кафе', 'Grandma’s Cafe'), 800, 138, 44, dark ? '#f6e9cf' : PAL.accent, 'center'); txt(c, s.cafeSub || T('домашняя кухня', 'home cooking'), 800, 184, 26, dark ? '#efdcae' : PAL.paperInk, 'center');
      const ar = D('art'); if (ar) for (const ax of [470, 1030]) { body(c, rrect(ax - 50, 96, 100, 84, 4, 1, 600 + ar.art), '#6b4128', { k: .3, hl: false, lw: 3 }); c.fillStyle = mix(ar.h, .55); c.fillRect(ax - 40, 106, 80, 64); body(c, blob(ax - 8 + (ar.art % 3) * 6, 146, 20, 16, .1, 610 + ar.art + ax, 14), ar.h, { k: .2, lw: 2 }); body(c, blob(ax + 18, 134, 11, 16, .1, 620 + ar.art, 12), ['#e0a83a', '#d8402b', '#8fbf5a'][ar.art % 3], { k: .2, lw: 2, cast: false }); }
      const lp = D('lamp'); if (lp) for (const lx of [330, 800, 1270]) { c.strokeStyle = PAL.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, 250); c.stroke(); const g = c.createRadialGradient(lx, 290, 10, lx, 290, 160); g.addColorStop(0, 'rgba(255,226,150,.35)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(lx - 160, 260, 320, 200); body(c, [[lx - 44, 286], [lx - 20, 250], [lx + 20, 250], [lx + 44, 286]], lp.h, { k: .3, lw: 3 }); }
      const rg = D('rug'); if (rg) body(c, blob(800, 830, 560, 50, .02, 160, 30), rg.h, { cast: false, k: .3, hl: false, tex: b => { c.strokeStyle = 'rgba(255,240,210,.4)'; c.lineWidth = 4; for (let k = 1; k < 4; k++) { c.beginPath(); c.ellipse(800, 830, 560 - k * 120, 50 - k * 11, 0, 0, TAU); c.stroke(); } } });
      for (let i = 0; i < 5; i++) { const x = 180 + i * 310, y = 650 + (i % 2) * 70;
        for (const s of [-1, 1]) body(c, rrect(x + s * 105 - 30, y - 40, 60, 80, 12, 3, 90 + i + s), '#8a5a30', { seed: 90 + i, f: .1, k: .5, hl: false });
        body(c, blob(x, y, 110, 64, .03, 100 + i, 28), '#f4efe4', { seed: 100 + i, f: .06, tex: b => { const pt = cl?.pat || 'клетка'; c.fillStyle = cl ? cl.h : 'rgba(216,64,43,.75)'; c.globalAlpha = cl ? .8 : 1; if (pt === 'клетка') { for (let a = 0; a < 8; a++) for (let q = 0; q < 6; q++) if ((a + q) % 2 === 0) c.fillRect(b.x + a * 28, b.y + q * 22, 28, 22); } else if (pt === 'полоска') { for (let a = 0; a < 8; a += 2) c.fillRect(b.x + a * 28, b.y, 28, b.h); } else if (pt === 'горох') { for (let a = 0; a < 8; a++) for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(b.x + 14 + a * 28, b.y + 12 + q * 26, 6, 0, TAU); c.fill(); } } else c.fillRect(b.x, b.y, b.w, b.h); c.globalAlpha = 1; } });
        body(c, blob(x + 40, y - 14, 16, 12, .1, 110 + i, 12), '#3f6f8f', { k: .4, lw: 2.5 }); for (let l = 0; l < 3; l++) body(c, blob(x + 40 + (l - 1) * 8, y - 28, 6, 10, .2, 120 + i * 3 + l, 8, (l - 1) * .5), '#e0a83a', { cast: false, lw: 1.5, hl: false });
      }
      for (const x of [40, 1540]) { body(c, rrect(x - 30, 380, 60, 70, 10, 3, 130), '#b8653a', { k: .5 }); for (let l = 0; l < 9; l++) { const a = -Math.PI / 2 + (l - 4) * .3; body(c, blob(x + Math.cos(a) * 46, 360 + Math.sin(a) * 50, 26, 10, .2, 140 + l, 10, a), PAL.leaf, { cast: false, lw: 2, hl: false }); } }
    });
  }
  function toggleHall(on) {
    hallOn = on ?? !hallOn; hall.visible = hallOn; if (tabs) tabs.style.display = hallOn ? 'none' : ''; if (!hallOn) return; EV('hall');
    hall.removeChildren(); hall.addChild(new PIXI.Sprite(hallTex())).anchor.set(0);
    G.orders.slice(0, 3).forEach((o, i) => { const s = new PIXI.Sprite(guestTex(o.g, i === 0 ? G.guest?.mood ?? 1 : 1, false)); s.anchor.set(.5); s.scale.set(.75); s.x = 180 + (i + 1) * 310 - 105; s.y = 600 + ((i + 1) % 2) * 70; hall.addChild(s); });
    const c = new PIXI.Sprite(catTex(0)); c.anchor.set(.5); c.x = 300; c.y = 800; hall.addChild(c);
    const t = text(T('Tab: вернуться на кухню', 'Tab: back to the kitchen'), 800, 860, 24, '#f6e9cf', hall, { ax: .5 }); t.style.stroke = { color: PAL.ink, width: 5 };
  }
  HOOK.key.push(e => { if (e.key === 'Tab') { e.preventDefault(); if (!G.paused || hallOn) toggleHall(); return true; } if (G.paused) return false; if (e.code === 'KeyR') { market(); return true; } if (e.code === 'KeyM') { menuEdit(); return true; } return false; });

  /* ---------- окна рынка и меню ---------- */
  function market() {
    const o = UI.overlayEl('market'); G.paused = true;
    const keys = typeof WORLD !== 'undefined' ? [...new Set([...PANTRY, ...WORLD.openKeys()])] : PANTRY; const rows = keys.map(k => `<div class="mk"><span>${NAME(k)}</span><span class="n">${count(k)}</span><button data-k="${k}">+5 ${T('за', 'for')} ${PRICE[k] * 5} ₽</button></div>`).join('');
    o.innerHTML = `<div class="card set-card wide"><h2>${T('Рынок', 'Market')}</h2><p class="sub">${T('В кассе', 'In the till')}: <b id="mkm">${st().money}</b> ₽. ${T('Продукты свежие три дня.', 'Food stays fresh for three days.')}</p><div class="grid">${rows}</div><div class="row"></div></div>`;
    o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k, c = PRICE[k] * 5; if (st().money < c) { UI.toast(T('Не хватает денег', 'Not enough money')); return; } st().money -= c; addStock(k, 5); EV('buy', 5); EV('spent', c); SND.coin(); save(); refreshBadges(); market(); });
    o.querySelector('.row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { o.remove(); G.paused = false; }, 'big'));
  }
  function menuEdit() {
    const o = UI.overlayEl('menuedit'); G.paused = true;
    const open = RECIPES.filter(r => r.day <= st().day);
    o.innerHTML = `<div class="card set-card wide"><h2>${T('Меню кафе', 'Cafe menu')}</h2><p class="sub">${T('Выключенные блюда гости не закажут. Цена выше обычной на четверть: гость простит, только если блюдо идеальное.', 'Guests will not order switched-off dishes. A price over a quarter above normal is forgiven only for a perfect dish.')}</p><div class="list">${open.map(r => { const m = st().menu[r.id]; return `<div class="mk"><label><input type="checkbox" data-on="${r.id}" ${m.on ? 'checked' : ''}> ${T(r.ru, r.en)}</label><span class="pr"><button data-d="-10" data-id="${r.id}" aria-label="${T('дешевле', 'cheaper')}">−</button><b>${m.price} ₽</b><button data-d="10" data-id="${r.id}" aria-label="${T('дороже', 'pricier')}">+</button></span></div>`; }).join('')}</div><div class="row"></div></div>`;
    o.querySelectorAll('[data-on]').forEach(b => b.onchange = () => { st().menu[b.dataset.on].on = b.checked; save(); });
    o.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const r = RBY[b.dataset.id], m = st().menu[r.id]; m.price = Math.max(Math.round(r.price * .6 / 10) * 10, Math.min(Math.round(r.price * 1.6 / 10) * 10, m.price + +b.dataset.d)); save(); menuEdit(); });
    o.querySelector('.row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { o.remove(); G.paused = false; }, 'big'));
  }
  function buildTabs() {
    if (typeof GUIDE !== 'undefined') return GUIDE.shelf();
    tabs?.remove(); tabs = document.createElement('nav'); tabs.className = 'tabs'; tabs.setAttribute('aria-label', T('Кафе', 'Cafe'));
    for (const [lbl, fn] of [[T('Рынок · R', 'Market · R'), market], [T('Меню · M', 'Menu · M'), menuEdit], [T('Зал · Tab', 'Hall · Tab'), () => toggleHall()], [T('Повар · P', 'Chef · P'), () => PROG.book()], [T('Мир · G', 'World · G'), () => WORLD.panel()], [T('Город · C', 'Town · C'), () => CITY.panel()]]) tabs.appendChild(UI.button(lbl, () => { if (!G.paused || hallOn) fn(); }, 'tab'));
    document.getElementById('hud').appendChild(tabs);
  }

  /* ---------- сборка сцены ---------- */
  HOOK.build.push(() => {
    ensure(); refreshBadges();
    dirtyS = new PIXI.Sprite(mkTex('dirty', 200, 190, c => { const r = R(5); for (let i = 0; i < 9; i++) { c.fillStyle = ['rgba(150,90,40,.55)', 'rgba(200,60,40,.45)', 'rgba(230,180,60,.5)'][i % 3]; path(c, blob((r() - .5) * 110, (r() - .5) * 100, 8 + r() * 16, 6 + r() * 10, .5, 900 + i, 10)); c.fill(); } })); dirtyS.anchor.set(.5); dirtyS.x = Z.plate.x; dirtyS.y = Z.plate.y; L.plate.addChild(dirtyS);
    catS = new PIXI.Sprite(catTex(0)); catS.anchor.set(.5, .7); L.ui.addChild(catS);
    winG = new PIXI.Graphics(); L.light.addChildAt(winG, 0);
    hall = new PIXI.Container(); hall.visible = false; root.addChild(hall);
    buildTabs(); if (hallOn) toggleHall(true);
  });
  HOOK.start.push(() => { ensure(); refreshBadges(); });
  HOOK.day.push(() => { st().petToday = 0; refreshBadges(); });

  /* ---------- кадр: кот, грязь, окно, свет ---------- */
  HOOK.frame.push((dt, t) => {
    if (!st().stock) return;
    dirtyS.alpha = Math.min(1, st().dirty * 1.2); dirtyS.visible = st().dirty > 0;
    cat.t += dt; if (cat.pet > 0) cat.pet -= dt;
    if (cat.t > 40 && !G.paused) { cat.t = 0; cat.spot = (cat.spot + 1 + (Math.random() * 2 | 0)) % CAT_SPOTS.length; }
    const [cx, cy] = CAT_SPOTS[cat.spot]; catS.x += (cx - catS.x) * Math.min(1, dt * 2); catS.y = cy; catS.scale.x = cx < catS.x - 5 ? 1 : catS.scale.x;
    catS.texture = catTex((t * 4 | 0) % 8);
    for (let i = cat.hearts.length - 1; i >= 0; i--) { const h = cat.hearts[i]; h.l += dt; if (h.l < 0) continue; if (h.l > 1.2) { cat.hearts.splice(i, 1); continue; } const x = h.x + Math.sin(h.l * 6) * 6, y = h.y - h.l * 60, s = 7; fx.moveTo(x, y + s).bezierCurveTo(x - s * 2, y - s * .5, x - s * .6, y - s * 1.8, x, y - s * .6).bezierCurveTo(x + s * .6, y - s * 1.8, x + s * 2, y - s * .5, x, y + s).fill({ color: 0xd8402b, alpha: 1 - h.l / 1.2 }); }
    // окно: небо по времени суток и погода
    const ph = phase(), w = st().weather; winG.clear();
    const panes = [[1187, 33, 169, 82], [1364, 33, 169, 82], [1187, 123, 169, 102], [1364, 123, 169, 102]];
    const sky = [[0xffe2b0, .12], [0xffffff, 0], [0x1d2a55, .62]][ph];
    const cloudA = w === 'cloud' || w === 'rain' ? .35 : w === 'snow' ? .25 : 0;
    for (const [x, y, ww, hh] of panes) { if (sky[1]) winG.rect(x, y, ww, hh).fill({ color: sky[0], alpha: sky[1] }); if (cloudA) winG.rect(x, y, ww, hh).fill({ color: 0x8a96a0, alpha: cloudA }); }
    if (ph === 2) for (let i = 0; i < 14; i++) { const r = R(40 + i); winG.circle(1190 + r() * 340, 36 + r() * 80, 1.4).fill({ color: 0xfff6d0, alpha: .6 + Math.sin(t * 2 + i) * .3 }); }
    if (w === 'rain') for (let i = 0; i < 50; i++) { const r = R(800 + i), x = 1187 + r() * 346, y = 33 + ((r() * 192 + t * 420 * (.8 + r() * .4)) % 192); winG.moveTo(x, y).lineTo(x - 3, y + 12); } if (w === 'rain') winG.stroke({ width: 1.5, color: 0xa0c8ff, alpha: .55 });
    if (w === 'snow') for (let i = 0; i < 46; i++) { const r = R(900 + i), x = 1187 + ((r() * 346 + Math.sin(t * .7 + i) * 14) % 346), y = 33 + ((r() * 192 + t * (22 + r() * 20)) % 192); winG.circle(x, y, 1.5 + r() * 2.2).fill({ color: 0xffffff, alpha: .9 }); }
    // вечер: синий сумрак и тёплая лампа над плитой
    if (ph === 2) { winG.rect(0, 0, W, H).fill({ color: 0x1d2a55, alpha: .3 }); }
    if (G.beam) G.beam.alpha = w === 'sun' && ph < 2 ? .07 : 0;
  });
  function hud() { const s = st(); if (!s.stock) return ''; return `★ ${rating().toFixed(1)}  ·  ${T(['утро', 'день', 'вечер'][phase()], ['morning', 'afternoon', 'evening'][phase()])}, ${T(WEATHER[s.weather][0], WEATHER[s.weather][1]).toLowerCase()}`; }
  return { ensure, count, addStock, rating, phase, market, menuEdit, toggleHall, hud, refreshBadges, get hallOn() { return hallOn; } };
})();
