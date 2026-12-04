// 0.5 Мир: 9 кухонь мира, десерты, кофейня (157 блюд), 55 новых продуктов, красивая подача, фото-режим.
'use strict';
const WORLD = (() => {
  const st = () => G.st;
  /* ---------- продукты: [ключ, ru, en, кожура, мякоть, форма, флаги, вид в посуде, цена] ---------- */
  // флаги: c режется, l сразу в посуду, t можно на тарелку, g украшение, m смешивается в миске
  const NEW = [
    ['pepper', 'Перец', 'Bell pepper', '#d8402b', '#ee6a4a', 'round:stem', 'c', '', 12], ['garlic', 'Чеснок', 'Garlic', '#efe4cf', '#f7f0de', 'garlic', 'c', '', 5],
    ['lemon', 'Лимон', 'Lemon', '#f2c42e', '#f7e07a', 'round:oval', 'c', '', 9], ['lime', 'Лайм', 'Lime', '#6aa83a', '#b8dc7a', 'round:oval', 'c', '', 10],
    ['apple', 'Яблоко', 'Apple', '#c8322b', '#f3e3b0', 'round:leaf', 'c', '', 8], ['banana', 'Банан', 'Banana', '#f2d04a', '#f7ecc0', 'long:curve', 'c', '', 7],
    ['strawberry', 'Клубника', 'Strawberry', '#d8303a', '#f07a7a', 'berry', 'ct', '', 14], ['eggplant', 'Баклажан', 'Eggplant', '#5a2a5a', '#efe2b8', 'long:fat', 'c', '', 12],
    ['zucchini', 'Кабачок', 'Zucchini', '#3f7a34', '#e8f0b8', 'long', 'c', '', 9], ['avocado', 'Авокадо', 'Avocado', '#3a4a22', '#c9dc7a', 'round:pear', 'c', '', 20],
    ['chili', 'Чили', 'Chili', '#c8201b', '#e8604a', 'long:thin', 'c', '', 6], ['ginger', 'Имбирь', 'Ginger', '#c9a46a', '#f3e0a0', 'ginger', 'c', '', 7],
    ['corn', 'Кукуруза', 'Corn', '#f2c42e', '#f7d860', 'corn', 'c', '', 9], ['greenonion', 'Зелёный лук', 'Spring onion', '#5a9a3a', '#b8e08a', 'long:thin', 'c', '', 5],
    ['chicken', 'Курица', 'Chicken', '#f0c8a8', '#f5dcc4', 'fillet', 'c', '', 30], ['beef', 'Говядина', 'Beef', '#a8322b', '#c8504a', 'fillet', 'c', '', 45],
    ['salmon', 'Лосось', 'Salmon', '#f08a5a', '#f5a878', 'fillet:fish', 'c', '', 55], ['shrimp', 'Креветки', 'Shrimp', '#f2906a', '#f7b898', 'shrimp', 'l', 'shrimp', 50],
    ['tofu', 'Тофу', 'Tofu', '#f4efdc', '#fbf8ee', 'block', 'c', '', 15], ['sausage', 'Колбаски', 'Sausages', '#a84a2a', '#d8806a', 'long:sausage', 'c', '', 25],
    ['bread', 'Хлеб', 'Bread', '#c98a45', '#f3dca8', 'bread', 'ct', '', 6], ['cheese', 'Сыр', 'Cheese', '#f2c42e', '#f7d860', 'wedge', 'ct', '', 20],
    ['rice', 'Рис', 'Rice', '#e9e2d0', '#fbf8f1', 'bag', 'l', 'grain', 8], ['pasta', 'Паста', 'Pasta', '#3f6f8f', '#f2d27a', 'pack', 'l', 'strands', 10],
    ['noodles', 'Лапша', 'Noodles', '#d8402b', '#f0dca0', 'pack', 'l', 'strands', 10], ['tortilla', 'Тортилья', 'Tortilla', '#f0d8a0', '#f0d8a0', 'disc', 'lt', 'flat', 8],
    ['beans', 'Фасоль', 'Beans', '#8a2a2a', '#9a3a2a', 'jar', 'l', 'beans', 9], ['chickpeas', 'Нут', 'Chickpeas', '#d9b878', '#e0c080', 'bag', 'lm', 'beans', 9],
    ['lentils', 'Чечевица', 'Lentils', '#c9783a', '#d8803a', 'bag', 'l', 'grain', 8], ['sugar', 'Сахар', 'Sugar', '#f7f3ea', '#ffffff', 'pack', 'lm', 'powder', 4],
    ['cocoa', 'Какао', 'Cocoa', '#6a3a1a', '#6a3a1a', 'pack', 'lmt', 'powder', 12], ['butter', 'Масло', 'Butter', '#f7e08a', '#f7e08a', 'butter', 'lmt', 'cubes', 14],
    ['cream', 'Сливки', 'Cream', '#f7f3ea', '#fffaf0', 'carton', 'lm', 'sauce', 12], ['parmesan', 'Пармезан', 'Parmesan', '#f7e8b0', '#f7e8b0', 'pack', 'lt', 'powder', 18],
    ['soy', 'Соевый соус', 'Soy sauce', '#3a1a0a', '#4a2a12', 'bottle', 'lt', 'sauce', 8], ['coconut', 'Кокосовое молоко', 'Coconut milk', '#f7f3ea', '#fbf8f1', 'can', 'l', 'sauce', 15],
    ['curry', 'Карри', 'Curry paste', '#e8902b', '#e8902b', 'jar', 'l', 'sauce', 12], ['tomatosauce', 'Томатный соус', 'Tomato sauce', '#c8201b', '#c8302b', 'jar', 'lt', 'sauce', 8],
    ['honey', 'Мёд', 'Honey', '#e8a02b', '#f2b84a', 'jar', 'lt', 'sauce', 15], ['chocolate', 'Шоколад', 'Chocolate', '#5a2a1a', '#6a3a22', 'bar', 'lmt', 'chips', 18],
    ['coffee', 'Кофе', 'Coffee', '#4a2a1a', '#4a2a1a', 'bag', 'l', 'sauce', 20], ['tea', 'Чай', 'Tea', '#3f7a34', '#a8642a', 'pack', 'l', 'sauce', 10],
    ['water', 'Вода', 'Water', '#bcdce8', '#cfe8f0', 'bottle', 'lm', 'sauce', 1], ['yogurt', 'Йогурт', 'Yogurt', '#f7f3ea', '#fffaf0', 'cup', 'lmt', 'dollop', 10],
    ['berries', 'Ягоды', 'Berries', '#3a3a8a', '#5a4aa8', 'cluster', 'ltg', 'berries', 16], ['nuts', 'Орехи', 'Nuts', '#a8743a', '#c8944a', 'cluster', 'ltg', 'nuts', 14],
    ['basil', 'Базилик', 'Basil', '#3f8a34', '#3f8a34', 'herb', 'ltg', 'leaves', 6], ['parsley', 'Петрушка', 'Parsley', '#4a9a3a', '#4a9a3a', 'herb', 'ltg', 'leaves', 5],
    ['mint', 'Мята', 'Mint', '#5aaa5a', '#5aaa5a', 'herb', 'ltg', 'leaves', 6], ['sesame', 'Кунжут', 'Sesame', '#f0e0b0', '#f6ead0', 'jar', 'ltg', 'seeds', 8],
    ['cinnamon', 'Корица', 'Cinnamon', '#8a4a2a', '#9a5a32', 'jar', 'ltg', 'powder', 10], ['whip', 'Взбитые сливки', 'Whipped cream', '#f7f3ea', '#fffdf6', 'can', 'lt', 'dollop', 14],
    ['dough', 'Тесто', 'Dough', '#f0d8a0', '#f0d8a0', 'ball', 'l', 'flat', 10], ['salsa', 'Сальса', 'Salsa', '#d8402b', '#d8502b', 'jar', 'lt', 'sauce', 10],
    ['syrup', 'Кленовый сироп', 'Maple syrup', '#a8582a', '#b8682a', 'bottle', 'lt', 'sauce', 16], ['icecream', 'Мороженое', 'Ice cream', '#f7e8d0', '#fbf2e2', 'cup', 'lt', 'scoop', 18]
  ];
  for (const [k, ru, en, skin, flesh, shape, fl, ins, price] of NEW) {
    INGR[k] = { ru, en, skin, flesh, shape, ins, cut: fl.includes('c'), liquid: fl.includes('l'), top: fl.includes('t'), garnish: fl.includes('g'), mx: fl.includes('m') };
    PRICE[k] = price; INGR_KEYS.push(k);
  }
  for (const k of ['egg', 'milk', 'flour', 'tvorog']) INGR[k].mx = true;

  /* ---------- рисунки новых продуктов (гуашь, как остальное) ---------- */
  const _dw = drawWhole;
  drawWhole = function (c, k, s = 1) {
    const I = INGR[k]; if (!I.shape) return _dw(c, k, s);
    c.save(); c.scale(s, s); const [sh, v] = I.shape.split(':'), sd = 700 + k.length * 13 + k.charCodeAt(0), lw = PAL.lw;
    const label = (y, col = PAL.paperInk, size = 15) => txt(c, T(I.ru, I.en).split(' ')[0].slice(0, 8).toUpperCase(), 0, y, size, col, 'center');
    switch (sh) {
      case 'round': {
        const rx = v === 'oval' ? 50 : v === 'pear' ? 40 : 44, ry = v === 'oval' ? 36 : v === 'pear' ? 50 : 42;
        body(c, blob(0, 4, rx, ry, .07, sd, 24, v === 'oval' ? .2 : 0), I.skin, { seed: sd, f: .1 });
        if (v === 'oval') { body(c, blob(rx - 4, -6, 7, 6, .1, sd + 1, 10), mix(I.skin, -.2), { cast: false, lw: 2, hl: false }); }
        if (v === 'stem') { body(c, rrect(-6, -50, 12, 18, 4, 1, sd + 2), PAL.leaf, { cast: false, lw: 2.5, hl: false }); c.strokeStyle = mix(I.skin, -.3); c.lineWidth = 3; c.beginPath(); c.moveTo(-14, -30); c.quadraticCurveTo(-20, 4, -12, 38); c.moveTo(14, -30); c.quadraticCurveTo(20, 4, 12, 38); c.stroke(); }
        if (v === 'leaf') { c.strokeStyle = PAL.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -36); c.lineTo(4, -54); c.stroke(); body(c, blob(18, -48, 16, 8, .1, sd + 3, 12, -.4), PAL.leaf, { cast: false, lw: 2, hl: false }); }
        if (v === 'pear') { body(c, blob(0, 12, 22, 24, .05, sd + 4, 14), '#8a5a30', { cast: false, lw: 2, hl: false }); }
        break; }
      case 'garlic': body(c, blob(0, 8, 42, 38, .05, sd, 24), I.skin, { seed: sd, f: .1, tex: () => { c.strokeStyle = mix(I.skin, -.2); c.lineWidth = 2; for (const x of [-20, -7, 7, 20]) { c.beginPath(); c.moveTo(x * .4, -28); c.quadraticCurveTo(x * 1.4, 8, x * .7, 44); c.stroke(); } } }); body(c, blob(0, -36, 9, 14, .1, sd + 1, 10), I.skin, { cast: false, lw: 2.5, hl: false }); break;
      case 'long': {
        const L = v === 'thin' ? 64 : v === 'fat' ? 58 : 66, Wd = v === 'thin' ? 11 : v === 'fat' ? 30 : v === 'sausage' ? 16 : 20, rot = v === 'curve' ? -.35 : -.12;
        if (v === 'curve') { const p = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = Math.PI * (.15 + t * .7); p.push([Math.cos(a) * 70 * -1, -Math.sin(a) * 40 + 30]); } for (let i = 12; i >= 0; i--) { const t = i / 12, a = Math.PI * (.15 + t * .7); p.push([Math.cos(a) * 58 * -1, -Math.sin(a) * 22 + 30]); } body(c, p, I.skin, { seed: sd, f: .1 }); c.fillStyle = '#5a3a1a'; c.beginPath(); c.arc(-60, 12, 5, 0, TAU); c.fill(); }
        else if (v === 'sausage') { for (const [y, r2] of [[-14, -.1], [14, .08]]) body(c, blob(0, y, 56, 14, .05, sd + y, 20, r2), I.skin, { seed: sd, f: .12 }); }
        else { body(c, blob(0, 0, L, Wd, .06, sd, 24, rot), I.skin, { seed: sd, f: .12 }); if (v === 'fat' || !v) body(c, blob(-L + 6, -2 + (v === 'fat' ? 4 : 6), 12, 10, .2, sd + 1, 10, .4), PAL.leaf, { cast: false, lw: 2, hl: false });
          if (v === 'thin' && k === 'greenonion') { c.strokeStyle = '#f3f0d8'; c.lineWidth = 10; c.beginPath(); c.moveTo(40, 4); c.lineTo(62, 0); c.stroke(); } }
        break; }
      case 'ginger': for (const [x, y, a] of [[-24, 4, .3], [10, -6, -.2], [32, 12, .8]]) body(c, blob(x, y, 26, 15, .2, sd + x, 14, a), I.skin, { seed: sd, f: .12 }); break;
      case 'corn': body(c, blob(0, 0, 62, 22, .04, sd, 24, -.15), I.skin, { seed: sd, f: .05, tex: b => { c.fillStyle = mix(I.skin, .3); for (let x = b.x + 8; x < b.x + b.w - 6; x += 11) for (let y = b.y + 6; y < b.y + b.h - 4; y += 10) { c.beginPath(); c.ellipse(x, y, 4, 3.5, 0, 0, TAU); c.fill(); } } }); for (const s2 of [-1, 1]) body(c, blob(-50, s2 * 14, 34, 9, .1, sd + s2, 14, -.15 + s2 * .3), PAL.leaf, { cast: false, lw: 2, hl: false }); break;
      case 'fillet': body(c, blob(0, 0, 58, 36, .14, sd, 22, .15), I.skin, { seed: sd, f: .1, tex: b => { c.strokeStyle = v === 'fish' ? 'rgba(255,245,230,.75)' : 'rgba(255,240,230,.45)'; c.lineWidth = v === 'fish' ? 3 : 4; for (let x = b.x + 12; x < b.x + b.w; x += 16) { c.beginPath(); c.moveTo(x, b.y); c.quadraticCurveTo(x + 10, b.y + b.h / 2, x - 4, b.y + b.h); c.stroke(); } } }); break;
      case 'shrimp': for (const [x, y, a] of [[-18, 4, 0], [20, -6, .6]]) { c.save(); c.translate(x, y); c.rotate(a); const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI * 1.2; p.push([Math.cos(t) * 26, Math.sin(t) * 24]); } for (let i = 10; i >= 0; i--) { const t = i / 10 * Math.PI * 1.2; p.push([Math.cos(t) * 12, Math.sin(t) * 10]); } body(c, p, I.skin, { seed: sd + x, f: .1, lw: 2.5 }); c.restore(); } break;
      case 'block': body(c, rrect(-42, -32, 84, 64, 6, 1, sd), I.skin, { seed: sd, f: .06, tex: b => { c.fillStyle = 'rgba(160,140,100,.12)'; const r = R(sd); for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(b.x + r() * b.w, b.y + r() * b.h, 2, 0, TAU); c.fill(); } } }); break;
      case 'bread': body(c, blob(0, 2, 58, 34, .05, sd, 24), I.skin, { seed: sd, f: .12, tex: () => { c.strokeStyle = mix(I.skin, .35); c.lineWidth = 4; for (const x of [-26, 0, 26]) { c.beginPath(); c.moveTo(x - 8, -18); c.lineTo(x + 8, 8); c.stroke(); } } }); break;
      case 'wedge': body(c, [[-52, 24], [48, 24], [48, -8], [-40, -30]], I.skin, { seed: sd, f: .06, tex: () => { c.fillStyle = mix(I.skin, -.15); for (const [x, y, r2] of [[-10, 6, 7], [22, 10, 5], [30, -6, 4], [-30, 14, 4]]) { c.beginPath(); c.arc(x, y, r2, 0, TAU); c.fill(); } } }); break;
      case 'bag': body(c, blob(0, 8, 44, 40, .1, sd, 20), I.skin, { seed: sd, f: .08, tex: () => label(16, k === 'coffee' ? '#efdcae' : '#6b4128', 15) }); c.strokeStyle = PAL.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(-16, -32); c.lineTo(16, -32); c.stroke(); break;
      case 'pack': body(c, rrect(-34, -40, 68, 80, 6, 2, sd), I.skin, { seed: sd, f: .06, tex: b => { c.fillStyle = 'rgba(255,250,235,.85)'; c.fillRect(b.x, b.y + 30, b.w, 22); label(b.y + 47, PAL.paperInk, 14); } }); break;
      case 'jar': body(c, rrect(-30, -26, 60, 64, 12, 2, sd), I.flesh, { seed: sd, f: .1, tex: b => { c.fillStyle = 'rgba(255,250,235,.85)'; c.fillRect(b.x, b.y + 22, b.w, 18); label(b.y + 36, PAL.paperInk, 12); } }); body(c, rrect(-26, -42, 52, 18, 5, 1, sd + 1), '#8a5a30', { cast: false, lw: 2.5, hl: false }); break;
      case 'bottle': body(c, rrect(-20, -18, 40, 66, 10, 2, sd), I.skin, { seed: sd, f: .1, tex: b => { c.fillStyle = 'rgba(255,250,235,.85)'; c.fillRect(b.x, b.y + 22, b.w, 16); } }); body(c, rrect(-8, -44, 16, 28, 4, 1, sd + 1), I.skin, { cast: false, lw: 2.5, hl: false }); body(c, rrect(-9, -52, 18, 10, 3, 1, sd + 2), '#d8402b', { cast: false, lw: 2, hl: false }); break;
      case 'carton': body(c, [[-26, -20], [0, -46], [26, -20], [26, 44], [-26, 44]], '#f7f3ea', { seed: sd, f: .08, tex: b => { c.fillStyle = '#e0a83a'; c.fillRect(b.x, b.y + 50, b.w, 18); } }); break;
      case 'can': body(c, rrect(-28, -34, 56, 74, 8, 1, sd), '#c8ccd0', { seed: sd, f: .1, tex: b => { c.fillStyle = I.skin === '#f7f3ea' ? '#3f6f8f' : I.skin; c.fillRect(b.x, b.y + 18, b.w, 34); txt(c, k === 'whip' ? '✿' : '◐', 0, b.y + 44, 18, '#fffaf0', 'center'); } }); break;
      case 'cup': body(c, [[-34, -22], [34, -22], [26, 34], [-26, 34]], '#f7f3ea', { seed: sd, f: .08, tex: b => { c.fillStyle = k === 'icecream' ? '#e88aa8' : '#3f6f8f'; c.fillRect(b.x, b.y + 18, b.w, 16); } }); body(c, blob(0, -26, 36, 8, .04, sd + 1, 18), k === 'icecream' ? '#e88aa8' : '#3f6f8f', { cast: false, lw: 2.5, hl: false }); break;
      case 'butter': body(c, rrect(-44, -22, 88, 44, 6, 1, sd), '#f2e6c8', { seed: sd, f: .06, tex: b => { c.fillStyle = '#3f6f8f'; c.fillRect(b.x, b.y + b.h - 14, b.w, 14); } }); body(c, rrect(-30, -40, 60, 26, 5, 1, sd + 1), I.skin, { cast: false, lw: 2.5, f: .1 }); break;
      case 'bar': body(c, rrect(-46, -28, 92, 56, 4, 1, sd), I.skin, { seed: sd, f: .08, tex: b => { c.strokeStyle = mix(I.skin, -.3); c.lineWidth = 3; for (let x = b.x + 23; x < b.x + b.w - 4; x += 23) { c.beginPath(); c.moveTo(x, b.y); c.lineTo(x, b.y + b.h); c.stroke(); } c.beginPath(); c.moveTo(b.x, b.y + b.h / 2); c.lineTo(b.x + b.w, b.y + b.h / 2); c.stroke(); } }); body(c, [[-46, -28], [10, -28], [-10, 28], [-46, 28]], '#c8322b', { cast: false, lw: 2.5, hl: false }); break;
      case 'disc': for (let i = 0; i < 3; i++) body(c, blob(0, 10 - i * 8, 56, 26, .05, sd + i, 24), I.skin, { cast: i === 0, seed: sd + i, f: .14, lw: 2.5, tex: () => { c.fillStyle = 'rgba(150,90,30,.35)'; const r = R(sd + i); for (let q = 0; q < 8; q++) { c.beginPath(); c.arc((r() - .5) * 90, (r() - .5) * 30 - i * 8, 3, 0, TAU); c.fill(); } } }); break;
      case 'ball': body(c, blob(0, 6, 50, 40, .08, sd, 24), I.skin, { seed: sd, f: .1 }); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-14, -10, 4, 0, TAU); c.arc(10, -16, 3, 0, TAU); c.fill(); break;
      case 'berry': for (const [x, y, sc] of [[-20, 8, 1], [18, -2, .9]]) { c.save(); c.translate(x, y); c.scale(sc, sc); body(c, [[-22, -16], [22, -16], [16, 6], [0, 28], [-16, 6]], I.skin, { seed: sd + x, f: .12, tex: b => { c.fillStyle = '#f3d27a'; const r = R(sd); for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(b.x + 6 + r() * (b.w - 12), b.y + 6 + r() * (b.h - 16), 1.6, 2.4, 0, 0, TAU); c.fill(); } } }); body(c, blob(0, -18, 16, 6, .3, sd + 9, 10), PAL.leaf, { cast: false, lw: 2, hl: false }); c.restore(); } break;
      case 'cluster': { const r = R(sd); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 34; body(c, blob(Math.cos(a) * d, Math.sin(a) * d * .7, k === 'nuts' ? 15 : 12, k === 'nuts' ? 11 : 12, .1, sd + i, 12, r() * 3), mix(I.skin, (r() - .5) * .2), { cast: i < 3, seed: sd + i, f: .15, lw: 2 }); } break; }
      case 'herb': c.strokeStyle = '#3f6a2a'; c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 3, 44); c.lineTo(i * 12, -14); c.stroke(); } for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3; body(c, blob(Math.cos(a) * 30, -10 + Math.sin(a) * 30, k === 'parsley' ? 13 : 16, k === 'parsley' ? 11 : 10, k === 'parsley' ? .45 : .15, sd + i, 12, a), mix(I.skin, (i % 3 - 1) * .08), { cast: i === 4, seed: sd + i, lw: 2, hl: false }); } body(c, rrect(-10, 22, 20, 8, 3, 1, sd + 20), '#c8322b', { cast: false, lw: 2, hl: false }); break;
    }
    c.restore();
  };
  const _di = drawIn;
  drawIn = function (c, it) {
    const I = INGR[it.k];
    if (it.k === 'mix' && (it.of?.cocoa || it.of?.chocolate)) { body(c, blob(0, 0, 70, 64, it.mixed ? .04 : .2, 314, 30), '#6a3a22', { cast: false, seed: 314, f: .06, lw: 3 }); return; }
    if (it.k === 'mix' && (it.of?.chickpeas)) { for (let i = 0; i < 5; i++) body(c, blob(-40 + i * 20, (i % 2) * 18 - 6, 16, 14, it.mixed ? .05 : .3, 315 + i, 12), '#c8a060', { k: .3, seed: 315 + i, f: .15, lw: 2.5 }); return; }
    if (!I || !I.ins || it.cut > 0) return _di(c, it);
    const r = R(900 + it.k.length * 7), col = I.flesh;
    switch (I.ins) {
      case 'grain': for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 50; c.fillStyle = mix(col, (r() - .5) * .15); c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d * .85, 4.5, 2.6, r() * 3, 0, TAU); c.fill(); } c.strokeStyle = 'rgba(33,22,15,.25)'; c.lineWidth = 1; break;
      case 'beans': for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 46; body(c, blob(Math.cos(a) * d, Math.sin(a) * d * .85, 8, 6, .1, 910 + i, 10, r() * 3), mix(col, (r() - .5) * .15), { cast: false, lw: 1.5, hl: false }); } break;
      case 'strands': c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const y0 = (r() - .5) * 70; c.strokeStyle = PAL.ink; c.lineWidth = 7.5; c.beginPath(); c.moveTo(-60, y0); c.bezierCurveTo(-20, y0 - 30 * r(), 20, y0 + 30 * r(), 60, y0 + (r() - .5) * 20); c.stroke(); c.strokeStyle = mix(col, (r() - .5) * .1); c.lineWidth = 4.5; c.stroke(); } break;
      case 'sauce': body(c, blob(0, 0, 56, 48, .12, 920, 24), col, { cast: false, seed: 920, f: .1, lw: 2.5 }); break;
      case 'powder': body(c, blob(0, 0, 34, 26, .25, 921, 18), col, { cast: false, seed: 921, lw: 1.5, hl: false }); break;
      case 'flat': body(c, blob(0, 0, 70, 64, .05, 922, 28), col, { cast: false, seed: 922, f: .14, lw: 3, tex: () => { c.fillStyle = 'rgba(160,100,40,.3)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc((r() - .5) * 110, (r() - .5) * 100, 3 + r() * 3, 0, TAU); c.fill(); } } }); break;
      case 'cubes': for (let i = 0; i < 3; i++) body(c, rrect(-26 + i * 18, -10 + (i % 2) * 12, 18, 16, 3, 1, 923 + i), col, { cast: false, lw: 2, hl: false }); break;
      case 'chips': for (let i = 0; i < 10; i++) body(c, rrect((r() - .5) * 80, (r() - .5) * 60, 14, 12, 2, 1, 924 + i), col, { cast: false, lw: 1.5, hl: false }); break;
      case 'dollop': for (const [x, y, s2] of [[0, 4, 1], [-4, -10, .75], [2, -22, .5]]) body(c, blob(x, y, 30 * s2, 22 * s2, .1, 925 + y, 16), col, { cast: y === 4, seed: 925, lw: 2.5, f: .12 }); break;
      case 'scoop': for (const [x, y] of [[-16, 6], [16, 4], [0, -14]]) body(c, blob(x, y, 24, 22, .12, 926 + x, 16), x < 0 ? '#fbf2e2' : x > 0 ? '#e88aa8' : '#8a5a3a', { k: .3, seed: 926, lw: 2.5, f: .12 }); break;
      case 'shrimp': for (let i = 0; i < 5; i++) { c.save(); c.translate(-40 + (i % 3) * 38, -14 + (i / 3 | 0) * 30); c.scale(.6, .6); _dwShrimp(c); c.restore(); } break;
      case 'berries': for (let i = 0; i < 9; i++) body(c, blob((r() - .5) * 56, (r() - .5) * 40, 9, 9, .1, 930 + i, 10), mix(col, (r() - .5) * .3), { cast: false, lw: 1.5, f: .2 }); break;
      case 'nuts': for (let i = 0; i < 8; i++) body(c, blob((r() - .5) * 56, (r() - .5) * 40, 9, 7, .2, 940 + i, 10, r() * 3), mix(col, (r() - .5) * .2), { cast: false, lw: 1.5, hl: false }); break;
      case 'leaves': for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; body(c, blob(Math.cos(a) * 16, Math.sin(a) * 12, it.k === 'parsley' ? 10 : 13, 7, it.k === 'parsley' ? .4 : .15, 950 + i, 10, a), mix(col, (i % 2) * .1), { cast: false, lw: 1.5, hl: false }); } break;
      case 'seeds': for (let i = 0; i < 40; i++) { c.fillStyle = col; c.beginPath(); c.ellipse((r() - .5) * 60, (r() - .5) * 46, 2.4, 1.4, r() * 3, 0, TAU); c.fill(); } break;
      default: _di(c, it);
    }
  };
  function _dwShrimp(c) { const s = INGR.shrimp; const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI * 1.2; p.push([Math.cos(t) * 26, Math.sin(t) * 24]); } for (let i = 10; i >= 0; i--) { const t = i / 10 * Math.PI * 1.2; p.push([Math.cos(t) * 12, Math.sin(t) * 10]); } body(c, p, s.skin, { cast: false, seed: 960, f: .1, lw: 2.5 }); }

  /* ---------- кухни мира и блюда ---------- */
  // блюдо: id|ru|en|цена|соль|части. Часть: pan:/pot:/bowl:/mix:(в миске, потом сковорода)/top:, после @ c варить/жарить, f перевернуть, s помешать
  const CU = {
    it: { ru: 'Италия', en: 'Italy', col: '#3f7a34', price: 900, d: [
      'margherita|Пицца Маргарита|Pizza Margherita|260|1|pan:dough,tomatosauce,cheese2@c;top:basil', 'carbonara|Паста карбонара|Pasta carbonara|240|1|pot:pasta@c;pan:sausage4,egg0,cream@c;top:parmesan',
      'bolognese|Паста болоньезе|Pasta bolognese|250|1|pot:pasta@c;pan:beef4,onion3,tomatosauce@cs;top:parmesan', 'caprese|Капрезе|Caprese salad|190|1|bowl:tomato3,cheese3@s;top:basil',
      'minestrone|Минестроне|Minestrone|200|2|pot:zucchini3,carrot3,beans,tomatosauce,pasta@cs', 'risotto|Ризотто с грибами|Mushroom risotto|260|1|pot:rice,mushroom3,onion3,cream@cs;top:parmesan',
      'bruschetta|Брускетта|Bruschetta|150|1|pan:bread2@cf;bowl:tomato4,garlic4,basil@s', 'frittata|Фриттата|Frittata|170|1|mix:egg,milk+zucchini3@cf;top:parmesan',
      'lasagna|Лазанья|Lasagna|290|1|pot:pasta@c;pan:beef4,tomatosauce,cheese3@c', 'parmigiana|Пармиджана|Eggplant parmigiana|230|1|pan:eggplant3,tomatosauce,cheese3@cf',
      'pizzafunghi|Пицца с грибами|Mushroom pizza|260|1|pan:dough,tomatosauce,mushroom3,cheese2@c', 'pizzasaus|Пицца с колбасками|Sausage pizza|270|1|pan:dough,tomatosauce,sausage3,cheese2@c',
      'aglio|Спагетти с чесноком и чили|Spaghetti aglio e peperoncino|180|1|pot:pasta@c;pan:garlic5,chili5@c;top:parsley'] },
    jp: { ru: 'Япония', en: 'Japan', col: '#c8322b', price: 1100, d: [
      'ramen|Рамен|Ramen|260|2|pot:noodles,soy,egg0,greenonion3@c', 'teriyaki|Курица терияки|Chicken teriyaki|250|1|pan:chicken4,soy,honey@cf;pot:rice@c;top:sesame',
      'shakedon|Рис с лососем|Salmon rice bowl|260|1|pot:rice@c;pan:salmon3@cf;top:sesame', 'tofusoup|Суп с тофу|Tofu soup|170|2|pot:tofu3,greenonion3,soy,water@c',
      'yakisoba|Якисоба|Yakisoba|220|1|pan:noodles,cabbage3,carrot3,soy@cs', 'tamagoyaki|Тамагояки|Tamagoyaki|150|1|mix:egg,sugar@cf',
      'tempura|Темпура из креветок|Shrimp tempura|280|1|mix:flour,egg,water+shrimp@cf', 'gyudon|Гюдон|Gyudon|260|1|pot:rice@c;pan:beef4,onion3,soy@c;top:sesame',
      'yakitori|Якитори|Yakitori|220|1|pan:chicken4,greenonion3,soy@cf', 'sukiyaki|Сукияки|Sukiyaki|290|1|pot:beef4,tofu3,mushroom3,soy@c',
      'udon|Суп удон|Udon soup|220|2|pot:noodles,mushroom3,soy,greenonion3@c', 'omurice|Омурайсу|Omurice|210|1|pot:rice@c;mix:egg,milk@c;top:tomatosauce',
      'tofusalad|Салат с тофу|Tofu salad|160|1|bowl:tofu3,cucumber3,soy@s;top:sesame'] },
    mx: { ru: 'Мексика', en: 'Mexico', col: '#e0a83a', price: 1000, d: [
      'tacos|Тако с говядиной|Beef tacos|220|1|pan:beef4,onion3,chili5@c;top:tortilla;top:salsa', 'quesadilla|Кесадилья|Quesadilla|200|1|pan:tortilla,cheese3,chicken4@cf',
      'guac|Гуакамоле|Guacamole|170|1|bowl:avocado5,tomato4,onion4,lime3@s', 'burrito|Буррито|Burrito|240|1|pot:rice@c;pan:beans,beef4,pepper3@c;top:tortilla',
      'chili|Чили кон карне|Chili con carne|250|2|pot:beef4,beans,tomatosauce,chili5,onion3@cs', 'tortsoup|Суп с тортильей|Tortilla soup|200|2|pot:tomatosauce,corn3,chicken4,chili5@c;top:tortilla',
      'fajitas|Фахитас|Fajitas|250|1|pan:chicken4,pepper3,onion3@cs;top:tortilla', 'enchiladas|Энчиладас|Enchiladas|240|1|pan:tortilla,chicken4,tomatosauce,cheese3@c',
      'elote|Элоте|Elote (street corn)|140|1|pan:corn0@cf;top:parmesan', 'mxrice|Рис по-мексикански|Mexican rice|150|1|pot:rice,tomatosauce,corn3,pepper3@c',
      'rancheros|Уэвос ранчерос|Huevos rancheros|190|1|pan:egg0,beans@c;top:tortilla;top:salsa', 'cornsalad|Салат с кукурузой|Corn and bean salad|160|1|bowl:corn3,beans,pepper3,lime3@s',
      'shrimptacos|Тако с креветками|Shrimp tacos|260|1|pan:shrimp,chili5,lime3@c;top:tortilla'] },
    fr: { ru: 'Франция', en: 'France', col: '#3f6f8f', price: 1200, d: [
      'cheeseomelet|Омлет с сыром|Cheese omelette|180|1|mix:egg,milk+cheese3@c', 'croque|Крок-месье|Croque monsieur|200|1|pan:bread2,cheese3,sausage4@cf',
      'ratatouille|Рататуй|Ratatouille|230|1|pan:eggplant3,zucchini3,pepper3,tomato3@cs', 'onionsoup|Луковый суп|French onion soup|210|1|pot:onion5,butter,water@cs;top:parmesan',
      'quiche|Киш с грибами|Mushroom quiche|240|1|mix:flour,egg,cream+mushroom3@c', 'mushsoup|Крем-суп из грибов|Cream of mushroom soup|220|1|pot:mushroom4,cream,onion3@cs',
      'chickencream|Курица в сливках|Chicken in cream sauce|260|1|pan:chicken4,cream,mushroom3@cs', 'bourguignon|Говядина по-бургундски|Beef bourguignon|300|2|pot:beef4,carrot3,onion3,mushroom3@cs',
      'applesalad|Салат с яблоком и сыром|Apple and cheese salad|180|1|bowl:apple4,cheese3,nuts@s', 'crepes|Блинчики-крепы|Crêpes|170|0|mix:flour,milk,egg,sugar@cf;top:honey',
      'dauphinois|Картофель дофинуа|Gratin dauphinois|210|1|pot:potato3,cream,cheese3@c', 'salmonlemon|Лосось с лимоном|Salmon with lemon|290|1|pan:salmon3,lemon3,butter@cf;top:parsley',
      'frtoast|Тосты по-французски|French toast|150|0|mix:egg,milk,sugar+bread2@cf;top:syrup'] },
    in: { ru: 'Индия', en: 'India', col: '#e8792b', price: 1100, d: [
      'chcurry|Курица карри|Chicken curry|250|2|pan:chicken4,curry,coconut,onion3@cs;pot:rice@c', 'dal|Дал|Dal|170|2|pot:lentils,onion3,garlic5,curry@cs',
      'chana|Чана масала|Chana masala|190|2|pot:chickpeas,tomatosauce,onion3,ginger5@cs', 'biryani|Бирьяни|Biryani|270|2|pot:rice,chicken4,onion3,curry@cs',
      'aloo|Картошка с карри|Aloo masala|170|2|pan:potato4,onion3,curry@cs', 'coconutshrimp|Креветки в кокосе|Coconut shrimp curry|290|2|pan:shrimp,coconut,curry,chili5@cs;pot:rice@c',
      'naan|Лепёшка наан|Naan|120|1|mix:flour,yogurt,water@cf;top:butter', 'raita|Райта|Raita|110|1|bowl:cucumber4,yogurt,mint@s',
      'vegcurry|Овощное карри|Vegetable curry|200|2|pot:potato3,carrot3,coconut,curry@cs', 'tikka|Курица тикка|Chicken tikka|260|1|pan:chicken4,yogurt,ginger5,chili5@cf',
      'bharta|Баклажан бхарта|Baingan bharta|190|1|pan:eggplant4,tomato3,onion3,garlic5@cs', 'lemonrice|Лимонный рис|Lemon rice|150|1|pot:rice,lemon3,nuts@c',
      'lentilsoup|Суп из чечевицы|Lentil soup|170|2|pot:lentils,carrot3,tomatosauce,ginger5@cs'] },
    cn: { ru: 'Китай', en: 'China', col: '#b8322b', price: 1100, d: [
      'friedrice|Жареный рис|Fried rice|190|1|pot:rice@c;pan:egg0,greenonion3,carrot3,soy@cs', 'kungpao|Курица гунбао|Kung pao chicken|260|1|pan:chicken4,pepper3,chili5,nuts,soy@cs',
      'beefnoodle|Лапша с говядиной|Beef noodles|250|2|pot:noodles,beef4,soy,greenonion3@c', 'mapo|Мапо тофу|Mapo tofu|210|2|pan:tofu3,beef5,chili5,soy@cs',
      'sweetsour|Кисло-сладкая курица|Sweet and sour chicken|250|1|pan:chicken4,pepper3,honey,tomatosauce@cs', 'tomatoegg|Помидоры с яйцом|Tomato and egg stir-fry|150|1|pan:tomato3,egg0x2,greenonion3@cs',
      'jiaozi|Цзяоцзы|Jiaozi|200|1|pot:pelmeni@c;top:soy', 'pepperbeef|Говядина с перцем|Pepper beef|260|1|pan:beef4,pepper3,onion3,soy@cs',
      'cucsalad|Острый салат из огурцов|Smashed cucumber salad|120|1|bowl:cucumber3,garlic5,soy,chili5@s', 'eggdrop|Суп с яйцом|Egg drop soup|140|1|pot:water,egg0,greenonion3,soy@cs',
      'chowmein|Чоу мейн|Chow mein|220|1|pan:noodles,cabbage3,chicken4,soy@cs', 'garlicshrimp|Креветки с чесноком|Garlic shrimp|280|1|pan:shrimp,garlic5,ginger5@c;pot:rice@c',
      'yuxiang|Баклажаны в соусе|Yu xiang eggplant|200|1|pan:eggplant3,garlic5,soy,honey@cs'] },
    ge: { ru: 'Грузия', en: 'Georgia', col: '#8a2a2a', price: 1000, d: [
      'khachapuri|Хачапури|Khachapuri|240|1|pan:dough,cheese3,egg0@c;top:butter', 'khinkali|Хинкали|Khinkali|230|1|pot:dough,beef5,onion5@c',
      'kharcho|Харчо|Kharcho|240|2|pot:beef4,rice,tomatosauce,garlic5@cs;top:parsley', 'chakhokhbili|Чахохбили|Chakhokhbili|250|2|pan:chicken4,tomato3,onion3,garlic5@cs;top:parsley',
      'lobio|Лобио|Lobio|170|2|pot:beans,onion3,garlic5@cs;top:parsley', 'ajapsandali|Аджапсандали|Ajapsandali|200|1|pan:eggplant3,pepper3,tomato3,onion3@cs;top:basil',
      'mtsvadi|Шашлык|Mtsvadi|290|1|pan:beef3,onion3@cf', 'gesalad|Салат по-грузински|Georgian salad|150|1|bowl:tomato3,cucumber3,onion3,nuts@s',
      'chkmeruli|Чкмерули|Chkmeruli|280|1|pan:chicken4,garlic5,cream@cf', 'nigvziani|Баклажаны с орехами|Eggplant with walnuts|200|1|pan:eggplant3@cf;top:nuts',
      'chashushuli|Чашушули|Chashushuli|260|2|pan:beef4,tomato3,pepper3,chili5@cs', 'mchadi|Мчади|Mchadi (corn cakes)|110|1|mix:flour,water+corn5@cf',
      'chikhirtma|Чихиртма|Chikhirtma|200|1|pot:chicken4,onion3,egg0,water@cs'] },
    us: { ru: 'США', en: 'USA', col: '#2b3a5a', price: 900, d: [
      'burger|Бургер|Burger|260|1|pan:beef5,onion3@cf;top:bread;top:cheese', 'pancakes|Панкейки|Pancakes|170|0|mix:flour,milk,egg,sugar@cf;top:syrup',
      'macncheese|Мак-н-чиз|Mac and cheese|200|1|pot:pasta,cheese3,milk@cs', 'hotdog|Хот-дог|Hot dog|160|1|pan:sausage0@cf;top:bread;top:tomatosauce',
      'sausegg|Колбаски с яичницей|Sausage and eggs|180|1|pan:sausage3,egg0x2@c', 'wings|Куриные крылышки|Chicken wings|240|1|pan:chicken2,honey,chili5@cf',
      'cobb|Салат Кобб|Cobb salad|210|1|bowl:avocado4,tomato3,cheese3,corn3@s', 'chowder|Кукурузный чаудер|Corn chowder|190|1|pot:corn3,potato3,cream,onion3@cs',
      'cheesesteak|Чизстейк|Cheesesteak|270|1|pan:beef5,pepper3,onion3,cheese3@cs;top:bread', 'loadedpotato|Печёная картошка|Loaded potato|160|1|pot:potato0@c;top:cheese;top:smetana',
      'chickenburger|Бургер с курицей|Chicken burger|240|1|pan:chicken4@cf;top:bread;top:salsa', 'grilledcheese|Сэндвич с сыром|Grilled cheese|130|0|pan:bread2,cheese3,butter@cf',
      'denver|Омлет по-денверски|Denver omelette|190|1|mix:egg,milk+pepper3,sausage4@cf'] },
    me: { ru: 'Ближний Восток', en: 'Middle East', col: '#c9783a', price: 1000, d: [
      'hummus|Хумус|Hummus|160|1|bowl:chickpeas,garlic5,lemon3,sesame@s', 'falafel|Фалафель|Falafel|190|1|mix:chickpeas,flour+garlic5@cf;top:yogurt',
      'shakshuka|Шакшука|Shakshuka|190|1|pan:tomatosauce,pepper3,onion3,egg0x2@c;top:parsley', 'tabbouleh|Табуле|Tabbouleh|160|1|bowl:tomato4,cucumber4,parsley,lemon3@s',
      'kebab|Кебаб|Kebab|270|1|pan:beef5,onion3@cf;top:tortilla;top:yogurt', 'plov|Плов|Plov|250|2|pot:rice,beef4,carrot4,onion3@cs',
      'mercimek|Мерджимек|Mercimek soup|170|2|pot:lentils,carrot3,onion3,lemon3@cs', 'babaganoush|Баба гануш|Baba ganoush|170|1|pan:eggplant0@cf;top:sesame;top:yogurt',
      'shawarma|Шаурма|Shawarma|230|1|pan:chicken4,onion3,yogurt@c;top:tortilla', 'fattoush|Фаттуш|Fattoush|150|1|bowl:tomato3,cucumber3,greenonion3,lemon3@s',
      'lemonchicken|Курица с лимоном|Lemon chicken|240|1|pan:chicken4,lemon3,garlic5@cf;top:parsley', 'menemen|Менемен|Menemen|170|1|pan:tomato3,pepper3,egg0x2@cs',
      'kofta|Кюфта|Kofta|240|1|pan:beef5,onion5,parsley@cf;top:yogurt'] },
    ds: { ru: 'Десерты', en: 'Desserts', col: '#e88aa8', price: 800, d: [
      'tiramisu|Тирамису|Tiramisu|240|0|bowl:cream,coffee,cocoa,sugar@s', 'chocake|Шоколадный торт|Chocolate cake|260|0|mix:flour,sugar,egg,cocoa@c;top:whip',
      'applepie|Яблочный пирог|Apple pie|230|0|mix:flour,butter,sugar+apple4@c;top:cinnamon', 'brulee|Крем-брюле|Crème brûlée|250|0|mix:cream,egg,sugar@c',
      'bananas|Карамельные бананы|Caramel bananas|170|0|pan:banana3,butter,sugar@c;top:icecream', 'strawcream|Клубника со сливками|Strawberries and cream|180|0|bowl:strawberry3,sugar@s;top:whip',
      'fruitsalad|Фруктовый салат|Fruit salad|160|0|bowl:apple4,banana3,strawberry3@s;top:yogurt', 'brownie|Брауни|Brownie|220|0|mix:chocolate,butter,sugar,egg@c;top:icecream',
      'ricepudding|Рисовый пудинг|Rice pudding|150|0|pot:rice,milk,sugar@cs;top:cinnamon', 'baklava|Пахлава|Baklava|240|0|mix:flour,butter+nuts@c;top:honey',
      'berrycrepes|Блинчики с ягодами|Berry crêpes|190|0|mix:flour,milk,egg@cf;top:berries', 'chocstraw|Клубника в шоколаде|Chocolate strawberries|200|0|pot:chocolate,cream@cs;top:strawberry',
      'cheesecake|Чизкейк|Cheesecake|260|0|mix:tvorog,sugar,egg,cream@c;top:berries', 'icehoney|Мороженое с мёдом и орехами|Ice cream with honey and nuts|160|0|top:icecream;top:honey;top:nuts',
      'bakedapple|Печёные яблоки|Baked apples|170|0|pan:apple0,honey@c;top:cinnamon'] },
    cf: { ru: 'Кофейня', en: 'Coffee bar', col: '#6b4128', price: 500, d: [
      'cappuccino|Капучино|Cappuccino|140|0|pot:coffee,milk@cs;top:cocoa', 'latte|Латте|Latte|140|0|pot:coffee,milk0x2@cs', 'americano|Американо|Americano|100|0|pot:coffee,water@c',
      'mocha|Мокко|Mocha|160|0|pot:coffee,milk,chocolate@cs;top:whip', 'raf|Раф|Raf coffee|160|0|pot:coffee,cream,sugar@cs', 'cocoa|Какао|Hot cocoa|120|0|pot:milk,cocoa,sugar@cs;top:whip',
      'lemontea|Чай с лимоном|Tea with lemon|90|0|pot:tea,water,lemon3@c', 'gingertea|Имбирный чай|Ginger tea|100|0|pot:tea,water,ginger5,honey@c',
      'chai|Масала-чай|Masala chai|130|0|pot:tea,milk,ginger5,sugar@cs;top:cinnamon', 'lemonade|Лимонад|Lemonade|110|0|bowl:lemon4,sugar,water,mint@s',
      'lassi|Банановый ласси|Banana lassi|140|0|bowl:banana4,yogurt,honey@s', 'smoothie|Клубничный смузи|Strawberry smoothie|150|0|bowl:strawberry4,banana3,milk@s',
      'glace|Кофе-глясе|Iced coffee glacé|160|0|pot:coffee,water@c;top:icecream', 'hotchoc|Горячий шоколад|Hot chocolate|150|0|pot:chocolate,milk,cream@cs',
      'minttea|Мятный чай|Mint tea|90|0|pot:tea,water,mint@c'] }
  };
  const item = s => { const m = s.match(/^([a-z]+)(\d*)(?:x(\d))?$/); return [m[1], +(m[2] || 0), +(m[3] || 1)]; };
  function parse(line, cu) {
    const [id, ru, en, price, salt, spec] = line.split('|');
    const parts = spec.split(';').map(ps => {
      const [head, fl = ''] = ps.split('@'), [src, list] = head.split(':'), p = {};
      if (src === 'mix') { const [mx, extra] = list.split('+'); p.src = 'pan'; p.mix = mx.split(','); if (extra) p.need = extra.split(',').map(item); }
      else { p.src = src; p.need = list.split(',').map(item); }
      if (fl.includes('c')) p.cook = p.src === 'pot' ? [.8, 2.2] : [.8, 1.4]; if (fl.includes('f')) p.flip = true; if (fl.includes('s')) p.stir = true;
      return p;
    });
    return { id, ru, en, price: +price, salt: +salt, day: 9999, cu, parts };
  }
  for (const [cu, c] of Object.entries(CU)) { c.r = c.d.map(l => parse(l, cu)); for (const r of c.r) { if (RBY[r.id]) console.warn('dup', r.id); RECIPES.push(r); RBY[r.id] = r; } }
  const owned = () => st().cu || (st().cu = {});
  function applyUnlocks() { for (const [cu, c] of Object.entries(CU)) for (const r of c.r) r.day = owned()[cu] ? 0 : 9999; }
  const openKeys = () => { const s = new Set(); for (const r of RECIPES) if (r.day <= st().day) for (const p of r.parts) { (p.need || []).forEach(n => s.add(n[0])); (p.mix || []).forEach(k => s.add(k)); } return [...s]; };

  /* ---------- холодильник подстраивается под заказы ---------- */
  const BASE = PANTRY.slice();
  function refreshPantry() {
    if (st().tut < TUT.length || (!Object.keys(owned()).length && !Object.keys(st().stn?.own || {}).length)) { if (PANTRY.join() !== BASE.join()) { PANTRY.splice(0, PANTRY.length, ...BASE); drawCrates(); CAFE.refreshBadges(); } return; }
    const want = [];
    for (const o of G.orders.slice(0, 3)) for (const p of o.r.parts) for (const k of [...(p.need || []).map(n => n[0]), ...(p.mix || [])]) if (!want.includes(k)) want.push(k);
    const next = want.slice(0, 15); for (const k of [...PANTRY, ...BASE]) { if (next.length >= 15) break; if (!next.includes(k)) next.push(k); }
    // те же продукты остаются на своих местах, чтобы рука помнила
    const placed = PANTRY.map(k => next.includes(k) ? k : null), rest = next.filter(k => !placed.includes(k));
    for (let i = 0; i < placed.length; i++) if (!placed[i]) placed[i] = rest.shift();
    if (placed.join() === PANTRY.join()) return;
    PANTRY.splice(0, PANTRY.length, ...placed); for (const k of PANTRY) if (!st().stock[k]) st().stock[k] = [];
    drawCrates(); CAFE.refreshBadges();
  }
  const _rt = refreshTickets; refreshTickets = function () { _rt(); refreshPantry(); };

  /* ---------- подсказки рецепта: названия любых продуктов ---------- */
  const _steps = steps;
  steps = function (r) {
    if (!r.cu) return _steps(r);
    const s = [], acc = k => (NAME_ACC[k] || NAME(k).toLowerCase());
    for (const p of r.parts) {
      if (p.src === 'top') { s.push(T('Сверху на тарелку: ', 'Top the plate with ') + NAME(p.need[0][0]).toLowerCase()); continue; }
      if (p.mix) { s.push(T('В миску: ', 'Into the bowl: ') + p.mix.map(NAME).join(', ').toLowerCase()); s.push(T('Взбить венчиком, вылить в сковороду', 'Whisk, pour into the pan')); }
      for (const [k, cut] of (p.need || [])) if (cut) s.push(T(`Нарезать ${acc(k)}: ${cut} раз${cut > 1 && cut < 5 ? 'а' : ''}`, `Slice the ${INGR[k].en.toLowerCase()} ${cut} times`));
      const raw = (p.need || []).filter(n => !n[1]); const many = (p.need || []).filter(n => n[2] > 1);
      if (p.need && !p.mix) s.push(T('Всё в ' + SRC[p.src][0], 'Everything into ' + SRC[p.src][1]) + (raw.length ? T(' (', ' (') + raw.map(n => NAME(n[0]).toLowerCase() + (n[2] > 1 ? ' ×' + n[2] : '')).join(', ') + ')' : ''));
      else if (p.need) s.push(T('Нарезанное тоже в сковороду', 'Add the chopped food to the pan'));
      if (p.cook) s.push(p.src === 'pot' ? T('Варить до готовности', 'Boil until done') : T('Жарить до золотистого', 'Fry until golden'));
      if (p.flip) s.push(T('Перевернуть лопаткой', 'Flip with the spatula'));
      if (p.stir) s.push(T('Помешать ложкой', 'Stir with the spoon'));
      void many;
    }
    s.push(r.salt ? T(`Посолить: ${r.salt} щепот${r.salt > 1 ? 'ки' : 'ка'}`, `Salt: ${r.salt} pinch${r.salt > 1 ? 'es' : ''}`) : T('Не солить', 'No salt'));
    s.push(T('На тарелку и в звонок', 'Plate it and ring the bell'));
    return s;
  };

  /* ---------- красивая подача: зелень и ягоды сверху ---------- */
  HOOK.judge.push((score, r, plate, notes) => {
    const want = new Set(r.parts.filter(p => p.src === 'top').map(p => p.need[0][0]));
    const g = plate.parts.filter(pp => pp.src === 'top' && INGR[pp.items[0]?.k]?.garnish && !want.has(pp.items[0].k)).length;
    if (g) { score += 10 * g; if (g <= 2 && score >= 60) { score += 6; notes.push(T('красивая подача', 'beautiful plating')); EV('plating'); } }
    return score;
  });

  /* ---------- фото блюда (F) ---------- */
  async function photo() {
    const hud = document.getElementById('hud'); hud.style.visibility = 'hidden'; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      const url = await app.renderer.extract.base64({ target: app.stage, frame: new PIXI.Rectangle(0, 0, app.screen.width, app.screen.height) });
      const a = document.createElement('a'); st().photos = (st().photos || 0) + 1; a.download = `CookingMiron1126-${st().photos}.png`; a.href = url; a.click();
      SND.pop?.(); EV('photo'); if (typeof KITCHEN !== 'undefined') KITCHEN.addPhoto(url, G.orders[0]?.r);
      const fl = document.createElement('div'); fl.className = 'flash'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 500);
    } finally { hud.style.visibility = ''; }
    UI.toast(T('Фото сохранено', 'Photo saved'));
  }

  /* ---------- окно «Кухни мира» (G) ---------- */
  function cover(cu) {
    const c0 = CU[cu], cv = document.createElement('canvas'); cv.width = 200; cv.height = 150; const c = cv.getContext('2d'); c.translate(100, 75);
    body(c, rrect(-80, -62, 160, 124, 8, 2, 980 + cu.charCodeAt(0)), c0.col, { k: .3, f: .1 });
    c.fillStyle = 'rgba(255,250,235,.9)'; c.fillRect(-80, 14, 160, 30); c.save(); c.scale(.55, .55); c.translate(0, -50);
    const show = c0.r[0].parts.flatMap(p => (p.need || []).map(n => n[0]).concat(p.mix || [])).filter(k => INGR[k]).slice(0, 3);
    show.forEach((k, i) => { c.save(); c.translate((i - (show.length - 1) / 2) * 90, 0); drawWhole(c, k, .8); c.restore(); }); c.restore();
    txt(c, T(c0.ru, c0.en), 0, 36, 20, PAL.paperInk, 'center');
    return cv.toDataURL();
  }
  const covers = {};
  function panel() {
    const o = UI.overlayEl('world'); G.paused = true; const s = st(), own = owned();
    o.innerHTML = `<div class="card set-card wide book"><h2>${T('Кухни мира', 'World kitchens')}</h2><p class="sub">${T('Купи книгу рецептов, и гости начнут заказывать блюда этой кухни. Холодильник сам подставит нужные продукты.', 'Buy a cookbook and guests will start ordering its dishes. The fridge will stock the right food by itself.')} ${T('В кассе', 'In the till')}: <b>${s.money} ₽</b></p>
      <div class="decor world">${Object.entries(CU).map(([k, c]) => { covers[k] = covers[k] || cover(k); const has = own[k]; return `<button class="dc" data-cu="${k}" aria-pressed="${!!has}"><img src="${covers[k]}" alt="" width="150" height="112"><span>${T(c.ru, c.en)}: ${c.r.length} ${T('блюд', 'dishes')}</span><small>${has ? T('открыта', 'open') : c.price + ' ₽'}</small></button>`; }).join('')}</div>
      <p class="sub">${T('Фото блюда: клавиша F. Зелень, ягоды и орехи сверху дают «красивую подачу».', 'Dish photo: F key. Herbs, berries and nuts on top give “beautiful plating”.')}</p><div class="row"></div></div>`;
    o.querySelectorAll('[data-cu]').forEach(b => b.onclick = () => {
      const k = b.dataset.cu, c = CU[k]; if (own[k]) return;
      if (s.money < c.price) return UI.toast(T('Не хватает денег', 'Not enough money'));
      s.money -= c.price; own[k] = s.day; applyUnlocks(); CAFE.ensure?.();
      for (const r of c.r) { if (!s.menu[r.id]) s.menu[r.id] = { on: true, price: r.price }; for (const p of r.parts) for (const n of [...(p.need || []).map(x => x[0]), ...(p.mix || [])]) if (!CAFE.count(n)) CAFE.addStock(n, 6); }
      SND.coin(); save(); PROG.check(); UI.toast(T('Новая кухня: ', 'New cuisine: ') + T(c.ru, c.en)); panel();
    });
    o.querySelector('.row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { o.remove(); G.paused = false; }, 'big'));
  }
  HOOK.key.push(e => { if (G.paused) return false; if (e.code === 'KeyG') { panel(); return true; } if (e.code === 'KeyF') { photo(); return true; } return false; });
  HOOK.start.push(() => { applyUnlocks(); refreshPantry(); });

  /* ---------- достижения кухонь ---------- */
  for (const [k, c] of Object.entries(CU)) {
    PROG.A.push({ id: 'cu_' + k, ru: 'Открыть: ' + c.ru, en: 'Open: ' + c.en, test: s => !!(s.cu || {})[k] });
    PROG.A.push({ id: 'cum_' + k, ru: 'Мастер: ' + c.ru, en: 'Master: ' + c.en, test: s => c.r.filter(r => (s.best || {})[r.id] >= 3).length >= 5 });
  }
  PROG.A.push({ id: 'allcu', ru: 'Вокруг света', en: 'Around the world', test: s => Object.keys(s.cu || {}).length >= Object.keys(CU).length });
  PROG.A.push({ id: 'plating10', ru: 'Красивая подача ×10', en: 'Beautiful plating ×10', test: s => (s.ev || {}).plating >= 10 });
  PROG.A.push({ id: 'photo', ru: 'Фото для меню', en: 'A photo for the menu', test: s => (s.ev || {}).photo >= 1 });
  PROG.A.push({ id: 'dessert', ru: 'Сладкоежка', en: 'Sweet tooth', test: s => CU.ds.r.some(r => (s.best || {})[r.id] >= 1) });
  PROG.A.push({ id: 'barista', ru: 'Бариста', en: 'Barista', test: s => CU.cf.r.filter(r => (s.best || {})[r.id] >= 3).length >= 3 });

  return { parse, CU, panel, photo, applyUnlocks, openKeys, refreshPantry, count: () => RECIPES.length };
})();
