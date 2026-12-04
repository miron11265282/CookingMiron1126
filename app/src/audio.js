// Звуки кухни: синтез без готовых записей (настоящие записи придут на этапе 0.3).
'use strict';
const SND = (() => {
  let ac = null, master, fx, kv = 1, noiseBuf, sizzle, sizzleG, boil, boilG;
  let vol = 0.8; const S = {}; let sfx = null; const loops = {};
  async function loadSfx() {
    try { sfx = await (await fetch('sfx/sfx.json')).json(); } catch (e) { sfx = {}; }
    for (const k in sfx) S[k] = (await Promise.all(sfx[k].map(f => fetch('sfx/' + f.file).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => null)))).filter(Boolean);
    for (const k of ['sizzle', 'boil', 'rain', 'cafe']) if (S[k]?.length) { const s = ac.createBufferSource(); s.buffer = S[k][0]; s.loop = true; const g = ac.createGain(); g.gain.value = 0; s.connect(g).connect(fx); s.start(); loops[k] = g; }
  }
  function samp(k, g = 1, rate = 1) { const a = S[k]; if (!ac || !a || !a.length) return false; const s = ac.createBufferSource(); s.buffer = a[Math.random() * a.length | 0]; s.playbackRate.value = rate * (.94 + Math.random() * .12); const gn = ac.createGain(); gn.gain.value = g; s.connect(gn).connect(fx); s.start(); return true; }
  function init() {
    if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = vol; master.connect(ac.destination); fx = ac.createGain(); fx.gain.value = kv; fx.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // шкворчание: шум с полосой и «треском»
    sizzle = loopNoise(); const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; sizzleG = ac.createGain(); sizzleG.gain.value = 0; sizzle.connect(hp).connect(sizzleG).connect(fx);
    loadSfx();
    boil = loopNoise(); const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; boilG = ac.createGain(); boilG.gain.value = 0; boil.connect(lp).connect(boilG).connect(fx);
  }
  function loopNoise() { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(); return s; }
  function burst(dur, f, q, g, type = 'bandpass') { if (!ac) return; const s = ac.createBufferSource(); s.buffer = noiseBuf; const bf = ac.createBiquadFilter(); bf.type = type; bf.frequency.value = f; bf.Q.value = q; const gn = ac.createGain(); const t = ac.currentTime; gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(bf).connect(gn).connect(fx); s.start(t, Math.random()); s.stop(t + dur + .05); }
  function tone(f, dur, g, type = 'sine', f2) { if (!ac) return; const o = ac.createOscillator(); o.type = type; const gn = ac.createGain(); const t = ac.currentTime; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gn).connect(fx); o.start(t); o.stop(t + dur + .05); }
  return {
    ctx: () => ac, out: () => master,
    clink() { if (samp('clink', .12)) return; tone(2400 + Math.random() * 900, .25, .015, 'sine'); tone(3700 + Math.random() * 500, .18, .008, 'sine'); },
    init, get kvol() { return kv; }, set kvol(v) { kv = v; if (fx) fx.gain.value = v; }, get vol() { return vol; }, set vol(v) { vol = v; if (master) master.gain.value = v; },
    chop() { if (samp('chop', .9)) return; burst(.06, 1800, 1.2, .6); tone(140, .08, .25, 'triangle', 70); },
    pop() { tone(500 + Math.random() * 500, .06, .05, 'sine', 900); },
    plop() { if (samp('plate', .5, 1.2)) return; tone(220, .15, .25, 'sine', 90); burst(.12, 600, 2, .2); },
    crack() { if (samp('crack', .9)) return; burst(.05, 3000, 2, .5); tone(300, .05, .15, 'square', 120); },
    salt() { if (samp('salt', .7)) return; for (let i = 0; i < 4; i++) setTimeout(() => burst(.03, 6000, 4, .12), i * 25); },
    whisk() { if (samp('whisk', .35)) return; burst(.08, 3500, 3, .08); },
    flip() { burst(.1, 1200, 1, .25); tone(180, .1, .1, 'triangle', 260); },
    bell() { if (samp('bell', .8)) return; tone(1318, 1.6, .25); tone(2637, 1.0, .08); tone(1975, 1.2, .06); },
    coin() { if (samp('coin', .55)) return; tone(1568, .12, .15, 'square'); setTimeout(() => tone(2093, .2, .12, 'square'), 80); },
    purr() { if (samp('purr', .8)) return; for (let i = 0; i < 6; i++) setTimeout(() => burst(.18, 120, 1, .35, 'lowpass'), i * 220); },
    click() { tone(800, .03, .08, 'square'); },
    pour() { if (samp('pour', .7)) return; burst(.5, 900, .7, .25, 'lowpass'); },
    trash() { burst(.25, 400, .8, .4, 'lowpass'); },
    loop: k => loops[k] || null, has: k => !!S[k]?.length,
    set(sz, bl) { if (!ac) return; if (loops.sizzle) { loops.sizzle.gain.setTargetAtTime(sz * .8, ac.currentTime, .15); sz = sz * .25; } if (loops.boil) { loops.boil.gain.setTargetAtTime(bl * .6, ac.currentTime, .3); bl = bl * .2; } sizzleG.gain.setTargetAtTime(sz * .09 * (0.7 + Math.random() * .6), ac.currentTime, .05); boilG.gain.setTargetAtTime(bl * .25, ac.currentTime, .2); }
  };
})();
