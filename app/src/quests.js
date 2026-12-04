// 1.4: задания дня (3), задание недели, серия дней и мастерство блюд.
const QUESTS = (() => {
  const st = () => G.st, q = () => (st().tasks = st().tasks || { day: 0, list: [], week: null, streak: 0, lastFull: 0, mast: {} });
  const off = () => st().tut < TUT.length || G.mode;
  const POOL = [
    { id: 'perf', n: [3, 4, 5], ru: n => `Подать ${n} идеальных блюда`, en: n => `Serve ${n} perfect dishes`, on: (o, j) => j.stars === 3 },
    { id: 'soup', n: [2, 3], ru: n => `Сварить ${n} блюда в кастрюле`, en: n => `Serve ${n} pot dishes`, on: o => o.r.parts.some(p => p.src === 'pot') },
    { id: 'fry', n: [2, 3, 4], ru: n => `Подать ${n} жареных блюда`, en: n => `Serve ${n} fried dishes`, on: o => o.r.parts.some(p => p.src === 'pan' && p.cook) },
    { id: 'world', n: [1, 2], ru: n => `Приготовить блюда кухонь мира: ${n}`, en: n => `Cook world dishes: ${n}`, on: o => !!o.r.cu && o.r.cu !== 'gr' },
    { id: 'money', n: [400, 700, 1000], ru: n => `Заработать за день ${n} ₽`, en: n => `Earn ${n} ₽ today`, on: (o, j, pay) => pay, sum: 1 },
    { id: 'sp', n: [1], ru: () => 'Накормить особого гостя', en: () => 'Feed a special guest', on: o => !!o.sp },
    { id: 'streak', n: [2, 3], ru: n => `Сделать серию из ${n} идеальных подряд`, en: n => `Get a streak of ${n} perfect dishes`, on: () => 0, max: () => st().combo || 0 },
    { id: 'salt', n: [3], ru: n => `Посолить точно ${n} раза подряд`, en: n => `Salt exactly right ${n} times`, on: (o, j) => !j.notes.some(x => /сол|salt/i.test(x)), reset: 1 },
    { id: 'pet', n: [2], ru: n => `Погладить кота ${n} раза`, en: n => `Pet the cat ${n} times`, ev: 'pet' }
  ];
  const rnd = a => a[Math.random() * a.length | 0];
  function rollDay() {
    const s = q(); if (s.day === st().day) return; s.day = st().day;
    const picks = POOL.slice().sort(() => Math.random() - .5).filter(p => p.id !== 'sp' || st().day >= 3).slice(0, 3);
    s.list = picks.map(p => ({ id: p.id, n: rnd(p.n), got: 0, done: 0, taken: 0, ev0: p.ev ? ((st().ev || {})[p.ev] || 0) : 0 }));
    const wk = Math.floor((st().day - 1) / 7); if (!s.week || s.week.w !== wk) s.week = { w: wk, n: 20, got: 0, taken: 0 };
  }
  const def = id => POOL.find(p => p.id === id);
  const reward = t => 60 + t.n * (t.id === 'money' ? .15 : 30);
  HOOK.serve.push((o, j, pay) => {
    if (off()) return; const s = q();
    for (const t of s.list) { if (t.done) continue; const d = def(t.id);
      if (d.sum) t.got += d.on(o, j, pay) || 0; else if (d.max) t.got = Math.max(t.got, d.max()); else if (d.ev) continue; else if (d.on(o, j, pay)) t.got++; else if (d.reset) t.got = 0;
      if (t.got >= t.n) { t.done = 1; UI.toast(T('Задание выполнено: ', 'Task done: ') + T(d.ru(t.n), d.en(t.n)) + T('. Забери награду на полке «Задания».', '. Collect it on the Tasks shelf.')); JUICE.confetti(50); }
    }
    if (j.stars === 3 && s.week && !s.week.done) { s.week.got++; if (s.week.got >= s.week.n) { s.week.done = 1; UI.toast(T('Задание недели выполнено!', 'Weekly task done!')); } }
    // мастерство блюда: каждые 5 идеальных подач блюдо дорожает на 5%, до 5 уровней
    if (j.stars === 3) { const m = s.mast; m[o.r.id] = (m[o.r.id] || 0) + 1; if (m[o.r.id] % 5 === 0 && m[o.r.id] <= 25) UI.toast(T('Мастерство растёт: ', 'Mastery up: ') + T(o.r.ru, o.r.en) + ' ' + '★'.repeat(m[o.r.id] / 5) + T(' (+5% к цене)', ' (+5% price)')); }
    badge();
  });
  HOOK.pay.push((v, o) => { const m = q().mast[o.r.id] || 0; return Math.round(v * (1 + Math.min(5, m / 5 | 0) * .05)); });
  function evTick() { const s = q(); for (const t of s.list) { const d = def(t.id); if (!t.done && d.ev) { t.got = ((st().ev || {})[d.ev] || 0) - t.ev0; if (t.got >= t.n) { t.done = 1; UI.toast(T('Задание выполнено: ', 'Task done: ') + T(d.ru(t.n), d.en(t.n))); } } } }
  HOOK.day.push(() => {
    const s = q(), full = s.list.length && s.list.every(t => t.done);
    s.streak = full ? (s.lastFull === st().day - 1 || s.lastFull === 0 ? s.streak : 0) + 1 : 0; if (full) s.lastFull = st().day;
    s.day = 0; rollDay(); badge();
  });
  HOOK.start.push(() => { if (!off()) rollDay(); setTimeout(badge, 80); });
  HOOK.frame.push(() => { if (G.paused || off()) return; evTick(); });

  function badge() {
    const b = document.querySelector('#shelf [data-k=tasks]'); if (!b) return; const s = q();
    const n = s.list.filter(t => t.done && !t.taken).length + (s.week?.done && !s.week.taken ? 1 : 0);
    b.dataset.n = n || ''; b.classList.toggle('ready', n > 0);
  }
  function panel() {
    G.paused = true; rollDay(); const s = q(), o = UI.overlayEl('quests');
    const row = (label, got, n, done, taken, i, r) => `<div class="qt${done ? ' done' : ''}"><div><b>${label}</b><div class="qbar"><i style="width:${Math.min(100, got / n * 100)}%"></i></div><small>${Math.min(got, n)} / ${n} · ${T('награда', 'reward')} ${r} ₽</small></div>${taken ? `<span class="ok">${T('получено', 'collected')}</span>` : `<button data-take="${i}" ${done ? '' : 'disabled'}>${T('Забрать', 'Collect')}</button>`}</div>`;
    o.innerHTML = `<div class="card set-card wide"><h2>${T('Задания', 'Tasks')}</h2><p class="sub">${T('Каждый день три новых задания. Выполни все три, и серия дней растёт: на 7-й день бабушкин сундучок.', 'Three new tasks every day. Finish all three to grow your day streak: on day 7 you get grandma’s chest.')}</p>
      <h3>${T('Сегодня', 'Today')}</h3>${s.list.map((t, i) => { const d = def(t.id); return row(T(d.ru(t.n), d.en(t.n)), t.got, t.n, t.done, t.taken, i, Math.round(reward(t))); }).join('')}
      <h3>${T('Неделя', 'This week')}</h3>${row(T(`Подать ${s.week.n} идеальных блюд за неделю`, `Serve ${s.week.n} perfect dishes this week`), s.week.got, s.week.n, s.week.done, s.week.taken, 'w', 1500)}
      <p class="sub">${T('Серия дней', 'Day streak')}: <b>${s.streak}</b> / 7. ${T('Мастерство блюд: каждые 5 идеальных подач блюдо дорожает на 5%.', 'Dish mastery: every 5 perfect servings raise its price by 5%.')}</p><div class="row"></div></div>`;
    o.querySelectorAll('[data-take]').forEach(b => b.onclick = () => {
      const i = b.dataset.take;
      if (i === 'w') { s.week.taken = 1; st().money += 1500; st().xp = (st().xp || 0) + 120; }
      else { const t = s.list[+i]; t.taken = 1; st().money += Math.round(reward(t)); st().xp = (st().xp || 0) + 30; }
      if (s.streak >= 7 && s.list.every(t => t.taken)) { s.streak = 0; st().money += 3000; UI.toast(T('Бабушкин сундучок: 3000 ₽ и старая открытка с рецептом!', 'Grandma’s chest: 3000 ₽ and an old recipe card!')); JUICE.confetti(220); }
      SND.coin?.(); EV('task'); save(); badge(); panel();
    });
    o.querySelector('.card > .row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { o.remove(); G.paused = false; }, 'big'));
    if (typeof KITCHEN !== 'undefined') o.querySelector('.card > .row').appendChild(UI.button(T('Улучшить кухню (U)', 'Upgrade the kitchen (U)'), () => { o.remove(); KITCHEN.panel(); }));
  }
  PROG.A.push({ id: 'task1', ru: 'Первое задание', en: 'First task', test: s => (s.ev || {}).task >= 1, hidden: false }, { id: 'task30', ru: '30 заданий', en: '30 tasks', test: s => (s.ev || {}).task >= 30, hidden: false }, { id: 'critic', ru: 'Критик в восторге', en: 'The critic loved it', test: s => (s.evt || {}).plaques >= 1, hidden: false }, { id: 'rush', ru: 'Час пик', en: 'Rush hour', test: s => (s.ev || {}).rush >= 1, hidden: false }, { id: 'combo5', ru: 'Серия ×5', en: 'Streak ×5', test: s => (s.bestCombo || 0) >= 5, hidden: false }, { id: 'combo10', ru: 'Серия ×10', en: 'Streak ×10', test: s => (s.bestCombo || 0) >= 10, hidden: true });
  return { panel, rollDay, badge, POOL };
})();
