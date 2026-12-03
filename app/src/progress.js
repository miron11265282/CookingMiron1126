// 0.4 Прокачка: навыки, приборы, декор (200+ предметов), вывеска, повар, коллекции, 80 достижений.
'use strict';
function EV(name, n = 1) { const s = G.st; s.ev = s.ev || {}; s.ev[name] = (s.ev[name] || 0) + n; if (typeof PROG !== 'undefined') PROG.check(); }
const PROG = (() => {
  const st = () => G.st;
  /* ---------- навыки ---------- */
  const SKILLS = {
    knife: { ru: 'Нож', en: 'Knife', lv: [['Нож шире ловит продукты', 'Wider knife reach'], ['Режешь сразу по два раза', 'Each swipe cuts twice'], ['Ещё шире захват', 'Even wider reach']] },
    fire: { ru: 'Огонь', en: 'Fire', lv: [['Жарка на 15% быстрее', 'Frying 15% faster'], ['Подгорает позже', 'Burns later'], ['Жарка ещё на 15% быстрее', 'Another 15% faster']] },
    dough: { ru: 'Тесто', en: 'Dough', lv: [['Венчик на 25% быстрее', 'Whisk 25% faster'], ['Варка на 20% быстрее', 'Boiling 20% faster'], ['Венчик ещё быстрее', 'Whisk even faster']] },
    serve: { ru: 'Подача', en: 'Plating', lv: [['+5% к оплате', '+5% pay'], ['+5% к оплате', '+5% pay'], ['+10% к оплате', '+10% pay']] },
    talk: { ru: 'Общение', en: 'Charm', lv: [['Гости щедрее на чай', 'Better tips'], ['Прощают щепотку соли', 'Forgive one pinch of salt'], ['Ещё щедрее', 'Even better tips']] }
  };
  const xp = () => st().xp || 0, level = () => Math.floor(Math.sqrt(xp() / 60)), spent = () => Object.values(st().sk || {}).reduce((a, b) => a + b, 0), points = () => level() - spent();
  /* ---------- приборы ---------- */
  const GEAR = {
    stove: { ru: 'Плита', en: 'Stove', d: [['Жарит на 15% быстрее', 'Fries 15% faster'], ['Жарит на 30% быстрее', 'Fries 30% faster']], price: [300, 900] },
    pot: { ru: 'Кастрюля', en: 'Pot', d: [['Закипает на 20% быстрее', 'Boils 20% faster'], ['Закипает на 40% быстрее', 'Boils 40% faster']], price: [250, 800] },
    knife: { ru: 'Нож', en: 'Knife', d: [['Острее: шире разрез', 'Sharper: wider cut'], ['Японская сталь: два разреза за раз', 'Japanese steel: two cuts per swipe']], price: [200, 700] },
    pan: { ru: 'Сковорода', en: 'Pan', d: [['Антипригарная: подгорает позже', 'Non-stick: burns later'], ['Чугун: ещё позже', 'Cast iron: even later']], price: [250, 750] }
  };
  function applyMods() {
    const s = st(), sk = s.sk || {}, g = s.gear || {}, m = G.mod;
    m.knifeR = 40 + (sk.knife >= 1 ? 10 : 0) + (sk.knife >= 3 ? 10 : 0) + (g.knife >= 1 ? 8 : 0);
    m.cut = (sk.knife >= 2 || g.knife >= 2) ? 2 : 1;
    m.fry = 1 + (sk.fire >= 1 ? .15 : 0) + (sk.fire >= 3 ? .15 : 0) + [0, .15, .3][g.stove || 0];
    m.burn = (sk.fire >= 2 ? .15 : 0) + [0, .15, .3][g.pan || 0];
    m.stir = 1 + (sk.dough >= 1 ? .25 : 0) + (sk.dough >= 3 ? .25 : 0);
    m.boil = 1 + (sk.dough >= 2 ? .2 : 0) + [0, .2, .4][g.pot || 0];
    m.saltTol = sk.talk >= 2 ? 1 : 0;
  }
  HOOK.pay.push((v, o, j) => { const sk = st().sk || {}; return v * (1 + [0, .05, .1, .2][sk.serve || 0] + (j.stars === 3 ? [0, .05, .05, .1][sk.talk || 0] : 0)); });

  /* ---------- декор: 200+ предметов ---------- */
  const C = (h, ru, en) => ({ h, ru, en });
  const COLORS = [C('#2f4a3a', 'бутылочный', 'bottle green'), C('#3f6f8f', 'синий', 'blue'), C('#8a2a2a', 'вишнёвый', 'cherry'), C('#d9a04a', 'горчичный', 'mustard'), C('#5a3a5a', 'сливовый', 'plum'), C('#2b3a5a', 'чернильный', 'ink'), C('#6a8a5a', 'шалфей', 'sage'), C('#c9783a', 'терракота', 'terracotta'), C('#e9d9b8', 'молочный', 'milky'), C('#4a4a4a', 'графит', 'graphite'), C('#b8322b', 'томатный', 'tomato'), C('#7a9aaa', 'пыльно-голубой', 'dusty blue')];
  const WOODS = [C('#6b4128', 'орех', 'walnut'), C('#8a5a30', 'дуб', 'oak'), C('#a8744a', 'сосна', 'pine'), C('#4a2a1a', 'венге', 'wenge'), C('#9a4a2a', 'вишня', 'cherry wood'), C('#c9a070', 'берёза', 'birch'), C('#5a4a3a', 'мореный', 'stained'), C('#7a5a4a', 'бук', 'beech')];
  const CATS = {
    wall: { ru: 'Плитка на кухне', en: 'Kitchen tiles', items: COLORS.map(c => ({ ...c, p: 80 })) },
    counter: { ru: 'Столешница', en: 'Countertop', items: WOODS.map(c => ({ ...c, p: 150 })) },
    board: { ru: 'Разделочная доска', en: 'Cutting board', items: WOODS.slice(0, 6).map(c => ({ ...c, h: mix(c.h, .3), p: 60 })) },
    pot: { ru: 'Эмаль кастрюли', en: 'Pot enamel', items: COLORS.slice(0, 8).map(c => ({ ...c, p: 90 })) },
    rim: { ru: 'Каёмка тарелок', en: 'Plate rim', items: COLORS.slice(0, 10).map(c => ({ ...c, p: 50 })) },
    cloth: { ru: 'Скатерти в зале', en: 'Tablecloths', items: ['клетка|check', 'полоска|stripes', 'горох|dots', 'гладкая|plain'].flatMap(pt => COLORS.slice(0, 6).map(c => ({ ...c, pat: pt.split('|')[0], ru: pt.split('|')[0] + ', ' + c.ru, en: pt.split('|')[1] + ', ' + c.en, p: 70 }))) },
    hallwall: { ru: 'Стены зала', en: 'Hall walls', items: COLORS.slice(0, 10).map(c => ({ ...c, p: 120 })) },
    floor: { ru: 'Пол зала', en: 'Hall floor', items: WOODS.map(c => ({ ...c, p: 140 })) },
    art: { ru: 'Картины в зале', en: 'Hall paintings', items: Array.from({ length: 20 }, (_, i) => ({ h: COLORS[i % 12].h, ru: ['Натюрморт с грушей', 'Чайник и лимон', 'Хлеб и молоко', 'Вишни в миске', 'Луковица', 'Самовар', 'Кот на окне', 'Рыба на блюде', 'Тыква', 'Яблоки'][i % 10] + (i >= 10 ? ' II' : ''), en: ['Pear still life', 'Teapot and lemon', 'Bread and milk', 'Cherries in a bowl', 'Onion', 'Samovar', 'Cat on a window', 'Fish on a dish', 'Pumpkin', 'Apples'][i % 10] + (i >= 10 ? ' II' : ''), art: i, p: 200 + (i % 5) * 40 })) },
    plant: { ru: 'Растения на окне', en: 'Window plants', items: ['базилик|basil', 'мята|mint', 'розмарин|rosemary', 'фиалка|violet', 'кактус|cactus', 'герань|geranium'].flatMap((n, i) => [0, 1].map(k => ({ h: ['#b8653a', '#3f6f8f'][k], leaf: ['#3f7a34', '#5a9a4a', '#4a6a3a', '#7a4a8a', '#5a8a4a', '#c83a3a'][i], ru: n.split('|')[0] + (k ? ' в синем горшке' : ''), en: n.split('|')[1] + (k ? ' in a blue pot' : ''), p: 60 }))) },
    lamp: { ru: 'Лампы в зале', en: 'Hall lamps', items: COLORS.slice(0, 10).map(c => ({ ...c, p: 110 })) },
    curtain: { ru: 'Шторы на кухне', en: 'Kitchen curtains', items: COLORS.map(c => ({ ...c, p: 90 })) },
    rug: { ru: 'Коврики в зале', en: 'Hall rugs', items: COLORS.map(c => ({ ...c, p: 100 })) },
    clock: { ru: 'Часы на кухне', en: 'Kitchen clock', items: COLORS.slice(0, 8).map(c => ({ ...c, p: 130 })) },
    garland: { ru: 'Гирлянды', en: 'Garlands', items: COLORS.slice(0, 6).map(c => ({ ...c, p: 80 })) },
    sign: { ru: 'Цвет вывески', en: 'Sign colour', items: COLORS.slice(0, 10).map(c => ({ ...c, p: 60 })) },
    knob: { ru: 'Ручки плиты', en: 'Stove knobs', items: COLORS.slice(0, 10).map(c => ({ ...c, p: 40 })) },
    radio: { ru: 'Корпус радио', en: 'Radio case', items: COLORS.slice(0, 8).map(c => ({ ...c, p: 50 })) },
    collar: { ru: 'Ошейник кота', en: 'Cat collar', items: COLORS.slice(0, 8).map(c => ({ ...c, p: 30 })) }
  };
  const totalDecor = Object.values(CATS).reduce((a, c) => a + c.items.length, 0);
  const owned = () => st().own || (st().own = {}), eq = () => st().eq || (st().eq = {});
  const DEC = cat => { const i = eq()[cat]; return i === undefined ? null : CATS[cat].items[i]; };
  function applyDecor() {
    const d = k => DEC(k)?.h;
    PAL.wall = d('wall') || '#2f4a3a'; PAL.grout = mix(PAL.wall, -.25); PAL.counter = d('counter') || '#6b4128'; PAL.counterDk = mix(PAL.counter, -.4); PAL.lip = mix(PAL.counter, -.3);
    PAL.board = d('board') || '#c98f55'; PAL.boardDk = mix(PAL.board, -.35); PAL.pot = d('pot') || '#b8322b'; PAL.plateRim = d('rim') || '#2f4a3a'; PAL.knob = d('knob') || '#2b2a2e';
  }
  // дополнительные рисунки на кухне: шторы, часы, гирлянда, растения
  window.DECOR_DRAW = c => {
    const cur = DEC('curtain'); if (cur) for (const s of [-1, 1]) { const x = s < 0 ? 1166 : 1554; const p = []; for (let i = 0; i <= 10; i++) p.push([x + s * (-Math.sin(i / 10 * Math.PI) * 10), 18 + i * 22]); p.push([x + s * 34, 238], [x + s * 30, 18]); body(c, p, cur.h, { seed: 990, f: .1, k: .4, tex: b => { c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(b.x + k * b.w / 4, b.y); c.lineTo(b.x + k * b.w / 4, b.y + b.h); c.stroke(); } } }); }
    const cl = DEC('clock'); if (cl) { body(c, blob(1100, 70, 38, 38, .02, 991, 24), cl.h, { seed: 991, f: .1 }); body(c, blob(1100, 70, 30, 30, .02, 992, 24), '#f6efe2', { cast: false, lw: 2, hl: false }); c.strokeStyle = PAL.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(1100, 70); c.lineTo(1100, 50); c.moveTo(1100, 70); c.lineTo(1114, 76); c.stroke(); }
    const ga = DEC('garland'); if (ga) { c.strokeStyle = PAL.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(700, 28); for (let x = 700; x < 960; x += 40) c.quadraticCurveTo(x + 20, 46, x + 40, 28); c.stroke(); for (let x = 720; x < 960; x += 40) { c.fillStyle = [ga.h, '#f2a516', '#fff6e0'][(x / 40 | 0) % 3]; c.beginPath(); c.moveTo(x - 9, 34); c.lineTo(x + 9, 34); c.lineTo(x, 54); c.closePath(); c.fill(); c.stroke(); } }
    const pl = DEC('plant'); if (pl) for (let i = 0; i < 3; i++) { const px = 1230 + i * 120, py = 196; body(c, rrect(px - 26, py, 52, 44, 8, 2, 40 + i), pl.h, { k: .3, f: .15 }); for (let l = 0; l < 7; l++) { const a = -Math.PI / 2 + (l - 3) * .32; body(c, blob(px + Math.cos(a) * 28, py - 8 + Math.sin(a) * 26, 16, 8, .2, 90 + l + i * 9, 10, a), pl.leaf, { cast: false, lw: 1.5, hl: false }); } }
  };
  function swatch(cat, it) {
    const cv = document.createElement('canvas'); cv.width = 120; cv.height = 80; const c = cv.getContext('2d'); c.translate(60, 40);
    if (cat === 'art') { body(c, rrect(-34, -30, 68, 60, 4, 1, 600 + it.art), '#6b4128', { k: .3, hl: false, lw: 3 }); c.fillStyle = mix(it.h, .55); c.fillRect(-26, -22, 52, 44); body(c, blob(-6 + (it.art % 3) * 6, 6, 14, 12, .1, 610 + it.art, 14), it.h, { k: .2, lw: 2 }); body(c, blob(12, 0, 8, 12, .1, 620 + it.art, 12), ['#e0a83a', '#d8402b', '#8fbf5a'][it.art % 3], { k: .2, lw: 2, cast: false }); }
    else if (cat === 'cloth') { body(c, blob(0, 0, 50, 30, .03, 630, 20), '#f4efe4', { k: .3, lw: 3, tex: b => { c.fillStyle = it.h; if (it.pat === 'клетка') for (let a = 0; a < 6; a++) for (let q = 0; q < 4; q++) { if ((a + q) % 2 === 0) c.fillRect(b.x + a * 18, b.y + q * 16, 18, 16); } else if (it.pat === 'полоска') for (let a = 0; a < 6; a += 2) c.fillRect(b.x + a * 18, b.y, 18, b.h); else if (it.pat === 'горох') for (let a = 0; a < 5; a++) for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(b.x + 10 + a * 20, b.y + 10 + q * 20, 4, 0, TAU); c.fill(); } else c.fillRect(b.x, b.y, b.w, b.h); } }); }
    else if (cat === 'plant') { body(c, rrect(-18, 2, 36, 30, 6, 1, 640), it.h, { k: .3, lw: 3 }); for (let l = 0; l < 5; l++) { const a = -Math.PI / 2 + (l - 2) * .4; body(c, blob(Math.cos(a) * 20, -2 + Math.sin(a) * 18, 12, 6, .2, 650 + l, 10, a), it.leaf, { cast: false, lw: 1.5, hl: false }); } }
    else body(c, rrect(-44, -26, 88, 52, 8, 2, 660), it.h, { k: .3, lw: 3 });
    return cv.toDataURL();
  }

  /* ---------- коллекции ---------- */
  const COLL = {
    spice: { ru: 'Специи мира', en: 'Spices of the world', by: 'served', step: 10, items: [['Соль', 'Salt'], ['Чёрный перец', 'Black pepper'], ['Лавровый лист', 'Bay leaf'], ['Укроп', 'Dill'], ['Паприка', 'Paprika'], ['Корица', 'Cinnamon'], ['Ваниль', 'Vanilla'], ['Кардамон', 'Cardamom'], ['Гвоздика', 'Cloves'], ['Шафран', 'Saffron'], ['Куркума', 'Turmeric'], ['Мускат', 'Nutmeg']] },
    mug: { ru: 'Кружки', en: 'Mugs', by: 'day', step: 1, off: 1, items: [['В горошек', 'Polka dot'], ['С котом', 'With a cat'], ['Гжель', 'Gzhel'], ['Хохлома', 'Khokhloma'], ['Эмалированная', 'Enamel'], ['Походная', 'Camping'], ['Фарфоровая', 'Porcelain'], ['Глиняная', 'Clay'], ['С трещинкой', 'Cracked'], ['Бабушкина', 'Grandma’s']] },
    knife: { ru: 'Ножи', en: 'Knives', by: 'perfect', list: [5, 15, 30, 50, 80, 120], items: [['Овощной', 'Paring'], ['Шеф', 'Chef'], ['Хлебный', 'Bread'], ['Сантоку', 'Santoku'], ['Тесак', 'Cleaver'], ['Дедов складной', 'Grandpa’s folding']] }
  };
  function collCount(k) { const c = COLL[k], s = st(), v = c.by === 'served' ? s.served : c.by === 'day' ? s.day - (c.off || 0) : s.stars3; return c.list ? c.list.filter(x => v >= x).length : Math.min(c.items.length, Math.floor(v / c.step)); }

  /* ---------- достижения ---------- */
  const A = [];
  const add = (id, ru, en, test, hidden) => A.push({ id, ru, en, test, hidden: !!hidden });
  const ev = k => (st().ev || {})[k] || 0;
  [1, 10, 25, 50, 100, 250, 500, 1000].forEach(n => add('srv' + n, `Накормить ${n} гостей`, `Feed ${n} guests`, s => s.served >= n));
  [1, 10, 25, 50, 100, 250].forEach(n => add('per' + n, `${n} идеальных блюд`, `${n} perfect dishes`, s => s.stars3 >= n));
  RECIPES.forEach(r => add('rcp_' + r.id, `Мастер: ${r.ru}`, `Master: ${r.en}`, s => (s.best || {})[r.id] >= 3));
  [500, 2000, 5000, 10000, 25000, 50000, 100000].forEach(n => add('mon' + n, `Накопить ${n} ₽`, `Save up ${n} ₽`, s => s.money >= n));
  [2, 5, 10, 20, 30, 50, 100].forEach(n => add('day' + n, `Дожить до дня ${n}`, `Reach day ${n}`, s => s.day >= n));
  [[1, 'Погладить кота'], [10, 'Кот тебя любит'], [50, 'Лучшие друзья']].forEach(([n, ru], i) => add('pet' + n, ru, ['Pet the cat', 'The cat loves you', 'Best friends'][i], () => ev('pet') >= n));
  [1, 25, 100].forEach(n => add('wash' + n, `Помыть ${n} тарелок`, `Wash ${n} plates`, () => ev('wash') >= n));
  [10, 100, 500].forEach(n => add('buy' + n, `Купить ${n} продуктов`, `Buy ${n} groceries`, () => ev('buy') >= n));
  [1, 10, 30, 60].forEach(n => add('dec' + n, `Купить ${n} предметов декора`, `Buy ${n} decor items`, () => Object.values(owned()).reduce((a, b) => a + b.length, 0) >= n));
  [1, 5, 10, 15].forEach(n => add('sk' + n, `Изучить ${n} навыков`, `Learn ${n} skills`, () => spent() >= n));
  [1, 4, 8].forEach(n => add('gear' + n, `Улучшить приборы ${n} раз`, `Upgrade gear ${n} times`, s => Object.values(s.gear || {}).reduce((a, b) => a + b, 0) >= n));
  add('rate45', 'Звёзды кафе 4.5', 'Cafe rating 4.5', () => typeof CAFE !== 'undefined' && CAFE.rating() >= 4.5);
  add('rate5', 'Лучшее кафе города', 'Best cafe in town', () => typeof CAFE !== 'undefined' && CAFE.rating() >= 5);
  add('radio', 'Сменить станцию радио', 'Change the radio station', () => ev('radio') >= 1);
  add('mysong', 'Своя песня в эфире', 'Your own song on air', () => ev('mysong') >= 1);
  add('rain', 'Накормить гостя в дождь', 'Feed a guest in the rain', () => ev('rainserve') >= 1);
  add('snow', 'Накормить гостя в снег', 'Feed a guest in the snow', () => ev('snowserve') >= 1);
  Object.keys(COLL).forEach(k => add('coll_' + k, `Собрать: ${COLL[k].ru}`, `Collect: ${COLL[k].en}`, () => collCount(k) >= COLL[k].items.length));
  add('tut', 'Дед Матвей доволен', 'Grandpa Matvey approves', s => s.tut >= TUT.length);
  add('sign', 'Своя вывеска', 'Your own sign', s => !!s.cafeName);
  add('chef', 'Новый фартук', 'A new apron', s => !!(s.chef && s.chef.apron));
  add('hall', 'Заглянуть в зал', 'Look into the hall', () => ev('hall') >= 1);
  add('prices', 'Своя цена', 'Your own price', s => Object.values(s.menu || {}).some(m => RBY[Object.keys(s.menu).find(k => s.menu[k] === m)]?.price !== m.price));
  add('spend', 'Потратить на рынке 5000 ₽', 'Spend 5000 ₽ at the market', () => ev('spent') >= 5000);
  add('taste', 'Попробовать 20 раз', 'Taste 20 times', () => ev('taste') >= 20);
  add('flip', 'Перевернуть 50 раз', 'Flip 50 times', () => ev('flip') >= 50);
  add('wash500', 'Посудомойщик года', 'Dishwasher of the year', () => ev('wash') >= 500);
  // скрытые
  add('burnt', 'Угольки', 'Charcoal', () => ev('burnt') >= 1, 1);
  add('zero', 'Не мой день', 'Not my day', () => ev('zero') >= 1, 1);
  add('salt5', 'Солёное море', 'Salty sea', () => ev('salt5') >= 1, 1);
  add('night', 'Ночная смена', 'Night shift', () => ev('night') >= 1, 1);
  add('pet100', 'Кошачий шепчущий', 'Cat whisperer', () => ev('pet') >= 100, 1);
  add('maxprice', 'Ресторан для богатых', 'Fancy prices', () => ev('maxprice') >= 1, 1);
  add('onedish', 'Одно блюдо на всех', 'One dish for all', s => Object.values(s.menu || {}).filter(m => m.on).length === 1, 1);
  add('perfday', 'Идеальный день', 'Perfect day', () => ev('perfday') >= 1, 1);
  add('cut8', 'В пыль', 'Into dust', () => ev('cut8') >= 1, 1);
  add('board10', 'Завал на доске', 'Cluttered board', () => ev('board10') >= 1, 1);
  add('eggpot', 'Яйцо вкрутую', 'Hard-boiled', () => ev('eggpot') >= 1, 1);
  add('bowlpot', 'Тесто в суп', 'Batter soup', () => ev('bowlpot') >= 1, 1);
  add('catpan', 'Кот у плиты', 'Cat by the stove', () => ev('catstove') >= 1, 1);
  add('tvorog', 'Творожный день', 'Cottage cheese day', () => ev('syrniki') >= 5, 1);
  add('silent', 'Тишина на кухне', 'Silent kitchen', () => ev('radiooff') >= 1, 1);
  const HIDDEN_N = A.filter(a => a.hidden).length;
  function check() {
    const s = st(); s.ach = s.ach || {};
    for (const a of A) if (!s.ach[a.id] && a.test(s)) { s.ach[a.id] = s.day; if (G.st.tut >= TUT.length || a.id === 'tut') UI.toast(T('Достижение: ', 'Achievement: ') + T(a.ru, a.en)); SND.coin(); }
  }

  /* ---------- события из игры ---------- */
  HOOK.serve.push((o, j) => {
    const s = st(); s.xp = (s.xp || 0) + 10 + j.stars * 10;
    if (s.weather === 'rain') EV('rainserve'); if (s.weather === 'snow') EV('snowserve');
    if (j.notes.some(n => n === T(NOTES.burnt[0], NOTES.burnt[1]))) EV('burnt'); if (j.stars === 0) EV('zero');
    if (new Date().getHours() < 5) EV('night'); if (s.menu?.[o.r.id] && s.menu[o.r.id].price >= o.r.price * 1.55) EV('maxprice');
    if (o.r.id === 'syrniki') EV('syrniki');
    s.dayPerf = (s.dayServed === 1 ? 0 : s.dayPerf || 0) + (j.stars === 3 ? 1 : 0); if (s.dayPerf >= 5) EV('perfday');
    check();
  });
  HOOK.judge.push((score, r, plate) => { if (plate.salt >= 5) EV('salt5'); return score; });
  HOOK.frame.push(() => { if (G.board.length >= 10 && !ev('board10')) EV('board10'); if (G.board.some(i => i.cut >= 8) && !ev('cut8')) EV('cut8'); if (G.pot.items.some(i => i.k === 'egg') && !ev('eggpot')) EV('eggpot'); if (G.pot.items.some(i => i.k === 'flour') && !ev('bowlpot')) EV('bowlpot'); });
  const _taste = taste; taste = function (...a) { _taste(...a); EV('taste'); };
  const _flip = flip; flip = function (...a) { if (G.pan.items.length) EV('flip'); _flip(...a); };

  /* ---------- книга повара ---------- */
  let tab = 'skills';
  function book(t) {
    if (t) tab = t; const o = UI.overlayEl('book'); G.paused = true; const s = st();
    const tabs = [['skills', 'Навыки', 'Skills'], ['gear', 'Приборы', 'Gear'], ['decor', 'Декор', 'Decor'], ['sign', 'Вывеска', 'Sign'], ['chef', 'Повар', 'Chef'], ['coll', 'Коллекции', 'Collections'], ['ach', 'Достижения', 'Achievements']];
    let html = '';
    if (tab === 'skills') {
      const nx = (level() + 1) ** 2 * 60;
      html = `<p class="sub">${T('Уровень', 'Level')} ${level()}, ${T('опыт', 'XP')} ${xp()}/${nx}. ${T('Свободных очков', 'Free points')}: <b>${points()}</b>. ${T('Опыт дают гости: больше звёзд, больше опыта.', 'Guests give XP: more stars, more XP.')}</p><div class="list">` +
        Object.entries(SKILLS).map(([k, v]) => { const l = (s.sk || {})[k] || 0; return `<div class="mk"><span><b>${T(v.ru, v.en)}</b> ${'●'.repeat(l)}${'○'.repeat(3 - l)}<br><small>${l < 3 ? T(...v.lv[l]) : T('изучено полностью', 'fully learned')}</small></span>${l < 3 ? `<button data-sk="${k}" ${points() > 0 ? '' : 'disabled'}>${T('Изучить', 'Learn')}</button>` : ''}</div>`; }).join('') + '</div>';
    } else if (tab === 'gear') {
      html = `<p class="sub">${T('В кассе', 'In the till')}: ${s.money} ₽</p><div class="list">` + Object.entries(GEAR).map(([k, v]) => { const l = (s.gear || {})[k] || 0; return `<div class="mk"><span><b>${T(v.ru, v.en)}</b> ${'●'.repeat(l)}${'○'.repeat(2 - l)}<br><small>${l < 2 ? T(...v.d[l]) : T('лучший', 'the best')}</small></span>${l < 2 ? `<button data-gear="${k}">${v.price[l]} ₽</button>` : ''}</div>`; }).join('') + '</div>';
    } else if (tab === 'decor') {
      const cat = book.cat || 'wall', C2 = CATS[cat], own = owned()[cat] || [];
      html = `<p class="sub">${T('Всего предметов', 'Items in total')}: ${totalDecor}. ${T('В кассе', 'In the till')}: ${s.money} ₽</p><div class="seg st">${Object.entries(CATS).map(([k, v]) => `<button data-cat="${k}" aria-pressed="${k === cat}">${T(v.ru, v.en)}</button>`).join('')}</div><div class="decor">` +
        C2.items.map((it, i) => { const has = own.includes(i), on = eq()[cat] === i; return `<button class="dc" data-i="${i}" aria-pressed="${on}"><img src="${swatch(cat, it)}" alt=""><span>${T(it.ru, it.en)}</span><small>${on ? T('стоит', 'in use') : has ? T('поставить', 'use') : it.p + ' ₽'}</small></button>`; }).join('') + '</div>';
    } else if (tab === 'sign') {
      html = `<label>${T('Название кафе', 'Cafe name')}<input id="cn" maxlength="28" value="${(s.cafeName || T('Бабушкино кафе', 'Grandma’s Cafe')).replace(/"/g, '&quot;')}" autocomplete="off" spellcheck="false"></label><label>${T('Подпись', 'Subtitle')}<input id="cs" maxlength="34" value="${(s.cafeSub || T('домашняя кухня', 'home cooking')).replace(/"/g, '&quot;')}" autocomplete="off"></label><p class="sub">${T('Цвет вывески меняется во вкладке «Декор».', 'Change the sign colour in the Decor tab.')}</p>`;
    } else if (tab === 'chef') {
      const ch = s.chef || {};
      html = `<div class="chef"><img src="${chefImg()}" alt="${T('Твой повар', 'Your chef')}" width="200" height="190"><div>
        <label>${T('Фартук', 'Apron')}<span class="seg">${COLORS.slice(0, 8).map((c, i) => `<button class="sw" style="background:${c.h}" data-apron="${i}" aria-label="${T(c.ru, c.en)}" aria-pressed="${ch.apron === i}"></button>`).join('')}</span></label>
        <label>${T('Головной убор', 'Headwear')}<span class="seg">${[['колпак', 'toque'], ['бандана', 'bandana'], ['кепка', 'cap']].map((h, i) => `<button data-hat="${i}" aria-pressed="${(ch.hat || 0) === i}">${T(...h)}</button>`).join('')}</span></label>
        <label>${T('Волосы', 'Hair')}<span class="seg">${['#2a1a12', '#6a4a2a', '#c9873e', '#e8c25a', '#8a2a1a', '#d9d4c8'].map((h, i) => `<button class="sw" style="background:${h}" data-hair="${i}" aria-label="${T('цвет', 'colour')} ${i + 1}" aria-pressed="${ch.hair === i}"></button>`).join('')}</span></label>
        <label>${T('Кожа', 'Skin')}<span class="seg">${['#f5d0b0', '#e8b48c', '#d99a72', '#b87a52', '#8a5a3a'].map((h, i) => `<button class="sw" style="background:${h}" data-skin="${i}" aria-label="${T('тон', 'tone')} ${i + 1}" aria-pressed="${ch.skin === i}"></button>`).join('')}</span></label></div></div>`;
    } else if (tab === 'coll') {
      html = Object.entries(COLL).map(([k, c]) => { const n = collCount(k); return `<h3>${T(c.ru, c.en)}: ${n}/${c.items.length}</h3><div class="chips">${c.items.map((it, i) => `<span class="${i < n ? 'got' : ''}">${i < n ? T(...it) : '?'}</span>`).join('')}</div>`; }).join('') + `<p class="sub">${T('Специи: каждые 10 гостей. Кружки: каждый новый день. Ножи: за идеальные блюда.', 'Spices: every 10 guests. Mugs: every new day. Knives: for perfect dishes.')}</p>`;
    } else if (tab === 'ach') {
      const got = A.filter(a => s.ach?.[a.id]).length;
      html = `<p class="sub">${got}/${A.length}, ${T('из них скрытых', 'hidden')}: ${HIDDEN_N}</p><div class="achs">${A.map(a => { const g = s.ach?.[a.id]; return `<div class="ac ${g ? 'got' : ''}">${a.hidden && !g ? '???' : T(a.ru, a.en)}</div>`; }).join('')}</div>`;
    }
    o.innerHTML = `<div class="card set-card wide book"><h2>${T('Книга повара', 'Chef’s book')}</h2><div class="seg tabs2" role="tablist">${tabs.map(([k, ru, en]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}" aria-pressed="${k === tab}">${T(ru, en)}</button>`).join('')}</div><div class="pane">${html}</div><div class="row"></div></div>`;
    o.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => book(b.dataset.tab));
    o.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { if (points() <= 0) return; s.sk = s.sk || {}; s.sk[b.dataset.sk] = (s.sk[b.dataset.sk] || 0) + 1; applyMods(); save(); check(); SND.coin(); book(); });
    o.querySelectorAll('[data-gear]').forEach(b => b.onclick = () => { const k = b.dataset.gear, l = (s.gear || {})[k] || 0, pr = GEAR[k].price[l]; if (s.money < pr) return UI.toast(T('Не хватает денег', 'Not enough money')); s.money -= pr; s.gear = s.gear || {}; s.gear[k] = l + 1; applyMods(); save(); check(); SND.coin(); book(); });
    o.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { book.cat = b.dataset.cat; book(); });
    o.querySelectorAll('.dc').forEach(b => b.onclick = () => { const cat = book.cat || 'wall', i = +b.dataset.i, own = owned()[cat] = owned()[cat] || [], it = CATS[cat].items[i];
      if (!own.includes(i)) { if (s.money < it.p) return UI.toast(T('Не хватает денег', 'Not enough money')); s.money -= it.p; own.push(i); SND.coin(); }
      eq()[cat] = eq()[cat] === i ? undefined : i; save(); check(); applyDecor(); build(); book(); });
    const cn = o.querySelector('#cn'), cs = o.querySelector('#cs'); if (cn) { cn.onchange = () => { s.cafeName = cn.value.trim().slice(0, 28); save(); check(); build(); }; cs.onchange = () => { s.cafeSub = cs.value.trim().slice(0, 34); save(); build(); }; }
    for (const k of ['apron', 'hat', 'hair', 'skin']) o.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { s.chef = s.chef || {}; s.chef[k] = +b.dataset[k]; save(); check(); book(); });
    o.querySelector('.row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { o.remove(); G.paused = false; }, 'big'));
  }
  function chefImg() {
    const ch = st().chef || {}, cv = document.createElement('canvas'); cv.width = 400; cv.height = 380; const c = cv.getContext('2d'); c.scale(1.5, 1.5); c.translate(133, 140);
    const g = { n: 99, skin: ['#f5d0b0', '#e8b48c', '#d99a72', '#b87a52', '#8a5a3a'][ch.skin ?? 1], hair: ['#2a1a12', '#6a4a2a', '#c9873e', '#e8c25a', '#8a2a1a', '#d9d4c8'][ch.hair ?? 1], sweater: '#f6f2ea', scarf: COLORS[ch.apron ?? 2].h, hat: (ch.hat || 0) === 2 ? 'cap' : (ch.hat || 0) === 1 ? 'scarf' : null, hatC: COLORS[ch.apron ?? 2].h };
    drawGuest(c, g, 2, false);
    if (!(ch.hat > 0)) { body(c, rrect(-46, -96, 92, 40, 8, 2, 970), '#ffffff', { cast: false, lw: 3, hl: false }); for (const x of [-30, 0, 30]) body(c, blob(x, -104, 28, 26, .05, 971 + x, 16), '#ffffff', { cast: false, lw: 3, hl: false }); }
    return cv.toDataURL();
  }
  window.CHEF_IMG = chefImg;
  HOOK.key.push(e => { if (e.code === 'KeyP' && !G.paused) { book(); return true; } return false; });
  const sig = () => JSON.stringify([st().eq, st().cafeName, st().cafeSub]); let built = null;
  HOOK.build.push(() => { built = sig(); applyMods(); });
  HOOK.start.push(() => { if (sig() !== built) { build(); refreshTickets(); refreshCard(); } applyMods(); check(); });
  HOOK.day.push(() => check());
  return { book, applyDecor, applyMods, check, DEC, CATS, A, totalDecor, level, points, COLL, collCount };
})();
