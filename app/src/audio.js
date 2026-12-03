// Звуки кухни: синтез без готовых записей (настоящие записи придут на этапе 0.3).
'use strict';
const SND = (() => {
  let ac = null, master, noiseBuf, sizzle, sizzleG, boil, boilG;
  let vol = 0.8;
  function init() {
    if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = vol; master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // шкворчание: шум с полосой и «треском»
    sizzle = loopNoise(); const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; sizzleG = ac.createGain(); sizzleG.gain.value = 0; sizzle.connect(hp).connect(sizzleG).connect(master);
    boil = loopNoise(); const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; boilG = ac.createGain(); boilG.gain.value = 0; boil.connect(lp).connect(boilG).connect(master);
  }
  function loopNoise() { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(); return s; }
  function burst(dur, f, q, g, type = 'bandpass') { if (!ac) return; const s = ac.createBufferSource(); s.buffer = noiseBuf; const bf = ac.createBiquadFilter(); bf.type = type; bf.frequency.value = f; bf.Q.value = q; const gn = ac.createGain(); const t = ac.currentTime; gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(bf).connect(gn).connect(master); s.start(t, Math.random()); s.stop(t + dur + .05); }
  function tone(f, dur, g, type = 'sine', f2) { if (!ac) return; const o = ac.createOscillator(); o.type = type; const gn = ac.createGain(); const t = ac.currentTime; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gn).connect(master); o.start(t); o.stop(t + dur + .05); }
  return {
    init, get vol() { return vol; }, set vol(v) { vol = v; if (master) master.gain.value = v; },
    chop() { burst(.06, 1800, 1.2, .6); tone(140, .08, .25, 'triangle', 70); },
    pop() { tone(500 + Math.random() * 500, .06, .05, 'sine', 900); },
    plop() { tone(220, .15, .25, 'sine', 90); burst(.12, 600, 2, .2); },
    crack() { burst(.05, 3000, 2, .5); tone(300, .05, .15, 'square', 120); },
    salt() { for (let i = 0; i < 4; i++) setTimeout(() => burst(.03, 6000, 4, .12), i * 25); },
    whisk() { burst(.08, 3500, 3, .08); },
    flip() { burst(.1, 1200, 1, .25); tone(180, .1, .1, 'triangle', 260); },
    bell() { tone(1318, 1.6, .25); tone(2637, 1.0, .08); tone(1975, 1.2, .06); },
    coin() { tone(1568, .12, .15, 'square'); setTimeout(() => tone(2093, .2, .12, 'square'), 80); },
    purr() { for (let i = 0; i < 6; i++) setTimeout(() => burst(.18, 120, 1, .35, 'lowpass'), i * 220); },
    click() { tone(800, .03, .08, 'square'); },
    pour() { burst(.5, 900, .7, .25, 'lowpass'); },
    trash() { burst(.25, 400, .8, .4, 'lowpass'); },
    set(sz, bl) { if (!ac) return; sizzleG.gain.setTargetAtTime(sz * .09 * (0.7 + Math.random() * .6), ac.currentTime, .05); boilG.gain.setTargetAtTime(bl * .25, ac.currentTime, .2); }
  };
})();
