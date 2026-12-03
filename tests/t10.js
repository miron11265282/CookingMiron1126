// 0.9: режимы, моды, геймпад. Главное сохранение не портится.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.addInitScript(() => { if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 9, day: 4, served: 12, money: 777 })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  await p.click('#menu >> text=Режимы'); await p.waitForSelector('#modes'); await p.screenshot({ path: '/tmp/ck/shots/32_modes.png' });
  // испытание дня: 5 заданных блюд, идеальная подача через judge
  await p.click('#modes [data-mode=daily]'); await p.waitForTimeout(800);
  const q = await p.evaluate(() => G.orders.map(o => o.r.id)); if (q.length !== 3) errs.push('daily orders ' + q);
  for (let i = 0; i < 5; i++) {
    await p.evaluate(() => { const r = G.orders[0].r; G.plate = { parts: [], salt: r.salt }; for (const pt of r.parts) { const items = []; for (const [k, cut, n = 1] of pt.need || []) for (let j = 0; j < n; j++) items.push({ id: G.uid++, k, cut, a: 1.1, b: 1.1, ox: 0, oy: 0 }); if (pt.mix) { const of = {}; pt.mix.forEach(k => of[k] = 1); items.push({ id: G.uid++, k: 'mix', of, mixed: true, a: 1.1, b: 1.1, ox: 0, oy: 0 }); } G.plate.parts.unshift({ src: pt.src, items, stir: 1.2 }); } serve(); });
    await p.waitForTimeout(3600);
  }
  await p.waitForSelector('#modeend', { timeout: 5000 }); await p.screenshot({ path: '/tmp/ck/shots/33_daily.png' });
  const main1 = await p.evaluate(() => JSON.parse(localStorage.getItem('cookingmiron1126')));
  if (main1.money !== 777 || main1.served !== 12) errs.push('main save touched ' + main1.money + ' ' + main1.served);
  if (!(Object.values(main1.daily || {})[0] >= 400)) errs.push('daily score not stored ' + JSON.stringify(main1.daily));
  // песочница
  await Promise.all([p.waitForNavigation(), p.click('#modeend >> text=В главное меню')]); await p.waitForSelector('#menu');
  await p.click('#menu >> text=Режимы'); await p.click('#modes [data-mode=sandbox]'); await p.waitForTimeout(800);
  await p.keyboard.press('n'); await p.waitForSelector('#pickdish'); await p.click('#pickdish [data-r=ramen]');
  if ((await p.evaluate(() => G.orders[0].r.id)) !== 'ramen') errs.push('sandbox pick failed');
  const c0 = await p.evaluate(() => CAFE.count('tomato')); await p.evaluate(() => HOOK.take.every(f => f('tomato', { x: 0, y: 0 }))); if ((await p.evaluate(() => CAFE.count('tomato'))) !== c0) errs.push('sandbox stock used');
  await p.screenshot({ path: '/tmp/ck/shots/34_sandbox.png' });
  // моды
  await p.evaluate(() => localStorage.setItem('cookingmiron1126.mods', JSON.stringify([MODES.check({ name: 'Тест<b>', recipes: ['x1|Суп <img src=x>|Soup|100|1|pot:potato3,carrot3@c', 'bad|Плохой|Bad|100|1|pot:unicorn3@c'], palette: { wall: '#5a3a5a', counter: 'red' } })])));
  await p.reload(); await p.waitForSelector('#menu');
  const mod = await p.evaluate(() => [!!RBY.mod_x1, RBY.mod_x1?.ru, !RBY.mod_bad, PAL.wall]); if (!mod[0] || /[<>]/.test(mod[1]) || !mod[2]) errs.push('mod recipes ' + JSON.stringify(mod));
  await p.click('#menu >> text=Режимы'); await p.click('#modes [data-mode=mods]'); await p.waitForSelector('#mods'); await p.screenshot({ path: '/tmp/ck/shots/35_mods.png' });
  if (await p.$('#mods b b')) errs.push('mod name not escaped');
  await Promise.all([p.waitForNavigation(), p.click('#modback .btn')]); await p.waitForSelector('#menu'); await p.click('#menu .btn.big'); await p.waitForTimeout(600);
  if ((await p.evaluate(() => PAL.wall)) !== '#5a3a5a') errs.push('mod palette not applied');
  // геймпад: заглушка
  await p.evaluate(() => { const btn = () => ({ pressed: false, value: 0 }); window.__gp = { axes: [1, 0, 0, 0], buttons: Array.from({ length: 16 }, btn) }; navigator.getGamepads = () => [window.__gp]; });
  await p.waitForTimeout(500); const px = await p.evaluate(() => MODES.pad.x); if (!(px > 820)) errs.push('pad cursor did not move ' + px);
  await p.evaluate(() => { window.__gp.axes[0] = 0; window.__gp.buttons[5].pressed = true; }); await p.waitForTimeout(200);
  if ((await p.evaluate(() => G.tool)) === 5) errs.push('RB did not change tool');
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
