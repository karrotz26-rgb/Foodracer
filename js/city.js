// Barranco, compressed: malecon and cliffs to the west, the Bajada de Banos
// ravine under a wooden bridge, the park, and a grid of colourful streets.
// Units are metres. +x is east, +z is south, the sea is at -x.
{
  const { rand, pick, rnd, clamp } = G;
  const LOW = -16, CLIFF = -212, BEACH = -300;
  G.LOW = LOW; G.CLIFF = CLIFF; G.BEACH = BEACH;
  const VX = [{ x: -190, w: 11, n: 'Malecón' }, { x: -105, w: 12, n: 'Av. San Martín' }, { x: 0, w: 14, n: 'Av. Grau' }, { x: 95, w: 18, n: 'Av. Bolognesi' }, { x: 195, w: 14, n: 'República de Panamá' }];
  const HZ = [{ z: -330, w: 14, n: 'Bajada Armendáriz' }, { z: -245, w: 13, n: 'Av. Sáenz Peña' }, { z: -150, w: 11, n: 'Jr. Colina' }, { z: -62, w: 11, n: 'Jr. Domeyer' }, { z: 30, w: 12, n: 'Sánchez Carrión' }, { z: 118, w: 11, n: 'Jr. 28 de Julio' }, { z: 205, w: 11, n: 'Jr. Dos de Mayo' }, { z: 300, w: 14, n: 'Jr. Independencia' }];
  const RAV = { z0: 22, z1: 38, x0: -30, x1: CLIFF };
  const BR = { x: -105, w: 6 };

  // ---------- road graph ----------
  const nodes = [], edges = [], at = {};
  const node = (x, z, w = 12) => { const k = x + ',' + z; if (at[k] === undefined) { at[k] = nodes.length; nodes.push({ id: nodes.length, x, z, w, e: [], busy: null }); } return at[k]; };
  const edge = (a, b, w, n, ped = false) => {
    const A = nodes[a], B = nodes[b], len = Math.hypot(B.x - A.x, B.z - A.z);
    const e = { id: edges.length, a, b, w, n, ped, len, dx: (B.x - A.x) / len, dz: (B.z - A.z) / len, low: A.x === BEACH && B.x === BEACH };
    edges.push(e); A.e.push(e); B.e.push(e);
  };
  VX.forEach((v, i) => HZ.forEach((h, j) => { if (!(h.z === 30 && i < 2)) node(v.x, h.z, Math.max(v.w, h.w)); }));
  VX.forEach((v, i) => { for (let j = 0; j < 7; j++) {
    const a = HZ[j].z, b = HZ[j + 1].z;
    if (i === 0 && (a === 30 || b === 30)) continue;
    if (i === 1 && a === 30) continue;
    if (i === 1 && b === 30) { edge(node(v.x, -62), node(v.x, 118), 6, 'Puente de los Suspiros', true); continue; }
    edge(node(v.x, a), node(v.x, b), v.w, i === 2 && a >= 30 ? 'Av. Pedro de Osma' : v.n);
  } });
  HZ.forEach(h => { for (let i = 0; i < 4; i++) if (!(h.z === 30 && i < 2)) edge(node(VX[i].x, h.z), node(VX[i + 1].x, h.z), h.w, h.n); });
  for (const z of [-330, 300]) edge(node(-190, z), node(BEACH, z), 14, z < 0 ? 'Bajada Armendáriz' : 'Bajada Independencia');
  edge(node(0, 30), node(BEACH, 30), 12, 'Bajada de Baños', true);
  edge(node(BEACH, -330), node(BEACH, 30), 13, 'Costa Verde'); edge(node(BEACH, 30), node(BEACH, 300), 13, 'Costa Verde');
  G.nodes = nodes; G.edges = edges;

  // ---------- bumps and ramps ----------
  const kick = []; // {x,z,dx,dz,len,w,h,bump}
  for (const [x, z, dx, dz] of [[-203, -195, -1, 0], [-203, -290, -1, 0], [-203, 160, -1, 0], [-203, 250, -1, 0], [48, -245, 1, 0], [0, 165, 0, 1], [195, -100, 0, -1], [BEACH, -150, 0, -1], [BEACH, 170, 0, 1], [-140, 25.4, -1, 0]])
    kick.push({ x, z, dx, dz, len: 7, w: 4.4, h: 1.7 });
  for (const e of edges) if (!e.ped && !e.low && rnd() < .55) {
    const A = nodes[e.a], s = e.len * rand(.35, .65);
    if (A.x < CLIFF || nodes[e.b].x < CLIFF) continue;
    const x = A.x + e.dx * s, z = A.z + e.dz * s;
    if (kick.every(k => Math.hypot(k.x - x, k.z - z) > 25)) kick.push({ x, z, dx: e.dx, dz: e.dz, len: 2.2, w: e.w - .4, h: .16, bump: true });
  }
  G.kick = kick;

  // ---------- ground height. y picks bridge or ravine floor ----------
  const blocks = [];
  G.ground = (x, z, y = 0) => {
    let g = 0;
    if (x < CLIFF) {
      g = LOW;
      for (const r of [-330, 300]) if (Math.abs(z - r) < 7.5) g = LOW * clamp((CLIFF - x) / 72, 0, 1);
    } else if (z > RAV.z0 && z < RAV.z1 && x < RAV.x0) {
      const t = (x - BR.x) / (BR.w / 2);
      if (Math.abs(t) < 1 && y > -2.5) g = .55 * Math.cos((z - 30) / 16 * Math.PI) + .1;
      else g = LOW * clamp((RAV.x0 - x) / (RAV.x0 - RAV.x1), 0, 1);
    } else for (const b of blocks) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) { g = .15; break; }
    for (const k of kick) {
      const rx = x - k.x, rz = z - k.z; if (Math.abs(rx) > 10 || Math.abs(rz) > 10) continue;
      const f = (rx * k.dx + rz * k.dz) / k.len + .5, s = Math.abs(rx * -k.dz + rz * k.dx);
      if (f >= 0 && f <= 1 && s < k.w / 2) g += k.bump ? k.h * Math.sin(f * Math.PI) : k.h * Math.min(f / .7, (1 - f) / .3);
    }
    return g;
  };

  // ---------- colliders: boxes in a spatial hash ----------
  const hash = new Map(), CELL = 24;
  G.solid = (x0, x1, z0, z1, y0 = -1, y1 = 30) => {
    const b = { x0, x1, z0, z1, y0, y1 };
    for (let i = Math.floor((x0 - 1) / CELL); i <= Math.floor((x1 + 1) / CELL); i++) for (let j = Math.floor((z0 - 1) / CELL); j <= Math.floor((z1 + 1) / CELL); j++) {
      const k = i * 1000 + j; if (!hash.has(k)) hash.set(k, []); hash.get(k).push(b);
    }
  };
  G.solidsAt = (x, z) => hash.get(Math.floor(x / CELL) * 1000 + Math.floor(z / CELL)) || [];

  G.movers = null;
  G.refY = (x, z, dx) => x < CLIFF ? 0 : Math.abs(x + 105) < 4 && dx === 0 ? 0 : z > 22 && z < 38 && x < -30 ? -20 : 0; // which level a route runs on
  G.mapBack = c => { c.fillStyle = '#7cc4cf'; c.fillRect(-900, -900, 560, 1800); c.fillStyle = '#ecd6a4'; c.fillRect(-342, -900, 34, 1800); c.fillStyle = '#a9c98a'; c.fillRect(-97, -55, 88, 72); c.fillRect(-212, -322, 17, 344); c.fillRect(-212, 38, 17, 254); };

  // nearest road point; y separates the beach road from the streets above
  G.nearest = (x, z, y = 0) => {
    let best = null;
    for (const e of G.edges) {
      const A = G.nodes[e.a], s = clamp((x - A.x) * e.dx + (z - A.z) * e.dz, 0, e.len);
      const px = A.x + e.dx * s, pz = A.z + e.dz * s;
      const d = Math.hypot(x - px, z - pz) + Math.abs(G.ground(px, pz, y) - y) * 3;
      if (!best || d < best.d) best = { e, s, d, x: px, z: pz };
    }
    return best;
  };

  G.buildCity = scene => {
    const lam = o => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
    const P = new G.Builder(lam());                                        // props
    const F = new G.Builder(lam({ map: G.facadeTex, emissive: 0xffffff, emissiveMap: G.facadeLit, emissiveIntensity: G.level.lit }));
    const L = new G.Builder(lam({ map: G.grainTex }));                     // land
    const K = new G.Builder(lam({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); // paint
    const S = new G.Builder(new THREE.MeshBasicMaterial({ map: G.signTex, vertexColors: true }));
    const M = new G.Builder(lam({ map: G.paintMurals() })); let mural = 0;
    const lots = [], wires = [], posts = [], walks = [{ x0: CLIFF + 1.6, x1: -196.6, z0: -320, z1: 19 }, { x0: CLIFF + 1.6, x1: -196.6, z0: 41, z1: 290 }, { x0: -336, x1: -311, z0: -310, z1: 285, y: LOW, beach: true }];
    const ASPH = '#5b5a60', PAVE = '#b9aa95', SAND = '#d9bd8c';

    // a vertical textured panel centred on x,z facing n
    const panel = (B, x, y, z, nx, nz, w, h, uv, hex = '#ffffff') => {
      const rx = nz * w / 2, rz = -nx * w / 2;
      B.quad([x - rx, y, z - rz], [x + rx, y, z + rz], [x + rx, y + h, z + rz], [x - rx, y + h, z - rz], hex, uv);
    };

    // ---------- land ----------
    for (const [a, b, c, e] of [[CLIFF, 215, -350, 22], [CLIFF, 215, 38, 330], [-30, 215, 22, 38]])
      for (let x = a; x < b; x += 61) for (let z = c; z < e; z += 61) L.flat(x, Math.min(b, x + 61), z, Math.min(e, z + 61), 0, ASPH);
    for (let i = 0; i < 6; i++) { const a = RAV.x1 + i * (RAV.x0 - RAV.x1) / 6, b = RAV.x1 + (i + 1) * (RAV.x0 - RAV.x1) / 6; L.flat(a, b, 22, 38, G.ground(a + .01, 30, -20), '#8b7f74', G.ground(b - .01, 30, -20)); }
    for (let z = -350; z < 330; z += 68) { L.flat(-340, -308, z, z + 68, LOW, SAND); L.flat(-308, -292, z, z + 68, LOW + .02, ASPH); L.flat(-292, CLIFF, z, z + 68, LOW, '#a99a76'); L.flat(-352, -340, z, z + 68, LOW - 1.6, '#b99c70', LOW); }
    L.flat(-292, CLIFF, 24, 36, LOW + .03, ASPH);
    for (const z of [-330, 300]) { // ramps to the beach road
      const x1 = CLIFF - 72; L.flat(x1, CLIFF, z - 7.5, z + 7.5, LOW, ASPH, 0); L.flat(-292, x1, z - 7.5, z + 7.5, LOW + .03, ASPH);
      for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const x = CLIFF - 3 - i * 6, y = LOW * (i + .5) / 12; P.add('box', x, (y + LOW) / 2 + .3, z + s * 7.7, 6, y - LOW + 1.4, .4, '#cfc3ac'); }
      for (let i = 0; i < 12; i++) { const a = CLIFF - 72 + i * 6; K.flat(a, a + 3, z - .1, z + .1, G.ground(a, z) + .03, '#f0c43c', G.ground(a + 3, z) + .03); }
    }

    // cliffs
    const face = (x0, z0, x1, z1, top0, top1, bot0, bot1, cols, rough) => {
      const len = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(len / 7), nx = -(z1 - z0) / len, nz = (x1 - x0) / len, R = 4, g = [];
      for (let i = 0; i <= n; i++) { g[i] = []; for (let r = 0; r <= R; r++) { const t = i / n, j = r === 0 ? 0 : rnd() * rough; g[i][r] = [x0 + (x1 - x0) * t + nx * j, G.lerp(G.lerp(top0, top1, t), G.lerp(bot0, bot1, t), r / R), z0 + (z1 - z0) * t + nz * j]; } }
      for (let i = 0; i < n; i++) for (let r = 0; r < R; r++) L.quad(g[i][r + 1], g[i + 1][r + 1], g[i + 1][r], g[i][r], pick(cols));
    };
    const EARTH = ['#a88a66', '#9a7c5a', '#b39570', '#8d7a55', '#7d8a4d'];
    face(CLIFF, -350, CLIFF, 22, 0, 0, LOW, LOW, EARTH, 3.5); face(CLIFF, 38, CLIFF, 330, 0, 0, LOW, LOW, EARTH, 3.5);
    const STONE = ['#b59a7c', '#a88c6e', '#c2a888', '#8f8a5a', '#a4594a'];
    face(CLIFF, 22, RAV.x0, 22, 0, 0, LOW, 0, STONE, .3); face(RAV.x0, 38, CLIFF, 38, 0, 0, 0, LOW, STONE, .3);

    // ---------- buildings ----------
    let lastF = -1; const fronts = new Map(), drawn = f => fronts.get(f) || fronts.set(f, new G.Builder(f.art, 0)).get(f);
    const lot = (x, z, w, dep, nx, nz, corner, tall = 1) => { // x,z = middle of the front
      let i; do i = Math.floor(rnd() * 16); while (i === lastF || (G.facades[i].mural && rnd() < .55)); lastF = i;
      const f = G.facades[i], h = f.h * rand(.94, 1.1) * tall, cx = x - nx * dep / 2, cz = z - nz * dep / 2;
      const bw = nx ? dep : w, bd = nx ? w : dep;
      P.add('box', cx, h / 2, cz, bw - .1, h, bd - .1, f.side);
      const tint = pick(['#ffffff', '#fff2e4', '#f2f2ea', '#ffe9dc']), [B, uv] = f.mural ? [M, G.muralUV(mural++)] : f.art ? [drawn(f), [0, 0, 1, 1]] : [F, f.uv]; panel(B, x, .1, z, nx, nz, w - .08, h, uv, f.mural ? '#ffffff' : tint);
      if (corner) { const sx = nz ? corner : 0, sz = nx ? corner : 0; panel(B, sx ? x + sx * w / 2 : cx, .1, sz ? z + sz * w / 2 : cz, sx, sz, dep - .08, h, f.mural ? G.muralUV(mural++) : uv); }
      P.add('box', x + nx * .18, h + .1, z + nz * .18, nx ? .7 : w, .35, nx ? w : .7, f.trim);
      if (f.h > 8 && f.h < 10) { // balcony
        const y = h * .47, bx = x + nx * .6, bz = z + nz * .6, W = Math.min(w * .5, 5.5);
        P.add('box', bx, y, bz, nx ? 1.2 : W, .18, nx ? W : 1.2, f.trim);
        P.add('box', x + nx * 1.15, y + 1, z + nz * 1.15, nx ? .07 : W, .09, nx ? W : .07, '#2a2320');
        for (let k = 0; k <= 8; k++) { const o = (k / 8 - .5) * (W - .1); P.add('box', x + nx * 1.15 + (nx ? 0 : o), y + .52, z + nz * 1.15 + (nx ? o : 0), .05, .95, .05, '#2a2320'); }
        if (rnd() < .5) for (let k = 0; k < 4; k++) P.add('ball', x + nx * 1.2 + (nx ? 0 : rand(-W / 2, W / 2)), y + rand(-.2, .8), z + nz * 1.2 + (nx ? rand(-W / 2, W / 2) : 0), rand(.5, 1), rand(.5, .9), rand(.5, 1), pick(['#d61f7c', '#e23a92', '#3f7a3a']));
      } else if (rnd() < .22) { // bougainvillea spilling over the wall
        const o = rand(-w * .3, w * .3); for (let k = 0; k < 9; k++) P.add('ball', x + nx * .35 + (nx ? 0 : o + rand(-1.6, 1.6)), h - rand(-.5, 2.2), z + nz * .35 + (nx ? o + rand(-1.6, 1.6) : 0), rand(.7, 1.5), rand(.6, 1.2), rand(.7, 1.5), pick(['#d61f7c', '#e23a92', '#c01a6c', '#3f7a3a']));
      }
      if (rnd() < .4) P.add('cyl', cx + rand(-2, 2), h + 1, cz + rand(-2, 2), 1.7, 1.9, 1.7, '#27303a'); // roof water tank
      lots.push({ x, z, nx, nz, w, h, f });
    };
    const row = (x0, z0, x1, z1, nx, nz, dep, c0, c1) => { // fill one side of a block
      const len = Math.abs(x1 - x0) + Math.abs(z1 - z0), n = Math.max(1, Math.round(len / rand(10, 12.5))), w = len / n;
      for (let i = 0; i < n; i++) { const t = (i + .5) / n; lot(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, w, dep, nx, nz, i === 0 && c0 ? -1 : i === n - 1 && c1 ? 1 : 0); }
    };
    const mass = (x0, x1, z0, z1, skipW) => { // a solid block with fronts on all sides
      const D = Math.min(13, (z1 - z0) / 2 - .1, (x1 - x0) / 2 - .1);
      row(x0, z0, x1, z0, 0, -1, D, true, true); row(x0, z1, x1, z1, 0, 1, D, true, true);
      if (z1 - z0 - 2 * D > 5) { if (!skipW) row(x0, z0 + D, x0, z1 - D, -1, 0, D); row(x1, z0 + D, x1, z1 - D, 1, 0, D); }
      G.solid(x0, x1, z0, z1);
    };

    const tree = (x, z, s = 1, y = 0) => { P.add('cyl', x, y + 1.5 * s, z, .4 * s, 3 * s, .4 * s, '#6b4f3a'); for (let k = 0; k < 5; k++) P.add('ball', x + rand(-1.1, 1.1) * s, y + rand(3, 4.7) * s, z + rand(-1.1, 1.1) * s, rand(2, 3) * s, rand(1.6, 2.4) * s, rand(2, 3) * s, pick(['#4b7a35', '#3f6b30', '#5c8a3c'])); G.fork(() => { for (let k = 0; k < 4; k++) { const a = k * 1.6; P.add('cap', x + Math.cos(a) * .45 * s, y + 2.9 * s, z + Math.sin(a) * .45 * s, .16 * s, 1.5 * s, .16 * s, '#5f4633', -a, 0, -.6); } for (let k = 0; k < 16; k++) { const a = rnd() * 6.28, q = rand(.9, 2.1) * s; P.add('ball', x + Math.cos(a) * q, y + rand(2.7, 5.3) * s, z + Math.sin(a) * q, rand(.7, 1.3) * s, rand(.6, 1) * s, rand(.7, 1.3) * s, pick(['#55873a', '#3a6430', '#6b9a44', '#7aa84c'])); } }); G.solid(x - .3, x + .3, z - .3, z + .3, y - 1, y + 4); };
    const palm = (x, z, h = 8, y = 0) => {
      for (let k = 0; k < 4; k++) P.add('cyl', x + k * .12, y + (k + .5) * h / 4, z, .5 - k * .06, h / 4 + .05, .5 - k * .06, k % 2 ? '#8a7256' : '#7c664c');
      G.fork(() => { for (let k = 0; k < 9; k++) P.add('cyl', x + .3 * k / 8, y + (k + .5) * h / 9, z, .56 - k * .02, .1, .56 - k * .02, '#665039'); for (let k = 0; k < 15; k++) { const a = k * 2.4, up = k % 3; P.add('frond', x + .4, y + h - .1 + up * .16, z, 1.15, .9, 1.15, pick(['#4a7a32', '#5f8f3c', '#3f6b30', '#7a9a48']), a, 0, .25 * up - .1); } for (let k = 0; k < 5; k++) P.add('orb', x + .4 + Math.cos(k * 1.3) * .28, y + h - .25, z + Math.sin(k * 1.3) * .28, .24, .28, .24, '#b5722c'); });
      G.solid(x - .3, x + .3, z - .3, z + .3, y - 1, y + 6);
    };
    const lamp = (x, z, y = 0) => { P.add('cyl', x, y + .3, z, .4, .6, .4, '#1f3a34'); P.add('cyl', x, y + 2, z, .13, 4, .13, '#1f3a34'); P.add('pyr', x, y + 4.75, z, .6, .3, .6, '#1f3a34'); P.add('box', x, y + 4.3, z, .38, .6, .38, '#ffe9b0'); };
    const wall = (x0, x1, z0, z1, c = '#efe2c8') => { // malecon balustrade
      P.add('box', (x0 + x1) / 2, .95, (z0 + z1) / 2, Math.max(x1 - x0, .5), .16, Math.max(z1 - z0, .5), c); P.add('box', (x0 + x1) / 2, .22, (z0 + z1) / 2, Math.max(x1 - x0, .4), .25, Math.max(z1 - z0, .4), c);
      const n = Math.floor(Math.max(x1 - x0, z1 - z0) / 1.1); for (let i = 0; i <= n; i++) P.add('box', x0 + (x1 - x0) * i / n, .55, z0 + (z1 - z0) * i / n, .22, .7, .22, c);
      G.solid(x0 - .15, x1 + .15, z0 - .15, z1 + .15, -1, 1);
    };

    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) {
      const x0 = VX[i].x + VX[i].w / 2, x1 = VX[i + 1].x - VX[i + 1].w / 2;
      let z0 = HZ[j].z + HZ[j].w / 2, z1 = HZ[j + 1].z - HZ[j + 1].w / 2;
      if (i < 2 && j === 3) z1 = 22; if (i < 2 && j === 4) z0 = 38;
      blocks.push({ x0, x1, z0, z1 });
      const park = i === 1 && j === 3;
      P.add('box', (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, .3, z1 - z0, park ? '#d8c3a2' : PAVE);
      walks.push({ x0: x0 + 1.3, x1: x1 - 1.3, z0: z0 + 1.3, z1: z1 - 1.3 });
      if (park) continue;
      const a = x0 + 3, b = x1 - 3, c = z0 + 3, e = z1 - 3, church = i === 2 && j === 3;
      if ((i * 3 + j * 5) % 4 === 1 && !church) { // pasaje: a shortcut through the block
        if (j % 2) { const m = (a + b) / 2; mass(a, m - 3, c, e); mass(m + 3, b, c, e); for (let z = c + 8; z < e; z += 14) for (const s of [-1, 1]) P.add('ball', m + s * 2.8, 3, z, .8, 1.4, 1.6, '#d61f7c'); }
        else { const m = (c + e) / 2; mass(a, b, c, m - 3); mass(a, b, m + 3, e); for (let x = a + 8; x < b; x += 14) for (const s of [-1, 1]) P.add('ball', x, 3, m + s * 2.8, 1.6, 1.4, .8, '#d61f7c'); }
      } else mass(a, b, c, e, church);
    }
    // outer ring
    row(CLIFF + 2, -340, 212, -340, 0, 1, 12, true, false); G.solid(CLIFF, 230, -356, -340); row(CLIFF + 2, 310, 212, 310, 0, -1, 12, true, false); G.solid(CLIFF, 230, 310, 330);
    row(205, -340, 205, 310, -1, 0, 12); G.solid(205, 230, -350, 330);
    P.add('box', 0, 0, -338.5, 430, .3, 3, PAVE); P.add('box', 0, 0, 308.5, 430, .3, 3, PAVE); P.add('box', 203.5, 0, -10, 3, .3, 640, PAVE);

    // ---------- church on the park's north-west corner ----------
    { const x = -73, z = -42; P.add('box', x - 11, 5.5, z, 22, 11, 18, '#e9c98a'); P.add('box', x - 11, 11.1, z, 22.4, .4, 18.6, '#b8432f'); P.add('box', x + .3, 6, z, 1, 12, 11, '#f7ecd4'); P.add('pyr', x, 13.2, z, 2, 2.6, 11, '#f7ecd4');
      for (const s of [-1, 1]) { P.add('box', x - 1, 8, z + s * 7.1, 5, 16, 4.8, '#f0d49a'); P.add('box', x - 1, 16.2, z + s * 7.1, 5.6, .5, 5.4, '#f7ecd4'); P.add('box', x - 1, 18, z + s * 7.1, 3.6, 3.4, 3.6, '#f0d49a'); P.add('box', x + .85, 18, z + s * 7.1, .1, 2.2, 1.6, '#3a2a22'); P.add('dome', x - 1, 19.7, z + s * 7.1, 4, 4, 4, '#b8432f'); P.add('box', x - 1, 22.4, z + s * 7.1, .15, 1.6, .15, '#fff'); P.add('box', x - 1, 22.6, z + s * 7.1, .15, .15, .9, '#fff'); }
      P.add('box', x + .85, 2.4, z, .2, 4.8, 3, '#5a2f1c'); P.add('cyl', x + .8, 8.3, z, 2.8, .3, 2.8, '#2f5f8e', 0, 0, Math.PI / 2); G.solid(-95, -71.5, -51.8, -32.2); }
    // La Ermita, the little chapel at the end of the bridge
    { const x = -121, z = 40.4; P.add('box', x, 5, z + 5, 10, 10, 10, '#e6b54e'); P.add('box', x, 5.4, z, 10.4, 10.8, .8, '#f0c766'); P.add('pyr', x, 12, z, 10.4, 2.6, .8, '#f0c766'); for (const s of [-1, 1]) { P.add('box', x + s * 4.3, 6.4, z, 1.9, 12.8, 1.3, '#fbeedd'); P.add('pyr', x + s * 4.3, 13.6, z, 1.9, 1.8, 1.3, '#a8432b'); } P.add('box', x, 2, z - .45, 2.6, 4, .1, '#5a2f1c'); P.add('cyl', x, 7.4, z - .42, 2, .1, 2, '#2b4657', 0, Math.PI / 2); P.add('box', x, 14.2, z, .16, 2, .16, '#fff'); P.add('box', x, 14.6, z, 1, .16, .16, '#fff'); G.solid(x - 5.3, x + 5.3, z - .5, z + 10); }

    // ---------- Parque Municipal ----------
    for (const [a, b, c, e] of [[-94, -66, 5, 17], [-54, -12, 2, 17], [-54, -12, -51, -30]]) { P.add('box', (a + b) / 2, .2, (c + e) / 2, b - a, .3, e - c, '#6d9444'); for (let k = 0; k < 14; k++) P.add('ball', rand(a + 1, b - 1), .5, rand(c + 1, e - 1), .9, .7, .9, pick(['#d61f7c', '#f7b52c', '#c8243c', '#4b7a35'])); }
    for (const [x, z] of [[-88, 10], [-72, 8], [-48, 8], [-30, 12], [-18, 8], [-46, -44], [-30, -40], [-18, -46], [-60, -50]]) rnd() < .5 ? palm(x, z, rand(8, 12)) : tree(x, z, 1.3);
    P.add('cyl', -52, .5, -14, 9, .8, 9, '#e9dcc2'); P.add('cyl', -52, .85, -14, 8, .2, 8, '#4fb0c0'); P.add('cyl', -52, 1.8, -14, .8, 2.6, .8, '#e9dcc2'); P.add('cyl', -52, 3, -14, 3, .3, 3, '#e9dcc2'); P.add('ball', -52, 3.8, -14, .8, 1.4, .8, '#e9dcc2'); G.solid(-56, -48, -18, -10);
    { const x = -86, z = -11; P.add('box', x, 4, z, 14, 8, 26, '#c9412f'); for (const y of [.5, 4.1, 8]) P.add('box', x, y, z, 14.6, .5, 26.6, '#fbeedd'); // library with clock tower
      for (let k = -4; k <= 4; k++) if (k) for (const y of [2.3, 6]) { P.add('box', x + 7.05, y, z + k * 2.9, .2, 2.4, 1.4, '#fbeedd'); P.add('box', x + 7.12, y, z + k * 2.9, .2, 2, 1, '#2b4657'); }
      P.add('box', x + 5, 8, z, 5, 16, 5, '#d64a36'); P.add('box', x + 5, 16, z, 5.8, .6, 5.8, '#fbeedd'); P.add('cyl', x + 7.6, 13, z, 3, .2, 3, '#fffbe8', 0, 0, Math.PI / 2); P.add('box', x + 7.75, 13.5, z, .1, 1.1, .15, '#222'); P.add('box', x + 7.75, 13, z + .4, .1, .15, .9, '#222'); P.add('pyr', x + 5, 18.2, z, 5, 4, 5, '#40564f'); P.add('box', x + 7.6, 1.8, z, .3, 3.6, 2.4, '#4b2a1f'); G.solid(-93.5, -78, -24.5, 2.5); }
    for (const x of [-62, -58, -20]) for (const z of [-36, -4]) { P.add('box', x, .6, z, 2, .12, .6, '#7a5236'); P.add('box', x, 1, z + .28, 2, .5, .08, '#7a5236'); lamp(x + 2, z); }

    // ---------- Puente de los Suspiros ----------
    for (let i = 0; i < 26; i++) { const z = 21.6 + (i + .5) * .646; P.add('box', BR.x, G.ground(BR.x, clamp(z, 22.01, 37.99), 0) - .12, z, BR.w, .2, .6, i % 2 ? '#8a5a34' : '#7a4d2b'); }
    for (const s of [-1, 1]) { const x = BR.x + s * BR.w / 2; for (let i = 0; i <= 10; i++) { const z = 22 + i * 1.6, y = .55 * Math.cos((z - 30) / 16 * Math.PI); P.add('box', x, y + .7, z, .14, 1.3, .14, '#5a3820'); if (i < 10) { P.add('box', x, y + 1.3, z + .8, .16, .12, 1.65, '#6b4226'); P.add('box', x, y + .7, z + .8, .06, .08, 1.9, '#6b4226', 0, .6); P.add('box', x, y + .7, z + .8, .06, .08, 1.9, '#6b4226', 0, -.6); } } P.add('box', x - s * .5, -.8, 30, .4, .7, 16, '#5a3820'); G.solid(x - .1, x + .1, 22, 38, -1, 1.6); lamp(x + s * .6, 20.8); lamp(x + s * .6, 39.2); }
    for (const z of [22.2, 37.8]) { wall(CLIFF, BR.x - 3.2, z, z); wall(BR.x + 3.2, RAV.x0, z, z); }
    for (let i = 0; i < 46; i++) { const x = rand(CLIFF + 4, -46), s = rnd() < .5 ? 22.4 : 37.6, top = G.ground(x, 30, -20); if (Math.abs(x - BR.x) < 4) continue; const over = [[-88, 1, 8.4], [-124, 0, 11], [-142, 1, 12.5], [-160, 0, 14], [-180, 1, 15], [-197, 0, 15.5]].some(m => (s < 30) === !!m[1] && Math.abs(x - m[0]) < m[2] / 2 + 1.6), put = over ? () => {} : (...a) => P.add(...a); /* keep the murals clear */ for (let k = 0; k < 4; k++) put('ball', x + rand(-1.2, 1.2), rand(top + 1, -.2), s, rand(1, 2), rand(1, 1.8), .9, pick(['#4b7a35', '#5c8a3c', '#d61f7c', '#e23a92'])); }
    // big murals on the walls of the Bajada, clear of the bushes and the bridge
    [[-88, 1, 8.4], [-124, 0, 11], [-142, 1, 12.5], [-160, 0, 14], [-180, 1, 15], [-197, 0, 15.5]].forEach(([x, north, w], i) => { const y = G.ground(x + w / 2, 30, -20) + .35, h = Math.min(w * .664, -y - .5); panel(M, x, y, north ? 22.62 : 37.38, 0, north ? 1 : -1, h / .664, h, G.muralUV([3, 0, 2, 4, 1, 5][i])); });
    for (let x = -50; x > CLIFF; x -= 22) lamp(x, x % 44 ? 23.4 : 36.6, G.ground(x, 30, -20));

    // ---------- malecon promenade ----------
    for (const [a, b] of [[-322, 22], [38, 292]]) {
      blocks.push({ x0: CLIFF, x1: -195.5, z0: a, z1: b }); P.add('box', (CLIFF - 195.5) / 2, 0, (a + b) / 2, -195.5 - CLIFF, .3, b - a, '#cdb594');
      let z = a; for (const k of kick.filter(k => k.x === -203 && k.z > a && k.z < b).sort((p, q) => p.z - q.z)) { wall(CLIFF + .3, CLIFF + .3, z, k.z - 3); z = k.z + 3; } wall(CLIFF + .3, CLIFF + .3, z, b);
      for (let q = a + 8; q < b - 4; q += 15) { if (kick.some(k => k.x === -203 && Math.abs(k.z - q) < 7)) continue; P.add('box', -204, .2, q, 6, .3, 9, '#6d9444'); (q | 0) % 2 ? palm(-204, q, rand(8, 12)) : tree(-204, q, 1.1); lamp(-198, q + 6); }
    }

    // ---------- road paint, poles, corner signs ----------
    const names = {}, nameUV = n => names[n] || (names[n] = G.sign(n, '#0f5c4d', '#ffffff'));
    for (const e of edges) {
      if (e.ped) continue; const A = nodes[e.a], B = nodes[e.b], y = e.low ? LOW + .04 : .02; if (!e.low && (A.x === BEACH || B.x === BEACH)) continue;
      const v = e.dx === 0, i0 = A.w / 2 + 3, i1 = e.len - B.w / 2 - 3, paint = (s, o, l, w, c) => { const x = A.x + e.dx * s, z = A.z + e.dz * s; v ? K.flat(x + o - w / 2, x + o + w / 2, z, z + l, y, c) : K.flat(x, x + l, z + o - w / 2, z + o + w / 2, y, c); };
      for (let s = i0 + 2; s < i1 - 4; s += 7) paint(s, 0, 3.2, .18, '#f0c43c');
      if (!e.low) for (const s of [i0 - 3, i1]) for (let o = -e.w / 2 + 1; o < e.w / 2 - .5; o += 1.3) paint(s, o + .3, 2.8, .6, '#e9e4da');
      // poles with cables, on one side
      const o = e.w / 2 + .5; if (!e.low) { let prev; for (let s = i0 + 3; s < i1; s += 26) { const x = A.x + (v ? o : e.dx * s), z = A.z + (v ? e.dz * s : -o); P.add('cyl', x, 4, z, .26, 8, .26, '#8d8a84'); P.add('box', x, 7.5, z, v ? 1.6 : .12, .12, v ? .12 : 1.6, '#6e5a48'); if ((s | 0) % 3 === 0) P.add('cyl', x + .3, 6.2, z, .6, 1, .6, '#a9aaa5'); G.solid(x - .15, x + .15, z - .15, z + .15, -1, 8); posts.push([x, z]); G.fork(() => G.postGear(P, P, x, z, v ? 0 : Math.PI / 2, posts.length)); if (prev) wires.push([prev, [x, z], v]); prev = [x, z]; } }
      const sx = A.x + (v ? -e.w / 2 - .6 : A.w / 2 + 1), sz = A.z + (v ? A.w / 2 + 1 : -e.w / 2 - .6); if (!e.low) { P.add('cyl', sx, 1.5, sz, .08, 3, .08, '#777'); for (const q of [-1, 1]) panel(S, sx + (v ? 0 : q * .05), 2.7, sz + (v ? q * .05 : 0), v ? 0 : q, v ? q : 0, 2.2, .55, nameUV(e.n)); }
    }
    for (const q of [-1, 1]) { panel(S, BR.x + 5, 2.2, 20.6 + q * .05, 0, q, 3.4, .85, nameUV('Puente de los Suspiros')); panel(S, -28 + q * .05, 2.4, 24, q, 0, 3.2, .8, nameUV('Bajada de Baños')); } P.add('cyl', -28.1, 1.2, 24, .1, 2.4, .1, '#555');

    for (const k of kick) { const a = Math.atan2(k.dx, -k.dz);
      if (k.bump) for (let i = 0; i < Math.floor(k.w / .8); i++) { const o = (i + .5) * .8 - k.w / 2; P.add('box', k.x - k.dz * o, .03, k.z + k.dx * o, .8, .2, 1.7, i % 2 ? '#22201e' : '#f0c43c', -a); }
      else { // planks laid on the surface that G.ground describes, up and over
        const yr = k.x < CLIFF || k.x === -140 ? -20 : 0, gy = t => G.ground(k.x + k.dx * t * k.len, k.z + k.dz * t * k.len, yr);
        for (let i = 0; i < 10; i++) { const t0 = i / 10 - .499, t1 = t0 + .099, a0 = gy(t0), a1 = gy(t1), run = k.len * .1, t = t0 + .05; P.add('box', k.x + k.dx * t * k.len, (a0 + a1) / 2 - .05, k.z + k.dz * t * k.len, k.w, .12, Math.hypot(run, a1 - a0) + .04, i % 2 ? '#f7b52c' : '#e0336c', -a, Math.atan2(a1 - a0, run)); for (const s of [-1, 1]) P.add('box', k.x + k.dx * t * k.len - k.dz * s * (k.w / 2 - .1), (a0 + a1) / 2 - .7, k.z + k.dz * t * k.len + k.dx * s * (k.w / 2 - .1), .1, 1.2, run, '#6b4226', -a); }
      } }

    G.fork(() => { const C = new G.Cables(), ends = new Map(), key = p => p.map(Math.round).join(); for (const [a, b, v] of wires) { const o = v ? [1, 0] : [0, 1]; for (let i = 0; i < 4; i++) C.bundle([a[0] - o[0] * .16, 6.5 - i * .34, a[1] - o[1] * .16], [b[0] - o[0] * .16, 6.5 - i * .34, b[1] - o[1] * .16], rand(.35, 1.05), rand(.07, .17)); for (const [p, q] of [[a, b], [b, a]]) { const k = key(p), e = ends.get(k); e ? e.n++ : ends.set(k, { p, q, n: 1 }); } }
      const E = [...ends.values()].filter(e => e.n === 1), done = new Set(); for (const e of E) { let best = null, d = 44; for (const f of E) { const l = Math.hypot(e.p[0] - f.p[0], e.p[1] - f.p[1]); if (f !== e && key(f.q) !== key(e.p) && l > 3 && l < d) { d = l; best = f; } } if (!best) continue; const k = [key(e.p), key(best.p)].sort().join('|'); if (done.has(k)) continue; done.add(k); C.span(e.p, best.p, [0, 0], [0, 0], 3); } C.build(scene); });
    { const pts = []; for (const [a, b, v] of wires) for (let c = 0; c < 4; c++) { const o = (c - 1.5) * .45, sag = rand(.5, 1.4); let q; for (let i = 0; i <= 6; i++) { const t = i / 6, p = [G.lerp(a[0], b[0], t) + (v ? o : 0), 7.6 - sag * 4 * t * (1 - t) - (c === 3 ? .7 : 0), G.lerp(a[1], b[1], t) + (v ? 0 : o)]; if (q) pts.push(...q, ...p); q = p; } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: G.col('#26222a') }))); }

    // ---------- the beach ----------
    G.solid(-360, CLIFF, -366, -341, -20, 3); G.solid(-360, CLIFF, 311, 336, -20, 3);
    for (const z of [-346, 316]) for (let i = 0; i < 60; i++) P.add('ball', rand(-355, CLIFF), LOW + rand(0, 3), z + rand(-4, 4), rand(4, 8), rand(3, 7), rand(4, 8), pick(['#7b7168', '#8d8176', '#6a625c']));
    for (let i = 0; i < 46; i++) { const x = rand(-334, -314), z = rand(-320, 290); P.add('cyl', x, LOW + 1.1, z, .08, 2.2, .08, '#eee'); P.add('cone', x, LOW + 2.4, z, 2.8, .7, 2.8, pick(['#e0336c', '#f7b52c', '#1f9aa0', '#f4e3c1'])); P.add('box', x + 1, LOW + .08, z + .6, .8, .06, 1.8, pick(['#c8243c', '#2f5f9e', '#f7b52c'])); }
    for (let i = 0; i < 40; i++) { const z = rand(-310, 280), x = rand(-280, -222); if (Math.abs(z - 30) < 12) continue; rnd() < .5 ? palm(x, z, rand(6, 10), LOW) : tree(x, z, rand(.8, 1.2), LOW); }
    for (const z of [-250, -60, 90, 230]) { P.add('box', -266, LOW + 1.6, z, 9, 3.2, 14, '#e8dcc0'); P.add('box', -266, LOW + 3.4, z, 12, .3, 17, '#9c7a4c'); for (let k = -2; k <= 2; k++) P.add('box', -270.6, LOW + 1.7, z + k * 2.6, .1, 1.6, 1.8, '#1f7a7a'); G.solid(-271, -261, z - 7, z + 7, LOW - 1, LOW + 4); }
    { const z = 70; for (let i = 0; i < 12; i++) { P.add('box', -346 - i * 5, LOW + 1.4, z, 5, .3, 4, i % 2 ? '#7a5236' : '#8a6040'); for (const s of [-1.6, 1.6]) P.add('cyl', -346 - i * 5, LOW - .4, z + s, .3, 4, .3, '#5a3c28'); } P.add('box', -404, LOW + 3.4, z, 14, 4, 12, '#f4e3c1'); P.add('pyr', -404, LOW + 7, z, 17, 3.4, 15, '#b8432f'); }

    // ---------- backdrop: Morro Solar with its cross, and towers to the north ----------
    for (const [x, z, w, h] of [[-330, 720, 420, 95], [-180, 760, 380, 70], [-470, 700, 260, 60]]) P.add('ball', x, -20, z, w, h * 2, 260, '#a07a62');
    P.add('box', -330, 88, 715, 2.4, 32, 2.4, '#fff6d8'); P.add('box', -330, 94, 715, 18, 2.4, 2.4, '#fff6d8');
    for (let i = 0; i < 38; i++) { const h = rand(28, 78), x = rand(-215, 260); P.add('box', x, h / 2, rand(-520, -420), rand(16, 28), h, rand(16, 26), pick(['#c9bcb0', '#a9b3bd', '#d8c8b4', '#8fa0ad'])); }
    for (let i = 0; i < 14; i++) { const h = rand(20, 46); P.add('box', rand(290, 380), h / 2, rand(-300, 300), 24, h, 24, pick(['#c9bcb0', '#b5a292', '#d8c8b4'])); }

    // ---------- restaurants (pickups) and customers (drop-offs) ----------
    const spot = l => { const n = G.nearest(l.x + l.nx * 6, l.z + l.nz * 6); const A = nodes[n.e.a], h = n.e.w / 2; if (n.e.ped || n.d > h + 1 || n.s < 14 || n.s > n.e.len - 14) return null; return { x: n.x - l.nx * (h - 2), z: n.z - l.nz * (h - 2), px: l.x + l.nx * 1.6, pz: l.z + l.nz * 1.6, e: n.e, s: n.s, y: 0, lot: l, where: n.e.n }; };
    const spots = lots.map(spot).filter(Boolean), far = (p, a, d) => a.every(q => Math.hypot(p.x - q.x, p.z - q.z) > d);
    const FOOD = [['Cevichería La Marea', 'ceviche mixto', '#0f6a86', 90], ['Anticuchos Doña Peta', 'anticuchos', '#a8231f', 80], ['Chifa Luna Roja', 'arroz chaufa', '#8f1f2f', 85], ['Pollería El Tizón', 'pollo a la brasa', '#c4511c', 95], ['La Sanguchera', 'pan con chicharrón', '#2c7a4b', 75], ['Picarones Tía Meche', 'picarones', '#6e2f7a', 70], ['El Wok de Barranco', 'lomo saltado', '#1f4f7a', 95], ['Causa Perdida', 'causa limeña', '#b8860b', 80], ['Makis del Malecón', 'makis acevichados', '#20383f', 100], ['Dulce Chirimoya', 'suspiro a la limeña', '#c23a78', 70]];
    G.shops = []; G.homes = [];
    for (const f of FOOD) {
      let s, d = 95; do { s = pick(spots); d -= .15; } while (!far(s, G.shops, d));
      const l = s.lot, W = l.w * .92, a = l.nx, b = l.nz; Object.assign(s, { name: f[0], dish: f[1], color: f[2], base: f[3] }); G.shops.push(s);
      panel(S, l.x + a * .5, 3.55, l.z + b * .5, a, b, W, W / 5, G.sign(f[0], f[2], '#fff3d0', f[1])); P.add('box', l.x + a * .22, 3.55 + W / 10, l.z + b * .22, a ? .5 : W + .2, W / 5 + .2, a ? W + .2 : .5, f[2]);
      for (let k = 0; k < 8; k++) { const o = (k - 3.5) * W / 8; P.add('box', l.x + a * 1 + (a ? 0 : o), 3.1, l.z + b * 1 + (a ? o : 0), a ? 1.9 : W / 8, .08, a ? W / 8 : 1.9, k % 2 ? '#fff3d0' : f[2], 0, b * .3, -a * .3); }
      for (const o of [-W * .36, W * .36]) { const x = l.x + a * 1.5 + (a ? 0 : o), z = l.z + b * 1.5 + (a ? o : 0); P.add('cyl', x, .85, z, .9, .08, .9, '#fff3d0'); P.add('cyl', x, .5, z, .1, .7, .1, '#444'); P.add('box', x + b * .8, .55, z + a * .8, .4, .5, .4, f[2]); }
    }
    G.spreadHomes(spots.filter(s => far(s, G.shops, 26)), 48);
    for (const z of [-280, -200, -100, -20, 110, 210, 265]) { const n = G.nearest(BEACH, z, LOW); G.homes.push({ x: BEACH - 4.4, z, px: BEACH - 9, pz: z, e: n.e, s: n.s, y: LOW, where: 'playa Costa Verde' }); }
    { const n = G.nearest(0, -18); G.homes.push({ x: -5, z: -18, px: -9, pz: -18, e: n.e, s: n.s, y: 0, where: 'Parque Municipal' }); }

    // ---------- parked cars ----------
    for (const e of edges) {
      if (e.ped || e.low || e.w > 16) continue; const A = nodes[e.a], B = nodes[e.b]; if (A.x === BEACH || B.x === BEACH) continue;
      for (const side of [-1, 1]) for (let s = 18; s < e.len - 18; s += 7) {
        if (rnd() < .62) continue; const o = side * (e.w / 2 - 1), x = A.x + e.dx * s - e.dz * o, z = A.z + e.dz * s + e.dx * o;
        if (!far({ x, z }, G.shops, 11) || !far({ x, z }, G.homes, 11) || kick.some(k => Math.hypot(k.x - x, k.z - z) < 12)) continue;
        G.carShape(P, x, z, Math.atan2(e.dx, -e.dz) + (side < 0 ? Math.PI : 0), pick(G.CARCOL)); const v = e.dx === 0; G.solid(x - (v ? .8 : 1.9), x + (v ? .8 : 1.9), z - (v ? 1.9 : .8), z + (v ? 1.9 : .8), -1, 1.4);
      }
    }
    G.walks = walks;
    G.fork(() => row(10, -40.5, 10, 8, -1, 0, 13)); // houses where the church used to stand
    let trades; G.fork(() => { trades = G.trades({ lots, panel, scene }); });
    let street; G.fork(() => { street = G.street({ edges, nodes, panel, scene }); });
    G.fork(() => G.decorate({ P, K, S, lots, blocks, panel, far, scene }));
    trades(); street(); P.build(scene); M.build(scene, false); F.build(scene, false); for (const B of fronts.values()) B.build(scene, false); L.build(scene, false); K.build(scene, false); S.build(scene, false, false);
    G.signTex.needsUpdate = true;
  };

  // ---------- cars, shared by parked and moving ones ----------
  G.CARCOL = ['#e9e6e0', '#c23a30', '#2f4f7a', '#8c9298', '#20242a', '#d8a52c', '#3f7a5f', '#f2efe8'];
  G.carShape = (B, x, z, h, c) => {
    const s = Math.sin(h), k = Math.cos(h), put = (kind, ox, y, oz, w, hh, d, col) => B.add(kind, x + ox * k - oz * s, y, z + ox * s + oz * k, w, hh, d, col, -h);
    put('box', 0, .4, 0, 1.62, .26, 3.7, '#25262a'); put('box', 0, .62, 0, 1.7, .34, 3.86, c); put('trap', 0, .84, -.05, 1.68, .14, 4.1, c); put('box', 0, .56, -1.95, 1.64, .26, .12, c); put('box', 0, .56, 1.95, 1.64, .26, .12, c);
    put('trap', 0, 1.14, .24, 1.5, .56, 2.5, '#2b3f4a'); put('box', 0, 1.44, .24, 1.3, .06, 1.72, c); for (const a of [-1, 1]) { put('box', a * .7, 1.15, .28, .05, .56, .09, c); for (const b of [-.72, .3, 1.18]) put('box', a * .852, .64, b, .008, .4, .016, '#1a1a1d'); for (const b of [.12, 1.0]) put('box', a * .86, .75, b, .02, .03, .16, '#c9ccd0'); put('box', a * .92, .98, -.62, .16, .12, .09, c); put('box', a * .855, .47, 0, .02, .05, 3.2, '#1a1a1d'); }
    put('box', 0, .42, -2, 1.66, .2, .1, '#34363b'); put('box', 0, .42, 2, 1.66, .2, .1, '#34363b'); put('box', 0, .6, -2.015, .7, .14, .03, '#17181b'); for (const b of [-2.06, 2.06]) put('box', 0, .44, b, .42, .12, .02, '#f4f1e8');
    for (const a of [-1, 1]) { put('orb', a * .6, .63, -1.98, .34, .19, .12, '#fff6d6'); put('box', a * .64, .65, 2.012, .3, .17, .03, '#c8161c'); put('box', a * .43, .65, 2.012, .1, .17, .03, '#f0a030'); }
    for (const a of [-.77, .77]) for (const b of [-1.22, 1.22]) { put('wheel', a, .33, b, .22, .66, .66, '#17171a'); put('wheel', a * 1.03, .33, b, .2, .38, .38, '#b9bdc2'); put('wheel', a * 1.04, .33, b, .2, .12, .12, '#4a4c50'); }
  };
}
