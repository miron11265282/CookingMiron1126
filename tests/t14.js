// 1.5: улучшения кухни, блендер и кофемашина, сезонные блюда, угадай специю, альбом, клавиши 7/8.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.addInitScript(() => { window.__full = true; if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 99, day: 6, money: 9000, served: 30 })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  await p.click('#menu .btn.big'); await p.waitForSelector('#news'); await p.click('#news .btn.big'); await p.waitForTimeout(500);
  // все рецепты собираются из настоящих продуктов
  const bad = await p.evaluate(() => RECIPES.filter(r => r.parts.some(pt => (pt.need || []).some(([k, c]) => !INGR[k] || (c && !INGR[k].cut) || (pt.src === 'top' && !INGR[k].top)))).map(r => r.id)); if (bad.length) errs.push('bad recipes ' + bad);
  // панель кухни и покупки
  await p.keyboard.press('u'); await p.waitForSelector('#kitchen'); await p.screenshot({ path: '/tmp/ck/shots/46_kitchen.png' });
  for (const u of ['knife', 'fridge', 'board', 'stove', 'nonstick']) await p.click(`#kitchen [data-u=${u}]`);
  const m = await p.evaluate(() => [G.mod.knifeR, G.mod.burn, Object.keys(G.st.kit.own).length]); if (m[0] < 70 || m[1] < .3 || m[2] !== 5) errs.push('upgrades ' + m);
  await p.click('#kitchen .card > .row .btn');
  // холодильник: ничего не портится
  const sp = await p.evaluate(() => { CAFE.addStock('tomato', 3); G.st.stock.tomato.forEach(x => x.d = G.st.day - 10); HOOK.day.forEach(f => { try { f(); } catch (e) { } }); return CAFE.count('tomato'); }); if (sp < 3) errs.push('fridge spoiled ' + sp);
  await p.evaluate(() => { G.paused = false; document.querySelectorAll('.overlay').forEach(o => o.id !== 'hud' && o.remove()); });
  // блендер и кофемашина, клавиша 7
  await p.click('#stn-a .stncur'); await p.click('#stn-a [data-s=blender]'); await p.click('#stn-a .stncur'); await p.click('#stn-a [data-s=coffee]'); await p.waitForTimeout(1200); await p.screenshot({ path: '/tmp/ck/shots/47b_toasts.png' }); await p.click('#stn-a .stncur'); await p.screenshot({ path: '/tmp/ck/shots/47c_menu.png' }); await p.click('#stn-a .stncur');
  const s1 = await p.evaluate(() => [G.st.stn.a, RBY.mushcream.day, RBY.cappuccino.day]); if (s1[0] !== 'coffee' || s1[1] !== 0 || s1[2] !== 0) errs.push('appliances ' + s1);
  await p.keyboard.press('7'); if ((await p.evaluate(() => G.st.stn.a)) === 'coffee') errs.push('key 7');
  await p.evaluate(() => { G.st.stn.a = 'coffee'; G.orders[0].r = RBY.cappuccino; refreshCard(); STATIONS.chipsDom(); });
  const j = await p.evaluate(() => judge(RBY.cappuccino, { parts: [{ src: 'pot', stn: 'coffee', items: [{ k: 'coffee', cut: 0, a: 1.1, b: 1.1 }, { k: 'milk', cut: 0, a: 1.1, b: 1.1 }], stir: 1.2 }, { src: 'top', items: [{ k: 'cocoa', cut: 0, a: 0, b: 0 }] }], salt: 0 })); if (j.stars < 3) errs.push('coffee judged ' + JSON.stringify(j.notes));
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/ck/shots/47_coffee.png' });
  // вторая сковорода: жарит и переворачивается, на тарелке считается сковородой
  await p.click('#stn-a .stncur'); await p.click('#stn-a [data-s=pan2]');
  const pn = await p.evaluate(() => { G.pot.items = [{ id: G.uid++, k: 'egg', cut: 0, a: 0, b: 0, ox: 0, oy: 0 }]; G.pot.heat = 3; G.tool = 1; return G.st.stn.a; });
  await p.waitForTimeout(1500); const pz = await p.evaluate(() => Z.pot); const cb = await (await p.$('canvas')).boundingBox();
  await p.mouse.click(cb.x + pz.x * cb.width / 1600, cb.y + pz.y * cb.height / 900);
  const pr = await p.evaluate(() => { const it = G.pot.items[0]; const r = [it.flipped, it.b > 0]; G.plate.parts.push({ src: 'pot', items: G.pot.items, stir: 0 }); G.pot.items = []; return r; });
  await p.waitForTimeout(200); const ps = await p.evaluate(() => G.plate.parts[0].src); if (pn !== 'pan2' || !pr[0] || !pr[1] || ps !== 'pan') errs.push('pan2 ' + [pn, pr, ps]);
  await p.evaluate(() => { G.plate.parts = []; G.pot.heat = 0; }); await p.screenshot({ path: '/tmp/ck/shots/47d_pan2.png' });
  // сезонные блюда в декабре
  const se = await p.evaluate(() => [new Date().getMonth(), RBY.sbiten.day, RBY.okroshka.day]); if (se[0] === 11 && (se[1] !== 0 || se[2] !== 9999)) errs.push('season ' + se);
  // угадай специю
  await p.keyboard.press('y'); await p.waitForSelector('#minis'); await p.click('#minis [data-g=spice]'); await p.waitForSelector('#spice [data-k]');
  for (let i = 0; i < 5; i++) { await p.click('#spice [data-k] >> nth=0'); await p.waitForTimeout(1000); }
  if (!(await p.isVisible('#spice >> text=из 5'))) errs.push('spice end'); await p.screenshot({ path: '/tmp/ck/shots/48_spice.png' }); await p.click('#spice .row .btn');
  // альбом и повтор блюда
  await p.evaluate(() => KITCHEN.addPhoto(document.createElement('canvas').toDataURL(), RBY.borsch)); await p.waitForTimeout(300);
  if ((await p.evaluate(() => KITCHEN.album().length)) < 1) errs.push('album');
  await p.evaluate(() => { G.st.kit.jar = 5000; }); await p.keyboard.press('u'); await p.waitForSelector('#kitchen'); await p.click('#kitchen [data-t=bench]');
  if (!(await p.evaluate(() => G.st.kit.town.bench))) errs.push('town'); await p.screenshot({ path: '/tmp/ck/shots/49_album.png', fullPage: false });
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
