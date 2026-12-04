// 1.5: улучшения кухни (U): острый нож, антипригарная сковорода, холодильник, мощная плита, большая доска.
// Копилка чаевых для города, значки кухонь, фотоальбом, сезонные блюда, повтор блюда, клавиши 7/8 для приборов,
// подсказки голосом деда Матвея, звук кухни отдельно от музыки, подсказка при первой встрече с новой механикой.
const KITCHEN = (() => {
  const st = () => G.st, K = () => (st().kit = Object.assign({ own: {}, jar: 0, town: {}, first: {}, last: null }, st().kit || {}));
  const calm = () => navigator.webdriver && !window.__full;
  const UPG = {
    knife: { ru: 'Острый нож', en: 'Sharp knife', d: ['Режет сразу несколько продуктов: шире полоса ножа', 'Cuts several items at once: a wider blade path'], price: 600 },
    nonstick: { ru: 'Антипригарная сковорода', en: 'Non-stick pan', d: ['Прощает передержку: позже подгорает', 'Forgives overcooking: burns later'], price: 700 },
    fridge: { ru: 'Холодильник', en: 'Fridge', d: ['Продукты больше не портятся за ночь', 'Food no longer spoils overnight'], price: 900 },
    stove: { ru: 'Новая плита на 4 конфорки', en: 'New 4-burner stove', d: ['Две задние конфорки подогревают посуду: всё готовится на четверть быстрее', 'Two back burners keep things hot: everything cooks a quarter faster'], price: 1600 },
    board: { ru: 'Большая доска', en: 'Big board', d: ['Шесть своих мест: продукты сами встают ровно и не налезают', 'Six spots: food lines up neatly and never overlaps'], price: 800 }
  };
  const TOWN = {
    bench: { ru: 'Лавочки у кафе', en: 'Benches by the cafe', price: 400 }, lights: { ru: 'Фонари на улице', en: 'Street lights', price: 900 },
    play: { ru: 'Детская площадка', en: 'Playground', price: 1800 }, tree: { ru: 'Ёлка на площади', en: 'Square Christmas tree', price: 3000 }
  };
  const has = k => !!K().own[k];
  let base = null;
  function applyMods() {
    if (!base) base = { knifeR: G.mod.knifeR, burn: G.mod.burn, fry: G.mod.fry, boil: G.mod.boil };
    G.mod.knifeR = base.knifeR + (has('knife') ? 34 : 0); G.mod.burn = base.burn + (has('nonstick') ? .3 : 0);
    G.mod.fry = base.fry * (has('stove') ? 1.25 : 1); G.mod.boil = base.boil * (has('stove') ? 1.25 : 1);
  }
  HOOK.start.push(() => { base = null; applyMods(); season(); });
  // холодильник: свежесть партий обновляется до ночной порчи
  HOOK.day.unshift(() => { if (!has('fridge')) return; for (const k in st().stock || {}) for (const b of st().stock[k]) b.d = st().day; });

  /* ---------- большая доска: шесть ровных мест ---------- */
  HOOK.frame.push(dt => {
    if (!has('board') || G.paused || G.drag) return; const z = Z.board;
    G.board.filter(i => !i.hidden).slice(0, 6).forEach((it, i) => { const tx = z.x + 87 + (i % 3) * 173, ty = z.y + 74 + (i / 3 | 0) * 148; it.x += (tx - it.x) * Math.min(1, dt * 8); it.y += (ty - it.y) * Math.min(1, dt * 8); });
  });

  // задние конфорки новой плиты
  let bg; HOOK.build.push(() => { bg = new PIXI.Graphics(); L.bg.addChild(bg); });
  HOOK.frame.push((dt, t) => { if (!bg) return; bg.clear(); if (!has('stove')) return; for (const [x, y, on] of [[1040, 700, G.pan.heat], [1282, 690, G.pot.heat]]) { bg.circle(x, y, 26).fill(0x2a2a2e); bg.circle(x, y, 17).stroke({ width: 3, color: on ? 0xf2702a : 0x55555a, alpha: on ? .7 + Math.sin(t * 4) * .2 : 1 }); } });

  /* ---------- копилка чаевых и город ---------- */
  HOOK.serve.push((o, j, pay) => { const k = K(); k.jar += Math.round((pay || 0) * .05); k.last = o.r.id; });
  HOOK.pay.push(v => Math.round(v * (1 + Object.keys(K().town).length * .01)));

  /* ---------- значки кухонь ---------- */
  function badges() {
    const m = st().tasks?.mast || {}, by = {};
    for (const r of RECIPES) { const cu = r.cu && r.cu !== 'mod' && r.cu !== 'ru' ? r.cu : 'home'; by[cu] = (by[cu] || 0) + (m[r.id] || 0); }
    const name = cu => cu === 'home' ? T('Домашняя кухня', 'Home cooking') : cu === 'ap' ? T('Приборы', 'Appliances') : cu === 'gr' ? T('Бабушкины рецепты', 'Grandma’s recipes') : WORLD.CU[cu] ? T(WORLD.CU[cu].ru, WORLD.CU[cu].en) : cu;
    return Object.entries(by).map(([cu, n]) => ({ cu, n, name: name(cu), lv: n >= 60 ? 3 : n >= 30 ? 2 : n >= 10 ? 1 : 0 }));
  }

  /* ---------- фотоальбом ---------- */
  const AK = 'cookingmiron1126_album';
  const album = () => { try { return JSON.parse(localStorage.getItem(AK)) || []; } catch (e) { return []; } };
  function addPhoto(url, r) {
    const im = new Image(); im.onload = () => {
      const cv = document.createElement('canvas'), w = 360, h = Math.round(im.height / im.width * w); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h);
      const a = album(); a.unshift({ img: cv.toDataURL('image/jpeg', .72), day: st().day, ru: r?.ru || '', en: r?.en || '' });
      try { localStorage.setItem(AK, JSON.stringify(a.slice(0, 12))); } catch (e) { }
    }; im.src = url;
  }
  // первое идеальное блюдо каждого рецепта само попадает в альбом
  HOOK.pay.push((v, o, j) => {
    if (j.stars === 3 && (st().best[o.r.id] || 0) < 3 && !calm() && typeof app !== 'undefined') {
      const z = Z.plate; try { app.renderer.extract.base64({ target: app.stage, frame: new PIXI.Rectangle(z.x - 130, z.y - 120, 260, 230) }).then(u => addPhoto(u, o.r)).catch(() => { }); } catch (e) { }
    }
    return v;
  });

  /* ---------- сезонные блюда ---------- */
  const SEAS = {
    winter: ['sbiten|Сбитень|Sbiten honey drink|110|0|pot:water,honey,ginger5@c;top:cinnamon', 'olivier|Оливье|Olivier salad|230|1|bowl:potato3,carrot3,cucumber3,sausage3@s;top:parsley'],
    summer: ['okroshka|Окрошка|Okroshka|190|1|bowl:cucumber3,potato3,sausage3,greenonion3@s;top:parsley', 'strawlemon|Клубничный лимонад|Strawberry lemonade|130|0|bowl:strawberry3,lemon3,sugar,water@s;top:mint']
  };
  const SREC = {}; for (const [s, ls] of Object.entries(SEAS)) SREC[s] = ls.map(l => { const r = WORLD.parse(l); r.season = s; RECIPES.push(r); RBY[r.id] = r; return r; });
  const nowSeason = () => { const m = new Date().getMonth(); return m === 11 || m < 2 ? 'winter' : m >= 5 && m <= 7 ? 'summer' : null; };
  function season() {
    const s = nowSeason();
    for (const [k, rs] of Object.entries(SREC)) for (const r of rs) {
      r.day = k === s && st().tut >= TUT.length && !calm() ? 0 : 9999;
      if (!r.day && st().menu && !st().menu[r.id]) { st().menu[r.id] = { on: true, price: r.price }; for (const p of r.parts) for (const n of (p.need || []).map(x => x[0])) if (!CAFE.count(n)) CAFE.addStock(n, 6); }
    }
  }

  /* ---------- первая встреча с новой механикой ---------- */
  const FIRST = [
    ['stn', () => document.getElementById('stn-a') && !document.getElementById('stn-a').hidden, ['Новое: под плитой можно сменить прибор. Духовка, фритюр, гриль, блендер, кофемашина.', 'New: switch appliances under the stove. Oven, fryer, grill, blender, coffee machine.']],
    ['rush', () => { const r = document.getElementById('rush'); return r && !r.hidden && r.offsetParent; }, ['Новое: кнопка «Час пик». Больше гостей и оплата ×1.5, только если хочешь.', 'New: the Rush hour button. More guests and ×1.5 pay, only if you want.']],
    ['sp', () => G.orders.some(o => o.sp), ['Особый гость! Его желание написано на карточке заказа.', 'A special guest! Their wish is on the order card.']],
    ['deco', () => { const d = document.getElementById('decobtn'); return d && !d.hidden; }, ['Десерт можно украсить кремом: кнопка «Украсить» у тарелки.', 'You can decorate a dessert: the Decorate button by the plate.']],
    ['upg', () => st().day >= 4 && st().money >= 600, ['Улучшения кухни: острый нож, холодильник и другое. Клавиша U.', 'Kitchen upgrades: a sharp knife, a fridge and more. Key U.']]
  ];
  let ft = 0;
  HOOK.frame.push(dt => {
    if (G.paused || G.mode || calm() || st().tut < TUT.length) return; ft += dt; if (ft < 1) return; ft = 0;
    const f = K().first; for (const [id, test, [ru, en]] of FIRST) if (!f[id] && test()) { f[id] = 1; UI.toast(T(ru, en)); save(); break; }
  });

  /* ---------- клавиши 7 и 8: приборы правой и левой конфорки ---------- */
  HOOK.key.push(e => {
    if (G.paused || typeof STATIONS === 'undefined') return false;
    const side = e.code === 'Digit7' ? 'a' : e.code === 'Digit8' ? 'b' : null; if (!side) return false;
    const s = st().stn || { a: 'pot', b: 'pan', own: {} }, ks = Object.keys(STATIONS.INFO).filter(k => STATIONS.INFO[k].side === side && (!STATIONS.INFO[k].price || s.own[k]));
    if (ks.length > 1) STATIONS.pick(ks[(ks.indexOf(s[side]) + 1) % ks.length]); return true;
  });
  HOOK.key.push(e => { if (e.code === 'KeyU' && !G.paused && !G.mode) { panel(); return true; } return false; });

  /* ---------- настройки: голос деда, звук кухни ---------- */
  HOOK.settings.push((card, again) => {
    const row = card.querySelector('.row'), s = st();
    const l = document.createElement('label'); l.innerHTML = `${T('Подсказки голосом деда Матвея', 'Hints in Grandpa Matvey’s voice')}<span class="seg"><button aria-pressed="${!!s.ded}">${T('Вкл', 'On')}</button><button aria-pressed="${!s.ded}">${T('Выкл', 'Off')}</button></span>`;
    const [a, b] = l.querySelectorAll('button'); a.onclick = () => { s.ded = true; save(); again(); }; b.onclick = () => { s.ded = false; save(); again(); }; card.insertBefore(l, row);
    const v = document.createElement('label'); v.innerHTML = `${T('Звуки кухни', 'Kitchen sounds')}<input type="range" min="0" max="1" step=".05" value="${s.kvol ?? 1}">`;
    v.querySelector('input').oninput = e => { s.kvol = SND.kvol = +e.target.value; save(); }; card.insertBefore(v, row);
  });
  HOOK.start.push(() => { SND.kvol = st().kvol ?? 1; });
  const DED = [['Внучек, ', 'Kiddo, '], ['Слушай деда: ', 'Listen to grandpa: '], ['Не спеши. ', 'No rush. '], ['Так-так. ', 'Well now. ']];
  const voice = (s, n) => { if (!st().ded) return s; const d = DED[n % DED.length]; return T(d[0], d[1]) + s.charAt(0).toLowerCase() + s.slice(1); };

  /* ---------- панель «Кухня» (U) ---------- */
  function panel() {
    G.paused = true; season(); const k = K(), o = UI.overlayEl('kitchen'), money = st().money;
    const up = Object.entries(UPG).map(([id, u]) => `<div class="mk"><span><b>${T(u.ru, u.en)}</b><br><small>${T(...u.d)}</small></span>${has(id) ? `<span class="ok">${T('есть', 'owned')}</span>` : `<button data-u="${id}" ${money < u.price ? 'disabled' : ''}>${u.price} ₽</button>`}</div>`).join('');
    const town = Object.entries(TOWN).map(([id, t]) => `<div class="mk"><span><b>${T(t.ru, t.en)}</b></span>${k.town[id] ? `<span class="ok">${T('построено', 'built')}</span>` : `<button data-t="${id}" ${k.jar < t.price ? 'disabled' : ''}>${t.price} ₽</button>`}</div>`).join('');
    const bd = badges().map(b => `<span class="kb lv${b.lv}" title="${b.n}">${['○', '🥉', '🥈', '🥇'][b.lv]} ${b.name} <small>${b.n}</small></span>`).join('');
    const al = album(); const pics = al.length ? al.map(p => `<figure><img src="${p.img}" alt="${T(p.ru, p.en)}"><figcaption>${T(p.ru, p.en)}${p.ru ? ', ' : ''}${T('день', 'day')} ${p.day}</figcaption></figure>`).join('') : `<p class="sub">${T('Пусто. Первое идеальное блюдо каждого рецепта попадёт сюда само, а клавиша F добавит любой кадр.', 'Empty. The first perfect plate of every recipe lands here, and F adds any shot.')}</p>`;
    o.innerHTML = `<div class="card set-card wide book"><h2>${T('Кухня', 'Kitchen')}</h2>
      <h3>${T('Улучшения', 'Upgrades')}</h3><div class="list">${up}</div>
      <h3>${T('Копилка чаевых для города', 'Tip jar for the town')}: ${k.jar} ₽</h3><p class="sub">${T('Сюда сами идут 5% от каждой оплаты. Каждая стройка добавляет +1% к оплате навсегда: городу нравится твоё кафе.', '5% of every payment goes here. Each build adds +1% pay forever: the town loves your cafe.')}</p><div class="list">${town}</div>
      <h3>${T('Значки кухонь', 'Cuisine badges')}</h3><p class="sub">${T('Идеальные блюда каждой кухни: 10 бронза, 30 серебро, 60 золото.', 'Perfect plates per cuisine: 10 bronze, 30 silver, 60 gold.')}</p><div class="kbs">${bd}</div>
      <h3>${T('Фотоальбом', 'Photo album')}</h3><div class="album">${pics}</div><div class="row"></div></div>`;
    o.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const id = b.dataset.u, u = UPG[id]; if (st().money < u.price) return; st().money -= u.price; k.own[id] = st().day; applyMods(); SND.coin?.(); JUICE.confetti(60); EV('upg'); save(); panel(); });
    o.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const id = b.dataset.t, t = TOWN[id]; if (k.jar < t.price) return; k.jar -= t.price; k.town[id] = st().day; SND.coin?.(); JUICE.confetti(120); UI.toast(T(`Построено: ${t.ru}. Гости платят на 1% больше.`, `Built: ${t.en}. Guests pay 1% more.`)); EV('town'); save(); panel(); });
    o.querySelector('.card > .row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { o.remove(); G.paused = false; }, 'big'));
  }
  PROG.A.push({ id: 'upg1', ru: 'Своя кухня', en: 'My own kitchen', test: s => Object.keys(s.kit?.own || {}).length >= 1 }, { id: 'upgall', ru: 'Кухня мечты', en: 'Dream kitchen', test: s => Object.keys(s.kit?.own || {}).length >= 5 },
    { id: 'town1', ru: 'Добрый сосед', en: 'Good neighbour', test: s => Object.keys(s.kit?.town || {}).length >= 1 }, { id: 'gold', ru: 'Золотой значок', en: 'Gold badge', test: s => Object.values(s.tasks?.mast || {}).reduce((a, b) => a + b, 0) >= 60 });
  return { panel, UPG, TOWN, has, badges, album, addPhoto, season, voice, last: () => K().last };
})();
