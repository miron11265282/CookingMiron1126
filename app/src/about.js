// 1.0: «Об игре» в главном меню, подсказка по клавишам (F1), приветствие после обновления.
const ABOUT = (() => {
  const KEYS = [
    ['1–5', 'Нож, лопатка, ложка, венчик, соль', 'Knife, spatula, spoon, whisk, salt'],
    ['Q / 6', 'Рука: брать и переносить', 'Hand: pick up and carry'],
    ['Tab', 'Зал кафе', 'Cafe hall'],
    ['R', 'Рынок', 'Market'],
    ['M', 'Меню кафе', 'Cafe menu'],
    ['B', 'Радио', 'Radio'],
    ['P', 'Книга повара', 'Chef’s book'],
    ['G', 'Кухни мира', 'World cuisines'],
    ['K', 'Бабушкина тетрадь', 'Grandma’s notebook'],
    ['C', 'Город', 'Town'],
    ['O', 'Онлайн', 'Online'],
    ['F', 'Фото блюда', 'Dish photo'],
    ['N', 'Выбрать блюдо в песочнице', 'Pick a dish in sandbox'],
    ['J', 'Задания', 'Tasks'],
    ['U', 'Кухня: улучшения, альбом, значки', 'Kitchen: upgrades, album, badges'],
    ['7 / 8', 'Сменить прибор на правой / левой конфорке', 'Switch the right / left burner appliance'],
    ['Y', 'Мини-игры', 'Mini-games'],
    ['F1', 'Эта подсказка', 'This help'],
    ['Esc', 'Пауза, закрыть окно', 'Pause, close a window']
  ];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const keysHtml = () => `<div class="list keys">${KEYS.map(([k, ru, en]) => `<div class="mk"><span>${T(ru, en)}</span><kbd>${k}</kbd></div>`).join('')}</div>`;
  function done(id, back) { const b = UI.button(T('Готово', 'Done'), () => { document.getElementById(id)?.remove(); if (back) back(); else G.paused = false; }, 'big'); return b; }

  function keys() {
    G.paused = true; const o = UI.overlayEl('keys');
    o.innerHTML = `<div class="card set-card"><h2>${T('Клавиши', 'Keys')}</h2>${keysHtml()}<p class="sub">${T('Всё делается и мышью: кнопки на стене и на полке.', 'Everything also works with the mouse: buttons on the wall and the shelf.')}</p><div class="row"></div></div>`;
    o.querySelector('.card > .row').appendChild(done('keys'));
  }

  function about() {
    const o = UI.overlayEl('about'), m = typeof RADIO !== 'undefined' && Array.isArray(RADIO.tracks) ? RADIO.tracks : [];
    const artists = [...new Set(m.map(t => t.artist))].filter(Boolean);
    o.innerHTML = `<div class="card set-card wide book"><h2>${T('Об игре', 'About')}</h2>
      <p>${T('CookingMiron1126, версия ', 'CookingMiron1126, version ')}${GAME_VER}. ${T('Игра Miron1126. Код, рисунки кухни, гостей и комиксов сделаны вручную, без ИИ-картинок.', 'A game by Miron1126. The code and all drawings of the kitchen, guests and comics are hand-made, no AI images.')}</p>
      <p>${T('Музыка', 'Music')}: ${artists.length ? esc(artists.join(', ')) : 'Kevin MacLeod (incompetech.com)'}, ${T('лицензия CC BY. Полный список в радио (B).', 'CC BY license. Full list in the radio (B).')}<br>${T('Шрифт Neucha, лицензия SIL OFL. Движок PixiJS, лицензия MIT.', 'Font Neucha, SIL OFL license. Engine PixiJS, MIT license.')}</p>
      <h3>${T('Клавиши', 'Keys')}</h3>${keysHtml()}
      <div class="row"></div></div>`;
    o.querySelector('.card > .row').appendChild(done('about', () => {}));
  }

  HOOK.menu.push(card => queueMicrotask(() => card.insertBefore(UI.button(T('Об игре', 'About'), about), card.lastElementChild)));
  HOOK.key.push(e => { if (e.code === 'F1') { e.preventDefault(); if (document.getElementById('keys')) { document.getElementById('keys').remove(); G.paused = false; } else if (!document.getElementById('menu')) keys(); return true; } return false; });
  HOOK.start.push(() => {
    const st = G.st; if (G.mode) return;
    if (st.ver && st.ver !== GAME_VER) setTimeout(() => UI.toast(T('Игра обновилась до версии ', 'The game was updated to version ') + GAME_VER + T('. Что нового: на сайте игры.', '. What’s new: on the game’s website.')), 1500);
    st.ver = GAME_VER;
  });
  return { about, keys, KEYS };
})();
