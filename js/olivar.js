// San Isidro from the drawings: glass and terraced towers over lobbies and boutiques, and its mansions.
// Same terms as barrios.js.
if (G.level.id === 'sanisidro') {
  const { rand, pick, rnd } = G, hyp = Math.hypot;
  const SIDES = { vidrio: ['#4a5d74', '#45605c', '#6a5c50'], terraza: ['#cfc9bd', '#c0a78a'], lobby: ['#cfc8bd'], boutiques: ['#8f8678'], tudor: ['#8a4a3c'], clasica: ['#d6d4ce', '#cdb994', '#c6a091'], moderna: ['#d4d0c8', '#b5a48c'] }, STAND = { vidrio: 0, terraza: 3, lobby: 6, boutiques: 7, tudor: 10, clasica: 11, moderna: 12 };
  const builders = {}; for (const k in SIDES) SIDES[k].forEach((q, i) => { const B = builders[k + i] = new G.Builder(G.front(`sanisidro-${k}-${i}`, STAND[k], { glow: `sanisidro-${k}-0-luz`, lift: k === 'vidrio' ? .8 : k === 'tudor' || k === 'boutiques' ? .5 : .1, ...(k === 'clasica' || k === 'moderna' ? { alphaTest: .5 } : {}) }), 0); B.cool = true; if ('terraza lobby clasica moderna'.includes(k)) B.gain = .72; }); // white stone at dusk is not white
  const any = k => Math.floor(rnd() * SIDES[k].length);
  // names in gold for the boutiques
  const NAMES = ['ALPACA REAL', 'JOYAS DEL INCA', 'CASA OLIVAR', 'PERFUMERÍA LUNA', 'ZAPATERÍA REGIA', 'RELOJERÍA SUIZO', 'MODA CAMINO', 'SOMBREROS PANIZO'], c = G.canvas(1024, 512), x = c.getContext('2d');
  NAMES.forEach((t, i) => { let n = 62; x.fillStyle = '#e9c46c'; x.textAlign = 'center'; x.textBaseline = 'middle'; do x.font = `700 ${n}px Georgia,"Times New Roman",serif`; while (x.measureText(t).width > 480 && (n -= 2) > 20); x.fillText(t, i % 2 * 512 + 256, (i >> 1) * 128 + 66); });
  const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8; const gold = new G.Builder(new THREE.MeshBasicMaterial({ map: tx, vertexColors: true, transparent: true, alphaTest: .2 }), 0); let turn = 0;

  G.barrio = ({ P, panel, wallq, up }) => {
    const show = (k, i, x, y, z, nx, nz, w, h, flip = rnd() < .5) => panel(builders[k + i], x, y, z, nx, nz, w, h, flip ? [1, 0, 0, 1] : [0, 0, 1, 1]);
    return { build(scene) { for (const k in builders) builders[k].build(scene, false); gold.build(scene, false, false); }, plant() {},
      casa(l) {
        const { p, q, r, s, nx, nz, w, x, z, cx, cz } = l, t = rnd(), k = t < .3 ? 'tudor' : t < .68 ? 'clasica' : 'moderna', i = any(k), h = k === 'moderna' ? Math.max(6.6, w * .45) : Math.max(7.6, Math.min(9.4, w * .54)), side = SIDES[k][i], H = h * (k === 'tudor' ? 1 : k === 'clasica' ? .92 : .84), ry = -Math.atan2(nx, -nz);
        show(k, i, x, .1, z, nx, nz, w - .04, h); for (const [a, c] of [[p, r], [q, s], [r, s]]) wallq(a, c, 0, H, side, a[0] - cx, a[1] - cz); up(P, [p[0], H, p[1]], [q[0], H, q[1]], [s[0], H, s[1]], [r[0], H, r[1]], '#9a938a');
        if (k === 'tudor') { // a steep tiled roof, and a chimney
          const C = '#6e4a3c', b = [(p[0] + r[0]) / 2, h + 2.6, (p[1] + r[1]) / 2], d = [(q[0] + s[0]) / 2, h + 2.6, (q[1] + s[1]) / 2], a3 = a => [a[0], h + .08, a[1]], e = .5; const P1 = [p[0] + nx * .1, h + .08, p[1] + nz * .1], Q1 = [q[0] + nx * .1, h + .08, q[1] + nz * .1]; up(P, P1, Q1, d, b, C); up(P, b, d, a3(s), a3(r), C); for (const [u, v, m] of [[p, r, b], [q, s, d]]) { P.quad(a3(u), a3(v), m, m, '#e6e0d2'); P.quad(a3(v), a3(u), m, m, '#e6e0d2'); }
          const o = w * (rnd() < .5 ? .28 : -.28); P.add('box', cx - nz * o, h + 2.2, cz + nx * o, 1, 3.2, .8, '#8a4a3c', ry); P.add('box', cx - nz * o, h + 3.9, cz + nx * o, 1.2, .2, 1, '#d8d0c0', ry); }
        return { h: H, type: k, side }; },
      tower(l, N) {
        const k = rnd() < .58 ? 'vidrio' : 'terraza', i = any(k), flip = rnd() < .5, base = rnd() < .5 ? 'lobby' : 'boutiques', { nx, nz, w } = l; show(base, 0, l.x, .1, l.z, nx, nz, w - .04, 4.5);
        if (base === 'boutiques') for (const o of [-.31, 0, .31]) { const n = turn++ * 3 % 8, W = Math.min(w * .25, 2.9), a = n % 2 / 2, b = 1 - ((n >> 1) + 1) / 4; panel(gold, l.x - nz * o * w + nx * .03, 3.82 - W / 8, l.z + nx * o * w + nz * .03, nx, nz, W, W / 4, [a + .002, b + .004, a + .498, b + .246]); }
        for (let j = 0; j < N; j++) show(k, i, l.x, 4.6 + j * 13, l.z, nx, nz, w - .04, 13, j % 2 ? !flip : flip); return { h: 4.6 + N * 13, type: base, side: SIDES[k][i] }; }
    };
  };
}
