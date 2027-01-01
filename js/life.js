// Traffic, pedestrians and things you can knock over.
{
  const { rand, pick, rnd, clamp, lerp, col } = G, D = new THREE.Object3D(), O = new THREE.Vector3();
  const mk = f => { const b = new G.Builder(null, 0); b.auto = true; f(b); return b.single(); };
  const wheels = (b, w, zs, r = .33) => { for (const x of [-w, w]) for (const z of zs) { b.add('wheel', x, r, z, .22, r * 2, r * 2, '#17171a'); b.add('wheel', x * 1.03, r, z, .2, r * 1.15, r * 1.15, '#b9bdc2'); } };
  const RIDER = { top: '#26303a', skin: '#a86f4c', low: '#2b3a55', hair: '#17110f' }, sit = (b, y, z, t = 'man', p = RIDER) => G.body((k, x, oy, oz, w, h, d, q, l, rx = 0, rz = 0) => b.add(k, x, y + oy, z + oz, w, h, d, p[q] || q, 0, rx, rz), t, true);
  const TYPES = [
    { n: 'car', l: 3.9, w: 1.7, vmax: 10.5, c: G.CARCOL, count: 20, f: b => G.carShape(b, 0, 0, 0, '#ffffff') },
    { n: 'taxi', l: 3.9, w: 1.7, vmax: 12, c: ['#f2c21e', '#f2c21e', '#ffffff'], count: 11, f: b => { G.carShape(b, 0, 0, 0, '#ffffff'); b.add('box', 0, 1.55, .2, .7, .22, .3, '#fff6cf'); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) b.add('box', s * .85, .66 + (i % 2) * .1, -1.4 + i * .4, .02, .1, .4, '#111111'); } },
    { n: 'combi', l: 5, w: 1.9, vmax: 11.5, c: ['#ffffff', '#f4ead2', '#dfeef2'], count: 11, f: b => { b.add('box', 0, 1.2, 0, 1.85, 1.6, 4.9, '#ffffff'); b.add('box', 0, 1.6, 0, 1.88, .55, 4.1, '#1c2830'); b.add('box', 0, 1.6, -2.42, 1.6, .6, .1, '#1c2830'); b.add('box', 0, .95, 0, 1.9, .16, 4.92, '#d3201c'); b.add('box', 0, .75, 0, 1.9, .12, 4.92, '#1f7a5a'); b.add('box', 0, 2.1, .4, 1.4, .14, 3, '#999999'); for (const x of [-.65, .65]) { b.add('box', x, .7, -2.47, .32, .24, .06, '#fff6cf'); b.add('box', x, .8, 2.47, .25, .3, .06, '#d3201c'); } for (const s of [-1, 1]) { for (let i = -2; i < 3; i++) b.add('box', s * .945, 1.6, i * .82 + .05, .02, .56, .07, '#ffffff'); b.add('box', s * 1.05, 1.5, -2.25, .16, .26, .1, '#1c1c20'); b.add('box', s * .95, 1.15, -.5, .015, 1.4, .02, '#55585c'); } b.add('box', 0, .5, -2.5, 1.8, .2, .12, '#33343a'); b.add('box', 0, .5, 2.5, 1.8, .2, .12, '#33343a'); b.add('box', 0, 1.96, -2.46, 1.3, .16, .05, '#f7b52c'); b.add('box', -.5, 2.28, .2, .8, .24, .7, '#8a5a34'); b.add('box', .35, 2.26, .9, .6, .2, .6, '#2f5f9e'); wheels(b, .84, [-1.6, 1.6]); } },
    { n: 'mototaxi', l: 2.7, w: 1.3, vmax: 8, c: ['#d3201c', '#2f5f9e', '#1f8a5a', '#f2b01e'], count: 9, f: b => { b.add('box', 0, .7, .4, 1.25, .5, 1.5, '#ffffff'); b.add('box', 0, 1.75, .1, 1.35, .1, 2, '#ffffff'); b.add('box', 0, 1.25, 1.1, 1.2, .8, .08, '#ffffff'); for (const x of [-.6, .6]) { b.add('box', x, 1.3, -.8, .06, .9, .06, '#333333'); b.add('box', x, 1.3, .3, .06, .9, .06, '#333333'); } b.add('box', 0, .6, -.9, .35, .5, .7, '#ffffff'); sit(b, .22, -.25); b.add('trap', 0, 1.35, -.85, 1.05, .7, .05, '#55707c'); b.add('box', 0, 1.02, -1.0, .75, .05, .05, '#222222'); b.add('orb', 0, .92, -1.25, .2, .2, .14, '#fff6d6'); b.add('box', 0, 1.86, .1, 1.2, .1, 1.8, '#26262a'); for (let i = 0; i < 6; i++) b.add('pyr', -.55 + i * .22, 1.66, -.9, .18, .14, .03, i % 2 ? '#f7b52c' : '#d3202c', 0, Math.PI); b.add('box', 0, .95, 1.15, .9, .16, .05, '#fff0c0'); wheels(b, .55, [.8], .26); b.add('wheel', 0, .26, -1.15, .12, .52, .52, '#17171a'); } },
    { n: 'moto', l: 1.9, w: .7, vmax: 13, c: ['#1f7a7a', '#5b2a6e', '#2f5f9e', '#d8a52c', '#33363d'], count: 12, f: b => { for (const z of [-.68, .66]) { b.add('wheel', 0, .3, z, .11, .6, .6, '#17171a'); b.add('wheel', 0, .3, z, .12, .34, .34, '#b9bdc2'); b.add('trap', 0, .6, z, .15, .08, .5, '#ffffff'); } b.add('box', 0, .42, 0, .28, .32, .5, '#4a4c50'); b.add('orb', 0, .78, -.24, .3, .3, .62, '#ffffff'); b.add('orb', 0, .8, .26, .28, .13, .8, '#1d1d20'); b.add('cap', .16, .33, .4, .1, .75, .1, '#b9bdc2', 0, 1.5); for (const s of [-1, 1]) { b.add('cap', s * .08, .62, -.62, .05, .75, .05, '#b9bdc2', 0, -.3); b.add('cap', s * .2, 1.02, -.5, .035, .42, .035, '#33343a', 0, 0, 1.4); b.add('orb', s * .36, 1.22, -.52, .13, .09, .03, '#33343a'); } b.add('orb', 0, .9, -.68, .2, .2, .16, '#fff6d6'); b.add('orb', 0, .72, .75, .14, .09, .08, '#c8161c');
      G.body((k, x, y, z, w, h, d, q, l, rx = 0, rz = 0) => { const arm = l > 2; if (arm) return; b.add(k, x * (l ? 1.5 : 1), y + .38 + (l && y < .4 ? .05 : 0), z + .22 + (l ? .06 : 0), w, h, d, RIDER[q] || q, 0, rx, rz); }, 'man', true); for (const s of [-1, 1]) { b.add('cap', s * .27, 1.24, -.02, .12, .5, .12, '#26303a', 0, .9); b.add('cap', s * .28, 1.09, -.31, .09, .32, .09, '#26303a', 0, 1.35); b.add('orb', s * .28, 1.05, -.48, .1, .1, .12, '#17181b'); } b.add('orb', 0, 1.63, .2, .32, .33, .34, '#ffffff'); b.add('orb', 0, 1.62, .08, .25, .15, .14, '#1c2830'); if (1) { b.add('box', 0, 1.13, .68, .48, .5, .46, '#ffffff'); b.add('box', 0, 1.4, .68, .5, .05, .48, '#1d1d20'); b.add('box', 0, 1.12, .915, .3, .2, .01, '#f4e3c1'); } } },
    { n: 'bus', l: 10.5, w: 2.4, vmax: 10, c: ['#e9e4da', '#c9d8dc'], count: 5, f: b => { b.add('box', 0, 1.65, 0, 2.4, 2.5, 10.4, '#ffffff'); b.add('box', 0, 2.05, .1, 2.43, .9, 9.6, '#1c2830'); b.add('box', 0, 1.9, -5.2, 2.1, 1.4, .08, '#1c2830'); b.add('box', 0, 1.2, 0, 2.44, .28, 10.42, '#7a2f8a'); b.add('box', 0, 2.72, -5.22, 1.6, .22, .06, '#f7b52c'); for (const x of [-.9, .9]) { b.add('box', x, .75, -5.23, .35, .25, .06, '#fff6cf'); b.add('box', x, .8, 5.23, .3, .35, .06, '#d3201c'); } wheels(b, 1.1, [-3.4, 3.2], .45); } }
  ];
  // the Chaski 110 and its rider as on the start picture; what is white here takes the player's colour
  const chaski = b => {
    const K = '#1d1f24', E = '#3a3e45', S = '#aab0b6', SK = '#b98158', INK = '#33454c', T = '#17181c', J = '#2c3546';
    for (const [z, w] of [[-.74, .15], [.68, .17]]) { b.add('wheel', 0, .33, z, w, .66, .66, '#141416'); b.add('wheel', 0, .33, z, w + .01, .42, .42, E); b.add('wheel', 0, .33, z, w + .02, .15, .15, S); for (let i = 0; i < 5; i++) b.add('box', 0, .33, z, w + .015, .4, .035, K, 0, i * .628); }
    b.add('trap', 0, .69, -.76, .2, .07, .5, K, 0, -.12); b.add('trap', 0, .7, .78, .2, .06, .42, K, 0, .2); // mudguards
    for (const s of [-1, 1]) { b.add('cap', s * .1, .62, -.64, .055, .74, .055, K, 0, -.3); b.add('cap', s * .1, .5, -.68, .07, .3, .07, S, 0, -.3); b.add('cyl', s * .13, .62, .56, .09, .34, .09, '#ffffff', 0, .35); b.add('cap', s * .13, .33, .32, .06, .7, .06, K, 0, 1.45); }
    b.add('box', 0, .46, -.04, .3, .36, .5, E); b.add('box', .155, .5, -.06, .02, .26, .34, S); b.add('box', -.155, .5, -.06, .02, .26, .34, S); b.add('box', 0, .26, .02, .24, .08, .7, K); b.add('orb', .16, .36, .42, .12, .26, .44, S); b.add('cap', .19, .42, .62, .1, .62, .1, S, 0, 1.4); // engine, belly, case, exhaust
    b.add('orb', 0, .82, -.2, .36, .34, .66, '#ffffff'); b.add('trap', 0, .74, -.2, .38, .2, .56, '#ffffff'); b.add('box', 0, .67, .02, .37, .08, .4, S); for (const s of [-1, 1]) b.add('box', s * .182, .84, -.22, .01, .05, .24, '#fff1e6'); // tank
    b.add('trap', 0, .84, .34, .3, .12, .78, K); b.add('trap', 0, .74, .56, .26, .16, .5, '#ffffff'); b.add('box', 0, .76, .92, .16, .08, .1, '#c8161c'); b.add('box', 0, .56, .98, .16, .12, .02, '#f4f1e8'); // seat, tail, lamp, plate
    b.add('orb', 0, .95, -.62, .34, .36, .24, '#ffffff'); b.add('orb', 0, .95, -.71, .23, .28, .13, '#fff6d6'); b.add('trap', 0, 1.13, -.58, .26, .1, .2, K); for (const s of [-1, 1]) { b.add('orb', s * .2, .9, -.62, .1, .07, .07, '#f0a030'); b.add('orb', s * .17, .76, .9, .09, .06, .06, '#f0a030'); } // round headlight and indicators
    b.add('cap', 0, 1.1, -.46, .035, .74, .035, S, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { b.add('cap', s * .33, 1.1, -.46, .06, .2, .06, '#111', 0, 0, Math.PI / 2); b.add('cap', s * .27, 1.24, -.5, .02, .3, .02, K, 0, 0, -s * .35); b.add('orb', s * .34, 1.39, -.51, .17, .1, .03, K); }
    for (const s of [-1, 1]) { b.add('box', s * .2, .93, .74, .03, .03, .66, S); b.add('cap', s * .14, .84, .1, .17, .52, .18, J, 0, 1.25, 0); b.add('cap', s * .19, .56, -.02, .13, .5, .14, J, 0, -.35); b.add('orb', s * .19, .32, -.1, .11, .12, .28, '#5a5048'); b.add('box', s * .19, .27, -.1, .1, .03, .27, '#e8e2d6'); } // rack, jeans, trainers
    b.add('orb', 0, .98, .24, .38, .3, .3, J); b.add('trunk', 0, 1.22, .18, .44, .5, .27, T, Math.PI, .12); b.add('cap', 0, 1.42, .14, .16, .48, .2, T, 0, 0, Math.PI / 2); b.add('cyl', 0, 1.5, .13, .12, .12, .12, SK);
    for (const s of [-1, 1]) { b.add('cap', s * .27, 1.32, .06, .15, .3, .16, T, 0, .75); b.add('cap', s * .3, 1.2, -.08, .1, .34, .11, SK, 0, .85); b.add('cap', s * .32, 1.13, -.3, .09, .36, .1, SK, 0, 1.4); b.add('orb', s * .33, 1.11, -.46, .1, .1, .12, SK); for (let i = 0; i < 6; i++) b.add('orb', s * (.3 + (i % 2) * .055), 1.23 - i * .02, -.05 - i * .055, .06, .055, .07, i % 3 ? INK : '#a3342c'); } // tattooed arms
    b.add('orb', 0, 1.68, .1, .33, .36, .37, K); b.add('orb', 0, 1.585, .0, .25, .17, .24, E); b.add('orb', 0, 1.7, -.03, .27, .15, .17, '#8b9aa8'); b.add('box', 0, 1.77, -.01, .28, .03, .22, '#4a4f57', 0, .2); // helmet
    b.add('box', 0, 1.25, .78, .67, .62, .57, '#ffffff'); b.add('box', 0, 1.59, .78, .7, .1, .6, '#ffffff'); b.add('box', 0, 1.52, .78, .705, .035, .605, '#e8ecee'); b.add('box', 0, .95, .78, .69, .05, .59, K); for (const s of [-.2, .2]) { b.add('box', s, 1.645, .78, .06, .02, .6, K); b.add('box', s, 1.05, 1.07, .06, .16, .012, K); b.add('box', s, 1.52, 1.085, .06, .2, .012, K); } // delivery box
  };
  const W = { v: [], peds: [], junk: [] }; G.life = W;
  for (const t of TYPES) { t.count = G.level.traffic[t.n] ?? t.count; t.vmax *= G.level.pace; }
  const lane = e => e.lane ?? (e.one ? 0 : Math.min(e.w / 4 + .1, 3.6));
  const pos = v => {
    if (v.turn) { const t = v.turn, u = clamp(v.s / t.len, 0, 1), i = 1 - u; v.x = i * i * t.a[0] + 2 * i * u * t.b[0] + u * u * t.c[0]; v.z = i * i * t.a[1] + 2 * i * u * t.b[1] + u * u * t.c[1]; v.h = Math.atan2(i * (t.b[0] - t.a[0]) + u * (t.c[0] - t.b[0]), -(i * (t.b[1] - t.a[1]) + u * (t.c[1] - t.b[1]))); return; }
    const q = at(v.e, v.d, v.s); v.x = q[0]; v.z = q[1]; v.h = Math.atan2(v.e.dx * v.d, -v.e.dz * v.d);
  };
  const at = (e, d, s) => { const A = G.nodes[d > 0 ? e.a : e.b], dx = e.dx * d, dz = e.dz * d, o = lane(e); return [A.x + dx * s - dz * o, A.z + dz * s + dx * o]; };
  const inset = (n, e) => e.ins ? e.ins[n.id === e.a ? 0 : 1] + (n.through || e.ring ? .5 : 2.2) : n.w / 2 + 2.5, way = e => e.one ? 1 : rnd() < .5 ? 1 : -1;
  // where two lanes cross, for turning smoothly between streets at any angle
  const corner = (a, c, dx, dz, ex, ez) => { const cr = dx * ez - dz * ex, mid = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; if (Math.abs(cr) < .15) return mid; const u = ((c[0] - a[0]) * ez - (c[1] - a[1]) * ex) / cr, v = ((c[0] - a[0]) * dz - (c[1] - a[1]) * dx) / cr; return u > 0 && v < 0 && u < 40 ? [a[0] + dx * u, a[1] + dz * u] : mid; };

  G.initLife = scene => {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }); mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <color_vertex>', 'vColor=color*mix(vec3(1.),instanceColor,step(.5,uv.x));'); }; // only painted panels take the car's colour
    const roads = G.edges.filter(e => !e.ped && !e.ring), town = roads.filter(e => !e.ramp && !e.ravine);
    const inst = (g, n) => { const m = new THREE.InstancedMesh(g, mat, n); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; };
    for (const t of TYPES) if (t.count) {
      const g = mk(t.f); t.mesh = inst(g, t.count);
      for (let i = 0; i < t.count; i++) {
        let e, s, d, n = 0; do { e = t.n === 'bus' ? pick(roads.filter(e => e.w > 13)) : pick(roads); d = rnd() < .5 ? 1 : -1; s = rand(20, e.len - 20); } while (n++ < 60 && (Math.hypot(e.dx * s + G.nodes[e.a].x - G.level.start[0], e.dz * s + G.nodes[e.a].z - G.level.start[1]) < (G.level.id === 'barranco' ? 0 : 16)) || n < 60 && W.v.some(v => v.e === e && v.d === d && Math.abs(v.s - s) < 16));
        const v = { t, i, e, d, s, v: 6, turn: null, jolt: 0, wait: 0, honk: 0 }; pos(v); W.v.push(v); t.mesh.setColorAt(i, col(pick(t.c)));
      }
    }
    // friends in the same race: a delivery bike each, in their own colour
    { const m = inst(mk(chaski), 4), y0 = 1.13, y1 = 1.41; // the box carries the title on its back and both sides
      const g = new THREE.BufferGeometry(), P = [], U = [], N = [], quad = (a, b, c, d, n) => { for (const [p, u] of [[a, [0, 0]], [b, [1, 0]], [c, [1, 1]], [a, [0, 0]], [c, [1, 1]], [d, [0, 1]]]) { P.push(...p); U.push(...u); N.push(...n); } };
      quad([-.3, y0, 1.075], [.3, y0, 1.075], [.3, y1, 1.075], [-.3, y1, 1.075], [0, 0, 1]); quad([.345, y0, 1.06], [.345, y0, .5], [.345, y1, .5], [.345, y1, 1.06], [1, 0, 0]); quad([-.345, y0, .5], [-.345, y0, 1.06], [-.345, y1, 1.06], [-.345, y1, .5], [-1, 0, 0]);
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      const lm = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ transparent: true, alphaTest: .45 }), 4); lm.frustumCulled = false; lm.visible = false; scene.add(lm); let logo = false; if (location.protocol !== 'file:') { const i = new Image(); i.onload = () => { const t = new THREE.Texture(i); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.needsUpdate = true; lm.material.map = t; lm.material.needsUpdate = true; logo = true; }; i.src = G.skin('skins/logo.webp'); }
      G.RIDERCOL.forEach((c, i) => m.setColorAt(i, col(c))); W.friend = (i, p) => { if (p) { m.visible = true; lm.visible = logo; D.position.set(p[0], p[1], p[2]); D.rotation.set(0, -p[3], -p[4] * .5, 'YXZ'); D.scale.setScalar(1.12); } else D.scale.setScalar(0); D.updateMatrix(); m.setMatrixAt(i, D.matrix); lm.setMatrixAt(i, D.matrix); m.instanceMatrix.needsUpdate = lm.instanceMatrix.needsUpdate = true; }; for (let i = 0; i < 4; i++) W.friend(i, null); m.visible = false; }
    for (const w of G.walks) if (w.path) { w.len = 0; w.seg = w.path.map((a, i) => { const b = w.path[(i + 1) % w.path.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = w.len; w.len += l; return { a, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l, l, s }; }); }
    G.crowd.init(scene); G.initSky(scene);
    // who is out walking: suits in San Isidro, families in Surco, a bit of everyone elsewhere
    const CROWD = ['man', 'joven', 'joven', 'hincha', 'abuelo', 'woman', 'woman', 'chica', 'chica', 'senora', 'mama', 'kid', 'nina', 'obrero', 'deportista', ...({ sanisidro: ['oficina', 'oficina', 'oficina', 'ejecutiva', 'ejecutiva', 'ejecutiva', 'deportista'], miraflores: ['deportista', 'deportista', 'oficina', 'ejecutiva', 'chica'], lima: ['oficina', 'man', 'senora', 'mama', 'ejecutiva'], surco: ['kid', 'nina', 'senora', 'mama', 'man'] }[G.level.id] || ['hincha', 'joven', 'chica', 'abuelo'])];
    for (let i = 0; i < 470; i++) { const w = i < 60 ? pick(G.walks.filter(w => w.beach || (w.x1 ?? w.path[0][0]) < -190)) : pick(G.walks), dog = i % 13 === 5, L = w.path ? w.len : 2 * (w.x1 - w.x0 + w.z1 - w.z0), t = dog ? 'dog' : (w.x1 ?? w.path[0][0]) < -190 && rnd() < .28 ? 'surfer' : pick(CROWD); W.peds.push({ t, w, look: dog ? { top: '#ffffff', skin: '#ffffff', low: '#ffffff', hair: '#ffffff' } : G.palette(), s: rnd() * L, v: rand(.8, 1.5) * (rnd() < .5 ? 1 : -1), k: dog ? rand(.85, 1.15) : t === 'kid' || t === 'nina' ? rand(.72, .85) : rand(.93, 1.06), hop: 0, ox: 0, oz: 0 }); }

    // sellers and their customers: pedestrians who stand in one place
    for (const q of G.still || []) W.peds.push({ t: G.kin(q.t, q.x, q.z), w: { path: [[q.x, q.z]], seg: [{ a: [q.x, q.z], dx: Math.sin(q.h), dz: -Math.cos(q.h), l: 1, s: 0 }], len: 1, y: q.y }, look: G.palette(), s: 0, v: 0, k: q.t === 'kid' ? .78 : rand(.95, 1.05), hop: 0, ox: 0, oz: 0 });

    const JT = [['cone', mk(b => { b.add('box', 0, .04, 0, .5, .08, .5, '#e8601c'); b.add('cone', 0, .42, 0, .36, .75, .36, '#e8601c'); b.add('cyl', 0, .4, 0, .24, .12, .24, '#ffffff'); }), 44], ['crate', mk(b => { b.add('box', 0, .3, 0, .7, .55, .5, '#b5803f'); for (let i = 0; i < 6; i++) b.add('ball', (i % 3 - 1) * .2, .62, (i > 2 ? .1 : -.1), .22, .22, .22, i % 2 ? '#e8601c' : '#7fae3a'); }), 40], ['bin', mk(b => { b.add('cyl', 0, .5, 0, .6, 1, .6, '#1f7a5a'); b.add('cyl', 0, 1.02, 0, .66, .08, .66, '#17171a'); }), 30]];
    const plain = new THREE.MeshLambertMaterial({ vertexColors: true }); // no per-instance tint, so it can't share the tinted material
    for (const [n, g, c] of JT) { const m = inst(g, c); m.material = plain; m.instanceColor = null; for (let i = 0; i < c; i++) {
      let x, z; if (n === 'crate' && G.extraJunk?.[i]) [x, z] = G.extraJunk[i]; else if (n === 'cone') { const e = pick(town.filter(e => !e.low && !e.median)), s = rand(20, e.len - 20), A = G.nodes[e.a], o = pick([-1, 1]) * (e.w / 2 - rand(.5, 2.4)); x = A.x + e.dx * s - e.dz * o; z = A.z + e.dz * s + e.dx * o; } else { const w = pick(G.walks.filter(w => !w.beach)); if (w.path) { const q = pick(w.seg), t = rnd() * q.l; x = q.a[0] + q.dx * t; z = q.a[1] + q.dz * t; } else { const a = rnd() < .5; x = a ? rand(w.x0, w.x1) : pick([w.x0, w.x1]); z = a ? pick([w.z0, w.z1]) : rand(w.z0, w.z1); } }
      if (x < G.CLIFF) x = -190; W.junk.push({ m, i, x, y: G.ground(x, z), z, hx: x, hz: z, r: rnd() * 6, vx: 0, vy: 0, vz: 0, a: 0, va: 0, t: 0 });
    } }
    W.junk.forEach(putJunk); if (G.level.night) G.initBeams(scene);
  };
  // after dark every vehicle throws light on the road
  let beams; G.initBeams = scene => { const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); beams = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: G.glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -8 }), W.v.length * 2); beams.frustumCulled = false; W.v.forEach((v, i) => { beams.setColorAt(i * 2, col('#ffe2b0')); beams.setColorAt(i * 2 + 1, col('#ff2a1a')); }); scene.add(beams); };
  const beam = (k, v, i) => { const f = k ? -v.t.l / 2 - 1 : v.t.l / 2 + 4.4; D.position.set(v.x + Math.sin(v.h) * f, v.y + .1 + Math.sin(v.p) * f, v.z - Math.cos(v.h) * f); D.rotation.set(v.p, -v.h, 0, 'YXZ'); D.scale.set(k ? 3 : 4.6, 1, k ? 3 : 10); D.updateMatrix(); beams.setMatrixAt(i * 2 + k, D.matrix); };
  const putJunk = j => { D.position.set(j.x, j.y, j.z); D.rotation.set(j.a, j.r, j.a * .6); D.scale.setScalar(1); D.updateMatrix(); j.m.setMatrixAt(j.i, D.matrix); j.m.instanceMatrix.needsUpdate = true; };

  // ---------- getting out of the way ----------
  const DIVE = .42, ROLL = .95, RISE = 1.25, END = 2.5, REACH = 5.7; // seconds, and metres covered
  const wallAt = (x, z, y) => Math.abs(G.ground(x, z, y) - y) > .5 || G.solidsAt(x, z).some(b => { if (y + .4 < b.y0 || y + .1 > b.y1) return false; if (!b.seg) return x > b.x0 - .35 && x < b.x1 + .35 && z > b.z0 - .35 && z < b.z1 + .35; const sx = b.bx - b.ax, sz = b.bz - b.az, l = sx * sx + sz * sz, t = l ? clamp(((x - b.ax) * sx + (z - b.az) * sz) / l, 0, 1) : 0; return Math.hypot(x - b.ax - sx * t, z - b.az - sz * t) < b.r + .35; });
  // dive to the side; if a wall is close, dive at a slant instead, or shorter
  const escape = (p, x, z, sx, sz, fx, fz) => { const y = p.w.y || .15; let best = -1; for (const [a, b] of [[1, 0], [.8, .6], [.8, -.6], [.5, .87]]) { const dx = sx * a + fx * b, dz = sz * a + fz * b; let r = 0; while (r < REACH && !wallAt(x + dx * (r + .4), z + dz * (r + .4), y)) r += .4; const score = Math.min(r, REACH) * (.4 + .6 * a); if (score > best) { best = score; p.hx = dx; p.hz = dz; p.room = clamp(r / REACH, .12, 1); } } };

  G.stepLife = (dt, P, horn) => {
    const fx = Math.sin(P.h), fz = -Math.cos(P.h);
    for (const v of W.v) {
      let want = v.t.vmax; const hx = Math.sin(v.h), hz = -Math.cos(v.h);
      // vehicle ahead
      // two cars side by side in a junction can each think the other is in front: after a few seconds one edges out
      if (v.push > 0) v.push -= dt; else if (v.turn && v.v < .1) { if ((v.stood = (v.stood || 0) + dt) > 4 + v.i % 7 * .7) { v.stood = 0; v.push = 1.6; } } else v.stood = 0;
      for (const o of W.v) { if (o === v || v.push > 0) continue; const rx = o.x - v.x, rz = o.z - v.z; if (rx > 26 || rx < -26 || rz > 26 || rz < -26) continue; const f = rx * hx + rz * hz, l = Math.abs(rx * -hz + rz * hx), same = Math.cos(o.h - v.h) > .3; if (f > 0 && l < 1.7 && same) want = Math.min(want, Math.max(0, (f - (o.t.l + v.t.l) / 2 - 2.2) * 1.4)); }
      // the player
      const rx = P.x - v.x, rz = P.z - v.z, f = rx * hx + rz * hz, l = Math.abs(rx * -hz + rz * hx), gy = Math.abs(P.y - (v.y || 0)) < 3;
      v.honk -= dt; if (gy && f > 0 && f < 22 && l < v.t.w / 2 + .8) { want = Math.min(want, Math.max(0, (f - v.t.l / 2 - 2) * 1.3)); if (f < 13 && v.v > 4 && v.honk < 0) { v.honk = rand(3, 7); G.audio.honk(f, v.t.n === 'bus'); } }
      if (horn && gy && f < 0 && f > -30 && l < 2.4 && !v.turn) want = v.t.vmax * 1.7; // hurry up when honked at
      if (v.jolt > 0) { v.jolt -= dt; want = 0; }
      if (!v.turn) {
        const nid = v.d > 0 ? v.e.b : v.e.a, n = G.nodes[nid], end = v.e.len - inset(n, v.e), left = end - v.s, go = n.through || !G.green || G.green(n, v.e);
        if (left < 16 && !n.through) want = Math.min(want, 2.5 + Math.max(0, left) * .5);
        if (left < .4) {
          if (!v.next) { const o = n.e.filter(e => e !== v.e && !e.ped && !(e.one && e.a !== nid) && (v.t.n !== 'bus' || e.w > 10)); v.next = o.length ? pick(o) : v.e; }
          const e = v.next, d = e.a === nid ? 1 : -1; v.wait += dt;
          const clear = !W.v.some(o => o !== v && !o.turn && o.e === e && o.d === d && o.s < inset(n, e) + o.t.l / 2 + v.t.l / 2 + 3);
          if ((n.through || ((!n.busy || v.wait > 12) && (go || v.wait > 20))) && clear) {
            if (!n.through) n.busy = v; v.wait = 0; const a = at(v.e, v.d, v.s), c = at(e, d, inset(n, e)), dx = v.e.dx * v.d, dz = v.e.dz * v.d, ex = e.dx * d, ez = e.dz * d;
            const st = dx * ex + dz * ez > .5, b = corner(a, c, dx, dz, ex, ez);
            v.turn = { a, b, c, len: Math.max(n.through ? 1.5 : 4, Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * (st ? 1 : .85), e, d, n }; v.s = 0; v.next = null;
          } else want = 0;
        }
      } else { want = Math.min(want, 7); if (v.s >= v.turn.len) { const t = v.turn; if (t.n.busy === v) t.n.busy = null; v.e = t.e; v.d = t.d; v.s = inset(t.n, t.e); v.turn = null; } }
      v.v += clamp(want - v.v, -14 * dt, 5 * dt); if (v.v < 0) v.v = 0; v.s += v.v * dt; pos(v);
      const r = v.t.l / 2 - .6, yy = v.y ?? (v.e.low ? G.LOW : 0), a = G.ground(v.x + hx * r, v.z + hz * r, yy), b = G.ground(v.x - hx * r, v.z - hz * r, yy); v.y = (a + b) / 2; v.p = Math.atan2(a - b, 2 * r);
      D.position.set(v.x, v.y, v.z); D.rotation.set(v.p, -v.h, v.jolt > 0 ? Math.sin(v.jolt * 40) * .04 : 0, 'YXZ'); D.scale.setScalar(1); D.updateMatrix(); v.t.mesh.setMatrixAt(v.i, D.matrix);
    }
    for (const t of TYPES) if (t.mesh) t.mesh.instanceMatrix.needsUpdate = true;
    if (beams) { W.v.forEach((v, i) => { beam(0, v, i); beam(1, v, i); }); beams.instanceMatrix.needsUpdate = true; }
    G.stepLights?.(dt); if (G.movers) for (const m of G.movers) m(dt);

    G.stepSky(dt, G.S.t, P); G.stepStreet?.(dt, P); G.crowd.begin();
    if (W.cust) { const c = W.cust; G.crowd.add(c.t, c.x, c.y, c.z, c.h, 0, c.look, G.S.t * 6, 0, 1, 1.06); }
    for (const p of W.peds) {
      const w = p.w, a = w.x1 - w.x0, b = w.z1 - w.z0, L = w.path ? w.len : 2 * (a + b); p.s = (p.s + p.v * dt * (p.hop > 0 ? 0 : 1) + L) % L;
      let s = p.s, x, z, h; if (w.path) { const q = w.seg.find(q => s < q.s + q.l) || w.seg[0]; x = q.a[0] + q.dx * (s - q.s); z = q.a[1] + q.dz * (s - q.s); h = Math.atan2(q.dx, -q.dz); } else if (s < a) { x = w.x0 + s; z = w.z0; h = Math.PI / 2; } else if ((s -= a) < b) { x = w.x1; z = w.z0 + s; h = Math.PI; } else if ((s -= b) < a) { x = w.x1 - s; z = w.z1; h = -Math.PI / 2; } else { x = w.x0; z = w.z1 - (s - a); h = 0; } if (p.v < 0) h += Math.PI;
      const rx = x + p.ox - P.x, rz = z + p.oz - P.z, d2 = rx * rx + rz * rz; if (d2 > 16900) continue; const by = w.y || .15;
      const f = rx * fx + rz * fz, l = rx * -fz + rz * fx, sp = Math.hypot(P.vx, P.vz);
      if (p.hop <= 0 && Math.abs(P.y - by) < 2 && sp > 3 && f > -1 && f < (horn ? 14 : 3 + sp * .35) && Math.abs(l) < 1.7) { p.hop = 1; p.u = 0; escape(p, x + p.ox, z + p.oz, -fz * (Math.sign(l) || 1), fx * (Math.sign(l) || 1), fx, fz); p.near = d2 < 400; if (d2 < 60) { G.audio.yelp(); G.onDive?.(x + p.ox, by, z + p.oz); } }
      const dog = p.t === 'dog', pace = p.s * (dog ? 7 : 3.9), behind = rx * fx + rz * fz < -14; // no need to draw people well behind the camera
      if (p.hop > 0) { // dive, roll, get up, shake a fist
        const u0 = p.u, u = p.u += dt, go = u < DIVE ? 7.6 : u < ROLL ? 4.6 : 0; p.ox += p.hx * go * p.room * dt; p.oz += p.hz * go * p.room * dt; const X = x + p.ox, Z = z + p.oz, dir = Math.atan2(p.hx, -p.hz), y0 = by + clamp(G.ground(X, Z, by) - by, -.3, .3);
        if (u > END) p.hop = 0; if (u0 < DIVE && u >= DIVE && p.near) G.audio.thud(); if (behind) continue;
        if (dog) { G.crowd.add('dog', X, y0 + (u < ROLL ? Math.abs(Math.sin(u / ROLL * Math.PI * 2)) * .55 : 0), Z, u < ROLL ? dir : Math.atan2(P.x - X, Z - P.z), 0, p.look, u * 22, u < ROLL ? 1 : 0, 0, p.k); continue; }
        if (u < DIVE) { const k = u / DIVE, launch = Math.min(1, k * 2.6); G.crowd.tumble(p.t, X, y0 + (.9 * (1 - k * k) + .42 * k * k + Math.sin(k * Math.PI) * .42) * p.k, Z, dir, -1.95 * k ** .8, p.look, k > .8 ? 1.01 + (k - .8) * 3 : 2 + launch * .999, p.k); }
        else if (u < ROLL) { const k = (u - DIVE) / (ROLL - DIVE); G.crowd.tumble(p.t, X, y0 + (.42 + k * k * .06) * p.k, Z, dir, -1.95 - (Math.PI * 2 - 1.95) * k, p.look, Math.min(2, 1.61 + k * 2), p.k); }
        else if (u < RISE) { const k = (u - ROLL) / (RISE - ROLL), e = k * k * (3 - 2 * k); G.crowd.tumble(p.t, X, y0 + lerp(.48, .9, e) * p.k, Z, dir, 0, p.look, 2 - e * .999, p.k); }
        else G.crowd.add(p.t, X, y0, Z, dir + clamp((u - RISE) * 6, 0, 1) * G.wrap(Math.atan2(P.x - X, Z - P.z) - dir), 0, p.look, u * 13, 0, 1, p.k);
        continue;
      }
      const back = Math.hypot(p.ox, p.oz); if (back > .06) { const s = Math.min(back, 1.7 * dt); p.ox -= p.ox / back * s; p.oz -= p.oz / back * s; p.s = (p.s - p.v * dt + L) % L; p.walk = (p.walk || 0) + dt * 5.5; if (!behind) G.crowd.add(p.t, x + p.ox, by, z + p.oz, Math.atan2(-p.ox, p.oz), 0, p.look, p.walk, .52, 0, p.k); continue; } // stroll back
      if (!behind) G.crowd.add(p.t, x + p.ox, by, z + p.oz, h, 0, p.look, pace, p.v ? .52 : .05, 0, p.k);
    }
    G.crowd.end();

    for (const j of W.junk) {
      if (j.t <= 0) { const dx = j.x - P.x, dz = j.z - P.z; if (dx * dx + dz * dz < .9 && Math.abs(j.y - P.y) < 1.2) { const s = Math.hypot(P.vx, P.vz); if (s > 2) { j.t = 9; j.vx = P.vx * 1.15 + rand(-3, 3); j.vz = P.vz * 1.15 + rand(-3, 3); j.vy = 3 + s * .22; j.va = rand(6, 14); G.onJunk(s); } } continue; }
      j.t -= dt; if (j.t <= 0) { if (Math.hypot(j.hx - P.x, j.hz - P.z) < 60) { j.t = 2; continue; } j.x = j.hx; j.z = j.hz; j.y = G.ground(j.x, j.z); j.a = 0; putJunk(j); continue; }
      j.vy -= 18 * dt; j.x += j.vx * dt; j.y += j.vy * dt; j.z += j.vz * dt; j.a += j.va * dt; const g = G.ground(j.x, j.z, j.y); if (j.y < g) { j.y = Math.min(g, j.y + 1); j.vy = Math.abs(j.vy) * .4; j.vx *= .6; j.vz *= .6; j.va *= .5; } putJunk(j);
    }
  };
}
