// Steering by tilting the phone like a steering wheel. Works in portrait and landscape.
{
  const T = G.tilt = { on: false, zero: 0, raw: null, sens: 1, last: 0 };
  const LEVELS = [[['suave', 'gentle', 'en'], 34], [['normal', 'normal'], 25], [['rápida', 'quick', 'en'], 17]], RAD = Math.PI / 180, angle = () => G.turned ? 90 : screen.orientation?.angle ?? window.orientation ?? 0;
  try { const s = localStorage.getItem('altoque-tilt'); if (s !== null) T.sens = G.clamp(+s || 0, 0, 2); } catch {}
  let askedAngle = null, perms = null, hosted = !!window.claude?.use;

  // How far the right edge of the screen is dipped, in degrees. Uses gravity only,
  // so it doesn't matter whether the phone is held upright or nearly flat.
  T.read = (beta, gamma, a) => {
    const b = beta * RAD, g = gamma * RAD, t = a * RAD, ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b);
    return Math.asin(G.clamp(-(ux * Math.cos(t) - uy * Math.sin(t)), -1, 1)) / RAD;
  };
  // Which way round is the device held? iPads don't always report this the way iPhones do, and a wrong
  // answer turns leaning the screen back into steering. Apple devices all measure tilt from the upright
  // position, so there gravity decides between the two ways a sideways (or upright) screen can be held.
  const apple = !!window.DeviceOrientationEvent?.requestPermission; let held = null;
  const facing = (beta, gamma) => {
    if (G.turned || !apple) return angle(); const b = beta * RAD, g = gamma * RAD, ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b), up = a => ux * Math.sin(a * RAD) + uy * Math.cos(a * RAD);
    const type = screen.orientation?.type || '', wide = type ? type.startsWith('landscape') : innerWidth > innerHeight, two = wide ? [90, 270] : [0, 180];
    if (!two.includes(held)) { const says = (angle() + 360) % 360; held = Math.abs(up(two[0])) > .12 ? (up(two[0]) > 0 ? two[0] : two[1]) : two.includes(says) ? says : two[0]; } else if (up(held) < -.25) held = two[0] + two[1] - held;
    return held;
  };
  const listen = e => { if (e.beta === null || e.gamma === null) return; const a = facing(e.beta, e.gamma); T.raw = T.read(e.beta, e.gamma, a); T.last = performance.now(); if (a !== askedAngle) { askedAngle = a; T.center(); } };
  T.center = () => { T.zero = T.raw === null ? 0 : G.clamp(T.raw, -20, 20); }; // the way you hold it now is straight ahead
  T.value = () => { if (T.raw === null) return 0; const d = T.raw - T.zero, n = Math.max(0, Math.abs(d) - 2) / (LEVELS[T.sens][1] - 2); return Math.sign(d) * Math.min(1, n) ** 1.25; };
  T.level = () => LEVELS[T.sens][0];
  T.cycle = () => { T.sens = (T.sens + 1) % 3; try { localStorage.setItem('altoque-tilt', T.sens); } catch {} };

  // On claude.ai the page must be allowed to use motion first; allowing it reloads the page.
  T.ready = (async () => {
    if (!window.DeviceOrientationEvent) return 'none';
    if (!hosted) return 'ok';
    try { perms = await Promise.race([window.claude.use('permissions'), new Promise(r => setTimeout(r, 8000, null))]); if (!perms) return 'none'; const s = await perms.state('motion'); return s === 'granted' ? 'ok' : s === 'unavailable' || s === 'denied' ? 'none' : 'ask'; } catch { return 'none'; }
  })();
  T.allow = async () => { try { await perms.request(['motion']); return await perms.state('motion') === 'granted'; } catch { return false; } };

  // Must be called straight from a tap: iOS only shows its prompt then.
  T.start = async () => {
    const D = window.DeviceOrientationEvent; if (!D) return false;
    try { if (D.requestPermission && await D.requestPermission() !== 'granted') return false; } catch { return false; }
    removeEventListener('deviceorientation', listen); addEventListener('deviceorientation', listen); T.raw = null;
    for (let i = 0; i < 12 && T.raw === null; i++) await new Promise(r => setTimeout(r, 100));
    T.on = T.raw !== null; if (T.on) T.center(); else removeEventListener('deviceorientation', listen);
    return T.on;
  };
  T.stop = () => { T.on = false; removeEventListener('deviceorientation', listen); };
}
