const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
await p.addInitScript(() => localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 9 })));
await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
const d = await p.evaluate(() => ({ cu: Object.fromEntries(Object.entries(WORLD.CU).map(([k, c]) => [k, { ru: c.ru, col: c.col, price: c.price }])),
  r: RECIPES.concat(STORY.GRR.filter(g => !RBY[g.id] || true)).map(r => ({ id: r.id, ru: r.ru, en: r.en, price: r.price, cu: r.cu || 'ru', day: r.day, ing: [...new Set(r.parts.flatMap(p => [...(p.need || []).map(n => n[0]), ...(p.mix || []), ...(p.top ? [p.top] : [])]))].map(k => INGR[k] ? INGR[k].ru : k), st: steps(r) })) }));
require('fs').writeFileSync('/tmp/wiki.json', JSON.stringify(d)); console.log(d.r.length, JSON.stringify(d.r[0]), JSON.stringify(d.r[d.r.length-1]).slice(0,400)); await b.close(); })();
