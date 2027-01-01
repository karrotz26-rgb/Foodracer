// The cables over every street in Lima: concrete posts, power lines on top, and below them thick black
// bundles of phone and television cable, with the spare length left hanging in coils.
{
  const { rand, pick, rnd } = G, hyp = Math.hypot;
  G.Cables = class {
    constructor() { this.thin = []; this.fat = []; }
    run(a, b, sag, each) { let q = null; for (let i = 0; i <= 6; i++) { const t = i / 6, p = [G.lerp(a[0], b[0], t), G.lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), G.lerp(a[2], b[2], t)]; if (q) each(q, p); q = p; } }
    wire(a, b, sag = 1) { this.run(a, b, sag, (p, q) => this.thin.push(...p, ...q)); }
    // a flat ribbon turned at an angle: it looks round from the street and costs next to nothing
    bundle(a, b, sag = 1, w = .12) { const l = hyp(b[0] - a[0], b[2] - a[2]) || 1, x = -(b[2] - a[2]) / l * w * .5, z = (b[0] - a[0]) / l * w * .5, y = w * .5; this.run(a, b, sag, (p, q) => { const c = [[p[0] - x, p[1] - y, p[2] - z], [q[0] - x, q[1] - y, q[2] - z], [q[0] + x, q[1] + y, q[2] + z], [p[0] + x, p[1] + y, p[2] + z]]; for (const i of [0, 1, 2, 0, 2, 3]) this.fat.push(...c[i]); }); }
    // everything between two posts; o is the sideways direction of the crossarms
    span(a, b, oa, ob, many = 3) {
      const at = (p, o, s, y) => [p[0] + o[0] * s, y, p[1] + o[1] * s]; for (const s of [-.8, 0, .8]) this.wire(at(a, oa, s, 8.35), at(b, ob, s, 8.35), rand(.35, .7));
      for (let i = 0; i < many; i++) this.bundle(at(a, oa, -.16, 6.5 - i * .34), at(b, ob, -.16, 6.5 - i * .34), rand(.35, 1.05), rand(.07, .17)); this.wire(at(a, oa, -.2, 6), at(b, ob, -.2, 6.1), rand(.9, 1.5));
    }
    build(scene) {
      const mesh = (pts, make) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); return make(g); };
      if (this.thin.length) scene.add(mesh(this.thin, g => new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: G.col('#26222a') }))));
      if (this.fat.length) scene.add(mesh(this.fat, g => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: G.col('#1e1b20'), side: THREE.DoubleSide }))));
    }
  };
  // what hangs on a post besides the wires
  G.postGear = (P, D, x, z, ry, i) => {
    const s = Math.sin(ry), c = Math.cos(ry), at = o => [x + c * o, z - s * o];
    if (i % 7 === 3) { for (const o of [-.42, .42]) { const [a, b] = at(o); P.add('cyl', a, 7.15, b, .62, 1.05, .62, '#8f9692'); P.add('cyl', a, 7.8, b, .12, .3, .12, '#6b4a34'); } P.add('box', x, 6.58, z, 1.7, .1, .5, '#6f7472', ry); } // transformer
    if (i % 2) { const [a, b] = at(-.3); D.add('ring', a, 5.5, b, .8, 1.3, .85, '#1e1b20', ry, 1.571); D.add('ring', a, 5.45, b, .6, 1.3, .65, '#2a262c', ry, 1.571); } // spare cable, rolled up
    if (i % 3 === 0) { const [a, b] = at(-.28); D.add('box', a, 6.1, b, .5, .34, .24, '#2b2d31', ry); } if (i % 4 === 1) { const [a, b] = at(-.2); D.add('box', a, 1.9, b, .34, .5, .22, '#a5a9a6', ry); }
  };

  // customers in every corner of the map: each new one is the best of a few tries at being far from the rest
  G.spreadHomes = (spots, n) => { const gap = s => G.homes.reduce((m, h) => Math.min(m, hyp(h.x - s.x, h.z - s.z)), 1e9); for (let k = 0; G.homes.length < n && k < n * 3; k++) { let best = null, d = 20; for (let i = 0; i < 14; i++) { const s = pick(spots), g = gap(s); if (g > d) { d = g; best = s; } } if (best) G.homes.push(best); } };

  // ---------- posts along every street of a district ----------
  G.powerLines = ({ edges, nodes, pt, P, D, lots, coast, scene, plan }) => {
    const C = new G.Cables(), ends = nodes.map(() => []), far = (a, x, z, r) => (a || []).every(q => hyp(q.x - x, q.z - z) > r); let count = 0;
    const free = (x, z) => far(G.shops, x, z, 3.6) && far(G.homes, x, z, 4) && far(G.gates, x, z, 5) && hyp(x - G.level.start[0], z - G.level.start[1]) > 5 && !G.solidsAt(x, z).some(b => b.seg && b.ax === b.bx && b.az === b.bz && hyp(b.ax - x, b.az - z) < 1.3 + b.r);
    for (const e of edges) {
      if (e.low || e.ramp || e.ravine || e.ring || e.bridge || e.ped) continue;
      const i0 = e.ins[0], i1 = e.len - e.ins[1], mid = pt(e, e.len / 2), poor = plan.wealth && plan.wealth(...mid) === 0, sea = coast(e);
      for (const o of sea ? [-sea] : poor && e.w < 18 ? [1, -1] : [e.id % 2 ? 1 : -1]) {
        const off = o * (e.w / 2 + .5), ry = -Math.atan2(e.dx, -e.dz), arm = [-e.dz, e.dx]; let prev = null, first = null;
        for (let s = i0 + (o > 0 ? 5.75 : 12.25); s < i1 - 2; s += 25) { // halfway between the trees
          let x, z, ok = false; for (const d of [0, 2.4, -2.4, 4.6]) { [x, z] = pt(e, s + d, off); if (free(x, z)) { ok = true; break; } } if (!ok) continue;
          const i = count++; P.add('cyl', x, 4.4, z, .28, 8.8, .28, '#a19d94'); P.add('box', x, 8.25, z, 2, .13, .13, '#8f8b83', ry); for (const q of [-.8, 0, .8]) D.add('cyl', x + arm[0] * q, 8.38, z + arm[1] * q, .1, .2, .1, '#6b4a34'); G.postGear(P, D, x, z, ry, i); G.solidSeg(x, z, x, z, .16, -1, 8);
          const here = { p: [x, z], arm }; if (prev) C.span(prev.p, here.p, arm, arm, poor ? 5 : e.w > 18 ? 4 : 3); else first = here; prev = here;
          // a line into some of the houses
          if (i % 2 === 0) { let n = 0; for (const l of lots) { if (n > (poor ? 2 : 1)) break; const d = hyp(l.x - x, l.z - z); if (d < 15 && d > 2) { n++; C.wire([x, 6.3, z], [l.x + l.nx * .1, Math.min(l.h - .4, rand(4.2, 5.4)), l.z + l.nz * .1], .35); } } }
        }
        if (first) { ends[e.a].push({ ...first, e }); ends[e.b].push({ ...prev, e }); }
      }
    }
    // over the crossings: every line goes on to the nearest post of another street
    const done = new Set(); for (const q of ends) for (const a of q) { let best = null, d = 48; for (const b of q) { if (b.e === a.e) continue; const l = hyp(a.p[0] - b.p[0], a.p[1] - b.p[1]); if (l > 3 && l < d) { d = l; best = b; } } if (!best) continue; const k = [a.p, best.p].map(p => p.map(Math.round).join()).sort().join('|'); if (done.has(k)) continue; done.add(k); C.span(a.p, best.p, a.arm, best.arm, 3); }
    G.posts = count; C.build(scene);
  };
}
