// 0.3: радио, станции, авторы, сэмплы кухни.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.message));
  await p.addInitScript(() => { if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 9, day: 3, served: 3, money: 500 })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  await p.click('#menu .btn.big'); await p.waitForTimeout(1500);
  if ((await p.evaluate(() => RADIO.tracks.length)) < 10) errs.push('few tracks');
  if (!(await p.evaluate(() => RADIO.cur && RADIO.cur.title))) errs.push('radio not playing');
  await p.keyboard.press('b'); await p.waitForSelector('#radio');
  await p.click('#radio [data-s=jazz]'); const c = await p.evaluate(() => RADIO.cur); if (!c || !c.tags.includes('jazz')) errs.push('jazz station wrong');
  await p.click('#radio summary'); await p.screenshot({ path: '/tmp/ck/shots/12_radio.png' });
  if ((await p.$$('#radio .credits .mk')).length < 10) errs.push('credits missing');
  await p.click('#radio [data-s=off]'); if (await p.evaluate(() => RADIO.cur)) errs.push('off still playing');
  await p.click('#radio [data-s=kitchen]');
  await p.keyboard.press('Escape');
  if (!(await p.evaluate(() => SND.has('sizzle') && SND.has('chop')))) errs.push('samples not loaded');
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
