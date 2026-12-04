// 1.2: серия, конфетти, особые гости, час пик, задания, приборы, мини-игры, рекорды.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.addInitScript(() => { window.__full = true; if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 99, day: 6, money: 9000, served: 30 })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  const menu = await p.$$eval('#menu .menu-card .btn', bs => bs.map(x => x.textContent)); for (const w of ['Рекорды', 'Мини-игры', 'Об игре']) if (!menu.some(m => m.includes(w))) errs.push('menu ' + w);
  await p.click('#menu .btn.big'); await p.waitForSelector('#news'); await p.screenshot({ path: '/tmp/ck/shots/39_news.png' }); await p.click('#news .btn.big');
  await p.waitForTimeout(500);
  // идеальная подача три раза: серия и прибавка
  const perfect = () => p.evaluate(() => { const r = G.orders[0].r; G.plate = { parts: [], salt: r.salt }; for (const pt of r.parts) { const items = []; for (const [k, cut, n = 1] of pt.need || []) for (let j = 0; j < n; j++) items.push({ id: G.uid++, k, cut, a: 1.1, b: 1.1, ox: 0, oy: 0 }); if (pt.mix) { const of = {}; pt.mix.forEach(k => of[k] = 1); items.push({ id: G.uid++, k: 'mix', of, mixed: true, a: 1.1, b: 1.1, ox: 0, oy: 0 }); } G.plate.parts.push({ src: pt.src, items, stir: 1.2, stn: pt.stn || (pt.src === 'pot' ? 'pot' : pt.src === 'pan' ? 'pan' : null) }); } serve(); });
  for (let i = 0; i < 3; i++) { await perfect(); await p.waitForTimeout(3300); }
  if (!(await p.evaluate(() => G.st.combo)) >= 3) errs.push('combo ' + await p.evaluate(() => G.st.combo));
  if (!(await p.isVisible('#combo'))) errs.push('combo badge hidden');
  await p.screenshot({ path: '/tmp/ck/shots/40_combo.png' });
  // час пик
  if (!(await p.isVisible('#rush'))) errs.push('rush hidden'); else { await p.click('#rush'); if ((await p.evaluate(() => G.st.evt.rush)) !== 3) errs.push('rush not started'); }
  // задания
  await p.keyboard.press('j'); await p.waitForSelector('#quests'); const qn = await p.$$eval('#quests .qt', x => x.length); if (qn !== 4) errs.push('quests rows ' + qn);
  await p.screenshot({ path: '/tmp/ck/shots/41_quests.png' }); await p.click('#quests .card > .row .btn');
  // приборы: купить духовку, переключить
  if (!(await p.isVisible('#stn-a'))) errs.push('stations hidden'); else {
    await p.click('#stn-a .stncur'); await p.click('#stn-a [data-s=oven]'); const s = await p.evaluate(() => [G.st.stn.a, !!G.st.stn.own.oven, RBY.bakedpot.day]); if (s[0] !== 'oven' || !s[1] || s[2] !== 0) errs.push('oven ' + s);
    await p.evaluate(() => { G.orders[0].r = RBY.bakedpot; refreshCard(); G.pot.heat = 2; }); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/ck/shots/42_oven.png' });
    await p.click('#stn-b .stncur'); await p.click('#stn-b [data-s=grill]'); await p.evaluate(() => { G.orders[0].r = RBY.steak; refreshCard(); }); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/ck/shots/43_grill.png' });
    const j = await p.evaluate(() => { const r = RBY.steak; return judge(r, { parts: [{ src: 'pan', stn: 'pan', items: [{ k: 'beef', cut: 0, a: 1, b: 1 }], stir: 0 }, { src: 'top', items: [{ k: 'parsley', cut: 0, a: 0, b: 0 }], stir: 0 }], salt: 2 }); }); if (j.stars === 3) errs.push('wrong appliance not penalised');
  }
  // мини-игры
  await p.keyboard.press('y'); await p.waitForSelector('#minis'); await p.click('#minis [data-g=lepka]'); await p.waitForSelector('#lepka canvas');
  const c0 = await p.evaluate(() => CAFE.count('pelmeni'));
  const box = await (await p.$('#lepka canvas')).boundingBox(); const sx = box.width / 700, sy = box.height / 420;
  for (let i = 0; i < 8; i++) { const a = Math.PI + i / 7 * Math.PI; await p.mouse.click(box.x + (350 + Math.cos(a) * 170) * sx, box.y + (250 + Math.sin(a) * 120) * sy); }
  if ((await p.evaluate(() => CAFE.count('pelmeni'))) !== c0 + 1) errs.push('lepka no stock');
  await p.screenshot({ path: '/tmp/ck/shots/44_lepka.png' }); await p.click('#lepka .card > .row .btn');
  // рекорды
  await p.evaluate(() => EXTRAS.records()); await p.waitForSelector('#records'); await p.screenshot({ path: '/tmp/ck/shots/45_records.png' }); await p.click('#records .card > .row .btn');
  // особые гости появляются
  const sp = await p.evaluate(() => { let n = 0; for (let i = 0; i < 200; i++) if (newOrder().sp) n++; return n; }); if (sp < 10) errs.push('special guests rare ' + sp);
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
