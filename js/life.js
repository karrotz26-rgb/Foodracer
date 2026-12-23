// Traffic, pedestrians and things you can knock over.
{
  const { rand, pick, rnd, clamp, col } = G, D = new THREE.Object3D(), O = new THREE.Vector3();
  const mk = f => { const b = new G.Builder(null, 0); f(b); return b.single(); };
  const wheels = (b, w, zs, r = .33) => { for (const x of [-w, w]) for (const z of zs) b.add('wheel', x, r, z, .22, r * 2, r * 2, '#17171a'); };
  const TYPES = [
    { n: 'car', l: 3.9, w: 1.7, vmax: 10.5, c: G.CARCOL, count: 20, f: b => G.carShape(b, 0, 0, 0, '#ffffff') },
    { n: 'taxi', l: 3.9, w: 1.7, vmax: 12, c: ['#f2c21e', '#f2c21e', '#ffffff'], count: 11, f: b => { G.carShape(b, 0, 0, 0, '#ffffff'); b.add('box', 0, 1.55, .2, .7, .22, .3, '#fff6cf'); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) b.add('box', s * .85, .66 + (i % 2) * .1, -1.4 + i * .4, .02, .1, .4, '#111111'); } },
    { n: 'combi', l: 5, w: 1.9, vmax: 11.5, c: ['#ffffff', '#f4ead2', '#dfeef2'], count: 11, f: b => { b.add('box', 0, 1.2, 0, 1.85, 1.6, 4.9, '#ffffff'); b.add('box', 0, 1.6, 0, 1.88, .55, 4.1, '#1c2830'); b.add('box', 0, 1.6, -2.42, 1.6, .6, .1, '#1c2830'); b.add('box', 0, .95, 0, 1.9, .16, 4.92, '#d3201c'); b.add('box', 0, .75, 0, 1.9, .12, 4.92, '#1f7a5a'); b.add('box', 0, 2.1, .4, 1.4, .14, 3, '#999999'); for (const x of [-.65, .65]) { b.add('box', x, .7, -2.47, .32, .24, .06, '#fff6cf'); b.add('box', x, .8, 2.47, .25, .3, .06, '#d3201c'); } wheels(b, .84, [-1.6, 1.6]); } },
    { n: 'mototaxi', l: 2.7, w: 1.3, vmax: 8, c: ['#d3201c', '#2f5f9e', '#1f8a5a', '#f2b01e'], count: 9, f: b => { b.add('box', 0, .7, .4, 1.25, .5, 1.5, '#ffffff'); b.add('box', 0, 1.75, .1, 1.35, .1, 2, '#ffffff'); b.add('box', 0, 1.25, 1.1, 1.2, .8, .08, '#ffffff'); for (const x of [-.6, .6]) { b.add('box', x, 1.3, -.8, .06, .9, .06, '#333333'); b.add('box', x, 1.3, .3, .06, .9, .06, '#333333'); } b.add('box', 0, .6, -.9, .35, .5, .7, '#ffffff'); b.add('box', 0, 1.15, -.3, .45, .6, .3, '#33445a'); b.add('ball', 0, 1.6, -.3, .3, .32, .3, '#222222'); b.add('box', 0, .95, 1.15, .9, .16, .05, '#fff0c0'); wheels(b, .55, [.8], .26); b.add('wheel', 0, .26, -1.15, .12, .52, .52, '#17171a'); } },
    { n: 'bus', l: 10.5, w: 2.4, vmax: 10, c: ['#e9e4da', '#c9d8dc'], count: 5, f: b => { b.add('box', 0, 1.65, 0, 2.4, 2.5, 10.4, '#ffffff'); b.add('box', 0, 2.05, .1, 2.43, .9, 9.6, '#1c2830'); b.add('box', 0, 1.9, -5.2, 2.1, 1.4, .08, '#1c2830'); b.add('box', 0, 1.2, 0, 2.44, .28, 10.42, '#7a2f8a'); b.add('box', 0, 2.72, -5.22, 1.6, .22, .06, '#f7b52c'); for (const x of [-.9, .9]) { b.add('box', x, .75, -5.23, .35, .25, .06, '#fff6cf'); b.add('box', x, .8, 5.23, .3, .35, .06, '#d3201c'); } wheels(b, 1.1, [-3.4, 3.2], .45); } }
  ];
  const W = { v: [], peds: [], junk: [] }; G.life = W;
  const lane = e => Math.min(e.w / 4 + .1, 3.6);
  const pos = v => {
    if (v.turn) { const t = v.turn, u = clamp(v.s / t.len, 0, 1), i = 1 - u; v.x = i * i * t.a[0] + 2 * i * u * t.b[0] + u * u * t.c[0]; v.z = i * i * t.a[1] + 2 * i * u * t.b[1] + u * u * t.c[1]; v.h = Math.atan2(i * (t.b[0] - t.a[0]) + u * (t.c[0] - t.b[0]), -(i * (t.b[1] - t.a[1]) + u * (t.c[1] - t.b[1]))); return; }
    const q = at(v.e, v.d, v.s); v.x = q[0]; v.z = q[1]; v.h = Math.atan2(v.e.dx * v.d, -v.e.dz * v.d);
  };
  const at = (e, d, s) => { const A = G.nodes[d > 0 ? e.a : e.b], dx = e.dx * d, dz = e.dz * d, o = lane(e); return [A.x + dx * s - dz * o, A.z + dz * s + dx * o]; };
  const inset = n => n.w / 2 + 2.5;

  G.initLife = scene => {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), roads = G.edges.filter(e => !e.ped);
    const inst = (g, n) => { const m = new THREE.InstancedMesh(g, mat, n); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; };
    for (const t of TYPES) {
      const g = mk(t.f); t.mesh = inst(g, t.count);
      for (let i = 0; i < t.count; i++) {
        let e, s, d, n = 0; do { e = t.n === 'bus' ? pick(roads.filter(e => e.w > 13)) : pick(roads); d = rnd() < .5 ? 1 : -1; s = rand(20, e.len - 20); } while (n++ < 60 && W.v.some(v => v.e === e && v.d === d && Math.abs(v.s - s) < 16));
        const v = { t, i, e, d, s, v: 6, turn: null, jolt: 0, wait: 0, honk: 0 }; pos(v); W.v.push(v); t.mesh.setColorAt(i, col(pick(t.c)));
      }
    }
    const person = mk(b => { b.add('box', -.1, .42, 0, .15, .84, .17, '#33405a'); b.add('box', .1, .42, 0, .15, .84, .17, '#33405a'); b.add('box', 0, 1.1, 0, .42, .6, .24, '#ffffff'); b.add('box', -.27, 1.1, 0, .11, .58, .13, '#ffffff'); b.add('box', .27, 1.1, 0, .11, .58, .13, '#ffffff'); b.add('ball', 0, 1.57, 0, .27, .32, .27, '#a86f4c'); b.add('ball', 0, 1.65, .03, .3, .26, .3, '#1d1512'); });
    const dog = mk(b => { b.add('box', 0, .42, 0, .2, .24, .62, '#4a3f3e'); b.add('box', 0, .62, -.36, .16, .18, .26, '#4a3f3e'); b.add('pyr', -.06, .76, -.3, .07, .16, .05, '#4a3f3e'); b.add('pyr', .06, .76, -.3, .07, .16, .05, '#4a3f3e'); b.add('box', 0, .72, -.22, .1, .08, .1, '#d8a060'); for (const x of [-.07, .07]) for (const z of [-.22, .22]) b.add('box', x, .16, z, .06, .32, .06, '#3f3534'); b.add('box', 0, .55, .4, .04, .04, .3, '#4a3f3e', 0, -.5); });
    W.pm = inst(person, 250); W.dm = inst(dog, 26);
    for (let i = 0; i < 276; i++) { const w = pick(G.walks), p = { m: i < 250 ? W.pm : W.dm, i: i < 250 ? i : i - 250, w, s: rnd() * 2 * (w.x1 - w.x0 + w.z1 - w.z0), v: rand(.8, 1.5) * (rnd() < .5 ? 1 : -1), hop: 0, ox: 0, oz: 0, far: true }; W.peds.push(p); p.m.setColorAt(p.i, i < 250 ? col(pick(['#c8243c', '#f4e3c1', '#1f7a7a', '#f7b52c', '#5b2a6e', '#ffffff', '#2f5f9e', '#e86a2c'])) : col('#ffffff')); }
    // customer who waves at the drop-off
    W.cust = new THREE.Mesh(person, mat.clone()); W.cust.castShadow = true; W.cust.scale.setScalar(1.12); scene.add(W.cust);

    const JT = [['cone', mk(b => { b.add('box', 0, .04, 0, .5, .08, .5, '#e8601c'); b.add('cone', 0, .42, 0, .36, .75, .36, '#e8601c'); b.add('cyl', 0, .4, 0, .24, .12, .24, '#ffffff'); }), 44], ['crate', mk(b => { b.add('box', 0, .3, 0, .7, .55, .5, '#b5803f'); for (let i = 0; i < 6; i++) b.add('ball', (i % 3 - 1) * .2, .62, (i > 2 ? .1 : -.1), .22, .22, .22, i % 2 ? '#e8601c' : '#7fae3a'); }), 40], ['bin', mk(b => { b.add('cyl', 0, .5, 0, .6, 1, .6, '#1f7a5a'); b.add('cyl', 0, 1.02, 0, .66, .08, .66, '#17171a'); }), 30]];
    const plain = mat.clone(); // no per-instance tint, so it can't share the tinted material
    for (const [n, g, c] of JT) { const m = inst(g, c); m.material = plain; for (let i = 0; i < c; i++) {
      let x, z; if (n === 'cone') { const e = pick(roads.filter(e => !e.low)), s = rand(20, e.len - 20), A = G.nodes[e.a], o = pick([-1, 1]) * (e.w / 2 - rand(.5, 2.4)); x = A.x + e.dx * s - e.dz * o; z = A.z + e.dz * s + e.dx * o; } else { const w = pick(G.walks), a = rnd() < .5; x = a ? rand(w.x0, w.x1) : pick([w.x0, w.x1]); z = a ? pick([w.z0, w.z1]) : rand(w.z0, w.z1); }
      if (x < G.CLIFF) x = -190; W.junk.push({ m, i, x, y: G.ground(x, z), z, hx: x, hz: z, r: rnd() * 6, vx: 0, vy: 0, vz: 0, a: 0, va: 0, t: 0 });
    } }
    W.junk.forEach(putJunk);
  };
  const putJunk = j => { D.position.set(j.x, j.y, j.z); D.rotation.set(j.a, j.r, j.a * .6); D.scale.setScalar(1); D.updateMatrix(); j.m.setMatrixAt(j.i, D.matrix); j.m.instanceMatrix.needsUpdate = true; };

  G.stepLife = (dt, P, horn) => {
    const fx = Math.sin(P.h), fz = -Math.cos(P.h);
    for (const v of W.v) {
      let want = v.t.vmax; const hx = Math.sin(v.h), hz = -Math.cos(v.h);
      // vehicle ahead
      for (const o of W.v) { if (o === v) continue; const rx = o.x - v.x, rz = o.z - v.z; if (rx > 26 || rx < -26 || rz > 26 || rz < -26) continue; const f = rx * hx + rz * hz, l = Math.abs(rx * -hz + rz * hx), same = Math.cos(o.h - v.h) > .3; if (f > 0 && l < 1.7 && same) want = Math.min(want, Math.max(0, (f - (o.t.l + v.t.l) / 2 - 2.2) * 1.4)); }
      // the player
      const rx = P.x - v.x, rz = P.z - v.z, f = rx * hx + rz * hz, l = Math.abs(rx * -hz + rz * hx), gy = Math.abs(P.y - (v.y || 0)) < 3;
      v.honk -= dt; if (gy && f > 0 && f < 22 && l < v.t.w / 2 + .8) { want = Math.min(want, Math.max(0, (f - v.t.l / 2 - 2) * 1.3)); if (f < 13 && v.v > 4 && v.honk < 0) { v.honk = rand(3, 7); G.audio.honk(f, v.t.n === 'bus'); } }
      if (horn && gy && f < 0 && f > -30 && l < 2.4 && !v.turn) want = v.t.vmax * 1.7; // hurry up when honked at
      if (v.jolt > 0) { v.jolt -= dt; want = 0; }
      if (!v.turn) {
        const nid = v.d > 0 ? v.e.b : v.e.a, n = G.nodes[nid], end = v.e.len - inset(n), left = end - v.s;
        if (left < 16) want = Math.min(want, 2.5 + Math.max(0, left) * .5);
        if (left < .4) {
          if (!v.next) { const o = n.e.filter(e => e !== v.e && !e.ped && (v.t.n !== 'bus' || e.w > 10)); v.next = o.length ? pick(o) : v.e; }
          const e = v.next, d = e.a === nid ? 1 : -1; v.wait += dt;
          const clear = !W.v.some(o => o !== v && !o.turn && o.e === e && o.d === d && o.s < inset(n) + o.t.l / 2 + v.t.l / 2 + 3);
          if ((!n.busy || v.wait > 12) && clear) {
            n.busy = v; v.wait = 0; const a = at(v.e, v.d, v.s), c = at(e, d, inset(n)), dx = v.e.dx * v.d, dz = v.e.dz * v.d, ex = e.dx * d, ez = e.dz * d;
            const st = dx * ex + dz * ez > .5, k = (c[0] - a[0]) * dx + (c[1] - a[1]) * dz, b = st ? [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2] : [a[0] + dx * k, a[1] + dz * k];
            v.turn = { a, b, c, len: Math.max(4, Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * (st ? 1 : .85), e, d, n }; v.s = 0; v.next = null;
          } else want = 0;
        }
      } else { want = Math.min(want, 7); if (v.s >= v.turn.len) { const t = v.turn; if (t.n.busy === v) t.n.busy = null; v.e = t.e; v.d = t.d; v.s = inset(t.n); v.turn = null; } }
      v.v += clamp(want - v.v, -14 * dt, 5 * dt); if (v.v < 0) v.v = 0; v.s += v.v * dt; pos(v);
      const r = v.t.l / 2 - .6, yy = v.x < G.CLIFF && v.x > -290 ? 0 : 0, a = G.ground(v.x + hx * r, v.z + hz * r, yy), b = G.ground(v.x - hx * r, v.z - hz * r, yy); v.y = (a + b) / 2; v.p = Math.atan2(a - b, 2 * r);
      D.position.set(v.x, v.y, v.z); D.rotation.set(v.p, -v.h, v.jolt > 0 ? Math.sin(v.jolt * 40) * .04 : 0, 'YXZ'); D.scale.setScalar(1); D.updateMatrix(); v.t.mesh.setMatrixAt(v.i, D.matrix);
    }
    for (const t of TYPES) t.mesh.instanceMatrix.needsUpdate = true;

    for (const p of W.peds) {
      const w = p.w, a = w.x1 - w.x0, b = w.z1 - w.z0, L = 2 * (a + b); p.s = (p.s + p.v * dt * (p.hop > 0 ? 0 : 1) + L) % L;
      let s = p.s, x, z, h; if (s < a) { x = w.x0 + s; z = w.z0; h = Math.PI / 2; } else if ((s -= a) < b) { x = w.x1; z = w.z0 + s; h = Math.PI; } else if ((s -= b) < a) { x = w.x1 - s; z = w.z1; h = -Math.PI / 2; } else { x = w.x0; z = w.z1 - (s - a); h = 0; } if (p.v < 0) h += Math.PI;
      const rx = x + p.ox - P.x, rz = z + p.oz - P.z, d2 = rx * rx + rz * rz; if (d2 > 22500) { if (!p.far) { p.far = true; D.scale.setScalar(0); D.updateMatrix(); p.m.setMatrixAt(p.i, D.matrix); } continue; } p.far = false;
      const f = rx * fx + rz * fz, l = rx * -fz + rz * fx, sp = Math.hypot(P.vx, P.vz);
      if (p.hop <= 0 && Math.abs(P.y - .15) < 2 && sp > 3 && f > -1 && f < (horn ? 14 : 3 + sp * .35) && Math.abs(l) < 1.7) { p.hop = 1; const g = Math.sign(l) || 1; p.hx = -fz * g; p.hz = fx * g; if (d2 < 60) G.audio.yelp(); }
      if (p.hop > 0) { p.hop -= dt * .8; if (p.hop > .45) { p.ox += p.hx * dt * 7; p.oz += p.hz * dt * 7; } } else { p.ox *= 1 - dt; p.oz *= 1 - dt; }
      const y = .15 + (p.hop > .45 ? Math.sin((1 - p.hop) / .55 * Math.PI) * .6 : Math.abs(Math.sin(p.s * 3)) * .05);
      D.position.set(x + p.ox, y, z + p.oz); D.rotation.set(0, -h, p.hop > .45 ? .25 : Math.sin(p.s * 3) * .04); D.scale.setScalar(1); D.updateMatrix(); p.m.setMatrixAt(p.i, D.matrix);
    }
    W.pm.instanceMatrix.needsUpdate = W.dm.instanceMatrix.needsUpdate = true;

    for (const j of W.junk) {
      if (j.t <= 0) { const dx = j.x - P.x, dz = j.z - P.z; if (dx * dx + dz * dz < .9 && Math.abs(j.y - P.y) < 1.2) { const s = Math.hypot(P.vx, P.vz); if (s > 2) { j.t = 9; j.vx = P.vx * 1.15 + rand(-3, 3); j.vz = P.vz * 1.15 + rand(-3, 3); j.vy = 3 + s * .22; j.va = rand(6, 14); G.onJunk(s); } } continue; }
      j.t -= dt; if (j.t <= 0) { if (Math.hypot(j.hx - P.x, j.hz - P.z) < 60) { j.t = 2; continue; } j.x = j.hx; j.z = j.hz; j.y = G.ground(j.x, j.z); j.a = 0; putJunk(j); continue; }
      j.vy -= 18 * dt; j.x += j.vx * dt; j.y += j.vy * dt; j.z += j.vz * dt; j.a += j.va * dt; const g = G.ground(j.x, j.z, j.y); if (j.y < g) { j.y = Math.min(g, j.y + 1); j.vy = Math.abs(j.vy) * .4; j.vx *= .6; j.vz *= .6; j.va *= .5; } putJunk(j);
    }
  };
}
