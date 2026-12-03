// Запуск: меню, обучение до подачи первой яичницы, скриншоты.
// node tests/t1.js [папка_для_скриншотов]   (сервер: python3 -m http.server 8765 в app/)
const { chromium } = require('playwright');
const out = process.argv[2] || '/tmp/ck/shots'; require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu', { timeout: 15000 }); await p.waitForTimeout(500);
  await p.screenshot({ path: out + '/1_menu.png' });
  await p.click('#menu .btn.big'); await p.waitForTimeout(1200);
  await p.screenshot({ path: out + '/2_start.png' });
  const sc = (x, y) => p.evaluate(([x, y]) => { const r = app.canvas.getBoundingClientRect(); return [r.left + root.x + x * root.scale.x, r.top + root.y + y * root.scale.y]; }, [x, y]);
  const drag = async (a, b2) => { const A = await sc(...a), B = await sc(...b2); await p.mouse.move(...A); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(A[0] + (B[0] - A[0]) * i / 8, A[1] + (B[1] - A[1]) * i / 8); await p.mouse.up(); await p.waitForTimeout(150); };
  const click = async (x, y) => { const A = await sc(x, y); await p.mouse.click(...A); await p.waitForTimeout(150); };
  const crate = k => { const i = ['tomato', 'potato', 'onion', 'carrot', 'beet', 'cabbage', 'mushroom', 'cucumber', 'egg', 'milk', 'flour', 'tvorog', 'buckwheat', 'pelmeni', 'smetana'].indexOf(k); return [30 + (i % 5) * 96 + 48, 642 + (i / 5 | 0) * 82 + 40]; };
  const st = () => p.evaluate(() => ({ tut: G.st.tut, board: G.board.map(i => i.k + i.cut), pan: G.pan.items.map(i => i.k + i.cut), heat: G.pan.heat, salt: totalSalt(), plate: G.plate.parts.length, money: G.st.money }));
  await drag(crate('tomato'), [300, 460]);
  await p.keyboard.press('1');
  for (let i = 0; i < 3; i++) await drag([290 + i * 14, 380], [300 + i * 14, 560]);
  await p.mouse.move(...await sc(420, 420));
  await p.screenshot({ path: out + '/3_cut.png' });
  await p.keyboard.press('q'); await drag([300, 460], [880, 500]);
  await click(900, 724); await click(900, 724);
  await drag(crate('egg'), [900, 540]); await drag(crate('egg'), [940, 470]);
  await p.keyboard.press('5'); await click(900, 480);
  console.log(JSON.stringify(await st()));
  await p.waitForTimeout(4000); await p.screenshot({ path: out + '/4_fry.png' });
  await p.evaluate(() => G.pan.items.forEach(i => i.a = 1.05)); await p.waitForTimeout(300);
  await p.keyboard.press('q'); await drag([960, 560], [1470, 795]);
  await p.screenshot({ path: out + '/5_plate.png' });
  await click(930, 222); await p.waitForTimeout(800);
  await p.screenshot({ path: out + '/6_served.png' });
  const s = await st(); console.log(JSON.stringify(s));
  if (s.tut !== 9 || s.money <= 0) errs.push('tutorial not finished');
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
