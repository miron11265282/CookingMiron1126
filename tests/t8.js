// 0.7: город. Персонал, точки, фудтрак, банкет, доставка, огород, рыбалка, школа.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.addInitScript(() => { if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 9, day: 9, served: 40, money: 60000, best: { eggs: 3, bliny: 3 } })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  await p.click('#menu .btn.big'); await p.waitForTimeout(600);
  await p.screenshot({ path: '/tmp/ck/shots/25_tabs.png' });
  await p.keyboard.press('c'); await p.waitForSelector('#city');
  for (const k of ['wash', 'cut', 'wait', 'buy', 'boss']) await p.click(`#city [data-staff=${k}]`);
  await p.screenshot({ path: '/tmp/ck/shots/26_city.png' });
  await p.click('#city [data-tab=loc]'); for (const k of ['park', 'river']) await p.click(`#city [data-loc=${k}]`);
  await p.click('#city [data-tab=truck]'); await p.click('#city [data-buytruck]'); await p.click('#city [data-spot=park]');
  await p.click('#city [data-tab=bq]'); await p.click('#city [data-bq="0"]'); await p.click('#city [data-dl="1"]');
  await p.click('#city [data-tab=garden]'); await p.selectOption('#city [data-plant="0"]', 'tomato'); await p.selectOption('#city [data-plant="1"]', 'basil');
  await p.screenshot({ path: '/tmp/ck/shots/27_garden.png' });
  await p.click('#city [data-tab=fish]'); await p.waitForTimeout(6000); await p.screenshot({ path: '/tmp/ck/shots/28_fish.png' }); await p.click('#city #hook');
  await p.click('#city [data-tab=school]'); await p.click('#city [data-school]'); await p.click('#city [data-lesson]');
  await p.click('#city .card > .row .btn');
  const s = await p.evaluate(() => G.st.city);
  if (Object.keys(s.staff).length !== 5 || Object.keys(s.loc).length !== 2 || !s.truckOwned || !s.bq || s.garden.filter(Boolean).length !== 2 || s.fishDay !== 9 || s.schoolDay !== 9) errs.push('city state ' + JSON.stringify(s));
  console.log('paused', await p.evaluate(() => G.paused + ' ' + [...document.querySelectorAll('.overlay,[id]')].filter(e => e.closest('#hud') && e.id).map(e => e.id).join()));
  // банкет: следующие заказы
  const o = await p.evaluate(() => { const a = newOrder(); return { bq: a.bq, wish: a.wish, r: a.r.id }; }); if (!o.bq) errs.push('no banquet order');
  // мойка и нарезка сами
  await p.evaluate(() => { G.st.dirty = 1; G.board.push({ id: G.uid++, k: 'tomato', cut: 0, a: 0, b: 0, x: 300, y: 450 }); }); await p.waitForTimeout(9000); console.log(await p.evaluate(() => JSON.stringify([G.st.dirty, G.st.tut, TUT.length, G.paused, G.board.length, G.st.city.staff]))); 
  if (await p.evaluate(() => G.st.dirty) > 0) errs.push('not washed'); if (!(await p.evaluate(() => G.board[0].cut > 0))) errs.push('not cut');
  const m0 = await p.evaluate(() => G.st.money); await p.evaluate(() => { HOOK.day.forEach(f => f()); }); const m1 = await p.evaluate(() => G.st.money);
  const g = await p.evaluate(() => G.st.city.garden[0].age); if (g !== 1) errs.push('garden not growing');
  await p.evaluate(() => { HOOK.day.forEach(f => f()); }); await p.keyboard.press('c'); await p.click('#city [data-tab=garden]'); await p.click('#city [data-harv="0"]');
  const got = await p.evaluate(() => Object.keys(G.st.ach)); for (const a of ['staff5', 'loc1', 'truck', 'harvest', 'lesson']) if (!got.includes(a)) errs.push('no ach ' + a);
  console.log('day money', m1 - m0); console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
