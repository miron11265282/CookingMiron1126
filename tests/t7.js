// 0.6: сюжет. Главы идут по целям, комиксы, бабушкины рецепты, решение и концовки, тетрадь K.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.addInitScript(() => { if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ tut: 9, day: 3, served: 0, money: 100 })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  await p.click('#menu .btn.big'); await p.waitForSelector('#comic', { timeout: 5000 });
  await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/ck/shots/22_comic.png' });
  await p.click('#comic .row .btn'); await p.waitForTimeout(700);
  await p.screenshot({ path: '/tmp/ck/shots/23_goal.png' });
  if (!(await p.evaluate(() => document.getElementById('goal') && !document.getElementById('goal').hidden))) errs.push('goal hidden');
  const next = async () => { for (let k = 0; k < 4; k++) { await p.waitForTimeout(800); if (await p.$('#comic')) await p.click('#comic .row .btn'); } };
  // глава 1: 10 гостей
  await p.evaluate(() => { G.st.served += 10; }); await next();
  let s = await p.evaluate(() => G.st.story); if (s.ch !== 1 || s.gr.length !== 1) errs.push('ch1 ' + JSON.stringify(s));
  // глава 2
  await p.evaluate(() => { G.st.served += 30; for (let i = 0; i < 20; i++) G.st.rate.push(3); }); await next();
  s = await p.evaluate(() => G.st.story); if (s.ch < 2) errs.push('ch2 not done ' + await p.evaluate(() => CAFE.rating()));
  await p.evaluate(() => { G.st.money = 5000; }); await next();
  await p.evaluate(() => { G.st.stars3 += 12; }); await next();
  await p.evaluate(() => { G.st.story.oleg3 = 1; }); await next();
  await p.evaluate(() => { G.st.cu = { it: 1, jp: 1 }; }); await next();
  s = await p.evaluate(() => G.st.story); if (s.ch < 6) errs.push('expected ch7 got ' + (s.ch + 1));
  await p.evaluate(() => { G.st.story.done[6] = G.st.day; G.st.story.ch = 7; });
  await p.keyboard.press('k'); await p.waitForSelector('#storybook'); await p.screenshot({ path: '/tmp/ck/shots/24_notebook.png' });
  await p.click('#storybook .row .btn'); await p.waitForSelector('#decide');
  await p.click('#decide [data-end=home]'); await next();
  s = await p.evaluate(() => G.st.story); if (!s.end.home || s.done[7] === undefined) errs.push('ending failed ' + JSON.stringify(s));
  const got = await p.evaluate(() => Object.keys(G.st.ach)); for (const a of ['ch1', 'ch7', 'end_home']) if (!got.includes(a)) errs.push('no ach ' + a);
  if ((await p.evaluate(() => RECIPES.filter(r => r.cu === 'gr' && r.day === 0).length)) < 6) errs.push('grandma recipes not open');
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
