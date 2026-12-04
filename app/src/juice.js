// 1.2: сочность. Серия идеальных блюд с прибавкой к оплате, конфетти за 3 звезды,
// дым при подгорании, прыгающие звёзды, рекорд дня. Тихий режим выключает эффекты.
const JUICE = (() => {
  const st = () => G.st, fxOn = () => st().fx !== false;
  let g, bits = [], smokeT = 0;
  const COLS = [0xd8402b, 0xf2a516, 0x3f7a34, 0x2f6a8a, 0xf6e9cf, 0x9a3a5a];
  HOOK.build.push(() => { g = new PIXI.Graphics(); L.fx.addChild(g); bits = []; });

  function confetti(n = 90, x0 = 0, w = 1600) {
    if (!fxOn()) return;
    for (let i = 0; i < n; i++) bits.push({ x: x0 + Math.random() * w, y: -20 - Math.random() * 200, vx: (Math.random() - .5) * 120, vy: 120 + Math.random() * 160, a: Math.random() * 6, va: (Math.random() - .5) * 10, w: 8 + Math.random() * 8, h: 5 + Math.random() * 4, col: COLS[i % COLS.length], l: 0, m: 3.2 + Math.random() });
  }

  // серия
  function combo() { return st().combo || 0; }
  function bonus(c = combo()) { return c >= 2 ? Math.min(.5, (c - 1) * .1) : 0; }
  let badge;
  function showBadge() {
    const hud = document.getElementById('hud'); if (!hud) return;
    if (!badge || !badge.isConnected) { badge = document.createElement('div'); badge.id = 'combo'; hud.appendChild(badge); }
    const c = combo(); badge.hidden = c < 2;
    if (c >= 2) { badge.innerHTML = `${T('Серия', 'Streak')} <b>×${c}</b> <small>+${Math.round(bonus(c) * 100)}% ${T('к оплате', 'pay')}</small>`; badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
  }
  HOOK.pay.push((v, o, j) => {
    if (G.mode === 'zen') return v;
    const s = st(); s.combo = j.stars === 3 ? (s.combo || 0) + 1 : 0; s.bestCombo = Math.max(s.bestCombo || 0, s.combo);
    return Math.round(v * (1 + bonus(s.combo)));
  });
  HOOK.serve.push((o, j, pay) => {
    const s = st(); s.dayEarn = (s.dayEarn || 0) + pay; showBadge();
    if (j.stars === 3) { confetti(s.combo >= 3 ? 140 : 80); if (s.combo >= 2 && fxOn()) float(800, 300, T('Серия ×', 'Streak ×') + s.combo + '!', '#ffe08a', 44); }
    else if (s.bestCombo >= 3 && j.stars < 3 && fxOn()) float(800, 300, T('Серия прервалась', 'Streak lost'), '#e9d8bb', 30);
    const v = document.querySelector('#verdict .stars'); if (v && fxOn()) v.classList.add('jump');
  });
  HOOK.start.push(() => setTimeout(showBadge, 50));
  HOOK.day.push(() => {
    const s = st(), e = s.dayEarn || 0;
    if (e > 0 && e > (s.bestDayEarn || 0)) { if (s.bestDayEarn) { setTimeout(() => { UI.toast(T('Рекорд дня: ', 'Best day: ') + e + ' ₽!'); confetti(160); }, 600); } s.bestDayEarn = e; }
    s.dayEarn = 0;
  });

  HOOK.frame.push(dt => {
    if (!g) return; g.clear();
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]; b.l += dt; if (b.l > b.m || b.y > 940) { bits.splice(i, 1); continue; }
      b.vx += Math.sin(b.l * 3 + i) * 40 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      const c = Math.cos(b.a), s = Math.sin(b.a), hw = b.w / 2, hh = b.h / 2 * Math.abs(Math.cos(b.l * 6 + i));
      g.poly([b.x - c * hw + s * hh, b.y - s * hw - c * hh, b.x + c * hw + s * hh, b.y + s * hw - c * hh, b.x + c * hw - s * hh, b.y + s * hw + c * hh, b.x - c * hw - s * hh, b.y - s * hw + c * hh]).fill({ color: b.col, alpha: Math.min(1, (b.m - b.l) * 2) });
    }
    // дым, если подгорает
    if (!G.paused && fxOn() && G.pan.heat && G.pan.items.some(x => Math.max(x.a, x.b) > 1.45 + G.mod.burn)) {
      smokeT += dt; if (smokeT > .07) { smokeT = 0; const a = Math.random() * TAU, d = Math.random() * 70; G.parts.push({ x: Z.pan.x + Math.cos(a) * d, y: Z.pan.y + Math.sin(a) * d, vx: (Math.random() - .5) * 30, vy: -90, g: -40, l: 0, m: 1.4, col: 0x6a625a, r: 9 + Math.random() * 8 }); }
    }
  });
  return { confetti, combo, bonus };
})();
