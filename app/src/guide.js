// 1.1: понятнее, где что. Подсказка «что сейчас делать» с кольцом на нужной вещи,
// подписи при наведении, полка с крупными подписанными кнопками.
const GUIDE = (() => {
  const st = () => G.st, on = () => st().guide !== false;
  const ru = (v, k, tail) => NAME_ACC[k] ? `${v} ${NAME_ACC[k]} ${tail}`.trim() : `${v} ${tail}: ${NAME(k).toLowerCase()}`.replace('  ', ' ');
  const acc = k => T(NAME_ACC[k] || NAME(k).toLowerCase(), INGR[k]?.en.toLowerCase() || k);
  const W0 = { pan: ['в сковороду', 'into the pan'], pot: ['в кастрюлю', 'into the pot'], bowl: ['в миску', 'into the bowl'], fryer: ['во фритюр', 'into the fryer'], oven: ['в духовку', 'into the oven'], grill: ['на гриль', 'onto the grill'], blender: ['в блендер', 'into the blender'], coffee: ['в кофемашину', 'into the coffee machine'] };
  const where = new Proxy(W0, { get: (o, k) => { const s = G.st.stn; return o[k === 'pot' && s ? s.a : k === 'pan' && s ? s.b : k] || o[k]; } });
  const TOOLN = [['Нож', 'Knife'], ['Лопатка', 'Spatula'], ['Ложка', 'Spoon'], ['Венчик', 'Whisk'], ['Соль', 'Salt'], ['Рука', 'Hand']];
  const toolP = i => ({ x: Z.tray.x + i * Z.tray.dx, y: Z.tray.y, r: 42 });
  const crateP = k => { const i = PANTRY.indexOf(k); return i < 0 ? null : { x: Z.pantry.x + (i % 5) * Z.pantry.cw + 48, y: Z.pantry.y + (i / 5 | 0) * Z.pantry.ch + 40, r: 44 }; };
  const contP = n => ({ x: Z[n].x, y: Z[n].y, r: Z[n].r + 14 });
  const S = (ru, en, at, tool) => ({ text: T(ru, en), at, tool });

  // что делать дальше для заказа в фокусе
  function next() {
    const o = G.orders[G.focus || 0]; if (!o) return null; const r = o.r, plate = G.plate, used = new Set();
    const onPlate = part => plate.parts.findIndex((pp, i) => !used.has(i) && pp.src === part.src && (part.src !== 'top' || pp.items[0]?.k === part.need?.[0]?.[0]) && (!part.mix || pp.items.some(x => x.k === 'mix')));
    if (typeof STATIONS !== 'undefined') { const h = STATIONS.hint(o); if (h) return h; }
    let todo = null;
    for (const part of r.parts) { const i = onPlate(part); if (i < 0) { todo = part; break; } used.add(i); }
    if (!todo) {
      if (totalSalt() < r.salt) return S(`Посоли: ещё ${r.salt - totalSalt()}`, `Add salt: ${r.salt - totalSalt()} more`, contP('plate'), 4);
      return S('Готово! Нажми на звонок', 'Done! Ring the bell', { x: Z.bell.x, y: Z.bell.y, r: 40 });
    }
    if (todo.src === 'top') { const k = todo.need[0][0]; return S(`Положи сверху на тарелку: ${acc(k)}`, `Put ${acc(k)} on top of the plate`, crateP(k) || contP('plate'), 5); }
    const c = G[todo.src], has = k => c.items.filter(x => x.k === k);
    if (todo.mix && !c.items.some(x => x.k === 'mix')) {
      const miss = todo.mix.find(k => !G.bowl.items.some(x => x.k === k));
      if (miss) return S(`Положи в миску: ${acc(miss)}`, `Put ${acc(miss)} into the bowl`, crateP(miss) || contP('bowl'), 5);
      if (G.bowl.stir < 1) return S('Взбей венчиком: крути в миске', 'Whisk it: circle inside the bowl', contP('bowl'), 3);
      return S('Перелей миску в сковороду рукой', 'Drag the bowl into the pan', contP('bowl'), 5);
    }
    for (const [k, cut, n = 1] of todo.need || []) {
      const inC = has(k); if (inC.length >= n) continue;
      if (cut) {
        const b = G.board.find(x => x.k === k && !x.hidden);
        if (!b) return S(ru('Возьми', k, 'и положи на доску'), `Drag ${acc(k)} onto the board`, crateP(k), 5);
        if (b.cut < cut) return S(NAME_ACC[k] ? `Нарежь ${NAME_ACC[k]} ножом: ещё ${cut - b.cut}` : `Нарежь ножом (${NAME(k).toLowerCase()}): ещё ${cut - b.cut}`, `Slice the ${acc(k)}: ${cut - b.cut} more`, { x: b.x, y: b.y, r: 60 }, 0);
        return S(ru('Перенеси', k, where[todo.src][0]), `Move the ${acc(k)} ${where[todo.src][1]}`, { x: b.x, y: b.y, r: 60 }, 5);
      }
      return S(ru('Положи', k, where[todo.src][0]), `Put ${acc(k)} ${where[todo.src][1]}`, crateP(k) || contP(todo.src), 5);
    }
    if (todo.cook) {
      const knob = todo.src === 'pot' ? Z.knobPot : todo.src === 'pan' ? Z.knobPan : null;
      if (knob && !c.heat) return S('Включи огонь: нажми на ручку плиты', 'Turn on the heat: click the stove knob', { x: knob.x, y: knob.y, r: 34 });
      const cooked = c.items.filter(x => x.k !== 'smetana'), lv = f => cooked.reduce((a, x) => a + f(x), 0) / (cooked.length || 1);
      if (todo.src === 'pot') { if (lv(x => x.a) < todo.cook[0]) return S('Варится… подожди немного', 'Boiling… wait a little', contP('pot')); }
      else {
        const one = lv(x => Math.max(x.a, x.b)), both = lv(x => Math.min(x.a, x.b));
        if (todo.flip && one >= todo.cook[0] && both < todo.cook[0] && !cooked.every(x => x.flipped)) return S('Переверни лопаткой', 'Flip it with the spatula', contP('pan'), 1);
        if ((todo.flip ? both : one) < todo.cook[0]) return S('Жарится… жди золотистого цвета', 'Frying… wait until golden', contP(todo.src));
      }
    }
    if (todo.stir && c.stir < 1) return S('Помешай ложкой: крути внутри', 'Stir with the spoon: circle inside', contP(todo.src), 2);
    return S(`Перенеси рукой ${T({ pan: 'сковороду', pot: 'кастрюлю', bowl: 'миску' }[todo.src], 'it')} на тарелку`, `Drag the ${todo.src} onto the plate`, contP(todo.src), 5);
  }

  // кольцо и надпись
  let ring, pill, cur = null, t = 0, idle = 0, lastKey = '';
  HOOK.build.push(() => { ring = new PIXI.Graphics(); L.ui.addChild(ring); });
  function ensurePill() {
    if (pill && pill.isConnected) return pill;
    pill = document.createElement('div'); pill.id = 'guide'; pill.setAttribute('role', 'status'); document.getElementById('hud').appendChild(pill); return pill;
  }
  HOOK.frame.push(dt => {
    if (!ring) return; t += dt;
    const show = on() && !G.paused && !G.drag && !G.stroke && !G.stir && st().tut >= TUT.length && !(typeof CAFE !== 'undefined' && CAFE.hallOn);
    if ((t % .25) < dt || !show) cur = show ? next() : null;
    ring.clear(); const pl = ensurePill();
    if (!cur || !cur.at) { pl.hidden = true; return; }
    const key = cur.text; if (key !== lastKey) { lastKey = key; idle = 0; pl.textContent = typeof KITCHEN !== 'undefined' ? KITCHEN.voice(cur.text, cur.text.length) : cur.text; pl.classList.remove('pop'); void pl.offsetWidth; pl.classList.add('pop'); }
    idle += dt;
    const a = cur.at, pulse = 1 + Math.sin(t * 5) * .06, strong = Math.min(1, .45 + idle / 6);
    ring.circle(a.x, a.y, a.r * pulse).stroke({ width: 5, color: 0xf2a516, alpha: strong });
    ring.circle(a.x, a.y, a.r * pulse + 7).stroke({ width: 2, color: 0x21160f, alpha: strong * .6 });
    if (cur.tool !== undefined && G.tool !== cur.tool && cur.tool !== 5) { const tp = toolP(cur.tool); ring.circle(tp.x, tp.y, 40 * pulse).stroke({ width: 4, color: 0xf2a516, alpha: strong }); }
    const left = clamp(a.x, 170, 1430), top = a.y - a.r - 52 < 70 ? a.y + a.r + 14 : a.y - a.r - 52;
    pl.hidden = false; pl.style.left = left + 'px'; pl.style.top = top + 'px';
  });


  // счётчики: разрезы на продуктах, готовность над посудой, соль у тарелки
  let meter, labels = [];
  HOOK.build.push(() => { meter = new PIXI.Container(); L.ui.addChild(meter); labels = []; });
  function lbl(i, s, x, y, col) {
    let t = labels[i]; if (!t) { t = labels[i] = text('', 0, 0, 22, '#fff6e0', meter, { ax: .5, ay: .5 }); t.style.stroke = { color: PAL.ink, width: 5, join: 'round' }; }
    t.visible = true; t.text = s; t.x = x; t.y = y; t.style.fill = col; return t;
  }
  HOOK.frame.push(dt => {
    if (!meter) return; const g = meter.children[0] instanceof PIXI.Graphics ? meter.children[0] : meter.addChildAt(new PIXI.Graphics(), 0);
    g.clear(); labels.forEach(t => t.visible = false); let n = 0;
    const o = G.orders[G.focus || 0]; if (!o || G.paused || st().meters === false) return; const r = o.r;
    const need = {}; for (const pt of r.parts) for (const [k, cut] of pt.need || []) if (cut) need[k] = Math.max(need[k] || 0, cut);
    for (const it of G.board) if (!it.hidden && need[it.k]) { const ok = it.cut >= need[it.k]; lbl(n++, ok ? '✓ ' + need[it.k] + '/' + need[it.k] : Math.min(it.cut, need[it.k]) + '/' + need[it.k], it.x, it.y - 58, ok ? '#9fe07a' : '#fff6e0'); }
    for (const src of ['pan', 'pot']) {
      const c = G[src], pt = r.parts.find(x => x.src === src && x.cook), items = c.items.filter(x => x.k !== 'smetana'); if (!items.length) continue;
      const z = Z[src], w = 170, x = z.x - w / 2, y = z.y - z.r - 34, full = 2;
      const lv = items.reduce((a, x) => a + (src === 'pot' ? x.a : pt?.flip ? Math.min(x.a, x.b) : Math.max(x.a, x.b)), 0) / items.length;
      const mx = items.reduce((a, x) => Math.max(a, Math.max(x.a, x.b)), 0), burn = src === 'pan' && mx > 1.45 + G.mod.burn;
      g.roundRect(x - 3, y - 3, w + 6, 20, 8).fill({ color: 0x21160f, alpha: .85 });
      if (pt) { const a = pt.cook[0] / full * w, b = Math.min(w, (pt.cook[1] + G.mod.burn) / full * w); g.rect(x + a, y, b - a, 14).fill({ color: 0x3f7a34 }); }
      g.roundRect(x, y + 3, Math.min(w, lv / full * w), 8, 4).fill({ color: burn ? 0xd8402b : 0xf2a516 });
      const ready = pt && lv >= pt.cook[0] && lv <= pt.cook[1] + G.mod.burn;
      if (burn) lbl(n++, T('Подгорает! Сними', 'Burning! Take it off'), z.x, y - 18, '#ff8a6a');
      else if (ready) lbl(n++, T('Готово', 'Ready'), z.x, y - 18, '#9fe07a');
      else if (!c.heat) lbl(n++, T('Огонь выключен', 'Heat is off'), z.x, y - 18, '#e9d8bb');
    }
    if (r.salt && (G.plate.parts.length || totalSalt())) { const s2 = totalSalt(); lbl(n++, T('соль ', 'salt ') + s2 + '/' + r.salt, Z.plate.x, Z.plate.y - Z.plate.r - 6, s2 === r.salt ? '#9fe07a' : s2 > r.salt ? '#ff8a6a' : '#fff6e0'); }
  });

  // подписи при наведении
  let tip;
  function label(p) {
    for (let i = 0; i < 6; i++) if (Math.hypot(p.x - (Z.tray.x + i * Z.tray.dx), p.y - Z.tray.y) < 44) return T(...TOOLN[i]) + ` · ${i < 5 ? i + 1 : 'Q'}`;
    const HEAT = [['выключен', 'off'], ['слабый', 'low'], ['средний', 'medium'], ['сильный', 'high']];
    if (isIn(p, Z.knobPan)) return T('Огонь под сковородой: ', 'Pan heat: ') + T(...HEAT[G.pan.heat]) + T('. Нажми, чтобы прибавить', '. Click to turn up');
    if (isIn(p, Z.knobPot)) return T('Огонь под кастрюлей: ', 'Pot heat: ') + T(...HEAT[G.pot.heat]) + T('. Нажми, чтобы прибавить', '. Click to turn up');
    if (isIn(p, Z.bell)) return T('Звонок: подать блюдо', 'Bell: serve the dish');
    const k = crateAt(p); if (k && INGR[k]) return NAME(k) + (typeof CAFE !== 'undefined' && CAFE.count ? ` · ${CAFE.count(k)} ${T('шт.', 'left')}` : '');
    const n = target(p); const sa = G.st.stn?.a; if (n === 'pot' && sa && sa !== 'pot' && typeof STATIONS !== 'undefined') return T(STATIONS.INFO[sa].ru, STATIONS.INFO[sa].en); return n ? T(...{ pan: ['Сковорода', 'Pan'], pot: ['Кастрюля', 'Pot'], bowl: ['Миска', 'Bowl'], plate: ['Тарелка', 'Plate'], bin: ['Мусор', 'Bin'], board: ['Разделочная доска', 'Cutting board'] }[n]) : '';
  }
  HOOK.move.push(p => {
    if (!tip || !tip.isConnected) { tip = document.createElement('div'); tip.id = 'tip'; document.getElementById('hud').appendChild(tip); }
    const s = G.paused || G.drag || G.ptr.down ? '' : label(p);
    tip.hidden = !s; if (s) { tip.textContent = s; tip.style.left = Math.min(p.x + 22, 1440) + 'px'; tip.style.top = (p.y + 26) + 'px'; }
  });

  // полка: крупные подписанные кнопки вместо мелких ярлыков
  const ICONS = {
    market: '<path d="M4 9h16l-2 10H6z"/><path d="M8 9l4-5 4 5"/>',
    menu: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    hall: '<path d="M3 20h18M6 20v-7h12v7M4 13h16M9 9a3 3 0 0 1 6 0"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    world: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    town: '<path d="M3 21V10l5-4 5 4v11M13 21V6h8v15M6 14h4M16 10h2M16 14h2"/>',
    note: '<path d="M6 3h11l3 3v15H6z"/><path d="M9 9h8M9 13h8M9 17h5"/>',
    online: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="15" cy="14" r="3"/><path d="M7 12h3M7 16h3M8 8l9-5"/>',
    tasks: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l1.5 1.5L12 7M8 13l1.5 1.5L12 12M14 8h3M14 13h3M8 18h9"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.5v.5"/>'
  };
  const has = n => typeof window[n] !== 'undefined';
  function shelf() {
    document.querySelector('.tabs')?.remove(); document.getElementById('shelf')?.remove();
    const nav = document.createElement('nav'); nav.id = 'shelf'; nav.setAttribute('aria-label', T('Кафе', 'Cafe'));
    const items = [
      ['market', 'Рынок', 'Market', 'R', () => CAFE.market()], ['menu', 'Меню', 'Menu', 'M', () => CAFE.menuEdit()], ['hall', 'Зал', 'Hall', 'Tab', () => CAFE.toggleHall()],
      ['book', 'Книга', 'Book', 'P', () => PROG.book()], ['world', 'Кухни', 'Cuisines', 'G', () => WORLD.panel()], ['town', 'Город', 'Town', 'C', () => CITY.panel()],
      ['note', 'Тетрадь', 'Notebook', 'K', () => STORY.book()], ['online', 'Онлайн', 'Online', 'O', () => ONLINE.panel()], ['tasks', 'Задания', 'Tasks', 'J', () => QUESTS.panel()],
      ['help', 'Помощь', 'Help', 'F1', () => ABOUT.keys()]
    ];
    for (const [ic, ru, en, key, fn] of items) {
      const b = UI.button(`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[ic]}</svg><span>${T(ru, en)}</span><kbd>${key}</kbd>`, () => { if (!G.paused || (typeof CAFE !== 'undefined' && CAFE.hallOn)) { try { fn(); } catch (e) { console.warn(e); } } }, 'shelfb');
      b.dataset.k = ic; b.title = T(ru, en) + ' (' + key + ')'; nav.appendChild(b);
    }
    document.getElementById('hud').appendChild(nav); if (typeof QUESTS !== 'undefined') QUESTS.badge();
  }
  return { next, shelf, label, toggle(v) { st().guide = v; save(); } };
})();
