// The view from the saddle of the Chaski 110: bars, gloves, gauge, mirrors, phone.
{
  G.makeCockpit = renderer => {
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, .03, 10);
    // a small painted sunset for the paint and chrome to reflect
    { const c = G.canvas(256, 128), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); [0, .3, .46, .5, .53, 1].map((t, i) => [t, G.level.env[i]]).forEach(q => g.addColorStop(...q)); x.fillStyle = g; x.fillRect(0, 0, 256, 128); x.fillStyle = '#40303a'; for (let i = 0; i < 256; i += 14) if (i < 50 || i > 110) x.fillRect(i, 48 - (i * 7 % 17), 13, 22 + (i * 7 % 17)); const r = x.createRadialGradient(80, 42, 1, 80, 42, 26); r.addColorStop(0, '#ffffff'); r.addColorStop(.3, '#ffe9b8'); r.addColorStop(1, 'rgba(255,210,150,0)'); x.fillStyle = r; x.fillRect(50, 12, 60, 60);
      const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.encoding = THREE.sRGBEncoding; const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromEquirectangular(t).texture; p.dispose(); t.dispose(); }
    const sun = new THREE.DirectionalLight(G.level.night ? 0xffb070 : 0xffd9a0, 1.5 * (G.level.cock ?? 1)); scene.add(sun, new THREE.HemisphereLight(0xffe9cf, 0x4a3a44, .25));
    const pivot = new THREE.Group(), bars = new THREE.Group(), body = new THREE.Group();
    pivot.position.set(0, -.36, -.66); scene.add(pivot); pivot.add(body, bars);
    const std = (c, roughness, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color: G.col(c), roughness, metalness, ...o });
    const RED = new THREE.MeshPhysicalMaterial({ color: G.col('#8a0614'), roughness: .34, metalness: .35, clearcoat: 1, clearcoatRoughness: .06 });
    const CREAM = std('#f1dfbd', .3), GOLD = std('#d8a545', .3, .8), BLK = std('#17181b', .55), RUB = std('#101113', .9), MET = std('#d5d8dc', .16, 1), DARKMET = std('#5a5d62', .35, .9), AMB = std('#ff8a1c', .15, 0, { emissive: G.col('#7a2c00') });
    const GLOVE = std('#1d1c20', .72), PAD = std('#2f2d33', .5), SEAM = std('#8a0614', .6), SLEEVE = std('#22474a', .85), CUFF = std('#173335', .9), REFL = std('#e9ecec', .3, .3, { emissive: G.col('#3a3a38') });
    const add = (g, m, x, y, z, p = bars, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o; };
    const cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), orb = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b), caps = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 10), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
    const tube = (pts, r, m, p = bars, n = 28) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), n, r, 9), m, 0, 0, 0, p);
    const canvasMat = (c, o = {}) => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t, ...o }); };

    // ---------- headlamp cowl, screen, indicators ----------
    const cowl = add(orb(.17, 48, 28), RED, 0, -.012, -.2); cowl.scale.set(1.52, .86, .95);
    for (const s of [-1, 1]) { const st = add(new THREE.TorusGeometry(.17, .0035, 8, 60, Math.PI), CREAM, s * .03, -.012, -.2, bars, 0, Math.PI / 2, 0); st.scale.set(.95, .865, 1.15); const g2 = add(new THREE.TorusGeometry(.17, .0014, 6, 60, Math.PI), GOLD, s * .041, -.012, -.2, bars, 0, Math.PI / 2, 0); g2.scale.set(.938, .858, 1.15); }
    const rim = add(new THREE.TorusGeometry(.125, .01, 12, 48), MET, 0, -.035, -.325); rim.scale.set(1.12, .86, 1);
    const visor = add(new THREE.CylinderGeometry(.2, .215, .075, 40, 1, true, Math.PI * .72, Math.PI * .56), new THREE.MeshPhysicalMaterial({ color: G.col('#3a2024'), transparent: true, opacity: .38, roughness: .05, side: THREE.DoubleSide, depthWrite: false }), 0, .092, -.12, bars, -.32);
    visor.renderOrder = 2; for (const s of [-1, 1]) add(orb(.006, 10, 8), MET, s * .1, .066, -.268);
    for (const s of [-1, 1]) {
      add(cyl(.009, .012, .085), BLK, s * .265, -.035, -.17, bars, 0, 0, 1.57); const lens = add(orb(.034), AMB, s * .305, -.032, -.172); lens.scale.set(.85, .8, 1); add(new THREE.TorusGeometry(.027, .005, 8, 24), MET, s * .304, -.032, -.146);
      add(cyl(.007, .007, .02, 6), MET, s * .13, .045, -.115, bars, 1.2); // cowl bolts
      add(cyl(.024, .024, .34), MET, s * .098, -.14, -.075, bars, -.42); add(cyl(.03, .03, .035), RUB, s * .098, -.03, -.03, bars, -.42); // fork legs
    }
    // front fender, just visible past the cowl when the bars turn
    const fend = add(new THREE.TorusGeometry(.2, .05, 12, 30, 1.7), RED, 0, -.34, -.36, bars, 0, Math.PI / 2, .7); fend.scale.set(1, 1, 1.1);

    // ---------- handlebar and clamps ----------
    tube([[-.4, .02, .07], [-.25, .04, 0], [-.1, 0, -.03], [.1, 0, -.03], [.25, .04, 0], [.4, .02, .07]], .0125, MET, bars, 60);
    add(box(.15, .022, .085), DARKMET, 0, -.02, -.035); for (const s of [-1, 1]) { add(box(.036, .036, .046), DARKMET, s * .045, .004, -.03); for (const z of [-.045, -.015]) { add(cyl(.0055, .0055, .008, 6), MET, s * .045, .025, z); add(cyl(.003, .003, .009, 6), BLK, s * .045, .0255, z); } }
    add(cyl(.02, .02, .012, 24), GOLD, 0, -.004, -.005); add(cyl(.013, .013, .014, 6), MET, 0, -.003, -.005);
    // cables
    tube([[.3, .03, .0], [.25, .1, -.06], [.16, .07, -.14], [.09, -.02, -.16]], .0042, RUB); tube([[.29, .02, -.02], [.2, .05, -.1], [.12, .02, -.15], [.07, -.06, -.15]], .0036, RUB); tube([[-.3, .03, 0], [-.26, .09, -.06], [-.18, .07, -.13], [-.1, -.02, -.16]], .0042, RUB); tube([[-.05, -.03, -.03], [-.09, -.06, .03], [-.05, -.13, .08]], .005, RUB);

    // ---------- gauge ----------
    const dial = G.canvas(512, 512), dx = dial.getContext('2d'); dx.scale(2, 2);
    { const g = dx.createRadialGradient(128, 110, 20, 128, 128, 126); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#e6d8b8'); dx.fillStyle = g; dx.beginPath(); dx.arc(128, 128, 126, 0, 7); dx.fill(); dx.strokeStyle = '#8a0614'; dx.lineWidth = 3; dx.beginPath(); dx.arc(128, 128, 120, 0, 7); dx.stroke(); }
    dx.strokeStyle = dx.fillStyle = '#1b1c20'; dx.textAlign = 'center'; dx.textBaseline = 'middle';
    for (let i = 0; i <= 60; i++) { const a = (.75 + i / 60 * 1.5) * Math.PI, c = Math.cos(a), s = Math.sin(a), big = i % 5 === 0; dx.lineWidth = big ? 5 : 1.6; dx.strokeStyle = i > 47 ? '#c01424' : '#1b1c20'; dx.beginPath(); dx.moveTo(128 + c * 114, 128 + s * 114); dx.lineTo(128 + c * (big ? 98 : 106), 128 + s * (big ? 98 : 106)); dx.stroke(); if (i % 10 === 0) { dx.font = '800 23px Arial'; dx.fillText(i * 2, 128 + c * 79, 128 + s * 79); } }
    dx.font = '700 14px Arial'; dx.fillText('km/h', 128, 88); dx.fillStyle = '#8a0614'; dx.font = 'italic 900 17px Georgia'; dx.fillText('Chaski 110', 128, 168);
    dx.fillStyle = '#17181b'; dx.fillRect(88, 184, 80, 20); dx.font = '700 15px monospace'; for (let i = 0; i < 6; i++) { dx.fillStyle = i === 5 ? '#f1dfbd' : '#26272b'; dx.fillRect(90 + i * 13, 186, 11.5, 16); dx.fillStyle = i === 5 ? '#8a0614' : '#f1dfbd'; dx.fillText('018703'[i], 96 + i * 13, 195); }
    dx.fillStyle = '#1b1c20'; dx.font = '700 11px Arial'; dx.fillText('E', 98, 236); dx.fillText('F', 158, 236); dx.lineWidth = 2; dx.strokeStyle = '#1b1c20'; dx.beginPath(); dx.arc(128, 246, 26, Math.PI * 1.15, Math.PI * 1.85); dx.stroke(); dx.strokeStyle = '#c01424'; dx.beginPath(); dx.moveTo(128, 240); dx.lineTo(143, 222); dx.stroke();
    const pod = new THREE.Group(); pod.position.set(-.075, .085, -.06); pod.rotation.x = -.42; bars.add(pod);
    add(cyl(.08, .06, .07, 40), RED, 0, 0, -.038, pod, 1.57); add(new THREE.TorusGeometry(.0745, .0065, 12, 56), MET, 0, 0, 0, pod); add(new THREE.CircleGeometry(.072, 48), canvasMat(dial, G.level.night ? { color: 0xb8a890 } : {}), 0, 0, .001, pod);
    const lamp = c => new THREE.MeshBasicMaterial({ color: G.col(c) }), turboLamp = lamp('#3a1015');
    add(new THREE.CircleGeometry(.0045, 16), lamp('#1fae5a'), -.026, .01, .0014, pod); add(new THREE.CircleGeometry(.0045, 16), turboLamp, .026, .01, .0014, pod);
    const needle = new THREE.Group(); needle.position.z = .006; pod.add(needle); add(box(.058, .0036, .002), new THREE.MeshBasicMaterial({ color: G.col('#c01424') }), .02, 0, 0, needle); add(cyl(.0095, .0095, .006, 24), BLK, 0, 0, 0, needle, 1.57); add(cyl(.005, .005, .008, 16), MET, 0, 0, 0, needle, 1.57);
    const shine = add(new THREE.CircleGeometry(.071, 40, .5, 1.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1, depthWrite: false }), 0, 0, .011, pod); shine.renderOrder = 3;

    // ---------- phone in its clamp ----------
    const screen = G.canvas(300, 480), pt = new THREE.CanvasTexture(screen); pt.encoding = THREE.sRGBEncoding; pt.minFilter = THREE.LinearFilter; pt.generateMipmaps = false;
    const phone = new THREE.Group(); phone.position.set(.085, .1, -.045); phone.rotation.x = -.35; bars.add(phone);
    { const r = .014, w = .064, h = .1, s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); add(new THREE.ExtrudeGeometry(s, { depth: .009, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 2 }), std('#22242a', .25, .6), 0, 0, -.0125, phone); }
    add(new THREE.PlaneGeometry(.116, .186), new THREE.MeshBasicMaterial({ map: pt, toneMapped: false }), 0, 0, .0005, phone); for (const s of [-1, 1]) for (const y of [-.055, .05]) { add(box(.012, .026, .022), RUB, s * .069, y, -.006, phone); add(box(.012, .026, .004), RUB, s * .064, y, .004, phone); }
    add(cyl(.011, .011, .05), DARKMET, 0, -.1, -.022, phone, .5); add(orb(.015), RUB, 0, -.075, -.025, phone);

    // ---------- mirrors ----------
    const rt = new THREE.WebGLRenderTarget(384, 240, { encoding: THREE.sRGBEncoding }), mm = new THREE.MeshBasicMaterial({ map: rt.texture }), sky = (() => { const c = G.canvas(64, 64), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); (G.level.mirror ? G.level.mirror.map((c, i) => [[0, .35, .56, .58, 1][i], c]) : G.level.id === 'barranco' ? [[0, '#7f86b4'], [.35, '#e0a08e'], [.56, '#f6cf9c'], [.58, '#8d7468'], [1, '#5d5458']] : [[0, '#6aa6d8'], [.35, '#b4d6ea'], [.56, '#e8f0f0'], [.58, '#85888a'], [1, '#5a5d60']]).forEach(q => g.addColorStop(...q)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return canvasMat(c); })(), glass = [];
    for (const s of [-1, 1]) {
      tube([[s * .27, .045, 0], [s * .31, .13, -.03], [s * .35, .2, -.05]], .0058, MET); add(cyl(.011, .013, .024, 6), MET, s * .272, .05, -.001, bars, 0, 0, -s * .4); add(orb(.01), BLK, s * .352, .202, -.055);
      const m = new THREE.Group(); m.position.set(s * .375, .235, -.05); m.rotation.y = -s * .22; bars.add(m); const shell = add(orb(.071, 36, 20), RED, 0, 0, -.012, m); shell.scale.set(1.12, .74, .3); const r = add(new THREE.TorusGeometry(.0655, .0032, 8, 48), MET, 0, 0, .004, m); r.scale.set(1.12, .74, 1);
      const g = new THREE.CircleGeometry(.064, 40), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - (s < 0 ? uv.getX(i) * .62 + .38 : uv.getX(i) * .62)); const q = add(g, sky, 0, 0, .0095, m); q.scale.set(1.12, .74, 1); glass.push(q);
    }
    // a woven tassel swings from the left mirror stem
    const charm = new THREE.Group(); charm.position.set(-.312, .128, -.022); bars.add(charm); add(cyl(.0012, .0012, .04, 6), std('#f1dfbd', .9), 0, -.02, 0, charm); [['#c01424', .009], ['#f7f2e6', .011], ['#c01424', .009]].forEach(([c, r], i) => add(orb(r, 14, 10), std(c, .95), 0, -.043 - i * .016, 0, charm)); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; add(cyl(.0014, .0014, .036, 5), std(['#c01424', '#1f9aa0', '#f7b52c'][i % 3], .95), Math.cos(a) * .005, -.103, Math.sin(a) * .005, charm, Math.sin(a) * .14, 0, -Math.cos(a) * .14); }

    // ---------- controls, gloves, sleeves ----------
    for (const s of [-1, 1]) {
      const grip = new THREE.Group(); grip.position.set(s * .37, .025, .055); grip.rotation.y = s * .42; bars.add(grip); add(cyl(.0175, .0175, .135, 20), RUB, 0, 0, 0, grip, 0, 0, 1.57); for (let i = 0; i < 9; i++) add(new THREE.TorusGeometry(.0178, .0016, 6, 20), RUB, -.06 + i * .015, 0, 0, grip, 0, 1.57); add(cyl(.02, .02, .016, 24), MET, s * .076, 0, 0, grip, 0, 0, 1.57);
      add(box(.05, .036, .036), BLK, s * .272, .04, .008, bars, 0, s * .3, -s * .1); add(cyl(.006, .006, .008, 14), s > 0 ? std('#c01424', .4) : std('#f7b52c', .4), s * .264, .049, .028, bars, 1.4); add(box(.014, .007, .008), s > 0 ? CREAM : DARKMET, s * .282, .045, .028);
      if (s > 0) { add(box(.05, .026, .034), DARKMET, .252, .066, -.02, bars, 0, .25); add(box(.052, .005, .036), BLK, .252, .081, -.02, bars, 0, .25); add(cyl(.008, .008, .003, 16), std('#e8c46a', .1), .252, .068, -.002, bars, 1.57); } // brake reservoir
      const lev = tube([[s * .27, .035, -.03], [s * .33, .032, -.04], [s * .385, .022, -.028], [s * .435, .012, .004]], .0055, MET); add(orb(.0085, 14, 10), MET, s * .436, .012, .005); add(cyl(.006, .006, .02, 8), MET, s * .272, .036, -.026); lev.castShadow = false;
      const hand = new THREE.Group(); hand.position.set(s * .36, .03, .058); hand.rotation.y = s * .42; bars.add(hand);
      const palm = add(orb(.046, 28, 18), GLOVE, 0, .017, .026, hand, -.15); palm.scale.set(1.08, .62, 1.05); const back = add(orb(.034, 24, 14), PAD, 0, .035, .022, hand, -.2); back.scale.set(1.15, .38, .95);
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0225, R = .029 - (i === (s > 0 ? 3 : 0) ? .002 : 0), th = [1.95, 2.85, 3.75]; th.forEach((a, j) => { const len = [.021, .017, .013][j]; add(caps(.0112 - j * .0007, len), j === 0 ? GLOVE : GLOVE, x, Math.sin(a) * R, Math.cos(a) * R, hand, -a); }); const kn = add(orb(.0105, 14, 10), PAD, x, .036, -.001, hand); kn.scale.set(1, .75, 1.15); add(box(.0145, .0015, .003), SEAM, x, .0315, -.0165, hand, -.9); }
      add(caps(.0125, .026), GLOVE, -s * .052, .006, .012, hand, .5, 0, 1.1); add(caps(.0112, .018), GLOVE, -s * .056, -.012, -.012, hand, 1.2, 0, .3);
      const strap = add(new THREE.TorusGeometry(.034, .0075, 10, 30), PAD, s * .002, .006, .071, hand, -.36); strap.scale.set(1.08, .86, 1.5); add(box(.03, .005, .017), SEAM, 0, .037, .068, hand, -.3);
      const arm = new THREE.Group(); arm.position.set(s * .004, .002, .082); arm.rotation.set(1.95 - Math.PI / 2, s * .06, 0); hand.add(arm); // +z runs back along the forearm
      const fold = [[.039, .012], [.0425, .035], [.0405, .06], [.046, .09], [.0445, .125], [.051, .165], [.049, .205], [.056, .25], [.055, .31], [.064, .37], [.068, .46]]; add(new THREE.LatheGeometry(fold.map(([r, y]) => new THREE.Vector2(r, y)), 30), SLEEVE, 0, 0, 0, arm, 1.57); add(cyl(.0405, .0395, .026, 30), CUFF, 0, 0, .016, arm, 1.57); for (const z of [.006, .026]) add(new THREE.TorusGeometry(.0402, .0012, 6, 30), REFL, 0, 0, z, arm); add(cyl(.0525, .051, .022, 30), REFL, 0, 0, .185, arm, 1.57); add(cyl(.0532, .0525, .006, 30), SEAM, 0, 0, .2, arm, 1.57);
      if (s < 0) { add(new THREE.TorusGeometry(.0375, .004, 8, 30), RUB, 0, 0, .001, arm); }
    }

    // ---------- tank ----------
    const tank = add(orb(.17, 48, 28), RED, 0, -.2, .22, body); tank.scale.set(.95, .6, 1.3); for (const s of [-1, 1]) { const l = add(new THREE.TorusGeometry(.17, .0045, 8, 60, Math.PI), CREAM, s * .055, -.2, .22, body, 0, Math.PI / 2); l.scale.set(1.262, .578, .95); }
    add(cyl(.031, .034, .012, 32), MET, 0, -.095, .19, body); add(cyl(.02, .02, .014, 6), DARKMET, 0, -.094, .19, body); add(box(.003, .003, .013), BLK, 0, -.086, .19, body);
    const out = { scene, cam, pivot, bars, body, needle, charm, shine, turboLamp, screen: screen.getContext('2d'), pt, rt, sun, mirrors(on) { this.mirrorsOn = on; glass.forEach(g => g.material = on ? mm : sky); } };
    drawnBike(out, { pt, mm, sky, turboLamp });
    return out;
  };

  // The motorcycle drawn as a picture (skins/bike.webp), with live mirrors, a phone and a
  // speedometer fitted to it. Positions are pixels in a 1360 x 765 version of the drawing.
  // Until it has loaded, or if it is missing, the modelled one above is used.
  const drawnBike = (C, { pt, mm, sky, turboLamp }) => {
    if (location.protocol === 'file:') return; // browsers refuse image files in WebGL without a web server
    const img = new Image(); img.onload = () => {
      const D = .7, view = 2 * Math.tan(35 * Math.PI / 180) * D, g = new THREE.Group(), turn = new THREE.Group(), at = (x, y) => [x - 680, 382 - y], shade = G.level.night ? (G.level.id === 'lima' ? '#8d86a8' : '#b9b2cc') : G.level.dry ? '#e4e8ea' : '#ffffff';
      const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, toneMapped: false, color: G.col(shade), ...o }), tex = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }, put = (geo, mat, x, y, z, p = turn) => { const m = new THREE.Mesh(geo, mat), [a, b] = at(x, y); m.position.set(a, b, z); p.add(m); return m; };
      const bt = new THREE.Texture(img); bt.encoding = THREE.sRGBEncoding; bt.anisotropy = 4; bt.needsUpdate = true; const bike = put(new THREE.PlaneGeometry(965 * img.width / img.height, 965), flat(bt, { transparent: true, alphaTest: .4 }), 680, 482.5, 0); bike.renderOrder = 1;
      // mirror glass sits behind the drawn frames
      const G6 = [[66, 280], [98, 243], [206, 238], [243, 260], [280, 299], [272, 332], [200, 365], [104, 341]], glass = []; for (const right of [0, 1]) { const p = G6.map(([x, y]) => at(right ? 1365 - x : x, y)), sh = new THREE.Shape(p.map(q => new THREE.Vector2(...q))), geo = new THREE.ShapeGeometry(sh), uv = geo.attributes.uv, xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), w = Math.max(...xs) - x0, y0 = Math.min(...ys), h = Math.max(...ys) - y0; for (let i = 0; i < uv.count; i++) { const u = (geo.attributes.position.getX(i) - x0) / w; uv.setXY(i, 1 - (right ? u * .6 : u * .6 + .4), .12 + (geo.attributes.position.getY(i) - y0) / h * .76); } const m = new THREE.Mesh(geo, sky); m.position.z = -4; turn.add(m); glass.push(m); }
      const live = new THREE.MeshBasicMaterial({ map: mm.map, color: 0xd8d8d8 }), old = C.mirrors; let on = glass[0].material !== sky; C.mirrors = v => { on = v; old.call(C, v); glass.forEach(m => m.material = v ? live : sky); }; C.mirrors(!!C.mirrorsOn);

      // speedometer, in the same ink as the bike
      { const c = G.canvas(512, 512), x = c.getContext('2d'), ring = (r, f) => { x.beginPath(); x.arc(256, 256, r, 0, 7); x.fillStyle = f; x.fill(); }; ring(254, '#0b0a0d'); ring(240, '#5d636b'); ring(226, '#2a2d32'); ring(214, '#0b0a0d'); ring(204, '#fff4dc'); x.save(); x.beginPath(); x.arc(256, 256, 204, 0, 7); x.clip(); x.fillStyle = 'rgba(210,60,40,.17)'; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { const X = i * 13 + j % 2 * 6.5, Y = j * 11, k = (Y - 150) / 330; if (k > 0) { x.beginPath(); x.arc(X, Y + 60, 5.4 * Math.min(1, k), 0, 7); x.fill(); } } x.restore();
        x.beginPath(); x.arc(256, 256, 182, (.75 + 1.2) * Math.PI, 2.25 * Math.PI); x.lineWidth = 34; x.strokeStyle = '#e5322d'; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i <= 24; i++) { const a = (.75 + i / 24 * 1.5) * Math.PI, u = Math.cos(a), v = Math.sin(a), big = i % 4 === 0; x.beginPath(); x.moveTo(256 + u * 200, 256 + v * 200); x.lineTo(256 + u * (big ? 162 : 178), 256 + v * (big ? 162 : 178)); x.lineWidth = big ? 13 : 6; x.strokeStyle = '#0b0a0d'; x.stroke(); if (big) { x.font = '900 50px "Arial Black",Impact,sans-serif'; x.fillStyle = '#0b0a0d'; x.fillText(i * 5, 256 + u * 122, 256 + v * 122); } } x.font = '900 27px "Arial Black",Arial,sans-serif'; x.fillText('km/h', 256, 330); x.fillStyle = '#c01424'; x.font = 'italic 900 30px Georgia,serif'; x.fillText('Chaski 110', 256, 420); x.beginPath(); x.arc(256, 256, 232, 3.5, 4.5); x.lineWidth = 9; x.strokeStyle = 'rgba(255,255,255,.6)'; x.stroke();
        const cx = 610, cy = 432; put(new THREE.CircleGeometry(66, 48), flat(tex(c)), cx, cy, 6); const lamp = put(new THREE.CircleGeometry(6, 16), turboLamp, cx, cy - 22, 7); lamp.material.toneMapped = false; const n = new THREE.Group(); n.position.set(...at(cx, cy), 8); turn.add(n); const s = new THREE.Shape([[-13, -5], [44, -1.6], [44, 1.6], [-13, 5]].map(q => new THREE.Vector2(...q))), big = new THREE.Shape([[-16, -8.5], [48, -4], [48, 4], [-16, 8.5]].map(q => new THREE.Vector2(...q))); n.add(new THREE.Mesh(new THREE.ShapeGeometry(big), new THREE.MeshBasicMaterial({ color: G.col('#0b0a0d') }))); const r = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: G.col('#e5322d'), toneMapped: false })); r.position.z = .6; n.add(r); const h = new THREE.Mesh(new THREE.CircleGeometry(10, 20), new THREE.MeshBasicMaterial({ color: G.col('#0b0a0d') })); h.position.z = 1.2; n.add(h); C.needle = n; }

      // phone in a clamp on the crossbar
      { const c = G.canvas(320, 560), x = c.getContext('2d'), rr = (a, b, w, h, r, f, s, l = 9) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); x.fillStyle = f; x.fill(); if (s) { x.lineWidth = l; x.strokeStyle = s; x.stroke(); } }; rr(120, 440, 80, 104, 12, '#5d636b', '#0b0a0d'); rr(92, 508, 136, 42, 12, '#8d949c', '#0b0a0d'); x.fillStyle = '#0b0a0d'; for (const q of [116, 204]) { x.beginPath(); x.arc(q, 529, 8, 0, 7); x.fill(); } for (const b of [96, 330]) { rr(4, b, 44, 74, 9, '#3a3f45', '#0b0a0d'); rr(272, b, 44, 74, 9, '#3a3f45', '#0b0a0d'); } rr(20, 8, 280, 460, 34, '#1b1d21', '#0b0a0d', 12); x.beginPath(); x.moveTo(34, 60); x.lineTo(34, 400); x.lineWidth = 5; x.strokeStyle = '#8d949c'; x.stroke();
        const px = 744, py = 418, w = 112, h = 196; put(new THREE.PlaneGeometry(w, h), flat(tex(c), { transparent: true, alphaTest: .4 }), px, py, 6); const k = w / 320; put(new THREE.PlaneGeometry(246 * k, 412 * k), new THREE.MeshBasicMaterial({ map: pt, toneMapped: false }), px, py - (280 - 238) * k, 7); }

      g.add(turn); g.position.z = -D; C.scene.add(g); C.pivot.visible = false; C.artOn = true;
      C.pose = (lean, steer, rough, kick, sx, sy, aspect) => { const s = Math.min(.88 * view / 765, 1.1 * aspect * view / 1360); g.scale.setScalar(s); g.position.set(sx * .3, -view / 2 + 382 * s - .06 * view + rough * 1.2 + kick * .05 + sy * .3, -D); g.rotation.z = -lean * .085; turn.rotation.y = -steer * .2; turn.position.x = steer * 14; };
    }; img.src = G.skin('skins/bike.webp');
  };

  // the delivery app on the handlebar phone
  G.drawPhone = (c, s) => { // s: {P, route, target, shops, order, frac, color, label}
    const W = 300, H = 480, k = 1.15, P = s.P; c.save();
    c.fillStyle = '#efe6d6'; c.fillRect(0, 0, W, H); c.translate(W / 2, 330); c.rotate(-P.h); c.scale(k, k); c.translate(-P.x, -P.z);
    G.mapBack(c);
    c.lineCap = 'round'; for (const pass of [0, 1]) for (const e of G.edges) { const A = G.nodes[e.a], B = G.nodes[e.b]; c.strokeStyle = pass ? (e.ped ? '#f7dcae' : '#fff') : '#c9bba4'; c.lineWidth = (e.ped ? 8 : 13) + (pass ? 0 : 3); c.beginPath(); c.moveTo(A.x, A.z); c.lineTo(B.x, B.z); c.stroke(); }
    if (s.route && s.route.length > 1) { c.strokeStyle = s.color; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); s.route.forEach((p, i) => i ? c.lineTo(p.x, p.z) : c.moveTo(p.x, p.z)); c.stroke(); }
    const pin = (x, z, col, r) => { c.save(); c.translate(x, z); c.rotate(P.h); c.fillStyle = col; c.beginPath(); c.arc(0, -r * 1.7, r, 0, 7); c.fill(); c.beginPath(); c.moveTo(-r * .85, -r * 1.2); c.lineTo(0, 0); c.lineTo(r * .85, -r * 1.2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -r * 1.7, r * .42, 0, 7); c.fill(); c.restore(); };
    if (!s.order) for (const q of s.shops) pin(q.x, q.z, '#e0336c', 9); if (s.target) pin(s.target.x, s.target.z, s.color, 13);
    for (const [x, z, col] of s.friends || []) { c.fillStyle = '#17171a'; c.beginPath(); c.arc(x, z, 12, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, z, 9, 0, 7); c.fill(); }
    c.restore(); c.save(); c.translate(W / 2, 330); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fill(); c.fillStyle = '#1b1c20'; c.beginPath(); c.moveTo(0, -15); c.lineTo(11, 11); c.lineTo(0, 5); c.lineTo(-11, 11); c.fill(); c.restore();
    c.fillStyle = '#e0336c'; c.fillRect(0, 0, W, 92); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '900 27px Arial'; c.fillText(G.lang.t(s.order ? 'Entregar' : 'Recoger'), 14, 28); c.textAlign = 'right'; c.fillText(s.dist, W - 14, 28); c.textAlign = 'left'; c.font = '700 21px Arial'; c.fillText(s.label, 14, 65, W - 28);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 92, W, 14); c.fillStyle = s.frac > .45 ? '#12a07f' : s.frac > .2 ? '#f2b01e' : '#d3201c'; c.fillRect(0, 92, W * G.clamp(s.frac, 0, 1), 14);
  };
}
