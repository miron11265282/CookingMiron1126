// 0.4: книга повара, навыки, приборы, декор, вывеска, достижения.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.addInitScript(() => { if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 9, day: 4, served: 30, stars3: 6, money: 5000, xp: 700 })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  await p.click('#menu .btn.big'); await p.waitForTimeout(800);
  if ((await p.evaluate(() => PROG.totalDecor)) < 200) errs.push('decor < 200');
  if ((await p.evaluate(() => PROG.A.length)) < 75) errs.push('ach < 75');
  await p.keyboard.press('p'); await p.waitForSelector('#book');
  await p.screenshot({ path: '/tmp/ck/shots/13_skills.png' });
  const pts = await p.evaluate(() => PROG.points()); if (pts < 2) errs.push('points ' + pts);
  await p.click('#book [data-sk=knife]'); await p.click('#book [data-sk=knife]');
  if ((await p.evaluate(() => G.mod.cut)) !== 2) errs.push('knife skill not applied');
  await p.click('#book [data-tab=gear]'); await p.click('#book [data-gear=stove]');
  if ((await p.evaluate(() => G.st.gear.stove)) !== 1) errs.push('gear not bought');
  await p.click('#book [data-tab=decor]');
  for (const [cat, i] of [['wall', 1], ['curtain', 2], ['clock', 0], ['plant', 3], ['garland', 1], ['counter', 3]]) { await p.click(`#book [data-cat=${cat}]`); await p.click(`#book .dc[data-i="${i}"]`); }
  await p.screenshot({ path: '/tmp/ck/shots/14_decor.png' });
  for (const [cat, i] of [['hallwall', 4], ['cloth', 8], ['art', 3], ['lamp', 3], ['rug', 2], ['sign', 5]]) { await p.click(`#book [data-cat=${cat}]`); await p.click(`#book .dc[data-i="${i}"]`); }
  await p.click('#book [data-tab=sign]'); await p.fill('#cn', 'Кафе у Мирона'); await p.press('#cn', 'Tab');
  await p.click('#book [data-tab=chef]'); await p.click('#book [data-apron="1"]'); await p.screenshot({ path: '/tmp/ck/shots/15_chef.png' });
  await p.click('#book [data-tab=ach]'); await p.screenshot({ path: '/tmp/ck/shots/16_ach.png' });
  const got = await p.evaluate(() => Object.keys(G.st.ach || {})); for (const a of ['sign', 'chef', 'srv25', 'sk1', 'dec10']) if (!got.includes(a)) errs.push('no ach ' + a);
  await p.click('#book .row .btn'); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/ck/shots/17_kitchen_decor.png' });
  await p.keyboard.press('Tab'); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/ck/shots/18_hall_decor.png' }); await p.keyboard.press('Tab');
  await p.reload(); await p.waitForSelector('#menu'); await p.click('#menu .btn.big'); await p.waitForTimeout(600);
  if ((await p.evaluate(() => PAL.wall)) !== '#3f6f8f') errs.push('decor not restored ' + await p.evaluate(() => PAL.wall));
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
