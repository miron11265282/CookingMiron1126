// Меню, пауза, настройки, обучение, итоги дня. HTML поверх сцены, в тех же координатах мира.
'use strict';
const TUT = [
  { ru: 'Это дед Матвей, твой сосед-повар. Он заказал яичницу с помидорами. Рукой перетащи помидор из кладовой на доску.', en: 'This is Grandpa Matvey, your neighbour and a cook. He ordered fried eggs with tomatoes. Drag a tomato from the pantry onto the board.', ok: () => G.board.some(i => i.k === 'tomato') || G.pan.items.some(i => i.k === 'tomato') },
  { ru: 'Нажми 1, это нож. Проведи мышью через помидор три раза, как будто режешь.', en: 'Press 1 for the knife. Swipe across the tomato three times to slice it.', ok: () => [...G.board, ...G.pan.items].some(i => i.k === 'tomato' && i.cut >= 3) },
  { ru: 'Нажми Q, это снова рука. Перетащи нарезанный помидор в сковороду.', en: 'Press Q for your hand. Drag the sliced tomato into the pan.', ok: () => G.pan.items.some(i => i.k === 'tomato') },
  { ru: 'Включи огонь: щёлкни по ручке под сковородой. Каждый щелчок прибавляет жар.', en: 'Turn on the heat: click the knob under the pan. Each click adds heat.', ok: () => G.pan.heat > 0 },
  { ru: 'Перетащи яйца из кладовой в сковороду. Нужно два яйца, по одному за раз.', en: 'Drag eggs from the pantry into the pan. Two eggs, one at a time.', ok: () => G.pan.items.filter(i => i.k === 'egg').length >= 2 },
  { ru: 'Нажми 5, это соль. Щёлкни над сковородой один раз.', en: 'Press 5 for salt. Click over the pan once.', ok: () => totalSalt() >= 1 },
  { ru: 'Жди, пока яичница станет золотистой. Можно попробовать: ложка на 3, просто щёлкни по сковороде.', en: 'Wait until it turns golden. To taste, take the spoon (3) and click the pan.', ok: () => G.pan.items.some(i => i.k === 'egg' && i.a >= .85) },
  { ru: 'Готово! Рукой перетащи сковороду на тарелку справа внизу.', en: 'Done! With your hand, drag the pan onto the plate at the bottom right.', ok: () => G.plate.parts.length > 0 },
  { ru: 'Позвони в звонок у окошка, чтобы подать блюдо.', en: 'Ring the bell by the window to serve.', ev: 'served' }
];
const TUTOR = {
  start() { UI.hint(true); },
  tick() { if (G.st.tut < TUT.length && !TUT[G.st.tut].ev) this.check(); },
  check(ev) {
    const s = TUT[G.st.tut]; if (!s || G.paused) return;
    if (s.ev ? ev === s.ev : s.ok()) { G.st.tut++; save(); SND.coin(); if (G.st.tut >= TUT.length) { UI.hint(false); UI.toast(T('Обучение пройдено. Дальше сам: заказы висят на листочках, рецепт справа.', 'Tutorial done. Orders hang on the notes, the recipe is on the right.')); } else UI.hint(true); }
  },
  skip() { G.st.tut = TUT.length; save(); UI.hint(false); }
};

