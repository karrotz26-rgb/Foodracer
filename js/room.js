// Playing with friends: the menu screens, the race, and the other riders on the road.
{
  const LINK = 'https://karrotz26-rgb.github.io/Foodracer/', N = G.net, ABC = N.ABC, SECS = 180, NAMES = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'], $ = id => document.getElementById(id);
  const COLORS = G.RIDERCOL = ['#ff2f78', '#19e0ff', '#ffc400', '#37e07a'];
  const load = () => { try { return (localStorage.getItem('altoque-name') || '').toUpperCase().replace(/[^A-ZÑ]/g, '').slice(0, 10); } catch { return ''; } }, valid = c => c.length === 4 && [...c].every(l => ABC.includes(l));
  const WHY = { missing: 'That room doesn’t exist. Check the code.', full: 'That room is full: four riders at most.', offline: 'No connection. Check your signal and try again.', denied: 'The game server refused. Please try again later.' };

  // from the game: show(screen), level(), prep() = sound and tilt after a tap, ride(race), finish()
  G.makeRooms = ({ show, level, prep, ride, finish }) => {
    const room = { name: load() }; let typing = null, busy = false, played = 0, seen = {}, bufs = {}, lag = {}, sent = '', sentAt = 0;
    const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; };
    const view = v => { for (const k of ['pick', 'type', 'wait']) $('room-' + k).hidden = k !== v; if (v !== 'type') typing = null; show('room'); const f = { pick: 'room-new', wait: 'room-share' }[v]; if (f) $(f).focus({ preventScroll: true }); };
    const friends = on => { document.body.classList.toggle('friends', on); $('go').textContent = on ? 'Carrera' : 'Shift'; $('card-hint').textContent = on ? 'Carrera: 3 minutes, best score wins.' : 'Shift: race the clock. Free ride: no clock.'; };
    const note = s => { $('room-note').textContent = s || ''; };
    const pick = (s = '') => { friends(false); const no = !!window.claude; $('room-new').disabled = $('room-join').disabled = no || busy; note(no ? 'Friends works in the web version: karrotz26-rgb.github.io/Foodracer' : s); $('room-me').textContent = room.name; $('room-me').parentNode.classList.toggle('none', !room.name); view('pick'); };
    const home = () => pick();

    // ---------- a small keypad, because a phone's own keyboard would open sideways ----------
    const draw = () => { const { max, code } = typing, t = typing.text; $('type-slots').replaceChildren(...Array.from({ length: code ? 4 : 1 }, (_, i) => el('b', code && i === t.length ? 'next' : '', code ? t[i] || '' : t || ' '))); $('type-ok').disabled = code ? t.length < 4 : !t.length; $('type-slots').setAttribute('aria-label', t ? [...t].join(' ') : 'Empty'); $('type-slots').classList.toggle('full', t.length === max); };
    const key = k => { if (!typing) return; if (k === '⌫') typing.text = typing.text.slice(0, -1); else if (typing.text.length < typing.max && typing.rows.join('').includes(k)) typing.text += k; draw(); };
    const type = (title, code, text, done, back) => { const t = { code, text, done, back, max: code ? 4 : 10, rows: code ? [ABC.slice(0, 7), ABC.slice(7, 14), ABC.slice(14)] : NAMES }; $('type-title').textContent = title; $('type-keys').replaceChildren(...t.rows.map((r, i) => { const d = el('div'); for (const k of r + (i === 2 ? '⌫' : '')) { const b = el('button', '', k); if (k === '⌫') b.setAttribute('aria-label', 'Delete'); b.onclick = () => key(k); d.append(b); } return d; })); view('type'); typing = t; draw(); $('type-keys').querySelector('button').focus({ preventScroll: true }); };
    const ok = () => { if (typing && !$('type-ok').disabled) typing.done(typing.text); };
    addEventListener('keydown', e => { if (!typing || document.body.dataset.screen !== 'room' || document.body.classList.contains('settings') || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'Tab' || (e.key === 'Enter' && e.target.tagName === 'BUTTON' && !e.target.closest('#type-keys')) || e.key === ' ') return; e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); ok(); } else if (e.key === 'Escape') typing.back(); else if (e.key === 'Backspace') { e.preventDefault(); key('⌫'); } else if (e.key.length === 1) key(e.key.toUpperCase()); }, true);
    const rename = (next, back) => type('Your name', false, room.name, n => { room.name = n; try { localStorage.setItem('altoque-name', n); } catch {} next(); }, back), named = next => room.name ? next() : rename(next, home);

    // ---------- getting into a room; the right district has to be loaded first ----------
    const hop = (lv, o) => { if (lv === G.level.id) return false; try { sessionStorage.setItem('altoque-room', JSON.stringify(o)); } catch {} document.body.classList.remove('ready'); $('loading-t').textContent = `Rumbo a ${G.LEVELS.find(l => l.id === lv).name}…`; setTimeout(() => G.goLevel(lv), 60); return true; };
    const enter = async job => { if (busy) return; busy = true; friends(false); $('wait-code').textContent = '····'; $('wait-where').textContent = 'Connecting…'; $('wait-list').replaceChildren(); $('wait-hint').textContent = ''; $('room-go').disabled = $('room-share').disabled = true; view('wait'); played = 0; seen = {}; try { await job(); busy = false; $('room-share').disabled = false; render(); } catch (e) { busy = false; pick(WHY[e.why] || WHY.offline); } };
    const create = () => { const lv = level(); hop(lv, { create: 1 }) || enter(() => N.create(lv, room.name)); };
    const join = code => named(() => enter(async () => { const lv = await N.look(code); if (hop(lv, { code })) return new Promise(() => {}); await N.join(code, room.name); }));
    const list = () => Object.entries(N.riders).map(([s, r]) => ({ ...r, slot: +s })), running = () => N.race && N.now() < N.race.start + N.race.secs * 1000 - 15000 && N.race.n > played;

    // ---------- waiting room ----------
    const render = () => {
      if (N.slot < 0 || busy) return; const all = list(), host = N.host(), others = all.filter(r => r.slot !== N.slot), me = N.mine; for (const r of all) if (r.race) seen[r.uid || r.slot] = r;
      if (running() && me.ready) { go(); return; } if (G.S.race) { board(); if (G.S.mode === 'over') result(); if (document.body.dataset.screen !== 'room') return; }
      $('wait-code').textContent = N.code; $('wait-where').textContent = N.online() ? `Carrera · ${G.level.name}` : 'Reconnecting…';
      $('wait-list').replaceChildren(...COLORS.map((c, i) => { const r = N.riders[i], li = el('li', r ? '' : 'free', r ? r.name + (r.ready ? ' ✓' : '') : 'Open'); li.style.setProperty('--k', c); if (i === N.slot) li.classList.add('me-too'); return li; }));
      const b = $('room-go'), late = others.filter(r => !r.ready).map(r => r.name), first = all.sort((p, q) => p.slot - q.slot)[0]?.name || 'the host', busyRiders = N.race && N.now() < N.race.start + N.race.secs * 1000 && others.some(r => r.race === N.race.n && !r.fin);
      if (running()) { b.textContent = '¡Entrar!'; b.disabled = false; $('wait-hint').textContent = 'The race is on. Jump in!'; }
      else if (host) { b.textContent = '¡Vamos!'; b.disabled = !others.length || busyRiders; $('wait-hint').textContent = busyRiders ? 'The others are still racing.' : !others.length ? 'Share the link or the code, then wait here.' : late.length ? `Waiting for ${late.join(', ')} to tap ¡Listo!` : 'Everyone is ready.'; }
      else { b.textContent = me.ready ? '¡Listo! ✓' : '¡Listo!'; b.disabled = me.ready; $('wait-hint').textContent = me.ready ? `${first} starts the race.` : 'Tap ¡Listo! when you’re ready.'; }
    };
    $('room-go').onclick = async () => { const b = $('room-go'), late = running(), host = N.host(); b.disabled = true; await prep(); if (N.slot < 0) return; N.patch({ ready: true }); if (late || running()) render(); else if (host) try { await N.start(SECS); } catch { render(); } else render(); };
    const share = async () => { const url = `${LINK}?sala=${N.code}#${N.level}`, text = `¡Al Toque! Corre conmigo en ${G.level.name}. Sala ${N.code}`, said = s => { $('room-share').textContent = s; setTimeout(() => { $('room-share').textContent = 'Share link'; }, 1800); };
      if (navigator.share) try { await navigator.share({ title: '¡Al Toque!', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(`${text}\n${url}`); said('Copied!'); } catch { said('Use the code'); } };

    // ---------- the race ----------
    const go = () => { played = N.race.n; bufs = {}; seen = {}; sent = ''; N.patch({ ready: false, race: played, score: 0, done: 0, fin: false }); document.body.classList.add('racing'); ride({ ...N.race, end: N.race.start + N.race.secs * 1000, slot: N.slot }); board(); };
    const standing = () => { const m = { ...seen }; for (const r of list()) m[r.uid] = r; const o = Object.values(m).filter(r => r.race === played && played); return o.map(r => r.slot === N.slot && N.mine ? { ...r, score: G.S.score, done: G.S.done, me: true } : r).sort((a, b) => b.score - a.score || a.slot - b.slot); };
    const row = (r, i) => { const li = el('li', r.me ? 'me-too' : ''); li.style.setProperty('--k', COLORS[r.slot]); li.append(el('i', '', i + 1), el('span', '', r.name), el('b', '', r.score.toLocaleString())); return li; };
    let shown = ''; const board = () => { const o = standing(), k = o.map(r => r.name + r.score).join(); if (k === shown && $('board').children.length) return; shown = k; $('board').replaceChildren(...o.map(row)); };
    const result = () => { const o = standing(), over = !G.S.race || N.now() > G.S.race.end + 4000 || (N.now() > G.S.race.end && o.every(r => r.fin || r.me)), i = o.findIndex(r => r.me); $('o-race').replaceChildren(...o.map(row)); $('o-rank').textContent = !over ? 'Esperando resultados' : o.length > 1 && i >= 0 && o.some(r => !r.me && r.score === o[i].score) && o[i].score === o[0].score ? '¡Empate!' : ['¡Ganaste!', 'Segundo puesto', 'Tercer puesto', 'Cuarto puesto'][Math.max(0, i)]; };
    room.finished = () => { N.patch({ fin: true, score: G.S.score, done: G.S.done }); result(); };
    room.again = () => { document.body.classList.remove('racing'); G.S.race = null; G.S.mode = document.body.dataset.mode = 'title'; if (N.slot < 0) { pick('You left the room.'); return; } N.patch({ ready: !N.host() }); view('wait'); render(); };
    room.quit = () => { document.body.classList.remove('racing'); G.S.race = null; N.leave(); };
    // ten times a second while riding: where I am, and now and then my score
    setInterval(() => { const R = G.S.race; if (!R || N.slot < 0) return; const t = N.now(); if (G.S.mode === 'over') { result(); return; } if (G.S.mode !== 'play') return; if (t > R.end + 400) { finish(); return; }
      const P = G.P, s = [P.x.toFixed(1), P.y.toFixed(1), P.z.toFixed(1), P.h.toFixed(2), P.lean.toFixed(2)].join(); if (s !== sent || t - sentAt > 1000) { sent = s; sentAt = t; N.send(s + ',' + Math.round(t - R.start)); } if (G.S.score !== N.mine.score && t - (room.told || 0) > 600) { room.told = t; N.patch({ score: G.S.score, done: G.S.done }); board(); } }, 100);
    N.onpos = (slot, s) => { if (!s) { delete bufs[slot]; return; } const q = s.split(',').map(Number); if (q.length !== 6 || q.some(v => !Number.isFinite(v))) return; const R = G.S.race; if (R) { const d = G.clamp(N.now() - R.start - q[5] + 140, 180, 1000), l = lag[slot] ?? d; lag[slot] = l + (d - l) * (d > l ? .4 : .03); } const b = bufs[slot] ||= []; if (b.length && q[5] <= b[b.length - 1][5]) b.length = 0; b.push(q); if (b.length > 12) b.shift(); };
    // friends are drawn slightly in the past, so there is always a next point to move towards;
    // how far depends on how late each friend's positions arrive: quick to grow, slow to shrink
    const V = new THREE.Vector3(), tags = {}; room.friends = []; room.draw = cam => {
      const R = G.S.race, on = R && G.S.mode !== 'title'; room.friends.length = 0; const v = G.view(); for (let s = 0; s < 4; s++) { const b = on && s !== N.slot ? bufs[s] : null, tag = tags[s]; let p = null;
        if (b?.length) { const t = N.now() - R.start - (lag[s] ?? 250), z = b[b.length - 1]; if (t - z[5] < 5000) { let i = b.length - 1; while (i > 0 && b[i - 1][5] > t) i--; const c = b[i], a = b[i - 1]; if (a && c[5] > a[5]) { const k = Math.min((t - a[5]) / (c[5] - a[5]), 1 + 300 / (c[5] - a[5])), u = Math.max(0, k); p = Math.hypot(c[0] - a[0], c[2] - a[2]) > 25 ? c : [0, 1, 2].map(j => a[j] + (c[j] - a[j]) * u).concat(a[3] + G.wrap(c[3] - a[3]) * Math.min(1, u), a[4] + (c[4] - a[4]) * Math.min(1, u)); } else p = c; } }
        G.life.friend(s, p); if (!p) { if (tag) tag.hidden = true; continue; } room.friends.push([p[0], p[2], COLORS[s]]);
        const d = Math.hypot(p[0] - cam.position.x, p[2] - cam.position.z); V.set(p[0], p[1] + 2.25, p[2]).project(cam); const e = tag || (tags[s] = $('tags').appendChild(el('b'))), hide = V.z > 1 || d > 170 || Math.abs(V.x) > 1.1 || Math.abs(V.y) > 1.1; e.hidden = hide; if (hide) continue; const nm = N.riders[s]?.name || ''; if (e.textContent !== nm) { e.textContent = nm; e.style.setProperty('--k', COLORS[s]); } e.style.transform = `translate(${((V.x + 1) / 2 * v.w).toFixed(1)}px,${((1 - V.y) / 2 * v.h).toFixed(1)}px) translate(-50%,-100%) scale(${G.clamp(14 / d, .55, 1).toFixed(2)})`; } };
    N.onchange = render; setInterval(() => { if (!$('room-wait').hidden && document.body.dataset.screen === 'room') render(); }, 1000);

    $('friends').onclick = home; $('room-back').onclick = () => show('start'); $('room-name').onclick = () => rename(home, home); $('type-ok').onclick = ok; $('type-back').onclick = () => typing.back(); $('room-share').onclick = share; $('room-leave').onclick = () => { room.quit(); home(); };
    $('room-new').onclick = () => named(() => { friends(true); show('map'); }); $('room-join').onclick = () => type('Room code', true, '', join, home);
    room.create = create; room.pick = home; room.picking = () => document.body.classList.contains('friends');
    // a shared link, or the reload into another district, opens straight into the room
    room.resume = () => { let o = null; try { o = JSON.parse(sessionStorage.getItem('altoque-room')); sessionStorage.removeItem('altoque-room'); } catch {} const c = (new URLSearchParams(location.search).get('sala') || '').toUpperCase(); if (c) try { history.replaceState(null, '', location.pathname + location.hash); } catch {} if (o?.create && room.name) { enter(() => N.create(G.level.id, room.name)); return true; } const code = valid(c) ? c : valid(o?.code || '') ? o.code : ''; if (!code || window.claude) return false; join(code); return true; };
    return G.room = room;
  };
}
