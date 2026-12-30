// All sound is synthesised: engine, horns, crashes. The band is in music.js.
{
  // the district's own song, if it has one; fetched early so it is ready for the first tap
  const cut = G.SONGS[G.level.id], file = cut && location.protocol !== 'file:' ? fetch('skins/music/' + G.level.id + '.mp3' + (document.documentElement.dataset.art ? '?v=' + document.documentElement.dataset.art : '')).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }) : null; file?.catch(() => {});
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
      const live = () => { const band = G.makeBand(ac, music, G.level.music); let step = 0, next = ac.currentTime + .1; timer = setInterval(() => { if (ac.state !== 'running') return; if (ac.currentTime - next > 1) next = ac.currentTime + .05; while (next < ac.currentTime + .18) { band.play(step++, next); next += band.step; } }, 40); };
      if (!file) { live(); return; }
      // decoded at 32 kHz: a third less memory, and nothing a phone speaker would miss
      const song = b => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = cut[0]; s.loopEnd = cut[1]; g.gain.value = 1.45; s.connect(g).connect(music); s.start(); A.song = s; };
      const decode = d => { try { return new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000).decodeAudioData(d); } catch { return ac.decodeAudioData(d); } };
      Promise.race([file.then(decode), new Promise((_, no) => setTimeout(no, 12000, 'slow'))]).then(song).catch(live);
    },
    set(speed, gas, drift, on) { if (!ac) return; const t = ac.currentTime, f = 38 + Math.min(speed, 34) * 3.6 + gas * 14; eng.frequency.setTargetAtTime(f, t, .06); eng2.frequency.setTargetAtTime(f * .503, t, .06); ef.frequency.setTargetAtTime(260 + speed * 22 + gas * 500, t, .08); eg.gain.setTargetAtTime(on ? .07 + gas * .05 : 0, t, .08); skid.gain.setTargetAtTime(on && drift ? .16 : 0, t, .05); wind.gain.setTargetAtTime(on ? speed * speed * .00018 : 0, t, .1); },
    mute() { muted = !muted; if (out) out.gain.value = muted ? 0 : .7; return muted; },
    tune(on) { tuneOn = on; if (music) music.gain.value = on ? .5 : 0; },
    hush(on) { if (!ac) return; on ? ac.suspend() : ac.resume(); },
    horn() { tone(620, .22, 'square', .1); tone(780, .22, 'square', .08); },
    honk(d, big) { const v = .1 / (1 + d * .12); tone(big ? 210 : 380, .35, 'sawtooth', v * 1.5); tone(big ? 262 : 480, .35, 'sawtooth', v); },
    crash(v) { hiss(.35, 700, Math.min(.7, .15 + v * .03)); tone(70, .25, 'sine', .5, 0, 35); },
    knock() { hiss(.12, 1800, .3); tone(220, .1, 'triangle', .3, 0, 90); },
    splash() { hiss(1.1, 900, .6); },
    thud() { hiss(.16, 420, .22); tone(95, .1, 'sine', .18, 0, 50); },
    yelp() { if (Math.random() < .5) tone(500 + Math.random() * 300, .18, 'triangle', .1, 0, 900); },
    flap() { for (let i = 0; i < 7; i++) hiss(.05, 900 + i * 90, .16 - i * .015, i * .07); },
    blip() { tone(880, .08, 'triangle', .22); },
    pickup() { [523, 659, 784].forEach((f, i) => tone(f, .16, 'triangle', .3, i * .08)); },
    paid(n) { [659, 784, 988, 1319].slice(0, 2 + n).forEach((f, i) => tone(f, .24, 'square', .12, i * .09)); hiss(.1, 6000, .15); },
    fail() { [330, 277, 220].forEach((f, i) => tone(f, .3, 'sawtooth', .12, i * .16)); }
  };
  const env = (g, t, v, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); };
  const tone = (f, d, type, v, w = 0, to, dest) => { if (!ac) return; const t = Math.max(w > 1 ? w : ac.currentTime + w, ac.currentTime), o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, v, d); o.connect(g).connect(dest || out); o.start(t); o.stop(t + d + .02); };
  const hiss = (d, f, v, w = 0, dest) => { if (!ac) return; const t = Math.max(w > 1 ? w : ac.currentTime + w, ac.currentTime), s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; k.type = 'bandpass'; k.frequency.value = f; env(g, t, v, d); s.connect(k).connect(g).connect(dest || out); s.start(t, Math.random() * .5); s.stop(t + d + .02); };
}
