// Riding, deliveries, scoring, HUD and the frame loop.
{
  const { clamp, lerp, wrap, pick } = G, $ = id => document.getElementById(id);
  const TOUCH = matchMedia('(pointer:coarse)').matches;
  if (TOUCH) document.body.classList.add('touch');

  const LV = G.level, V3 = a => new THREE.Vector3(...a);

  // ---------- scene ----------
  const R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
  R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = LV.exposure; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.autoClear = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(72, 1, .25, 1500), rear = new THREE.PerspectiveCamera(50, 1.6, .5, 1500);
  cam.rotation.order = rear.rotation.order = 'YXZ'; scene.fog = new THREE.Fog(G.col(LV.fog[0]), LV.fog[1], LV.fog[2]);
  scene.add(new THREE.HemisphereLight(G.col(LV.hemi[0]), G.col(LV.hemi[1]), LV.hemi[2]));
  const sun = new THREE.DirectionalLight(G.col(LV.sunCol), LV.sunI), SUN = V3(LV.sun).normalize();
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 10, far: 260 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; scene.add(sun, sun.target);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { s: { value: SUN }, disc: { value: LV.disc ?? 1 }, c0: { value: V3(LV.sky[0]) }, c1: { value: V3(LV.sky[1]) }, c2: { value: V3(LV.sky[2]) }, c3: { value: V3(LV.sky[3]) }, c4: { value: V3(LV.sky[4]) } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 s,c0,c1,c2,c3,c4;uniform float disc;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(c0,c1,smoothstep(0.,.16,y));c=mix(c,c2,smoothstep(.1,.62,y));float a=max(dot(v,s),0.);
    vec2 q=v.xz/(y+.18)*2.;float k=n(q)*.55+n(q*2.3)*.3+n(q*5.)*.15;c=mix(c,c3,smoothstep(.5,.8,k)*.6*smoothstep(.02,.2,y));c+=c4*pow(a,18.)*.45+vec3(1.,.9,.7)*smoothstep(.9988,.9993,a)*disc;gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }` })); sky.frustumCulled = false; scene.add(sky);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1500, 2600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, s: { value: SUN }, f: { value: G.col(LV.fog[0]) }, w0: { value: V3(LV.sea[0]) }, w1: { value: V3(LV.sea[1]) }, w2: { value: V3(LV.sea[2]) }, foam: { value: LV.river ? 0 : .75 } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float t;uniform vec3 s,f,w0,w1,w2;uniform float foam;void main(){vec2 p=w.xz;vec3 n=normalize(vec3(sin(p.x*.35+t*1.3)*.09+sin(p.x*.9+p.y*.6-t*2.)*.07,1.,sin(p.y*.5+t)*.07+sin(p.y*1.3-p.x*.4+t*1.7)*.06));vec3 v=normalize(cameraPosition-w);float fr=pow(1.-max(dot(v,n),0.),3.);vec3 c=mix(w0,w1,fr);c+=w2*pow(max(dot(reflect(-v,n),s),0.),60.)*1.4;
    float e=p.x+346.+sin(p.y*.08+t*.5)*3.;float b=smoothstep(3.5,0.,abs(mod(-e+t*3.,24.)-3.))*smoothstep(-75.,-5.,e);c=mix(c,vec3(.95,.9,.84),b*foam);c=mix(c,f,smoothstep(200.,900.,length(cameraPosition-w)));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }` })); sea.position.set(-1090, G.LOW - .55, 0); scene.add(sea); sea.visible = !LV.dry;
  // garua: Lima's fine drizzle, a box of short streaks that follows the rider
  const RAIN = 420, rain = LV.drizzle && new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(RAIN * 6), 3)), new THREE.LineBasicMaterial({ color: G.col('#e4eaec'), transparent: true, opacity: .32, fog: false, depthWrite: false })), drops = rain && Array.from({ length: RAIN }, () => [Math.random() * 24, Math.random() * 11, Math.random() * 24]); if (rain) { rain.frustumCulled = false; scene.add(rain); }
  const stepRain = dt => { const a = rain.geometry.attributes.position, m = (v, n) => ((v % n) + n) % n, x0 = cam.position.x - 12, y0 = cam.position.y - 3, z0 = cam.position.z - 12; drops.forEach((d, i) => { d[1] -= dt * 5; const x = x0 + m(d[0] - x0, 24), y = y0 + m(d[1] - y0, 11), z = z0 + m(d[2] - z0, 24), k = .012; a.setXYZ(i * 2, x, y, z); a.setXYZ(i * 2 + 1, x + P.vx * k + .02, y + .13, z + P.vz * k); }); a.needsUpdate = true; };
  G.buildCity(scene); G.initLife(scene);
  const head = LV.night && new THREE.SpotLight(G.col('#ffe6bc'), 3.4, 62, .5, .75, 1.1); if (head) scene.add(head, head.target); // our own headlamp

  // target marker and the arrows painted along the route
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 34, 32, 1, true).translate(0, 17, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color() } }, vertexShader: 'varying float y;void main(){y=position.y/34.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;uniform vec3 c;void main(){gl_FragColor=vec4(c,pow(1.-y,2.2)*.75);}' }));
  const others = []; for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(beam.geometry, beam.material.clone()); b.scale.set(.6, .7, .6); others.push(b); scene.add(b); } scene.add(beam);
  const ah = new THREE.Shape(); [[0, 1.1], [1.2, -.1], [1.2, -.9], [0, .3], [-1.2, -.9], [-1.2, -.1]].forEach(([x, y], i) => i ? ah.lineTo(x, y) : ah.moveTo(x, y));
  const arrows = new THREE.InstancedMesh(new THREE.ShapeGeometry(ah).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8 }), 22); arrows.frustumCulled = false; scene.add(arrows);
  const gbeam = new THREE.Mesh(beam.geometry, beam.material.clone()); gbeam.scale.set(.72, 1.7, .72); gbeam.visible = false; scene.add(gbeam);
  const C = G.makeCockpit(R), tmp = new THREE.Object3D();
  C.sun.position.copy(SUN);

  $('c').addEventListener('webglcontextlost', e => e.preventDefault()); $('c').addEventListener('webglcontextrestored', () => location.reload());

  const L = G.lang, FREE = ['Paseo libre', 'Free ride'], WORK = ['¡A trabajar!', 'Time to work!'];
  // ---------- state ----------
  const P = G.P = { x: 0, y: 0, z: -95, vx: 0, vy: 0, vz: 0, h: 0, steer: 0, lean: 0, turbo: .4, air: 0, ground: true, inv: 0, pitch: 0, bob: 0, drift: false, boost: false };
  const S = G.S = { mode: 'title', free: false, score: 0, clock: 0, combo: 0, best: 0, order: null, target: null, load: 0, food: 1, done: 0, fast: 0, stunts: 0, streak: 0, streakT: 0, t: 0, lastShop: null };
  // Easy mode: about half the speed, gentler steering, stops by itself at each light, more time, and
  // food that spills less. Each player chooses it on their own phone, also in a race with friends.
  let easy = false; try { easy = localStorage.getItem('altoque-easy') === '1'; } catch {}
  const bestKey = l => l.best + (easy ? '-easy' : ''), readBest = l => { try { return +localStorage.getItem(bestKey(l)) || 0; } catch { return 0; } }; // easy scores keep their own record
  const I = G.I = { go: 0, l: 0, r: 0, gas: 0, brake: 0, turbo: 0, slide: 0, horn: 0, tap: 0 /* a tap too short for a step to notice */, ax: 0 }; let shake = 0, hornT = 0, route = null, routeLen = 0, navT = 0, phoneT = 0, kick = 0, fov = 72;

  const reset = () => { Object.assign(P, { x: LV.start[0], y: 0, z: LV.start[1], bob: 0, vx: 0, vy: 0, vz: 0, h: LV.start[2], steer: 0, turbo: .4, air: 0, inv: 0 }); Object.assign(S, { score: 0, clock: easy ? 120 : 75, combo: 0, order: null, load: 0, food: 1, done: 0, fast: 0, stunts: 0, streak: 0, streakT: 0, lastShop: null });
    const R = S.race; if (R) { const b = 1 + R.slot * 3, o = R.slot % 2 ? 1.1 : -1.1, s = Math.sin(P.h), c = Math.cos(P.h); P.x += -s * b + c * o; P.z += c * b + s * o; S.clock = R.secs; S.cd = 9; } aim(); };
  const aim = () => { const gold = !S.order && S.race && G.room.goldShop(), close = gold && G.shops.some(s => s !== S.lastShop && Math.hypot(s.x - P.x, s.z - P.z) < 22); S.target = S.order ? S.order.to : gold && !close ? gold : G.shops.filter(s => s !== S.lastShop).reduce((a, b) => { const d = q => Math.abs(q.x - P.x) + Math.abs(q.z - P.z) + Math.abs(P.y) * 6; return d(a) < d(b) ? a : b; }); navT = 0; };
  G.newGame = (free = S.free, race = null) => { S.free = free; S.race = race; document.body.classList.toggle('free', free); G.battle.start(!!race?.battle); reset(); S.mode = 'play'; document.body.dataset.mode = 'play'; G.audio.start(); G.audio.hush(false); G.audio.ride(); race?.free ? say(FREE, ['Sin reloj. ¡A pasear con tus amigos!', 'No clock. Ride around with your friends!', 'en'], 2.6) : race?.battle ? say(['¡Batalla!', 'Battle!'], ['Roba pedidos y lanza tomates. 4 minutos', 'Steal orders and throw tomatoes. 4 minutes'], 2.2) : race ? say(L.name(LV), ['3 minutos. ¡El mejor puntaje gana!', '3 minutes. Best score wins!'], 1.8) : free ? say(FREE, ['Sin reloj. Explora, o sigue las flechas a un pedido', 'No clock. Explore, or follow the arrows for an order', 'en'], 3.5) : say(WORK, ['Sigue las flechas rosadas y para en la luz', 'Follow the pink arrows and stop in the light', 'en'], 3); $('c').focus(); };

  // ---------- navigation ----------
  const plan = (x, z, y, h, T) => {
    const N = G.nodes, d = new Float64Array(N.length).fill(1e9), nx = new Int16Array(N.length).fill(-1), done = new Uint8Array(N.length), te = T.e; d[te.a] = T.s; d[te.b] = te.len - T.s;
    for (;;) { let u = -1; for (let i = 0; i < N.length; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i; if (u < 0) break; done[u] = 1; for (const e of N[u].e) { const v = e.a === u ? e.b : e.a, q = d[u] + e.len; if (q < d[v]) { d[v] = q; nx[v] = u; } } }
    const p = G.nearest(x, z, y), e = p.e, f = Math.sin(h) * e.dx - Math.cos(h) * e.dz; const pts = [{ x: p.x, z: p.z }]; let len;
    const ca = p.s + d[e.a] + (f > .3 && p.s > 6 ? 22 : 0), cb = e.len - p.s + d[e.b] + (f < -.3 && e.len - p.s > 6 ? 22 : 0);
    if (e === te) len = Math.abs(p.s - T.s); else { let n = ca < cb ? e.a : e.b; len = (ca < cb ? p.s : e.len - p.s) + d[n]; for (; n >= 0; n = nx[n]) pts.push({ x: N[n].x, z: N[n].z, n }); }
    const A = N[te.a]; pts.push({ x: A.x + te.dx * T.s, z: A.z + te.dz * T.s }); pts[pts.length - 1].end = true; return { pts, len };
  };
  G.plan = plan;
  const nav = () => {
    const T = S.target; if (!T) return; const r = plan(P.x, P.z, P.y, P.h, T); route = r.pts; routeLen = r.len; guide = laneOf(route, T);
    let i = 1; while (i < route.length - 1 && Math.hypot(route[i].x - P.x, route[i].z - P.z) < 6) i++; const a = route[i], h0 = Math.atan2(a.x - P.x, -(a.z - P.z)), off = wrap(h0 - P.h), dist = Math.hypot(a.x - P.x, a.z - P.z);
    let ang = 0, txt = null, D = dist; if (Math.abs(off) > 2) { ang = 180; txt = ['Da la vuelta', 'Turn around']; D = 0; } else {
      let j = i; while (j < route.length - 1) { const p = j === i ? P : route[j - 1], q = route[j], n = route[j + 1], w = wrap(Math.atan2(n.x - q.x, -(n.z - q.z)) - Math.atan2(q.x - p.x, -(q.z - p.z))); if (Math.abs(w) > .6 && Math.hypot(n.x - q.x, n.z - q.z) > 2) { ang = w > 0 ? 90 : -90; const e = G.edges.find(e => (e.a === q.n && e.b === n.n) || (e.b === q.n && e.a === n.n)) || T.e; txt = w > 0 ? ['Derecha en ' + e.n, 'Right on ' + e.n] : ['Izquierda en ' + e.n, 'Left on ' + e.n]; break; } D += Math.hypot(n.x - q.x, n.z - q.z); j++; }
      if (!txt) { txt = S.order ? ['Cliente adelante', 'Customer ahead'] : T.name; } }
    L.set($('nav-t'), txt); $('nav-d').textContent = D ? Math.round(D / 5) * 5 + ' m' : ''; $('nav-a').style.transform = `rotate(${ang}deg)`;
  };
  // the route runs down the middle of each street; the arrows belong in the right-hand lane, clear of any divider
  let guide = []; const laneOf = (pts, T) => {
    const o = [], at = (x, z) => { const l = o[o.length - 1]; if (!l || Math.hypot(l.x - x, l.z - z) > .5) o.push({ x, z }); };
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); if (l < .1) continue; const e = b.end ? T.e : a.n === undefined ? G.nearest(P.x, P.z, P.y).e : G.edges.find(e => (e.a === a.n && e.b === b.n) || (e.b === a.n && e.a === b.n)) || T.e, dx = (b.x - a.x) / l, dz = (b.z - a.z) / l, w = e.ped ? 0 : e.lane ?? (e.one ? 0 : Math.min(e.w / 4 + .1, 3.6)), ins = n => n === undefined ? 0 : Math.min(l * .4, e.ins ? e.ins[n === e.a ? 0 : 1] : G.nodes[n].w / 2 + 1), s0 = ins(a.n), s1 = l - (b.end ? 0 : ins(b.n)); at(a.x + dx * s0 - dz * w, a.z + dz * s0 + dx * w); at(a.x + dx * s1 - dz * w, a.z + dz * s1 + dx * w); if (b.end && (T.x - b.x) * -dz + (T.z - b.z) * dx > 0) at(T.x, T.z); }
    return o;
  };
  const drawArrows = () => {
    let n = 0; if (route && S.mode !== 'over') { let s = 16 - (S.t * 5 % 8), acc = 0; const pts = guide; for (let i = 0; i < pts.length - 1 && n < 22; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); if (l < .1) continue; const dx = (b.x - a.x) / l, dz = (b.z - a.z) / l; while (s < acc + l && n < 22) { const q = s - acc, x = a.x + dx * q, z = a.z + dz * q, y = G.refY(x, z, dx, dz), g = G.ground(x, z, y); tmp.position.set(x, g + .07, z); tmp.rotation.set(Math.atan2(G.ground(x + dx * .8, z + dz * .8, y) - G.ground(x - dx * .8, z - dz * .8, y), 1.6), -Math.atan2(dx, -dz), 0, 'YXZ'); tmp.updateMatrix(); arrows.setMatrixAt(n++, tmp.matrix); s += 8; } acc += l; } }
    arrows.count = n; arrows.instanceMatrix.needsUpdate = true;
  };

  // ---------- scoring ----------
  const say = (a, b = '', t = 1.8, cls = '', art = '') => { const m = $('msg'); $('msg-i').hidden = !art; if (art) $('msg-i').src = art; m.className = ''; void m.offsetWidth; L.set($('msg-a'), a); L.set($('msg-b'), b); m.className = 'on ' + cls; say.t = t; };
  // comic sound effects
  let zapT = 0; const zap = (words, big) => { if (S.mode !== 'play' || !inkOn || S.t < zapT) return; zapT = S.t + .5; const e = document.createElement('div'), b = document.createElement('b'); b.textContent = pick(words); e.append(b); e.className = big ? 'zap big' : 'zap'; e.style.left = 50 + (Math.random() < .5 ? -1 : 1) * (14 + Math.random() * 12) + '%'; e.style.top = 30 + Math.random() * 16 + '%'; e.style.setProperty('--r', (Math.random() * 30 - 15) + 'deg'); $('zaps').append(e); setTimeout(() => e.remove(), 750); };
  const stunt = (n, pts) => { if (S.mode !== 'play') return; S.streak = S.streakT > 0 ? Math.min(9, S.streak + 1) : 1; S.streakT = 3; const v = pts * S.streak; S.score += v; S.stunts += v; P.turbo = Math.min(1, P.turbo + .13); const e = document.createElement('div'); L.set(e, L.add(n, ` +${v}` + (S.streak > 1 ? `  x${S.streak}` : ''))); $('stunts').prepend(e); setTimeout(() => e.remove(), 1500); while ($('stunts').children.length > 4) $('stunts').lastChild.remove(); G.audio.blip(); };
  const hurt = v => { P.inv = .7; shake = Math.min(1, .25 + v * .035); G.audio.crash(v); zap(['¡PUM!', '¡CRASH!', '¡ZAS!'], v > 9); S.streakT = 0; if (S.order) { S.food = Math.max(0, S.food - clamp(v * .014, .04, .3) * (easy ? .4 : 1)); } if (navigator.vibrate && TOUCH) try { navigator.vibrate(60); } catch {} };
  G.onJunk = s => { G.audio.knock(); shake = Math.max(shake, .16); P.vx *= .95; P.vz *= .95; zap(['¡PAF!', '¡TOC!', '¡CRAC!']); stunt(['¡Arrasando!', 'smash'], 5); };
  // what customers say, by how the delivery went; none repeats until its list has been used up
  const QUOTE = L.quotes;
  const said = {}, quote = k => { if (!said[k]?.length) said[k] = QUOTE[k].slice(); return said[k].splice(Math.floor(Math.random() * said[k].length), 1)[0].map(q => `"${q}"`); };
  // people who dive out of the way shout from where they are
  const SHOUT = L.shouts; let shoutT = 0;
  const bubble = (p, x, y, z, ms) => { const v = new THREE.Vector3(x, y, z).project(cam); if (v.z > 1) return false; const e = document.createElement('div'); e.className = 'shout'; L.set(e, p); e.style.left = clamp(50 + v.x * 50, 27, 60) + '%'; e.style.top = clamp(50 - v.y * 50, 36, 52) + '%'; if (ms) e.style.animationDuration = ms + 'ms'; $('zaps').append(e); setTimeout(() => e.remove(), ms || 1300); return true; };
  G.onDive = (x, y, z) => { if (S.mode === 'play' && S.t >= shoutT && bubble(pick(SHOUT), x, y + 1.9, z)) shoutT = S.t + 1.6; };
  G.onCry = s => { if (S.mode !== 'play' || S.t < shoutT || say.t > 0) return; const cup = s.kind === 'emoliente' && s.dry <= 0 && P.turbo < .7; if (bubble(cup ? ['¡Para y llena tu turbo!', 'Stop and fill your turbo!'] : s.cry, s.x, s.y + 2.7, s.z, 1900)) { shoutT = S.t + 2; if (s.horn) G.audio.toot(); } };
  const plus = n => S.free || S.race ? '' : ` · +${n} s`; const tight = () => easy ? LV.time * 1.8 : Math.max(.5, 1 - S.done * .03) * LV.time; // bonuses shrink as the shift goes on
  // customers all over town: of a few drawn at random, the one farthest from where the last ones lived
  let lately = []; const roam = list => { const away = o => lately.reduce((m, h, i) => Math.min(m, Math.hypot(h.x - o.h.x, h.z - o.h.z, (h.y - o.h.y) * 8) * (1 + i * .12)), 1e9), best = [0, 1, 2, 3].map(() => pick(list)).reduce((a, b) => away(b) > away(a) ? b : a); lately = [best.h, ...lately].slice(0, 7); return best; };
  const take = s => {
    const gold = S.race && s === G.room.goldShop() ? G.room.takeGold() : null;
    const far = 150 + Math.min(S.done, 8) * 28; const c = G.homes.map(h => ({ h, d: plan(s.x, s.z, 0, P.h, h).len })).filter(o => o.d > 110), near = Math.max(190, far * .9), reach = easy ? 560 : 1100, w = c.filter(o => o.d > near && o.d < reach), o = gold ? { h: gold, d: plan(s.x, s.z, 0, P.h, gold).len } : roam(w.length ? w : c);
    const T = (o.d / 10.5 + 9) * LV.time * (easy ? 1.9 : 1); S.order = { shop: s, to: o.h, d: o.d, T, left: T, gold: !!gold }; G.battle.got(S.order); S.food = 1; S.lastShop = s; const add = Math.round((Math.min(o.d, 300) / 22 + Math.max(0, o.d - 300) / 15 + 4) * tight()); S.clock += add; S.clockUp = 1; aim(); G.audio.pickup(); $('o-img').src = G.dishArt(s.dish); say(s.dish[0].toUpperCase() + s.dish.slice(1), gold ? ['¡Pedido dorado! Vale el triple', 'Golden order! Worth triple'] : [`Para ${o.h.where}` + plus(add), `To ${L.place(o.h.where)}`], gold ? 2.2 : 1.6, G.ownDish(s.dish) ? 'food badge' : 'food', G.dishArt(s.dish));
  };
  G.price = (o, food, combo) => { const f = clamp(o.left / o.T, 0, 1), base = o.shop.base + o.d * .4, speed = Math.round(base * 2 * f); return { f, base: Math.round(base), speed, mult: 1 + combo * .5, total: Math.round((base + speed) * (.4 + .6 * food) * (1 + combo * .5) * (o.gold ? 3 : o.stolen ? 1.5 : 1)) }; };
  const drop = () => {
    const o = S.order, f = o.left / o.T; if (f >= .45) S.combo = Math.min(6, S.combo + 1); else if (f < .2) S.combo = 0; const p = G.price(o, S.food, Math.max(0, S.combo - 1)); S.score += p.total; S.done++; const top = f >= .45; if (top) S.fast++;
    const add = Math.round((top ? 11 : f >= .2 ? 7 : 3) * tight()); S.clock += add; S.order = null; aim(); G.audio.paid(top ? 2 : 1); if (o.gold) { G.room.endGold(true); G.audio.gold(); } P.turbo = Math.min(1, P.turbo + (top ? .5 : .2));
    say(L.add(o.gold ? ['¡Dorado!', 'Golden!'] : top ? ['¡Al toque!', 'Super fast!'] : f >= .2 || S.free ? ['¡Entregado!', 'Delivered!'] : ['¡Por un pelito!', 'Just in time!'], ` +${p.total}`), L.add(quote(S.food < .45 ? 'bad' : top ? 'fast' : f >= .2 ? 'ok' : 'slow'), S.free || S.race ? '' : `  +${add} s`), 3.2, top ? 'top' : '');
  };
  const over = () => {
    S.mode = 'over'; document.body.dataset.mode = 'over'; S.best = readBest(LV); const nb = !S.free && !S.race && S.score > S.best; $('o-best').hidden = S.free || !!S.race; lay('again', S.free ? ['¡Seguir paseando!', 'Keep exploring!'] : ['¡Otra vuelta!', 'Ride again!']); if (nb) { S.best = S.score; try { localStorage.setItem(bestKey(LV), S.best); } catch {} } S.free ? G.audio.pickup() : G.audio.fail();
    const rank = [[9000, ['Leyenda del malecón', 'Legend of the malecón']], [5500, ['Terror de la Costa Verde', 'Terror of the Costa Verde']], [3000, ['Cinco estrellas', 'Five stars']], [1200, ['Conoce los atajos', 'Knows the shortcuts']], [300, ['Conociendo las calles', 'Learning the streets']], [0, ['Clientes con hambre', 'Hungry customers']]].find(r => S.score >= r[0])[1];
    lay('o-rank', S.free ? ['¡Buen paseo!', 'Nice ride!'] : rank); $('o-score').textContent = S.score.toLocaleString(); lay('o-best', nb ? ['¡Nuevo récord!', 'New best!'] : ['Récord ' + S.best.toLocaleString(), 'Best score']); $('o-done').textContent = S.done; $('o-fast').textContent = S.fast; $('o-st').textContent = S.stunts.toLocaleString(); setTimeout(() => $('again').focus(), 50); if (S.race) G.room.finished();
  };

  G.makeBattle({ scene, P, S, aim, say, stunt, zap, easy: () => easy, bump: v => { shake = Math.min(1, shake + v); } });

  // ---------- riding ----------
  // Holding the brake stops the bike and keeps it stopped. It backs up only after a double tap, or
  // when it is pressed while stuck against something (or, without the automatic throttle, at rest).
  // On a phone in easy mode the button is a gas pedal instead: hold it to ride, let go to stop. With no
  // brake to back up with, the bike does that by itself after pushing against something for a second.
  const gasOnly = () => easy && TOUCH && !G.bot; let backing = 0;
  let held = false, letGo = -9, stuck = 0, rests = 0, still = 0; const brakes = dt => {
    const sp = Math.abs(P.speed || 0), on = !!I.brake; if (on && !held) P.rev = !gasOnly() && ((S.t - letGo < .45 && sp < 5) || (sp < 1 && (stuck > .35 || !TOUCH))); if (!on) { if (held) letGo = S.t; P.rev = false; }
    if (gasOnly()) { if (backing > 0) { backing -= dt; P.rev = I.brake > 0; } else if (stuck > 1 && S.load <= 0 && S.mode === 'play') { backing = 1.15; stuck = 0; } }
    held = on; if (!on) stuck = I.gas && sp < 1 ? stuck + dt : 0;
    const back = on && P.rev && S.mode === 'play'; const kind = back ? 'back' : gasOnly() ? 'gas' : ''; if (kind !== brakes.kind) { brakes.kind = kind; const b = document.querySelector('[data-k=brake]'); b.dataset.t = { back: 'Reversa|Reverse|en', gas: 'Acelera|Gas|en', '': 'Freno|Brake|en' }[kind]; L.set(b, b.dataset.t.split('|')); b.classList.toggle('back', back); b.classList.toggle('gas', kind === 'gas'); }
    if (back && P.speed < -1) rests = 9; still = on && !P.rev && sp < .2 && S.mode === 'play' ? still + dt : 0; // shown a few times, until the player has backed up once
    if (TOUCH && still > 1.2 && still - dt <= 1.2 && rests < 3 && S.load <= 0 && !S.sip && !G.bot && !easy) { rests++; say(['¡Quieto!', 'Stopped'], ['Dos toques al freno para retroceder', 'Double-tap Brake to back up', 'en'], 2.2); }
  };
  const step = dt => {
    const fx = Math.sin(P.h), fz = -Math.cos(P.h), rx = -fz, rz = fx; let f = P.vx * fx + P.vz * fz, l = P.vx * rx + P.vz * rz; const sp = Math.abs(f);
    const st = clamp(I.r - I.l + I.ax, -1, 1); P.steer += clamp(st - P.steer, -dt * (st === 0 ? 7 : 4.6), dt * (st === 0 ? 7 : 4.6));
    P.boost = I.turbo && P.turbo > .02 && I.gas > 0 && f > 2; if (P.boost) P.turbo -= dt * .3; else P.turbo = Math.min(1, P.turbo + dt * .012); P.drift = !!I.slide && sp > 7 && P.ground;
    const mess = P.slow > 0 ? .45 : 1 /* hit by a tomato */, vmax = (easy ? (P.boost ? 17 : 12.5) : P.boost ? 35 : 25) * mess, T = S.target, park = easy && S.mode === 'play' && !P.rev && T && Math.hypot(P.x - T.x, P.z - T.z) < 7.4 && Math.abs(P.y - T.y) < 2.5; if (P.ground) {
      if (park) f = f > 0 ? Math.max(0, f - 26 * dt) : Math.min(0, f + 24 * dt); else if (I.gas) f += (f < vmax ? (easy ? 8 : P.boost ? 17 : 10.5) * (1 - Math.max(0, f) / vmax * .8) : -5) * dt * I.gas; else f -= f * .35 * dt; if (f > vmax) f -= (mess < 1 ? 20 : 6) * dt;
      if (I.brake) f = f > .3 ? Math.max(0, f - 24 * dt) : P.rev ? Math.max(-4, f - 7 * dt) : Math.min(0, f + 24 * dt); if (P.drift) f -= f * .32 * dt;
      const g = G.ground(P.x + fx, P.z + fz, P.y) - G.ground(P.x - fx, P.z - fz, P.y); if (Math.abs(g) < 1) f -= g / 2 * 7 * dt; if (I.brake && !P.rev && Math.abs(f) < .5) f = 0; /* held still, also on a slope */ l *= Math.exp(-(P.drift ? 2.1 : 11) * dt);
    }
    const yaw = P.steer * clamp(f / 5, -1, 1) * (easy ? 1.7 : 2.25 - Math.min(sp, 35) * .036) * (P.drift ? 1.5 : 1) * (P.ground ? 1 : .35); P.h = wrap(P.h + yaw * dt);
    P.vx = fx * f + rx * l; P.vz = fz * f + rz * l;
    // move, treating any tall step as a wall
    let nx = P.x + P.vx * dt, nz = P.z + P.vz * dt; const hit = v => { if (Math.abs(v) > 5 && P.inv <= 0) hurt(Math.abs(v)); };
    if (G.ground(nx, P.z, P.y) > P.y + .75) { hit(P.vx); P.vx *= -.25; nx = P.x; } if (G.ground(nx, nz, P.y) > P.y + .75) { hit(P.vz); P.vz *= -.25; nz = P.z; }
    const push = (px, pz, d, vx = 0, vz = 0) => { nx += px * d; nz += pz * d; const v = (P.vx - vx) * px + (P.vz - vz) * pz; if (v < 0) { if (P.inv <= 0 && v < -4.5) hurt(-v); P.vx -= px * v * 1.25; P.vz -= pz * v * 1.25; } };
    for (const b of G.solidsAt(nx, nz)) { if (P.y + .4 < b.y0 || P.y + .1 > b.y1) continue; if (b.seg) { const sx = b.bx - b.ax, sz = b.bz - b.az, l2 = sx * sx + sz * sz, t = l2 ? clamp(((nx - b.ax) * sx + (nz - b.az) * sz) / l2, 0, 1) : 0, dx = nx - b.ax - sx * t, dz = nz - b.az - sz * t, d = Math.hypot(dx, dz) || .001, r = .55 + b.r; if (d < r) push(dx / d, dz / d, r - d); continue; } const cx = clamp(nx, b.x0, b.x1), cz = clamp(nz, b.z0, b.z1), dx = nx - cx, dz = nz - cz, d = Math.hypot(dx, dz); if (d >= .55) continue; if (d > .001) push(dx / d, dz / d, .55 - d); else { const e = [nx - b.x0, b.x1 - nx, nz - b.z0, b.z1 - nz], k = e.indexOf(Math.min(...e)); push(k === 0 ? -1 : k === 1 ? 1 : 0, k === 2 ? -1 : k === 3 ? 1 : 0, e[k] + .55); } }
    for (const v of G.life.v) { // traffic
      const ox = nx - v.x, oz = nz - v.z; if (ox * ox + oz * oz > 90 || Math.abs(P.y - v.y) > 1.7) { continue; } const s = Math.sin(v.h), c = -Math.cos(v.h), a = ox * s + oz * c, b = ox * -c + oz * s, hl = v.t.l / 2, hw = v.t.w / 2, qa = clamp(a, -hl, hl), qb = clamp(b, -hw, hw); let da = a - qa, db = b - qb, d = Math.hypot(da, db);
      if (d < .5) { if (d < .001) { da = 0; db = Math.sign(b) || 1; d = 1; const q = hw - Math.abs(b) + .5; v.jolt = .8; push(-c * db, s * db, q, s * v.v, c * v.v); } else { da /= d; db /= d; push(s * da - c * db, c * da + s * db, .5 - d, s * v.v, c * v.v); v.jolt = .6; } v.near = 2; }
      else if (Math.abs(a) < hl && d < 1.35 && sp > 11 && !(v.near > 0)) { v.near = 3; zap(['¡FIUU!', '¡UFF!', '¡ASU!']); stunt(['¡Rozando!', 'near miss'], 15); } }
    for (const v of G.life.v) if (v.near > 0) v.near -= dt;
    // vertical
    const g0 = G.ground(P.x, P.z, P.y), g1 = G.ground(nx, nz, P.y); P.x = nx; P.z = nz; P.inv -= dt;
    if (P.ground) { if (g1 < P.y - .02 && P.vy > -1.2 + Math.min(0, (g1 - g0) / dt) * .02 && (g1 - P.y) / dt < P.vy - 4) { P.ground = false; P.air = 0; } else { P.vy = clamp((g1 - g0) / dt, -9, 9); P.y = g1; } }
    if (!P.ground) { P.vy -= 17 * dt; P.y += P.vy * dt; P.air += dt; if (P.y <= g1) { P.y = g1; P.ground = true; kick = Math.min(.5, -P.vy * .035); if (P.vy < -5) { G.audio.knock(); shake = Math.max(shake, .2); } if (P.air > .55) zap(P.air > 1.3 ? ['¡BUUUM!'] : ['¡TUM!', '¡POM!'], P.air > 1.3); if (P.air > .55) stunt(P.air > 1.3 ? ['¡Saltazo!', 'huge jump'] : ['¡Volando!', 'air time'], P.air > 1.3 ? 150 : Math.round(P.air * 60)); P.vy = 0; } }
    if (P.x < -345) { G.audio.splash(); say(...(LV.splash || [['¡Al agua!', 'Into the water!'], ['El Pacífico no es un atajo', 'The Pacific is not a shortcut']]), 2.2, 'bad'); hurt(12); const z = clamp(P.z, -300, 280); Object.assign(P, { x: G.BEACH + 2, y: G.LOW, z, vx: 0, vz: 0, vy: 0, h: Math.PI / 2, ground: true }); }
    P.speed = f; P.slip = l;
  };

  const auto = () => { // rides by itself on the title screen and in tests
    if (!route) return; let q = route[route.length - 1], look = 9 + P.speed * .35, a = route[0]; for (let i = 1; i < route.length; i++) { const b = route[i], l = Math.hypot(b.x - a.x, b.z - a.z); if (look < l) { q = { x: a.x + (b.x - a.x) * look / l, z: a.z + (b.z - a.z) * look / l }; break; } look -= l; a = b; }
    const T = S.target, d = Math.hypot(T.x - P.x, T.z - P.z), dx = q.x - P.x, dz = q.z - P.z, L = Math.hypot(dx, dz) || 1, lane = d < 26 ? 0 : 2.9, tx = d < 16 ? T.x : q.x - dz / L * lane, tz = d < 16 ? T.z : q.z + dx / L * lane, e = wrap(Math.atan2(tx - P.x, -(tz - P.z)) - P.h); let want = Math.min(S.mode === 'title' ? 12 : 19, Math.abs(e) > .5 ? 7 : Math.abs(e) > .2 ? 11 : 99, d < 5 ? 0 : 3 + d * .45);
    if (Math.abs(e) < 1) for (const v of G.life.v) { const rx = v.x - P.x, rz = v.z - P.z, f = rx * Math.sin(P.h) - rz * Math.cos(P.h), s = rx * Math.cos(P.h) + rz * Math.sin(P.h); if (f > 0 && f < 14 && Math.abs(s) < 1.9 && Math.abs(P.y - v.y) < 2) want = Math.min(want, Math.max(0, (f - v.t.l / 2 - 2) * 1.5)); }
    I.ax = clamp(e * 2.4, -1, 1); I.gas = P.speed < want ? 1 : 0; I.brake = P.speed > want + 1.5 ? 1 : 0; if (P.speed < 1) { auto.s = (auto.s || 0) + 1 / 60; if (auto.s > 5) { I.brake = 1; I.gas = 0; I.ax *= -1; if (auto.s > 6.4) auto.s = 0; } } else if (P.speed > 3) auto.s = 0;
  };

  G.tick = dt => { // one 1/60 s game step, no rendering
    S.t += dt; navT -= dt; if (navT <= 0) { if (!S.order && S.mode !== 'over' && S.load === 0) aim(); nav(); navT = .2; }
    if (S.race && S.mode === 'play') { // everyone leaves on the same second, and the clock is the server's
      const w = S.race.start - G.net.now(); if (w > 0) { const n = Math.ceil(w / 1000); if (n !== S.cd && n <= 3) { S.cd = n; say(String(n), '', .95, 'count'); G.audio.knock(); } for (const k in I) if (k !== 'go') I[k] = 0; P.vx = P.vz = P.steer = P.lean = 0; P.speed = 0; G.stepLife(dt, P, false); return; }
      if (S.cd) { S.cd = 0; if (w > -3000) { say(['¡Ya!', 'Go!'], '', 1, 'count top'); G.audio.pickup(); } } if (!S.free) S.clock = (S.race.end - G.net.now()) / 1000;
    }
    if (S.mode === 'title' || G.bot) auto(); else if (S.mode === 'over') { I.gas = 0; I.brake = 1; }
    const toma = G.battle.step(dt, !!(I.horn || I.tap)), horn = I.horn && hornT <= 0 && !toma && !(G.battle.on && G.battle.ammo > 0); if (horn) { G.audio.horn(); hornT = .4; } hornT -= dt; I.tap = 0; brakes(dt); step(dt / 2); step(dt / 2); G.stepLife(dt, P, hornT > 0);
    P.lean = lerp(P.lean, P.steer * clamp(P.speed / 14, 0, 1), dt * 7); shake = Math.max(0, shake - dt * 2.2); kick = Math.max(0, kick - dt * 2);
    if (S.streakT > 0) S.streakT -= dt;
    const T = S.target, near = T && Math.hypot(P.x - T.x, P.z - T.z) < (easy ? 8 : 4.6) && Math.abs(P.y - T.y) < 2.5; if (S.mode === 'over') return;
    if (near && Math.abs(P.speed) < 3.2) { S.load += dt * 1.9; if (S.load >= 1) { S.load = 0; if (S.mode === 'title') { S.lastShop = T; S.order = null; aim(); } else if (S.order) drop(); else if (!G.battle.busy()) take(T); } } else S.load = 0;
    if (S.mode !== 'play') return;
    { // a cup of emoliente: a full turbo, once every forty seconds from each cart
      const c = G.cups.find(c => c.dry <= 0 && Math.hypot(P.x - c.sx, P.z - c.sz) < (easy ? 5 : 3.4)); if (c && !near && Math.abs(P.speed) < 2 && P.turbo < .97 && Math.abs(P.y) < 2.5) { S.sip = (S.sip || 0) + dt * .95; if (S.sip >= 1) { S.sip = 0; c.dry = 40; P.turbo = 1; G.audio.gulp(); say(['¡Emoliente!', 'Emoliente!', 'es', 'x'], ['¡Turbo lleno!', 'Turbo full!'], 1.6, 'top'); } } else S.sip = 0;
    }
    if (!S.free && !S.race) S.clock -= dt; if (S.order) { S.order.left = Math.max(S.free ? 0 : -1, S.order.left - dt); if (S.order.left <= 0 && !S.free) { if (S.order.gold) G.room.endGold(false); S.order = null; S.combo = 0; S.load = 0; aim(); G.audio.fail(); say(['Pedido cancelado', 'Order cancelled'], ['"Ya cociné yo, gracias."', '"I cooked for myself, thanks."'], 2.8, 'bad'); } }
    if (S.clock <= 0) { S.clock = 0; over(); } if (P.drift && Math.abs(P.slip) > 5) { S.dr = (S.dr || 0) + dt; if (S.dr > .7) { S.dr = 0; stunt(['Derrape', 'slide'], 10); } }
  };

  // ---------- drawing ----------
  const INK = G.makeComic(R); let inkOn = !!INK, inkChosen = false, rush = 0; try { const v = localStorage.getItem('altoque-look'); if (v && INK) { inkOn = v === 'comic'; inkChosen = true; } } catch {}
  let mir = true /* mirrors at full rate; they slow down on a busy phone but never stop */, Q = TOUCH ? 1 : 2, frame = 0, slow = 0; const GOLD = G.col('#ffc400'), PINK = G.col('#ff2f78'), TEAL = G.col('#12c9a0'), LAMP0 = G.col('#3a1015'), LAMP1 = G.col('#ff3020');
  const size = () => { const { w, h } = G.view(); R.setPixelRatio(Math.min(devicePixelRatio, Q > 1 ? 2 : Q ? 1.4 : 1)); R.setSize(w, h, false); cam.aspect = C.cam.aspect = w / h; C.pivot.scale.setScalar(clamp(w / h / 1.45, .42, 1)); C.cam.fov = 70; C.cam.updateProjectionMatrix(); C.mirrors(true); size.dirty = true; if (inkOn) INK.resize(Q ? 4 : 0); };
  const lookUI = () => lay('look', inkOn ? ['Estilo: cómic', 'Look: comic', 'en'] : ['Estilo: clásico', 'Look: classic', 'en']); const setLook = (on, save) => { inkOn = on && !!INK; if (save) { inkChosen = true; try { localStorage.setItem('altoque-look', inkOn ? 'comic' : 'classic'); } catch {} } document.body.classList.toggle('comic', inkOn); lookUI(); $('look').hidden = !INK; C.shine.material.opacity = inkOn ? .012 : .1; size(); }; addEventListener('resize', size); size();
  G.draw = dt => { G.wind.value += dt;
    if (S.race) G.room.draw(cam); G.battle.draw(dt, S.t); frame++; const moving = P.speed || 0, rough = P.ground ? Math.sin(S.t * 31) * .004 * Math.min(1, moving / 15) : 0, sx = (Math.random() - .5) * shake * .12, sy = (Math.random() - .5) * shake * .12;
    P.bob = lerp(P.bob, P.y, P.ground ? Math.min(1, dt * 16) : 1); const pit = P.ground ? Math.atan2(G.ground(P.x + Math.sin(P.h) * 1.4, P.z - Math.cos(P.h) * 1.4, P.y) - G.ground(P.x - Math.sin(P.h) * 1.4, P.z + Math.cos(P.h) * 1.4, P.y), 2.8) : clamp(P.vy * .02, -.3, .25); P.pitch = lerp(P.pitch, clamp(pit, -.35, .35) + (P.boost ? .035 : 0) - (I.brake && moving > 2 ? .03 : 0), Math.min(1, dt * 8));
    cam.position.set(P.x + sx, P.bob + 1.5 - kick * .4 + rough + sy, P.z); cam.rotation.set(P.pitch - .045, -P.h, -P.lean * .3); fov = lerp(fov, (cam.aspect < 1 ? 84 : 70) + clamp(moving, 0, 35) * .35 + (P.boost ? 8 : 0), Math.min(1, dt * 5)); cam.fov = fov; cam.updateProjectionMatrix();
    if (head) { const s = Math.sin(P.h), c = -Math.cos(P.h); head.position.set(P.x + s * .8, P.bob + 1.1, P.z + c * .8); head.target.position.set(P.x + s * 14, P.bob + .2 + P.pitch * 12, P.z + c * 14); }
    if (rain) stepRain(dt);
    sky.position.copy(cam.position); sea.material.uniforms.t.value = S.t; const cx = Math.round((P.x + Math.sin(P.h) * 38) / 4) * 4, cz = Math.round((P.z - Math.cos(P.h) * 38) / 4) * 4; sun.target.position.set(cx, P.y < -5 ? -8 : 0, cz); sun.position.copy(sun.target.position).addScaledVector(SUN, 130);
    const T = S.target, gs = S.race ? G.room.goldShop() : null, col = S.order?.gold || (!S.order && gs && T === gs) ? GOLD : S.order ? TEAL : PINK; gbeam.visible = !!gs && S.mode === 'play'; if (gs) { gbeam.position.set(gs.x, 0, gs.z); gbeam.material.uniforms.c.value.copy(GOLD).multiplyScalar(1 + Math.sin(S.t * 7) * .3); } beam.visible = !!T && S.mode === 'play'; if (T) { beam.position.set(T.x, T.y, T.z); beam.scale.set(easy ? 1.74 : 1, 1, easy ? 1.74 : 1); beam.material.uniforms.c.value.copy(col).multiplyScalar(.8 + Math.sin(S.t * 5) * .25); } arrows.material.color.copy(col); drawArrows();
    let k = 0; if (!S.order && S.mode === 'play') for (const s of G.shops) if (s !== T && s !== S.lastShop && k < 9) { const b = others[k++]; b.visible = true; b.position.set(s.x, 0, s.z); b.material.uniforms.c.value.copy(PINK).multiplyScalar(.35); } for (; k < 9; k++) others[k].visible = false;
    if (T && S.mode !== 'over') { if (!T.who) G.fork(() => { T.who = { t: T.dish ? 'cook' : pick(['man', 'woman', 'senora', 'kid', 'woman']), look: G.palette() }; }); G.life.cust = { ...T.who, x: T.px, y: T.y + .15 + (T.y < -5 ? -.15 : 0) + Math.abs(Math.sin(S.t * 6)) * .1, z: T.pz, h: Math.atan2(P.x - T.px, T.pz - P.z) }; } else G.life.cust = null;
    if (frame % 12 === 1) G.cullDetail(P.x, P.z, [70, 105, 150][Q]);
    // cockpit
    C.bars.rotation.set(P.pitch * .15, -P.steer * .24, -P.lean * .08); C.pivot.position.set(sx * .3, -.36 + rough * 1.2 + kick * .06 + sy * .3, -.66); C.pivot.rotation.z = -P.lean * .1; C.needle.rotation.z = -(.75 + clamp(Math.abs(moving) * 3.6 / 120, 0, 1.03) * 1.5) * Math.PI + rough * 4; C.turboLamp.color.copy(P.boost ? LAMP1 : LAMP0); C.charm.rotation.z = lerp(C.charm.rotation.z, P.lean * .7 + Math.sin(S.t * 5) * .06 * Math.min(1, moving / 8), Math.min(1, dt * 6)); C.charm.rotation.x = lerp(C.charm.rotation.x, clamp(-moving * .012 + (I.brake && moving > 2 ? .5 : 0), -.5, .5) + rough * 12, Math.min(1, dt * 6)); C.sun.position.set(SUN.x * Math.cos(P.h) + SUN.z * Math.sin(P.h), SUN.y, -SUN.x * Math.sin(P.h) + SUN.z * Math.cos(P.h));
    C.pose?.(P.lean, P.steer, rough, kick, sx, sy, cam.aspect);
    phoneT -= dt; if (phoneT <= 0 && T) { phoneT = .1; const o = S.order; G.drawPhone(C.screen, { P, route, target: T, shops: G.shops, order: o, friends: [...(S.race && G.room.goldShop() ? [[G.room.goldShop().x, G.room.goldShop().z, '#ffc400']] : []), ...G.cups.filter(c => c.dry <= 0).map(c => [c.x, c.z, '#1fbf4a']), ...G.battle.dots(), ...(G.room?.friends || [])], frac: o ? o.left / o.T : 1, color: o?.gold || (S.race && !o && T === G.room.goldShop()) ? '#e0a000' : o ? '#0fa384' : '#e0336c', label: o ? T.where : T.name, dist: Math.round(routeLen / 10) * 10 + ' m' }); C.pt.needsUpdate = true; }
    if ((Q > 1 && frame % 2 === 0) || (Q < 2 && (mir ? frame % 4 === 3 : frame % 6 === 3))) { const lite = Q < 2, ks = sky.scale.x; if (lite) { rear.far = 95; sky.scale.setScalar(ks * 90 / 1300); if (G.near) G.near.visible = false; } else rear.far = 1500; rear.updateProjectionMatrix(); rear.position.copy(cam.position); rear.rotation.set(-.03, -P.h + Math.PI, 0); R.shadowMap.autoUpdate = false; R.setRenderTarget(C.rt); R.clear(); R.render(scene, rear); R.setRenderTarget(null); R.shadowMap.autoUpdate = true; if (lite) { sky.scale.setScalar(ks); if (G.near) G.near.visible = true; } } // phones: fewer frames, nearer, without small street detail
    if (Q < 2) { R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = frame % 2 === 0 || frame < 3; } // phones refresh shadows every other frame
    rush = lerp(rush, P.boost ? 1 : 0, Math.min(1, dt * 7));
    if (inkOn) INK.draw(scene, cam, C.scene, C.cam, { t: S.t, rush, hit: shake, art: C.artOn }); else { R.clear(); R.render(scene, cam); R.clearDepth(); R.render(C.scene, C.cam); } hud(dt);
  };
  const lay = (id, p) => L.set($(id), p); const put = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
  const hud = dt => {
    if (say.t > 0 && (say.t -= dt) <= 0) $('msg').className = ''; if (S.mode !== 'play') return; put('score', S.score.toLocaleString()); lay('clock', S.free ? FREE.slice(0, 1).concat(FREE[1], 'es', 'x') : String(Math.ceil(S.clock))); $('clock').className = !S.free && S.clock < 10 ? 'low' : ''; $('turbo-f').style.transform = `scaleX(${P.turbo})`; $('combo').hidden = S.combo < 2; lay('combo', [`Racha x${(1 + (S.combo - 1) * .5).toFixed(1)}`, 'streak']);
    const o = S.order; $('order').hidden = !o; $('order').classList.toggle('gold', !!o?.gold); $('order').classList.toggle('stolen', !!o?.stolen); $('order').classList.toggle('safe', G.battle.safe()); if (o) { const p = G.price(o, S.food, Math.max(0, S.combo - 1)); put('o-dish', o.shop.dish[0].toUpperCase() + o.shop.dish.slice(1)); put('o-to', o.to.where); lay('o-left', S.free && o.left <= 0 ? ['Sin apuro', 'No rush'] : Math.max(0, o.left).toFixed(0) + ' s'); put('o-pay', '+' + p.total); $('o-time').style.transform = `scaleX(${p.f})`; $('o-time').style.background = p.f > .45 ? '#12c9a0' : p.f > .2 ? '#f7b52c' : '#ff4a3a'; $('o-food').style.transform = `scaleX(${S.food})`; }
    { const q = Math.max(S.load, S.sip || 0, G.battle.grab); $('loadb').classList.toggle('rob', G.battle.grab > 0 && !S.load); $('load').style.transform = `scaleX(${q})`; $('loadb').hidden = q <= 0; }
  };

  // ---------- input ----------
  const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', ShiftLeft: 'turbo', ShiftRight: 'turbo', Space: 'slide', KeyH: 'horn' }; let paused = false;
  const pause = v => { if (S.mode !== 'play') return; paused = v; document.body.classList.toggle('paused', v); G.audio.hush(v); if (v) $('resume').focus(); };
  addEventListener('keydown', e => { if (e.code === 'KeyM') { mute(); return; } if (e.code === 'KeyP' || e.code === 'Escape') { if (!e.repeat) pause(!paused); return; } if (e.code === 'Enter' && S.mode === 'over' && e.target.tagName !== 'BUTTON') { $('again').click(); return; } if (e.code === 'Escape' && document.body.classList.contains('settings')) return; const k = KEY[e.code]; if (k && S.mode === 'play' && !paused) { I[k] = 1; e.preventDefault(); } });
  addEventListener('keyup', e => { const k = KEY[e.code]; if (k) I[k] = 0; }); const clearI = () => { for (const k in I) I[k] = 0; }; addEventListener('blur', () => { clearI(); pause(true); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  let quiet = false; const muteUI = () => lay('mute', quiet ? ['Sonido: no', 'Sound: off', 'en'] : ['Sonido: sí', 'Sound: on', 'en']), mute = () => { quiet = G.audio.mute(); muteUI(); }; $('mute').onclick = mute; $('pause').onclick = () => pause(true); $('resume').onclick = () => { G.tilt.center(); pause(false); }; $('again').onclick = () => { if (S.race) { G.room.again(); return; } clearI(); G.tilt.center(); G.newGame(); };
  // tilt steering
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  let tiltState = 'wait', starting = false, wantTilt = store('altoque-steer') !== 'drag'; const tiltUI = () => { document.body.classList.toggle('tilt', G.tilt.on); $('sens').hidden = tiltState !== 'ok' || !wantTilt; { const l = G.tilt.level(); lay('sens', ['Inclinación: ' + l[0], 'Tilt: ' + l[1], 'en']); } lay('swap', wantTilt ? ['Manejo: inclinar', 'Steering: tilt', 'en'] : ['Manejo: arrastrar', 'Steering: drag', 'en']); $('swap').hidden = tiltState !== 'ok'; $('allow').hidden = tiltState !== 'ask'; const h = !TOUCH ? ['WASD o flechas para manejar. Para dentro de la luz para recoger la comida.', 'WASD or arrows to ride. Stop inside the light to pick up food.', 'en'] : tiltState === 'ok' && wantTilt ? HINT.ok : tiltState === 'ok' ? HINT.wait : HINT[tiltState]; lay('steer-hint', h); lay('r-hint', h); };
  const HINT = { wait: ['Arrastra a la izquierda para girar.', 'Drag on the left to steer.', 'en'], ok: ['Inclina el teléfono como un timón para girar.', 'Tilt your phone like a steering wheel to steer.', 'en'], ask: ['Permite la inclinación en Ajustes para girar moviendo el teléfono, o arrastra a la izquierda.', 'Allow tilt in Settings to steer by tipping your phone, or drag on the left.', 'en'], none: ['Arrastra a la izquierda para girar. Para inclinar, abre esta página en Safari.', 'Drag on the left to steer. For tilt steering, open this page in Safari.', 'en'] };
  if (TOUCH) G.tilt.ready.then(s => { tiltState = s; tiltUI(); }); tiltUI();
  $('allow').onclick = async () => { if (await G.tilt.allow()) tiltState = 'ok'; tiltUI(); if (tiltState !== 'ok') lay('steer-hint', ['No se permitió la inclinación. Puedes arrastrar a la izquierda para girar.', 'Tilt was not allowed. You can still drag on the left to steer.', 'en']); };
  const tiltOn = async () => { const ok = await G.tilt.start(); if (!ok) tiltState = 'none'; I.ax = 0; tiltUI(); return ok; };
  const begin = async free => { if (starting) return; starting = true; G.audio.start(); clearI(); const want = TOUCH && tiltState === 'ok' && wantTilt, ok = want && (G.tilt.on || await tiltOn()); if (ok) G.tilt.center(); show(''); G.newGame(free); starting = false; if (want) say(free ? FREE : WORK, easy ? ['Mantén Acelera para ir, suelta para parar', 'Hold Gas to go, let go to stop', 'en'] : free && ok ? ['Sin reloj. Inclina para girar y anda a donde quieras', 'No clock. Tilt to steer and go anywhere', 'en'] : ok ? ['Inclina para girar, frena para parar en la luz', 'Tilt to steer, brake to stop in the light', 'en'] : ['Aquí no hay inclinación. Arrastra a la izquierda', 'Tilt is not available here. Drag on the left to steer', 'en'], 3.5); try { navigator.wakeLock?.request('screen').catch(() => {}); } catch {} };
  $('sens').onclick = () => { G.tilt.cycle(); tiltUI(); }; $('swap').onclick = async () => { wantTilt = !wantTilt; store('altoque-steer', wantTilt ? 'tilt' : 'drag'); if (S.mode === 'play' && wantTilt) await tiltOn(); else if (!wantTilt && G.tilt.on) { G.tilt.stop(); I.ax = 0; } tiltUI(); };
  let tune = store('altoque-music') !== 'off'; const tuneUI = () => { G.audio.tune(tune); tuneText(); }, tuneText = () => lay('tune', tune ? ['Música: sí', 'Music: on', 'en'] : ['Música: no', 'Music: off', 'en']); $('tune').onclick = () => { tune = !tune; store('altoque-music', tune ? 'on' : 'off'); tuneUI(); }; tuneUI();
  const leave = () => { document.body.classList.remove('paused'); paused = false; G.audio.hush(false); }; $('end').onclick = () => { leave(); over(); };
  let from = null; const settings = on => { document.body.classList.toggle('settings', on); if (on) { from = document.activeElement; $('done').focus(); } else from?.focus(); }; $('opts').onclick = $('opts2').onclick = () => settings(true); $('done').onclick = () => settings(false);

  // ---------- start screen, map, ready ----------
  let covered = false, chosen = LV.id; const show = s => { document.body.dataset.screen = s; if (s) G.audio.menu(s === 'map' ? chosen : s === 'ready' ? LV.id : null); covered = s === 'map' || ((s === 'start' || s === 'room') && document.body.classList.contains('art')); if (!covered) size.dirty = true; const f = { start: 'play', map: 'go', ready: 'ride' }[s]; if (f) $(f).focus({ preventScroll: true }); };
  const map = G.makeMap($('mapbox'), id => choose(id)), choose = id => { chosen = id; if (document.body.dataset.screen === 'map') G.audio.menu(id); const l = G.LEVELS.find(q => q.id === id), d = G.DISTRICTS[id], best = readBest(l); map.select(id); $('card').style.setProperty('--c', d.fill); $('d-name').textContent = L.name(l); $('d-name').classList.toggle('long', L.name(l).length > 12); const g = L.tags[id], m = ['♪ ' + (G.SONGS[id]?.[2] || [].concat(d.music)[0])]; lay('d-tag', [`${g[0]} · ${m[0]}`, `${g[1]} · ${m[1] || m[0]}`, 'en']); lay('d-text', L.about[id]); lay('d-best', best ? [`Mejor turno: ${best.toLocaleString()} puntos`, `Best shift: ${best.toLocaleString()} points`, 'en', 'x'] : ['Todavía sin récord', 'No best score yet', 'en', 'x']); };
  const depart = free => { if (chosen === LV.id) { begin(free); return; } try { sessionStorage.setItem('altoque-go', free ? 'free' : 'shift'); } catch {} document.body.classList.remove('ready'); G.heading(chosen); setTimeout(() => G.goLevel(chosen), 60); };
  const room = G.makeRooms({ show, level: () => chosen, finish: () => { leave(); if (S.mode === 'play') over(); }, easy: () => easy,
    prep: async () => { G.audio.start(); G.audio.hush(false); clearI(); if (TOUCH && tiltState === 'ok' && wantTilt && !G.tilt.on) await tiltOn(); try { navigator.wakeLock?.request('screen').catch(() => {}); } catch {} },
    notice: (a, b, t, cls) => { if (S.mode === 'play') say(a, b, t, cls); }, dropGold: () => { if (S.order?.gold) { S.order = null; S.load = 0; aim(); G.audio.fail(); } },
    ride: race => { leave(); settings(false); clearI(); if (G.tilt.on) G.tilt.center(); show(''); G.newGame(!!race.free, race); } }); $('go').onclick = () => room.picking() ? room.create() : depart(false); $('fight').onclick = () => room.create('battle'); $('free').onclick = () => room.picking() ? room.create(true) : depart(true); $('play').onclick = () => show('map'); $('back').onclick = () => room.picking() ? room.pick() : show('start');
  $('menu').onclick = () => { if (S.race) room.quit(); clearI(); S.mode = 'title'; document.body.dataset.mode = 'title'; S.order = null; aim(); choose(chosen); show('map'); };
  let going = null; try { going = sessionStorage.getItem('altoque-go'); sessionStorage.removeItem('altoque-go'); } catch {} L.on(() => { $('r-name').textContent = L.name(LV); lay('ride', going === 'free' ? ['¡A pasear!', 'Start free ride', 'en'] : ['¡A trabajar!', 'Start shift', 'en']); }); $('ride').onclick = () => begin(going === 'free'); $('r-back').onclick = () => show('map');
  G.dishReady = n => { if (S.order?.shop.dish !== n) return; const src = G.dishArt(n); $('o-img').src = src; if ($('msg').classList.contains('food')) { $('msg-i').src = src; $('msg').classList.add('badge'); } };
  G.loadDishes([...new Set([...G.shops.map(s => s.dish), ...(G.adDishes || [])])]);
  const easyUI = () => { for (const id of ['easy', 'room-easy']) { lay(id, easy ? ['Modo: fácil', 'Mode: easy', 'en'] : ['Modo: normal', 'Mode: normal', 'en']); $(id).classList.toggle('on', easy); } lay('easy-hint', easy ? ['Fácil: mantén Acelera para ir, suelta para parar. Más lento y con ventaja.', 'Easy: hold Gas to go, let go to stop. Slower, with a golden-order head start.', 'en', 'x'] : ''); lay('gas-hint', easy ? ['Mantén Acelera para ir; suelta para parar.', 'Hold Gas to go; let go to stop.', 'en'] : ['Acelera sola. Mantén el freno para parar; dos toques para retroceder.', 'The throttle is automatic. Hold Brake to stop; double-tap to back up.', 'en']); I.go = I.brake = 0; };
  $('easy').onclick = $('room-easy').onclick = () => { easy = !easy; store('altoque-easy', easy ? '1' : '0'); easyUI(); choose(chosen); };
  G.heading = id => { const n = L.name(G.LEVELS.find(l => l.id === id)); lay('loading-t', [`Rumbo a ${n}…`, `Heading to ${n}…`]); };
  $('lang').onclick = L.cycle; L.on(() => { lay('lang', { mix: 'Language: Spanglish', es: 'Idioma: Español', both: 'Idioma: Español + inglés' }[L.mode]); lookUI(); muteUI(); tuneText(); tiltUI(); easyUI(); choose(chosen); if (S.mode === 'play') navT = 0; }); L.apply();
  choose(chosen); if (going || !room.resume()) show(going ? 'ready' : 'start');
  { // the player's own start picture, if there is one in skins/
    const tall = G.view().h > G.view().w, tries = [...(tall ? ['start-tall.jpg', 'start-tall.png'] : []), 'start.jpg', 'start.png'], next = () => { const n = tries.shift(); if (!n) return; const i = new Image(); i.onload = () => { $('cover').style.backgroundImage = `url(${G.skin('skins/' + n)})`; document.body.classList.add('art'); if (/start|room/.test(document.body.dataset.screen)) covered = true; }; i.onerror = next; i.src = G.skin('skins/' + n); }; if (!going) next(); }
  document.querySelectorAll('[data-k]').forEach(b => { const s = v => e => { e.preventDefault(); if (b.dataset.k === 'brake') { I.go = v; I.brake = easy ? 0 : v; } else I[b.dataset.k] = v; if (v && b.dataset.k === 'horn') I.tap = 1; b.classList.toggle('on', !!v); if (v) try { b.setPointerCapture(e.pointerId); } catch {} }; b.onpointerdown = s(1); b.onpointerup = b.onpointercancel = s(0); });
  { const p = $('pad'), at = e => G.turned ? e.clientY : e.clientX; let id = null, x0 = 0; p.onpointerdown = e => { e.preventDefault(); id = e.pointerId; x0 = at(e); try { p.setPointerCapture(id); } catch {} }; p.onpointermove = e => { if (e.pointerId === id) { I.ax = clamp((at(e) - x0) / 55, -1, 1); $('knob').style.transform = `translateX(${I.ax * 42}px)`; } }; p.onpointerup = p.onpointercancel = () => { id = null; I.ax = 0; $('knob').style.transform = ''; }; }
  const touchGas = () => { if (TOUCH && S.mode === 'play' && !G.bot) { if (easy) { I.gas = (I.go || I.turbo) && backing <= 0 ? 1 : 0; I.brake = I.gas ? 0 : 1; } else I.gas = I.brake ? 0 : 1; if (G.tilt.on) I.ax = G.tilt.value(); } };
  let padOn = false; const pad = () => { const g = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!g || S.mode !== 'play') return; const b = i => g.buttons[i]?.value || 0, x = Math.abs(g.axes[0]) > .12 ? g.axes[0] : 0, any = x || b(7) || b(6) || b(0) || b(2) || b(3); if (any || padOn) { padOn = !!any; I.ax = x; I.gas = b(7); I.brake = b(6) > .1 ? 1 : 0; I.turbo = b(0); I.slide = b(2); I.horn = b(3); } };

  reset(); S.clock = 0; S.lastShop = null; for (let i = 0; i < 90; i++) G.tick(1 / 60);
  setLook(inkOn); $('look').onclick = () => setLook(!inkOn, true);
  let last = 0, acc = 0; const loop = t => {
    requestAnimationFrame(loop); if (G.manual) return; const dt = Math.min(.06, (t - last) / 1000 || 0); last = t; if (covered) return; if (paused) { if (size.dirty) { size.dirty = false; G.draw(0); } return; } size.dirty = false; pad(); touchGas(); acc += dt; while (acc >= 1 / 60) { G.tick(1 / 60); acc -= 1 / 60; } G.audio.set(Math.abs(P.speed), I.gas, P.drift, S.mode === 'play'); G.draw(dt);
    if (dt > .03) slow++; else slow = Math.max(0, slow - .5); if (slow > 90 && !Q && inkOn && !inkChosen) { slow = 0; setLook(false); } if (slow > 70 && Q === 1 && mir) { mir = false; slow = 0; size(); } else if (slow > 70 && Q > 0) { Q--; slow = 0; if (!Q) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } size(); }
  }; requestAnimationFrame(loop); document.body.classList.add('ready');
}
