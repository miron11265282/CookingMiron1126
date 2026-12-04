// 1.1: полка, подписи, и повар-робот готовит блюда, слушаясь только подсказок GUIDE.
const { chromium } = require('playwright');
const DISHES = process.argv.slice(2).length ? process.argv.slice(2) : ['potato', 'eggs', 'bliny', 'shchi', 'syrniki', 'borsch'];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.addInitScript(() => { if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 99, day: 9, money: 5000 })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu'); await p.click('#menu .btn.big'); await p.waitForTimeout(1200);
  if ((await p.$$('#shelf .btn')).length !== 10) errs.push('shelf buttons');
  await p.click('#shelf [data-k=market]'); if (!(await p.$('#market'))) errs.push('shelf market'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  const scr = async (x, y) => p.evaluate(([x, y]) => { const r = app.canvas.getBoundingClientRect(); return [r.left + root.x + x * root.scale.x, r.top + root.y + y * root.scale.y]; }, [x, y]);
  const drag = async (a, c) => { const [x1, y1] = await scr(a.x, a.y), [x2, y2] = await scr(c.x, c.y); await p.mouse.move(x1, y1); await p.mouse.down(); await p.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 4 }); await p.mouse.move(x2, y2, { steps: 4 }); await p.mouse.up(); };
  const click = async a => { const [x, y] = await scr(a.x, a.y); await p.mouse.click(x, y); };
  const tool = async i => p.keyboard.press(i === 5 ? 'q' : String(i + 1));
  const Zs = await p.evaluate(() => Z);
  let slot = 0; const free = () => ({ x: Zs.board.x + 110 + (slot++ % 4) * 100, y: Zs.board.y + 150 });
  const dest = s => /сковород/.test(s) ? Zs.pan : /кастрюл/.test(s) ? Zs.pot : /миск/.test(s) ? Zs.bowl : /тарелк/.test(s) ? Zs.plate : /доск/.test(s) ? free() : null;
  for (const id of DISHES) {
    await p.evaluate(id => { const o = G.orders[G.focus || 0]; o.r = RBY[id]; for (const n of ['pan', 'pot', 'bowl']) Object.assign(G[n], { items: [], heat: 0, salt: 0, stir: 0 }); G.board.length = 0; G.plate = { parts: [], salt: 0 }; G.mod.fry = 3; G.mod.boil = 3; PANTRY.splice(0, PANTRY.length, ...new Set([...PANTRY, ...RBY[id].parts.flatMap(pt => [...(pt.need || []).map(n => n[0]), ...(pt.mix || [])])])); }, id);
    let last = '', same = 0, steps = 0, ok = false; const log = [];
    while (steps++ < 300) {
      const h = await p.evaluate(() => { const n = GUIDE.next(); return n && { text: n.text, at: n.at, tool: n.tool }; }); if (process.env.DBG) console.error(h && h.text, await p.evaluate(() => JSON.stringify([G.pot.heat, G.pot.boil.toFixed(2), G.pot.items.map(i => i.a.toFixed(2)), G.paused, G.mod.boil])));
      if (!h) { errs.push(id + ': no hint'); break; }
      if (h.text === last) same++; else { same = 0; last = h.text; log.push(h.text); }
      if (same > (/жди|подожди/.test(h.text) ? 90 : 25)) { errs.push(id + ': stuck on ' + h.text + ' | ' + log.join(' > ')); break; }
      const t = h.text;
      if (/звонок/.test(t)) { const s = await p.evaluate(() => judge(G.orders[G.focus || 0].r, G.plate)); if (s.stars < 3) errs.push(id + ': stars ' + s.stars + ' ' + s.notes + ' | ' + log.join(' > ')); ok = true; break; }
      if (/Включи огонь/.test(t)) { await click(h.at); await click(h.at); }
      else if (/подожди|жди/.test(t)) { await p.waitForTimeout(1000); }
      else if (/Нарежь/.test(t)) { await tool(0); await drag({ x: h.at.x - 70, y: h.at.y - 60 }, { x: h.at.x + 70, y: h.at.y + 60 }); }
      else if (/Переверни/.test(t)) { await tool(1); await click(Zs.pan); }
      else if (/Помешай|Взбей/.test(t)) { await tool(h.tool); const [cx, cy] = await scr(h.at.x, h.at.y); await p.mouse.move(cx + 30, cy); await p.mouse.down(); for (let a = 0; a < 40; a++) await p.mouse.move(cx + Math.cos(a / 3) * 30, cy + Math.sin(a / 3) * 30); await p.mouse.up(); }
      else if (/Посоли/.test(t)) { await tool(4); await click(Zs.plate); }
      else { await tool(5); const d = dest(t.replace(/^\S+\s/, '').replace(/^.*?(?= в | на )/, '')); if (!d) { errs.push(id + ': unknown ' + t); break; } await drag(h.at, d); }
      await p.waitForTimeout(120);
      if (steps === 3 && id === DISHES[0]) await p.screenshot({ path: '/tmp/ck/shots/38_guide.png' });
    }
    if (!ok && !errs.some(e => e.startsWith(id))) errs.push(id + ': did not finish | ' + log.join(' > ')); console.error(id, ok ? 'ok' : 'FAIL');
  }
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
