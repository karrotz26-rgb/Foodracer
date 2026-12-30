// Three ways to play: Spanglish, Spanish, and Spanish with a small English line underneath.
// A phrase is [Spanish, English, which one Spanglish uses: 'es' (default) or 'en', 'x' for no small line].
// In index.html the same thing is written data-t="Spanish|English|en".
{
  const MODES = ['mix', 'es', 'both']; let mode = 'mix'; try { const m = localStorage.getItem('altoque-lang'); if (MODES.includes(m)) mode = m; } catch {}
  const subs = [], L = G.lang = {
    get mode() { return mode; },
    t: p => typeof p === 'string' ? p : p[mode === 'mix' && p[2] === 'en' ? 1 : 0],
    u: p => mode !== 'both' || typeof p === 'string' || p[3] || p[0] === p[1] ? '' : p[1],
    // the same phrase with something fixed added, such as a score
    add: (p, s) => typeof p === 'string' ? p + s : [p[0] + s, p[1], ...p.slice(2)],
    set(e, p) { const a = L.t(p), b = L.u(p), k = a + '\n' + b; if (e._t === k) return; e._t = k; e.textContent = a; if (b) { const s = document.createElement('small'); s.className = 'tr'; s.lang = 'en'; s.textContent = b; e.append(s); } },
    on(f) { subs.push(f); f(); },
    apply() { document.documentElement.lang = mode === 'mix' ? 'en' : 'es'; document.body.classList.toggle('both', mode === 'both'); for (const e of document.querySelectorAll('[data-t]')) L.set(e, e.dataset.t.split('|')); for (const e of document.querySelectorAll('[data-label]')) e.setAttribute('aria-label', L.t(e.dataset.label.split('|'))); for (const f of subs) f(); },
    cycle() { mode = MODES[(MODES.indexOf(mode) + 1) % 3]; try { localStorage.setItem('altoque-lang', mode); } catch {} L.apply(); }
  };
  const PLACE = { 'el faro': 'the lighthouse', 'las bancas de mosaico': 'the mosaic benches', 'playa Costa Verde': 'Costa Verde beach' }; L.place = s => PLACE[s] || s;
  L.quotes = {
    fast: [['¡Todavía echa humo!', 'It’s still steaming!'], ['Más rápido que mi microondas.', 'Faster than my microwave.'], ['¡Qué bestia! Cinco estrellas.', 'What a beast! Five stars.'], ['¿Viniste en helicóptero?', 'Did you come by helicopter?'], ['¡Asu mare, qué rapidez!', 'Wow, that was fast!'], ['Ni terminé de pedir y ya llegó.', 'I hadn’t even finished ordering.'], ['¡Eres lo máximo, causa!', 'You’re the best, buddy!'], ['¡Bacán! Te ganaste tu yapa.', 'Cool! You earned a little extra.'], ['¡Llegaste volando!', 'You flew here!'], ['Así da gusto pedir.', 'Now that’s how to deliver.']],
    ok: [['Calientito todavía. ¡Gracias!', 'Still nice and warm. Thanks!'], ['Justo a tiempo, causa.', 'Right on time, buddy.'], ['¡Buen provecho para mí!', 'Bon appétit to me!'], ['Ya me sonaba la barriga.', 'My belly was already rumbling.'], ['Todo en orden. ¡Chévere!', 'All in order. Great!'], ['¡Qué rico huele!', 'It smells delicious!'], ['Ya estaba poniendo la mesa.', 'I was just setting the table.'], ['Gracias, pe. ¡Maneja con cuidado!', 'Thanks, man. Ride safely!']],
    slow: [['Casi me como las servilletas.', 'I almost ate the napkins.'], ['Está... a temperatura ambiente.', 'It’s... room temperature.'], ['El tráfico, ¿no?', 'Traffic, huh?'], ['Ya iba a cocinar yo, ah.', 'I was about to cook, you know.'], ['¿Viniste a pie?', 'Did you walk here?'], ['Mi hambre ya cumplió años.', 'My hunger just had a birthday.'], ['Pensé que era para la cena.', 'I thought it was for dinner.'], ['Bueno, más vale tarde...', 'Well, better late...']],
    bad: [['¿Por qué está de cabeza?', 'Why is it upside down?'], ['¿Esto ahora es sopa?', 'Is this soup now?'], ['¿Lo trajiste bailando?', 'Did you dance it over here?'], ['¿Y la otra mitad?', 'Where’s the other half?'], ['Parece rompecabezas.', 'It looks like a jigsaw puzzle.'], ['¿Lo licuaste en el camino?', 'Did you blend it on the way?'], ['¿Jugaste fútbol con mi comida?', 'Did you play football with my food?']]
  };
  L.shouts = [['¡Oye!', 'Hey!'], ['¡Fíjate, pe!', 'Watch it, man!'], ['¡Cuidado!', 'Careful!'], ['¡Asu mare!', 'Oh my!'], ['¡Más despacio!', 'Slow down!'], ['¿Qué te pasa?', 'What’s wrong with you?'], ['¡Ay, Diosito!', 'Oh dear God!'], ['¡Mi abuela maneja mejor!', 'My grandma drives better!'], ['¡La vereda es mía!', 'The sidewalk is mine!'], ['¡Oe, tranquilo!', 'Hey, easy!']];
  L.tags = { barranco: ['Atardecer, tráfico normal', 'Sunset, steady traffic', 'en'], miraflores: ['Mañana soleada, mucho tráfico', 'Bright morning, heavy traffic', 'en'], lima: ['De noche, todo atascado', 'Night, gridlock', 'en'], surco: ['Mediodía con garúa, vías rápidas', 'Misty noon, fast roads', 'en'], sanisidro: ['Al anochecer, hora punta', 'Blue hour, rush hour', 'en'] };
  L.about = { barranco: ['Casonas de colores, el Puente de los Suspiros y saltos hasta la playa.', 'Colourful old houses, the Bridge of Sighs and jumps down to the beach.', 'en'], miraflores: ['Avenidas que salen del Óvalo, parques sobre el acantilado y gatos muy pacientes.', 'Avenues fanning out from the Óvalo, clifftop parks and very patient cats.', 'en'], sanisidro: ['Torres de vidrio, mansiones, un olivar y un campo de golf para cortar camino.', 'Glass towers, mansions, an olive grove and a golf course to cut across.', 'en'], lima: ['Plazas iluminadas, calles angostas, faroles del Barrio Chino y mucho claxon.', 'Lit-up plazas, tight streets, Barrio Chino lanterns and gridlock.', 'en'], surco: ['Avenidas anchas, una autopista de verdad, el tren y un mercado para cruzar en moto.', 'Wide avenues, a real highway, the metro and a market you can ride through.', 'en'] };
  L.name = l => l.id === 'lima' ? L.t(['Centro de Lima', 'Central Lima', 'en']) : l.name;
}
