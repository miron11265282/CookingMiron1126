// Логика блюд: борщ, блины, гречка, салат собираются «идеально»; конец дня открывает рецепт.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.message));
  await p.addInitScript(() => localStorage.setItem('cookingmiron1126', JSON.stringify({ tut: 9, day: 8, served: 3 })));
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  await p.click('#menu .btn.big'); await p.waitForTimeout(600);
  const res = await p.evaluate(() => {
    const mk = (k, cut = 0, a = 1, b = 1) => ({ ...mkItem(k), cut, a, b });
    const out = {};
    const run = (id, plate) => { const r = RBY[id]; const j = judge(r, plate); out[id] = j.stars + ' ' + j.notes.join('|'); };
    run('borsch', { salt: 2, parts: [{ src: 'pot', stir: 1, items: [mk('beet', 3), mk('potato', 3), mk('cabbage', 3), mk('carrot', 2)] }, { src: 'top', items: [mk('smetana')] }] });
    run('bliny', { salt: 0, parts: [{ src: 'pan', stir: 0, items: [{ ...mk('mix'), of: { flour: 1, milk: 1, egg: 1 }, mixed: true }] }, { src: 'top', items: [mk('smetana')] }] });
    run('grechka', { salt: 1, parts: [{ src: 'pot', items: [mk('buckwheat')] }, { src: 'pan', items: [mk('mushroom', 3), mk('onion', 2)] }] });
    run('salad', { salt: 1, parts: [{ src: 'bowl', stir: 1, items: [mk('cucumber', 3), mk('tomato', 3), mk('onion', 1)] }, { src: 'top', items: [mk('smetana')] }] });
    run('potato', { salt: 2, parts: [{ src: 'pan', items: [mk('potato', 4, 1, .2), mk('onion', 2, 1, .2)] }] });
    run('eggs', { salt: 3, parts: [{ src: 'pan', items: [mk('tomato', 3, 2.0, 0), mk('egg', 0, 2, 0)] }] });
    // настоящая готовка в миске: блинное тесто
    G.bowl.items.push(mkItem('flour'), mkItem('milk'), mkItem('egg')); G.bowl.stir = 1.1; pourBowl('pan');
    out.pour = G.pan.items.map(i => i.k + JSON.stringify(i.of) + i.mixed).join();
    return out;
  });
  console.log(JSON.stringify(res, null, 1));
  const bad = ['borsch', 'bliny', 'grechka', 'salad'].filter(k => !res[k].startsWith('3'));
  if (bad.length) errs.push('not perfect: ' + bad);
  if (!res.potato.startsWith('2') && !res.potato.startsWith('1')) errs.push('flip check');
  // конец дня
  await p.evaluate(() => { G.st.dayServed = 4; G.plate.parts.push({ src: 'pan', items: [mkItem('egg')], stir: 0 }); serve(); });
  await p.waitForTimeout(3800); await p.screenshot({ path: '/tmp/ck/shots/7_dayend.png' });
  if (!(await p.$('#dayend'))) errs.push('no day end');
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
