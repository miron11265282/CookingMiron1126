// 0.7 Город: персонал, 4 новые точки, фудтрак, банкеты, доставка, огород, рыбалка, кулинарная школа (C).
'use strict';
const CITY = (() => {
  const st = () => G.st, c0 = () => st().city || (st().city = { staff: {}, loc: {}, truck: null, garden: [], fishDay: 0, schoolDay: 0, log: [] });
  const rate = () => typeof CAFE !== 'undefined' ? CAFE.rating() : 3;
  const STAFF = {
    wash: { ru: 'Посудомойщица Галя', en: 'Galya the dishwasher', d: ['Сама моет тарелки после гостей', 'Washes plates after guests'], hire: 600, pay: 60, look: { skin: '#eab896', hair: '#8a2a1a', sweater: '#3f6f8f', hat: 'scarf', hatC: '#e0a83a' } },
    cut: { ru: 'Помощник Тёма', en: 'Tyoma the prep cook', d: ['Понемногу нарезает продукты на доске', 'Slowly chops food on the board'], hire: 900, pay: 90, look: { skin: '#f0c8a8', hair: '#2a1a12', sweater: '#f6f2ea', hat: 'cap', hatC: '#d8402b' } },
    wait: { ru: 'Официантка Даша', en: 'Dasha the waitress', d: ['Гости оставляют на 10% больше', 'Guests pay 10% more'], hire: 800, pay: 80, look: { skin: '#f5d0b0', hair: '#e8c25a', sweater: '#2f4a3a', scarf: '#f2a516' } },
    buy: { ru: 'Закупщик Рустам', en: 'Rustam the buyer', d: ['Утром докупает то, что кончается, на 10% дешевле', 'Restocks low food every morning, 10% cheaper'], hire: 700, pay: 50, look: { skin: '#c98a62', hair: '#1a1210', beard: 1, sweater: '#6a4a3a' } },
    boss: { ru: 'Управляющая Ирина', en: 'Irina the manager', d: ['Ведёт новые точки: доход с них вдвое больше', 'Runs your other places: they earn twice as much'], hire: 1500, pay: 150, look: { skin: '#f2c8a6', hair: '#4a2a1a', sweater: '#5a3a5a', glasses: 1 } }
  };
  const LOC = {
    park: { ru: 'Кафе в парке', en: 'Park cafe', price: 4000, inc: 260, x: 210, y: 120 },
    river: { ru: 'Веранда у реки', en: 'Riverside terrace', price: 6000, inc: 380, x: 520, y: 300 },
    center: { ru: 'Бистро в центре', en: 'Downtown bistro', price: 9000, inc: 560, x: 760, y: 140 },
    station: { ru: 'Буфет на вокзале', en: 'Station buffet', price: 12000, inc: 720, x: 960, y: 320 }
  };
  const SPOTS = { park: ['Парк', 'Park', 220, 'всегда', 'always'], stadium: ['Стадион', 'Stadium', 420, 'в выходные', 'on weekends'], fair: ['Ярмарка', 'Fair', 520, 'по пятницам', 'on Fridays'], beach: ['Пляж', 'Beach', 360, 'в солнце', 'when sunny'] };
  const SEEDS = ['tomato', 'cucumber', 'carrot', 'potato', 'pepper', 'zucchini', 'strawberry', 'basil', 'parsley', 'mint'];
  const BANQ = [['Свадьба Ани', 'Anya’s wedding', 3, 2.2], ['Юбилей Петровича', 'Petrovich’s birthday', 4, 2], ['Выпускной Сони', 'Sonya’s prom', 5, 1.8], ['Ужин клуба шахматистов', 'Chess club dinner', 3, 1.9]];
  const isWeekend = () => st().day % 7 >= 5;
  const spotOk = k => k === 'park' || (k === 'stadium' && isWeekend()) || (k === 'fair' && st().day % 7 === 4) || (k === 'beach' && st().weather === 'sun');

  /* ---------- эффекты в игре ---------- */
  let cutT = 0;
  HOOK.frame.push(dt => {
    const s = c0(); if (G.paused || st().tut < TUT.length) return;
    if (s.staff.wash && st().dirty > 0) st().dirty = Math.max(0, st().dirty - dt / 3);
    if (s.staff.cut) { cutT += dt; if (cutT > 4) { cutT = 0; const it = G.board.find(i => INGR[i.k]?.cut && i.cut < 3); if (it) { it.cut++; it.jump = .25; juice(it.x, it.y, INGR[it.k].flesh); SND.chop?.(); } } }
  });
  HOOK.pay.push((v, o) => v * (c0().staff.wait ? 1.1 : 1) * (o.bq ? o.bq : 1) * (o.dl ? 1.15 : 1));
  const _no = newOrder;
  newOrder = function () {
    const o = _no(), s = c0(); if (st().tut < TUT.length) return o;
    if (s.bq && s.bq.n > 0 && RBY[s.bq.r]) { o.r = RBY[s.bq.r]; o.bq = s.bq.k; o.wish = [`банкет: ${s.bq.ru}`, `banquet: ${s.bq.en}`]; s.bq.n--; if (!s.bq.n) s.bq = null; }
    else if (s.delivery && Math.random() < .2) { o.dl = 1; o.wish = ['доставка: курьер ждёт', 'delivery: the courier is waiting']; }
    return o;
  };
  HOOK.serve.push(o => { if (o.bq) EV('banquet'); if (o.dl) EV('delivery'); });
  HOOK.day.push(() => {
    const s = c0(), lines = []; let sum = 0;
    const sal = Object.keys(s.staff).reduce((a, k) => a + STAFF[k].pay, 0); if (sal) { sum -= sal; lines.push(T('зарплата', 'wages') + ' −' + sal); }
    for (const [k, l] of Object.entries(LOC)) if (s.loc[k]) { const v = Math.round(l.inc * (rate() / 5) * (s.staff.boss ? 1 : .5)); sum += v; lines.push(T(l.ru, l.en) + ' +' + v); }
    if (s.truck) { const sp = SPOTS[s.truck]; const v = spotOk(s.truck) ? sp[2] : 60; sum += v; lines.push(T('фудтрак', 'food truck') + ' +' + v); }
    if (s.staff.buy) { let cost = 0; for (const k of PANTRY) if (typeof CAFE !== 'undefined' && CAFE.count(k) < 3 && PRICE[k]) { CAFE.addStock(k, 5); cost += Math.round(PRICE[k] * 5 * .9); } if (cost) { sum -= cost; lines.push(T('закупка', 'groceries') + ' −' + cost); } }
    for (const b of s.garden) if (b && b.k) b.age = (b.age || 0) + 1;
    st().money += sum; s.log = [st().day, lines]; if (lines.length) setTimeout(() => UI.toast(T('Город: ', 'Town: ') + lines.join(', ')), 2500);
  });

  /* ---------- карта города ---------- */
  let mapUrl = null;
  function mapImg() {
    if (mapUrl) return mapUrl;
    const cv = document.createElement('canvas'); cv.width = 1100; cv.height = 400; const c = cv.getContext('2d');
    c.fillStyle = '#a8c47a'; c.fillRect(0, 0, 1100, 400); grain(c, 0, 0, 1100, 400, '#7a9a5a', 1201, .6, 2);
    body(c, [[0, 330], [300, 280], [560, 330], [820, 270], [1100, 300], [1100, 400], [0, 400]], '#3f6f8f', { cast: false, lw: 4, hl: false, tex: b => { c.strokeStyle = '#bcdce8'; c.lineWidth = 3; for (let x = 20; x < 1100; x += 60) { c.beginPath(); c.arc(x, 360 + (x % 3) * 8, 10, Math.PI, 0); c.stroke(); } } });
    c.strokeStyle = '#e9d9b8'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 210); c.bezierCurveTo(300, 190, 500, 240, 1100, 200); c.moveTo(380, 0); c.lineTo(420, 270); c.moveTo(860, 0); c.lineTo(880, 260); c.stroke(); c.strokeStyle = PAL.ink; c.lineWidth = 2; c.setLineDash([10, 10]); c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 14; i++) { const x = 40 + (i * 157) % 1020, y = 30 + (i * 71) % 120; body(c, blob(x, y, 18, 16, .2, 1210 + i, 12), '#4f8a3a', { k: .3, lw: 2.5 }); }
    const house = (x, y, col, roof, lbl) => { body(c, rrect(x - 40, y - 30, 80, 60, 4, 1, x), col, { k: .4, lw: 3 }); body(c, [[x - 48, y - 28], [x, y - 64], [x + 48, y - 28]], roof, { k: .4, lw: 3, hl: false }); c.fillStyle = '#ffe2a0'; c.fillRect(x - 24, y - 14, 16, 16); c.fillRect(x + 8, y - 14, 16, 16); txt(c, lbl, x, y + 52, 20, PAL.ink, 'center'); };
    house(90, 270, '#e9d9b8', '#b8322b', T('Твоё кафе', 'Your cafe'));
    for (const [k, l] of Object.entries(LOC)) house(l.x, l.y, c0().loc[k] ? '#f2c14e' : '#c9b48a', c0().loc[k] ? '#d8402b' : '#8a7a6a', T(l.ru, l.en));
    body(c, rrect(640, 210, 80, 40, 6, 1, 1220), '#d8402b', { k: .4, lw: 3 }); txt(c, T('фудтрак', 'truck'), 680, 236, 16, '#fff6e0', 'center');
    mapUrl = cv.toDataURL(); return mapUrl;
  }
  function look(k) { const cv = document.createElement('canvas'); cv.width = 120; cv.height = 110; const c = cv.getContext('2d'); c.translate(60, 50); c.scale(.4, .4); drawGuest(c, { n: 300 + k.length, ...STAFF[k].look }, 2, false); return cv.toDataURL(); }
  const looks = {};

  let tab = 'staff';
  function panel(t) {
    if (t) tab = t; const o = UI.overlayEl('city'); G.paused = true; const s = c0(), m = st().money;
    const tabs = [['staff', 'Персонал', 'Staff'], ['loc', 'Точки', 'Places'], ['truck', 'Фудтрак', 'Food truck'], ['bq', 'Банкеты', 'Banquets'], ['garden', 'Огород', 'Garden'], ['fish', 'Рыбалка', 'Fishing'], ['school', 'Школа', 'School']];
    let h = '';
    if (tab === 'staff') h = `<div class="list">${Object.entries(STAFF).map(([k, v]) => { looks[k] = looks[k] || look(k); const on = s.staff[k]; return `<div class="mk staff"><img src="${looks[k]}" alt="" width="60" height="55"><span><b>${T(v.ru, v.en)}</b><br><small>${T(...v.d)}. ${T('Зарплата', 'Wage')} ${v.pay} ₽/${T('день', 'day')}</small></span><button data-staff="${k}">${on ? T('Уволить', 'Let go') : T('Нанять', 'Hire') + ' ' + v.hire + ' ₽'}</button></div>`; }).join('')}</div>`;
    else if (tab === 'loc') h = `<p class="sub">${T('Каждая точка приносит деньги каждое утро. Чем выше звёзды кафе, тем больше доход. С управляющей вдвое больше.', 'Each place earns money every morning. Higher cafe rating means more. Twice as much with a manager.')}</p><div class="list">${Object.entries(LOC).map(([k, l]) => `<div class="mk"><span><b>${T(l.ru, l.en)}</b><br><small>${T('до', 'up to')} ${l.inc} ₽/${T('день', 'day')}</small></span>${s.loc[k] ? `<small>${T('открыта', 'open')}</small>` : `<button data-loc="${k}">${l.price} ₽</button>`}</div>`).join('')}</div>`;
    else if (tab === 'truck') h = s.truckOwned ? `<p class="sub">${T('Куда поедет фудтрак завтра?', 'Where does the food truck go tomorrow?')}</p><div class="list">${Object.entries(SPOTS).map(([k, sp]) => `<div class="mk"><span><b>${T(sp[0], sp[1])}</b><br><small>${sp[2]} ₽, ${T(sp[3], sp[4])}</small></span><button data-spot="${k}" aria-pressed="${s.truck === k}">${s.truck === k ? T('едет', 'going') : T('Выбрать', 'Choose')}</button></div>`).join('')}</div>` : `<p>${T('Красный фургон с окошком. Каждый день едет туда, где больше гостей.', 'A red van with a hatch. Every day it goes where the guests are.')}</p><div class="row"><button class="btn" data-buytruck>${T('Купить фудтрак', 'Buy the food truck')} 3500 ₽</button></div>`;
    else if (tab === 'bq') h = `<p class="sub">${T('Банкет: несколько гостей подряд заказывают одно блюдо и платят вдвое больше. Плюс доставка: курьеры доплачивают 15%.', 'Banquet: several guests in a row order one dish and pay about double. Delivery: couriers pay 15% extra.')}</p>${s.bq ? `<p><b>${T('Идёт банкет', 'Banquet running')}: ${T(s.bq.ru, s.bq.en)}</b>, ${T('осталось', 'left')} ${s.bq.n}</p>` : `<div class="list">${BANQ.map((b, i) => { const r = bqRecipe(i); return `<div class="mk"><span><b>${T(b[0], b[1])}</b><br><small>${b[2]} × ${T(r.ru, r.en)}, ${T('оплата', 'pay')} ×${b[3]}</small></span><button data-bq="${i}">${T('Взять', 'Accept')}</button></div>`; }).join('')}</div>`}
      <label>${T('Доставка', 'Delivery')}<span class="seg"><button data-dl="1" aria-pressed="${!!s.delivery}">${T('Включена', 'On')}</button><button data-dl="0" aria-pressed="${!s.delivery}">${T('Выключена', 'Off')}</button></span></label>`;
    else if (tab === 'garden') { while (s.garden.length < 6) s.garden.push(null); h = `<p class="sub">${T('Посади семена, через два дня собери урожай: 4 штуки в холодильник бесплатно.', 'Plant seeds, harvest in two days: 4 free items for the fridge.')}</p><div class="beds">${s.garden.map((b, i) => `<div class="bed"><div class="soil">${b ? `<img src="${seedImg(b.k)}" alt="" style="transform:scale(${.45 + Math.min(1, (b.age || 0) / 2) * .55})">` : ''}</div>${!b ? `<select data-plant="${i}" aria-label="${T('Что посадить', 'What to plant')}"><option value="">${T('посадить…', 'plant…')}</option>${SEEDS.map(k => `<option value="${k}">${NAME(k)}</option>`).join('')}</select>` : (b.age || 0) >= 2 ? `<button data-harv="${i}">${T('Собрать', 'Harvest')}: ${NAME(b.k)}</button>` : `<small>${NAME(b.k)}: ${T('растёт', 'growing')} ${b.age || 0}/2</small>`}</div>`).join('')}</div>`; }
    else if (tab === 'fish') h = `<p class="sub">${T('Раз в день можно сходить на реку. Жди, пока поплавок нырнёт, и жми пробел или кнопку.', 'Once a day you can go to the river. Wait for the float to dip, then press Space or the button.')}</p>${s.fishDay === st().day ? `<p>${T('Сегодня уже рыбачили. Приходи завтра.', 'You fished today already. Come back tomorrow.')}</p>` : `<canvas id="pond" width="700" height="260" aria-label="${T('Река и поплавок', 'River and float')}"></canvas><div class="row"><button class="btn big" id="hook">${T('Подсечь!', 'Hook it!')}</button></div>`}`;
    else if (tab === 'school') { const open = st().story?.end?.school || s.school; h = open ? `<p class="sub">${T('Раз в день проведи урок: соседи учатся готовить, а ты получаешь деньги и опыт.', 'Once a day give a lesson: neighbours learn to cook, you get money and XP.')}</p>${s.schoolDay === st().day ? `<p>${T('Урок уже был. Ученики придут завтра.', 'The lesson is done. Students come back tomorrow.')}</p>` : `<div class="list">${RECIPES.filter(r => (st().best || {})[r.id] >= 3).slice(0, 8).map(r => `<div class="mk"><span>${T(r.ru, r.en)}</span><button data-lesson="${r.id}">${T('Урок', 'Lesson')}</button></div>`).join('') || `<p>${T('Сначала приготовь хоть одно блюдо на три звезды.', 'Cook at least one dish for three stars first.')}</p>`}</div>`}` : `<p>${T('Кулинарная школа при кафе. Откроется в концовке «Бабушкина школа» или за деньги.', 'A cooking school at the cafe. Opens with the “Grandma’s school” ending, or for money.')}</p><div class="row"><button class="btn" data-school>${T('Открыть школу', 'Open the school')} 8000 ₽</button></div>`; }
    o.innerHTML = `<div class="card set-card wide book city"><h2>${T('Город', 'Town')}</h2><img class="map" src="${mapImg()}" alt="${T('Карта города', 'Town map')}" width="1100" height="400"><p class="sub">${T('В кассе', 'In the till')}: <b>${m} ₽</b>${s.log?.[1]?.length ? '. ' + T('Сегодня утром', 'This morning') + ': ' + s.log[1].join(', ') : ''}</p><div class="seg tabs2" role="tablist">${tabs.map(([k, ru, en]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}" aria-pressed="${k === tab}">${T(ru, en)}</button>`).join('')}</div><div class="pane">${h}</div><div class="row"></div></div>`;
    const pay = (v, f) => { if (st().money < v) return UI.toast(T('Не хватает денег', 'Not enough money')); st().money -= v; f(); SND.coin(); save(); PROG.check(); mapUrl = null; panel(); };
    o.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => panel(b.dataset.tab));
    o.querySelectorAll('[data-staff]').forEach(b => b.onclick = () => { const k = b.dataset.staff; if (s.staff[k]) { delete s.staff[k]; save(); panel(); } else pay(STAFF[k].hire, () => s.staff[k] = st().day); });
    o.querySelectorAll('[data-loc]').forEach(b => b.onclick = () => pay(LOC[b.dataset.loc].price, () => s.loc[b.dataset.loc] = st().day));
    o.querySelector('[data-buytruck]')?.addEventListener('click', () => pay(3500, () => { s.truckOwned = 1; s.truck = 'park'; }));
    o.querySelectorAll('[data-spot]').forEach(b => b.onclick = () => { s.truck = b.dataset.spot; save(); panel(); });
    o.querySelectorAll('[data-bq]').forEach(b => b.onclick = () => { const i = +b.dataset.bq, q = BANQ[i], r = bqRecipe(i); s.bq = { ru: q[0], en: q[1], n: q[2], k: q[3], r: r.id }; save(); UI.toast(T('Банкет принят: ', 'Banquet accepted: ') + T(q[0], q[1])); panel(); });
    o.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => { s.delivery = +b.dataset.dl; save(); panel(); });
    o.querySelectorAll('[data-plant]').forEach(b => b.onchange = () => { if (!b.value) return; s.garden[+b.dataset.plant] = { k: b.value, age: 0 }; EV('plant'); save(); panel(); });
    o.querySelectorAll('[data-harv]').forEach(b => b.onclick = () => { const i = +b.dataset.harv, k = s.garden[i].k; CAFE.addStock(k, 4); s.garden[i] = null; EV('harvest'); SND.coin(); save(); CAFE.refreshBadges(); UI.toast(T('Урожай: ', 'Harvest: ') + NAME(k) + ' ×4'); panel(); });
    o.querySelector('[data-school]')?.addEventListener('click', () => pay(8000, () => s.school = 1));
    o.querySelectorAll('[data-lesson]').forEach(b => b.onclick = () => { const r = RBY[b.dataset.lesson], v = Math.round(r.price * 3); s.schoolDay = st().day; st().money += v; st().xp = (st().xp || 0) + 60; EV('lesson'); SND.coin(); save(); PROG.check(); UI.toast(T('Урок «', 'Lesson “') + T(r.ru, r.en) + T('»: +', '”: +') + v + ' ₽'); panel(); });
    if (o.querySelector('#pond')) fishing(o);
    o.querySelector('.card > .row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { stopFish(); o.remove(); G.paused = false; }, 'big'));
  }
  function bqRecipe(i) { const open = RECIPES.filter(r => r.day <= st().day); return open[(i * 7 + st().day) % open.length]; }
  const seedImgs = {}; function seedImg(k) { if (seedImgs[k]) return seedImgs[k]; const cv = document.createElement('canvas'); cv.width = 130; cv.height = 120; const c = cv.getContext('2d'); c.translate(65, 60); drawWhole(c, k, .8); return seedImgs[k] = cv.toDataURL(); }

  /* ---------- рыбалка ---------- */
  let fishRaf = 0, fishKey = null;
  function stopFish() { cancelAnimationFrame(fishRaf); if (fishKey) removeEventListener('keydown', fishKey, true); fishKey = null; }
  function fishing(o) {
    const cv = o.querySelector('#pond'), c = cv.getContext('2d'); let t = 0, bite = 2 + Math.random() * 3, state = 'wait', last = performance.now();
    const draw = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      if (state === 'wait' && t > bite) { state = 'bite'; t = 0; SND.plop?.(); } else if (state === 'bite' && t > 1.1) { state = 'wait'; t = 0; bite = 1.5 + Math.random() * 3; }
      c.fillStyle = '#3f6f8f'; c.fillRect(0, 0, 700, 260); c.strokeStyle = '#bcdce8'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const x = (i * 83 + now / 40) % 760 - 30, y = 40 + (i * 37) % 200; c.beginPath(); c.arc(x, y, 14, Math.PI, 0); c.stroke(); }
      body(c, [[0, 0], [700, 0], [700, 30], [0, 50]], '#6a9a4a', { cast: false, lw: 3, hl: false });
      const dip = state === 'bite' ? 14 + Math.sin(t * 20) * 4 : Math.sin(now / 400) * 3;
      c.strokeStyle = 'rgba(33,22,15,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(80, 0); c.quadraticCurveTo(300, 60, 380, 130 + dip); c.stroke();
      body(c, blob(380, 130 + dip, 12, 16, .05, 1300, 12), '#d8402b', { cast: false, lw: 2.5, tex: b => { c.fillStyle = '#fff6e0'; c.fillRect(b.x, b.y + b.h / 2, b.w, b.h / 2); } });
      if (state === 'bite') { c.strokeStyle = '#fff6e0'; c.lineWidth = 3; for (let r2 = 20; r2 < 60; r2 += 16) { c.beginPath(); c.ellipse(380, 146, r2 + t * 20, (r2 + t * 20) * .3, 0, 0, TAU); c.stroke(); } }
      fishRaf = requestAnimationFrame(draw);
    };
    fishRaf = requestAnimationFrame(draw);
    const hook = () => { const s = c0(); if (s.fishDay === st().day) return; stopFish(); const good = state === 'bite'; s.fishDay = st().day; const k = good ? (Math.random() < .6 ? 'salmon' : 'shrimp') : null; if (k) { CAFE.addStock(k, good ? 3 : 1); EV('fish'); UI.toast(T('Улов: ', 'Catch: ') + NAME(k) + ' ×3'); SND.coin(); } else UI.toast(T('Сорвалась! Завтра повезёт.', 'It got away! Better luck tomorrow.')); save(); panel(); };
    o.querySelector('#hook').onclick = hook;
    fishKey = e => { if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); hook(); } }; addEventListener('keydown', fishKey, true);
  }

  HOOK.key.push(e => { if (e.code === 'KeyC' && !G.paused) { panel(); return true; } return false; });
  const A = (id, ru, en, test) => PROG.A.push({ id, ru, en, test });
  A('staff1', 'Первый сотрудник', 'First employee', s => Object.keys(s.city?.staff || {}).length >= 1);
  A('staff5', 'Своя команда', 'A full team', s => Object.keys(s.city?.staff || {}).length >= 5);
  A('loc1', 'Вторая точка', 'A second place', s => Object.keys(s.city?.loc || {}).length >= 1);
  A('loc4', 'Сеть уютных кафе', 'A chain of cozy cafes', s => Object.keys(s.city?.loc || {}).length >= 4);
  A('truck', 'Фудтрак', 'Food truck', s => !!s.city?.truckOwned);
  A('bq', 'Первый банкет', 'First banquet', s => (s.ev || {}).banquet >= 1);
  A('dl10', 'Курьерская служба', 'Courier service', s => (s.ev || {}).delivery >= 10);
  A('harvest', 'Свой урожай', 'Your own harvest', s => (s.ev || {}).harvest >= 1);
  A('fish', 'Рыбак', 'Fisher', s => (s.ev || {}).fish >= 1);
  A('fish10', 'Старый рыбак', 'Old fisher', s => (s.ev || {}).fish >= 10);
  A('lesson', 'Учитель', 'Teacher', s => (s.ev || {}).lesson >= 1);
  return { panel, STAFF, LOC, SPOTS };
})();
