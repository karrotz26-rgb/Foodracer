// Two kinds of street that the facade sheet has no room for: homes built one floor at a time as money
// allows, and villas behind garden walls. A district asks for them with plan.wealth (see surco.js).
if (G.level.id === 'surco') {
  const { rand, pick, rnd, lerp } = G, hyp = Math.hypot;
  const c = G.canvas(2048, 1280), x = c.getContext('2d'), R = (f, a, b, w, h) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
  const cell = (i, fn) => { x.save(); x.translate(i % 4 * 512, (i >> 2) * 256); x.beginPath(); x.rect(0, 0, 512, 256); x.clip(); fn(); x.restore(); };
  const grime = n => { for (let k = 0; k < n; k++) R(rnd() < .5 ? 'rgba(60,44,34,.1)' : 'rgba(255,250,240,.12)', rand(0, 512), rand(0, 256), rand(2, 9), rand(2, 14)); for (let k = 0; k < 7; k++) R('rgba(60,46,36,.1)', rand(0, 505), rand(0, 90), rand(3, 9), rand(60, 190)); };
  const bricks = () => { R('#b9b0a4', 0, 0, 512, 256); for (let j = 0; j < 22; j++) for (let i = -1; i < 17; i++) R(pick(['#b5532e', '#c4643a', '#a8482a', '#bd5a34', '#cf7048']), i * 32 + j % 2 * 16 + 1, j * 12 + 1, 30, 10); };
  const frame = () => { for (const a of [0, 240, 484]) { R('#a9a49b', a, 0, 28, 256); R('rgba(0,0,0,.12)', a + 24, 0, 4, 256); } R('#a9a49b', 0, 0, 512, 20); };
  const win = (a, b, w, h, bars = true) => { R('#8d8a84', a - 6, b - 6, w + 12, h + 12); const g = x.createLinearGradient(a, b, a + w, b + h); g.addColorStop(0, '#4d6470'); g.addColorStop(.5, '#8fa9b4'); g.addColorStop(1, '#34464f'); x.fillStyle = g; x.fillRect(a, b, w, h); R('#d5d8d8', a + w / 2 - 3, b, 6, h); if (rnd() < .6) R(pick(['rgba(240,225,200,.75)', 'rgba(200,90,80,.6)', 'rgba(90,140,170,.6)']), a, b, w * .42, h); if (bars) { for (let i = 1; i < w / 15; i++) R('#22262a', a + i * 15, b - 3, 3, h + 6); for (const k of [.3, .7]) R('#22262a', a - 3, b + h * k, w + 6, 3); } };
  const shutter = (a, b, w, h, col) => { R('#4a4d50', a - 5, b - 5, w + 10, h + 10); R(col, a, b, w, h); for (let k = 0; k < h; k += 9) R('rgba(0,0,0,.2)', a, b + k, w, 2); }, door = (a, b, w, h, col) => { R('#33363a', a - 5, b - 5, w + 10, h + 10); R(col, a, b, w, h); for (let i = 0; i < 3; i++) R('rgba(255,255,255,.18)', a + 8, b + 12 + i * (h / 3), w - 16, h / 3 - 18); R('#e0b040', a + w - 15, b + h * .55, 7, 10); };
  const words = (t, col, a, b, size, w = 300, f = '"Arial Black",Impact,sans-serif') => { x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; do x.font = `900 ${size}px ${f}`; while (x.measureText(t).width > w && (size -= 2) > 10); x.fillText(t, a, b); };
  const plain = () => { R('#f1ece2', 0, 0, 512, 256); R('rgba(0,0,0,.09)', 0, 0, 512, 10); };
  // ground floors
  cell(0, () => { plain(); R('#c9c2b6', 0, 206, 512, 50); shutter(30, 58, 210, 198, '#7e8a90'); door(284, 66, 74, 190, '#4a3a34'); win(396, 84, 86, 92); grime(70); });
  cell(1, () => { plain(); R('#2f4a5a', 190, 62, 220, 120); for (let j = 0; j < 4; j++) for (let i = 0; i < 15; i++) R(pick(['#d3202c', '#f0a81e', '#3f8f3a', '#2f7fc4', '#f4ead2']), 196 + i * 14, 70 + j * 28, 10, 20); for (let i = 0; i < 16; i++) R('#e9ecee', 190 + i * 14, 62, 3, 120); R('#e9ecee', 190, 120, 220, 3); R('#8a5a34', 184, 182, 232, 12); door(50, 62, 84, 194, '#2f6b58'); R('#d3202c', 190, 20, 220, 34); words('BODEGA', '#fff3d0', 300, 38, 28); door(440, 70, 58, 186, '#6b6f73'); grime(70); });
  cell(2, () => { plain(); R('#2f5f9e', 0, 150, 512, 106); shutter(150, 56, 250, 200, '#a8482a'); words('SE VENDE HIELO', '#2a2430', 76, 110, 22, 130); door(426, 66, 62, 190, '#33363a'); grime(90); });
  cell(3, () => { bricks(); frame(); door(60, 60, 84, 196, '#3f6a84'); shutter(284, 56, 180, 200, '#8d9296'); grime(60); });
  // upper floors, painted: close to white so that the wall takes any colour
  cell(4, () => { plain(); win(70, 70, 130, 110); win(312, 70, 130, 110); R('#d8d2c6', 0, 236, 512, 20); grime(50); });
  cell(5, () => { plain(); door(210, 50, 84, 206, '#6b4a34'); win(60, 70, 110, 100); win(342, 70, 110, 100); for (let i = 0; i < 40; i++) R('#33363a', 6 + i * 13, 170, 4, 80); R('#33363a', 0, 166, 512, 7); R('#d8d2c6', 0, 246, 512, 10); grime(50); });
  cell(6, () => { plain(); win(50, 60, 412, 120, false); for (let i = 1; i < 4; i++) R('#d5d8d8', 50 + i * 103, 60, 6, 120); R('#d8d2c6', 0, 236, 512, 20); grime(60); });
  cell(7, () => { plain(); win(300, 70, 140, 110); R('#f7f2e6', 40, 80, 200, 96); words('SE ALQUILA', '#c8243c', 140, 108, 34, 180); words('CUARTO', '#17315f', 140, 148, 34, 180); grime(60); });
  // upper floors in bare brick
  cell(8, () => { bricks(); frame(); win(80, 76, 110, 110); win(320, 76, 110, 110); });
  cell(9, () => { bricks(); frame(); R('#2f5f9e', 66, 60, 140, 140); for (let i = 0; i < 5; i++) R('rgba(255,255,255,.16)', 70 + i * 28, 60, 8, 140); win(320, 76, 110, 110, false); });
  cell(10, () => { bricks(); frame(); R('#2a2422', 60, 70, 140, 130); R('#2a2422', 304, 60, 130, 196); R('#b98a52', 60, 96, 140, 16); R('#b98a52', 60, 150, 140, 16); });
  cell(11, () => { bricks(); R('#e9e2d4', 0, 0, 300, 256); R('#a9a49b', 484, 0, 28, 256); win(80, 76, 140, 110); win(350, 76, 100, 110); grime(50); });
  // garden walls of the villas
  const gate = (a, w, col) => { R('#2a2a2c', a - 6, 22, w + 12, 234); R(col, a, 28, w, 228); for (let i = 0; i < w; i += 17) R('rgba(0,0,0,.24)', a + i, 28, 3, 228); R('#e0b040', a + w - 22, 140, 8, 24); };
  const cap = col => { R(col, 0, 0, 512, 14); R('rgba(0,0,0,.15)', 0, 14, 512, 4); };
  cell(12, () => { R('#f4f1e8', 0, 0, 512, 256); gate(50, 220, '#8a5a34'); gate(330, 70, '#8a5a34'); cap('#ffffff'); R('#33363a', 430, 110, 34, 26); });
  cell(13, () => { R('#8f8a80', 0, 0, 512, 256); for (let j = 0; j < 9; j++) for (let i = -1; i < 8; i++) R(pick(['#a39d91', '#b3ad9f', '#948e82', '#bdb6a6']), i * 74 + j % 3 * 25 + 2, j * 29 + 2, 70, 25); gate(190, 240, '#22262a'); gate(70, 70, '#22262a'); cap('#d8d2c4'); });
  cell(14, () => { R('#e6d9bd', 0, 0, 512, 256); gate(20, 240, '#4a3626'); R('#4b7a35', 290, 60, 222, 196); for (let i = 0; i < 260; i++) { x.fillStyle = pick(['#5c8a3c', '#3f6b30', '#6d9444', '#4b7a35']); x.beginPath(); x.arc(rand(292, 512), rand(56, 256), rand(5, 11), 0, 7); x.fill(); } cap('#fffaf0'); });
  cell(15, () => { R('#f4f1e8', 0, 0, 512, 256); gate(150, 230, '#5f6a70'); gate(410, 66, '#5f6a70'); for (let i = 0; i < 130; i++) { x.fillStyle = pick(['#d61f7c', '#e23a92', '#4b7a35', '#3f6b30']); x.beginPath(); x.arc(rand(0, 130), rand(0, 130), rand(5, 12), 0, 7); x.fill(); } cap('#ffffff'); });
  // names of the sections inside the market
  const SECT = [['FRUTAS', '#e07a1c'], ['VERDURAS', '#3f8f3a'], ['CARNES', '#b3141f'], ['PESCADOS', '#1f6a94'], ['FLORES', '#c2307a'], ['COMEDOR', '#8a4a1c'], ['ABARROTES', '#6a4fa0'], ['POLLOS', '#d39a14']];
  SECT.forEach(([t, k], i) => { x.save(); x.translate(i % 4 * 512, 1024 + (i >> 2) * 128); R(k, 0, 0, 512, 128); R('#fff3d0', 12, 12, 488, 104); R(k, 20, 20, 472, 88); words(t, '#fff3d0', 256, 68, 78, 430); x.restore(); });
  const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
  const uv = i => [i % 4 / 4 + .001, 1 - ((i >> 2) + 1) / 5 + .001, (i % 4 + 1) / 4 - .001, 1 - (i >> 2) / 5 - .001];
  G.sectionUV = i => [i % 4 / 4 + .001, 1 - (1024 + ((i >> 2) + 1) * 128) / 1280 + .001, (i % 4 + 1) / 4 - .001, 1 - (1024 + (i >> 2) * 128) / 1280 - .001];

  G.barrio = ({ P, panel, wallq, up }) => {
    const Q = new G.Builder(new THREE.MeshLambertMaterial({ vertexColors: true, map: tx })), later = [];
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], PAINT = ['#f0c060', '#8cc8bc', '#eba284', '#b4cbe6', '#f0e6cc', '#d3dfa4', '#eab4c6', '#f4f0e6'];
    return { Q,
      // p, q: the two front corners; r, s: the two at the back
      modest({ p, q, r, s, nx, nz, w, cx, cz }) {
        const n = 1 + Math.floor(rnd() * 3.3), F = 2.8, ry = -Math.atan2(nx, -nz), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, own = pick(PAINT), BR = '#b06040', out = .35, h = F * n + .15;
        panel(Q, x, .12, z, nx, nz, w - .05, F, uv(Math.floor(rnd() * 4)), rnd() < .7 ? own : '#ffffff');
        for (let j = 1; j < n; j++) { const bare = rnd() < (j === n - 1 ? .62 : .3); panel(Q, x + nx * out, .15 + j * F, z + nz * out, nx, nz, w - .05, F, uv(bare ? 8 + Math.floor(rnd() * 4) : 4 + Math.floor(rnd() * 4)), bare ? '#ffffff' : own); }
        const P2 = [p[0] + nx * out, p[1] + nz * out], Q2 = [q[0] + nx * out, q[1] + nz * out], a = n > 1 ? P2 : p, b = n > 1 ? Q2 : q;
        wallq(a, r, 0, h, BR, a[0] - cx, a[1] - cz); wallq(b, s, 0, h, BR, b[0] - cx, b[1] - cz); wallq(r, s, 0, h, BR, r[0] - cx, r[1] - cz); up(P, [a[0], h, a[1]], [b[0], h, b[1]], [s[0], h, s[1]], [r[0], h, r[1]], '#a8a198');
        if (n > 1) P.add('box', x + nx * out * .5, F + .1, z + nz * out * .5, w - .05, .2, out + .1, '#a9a49b', ry);
        // the roof: waiting for the next floor, and meanwhile for the washing and the water tank
        const on = (u, v) => mix(mix(a, b, u), mix(r, s, u), v); if (rnd() < .7) for (const [u, v] of [[.05, .05], [.5, .05], [.95, .05], [.05, .8], [.95, .8]]) later.push(D => { const [X, Z] = on(u, v), t = rnd() < .5 ? rand(.6, 1.4) : .2; D.add('box', X, h + t / 2, Z, .28, t, .28, '#a9a49b', ry); for (const k of [-.07, .07]) D.add('box', X + k, h + t + .45, Z + k, .03, .95, .03, '#8a4326', 0, rand(-.1, .1), rand(-.1, .1)); });
        if (rnd() < .6) { const [X, Z] = on(rand(.25, .75), .5); P.add('box', X, h + .4, Z, 1.1, .8, 1.1, '#b5532e', ry); P.add('cyl', X, h + 1.4, Z, 1.15, 1.25, 1.15, pick(['#23262a', '#3f6a94', '#23262a'])); }
        if (rnd() < .45) later.push(D => { const A = on(.15, .25), B = on(.85, .25); for (const e of [A, B]) D.add('box', e[0], h + .9, e[1], .06, 1.8, .06, '#7a6a58'); for (let k = 1; k < 7; k++) { const [X, Z] = mix(A, B, k / 7); D.add('box', X, h + 1.3, Z, .7, rand(.5, .9), .03, pick(['#f4f0e6', '#d3202c', '#2f5f9e', '#f7b52c', '#7fae3a', '#e78fb0']), ry); } });
        else if (rnd() < .5) { const [X, Z] = on(.5, .55); P.add('box', X, h + 1.1, Z, w * .6, 2.2, 3, pick(['#b98a52', '#9c7a4c', '#b5532e']), ry); P.add('box', X, h + 2.3, Z, w * .68, .1, 3.6, pick(['#8f9a9e', '#a87a5a']), ry, .07); }
        return h; },
      villa({ p, q, r, s, nx, nz, w, cx, cz }, house) {
        const dep = hyp(p[0] - r[0], p[1] - r[1]), t = Math.min(.42, 5 / dep), a = mix(p, r, t), b = mix(q, s, t), ry = -Math.atan2(nx, -nz), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, WH = 2.9, side = '#e9e4d8';
        panel(Q, x, .1, z, nx, nz, w - .05, WH, uv(12 + Math.floor(rnd() * 4))); P.add('box', x - nx * .17, .1 + WH / 2, z - nz * .17, w - .05, WH, .3, side, ry);
        wallq(p, a, 0, WH, side, p[0] - cx, p[1] - cz); wallq(q, b, 0, WH, side, q[0] - cx, q[1] - cz); up(P, [p[0], .2, p[1]], [q[0], .2, q[1]], [b[0], .2, b[1]], [a[0], .2, a[1]], '#86a860');
        house(a, b); const at = (u, v) => mix(mix(p, q, u), mix(a, b, u), v), red = rnd() < .4;
        later.push((D, blob, GR, JAC) => { // hedge and trees over the wall, and the electric fence on top of it
          for (let k = 0; k < w / 1.5; k++) { const [X, Z] = at((k + .5) / (w / 1.5), .28); P.add('ball', X, rand(2.7, 3.3), Z, 1.7, 1.5, 1.4, red && k % 3 ? pick(['#d61f7c', '#e23a92']) : pick(GR)); }
          if (rnd() < .75) { const [X, Z] = at(rand(.2, .8), .55), H = rand(1, 1.35); P.add('cyl', X, 2 * H, Z, .3, 4 * H, .3, '#6b5440'); blob(X, 5 * H, Z, 7, 1.5 * H, 2.1 * H, rnd() < .35 ? JAC : GR); }
          for (let y = 0; y < 3; y++) D.add('box', x - nx * .1, 3.2 + y * .2, z - nz * .1, w, .02, .02, '#d5d8d8', ry); for (let k = 0; k <= 4; k++) { const [X, Z] = at(k / 4, .03); D.add('box', X, 3.35, Z, .04, .7, .04, '#c9ccca', ry); } });
      },
      plant(D, blob, GR, JAC) { for (const f of later) f(D, blob, GR, JAC); later.length = 0; } };
  };
}
