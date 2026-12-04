// 0.9 Режимы: бесконечный, песочница, испытание дня, дуэль вдвоём, антистресс, моды, геймпад.
'use strict';
const MODES = (() => {
  const MAIN = 'cookingmiron1126', MODS = 'cookingmiron1126.mods';
  const today = () => new Date().toISOString().slice(0, 10), seedOf = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7);
  const mainSave = () => { try { return JSON.parse(localStorage.getItem(MAIN)) || {}; } catch (e) { return {}; } };
  const allCu = () => Object.fromEntries(Object.keys(WORLD.CU).map(k => [k, 1]));
  const LIST = {
    endless: { ru: 'Бесконечная смена', en: 'Endless shift', d: ['Гости идут без конца, каждые 10 гостей начинается новая волна и оплата растёт. Своё сохранение.', 'Guests never stop. Every 10 guests a new wave starts and pay goes up. Separate save.'] },
    sandbox: { ru: 'Песочница', en: 'Sandbox', d: ['Все кухни открыты, продукты бесконечные, денег много. Блюдо выбираешь сам (N).', 'All kitchens open, endless food, lots of money. You pick the dish (N).'] },
    daily: { ru: 'Испытание дня', en: 'Daily challenge', d: ['Пять одинаковых для всех блюд на сегодня. Набери больше очков.', 'Five dishes, the same for everyone today. Score as high as you can.'] },
    duel: { ru: 'Дуэль вдвоём', en: 'Duel for two', d: ['Два повара за одним компьютером готовят одни и те же три блюда по очереди.', 'Two cooks at one computer take turns cooking the same three dishes.'] },
    zen: { ru: 'Антистресс', en: 'Calm kitchen', d: ['Без оценок и денег. Просто режь, жарь и слушай радио.', 'No scores, no money. Just chop, fry and listen to the radio.'] },
    mods: { ru: 'Моды', en: 'Mods', d: ['Свои рецепты и цвета кухни из файла .json.', 'Your own recipes and kitchen colours from a .json file.'] }
  };
  HOOK.menu = HOOK.menu || [];
  HOOK.menu.push(card => { if (G.mode) { location.reload(); return; } card.appendChild(UI.button(T('Режимы', 'Modes'), panel)); });

  function panel() {
    const o = UI.overlayEl('modes'), m = mainSave();
    o.innerHTML = `<div class="card set-card wide book"><h2>${T('Режимы', 'Modes')}</h2><div class="list">${Object.entries(LIST).map(([k, v]) => `<div class="mk"><span><b>${T(v.ru, v.en)}</b><br><small>${T(...v.d)}${k === 'daily' && m.daily?.[today()] ? T(' Твой рекорд сегодня: ', ' Your best today: ') + m.daily[today()] : ''}${k === 'endless' && m.bestEndless ? T(' Рекорд: ', ' Record: ') + m.bestEndless + T(' гостей', ' guests') : ''}</small></span><button data-mode="${k}">${k === 'mods' ? T('Открыть', 'Open') : T('Играть', 'Play')}</button></div>`).join('')}</div><div class="row"></div></div>`;
    o.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { o.remove(); b.dataset.mode === 'mods' ? mods() : start(b.dataset.mode); });
    o.querySelector('.card > .row').appendChild(UI.button(T('Назад', 'Back'), () => o.remove(), 'big'));
  }
  function fresh(extra) { const m = mainSave(); return Object.assign(DEF(), { tut: 9, day: 30, money: 1000, lang: m.lang || 'ru', vol: m.vol ?? .8, q: m.q || 2, chef: m.chef, eq: m.eq, own: m.own, cafeName: m.cafeName, story: { ch: 0, base: {}, seen: { 0: 1 }, gr: [], end: {}, off: 1 }, online: { name: m.online?.name || '', auto: 0 } }, extra); }
  let queue = null, scores = [];
  function start(k) {
    document.getElementById('menu')?.remove(); G.mode = k; G.modeLabel = T(LIST[k].ru, LIST[k].en); G.dayLen = Infinity; G.free = k !== 'endless'; G.noSave = false; queue = null; scores = [];
    if (k === 'endless') { G.saveKey = MAIN + '.endless'; load(); if (!G.st.served) G.st = fresh({ cu: mainSave().cu || {}, money: 300, day: Math.max(9, mainSave().day || 1) }); }
    else if (k === 'sandbox') { G.saveKey = MAIN + '.sandbox'; load(); if (!G.st.tut) G.st = fresh({ cu: allCu(), money: 999999 }); }
    else {
      G.noSave = true; G.st = fresh({ cu: allCu() });
      const pool = RECIPES.filter(r => r.cu !== 'ex' && r.cu !== 'mod' && r.cu !== 'gr'), rnd = R(k === 'daily' ? seedOf(today()) : Date.now() & 0xffff), pick = n => Array.from({ length: n }, () => pool[rnd() * pool.length | 0]);
      if (k === 'daily') { queue = pick(5); G.dayLen = 5; G.onDayEnd = () => result(); }
      if (k === 'duel') { const q = pick(3); queue = [...q, ...q]; G.dayLen = 6; G.onDayEnd = () => result(); }
      if (k === 'zen') G.st.money = 0;
    }
    LANG = G.st.lang; G.orders = []; startGame(false); G.st.dayServed = 0; G.orders = []; while (G.orders.length < 3) G.orders.push(newOrder()); refreshTickets(); refreshCard();
    if (k === 'duel') UI.toast(T('Ходит игрок 1: три блюда', 'Player 1’s turn: three dishes'));
    EV('mode_' + k);
  }
  const _no = newOrder;
  newOrder = function () { const o = _no(); if (queue?.length) { o.r = queue.shift(); o.wish = G.mode === 'duel' ? [`игрок ${scores.length < 3 ? 1 : 2}`, `player ${scores.length < 3 ? 1 : 2}`] : null; } return o; };
  HOOK.judge.push((score, r, plate, notes) => { if (G.mode === 'zen') { notes.length = 0; return 100; } return score; });
  HOOK.pay.push(v => G.mode === 'zen' ? 0 : G.mode === 'endless' ? v * (1 + Math.floor(G.st.served / 10) * .1) : v);
  HOOK.serve.push((o, j) => {
    if (!G.mode) return; scores.push(j.score);
    if (G.mode === 'duel' && scores.length === 3) setTimeout(() => UI.toast(T('Передай мышь второму повару! Ходит игрок 2', 'Hand the mouse to the second cook! Player 2’s turn')), 800);
    if (G.mode === 'endless') { if (G.st.served % 10 === 0) UI.toast(T('Волна ', 'Wave ') + (G.st.served / 10 + 1) + T(': оплата выше', ': higher pay')); const m = mainSave(); if ((m.bestEndless || 0) < G.st.served) { m.bestEndless = G.st.served; localStorage.setItem(MAIN, JSON.stringify(m)); } }
  });
  function result() {
    const o = UI.overlayEl('modeend'); const sum = a => a.reduce((x, y) => x + y, 0); let h;
    if (G.mode === 'daily') { const t = sum(scores), m = mainSave(); m.daily = m.daily || {}; const best = Math.max(t, m.daily[today()] || 0); m.daily[today()] = best; m.ev = m.ev || {}; m.ev.daily = (m.ev.daily || 0) + 1; localStorage.setItem(MAIN, JSON.stringify(m)); h = `<h2>${T('Испытание дня', 'Daily challenge')}</h2><p class="big">${t} ${T('очков из', 'points of')} 500</p><p>${T('Рекорд сегодня', 'Best today')}: ${best}. ${T('Завтра будут новые блюда.', 'New dishes tomorrow.')}</p>`; }
    else { const a = sum(scores.slice(0, 3)), b = sum(scores.slice(3)); h = `<h2>${T('Дуэль окончена', 'The duel is over')}</h2><p class="big">${T('Игрок 1', 'Player 1')}: ${a} · ${T('Игрок 2', 'Player 2')}: ${b}</p><p>${a === b ? T('Ничья! Готовите одинаково вкусно.', 'A draw! Equally tasty.') : T('Победил игрок ', 'Player ') + (a > b ? 1 : 2) + T('!', ' wins!')}</p>`; }
    o.innerHTML = `<div class="card set-card">${h}<div class="row"></div></div>`;
    o.querySelector('.row').appendChild(UI.button(T('Ещё раз', 'Again'), () => { o.remove(); start(G.mode); }, 'big'));
    o.querySelector('.row').appendChild(UI.button(T('В главное меню', 'Main menu'), () => location.reload()));
  }
  // песочница: выбрать любое блюдо
  function pickDish() {
    const o = UI.overlayEl('pickdish'); G.paused = true;
    o.innerHTML = `<div class="card set-card wide book"><h2>${T('Что готовим?', 'What are we cooking?')}</h2><div class="pane">${G.st.kit?.last && RBY[G.st.kit.last] ? `<p><button class="btn" data-r="${G.st.kit.last}">${T('Повторить последнее: ', 'Repeat the last one: ')}${T(RBY[G.st.kit.last].ru, RBY[G.st.kit.last].en)}</button></p>` : ''}<div class="grid">${RECIPES.filter(r => r.day <= G.st.day).map(r => `<button class="btn" data-r="${r.id}">${T(r.ru, r.en)}</button>`).join('')}</div></div><div class="row"></div></div>`;
    o.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { G.orders[0].r = RBY[b.dataset.r]; refreshTickets(); refreshCard(); o.remove(); G.paused = false; });
    o.querySelector('.card > .row').appendChild(UI.button(T('Назад', 'Back'), () => { o.remove(); G.paused = false; }, 'big'));
  }
  HOOK.key.push(e => { if (e.code === 'KeyN' && G.mode === 'sandbox' && !G.paused) { pickDish(); return true; } return false; });

  /* ---------- моды ---------- */
  const EXAMPLE = { name: 'Мой первый мод', recipes: ['modsoup|Суп с клёцками|Dumpling soup|190|2|pot:potato3,carrot3,dough@cs;top:parsley', 'modsalad|Летний салат|Summer salad|150|1|bowl:tomato3,cucumber3,pepper3@s;top:basil'], palette: { wall: '#5a3a5a', counter: '#8a5a30' } };
  const PALK = ['wall', 'counter', 'board', 'pot', 'plateRim', 'accent', 'knob'];
  const getMods = () => { try { return JSON.parse(localStorage.getItem(MODS)) || []; } catch (e) { return []; } };
  function check(m) {
    const out = { name: String(m.name || 'mod').slice(0, 40), recipes: [], palette: {}, bad: [] };
    for (const l of (Array.isArray(m.recipes) ? m.recipes : []).slice(0, 200)) { try { const r = WORLD.parse(String(l), 'mod'); r.id = 'mod_' + r.id.replace(/\W/g, ''); r.ru = r.ru.replace(/[<>&"]/g, '').slice(0, 40); r.en = r.en.replace(/[<>&"]/g, '').slice(0, 40); const ok = r.parts.every(p => (p.need || []).every(([k, c]) => INGR[k] && (!c || INGR[k].cut) && (p.src !== 'top' || INGR[k].top)) && (p.mix || []).every(k => INGR[k]?.mx)) && r.price > 0 && r.price < 2000; if (ok) out.recipes.push(String(l)); else out.bad.push(r.ru); } catch (e) { out.bad.push(String(l).slice(0, 30)); } }
    for (const k of PALK) if (/^#[0-9a-f]{6}$/i.test(m.palette?.[k] || '')) out.palette[k] = m.palette[k];
    return out;
  }
  function applyMods() {
    for (const m of getMods().filter(m => m.on !== false)) for (const l of m.recipes) { try { const r = WORLD.parse(l, 'mod'); r.id = 'mod_' + r.id.replace(/\W/g, ''); r.ru = r.ru.replace(/[<>&"]/g, '').slice(0, 40); r.en = r.en.replace(/[<>&"]/g, '').slice(0, 40); r.day = 0; if (!RBY[r.id]) { RECIPES.push(r); RBY[r.id] = r; } } catch (e) { } }
  }
  const _ad = PROG.applyDecor; PROG.applyDecor = function () { _ad(); for (const m of getMods().filter(m => m.on !== false)) for (const [k, v] of Object.entries(m.palette || {})) if (PALK.includes(k)) PAL[k] = v; };
  applyMods();
  function mods() {
    const o = UI.overlayEl('mods'), list = getMods();
    o.innerHTML = `<div class="card set-card wide book"><h2>${T('Моды', 'Mods')}</h2><p class="sub">${T('Мод — файл .json с рецептами и цветами кухни. Формат рецепта как в игре: id|название|name|цена|соль|части. Скачай пример, поправь в блокноте и загрузи.', 'A mod is a .json file with recipes and kitchen colours. Recipe format: id|название|name|price|salt|parts. Download the example, edit it in a text editor and load it.')}</p>
      <div class="list">${list.map((m, i) => `<div class="mk"><span><b>${esc(m.name)}</b><br><small>${m.recipes.length} ${T('рецептов', 'recipes')}, ${Object.keys(m.palette).length} ${T('цветов', 'colours')}</small></span><span class="pr"><button data-tog="${i}" aria-pressed="${m.on !== false}">${m.on !== false ? T('включён', 'on') : T('выключен', 'off')}</button><button data-del="${i}">${T('удалить', 'remove')}</button></span></div>`).join('') || `<p>${T('Модов пока нет.', 'No mods yet.')}</p>`}</div>
      <div class="row left"><label class="file btn">${T('Загрузить мод', 'Load a mod')}<input type="file" accept=".json,application/json" id="modf"></label><button class="btn" id="modx">${T('Скачать пример', 'Download the example')}</button></div><p class="sub">${T('Изменения видны после перезапуска игры.', 'Changes apply after restarting the game.')}</p><div class="row" id="modback"></div></div>`;
    const put = l => { localStorage.setItem(MODS, JSON.stringify(l)); mods(); };
    o.querySelectorAll('[data-tog]').forEach(b => b.onclick = () => { const l = getMods(); l[+b.dataset.tog].on = l[+b.dataset.tog].on === false; put(l); });
    o.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const l = getMods(); l.splice(+b.dataset.del, 1); put(l); });
    o.querySelector('#modf').onchange = async e => { const f = e.target.files[0]; if (!f || f.size > 200000) return UI.toast(T('Файл слишком большой', 'File too big')); try { const m = check(JSON.parse(await f.text())); if (!m.recipes.length && !Object.keys(m.palette).length) return UI.toast(T('В файле нет подходящих рецептов или цветов', 'No valid recipes or colours in the file')); const l = getMods(); l.push(m); put(l); EV('mod'); UI.toast(T('Мод загружен', 'Mod loaded') + (m.bad.length ? T('. Пропущено: ', '. Skipped: ') + m.bad.length : '')); } catch (err) { UI.toast(T('Не получилось прочитать файл: это не JSON', 'Could not read the file: not JSON')); } };
    o.querySelector('#modx').onclick = () => { const a = document.createElement('a'); a.download = 'cooking-mod-example.json'; a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(EXAMPLE, null, 2)); a.click(); };
    o.querySelector('#modback').appendChild(UI.button(T('Назад', 'Back'), () => location.reload(), 'big'));
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- геймпад ---------- */
  const pad = { x: 800, y: 450, a: false, b: [], on: false }; let cur = null;
  function screenOf(x, y) { const r = app.canvas.getBoundingClientRect(); return [r.left + root.x + x * root.scale.x, r.top + root.y + y * root.scale.y]; }
  HOOK.frame.push(dt => {
    const gp = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!gp) { if (cur) cur.hidden = true; return; }
    if (!cur) { cur = document.createElement('div'); cur.id = 'padcur'; document.body.appendChild(cur); }
    const ax = Math.abs(gp.axes[0]) > .15 ? gp.axes[0] : 0, ay = Math.abs(gp.axes[1]) > .15 ? gp.axes[1] : 0, sp = 900 * (gp.buttons[7]?.value > .5 ? .4 : 1);
    if (ax || ay) { pad.x = clamp(pad.x + ax * sp * dt, 0, W); pad.y = clamp(pad.y + ay * sp * dt, 0, H); if (!G.paused) move({ x: pad.x, y: pad.y }); pad.on = true; }
    const [sx, sy] = screenOf(pad.x, pad.y); cur.hidden = !pad.on; cur.style.transform = `translate(${sx - 14}px,${sy - 14}px)`;
    const pr = i => gp.buttons[i]?.pressed, edge = i => pr(i) && !pad.b[i];
    if (edge(0)) { pad.on = true; if (G.paused || document.elementFromPoint(sx, sy)?.closest('#hud button, #hud .btn, .card')) { cur.hidden = true; document.elementFromPoint(sx, sy)?.closest('button, .btn, label, select, input, summary, [data-cafe]')?.click(); cur.hidden = false; } else down({ x: pad.x, y: pad.y }); }
    if (!pr(0) && pad.b[0] && !G.paused) up({ x: pad.x, y: pad.y });
    if (edge(1)) setTool(5);
    if (edge(4)) setTool((G.tool + 5) % 6); if (edge(5)) setTool((G.tool + 1) % 6);
    if (edge(9)) UI.togglePause(); if (edge(3) && !G.paused) serve();
    pad.b = gp.buttons.map(b => b.pressed);
  });

  const A = (id, ru, en, test) => PROG.A.push({ id, ru, en, test });
  A('mode_endless', 'Бесконечная смена', 'Endless shift', s => (s.bestEndless || 0) >= 20);
  A('mode_daily', 'Испытание дня', 'Daily challenge', s => (s.ev || {}).daily >= 1);
  A('mod', 'Моддер', 'Modder', s => (s.ev || {}).mod >= 1);
  return { panel, start, mods, check, pad };
})();
