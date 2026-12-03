// 0.6 Сюжет: бабушкино кафе, 8 глав, дед Матвей-наставник, сеть «Быстро-Сыто», комиксы, поездки за рецептами, 3 концовки.
'use strict';
const STORY = (() => {
  const st = () => G.st, sv = () => st().story || (st().story = { ch: 0, base: {}, seen: {}, gr: [], end: {} });
  /* ---------- герои комиксов ---------- */
  const CH = {
    me: () => { const ch = st().chef || {}; return { n: 90, skin: ['#f5d0b0', '#e8b48c', '#d99a72', '#b87a52', '#8a5a3a'][ch.skin ?? 1], hair: ['#2a1a12', '#6a4a2a', '#c9873e', '#e8c25a', '#8a2a1a', '#d9d4c8'][ch.hair ?? 1], sweater: '#f6f2ea', scarf: '#d8402b' }; },
    matvey: () => GUESTS[0], anya: () => GUESTS[1], oleg: () => GUESTS[7],
    gran: () => ({ n: 91, skin: '#eab896', hair: '#e8e4dc', hat: 'scarf', hatC: '#d8402b', sweater: '#6a4a8a', glasses: 1 }),
    boss: () => ({ n: 92, skin: '#e8b896', hair: '#1a1a1a', sweater: '#d9a020', scarf: '#c8201b', glasses: 1 })
  };
  const BG = {
    kitchen: c => { c.fillStyle = '#2f4a3a'; c.fillRect(0, 0, 420, 300); for (let y = 0; y < 200; y += 40) for (let x = (y / 40 % 2) * 20 - 20; x < 420; x += 40) { c.fillStyle = mix('#2f4a3a', ((x * 7 + y) % 5 - 2) * .04); c.fillRect(x + 2, y + 2, 36, 36); } c.fillStyle = '#6b4128'; c.fillRect(0, 200, 420, 100); c.fillStyle = PAL.ink; c.fillRect(0, 198, 420, 4); },
    street: c => { c.fillStyle = '#9ec3d6'; c.fillRect(0, 0, 420, 300); [['#c9783a', 10, 70, 110], ['#e0a83a', 130, 50, 130], ['#3f6f8f', 270, 80, 140]].forEach(([col, x, y, w]) => { body(c, rrect(x, y, w, 230 - y, 4, 1, x), col, { cast: false, lw: 3, hl: false }); c.fillStyle = '#ffe2a0'; for (let i = 0; i < 2; i++) c.fillRect(x + 18 + i * (w / 2), y + 30, 24, 28); }); c.fillStyle = '#8a8a8a'; c.fillRect(0, 230, 420, 70); c.fillStyle = PAL.ink; c.fillRect(0, 228, 420, 4); },
    village: c => { c.fillStyle = '#bfe0ea'; c.fillRect(0, 0, 420, 300); c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(340, 60, 30, 0, TAU); c.fill(); body(c, blob(210, 300, 320, 110, .05, 31, 30), '#8fbf5a', { cast: false, lw: 3, hl: false }); body(c, rrect(60, 120, 120, 100, 4, 1, 32), '#b8653a', { cast: false, lw: 3, hl: false }); body(c, [[50, 124], [120, 70], [190, 124]], '#8a2a2a', { cast: false, lw: 3, hl: false }); c.fillStyle = '#ffe2a0'; c.fillRect(100, 150, 36, 30); c.strokeStyle = PAL.ink; c.lineWidth = 3; for (let x = 220; x < 420; x += 22) { c.beginPath(); c.moveTo(x, 230); c.lineTo(x, 196); c.stroke(); } c.beginPath(); c.moveTo(214, 206); c.lineTo(420, 206); c.stroke(); },
    office: c => { c.fillStyle = '#e8e4dc'; c.fillRect(0, 0, 420, 300); for (let x = 0; x < 420; x += 70) { c.fillStyle = '#bcd0dc'; c.fillRect(x + 6, 20, 58, 150); } body(c, blob(320, 90, 54, 40, .04, 41, 20), '#d9a020', { cast: false, lw: 3, tex: () => txt(c, 'Быстро', 320, 86, 20, '#c8201b', 'center') }); txt(c, 'Сыто', 320, 110, 20, '#c8201b', 'center'); c.fillStyle = '#4a4a4a'; c.fillRect(0, 210, 420, 90); },
    sea: c => { c.fillStyle = '#f2c98a'; c.fillRect(0, 0, 420, 300); c.fillStyle = '#3f6f8f'; c.fillRect(0, 140, 420, 80); c.strokeStyle = '#bcdce8'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(30 + i * 55, 170, 14, Math.PI, 0); c.stroke(); } c.fillStyle = '#e8c88a'; c.fillRect(0, 220, 420, 80); c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(80, 70, 34, 0, TAU); c.fill(); },
    mountains: c => { c.fillStyle = '#cfe0ea'; c.fillRect(0, 0, 420, 300); body(c, [[0, 230], [120, 60], [230, 230]], '#7a8a9a', { cast: false, lw: 3, hl: false }); body(c, [[150, 230], [290, 40], [420, 230]], '#6a7a8a', { cast: false, lw: 3, hl: false }); body(c, [[262, 74], [290, 40], [318, 74], [300, 70], [290, 80]], '#fffaf0', { cast: false, lw: 2, hl: false }); c.fillStyle = '#6a9a4a'; c.fillRect(0, 226, 420, 74); c.fillStyle = PAL.ink; c.fillRect(0, 224, 420, 3); },
    night: c => { c.fillStyle = '#1f2a3a'; c.fillRect(0, 0, 420, 300); c.fillStyle = '#fff6e0'; for (let i = 0; i < 30; i++) c.fillRect((i * 97) % 420, (i * 53) % 150, 2, 2); body(c, rrect(90, 90, 240, 150, 6, 1, 51), '#6b4128', { cast: false, lw: 3, hl: false }); c.fillStyle = '#ffd27a'; c.fillRect(120, 140, 70, 60); c.fillRect(230, 140, 70, 60); c.fillStyle = '#2a2a2a'; c.fillRect(0, 240, 420, 60); }
  };
  function panelImg(p) {
    const cv = document.createElement('canvas'); cv.width = 420; cv.height = 300; const c = cv.getContext('2d');
    BG[p.bg](c); const who = p.who || [];
    who.forEach((w, i) => { const [k, mood = 1] = w.split(':'); c.save(); c.translate(420 / (who.length + 1) * (i + 1), 200); c.scale(.62, .62); drawGuest(c, CH[k](), +mood, false); c.restore(); });
    c.strokeStyle = PAL.ink; c.lineWidth = 8; c.strokeRect(4, 4, 412, 292);
    return cv.toDataURL();
  }
  function comic(title, panels, done) {
    const o = UI.overlayEl('comic'); G.paused = true;
    o.innerHTML = `<div class="card set-card wide comic"><h2>${title}</h2><div class="strip">${panels.map(p => `<figure><img src="${panelImg(p)}" alt="" width="420" height="300"><figcaption>${T(p.ru, p.en)}</figcaption></figure>`).join('')}</div><div class="row"></div></div>`;
    o.querySelector('.row').appendChild(UI.button(T('Дальше', 'Continue'), () => { o.remove(); G.paused = false; done?.(); }, 'big'));
  }

  /* ---------- бабушкины рецепты (по одному за главу) ---------- */
  const GR = [
    'pirozhki|Бабушкины пирожки с капустой|Grandma’s cabbage pies|190|1|mix:flour,egg,milk+cabbage3@cf', 'oladyi|Оладьи с яблоками|Apple fritters|150|0|mix:flour,milk,egg+apple4@cf;top:smetana',
    'kotlety|Котлеты с пюре|Cutlets with mash|240|2|pan:beef5,onion5@cf;pot:potato3,milk@cs', 'ukha|Уха|Ukha (fish soup)|230|2|pot:salmon3,potato3,carrot3,onion3@c;top:parsley',
    'golubtsy|Голубцы|Golubtsy|250|2|pot:cabbage2,beef5,rice,carrot3@c;top:smetana', 'draniki|Драники|Draniki|160|1|pan:potato6,onion5,egg0@cf;top:smetana',
    'solyanka|Солянка|Solyanka|260|2|pot:sausage4,cucumber3,tomatosauce,onion3,lemon3@c;top:smetana', 'medovik|Медовик|Medovik|270|0|mix:flour,honey,egg,sugar@c;top:smetana'
  ];
  const GRR = GR.map(l => { const [id, ru, en, price, salt, spec] = l.split('|'); const parts = spec.split(';').map(ps => { const [h, fl = ''] = ps.split('@'), [src, list] = h.split(':'), p = {}; const it = s => { const m = s.match(/^([a-z]+)(\d*)(?:x(\d))?$/); return [m[1], +(m[2] || 0), +(m[3] || 1)]; }; if (src === 'mix') { const [mx, ex] = list.split('+'); p.src = 'pan'; p.mix = mx.split(','); if (ex) p.need = ex.split(',').map(it); } else { p.src = src; p.need = list.split(',').map(it); } if (fl.includes('c')) p.cook = p.src === 'pot' ? [.8, 2.2] : [.8, 1.4]; if (fl.includes('f')) p.flip = true; if (fl.includes('s')) p.stir = true; return p; }); return { id, ru, en, price: +price, salt: +salt, day: 9999, cu: 'gr', parts }; });
  for (const r of GRR) { RECIPES.push(r); RBY[r.id] = r; }
  INGR.honey.mx = true;
  function applyGr() { GRR.forEach((r, i) => r.day = sv().gr.includes(i) ? 0 : 9999); }

  /* ---------- главы ---------- */
  const base = k => sv().base[k] || 0, since = k => (st()[k] || 0) - base(k);
  const rate = () => typeof CAFE !== 'undefined' ? CAFE.rating() : 0;
  const CHAPTERS = [
    { ru: 'Бабушкино кафе', en: 'Grandma’s cafe', goal: () => [since('served'), 10], g: ['Накорми 10 гостей', 'Feed 10 guests'],
      intro: [{ bg: 'night', who: ['me'], ru: 'Письмо от бабушки: «Кафе теперь твоё. Тетрадь с рецептами на полке».', en: 'A letter from grandma: “The cafe is yours now. The recipe notebook is on the shelf.”' }, { bg: 'kitchen', who: ['matvey:2', 'me'], ru: 'Дед Матвей: «Я помогу. Бабушка учила меня, теперь я научу тебя».', en: 'Grandpa Matvey: “I will help. Your grandma taught me, now I will teach you.”' }, { bg: 'street', who: ['anya:2'], ru: 'Утром на пороге первые гости. Пахнет блинами.', en: 'In the morning the first guests are at the door. It smells of pancakes.' }] },
    { ru: 'Соседи', en: 'Neighbours', goal: () => [Math.min(since('served'), 25) + (rate() >= 3.5 ? 0 : -1), 25], g: ['Накорми 25 гостей, звёзды кафе от 3.5', 'Feed 25 guests, cafe rating 3.5+'],
      intro: [{ bg: 'street', who: ['anya:2', 'matvey'], ru: 'Аня рассказала о кафе всему подъезду.', en: 'Anya told the whole building about the cafe.' }, { bg: 'kitchen', who: ['matvey:2'], ru: 'Матвей: «Соседи любят, когда их помнят. Не спеши, пробуй ложкой».', en: 'Matvey: “Neighbours love to be remembered. Do not rush, taste with the spoon.”' }, { bg: 'street', who: ['me:2'], ru: 'Очередь до угла!', en: 'The queue reaches the corner!' }], trip: 'village' },
    { ru: 'Письмо из «Быстро-Сыто»', en: 'A letter from “Quick & Full”', goal: () => [Math.min(st().money, 3000), 3000], g: ['Накопи 3000 ₽ на ремонт крыши', 'Save 3000 ₽ to fix the roof'], pay: 2000,
      intro: [{ bg: 'office', who: ['boss:0'], ru: 'Сеть «Быстро-Сыто» хочет купить весь квартал под бургерную.', en: 'The “Quick & Full” chain wants to buy the whole block for a burger place.' }, { bg: 'night', who: ['me:0'], ru: 'А ещё протекает крыша. Если кафе закроют на ремонт, его продадут.', en: 'And the roof leaks. If the cafe closes for repairs, it will be sold.' }, { bg: 'kitchen', who: ['matvey', 'me'], ru: 'Матвей: «Соберём на крышу сами. Готовь лучше, чем вчера».', en: 'Matvey: “We will pay for the roof ourselves. Cook better than yesterday.”' }] },
    { ru: 'Поездка в деревню', en: 'A trip to the village', goal: () => [since('stars3'), 10], g: ['10 идеальных блюд', '10 perfect dishes'],
      intro: [{ bg: 'kitchen', who: ['matvey:2'], ru: 'Матвей: «В бабушкиной деревне остались её подруги. Они помнят рецепты».', en: 'Matvey: “Grandma’s friends still live in her village. They remember recipes.”' }, { bg: 'village', who: ['gran:2'], ru: 'Подруга бабушки: «Приготовь десять блюд без единой ошибки, и я дам тебе её тетрадку».', en: 'Grandma’s friend: “Cook ten dishes without a single mistake and I will give you her notebook.”' }, { bg: 'village', who: ['me:2'], ru: 'Пахнет яблоками и печкой.', en: 'It smells of apples and the stove.' }], trip: 'village' },
    { ru: 'Критик', en: 'The critic', goal: () => [sv().oleg3 ? 1 : 0, 1], g: ['Олег-критик должен поставить 3 звезды', 'Oleg the critic must give 3 stars'],
      intro: [{ bg: 'street', who: ['oleg'], ru: 'Олег пишет заметки о кафе города. Его читают все.', en: 'Oleg writes about the cafes in town. Everyone reads him.' }, { bg: 'office', who: ['boss:2', 'oleg'], ru: '«Быстро-Сыто» уже заплатили за хорошую статью о себе.', en: '“Quick & Full” already paid for a nice article about themselves.' }, { bg: 'kitchen', who: ['matvey', 'me'], ru: 'Матвей: «Олега не купишь. Его можно только накормить».', en: 'Matvey: “You cannot buy Oleg. You can only feed him.”' }], trip: 'sea' },
    { ru: 'Мир на тарелке', en: 'The world on a plate', goal: () => [Object.keys(st().cu || {}).length, 2], g: ['Открой 2 кухни мира (G)', 'Open 2 world kitchens (G)'],
      intro: [{ bg: 'kitchen', who: ['matvey:2'], ru: 'Матвей: «Бабушка ездила по миру и везде училась. Пора и тебе».', en: 'Matvey: “Grandma travelled the world and learned everywhere. Your turn.”' }, { bg: 'mountains', who: ['me:2'], ru: 'В горах учат хачапури, у моря — уху и рис с лососем.', en: 'In the mountains they teach khachapuri, by the sea fish soup and salmon rice.' }, { bg: 'sea', who: ['me:2', 'anya:2'], ru: 'Гостям нравится пробовать новое.', en: 'Guests love to try new things.' }], trip: 'mountains' },
    { ru: 'Соседи против', en: 'The neighbours stand up', goal: () => [Math.round(rate() * 10), 43], g: ['Звёзды кафе 4.3', 'Cafe rating 4.3'],
      intro: [{ bg: 'office', who: ['boss:0'], ru: '«Быстро-Сыто» предлагает огромные деньги. Соседи пишут письмо в защиту кафе.', en: '“Quick & Full” offers a fortune. The neighbours write a letter to defend the cafe.' }, { bg: 'street', who: ['anya:2', 'oleg:2', 'matvey:2'], ru: '«Нам нужен лучший в городе повар, а не ещё одна бургерная».', en: '“We want the best cook in town, not another burger place.”' }, { bg: 'kitchen', who: ['me:2'], ru: 'Докажи, что они правы.', en: 'Prove them right.' }] },
    { ru: 'Решение', en: 'The decision', goal: () => [sv().decided ? 1 : 0, 1], g: ['Прими решение о кафе (K)', 'Decide the cafe’s future (K)'],
      intro: [{ bg: 'office', who: ['boss', 'me'], ru: 'Глава сети приходит лично: «Последнее предложение».', en: 'The chain’s boss comes in person: “Final offer.”' }, { bg: 'kitchen', who: ['matvey'], ru: 'Матвей: «Решать тебе. Бабушка бы гордилась при любом ответе».', en: 'Matvey: “It is your call. Grandma would be proud either way.”' }, { bg: 'night', who: ['me'], ru: 'Вечер. Тетрадь открыта на последней странице.', en: 'Evening. The notebook is open on the last page.' }] }
  ];
  const ENDS = {
    home: { ru: 'Тёплый дом', en: 'A warm home', p: [{ bg: 'kitchen', who: ['me:2', 'boss:0'], ru: '«Кафе не продаётся». Глава сети молча уходит.', en: '“The cafe is not for sale.” The boss leaves without a word.' }, { bg: 'street', who: ['anya:2', 'matvey:2', 'oleg:2'], ru: 'Соседи устраивают праздник прямо на улице.', en: 'The neighbours throw a party right in the street.' }, { bg: 'night', who: ['me:2'], ru: 'Окна кафе горят каждый вечер. Конец? Нет, только начало.', en: 'The cafe windows glow every evening. The end? No, just the beginning.' }] },
    sold: { ru: 'Большие деньги', en: 'Big money', money: 50000, p: [{ bg: 'office', who: ['boss:2', 'me'], ru: 'Ты подписываешь бумаги. На счету много денег.', en: 'You sign the papers. Lots of money in the bank.' }, { bg: 'street', who: ['matvey:0'], ru: 'Матвей грустит, но понимает.', en: 'Matvey is sad but understands.' }, { bg: 'night', who: ['me:0'], ru: 'Ты открываешь маленькое кафе на соседней улице. Готовить ведь не запретишь.', en: 'You open a small cafe on the next street. Nobody can stop you from cooking.' }] },
    school: { ru: 'Бабушкина школа', en: 'Grandma’s school', need: 6, p: [{ bg: 'kitchen', who: ['me:2', 'matvey:2'], ru: 'Вы с Матвеем открываете кулинарную школу при кафе.', en: 'You and Matvey open a cooking school at the cafe.' }, { bg: 'village', who: ['gran:2'], ru: 'Подруги бабушки приезжают учить пирожкам.', en: 'Grandma’s friends come to teach pie-making.' }, { bg: 'street', who: ['anya:2', 'oleg:2', 'me:2'], ru: 'Рецепты бабушки живут в каждом доме квартала.', en: 'Grandma’s recipes live in every home on the block.' }] }
  };
  const TRIPS = { village: ['Деревня', 'The village'], sea: ['Море', 'The sea'], mountains: ['Горы', 'The mountains'] };
  const TIPS = [['Пробуй блюдо ложкой: короткий клик по посуде.', 'Taste with the spoon: a short click on the pot or pan.'], ['Блины переворачивай, когда низ золотой.', 'Flip pancakes when the bottom is golden.'], ['Режь мельче, если гость просит нежнее.', 'Cut finer if a guest wants it tender.'], ['Зелень сверху делает подачу красивой.', 'Herbs on top make the plating beautiful.'], ['Ручки плиты: правая кнопка мыши бросает инструмент.', 'Right click drops the tool.'], ['Покупай продукты утром, они свежие три дня.', 'Buy food in the morning, it stays fresh for three days.'], ['Погладь кота: гости это любят.', 'Pet the cat: guests love it.'], ['Суп варится дольше, не торопи кастрюлю.', 'Soup takes longer, do not rush the pot.']];

  function start(i) { const s = sv(); s.ch = i; s.base = { served: st().served, stars3: st().stars3 }; save(); const c = CHAPTERS[i]; if (!c) return; comic(T('Глава ', 'Chapter ') + (i + 1) + '. ' + T(c.ru, c.en), c.intro); }
  function finish() {
    const s = sv(), i = s.ch, c = CHAPTERS[i]; if (c.pay) { st().money -= c.pay; UI.toast(T('Крыша починена: −', 'Roof fixed: −') + c.pay + ' ₽'); }
    if (s.gr.length < GRR.length) { const k = GRR.findIndex((r, j) => !s.gr.includes(j)); s.gr.push(k); applyGr(); if (!st().menu[GRR[k].id]) st().menu[GRR[k].id] = { on: true, price: GRR[k].price }; }
    s.done = s.done || {}; s.done[i] = st().day; SND.coin(); save(); PROG.check();
    const next = () => start(i + 1);
    if (c.trip) trip(c.trip, next); else { UI.toast(T('Глава пройдена! Бабушкин рецепт: ', 'Chapter complete! Grandma’s recipe: ') + T(GRR[s.gr[s.gr.length - 1]].ru, GRR[s.gr[s.gr.length - 1]].en)); next(); }
  }
  function trip(where, done) {
    const s = sv(), r = GRR[s.gr[s.gr.length - 1]];
    comic(T('Поездка: ', 'Trip: ') + T(...TRIPS[where]), [{ bg: where, who: ['me:2'], ru: 'Дорога, чемодан и тетрадь бабушки.', en: 'The road, a suitcase and grandma’s notebook.' }, { bg: where, who: ['gran:2', 'me:2'], ru: 'Местные повара делятся секретами.', en: 'Local cooks share their secrets.' }, { bg: 'kitchen', who: ['me:2'], ru: 'Новый рецепт в тетради: ' + r.ru, en: 'New recipe in the notebook: ' + r.en }], done);
  }
  function decide() {
    const o = UI.overlayEl('decide'); G.paused = true; const s = sv();
    o.innerHTML = `<div class="card set-card wide"><h2>${T('Что будет с кафе?', 'What happens to the cafe?')}</h2><div class="list">${Object.entries(ENDS).map(([k, e]) => { const lock = e.need && s.gr.length < e.need; return `<div class="mk"><span><b>${T(e.ru, e.en)}</b><br><small>${k === 'home' ? T('Отказать сети и остаться с соседями.', 'Refuse the chain and stay with the neighbours.') : k === 'sold' ? T('Продать кафе за 50 000 ₽.', 'Sell the cafe for 50,000 ₽.') : T('Открыть школу с Матвеем. Нужно 6 бабушкиных рецептов', 'Open a school with Matvey. Needs 6 of grandma’s recipes') + ` (${s.gr.length}/6).`}</small></span><button data-end="${k}" ${lock ? 'disabled' : ''}>${T('Выбрать', 'Choose')}</button></div>`; }).join('')}</div><p class="sub">${T('После концовки кафе продолжает работать. Другие концовки можно увидеть позже в тетради.', 'After the ending the cafe keeps running. You can see other endings later from the notebook.')}</p><div class="row"></div></div>`;
    o.querySelectorAll('[data-end]').forEach(b => b.onclick = () => { const k = b.dataset.end, e = ENDS[k]; o.remove(); s.decided = 1; s.end[k] = st().day; if (e.money && !s.paid) { st().money += e.money; s.paid = 1; } save(); comic(T('Концовка: ', 'Ending: ') + T(e.ru, e.en), e.p, () => { PROG.check(); if (s.ch === 7 && !s.done?.[7]) finish(); }); });
    o.querySelector('.row').appendChild(UI.button(T('Подумать ещё', 'Think a bit more'), () => { o.remove(); G.paused = false; }, 'big'));
  }

  /* ---------- цель главы на стене ---------- */
  let goalEl = null;
  function showGoal() {
    if (!goalEl) { goalEl = document.createElement('button'); goalEl.id = 'goal'; goalEl.className = 'btn'; goalEl.onclick = () => { if (!G.paused) book(); }; document.getElementById('hud').appendChild(goalEl); }
    const s = sv(), c = CHAPTERS[s.ch];
    if (s.off || !c || st().tut < TUT.length || s.done?.[s.ch] !== undefined || (typeof CAFE !== 'undefined' && CAFE.hallOn)) { goalEl.hidden = true; return; }
    const [v, n] = c.goal(); goalEl.hidden = false; goalEl.textContent = `${T('Глава', 'Ch.')} ${s.ch + 1}: ${T(...c.g)} · ${Math.max(0, Math.min(v, n))}/${n}`;
  }
  function tick() {
    const s = sv(); if (s.off || st().tut < TUT.length || G.paused) return;
    if (!s.seen[0]) { s.seen[0] = 1; start(0); return; }
    const c = CHAPTERS[s.ch]; if (!c || s.done?.[s.ch] !== undefined) return;
    const [v, n] = c.goal(); if (v >= n) finish();
  }

  /* ---------- тетрадь (K) ---------- */
  function book() {
    const o = UI.overlayEl('storybook'); G.paused = true; const s = sv();
    o.innerHTML = `<div class="card set-card wide book"><h2>${T('Бабушкина тетрадь', 'Grandma’s notebook')}</h2><div class="pane">
      <h3>${T('Главы', 'Chapters')}</h3><div class="list">${CHAPTERS.map((c, i) => `<div class="mk"><span><b>${i + 1}. ${T(c.ru, c.en)}</b><br><small>${s.done?.[i] !== undefined ? T('пройдена', 'complete') : i === s.ch ? T(...c.g) : i < s.ch ? '' : '…'}</small></span>${i <= s.ch && s.seen[0] ? `<button data-re="${i}">${T('Комикс', 'Comic')}</button>` : ''}</div>`).join('')}</div>
      <h3>${T('Бабушкины рецепты', 'Grandma’s recipes')}: ${s.gr.length}/${GRR.length}</h3><div class="chips">${GRR.map((r, i) => `<span class="${s.gr.includes(i) ? 'got' : ''}">${s.gr.includes(i) ? T(r.ru, r.en) : '?'}</span>`).join('')}</div>
      <h3>${T('Концовки', 'Endings')}: ${Object.keys(s.end).length}/3</h3><div class="chips">${Object.entries(ENDS).map(([k, e]) => `<span class="${s.end[k] ? 'got' : ''}">${s.end[k] ? T(e.ru, e.en) : '?'}</span>`).join('')}</div>
      <h3>${T('Совет Матвея', 'Matvey’s tip')}</h3><p>${T(...TIPS[st().day % TIPS.length])}</p>
      <label>${T('Сюжет', 'Story')}<span class="seg"><button data-off="0" aria-pressed="${!s.off}">${T('Включён', 'On')}</button><button data-off="1" aria-pressed="${!!s.off}">${T('Выключен', 'Off')}</button></span></label>
      </div><div class="row"></div></div>`;
    o.querySelectorAll('[data-re]').forEach(b => b.onclick = () => { const c = CHAPTERS[+b.dataset.re]; o.remove(); comic(T('Глава ', 'Chapter ') + (+b.dataset.re + 1) + '. ' + T(c.ru, c.en), c.intro, book); });
    o.querySelectorAll('[data-off]').forEach(b => b.onclick = () => { s.off = +b.dataset.off; save(); book(); });
    const row = o.querySelector('.row');
    if (s.ch === 7 && s.done?.[6] !== undefined) row.appendChild(UI.button(T('Решить судьбу кафе', 'Decide the cafe’s future'), () => { o.remove(); decide(); }));
    row.appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { o.remove(); G.paused = false; }, 'big'));
  }

  HOOK.serve.push((o, j) => { if (o.g.n === 7 && j.stars === 3 && sv().ch === 4) sv().oleg3 = 1; });
  HOOK.day.push(() => { const s = sv(); if (!s.off && st().tut >= TUT.length && st().day % 2 === 0) setTimeout(() => UI.toast(T('Матвей: ', 'Matvey: ') + T(...TIPS[st().day % TIPS.length])), 1500); });
  let acc = 0; HOOK.frame.push(dt => { acc += dt; if (acc < .5) return; acc = 0; showGoal(); tick(); });
  HOOK.key.push(e => { if (e.code === 'KeyK' && !G.paused) { book(); return true; } return false; });
  HOOK.start.push(() => { applyGr(); });

  for (let i = 0; i < 8; i++) PROG.A.push({ id: 'ch' + (i + 1), ru: 'Глава ' + (i + 1) + ': ' + CHAPTERS[i].ru, en: 'Chapter ' + (i + 1) + ': ' + CHAPTERS[i].en, test: s => s.story?.done?.[i] !== undefined });
  for (const [k, e] of Object.entries(ENDS)) PROG.A.push({ id: 'end_' + k, ru: 'Концовка: ' + e.ru, en: 'Ending: ' + e.en, test: s => !!s.story?.end?.[k] });
  PROG.A.push({ id: 'grall', ru: 'Вся бабушкина тетрадь', en: 'Grandma’s whole notebook', test: s => (s.story?.gr || []).length >= 8 });
  PROG.A.push({ id: 'allends', ru: 'Все три пути', en: 'All three paths', hidden: true, test: s => Object.keys(s.story?.end || {}).length >= 3 });
  return { book, decide, start, CHAPTERS, ENDS, GRR, comic };
})();
