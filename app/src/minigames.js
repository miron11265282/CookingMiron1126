// 1.5: мини-игры. Подброс блина (ловишь в полёте, не обязательно), украшение десерта кремом,
// лепка пельменей и раскатка теста (дают запас), нарезка на рекорд. Всё по желанию.
const MINI = (() => {
  const st = () => G.st, rec = () => (st().mini = st().mini || { chop: 0, played: 0 });
  const on = () => st().tut >= TUT.length;

  /* ---------- подброс блина: после переворота кольцо сжимается, кликни по сковороде, когда оно на метке ---------- */
  let toss = null, ringG;
  HOOK.build.push(() => { ringG = new PIXI.Graphics(); L.ui.addChild(ringG); });
  const _flip = flip;
  flip = function () { _flip(); if (on() && G.pan.items.some(x => x.k === 'mix')) toss = { t: 0, done: false }; };
  HOOK.down.push(p => {
    if (!toss || toss.done || !isIn(p, { x: Z.pan.x, y: Z.pan.y, r: Z.pan.r + 30 })) return false;
    const k = toss.t / 1.1, d = Math.abs(k - .72); toss.done = true;
    if (d < .07) { G.mini = (G.mini || 0) + .1; float(Z.pan.x, Z.pan.y - 170, T('Поймал идеально! +10% к оплате', 'Perfect catch! +10% pay'), '#ffe08a', 30); JUICE.confetti(30, Z.pan.x - 200, 400); EV('toss'); }
    else if (d < .16) { G.mini = (G.mini || 0) + .04; float(Z.pan.x, Z.pan.y - 170, T('Неплохо! +4%', 'Not bad! +4%'), '#fff6e0', 26); }
    else float(Z.pan.x, Z.pan.y - 170, T('Мимо, но блин цел', 'Missed, the pancake is fine'), '#e9d8bb', 24);
    return true;
  });
  HOOK.frame.push(dt => {
    if (!ringG) return; ringG.clear(); if (!toss) return; toss.t += dt; if (toss.t > 1.1) { toss = null; return; }
    if (toss.done) return; const k = toss.t / 1.1, r = 260 - k * 230, tr = 260 - .72 * 230;
    ringG.circle(Z.pan.x, Z.pan.y, tr).stroke({ width: 4, color: 0x3f7a34, alpha: .9 });
    ringG.circle(Z.pan.x, Z.pan.y, r).stroke({ width: 6, color: 0xf2a516, alpha: .95 });
  });
  HOOK.pay.push(v => { const b = G.mini || 0; G.mini = 0; return Math.round(v * (1 + b)); });

  /* ---------- общая доска для мини-игр ---------- */
  function board(id, title, help, w = 900, h = 520) {
    G.paused = true; const o = UI.overlayEl(id);
    o.innerHTML = `<div class="card set-card mini"><h2>${title}</h2><p class="sub">${help}</p><canvas width="${w}" height="${h}"></canvas><p class="res" aria-live="polite"></p><div class="row"></div></div>`;
    const cv = o.querySelector('canvas'), c = cv.getContext('2d');
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h / r.height }; };
    const close = () => { o.remove(); G.paused = false; };
    o.querySelector('.card > .row').appendChild(UI.button(T('Готово', 'Done'), close, 'big'));
    return { o, cv, c, pos, close, res: s => o.querySelector('.res').textContent = s, w, h };
  }
  const paper = (c, w, h) => { c.fillStyle = '#c99a62'; c.fillRect(0, 0, w, h); c.globalAlpha = .12; for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? '#8a5a30' : '#f0d8a0'; c.fillRect(0, Math.random() * h, w, 2 + Math.random() * 3); } c.globalAlpha = 1; };

  /* ---------- украшение десерта: рисуешь кремом, бонус за покрытие ---------- */
  function decorate() {
    if (!G.plate.parts.length) return UI.toast(T('Сначала положи десерт на тарелку', 'Put a dessert on the plate first'));
    const m = board('decor', T('Украсить десерт', 'Decorate the dessert'), T('Рисуй кремом мышью по торту. Чем красивее покрыт, тем больше чаевых, до +15%.', 'Draw cream with the mouse. The better it’s covered, the bigger the tip, up to +15%.'), 700, 480);
    const { c, cv, pos } = m, cx = 350, cy = 250, R = 170, grid = new Set(); let down = false, last = null, col = '#fff6e0';
    c.fillStyle = '#6b4128'; c.fillRect(0, 0, 700, 480);
    c.fillStyle = '#efe6d6'; c.beginPath(); c.ellipse(cx, cy + 12, R + 40, R + 30, 0, 0, TAU); c.fill(); c.strokeStyle = '#21160f'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#c9873e'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#e8b06a'; c.beginPath(); c.arc(cx - 30, cy - 40, R * .55, 0, TAU); c.globalAlpha = .35; c.fill(); c.globalAlpha = 1;
    const cols = ['#fff6e0', '#f5b8c8', '#7a4a2a', '#f2a516'];
    m.o.querySelector('.sub').insertAdjacentHTML('afterend', `<div class="seg">${cols.map((k, i) => `<button data-c="${k}" aria-pressed="${!i}" style="background:${k};width:40px;height:30px" aria-label="${T('цвет крема', 'cream colour')} ${i + 1}"></button>`).join('')}</div>`);
    m.o.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { col = b.dataset.c; m.o.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    const score = () => Math.min(1, grid.size / 70);
    const draw = p => { if (Math.hypot(p.x - cx, p.y - cy) > R) { last = null; return; } c.strokeStyle = col; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo((last || p).x, (last || p).y); c.lineTo(p.x, p.y); c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(p.x - 3, p.y - 3, 3, 0, TAU); c.fill(); last = p; grid.add((p.x / 30 | 0) + ':' + (p.y / 30 | 0)); m.res(T('Крем: ', 'Cream: ') + Math.round(score() * 100) + '%'); };
    cv.onpointerdown = e => { down = true; last = null; cv.setPointerCapture(e.pointerId); draw(pos(e)); };
    cv.onpointermove = e => down && draw(pos(e));
    cv.onpointerup = () => { down = false; last = null; };
    m.o.querySelector('.card > .row .btn').onclick = () => { const s = score(); G.mini = (G.mini || 0) + s * .15; G.plate.deco = s; if (s > .2) { float(Z.plate.x, Z.plate.y - 120, T('Красиво! +', 'Beautiful! +') + Math.round(s * 15) + '%', '#ffe08a', 28); EV('decor_cake'); } rec().played++; m.close(); };
  }

  /* ---------- лепка пельменей: защипни 8 точек по краю, получаешь +3 пельменя ---------- */
  function lepka() {
    const m = board('lepka', T('Лепим пельмени', 'Making dumplings'), T('Нажимай на точки по краю, чтобы защипнуть тесто. Каждый пельмень добавляется на склад.', 'Click the dots along the edge to pinch the dough. Every dumpling goes to your stock.'), 700, 420);
    const { c, cv, pos } = m; let made = 0, pts = [];
    function fresh() { pts = Array.from({ length: 8 }, (_, i) => { const a = Math.PI + i / 7 * Math.PI; return { x: 350 + Math.cos(a) * 170, y: 250 + Math.sin(a) * 120, ok: false }; }); render(); }
    function render() {
      paper(c, 700, 420); c.fillStyle = '#f6ecd6'; c.strokeStyle = '#21160f'; c.lineWidth = 4; c.beginPath(); c.ellipse(350, 250, 190, 140, 0, Math.PI, TAU); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#b8805a'; c.beginPath(); c.ellipse(350, 240, 90, 40, 0, 0, TAU); c.fill();
      for (const p of pts) { c.fillStyle = p.ok ? '#3f7a34' : '#f2a516'; c.beginPath(); c.arc(p.x, p.y, p.ok ? 9 : 14, 0, TAU); c.fill(); c.stroke(); }
      c.fillStyle = '#21160f'; c.font = '26px Neucha'; c.fillText(T('Слеплено: ', 'Made: ') + made, 20, 40);
    }
    cv.onpointerdown = e => { const p = pos(e), h = pts.find(q => !q.ok && Math.hypot(q.x - p.x, q.y - p.y) < 26); if (!h) return; h.ok = true; SND.click(); if (pts.every(q => q.ok)) { made++; if (typeof CAFE !== 'undefined' && !G.free) CAFE.addStock('pelmeni', 1); EV('lepka'); m.res(T('Готов пельмень! На складе +1.', 'A dumpling is ready! Stock +1.')); setTimeout(fresh, 250); } render(); };
    fresh(); rec().played++;
  }

  /* ---------- раскатка теста: води скалкой туда-сюда, пока круг не станет большим ---------- */
  function roll() {
    const m = board('roll', T('Раскатываем тесто', 'Rolling the dough'), T('Зажми мышь и води скалкой влево-вправо. Когда лист станет большим и ровным, на складе прибавится теста.', 'Hold the mouse and roll left and right. When the sheet is big and even, you get more dough.'), 700, 420);
    const { c, cv, pos } = m; let size = 60, down = false, lx = null, done = 0, py = 210;
    function render() {
      paper(c, 700, 420); c.fillStyle = '#f0d8a0'; c.strokeStyle = '#21160f'; c.lineWidth = 4; c.beginPath(); c.ellipse(350, 210, size * 1.25, size, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#a8764a'; c.fillRect(150, py - 16, 400, 32); c.strokeRect(150, py - 16, 400, 32); c.fillRect(110, py - 9, 40, 18); c.fillRect(550, py - 9, 40, 18);
      c.fillStyle = '#21160f'; c.font = '26px Neucha'; c.fillText(T('Листов: ', 'Sheets: ') + done, 20, 40);
      c.fillStyle = '#3f7a34'; c.fillRect(20, 390, (size - 60) / 120 * 660, 14);
    }
    cv.onpointerdown = e => { down = true; lx = pos(e).x; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { if (!down) return; const p = pos(e); py = Math.max(80, Math.min(340, p.y)); size = Math.min(180, size + Math.abs(p.x - lx) * .02); lx = p.x; if (size >= 180) { done++; size = 60; if (typeof CAFE !== 'undefined' && !G.free) CAFE.addStock('dough', 2); EV('roll'); m.res(T('Лист готов! Теста на складе +2.', 'Sheet done! Dough stock +2.')); } render(); };
    cv.onpointerup = () => down = false; render(); rec().played++;
  }

  /* ---------- нарезка на рекорд: 10 продуктов, режь каждый 3 раза ---------- */
  function chop() {
    const m = board('chop', T('Нарезка на рекорд', 'Chopping record'), T('Режь каждый продукт три раза, проводя мышью. Время идёт только ради рекорда, кафе не ждёт.', 'Slice each item three times with the mouse. The clock is only for your record.'), 800, 440);
    const { c, cv, pos } = m, K = ['tomato', 'potato', 'onion', 'carrot', 'cucumber', 'beet', 'cabbage', 'mushroom'];
    let i = 0, cuts = 0, t0 = 0, a = null, run = true, it = null;
    const nextIt = () => { it = { k: K[Math.random() * K.length | 0], cut: 0, a: 0, b: 0 }; cuts = 0; };
    function render(now) {
      if (!run) return; const t = t0 ? (now - t0) / 1000 : 0; paper(c, 800, 440);
      c.save(); c.translate(400, 230); c.scale(1.6, 1.6); try { it.cut = cuts * 1; drawIn(c, it); } catch (e) { } c.restore();
      c.fillStyle = '#21160f'; c.font = '28px Neucha'; c.fillText(`${i + 1} / 10   ${t.toFixed(1)} ${T('с', 's')}   ${T('рекорд', 'best')}: ${rec().chop ? rec().chop.toFixed(1) + T(' с', ' s') : '—'}`, 20, 40);
      for (let k = 0; k < 3; k++) { c.fillStyle = k < cuts ? '#3f7a34' : '#f6ecd6'; c.beginPath(); c.arc(360 + k * 40, 410, 12, 0, TAU); c.fill(); c.stroke(); }
      requestAnimationFrame(render);
    }
    cv.onpointerdown = e => { a = pos(e); if (!t0) t0 = performance.now(); };
    cv.onpointerup = e => { if (!a) return; const b = pos(e); const d = Math.hypot(b.x - a.x, b.y - a.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; a = null; if (d < 80 || Math.hypot(mx - 400, my - 230) > 160) return; cuts++; SND.chop(); if (cuts >= 3) { i++; if (i >= 10) { run = false; const t = (performance.now() - t0) / 1000; const best = !rec().chop || t < rec().chop; if (best) rec().chop = t; m.res(T('Готово за ', 'Done in ') + t.toFixed(1) + T(' с', ' s') + (best ? T('. Новый рекорд!', '. New record!') : '')); EV('chop'); save(); return; } nextIt(); } };
    nextIt(); requestAnimationFrame(render); rec().played++; m.o.addEventListener('remove', () => run = false);
  }

  /* ---------- угадай специю по запаху ---------- */
  const SMELL = [['cinnamon', 'Сладкий, тёплый, как бабушкина шарлотка', 'Sweet and warm, like grandma’s apple pie'], ['ginger', 'Острый и свежий, щиплет нос', 'Sharp and fresh, tickles the nose'], ['garlic', 'Резкий, после него все знают, что ты ел', 'Pungent, everyone knows you ate it'], ['mint', 'Холодок, как от зубной пасты', 'A cool breeze, like toothpaste'], ['basil', 'Пахнет летом и пиццей', 'Smells like summer and pizza'], ['chili', 'Жжёт уже от запаха', 'Burns just from the smell'], ['parsley', 'Свежая зелень с грядки', 'Fresh greens from the garden'], ['cocoa', 'Шоколадный и чуть горький', 'Chocolatey and a bit bitter'], ['lemon', 'Кислый и яркий, сводит скулы', 'Sour and bright, makes you wince'], ['honey', 'Липкое лето и цветы', 'Sticky summer and flowers']];
  function spice() {
    G.paused = true; const o = UI.overlayEl('spice'); let round = 0, good = 0;
    const close = () => { o.remove(); G.paused = false; };
    function show() {
      if (round >= 5) { const best = Math.max(rec().spice || 0, good); rec().spice = best; const pay = good * 20; st().money += pay; if (good === 5) EV('spice5'); save();
        o.innerHTML = `<div class="card set-card"><h2>${T('Угадай специю', 'Guess the spice')}</h2><p>${T(`Угадано ${good} из 5. Награда ${pay} ₽.`, `Guessed ${good} of 5. Reward ${pay} ₽.`)}</p><div class="row"></div></div>`; o.querySelector('.row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), close, 'big')); return; }
      const pool = SMELL.slice().sort(() => Math.random() - .5).slice(0, 3), ans = pool[Math.random() * 3 | 0];
      o.innerHTML = `<div class="card set-card"><h2>${T('Угадай специю', 'Guess the spice')} ${round + 1}/5</h2><p class="sub">${T('Закрой глаза и понюхай баночку:', 'Close your eyes and sniff the jar:')}</p><p><b>«${T(ans[1], ans[2])}»</b></p><div class="list">${pool.map(p => `<div class="mk"><span>${NAME(p[0])}</span><button data-k="${p[0]}">${T('Это оно', 'This one')}</button></div>`).join('')}</div><p class="res" aria-live="polite"></p><div class="row"></div></div>`;
      o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const ok = b.dataset.k === ans[0]; if (ok) { good++; SND.coin?.(); } else SND.trash?.(); o.querySelector('.res').textContent = ok ? T('Верно!', 'Right!') : T('Нет, это ', 'No, it’s ') + NAME(ans[0]).toLowerCase(); o.querySelectorAll('[data-k]').forEach(x => x.disabled = true); round++; setTimeout(show, 900); });
      o.querySelector('.row').appendChild(UI.button(T('Хватит', 'Stop'), close));
    }
    show(); rec().played++;
  }

  /* ---------- меню мини-игр ---------- */
  function panel() {
    const o = UI.overlayEl('minis'); G.paused = true;
    const L2 = [['chop', T('Нарезка на рекорд', 'Chopping record'), T('Десять продуктов, режь как можно быстрее.', 'Ten items, slice as fast as you can.')], ['lepka', T('Лепка пельменей', 'Dumplings'), T('Защипни края. Пельмени идут на склад.', 'Pinch the edges. Dumplings go to stock.')], ['roll', T('Раскатка теста', 'Rolling dough'), T('Раскатай лист скалкой. Тесто идёт на склад.', 'Roll a sheet. Dough goes to stock.')], ['decorate', T('Украсить десерт', 'Decorate a dessert'), T('Когда десерт на тарелке: крем за чаевые.', 'When a dessert is on the plate: cream for tips.')], ['spice', T('Угадай специю', 'Guess the spice'), T('Пять баночек по запаху. 20 ₽ за каждую.', 'Five jars by smell. 20 ₽ each.')]];
    o.innerHTML = `<div class="card set-card wide"><h2>${T('Мини-игры', 'Mini-games')}</h2><p class="sub">${T('Ещё блины: переверни блин лопаткой и нажми на сковороду, когда жёлтое кольцо совпадёт с зелёным.', 'Also pancakes: flip with the spatula and click the pan when the yellow ring meets the green one.')}</p><div class="list">${L2.map(([k, n, d]) => `<div class="mk"><span><b>${n}</b><br><small>${d}</small></span><button data-g="${k}">${T('Играть', 'Play')}</button></div>`).join('')}</div><div class="row"></div></div>`;
    o.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { o.remove(); ({ chop, lepka, roll, decorate, spice })[b.dataset.g](); });
    o.querySelector('.card > .row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { o.remove(); G.paused = false; }, 'big'));
  }
  // кнопка «Украсить» у тарелки, когда на ней десерт
  let deco;
  HOOK.frame.push(() => {
    const hud = document.getElementById('hud'); if (!hud) return;
    if (!deco || !deco.isConnected) { deco = document.createElement('button'); deco.id = 'decobtn'; deco.className = 'btn'; deco.textContent = T('Украсить', 'Decorate'); deco.onclick = decorate; hud.appendChild(deco); }
    const o = G.orders[G.focus || 0]; deco.hidden = !(o && !G.paused && G.plate.parts.length && !G.plate.deco && (o.r.cu === 'ds' || /торт|пирож|блин|сырник|медовик/i.test(o.r.ru)));
  });
  PROG.A.push({ id: 'toss', ru: 'Блин в полёте', en: 'Pancake in the air', test: s => (s.ev || {}).toss >= 1 }, { id: 'lepka', ru: 'Лепщик пельменей', en: 'Dumpling maker', test: s => (s.ev || {}).lepka >= 10 }, { id: 'chop', ru: 'Ловкий нож', en: 'Quick knife', test: s => (s.mini || {}).chop && s.mini.chop < 25 }, { id: 'cake', ru: 'Кондитер', en: 'Pastry artist', test: s => (s.ev || {}).decor_cake >= 5 }, { id: 'nose', ru: 'Тонкий нюх', en: 'A fine nose', test: s => (s.ev || {}).spice5 >= 1 });
  HOOK.key.push(e => { if (e.code === 'KeyY' && !G.paused) { panel(); return true; } return false; });
  return { panel, chop, lepka, roll, decorate, spice };
})();
