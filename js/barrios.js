// Three kinds of street in one district: homes built one floor at a time as money allows, tiled family
// houses, and villas behind garden walls. A district asks for them with plan.wealth (see surco.js).
if (G.level.id === 'surco') {
  const { rand, pick, rnd, lerp } = G, hyp = Math.hypot;
  // names of the sections inside the market
  const c = G.canvas(2048, 256), x = c.getContext('2d');
  [['FRUTAS', '#e07a1c'], ['VERDURAS', '#3f8f3a'], ['CARNES', '#b3141f'], ['PESCADOS', '#1f6a94'], ['FLORES', '#c2307a'], ['COMEDOR', '#8a4a1c'], ['ABARROTES', '#6a4fa0'], ['POLLOS', '#d39a14']].forEach(([t, k], i) => {
    const a = i % 4 * 512, b = (i >> 2) * 128; let n = 78; x.fillStyle = k; x.fillRect(a, b, 512, 128); x.fillStyle = '#fff3d0'; x.fillRect(a + 12, b + 12, 488, 104); x.fillStyle = k; x.fillRect(a + 20, b + 20, 472, 88);
    x.fillStyle = '#fff3d0'; x.textAlign = 'center'; x.textBaseline = 'middle'; do x.font = `900 ${n}px "Arial Black",Impact,sans-serif`; while (x.measureText(t).width > 430 && (n -= 2) > 10); x.fillText(t, a + 256, b + 68); });
  const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
  G.sectionUV = i => [i % 4 / 4 + .001, 1 - ((i >> 2) + 1) / 2 + .004, (i % 4 + 1) / 4 - .001, 1 - (i >> 2) / 2 - .004];

  // the drawn fronts: side wall colours for each, and the painted front that stands in while they load
  const SIDES = { dos: ['#b06040', '#b06040', '#b06040'], tres: ['#b06040', '#b06040', '#b06040'], casa: ['#dccfae', '#a9bb9f', '#d19d78'], villa: ['#e9e6de', '#c9b28c'], muro: ['#e9e6de', '#c9b28c'], torre: ['#c9b496', '#b87d5e'], base: ['#8d8a82'] }, STAND = { dos: 9, tres: 9, casa: 8, villa: 12, muro: 9, torre: 0, base: 4 };
  const builders = {}; for (const k in SIDES) SIDES[k].forEach((q, i) => { builders[k + i] = new G.Builder(G.front(`surco-${k}-${i}`, STAND[k], k === 'casa' || k === 'muro' ? { alphaTest: .5 } : {}), 0); });

  G.barrio = ({ P, panel, wallq, up }) => {
    const Q = new G.Builder(new THREE.MeshLambertMaterial({ vertexColors: true, map: tx })), later = [], mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    // put a front on a wall, as drawn or mirrored; part = how much of it to use, from the ground up
    const show = (k, i, x, y, z, nx, nz, w, h, flip = rnd() < .5, part = 1) => panel(builders[k + i], x, y, z, nx, nz, w, h, flip ? [1, 0, 0, part] : [0, 0, 1, part]);
    const any = k => Math.floor(rnd() * SIDES[k].length);
    const shell = (a, b, { r, s, cx, cz }, h, side, y = 0) => { wallq(a, r, y, h, side, a[0] - cx, a[1] - cz); wallq(b, s, y, h, side, b[0] - cx, b[1] - cz); wallq(r, s, y, h, side, r[0] - cx, r[1] - cz); up(P, [a[0], h, a[1]], [b[0], h, b[1]], [s[0], h, s[1]], [r[0], h, r[1]], '#a8a198'); };
    return { Q, build(scene) { Q.build(scene); for (const k in builders) builders[k].build(scene, false); },
      // p, q: the two front corners; r, s: the two at the back. Each returns what the street needs to know of it
      modest(l) {
        const { p, q, r, s, nx, nz, w } = l, t = rnd(), type = t < .16 ? 'uno' : t < .58 ? 'dos' : 'tres', i = any(type === 'uno' ? 'dos' : type), h = type === 'uno' ? 2.95 : type === 'dos' ? rand(6.2, 6.7) : rand(8.5, 9.2), ry = -Math.atan2(nx, -nz);
        show(type === 'uno' ? 'dos' : type, i, l.x, .1, l.z, nx, nz, w - .04, h, undefined, type === 'uno' ? .416 : 1); shell(p, q, l, h + .1, SIDES.dos[0]); P.add('box', l.x - nx * .1, h + .12, l.z - nz * .1, w, .14, .3, '#a9a49b', ry);
        // the roof: waiting for the next floor, and meanwhile for the washing and the water tank
        const on = (u, v) => mix(mix(p, q, u), mix(r, s, u), v), H = h + .1; if (rnd() < .7) for (const [u, v] of [[.02, .03], [.5, .03], [.98, .03], [.02, .8], [.98, .8]]) later.push(D => { const [X, Z] = on(u, v), t = rnd() < .5 ? rand(.6, 1.4) : .2; D.add('box', X, H + t / 2, Z, .28, t, .28, '#a9a49b', ry); for (const k of [-.07, .07]) D.add('box', X + k, H + t + .45, Z + k, .03, .95, .03, '#8a4326', 0, rand(-.1, .1), rand(-.1, .1)); });
        if (rnd() < .6) { const [X, Z] = on(rand(.25, .75), .5); P.add('box', X, H + .4, Z, 1.1, .8, 1.1, '#b5532e', ry); P.add('cyl', X, H + 1.4, Z, 1.15, 1.25, 1.15, pick(['#23262a', '#3f6a94', '#23262a'])); }
        if (rnd() < .45) later.push(D => { const A = on(.15, .25), B = on(.85, .25); for (const e of [A, B]) D.add('box', e[0], H + .9, e[1], .06, 1.8, .06, '#7a6a58'); for (let k = 1; k < 7; k++) { const [X, Z] = mix(A, B, k / 7); D.add('box', X, H + 1.3, Z, .7, rand(.5, .9), .03, pick(['#f4f0e6', '#d3202c', '#2f5f9e', '#f7b52c', '#7fae3a', '#e78fb0']), ry); } });
        else if (rnd() < .5) { const [X, Z] = on(.5, .55); P.add('box', X, H + 1.1, Z, w * .6, 2.2, 3, pick(['#b98a52', '#9c7a4c', '#b5532e']), ry); P.add('box', X, H + 2.3, Z, w * .68, .1, 3.6, pick(['#8f9a9e', '#a87a5a']), ry, .07); }
        return { h, type, side: SIDES.dos[0] }; },
      // the parapet is part of the drawing, so the house behind it stops a little lower
      casa(l) { const i = any('casa'), h = l.w * .485 * rand(.96, 1.05), H = h * .86; show('casa', i, l.x, .1, l.z, l.nx, l.nz, l.w - .04, h); shell(l.p, l.q, l, H, SIDES.casa[i]); return { h: H, type: 'casa', side: SIDES.casa[i] }; },
      villa(l) {
        const { p, q, r, s, nx, nz, w } = l, dep = hyp(p[0] - r[0], p[1] - r[1]), t = Math.min(.42, 5 / dep), a = mix(p, r, t), b = mix(q, s, t), ry = -Math.atan2(nx, -nz), i = any('villa'), WH = 2.75, low = WH * .87, side = SIDES.villa[i];
        show('muro', i, l.x, .1, l.z, nx, nz, w - .04, WH); P.add('box', l.x - nx * .17, .1 + low / 2, l.z - nz * .17, w - .05, low, .3, side, ry);
        wallq(p, a, 0, low, side, p[0] - l.cx, p[1] - l.cz); wallq(q, b, 0, low, side, q[0] - l.cx, q[1] - l.cz); up(P, [p[0], .2, p[1]], [q[0], .2, q[1]], [b[0], .2, b[1]], [a[0], .2, a[1]], '#86a860');
        const W = hyp(b[0] - a[0], b[1] - a[1]), h = Math.max(7, W * .43), X = (a[0] + b[0]) / 2, Z = (a[1] + b[1]) / 2; show('villa', i, X, .12, Z, nx, nz, W - .04, h); shell(a, b, l, h + .12, side);
        const at = (u, v) => mix(mix(p, q, u), mix(a, b, u), v), red = rnd() < .4;
        later.push((D, blob, GR, JAC) => { // hedge and trees over the wall, and the electric fence on top of it
          for (let k = 0; k < w / 1.5; k++) { const [X, Z] = at((k + .5) / (w / 1.5), .3); P.add('ball', X, rand(2.35, 2.85), Z, 1.7, 1.4, 1.4, red && k % 3 ? pick(['#d61f7c', '#e23a92']) : pick(GR)); }
          if (rnd() < .75) { const [X, Z] = at(rand(.2, .8), .55), H = rand(1, 1.35); P.add('cyl', X, 2 * H, Z, .3, 4 * H, .3, '#6b5440'); blob(X, 5 * H, Z, 7, 1.5 * H, 2.1 * H, rnd() < .35 ? JAC : GR); }
          for (let y = 0; y < 3; y++) D.add('box', l.x - nx * .1, 2.95 + y * .2, l.z - nz * .1, w, .02, .02, '#d5d8d8', ry); for (let k = 0; k <= 4; k++) { const [X, Z] = at(k / 4, .03); D.add('box', X, 3, Z, .04, .9, .04, '#c9ccca', ry); } });
        return { h: 2.9, type: 'villa', side }; },
      tower(l, N) { const i = any('torre'), flip = rnd() < .5; show('base', 0, l.x, .1, l.z, l.nx, l.nz, l.w - .04, 4.5, flip); for (let j = 0; j < N; j++) show('torre', i, l.x, 4.6 + j * 13, l.z, l.nx, l.nz, l.w - .04, 13, flip); return { h: 4.6 + N * 13, type: 'torre', side: SIDES.torre[i] }; },
      plant(D, blob, GR, JAC) { for (const f of later) f(D, blob, GR, JAC); later.length = 0; } };
  };
}
