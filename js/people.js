// People: one body plan, several characters. Moving ones are instanced and walk in
// the vertex shader; seated ones and vendors are baked into the street detail.
{
  const { rnd, pick, col } = G;
  const SKIN = ['#8d5a3c', '#a86f4c', '#b98158', '#c9946b', '#74472e', '#dcae88'], HAIR = ['#17110f', '#241813', '#3a261b', '#17110f', '#5c3a22'];
  const TOP = ['#c8243c', '#f4e3c1', '#1f7a7a', '#f7b52c', '#5b2a6e', '#ffffff', '#2f5f9e', '#e86a2c', '#e78fb0', '#33363d', '#7fae3a'], LOW = ['#2b3a55', '#33363d', '#5a4a3a', '#7d8794', '#1f2a3c', '#8a2f3c', '#c9b48e'];
  G.palette = () => ({ top: pick(TOP), skin: pick(SKIN), low: pick(LOW), hair: pick(HAIR) });

  // ---------- shapes ----------
  // A loft is a skin stretched over oval rings: [height, half width, half depth, sideways, forward/back].
  // bend(angle, ring) may move a point; angle 0 is the right-hand side, a quarter turn is the back.
  const loft = (rings, n = 10, bend, axis) => {
    const p = [], ix = [], R = [[rings[0][0], .001, .001, rings[0][3], rings[0][4]], ...rings, [rings[rings.length - 1][0], .001, .001, rings[rings.length - 1][3], rings[rings.length - 1][4]]];
    R.forEach((r, k) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = bend ? bend(a, Math.max(0, Math.min(rings.length - 1, k - 1))) : 0, m = b?.r ?? 1, x = (r[3] || 0) + Math.cos(a) * r[1] * m, z = (r[4] || 0) + Math.sin(a) * r[2] * m, y = r[0] + (b?.y || 0); axis ? p.push(x, z, -y) : p.push(x, y, z); } });
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n, c = a + n, d = b + n; ix.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
  };
  const front = a => Math.max(0, -Math.sin(a)), pleats = (k, d) => a => ({ r: 1 + d * Math.cos(a * k) }), slope = k => a => ({ y: k * Math.cos(a) });
  const both = (name, make) => { G.prim[name + 'R'] = make(1); G.prim[name + 'L'] = make(-1); };
  // shoulder, elbow, wrist: the arm hangs a little bent
  const ARM = [[1.428, .168], [1.392, .204], [1.3, .23], [1.2, .247], [1.12, .254], [1.02, .258, -.014], [.9, .258, -.045]], arm = (from, to, w, s) => loft(ARM.slice(from, to).map(([y, x, z = 0], k) => [y, w[k], w[k] * 1.08, x * s, z]).reverse(), 7);
  Object.assign(G.prim, {
    torsoM: loft([[.9, .166, .124], [.95, .16, .116], [1.02, .147, .102], [1.14, .157, .108], [1.26, .176, .116], [1.35, .186, .112], [1.41, .172, .098], [1.45, .118, .076], [1.475, .066, .06]], 12),
    torsoBig: loft([[.91, .168, .135, 0, -.01], [1.0, .176, .158, 0, -.024], [1.1, .177, .162, 0, -.026], [1.22, .18, .14, 0, -.012], [1.34, .188, .115], [1.41, .172, .098], [1.45, .118, .076], [1.475, .066, .06]], 12),
    torsoF: loft([[.9, .18, .142, 0, .003], [.95, .16, .122], [1.02, .134, .1], [1.09, .115, .085], [1.18, .13, .098, 0, -.006], [1.26, .15, .122, 0, -.016], [1.33, .152, .106, 0, -.008], [1.4, .142, .084], [1.44, .092, .064], [1.465, .054, .05]], 12),
    torsoSra: loft([[.92, .204, .176], [.96, .188, .162], [1.02, .166, .145, 0, -.008], [1.12, .162, .138, 0, -.01], [1.23, .172, .148, 0, -.02], [1.33, .172, .118, 0, -.008], [1.41, .156, .092], [1.45, .104, .07], [1.47, .06, .056]], 12),
    jacket: loft([[.87, .184, .138], [.95, .177, .13], [1.02, .17, .122], [1.12, .168, .118], [1.26, .186, .125], [1.36, .196, .12], [1.42, .176, .104], [1.455, .12, .084]], 12),
    hips: loft([[.755, .03, .05], [.8, .1, .096], [.86, .152, .112], [.94, .15, .11], [1.0, .14, .1]], 10), hipsF: loft([[.755, .03, .05], [.8, .1, .1], [.87, .16, .122, 0, .006], [.95, .148, .112], [1.03, .122, .09]], 10),
    trouser: loft([[.07, .062, .07, 0, .005], [.14, .06, .067, 0, .008], [.3, .066, .073, 0, .012], [.47, .07, .076], [.64, .082, .09], [.8, .094, .104], [.9, .085, .1]], 8),
    jeans: loft([[.1, .045, .05, 0, .008], [.3, .056, .063, 0, .014], [.47, .057, .062], [.64, .074, .08], [.8, .09, .102], [.9, .082, .1]], 8),
    leg: loft([[.06, .034, .038, 0, .008], [.12, .035, .039, 0, .01], [.24, .047, .054, 0, .02], [.34, .051, .056, 0, .018], [.47, .049, .052], [.62, .066, .07], [.8, .08, .09], [.88, .07, .085]], 8),
    shorts: loft([[.5, .082, .092], [.66, .09, .1], [.82, .098, .108], [.9, .085, .1]], 8), sock: loft([[.07, .038, .042, 0, .008], [.2, .047, .052, 0, .017], [.24, .05, .056, 0, .02]], 8),
    shoe: loft([[-.07, .024, .026, 0, .045], [-.045, .04, .045, 0, .055], [.03, .045, .046, 0, .056], [.1, .05, .034, 0, .044], [.16, .042, .022, 0, .034], [.185, .02, .012, 0, .026]], 8, null, true),
    sole: loft([[-.078, .026, .011, 0, .012], [-.05, .046, .012, 0, .012], [.05, .05, .012, 0, .012], [.11, .055, .012, 0, .012], [.17, .044, .011, 0, .012], [.196, .02, .01, 0, .012]], 8, null, true),
    skirtA: loft([[.56, .212, .2], [.72, .19, .172], [.88, .166, .134], [.95, .138, .104], [1.02, .108, .08]], 24, pleats(8, .035)),
    skirtB: loft([[.5, .15, .125], [.7, .152, .128], [.86, .162, .128], [.95, .15, .114], [1.03, .124, .092]], 12),
    pollera: loft([[.3, .285, .265], [.34, .288, .268], [.55, .25, .232], [.75, .216, .194], [.9, .184, .156], [.96, .165, .14], [1.0, .14, .12]], 28, pleats(9, .045)), hem: loft([[.325, .297, .277], [.36, .293, .273], [.375, .29, .27]], 28, pleats(9, .045)),
    neck: loft([[1.42, .058, .056, 0, .006], [1.48, .047, .048, 0, .008], [1.57, .046, .048, 0, .006]], 8),
    head: loft([[1.508, .03, .03, 0, -.044], [1.522, .05, .052, 0, -.034], [1.55, .068, .08, 0, -.018], [1.59, .082, .098, 0, -.006], [1.64, .09, .106], [1.69, .091, .108, 0, .004], [1.74, .081, .098, 0, .006], [1.78, .056, .07, 0, .008], [1.798, .024, .03, 0, .008]], 12),
    nose: loft([[1.598, .014, .016, 0, -.108], [1.61, .018, .024, 0, -.11], [1.632, .012, .016, 0, -.108], [1.665, .008, .008, 0, -.104]], 6),
    // hair: shells that start above the brow in front and lower at the back
    hairS: loft([[1.6, .094, .1, 0, .018], [1.66, .1, .114, 0, .012], [1.72, .1, .118, 0, .008], [1.78, .078, .094, 0, .008], [1.812, .04, .05, 0, .008]], 12, (a, k) => ({ y: [.115, .07, .022, 0, 0][k] * front(a) + [.035, .014, 0, 0, 0][k] * Math.abs(Math.cos(a)) })),
    hairQ: loft([[1.64, .096, .104, 0, .014], [1.7, .104, .12, 0, .006], [1.77, .1, .118, 0, -.004], [1.825, .076, .092, 0, -.012], [1.842, .03, .04, 0, -.016]], 12, (a, k) => ({ y: [.085, .035, .01, 0, 0][k] * front(a) })), // high and swept back
    curls: loft([[1.56, .112, .09, 0, .046], [1.63, .134, .122, 0, .034], [1.71, .14, .142, 0, .018], [1.79, .118, .126, 0, .008], [1.845, .06, .07, 0, .008]], 14, (a, k) => ({ r: 1 + .05 * Math.cos(a * 7 + k * 1.7), y: [.16, .085, .02, 0, 0][k] * front(a) })),
    mane: loft([[1.27, .06, .018, 0, .1], [1.31, .1, .032, 0, .098], [1.42, .114, .046, 0, .084], [1.54, .112, .062, 0, .062], [1.66, .104, .07, 0, .048], [1.72, .08, .05, 0, .045]], 10), bob: loft([[1.46, .1, .05, 0, .05], [1.5, .118, .07, 0, .044], [1.58, .118, .084, 0, .036], [1.68, .106, .084, 0, .03], [1.73, .08, .06, 0, .03]], 12),
    tail: loft([[1.3, .012, .012, 0, .17], [1.38, .03, .03, 0, .165], [1.5, .036, .038, 0, .16], [1.62, .03, .034, 0, .145], [1.67, .02, .024, 0, .12]], 7), beard: loft([[1.5, .03, .03, 0, -.048], [1.514, .054, .056, 0, -.039], [1.545, .072, .083, 0, -.021], [1.6, .0835, .097, 0, -.003]], 12, (a, k) => ({ y: -[0, 0, .012, .052][k] * front(a) })),
    cap: G.prim.cap, visor: loft([[-.02, .078, .006, 0, 1.725], [.06, .08, .007, 0, 1.727], [.105, .064, .007, 0, 1.72], [.13, .03, .006, 0, 1.714]].map(r => [r[0] + .07, ...r.slice(1)]), 10, null, true), crown: loft([[1.705, .1, .118, 0, .006], [1.76, .099, .116, 0, .008], [1.81, .078, .09, 0, .01], [1.835, .035, .04, 0, .01]], 12),
    brim: loft([[1.735, .245, .25, 0, .006], [1.745, .25, .255, 0, .006], [1.75, .12, .135, 0, .006]], 16, a => ({ y: .018 * Math.cos(a * 2) })), straw: loft([[1.74, .108, .126, 0, .006], [1.81, .1, .116, 0, .006], [1.86, .088, .102, 0, .006], [1.872, .05, .06, 0, .006]], 12), band: loft([[1.752, .111, .129, 0, .006], [1.785, .107, .125, 0, .006]], 12), fedora: loft([[1.735, .175, .19, 0, .002], [1.745, .176, .192, 0, .002], [1.75, .11, .13, 0, .004]], 14, a => ({ y: -.016 * front(a) })),
    sash: loft([[1.14, .186, .126], [1.19, .19, .128], [1.24, .189, .127]], 16, slope(.2)), strap: loft([[1.17, .168, .134, 0, -.006], [1.195, .17, .135, 0, -.006]], 16, slope(.24)), belt: loft([[.94, .156, .114], [.975, .154, .112]], 12), shawl: loft([[1.16, .235, .175], [1.2, .245, .18], [1.32, .225, .15], [1.41, .175, .11], [1.46, .09, .075]], 14, a => ({ y: -.07 * Math.abs(Math.sin(a)) })), fringe: loft([[1.135, .24, .18], [1.185, .248, .184]], 14, a => ({ y: -.07 * Math.abs(Math.sin(a)) })),
    apron: loft([[.46, .18, .03, 0, -.245], [.48, .19, .034, 0, -.243], [.75, .165, .036, 0, -.19], [.9, .145, .036, 0, -.155], [.99, .125, .036, 0, -.14]], 10), bib: loft([[.52, .15, .022, 0, -.112], [.8, .158, .024, 0, -.116], [.98, .15, .024, 0, -.116], [1.14, .118, .022, 0, -.11], [1.3, .098, .02, 0, -.112]], 10), pack: loft([[1.0, .1, .05, 0, .165], [1.03, .13, .07, 0, .17], [1.2, .135, .078, 0, .172], [1.34, .12, .068, 0, .166], [1.4, .08, .045, 0, .158]], 10)
  });
  for (let k = 0; k < 3; k++) G.prim['hoop' + k] = loft([[1.0 + k * .11, .158 + k * .012, .112 + k * .005], [1.05 + k * .11, .161 + k * .012, .114 + k * .005]], 12);
  both('sleeve', s => arm(0, 4, [.03, .06, .061, .058], s)); both('sleeveLong', s => arm(0, 7, [.03, .058, .057, .051, .047, .042, .036], s)); both('puff', s => arm(0, 4, [.03, .062, .07, .058], s));
  both('armBare', s => arm(0, 7, [.026, .052, .051, .042, .038, .035, .026], s)); both('armSlim', s => arm(0, 7, [.022, .044, .041, .035, .032, .03, .022], s));
  both('hand', s => { const h = loft([[.765, .012, .018, .256 * s, -.068], [.79, .018, .032, .256 * s, -.066], [.84, .021, .038, .257 * s, -.06], [.885, .024, .03, .258 * s, -.05], [.925, .024, .027, .258 * s, -.04]], 6); return h; }); both('thumb', s => loft([[.805, .008, .009, .25 * s, -.106], [.845, .012, .012, .251 * s, -.096], [.875, .011, .012, .253 * s, -.075]], 5));

  // ---------- characters ----------
  // what each one wears: body, legs, sleeves, hair, feet, and extras drawn below
  const WEAR = {
    man: { b: 'torsoBig', legs: 'trouser', arm: 'sleeveLong', hair: 'hairS', shoe: '#2b2320', collar: 1, stache: 1 }, // shirt and belt
    joven: { b: 'torsoM', legs: 'jeans', arm: 'sleeve', hair: 'crown', shoe: '#f4f1ea', stripes: 1, pack: '#2b3a55' }, // striped T-shirt, cap and backpack
    hincha: { b: 'torsoM', legs: 'shorts', arm: 'sleeve', hair: 'hairQ', shoe: '#17171a', top: '#ffffff', low: '#ffffff', sash: '#d3201c', sock: '#ffffff' }, // football fan
    oficina: { b: 'torsoM', legs: 'trouser', arm: 'sleeveLong', hair: 'hairQ', shoe: '#17171a', jacket: 1, beard: 1 },
    abuelo: { b: 'torsoM', legs: 'trouser', arm: 'sleeveLong', hair: 'hairS', grey: 1, shoe: '#5a3a24', vest: '#7a5a3c', hat: 1, cane: 1, stache: 1 },
    obrero: { b: 'torsoM', legs: 'trouser', arm: 'sleeve', hair: 'hairS', shoe: '#8a5a30', safety: 1, low: '#2f4468' },
    woman: { b: 'torsoF', legs: 'leg', arm: 'puff', hair: 'mane', shoe: '#8a4a3a', skirt: 'skirtA', bag: 1, lips: 1 },
    chica: { b: 'torsoF', legs: 'jeans', arm: 'sleeve', hair: 'curls', shoe: '#f4f1ea', low: '#3c5a86', lips: 1, hoop: 1 },
    ejecutiva: { b: 'torsoF', legs: 'leg', arm: 'sleeveLong', hair: 'bob', shoe: '#17171a', skirt: 'skirtB', blazer: 1, lips: 1, bag: 1 },
    deportista: { b: 'torsoF', legs: 'jeans', arm: 'armSlim', hair: 'tail', shoe: '#ff5a8a', low: '#23252c', lips: 1 }, // out for a run
    senora: { b: 'torsoSra', legs: 'leg', arm: 'sleeve', hair: 'braids', shoe: '#2b2320', skirt: 'pollera', straw: 1, shawl: '#a8231f', apron: 1 },
    mama: { b: 'torsoSra', legs: 'leg', arm: 'sleeveLong', hair: 'braids', shoe: '#2b2320', skirt: 'pollera', baby: 1, fedora: 1 }, // her baby rides on her back in a striped cloth
    kid: { b: 'torsoM', legs: 'shorts', arm: 'sleeve', hair: 'crown', shoe: '#f4f1ea', capCol: '#1f5f9e', pack: '#d3201c', hoops: 1, sock: '#ffffff' },
    nina: { b: 'torsoF', legs: 'leg', arm: 'sleeve', hair: 'braids', shoe: '#17171a', skirt: 'skirtA', top: '#ffffff', low: '#7a828c', sock: '#8a929c', pack: '#8a4fc0', bow: 1 }, // school uniform
    surfer: { b: 'torsoM', legs: 'shorts', arm: 'armBare', hair: 'hairQ', shoe: 'skin', bare: 1, board: 1 },
    cook: { b: 'torsoBig', legs: 'trouser', arm: 'sleeve', hair: 'hairS', shoe: '#2b2320', bib: 1, bandana: 1, bagR: 1, stache: 1 }
  };
  // every old name stands for a few different people
  const KIN = { man: ['man', 'joven', 'hincha', 'oficina', 'abuelo', 'man', 'joven'], woman: ['woman', 'chica', 'ejecutiva', 'deportista', 'woman', 'chica'], senora: ['senora', 'senora', 'mama'], kid: ['kid', 'nina'] };
  G.PEOPLE = Object.keys(WEAR); G.kin = (t, x, z) => { const k = KIN[t]; return k ? k[Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 * k.length)] : t; };

  // put(kind, x,y,z, w,h,d, colour, limb, rx, rz). Colours top/skin/low/hair vary per person.
  G.body = (put, t, seat) => {
    const w = WEAR[t], dy = seat ? -.38 : 0, top = w.top || 'top', low = w.low || 'low', hair = w.grey ? '#c9c4bb' : 'hair', P = (k, c, y = 0, l = 0, x = 0, z = 0) => put(k, x, dy + y, z, 1, 1, 1, c, l), F = w.b === 'torsoF', wide = w.b === 'torsoSra' ? .028 : F ? -.012 : w.b === 'torsoBig' ? .006 : 0, long = w.arm === 'sleeveLong';
    for (const s of [-1, 1]) {
      const leg = s < 0 ? 1 : 2, al = s < 0 ? 3 : 4, x = s * (F ? .078 : .088), S = s < 0 ? 'L' : 'R', bare = w.legs === 'leg' || w.legs === 'shorts';
      if (seat) { put('cap', x, .52, -.2, .165, .46, .165, w.legs === 'leg' && !w.skirt ? 'skin' : low, 0, Math.PI / 2); put('cap', x, .27, -.4, bare ? .1 : .125, .46, bare ? .11 : .135, bare ? 'skin' : low); put('shoe', x, 0, -.4, 1.1, 1.1, 1.1, w.shoe); }
      else {
        put(w.legs === 'shorts' ? 'leg' : w.legs, x, 0, 0, 1, 1, 1, bare ? 'skin' : low, leg); if (w.legs === 'shorts') put('shorts', x, 0, 0, 1, 1, 1, low, leg); if (w.sock) put('sock', x, 0, 0, 1, 1, 1, w.sock, leg);
        put('shoe', x, .006, 0, 1.06, 1.06, 1.06, w.shoe, leg); if (w.shoe !== 'skin') put('sole', x, 0, 0, 1.06, 1, 1.06, w.shoe === '#17171a' || w.shoe === '#2b2320' ? '#3a322c' : '#ffffff', leg);
      }
      const ax = s * wide, sl = w.jacket || w.blazer ? 'low' : w.safety || w.bare ? 'skin' : top, A = (k, c) => put(k + S, ax, dy, 0, 1, 1, 1, c, al);
      if (!long && w.arm !== 'armBare' && w.arm !== 'armSlim') A(F ? 'armSlim' : 'armBare', 'skin'); A(w.arm, w.arm === 'armBare' || w.arm === 'armSlim' ? 'skin' : w.safety ? '#e9e2d4' : w.vest ? '#f4f0e6' : sl); A('hand', 'skin'); A('thumb', 'skin');
    }
    if (!w.skirt) P(F ? 'hipsF' : 'hips', low); P(w.b, w.bare ? 'skin' : w.safety ? '#e9e2d4' : w.jacket ? '#f4f0e6' : w.vest ? '#f4f0e6' : top); P('neck', 'skin');
    if (w.skirt && !seat) P(w.skirt, low); else if (w.skirt) put('skirt', 0, .5, -.14, .46, .3, .6, low);
    // head
    P('head', 'skin'); P('nose', 'skin'); for (const s of [-1, 1]) { put('orb', s * .092, 1.63 + dy, .006, .026, .055, .04, 'skin'); put('orb', s * .036, 1.648 + dy, -.091, .044, .034, .026, '#fbf7ef'); put('orb', s * .035, 1.647 + dy, -.1025, .022, .027, .012, w.lips && s ? '#2a1710' : '#1a1210'); put('box', s * .037, 1.68 + dy, -.1, .046, F ? .007 : .012, .016, hair, 0, .15, -s * .12); if (w.lips) put('box', s * .038, 1.667 + dy, -.102, .05, .006, .012, '#1a1210', 0, 0, s * .12); }
    put('orb', 0, 1.564 + dy, -.099, w.lips ? .046 : .052, w.lips ? .017 : .012, .02, w.lips ? '#b8323c' : '#8a3b34'); if (w.stache) put('box', 0, 1.583 + dy, -.108, .07, .014, .02, hair); if (w.beard) P('beard', hair);
    // hair and hats
    const h = w.hair; if (h === 'crown') { P('hairS', hair); P('crown', w.capCol || 'low'); P('visor', w.capCol || 'low'); } else if (h === 'braids') { P('hairS', hair); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) put('orb', s * (.1 + k * .008), 1.55 - k * .065 + dy, -.02 - k * .022, .05 - k * .004, .085, .05 - k * .004, hair); if (w.bow) for (const s of [-1, 1]) put('orb', s * .13, 1.33 + dy, -.088, .07, .045, .03, '#d3201c'); } else if (h === 'mane' || h === 'bob' || h === 'tail') { P('hairS', hair); P(h, hair); if (h === 'tail') put('ring', 0, 1.655 + dy, .128, .06, .2, .06, '#ff5a8a', 0, .9); } else P(h, hair);
    if (w.straw) { P('brim', '#ecd9a8'); P('straw', '#ecd9a8'); P('band', '#a8231f'); } if (w.hat || w.fedora) { const c = w.hat ? '#8a6a48' : '#3a2a22'; P('fedora', c); P('straw', c); P('band', w.hat ? '#3a2a20' : '#c8963c'); }
    // clothes
    if (w.collar) { for (const s of [-1, 1]) put('box', s * .034, 1.452 + dy, -.066, .06, .016, .05, '#f0ebe0', 0, .5, -s * .5); for (let k = 0; k < 4; k++) put('orb', 0, 1.36 - k * .095 + dy, -.118 - [0, .022, .062, .07][k], .016, .016, .012, '#f0ebe0'); }
    if (w.stripes || w.hoops) for (let k = 0; k < 3; k++) P('hoop' + k, w.hoops ? '#f7b52c' : '#f6f1e6'); if (w.sash) { P('sash', w.sash); put('box', 0, 1.22 + dy, .122, .1, .12, .012, w.sash); }
    if (w.jacket || w.blazer) { P('jacket', 'low'); if (w.jacket) { put('box', 0, 1.27 + dy, -.122, .085, .3, .012, '#f4f0e6'); put('pyr', 0, 1.25 + dy, -.13, .036, -.28, .01, 'top'); } else put('box', 0, 1.29 + dy, -.125, .07, .22, .012, 'top'); for (const s of [-1, 1]) put('box', s * .05, 1.29 + dy, -.127, .034, .28, .014, 'low', 0, 0, s * .2); put('orb', 0, 1.08 + dy, -.12, .02, .02, .012, '#d9b54a'); }
    if (w.vest) { P('jacket', w.vest); put('box', 0, 1.3 + dy, -.122, .07, .26, .014, '#f4f0e6'); } if (w.cane && !seat) { put('cyl', .262, .42, -.1, .022, .84, .022, '#5a3a24', 4); put('cap', .262, .85, -.07, .026, .12, .026, '#5a3a24', 4, 1.57); }
    if (w.safety) { P('jacket', '#ff6a1f'); P('belt', '#e8ff5a', .12); P('belt', '#e8ff5a', .3); for (const s of [-1, 1]) put('box', s * .09, 1.3 + dy, -.122, .035, .3, .014, '#e8ff5a'); put('dome', 0, 1.715 + dy, .004, .25, .28, .29, '#ffc52e'); put('cyl', 0, 1.722 + dy, -.01, .29, .016, .33, '#ffc52e'); }
    if (w.pack) { P('pack', w.pack); put('box', 0, 1.13 + dy, .245, .17, .12, .03, '#f7b52c'); for (const s of [-1, 1]) put('cap', s * .1, 1.3 + dy, -.108, .034, .3, .024, w.pack, 0, -.06, s * .08); }
    if (w.bag) { P('strap', '#7a4422'); put('box', .2, .93 + dy, .01, .09, .18, .22, '#8f5230'); put('box', .248, .96 + dy, .01, .012, .07, .2, '#a8683e'); put('orb', .254, .93 + dy, .01, .012, .03, .03, '#e0b040'); }
    if (w.hoop) for (const s of [-1, 1]) put('ring', s * .1, 1.585 + dy, 0, .05, .1, .05, '#e0b040', 0, 0, 1.57);
    if (w.shawl) { P('shawl', w.shawl); P('fringe', '#f7b52c'); } if (w.skirt === 'pollera' && !seat) { P('hem', w.baby ? '#e0336c' : '#f7b52c'); P('hem', w.baby ? '#f7b52c' : '#1f7a7a', .06); } if (w.apron && !seat) { P('apron', '#f7f2e6'); put('box', 0, .7, -.238, .15, .1, .012, '#e0c9a0', 0, .18); }
    if (w.baby) { put('orb', 0, 1.2 + dy, .2, .38, .4, .28, '#e0336c'); for (const [y, c] of [[1.12, '#f7b52c'], [1.2, '#1f7a7a'], [1.28, '#8a4fc0']]) put('orb', 0, y + dy, .2, .392 - Math.abs(y - 1.2) * .5, .035, .29 - Math.abs(y - 1.2) * .4, c); put('strap', 0, .03 + dy, 0, 1.1, 1, 1.13, '#e0336c'); put('orb', .03, 1.43 + dy, .2, .15, .16, .16, 'skin'); put('dome', .03, 1.44 + dy, .2, .17, .2, .18, '#1f7a7a'); put('orb', .03, 1.555 + dy, .2, .045, .045, .045, '#f7b52c'); for (const s of [-1, 1]) put('orb', .03 + s * .028, 1.43 + dy, .277, .014, .016, .01, '#1a1210'); }
    if (w.b === 'torsoBig' && !w.bib && !w.vest) { P('belt', '#3a261b', .0); put('box', 0, .958 + dy, -.118, .05, .038, .012, '#d9b54a'); }
    if (w.bib) { P('bib', '#f7f2e6', 0, 0, 0, -.045); put('box', 0, .84 + dy, -.19, .2, .11, .012, '#e3dac6'); put('cap', 0, 1.42 + dy, -.02, .022, .26, .022, '#f7f2e6', 0, 0, 1.57); } if (w.bandana) { P('crown', '#a8231f'); put('orb', .03, 1.7 + dy, .125, .05, .05, .03, '#a8231f'); }
    if (w.bagR) { put('box', -.27, .64, -.06, .24, .28, .17, '#c9965a', 3); put('box', -.27, .66, -.15, .13, .09, .012, '#a8231f', 3); }
    if (w.board && !seat) { put('orb', .38, 1.0, 0, .075, .5, 2.05, '#fbf4e2', 4); put('box', .418, 1.0, 0, .012, .06, 1.8, '#e0336c', 4); P('belt', '#ffffff', .01); }
  };

  // baked, standing or sitting
  G.placePerson = (B, x, y, z, h, t, seat = false, scale = 1) => {
    t = G.kin(t, x, z); const p = G.palette(), s = Math.sin(h), c = Math.cos(h);
    G.body((k, ox, oy, oz, w, hh, d, q, limb, rx = 0, rz = 0) => B.add(k, x + (ox * c - oz * s) * scale, y + oy * scale, z + (ox * s + oz * c) * scale, w * scale, hh * scale, d * scale, p[q] || q, -h, rx, rz), t, seat);
  };

  const SLOT = { top: 1, skin: 2, low: 3, hair: 4 };
  const geo = t => { const b = new G.Builder(null, 0); G.body((k, x, y, z, w, h, d, q, limb = 0, rx = 0, rz = 0) => { b.slot = SLOT[q] || 0; b.limb = limb; b.add(k, x, y, z, w, h, d, SLOT[q] ? '#ffffff' : q, 0, rx, rz); }, t); return b.single(); };
  const walker = (hip, arm) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.customProgramCacheKey = () => 'walk' + hip; m.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 iTop,iSkin,iLow,iHair,iAnim;\n' + s.vertexShader.replace('#include <color_vertex>', 'vColor=color*(uv.x<.5?vec3(1.):uv.x<1.5?iTop:uv.x<2.5?iSkin:uv.x<3.5?iLow:iHair);').replace('#include <begin_vertex>', `vec3 transformed=position; float Z=iAnim.z,TK=Z>1.&&Z<=2.?Z-1.:0.,DV=Z>2.?Z-2.:0.; // 0-1 wave, 1-2 tucked, 2-3 diving
