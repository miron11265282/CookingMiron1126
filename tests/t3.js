// 0.2: склад и рынок, меню, мойка, кот, зал, погода.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.message));
  await p.addInitScript(() => { if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 9, day: 3, served: 3, money: 500 })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  await p.click('#menu .btn.big'); await p.waitForTimeout(700);
  const sc = (x, y) => p.evaluate(([x, y]) => { const r = app.canvas.getBoundingClientRect(); return [r.left + root.x + x * root.scale.x, r.top + root.y + y * root.scale.y]; }, [x, y]);
  const drag = async (a, b2, n = 8) => { const A = await sc(...a), B = await sc(...b2); await p.mouse.move(...A); await p.mouse.down(); for (let i = 1; i <= n; i++) await p.mouse.move(A[0] + (B[0] - A[0]) * i / n, A[1] + (B[1] - A[1]) * i / n); await p.mouse.up(); await p.waitForTimeout(100); };
  const c0 = await p.evaluate(() => CAFE.count('tomato'));
  await drag([78, 682], [300, 460]);
  const c1 = await p.evaluate(() => CAFE.count('tomato'));
  if (c1 !== c0 - 1) errs.push('stock not taken ' + c0 + '>' + c1);
  await drag([78, 682], [1200, 100]); // мимо: вернуть
  if (await p.evaluate(() => CAFE.count('tomato')) !== c1) errs.push('refund failed');
  await p.keyboard.press('r'); await p.waitForSelector('#market'); await p.screenshot({ path: '/tmp/ck/shots/8_market.png' });
  await p.click('#market [data-k=tomato]'); if (await p.evaluate(() => CAFE.count('tomato')) !== c1 + 5) errs.push('buy failed');
  await p.keyboard.press('Escape'); await p.keyboard.press('m'); await p.waitForSelector('#menuedit'); await p.screenshot({ path: '/tmp/ck/shots/9_menu.png' });
  await p.click('#menuedit [data-on=eggs]'); await p.keyboard.press('Escape');
  const off = await p.evaluate(() => { const ids = new Set(); for (let i = 0; i < 40; i++) ids.add(newOrder().r.id); return [...ids]; });
  if (off.includes('eggs')) errs.push('menu off ignored');
  // мойка
  await p.evaluate(() => { G.st.dirty = 1; });
  for (let k = 0; k < 4; k++) { const pts = []; for (let i = 0; i <= 16; i++) pts.push([1470 + Math.cos(i / 16 * 6.28) * 50, 795 + Math.sin(i / 16 * 6.28) * 45]); const A = await sc(...pts[0]); await p.mouse.move(...A); await p.mouse.down(); for (const q of pts) await p.mouse.move(...await sc(...q)); await p.mouse.up(); }
  if (await p.evaluate(() => G.st.dirty) > 0) errs.push('plate still dirty');
  await p.evaluate(() => { G.st.weather = 'rain'; G.st.dayServed = 4; }); await p.waitForTimeout(600);
  await p.screenshot({ path: '/tmp/ck/shots/10_evening.png' });
  await p.keyboard.press('Tab'); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/ck/shots/11_hall.png' }); await p.keyboard.press('Tab');
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
