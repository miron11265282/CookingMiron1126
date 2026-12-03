// 0.5: кухни мира. Каждое блюдо можно приготовить идеально, продукты нарисованы, холодильник подстраивается.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.addInitScript(() => { if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 9, day: 9, served: 40, money: 20000 })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  await p.click('#menu .btn.big'); await p.waitForTimeout(600);
  const n = await p.evaluate(() => RECIPES.length); if (n < 150) errs.push('recipes ' + n);
  const bad = await p.evaluate(() => {
    const out = [];
    for (const r of RECIPES) for (const pt of r.parts) {
      for (const [k, cut] of pt.need || []) { if (!INGR[k]) out.push(r.id + ': no ' + k); else { if (cut && !INGR[k].cut) out.push(r.id + ': cannot cut ' + k); if (pt.src === 'top' && !INGR[k].top) out.push(r.id + ': not top ' + k); if (pt.src === 'pan' && k === 'smetana') out.push(r.id + ': smetana pan'); } }
      for (const k of pt.mix || []) if (!INGR[k]?.mx) out.push(r.id + ': not mixable ' + k);
    }
    for (const r of RECIPES) {
      const plate = { parts: [], salt: r.salt };
      for (const pt of r.parts) {
        const items = [];
        for (const [k, cut, cnt = 1] of pt.need || []) for (let i = 0; i < cnt; i++) items.push({ k, cut, a: 1.1, b: 1.1 });
        if (pt.mix) { const of = {}; pt.mix.forEach(k => of[k] = 1); items.push({ k: 'mix', of, mixed: true, a: 1.1, b: 1.1 }); }
        plate.parts.unshift({ src: pt.src, items, stir: 1.2 });
      }
      const j = judge(r, plate); if (j.stars < 3) out.push(r.id + ': ideal ' + j.score + ' ' + j.notes.join(','));
      if (!steps(r).length) out.push(r.id + ': no steps');
    }
    return out;
  });
  errs.push(...bad.slice(0, 30));
  await p.evaluate(() => { const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900; const c = cv.getContext('2d'); c.fillStyle = '#6b4128'; c.fillRect(0, 0, 1600, 900); INGR_KEYS.forEach((k, i) => { c.save(); c.translate(70 + (i % 12) * 130, 70 + (i / 12 | 0) * 140); drawWhole(c, k, .85); c.restore(); txt(c, NAME(k), 70 + (i % 12) * 130, 128 + (i / 12 | 0) * 140, 16, '#fff6e0', 'center'); }); const im = document.createElement('img'); im.id = 'sheet'; im.src = cv.toDataURL(); im.style.cssText = 'position:fixed;inset:0;z-index:99;width:1600px'; document.body.appendChild(im); });
  await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/ck/shots/19_ingredients.png' }); await p.evaluate(() => { document.getElementById('sheet').style.display = 'none'; });
  await p.keyboard.press('g'); await p.waitForSelector('#world');
  for (const k of ['it', 'jp', 'ds', 'cf']) await p.click(`#world [data-cu=${k}]`);
  await p.screenshot({ path: '/tmp/ck/shots/20_world.png' });
  await p.click('#world .row .btn');
  await p.evaluate(() => { G.orders = [RBY.margherita, RBY.ramen, RBY.cappuccino].map(r => ({ ...newOrder(), r })); refreshTickets(); refreshCard(); });
  if (!(await p.evaluate(() => PANTRY.includes('dough') && PANTRY.includes('noodles') && PANTRY.includes('coffee')))) errs.push('pantry not adapted ' + await p.evaluate(() => PANTRY.join()));
  await p.evaluate(() => { G.plate = { parts: [{ src: 'pan', items: [{ k: 'dough', cut: 0, a: 1.1, b: 1.1, ox: 0, oy: 0, id: 1 }, { k: 'tomatosauce', cut: 0, a: 1.1, b: 1.1, ox: 10, oy: 4, id: 2 }, { k: 'cheese', cut: 2, a: 1.1, b: 1.1, ox: -10, oy: 6, id: 3 }], stir: 0 }, { src: 'top', items: [{ k: 'basil', cut: 0, a: 0, b: 0, ox: 0, oy: 0, id: 4 }], stir: 0 }, { src: 'top', items: [{ k: 'mint', cut: 0, a: 0, b: 0, ox: 0, oy: 0, id: 5 }], stir: 0 }], salt: 1 }; });
  const j = await p.evaluate(() => judge(RBY.margherita, G.plate)); if (!j.notes.some(x => x.includes('подача'))) errs.push('no plating bonus ' + JSON.stringify(j));
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/ck/shots/21_world_kitchen.png' });
  await p.keyboard.press('r'); await p.waitForSelector('#market'); if ((await p.$$('#market [data-k]')).length < 30) errs.push('market small'); await p.keyboard.press('Escape');
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