window.UI = (() => {
  const $ = s => document.querySelector(s);
  let hud;
  function place() { if (!root || !hud) return; hud.style.transform = `translate(${root.x}px,${root.y}px) scale(${root.scale.x})`; }
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function btn(label, fn, cls = '') { const b = el('button', 'btn ' + cls, label); b.onclick = () => { SND.init(); SND.click(); fn(); }; return b; }
  function overlay(id) { let o = $('#' + id); if (o) o.remove(); o = el('div', 'ov'); o.id = id; hud.appendChild(o); return o; }
  function close(id) { $('#' + id)?.remove(); }

  function menu() {
    G.paused = true; const o = overlay('menu');
    o.innerHTML = `<div class="title"><h1>CookingMiron1126</h1><p>${T('уютная кухня бабушкиного кафе', 'the cozy kitchen of grandma’s cafe')}</p></div>`;
    const card = el('div', 'card menu-card'); o.appendChild(card);
    if (hasSave()) card.appendChild(btn(T('Продолжить', 'Continue') + `<small>${T('день', 'day')} ${G.st.day}, ${G.st.money} ₽</small>`, () => { close('menu'); startGame(false); }, 'big'));
    card.appendChild(btn(hasSave() ? T('Начать заново', 'Start over') : T('Открыть кафе', 'Open the cafe'), () => { if (hasSave() && !confirmBox()) return; close('menu'); startGame(true); }, hasSave() ? '' : 'big'));
    (HOOK.menu || []).forEach(f => f(card));
    card.appendChild(btn(T('Настройки', 'Settings'), settings));
    card.appendChild(btn(T('Выйти', 'Quit'), () => window.close()));
    o.appendChild(el('div', 'ver', 'v' + GAME_VER));
  }
  let sure = false; function confirmBox() { if (sure) return true; sure = true; toast(T('Нажми ещё раз, чтобы начать заново: прогресс сотрётся.', 'Click again to start over: progress will be erased.')); setTimeout(() => sure = false, 3000); return false; }
  function settings() {
    const o = overlay('settings'); const st = G.st;
    o.innerHTML = `<div class="card set-card"><h2>${T('Настройки', 'Settings')}</h2>
      <label>${T('Язык', 'Language')}<span class="seg"><button data-l="ru" aria-pressed="${st.lang === 'ru'}">Русский</button><button data-l="en" aria-pressed="${st.lang === 'en'}">English</button></span></label>
      <label>${T('Громкость', 'Volume')}<input type="range" min="0" max="1" step=".05" value="${st.vol}" id="vol"></label>
      <label>${T('Чёткость рисунка', 'Art sharpness')}<span class="seg"><button data-q="1" aria-pressed="${st.q === 1}">${T('Обычная', 'Normal')}</button><button data-q="2" aria-pressed="${st.q === 2}">${T('Высокая', 'High')}</button><button data-q="3" aria-pressed="${st.q === 3}">4K</button></span></label>
      <label>${T('Подсказки на кухне', 'Kitchen hints')}<span class="seg"><button data-g="1" aria-pressed="${st.guide !== false}">${T('Вкл', 'On')}</button><button data-g="0" aria-pressed="${st.guide === false}">${T('Выкл', 'Off')}</button></span></label>
      <label>${T('Полный экран', 'Fullscreen')}<span class="seg"><button id="fs">F11</button></span></label>
      <div class="row"></div></div>`;
    o.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { st.lang = LANG = b.dataset.l; save(); rebuild(); settings(); });
    o.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { st.q = Q = +b.dataset.q; save(); rebuild(); settings(); });
    (HOOK.settings || []).forEach(f => f(o.querySelector('.card'), settings));
    o.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { st.guide = b.dataset.g === '1'; save(); settings(); });
    o.querySelector('#vol').oninput = e => { st.vol = SND.vol = +e.target.value; save(); };
    o.querySelector('#fs').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    o.querySelector('.row').appendChild(btn(T('Готово', 'Done'), () => close('settings'), 'big'));
  }
  function rebuild() { build(); if ($('#menu')) menu(); if ($('#pause')) pause(); if (G.st.tut < TUT.length && !G.paused) hint(true); }
  function pause() {
    const o = overlay('pause'); G.paused = true;
    const card = el('div', 'card menu-card'); card.appendChild(el('h2', '', T('Пауза', 'Paused'))); o.appendChild(card);
    card.appendChild(btn(T('Вернуться к плите', 'Back to the stove'), () => { close('pause'); G.paused = false; }, 'big'));
    if (G.st.tut < TUT.length) card.appendChild(btn(T('Пропустить обучение', 'Skip the tutorial'), () => { TUTOR.skip(); close('pause'); G.paused = false; }));
    if (typeof ONLINE !== 'undefined') card.appendChild(btn(T('Онлайн · O', 'Online · O'), () => { close('pause'); ONLINE.panel(); }));
    if (typeof STORY !== 'undefined') card.appendChild(btn(T('Бабушкина тетрадь · K', 'Grandma’s notebook · K'), () => { close('pause'); STORY.book(); }));
    card.appendChild(btn(T('Настройки', 'Settings'), settings));
    card.appendChild(btn(T('В главное меню', 'Main menu'), () => { close('pause'); save(); menu(); }));
  }
  function togglePause() { if ($('#settings')) return close('settings'); if ($('#about')) return close('about'); for (const id of ['market', 'menuedit', 'radio', 'book', 'world', 'storybook', 'city', 'online', 'modes', 'mods', 'pickdish', 'keys']) if ($('#' + id)) { if (id === 'city') CITY.panel && document.querySelector('#city .card > .row .btn')?.click(); else { close(id); G.paused = false; } return; } if ($('#comic') || $('#decide')) return; if (typeof CAFE !== 'undefined' && CAFE.hallOn) return CAFE.toggleHall(false); if ($('#menu') || $('#dayend')) return; if ($('#pause')) { close('pause'); G.paused = false; } else pause(); }
  function hint(on) {
    let h = $('#hint'); if (!on) { h?.remove(); return; }
    if (!h) { h = el('div', 'note hint'); h.id = 'hint'; hud.appendChild(h); }
    const s = TUT[G.st.tut]; h.innerHTML = `<b>${T('Шаг', 'Step')} ${G.st.tut + 1}/${TUT.length}</b><p>${T(s.ru, s.en)}</p>`;
    const sk = el('button', 'link', T('пропустить обучение', 'skip tutorial')); sk.onclick = () => TUTOR.skip(); h.appendChild(sk);
    h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop');
  }
  let vT; function verdict(o, j, pay) {
    let v = $('#verdict'); v?.remove(); v = el('div', 'note verdict'); v.id = 'verdict'; v.setAttribute('aria-live', 'polite'); hud.appendChild(v);
    v.innerHTML = `<div class="stars" aria-label="${j.stars}/3">${'★'.repeat(j.stars)}<i>${'★'.repeat(3 - j.stars)}</i></div><b>${T(o.r.ru, o.r.en)}</b>${j.notes.length ? '<p>' + j.notes.slice(0, 3).join('; ') + '</p>' : `<p>${T('Идеально', 'Perfect')}</p>`}<em>+${pay} ₽</em>`;
    clearTimeout(vT); vT = setTimeout(() => v.classList.add('gone'), 3800);
  }
  let dayMoney0 = 0;
  function dayEnd() {
    const o = overlay('dayend'); const st = G.st; const nr = RECIPES.find(r => r.day === st.day + 1);
    o.innerHTML = `<div class="card set-card"><h2>${T('День', 'Day')} ${st.day} ${T('закрыт', 'is over')}</h2>
      <p>${T('Гостей накормлено', 'Guests fed')}: 5. ${T('В кассе', 'In the till')}: ${st.money} ₽.</p>
      ${nr ? `<p>${T('Завтра бабушкина тетрадь откроет новый рецепт', 'Tomorrow grandma’s notebook opens a new recipe')}: <b>${T(nr.ru, nr.en)}</b>.</p>` : `<p>${T('Все рецепты этой тетради открыты.', 'All recipes in this notebook are open.')}</p>`}
      <div class="row"></div></div>`;
    o.querySelector('.row').appendChild(btn(T('Открыть кафе утром', 'Open the cafe in the morning'), () => { close('dayend'); nextDay(); }, 'big'));
  }
  function toast(s) { let box = document.getElementById('toasts'); if (!box || !box.isConnected) { box = el('div', '', ''); box.id = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); hud.appendChild(box); }
    const t = el('div', 'toast', s); box.appendChild(t); while (box.children.length > 4) box.firstElementChild.remove(); setTimeout(() => t.remove(), 5000); }
  function init() { hud = $('#hud'); place(); addEventListener('resize', () => setTimeout(place, 0)); setInterval(place, 500); }
  return { overlayEl: overlay, button: btn, init, menu, settings, pause, togglePause, hint, verdict, dayEnd, toast, place };
})();
