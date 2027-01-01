// Every image in the game is painted here on canvases.
{
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  G.canvas = cv;
  const tex = (c, rep) => {
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
    if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };

  // ---------- facade atlas: 4 x 4 cells of 512 px ----------
  const day = cv(2048, 2048), lit = cv(2048, 2048), d = day.getContext('2d'), l = lit.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, 2048, 2048);
  const R = (c, x, y, w, h) => { d.fillStyle = c; d.fillRect(x, y, w, h); };
  const stain = n => { for (let i = 0; i < n; i++) { d.fillStyle = `rgba(60,40,30,${.02 + G.rnd() * .05})`; const w = G.rand(8, 60); d.fillRect(G.rand(0, 512 - w), G.rand(0, 400), w, G.rand(20, 160)); } };
  const glow = (x, y, w, h) => { if (G.rnd() < .45) { l.fillStyle = G.pick(['#c98a3c', '#a8682a', '#d8a050']); l.fillRect(x, y, w, h); } };

  function win(x, y, w, h, trim, o = {}) {
    const t = o.t || 10;
    R('rgba(0,0,0,.22)', x - t + 5, y - t + 7, w + 2 * t, h + 2 * t);
    R(trim, x - t, y - t, w + 2 * t, h + 2 * t);
    if (o.arch) { d.fillStyle = trim; d.beginPath(); d.arc(x + w / 2, y, w / 2 + t, Math.PI, 0); d.fill(); }
    const g = d.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#28455a'); g.addColorStop(1, '#6d8b97');
    d.fillStyle = g; d.fillRect(x, y, w, h);
    if (o.arch) { d.beginPath(); d.arc(x + w / 2, y + 1, w / 2, Math.PI, 0); d.fill(); }
    G.fork(() => { d.fillStyle = 'rgba(244,234,214,.5)'; const q = w * G.rand(.14, .3); d.fillRect(x, y, q, h); d.fillRect(x + w - q, y, q, h); d.fillStyle = 'rgba(255,214,170,.3)'; d.beginPath(); d.moveTo(x + w * .3, y); d.lineTo(x + w * .62, y); d.lineTo(x + w * .3, y + h * .75); d.lineTo(x, y + h * .75); d.fill(); });
    glow(x, y, w, h);
    R(trim, x + w / 2 - 3, y, 6, h); R(trim, x, y + h * .3, w, 5);
    if (o.bars) { d.strokeStyle = '#1c1c20'; d.lineWidth = 3; for (let i = x + 8; i < x + w; i += 12) { d.beginPath(); d.moveTo(i, y); d.lineTo(i, y + h); d.stroke(); } for (const k of [.2, .5, .85]) R('#1c1c20', x, y + h * k, w, 3); }
    if (o.shut) { R(o.shut, x - 2, y, w * .24, h); R(o.shut, x + w * .76 + 2, y, w * .24, h); }
    R(trim, x - t - 6, y + h + t - 4, w + 2 * t + 12, 9);
  }
  function door(x, y, w, h, c, trim) {
    R(trim, x - 12, y - 14, w + 24, h + 14); R(c, x, y, w, h);
    d.strokeStyle = 'rgba(0,0,0,.35)'; d.lineWidth = 4; d.strokeRect(x + 2, y + 2, w / 2 - 2, h);
    for (let i = 0; i < 3; i++) for (const s of [0, 1]) { const X = x + 10 + s * w / 2, Y = y + 14 + i * h / 3.2; d.strokeRect(X, Y, w / 2 - 20, h / 4.2); d.fillStyle = 'rgba(255,230,190,.14)'; d.fillRect(X + 4, Y + 4, w / 2 - 28, 5); d.fillStyle = 'rgba(0,0,0,.16)'; d.fillRect(X + 6, Y + 12, w / 2 - 32, h / 4.2 - 22); }
    R('#e0b84c', x + w / 2 - 10, y + h * .55, 5, 8); R('#e0b84c', x + w / 2 + 6, y + h * .55, 5, 8);
  }
  const plinth = c => { R(c, 0, 462, 512, 50); R('rgba(0,0,0,.18)', 0, 462, 512, 4); };
  const cornice = (c, y = 0, h = 30) => { R(c, 0, y, 512, h); R('rgba(0,0,0,.2)', 0, y + h, 512, 6); for (let i = 0; i < 512; i += 24) R('rgba(0,0,0,.13)', i, y + h - 10, 12, 10); };

  const casona = (wall, trim, dr, bars) => () => { // single storey, tall windows
    R(wall, 0, 0, 512, 512); stain(12); cornice(trim, 0, 46); plinth(trim);
    win(50, 170, 74, 230, trim, { bars }); win(388, 170, 74, 230, trim, { bars }); door(200, 150, 112, 362, dr, trim);
    R(trim, 0, 46, 18, 470); R(trim, 494, 46, 18, 470);
  };
  const dos = (wall, trim, dr, shut) => () => { // two storeys with balcony windows
    R(wall, 0, 0, 512, 512); stain(12); cornice(trim, 0, 26); cornice(trim, 250, 18);
    for (const x of [52, 218, 384]) win(x, 80, 76, 150, trim, { arch: shut === 'arch', shut: shut !== 'arch' && shut });
    win(52, 330, 76, 110, trim, { bars: 1 }); win(384, 330, 76, 110, trim, { bars: 1 }); door(204, 316, 104, 196, dr, trim); plinth(trim);
    door(204, 316, 104, 196, dr, trim);
  };
  const flats = (wall, band) => () => { // modern flats, 4 storeys
    R(wall, 0, 0, 512, 512);
    for (let f = 0; f < 4; f++) {
      const y = f * 124 + 14;
      R(band, 0, y + 88, 512, 26);
      for (let i = 0; i < 3; i++) { const x = 24 + i * 164; R('#22323e', x, y, 136, 80); R('#7fa0ad', x, y, 64, 80); R('#5c7f8f', x + 70, y, 64, 80); glow(x, y, 64, 80); glow(x + 70, y, 64, 80); }
      d.strokeStyle = 'rgba(230,240,240,.7)'; d.lineWidth = 3; d.strokeRect(20, y + 56, 472, 32);
    }
  };
  const shopfront = (wall, trim, c) => () => {
    R(wall, 0, 0, 512, 512); stain(8); cornice(trim, 0, 24);
    win(70, 74, 110, 110, trim); win(332, 74, 110, 110, trim);
    R('#1d2126', 24, 300, 464, 212); R('#f3c677', 36, 312, 270, 188); l.fillStyle = '#a06a28'; l.fillRect(36, 312, 270, 188);
    for (let i = 0; i < 9; i++) R(G.pick(['#c2413a', '#2c7a6b', '#f0e4c4', '#d58b2c']), 46 + i * 29, 400 + G.rand(0, 30), 20, 60);
    R(c, 330, 312, 140, 200); for (let i = 0; i < 12; i++) R('rgba(0,0,0,.18)', 330, 312 + i * 17, 140, 4);
  };
  const mural = f => () => { R('#efe6d2', 0, 0, 512, 512); f(); d.globalAlpha = .1; stain(10); d.globalAlpha = 1; };
  const poly = (c, ...p) => { d.fillStyle = c; d.beginPath(); p.forEach(([x, y], i) => i ? d.lineTo(x, y) : d.moveTo(x, y)); d.fill(); };
  const disc = (c, x, y, r) => { d.fillStyle = c; d.beginPath(); d.arc(x, y, r, 0, 7); d.fill(); };

  const hummingbird = mural(() => {
    R('#12707a', 0, 0, 512, 512); disc('#f7b52c', 360, 170, 130); disc('#f08a24', 360, 170, 95);
    for (let i = 0; i < 9; i++) poly(i % 2 ? '#e0336c' : '#f4e3c1', [230, 260], [60 + i * 22, 20 + i * 6], [90 + i * 24, 40 + i * 10]);
    poly('#0b3f55', [170, 330], [250, 220], [340, 250], [230, 360]); poly('#e0336c', [170, 330], [40, 470], [110, 480], [230, 360]);
    disc('#0b3f55', 345, 240, 38); poly('#101820', [372, 228], [500, 214], [374, 246]); disc('#fff', 352, 232, 9); disc('#101820', 354, 232, 5);
    for (let i = 0; i < 6; i++) disc(['#f7b52c', '#e0336c', '#f4e3c1'][i % 3], 300 + i * 38, 450 + (i % 2) * 26, 26);
  });
  const waves = mural(() => {
    R('#f26a4b', 0, 0, 512, 512); disc('#ffd35c', 256, 220, 120);
    ['#f4e3c1', '#1f9aa0', '#0f6a86', '#0c3b5e'].forEach((c, i) => { d.fillStyle = c; d.beginPath(); d.moveTo(0, 512); for (let x = 0; x <= 512; x += 8) d.lineTo(x, 230 + i * 66 + Math.sin(x / 40 + i * 1.7) * 26); d.lineTo(512, 512); d.fill(); });
    poly('#f4e3c1', [200, 300], [320, 300], [296, 336], [220, 336]); poly('#c8243c', [256, 160], [256, 292], [330, 292]);
  });
  const textile = mural(() => {
    const p = ['#c8243c', '#f7b52c', '#1f7a7a', '#5b2a6e', '#f4e3c1', '#e86a2c'];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const a = x * 64, b = y * 64; R(p[(x + y * 2) % 6], a, b, 64, 64); poly(p[(x + y * 2 + 3) % 6], [a + 32, b + 4], [a + 60, b + 32], [a + 32, b + 60], [a + 4, b + 32]); R(p[(x * 2 + y + 1) % 6], a + 22, b + 22, 20, 20); }
  });

  // Miraflores: 0-7 repeat upwards as four-storey modules, 8-11 are ground floors, 12-15 are whole houses
  const glass = (x, y, w, h, a = '#7fb3cc', b = '#2f5a72') => { const g = d.createLinearGradient(x, y, x + w * .4, y + h); g.addColorStop(0, a); g.addColorStop(1, b); d.fillStyle = g; d.fillRect(x, y, w, h); d.fillStyle = 'rgba(255,255,255,.2)'; d.beginPath(); d.moveTo(x + w * .2, y); d.lineTo(x + w * .5, y); d.lineTo(x + w * .25, y + h); d.lineTo(x, y + h); d.lineTo(x, y + h * .6); d.fill(); glow(x, y, w, h); };
  const floors = f => () => { for (let i = 0; i < 4; i++) f(i * 128, i); };
  const balconies = (wall, band) => floors(y => { R(wall, 0, y, 512, 128); for (let i = 0; i < 2; i++) { const x = 22 + i * 246; glass(x, y + 18, 150, 100); R('#e8ecec', x + 73, y + 18, 5, 100); glass(x + 166, y + 34, 52, 60); R('rgba(0,0,0,.16)', x, y + 18, 218, 9); } R(band, 0, y, 512, 9); });
  const curtain = (a, b, mull) => floors(y => { for (let i = 0; i < 8; i++) { glass(i * 64, y, 64, 128, a, b); R(mull, i * 64, y, 4, 128); } R(mull, 0, y, 512, 12); R('rgba(0,0,0,.18)', 0, y + 12, 512, 14); });
  const punched = (wall, frame, n) => floors(y => { R(wall, 0, y, 512, 128); const w = 512 / n; for (let i = 0; i < n; i++) { R(frame, i * w + w * .2, y + 24, w * .6, 78); glass(i * w + w * .24, y + 29, w * .52, 68); R(frame, i * w + w * .48, y + 29, 4, 68); R('rgba(0,0,0,.2)', i * w + w * .2, y + 102, w * .6, 5); } });
  const slats = floors(y => { R('#c9c6bf', 0, y, 512, 128); glass(30, y + 20, 200, 92); glass(300, y + 20, 80, 92); for (let k = 0; k < 13; k++) R(k % 2 ? '#8a5a34' : '#9c6a40', 396 + k * 8, y + 8, 5, 114); R('#efece4', 0, y, 512, 10); });
  const lobby = () => { R('#3a3d42', 0, 0, 512, 512); for (let i = 0; i < 4; i++) glass(16 + i * 122, 70, 112, 420, '#a9cfdc', '#40606e'); R('#8a5a34', 200, 110, 112, 402); R('#e8d8a8', 294, 290, 6, 70); R('#d9d6ce', 0, 0, 512, 54); };
  const shops = (a, b) => () => { R('#2b2d31', 0, 0, 512, 512); [a, b].forEach((c, i) => { const x = 14 + i * 250; R(c, x, 22, 234, 84); R('rgba(255,255,255,.85)', x + 40, 52, 154, 22); glass(x, 120, 150, 372, '#f4e2b8', '#c99a5a'); for (let k = 0; k < 5; k++) R(G.pick(['#c2413a', '#2c7a6b', '#f0e4c4', '#d58b2c', '#2f5f9e']), x + 10 + k * 27, 340 + G.rand(0, 40), 20, 90); glass(x + 160, 120, 74, 392); }); };
  const cafe = () => { R('#6b4a34', 0, 0, 512, 512); for (let i = 0; i < 9; i++) R(i % 2 ? '#f7f2e4' : '#2c7a5b', i * 57, 60, 57, 60); glass(24, 134, 300, 330, '#f8dca0', '#b87a3c'); for (let i = 0; i < 4; i++) { disc('#ffe9b0', 60 + i * 74, 190, 13); R('#2a1d14', 58 + i * 74, 134, 3, 44); } glass(352, 134, 130, 378, '#f4d8a0', '#8a5a34'); R('#3a281c', 24, 380, 300, 14); };
  const garage = () => { R('#e6e2d8', 0, 0, 512, 512); R('#5a5e63', 24, 130, 230, 382); for (let i = 0; i < 12; i++) R('rgba(0,0,0,.18)', 24, 130 + i * 32, 230, 5); glass(296, 100, 90, 412); R('#8a5a34', 400, 100, 86, 412); R('#c9c4b6', 0, 0, 512, 40); };
  const modern = () => { R('#f4f2ec', 0, 0, 512, 512); R('#d9d5ca', 0, 236, 512, 26); glass(40, 60, 250, 150); R('#8a5a34', 320, 40, 160, 190); for (let k = 0; k < 16; k++) R('rgba(0,0,0,.13)', 320 + k * 10, 40, 3, 190); R('#5a5e63', 40, 310, 220, 202); for (let i = 0; i < 6; i++) R('rgba(0,0,0,.2)', 40, 310 + i * 34, 220, 4); R('#6b4226', 300, 300, 80, 212); glass(400, 300, 80, 130); };
  const colonial = () => { R('#f2e2b8', 0, 0, 512, 512); stain(6); cornice('#fffaf0', 0, 28); for (const x of [26, 356]) { R('#5a341e', x, 80, 130, 170); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) R(j < 2 ? '#2f4650' : '#6e4428', x + 6 + i * 25, 90 + j * 40, 19, 32); } win(216, 96, 80, 130, '#fffaf0', { arch: 1 }); win(52, 336, 78, 104, '#fffaf0', { bars: 1 }); win(382, 336, 78, 104, '#fffaf0', { bars: 1 }); plinth('#c9b48a'); door(200, 306, 112, 206, '#5a341e', '#fffaf0'); };
  const MIRA = [
    [13, balconies('#f1eee6', '#ffffff'), '#dcd8ce', '#ffffff', 1], [13, punched('#b5785a', '#f1e6d4', 5), '#a06a4e', '#e8dcc8'], [13, curtain('#9fd0e6', '#2c6488', '#dfe8ea'), '#9fb4c0', '#dfe8ea'], [13, slats, '#bdbab3', '#efece4'],
    [13, balconies('#e8d6b4', '#a8483a'), '#d6c4a2', '#a8483a', 1], [13, curtain('#5f7f94', '#182c3a', '#2a2f35'), '#4a525a', '#2a2f35'], [13, punched('#e4e6e4', '#8a9298', 6), '#cfd2d0', '#aab0b4'], [13, punched('#d9a67c', '#ffffff', 4), '#c4926a', '#ffffff'],
    [4.6, lobby, '#3a3d42', '#d9d6ce'], [4.6, shops('#c8243c', '#1f7a7a'), '#2b2d31', '#d9d6ce'], [4.6, cafe, '#6b4a34', '#f7f2e4'], [4.6, garage, '#e6e2d8', '#c9c4b6'],
    [7.6, modern, '#e4e1d8', '#ffffff'], [8.2, colonial, '#dccb9e', '#fffaf0'], [8, dos('#f7f4ec', '#4a5a66', '#2c4a5e', '#5a7a8a'), '#e2dfd6', '#4a5a66'], [8.4, dos('#e6b8a0', '#fffaf2', '#6b3a28', 'arch'), '#d0a38c', '#fffaf2']];

  // Central Lima: 0-3 office modules, 4-7 ground floors, 8-15 old houses with boxed wooden balconies
  const deco = (wall, trim) => floors((y, f) => { R(wall, 0, y, 512, 128); for (let i = 0; i < 6; i++) { glass(i * 85 + 16, y + 26, 54, 74); R(trim, i * 85 + 41, y + 26, 4, 74); R(trim, i * 85 + 12, y + 100, 62, 7); } R(trim, 0, y, 512, 8); for (let i = 0; i < 7; i++) R('rgba(0,0,0,.14)', i * 85 - 3, y, 6, 128); });
  const arcade = (wall, c) => () => { R(wall, 0, 0, 512, 512); for (let i = 0; i < 3; i++) { const x = 28 + i * 164; R('#241a16', x, 190, 128, 322); disc('#241a16', x + 64, 190, 64); R('#f0c884', x + 14, 220, 100, 230); l.fillStyle = '#c88a40'; l.fillRect(x + 14, 220, 100, 230); for (let k = 0; k < 4; k++) R(G.pick(['#c2413a', '#2c7a6b', '#f0e4c4', '#d58b2c']), x + 18 + k * 24, 340 + G.rand(0, 30), 18, 90); R(c, x, 200, 128, 26); } R('#fbeedd', 0, 0, 512, 34); };
  const rolled = (a, b) => () => { R('#54504c', 0, 0, 512, 512); [a, b].forEach((c, i) => { const x = 14 + i * 250; R(c, x, 24, 234, 78); R('rgba(255,255,255,.85)', x + 34, 52, 166, 20); R('#8d9296', x, 120, 234, 392); for (let k = 0; k < 20; k++) R('rgba(0,0,0,.2)', x, 120 + k * 20, 234, 5); d.strokeStyle = G.pick(['#c8243c', '#1f7a7a', '#5b2a6e']); d.lineWidth = 9; d.beginPath(); for (let k = 0; k < 9; k++) d.lineTo(x + 30 + k * 21, 330 + Math.sin(k * 1.9) * 44); d.stroke(); }); };
  const casonaLima = (wall, trim, twin) => () => { R(wall, 0, 0, 512, 512); stain(12); cornice(trim, 0, 34); R(trim, 0, 262, 512, 14); if (!twin) { win(26, 96, 62, 140, trim, { bars: 1 }); win(424, 96, 62, 140, trim, { bars: 1 }); } else win(226, 90, 60, 146, trim, { arch: 1 }); win(44, 330, 76, 110, trim, { bars: 1 }); win(392, 330, 76, 110, trim, { bars: 1 }); plinth('#8a7a68'); door(192, 304, 128, 208, '#4a2816', trim); };
  const LIMA = [[13, deco('#cfc4ae', '#a89a80'), '#b5aa94', '#e0d6c0'], [13, deco('#b9b4ac', '#8a867e'), '#a09b93', '#d0ccc4'], [13, punched('#d8c49a', '#8f6a4a', 5), '#bfab82', '#e8dcc0'], [13, curtain('#6a86a0', '#22303e', '#8a8f94'), '#5a626a', '#8a8f94'],
    [4.6, arcade('#cdbb98', '#8a2f2a'), '#b5a482', '#fbeedd'], [4.6, shops('#c8243c', '#e0a02c'), '#2b2d31', '#d9d6ce'], [4.6, rolled('#1f5f9e', '#c8243c'), '#54504c', '#c9c4ba'], [4.6, cafe, '#6b4a34', '#f7f2e4'],
    ...[['#c98a2c', '#fbeedd', '#4a2c18', 0], ['#a83a34', '#f7ecd8', '#3a2414', 1], ['#5f8fae', '#fff6e8', '#4a2c18', 0], ['#d8cdb4', '#8a5a3a', '#2f4a3a', 1], ['#7a9a74', '#fbf2dc', '#4a2c18', 1], ['#c77a5a', '#fbeedd', '#3a2414', 0], ['#e0c27a', '#fff8e6', '#5a341e', 1], ['#8a6a8e', '#f7ecdc', '#3a2414', 0]].map(([w, t, b, tw], i) => [9.4 + i % 3 * .5, casonaLima(w, t, tw), w, t, 0, b, tw])];
  // Surco: 0-3 flats, 4-7 ground floors, 8-15 family houses behind garden walls
  const chalet = (wall, roof, gar) => () => { R(wall, 0, 0, 512, 512); stain(6); d.fillStyle = roof; d.fillRect(0, 0, 512, 58); for (let i = 0; i < 32; i++) for (let j = 0; j < 3; j++) R(j % 2 ? 'rgba(0,0,0,.14)' : 'rgba(255,220,180,.1)', i * 16, j * 19, 14, 17); R('rgba(0,0,0,.25)', 0, 58, 512, 10); win(44, 96, 130, 96, '#f4efe4'); win(338, 96, 130, 96, '#f4efe4'); R('#3a2f28', 214, 96, 84, 120); R('#e4ddcc', 200, 216, 112, 10); for (let i = 0; i < 8; i++) R('#e4ddcc', 204 + i * 14, 182, 5, 36); R(gar, 30, 304, 214, 208); for (let i = 0; i < 9; i++) R('rgba(0,0,0,.2)', 30, 304 + i * 23, 214, 5); door(300, 312, 74, 200, '#5a341e', '#f4efe4'); glass(408, 330, 70, 90); };
  const walled = (wall, top, gate) => () => { R(top, 0, 0, 512, 270); glass(40, 60, 170, 130); glass(300, 60, 170, 130); R('rgba(0,0,0,.2)', 0, 0, 512, 16); R('#4b6f35', 0, 226, 512, 70); for (let i = 0; i < 140; i++) disc(G.pick(['#5c8a3c', '#3f6b30', '#6d9444']), G.rand(0, 512), G.rand(214, 290), G.rand(6, 14)); R(wall, 0, 286, 512, 226); R('rgba(255,255,255,.35)', 0, 286, 512, 8); for (let i = 0; i < 5; i++) R('rgba(60,60,60,.7)', 0, 206 + i * 5, 512, 1); R(gate, 36, 326, 220, 186); for (let i = 0; i < 15; i++) R('rgba(0,0,0,.22)', 36 + i * 15, 326, 4, 186); R('#5a341e', 330, 336, 72, 176); };
  const SURCO = [[13, balconies('#e6e2d8', '#b8b2a6'), '#cfcabd', '#b8b2a6', 1], [13, punched('#c4a98c', '#f4efe4', 5), '#b0967a', '#f4efe4'], [13, balconies('#d8cfc0', '#7a4a3a'), '#c4bbaa', '#7a4a3a', 1], [13, slats, '#bdbab3', '#efece4'],
    [4.6, lobby, '#3a3d42', '#d9d6ce'], [4.6, garage, '#e6e2d8', '#c9c4b6'], [4.6, shops('#1f6b3f', '#c8243c'), '#2b2d31', '#d9d6ce'], [4.6, cafe, '#6b4a34', '#f7f2e4'],
    [7.4, chalet('#e2d3b4', '#a8583a', '#6b4a34'), '#cfc0a2', '#a8583a'], [7, walled('#d8d2c4', '#f0ede4', '#4a4d50'), '#dcd8ce', '#f7f4ec'], [7.4, chalet('#b5785a', '#6b3f30', '#e4e0d6'), '#a06a4e', '#6b3f30'], [7, walled('#a8583f', '#e8dfcc', '#2f3f38'), '#d4cbb8', '#f4ead2'],
    [7.6, modern, '#e4e1d8', '#ffffff'], [7, walled('#efe9da', '#c9d2d0', '#5a341e'), '#b9c2c0', '#e4e9e6'], [7.4, chalet('#d9dcd4', '#4f5a5e', '#8a5a34'), '#c4c8c0', '#4f5a5e'], [7, walled('#8f8a7e', '#d9b98c', '#1f2a30'), '#c4a67c', '#f0e4cc']];
  // San Isidro: 0-5 glass and luxury flats, 6-9 ground floors, 10-15 mansions
  const fins = (a, b) => floors(y => { for (let i = 0; i < 4; i++) glass(i * 128, y + 14, 128, 114, a, b); for (let i = 0; i < 32; i++) R(i % 2 ? '#e9e6de' : '#c9c4b8', i * 16, y, 4, 128); R('#f4f2ec', 0, y, 512, 14); });
  const terrace = floors(y => { R('#f2efe8', 0, y, 512, 128); glass(18, y + 14, 476, 92, '#f0cf94', '#8a6a44'); for (let i = 1; i < 6; i++) R('#3a3d42', 18 + i * 79, y + 14, 5, 92); for (let i = 0; i < 26; i++) disc(G.pick(['#5c8a3c', '#4b7a35']), G.rand(18, 494), y + 108, G.rand(5, 10)); R('#ffffff', 0, y, 512, 12); });
  const marble = () => { R('#d8d2c6', 0, 0, 512, 512); for (let i = 0; i < 9; i++) { d.strokeStyle = 'rgba(120,110,100,.25)'; d.lineWidth = 3; d.beginPath(); d.moveTo(i * 70 - 60, 0); d.lineTo(i * 70 + G.rand(-20, 60), 512); d.stroke(); } glass(120, 60, 272, 452, '#ffe2ac', '#b8874a'); for (let i = 1; i < 4; i++) R('#b8924a', 120 + i * 68, 60, 5, 452); R('#b8924a', 112, 50, 288, 12); for (const x of [40, 436]) { R('#2f5a34', x, 330, 36, 130); disc('#3f6b30', x + 18, 320, 30); R('#33363d', x - 4, 450, 44, 62); } };
  const boutique = (c, g) => () => { R(c, 0, 0, 512, 512); R(g, 0, 96, 512, 5); R(g, 60, 40, 392, 5); R(g, 60, 70, 260, 4); for (const x of [28, 290]) { glass(x, 128, 194, 330, '#fff0cc', '#d8a860'); R(g, x - 4, 124, 202, 5); for (let k = 0; k < 3; k++) { R(G.pick(['#7a1f24', '#1f3f5a', '#2f5a34', '#f4efe4', '#17181c']), x + 26 + k * 56, 270, 30, 130); disc('#f4e8d4', x + 41 + k * 56, 254, 13); } } R(g, 240, 128, 32, 384); };
  const tudor = () => { R('#efe6d2', 0, 0, 512, 512); d.fillStyle = '#5a3a2a'; d.beginPath(); d.moveTo(0, 0); d.lineTo(512, 0); d.lineTo(512, 40); d.lineTo(0, 40); d.fill(); const B = '#4a2e20'; for (let i = 0; i <= 8; i++) R(B, i * 62, 40, 12, 210); R(B, 0, 140, 512, 12); R(B, 0, 246, 512, 16); d.strokeStyle = B; d.lineWidth = 11; for (const i of [0, 3, 4, 7]) { d.beginPath(); d.moveTo(i * 62 + 6, i % 2 ? 40 : 246); d.lineTo(i * 62 + 68, i % 2 ? 246 : 40); d.stroke(); } win(140, 78, 100, 120, '#f7f0de'); win(388, 78, 60, 120, '#f7f0de'); R('#a86048', 0, 262, 512, 250); for (let j = 0; j < 16; j++) for (let i = 0; i < 17; i++) R('rgba(70,30,20,.16)', i * 32 + j % 2 * 16, 262 + j * 16, 30, 2); win(50, 320, 110, 110, '#f7f0de'); win(360, 320, 100, 110, '#f7f0de'); door(216, 316, 84, 196, '#3a2218', '#f7f0de'); };
  const villa = (wall, trim, gate) => () => { R(wall, 0, 0, 512, 512); cornice(trim, 0, 30); for (const x of [40, 160, 286, 406]) win(x, 82, 62, 130, trim, { arch: 1 }); R(trim, 0, 250, 512, 16); for (let i = 0; i < 34; i++) R(trim, 6 + i * 15, 222, 6, 30); R('#4b6f35', 0, 300, 512, 90); for (let i = 0; i < 170; i++) disc(G.pick(['#5c8a3c', '#3f6b30', '#6d9444', '#4b7a35']), G.rand(0, 512), G.rand(296, 392), G.rand(6, 13)); R(trim, 0, 384, 512, 128); for (let i = 0; i < 24; i++) R(gate, 176 + i * 7, 316, 3, 196); R(gate, 170, 316, 176, 7); R(gate, 170, 420, 176, 6); for (const x of [146, 344]) { R(trim, x, 296, 28, 216); disc('#ffe6b0', x + 14, 284, 13); l.fillStyle = '#ffd08a'; l.beginPath(); l.arc(x + 14, 284, 13, 0, 7); l.fill(); } };
  const SANI = [[13, curtain('#8fb8dc', '#2a4a78', '#cfd6dc'), '#5a6a86', '#cfd6dc'], [13, fins('#7f9cc4', '#243a5e'), '#b9b6ae', '#f4f2ec'], [13, curtain('#5a6f94', '#141c30', '#22262e'), '#2f3648', '#22262e'], [13, terrace, '#dcd8ce', '#ffffff', 1], [13, balconies('#f4f1ea', '#c9b48a'), '#dcd8ce', '#ffffff', 1], [13, curtain('#a8c8c4', '#2f5a5e', '#b8924a'), '#5a7a7a', '#b8924a'],
    [4.6, marble, '#d8d2c6', '#b8924a'], [4.6, boutique('#17181c', '#c9a45a'), '#22242a', '#c9a45a'], [4.6, boutique('#1f3a34', '#d8b870'), '#1f3a34', '#d8b870'], [4.6, lobby, '#3a3d42', '#d9d6ce'],
    [8.4, tudor, '#a86048', '#5a3a2a'], [8, villa('#f6f1e4', '#ffffff', '#17181c'), '#e4decf', '#ffffff'], [7.8, modern, '#e4e1d8', '#ffffff'], [8.2, colonial, '#dccb9e', '#fffaf0'], [8, villa('#e6cfa8', '#fffaf0', '#2a2320'), '#d0b98f', '#fffaf0'], [8, villa('#c9a090', '#fff6ec', '#17181c'), '#b48c7c', '#fff6ec']];
  { // soft round light, and neon words
    const c = cv(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgb(150,150,150)'); g.addColorStop(.35, 'rgb(74,74,74)'); g.addColorStop(.7, 'rgb(18,18,18)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); G.glowTex = tex(c);
    if (G.level.night) { const n = cv(2048, 512), q = n.getContext('2d'); q.fillStyle = '#0b0a10'; q.fillRect(0, 0, 2048, 512); [['HOTEL', '#ff3a6a'], ['CHIFA', '#3ad0ff'], ['CINE', '#ffb03a'], ['FARMACIA', '#6aff9a'], ['BAR', '#ff5a3a'], ['LIBROS', '#b06aff'], ['TEATRO', '#ffe05a'], ['CAFÉ', '#3a8aff']].forEach(([w, c], i) => { q.save(); q.translate(i * 256 + 128, 256); q.strokeStyle = c; q.shadowColor = c; q.shadowBlur = 22; q.lineWidth = 7; q.strokeRect(-104, -236, 208, 472); q.rotate(Math.PI / 2); let f = 130; do q.font = `900 ${f}px "Arial Black",Impact,sans-serif`; while (q.measureText(w).width > 410 && (f -= 4)); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = 5; for (let k = 0; k < 2; k++) q.strokeText(w, 0, 6); q.fillStyle = '#fff'; q.globalAlpha = .75; q.fillText(w, 0, 6); q.restore(); }); G.neonTex = tex(n); }
  }

  // [height in metres, painter, side wall colour, trim colour, 3D balconies, boxed balcony colour, two of them]
  G.facades = ({ miraflores: MIRA, lima: LIMA, surco: SURCO, sanisidro: SANI }[G.level.id] || [
    [5.4, casona('#d9506c', '#fbeedd', '#4b2a1f', 1), '#b8425a', '#fbeedd'],
    [5.4, casona('#4f9fc4', '#fff6e6', '#1f3f58', 1), '#4188aa', '#fff6e6'],
    [5.6, casona('#e8b13e', '#fff3d6', '#7a2f22', 1), '#c99632', '#fff3d6'],
    [5.4, casona('#c65b34', '#f7e0c2', '#2f5d50', 1), '#a84c2b', '#f7e0c2'],
    [8.4, dos('#7fbfa6', '#fdf6e4', '#7a3b22', '#2f6b58'), '#6aa58e', '#fdf6e4'],
    [8.6, dos('#f0d9a8', '#8f2f2f', '#5a1f1f', 'arch'), '#d3bd90', '#8f2f2f'],
    [8.4, dos('#8a6fae', '#fbeedd', '#3a2352', '#f0c24a'), '#765e97', '#fbeedd'],
    [8.6, dos('#2f5f9e', '#ffffff', '#c98a2c', 'arch'), '#284f85', '#ffffff'],
    [8.4, dos('#e98b6d', '#fff4e2', '#28505e', '#28707a'), '#c9765c', '#fff4e2'],
    [13, flats('#ece6da', '#c9beab'), '#d8d0c0', '#c9beab'],
    [13, flats('#b7694a', '#e8dcc8'), '#9c583d', '#e8dcc8'],
    [7.6, shopfront('#f3e6c8', '#b8432f', '#2c7a6b'), '#d6c9ab', '#b8432f'],
    [7.6, shopfront('#5aa7a0', '#fff1d8', '#c8443c'), '#4b8d87', '#fff1d8'],
    [7, hummingbird, '#12707a', '#f4e3c1'],
    [7, waves, '#0f6a86', '#f4e3c1'],
    [7, textile, '#5b2a6e', '#f7b52c']
  ]).map(([h, paint, side, trim, slabs, cajon, twin], i) => {
    const x = i % 4 * 512, y = (i >> 2) * 512;
    for (const c of [d, l]) { c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, 512, 512); c.clip(); }
    paint(); if (G.level.id === 'barranco' || i > ({ miraflores: 11, sanisidro: 9 }[G.level.id] || 7)) G.fork(() => { // age and light: speckle, grime at the foot, streaks, shade under the cornice
      let g = d.createLinearGradient(0, 330, 0, 512); g.addColorStop(0, 'rgba(50,34,26,0)'); g.addColorStop(1, 'rgba(50,34,26,.34)'); d.fillStyle = g; d.fillRect(0, 330, 512, 182); g = d.createLinearGradient(0, 30, 0, 130); g.addColorStop(0, 'rgba(40,20,30,.22)'); g.addColorStop(1, 'rgba(40,20,30,0)'); d.fillStyle = g; d.fillRect(0, 30, 512, 100);
      for (let k = 0; k < 900; k++) { d.fillStyle = G.rnd() < .5 ? 'rgba(255,248,230,.08)' : 'rgba(40,26,20,.08)'; d.fillRect(G.rand(0, 512), G.rand(0, 512), G.rand(1, 5), G.rand(1, 4)); } for (let k = 0; k < 14; k++) { const a = G.rand(0, 505), b = G.rand(30, 260), q = G.rand(40, 150); g = d.createLinearGradient(0, b, 0, b + q); g.addColorStop(0, 'rgba(60,44,34,.2)'); g.addColorStop(1, 'rgba(60,44,34,0)'); d.fillStyle = g; d.fillRect(a, b, G.rand(2, 7), q); }
      if (i < 9) { const a = G.pick([18, 330]), b = G.rand(330, 400); d.fillStyle = 'rgba(214,190,160,.55)'; d.beginPath(); for (let k = 0; k < 9; k++) d.lineTo(a + 22 + Math.cos(k * .7) * G.rand(12, 30), b + 20 + Math.sin(k * .7) * G.rand(10, 26)); d.fill(); d.fillStyle = 'rgba(150,72,46,.55)'; for (let k = 0; k < 6; k++) d.fillRect(a + 8 + (k % 2) * 15 + (k >> 1) % 2 * 5, b + 10 + (k >> 1) * 8, 13, 6); }
    }); d.restore(); l.restore();
    const e = 2 / 2048;
    return { h, side, trim, slabs, cajon, twin, mural: G.level.id === 'barranco' && i > 12, uv: [x / 2048 + e, 1 - (y + 512) / 2048 + e, (x + 512) / 2048 - e, 1 - y / 2048 - e] };
  });
  G.facadeTex = tex(day); G.facadeLit = tex(lit);
  // House fronts drawn as pictures, skins/buildings/<name>.webp. Until the picture arrives, or without it,
  // the painted front number i is shown. Returns a material that shows one front from edge to edge. glow: the picture of its lit windows, for the night; lift: extra brightness for dark woodwork.
  G.front = (name, i, o = {}) => {
    const c = cv(512, 512); c.getContext('2d').drawImage(day, i % 4 * 512, (i >> 2) * 512, 512, 512, 0, 0, 512, 512); const { glow, lift = 1, ...more } = o, art = new THREE.MeshLambertMaterial({ vertexColors: true, map: tex(c), ...more }); if (glow) { const k = cv(512, 512); k.getContext('2d').drawImage(lit, i % 4 * 512, (i >> 2) * 512, 512, 512, 0, 0, 512, 512); art.emissive.set(0xffffff); art.emissiveMap = tex(k); art.emissiveIntensity = G.level.lit; art.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.3, .25, .23) * ${lift.toFixed(1)}; // the glow of the city, so that the walls can be seen between lamps`); }; art.customProgramCacheKey = () => 'front' + lift; } if (location.protocol === 'file:') return art;
    const load = (name, slot) => { const get = n => { const m = new Image(); m.onload = () => { const t = new THREE.Texture(m), old = art[slot]; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; t.needsUpdate = true; art[slot] = t; old.dispose(); }; m.onerror = () => { if (n < 4) setTimeout(() => get(n + 1), 1500 * 2 ** n); }; m.src = G.skin(`skins/buildings/${name}.webp`) + (n && G.art ? '&try=' + n : ''); }; get(0); }; load(name, 'map'); if (glow) load(glow, 'emissiveMap'); return art;
  };
  // With each: the colour of the side walls, and what kind of house it is (for its flowers and lamps).
  ({ barranco: [[0, '#c4566e', 'casona'], [1, '#4aa39b', 'casona'], [2, '#cf9d38', 'casona'], [3, '#386ca2', 'casona'], [4, '#8fb9a2', 'dos'], [5, '#8f463f', 'dos'], [6, '#8f75b2', 'dos'], [7, '#2f5688', 'dos'], [8, '#d07e65', 'dos'], [9, '#6f919b', 'flats'], [10, '#b0614a', 'flats'], [11, '#bd9040', 'corner'], [12, '#5fa198', 'corner']] }[G.level.id] || []).forEach(([i, side, type]) => Object.assign(G.facades[i], { side, type, trim: type === 'flats' ? '#e0d3b4' : '#efe9da', art: G.front(`${G.level.id}-${i}`, i) }));

  // ---------- asphalt / plaster grain, tinted by vertex colour ----------
  {
    const c = cv(256, 256), x = c.getContext('2d'), im = x.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const v = 214 + G.rnd() * 41 - (G.rnd() < .02 ? 40 : 0); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0);
    x.strokeStyle = 'rgba(70,70,70,.35)'; for (let i = 0; i < 5; i++) { x.beginPath(); let a = G.rand(0, 256), b = G.rand(0, 256); x.moveTo(a, b); for (let k = 0; k < 6; k++) x.lineTo(a += G.rand(-30, 30), b += G.rand(-30, 30)); x.stroke(); }
    G.grainTex = tex(c, true);
  }

  // ---------- signs: 2 x 16 cells of 512 x 128 ----------
  const sg = cv(1024, 2048), s = sg.getContext('2d'); let ns = 0;
  G.sign = (text, bg, fg, sub, border) => {
    const x = ns % 2 * 512, y = (ns >> 1) * 128; ns++;
    s.fillStyle = bg; s.fillRect(x, y, 512, 128); s.strokeStyle = border || fg; s.lineWidth = 8; s.strokeRect(x + 9, y + 9, 494, 110);
    s.fillStyle = fg; s.textAlign = 'center'; s.textBaseline = 'middle';
    let f = 66; do s.font = `900 ${f}px "Arial Black", Impact, sans-serif`; while (s.measureText(text).width > 460 && (f -= 3) > 20);
    s.fillText(text, x + 256, y + (sub ? 50 : 67));
    if (sub) { s.font = '700 28px Arial, sans-serif'; s.fillText(sub, x + 256, y + 97); }
    const e = .002; return [x / 1024 + e, 1 - (y + 128) / 2048 + e / 2, (x + 512) / 1024 - e, 1 - y / 2048 - e / 2];
  };
  G.signTex = tex(sg);
}
