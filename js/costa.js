// Miraflores from the drawings: curved flats by the sea, brick blocks and glass hotels over cafes and
// lobbies, old houses and beach houses. Same terms as barrios.js.
if (G.level.id === 'miraflores') {
  const { rand, pick, rnd } = G;
  const SIDES = { curva: ['#dcdad2'], ladrillo: ['#b5654a', '#b39468', '#7c8b87'], hotel: ['#cfd6d2', '#c3ccd4'], cafe: ['#cfc4ae'], entrada: ['#a06a44'], casona: ['#d9c180', '#82a8bd', '#c88f7a', '#8fb297'], playa: ['#cbc9c2'] }, STAND = { curva: 0, ladrillo: 1, hotel: 2, cafe: 10, entrada: 8, casona: 13, playa: 12 };
  const builders = {}; for (const k in SIDES) SIDES[k].forEach((q, i) => { const B = builders[k + i] = new G.Builder(G.front(`miraflores-${k}-${i}`, STAND[k], k === 'playa' ? { alphaTest: .5 } : {}), 0); B.cool = true; B.gain = { curva: .6, playa: .58, cafe: .5, hotel: .6, casona: .6 }[k] || .72; }); // the midday sun is strong, and would bleach the drawings
  const any = k => Math.floor(rnd() * SIDES[k].length);
  // names over the cafe (left) and the ice cream shop (right)
  const NAMES = [['Café Gaviota', '#7a3b22'], ['Helados Lucumita', '#c2307a'], ['Café Siete Gatos', '#1f5f6e'], ['Heladería Olita', '#1f7f9e'], ['Café El Parapente', '#8a2f2f'], ['Helados Don Cono', '#a8432b'], ['Café Malecón', '#2f5a3c'], ['Chirimoya Loca', '#5b3a8a']], c = G.canvas(1024, 512), x = c.getContext('2d');
  NAMES.forEach(([t, k], i) => { let n = 74; x.fillStyle = k; x.textAlign = 'center'; x.textBaseline = 'middle'; do x.font = `italic 700 ${n}px Georgia,"Times New Roman",serif`; while (x.measureText(t).width > 490 && (n -= 2) > 20); x.fillText(t, i % 2 * 512 + 256, (i >> 1) * 128 + 64); });
  const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8; const words = new G.Builder(new THREE.MeshLambertMaterial({ map: tx, vertexColors: true, transparent: true, alphaTest: .25 }), 0); let turn = 0;

  G.barrio = ({ P, panel, wallq, up }) => {
    const show = (k, i, x, y, z, nx, nz, w, h, flip = rnd() < .5) => panel(builders[k + i], x, y, z, nx, nz, w, h, flip ? [1, 0, 0, 1] : [0, 0, 1, 1]);
    return { build(scene) { for (const k in builders) builders[k].build(scene, false); words.build(scene, false, false); }, plant() {},
      casa(l) {
        const { p, q, r, s, nx, nz, w, x, z, cx, cz } = l, k = rnd() < .62 ? 'casona' : 'playa', i = any(k), h = Math.max(6.8, Math.min(9, w * (k === 'casona' ? .53 : .46))) * rand(.97, 1.05), H = h * (k === 'casona' ? 1 : .8), side = SIDES[k][i], ry = -Math.atan2(nx, -nz);
        show(k, i, x, .1, z, nx, nz, w - .04, h); for (const [a, c] of [[p, r], [q, s], [r, s]]) wallq(a, c, 0, H + .1, side, a[0] - cx, a[1] - cz); up(P, [p[0], H + .1, p[1]], [q[0], H + .1, q[1]], [s[0], H + .1, s[1]], [r[0], H + .1, r[1]], '#b3aca0');
        if (k === 'casona') { P.add('box', x - nx * .1, h + .2, z - nz * .1, w, .3, .5, '#f4efe2', ry); if (rnd() < .5) P.add('cyl', cx, h + .9, cz, 1.4, 1.5, 1.4, '#3f6a94'); } else if (rnd() < .6) { P.add('box', cx, H + 1.2, cz, w * .4, .12, 3, '#9c6a40', ry); for (const u of [-1, 1]) P.add('box', cx - nz * u * w * .18, H + .65, cz + nx * u * w * .18, .14, 1.1, 2.8, '#8a5a34', ry); } // a pergola on the roof
        return { h: H + .1, type: k, side }; },
      tower(l, N) {
        const { nx, nz, w, x, z } = l, sea = x < -120, t = rnd(), k = t < (sea ? .68 : .25) ? 'curva' : t < (sea ? .84 : .68) ? 'ladrillo' : 'hotel', i = any(k), flip = rnd() < .5, base = rnd() < (sea ? .35 : .55) ? 'cafe' : 'entrada'; show(base, 0, x, .1, z, nx, nz, w - .04, 4.5, base === 'cafe' ? false : undefined);
        if (base === 'cafe') { const n = turn++ % 4; for (const s of [0, 1]) { const W = Math.min(w * .36, 3.6), o = (s ? .235 : -.225) * w, a = s / 2, b = 1 - (n + 1) / 4; panel(words, x - nz * o + nx * .03, 3.82 - W / 8, z + nx * o + nz * .03, nx, nz, W, W / 4, [a + .002, b + .004, a + .498, b + .246]); } }
        for (let j = 0; j < N; j++) show(k, i, x, 4.6 + j * 13, z, nx, nz, w - .04, 13, flip); return { h: 4.6 + N * 13, type: base, side: SIDES[k][i] }; }
    };
  };
}
