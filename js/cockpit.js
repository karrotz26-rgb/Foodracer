// The view from the saddle of the Chaski 110: bars, gloves, gauge, mirrors, phone.
{
  G.makeCockpit = () => {
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, .03, 10);
    scene.add(new THREE.HemisphereLight(0xffe9cf, 0x6a5568, .75));
    const sun = new THREE.DirectionalLight(0xffd9a0, .8); scene.add(sun);
    const pivot = new THREE.Group(), bars = new THREE.Group(), body = new THREE.Group();
    pivot.position.set(0, -.36, -.66); scene.add(pivot); pivot.add(body, bars);
    const mat = (c, s = 30, sp = 0x555555) => new THREE.MeshPhongMaterial({ color: G.col(c), shininess: s, specular: sp });
    const YEL = mat('#f2b01e', 80, 0x999999), BLK = mat('#1b1c20', 20, 0x333333), MET = mat('#a9adb2', 120, 0xffffff), GLOVE = mat('#26262c', 8, 0x111111), SLEEVE = mat('#0f7a6c', 10, 0x222222), PINK = mat('#e0336c', 40);
    const add = (g, m, x, y, z, p = bars, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o; };
    const tube = (pts, r, m, p = bars) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), 24, r, 10), m, 0, 0, 0, p);

    // front cowl and headlamp, seen from behind
    const cowl = add(new THREE.SphereGeometry(.17, 28, 16), YEL, 0, -.03, -.2); cowl.scale.set(1.15, .78, .9);
    for (const s of [-1, 1]) { add(new THREE.SphereGeometry(.035, 12, 8), mat('#e8792a', 90), s * .235, -.03, -.17); add(new THREE.CylinderGeometry(.008, .008, .08), BLK, s * .2, -.035, -.17, bars, 0, 0, 1.57); }
    // handlebar
    tube([[-.4, .02, .07], [-.25, .04, 0], [-.1, 0, -.03], [.1, 0, -.03], [.25, .04, 0], [.4, .02, .07]], .0125, MET);
    add(new THREE.BoxGeometry(.13, .05, .07), BLK, 0, 0, -.03);
    // single round gauge
    const dial = G.canvas(256, 256), dx = dial.getContext('2d');
    dx.fillStyle = '#f7efdc'; dx.beginPath(); dx.arc(128, 128, 126, 0, 7); dx.fill(); dx.strokeStyle = dx.fillStyle = '#1b1c20'; dx.textAlign = 'center'; dx.textBaseline = 'middle';
    for (let i = 0; i <= 12; i++) { const a = (.75 + i / 12 * 1.5) * Math.PI, c = Math.cos(a), s = Math.sin(a); dx.lineWidth = i % 2 ? 4 : 8; if (i > 9) dx.strokeStyle = '#d3201c'; dx.beginPath(); dx.moveTo(128 + c * 116, 128 + s * 116); dx.lineTo(128 + c * 98, 128 + s * 98); dx.stroke(); if (i % 2 === 0) { dx.font = '800 25px Arial'; dx.fillText(i * 10, 128 + c * 76, 128 + s * 76); } }
    dx.font = '700 20px Arial'; dx.fillText('km/h', 128, 176); dx.font = '800 17px Arial'; dx.fillStyle = '#e0336c'; dx.fillText('CHASKI 110', 128, 212);
    const dt = new THREE.CanvasTexture(dial); dt.encoding = THREE.sRGBEncoding;
    const pod = new THREE.Group(); pod.position.set(-.075, .085, -.06); pod.rotation.x = -.42; bars.add(pod);
    add(new THREE.CylinderGeometry(.078, .066, .06, 32), BLK, 0, 0, -.032, pod, 1.57); add(new THREE.TorusGeometry(.074, .007, 10, 36), MET, 0, 0, 0, pod);
    add(new THREE.CircleGeometry(.072, 36), new THREE.MeshBasicMaterial({ map: dt }), 0, 0, .001, pod);
    const needle = new THREE.Group(); needle.position.z = .006; pod.add(needle); add(new THREE.BoxGeometry(.052, .0045, .002), new THREE.MeshBasicMaterial({ color: G.col('#d3201c') }), .02, 0, 0, needle); add(new THREE.CylinderGeometry(.009, .009, .006, 16), BLK, 0, 0, 0, needle, 1.57);
    // phone
    const screen = G.canvas(300, 480), pt = new THREE.CanvasTexture(screen); pt.encoding = THREE.sRGBEncoding; pt.minFilter = THREE.LinearFilter; pt.generateMipmaps = false;
    const phone = new THREE.Group(); phone.position.set(.085, .1, -.045); phone.rotation.x = -.35; bars.add(phone);
    add(new THREE.BoxGeometry(.128, .2, .012), BLK, 0, 0, -.008, phone); add(new THREE.PlaneGeometry(.116, .186), new THREE.MeshBasicMaterial({ map: pt, toneMapped: false }), 0, 0, .0005, phone); add(new THREE.BoxGeometry(.05, .02, .03), MET, 0, -.1, -.01, phone);
    // mirrors
    const rt = new THREE.WebGLRenderTarget(384, 240, { encoding: THREE.sRGBEncoding }), mm = new THREE.MeshBasicMaterial({ map: rt.texture });
    const sky = new THREE.MeshBasicMaterial({ color: G.col('#e8b48c') }), glass = [];
    for (const s of [-1, 1]) {
      tube([[s * .27, .045, 0], [s * .31, .13, -.03], [s * .35, .2, -.05]], .006, BLK);
      const m = new THREE.Group(); m.position.set(s * .375, .235, -.05); m.rotation.y = -s * .22; bars.add(m);
      const shell = add(new THREE.SphereGeometry(.07, 20, 12), YEL, 0, 0, -.012, m); shell.scale.set(1.12, .74, .22);
      const g = new THREE.CircleGeometry(.064, 32), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - (s < 0 ? uv.getX(i) * .62 + .38 : uv.getX(i) * .62));
      const q = add(g, sky, 0, 0, .0045, m); q.scale.set(1.12, .74, 1); glass.push(q);
    }
    // grips, levers, gloves, sleeves
    for (const s of [-1, 1]) {
      add(new THREE.CylinderGeometry(.018, .018, .13, 12), BLK, s * .37, .025, .055, bars, 0, s * .42, 1.57);
      tube([[s * .27, .035, -.03], [s * .34, .03, -.035], [s * .43, .015, .01]], .006, MET);
      const hand = new THREE.Group(); hand.position.set(s * .36, .035, .06); hand.rotation.y = s * .4; bars.add(hand);
      const palm = add(new THREE.SphereGeometry(.05, 16, 12), GLOVE, 0, .012, .02, hand); palm.scale.set(1.05, .62, 1);
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .023; add(new THREE.CapsuleGeometry(.0115, .03, 4, 8), GLOVE, x, .018, -.026, hand, 1.2); add(new THREE.CapsuleGeometry(.0105, .02, 4, 8), GLOVE, x, -.004, -.042, hand, .1); }
      add(new THREE.BoxGeometry(.07, .008, .03), PINK, 0, .043, .02, hand);
      add(new THREE.CapsuleGeometry(.012, .035, 4, 8), GLOVE, -s * .05, .002, -.002, hand, 0, 0, 1.2);
      const arm = add(new THREE.CylinderGeometry(.036, .062, .5, 14), SLEEVE, s * .02, -.1, .27, hand); arm.rotation.set(1.95, 0, 0);
      add(new THREE.CylinderGeometry(.04, .04, .025, 14), PINK, s * .003, -.012, .068, hand, 1.95);
    }
    // tank
    const tank = add(new THREE.SphereGeometry(.17, 24, 14), YEL, 0, -.2, .22, body); tank.scale.set(.95, .6, 1.3);
    add(new THREE.CylinderGeometry(.03, .03, .012, 20), MET, 0, -.095, .19, body);

    const draw = screen.getContext('2d');
    return { scene, cam, pivot, bars, body, needle, screen: draw, pt, rt, sun, mirrors(on) { glass.forEach(g => g.material = on ? mm : sky); } };
  };

  // the delivery app on the handlebar phone
  G.drawPhone = (c, s) => { // s: {P, route, target, shops, order, frac, color, label}
    const W = 300, H = 480, k = 1.15, P = s.P; c.save();
    c.fillStyle = '#efe6d6'; c.fillRect(0, 0, W, H); c.translate(W / 2, 330); c.rotate(-P.h); c.scale(k, k); c.translate(-P.x, -P.z);
    c.fillStyle = '#7cc4cf'; c.fillRect(-900, -900, 560, 1800); c.fillStyle = '#ecd6a4'; c.fillRect(-342, -900, 34, 1800); c.fillStyle = '#a9c98a'; c.fillRect(-97, -55, 88, 72); c.fillRect(-212, -322, 17, 344); c.fillRect(-212, 38, 17, 254);
    c.lineCap = 'round'; for (const pass of [0, 1]) for (const e of G.edges) { const A = G.nodes[e.a], B = G.nodes[e.b]; c.strokeStyle = pass ? (e.ped ? '#f7dcae' : '#fff') : '#c9bba4'; c.lineWidth = (e.ped ? 8 : 13) + (pass ? 0 : 3); c.beginPath(); c.moveTo(A.x, A.z); c.lineTo(B.x, B.z); c.stroke(); }
    if (s.route && s.route.length > 1) { c.strokeStyle = s.color; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); s.route.forEach((p, i) => i ? c.lineTo(p.x, p.z) : c.moveTo(p.x, p.z)); c.stroke(); }
    const pin = (x, z, col, r) => { c.save(); c.translate(x, z); c.rotate(P.h); c.fillStyle = col; c.beginPath(); c.arc(0, -r * 1.7, r, 0, 7); c.fill(); c.beginPath(); c.moveTo(-r * .85, -r * 1.2); c.lineTo(0, 0); c.lineTo(r * .85, -r * 1.2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -r * 1.7, r * .42, 0, 7); c.fill(); c.restore(); };
    if (!s.order) for (const q of s.shops) pin(q.x, q.z, '#e0336c', 9); if (s.target) pin(s.target.x, s.target.z, s.color, 13);
    c.restore(); c.save(); c.translate(W / 2, 330); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fill(); c.fillStyle = '#1b1c20'; c.beginPath(); c.moveTo(0, -15); c.lineTo(11, 11); c.lineTo(0, 5); c.lineTo(-11, 11); c.fill(); c.restore();
    c.fillStyle = '#e0336c'; c.fillRect(0, 0, W, 92); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '900 27px Arial'; c.fillText(s.order ? 'Deliver' : 'Pick up', 14, 28); c.textAlign = 'right'; c.fillText(s.dist, W - 14, 28); c.textAlign = 'left'; c.font = '700 21px Arial'; c.fillText(s.label, 14, 65, W - 28);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 92, W, 14); c.fillStyle = s.frac > .45 ? '#12a07f' : s.frac > .2 ? '#f2b01e' : '#d3201c'; c.fillRect(0, 92, W * G.clamp(s.frac, 0, 1), 14);
  };
}
