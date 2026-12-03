// 0.8 Онлайн (O): профиль, общий рейтинг, турнир недели, облачное сохранение, обмен рецептами, кафе друзей и отзывы, мост в Miron Hub.
'use strict';
const ONLINE = (() => {
  const URL0 = 'https://rkoezslxozormipeyutc.supabase.co', KEY = 'sb_publishable_uo17vCXdPHkBC8g2pm2ocg_XQwHXVcn', AK = 'cookingmiron1126.auth';
  const st = () => G.st, on = () => st().online || (st().online = { name: '', auto: 1 });
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const week = () => Math.floor((Date.now() / 864e5 + 3) / 7);
  let auth = null; try { auth = JSON.parse(localStorage.getItem(AK)); } catch (e) { }

  /* ---------- вход без пароля (анонимный аккаунт Supabase) ---------- */
  async function req(path, o = {}) {
    const h = { apikey: KEY, 'Content-Type': 'application/json', ...(o.headers || {}) };
    if (auth?.access_token && !o.noAuth) h.Authorization = 'Bearer ' + auth.access_token;
    const r = await fetch(URL0 + path, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined });
    if (!r.ok) { const t = await r.text(); const e = new Error(r.status + ' ' + t.slice(0, 160)); e.status = r.status; throw e; }
    return r.status === 204 ? null : r.headers.get('content-type')?.includes('json') ? r.json() : r.text();
  }
  const keep = a => { auth = { ...a, exp: Date.now() + (a.expires_in || 3600) * 1000 - 60000 }; localStorage.setItem(AK, JSON.stringify(auth)); };
  async function login() {
    if (auth?.access_token && auth.exp > Date.now()) return auth;
    if (auth?.refresh_token) { try { keep(await req('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: auth.refresh_token }, noAuth: true })); return auth; } catch (e) { } }
    keep(await req('/auth/v1/signup', { method: 'POST', body: { data: { game: 'cooking' } }, noAuth: true })); return auth;
  }
  const uid = () => auth?.user?.id;
  const rest = async (path, o) => { await login(); return req('/rest/v1/' + path, o); };
  const upsert = (t, row) => rest(t, { method: 'POST', body: row, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } });

  /* ---------- синхронизация ---------- */
  function profileRow() {
    const s = st(); return { id: uid(), name: on().name.slice(0, 24) || T('Повар', 'Chef'), cafe: (s.cafeName || T('Бабушкино кафе', 'Grandma’s Cafe')).slice(0, 28), level: PROG.level(), served: s.served | 0, stars3: s.stars3 | 0, rating: CAFE.rating(), day: s.day, dishes: Object.keys(s.best || {}).length, look: { chef: s.chef || {}, eq: s.eq || {}, sub: s.cafeSub || '' }, updated_at: new Date().toISOString() };
  }
  async function sync(manual) {
    if (!on().name) { if (manual) UI.toast(T('Сначала придумай имя повара', 'Pick a chef name first')); return false; }
    try {
      await login(); const s = st(), w = s.wk && s.wk.w === week() ? s.wk.s : 0;
      await upsert('cooking_profiles', profileRow());
      await upsert('cooking_scores', { uid: uid(), week: week(), name: on().name.slice(0, 24), score: w, updated_at: new Date().toISOString() });
      if (on().cloud) await upsert('cooking_saves', { id: uid(), data: s, updated_at: new Date().toISOString() });
      on().last = Date.now(); save(); if (manual) UI.toast(T('Синхронизировано', 'Synced')); return true;
    } catch (e) { if (manual) UI.toast(T('Нет связи с сервером. Игра работает и без него.', 'No connection to the server. The game works without it.')); console.warn('online', e.message); return false; }
  }
  HOOK.serve.push((o, j) => { const s = st(); if (!s.wk || s.wk.w !== week()) s.wk = { w: week(), s: 0 }; s.wk.s += j.stars; });
  HOOK.day.push(() => { if (on().auto && on().name) sync(false); hub(); });

  /* ---------- свои рецепты из обмена ---------- */
  function toRecipe(x) {
    const sp = x.spec || {}; if (!['pan', 'pot', 'bowl'].includes(sp.src)) return null;
    const need = (sp.items || []).slice(0, 5).filter(([k, c]) => INGR[k] && (!c || INGR[k].cut) && k !== 'smetana').map(([k, c]) => [k, Math.max(0, Math.min(6, c | 0)), 1]);
    if (!need.length) return null;
    const p = { src: sp.src, need }; if (sp.cook) p.cook = sp.src === 'pot' ? [.8, 2.2] : [.8, 1.4]; if (sp.flip && sp.src === 'pan') p.flip = true; if (sp.stir) p.stir = true;
    const parts = [p]; if (sp.top && INGR[sp.top]?.top) parts.push({ src: 'top', need: [[sp.top, 0, 1]] });
    const nm = String(x.name).replace(/[<>&"]/g, '').slice(0, 40); return { id: 'ex' + x.id, ru: nm, en: nm, price: 110 + need.length * 25 + (sp.cook ? 30 : 0), salt: Math.max(0, Math.min(3, sp.salt | 0)), day: 0, cu: 'ex', author: String(x.author_name || '').slice(0, 24), parts };
  }
  function loadCustom() { for (const x of st().custom || []) { const r = toRecipe(x); if (r && !RBY[r.id]) { RECIPES.push(r); RBY[r.id] = r; if (!st().menu?.[r.id] && st().menu) st().menu[r.id] = { on: true, price: r.price }; } } }
  HOOK.start.push(loadCustom);

  /* ---------- Miron Hub ---------- */
  function hub() {
    if (!window.mironHub?.report) return; const s = st();
    window.mironHub.report({ level: PROG.level(), money: s.money + ' ₽', day: s.day, served: s.served, achievements: PROG.A.map(a => ({ id: a.id, icon: '🍳', name: T(a.ru, a.en), desc: '', got: !!s.ach?.[a.id] })) });
  }
  HOOK.start.push(hub);

  /* ---------- окно ---------- */
  let tab = 'me', ed = { name: '', src: 'pan', items: [], cook: 1, flip: 0, stir: 0, salt: 1, top: '' };
  const loading = () => `<p class="sub" aria-live="polite">${T('Загружаю…', 'Loading…')}</p>`;
  const offline = e => `<p class="sub">${T('Сервер недоступен. Проверь интернет. Игра работает и без онлайна.', 'The server is not reachable. Check the internet. The game works offline too.')}</p><small>${esc(e?.status || '')}</small>`;
  async function panel(t) {
    if (t) tab = t; const o = UI.overlayEl('online'); G.paused = true; const s = st(), me = on();
    const tabs = [['me', 'Профиль', 'Profile'], ['top', 'Рейтинг', 'Top chefs'], ['week', 'Турнир недели', 'Weekly cup'], ['ex', 'Обмен рецептами', 'Recipe swap'], ['make', 'Мой рецепт', 'My recipe'], ['cafes', 'Кафе друзей', 'Friends’ cafes']];
    o.innerHTML = `<div class="card set-card wide book online"><h2>${T('Онлайн', 'Online')}</h2><div class="seg tabs2" role="tablist">${tabs.map(([k, ru, en]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}" aria-pressed="${k === tab}">${T(ru, en)}</button>`).join('')}</div><div class="pane" id="opane">${loading()}</div><div class="row"></div></div>`;
    o.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => panel(b.dataset.tab));
    o.querySelector('.card > .row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { o.remove(); G.paused = false; }, 'big'));
    const pane = o.querySelector('#opane'), my = tab;
    const put = h => { if (tab === my && document.body.contains(pane)) pane.innerHTML = h; return document.body.contains(pane) && tab === my; };
    try {
      if (tab === 'me') {
        put(`<label>${T('Имя повара (видно другим)', 'Chef name (others see it)')}<input id="oname" maxlength="24" value="${esc(me.name)}" autocomplete="nickname" spellcheck="false" placeholder="${T('например, Мирон', 'e.g. Miron')}"></label>
          <label>${T('Синхронизация каждое утро', 'Sync every morning')}<span class="seg"><button data-auto="1" aria-pressed="${!!me.auto}">${T('Да', 'Yes')}</button><button data-auto="0" aria-pressed="${!me.auto}">${T('Нет', 'No')}</button></span></label>
          <label>${T('Сохранение в облаке', 'Cloud save')}<span class="seg"><button data-cloud="1" aria-pressed="${!!me.cloud}">${T('Включено', 'On')}</button><button data-cloud="0" aria-pressed="${!me.cloud}">${T('Выключено', 'Off')}</button></span></label>
          <p class="sub">${me.last ? T('Последняя синхронизация: ', 'Last sync: ') + new Date(me.last).toLocaleString() : T('Ещё не синхронизировано.', 'Not synced yet.')} ${T('Аккаунт создаётся сам, без почты и пароля.', 'The account is created automatically, no email or password.')}</p>
          <div class="row left"><button class="btn" id="osync">${T('Синхронизировать', 'Sync now')}</button><button class="btn" id="oload">${T('Загрузить из облака', 'Load from the cloud')}</button></div>`);
        const nm = pane.querySelector('#oname'); nm.onchange = () => { me.name = nm.value.trim().slice(0, 24); save(); };
        pane.querySelectorAll('[data-auto]').forEach(b => b.onclick = () => { me.auto = +b.dataset.auto; save(); panel(); });
        pane.querySelectorAll('[data-cloud]').forEach(b => b.onclick = () => { me.cloud = +b.dataset.cloud; save(); panel(); });
        pane.querySelector('#osync').onclick = async () => { me.name = nm.value.trim().slice(0, 24); save(); if (await sync(true)) { EV('online'); panel(); } };
        pane.querySelector('#oload').onclick = async () => {
          try { const r = await rest('cooking_saves?select=data,updated_at&id=eq.' + (await login(), uid())); if (!r.length) return UI.toast(T('В облаке пока пусто', 'Nothing in the cloud yet'));
            if (!window.confirm(T('Заменить текущую игру сохранением из облака от ', 'Replace the current game with the cloud save from ') + new Date(r[0].updated_at).toLocaleString() + '?')) return;
            G.st = Object.assign(DEF(), r[0].data); save(); location.reload(); } catch (e) { UI.toast(T('Нет связи с сервером', 'No connection')); }
        };
      } else if (tab === 'top') {
        const r = await rest('cooking_profiles?select=id,name,cafe,level,served,stars3,rating&order=stars3.desc,served.desc&limit=30');
        put(`<p class="sub">${T('Лучшие повара по идеальным блюдам.', 'Top chefs by perfect dishes.')}</p><ol class="board">${r.map(x => `<li class="${x.id === uid() ? 'me' : ''}"><b>${esc(x.name)}</b> <span>${esc(x.cafe)}</span><small>${T('ур.', 'lv')} ${x.level} · ★${(+x.rating).toFixed(1)} · ${x.stars3} ${T('идеальных', 'perfect')}</small></li>`).join('') || `<li>${T('Пока никого. Будь первым!', 'Nobody yet. Be the first!')}</li>`}</ol>`);
      } else if (tab === 'week') {
        const r = await rest(`cooking_scores?select=uid,name,score&week=eq.${week()}&order=score.desc&limit=30`), w = s.wk && s.wk.w === week() ? s.wk.s : 0;
        const left = 7 - ((Math.floor(Date.now() / 864e5) + 3) % 7);
        put(`<p class="sub">${T('Каждую неделю: сумма звёзд за все блюда. До конца недели дней: ', 'Every week: total stars for all dishes. Days until the week ends: ')}${left}. ${T('У тебя', 'You have')}: <b>${w} ★</b></p><ol class="board">${r.map((x, i) => `<li class="${x.uid === uid() ? 'me' : ''}"><b>${i < 3 ? ['🥇', '🥈', '🥉'][i] + ' ' : ''}${esc(x.name)}</b><small>${x.score} ★</small></li>`).join('') || `<li>${T('На этой неделе ещё никто не играл.', 'Nobody played this week yet.')}</li>`}</ol>`);
      } else if (tab === 'ex') {
        const r = await rest('cooking_recipes?select=id,author,author_name,name,spec,created_at,cooking_likes(count)&order=created_at.desc&limit=40');
        const mine = new Set((s.custom || []).map(x => x.id));
        r.sort((a, b) => (b.cooking_likes?.[0]?.count || 0) - (a.cooking_likes?.[0]?.count || 0));
        put(`<p class="sub">${T('Рецепты других поваров. Добавь понравившийся в своё меню, и гости начнут его заказывать.', 'Recipes by other chefs. Add one to your menu and guests will order it.')}</p><div class="list">${r.map(x => { const rc = toRecipe(x); if (!rc) return ''; return `<div class="mk"><span><b>${esc(x.name)}</b> <small>${T('от', 'by')} ${esc(x.author_name)} · ♥ ${x.cooking_likes?.[0]?.count || 0}</small><br><small>${esc(steps(rc).slice(0, -2).join('; '))}</small></span><span class="pr"><button data-like="${x.id}" aria-label="${T('нравится', 'like')}">♥</button>${mine.has(x.id) ? `<small>${T('в меню', 'on menu')}</small>` : `<button data-add="${x.id}">${T('В меню', 'Add')}</button>`}</span></div>`; }).join('') || `<p>${T('Пока пусто. Опубликуй свой рецепт во вкладке «Мой рецепт».', 'Empty for now. Publish yours in “My recipe”.')}</p>`}</div>`);
        pane.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const x = r.find(q => q.id === +b.dataset.add); s.custom = s.custom || []; s.custom.push({ id: x.id, name: x.name, author_name: x.author_name, spec: x.spec }); loadCustom(); save(); EV('swap'); PROG.check(); UI.toast(T('Добавлено в меню: ', 'Added to the menu: ') + x.name); panel(); });
        pane.querySelectorAll('[data-like]').forEach(b => b.onclick = async () => { try { await rest('cooking_likes', { method: 'POST', body: { uid: uid(), recipe: +b.dataset.like }, headers: { Prefer: 'return=minimal' } }); } catch (e) { } panel(); });
      } else if (tab === 'make') {
        const keys = INGR_KEYS.filter(k => k !== 'smetana' && RECIPES.some(r => r.day <= s.day && r.parts.some(p => (p.need || []).some(n => n[0] === k) || (p.mix || []).includes(k))));
        put(`<p class="sub">${T('Собери своё блюдо из продуктов открытых кухонь и поделись с другими.', 'Build your own dish from food you have unlocked and share it.')}</p>
          <label>${T('Название', 'Name')}<input id="rname" maxlength="40" value="${esc(ed.name)}" autocomplete="off"></label>
          <label>${T('Где готовить', 'Cook in')}<span class="seg">${[['pan', 'Сковорода', 'Pan'], ['pot', 'Кастрюля', 'Pot'], ['bowl', 'Миска', 'Bowl']].map(([k, ru, en]) => `<button data-src="${k}" aria-pressed="${ed.src === k}">${T(ru, en)}</button>`).join('')}</span></label>
          <div class="list">${ed.items.map(([k, c], i) => `<div class="mk"><span>${NAME(k)}</span><span class="pr">${INGR[k].cut ? `<button data-cm="${i}" aria-label="${T('меньше разрезов', 'fewer cuts')}">−</button><b>${c} ${T('разр.', 'cuts')}</b><button data-cp="${i}" aria-label="${T('больше разрезов', 'more cuts')}">+</button>` : ''}<button data-rm="${i}">${T('убрать', 'remove')}</button></span></div>`).join('')}</div>
          ${ed.items.length < 5 ? `<label>${T('Добавить продукт', 'Add food')}<select id="radd"><option value="">…</option>${keys.map(k => `<option value="${k}">${NAME(k)}</option>`).join('')}</select></label>` : ''}
          <label>${T('Готовка', 'Cooking')}<span class="seg"><button data-f="cook" aria-pressed="${!!ed.cook}">${T('жарить/варить', 'cook')}</button>${ed.src === 'pan' ? `<button data-f="flip" aria-pressed="${!!ed.flip}">${T('перевернуть', 'flip')}</button>` : ''}<button data-f="stir" aria-pressed="${!!ed.stir}">${T('помешать', 'stir')}</button></span></label>
          <label>${T('Соль', 'Salt')}<span class="seg">${[0, 1, 2, 3].map(n => `<button data-salt="${n}" aria-pressed="${ed.salt === n}">${n}</button>`).join('')}</span></label>
          <label>${T('Сверху', 'On top')}<select id="rtop"><option value="">${T('ничего', 'nothing')}</option>${INGR_KEYS.filter(k => INGR[k].top).map(k => `<option value="${k}" ${ed.top === k ? 'selected' : ''}>${NAME(k)}</option>`).join('')}</select></label>
          <div class="row left"><button class="btn big" id="rpub" ${ed.items.length && ed.name.trim().length >= 2 ? '' : 'disabled'}>${T('Опубликовать', 'Publish')}</button></div>`);
        const rer = () => panel();
        pane.querySelector('#rname').oninput = e => { ed.name = e.target.value; pane.querySelector('#rpub').disabled = !(ed.items.length && ed.name.trim().length >= 2); };
        pane.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { ed.src = b.dataset.src; rer(); });
        pane.querySelector('#radd')?.addEventListener('change', e => { const k = e.target.value; if (k && !ed.items.some(x => x[0] === k)) ed.items.push([k, INGR[k].cut ? 2 : 0]); rer(); });
        pane.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { const it = ed.items[+b.dataset.cm]; it[1] = Math.max(0, it[1] - 1); rer(); });
        pane.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { const it = ed.items[+b.dataset.cp]; it[1] = Math.min(6, it[1] + 1); rer(); });
        pane.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { ed.items.splice(+b.dataset.rm, 1); rer(); });
        pane.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { ed[b.dataset.f] = ed[b.dataset.f] ? 0 : 1; rer(); });
        pane.querySelectorAll('[data-salt]').forEach(b => b.onclick = () => { ed.salt = +b.dataset.salt; rer(); });
        pane.querySelector('#rtop').onchange = e => { ed.top = e.target.value; };
        pane.querySelector('#rpub').onclick = async () => {
          if (!me.name) return UI.toast(T('Сначала придумай имя повара во вкладке «Профиль»', 'Pick a chef name in the Profile tab first'));
          const spec = { src: ed.src, items: ed.items, cook: ed.cook, flip: ed.flip, stir: ed.stir, salt: ed.salt, top: ed.top || null };
          try { await rest('cooking_recipes', { method: 'POST', body: { author: (await login(), uid()), author_name: me.name, name: ed.name.trim().slice(0, 40), spec }, headers: { Prefer: 'return=minimal' } }); EV('publish'); PROG.check(); UI.toast(T('Рецепт опубликован!', 'Recipe published!')); ed = { name: '', src: 'pan', items: [], cook: 1, flip: 0, stir: 0, salt: 1, top: '' }; panel('ex'); }
          catch (e) { UI.toast(T('Не удалось опубликовать: нет связи', 'Could not publish: no connection')); }
        };
      } else if (tab === 'cafes') {
        const r = await rest('cooking_profiles?select=id,name,cafe,level,served,rating,day,look&order=updated_at.desc&limit=24');
        put(`<p class="sub">${T('Загляни в кафе других поваров и оставь отзыв.', 'Visit other chefs’ cafes and leave a review.')}</p><div class="decor cafes">${r.filter(x => x.id !== uid()).map(x => `<button class="dc" data-cafe="${x.id}"><img src="${signImg(x)}" alt="" width="160" height="96"><span>${esc(x.cafe)}</span><small>${esc(x.name)} · ★${(+x.rating).toFixed(1)}</small></button>`).join('') || `<p>${T('Пока других кафе нет.', 'No other cafes yet.')}</p>`}</div>`);
        pane.querySelectorAll('[data-cafe]').forEach(b => b.onclick = () => visit(r.find(x => x.id === b.dataset.cafe)));
      }
    } catch (e) { put(offline(e)); }
  }
  function signImg(x) {
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 192; const c = cv.getContext('2d'); const eq = x.look?.eq || {};
    const col = (cat, d) => { const i = eq[cat]; return i === undefined || !PROG.CATS[cat]?.items[i] ? d : PROG.CATS[cat].items[i].h; };
    c.fillStyle = col('hallwall', '#2f4a3a'); c.fillRect(0, 0, 320, 192); c.fillStyle = col('floor', '#7a4a2a'); c.fillRect(0, 130, 320, 62);
    const sg = col('sign', PAL.paper); body(c, rrect(40, 26, 240, 84, 8, 2, 77), sg, { k: .3, f: .02, hl: false }); const dark = sg !== PAL.paper && lum(sg) < .5;
    c.save(); c.beginPath(); c.rect(46, 30, 228, 76); c.clip(); txt(c, String(x.cafe || '').slice(0, 20), 160, 70, 24, dark ? '#f6e9cf' : PAL.accent, 'center'); txt(c, String(x.name || '').slice(0, 24), 160, 96, 16, dark ? '#efdcae' : PAL.paperInk, 'center'); c.restore();
    return cv.toDataURL();
  }
  async function visit(x) {
    const o = UI.overlayEl('online'); G.paused = true; const me = on();
    o.innerHTML = `<div class="card set-card wide book online"><h2>${esc(x.cafe)}</h2><div class="pane"><div class="chef"><img src="${signImg(x)}" alt="" width="320" height="192"><div><p><b>${esc(x.name)}</b>, ${T('уровень', 'level')} ${x.level}</p><p>${T('День', 'Day')} ${x.day} · ★${(+x.rating).toFixed(1)} · ${x.served} ${T('гостей накормлено', 'guests fed')}</p><p class="sub">${esc(x.look?.sub || '')}</p></div></div>
      <h3>${T('Отзывы', 'Reviews')}</h3><div id="revs">${loading()}</div>
      <label>${T('Твой отзыв', 'Your review')}<span class="seg">${[1, 2, 3, 4, 5].map(n => `<button data-st="${n}" aria-label="${n}" aria-pressed="${n === 5}">${'★'.repeat(n)}</button>`).join('')}</span></label><label><input id="rtext" maxlength="140" placeholder="${T('Что понравилось?', 'What did you like?')}" autocomplete="off"></label>
      <div class="row left"><button class="btn" id="rsend">${T('Оставить отзыв', 'Leave a review')}</button></div></div><div class="row"></div></div>`;
    let stars = 5; o.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { stars = +b.dataset.st; o.querySelectorAll('[data-st]').forEach(q => q.setAttribute('aria-pressed', q === b)); });
    o.querySelector('.card > .row').appendChild(UI.button(T('Назад к списку', 'Back to the list'), () => panel('cafes'), 'big'));
    const load = async () => { try { const r = await rest(`cooking_reviews?select=author_name,stars,text,created_at&cafe=eq.${x.id}&order=created_at.desc&limit=20`); o.querySelector('#revs').innerHTML = r.map(v => `<div class="mk"><span><b>${esc(v.author_name)}</b> ${'★'.repeat(v.stars)}<br><small>${esc(v.text)}</small></span></div>`).join('') || `<p class="sub">${T('Отзывов пока нет.', 'No reviews yet.')}</p>`; } catch (e) { o.querySelector('#revs').innerHTML = offline(e); } };
    o.querySelector('#rsend').onclick = async () => {
      if (!me.name) return UI.toast(T('Сначала придумай имя повара во вкладке «Профиль»', 'Pick a chef name in the Profile tab first'));
      try { await rest('cooking_reviews', { method: 'POST', body: { cafe: x.id, author: (await login(), uid()), author_name: me.name, stars, text: o.querySelector('#rtext').value.trim().slice(0, 140) }, headers: { Prefer: 'return=minimal' } }); EV('review'); PROG.check(); UI.toast(T('Отзыв оставлен', 'Review posted')); load(); }
      catch (e) { UI.toast(T('Не удалось: нет связи', 'Failed: no connection')); }
    };
    load();
  }
  HOOK.key.push(e => { if (e.code === 'KeyO' && !G.paused) { panel(); return true; } return false; });
  const A = (id, ru, en, test) => PROG.A.push({ id, ru, en, test });
  A('online', 'На связи', 'Online', s => (s.ev || {}).online >= 1);
  A('publish', 'Автор рецепта', 'Recipe author', s => (s.ev || {}).publish >= 1);
  A('swap', 'Чужой рецепт в меню', 'A friend’s recipe on the menu', s => (s.ev || {}).swap >= 1);
  A('review', 'Добрый гость', 'Kind guest', s => (s.ev || {}).review >= 1);
  A('week50', '50 звёзд за неделю', '50 stars in a week', s => s.wk && s.wk.s >= 50);
  return { panel, sync, login, toRecipe, week };
})();