if(uv.y>.5&&uv.y<2.5&&transformed.y<.47&&TK>0.){float a=-2.1*TK,c=cos(a),n=sin(a),y=transformed.y-.47,z=transformed.z;transformed.y=.47+c*y-n*z;transformed.z=n*y+c*z;}
if(uv.y>.5&&uv.y<2.5&&transformed.y<.47&&Z<=1.){float sd=uv.y<1.5?1.:-1.,a=-iAnim.y*1.7*max(0.,cos(iAnim.x)*sd),c=cos(a),n=sin(a),y=transformed.y-.47,z=transformed.z;transformed.y=.47+c*y-n*z;transformed.z=n*y+c*z;} // the knee bends as the leg comes forward
if(uv.y>.5){float L=uv.y,py=L<2.5?${hip.toFixed(2)}:${arm.toFixed(2)},sd=(L<1.5||L>3.5)?1.:-1.,a=sin(iAnim.x)*iAnim.y*sd*(L<2.5?1.:.8);if(L>3.5&&Z>.5&&Z<=1.)a=2.75+sin(iAnim.x*1.5)*.3;a=mix(a,L<2.5?-.12*sd:2.85,DV);a=mix(a,L<2.5?1.95:1.25,TK);float c=cos(a),n=sin(a),y=transformed.y-py,z=transformed.z;transformed.y=py+c*y-n*z;transformed.z=n*y+c*z;}
if(TK>0.&&(uv.y<.5||uv.y>2.5)&&transformed.y>${hip.toFixed(2)}){float a=-1.15*TK,c=cos(a),n=sin(a),y=transformed.y-${hip.toFixed(2)},z=transformed.z;transformed.y=${hip.toFixed(2)}+c*y-n*z;transformed.z=n*y+c*z;}`); }; return m; };

  const TYPES = G.PEOPLE, CAP = 32, pools = {}, D = new THREE.Object3D();
  G.crowd = {
    init(scene) {
      const mat = walker(.88, 1.4), dogMat = walker(.34, .34);
      const dog = (() => { const b = new G.Builder(null, 0), a = (l, ...r) => { b.limb = l; b.add(...r); }, c = '#51454a', e = '#3f3539'; a(0, 'cap', 0, .45, .03, .2, .66, .23, c, 0, Math.PI / 2); a(0, 'cap', 0, .6, -.3, .12, .3, .13, c, 0, -.7); a(0, 'orb', 0, .72, -.4, .16, .16, .2, c); a(0, 'orb', 0, .69, -.52, .085, .085, .17, e); a(0, 'orb', 0, .705, -.605, .035, .03, .03, '#15100f'); for (const s of [-1, 1]) { a(0, 'pyr', s * .06, .83, -.37, .07, .16, .04, e); a(0, 'orb', s * .05, .75, -.485, .025, .025, .02, '#f0d9a0'); a(s < 0 ? 1 : 2, 'cap', s * .07, .19, -.24, .055, .4, .06, e); a(s < 0 ? 2 : 1, 'cap', s * .07, .19, .27, .06, .4, .075, e); } for (let i = -2; i <= 2; i++) a(0, 'pyr', i * .025, .83, -.42 + Math.abs(i) * .02, .03, .11, .03, '#d8a060'); a(0, 'cap', 0, .6, .42, .035, .36, .035, e, 0, .6); a(0, 'ring', 0, .63, -.32, .17, .3, .17, '#d3201c', 0, -.7); return b.single(); })();
      for (const t of [...TYPES, 'dog']) { const g = t === 'dog' ? dog : geo(t), m = new THREE.InstancedMesh(g, t === 'dog' ? dogMat : mat, CAP); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; m.count = 0; for (const a of ['iTop', 'iSkin', 'iLow', 'iHair', 'iAnim']) { const q = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 3).fill(1), 3); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, q); } scene.add(m); pools[t] = m; }
    },
    begin() { for (const t in pools) pools[t].count = 0; },
    add(t, x, y, z, h, lean, look, phase, amp, wave = 0, scale = 1) { const m = pools[t], i = m.count; if (i >= CAP) return; m.count++; D.position.set(x, y, z); D.rotation.set(lean, -h, 0, 'YXZ'); D.scale.setScalar(scale); D.updateMatrix(); m.setMatrixAt(i, D.matrix); const a = m.geometry.attributes; for (const [k, c] of [['iTop', look.top], ['iSkin', look.skin], ['iLow', look.low], ['iHair', look.hair]]) { const q = col(c); a[k].setXYZ(i, q.r, q.g, q.b); } a.iAnim.setXYZ(i, phase, amp, wave); },
    // same, but placed by the middle of the body and turned head over heels by spin
    tumble(t, x, y, z, h, spin, look, pose, scale) { const T = pose > 1 && pose <= 2 ? pose - 1 : 0, py = .9 * scale, pz = -.2 * T * scale, c = Math.cos(spin), s = Math.sin(spin), dy = c * py - s * pz, dz = s * py + c * pz; this.add(t, x + Math.sin(h) * dz, y - dy, z - Math.cos(h) * dz, h, spin, look, 0, 0, pose, scale); },
    end() { for (const t in pools) { const m = pools[t]; m.visible = m.count > 0; if (!m.count) continue; m.instanceMatrix.needsUpdate = true; for (const k of ['iTop', 'iSkin', 'iLow', 'iHair', 'iAnim']) m.geometry.attributes[k].needsUpdate = true; } }
  };
}
