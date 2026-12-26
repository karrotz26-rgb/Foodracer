// The comic map for choosing a district. Outlines are simplified from OpenStreetMap's
// district boundaries; one unit is 10 metres.
{
  const SHAPE = {
    miraflores: 'M-283 70L-255 50L-247 25L-210 37L-182 66L-143 65L-114 37L-98 53L-90 44L-72 56L-16 -16L30 -24L46 157L128 159L128 172L138 172L138 160L176 159L183 140L216 118L297 237L313 259L307 277L291 269L288 277L283 260L285 277L266 283L140 276L131 291L113 284L86 326L50 345L6 389L17 377L-11 321L-59 286L-77 306L-60 281L-88 245L-102 249L-95 234L-168 183L-180 187L-180 157L-221 129L-231 138L-222 126L-230 112Z',
    sanisidro: 'M78 -157L220 -175L244 -174L195 -65L213 29L168 36L146 6L148 -30L30 -24L-16 -16L-72 56L-90 44L-98 53L-114 37L-143 65L-182 66L-210 37L-247 25L-255 50L-283 70L-336 32L-324 23L-334 10L-335 -45L-298 -138L-281 -128L-272 -145L-253 -132L-202 -221L-191 -199L-189 -149L-41 -175L-38 -158L0 -153L-2 -145Z',
    surco: 'M524 -225L564 58L394 70L354 165L297 237L313 259L307 277L291 269L288 277L283 260L285 277L266 283L140 276L131 291L132 340L191 392L127 527L157 550L152 560L245 612L242 624L221 622L185 666L245 711L286 762L301 766L335 677L429 753L457 747L476 693L496 680L503 655L492 583L510 581L504 515L536 373L575 384L578 399L566 402L586 426L604 411L593 356L604 352L603 331L630 332L645 301L735 247L756 172L789 136L837 121L895 139L886 56L863 0L784 -85L750 -162L759 -233L789 -275L769 -295L787 -317L764 -324L729 -314L654 -236L621 -234L606 -305Z',
    barranco: 'M6 389L50 345L86 326L113 284L131 291L132 340L191 392L127 527L157 550L152 560L117 541L110 553L39 579L16 538L48 543L58 509L53 472L34 450L43 437Z',
    lima: 'M292 -469L247 -494L157 -482L137 -525L-59 -501L21 -291L-68 -279L-88 -414L-82 -449L-171 -441L-126 -495L-135 -599L-258 -618L-300 -544L-340 -415L-521 -404L-535 -495L-621 -482L-633 -489L-627 -589L-525 -608L-509 -647L-562 -642L-564 -664L-574 -664L-577 -759L-455 -782L-250 -753L-198 -767L-170 -732L-147 -731L-98 -726L3 -684L119 -673L166 -694L181 -711L188 -749L196 -792L219 -822L239 -792L231 -781L265 -741L294 -643L252 -613L233 -647L250 -687L208 -677L193 -568L257 -492L307 -479L296 -480Z'
  }, AROUND = [
    ['Breña', 'M-214 -384L-171 -441L-126 -495L-135 -599L-258 -618L-300 -544L-340 -415L-263 -425Z'],
    ['La Victoria', 'M21 -291L-59 -501L137 -525L157 -482L247 -494L292 -469L327 -460L367 -406L218 -311L217 -289L270 -261L282 -230L218 -222L220 -175L78 -157Z'],
    ['Lince', 'M-68 -279L21 -291L78 -157L-2 -145L0 -153L-38 -158L-41 -175L-189 -149L-191 -199L-202 -221L-177 -243L-129 -244L-128 -269Z'],
    ['Jesús María', 'M-171 -441L-82 -449L-88 -414L-68 -279L-128 -269L-129 -244L-177 -243L-202 -221L-253 -132L-272 -145L-361 -204L-214 -384Z'],
    ['Chorrillos', 'M619 998L571 984L548 918L519 920L511 892L526 888L509 819L534 740L509 730L476 693L457 747L429 753L335 677L301 766L286 762L245 711L185 666L221 622L242 624L245 612L152 560L117 541L110 553L39 579L39 595L26 599L22 668L5 674L-3 656L2 666L-10 670L-24 656L-16 665L-22 670L-35 662L-38 672L-72 667L-55 668L-57 679L-85 691L-80 670L-93 691L-93 703L-73 713L-67 722L-75 726L-49 751L-38 788L-48 816L-104 853L-95 890L-103 919L-92 941L-106 978L-62 1015L-45 1052L-45 1068L-87 1100L-76 1121L-58 1117L-50 1133L-31 1123L11 1140L589 1391L628 1324L575 1269Z'],
    ['San Juan de Miraflores', 'M476 693L496 680L503 655L492 583L510 581L504 515L536 373L575 384L578 399L566 402L586 426L604 411L593 356L604 352L603 331L630 332L645 301L735 247L756 172L789 136L837 121L895 139L971 190L921 255L923 282L904 311L869 318L835 346L815 392L786 417L773 526L743 550L802 604L781 649L816 727L825 818L837 840L832 866L853 902L822 903L786 930L779 955L752 969L686 976L626 965L619 998L571 984L548 918L519 920L511 892L526 888L509 819L534 740L509 730Z'],
    ['Magdalena del Mar', 'M-361 -204L-272 -145L-281 -128L-298 -138L-335 -45L-334 10L-324 23L-336 32L-399 -15L-534 -79L-491 -181L-480 -178L-476 -188L-489 -194L-458 -237Z'],
    ['San Borja', 'M282 -230L336 -239L397 -265L398 -257L440 -257L465 -278L501 -223L524 -225L564 58L394 70L222 82L213 29L195 -65L244 -174L220 -175L218 -222Z'],
    ['Surquillo', 'M394 70L222 82L213 29L168 36L146 6L148 -30L30 -24L46 157L128 159L128 172L138 172L138 160L176 159L183 140L216 118L297 237L354 165Z'],
    ['Rímac', 'M188 -749L148 -761L83 -852L85 -879L111 -926L102 -987L82 -1035L51 -1061L49 -1091L25 -1127L16 -1172L-7 -1201L-40 -1148L-91 -1115L-152 -1049L-176 -973L-190 -970L-205 -995L-215 -1041L-251 -1039L-224 -911L-157 -847L-147 -731L-98 -726L3 -684L119 -673L166 -694L181 -711Z']
  ];
  const INK = '#23101f', D = {
    barranco: { fill: '#ff3b5c', at: [100, 425], flag: [-360, 535], tip: [62, 440], text: 'Colourful old houses, the Bridge of Sighs and jumps down to the beach.', music: 'Festejo' },
    miraflores: { fill: '#1fb4ff', at: [60, 190], flag: [-385, 300], tip: [-60, 210], text: 'Avenues fanning out from the Óvalo, clifftop parks and very patient cats.', music: 'Salsa' },
    sanisidro: { fill: '#ffc400', at: [-20, -80], flag: [-385, 95], tip: [-190, -40], text: 'Glass towers, mansions, an olive grove and a golf course to cut across.', music: 'Cha-cha-chá' },
    lima: { fill: '#9a5cff', at: [-60, -560], flag: [-340, -815], tip: [-150, -640], text: 'Lit-up plazas, tight streets, Barrio Chino lanterns and gridlock.', music: 'Psychedelic cumbia' },
    surco: { fill: '#37e07a', at: [560, 90], flag: [700, -270], tip: [600, -60], text: 'Wide avenues, a real highway, the metro and a market you can ride through.', music: 'Merengue' }
  };
  G.DISTRICTS = D;
  const el = (n, a = {}, kids = []) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); for (const k of [].concat(kids)) e.append(k); return e; };
  const ink = (d, fill = 'none', w = 6) => el('path', { d, fill, stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  // little drawings, each about 100 units wide around 0,0
  const DOODLE = {
    barranco: () => [ink('M-52 6Q0-26 52 6V22Q0-8-52 22Z', '#c98a4a'), ink('M-34 2V-22M-12-8V-32M12-8V-32M34 2V-22M-48-14Q0-46 48-14', 'none', 5), ink('M-46 20L-50 44M46 20L50 44', 'none', 8)],
    miraflores: () => [ink('M-16 44L-10-26H10L16 44Z', '#fff'), ink('M-13 22L-12 4H12L13 22Z', '#1f4f9a'), ink('M-11-6L-10-18H10L11-6Z', '#1f4f9a'), ink('M-14-26H14V-34H-14ZM-9-34V-46H9V-34ZM-12-46L0-60L12-46Z', '#ffd84a'), ink('M20-42L50-52M20-34L52-28M-20-42L-50-52M-20-34L-52-28', 'none', 5)],
    sanisidro: () => [ink('M-10 44Q-2 20-14 2L-4-4L2 10L12-6L18 0Q6 20 14 44Z', '#8a5a34'), ink('M-44-10Q-52-34-26-38Q-14-60 8-48Q34-56 40-32Q56-14 34-4Q16 8 0-4Q-26 12-44-10Z', '#8fbf4a'), ink('M-20-22h1M4-30h1M22-18h1M-4-12h1', 'none', 9)],
    lima: () => [ink('M-44 44V-24H-22V44ZM22 44V-24H44V44Z', '#fff0cc'), ink('M-46-24L-33-50L-20-24ZM20-24L33-50L46-24Z', '#f0466a'), ink('M-22 44V0L0-22L22 0V44Z', '#ffd84a'), ink('M-8 44V22Q0 12 8 22V44Z', '#5a2f1c'), ink('M-33-50V-62M-38-57H-28M33-50V-62M28-57H38', 'none', 5)],
    surco: () => [ink('M-56 16H56V26H-56Z', '#d5d8dc'), ink('M-38 26V46M0 26V46M38 26V46', 'none', 9), ink('M-52 14V-12Q-50-24-38-24H34Q52-22 54 0V14Z', '#fff'), ink('M-42-14H-26V0H-42ZM-18-14H-2V0H-18ZM6-14H22V0H6Z', '#23a4e8', 4), ink('M-52 8H54', 'none', 6)]
  };
  const bike = () => el('g', { class: 'bike' }, [el('ellipse', { cx: 0, cy: 38, rx: 56, ry: 10, fill: 'rgba(35,16,31,.4)' }), ink('M-34 6a17 17 0 1 0 .1 0ZM34 6a17 17 0 1 0 .1 0Z', '#fff', 9), ink('M-40 4L-12-12H16L30-28L38-24L34 22L20 6H-10L-34 22Z', '#c01424'), ink('M-46-34H-14V-6H-46Z', '#ffd84a'), ink('M24-32L36-40', 'none', 6), ink('M-6-12Q-8-36 8-40L24-26', 'none', 11), el('circle', { cx: 10, cy: -52, r: 14, fill: '#1f9a8a', stroke: INK, 'stroke-width': 6 })]);

  // ---------- hand-made edges, paint and stickers ----------
  let seed = 9; const R = (a, b) => { seed = seed * 16807 % 2147483647; return a + seed / 2147483647 * (b - a); }, pts = d => d.slice(1, -1).split('L').map(p => p.split(' ').map(Number));
  // redraw an outline as if inked in a hurry: extra points, a little shake
  const rough = (d, k) => { const p = pts(d), o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 34)); for (let j = 0; j < n; j++) o.push(`${(a[0] + (b[0] - a[0]) * j / n + R(-k, k)).toFixed(1)} ${(a[1] + (b[1] - a[1]) * j / n + R(-k, k)).toFixed(1)}`); }); return 'M' + o.join('L') + 'Z'; };
  const spray = (x, y, r, c, n) => el('g', { fill: c }, Array.from({ length: n }, () => { const a = R(0, 6.283), d = r * (.55 + R(0, 1) ** 2 * .95); return el('circle', { cx: (x + Math.cos(a) * d).toFixed(1), cy: (y + Math.sin(a) * d).toFixed(1), r: R(1.5, 8).toFixed(1) }); }));
  const drip = (x, y, l, c, w = 13) => [el('path', { d: `M${x} ${y - 12}V${y + l}`, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }), el('circle', { cx: x, cy: y + l, r: w * .74, fill: c })];
  const sticker = kids => { const back = el('g', { class: 'peel' }, kids.map(k => k.cloneNode())); return [back, ...kids]; }; // white border behind the drawing

  G.makeMap = (box, pick) => {
    const V = '#0d0912', P = '#fff6e0', big = { x: -4500, y: -4500, width: 10000, height: 10000 };
    const pat = (id, s, rot, kid) => el('pattern', { id, width: s, height: s, patternUnits: 'userSpaceOnUse', patternTransform: `rotate(${rot})` }, kid), dot = (s, r, c) => el('circle', { cx: s / 2, cy: s / 2, r, fill: c });
    const svg = el('svg', { viewBox: '-650 -905 1590 1790', preserveAspectRatio: 'xMidYMid meet', role: 'group', 'aria-label': 'Map of Lima' }, el('defs', {}, [
      pat('ms', 30, 32, dot(30, 6.5, '#3b1f66')), pat('ml', 26, 18, dot(26, 4, '#4a3a5c')), pat('md', 22, 32, dot(22, 7.2, V)), pat('mh', 17, 52, el('path', { d: 'M0 0H17', stroke: V, 'stroke-width': 9 })),
      el('linearGradient', { id: 'mt', x2: 0, y2: 1 }, [['.3', '#ffd02e'], ['.6', '#ff9a35'], ['.85', '#ff3d74']].map(([o, c]) => el('stop', { offset: o, 'stop-color': c }))), pat('mu', 13, 20, dot(13, 2.6, 'rgba(255,47,120,.6)')), el('radialGradient', { id: 'mg', cx: .25, cy: .2, r: 1 }, [el('stop', { offset: .3, 'stop-color': '#000' }), el('stop', { offset: 1, 'stop-color': '#fff' })]), el('mask', { id: 'mm', maskContentUnits: 'objectBoundingBox' }, el('rect', { width: 1, height: 1, fill: 'url(#mg)' }))]));
    svg.append(el('rect', { ...big, fill: '#1b0d31' }), el('rect', { ...big, fill: 'url(#ms)' }));
    // the word on the water, sprayed large
    const tag = (t, x, y, z, rot, fill, o = {}) => Object.assign(el('text', { transform: `translate(${x} ${y}) rotate(${rot})`, class: 'scrawl', 'font-size': z, fill, ...o }), { textContent: t });
    const word = o => tag('LIMA', -606, 866, 172, -6, 'none', { 'stroke-linejoin': 'round', ...o }); // in the colours of the title
    svg.append(el('g', { class: 'plain' }, [spray(-430, 790, 190, '#ff2f78', 46), ...[[-585, 30], [-470, 48], [-350, 26]].flatMap(([x, l]) => drip(x, 868 - (x + 632) * .1, l, '#ff2f78', 10)), word({ stroke: P, 'stroke-width': 46 }), word({ stroke: '#ff2f78', 'stroke-width': 22, transform: 'translate(-598 875) rotate(-6)' }), word({ stroke: V, 'stroke-width': 22 }), word({ fill: 'url(#mt)' }), word({ fill: 'url(#mu)' })]));
    for (const [x, y] of [[-560, 200], [-620, 420], [-600, 610]]) svg.append(el('path', { d: `M${x} ${y}l26-20 26 20 26-20 26 20 26-20`, fill: 'none', stroke: '#8a5cff', 'stroke-width': 9, 'stroke-linejoin': 'bevel' }));
    // land: dark paper scored with streets
    const rest = 'M-4500-4500H5500V5500H900L640 1300L420 1000L200 700L150 520L110 380L20 120L-120-10L-300-60L-530-150L-900-330L-4500-900Z'; svg.append(el('path', { d: rest, fill: '#2b2138', stroke: V, 'stroke-width': 22 }), el('path', { d: rest, fill: 'url(#ml)' }));
    const river = 'M-4500-800L-900-760L-560-742L-380-716L-180-742L-30-716L110-700L300-650L620-690L1300-760L4500-900'; svg.append(ink(river, 'none', 34), el('path', { d: river, fill: 'none', stroke: '#19e0ff', 'stroke-width': 13 }));
    for (const [, d] of AROUND) svg.append(el('path', { d: rough(d, 3), fill: '#3a2d4a', stroke: V, 'stroke-width': 10, 'stroke-linejoin': 'round' }));
    const NAME = { 'La Victoria': [160, -330], 'Lince': [-60, -212], 'Breña': [-235, -480], 'San Borja': [375, -110], 'Chorrillos': [150, 830], 'Rímac': [75, -800] }; for (const n in NAME) svg.append(Object.assign(el('text', { x: NAME[n][0], y: NAME[n][1], 'text-anchor': 'middle', class: 'mname' }), { textContent: n }));

    const under = el('g'), top = el('g'), flags = el('g', { class: 'flags' }), node = {}, TILT = { barranco: -5, miraflores: 3, sanisidro: -4, lima: -3, surco: 5 }
      // paint runs from the lowest points of each outline
      , runs = d => { const p = pts(d); return p.filter((a, i) => { const b = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length]; return a[1] >= b[1] && a[1] > c[1]; }).filter((a, i, q) => q.findIndex(b => Math.abs(b[0] - a[0]) < 45) === i).slice(0, 5).map((a, i) => [a[0], a[1] - 4, 34 + (i * 37) % 52]); };
    for (const id in D) {
      const q = D[id], L = G.LEVELS.find(l => l.id === id), d = rough(SHAPE[id], 5), w = L.name.length * 36 + 92, [fx, fy] = q.flag, [tx, ty] = q.tip, u = (e) => ({ 'stroke-linejoin': 'round', ...e });
      // colour plates printed out of line, then the fill, shade and a shaky ink line
      const g = el('g', { class: 'district', id: 'map-' + id, tabindex: 0, role: 'button', 'aria-label': `${L.name}. ${L.tag}` }, [
        el('path', { d, class: 'halo', fill: P, stroke: P, 'stroke-width': 58, 'stroke-linejoin': 'miter' }), el('path', { d, fill: V, transform: 'translate(20 24)' }), el('g', {}, runs(SHAPE[id]).flatMap(a => drip(...a, q.fill))),
        el('path', u({ d, class: 'plate', fill: '#19e0ff', stroke: '#19e0ff', 'stroke-width': 10, transform: 'translate(-11 -5)' })), el('path', u({ d, class: 'plate', fill: '#ff2f78', stroke: '#ff2f78', 'stroke-width': 10, transform: 'translate(11 6)' })),
        el('path', u({ d, fill: q.fill, stroke: V, 'stroke-width': 13 })), el('path', { d, fill: 'url(#md)', mask: 'url(#mm)', opacity: .8 }), el('path', u({ d: rough(SHAPE[id], 9), fill: 'none', stroke: V, 'stroke-width': 5 })), spray(q.at[0], q.at[1], 130, P, 12)]);
      if (id !== 'barranco') g.append(el('g', { transform: `translate(${q.at}) rotate(${TILT[id] * -1.6}) scale(${id === 'surco' || id === 'lima' ? 1.6 : 1.2})` }, sticker(DOODLE[id]())));
      // a strip of torn tape with the name in marker pen
      const h = 52, tear = (s) => [-h, -h / 3, h / 3, h].map((y, i) => `${s * (w / 2 + (i % 2 ? 14 : -4) + R(-5, 5))} ${s * y}`), f = el('g', { class: 'flag', 'data-id': id }, [
        el('path', { d: `M${fx + 40} ${fy - 6}L${tx - 22} ${ty - 20}L${tx - 8} ${ty + 4}L${tx} ${ty}L${tx - 18} ${ty + 16}L${fx + 96} ${fy + 16}Z`, fill: q.fill, stroke: V, 'stroke-width': 8, 'stroke-linejoin': 'round' }),
        el('g', { transform: `translate(${fx} ${fy}) rotate(${TILT[id]})` }, [el('path', { d: `M${tear(1).join('L')}L${tear(-1).join('L')}Z`, fill: q.fill, transform: 'translate(10 13)' }), el('path', { class: 'tape', d: `M${tear(1).join('L')}L${tear(-1).join('L')}Z`, fill: V, stroke: P, 'stroke-width': 5 }), Object.assign(el('text', { y: 22, 'text-anchor': 'middle', class: 'fname' }), { textContent: L.name })])]);
      if (id === 'barranco') f.append(el('g', { transform: `translate(-105 672) rotate(-8) scale(1.15)` }, sticker(DOODLE.barranco())));
      const go = () => pick(id); g.addEventListener('click', go); f.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } }); node[id] = g; under.append(g); flags.append(f);
    }
    svg.append(under, top, flags); const rider = el('g', { class: 'bike' }, sticker([...bike().children].slice(1))); top.append(rider);
    // loose marks: scratches, crosses, a north arrow
    svg.append(el('g', { class: 'plain', fill: 'none', stroke: '#c6ff3d', 'stroke-width': 11, 'stroke-linecap': 'round' }, [el('path', { d: 'M740 330l50 50M790 330l-50 50M560-420l40 40M600-420l-40 40' }), el('path', { d: 'M850-470V-600M818-556L850-604L882-556' })]), tag('N', 828, -626, 66, -4, '#c6ff3d', { class: 'scrawl plain' }));
    box.append(svg);
    return { select(id) { for (const k in node) node[k].classList.toggle('on', k === id); for (const f of flags.children) f.classList.toggle('on', f.dataset.id === id); flags.append([...flags.children].find(f => f.dataset.id === id)); under.append(node[id]); const [x, y] = D[id].at, o = { barranco: [12, 10], miraflores: [120, 45], sanisidro: [110, 0], lima: [185, -5], surco: [165, 40] }[id]; rider.style.transform = `translate(${x + o[0]}px,${y + o[1]}px) scale(1.25)`; } };
  };
}
