// 1.0: «Об игре», F1, приветствие после обновления.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.addInitScript(() => { if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 9, day: 3, money: 300, ver: '0.8.0' })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  const order = await p.$$eval('#menu .menu-card .btn', bs => bs.map(b => b.textContent)); if (!/Об игре/.test(order[order.length - 2])) errs.push('about order ' + order);
  await p.click('#menu >> text=Об игре'); await p.waitForSelector('#about'); await p.screenshot({ path: '/tmp/ck/shots/36_about.png' });
  if (!(await p.textContent('#about')).includes('Kevin MacLeod')) errs.push('no music credit');
  await p.keyboard.press('Escape'); if (await p.$('#about')) errs.push('esc did not close about');
  await p.click('#menu .btn.big'); await p.waitForTimeout(2000);
  if (!(await p.textContent('body')).includes('обновилась')) errs.push('no update toast');
  await p.keyboard.press('F1'); await p.waitForSelector('#keys'); await p.screenshot({ path: '/tmp/ck/shots/37_keys.png' });
  await p.keyboard.press('Escape'); if (await p.$('#keys') || await p.evaluate(() => G.paused)) errs.push('esc keys');
  const v = await p.evaluate(() => JSON.parse(localStorage.getItem('cookingmiron1126')).ver); await p.evaluate(() => save()); const v2 = await p.evaluate(() => JSON.parse(localStorage.getItem('cookingmiron1126')).ver); if (v2 !== await p.evaluate(() => GAME_VER)) errs.push('ver not saved ' + v + ' ' + v2);
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
