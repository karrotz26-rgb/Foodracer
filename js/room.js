// Playing with friends: the menu screens. Create or join a room, type a code or a name, wait for riders.
// PREVIEW: rooms are not connected yet, so nobody else can appear. The connection goes behind room.*.
{
  const LINK = 'https://karrotz26-rgb.github.io/Foodracer/', ABC = 'BCDFGHJKLMNPQRSTVWXZ', NAMES = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'], COLORS = ['#ff2f78', '#19e0ff', '#ffc400', '#37e07a'], $ = id => document.getElementById(id);
  const load = () => { try { return (localStorage.getItem('altoque-name') || '').toUpperCase().replace(/[^A-ZÑ]/g, '').slice(0, 10); } catch { return ''; } }, valid = c => c.length === 4 && [...c].every(l => ABC.includes(l));

  // show(screen), depart(free) and level() come from the game's menus
  G.makeRooms = ({ show, depart, level }) => {
    const room = { code: '', host: false, riders: [], name: load() }; let typing = null;
    const view = v => { for (const k of ['pick', 'type', 'wait']) $('room-' + k).hidden = k !== v; if (v !== 'type') typing = null; show('room'); const f = { pick: 'room-new', wait: room.host ? 'room-go' : 'room-share' }[v]; if (f) $(f).focus({ preventScroll: true }); };
    const friends = on => { document.body.classList.toggle('friends', on); $('go').textContent = on ? 'Carrera' : 'Shift'; $('card-hint').textContent = on ? 'Carrera: same clock, best score wins.' : 'Shift: race the clock. Free ride: no clock.'; };
    const pick = () => { friends(false); $('room-me').textContent = room.name; $('room-me').parentNode.classList.toggle('none', !room.name); view('pick'); };

    // ---------- a small keypad, because a phone's own keyboard would open sideways ----------
    const draw = () => { const { max, code } = typing, t = typing.text; $('type-slots').replaceChildren(...Array.from({ length: code ? 4 : 1 }, (_, i) => { const b = document.createElement('b'); b.textContent = code ? t[i] || '' : t || ' '; b.className = code && i === t.length ? 'next' : ''; return b; })); $('type-ok').disabled = code ? t.length < 4 : !t.length; $('type-slots').setAttribute('aria-label', t ? [...t].join(' ') : 'Empty'); $('type-slots').classList.toggle('full', t.length === max); };
    const key = k => { if (!typing) return; if (k === '⌫') typing.text = typing.text.slice(0, -1); else if (typing.text.length < typing.max && typing.rows.join('').includes(k)) typing.text += k; draw(); };
    const type = (title, code, text, done, back) => { typing = { code, text, done, back, max: code ? 4 : 10, rows: code ? [ABC.slice(0, 7), ABC.slice(7, 14), ABC.slice(14)] : NAMES }; $('type-title').textContent = title; $('type-keys').replaceChildren(...typing.rows.map((r, i) => { const d = document.createElement('div'); for (const k of r + (i === 2 ? '⌫' : '')) { const b = document.createElement('button'); b.textContent = k; if (k === '⌫') b.setAttribute('aria-label', 'Delete'); b.onclick = () => key(k); d.append(b); } return d; })); const t = typing; view('type'); typing = t; draw(); $('type-keys').querySelector('button').focus({ preventScroll: true }); };
    const ok = () => { if (typing && !$('type-ok').disabled) typing.done(typing.text); };
    addEventListener('keydown', e => { if (!typing || document.body.dataset.screen !== 'room' || document.body.classList.contains('settings') || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'Tab' || (e.key === 'Enter' && e.target.tagName === 'BUTTON' && !e.target.closest('#type-keys')) || e.key === ' ') return; e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); ok(); } else if (e.key === 'Escape') typing.back(); else if (e.key === 'Backspace') { e.preventDefault(); key('⌫'); } else if (e.key.length === 1) key(e.key.toUpperCase()); }, true);
    const named = (next, back) => room.name ? next() : rename(next, back), rename = (next, back) => type('Your name', false, room.name, n => { room.name = n; try { localStorage.setItem('altoque-name', n); } catch {} next(); }, back);

    // ---------- waiting room ----------
    const wait = () => { room.riders = [{ name: room.name, host: room.host }]; const l = G.LEVELS.find(q => q.id === level()); $('wait-code').textContent = room.code; $('wait-where').textContent = `Carrera · ${l.name}`; $('room-go').hidden = !room.host; $('wait-hint').textContent = room.host ? 'Preview: rooms aren’t connected yet, so you’ll ride alone.' : 'Preview: rooms aren’t connected yet, so this one can’t start.';
      $('wait-list').replaceChildren(...COLORS.map((c, i) => { const r = room.riders[i], li = document.createElement('li'); li.style.setProperty('--k', c); li.className = r ? '' : 'free'; li.textContent = r ? r.name : 'Open'; return li; })); $('room-share').textContent = 'Share link'; view('wait'); };
    const share = async () => { const url = `${LINK}?sala=${room.code}#${level()}`, text = `¡Al Toque! Corre conmigo en ${G.LEVELS.find(q => q.id === level()).name}. Sala ${room.code}`, said = s => { $('room-share').textContent = s; setTimeout(() => { $('room-share').textContent = 'Share link'; }, 1800); };
      if (navigator.share) try { await navigator.share({ title: '¡Al Toque!', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(`${text}\n${url}`); said('Copied!'); } catch { said('Use the code'); } };
    const join = code => { room.code = code; room.host = false; named(wait, pick); };

    $('friends').onclick = pick; $('room-back').onclick = () => show('start'); $('room-name').onclick = () => rename(pick, pick); $('type-ok').onclick = ok; $('type-back').onclick = () => typing.back(); $('room-share').onclick = share; $('room-leave').onclick = pick;
    $('room-new').onclick = () => named(() => { room.host = true; room.code = [...crypto.getRandomValues(new Uint32Array(4))].map(n => ABC[n % ABC.length]).join(''); friends(true); show('map'); }, pick);
    $('room-join').onclick = () => type('Room code', true, '', join, pick); $('room-go').onclick = () => { friends(false); depart(false); };
    room.wait = wait; room.pick = pick; room.picking = () => document.body.classList.contains('friends');
    // a shared link opens straight into the waiting room
    room.invited = () => { const c = (new URLSearchParams(location.search).get('sala') || '').toUpperCase(); if (!valid(c)) return false; try { history.replaceState(null, '', location.pathname + location.hash); } catch {} join(c); return true; };
    return G.room = room;
  };
}
