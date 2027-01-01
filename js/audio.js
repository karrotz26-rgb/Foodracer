// All sound is synthesised: engine, horns, crashes. The band is in music.js.
{
  // the district's own song, if it has one; fetched early so it is ready for the first tap
  const art = document.documentElement.dataset.art, url = id => 'skins/music/' + id + '.mp3' + (art ? '?v=' + art : ''), cut = G.SONGS[G.level.id], web = location.protocol !== 'file:', file = cut && web ? fetch(url(G.level.id)).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }) : null; file?.catch(() => {});
  // two players: 'ride' loops the district's song without a gap, 'menu' streams whichever song is wanted
  let scene = 'menu', want = null, buffer = null, live = null, quiet = false;
  let ac, out, music, eng, eng2, ef, eg, skid, wind, noise, timer, muted = false, tuneOn = true;
  const A = G.audio = {
    start() {
      if (ac) { ac.resume(); return; }
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      out = ac.createGain(); out.gain.value = muted ? 0 : .7; const cp = ac.createDynamicsCompressor(); out.connect(cp).connect(ac.destination);
      music = ac.createGain(); music.gain.value = tuneOn ? .5 : 0; music.connect(out);
      const b = noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      eng = ac.createOscillator(); eng.type = 'sawtooth'; eng2 = ac.createOscillator(); eng2.type = 'square'; ef = ac.createBiquadFilter(); ef.type = 'lowpass'; eg = ac.createGain(); eg.gain.value = 0; eng.connect(ef); eng2.connect(ef); ef.connect(eg).connect(out); eng.start(); eng2.start();
      const loop = (f, q) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const k = ac.createBiquadFilter(); k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(k).connect(g).connect(out); s.start(); return g; };
      skid = loop(1500, 5); wind = loop(500, .5);
      const fallback = () => { live = { band: G.makeBand(ac, music, G.level.music), step: 0, next: 0 }; timer = setInterval(() => { if (ac.state !== 'running' || scene !== 'ride') return; if (ac.currentTime - live.next > 1) live.next = ac.currentTime + .05; while (live.next < ac.currentTime + .18) { live.band.play(live.step++, live.next); live.next += live.band.step; } }, 40); };
      // decoded at 32 kHz: a third less memory, and nothing a phone speaker would miss
      const decode = d => { try { return new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000).decodeAudioData(d); } catch { return ac.decodeAudioData(d); } };
      if (!file) fallback(); else Promise.race([file.then(decode), new Promise((_, no) => setTimeout(no, 12000, 'slow'))]).then(b => { buffer = b; if (scene === 'ride') song(); }).catch(fallback);
      if (web) menu.init(); if (scene === 'menu') menu.play();
    },
    // which music belongs to what is on screen; id is a district on the map, or nothing to go through them all
    menu(id) { if (scene === 'menu' && want === (id || null)) return; const was = scene; scene = 'menu'; want = id || null; if (!ac) return; if (was === 'ride') stop(.6); menu.play(); },
    ride() { scene = 'ride'; menu.stop(); if (!ac) return; stop(.05); if (buffer) song(); },
    away(on) { quiet = on; if (!ac) return; if (on) { menu.stop(); ac.suspend(); } else { ac.resume(); if (scene === 'menu') menu.play(); } },
    scene: () => ({ scene, want, playing: menu.id, menuOn: !!menu.el && !menu.el.paused, at: menu.el ? +menu.el.currentTime.toFixed(1) : 0, song: !!A.song }),
    set(speed, gas, drift, on) { if (!ac) return; const t = ac.currentTime, f = 38 + Math.min(speed, 34) * 3.6 + gas * 14; eng.frequency.setTargetAtTime(f, t, .06); eng2.frequency.setTargetAtTime(f * .503, t, .06); ef.frequency.setTargetAtTime(260 + speed * 22 + gas * 500, t, .08); eg.gain.setTargetAtTime(on ? .07 + gas * .05 : 0, t, .08); skid.gain.setTargetAtTime(on && drift ? .16 : 0, t, .05); wind.gain.setTargetAtTime(on ? speed * speed * .00018 : 0, t, .1); },
    mute() { muted = !muted; if (out) out.gain.value = muted ? 0 : .7; return muted; },
    tune(on) { tuneOn = on; if (music) music.gain.value = on ? .5 : 0; if (ac && scene === 'menu') on ? menu.play() : menu.stop(); },
    hush(on) { if (!ac) return; on ? ac.suspend() : ac.resume(); },
    horn() { tone(620, .22, 'square', .1); tone(780, .22, 'square', .08); },
    honk(d, big) { const v = .1 / (1 + d * .12); tone(big ? 210 : 380, .35, 'sawtooth', v * 1.5); tone(big ? 262 : 480, .35, 'sawtooth', v); },
    crash(v) { hiss(.35, 700, Math.min(.7, .15 + v * .03)); tone(70, .25, 'sine', .5, 0, 35); },
    knock() { hiss(.12, 1800, .3); tone(220, .1, 'triangle', .3, 0, 90); },
    splash() { hiss(1.1, 900, .6); },
    thud() { hiss(.16, 420, .22); tone(95, .1, 'sine', .18, 0, 50); },
    yelp() { if (Math.random() < .5) tone(500 + Math.random() * 300, .18, 'triangle', .1, 0, 900); },
    toot() { [[0, 740], [.17, 740], [.34, 590]].forEach(([t, f]) => { tone(f, .15, 'square', .05, t); tone(f * 1.5, .15, 'square', .02, t); }); }, // the ice-cream man's little horn
    toss() { hiss(.22, 1500, .16); tone(320, .16, 'sine', .12, 0, 620); },
    splat() { hiss(.3, 700, .5); tone(150, .22, 'sine', .3, 0, 48); hiss(.5, 380, .2); },
    gold() { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, .3, 'triangle', .24, i * .09); tone(f * 2, .22, 'sine', .08, i * .09); }); },
    gulp() { [0, .13, .26].forEach((t, i) => tone(190 + i * 40, .11, 'sine', .35, t, 330 + i * 70)); [523, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .22, .42 + i * .07)); },
    flap() { for (let i = 0; i < 7; i++) hiss(.05, 900 + i * 90, .16 - i * .015, i * .07); },
    blip() { tone(880, .08, 'triangle', .22); },
    pickup() { [523, 659, 784].forEach((f, i) => tone(f, .16, 'triangle', .3, i * .08)); },
    paid(n) { [659, 784, 988, 1319].slice(0, 2 + n).forEach((f, i) => tone(f, .24, 'square', .12, i * .09)); hiss(.1, 6000, .15); },
    fail() { [330, 277, 220].forEach((f, i) => tone(f, .3, 'sawtooth', .12, i * .16)); }
  };
  const song = () => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buffer; s.loop = true; s.loopStart = cut[0]; s.loopEnd = cut[1]; g.gain.value = 1.45; s.connect(g).connect(music); s.start(); A.song = s; A.songGain = g; };
  const stop = fade => { const s = A.song; if (!s) return; A.song = null; A.songGain.gain.setTargetAtTime(0, ac.currentTime, fade / 3); s.stop(ac.currentTime + fade); };
  const menu = {
    el: null, id: null, list: Object.keys(G.SONGS).sort(() => Math.random() - .5), job: 0,
    init() { const e = this.el = new Audio(); e.preload = 'none'; this.g = ac.createGain(); this.g.gain.value = 0; try { ac.createMediaElementSource(e).connect(this.g).connect(music); } catch { this.el = null; } if (this.el) e.onended = () => this.next(); setInterval(() => { if (scene === 'menu' && !want && this.el && !this.el.paused && performance.now() - this.since > 45000) this.next(); }, 1000); },
    next() { const l = this.list, was = this.id; if (!want) do l.push(l.shift()); while (l[0] === was); this.id = null; this.play(); },
    // fades out, changes song, and comes in at its best part
    play() { if (!this.el || !tuneOn || quiet || scene !== 'menu') return; const id = want || this.id || this.list[0], e = this.el, t = ac.currentTime, job = ++this.job; if (id === this.id) { e.play().catch(() => {}); this.g.gain.setTargetAtTime(1.15, t, .2); return; }
      const go = () => { if (job !== this.job) return; this.id = id; this.since = performance.now(); e.src = url(id) + '#t=' + G.SONGS[id][0].toFixed(2); e.play().then(() => { if (job === this.job) this.g.gain.setTargetAtTime(1.15, ac.currentTime, .25); }).catch(() => { if (job === this.job) this.id = null; }); };
      this.g.gain.cancelScheduledValues(t); this.g.gain.setTargetAtTime(0, t, .09); !e.paused ? setTimeout(go, 330) : go(); },
    stop() { this.job++; if (!this.el) return; this.g.gain.setTargetAtTime(0, ac.currentTime, .08); const j = this.job; setTimeout(() => { if (j === this.job) this.el.pause(); }, 350); }
  };
  // phones allow sound only after a touch, so the first one anywhere wakes it up
  for (const t of ['click', 'touchend', 'keydown']) addEventListener(t, () => { if (quiet || document.body.classList.contains('paused')) return; if (!ac) A.start(); else { if (ac.state !== 'running') ac.resume(); if (scene === 'menu' && menu.el?.paused) menu.play(); } }, true);
  document.addEventListener('visibilitychange', () => { const riding = document.body.dataset.mode === 'play'; if (document.hidden) A.away(true); else { quiet = false; if (!riding) A.away(false); } });
  const env = (g, t, v, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); };
  const tone = (f, d, type, v, w = 0, to, dest) => { if (!ac) return; const t = Math.max(w > 1 ? w : ac.currentTime + w, ac.currentTime), o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, v, d); o.connect(g).connect(dest || out); o.start(t); o.stop(t + d + .02); };
  const hiss = (d, f, v, w = 0, dest) => { if (!ac) return; const t = Math.max(w > 1 ? w : ac.currentTime + w, ac.currentTime), s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; k.type = 'bandpass'; k.frequency.value = f; env(g, t, v, d); s.connect(k).connect(g).connect(dest || out); s.start(t, Math.random() * .5); s.stop(t + d + .02); };
}
