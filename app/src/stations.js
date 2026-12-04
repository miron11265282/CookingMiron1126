// 1.4: новые приборы на плите. Правая конфорка: кастрюля / фритюр / духовка-жаровня.
// Левая: сковорода / гриль. Свои блюда для каждого прибора. Блюдо надо готовить в нужном приборе.
const STATIONS = (() => {
  const st = () => G.st, S = () => (st().stn = st().stn || { a: 'pot', b: 'pan', own: {} });
  const INFO = {
    pot: { ru: 'Кастрюля', en: 'Pot', side: 'a' }, fryer: { ru: 'Фритюр', en: 'Fryer', side: 'a', price: 1200 }, oven: { ru: 'Духовка', en: 'Oven', side: 'a', price: 1500 }, blender: { ru: 'Блендер', en: 'Blender', side: 'a', price: 900 }, coffee: { ru: 'Кофемашина', en: 'Coffee machine', side: 'a', price: 1100 }, pan2: { ru: 'Вторая сковорода', en: 'Second pan', side: 'a', price: 1300 },
    pan: { ru: 'Сковорода', en: 'Pan', side: 'b' }, grill: { ru: 'Гриль', en: 'Grill', side: 'b', price: 1000 }
  };
  const NAMEW = { fryer: ['во фритюр', 'into the fryer'], oven: ['в духовку', 'into the oven'], grill: ['на гриль', 'onto the grill'], blender: ['в блендер', 'into the blender'], coffee: ['в кофемашину', 'into the coffee machine'] };
  // id|ru|en|цена|соль|части; флаги прибора: O духовка, D фритюр, G гриль (в паре с c/f/s)
  const LINES = [
    'zapekanka|Творожная запеканка|Cottage cheese bake|190|0|pot:tvorog,egg0,flour,sugar@cO;top:smetana', 'pirogcab|Пирог с капустой|Cabbage pie|220|1|pot:cabbage4,egg0,flour@cO',
    'bakedpot|Печёная картошка с грибами|Baked potatoes with mushrooms|210|1|pot:potato3,mushroom3@cO;top:smetana', 'chickpot|Курица с картошкой в духовке|Oven chicken with potatoes|290|2|pot:chicken4,potato3,onion2@cO',
    'ovenveg|Запечённые овощи|Roast vegetables|200|1|pot:zucchini3,eggplant3,pepper3,tomato2@cO', 'meatfr|Мясо по-французски|French-style beef bake|320|2|pot:beef4,potato3,onion2,cheese2@cO',
    'sharlotka|Шарлотка|Apple sharlotka|210|0|pot:apple3,egg0,flour,sugar@cO', 'lasagna|Лазанья|Lasagna|320|1|pot:pasta,beef4,tomatosauce,cheese2@cO',
    'fries|Картошка фри|French fries|160|1|pot:potato5@cD', 'donuts|Пончики|Doughnuts|170|0|pot:dough@cD;top:chocolate',
    'nuggets|Куриные наггетсы|Chicken nuggets|230|1|pot:chicken5,flour@cD', 'onionrings|Луковые кольца|Onion rings|150|1|pot:onion4,flour@cD',
    'friedfish|Рыба во фритюре|Deep-fried fish|280|1|pot:salmon4,flour@cD;top:parsley', 'churros|Чуррос|Churros|190|0|pot:dough,sugar@cD;top:cinnamon',
    'steak|Стейк на гриле|Grilled steak|380|2|pan:beef0@cfG;top:parsley', 'grillchick|Курица гриль|Grilled chicken|290|2|pan:chicken3@cfG;top:parsley',
    'grillveg|Овощи гриль|Grilled vegetables|210|1|pan:zucchini3,eggplant3,pepper3@cfG', 'grillsaus|Колбаски гриль|Grilled sausages|230|1|pan:sausage0x2@cfG;top:basil',
    'grillsalmon|Лосось на гриле|Grilled salmon|360|1|pan:salmon0@cfG;top:parsley', 'grillcorn|Кукуруза гриль|Grilled corn|140|1|pan:corn0,butter@cfG',
    'mushcream|Грибной крем-суп|Mushroom cream soup|230|1|pot:mushroom3,potato3,cream@csB;top:parsley', 'carrotcream|Морковный крем-суп|Carrot cream soup|190|1|pot:carrot3,onion2,cream@csB', 'tomcream|Томатный крем-суп|Tomato cream soup|200|1|pot:tomato3,garlic3,cream@csB;top:basil',
    'smoothie|Клубнично-банановый смузи|Strawberry banana smoothie|160|0|pot:strawberry2,banana3,yogurt@sB', 'berrysm|Ягодный смузи|Berry smoothie|150|0|pot:berries,yogurt,honey@sB;top:mint'
  ];
  const STN = { O: 'oven', D: 'fryer', G: 'grill', B: 'blender' };
  const RECS = LINES.map(l => {
    const r = WORLD.parse(l.replace(/@([a-zA-Z]*)/g, (m, f) => '@' + f.replace(/[ODGB]/g, '')), 'ap');
    l.split('|')[5].split(';').forEach((ps, i) => { const f = (ps.split('@')[1] || '').match(/[ODGB]/); if (f) { r.parts[i].stn = STN[f[0]]; if (r.parts[i].cook && STN[f[0]] !== 'grill') r.parts[i].cook = STN[f[0]] === 'fryer' ? [.8, 1.8] : [.8, 2]; } });
    return r;
  });
  for (const r of RECS) { RECIPES.push(r); RBY[r.id] = r; }
  const owns = k => !INFO[k].price || !!S().own[k];
  const recFor = k => k === 'pan2' ? [] : k === 'coffee' ? RECIPES.filter(r => r.cu === 'cf') : RECS.filter(r => r.parts.some(p => p.stn === k));
  function unlock() { for (const r of RECS) r.day = r.parts.every(p => !p.stn || owns(p.stn)) ? 0 : 9999; }

  // переключатели под ручками
  let chips = {};
  function chipsDom() {
    const hud = document.getElementById('hud'); if (!hud) return;
    for (const side of ['a', 'b']) {
      let c = chips[side]; if (!c || !c.isConnected) { c = chips[side] = document.createElement('div'); c.className = 'stnchips'; c.id = 'stn-' + side; c.setAttribute('role', 'group'); c.setAttribute('aria-label', side === 'a' ? T('Правая конфорка', 'Right burner') : T('Левая конфорка', 'Left burner')); hud.appendChild(c); }
      const z = side === 'a' ? Z.pot : Z.pan; c.style.left = z.x + 'px';
      const ks = Object.keys(INFO).filter(k => INFO[k].side === side);
      const open = c.dataset.open === '1', cur = S()[side];
      c.innerHTML = `<button class="stncur" aria-expanded="${open}" title="${T('Сменить прибор, клавиша ', 'Switch appliance, key ')}${side === 'a' ? 7 : 8}">${T(INFO[cur].ru, INFO[cur].en)} ▾</button><div class="stnmenu" ${open ? '' : 'hidden'}>${ks.map(k => `<button data-s="${k}" aria-pressed="${cur === k}" ${owns(k) ? '' : 'class="buy"'}>${T(INFO[k].ru, INFO[k].en)}${owns(k) ? '' : ` <small>${INFO[k].price} ₽</small>`}</button>`).join('')}</div>`;
      c.querySelector('.stncur').onclick = () => { const was = c.dataset.open === '1'; for (const x of Object.values(chips)) x.dataset.open = ''; c.dataset.open = was ? '' : '1'; chipsDom(); };
      c.hidden = st().tut < TUT.length || st().day < 3;
      c.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { c.dataset.open = ''; pick(b.dataset.s); chipsDom(); });
    }
  }
  function pick(k) {
    if (G.paused) return; const s = S(), side = INFO[k].side, cont = side === 'a' ? G.pot : G.pan;
    if (!owns(k)) {
      if (st().money < INFO[k].price) return UI.toast(T('Не хватает денег: нужно ', 'Not enough money: need ') + INFO[k].price + ' ₽');
      st().money -= INFO[k].price; s.own[k] = st().day; if (k === 'pan2') UI.toast(T('Теперь можно жарить на двух сковородах сразу. Переворачивай лопаткой.', 'Now you can fry in two pans at once. Flip with the spatula.')); if (k === 'coffee') { const cu = st().cu || (st().cu = {}); if (!cu.cf) cu.cf = st().day || 1; for (const r of recFor(k)) r.day = 0; } unlock();
      for (const r of recFor(k)) { st().menu[r.id] = st().menu[r.id] || { on: true, price: r.price }; for (const p of r.parts) for (const n of [...(p.need || []).map(x => x[0]), ...(p.mix || [])]) if (!CAFE.count(n)) CAFE.addStock(n, 6); }
      SND.coin?.(); JUICE.confetti(80); EV('stn_' + k); if (recFor(k).length) UI.toast(T(`Куплено: ${INFO[k].ru}. Новые блюда: ${recFor(k).length}`, `Bought: ${INFO[k].en}. New dishes: ${recFor(k).length}`));
    }
    if (cont.items.length && s[side] !== k) return UI.toast(T('Сначала освободи посуду: переложи или выброси то, что внутри', 'Empty it first: move or bin what is inside'));
    s[side] = k; if (side === 'a') G.pot.boil = 0; save(); chipsDom(); WORLD.refreshPantry?.();
  }

  // вид прибора поверх плиты
  let g;
  HOOK.build.push(() => { g = new PIXI.Graphics(); L.bg.addChild(g); unlock(); });
  HOOK.start.push(() => { unlock(); setTimeout(chipsDom, 70); });
  HOOK.day.push(() => setTimeout(chipsDom, 100));
  const _broth = brothColor;
  brothColor = function () { const a = S().a; return a === 'fryer' ? 0xe0a030 : a === 'oven' ? 0x6a3a20 : a === 'coffee' ? 0x5a3420 : a === 'blender' ? 0xe8b8a0 : a === 'pan2' ? 0x2e2e33 : _broth(); };
  HOOK.frame.push((dt, t) => {
    if (!g) return; g.clear(); const s = S();
    if (s.a === 'oven') {
      const z = Z.pot; g.roundRect(z.x - 128, z.y - 112, 256, 224, 22).fill(0x4a4a50).stroke({ width: 5, color: 0x21160f });
      g.roundRect(z.x - 108, z.y - 92, 216, 184, 14).fill(0x2a1a12);
      if (G.pot.heat) g.roundRect(z.x - 108, z.y - 92, 216, 184, 14).fill({ color: 0xf2702a, alpha: .12 + G.pot.heat * .07 + Math.sin(t * 3) * .03 });
      for (let i = 0; i < 4; i++) g.moveTo(z.x - 100, z.y - 60 + i * 42).lineTo(z.x + 100, z.y - 60 + i * 42).stroke({ width: 3, color: 0x7a7a80, alpha: .7 });
    } else if (s.a === 'fryer') {
      const z = Z.pot; for (let i = -3; i <= 3; i++) { g.moveTo(z.x + i * 26, z.y - 84).lineTo(z.x + i * 26, z.y + 84).stroke({ width: 2, color: 0xc8c8cc, alpha: .45 }); g.moveTo(z.x - 84, z.y + i * 26).lineTo(z.x + 84, z.y + i * 26).stroke({ width: 2, color: 0xc8c8cc, alpha: .45 }); }
      g.roundRect(z.x + 92, z.y - 10, 90, 20, 8).fill(0x21160f);
    }
    if (s.b === 'grill') {
      const z = Z.pan; g.circle(z.x, z.y, 138).fill(0x2a2a2e);
      for (let i = -5; i <= 5; i++) { const y = z.y + i * 24, w = Math.sqrt(Math.max(0, 132 * 132 - (i * 24) ** 2)); g.moveTo(z.x - w, y).lineTo(z.x + w, y).stroke({ width: 7, color: 0x46464c }); }
      if (G.pan.heat) g.circle(z.x, z.y, 138).fill({ color: 0xff5a20, alpha: .05 * G.pan.heat });
    }
    // фритюр и духовка греются быстро, без долгого закипания
    if (!G.paused && s.a !== 'pot' && s.a !== 'pan2' && G.pot.heat) { G.pot.boil = Math.min(1.2, G.pot.boil + dt * .6); if (s.a === 'fryer') for (const it of G.pot.items) it.a += dt * .02 * G.pot.heat; }
    if (s.a === 'coffee') { g.roundRect(Z.pot.x - 96, Z.pot.y - 120, 192, 236, 18).fill(0x3a2a22).stroke({ width: 5, color: 0x21160f }); g.roundRect(Z.pot.x - 70, Z.pot.y - 104, 140, 34, 8).fill(0xc9c2b4); g.circle(Z.pot.x - 40, Z.pot.y - 87, 7).fill(G.pot.heat ? 0x6ad04a : 0x6a6a6a); if (!G.paused && G.pot.heat) { G.pot.boil = 1.1; for (const it of G.pot.items) it.a = Math.min(1.3, it.a + dt * .4); } }
    else if (s.a === 'blender') { const z = Z.pot; g.roundRect(z.x - 118, z.y + 70, 236, 46, 12).fill(0xd8402b).stroke({ width: 5, color: 0x21160f }); g.circle(z.x + 70, z.y + 93, 9).fill(0xf6ecd6); g.moveTo(z.x - 40, z.y).lineTo(z.x + 40, z.y).stroke({ width: 6, color: 0x9a9aa0, alpha: .6 }); }
    // вторая сковорода на правой конфорке: жарит как сковорода, переворачивается лопаткой
    if (s.a === 'pan2') { const z = Z.pot; g.roundRect(z.x + 96, z.y - 12, 62, 24, 10).fill(0x3a2418).stroke({ width: 4, color: 0x21160f }); if (!G.paused) { G.pot.boil = 0; const ph = [0, .03, .065, .1][G.pot.heat]; for (const it of G.pot.items) it.a += dt * ph * G.mod.fry * (it.k === 'mix' ? .9 : 1); } }
    for (const pp of G.plate.parts) if (pp.stn === undefined && pp.src === 'pot' && s.a === 'pan2') { pp.src = 'pan'; pp.stn = 'pan'; }
    // помечаем, в каком приборе готовилась часть на тарелке
    for (const pp of G.plate.parts) if (pp.stn === undefined) pp.stn = pp.src === 'pot' ? s.a : pp.src === 'pan' ? s.b : null;
  });
  HOOK.down.push(p => { if (G.tool !== 1 || S().a !== 'pan2' || Math.hypot(p.x - Z.pot.x, p.y - Z.pot.y) > Z.pot.r + 10 || !G.pot.items.length) return false; for (const it of G.pot.items) { [it.a, it.b] = [it.b, it.a]; it.jump = .5; it.flipped = true; } SND.flip(); return true; });
  HOOK.judge.push((score, r, plate, notes) => {
    for (const p of r.parts) {
      const want = p.stn || (p.src === 'pot' ? 'pot' : p.src === 'pan' && p.cook ? 'pan' : null); if (!want) continue;
      const pp = plate.parts.find(x => x.src === p.src); if (!pp || !pp.stn) continue;
      if (pp.stn !== want && !(want === 'pan' && pp.stn === 'pan') && !(want === 'pot' && pp.stn === 'pot') && !(want === 'pot' && pp.stn === 'coffee' && r.cu === 'cf')) { score -= 30; notes.push(T(`готовили не там: нужна ${INFO[want].ru.toLowerCase()}`, `wrong appliance: needs the ${INFO[want].en.toLowerCase()}`)); }
    }
    return score;
  });
  // подсказка: сначала переключить прибор
  function hint(o) {
    const s = S();
    for (const p of o.r.parts) {
      const want = p.stn || (p.src === 'pot' ? 'pot' : p.src === 'pan' ? 'pan' : null); if (!want || !INFO[want]) continue;
      const side = INFO[want].side; if (s[side] === want || (want === 'pot' && s.a === 'coffee' && o.r.cu === 'cf')) continue;
      if (G.plate.parts.some(x => x.src === p.src && x.stn === want)) continue;
      const z = side === 'a' ? Z.pot : Z.pan;
      return { text: T(`Переключи конфорку: ${INFO[want].ru}`, `Switch the burner to the ${INFO[want].en}`), at: { x: z.x, y: 772, r: 40 } };
    }
    return null;
  }
  // шаги рецепта: «в духовку», «во фритюр», «на гриль»
  const _steps = steps;
  steps = function (r) { const out = _steps(r); for (const p of r.parts) if (p.stn && NAMEW[p.stn]) { const i = out.findIndex(x => /^Всё в |^Everything into /.test(x)); if (i >= 0) out[i] = T('Всё ' + NAMEW[p.stn][0], 'Everything ' + NAMEW[p.stn][1]); } return out; };
  PROG.A.push({ id: 'oven', ru: 'Своя духовка', en: 'An oven of my own', test: s => !!s.stn?.own?.oven }, { id: 'grill', ru: 'Мастер гриля', en: 'Grill master', test: s => !!s.stn?.own?.grill }, { id: 'fryer', ru: 'Хрустящая корочка', en: 'Crispy crust', test: s => !!s.stn?.own?.fryer }, { id: 'blender', ru: 'Крем-суп', en: 'Cream soup', test: s => !!s.stn?.own?.blender }, { id: 'coffee', ru: 'Бариста', en: 'Barista', test: s => !!s.stn?.own?.coffee });
  return { INFO, RECS, hint, pick, chipsDom, unlock };
})();
