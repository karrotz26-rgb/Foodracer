// Batalla: a room where orders can be stolen and tomatoes fly.
//
// Everything travels inside the position string that each phone already sends ten times a second, as six
// small numbers (see tail). Nobody can write for somebody else, so:
//   - a thief only asks. The phone being robbed hands the order over, once, to whoever asked first,
//     and keeps saying so for a few seconds. An order can therefore get lost, but never doubled.
//   - whoever throws decides whether it hit, by what their own screen showed. The phone that was hit
//     decides what that does, so riders on Easy are treated more gently whoever throws.
G.makeBattle = ({ scene, P, S, aim, say, stunt, zap, easy, bump }) => {
  const { clamp, lerp, wrap } = G, hyp = Math.hypot, N = G.net, L = G.lang, $ = id => document.getElementById(id), B = { on: false, ammo: 0, grab: 0 };
  let id = 0, shield = 0, immune = 0, req = null, prey = null, give = null, shots = 0, shot = 0, hit = 0, warned = 0, seen = {}, motion = {}, crates = null, flying = [], stains = [], tomato, stain, cooling = 0, held = false, hinted = false;
  const name = s => N.riders[s]?.name || '…', me = () => N.slot, max = () => easy() ? 6 : 5, pose = s => G.room.pose[s];

  // ---------- crates of tomatoes: first by the fruit shops, then spread over the whole district ----------
  const wall = (x, z) => { let m = 9; for (const b of G.solidsAt(x, z)) { if (b.y0 > 2 || b.y1 < .2) continue; let d; if (b.seg) { const sx = b.bx - b.ax, sz = b.bz - b.az, l = sx * sx + sz * sz, t = l ? clamp(((x - b.ax) * sx + (z - b.az) * sz) / l, 0, 1) : 0; d = hyp(x - b.ax - sx * t, z - b.az - sz * t) - b.r; } else d = hyp(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1)); m = Math.min(m, d); } return m; };
  const spots = () => {
    const far = (a, x, z, r) => (a || []).every(q => hyp(q.x - x, q.z - z) > r), all = [];
    for (const e of G.edges) { if (e.ped || e.low || e.ring || e.bridge || e.ramp || e.ravine) continue; const A = G.nodes[e.a]; for (const o of [-1, 1]) for (let s = 20; s < e.len - 20; s += 8) { const off = o * (e.w / 2 - 2.7), x = A.x + e.dx * s - e.dz * off, z = A.z + e.dz * s + e.dx * off; if (Math.abs(G.ground(x, z)) < .1 && wall(x, z) > 1.5 && far(G.shops, x, z, 10) && far(G.homes, x, z, 8) && far(G.kick, x, z, 9) && far(G.stands, x, z, 5)) all.push({ x, z }); } }
    const out = [], near = f => all.reduce((a, b) => hyp(b.x - f.x, b.z - f.z) < hyp(a.x - f.x, a.z - f.z) ? b : a); if (!all.length) return out;
    for (const f of G.fruit || []) { if (out.length >= 7) break; const q = near(f); if (hyp(q.x - f.x, q.z - f.z) < 22 && far(out, q.x, q.z, 45)) out.push(q); }
    const gap = q => out.reduce((m, o) => Math.min(m, hyp(o.x - q.x, o.z - q.z)), 1e9); if (!out.length) out.push(near({ x: G.level.start[0] + 40, z: G.level.start[1] })); while (out.length < 20) { const q = all.reduce((a, b) => gap(b) > gap(a) ? b : a); if (gap(q) < 30) break; out.push(q); } return out;
  };
  const shape = f => { const b = new G.Builder(null, 0); f(b); return b.single(); }, mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: G.col('#3a0c08'), emissiveIntensity: G.level.night ? 1.6 : .5 });
  const build = () => {
    const RED = ['#e0301e', '#c8201a', '#f04a2a'], box = shape(b => { for (const [x, z, w, d] of [[0, .45, 1.5, .07], [0, -.45, 1.5, .07], [.72, 0, .07, .9], [-.72, 0, .07, .9]]) for (const y of [.14, .36, .58]) b.add('box', x, y, z, w, .17, d, y > .3 && y < .5 ? '#d9a860' : '#c08a44'); for (const x of [-.72, .72]) for (const z of [-.45, .45]) b.add('box', x, .38, z, .12, .76, .12, '#8a5a2a'); for (let i = 0; i < 11; i++) { const x = (i % 4 - 1.5) * .34, z = ((i >> 2) - 1) * .27, y = .66 + (i % 3) * .07; b.add('orb', x, y, z, .36, .31, .36, RED[i % 3]); b.add('pyr', x, y + .15, z, .14, .05, .14, '#3f8a34'); } });
    const ring = new THREE.RingGeometry(1.9, 2.35, 32).rotateX(-Math.PI / 2), rm = new THREE.MeshBasicMaterial({ color: G.col('#ff3a24'), transparent: true, opacity: .85, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -9 });
    crates = spots().map(q => { const g = new THREE.Group(), m = new THREE.Mesh(box, mat), r = new THREE.Mesh(ring, rm); m.castShadow = true; g.add(m, r); r.position.y = .05; g.position.set(q.x, G.ground(q.x, q.z), q.z); scene.add(g); return { ...q, g, m, off: 0 }; });
    tomato = shape(b => { b.add('orb', 0, 0, 0, .5, .44, .5, '#e0301e'); b.add('pyr', 0, .2, 0, .26, .08, .26, '#3f8a34'); b.add('cyl', 0, .26, 0, .05, .12, .05, '#3f8a34'); }); const s = new THREE.Shape(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, r = i % 2 ? .62 : 1 + Math.sin(i * 2.7) * .35; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } stain = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2);
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(tomato, mat); m.visible = false; m.castShadow = true; scene.add(m); flying.push({ m, t: -1 }); const q = new THREE.Mesh(stain, new THREE.MeshBasicMaterial({ color: G.col('#c8201a'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8 })); q.visible = false; scene.add(q); stains.push({ m: q, t: 0 }); }
  };

  const button = () => { const b = document.querySelector('[data-k=horn]'), on = B.on; b.classList.toggle('toma', on); b.classList.toggle('none', on && !B.ammo); b.dataset.n = B.ammo; const t = on && B.ammo ? 'Tomate|Tomato|en' : 'Bocina|Horn|en'; if (b.dataset.t !== t) { b.dataset.t = t; L.set(b, t.split('|')); } };
  B.start = on => { B.on = on; document.body.classList.toggle('batalla', on); if (on && !crates) build(); for (const c of crates || []) { c.g.visible = on; c.off = 0; } for (const f of flying) { f.t = -1; f.m.visible = false; } for (const s of stains) { s.t = 0; s.m.visible = false; } id = shots = shot = hit = 0; shield = immune = warned = cooling = 0; req = prey = give = null; B.grab = 0; B.ammo = on ? 2 : 0; P.slow = 0; seen = {}; motion = {}; $('splat').className = ''; button(); };
  B.busy = () => !!req;
  // a fresh order is safe for a moment, so that nobody is robbed on the doorstep
  B.got = o => { if (!B.on) return; o.id = id = id % 89 + 1; shield = Math.max(shield, S.t + (easy() ? 10 : 4)); };
  B.safe = () => B.on && !!S.order && S.t < shield;
  B.dots = () => B.on && B.ammo < max() ? crates.filter(c => c.off <= 0).map(c => [c.x, c.z, '#ff3a24']) : [];

  // ---------- what is said, and what is heard ----------
  // carrying (order number x 3, plus 0 safe, 1 can be robbed, 2 the same on Easy), asking (whom, which
  // order), giving (to whom, which order) and what it is, last throw (number, at whom), last hit
  B.tail = () => { const o = S.order, g = give && N.now() < give.until ? give : null; return ',' + [o ? (o.id || 0) * 3 + (S.t < shield ? 0 : easy() ? 2 : 1) : 0, req ? (req.slot + 1) * 100 + req.id : 0, g ? g.to : 0, g ? g.what : 0, shot, hit].join(); };
  B.state = s => { const c = seen[s]?.c || 0; return c ? c % 3 ? 1 : 2 : 0; }; // 0 nothing, 1 can be robbed, 2 safe for now
  B.gone = s => { delete seen[s]; delete motion[s]; };
  B.hear = (s, [c, r, g, what, t, h]) => {
    if (!B.on) return; const old = seen[s]; seen[s] = { c, t, h }; const mine = v => Math.floor(v / 100) - 1 === me();
    if (r && mine(r) && S.order && S.order.id === r % 100 && S.t >= shield && S.mode === 'play') robbed(s);
    if (g && mine(g) && req && req.slot === s && req.id === g % 100) { req = null; B.grab = 0; if (!S.order && S.mode === 'play') loot(s, what); }
    if (!old) return; if (t && t !== old.t) { const to = t % 10 - 1, a = pose(s); if (a) toss(s, a, a.h, to, false); } if (h && h !== old.h && mine(h)) splat(s);
  };
  const robbed = s => { const o = S.order; give = { to: (s + 1) * 100 + o.id, what: ((G.shops.indexOf(o.shop) * 100 + G.homes.indexOf(o.to)) * 1000 + clamp(Math.round(o.left), 0, 999)) * 100 + Math.round(S.food * 99), until: N.now() + 4000 }; S.order = null; S.load = 0; shield = S.t + (easy() ? 30 : 15); aim(); G.audio.fail(); bump(.6); zap(['¡CHOROS!', '¡OYE!'], true); say(['¡Te robaron!', 'You got robbed!'], [`${name(s)} se llevó tu pedido. ¡Recupéralo!`, `${name(s)} took your order. Get it back!`], 2.6, 'bad'); };
  const loot = (s, v) => {
    const food = v % 100 / 99, left = Math.floor(v / 100) % 1000, k = Math.floor(v / 1e5), shop = G.shops[Math.floor(k / 100)], to = G.homes[k % 100]; if (!shop || !to) return;
    const d = G.plan(P.x, P.z, P.y, P.h, to).len, T = (d / 10.5 + 9) * G.level.time * (easy() ? 1.9 : 1); S.order = { shop, to, d: Math.max(d, 180), T, left: Math.max(T * .7, Math.min(T, left)), gold: false, stolen: true }; S.food = Math.max(.3, food); B.got(S.order); shield = S.t + (easy() ? 14 : 6); S.load = 0; aim(); G.audio.gold(); $('o-img').src = G.dishArt(shop.dish);
    say(['¡Robado!', 'Stolen!'], [`Era de ${name(s)}. Vale la mitad más: ¡corre!`, `It was ${name(s)}’s. Worth half as much again: run!`], 2.4, 'top');
  };
  const splat = s => {
    if (S.t < immune || S.mode !== 'play') return; const e = easy(); immune = S.t + (e ? 9 : 4); P.slow = e ? .6 : 1.5; if (S.order) S.food = Math.max(0, S.food - (e ? .06 : .18)); bump(.5); G.audio.splat(); zap(['¡SPLAT!', '¡PLAF!'], true); if (navigator.vibrate) try { navigator.vibrate(90); } catch {}
    const w = $('splat'); w.className = ''; void w.offsetWidth; w.style.setProperty('--d', e ? '1.5s' : '2.8s'); w.className = 'on'; say(['¡Tomatazo!', 'Splat!'], [`de ${name(s)}`, `from ${name(s)}`], 1.1, 'bad');
  };

  // ---------- throwing ----------
  const speed = s => motion[s] || { vx: 0, vz: 0 };
  const toss = (from, a, h, to, mine) => {
    const f = flying.find(q => q.t < 0); if (!f) return; const own = from === me(), p = to === me() ? { x: P.x, y: P.y, z: P.z } : to >= 0 ? pose(to) : null, v = to === me() ? P : speed(to), d0 = p ? hyp(p.x - a.x, p.z - a.z) : 26, T = clamp(d0 / 27, .28, 1.6);
    f.a = [a.x + Math.sin(h) * (own ? .9 : .3), a.y + 1.35, a.z - Math.cos(h) * (own ? .9 : .3)]; f.b = p ? [p.x + v.vx * T, p.y + 1, p.z + v.vz * T] : [a.x + Math.sin(h) * 26, a.y + .1, a.z - Math.cos(h) * 26]; Object.assign(f, { t: 0, T, to, mine, hop: .7 + d0 * .045 }); f.m.visible = true; f.m.scale.setScalar(own ? .8 : 1.1);
  };
  const throwIt = () => {
    if (cooling > 0) return; cooling = .4; B.ammo--; button(); const wide = easy() ? 1.05 : .65; let best = -1, q = 1e9;
    for (let s = 0; s < 4; s++) { const p = s === me() ? null : pose(s); if (!p || Math.abs(p.y - P.y) > 6) continue; const d = hyp(p.x - P.x, p.z - P.z), a = Math.abs(wrap(Math.atan2(p.x - P.x, -(p.z - P.z)) - P.h)); if (d > 45) continue; const c = d + (a < wide || d < 5 ? 0 : a > 2.3 && d < 24 ? 16 : 1e9); if (c < q) { q = c; best = s; } } // ahead, or close behind
    if (q >= 1e9) best = -1; shots = shots % 89 + 1; shot = shots * 10 + best + 1; toss(me(), P, P.h, best, true); G.audio.toss();
  };
  const land = f => {
    f.t = -1; f.m.visible = false; const s = stains.reduce((a, b) => b.t < a.t ? b : a), [x, , z] = f.b, y = f.b[1] > 0 ? 0 : G.LOW; s.t = 7; s.m.visible = true; s.m.position.set(x, G.ground(x, z, f.b[1] - 1) + .05, z); s.m.rotation.y = x * 7; s.m.scale.setScalar(.7); if (hyp(x - P.x, z - P.z) < 40) G.audio.thud();
    if (!f.mine || f.to < 0) return; const p = pose(f.to); if (p && hyp(p.x - x, p.z - z) < (easy() ? 4.2 : 3)) { hit = (f.to + 1) * 100 + shots; stunt(['¡Tomatazo!', 'splat'], 25); zap(['¡SPLAT!', '¡PLAF!']); }
  };

  // ---------- every step while riding ----------
  // returns true when the horn button has been used for a tomato
  B.step = (dt, press) => {
    if (!B.on) return false; cooling -= dt; if (P.slow > 0) P.slow -= dt; const fire = press && !held && B.ammo > 0 && S.mode === 'play'; held = press; if (fire) throwIt();
    for (const c of crates) { if (c.off > 0) { c.off -= dt; continue; } if (B.ammo < max() && Math.abs(P.y) < 2.5 && hyp(c.x - P.x, c.z - P.z) < (easy() ? 4.4 : 3.1)) { c.off = 18; B.ammo = Math.min(max(), B.ammo + 3); button(); G.audio.pickup(); if (!hinted) { hinted = true; say(['¡Tomates!', 'Tomatoes!'], ['Apunta a un amigo y toca Tomate', 'Face a friend and tap Tomato', 'en'], 1.8, 'top'); } } }
    for (const f of flying) if (f.t >= 0 && (f.t += dt) >= f.T) land(f);
    // robbing: stay close to somebody who carries an order, with empty hands
    if (req && N.now() - req.at > 2600) { req = null; B.grab = 0; } if (req) return fire;
    let who = -1, near = easy() ? 7 : 4.6; if (!S.order && S.mode === 'play') for (let s = 0; s < 4; s++) { const p = s !== me() && B.state(s) === 1 && pose(s); if (!p || Math.abs(p.y - P.y) > 2.5) continue; const d = hyp(p.x - P.x, p.z - P.z); if (d < near) { near = d; who = s; } }
    if (who >= 0) { if (prey !== who) { prey = who; B.grab = 0; } B.grab += dt / ((easy() ? .5 : .75) * (seen[who].c % 3 === 2 ? 2.2 : 1)); if (B.grab >= 1) { B.grab = 1; req = { slot: who, id: Math.floor(seen[who].c / 3), at: N.now() }; G.audio.blip(); } } else { B.grab = Math.max(0, B.grab - dt * 1.6); if (!B.grab) prey = null; }
    // somebody is after my order
    if (S.order && S.t >= shield && S.t > warned) for (let s = 0; s < 4; s++) { const p = s !== me() && !B.state(s) && pose(s); if (p && Math.abs(p.y - P.y) < 3 && hyp(p.x - P.x, p.z - P.z) < 15) { warned = S.t + 14; say(['¡Cuidado!', 'Watch out!'], [`${name(s)} quiere tu pedido`, `${name(s)} is after your order`], 1.3, 'bad'); break; } }
    return fire;
  };
  B.draw = (dt, t) => {
    if (!B.on) return; for (let s = 0; s < 4; s++) { const p = pose(s); if (!p || s === me()) { delete motion[s]; continue; } const m = motion[s]; if (!m) { motion[s] = { x: p.x, z: p.z, vx: 0, vz: 0 }; continue; } if (dt > 0) { const k = Math.min(1, dt * 7), vx = (p.x - m.x) / dt, vz = (p.z - m.z) / dt; if (hyp(vx, vz) < 60) { m.vx = lerp(m.vx, vx, k); m.vz = lerp(m.vz, vz, k); } m.x = p.x; m.z = p.z; } }
    crates.forEach((c, i) => { c.g.visible = c.off <= 0; if (c.off <= 0) { c.m.position.y = .35 + Math.sin(t * 2.4 + i) * .12; c.m.rotation.y = t * .9 + i; c.m.scale.setScalar(1.35); } });
    for (const f of flying) if (f.t >= 0) { const u = Math.min(1, f.t / f.T); f.m.position.set(lerp(f.a[0], f.b[0], u), lerp(f.a[1], f.b[1], u) + f.hop * 4 * u * (1 - u), lerp(f.a[2], f.b[2], u)); f.m.rotation.set(t * 9, t * 4, 0); }
    for (const s of stains) if (s.t > 0) { s.t -= dt; s.m.material.opacity = Math.min(.9, s.t * .6); s.m.visible = s.t > 0; if (s.m.scale.x < 1) s.m.scale.addScalar(dt * 2); }
  };
  B.crates = () => crates; return G.battle = B;
};
