// The connection between phones: rooms in Firebase Realtime Database.
// Nothing here loads or connects until somebody opens a room. These settings are public by
// design; what people may read and write is decided by firebase-rules.json.
{
  const CONFIG = { apiKey: 'AIzaSyAe-JFYGFKdqTvzjmKNRCrNP_vj9QuvCf0', authDomain: 'al-toque-f780f.firebaseapp.com', databaseURL: 'https://al-toque-f780f-default-rtdb.firebaseio.com', projectId: 'al-toque-f780f', storageBucket: 'al-toque-f780f.firebasestorage.app', messagingSenderId: '1094392988682', appId: '1:1094392988682:web:7ead6e062a8ec5fa0f8bf3' };
  const ABC = 'BCDFGHJKLMNPQRSTVWXZ', DAY = 864e5, fail = why => Object.assign(new Error(why), { why }), soon = (p, ms = 12000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(fail('offline')), ms))]);
  let db, uid, ready, offset = 0, off = [], online = false;
  const N = G.net = { ABC, code: '', slot: -1, level: '', riders: {}, race: null, mine: null, onchange: null, onpos: null, now: () => Date.now() + offset };
  const at = path => FB.ref(db, `rooms/${N.code}/${path}`), changed = () => N.onchange?.();

  const script = () => new Promise((yes, no) => { if (window.FB) return yes(); const s = document.createElement('script'); s.src = 'vendor/firebase.min.js?v=13.5.1'; s.onload = yes; s.onerror = () => { s.remove(); no(fail('offline')); }; document.head.append(s); });
  const connect = () => ready ||= (async () => {
    await soon(script(), 20000); const app = FB.initializeApp(CONFIG), auth = FB.initializeAuth(app, { persistence: [FB.indexedDBLocalPersistence, FB.browserLocalPersistence, FB.inMemoryPersistence] });
    uid = (await soon(FB.signInAnonymously(auth))).user.uid; db = FB.getDatabase(app);
    FB.onValue(FB.ref(db, '.info/serverTimeOffset'), s => { offset = s.val() || 0; });
    // a phone that was asleep or lost signal takes its place again
    FB.onValue(FB.ref(db, '.info/connected'), s => { const was = online; online = !!s.val(); if (online && !was && N.slot >= 0) claim().catch(() => {}); changed(); });
  })().catch(e => { if (!window.FB || !db) ready = null; throw e; });

  // four places in a room; the rules let nobody take a place that is in use
  const claim = async () => {
    const all = (await soon(FB.get(at('riders')))).val() || {}, own = [0, 1, 2, 3].filter(s => all[s]?.uid === uid), free = [0, 1, 2, 3].filter(s => !all[s]);
    for (const s of [...own, ...free]) { let r; try { r = await soon(FB.runTransaction(at('riders/' + s), cur => cur && cur.uid !== uid ? undefined : { ...N.mine, uid }, { applyLocally: false })); } catch (e) { if (e.why) throw e; continue; } if (!r.committed) continue; N.slot = s; await soon(Promise.all([FB.onDisconnect(at('pos/' + s)).remove(), FB.onDisconnect(at('riders/' + s)).remove()])); return; }
    throw fail('full');
  };
  const enter = async name => {
    N.mine = { name, ready: false, fin: false, race: 0, score: 0, done: 0 }; N.riders = {}; N.race = null; await claim();
    off.push(FB.onValue(at('riders'), s => { N.riders = s.val() || {}; if (Array.isArray(N.riders)) N.riders = Object.fromEntries(N.riders.map((r, i) => [i, r]).filter(q => q[1])); changed(); }), FB.onValue(at('race'), s => { N.race = s.val(); changed(); }));
    for (let i = 0; i < 4; i++) off.push(FB.onValue(at('pos/' + i), s => { if (i !== N.slot) N.onpos?.(i, s.val()); }));
  };
  const guard = fn => async (...a) => { try { await connect(); FB.goOnline(db); return await fn(...a); } catch (e) { N.leave(); throw e.why ? e : fail(/permission/i.test(e.message) ? 'denied' : 'offline'); } };

  N.create = guard(async (level, name, secs) => {
    for (let i = 0; i < 6; i++) { N.code = [...crypto.getRandomValues(new Uint32Array(4))].map(n => ABC[n % 20]).join(''); const old = (await soon(FB.get(FB.ref(db, 'rooms/' + N.code + '/meta')))).val(); if (old && Date.now() - old.made < DAY) continue; await soon(FB.set(at('meta'), { level, made: FB.serverTimestamp() })); N.level = level; await enter(name); await soon(FB.set(at('race'), { n: 0, start: Math.round(N.now()), secs })).catch(() => {}); return; } // n 0: only says what kind of room this is
    throw fail('offline');
  });
  // which district is this room in?
  N.look = guard(async code => { const m = (await soon(FB.get(FB.ref(db, `rooms/${code}/meta`)))).val(); if (!m || Date.now() - m.made > DAY) throw fail('missing'); return m.level; });
  N.join = guard(async (code, name) => { N.level = await N.look(code); N.code = code; await enter(name); });
  N.leave = () => { off.forEach(f => f()); off = []; if (db && N.slot >= 0) { const s = N.slot; N.slot = -1; FB.remove(at('pos/' + s)).catch(() => {}); FB.remove(at('riders/' + s)).catch(() => {}); FB.onDisconnect(at('riders/' + s)).cancel().catch(() => {}); FB.onDisconnect(at('pos/' + s)).cancel().catch(() => {}); setTimeout(() => { if (N.slot < 0) FB.goOffline(db); }, 1500); } N.slot = -1; N.riders = {}; N.race = null; N.mine = null; };
  N.patch = o => { if (!N.mine || N.slot < 0) return; Object.assign(N.mine, o); FB.update(at('riders/' + N.slot), o).catch(() => {}); };
  N.start = secs => FB.set(at('race'), { n: (N.race?.n || 0) + 1, start: Math.round(N.now()) + 5000, secs });
  N.send = s => { if (N.slot >= 0 && online) FB.set(at('pos/' + N.slot), s).catch(() => {}); };
  N.host = () => N.slot >= 0 && Math.min(...Object.keys(N.riders).map(Number)) === N.slot; // whoever has been given the first place
  N.online = () => online;
}
