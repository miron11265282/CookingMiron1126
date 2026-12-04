// 0.8: онлайн на заглушке сервера (из контейнера Supabase недоступен). Вход, синхронизация, рейтинг, обмен рецептами, отзывы, нет связи.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  const db = { cooking_profiles: [{ id: 'u2', name: 'Аня<script>', cafe: 'Пышки у Ани', level: 3, served: 90, stars3: 40, rating: 4.6, day: 12, look: { eq: { sign: 2 } } }], cooking_scores: [{ uid: 'u2', name: 'Аня', score: 33, week: 0 }], cooking_recipes: [{ id: 7, author: 'u2', author_name: 'Аня', name: 'Пряная картошка', spec: { src: 'pan', items: [['potato', 3], ['chili', 2], ['nope', 1]], cook: 1, flip: 1, salt: 1, top: 'parsley' }, cooking_likes: [{ count: 4 }] }], cooking_reviews: [], cooking_saves: [], cooking_likes: [] };
  let down = false; const posts = [];
  await p.route('https://zzpppkjjajuexqupcvbw.supabase.co/**', async r => {
    if (down) return r.abort();
    const u = new URL(r.request().url()), m = r.request().method();
    if (u.pathname.startsWith('/auth/v1/')) return r.fulfill({ json: { access_token: 'tok', refresh_token: 'ref', expires_in: 3600, user: { id: 'u1' } } });
    const t = u.pathname.split('/').pop();
    if (m === 'POST') { const row = r.request().postDataJSON(); posts.push([t, row]); if (t === 'cooking_profiles') { db[t] = db[t].filter(x => x.id !== row.id); db[t].push(row); } else (db[t] = db[t] || []).push(row); return r.fulfill({ status: 201, body: '' }); }
    return r.fulfill({ json: db[t] || [] });
  });
  await p.addInitScript(() => { if (!localStorage.getItem('cookingmiron1126')) localStorage.setItem('cookingmiron1126', JSON.stringify({ story: { ch: 0, base: {}, seen: {}, gr: [], end: {}, off: 1 }, tut: 9, day: 9, served: 40, stars3: 12, money: 900 })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#menu');
  await p.click('#menu .btn.big'); await p.waitForTimeout(600);
  await p.keyboard.press('o'); await p.waitForSelector('#online #oname');
  await p.fill('#oname', 'Мирон'); await p.press('#oname', 'Tab'); await p.click('#online [data-cloud="1"]'); await p.click('#online #osync'); await p.waitForTimeout(600);
  if (!posts.some(x => x[0] === 'cooking_profiles' && x[1].name === 'Мирон')) errs.push('profile not sent'); if (!posts.some(x => x[0] === 'cooking_saves')) errs.push('cloud save not sent');
  await p.click('#online [data-tab=top]'); await p.waitForSelector('#online ol.board li'); await p.screenshot({ path: '/tmp/ck/shots/29_top.png' });
  if (await p.$('#online script')) errs.push('XSS: script tag rendered');
  await p.click('#online [data-tab=ex]'); await p.waitForSelector('#online [data-add]'); await p.click('#online [data-add="7"]');
  if (!(await p.evaluate(() => RBY.ex7 && RBY.ex7.parts[0].need.length === 2 && G.st.menu.ex7))) errs.push('swap recipe not added');
  await p.click('#online [data-tab=make]'); await p.fill('#rname', 'Мой омлет'); await p.selectOption('#radd', 'tomato'); await p.selectOption('#radd', 'egg'); await p.click('#online [data-cp="0"]');
  await p.screenshot({ path: '/tmp/ck/shots/30_make.png' }); await p.click('#rpub'); await p.waitForTimeout(500);
  if (!posts.some(x => x[0] === 'cooking_recipes' && x[1].name === 'Мой омлет' && x[1].spec.items[0][1] === 3)) errs.push('recipe not published ' + JSON.stringify(posts.filter(x => x[0] === 'cooking_recipes')));
  await p.click('#online [data-tab=cafes]'); await p.waitForSelector('#online [data-cafe]'); await p.click('#online [data-cafe=u2]'); await p.waitForSelector('#rtext');
  await p.fill('#rtext', 'Очень вкусно'); await p.click('#rsend'); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/ck/shots/31_visit.png' });
  if (!posts.some(x => x[0] === 'cooking_reviews' && x[1].text === 'Очень вкусно')) errs.push('review not sent');
  down = true; await p.click('#online .card > .row .btn'); await p.click('#online [data-tab=week]'); await p.waitForTimeout(600);
  if (!(await p.textContent('#opane')).includes('недоступен')) errs.push('offline message missing');
  const got = await p.evaluate(() => Object.keys(G.st.ach)); for (const a of ['online', 'publish', 'swap', 'review']) if (!got.includes(a)) errs.push('no ach ' + a);
  console.log(errs.join('\n') || 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
