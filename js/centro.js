// Central Lima from the drawings: mansions with closed wooden balconies, and the tall buildings of the
// 1920s to 1940s over arcades and shops. Same terms as barrios.js.
if (G.level.id === 'lima') {
  const { rand, pick, rnd } = G, hyp = Math.hypot;
  const SIDES = { uno: ['#b98a3a', '#6585a2', '#76936f'], dos: ['#82302b', '#3d676e', '#80627d'], balcon: ['#4a3229', '#2f4f40'], deco: ['#a59c8c'], galo: ['#c2b17a', '#b88679', '#839e90'], arcos: ['#857a6c'], tiendas: ['#a59268'] }, STAND = { uno: 8, dos: 9, balcon: 3, deco: 0, galo: 2, arcos: 4, tiendas: 5 };
  const builders = {}; for (const k in SIDES) SIDES[k].forEach((q, i) => { const B = builders[k + i] = new G.Builder(G.front(`lima-${k}-${i}`, STAND[k], { glow: `lima-${k}-0-luz`, ...(k === 'balcon' ? { alphaTest: .5, lift: 2.6 } : {}) }), 0); B.cool = true; });
  const any = k => Math.floor(rnd() * SIDES[k].length);

  G.barrio = ({ P, panel, wallq, up }) => {
    const show = (k, i, x, y, z, nx, nz, w, h, flip = rnd() < .5) => panel(builders[k + i], x, y, z, nx, nz, w, h, flip ? [1, 0, 0, 1] : [0, 0, 1, 1]);
    // a closed balcony: the drawing on a real box, one bay of it on each end. bays: which part of the nine to use
    const balcony = (l, o, y, w, [b0, b1], i) => {
      const { nx, nz } = l, ry = -Math.atan2(nx, -nz), at = (s, d) => [l.x - nz * s + nx * d, l.z + nx * s + nz * d], B = builders['balcon' + i], h = w / (b1 - b0) * 9 * .389, D = 1.15, u = b => .0045 + b * .1101, wood = SIDES.balcon[i], foot = h * .085;
      const [cx, cz] = at(o, D / 2); P.add('box', cx, y + foot + (h - foot) / 2, cz, w - .1, h - foot - .06, D - .05, wood, ry); const [fx, fz] = at(o, D + .01); panel(B, fx, y, fz, nx, nz, w, h, [u(b0), 0, u(b1), 1]);
      for (const s of [-1, 1]) { const [x, z] = at(o + s * (w / 2 - .03), D / 2); panel(B, x, y, z, -nz * s, nx * s, D, h, [u(b0 + .08), 0, u(b0 + .98), 1]); } const [tx, tz] = at(o, D / 2 + .08); P.add('box', tx, y + h + .03, tz, w + .3, .12, D + .25, wood, ry); P.add('trap', tx, y + h + .22, tz, w + .1, .28, D + .1, '#6a4a3a', ry);
    };
    G.balcony = balcony;
    return { build(scene) { for (const k in builders) builders[k].build(scene, false); }, plant() {},
      casa(l) {
        const { p, q, r, s, nx, nz, w, x, z, cx, cz } = l, twin = rnd() < .5, k = twin ? 'dos' : 'uno', i = any(k), h = Math.max(8.8, Math.min(11, w * .662)) * rand(.98, 1.05), side = SIDES[k][i], b = any('balcon'); show(k, i, x, .1, z, nx, nz, w - .04, h);
        for (const [a, c] of [[p, r], [q, s], [r, s]]) wallq(a, c, 0, h + .1, side, a[0] - cx, a[1] - cz); up(P, [p[0], h + .1, p[1]], [q[0], h + .1, q[1]], [s[0], h + .1, s[1]], [r[0], h + .1, r[1]], '#8d877e'); P.add('box', x - nx * .1, h + .16, z - nz * .1, w, .22, .5, '#d9cdb4', -Math.atan2(nx, -nz));
        if (twin) for (const o of [-.292, .292]) balcony(l, o * w, h * .548, w * .275, [2, 7], b); else balcony(l, 0, h * .555, w * .45, [0, 9], b);
        return { h: h + .1, type: 'mansion', side, cajon: true }; },
      tower(l, N) { const k = rnd() < .5 ? 'deco' : 'galo', i = any(k), flip = rnd() < .5, base = rnd() < .45 ? 'arcos' : 'tiendas'; show(base, 0, l.x, .1, l.z, l.nx, l.nz, l.w - .04, 4.5); for (let j = 0; j < N; j++) show(k, i, l.x, 4.6 + j * 13, l.z, l.nx, l.nz, l.w - .04, 13, j % 2 ? !flip : flip); return { h: 4.6 + N * 13, type: base, side: SIDES[k][i] }; }
    };
  };
}
