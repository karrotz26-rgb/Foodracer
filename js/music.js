// The band. Every tune here is original; what is borrowed is only the feel of each style.
// Patterns are strings, one character per step. Leads are written as chord tones (0-6, low to
// high), so the melody follows the harmony. '-' holds a note, '.' is silence.
{
  // Finished songs in skins/music/<district>.mp3, made with tools/loop_song.py. Each plays from the
  // start, then repeats between these two times (in seconds) for as long as you ride.
  G.SONGS = {
    barranco: [54.2924, 149.5294, 'Midnight Tarmac'],
    miraflores: [23.5944, 126.5077, 'Full Throttle'],
    lima: [60.7949, 126.0749, 'Andean Asphalt Burn'],
    surco: [88.5956, 149.3956, 'Andean Redline'],
    sanisidro: [47.3906, 128.3173, 'Midnight Torque']
  };
  const STYLES = {
    festejo: { // Barranco: Afro-Peruvian 12/8, box drum and nylon guitar
      bpm: 112, beat: 3, bar: 12, half: false, chords: [[45, 57, 60, 64], [50, 57, 62, 65], [40, 56, 59, 64], [45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [40, 56, 59, 62], [45, 57, 60, 64]],
      drums: { cajon: 'c..s.cc..s.s', cajon2: '..t.t..t.t..', bell: 'x.x.xx.x.x.x', shaker: 'hxxhxxhxxhxx', clap: '...x..x..x..' }, bass: 'R....5R..8.5', comp: '1.2321.2.323', compVoice: 'guitar',
      lead: ['4--3-2-3-4--', '5-4-3---2-..', '4--3-2-1-2--', '3-----..1-2-', '6--5-4-5-6--', '5-4-5-3-4-..', '4-3-4-2-3-1-', '2-------....'], leadVoice: 'guitarLead'
    },
    salsa: { // Miraflores: 2-3 clave, montuno piano, brass answers
      bpm: 96, beat: 4, bar: 16, half: true, chords: [[50, 62, 65, 69], [43, 59, 65, 67], [48, 60, 64, 67], [45, 61, 64, 67], [50, 62, 65, 69], [43, 59, 62, 65], [48, 60, 64, 67], [48, 60, 64, 67]],
      drums: { clave: '..x.x...x..x..x.', bell: 'x.x.xx.xx.x.xx.x', conga: 't.s.t.oot.s.t.oo', shaker: 'x.h.x.h.x.h.x.h.', timbal: '..............mm' }, bass: '...5..N.', comp: '1.23.2.31.23.21.', compVoice: 'piano',
      lead: ['..3-4-5---4-3-..', '2-3---..4-3-2---', '..3-4-5---6-5-..', '4-3-2---........'], leadVoice: 'trumpet', stabs: '......x.x.....x.'
    },
    cumbia: { // central Lima: psychedelic cumbia, scraper and echoing electric guitar
      bpm: 94, beat: 4, bar: 16, half: false, chords: [[45, 57, 60, 64], [45, 57, 60, 64], [41, 57, 60, 65], [43, 59, 62, 67], [45, 57, 60, 64], [48, 60, 64, 67], [40, 56, 59, 64], [45, 57, 60, 64]],
      drums: { guiro: 'g.hhg.hhg.hhg.hh', conga: '..t.o.oo..t.o.oo', bell: 'x...x...x...x.x.', kick: 'x...x...x...x...', timbal: '..............mm' }, bass: 'R...3.5.R...3.5.', comp: '..x...x...x...x.', compVoice: 'organ',
      lead: ['4-3-4-..5-4-3-..', '2-3-4---..3-2-..', '4-4-5-..6-5-4-..', '3-4-3---2-------', '6-5-6-..5-4-5-..', '4-5-4---3-......', '4-3-2-..3-2-1-..', '2-------..1-2-3-'], leadVoice: 'twang'
    },
    merengue: { // Surco: fast and bright, accordion chatter
      bpm: 138, beat: 4, bar: 16, half: false, chords: [[48, 60, 64, 67], [48, 60, 64, 67], [43, 59, 62, 65], [43, 59, 62, 65], [41, 60, 65, 69], [48, 60, 64, 67], [43, 59, 62, 65], [48, 60, 64, 67]],
      drums: { guiro: 'g.hhg.hhg.hhg.hh', tambora: 'o..s..s.o.s.ssss', kick: 'x...x...x...x...', shaker: 'x.x.x.x.x.x.x.x.' }, bass: 'R...5...R...5.8.', comp: '1.32132.1.321323', compVoice: 'accordion',
      lead: ['4---4-5-6---5-4-', '3-4-5---..3-4-..', '5---5-4-3---4-5-', '4-3-2---........'], leadVoice: 'accordionLead', stabs: '............x.x.'
    },
    chacha: { // San Isidro: elegant cha-cha-cha, flute and vibraphone
      bpm: 118, beat: 4, bar: 16, half: false, chords: [[45, 60, 64, 67], [50, 60, 66, 69], [43, 59, 62, 66], [40, 59, 62, 67], [45, 60, 64, 67], [50, 60, 66, 69], [43, 59, 62, 66], [43, 59, 62, 66]],
      drums: { guiro: 'g...h.h.g...h.h.', bell: 'x...x...x...x...', conga: 't.s.t.oot.s.t.oo', shaker: '..h...h...h...h.', timbal: '............m.mm' }, bass: 'R.....5.8...N.N.', comp: '..x...x.....x.x.', compVoice: 'vibes',
      lead: ['..4-5-4-3-----..', '..3-4-3-2-----..', '..4-5-6-5---4-3-', '4-------........', '..6-5-4-5-----..', '..5-4-3-4-----..', '3-4-5-4-3---2-1-', '2-------........'], leadVoice: 'flute'
    }
  };

  G.makeBand = (ac, dest, name) => {
    const S = STYLES[name] || STYLES.salsa, sec = 60 / S.bpm / S.beat, hz = m => 440 * 2 ** ((m - 69) / 12);
    const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // one shared echo and one small room for the whole band
    const echo = ac.createGain(), dl = ac.createDelay(1), fb = ac.createGain(), room = ac.createGain(), cv = ac.createConvolver(), ir = ac.createBuffer(2, ac.sampleRate * .9, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; } cv.buffer = ir; const wet = ac.createGain(); wet.gain.value = .28; room.connect(cv).connect(wet).connect(dest);
    dl.delayTime.value = Math.min(.9, sec * 3); fb.gain.value = .34; echo.connect(dl).connect(fb).connect(dl); dl.connect(dest);
    const amp = (t, v, a, d, pan = 0, send = .2, ech = 0) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0006, t + a + d); let o = g; if (pan && ac.createStereoPanner) { o = ac.createStereoPanner(); o.pan.value = pan; g.connect(o); } o.connect(dest); if (send) { const s = ac.createGain(); s.gain.value = send; o.connect(s).connect(room); } if (ech) { const s = ac.createGain(); s.gain.value = ech; o.connect(s).connect(echo); } return g; };
    const osc = (type, f, t, len, to, cents = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); o.detune.value = cents; o.start(t); o.stop(t + len + .03); return o; };
    const filt = (type, f, q = 1) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
    const nz = (t, len, f, q, v, pan = 0, type = 'bandpass') => { const s = ac.createBufferSource(), b = filt(type, f, q); s.buffer = noise; s.connect(b).connect(amp(t, v, .002, len, pan, .12)); s.start(t, Math.random() * .6, len + .1); };
    const skin = (t, f, to, len, v, pan = 0) => { osc('sine', f, t, len, to).connect(amp(t, v, .002, len, pan, .22)); }, metal = (t, a, b, len, v, pan) => { const g = amp(t, v, .001, len, pan, .15), f = filt('bandpass', a * 1.9, 1.4); f.connect(g); osc('square', a, t, len).connect(f); osc('square', b, t, len).connect(f); };
    const DRUM = {
      kick: t => skin(t, 120, 46, .16, .55), clave: t => { osc('sine', 2450, t, .06).connect(amp(t, .3, .001, .055, .35, .35)); }, clap: t => { for (const d of [0, .012, .022]) nz(t + d, .07, 1500, 1.1, .13, -.3); },
      bell: (t, c, s) => metal(t, 562, 845, s % 4 ? .07 : .12, s % 4 ? .07 : .12, .4), shaker: (t, c) => nz(t, c === 'h' ? .035 : .05, 7600, 1.2, c === 'h' ? .06 : .1, -.45),
      guiro: (t, c) => { if (c === 'g') for (let i = 0; i < 9; i++) nz(t + i * .011, .014, 4200 + i * 170, 2.4, .05 + i * .012, .3); else nz(t, .035, 5200, 2.4, .12, .3); },
      conga: (t, c) => c === 'o' ? skin(t, 236, 190, .24, .42, -.25) : c === 's' ? (nz(t, .05, 1700, 1.4, .24, -.25), skin(t, 340, 260, .06, .2, -.25)) : skin(t, 300, 240, .05, .13, -.25),
      tambora: (t, c) => c === 'o' ? skin(t, 132, 88, .2, .5, -.1) : (nz(t, .04, 2100, 1.6, .16, .2), skin(t, 280, 210, .06, .16, .1)), timbal: t => { skin(t, 420, 330, .12, .22, .25); nz(t, .07, 3200, .8, .08, .25); },
      cajon: (t, c) => c === 'c' ? skin(t, 105, 62, .17, .62) : (nz(t, .075, 2300, .9, .34), skin(t, 230, 170, .06, .2)), cajon2: t => nz(t, .03, 3100, 1.4, .09, .2)
    };
    const pluck = (t, m, len, v, o) => { const f = hz(m), g = amp(t, v, o.a || .004, len, o.pan || 0, o.room ?? .25, o.echo || 0), b = filt('lowpass', o.cut || 2400, o.q || .8); b.frequency.setValueAtTime(o.cut || 2400, t); b.frequency.exponentialRampToValueAtTime(Math.max(300, (o.cut || 2400) * (o.fall || .3)), t + len); b.connect(g); for (const [w, mul, c] of o.w) osc(w, f * mul, t, len + .02, 0, c).connect(b); };
    const VOICE = {
      bass: (t, m, len) => pluck(t, m, Math.min(len, .42), .5, { w: [['triangle', 1, 0], ['sine', 1, 3]], cut: 900, fall: .4, room: .05 }),
      guitar: (t, m, len) => pluck(t, m, .34, .16, { w: [['triangle', 1, 0], ['sawtooth', 1, 5]], cut: 2100, fall: .18, pan: -.3 }), guitarLead: (t, m, len) => pluck(t, m, Math.max(.3, len), .24, { w: [['triangle', 1, 0], ['sawtooth', 1, 6]], cut: 3000, fall: .2, pan: .15, room: .45 }),
      piano: (t, m, len) => { for (const o of [0, 12]) pluck(t, m + o, .22, .1, { w: [['triangle', 1, 0], ['square', 1, 4]], cut: 3400, fall: .25, pan: -.25 }); }, organ: (t, m) => pluck(t, m, .11, .085, { w: [['square', 1, 0], ['sine', 2, 0]], cut: 2300, fall: .8, a: .008, pan: -.35 }),
      accordion: (t, m) => pluck(t, m + 12, .1, .06, { w: [['sawtooth', 1, -9], ['sawtooth', 1, 9]], cut: 2800, fall: .8, a: .012, pan: -.3 }), vibes: (t, m) => pluck(t, m + 12, .6, .1, { w: [['sine', 1, 0], ['sine', 4, 0]], cut: 5000, fall: .3, pan: -.3, room: .5 }),
      trumpet: (t, m, len) => lead(t, m, len, .15, ['sawtooth', 'sawtooth'], 7, 2600, .025, .15), twang: (t, m, len) => pluck(t, m, Math.max(.28, len), .2, { w: [['sawtooth', 1, 0], ['square', 1, 8]], cut: 2700, fall: .28, q: 5, echo: .45, pan: .1 }),
      accordionLead: (t, m, len) => lead(t, m, len, .12, ['sawtooth', 'square'], 13, 3000, .02, .2), flute: (t, m, len) => lead(t, m + 12, len, .19, ['sine', 'triangle'], 4, 4200, .045, .35)
    };
    function lead(t, m, len, v, w, det, cut, a, ech) { const g = ac.createGain(), d = Math.max(.09, len * .94), b = filt('lowpass', cut, .9); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v * .82, t + Math.max(a, d - .04)); g.gain.linearRampToValueAtTime(.0001, t + d); b.frequency.setValueAtTime(cut * .5, t); b.frequency.linearRampToValueAtTime(cut, t + .05); b.connect(g); g.connect(dest); const s = ac.createGain(); s.gain.value = ech; g.connect(s); s.connect(room); s.connect(echo); w.forEach((k, i) => { const o = osc(k, hz(m), t, d + .02, 0, i ? det : -det); if (len > .3) { const l = ac.createOscillator(), q = ac.createGain(); l.frequency.value = 5.6; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(11, t + .3); l.connect(q).connect(o.detune); l.start(t); l.stop(t + d + .03); } o.connect(b); }); }
    const tones = c => [c[1], c[2], c[3], c[1] + 12, c[2] + 12, c[3] + 12, c[1] + 24], per = S.half ? S.bar / 2 : S.bar, at = (p, i) => p[i % p.length];
    return { step: sec, bar: S.bar, play(n, t) {
      const s = n % S.bar, bar = Math.floor(n / S.bar), sect = Math.floor(bar / 8) % 5, slot = Math.floor(n / per), c = S.chords[slot % S.chords.length], nx = S.chords[(slot + 1) % S.chords.length], brk = sect === 4, full = bar >= 2;
      t += (s % 2) * sec * .05; // a touch of swing
      for (const k in S.drums) { if (!full && k !== 'cajon' && k !== 'conga' && k !== 'guiro' && k !== 'kick') continue; if (k === 'timbal' && bar % 4 !== 3) continue; const x = at(S.drums[k], s); if (x !== '.') DRUM[k](t, x, s); }
      const b = at(S.bass, n % per); if (full && b !== '.') VOICE.bass(t, b === 'N' ? nx[0] : c[0] + { R: 0, 5: 7, 8: 12, 3: c[2] - c[1] > 3 && (c[1] - c[0]) % 12 === 0 ? 4 : 3 }[b], sec * 5);
      const q = at(S.comp, s), T = tones(c); if (full && q !== '.') { if (q === 'x') for (let i = 0; i < 3; i++) VOICE[S.compVoice](t, T[i], sec * 2); else VOICE[S.compVoice](t, T[+q - 1], sec * 2); }
      if (S.stabs && sect === 2 && bar % 2 && at(S.stabs, s) === 'x') for (let i = 1; i < 4; i++) lead(t, T[i], sec * 1.4, .055, ['sawtooth', 'square'], 8, 2600, .015, .15);
      if (bar >= 4 && !brk) { const P = S.lead, p = P[(bar + (sect === 2 ? P.length / 2 : 0)) % P.length], x = p[s]; if (x >= '0' && x <= '6') { let l = 1; while (p[s + l] === '-') l++; VOICE[S.leadVoice](t, T[+x] + (S.leadVoice === 'flute' ? -12 : 0), l * sec); } }
    } };
  };
}
