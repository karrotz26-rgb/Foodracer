// Shared helpers: seeded random, colours, and a geometry builder that merges
// thousands of small pieces into a few meshes per map chunk.
window.G = {};
{
  THREE.ColorManagement.enabled = false; // colours are converted by hand in G.col

  let seed = 1870;
  G.rnd = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  G.rand = (a, b) => a + G.rnd() * (b - a);
  G.pick = a => a[Math.floor(G.rnd() * a.length)];
  G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

  const cache = {};
  G.col = hex => cache[hex] || (cache[hex] = new THREE.Color(hex).convertSRGBToLinear());

  const ng = g => g.index ? g.toNonIndexed() : g;
  G.prim = {
    box: ng(new THREE.BoxGeometry(1, 1, 1)),
    cyl: ng(new THREE.CylinderGeometry(.5, .5, 1, 8)),
    wheel: ng(new THREE.CylinderGeometry(.5, .5, 1, 12).rotateZ(Math.PI / 2)),
    cone: ng(new THREE.ConeGeometry(.5, 1, 8)),
    pyr: ng(new THREE.ConeGeometry(.7071, 1, 4).rotateY(Math.PI / 4)),
    ball: ng(new THREE.IcosahedronGeometry(.5, 1)),
    dome: ng(new THREE.SphereGeometry(.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2)),
    ring: ng(new THREE.TorusGeometry(.5, .06, 6, 16).rotateX(Math.PI / 2))
  };

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(),
    V = new THREE.Vector3(), S = new THREE.Vector3(), N3 = new THREE.Matrix3();

  G.Builder = class {
    constructor(material, chunk = 130) { this.material = material; this.size = chunk; this.chunks = new Map(); }
    bin(x, z) {
      const k = this.size ? Math.floor(x / this.size) + ',' + Math.floor(z / this.size) : 'all';
      let c = this.chunks.get(k);
      if (!c) this.chunks.set(k, c = { p: [], n: [], c: [], u: [] });
      return c;
    }
    // prim name, centre, size, colour, rotation
    add(kind, x, y, z, w, h, d, hex, ry = 0, rx = 0, rz = 0) {
      const g = G.prim[kind], c = this.bin(x, z), col = G.col(hex);
      M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(w, h, d));
      N3.getNormalMatrix(M);
      const p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        V.fromBufferAttribute(p, i).applyMatrix4(M); c.p.push(V.x, V.y, V.z);
        V.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); c.n.push(V.x, V.y, V.z);
        c.c.push(col.r, col.g, col.b); c.u.push(0, 0);
      }
    }
    // four corners, counter-clockwise from the visible side; uv = [u0,v0,u1,v1]
    quad(a, b, c, d, hex, uv) {
      const ch = this.bin((a[0] + c[0]) / 2, (a[2] + c[2]) / 2), col = G.col(hex);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      V.set(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx).normalize();
      const w = q => [q[0] / 7, q[2] / 7];
      const uvs = uv ? [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]] : [w(a), w(b), w(c), w(d)];
      const pts = [a, b, c, d];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        ch.p.push(...pts[i]); ch.n.push(V.x, V.y, V.z); ch.c.push(col.r, col.g, col.b); ch.u.push(...uvs[i]);
      }
    }
    // flat rectangle on the ground
    flat(x0, x1, z0, z1, y, hex, y1 = y) { // y at x0, y1 at x1
      this.quad([x0, y, z1], [x1, y1, z1], [x1, y1, z0], [x0, y, z0], hex);
    }
    geo(c) {
      const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
      g.setAttribute('position', f(c.p, 3)); g.setAttribute('normal', f(c.n, 3));
      g.setAttribute('color', f(c.c, 3)); g.setAttribute('uv', f(c.u, 2));
      return g;
    }
    build(parent, cast = true, receive = true) {
      for (const c of this.chunks.values()) {
        const m = new THREE.Mesh(this.geo(c), this.material);
        m.castShadow = cast; m.receiveShadow = receive; m.matrixAutoUpdate = false; parent.add(m);
      }
    }
    single() { return this.geo([...this.chunks.values()][0]); }
  };
}
