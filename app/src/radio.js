// 0.3 Звук: радио с песнями людей (свободные лицензии), свои песни, шум зала и дождя.
'use strict';
const RADIO = (() => {
  let tracks = [], audio = null, station = 'kitchen', idx = -1, cur = null, radioS, nowT, mine = [], amb = null;
  const STATIONS = { kitchen: ['Кухня', 'Kitchen'], jazz: ['Джаз и свинг', 'Jazz & swing'], songs: ['Песни со словами', 'Songs with lyrics'], calm: ['Спокойное', 'Calm'], mine: ['Мои песни', 'My songs'], off: ['Выключено', 'Off'] };
  const st = () => G.st;
  async function loadList() { try { const r = await fetch('music/tracks.json'); tracks = r.ok ? await r.json() : []; } catch (e) { tracks = []; } }
  function pool() {
    if (station === 'mine') return mine.map((m, i) => ({ title: m.name, artist: T('твой файл', 'your file'), src: m.url, mine: i }));
    if (station === 'off') return [];
    const ph = typeof CAFE !== 'undefined' ? CAFE.phase() : 1, tod = ['morning', 'day', 'evening'][ph];
    let p = tracks.filter(t => station === 'kitchen' ? true : t.tags.includes(station));
    if (station === 'kitchen') { const byTime = p.filter(t => t.tags.includes(tod)); if (byTime.length >= 3) p = byTime; }
    return p.map(t => ({ ...t, src: 'music/' + t.file }));
  }
  function ensureAudio() { if (audio) return; audio = new Audio(); audio.preload = 'auto'; audio.onended = () => next(); audio.onerror = () => setTimeout(next, 500); }
  function vol() { return (st().mvol ?? .6) * (G.paused && !document.getElementById('radio') ? .5 : 1); }
  function play(t) { ensureAudio(); cur = t; if (!t) { audio.pause(); updNow(); return; } audio.src = t.src; audio.volume = vol(); audio.play().catch(() => { }); updNow(); }
  function next(d = 1) { const p = pool(); if (!p.length) return play(null); idx = (idx + d + p.length) % p.length; if (d === 1 && station !== 'mine' && p.length > 2) idx = (idx + (Math.random() * 2 | 0)) % p.length; play(p[idx]); }
  function setStation(s) { station = s; EV('radio'); if (s === 'off') EV('radiooff'); if (s === 'mine' && mine.length) EV('mysong'); st().station = s; save(); idx = -1; next(); }
  function updNow() { if (!nowT) return; nowT.text = cur ? '♪ ' + cur.title + (cur.artist ? ' — ' + cur.artist : '') : (station === 'off' ? T('радио выключено', 'radio off') : ''); }

  /* свои песни: файлы с компьютера, хранятся только у тебя (IndexedDB) */
  function db() { return new Promise((ok, no) => { const r = indexedDB.open('cooking-radio', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs', { autoIncrement: true }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
  async function loadMine() { try { const d = await db(); const tx = d.transaction('songs'); const all = await new Promise(ok => { const out = []; tx.objectStore('songs').openCursor().onsuccess = e => { const c = e.target.result; if (c) { out.push({ key: c.key, name: c.value.name, url: URL.createObjectURL(c.value.blob) }); c.continue(); } else ok(out); }; }); mine = all; } catch (e) { mine = []; } }
  async function addMine(files) { const d = await db(); for (const f of files) await new Promise(ok => { const tx = d.transaction('songs', 'readwrite'); tx.objectStore('songs').add({ name: f.name.replace(/\.[^.]+$/, ''), blob: f }); tx.oncomplete = ok; }); await loadMine(); EV('mysong'); }
  async function delMine(key) { const d = await db(); await new Promise(ok => { const tx = d.transaction('songs', 'readwrite'); tx.objectStore('songs').delete(key); tx.oncomplete = ok; }); await loadMine(); }

  /* окно радио */
  function panel() {
    const o = UI.overlayEl('radio'); G.paused = true;
    const p = pool();
    o.innerHTML = `<div class="card set-card wide"><h2>${T('Радио', 'Radio')}</h2>
      <div class="seg st">${Object.keys(STATIONS).filter(k => k !== 'songs' || tracks.some(t => t.vocal)).map(k => `<button data-s="${k}" aria-pressed="${station === k}">${T(...STATIONS[k])}</button>`).join('')}</div>
      <p class="now">${cur ? '♪ ' + esc(cur.title) + ' — ' + esc(cur.artist || '') : T('Ничего не играет', 'Nothing is playing')}</p>
      <div class="seg"><button id="rp" aria-label="${T('предыдущая', 'previous')}">◀◀</button><button id="rpp">${audio && !audio.paused ? T('Пауза', 'Pause') : T('Играть', 'Play')}</button><button id="rn" aria-label="${T('следующая', 'next')}">▶▶</button></div>
      <label>${T('Громкость музыки', 'Music volume')}<input type="range" min="0" max="1" step=".05" value="${st().mvol ?? .6}" id="mv"></label>
      ${station === 'mine' ? `<p class="sub">${T('Твои mp3 хранятся только на этом компьютере.', 'Your mp3s stay on this computer only.')}</p><label class="file">${T('Добавить песни', 'Add songs')}<input type="file" accept="audio/*" multiple id="mf"></label><div class="list">${mine.map(m => `<div class="mk"><span>${esc(m.name)}</span><button data-del="${m.key}">${T('убрать', 'remove')}</button></div>`).join('')}</div>` :
        `<details><summary>${T('Кто играет (авторы и лицензии)', 'Who is playing (authors and licenses)')}</summary><div class="list credits">${tracks.map(t => `<div class="mk"><span>${esc(t.title)} — ${esc(t.artist)}</span><a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.license)}</a></div>`).join('')}</div></details>`}
      <div class="row"></div></div>`;
    o.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { setStation(b.dataset.s); panel(); });
    o.querySelector('#rn').onclick = () => { next(1); panel(); }; o.querySelector('#rp').onclick = () => { next(-1); panel(); };
    o.querySelector('#rpp').onclick = () => { if (!audio || !cur) next(); else if (audio.paused) audio.play(); else audio.pause(); panel(); };
    o.querySelector('#mv').oninput = e => { st().mvol = +e.target.value; save(); if (audio) audio.volume = vol(); };
    o.querySelector('#mf')?.addEventListener('change', async e => { await addMine([...e.target.files]); panel(); });
    o.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { await delMine(+b.dataset.del); panel(); });
    o.querySelector('.row').appendChild(UI.button(T('Вернуться на кухню', 'Back to the kitchen'), () => { o.remove(); G.paused = false; }, 'big'));
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* фон: дождь за окном, шум зала (синтез, тихо) */
  function ambience() {
    if (amb || !SND.ctx) return; const ac = SND.ctx(); if (!ac) return;
    const buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const mk = (f, type, q) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; const bf = ac.createBiquadFilter(); bf.type = type; bf.frequency.value = f; bf.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(bf).connect(g).connect(SND.out()); s.start(); return g; };
    amb = { rain: SND.loop('rain') || mk(1800, 'lowpass', .5), hall: SND.loop('cafe') || mk(420, 'bandpass', .8), t: 0, real: !!SND.loop('cafe'), realRain: !!SND.loop('rain') };
  }
  HOOK.frame.push(dt => {
    if (audio) audio.volume = Math.max(0, Math.min(1, vol()));
    if (!amb) { if (SND.ctx() && (SND.has('cafe') || G.t > 8)) ambience(); return; } const ac = SND.ctx(); amb.t += dt;
    const rain = (st().weather === 'rain' ? .05 : st().weather === 'snow' ? .012 : 0) * (amb.realRain ? 8 : 1);
    amb.rain.gain.setTargetAtTime(G.paused ? rain * .3 : rain, ac.currentTime, .5);
    amb.hall.gain.setTargetAtTime(G.paused ? 0 : amb.real ? .22 : .018 + Math.sin(amb.t * .7) * .008 + Math.sin(amb.t * 2.3) * .004, ac.currentTime, .3);
    if (!G.paused && Math.random() < dt * .25) SND.clink?.();
  });
  HOOK.down.push(p => { if (Math.abs(p.x - 772) < 46 && Math.abs(p.y - 200) < 30) { panel(); return true; } return false; });
  HOOK.build.push(() => {
    radioS = new PIXI.Sprite(mkTex('radio', 110, 80, c => {
      body(c, rrect(-46, -28, 92, 56, 10, 2, 950), (typeof PROG !== 'undefined' && PROG.DEC('radio')?.h) || '#b8322b', { seed: 950, f: .1, k: .4 });
      c.fillStyle = '#efdcae'; c.beginPath(); c.roundRect(-36, -18, 40, 36, 6); c.fill(); c.strokeStyle = PAL.ink; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = 'rgba(33,22,15,.5)'; c.lineWidth = 2; for (let y = -10; y <= 10; y += 5) { c.beginPath(); c.moveTo(-32, y); c.lineTo(0, y); c.stroke(); }
      for (const [x, y] of [[22, -6], [22, 12]]) body(c, blob(x, y, 8, 8, .05, 951, 12), PAL.ink, { cast: false, lw: 0, hl: false });
      c.strokeStyle = PAL.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(30, -28); c.lineTo(44, -50); c.stroke();
    })); radioS.anchor.set(.5); radioS.x = 772; radioS.y = 196; L.ui.addChild(radioS);
    nowT = text('', 986, 240, 15, '#f6e9cf', L.ui, { wrap: 168 }); nowT.style.stroke = { color: PAL.ink, width: 4, join: 'round' }; updNow();
  });
  HOOK.key.push(e => { if (e.code === 'KeyB' && !G.paused) { panel(); return true; } return false; });
  HOOK.start.push(() => { if (!cur && station !== 'off') next(); });
  async function init() { station = G.st.station || 'kitchen'; await loadList(); await loadMine(); }
  return { rate(v) { if (audio) audio.playbackRate = v; }, init, panel, next, setStation, get tracks() { return tracks; }, get cur() { return cur; } };
})();
