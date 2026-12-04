// 1.2: остальные пункты плана. Галочки и текущий шаг на карточке, подписи ящиков, «нет в наличии»,
// «отпусти здесь», очистить доску, звоночек готовности, тихий режим и режим шефа, ежедневный подарок,
// журнал дня, рекорды и статистика, карточки гостей, отзывы, кот-воришка, свадьба, загадка, Новый год.
HOOK.settings = HOOK.settings || [];
const EXTRAS = (() => {
  const st = () => G.st, x = () => (st().xx = Object.assign({ stats: {}, guests: {}, reviews: [], log: [], gift: 0, seen11: 0 }, st().xx || {}));
  const live = () => st().tut >= TUT.length && !G.mode;
  const calm = () => navigator.webdriver && !window.__full; // автотесты старых версий без случайностей

  /* ---------- галочки и текущий шаг на карточке рецепта ---------- */
  let cardG;
  HOOK.build.push(() => { cardG = new PIXI.Graphics(); L.ui.addChild(cardG); });
  function lineDone(s, r) {
    const all = [...G.pan.items, ...G.pot.items, ...G.bowl.items, ...G.plate.parts.flatMap(p => p.items)], inC = k => all.some(i => i.k === k || (i.k === 'mix' && i.of?.[k]));
    const low = s.toLowerCase(), K = Object.keys(INGR).filter(k => low.includes(T(NAME_ACC[k] || INGR[k].ru, INGR[k].en).toLowerCase().slice(0, 5)));
    const cooked = c => c.items.length && c.items.every(i => Math.max(i.a, i.b) >= .8);
    if (/^нарезать|^slice/.test(low)) return K.every(k => inC(k) || G.board.some(b => b.k === k && b.cut >= (r.parts.flatMap(p => p.need || []).find(n => n[0] === k)?.[1] || 1)));
    if (/^в миску|^into the bowl/.test(low)) return K.length ? K.every(inC) : G.bowl.items.length > 0;
    if (/взбить|whisk/.test(low)) return G.bowl.stir >= 1 || all.some(i => i.k === 'mix');
    if (/^всё|^everything/.test(low)) return r.parts.every(p => (p.need || []).every(([k]) => inC(k)));
    if (/жарить|fry|варить|boil|готовности/.test(low)) return cooked(G.pan) || cooked(G.pot) || G.plate.parts.some(p => p.src !== 'top');
    if (/перевернуть|flip/.test(low)) return G.pan.items.some(i => i.flipped) || G.plate.parts.some(p => p.src === 'pan');
    if (/помешать|stir/.test(low)) return G.pot.stir >= 1 || G.pan.stir >= 1 || G.bowl.stir >= 1;
    if (/сверху|top/.test(low)) return G.plate.parts.some(p => p.src === 'top');
    if (/посолить|salt:/.test(low)) return totalSalt() >= r.salt;
    if (/не солить|no salt/.test(low)) return totalSalt() === 0;
    return false;
  }
  HOOK.frame.push(() => {
    if (!cardG) return; cardG.clear(); const o = G.orders[G.focus] || G.orders[0]; if (!o || G.paused || cardTs.length < 2 || st().guide === false) return;
    const ss = steps(o.r); let cur = -1;
    ss.forEach((s, i) => { const t = cardTs[i + 1]; if (!t) return; const d = lineDone(s, o.r); if (d) { cardG.moveTo(t.x - 13, t.y + 8).lineTo(t.x - 8, t.y + 13).lineTo(t.x - 1, t.y + 2).stroke({ width: 3, color: 0x3f7a34 }); } else if (cur < 0) cur = i; });
    const t = cur >= 0 && cardTs[cur + 1]; if (t) cardG.roundRect(t.x - 4, t.y - 2, 214, t.height + 4, 5).fill({ color: 0xf2a516, alpha: .28 });
  });

  /* ---------- подписи ящиков и «нет в наличии» ---------- */
  let crateG, crateT = [];
  HOOK.build.push(() => { crateG = new PIXI.Container(); L.ui.addChild(crateG); crateT = []; });
  let lastSig = '';
  HOOK.frame.push(() => {
    if (!crateG) return; const sig = PANTRY.join() + '|' + PANTRY.map(k => typeof CAFE !== 'undefined' && !G.free ? CAFE.count(k) > 0 : 1).join('') + LANG;
    if (sig === lastSig) return; lastSig = sig; crateG.removeChildren(); crateT = [];
    PANTRY.forEach((k, i) => {
      const cx = Z.pantry.x + (i % 5) * Z.pantry.cw + 48, cy = Z.pantry.y + (i / 5 | 0) * Z.pantry.ch + 40, out = typeof CAFE !== 'undefined' && !G.free && st().tut >= TUT.length && CAFE.count(k) <= 0;
      const nm = INGR[k] ? NAME(k) : k; const t = text(nm.length > 9 ? nm.slice(0, 8) + '.' : nm, cx - 2, cy + 27, 13, out ? '#ff9a7a' : '#f6e9cf', crateG, { ax: .5, ay: .5 }); t.style.stroke = { color: PAL.ink, width: 4, join: 'round' };
      if (out) { const g = new PIXI.Graphics(); g.roundRect(cx - 44, cy - 38, 88, 76, 8).fill({ color: 0x21160f, alpha: .5 }); crateG.addChildAt(g, 0); const b = text(T('нет · купить', 'out · buy'), cx, cy - 4, 14, '#ffe08a', crateG, { ax: .5, ay: .5 }); b.style.stroke = { color: PAL.ink, width: 4, join: 'round' }; }
    });
  });
  HOOK.down.push(p => { const k = crateAt(p); if (k && typeof CAFE !== 'undefined' && !G.free && live() && CAFE.count(k) <= 0 && G.tool === 5) { CAFE.market(); return true; } return false; });

  /* ---------- «отпусти здесь» при переноске ---------- */
  let dropG;
  HOOK.build.push(() => { dropG = new PIXI.Graphics(); L.ui.addChild(dropG); });
  HOOK.frame.push((dt, t) => {
    if (!dropG) return; dropG.clear(); if (!G.drag) return; const tg = target(G.ptr); if (!tg || tg === 'bin' && G.drag.type === 'new') return;
    const z = tg === 'board' ? { x: Z.board.x + Z.board.w / 2, y: Z.board.y + Z.board.h / 2, r: 0 } : Z[tg];
    if (tg === 'board') dropG.roundRect(Z.board.x + 6, Z.board.y + 6, Z.board.w - 12, Z.board.h - 12, 18).stroke({ width: 5, color: 0x9fe07a, alpha: .6 + Math.sin(t * 8) * .2 });
    else dropG.circle(z.x, z.y, z.r + 12).stroke({ width: 6, color: tg === 'bin' ? 0xd8402b : 0x9fe07a, alpha: .6 + Math.sin(t * 8) * .2 });
  });

  /* ---------- очистить доску ---------- */
  let clr;
  HOOK.frame.push(() => {
    const hud = document.getElementById('hud'); if (!hud) return;
    if (!clr || !clr.isConnected) { clr = document.createElement('button'); clr.id = 'clrboard'; clr.className = 'btn'; clr.onclick = () => { if (G.paused) return; G.board.length = 0; SND.trash?.(); }; hud.appendChild(clr); }
    clr.textContent = T('Очистить доску', 'Clear the board'); clr.hidden = G.paused || G.board.length < 2;
  });

  /* ---------- звоночек «готово» над сковородой и кастрюлей ---------- */
  const rang = { pan: 0, pot: 0 };
  HOOK.frame.push(() => {
    const o = G.orders[G.focus || 0]; if (!o || G.paused) return;
    for (const src of ['pan', 'pot']) {
      const pt = o.r.parts.find(p => p.src === src && p.cook), c = G[src]; if (!pt || !c.items.length) { rang[src] = 0; continue; }
      const lv = c.items.reduce((a, i) => a + (src === 'pot' ? i.a : pt.flip ? Math.min(i.a, i.b) : Math.max(i.a, i.b)), 0) / c.items.length;
      if (lv >= pt.cook[0] && !rang[src]) { rang[src] = 1; SND.clink?.(); if (st().fx !== false) float(Z[src].x, Z[src].y - Z[src].r - 60, T('Готово!', 'Ready!'), '#9fe07a', 28); }
    }
  });

  /* ---------- настройки: тихий режим, режим шефа ---------- */
  HOOK.settings.push((card, again) => {
    const row = card.querySelector('.row'); const s = st();
    const mk = (label, key, on, off, val) => { const l = document.createElement('label'); l.innerHTML = `${label}<span class="seg"><button aria-pressed="${val}">${on}</button><button aria-pressed="${!val}">${off}</button></span>`; const [a, b] = l.querySelectorAll('button'); a.onclick = () => { s[key] = key === 'fx' ? true : true; save(); again(); }; b.onclick = () => { s[key] = false; save(); again(); }; card.insertBefore(l, row); };
    mk(T('Эффекты: конфетти, дым', 'Effects: confetti, smoke'), 'fx', T('Вкл', 'On'), T('Тихо', 'Quiet'), s.fx !== false);
    mk(T('Режим шефа: без подсказок, +10% к оплате', 'Chef mode: no hints, +10% pay'), 'chefMode', T('Вкл', 'On'), T('Выкл', 'Off'), !!s.chefMode);
  });
  HOOK.frame.push(() => { if (st().chefMode && st().guide !== false) st().guide = false; });
  HOOK.pay.push(v => st().chefMode ? Math.round(v * 1.1) : v);

  /* ---------- ежедневный подарок, журнал дня, статистика, гости, отзывы ---------- */
  function stat(k, n = 1) { const s = x().stats; s[k] = (s[k] || 0) + n; }
  const _cut = cutStroke; cutStroke = function (pts) { const before = G.board.reduce((a, i) => a + i.cut, 0); _cut(pts); const d = G.board.reduce((a, i) => a + i.cut, 0) - before; if (d > 0) stat('cuts', d); };
  HOOK.serve.push((o, j, pay) => {
    stat('served'); stat('earned', pay); if (j.stars === 3) stat('perfect'); for (const p of o.r.parts) if (p.cook) stat(p.src === 'pot' ? 'boiled' : 'fried');
    const gs = x().guests, k = o.g.ru; gs[k] = gs[k] || { n: 0, best: 0, en: o.g.en }; gs[k].n++; gs[k].best = Math.max(gs[k].best, j.stars);
    if (j.stars >= 2 && Math.random() < .35) { x().reviews.unshift({ who: o.g.ru, whoEn: o.g.en, d: st().day, s: j.stars, r: o.r.ru, ren: o.r.en }); x().reviews.length = Math.min(x().reviews.length, 20); }
    x().log.push(T(o.g.ru, o.g.en) + ': ' + T(o.r.ru, o.r.en) + ' ' + '★'.repeat(j.stars));
    // свадьба: особый заказ с тройной оплатой десерта
  });
  HOOK.day.push(() => {
    const l = x().log; if (l.length && live()) setTimeout(() => UI.toast(T('Журнал вчерашнего дня: ', 'Yesterday: ') + l.length + T(' блюд. Лучшее: ', ' dishes. Best: ') + (l.find(s => s.endsWith('★★★')) || l[0])), 2400);
    x().log = [];
  });
  HOOK.start.push(() => {
    if (!live() || calm()) return; const xx = x();
    if (xx.gift !== st().day) { xx.gift = st().day; const m = 30 + Math.min(120, st().day * 5); st().money += m; setTimeout(() => UI.toast(T('Подарок от бабушки на сегодня: ', 'Grandma’s gift for today: ') + m + ' ₽'), 900); }
    if (!xx.seen11) { xx.seen11 = 1; setTimeout(welcome, 400); }
    winter();
  });
  function welcome() {
    G.paused = true; const o = UI.overlayEl('news');
    o.innerHTML = `<div class="card set-card wide"><h2>${T('Что нового на кухне', 'What’s new in the kitchen')}</h2><div class="list">
      ${[[T('Жёлтая плашка', 'Yellow tag'), T('подсказывает, что делать сейчас, а кольцо показывает где.', 'tells you what to do now, the ring shows where.')], [T('Счётчик «1/4»', 'Counter “1/4”'), T('над продуктом: сколько ещё резать.', 'above an item: how many more cuts.')], [T('Полоска над посудой', 'Bar above the pan'), T('зелёная зона значит «готово».', 'the green zone means “ready”.')], [T('Полка под заказами', 'Shelf under the orders'), T('все разделы кафе с клавишами.', 'all cafe sections with keys.')], [T('Задания (J)', 'Tasks (J)'), T('три в день, награды и серия дней.', 'three a day, rewards and a day streak.')], [T('Мини-игры (Y)', 'Mini-games (Y)'), T('нарезка на рекорд, лепка, раскатка, украшение.', 'chopping record, dumplings, rolling, decorating.')], [T('Приборы под ручками плиты', 'Appliances under the knobs'), T('фритюр, духовка и гриль с новыми блюдами, с 3-го дня.', 'fryer, oven and grill with new dishes, from day 3.')], [T('Особые гости и час пик', 'Special guests and rush hour'), T('критик, блогер, турист и другие. Кнопка «Позвать гостей» даёт оплату ×1,5.', 'critic, blogger, tourist and more. “Call more guests” pays ×1.5.')]].map(([a, b]) => `<div class="mk"><span><b>${a}</b> ${b}</span></div>`).join('')}
      </div><div class="row"></div></div>`;
    o.querySelector('.card > .row').appendChild(UI.button(T('Понятно, к плите', 'Got it, to the stove'), () => { o.remove(); G.paused = false; }, 'big'));
  }

  /* ---------- рекорды, статистика, гости, отзывы ---------- */
  function records() {
    const o = UI.overlayEl('records'), s = x().stats, xx = x(), q = st().tasks || {}, mini = st().mini || {};
    const rows = [[T('Гостей накормлено', 'Guests fed'), s.served], [T('Идеальных блюд', 'Perfect dishes'), s.perfect], [T('Разрезов ножом', 'Knife cuts'), s.cuts], [T('Пожарено', 'Fried'), s.fried], [T('Сварено', 'Boiled'), s.boiled], [T('Заработано', 'Earned'), (s.earned || 0) + ' ₽'], [T('Лучшая серия', 'Best streak'), st().bestCombo], [T('Лучший день', 'Best day'), (st().bestDayEarn || 0) + ' ₽'], [T('Нарезка на рекорд', 'Chopping record'), mini.chop ? mini.chop.toFixed(1) + T(' с', ' s') : '—'], [T('Серия дней с заданиями', 'Task day streak'), q.streak]];
    const gs = Object.entries(xx.guests).sort((a, b) => b[1].n - a[1].n);
    o.innerHTML = `<div class="card set-card wide book"><h2>${T('Рекорды и гости', 'Records and guests')}</h2><div class="pane">
      <div class="list">${rows.map(([a, b]) => `<div class="mk"><span>${a}</span><span class="n">${b ?? 0}</span></div>`).join('')}</div>
      <h3>${T('Гости', 'Guests')} (${gs.length})</h3><div class="list">${gs.slice(0, 30).map(([k, v]) => `<div class="mk"><span>${T(k, v.en || k)}</span><span class="n">${v.n} · ${'★'.repeat(v.best)}</span></div>`).join('') || T('Пока никого', 'Nobody yet')}</div>
      <h3>${T('Отзывы', 'Reviews')}</h3><div class="list">${xx.reviews.map(r => `<div class="mk"><span>«${T(r.r, r.ren)}: ${r.s === 3 ? T('просто чудо!', 'simply wonderful!') : T('вкусно, приду ещё', 'tasty, will come again')}» — ${T(r.who, r.whoEn)}, ${T('день', 'day')} ${r.d}</span></div>`).join('') || T('Отзывов пока нет', 'No reviews yet')}</div>
      </div><div class="row"></div></div>`;
    o.querySelector('.card > .row').appendChild(UI.button(T('Закрыть', 'Close'), () => { o.remove(); if (!document.getElementById('menu')) G.paused = false; }, 'big'));
  }
  HOOK.menu.push(card => queueMicrotask(() => { const at = () => [...card.children].find(x => x.textContent === T('Об игре', 'About')) || card.lastElementChild; card.insertBefore(UI.button(T('Рекорды и гости', 'Records and guests'), records), at()); card.insertBefore(UI.button(T('Мини-игры', 'Mini-games'), () => { document.getElementById('menu')?.remove(); startGame(false); MINI.panel(); }), at()); }));

  /* ---------- кот-воришка ---------- */
  HOOK.frame.push(dt => {
    if (G.paused || !live() || calm() || st().day < 2) return; const s = G.board.find(i => ['sausage', 'chicken', 'salmon', 'beef'].includes(i.k));
    if (s && Math.random() < dt / 90) { G.board.splice(G.board.indexOf(s), 1); EV('catthief'); UI.toast(T('Кот утащил ', 'The cat stole the ') + NAME(s.k).toLowerCase() + T('! Он доволен. Возьми новый кусок.', '! He looks happy. Grab another piece.')); if (typeof CAFE !== 'undefined' && !G.free) CAFE.addStock(s.k, 1); }
  });

  /* ---------- свадьба и гость-загадка ---------- */
  const _no = newOrder;
  newOrder = function () {
    const o = _no(); if (!live() || calm() || o.sp || o.bq || o.reg) return o;
    if (st().day >= 5 && Math.random() < .04) { const d = RECIPES.filter(r => (r.cu === 'ds' || /торт|медовик|шарлотка|пирог/i.test(r.ru)) && st().menu?.[r.id]?.on !== false && r.day <= st().day); if (d.length) { o.r = d[Math.random() * d.length | 0]; o.wedding = 1; o.wish = ['свадьба: заказ на торт, платят втрое', 'a wedding: cake order, pays triple']; } }
    else if (st().day >= 4 && Math.random() < .06) { o.riddle = 1; const ks = [...new Set(o.r.parts.flatMap(p => [...(p.need || []).map(n => n[0]), ...(p.mix || [])]))].slice(0, 3).map(k => NAME(k).toLowerCase()); o.wish = [`загадка: «что-нибудь, где есть ${ks.join(', ')}»`, `riddle: “something with ${ks.join(', ')}”`]; }
    return o;
  };
  HOOK.pay.push((v, o) => o.wedding ? v * 3 : o.riddle ? Math.round(v * 1.25) : v);
  HOOK.serve.push((o, j) => { if (o.wedding && j.stars === 3) { UI.toast(T('Молодожёны в восторге! Торт удался.', 'The newlyweds are delighted! The cake was a hit.')); JUICE.confetti(260); EV('wedding'); } });

  /* ---------- Новый год: снег за окном и гирлянда в декабре ---------- */
  let snowG, flakes = [];
  HOOK.build.push(() => { snowG = new PIXI.Graphics(); L.ui.addChildAt(snowG, 0); flakes = []; });
  function winter() { if (new Date().getMonth() === 11 && !x().ny) { x().ny = new Date().getFullYear(); setTimeout(() => UI.toast(T('Скоро Новый год! За окном снег, а гости щедрее на чаевые.', 'New Year is coming! Snow outside, and guests tip more.')), 3000); } }
  HOOK.pay.push(v => new Date().getMonth() === 11 ? Math.round(v * 1.05) : v);
  HOOK.frame.push((dt, t) => {
    if (!snowG) return; snowG.clear(); if (new Date().getMonth() !== 11 || st().fx === false) return;
    if (flakes.length < 40) flakes.push({ x: 1190 + Math.random() * 340, y: 30, v: 20 + Math.random() * 25, r: 1.5 + Math.random() * 2 });
    for (const f of flakes) { f.y += f.v * dt; f.x += Math.sin(t + f.v) * .3; if (f.y > 240) { f.y = 30; f.x = 1190 + Math.random() * 340; } snowG.circle(f.x, f.y, f.r).fill({ color: 0xffffff, alpha: .85 }); }
    for (let i = 0; i < 9; i++) snowG.circle(1200 + i * 40, 26 + Math.sin(i) * 4, 6).fill({ color: [0xd8402b, 0xf2a516, 0x3f7a34][i % 3], alpha: .6 + Math.sin(t * 3 + i) * .4 });
  });
  PROG.A.push({ id: 'wedding', ru: 'Свадебный торт', en: 'Wedding cake', test: s => (s.ev || {}).wedding >= 1 }, { id: 'catthief', ru: 'Кот-воришка', en: 'Cat burglar', test: s => (s.ev || {}).catthief >= 1, hidden: true });
  HOOK.key.push(e => { if (e.code === 'KeyJ' && !G.paused) { QUESTS.panel(); return true; } return false; });
  return { records, welcome, stat };
})();
