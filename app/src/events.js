// 1.3: особые гости, события дня, постоянные гости и «час пик» по желанию (без таймеров).
const EVENTS = (() => {
  const st = () => G.st, ev = () => (st().evt = st().evt || { day: 0, list: [], rush: 0, rushUsed: 0, hype: 0, fav: {}, plaques: 0 });
  const story = () => st().tut < TUT.length || G.mode || (navigator.webdriver && !window.__full);
  const L2 = (ru, en) => [ru, en];

  // особые гости: свой вид, пожелание на заказе и правило оплаты
  const SP = {
    critic: { ru: 'Ресторанный критик', en: 'Food critic', look: { skin: '#eab896', hair: '#2a1a12', hat: 'beanie', hatC: '#21160f', glasses: 1, sweater: '#21160f', scarf: '#9a3a5a' },
      wish: L2('критик: за 3 звезды платит вдвое', 'critic: pays double for 3 stars'), pay: (v, j) => j.stars === 3 ? v * 2 : v * .6,
      after: j => { if (j.stars === 3) { ev().plaques++; UI.toast(T('Критик в восторге! Табличка «Рекомендовано» теперь висит у входа.', 'The critic loved it! A “Recommended” plaque now hangs by the door.')); JUICE.confetti(200); } else UI.toast(T('Критик ушёл задумчивым. В следующий раз получится.', 'The critic left thoughtful. Next time.')); } },
    blogger: { ru: 'Блогер', en: 'Blogger', look: { skin: '#f3cfae', hair: '#9a3a5a', hat: 'beanie', hatC: '#f2a516', sweater: '#2f6a8a' },
      wish: L2('блогер: снимает видео', 'blogger: filming a video'), pay: v => v,
      after: j => { if (j.stars === 3) { ev().hype = 3; UI.toast(T('Блогер выложил видео! Следующие 3 гостя оставят чаевые +30%.', 'The blogger posted a video! The next 3 guests tip +30%.')); } } },
    kid: { ru: 'Ребёнок-привереда', en: 'Picky kid', look: { skin: '#f5d0b0', hair: '#c9873e', hat: 'beanie', hatC: '#8fbf5a', sweater: '#d8402b', n: 70 },
      wish: L2('ребёнок: поменьше соли!', 'kid: less salt!'), less: 1, pay: v => v * 1.15, after: j => j.stars === 3 && UI.toast(T('Ребёнок доел всё до крошки!', 'The kid ate every crumb!')) },
    athlete: { ru: 'Спортсмен', en: 'Athlete', look: { skin: '#c98a62', hair: '#1a1210', sweater: '#3f7a34', scarf: '#f6e9cf' },
      wish: L2('спортсмен: двойная порция, платит больше', 'athlete: double portion, pays more'), pay: v => v * 1.6 },
    granny: { ru: 'Подруга бабушки', en: 'Grandma’s friend', look: { skin: '#eab896', hair: '#e0ddd6', hat: 'scarf', hatC: '#3f6f8f', sweater: '#8a5a30', glasses: 1 },
      wish: L2('подруга бабушки: строго, как у бабушки', 'grandma’s friend: strict, like grandma'), pay: (v, j) => j.notes.length && j.stars < 3 ? v * .5 : v * 2,
      after: j => { if (j.stars === 3) { st().money += 150; UI.toast(T('«Совсем как у твоей бабушки!» Она оставила банку варенья и 150 ₽.', '“Just like your grandma made!” She left a jar of jam and 150 ₽.')); } } },
    tourist: { ru: 'Турист', en: 'Tourist', look: { skin: '#f0c4a0', hair: '#e8c25a', hat: 'cap', hatC: '#2f6a8a', sweater: '#e9d9b8', glasses: 1 },
      wish: L2('турист: хочет блюдо другой кухни', 'tourist: wants a foreign dish'), foreign: 1, pay: v => v * 1.3 },
    student: { ru: 'Студент', en: 'Student', look: { skin: '#d99a72', hair: '#4a3a2a', sweater: '#5a6a3a', scarf: '#f2a516' },
      wish: L2('студент: денег мало, зато напишет отзыв', 'student: low on cash, will write a review'), pay: v => v * .6,
      after: j => j.stars >= 2 && UI.toast(T('Студент написал отзыв: «Лучшее кафе в городе!» Рейтинг кафе растёт.', 'The student wrote: “Best cafe in town!” Your rating grows.')) },
    fire: { ru: 'Пожарный', en: 'Firefighter', look: { skin: '#e8b48c', hair: '#2a1a12', beard: 1, hat: 'cap', hatC: '#b8322b', sweater: '#21160f' },
      wish: L2('пожарный: зашёл между вызовами', 'firefighter: between calls'), pay: v => v * 1.4 }
  };
  const KEYS = Object.keys(SP);

  const _no = newOrder;
  newOrder = function () {
    const o = _no(); if (story() || o.bq) return o; const e = ev();
    // постоянный гость просит любимое
    const fav = e.fav[o.g.ru]; if (fav && RBY[fav] && Math.random() < .3) { o.r = RBY[fav]; o.reg = 1; o.wish = L2('постоянный гость: как в прошлый раз', 'regular: same as last time'); return o; }
    if (st().day >= 3 && Math.random() < .2) {
      const k = KEYS[Math.random() * KEYS.length | 0], s = SP[k]; o.sp = k;
      o.g = { ...o.g, ...s.look, ru: s.ru, en: s.en, hi: [`Здравствуйте! Я ${s.ru.toLowerCase()}.`, `Hello! I am a ${s.en.toLowerCase()}.`] }; o.wish = s.wish;
      if (s.foreign) { const f = RECIPES.filter(r => r.cu && r.cu !== 'gr' && st().menu?.[r.id]); if (f.length) o.r = f[Math.random() * f.length | 0]; }
      if (s.less && o.r.salt > 0) o.r = { ...o.r, salt: o.r.salt - 1 };
    }
    return o;
  };

  HOOK.pay.push((v, o, j) => {
    const e = ev(); let k = 1;
    if (o.sp) k *= SP[o.sp].pay(1, j);
    if (o.reg) k *= 1.2;
    if (e.hype > 0 && !o.sp) { k *= 1.3; e.hype--; }
    if (e.rush > 0) k *= 1.5;
    for (const d of e.list) { if (d === 'fest') k *= 1.25; if (d === 'rain' && o.r.parts.some(p => p.src === 'pot')) k *= 1.3; }
    return Math.round(v * k);
  });
  HOOK.serve.push((o, j) => {
    const e = ev();
    if (o.sp && SP[o.sp].after) SP[o.sp].after(j);
    if (o.sp) { e.met = e.met || {}; e.met[o.sp] = (e.met[o.sp] || 0) + 1; EV('sp_' + o.sp); }
    if (j.stars === 3 && !o.sp) e.fav[o.g.ru] = o.r.id;
    if (e.rush > 0) { e.rush--; if (!e.rush) { UI.toast(T('Час пик позади. Можно выдохнуть.', 'Rush hour is over. Breathe.')); RADIO.rate?.(1); } }
    // свет мигнул
    if (!story() && Math.random() < .06 && (G.pan.heat || G.pot.heat)) setTimeout(() => { G.pan.heat = 0; G.pot.heat = 0; UI.toast(T('Свет мигнул, плита выключилась. Включи огонь снова.', 'The lights flickered and the stove went off. Turn the heat back on.')); }, 3500);
    rushBtn();
  });

  // события дня
  const DAY = {
    rain: L2('Дождь. Гости греются супами: за блюда из кастрюли +30%.', 'Rain. Guests want soup: pot dishes pay +30%.'),
    fest: L2('Праздник в городе! Все платят на 25% больше.', 'Town festival! Everyone pays 25% more.'),
    gift: L2('Сосед принёс овощи с огорода: на складе прибавилось.', 'The neighbour brought veg from the garden: your stock grew.'),
    cat: L2('Кот с утра довольный: поймал мышь в кладовой. Гости сегодня в хорошем настроении.', 'The cat caught a mouse in the pantry. Guests are in a good mood today.')
  };
  function rollDay() {
    const e = ev(); e.day = st().day; e.list = []; e.rushUsed = 0; e.rush = 0; if (!G.mode) G.dayLen = undefined;
    if (story() || st().day < 2) return;
    if (st().day % 7 === 0) e.list.push('fest');
    if (st().weather === 'rain' || st().weather === 'snow') e.list.push('rain');
    if (Math.random() < .25) { e.list.push('gift'); for (const k of ['tomato', 'potato', 'carrot', 'onion'].sort(() => Math.random() - .5).slice(0, 2)) CAFE.addStock(k, 3); CAFE.refreshBadges?.(); }
    if (Math.random() < .12) e.list.push('cat');
    e.list.forEach((d, i) => setTimeout(() => UI.toast(T(...DAY[d])), 1200 + i * 900));
  }
  HOOK.day.push(rollDay);
  HOOK.start.push(() => { if (ev().day !== st().day) rollDay(); setTimeout(rushBtn, 60); });

  // час пик: по кнопке, раз в день, 3 гостя сверх дня, оплата ×1.5
  let btn;
  function rushBtn() {
    const hud = document.getElementById('hud'); if (!hud) return; const e = ev();
    if (!btn || !btn.isConnected) { btn = document.createElement('button'); btn.id = 'rush'; btn.className = 'btn'; hud.appendChild(btn); btn.onclick = startRush; }
    btn.hidden = !!(story() || e.rushUsed || st().day < 2);
    btn.innerHTML = `${T('Позвать гостей', 'Call more guests')}<small>${T('час пик: +3 гостя, оплата ×1,5', 'rush: +3 guests, pay ×1.5')}</small>`;
    if (e.rush > 0) { btn.hidden = false; btn.disabled = true; btn.innerHTML = `${T('Час пик!', 'Rush hour!')}<small>${T('осталось гостей: ', 'guests left: ')}${e.rush}</small>`; } else btn.disabled = false;
  }
  function startRush() {
    const e = ev(); if (e.rushUsed || G.paused) return; e.rushUsed = 1; e.rush = 3; G.dayLen = (G.dayLen || 5) + 3;
    UI.toast(T('Час пик! Очередь у окошка. Никто не торопит, но платят больше.', 'Rush hour! A line at the hatch. No one hurries you, but they pay more.'));
    RADIO.rate?.(1.08); JUICE.confetti(40); EV('rush'); rushBtn(); save();
  }
  return { SP, rushBtn, startRush, rollDay };
})();
