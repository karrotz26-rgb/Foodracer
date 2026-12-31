// Street food and street sellers. Each district gets what you would find there at that hour, mostly
// around its squares, markets and corners. Carts stand at the kerb and are solid; the people are
// ordinary pedestrians who stand still, so they dive out of the way like everybody else.
{
  const { rand, pick, rnd } = G, hyp = Math.hypot;
  // sign: [text, second line, background, lettering], canopy colours, who sells, what they call out
  const KIND = {
    emoliente: [['EMOLIENTE', 'cebada · linaza · boldo', '#1f6b3f', '#ffe23a'], ['#1f7a4a', '#fff6e2'], 'man', ['¡Emoliente calientito!', 'Hot emoliente!']],
    anticuchos: [['ANTICUCHOS', 'con papa y choclo', '#a3141c', '#ffe23a'], ['#d3202c', '#fff6e2'], 'senora', ['¡Anticuchos, casero!', 'Beef-heart skewers, friend!']],
    picarones: [['PICARONES', 'con miel de chancaca', '#c4611c', '#fff6e2'], ['#e86a2c', '#fff6e2'], 'senora', ['¡Picarones calientes!', 'Hot sweet-potato doughnuts!']],
    desayuno: [['DESAYUNOS', 'quinua · maca · pan con palta', '#2f5f9e', '#ffffff'], ['#2f7fc4', '#fff6e2'], 'senora', ['¡Quinua, maca, avena!', 'Quinoa, maca, oat drinks!']],
    jugo: [['JUGO DE NARANJA', 'recién exprimido', '#f08a1c', '#ffffff'], ['#f7a52c', '#fff6e2'], 'man', ['¡Jugo, juguito!', 'Fresh juice!']],
    raspadilla: [['RASPADILLA', 'fresa · piña · maracuyá', '#1f9ac4', '#ffffff'], ['#e0336c', '#ffffff'], 'man', ['¡Raspadilla heladita!', 'Ice-cold shaved ice!']],
    choclo: [['CHOCLO CON QUESO', 'serranito', '#3f8f3a', '#ffe23a'], ['#7fae3a', '#fff6e2'], 'senora', ['¡Choclo con queso!', 'Corn with cheese!']],
    churros: [['CHURROS', 'con manjar blanco', '#6b2f1c', '#ffd98a'], ['#8a4a24', '#fff6e2'], 'cook', ['¡Churros calientitos!', 'Warm churros!']],
    salchipapa: [['SALCHIPAPAS', 'todas las cremas', '#e0a01e', '#a3141c'], ['#ffc52e', '#d3202c'], 'cook', ['¡Con todas sus cremas!', 'With all the sauces!']],
    helado: [['HELADOS', 'lúcuma · fresa · chocolate', '#ffd02e', '#d3202c'], ['#ffd02e', '#ffffff'], 'man', ['¡Helados, helados!', 'Ice cream!']],
    globos: [null, null, 'man', ['¡Globos para los niños!', 'Balloons for the kids!']], flores: [null, null, 'senora', ['¡Rosas, rosas!', 'Roses, roses!']],
    diarios: [null, null, 'man', ['¡El diario, el diario!', 'Newspaper!']], caramelos: [null, null, 'woman', ['¡Caramelos, chicles!', 'Candy, gum!']],
    lentes: [null, null, 'man', ['¡Lentes a diez soles!', 'Sunglasses, ten soles!']], fruta: [null, null, 'man', ['¡Mango, chirimoya!', 'Mango, custard apple!']],
    tamales: [null, null, 'senora', ['¡Tamales, tamalitos!', 'Tamales, little tamales!']], agua: [null, null, 'woman', ['¡Agua, gaseosa helada!', 'Water, cold soda!']],
    paraguas: [null, null, 'man', ['¡Paraguas, para la garúa!', 'Umbrellas for the drizzle!']]
  };
  // how many carts and sellers, which ones (commonest first), and the places they gather round
  const MIX = {
    barranco: [22, 18, 'anticuchos picarones emoliente churros anticuchos helado picarones salchipapa', 'globos flores caramelos fruta diarios tamales', [[-5, -18, 60], [-40, -95, 40], [-188, -60, 60], [-188, 120, 60], [2, 60, 40]]],
    miraflores: [26, 24, 'jugo helado desayuno raspadilla choclo jugo churros helado', 'lentes globos diarios flores agua fruta caramelos', [[58, 38, 70], [130, 0, 60], [-185, -118, 60], [-185, 60, 60], [40, 180, 50]]],
    lima: [36, 30, 'emoliente anticuchos picarones salchipapa emoliente choclo anticuchos churros', 'caramelos flores diarios globos tamales agua lentes', [[10, -20, 80], [250, -20, 60], [250, -185, 50], [-150, -180, 40], [120, 120, 60]]],
    surco: [26, 22, 'emoliente desayuno choclo jugo emoliente picarones salchipapa', 'paraguas tamales fruta diarios caramelos paraguas agua', [[196, -262, 90], [185, 245, 70], [-148, -285, 50], [60, 0, 60]]],
    sanisidro: [12, 9, 'desayuno emoliente jugo desayuno emoliente', 'diarios flores caramelos lentes', [[60, -95, 70], [0, 150, 80], [155, 40, 50]]]
  };

  G.street = ({ edges, nodes, panel, scene, pool }) => {
    const mix = MIX[G.level.id]; G.stands = []; G.still = []; if (!mix) return () => {}; const [nCart, nSell, carts, sellers, spots] = mix, night = G.level.night, kinds = [...new Set(carts.split(' '))];
    const c = G.canvas(1024, 1024), x2 = c.getContext('2d'), uv = {}; kinds.forEach((k, i) => { const [t, sub, bg, fg] = KIND[k][0], X = i % 2 * 512, Y = (i >> 1) * 128, T = (s, y, z, max) => { let n = z; do x2.font = `900 ${n}px "Arial Black",Impact,sans-serif`; while (x2.measureText(s).width > max && (n -= 2) > 10); x2.fillText(s, X + 256, Y + y); }; x2.fillStyle = bg; x2.fillRect(X, Y, 512, 128); x2.fillStyle = fg; x2.fillRect(X, Y, 512, 7); x2.fillRect(X, Y + 121, 512, 7); x2.textAlign = 'center'; x2.textBaseline = 'middle'; T(t, 50, 70, 480); T(sub, 100, 29, 480); uv[k] = [(X + 1) / 1024, 1 - (Y + 127) / 1024, (X + 511) / 1024, 1 - (Y + 1) / 1024]; });
    // front pages, for the newspaper rack
    { const X = 0, Y = 768; for (let i = 0; i < 6; i++) { const q = X + i * 84, H = ['¡GOL!', 'LLUEVE', '¡BRAVO!', 'TRÁFICO', '¡GANÓ!', 'LIMA'][i]; x2.fillStyle = '#f4f0e6'; x2.fillRect(q, Y, 80, 120); x2.fillStyle = ['#d3202c', '#17315f', '#1f7a4a', '#17171a', '#d3202c', '#8a2f8f'][i]; x2.fillRect(q, Y, 80, 34); x2.fillStyle = '#ffffff'; x2.font = '900 19px "Arial Black",Impact,sans-serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText(H, q + 40, Y + 18, 74); x2.fillStyle = ['#e8b060', '#8fb4c8', '#d61f7c', '#8d959c', '#7fae3a', '#f7b52c'][i]; x2.fillRect(q + 6, Y + 40, 68, 40); x2.fillStyle = '#9a958a'; for (let k = 0; k < 4; k++) x2.fillRect(q + 6, Y + 86 + k * 8, 68 - k % 2 * 14, 3); } uv.paper = [0, 1 - (Y + 120) / 1024, 500 / 1024, 1 - Y / 1024]; }
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    const lam = o => new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), P = new G.Builder(lam()), D = new G.Builder(lam(), 60), X = new G.Builder(lam({ map: tex }), 60); X.cool = true; if (night) X.gain = 1.1;

    // ---------- where: free kerb, away from restaurants, customers, ramps and the start ----------
    const far = (a, x, z, r) => a.every(q => hyp(q.x - x, q.z - z) > r), gap = (x, z) => { let m = 9; for (const b of G.solidsAt(x, z)) { if (b.y0 > 2 || b.y1 < .1) continue; let d; if (b.seg) { const sx = b.bx - b.ax, sz = b.bz - b.az, l = sx * sx + sz * sz, t = l ? G.clamp(((x - b.ax) * sx + (z - b.az) * sz) / l, 0, 1) : 0; d = hyp(x - b.ax - sx * t, z - b.az - sz * t) - b.r; } else d = hyp(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1)); m = Math.min(m, d); } return m; };
    const sites = []; for (const e of edges) { if (e.low || e.ramp || e.ravine || e.bridge || e.ring || e.metro) continue; const A = nodes[e.a], i0 = (e.ins ? e.ins[0] : A.w / 2) + 9, i1 = e.len - (e.ins ? e.ins[1] : nodes[e.b].w / 2) - 9; if (Math.min(A.x, nodes[e.b].x) < G.CLIFF + 1) continue;
      for (const side of [-1, 1]) for (let s = i0; s < i1; s += 3) { const off = side * (e.ped ? e.w / 2 - 1 : e.w / 2 + .35), x = A.x + e.dx * s - e.dz * off, z = A.z + e.dz * s + e.dx * off, ix = x - e.dz * side * .7, iz = z + e.dx * side * .7; if (!e.ped && (G.ground(ix, iz) < .1 || G.ground(ix, iz) > .4)) continue; if (!far(G.shops, x, z, 10) || !far(G.homes, x, z, 8) || !far(G.kick, x, z, 13) || hyp(x - G.level.start[0], z - G.level.start[1]) < 13) continue; if (gap(x, z) < 1.75) continue;
        let w = .12 + rnd() * .5; for (const [a, b, r] of spots) w += 1.6 * Math.exp(-((hyp(a - x, b - z) / r) ** 2)); const corner = s < i0 + 7 || s > i1 - 7; if (corner && (nodes[e.a].grp || nodes[e.b].grp || !e.ins)) w += .3; sites.push({ e, s, side, x, z, w, corner, ped: e.ped }); } }
    sites.sort((a, b) => b.w - a.w); const used = [];
    // round a square they stand close together, elsewhere far apart
    const place = (n, list, ok) => { const names = list.split(' '); let i = 0; for (const q of sites) { if (i >= n) break; const near = spots.some(([a, b, r]) => hyp(a - q.x, b - q.z) < r); if (!ok(q) || !far(used, q.x, q.z, near ? 9.5 : 34)) continue; q.kind = names[i++ % names.length]; used.push(q); } };
    place(nCart, carts, q => !q.ped); place(nSell, sellers, () => true);

    // ---------- what they look like; a runs along the kerb, y up, o towards the pavement ----------
    for (const q of used) {
      const { e, side, kind } = q, [sign, awn, who, cry] = KIND[kind], nx = -e.dz * side, nz = e.dx * side, ry = -Math.atan2(nx, -nz), at = (a, o) => [q.x - nz * a + nx * o, q.z + nx * a + nz * o], y0 = q.ped ? Math.max(0, G.ground(q.x, q.z)) : .06;
      const b = (a, y, o, w, h, d, col, k = 'box', rx = 0, rz = 0, B = D) => { const [x, z] = at(a, o); B.add(k, x, y0 + y, z, w, h, d, col, ry, rx, rz); }, person = (a, o, t, face, y = q.ped ? y0 : .15) => { const [x, z] = at(a, o); G.still.push({ x, z, y, t, h: Math.atan2(nx * face[1] - nz * face[0], -(nz * face[1] + nx * face[0])) }); };
      const pic = (a, y, o, w, h, u, dir) => { const [x, z] = at(a, o); panel(X, x, y0 + y, z, dir[0], dir[1], w, h, u); };
      const st = { x: q.x, y: y0, z: q.z, cry, kind, smoke: 0 }; G.stands.push(st);
      if (sign) { // a cart
        const L = kind === 'helado' ? 1.5 : 1.9, steel = { emoliente: '#c9ced2', desayuno: '#c9ced2', jugo: '#f08a1c', raspadilla: '#ffffff', helado: '#ffd02e' }[kind] || awn[0];
        b(0, .72, 0, L, .62, .8, steel, 'box', 0, 0, P); b(0, 1.06, 0, L + .12, .06, .92, '#e4e8ea'); b(0, .72, .41, L - .14, .5, .02, awn[1]); for (const s of [-L / 2 + .3, L / 2 - .3]) for (const o of [-.36, .36]) b(s, .27, o, .54, .54, .08, '#17171a', 'cyl', Math.PI / 2); b(L / 2 + .3, .92, 0, .5, .05, .6, '#3a3f45');
        for (const s of [-1, 1]) for (const o of [-.36, .36]) b(s * (L / 2 - .05), 1.68, o, .05, 1.25, .05, '#8d959c', 'cyl'); for (let i = 0; i < 6; i++) b((i - 2.5) * (L + .4) / 6, 2.4, 0, (L + .4) / 6, .07, 1.35, awn[i % 2], 'box', 0, 0, P);
        pic(0, 2.05, -.7, L + .3, .46, uv[kind], [-nx, -nz]); pic(0, 2.05, .7, L + .3, .46, uv[kind], [nx, nz]); for (const s of [-1, 1]) pic(s * (L / 2 + .22), 2.03, 0, 1.24, .33, uv[kind], [-nz * s, nx * s]); b(0, 2.28, 0, .16, .2, .16, '#ffefb0', 'orb');
        const pot = (a, col = '#aeb6bc', r = .46) => { b(a, 1.27, 0, r, .36, r, col, 'cyl'); b(a, 1.46, 0, r + .05, .04, r + .05, '#8d959c', 'cyl'); }, row = (n, a0, step, o, h, w, cols) => { for (let i = 0; i < n; i++) b(a0 + i * step, 1.09 + h / 2, o, w, h, w, cols[i % cols.length], 'cyl'); };
        ({
          emoliente() { pot(-.55, '#b5863a', .5); row(7, -.12, .15, -.2, .34, .1, ['#7fae3a', '#d8a030', '#a3141c', '#e8d9a0', '#5a2f1c']); row(6, -.1, .15, .22, .15, .09, ['#e8c060', '#f0d890']); for (let i = 0; i < 5; i++) b(-.8 + i * .4, .72, .43, .22, .26, .02, ['#7fae3a', '#f7b52c'][i % 2]); st.smoke = 1; st.at = at(-.55, 0); },
          anticuchos() { b(-.25, 1.17, 0, 1.15, .18, .6, '#26262a'); for (let i = 0; i < 9; i++) b(-.72 + i * .118, 1.27, 0, .1, .05, .46, i % 2 ? '#ff5a1c' : '#ff9a2c'); for (let i = 0; i < 7; i++) { b(-.68 + i * .145, 1.33, .02, .035, .035, .8, '#d8b070'); for (let k = -1; k < 2; k++) b(-.68 + i * .145, 1.35, k * .13, .09, .08, .1, '#6b2a18'); } for (let i = 0; i < 4; i++) b(.52 + (i % 2) * .16, 1.13 + (i > 1 ? .08 : 0), -.05 + (i % 2) * .2, .15, .12, .18, '#f0cf4a', 'orb'); st.smoke = 2; st.at = at(-.25, 0); },
          picarones() { pot(-.5, '#3a3f45', .62); for (let i = 0; i < 9; i++) b(.15 + (i % 3) * .24, 1.13 + Math.floor(i / 3) * .08, -.1 + (i % 2) * .18, .24, .8, .24, i % 2 ? '#c9782c' : '#b5661c', 'ring'); row(2, .78, .13, -.25, .3, .1, ['#5a2f14']); st.smoke = 1; st.at = at(-.5, 0); },
          desayuno() { for (const [a, c1] of [[-.72, '#2f5f9e'], [-.42, '#d3202c'], [-.12, '#3f8f3a']]) { b(a, 1.3, -.1, .26, .42, .26, c1, 'cyl'); b(a, 1.53, -.1, .2, .06, .2, '#ffffff', 'cyl'); } for (let i = 0; i < 12; i++) b(.22 + (i % 4) * .17, 1.15 + Math.floor(i / 8) * .1, -.18 + (Math.floor(i / 4) % 2) * .22, .18, .12, .2, '#cf8638', 'orb'); row(5, -.75, .14, .28, .16, .09, ['#e8d9b0', '#c9a070']); st.smoke = 1; st.at = at(-.42, -.1); },
          jugo() { for (let i = 0; i < 26; i++) b(-.8 + (i % 7) * .16 + (i > 13 ? .08 : 0), 1.16 + Math.floor(i / 14) * .13, -.22 + (Math.floor(i / 7) % 2) * .2, .17, .17, .17, i % 5 ? '#f08a1c' : '#f7a52c', 'orb'); b(.6, 1.28, 0, .24, .38, .24, '#d5dade'); b(.6, 1.55, 0, .3, .1, .3, '#f08a1c', 'cyl'); row(4, .3, .12, .28, .18, .09, ['#ffb02e']); },
          raspadilla() { b(-.45, 1.26, 0, .55, .34, .4, '#dff2fa'); b(-.45, 1.47, 0, .3, .1, .12, '#8d959c'); row(6, .02, .15, -.15, .36, .11, ['#d3202c', '#ffd02e', '#7fae3a', '#f08a1c', '#8a4fc0', '#1f9ac4']); for (let i = 0; i < 3; i++) { b(.15 + i * .24, 1.16, .24, .13, .14, .13, '#ffffff', 'cyl'); b(.15 + i * .24, 1.28, .24, .16, .16, .16, ['#e0336c', '#ffd02e', '#f08a1c'][i], 'orb'); } },
          choclo() { pot(-.5, '#aeb6bc', .56); for (let i = 0; i < 8; i++) { b(.05 + (i % 4) * .19, 1.15 + (i > 3 ? .12 : 0), 0, .14, .13, .44, '#f4dc6a', 'orb'); b(.05 + (i % 4) * .19, 1.13 + (i > 3 ? .12 : 0), .24, .13, .08, .2, '#7fae3a', 'orb'); } b(.8, 1.18, -.1, .2, .18, .26, '#fbf4dc'); st.smoke = 1; st.at = at(-.5, 0); },
          churros() { b(-.2, 1.34, 0, 1.2, .5, .5, '#e8d2a0'); b(-.2, 1.61, 0, 1.26, .04, .56, '#8d959c'); for (let i = 0; i < 10; i++) b(-.7 + i * .11, 1.32 + (i % 2) * .08, .27, .06, .36, .06, '#b5702c', 'cap', 0, .12); pot(.68, '#5a2f14', .3); },
          salchipapa() { b(-.45, 1.2, 0, .7, .22, .6, '#3a3f45'); for (let i = 0; i < 16; i++) b(-.74 + (i % 8) * .085, 1.34, -.14 + (i > 7 ? .26 : 0), .05, .05, .22, i % 4 ? '#f4cf5a' : '#c4402c', 'box', rnd() * .5, rnd()); row(5, .15, .14, -.1, .3, .09, ['#ffe23a', '#d3202c', '#f8f4e4', '#7fae3a', '#f08a1c']); st.smoke = 1; st.at = at(-.45, 0); },
          helado() { b(0, 1.12, 0, 1.3, .06, .74, '#ffffff'); for (const s of [-.35, .35]) b(s, 1.18, 0, .34, .08, .34, '#d3202c', 'cyl'); for (let i = 0; i < 3; i++) { b(-.4 + i * .4, .66, .43, .14, .26, .02, '#e8b060'); b(-.4 + i * .4, .84, .43, .2, .18, .04, ['#e0336c', '#5a2f1c', '#f7b52c'][i], 'orb'); } b(1.15, .42, 0, .7, .7, .08, '#17171a', 'cyl', Math.PI / 2); b(1.0, .78, 0, .05, .6, .05, '#d3202c', 'box', 0, .5); b(.95, 1.12, 0, .06, .05, .5, '#33363d'); st.horn = true; }
        })[kind]();
        if (G.solidSeg) G.solidSeg(...at(-L / 2 + .3, 0), ...at(L / 2 - .3, 0), .42, -1, 2.3); else { const [ax, az] = at(-L / 2, -.42), [bx, bz] = at(L / 2, .42); G.solid(Math.min(ax, bx), Math.max(ax, bx), Math.min(az, bz), Math.max(az, bz), -1, 2.3); }
        person(L / 2 + .75, .55, who, [-1, .25]); const n = 1 + (rnd() < .6) + (rnd() < .3); for (let i = 0; i < n; i++) person(-L / 2 - .5 + (i ? rand(.4, 1.4) : 0), i ? .95 + rand(0, .15) : .6, pick(['man', 'woman', 'kid', 'woman', 'senora']), i ? [.2, -1] : [1, -.2]);
        if (kind === 'anticuchos' || kind === 'salchipapa') for (const s of [-1.9, -2.5]) b(s, .2, .55, .3, .36, .3, ['#d3202c', '#2f5f9e'][s < -2 ? 1 : 0], 'cyl'); if (night && pool) pool(q.x, q.z, 6.5, '#ffd08a', .75);
      } else { // somebody with their goods
        ({
          globos() { for (let i = 0; i < 17; i++) { const t = i * 2.4, r = .2 + (i % 5) * .13, a = Math.cos(t) * r, o = Math.sin(t) * r; b(a, 2.75 + (i % 4) * .28, o, .36, .44, .36, pick(['#d3202c', '#ffd02e', '#1f9ac4', '#e0336c', '#7fae3a', '#8a4fc0', '#f08a1c']), 'orb'); } b(0, 1.6, 0, .02, 2.2, .02, '#eee'); b(0, .2, 0, .3, .3, .3, '#33363d', 'cyl'); },
          flores() { for (let i = 0; i < 4; i++) { const a = -.6 + i * .4; b(a, .24, (i % 2) * .2 - .1, .32, .42, .32, ['#8d959c', '#3f8f3a', '#2f5f9e', '#8d959c'][i], 'cyl'); for (let k = 0; k < 9; k++) b(a + rand(-.15, .15), .58 + rand(0, .22), (i % 2) * .2 - .1 + rand(-.15, .15), .13, .12, .13, [['#d3202c', '#a3141c'], ['#ffffff', '#ffe23a'], ['#e0336c', '#f4a0c0'], ['#ffd02e', '#f08a1c']][i][k % 2], 'orb'); b(a, .5, (i % 2) * .2 - .1, .3, .14, .3, '#4f8f35', 'orb'); } },
          diarios() { b(0, 1.0, .1, 1.5, 1.7, .08, '#3f6b30', 'box', 0, 0, P); pic(0, .35, .02, 1.36, .62, uv.paper, [-nx, -nz]); pic(0, 1.08, .02, 1.36, .62, uv.paper, [-nx, -nz]); for (let i = 0; i < 4; i++) b(-.5 + i * .34, .16, -.2, .28, .12 + i * .03, .36, '#e8e4d8'); b(0, 1.94, 0, 1.7, .06, .7, '#4f8f35'); },
          caramelos() { b(0, .92, 0, .8, .1, .5, '#8a5a30'); for (const s of [-.3, .3]) b(s, .46, 0, .05, .9, .05, '#6b4a30', 'box', 0, s * .5); for (let i = 0; i < 24; i++) b(-.33 + (i % 8) * .095, 1.01, -.16 + Math.floor(i / 8) * .15, .075, .08, .11, pick(['#d3202c', '#ffd02e', '#1f9ac4', '#e0336c', '#7fae3a', '#ffffff'])); },
          lentes() { b(0, 1.1, 0, 1.0, 1.3, .06, '#f4f0e6', 'box', 0, 0, P); for (const s of [-.42, .42]) b(s, .3, 0, .05, .6, .05, '#8a5a30'); for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) for (const k of [-.045, .045]) b(-.36 + i * .24 + k, .6 + r * .24, -.05, .085, .07, .03, pick(['#17171a', '#5a2f1c', '#2f5f9e', '#a3141c']), 'orb'); },
          fruta() { b(0, .55, 0, 1.3, .3, .8, '#3f8f3a', 'trap', Math.PI); for (const s of [-.4, .4]) b(s, .22, -.2, .44, .44, .08, '#17171a', 'cyl', Math.PI / 2); for (let i = 0; i < 30; i++) b(-.5 + (i % 6) * .2, .74 + Math.floor(i / 18) * .13, -.24 + (Math.floor(i / 6) % 3) * .22, .19, .18, .19, i % 6 < 3 ? pick(['#f7a52c', '#e8602c']) : pick(['#6b9a44', '#8ab85a']), 'orb'); },
          tamales() { b(0, .34, 0, .62, .4, .62, '#b5803f', 'cyl'); b(0, .58, 0, .66, .08, .66, '#ffffff', 'cyl'); for (let i = 0; i < 6; i++) b(Math.cos(i) * .18, .68, Math.sin(i) * .18, .16, .11, .24, '#6b8a3a', 'box', 0, i); b(-.62, .25, 0, .4, .4, .4, '#2f5f9e', 'cyl'); st.smoke = 1; st.at = at(0, 0); },
          agua() { b(0, .32, 0, .8, .5, .5, '#2f7fc4'); b(0, .6, 0, .84, .06, .54, '#ffffff'); for (let i = 0; i < 6; i++) b(-.28 + i * .11, .74, 0, .07, .24, .07, ['#bfe4f4', '#3a1a12', '#ffd02e'][i % 3], 'cyl'); },
          paraguas() { b(0, .3, 0, .4, .56, .4, '#8a5a30', 'cyl'); for (let i = 0; i < 6; i++) b(Math.cos(i) * .1, .75, Math.sin(i) * .1, .07, .7, .07, pick(['#17171a', '#d3202c', '#2f5f9e', '#8a2f8f']), 'cap', .1, .1); b(.75, 2.15, .2, 1.3, .34, 1.3, pick(['#d3202c', '#2f5f9e', '#e0336c', '#ffc400']), 'pyr'); b(.75, 1.5, .2, .03, 1.2, .03, '#33363d'); }
        })[kind]();
        person(.85, .3, who, [-.4, -1]); if (rnd() < .45) person(-.95, .8, pick(['kid', 'woman', 'man']), [1, -.3]);
      }
    }
    initSmoke(scene); return () => { P.build(scene); D.build(G.near || scene, false); X.build(G.near || scene, false, false); };
  };

  // ---------- steam and smoke over the nearest carts, and what the sellers call out ----------
  let puffs, puffT = 0; const O = new THREE.Object3D(), M = 27, initSmoke = scene => { const c = G.canvas(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); puffs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, color: G.level.night ? '#a89aa8' : '#ffffff' }), M); puffs.frustumCulled = false; puffs.renderOrder = 3; scene.add(puffs); };
  let near = [], lookT = 0, cryT = 0;
  G.stepStreet = (dt, P) => { if (!puffs) return; puffT += dt; if ((lookT -= dt) <= 0) { lookT = .4; near = G.stands.filter(s => s.smoke).map(s => [hyp(s.x - P.x, s.z - P.z), s]).filter(q => q[0] < 90).sort((a, b) => a[0] - b[0]).slice(0, 3).map(q => q[1]); }
    for (let i = 0; i < M; i++) { const s = near[i % 3], j = (i / 3 | 0) / 9, u = (puffT * (s?.smoke === 2 ? .42 : .3) + j + i * .037) % 1; if (!s) O.scale.setScalar(0); else { const k = s.smoke === 2 ? 1.5 : 1; O.position.set(s.at[0] + Math.sin(u * 4 + i) * .12 + u * .35, s.y + 1.45 + u * 1.7 * k, s.at[1] + Math.cos(u * 3 + i * 2) * .12); O.rotation.set(0, -P.h, i); O.scale.setScalar((.18 + u * .9) * k * Math.min(1, (1 - u) * 2.4)); } O.updateMatrix(); puffs.setMatrixAt(i, O.matrix); } puffs.instanceMatrix.needsUpdate = true;
    if ((cryT -= dt) > 0 || P.y < -3) return; const fx = Math.sin(P.h), fz = -Math.cos(P.h); for (const s of G.stands) { const dx = s.x - P.x, dz = s.z - P.z, f = dx * fx + dz * fz; if (f < 5 || f > 17 || Math.abs(dx * -fz + dz * fx) > 9) continue; cryT = rand(7, 11); G.onCry?.(s); break; } };
}
