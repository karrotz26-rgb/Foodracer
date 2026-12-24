// All sound is synthesised: engine, horns, crashes, and an original cumbia groove.
{
  let ac, out, music, eng, eng2, ef, eg, skid, wind, noise, timer, muted = false;
  const A = G.audio = {
    start() {
      if (ac) { ac.resume(); return; }
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      out = ac.createGain(); out.gain.value = muted ? 0 : .7; const cp = ac.createDynamicsCompressor(); out.connect(cp).connect(ac.destination);
      music = ac.createGain(); music.gain.value = .32; music.connect(out);
      const b = noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      eng = ac.createOscillator(); eng.type = 'sawtooth'; eng2 = ac.createOscillator(); eng2.type = 'square'; ef = ac.createBiquadFilter(); ef.type = 'lowpass'; eg = ac.createGain(); eg.gain.value = 0; eng.connect(ef); eng2.connect(ef); ef.connect(eg).connect(out); eng.start(); eng2.start();
      const loop = (f, q) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const k = ac.createBiquadFilter(); k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(k).connect(g).connect(out); s.start(); return g; };
      skid = loop(1500, 5); wind = loop(500, .5);
      let step = 0, next = ac.currentTime + .1; timer = setInterval(() => { if (ac.currentTime - next > 1) next = ac.currentTime + .05; while (next < ac.currentTime + .15) { beat(step++, next); next += 60 / G.level.bpm / 4; } }, 40);
    },
    set(speed, gas, drift, on) { if (!ac) return; const t = ac.currentTime, f = 38 + Math.min(speed, 34) * 3.6 + gas * 14; eng.frequency.setTargetAtTime(f, t, .06); eng2.frequency.setTargetAtTime(f * .503, t, .06); ef.frequency.setTargetAtTime(260 + speed * 22 + gas * 500, t, .08); eg.gain.setTargetAtTime(on ? .07 + gas * .05 : 0, t, .08); skid.gain.setTargetAtTime(on && drift ? .16 : 0, t, .05); wind.gain.setTargetAtTime(on ? speed * speed * .00018 : 0, t, .1); },
    mute() { muted = !muted; if (out) out.gain.value = muted ? 0 : .7; return muted; },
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
  // Original tunes: each district has its own key, chords and speed; the lead is generated from phrases that repeat AABA.
  const CH = G.level.chords, SC = G.level.scale;
  const PH = [0, 1].map(() => { let n = 3; return Array.from({ length: 32 }, (_, i) => { if (G.rnd() < (i % 4 === 0 ? .25 : i % 2 ? .7 : .4)) return -1; n = G.clamp(n + G.pick([-2, -1, -1, 1, 1, 2]), 0, 6); return n; }); });
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const beat = (n, t) => {
    const s = n % 16, bar = Math.floor(n / 16), c = CH[bar % 4], q = s % 4, sec = Math.floor(bar / 8) % 4;
    hiss(q === 0 ? .11 : .04, 5200, q === 0 ? .32 : q === 1 ? 0.02 : .2, t, music);
    if (q === 0) tone(110, .12, 'sine', .55, t, 45, music); if (q === 2) tone(q + 330, .07, 'sine', .3, t, 220, music); if (s === 7 || s === 14 || s === 15) tone(250, .1, 'sine', .35, t, 170, music); if (s % 8 === 4) tone(810, .05, 'square', .07, t, 0, music);
    if (s === 0 || s === 6 || s === 8 || s === 14) tone(hz(c[0] + (s === 6 || s === 14 ? 7 : 0)) / 1, .26, 'triangle', .75, t, 0, music);
    if (q === 2) for (const m of c.slice(1)) tone(hz(m), .1, 'square', .07, t, 0, music);
    if (sec > 0) { const p = PH[bar % 8 >= 4 && bar % 8 < 6 ? 1 : 0][(bar % 2) * 16 + s]; if (p >= 0) { const f = hz(SC[p]); tone(f, .2, 'sawtooth', .13, t, 0, music); tone(f, .16, 'sawtooth', .045, t + .216, 0, music); } }
  };
}
