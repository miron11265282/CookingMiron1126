// Трейлер версии: настоящая игра в Playwright, робот-повар слушается подсказок, титры поверх.
// node tools/trailer.js OUTDIR  (сервер: cd app && python3 -m http.server 8765)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/ck/trailer';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, recordVideo: { dir: OUT, size: { width: 1600, height: 900 } } });
  const p = await ctx.newPage(); const T0 = Date.now(), marks = [];
  const mark = n => marks.push([n, (Date.now() - T0) / 1000]);
  await p.addInitScript(() => {
    window.__full = true;
    localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 99, day: 9, money: 9000, served: 40, xx: { seen11: 1 }, kit: { own: {}, jar: 2600, town: {}, first: { stn: 1, rush: 1, sp: 1, deco: 1, upg: 1 }, last: null } }));
    addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style'); s.textContent = `#tcur{position:fixed;z-index:99;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:3px solid #21160f;background:rgba(255,246,224,.55);pointer-events:none;transition:transform .08s}#tcur.d{transform:scale(.7);background:rgba(242,165,22,.8)}
        #tcap{position:fixed;z-index:98;left:50%;top:150px;pointer-events:none;transform:translateX(-50%) rotate(-1deg);background:#21160f;color:#fff6e0;font:44px Neucha,sans-serif;padding:10px 34px 14px;border-radius:14px 5px 16px 6px;box-shadow:8px 10px 0 rgba(25,12,4,.4);white-space:nowrap;opacity:0;transition:opacity .35s}#tcap.on{opacity:1}
        #ttitle{position:fixed;inset:0;z-index:97;pointer-events:none;display:grid;place-items:center;align-content:center;gap:10px;background:#2f4a3a;color:#fff6e0;font-family:Neucha,sans-serif;text-align:center;transition:opacity .6s}#ttitle h1{font-size:120px;margin:0;color:#f2a516;text-shadow:6px 8px 0 #21160f}#ttitle p{font-size:46px;margin:0}#ttitle small{font-size:30px;opacity:.85}`;
      document.head.appendChild(s); const c = document.createElement('div'); c.id = 'tcur'; document.body.appendChild(c);
      addEventListener('pointermove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
      addEventListener('pointerdown', () => c.classList.add('d'), true); addEventListener('pointerup', () => c.classList.remove('d'), true);
    });
  });
  const cap = (s) => p.evaluate(s => { let c = document.getElementById('tcap'); if (!c) { c = document.createElement('div'); c.id = 'tcap'; document.body.appendChild(c); } if (!s) return c.classList.remove('on'); c.textContent = s; c.classList.add('on'); }, s);
  const title = (h, a, b2) => p.evaluate(([h, a, b2]) => { let t = document.getElementById('ttitle'); if (!t) { t = document.createElement('div'); t.id = 'ttitle'; document.body.appendChild(t); } t.style.opacity = 1; t.innerHTML = `<h1>${h}</h1><p>${a}</p><small>${b2 || ''}</small>`; }, [h, a, b2]);
  const untitle = () => p.evaluate(() => { const t = document.getElementById('ttitle'); if (t) t.style.opacity = 0; setTimeout(() => t && t.remove(), 700); });
  const wait = ms => p.waitForTimeout(ms);

  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  mark('title'); await title('CookingMiron1126', 'Версия 1.5: живая кухня', 'уютная готовка без таймеров'); await wait(3200);
  await p.evaluate(() => document.querySelector('#menu .btn.big').click()); await wait(900); await untitle(); await wait(600);
  await p.evaluate(() => { document.querySelectorAll('#news').forEach(n => n.remove()); G.paused = false; G.dayLen = 99; });

  const scr = async (x, y) => p.evaluate(([x, y]) => { const r = app.canvas.getBoundingClientRect(); return [r.left + root.x + x * root.scale.x, r.top + root.y + y * root.scale.y]; }, [x, y]);
  const drag = async (a, c) => { const [x1, y1] = await scr(a.x, a.y), [x2, y2] = await scr(c.x, c.y); await p.mouse.move(x1, y1, { steps: 6 }); await p.mouse.down(); await p.mouse.move((x1 + x2) / 2, (y1 + y2) / 2 - 40, { steps: 10 }); await p.mouse.move(x2, y2, { steps: 10 }); await p.mouse.up(); };
  const click = async a => { const [x, y] = await scr(a.x, a.y); await p.mouse.move(x, y, { steps: 8 }); await p.mouse.down(); await wait(60); await p.mouse.up(); };
  const tool = async i => p.keyboard.press(i === 5 ? 'q' : String(i + 1));
  const Zs = await p.evaluate(() => Z);
  let slot = 0; const free = () => ({ x: Zs.board.x + 110 + (slot++ % 4) * 100, y: Zs.board.y + 150 });
  const dest = s => /сковород/.test(s) ? Zs.pan : /кастрюл/.test(s) ? Zs.pot : /миск/.test(s) ? Zs.bowl : /тарелк/.test(s) ? Zs.plate : /доск/.test(s) ? free() : null;
  async function cook(id, fast = 3) {
    await p.waitForFunction(() => !G.busy, null, { timeout: 20000 }).catch(() => { }); await p.evaluate(() => { G.st.dirty = 0; });
    await p.evaluate(([id, f]) => { const o = G.orders[0]; o.r = RBY[id]; refreshTickets?.(); refreshCard(); for (const n of ['pan', 'pot', 'bowl']) Object.assign(G[n], { items: [], heat: 0, salt: 0, stir: 0 }); G.board.length = 0; G.plate = { parts: [], salt: 0 }; G.mod.fry = f; G.mod.boil = f; PANTRY.splice(0, PANTRY.length, ...new Set([...PANTRY, ...RBY[id].parts.flatMap(pt => [...(pt.need || []).map(n => n[0]), ...(pt.mix || [])])])); }, [id, fast]);
    let last = '', same = 0;
    for (let s = 0; s < 200; s++) {
      const h = await p.evaluate(() => { const n = GUIDE.next(); return n && { text: n.text, at: n.at, tool: n.tool }; }); if (!h) return;
      if (h.text === last) same++; else { same = 0; last = h.text; } if (same > 60) return;
      const t = h.text;
      if (/звонок/.test(t)) { await p.evaluate(() => { try { serve(); } catch (e) { return e.stack; } }).then(r => r && console.error('SERVE', r)); return; }
      if (/Включи огонь/.test(t)) { await click(h.at); await click(h.at); }
      else if (/подожди|жди/.test(t)) await wait(500);
      else if (/Нарежь/.test(t)) { await tool(0); await drag({ x: h.at.x - 70, y: h.at.y - 60 }, { x: h.at.x + 70, y: h.at.y + 60 }); }
      else if (/Переверни/.test(t)) { await tool(1); await click(Zs.pan); }
      else if (/Помешай|Взбей/.test(t)) { await tool(h.tool); const [cx, cy] = await scr(h.at.x, h.at.y); await p.mouse.move(cx + 30, cy, { steps: 5 }); await p.mouse.down(); for (let a = 0; a < 40; a++) await p.mouse.move(cx + Math.cos(a / 3) * 30, cy + Math.sin(a / 3) * 30); await p.mouse.up(); }
      else if (/Посоли/.test(t)) { await tool(4); await click(Zs.plate); }
      else { await tool(5); const d = dest(t.replace(/^\S+\s/, '').replace(/^.*?(?= в | на )/, '')); if (!d) return; await drag(h.at, d); }
      await wait(160);
    }
  }
  // 1. подсказки
  mark('guide'); await cap('Подсказка покажет каждый шаг'); await cook('eggs', 5); await wait(1500); await cap('');
  // 2. идеальная подача, серия
  mark('combo'); await cap('Идеально? Конфетти и серия подряд'); await wait(1200); for (let i = 0; i < 3; i++) { await p.waitForFunction(() => !G.busy, null, { timeout: 15000 }).catch(() => { }); await p.evaluate(() => { G.st.dirty = 0; const r = G.orders[0].r; G.plate = { parts: [], salt: r.salt }; for (const pt of r.parts) { const items = []; for (const [k, cut, n = 1] of pt.need || []) for (let j = 0; j < n; j++) items.push({ id: G.uid++, k, cut, a: 1.1, b: 1.1, ox: (j - n / 2) * 20, oy: 0 }); if (pt.mix) { const of = {}; pt.mix.forEach(k => of[k] = 1); items.push({ id: G.uid++, k: 'mix', of, mixed: true, a: 1.1, b: 1.1, ox: 0, oy: 0 }); } G.plate.parts.push({ src: pt.src, items, stir: 1.2, stn: pt.stn || (pt.src === 'pot' ? 'pot' : pt.src === 'pan' ? 'pan' : null) }); } }); await wait(700); await p.evaluate(() => { try { serve(); } catch (e) { return e.stack; } }).then(r => r && console.error('SERVE', r)); await wait(2600); } await cap('');
  // 3. особые гости и час пик
  mark('guests'); await p.evaluate(() => { let o; for (let i = 0; i < 300 && !(o && o.sp); i++) o = newOrder(); G.orders[1] = o; G.focus = 1; refreshTickets?.(); refreshCard(); });
  await cap('Особые гости со своими желаниями'); await wait(2800);
  await cap('Час пик, только если сам захочешь'); const rb = await p.$('#rush'); if (rb && await rb.isVisible()) { const bx = await rb.boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2, { steps: 12 }); await wait(300); await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); }
  await wait(2200); await p.evaluate(() => { G.focus = 0; refreshCard(); }); await cap('');
  // 4. приборы
  mark('stations'); await cap('Духовка, гриль, блендер, кофемашина');
  const pick = async (side, k) => { const c = await p.$(`#stn-${side} .stncur`); const bx = await c.boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2, { steps: 10 }); await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await wait(700); if (!(await p.isVisible(`#stn-${side} [data-s=${k}]`))) { console.error('menu fallback', side, k); await p.evaluate(sd => { document.getElementById('stn-' + sd).dataset.open = '1'; STATIONS.chipsDom(); }, side); await wait(300); } const o = await p.$(`#stn-${side} [data-s=${k}]`); const ob = await o.boundingBox(); await p.mouse.move(ob.x + ob.width / 2, ob.y + ob.height / 2, { steps: 10 }); await p.mouse.click(ob.x + ob.width / 2, ob.y + ob.height / 2); await wait(900); };
  await pick('a', 'oven'); await p.evaluate(() => { G.orders[0].r = RBY.bakedpot; refreshCard(); G.pot.heat = 2; }); await wait(1200);
  await pick('b', 'grill'); await p.evaluate(() => { G.orders[0].r = RBY.steak; refreshCard(); G.pan.heat = 2; }); await wait(1000);
  await cap('…и вторая сковорода'); await pick('a', 'pan2'); await wait(1400);
  await pick('a', 'coffee'); await p.evaluate(() => { G.orders[0].r = RBY.cappuccino; refreshCard(); G.pan.heat = 0; }); await wait(1400); await cap('');
  await p.evaluate(() => { G.pot.heat = 0; });
  // 5. кухня
  mark('kitchen'); await p.keyboard.press('u'); await p.waitForSelector('#kitchen'); await cap('Улучшения кухни и копилка для города');
  for (const u of ['knife', 'fridge']) { const e = await p.$(`#kitchen [data-u=${u}]`); const bx = await e.boundingBox(); await p.mouse.move(bx.x + 20, bx.y + 12, { steps: 10 }); await p.mouse.click(bx.x + 20, bx.y + 12); await wait(900); }
  await p.mouse.wheel(0, 500); await wait(1400); await p.evaluate(() => { document.getElementById('kitchen').remove(); G.paused = false; }); await cap('');
  // 6. мини-игры
  mark('minis'); await p.keyboard.press('y'); await p.waitForSelector('#minis'); await cap('Мини-игры: лепи пельмени'); await wait(900); await p.click('#minis [data-g=lepka]'); await p.waitForSelector('#lepka canvas');
  const box = await (await p.$('#lepka canvas')).boundingBox(); const sx = box.width / 700, sy = box.height / 420;
  for (let i = 0; i < 8; i++) { const a = Math.PI + i / 7 * Math.PI; await p.mouse.move(box.x + (350 + Math.cos(a) * 170) * sx, box.y + (250 + Math.sin(a) * 120) * sy, { steps: 6 }); await p.mouse.down(); await wait(80); await p.mouse.up(); await wait(120); }
  await wait(1000); await p.click('#lepka .card > .row .btn'); await wait(300);
  await p.keyboard.press('y'); await p.waitForSelector('#minis'); await cap('…и угадывай специи по запаху'); await p.click('#minis [data-g=spice]'); await p.waitForSelector('#spice [data-k]'); await wait(1800);
  const sb = await (await p.$('#spice [data-k]')).boundingBox(); await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2, { steps: 10 }); await p.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2); await wait(1600);
  await p.evaluate(() => { document.getElementById('spice')?.remove(); G.paused = false; }); await cap('');
  // 7. финал
  mark('end'); await cap('В декабре за окном снег'); await wait(3500); await cap('');
  await title('CookingMiron1126 1.5', 'Скачать бесплатно: miron11265282.github.io/CookingMiron1126', 'github.com/miron11265282<br>t.me/miron1126<br>Музыка: Kevin MacLeod, «Life of Riley» (incompetech.com), CC BY 4.0'); await wait(4500);
  mark('stop'); const vp = await p.video().path(); await ctx.close(); await b.close();
  require('fs').writeFileSync(OUT + '/marks.json', JSON.stringify({ video: vp, marks }));
  console.log(vp, JSON.stringify(marks));
})();
