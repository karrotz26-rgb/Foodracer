// Miraflores, compressed. Angles, street names and landmark positions follow the real
// district (OpenStreetMap), turned so the coast runs up the left edge like Barranco's.
G.PLANS = G.PLANS || {};
G.PLANS.miraflores = () => {
  const RING = { x: 130, z: 0, r: 27 }, at = (dx, dz) => { const l = Math.hypot(dx, dz); return [RING.x + dx / l * RING.r, RING.z + dz / l * RING.r]; };
  const nodes = {
    rl: at(-90, 95), rd: at(-150, 20), rp: at(-70, -108), ra: at(66, -100), rm: at(80, 66),       // the Ovalo, one node per avenue
    a1: [45, 92], a2: [-22, 165], a3: [-95, 240], a4: [-186, 318],                                  // Larco
    d0: [-2, 21], d1: [-64, 20],                                                                    // Diagonal, then the top of the Bajada
    b1: [62, -105], b2: [-10, -215], b3: [-95, -292], m9: [-186, -345],                             // Pardo
    q1: [194, -97], q2: [240, -222],                                                                // Arequipa
    p1: [208, 64], p2: [272, 128],                                                                  // Ricardo Palma
    l1: [128, 158], l2: [58, 235], l3: [-8, 322], ar: [-95, 334],                                   // La Paz, Armendariz
    c1: [-72, -88], c2: [-112, -182],                                                               // Berlin
    m1: [-186, 95], m2: [-178, 210], m5: [-186, -72], m6: [-177, -172],                             // the malecon
    e1: [210, 212], e2: [142, 298], e3: [68, 362], v1: [268, -98], v2: [292, 18],                   // Paseo de la Republica
    w1: [-300, -345], w2: [-300, 20], w3: [-300, 318]                                               // Costa Verde
  };
  const E = (path, w, n, o = {}) => path.split(' ').slice(1).map((b, i) => ({ a: path.split(' ')[i], b, w, n, ...o }));
  const edges = [
    ...E('rl a1 a2 a3 a4', 16, 'Av. Larco'), ...E('rd d0 d1', 13, 'Av. Diagonal'), ...E('rp b1 b2 b3 m9', 22, 'Av. Pardo', { median: 5 }), ...E('ra q1 q2', 21, 'Av. Arequipa', { median: 4.4 }), ...E('rm p1 p2', 14, 'Av. Ricardo Palma'),
    ...E('p1 l1 l2 l3', 12, 'Av. La Paz'), ...E('l3 ar a4', 13, 'Av. Armendáriz'), ...E('d0 a1 l1 e1', 11, 'Calle Schell'), ...E('d1 a2 l2 e2', 15, 'Av. Benavides'), ...E('m1 a3 l3', 19, 'Av. 28 de Julio'),
    ...E('d1 c1 c2 b3', 11, 'Calle Berlín'), ...E('b1 c1', 11, 'Calle Recavarren'), ...E('c1 m5', 11, 'Calle José Gálvez'), ...E('b2 c2 m6', 11, 'Calle Bolognesi'), ...E('b1 q1 v1', 12, 'Calle Enrique Palacios'), ...E('b2 q2', 14, 'Av. Angamos'),
    ...E('a4 m2 m1', 11, 'Malecón de la Reserva'), ...E('m1 m5', 11, 'Puente Villena', { bridge: true }), ...E('m5 m6 m9', 11, 'Malecón Cisneros'), ...E('q2 v1 v2 p2 e1 e2 e3', 17, 'Paseo de la República'), ...E('e3 l3', 30, 'Paseo de la República', { median: 8, plaza: true }),
    ...E('d1 w2', 12, 'Bajada Balta', { ravine: true }), ...E('a4 w3', 14, 'Bajada Armendáriz', { ramp: true }), ...E('m9 w1', 14, 'Bajada San Martín', { ramp: true }), ...E('w1 w2 w3', 13, 'Costa Verde', { low: true })
  ];
  return {
    nodes, edges, ring: { ...RING, order: ['rl', 'rm', 'ra', 'rp', 'rd'], w: 12, n: 'Óvalo de Miraflores' },
    ravine: { top: 'd1', z: 20, half: 8, x0: -78 }, bridge: { x: -186, w: 13 }, ramps: [-345, 318], coast: ['a4', 'm2', 'm1', 'm5', 'm6', 'm9'], start: ['rl', 'a1', .55],
    zones: [{ at: [58, 38], kind: 'kennedy' }, { at: [110, -170], kind: 'huaca' }],
    kicks: [[-203, 262, -1, 0], [-203, 128, -1, 0], [-203, -128, -1, 0], [-203, -250, -1, 0], [-300, -170, 0, -1], [-300, 170, 0, 1], [-140, 15.6, -1, 0], [235, 62, 0, 0, 'p1', 'p2', .55], [0, 0, 0, 0, 'l2', 'l3', .5], [0, 0, 0, 0, 'q2', 'b2', .5], [0, 0, 0, 0, 'e1', 'e2', .5]],
    build: c => G.buildMiraflores(c),
    // how tall a plot is: towers near the Ovalo, Larco and the sea; houses and low flats inland
    tall: (x, z) => { const o = Math.hypot(x - 130, z), sea = x < -130, larco = Math.abs((x - 45) * .75 + (z - 92) * .68) < 26; return o < 95 ? .85 : sea ? .7 : larco ? .7 : .34; },
    food: [['Café Neblina', 'butifarra y café', '#3b2a22', 80], ['Cebiche Marea Alta', 'ceviche clásico', '#0f6a86', 95], ['Pizza del Óvalo', 'pizza de ají amarillo', '#b3141f', 90], ['Chifa Jade Feliz', 'tallarín saltado', '#0f6b4a', 85], ['Lúcuma Loca', 'helado de lúcuma', '#c96a1c', 70], ['Pollos Mi Brasa', 'pollo a la brasa', '#a8401c', 95], ['Bowl Malecón', 'bowl de quinua', '#2c7a5b', 80], ['Churros Tía Nena', 'churros rellenos', '#6e2f7a', 70], ['Sanguchón Larco', 'pan con pavo', '#1f3f7a', 80], ['Nikkei Garúa', 'tiradito nikkei', '#20262e', 105]]
  };
};
