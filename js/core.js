// Shared helpers: seeded random, colours, and a geometry builder that merges
// thousands of small pieces into a few meshes per map chunk.
window.G = {};
// A phone held upright gets the whole page drawn a quarter turn round, so the game is always
// landscape, also with the phone's rotation lock on. G.view() is the size after turning.
{
  const root = document.documentElement, turn = () => {
    const w = innerWidth, h = innerHeight; G.turned = matchMedia('(pointer:coarse)').matches && h > w && w < 600;
    root.classList.toggle('turned', G.turned); root.style.setProperty('--w', h + 'px'); root.style.setProperty('--h', w + 'px');
  };
  G.view = () => G.turned ? { w: innerHeight, h: innerWidth } : { w: innerWidth, h: innerHeight };
  addEventListener('resize', turn); turn();
}
{
  THREE.ColorManagement.enabled = false; // colours are converted by hand in G.col

  let seed = 1870;
  G.rnd = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // run fn on its own random stream, so extra detail never moves the map around
  // pictures in skins/ carry a fingerprint of the whole folder (see tools/stamp.py)
  G.art = document.documentElement.dataset.art; G.skin = path => path + (G.art ? '?v=' + G.art : '');
  let seed2 = 77; G.fork = fn => { const s = seed; seed = seed2; fn(); seed2 = seed; seed = s; };
  G.rand = (a, b) => a + G.rnd() * (b - a);
  G.pick = a => a[Math.floor(G.rnd() * a.length)];
  G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

  // at night, lamps and floodlights are amber: strong in red, weak in blue
  const amber = (c, k, cool) => k === 1 ? c : cool ? { r: c.r * k, g: c.g * k, b: c.b * k } : { r: c.r * k * 1.2, g: c.g * k * .74, b: c.b * k * .34 }, COOL = new Set(['#f4f7f8', '#c8161c', '#ff4a2a', '#ffffff', '#5fc4d8', '#bfe8f4', '#d3202c']);
  const cache = {};
  G.col = hex => cache[hex] || (cache[hex] = new THREE.Color(hex).convertSRGBToLinear());

  const ng = g => g.index ? g.toNonIndexed() : g;
  const tint = new Set(['leaf', 'frond', 'tuft']);
  // foliage colours turn a plain ball into a clump of leaves
  const LEAFY = new Set('#d61f7c #e23a92 #c01a6c #3f7a3a #4b7a35 #3f6b30 #5c8a3c #6d9444 #55873a #3a6430 #6b9a44 #7aa84c #f7b52c #e4412f #f4f0e6 #8a4fc0 #c8243c #8a9a7a #76896a #9aa88c #687c58'.split(' '));
  const clump = () => { const p = [], n = [], ico = new THREE.IcosahedronGeometry(.36, 0).attributes.position; for (let i = 0; i < ico.count; i++) { p.push(ico.getX(i), ico.getY(i), ico.getZ(i)); const l = .36; n.push(ico.getX(i) / l, ico.getY(i) / l, ico.getZ(i) / l); } const x = [...Array(p.length / 3).keys()], o = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), w = new THREE.Vector3(), N = 26; for (let i = 0; i < N; i++) { const k = p.length / 3, y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), t = i * 2.39996; o.set(Math.cos(t) * r, y, Math.sin(t) * r); a.set(-o.z, .3, o.x).normalize().applyAxisAngle(o, i * 1.7); b.crossVectors(o, a).normalize(); const R = .36 + (i * 7 % 10) * .013, q = (u, v, h) => { w.copy(o).multiplyScalar(R + h).addScaledVector(a, u).addScaledVector(b, v); p.push(w.x, w.y, w.z); n.push(o.x, o.y, o.z); }; q(-.17, 0, -.03); q(0, -.1, 0); q(.2, 0, .08); q(0, .1, 0); x.push(k, k + 1, k + 2, k, k + 2, k + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(x); return g; }; // leaves: darker underneath
  const taper = (g, sx, sz) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * sx); p.setZ(i, p.getZ(i) * sz); } g.computeVertexNormals(); return g; };
  const tris = a => { const g = new THREE.BufferGeometry(), b = []; for (let i = 0; i < a.length; i += 9) { const t = a.slice(i, i + 9); b.push(...t, ...t.slice(6), ...t.slice(3, 6), ...t.slice(0, 3)); } g.setAttribute('position', new THREE.Float32BufferAttribute(b, 3)); g.computeVertexNormals(); return g; };
  const frond = () => { const a = [], at = t => [t * 2.9, .75 * Math.sin(t * 1.9) - t * t * 1.35]; for (let i = 0; i < 9; i++) { const t0 = i / 9, t1 = (i + .8) / 9, [x0, y0] = at(t0), [x1, y1] = at(t1), w = .62 * Math.sin((t0 * .85 + .15) * Math.PI) + .1; for (const s of [-1, 1]) a.push(x0, y0, 0, x1, y1, 0, x1 + .28, y1 - .3 * w - .1, s * w); } return tris(a); };
  const tuft = () => { const a = []; for (let i = 0; i < 6; i++) { const q = i * 1.05, c = Math.cos(q), s = Math.sin(q); a.push(c * .1 - s * .06, 0, s * .1 + c * .06, c * .1 + s * .06, 0, s * .1 - c * .06, c * .42, .7 + (i % 3) * .15, s * .42); } return tris(a); };
  G.prim = {
    orb: new THREE.SphereGeometry(.5, 12, 8),
    cap: new THREE.CapsuleGeometry(.5, 1, 3, 8).scale(1, .5, 1),
    trunk: new THREE.CylinderGeometry(.5, .4, 1, 10),
    skirt: new THREE.CylinderGeometry(.34, .5, 1, 12),
    trap: taper(ng(new THREE.BoxGeometry(1, 1, 1)), .86, .7),
    orbL: new THREE.SphereGeometry(.5, 8, 6), capL: new THREE.CapsuleGeometry(.5, 1, 2, 6).scale(1, .5, 1), // lighter, for baked detail
    frond: frond(), tuft: tuft(), leaf: clump(),
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(.5, .5, 1, 8),
    wheel: new THREE.CylinderGeometry(.5, .5, 1, 12).rotateZ(Math.PI / 2),
    cone: ng(new THREE.ConeGeometry(.5, 1, 8)),
    pyr: ng(new THREE.ConeGeometry(.7071, 1, 4).rotateY(Math.PI / 4)),
    ball: ng(new THREE.IcosahedronGeometry(.5, 1)),
    dome: new THREE.SphereGeometry(.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    ring: new THREE.TorusGeometry(.5, .06, 6, 16).rotateX(Math.PI / 2)
  };

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(),
    V = new THREE.Vector3(), S = new THREE.Vector3(), N3 = new THREE.Matrix3();

  // growable typed array, so building the city doesn't need a gigabyte of plain numbers
  class Grow { constructor(T, n) { this.a = new T(n); this.n = 0; } room(k) { if (this.n + k > this.a.length) { const b = new this.a.constructor(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } } cut() { return this.a.slice(0, this.n); } }
  function free() { this.array = null; } // drop our copy once the GPU has it

  G.Builder = class {
    constructor(material, chunk = 130) { this.material = material; this.size = chunk; this.chunks = new Map(); this.uv = !material || !!material.map; }
    bin(x, z) {
      const k = this.size ? Math.floor(x / this.size) * 4096 + Math.floor(z / this.size) : 0;
      let c = this.chunks.get(k);
      if (!c) this.chunks.set(k, c = { p: new Grow(Float32Array, 3072), n: new Grow(Int8Array, 4096), c: new Grow(Float32Array, 3072), u: new Grow(Float32Array, this.uv ? 2048 : 0), i: new Grow(Uint32Array, 6144), v: 0 });
      return c;
    }
    vert(c, x, y, z, nx, ny, nz, r, g, b, u, v) {
      let k = c.p.n; const p = c.p.a, q = c.c.a; p[k] = x; q[k] = r; p[k + 1] = y; q[k + 1] = g; p[k + 2] = z; q[k + 2] = b; c.p.n = c.c.n = k + 3;
      k = c.n.n; const n = c.n.a; n[k] = nx * 127; n[k + 1] = ny * 127; n[k + 2] = nz * 127; c.n.n = k + 4;
      if (this.uv) { k = c.u.n; c.u.a[k] = u; c.u.a[k + 1] = v; c.u.n = k + 2; } c.v++;
    }
    room(c, v, i) { c.p.room(v * 3); c.c.room(v * 3); c.n.room(v * 4); if (this.uv) c.u.room(v * 2); c.i.room(i); }
    // prim name, centre, size, colour, rotation
    add(kind, x, y, z, w, h, d, hex, ry = 0, rx = 0, rz = 0) {
      if (this.mute) return; // see trades.js
      const gl = G.glow[hex] || this.gain || 1; // gain: floodlit
      if (kind === 'ball' && LEAFY.has(hex)) { kind = 'leaf'; w *= 1.12; h *= 1.12; d *= 1.12; if (!ry) ry = x * 3 + z * 5; }
      if (this.material && (kind === 'orb' || kind === 'cap')) kind += 'L';
      const g = G.prim[kind], c = this.bin(x, z), col = amber(G.col(hex), gl, COOL.has(hex));
      M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(w, h, d)); N3.getNormalMatrix(M);
      if (G.leaves && this.material && this.size && tint.has(kind)) { G.leaves.take(this.size === 60, kind, hex, col, x, y, z, w, h, d, M); return; } // see flora.js
      const p = g.attributes.position, n = g.attributes.normal, lf = tint.has(kind), sl = this.auto ? (hex === '#ffffff' ? 1 : 0) : this.slot || 0, lb = this.limb || 0, ix = g.index, m = ix ? ix.count : p.count, base = c.v;
      this.room(c, p.count, m); for (let i = 0; i < m; i++) c.i.a[c.i.n++] = base + (ix ? ix.getX(i) : i);
      for (let i = 0; i < p.count; i++) {
        V.fromBufferAttribute(p, i).applyMatrix4(M); const a = V.x, b = V.y, e = V.z; V.fromBufferAttribute(n, i).applyMatrix3(N3).normalize();
        const q = lf ? .8 + .3 * V.y : 1; this.vert(c, a, b, e, V.x, V.y, V.z, col.r * q, col.g * q, col.b * q, sl, lb);
      }
    }
    // four corners, counter-clockwise from the visible side; uv = [u0,v0,u1,v1]
    quad(a, b, c, d, hex, uv) {
      if (this.mute) return;
      const ch = this.bin((a[0] + c[0]) / 2, (a[2] + c[2]) / 2), gn = this.gain || 1, col = amber(G.col(hex), gn, this.cool || COOL.has(hex)), k = ch.v;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      V.set(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx).normalize(); this.room(ch, 4, 6);
      [a, b, c, d].forEach((q, i) => this.vert(ch, q[0], q[1], q[2], V.x, V.y, V.z, col.r, col.g, col.b, uv ? uv[i === 1 || i === 2 ? 2 : 0] : q[0] / 7, uv ? uv[i > 1 ? 3 : 1] : q[2] / 7));
      for (const i of [0, 1, 2, 0, 2, 3]) ch.i.a[ch.i.n++] = k + i;
    }
    // flat rectangle on the ground
    flat(x0, x1, z0, z1, y, hex, y1 = y) { // y at x0, y1 at x1
      this.quad([x0, y, z1], [x1, y1, z1], [x1, y1, z0], [x0, y, z0], hex);
    }
    geo(c) {
      const g = new THREE.BufferGeometry(), A = (a, n, norm) => new THREE.BufferAttribute(a, n, norm);
      g.setAttribute('position', A(c.p.cut(), 3)); g.setAttribute('normal', A(c.n.cut(), 4, true)); g.setAttribute('color', A(c.c.cut(), 3)); if (this.uv) g.setAttribute('uv', A(c.u.cut(), 2));
      g.setIndex(A(c.v < 65536 ? Uint16Array.from(c.i.a.subarray(0, c.i.n)) : c.i.cut(), 1)); g.computeBoundingSphere();
      for (const k in g.attributes) g.attributes[k].onUpload(free); g.index.onUpload(free); return g;
    }
    build(parent, cast = true, receive = true) {
      for (const [k, c] of this.chunks) {
        const m = new THREE.Mesh(this.geo(c), this.material); this.chunks.delete(k);
        m.castShadow = cast; m.receiveShadow = receive; m.matrixAutoUpdate = false; parent.add(m);
      }
    }
    single() { return this.geo([...this.chunks.values()][0]); }
  };
}
