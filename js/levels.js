// The districts. Each has its own map, light, traffic, music and best score.
// Only the chosen one is built; changing district reloads the page, which frees its memory.
{
  G.LEVELS = [
    { id: 'barranco', name: 'Barranco', tag: 'Sunset, steady traffic', best: 'altoque-best', start: [1.8, -95, 0],
      sun: [-.76, .52, .36], sunCol: '#ffc98a', sunI: 1.35, hemi: ['#ffe6d2', '#a5808a', .82], exposure: 1.12, fog: ['#eeb892', 90, 620],
      sky: [[.93, .66, .47], [.86, .47, .42], [.29, .4, .62], [1, .8, .62], [1, .62, .3]], sea: [[.03, .2, .26], [.72, .38, .24], [1, .72, .42]],
      env: ['#4f6a9c', '#c9909a', '#ffd9a8', '#fff0cc', '#7a5648', '#2c2226'], lit: .55, pace: 1, time: 1, traffic: {}, bpm: 104, chords: [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]], scale: [69, 72, 74, 76, 79, 81, 84],
      flocks: [[-40, -20], [-70, -30], [-24, -6], [-105, 10], [-200, -100], [-200, 100], [-200, -240], [4, -50], [-60, -58]] },
    { id: 'miraflores', name: 'Miraflores', tag: 'Bright morning, heavy traffic', best: 'altoque-best-miraflores', start: [0, 0, 0],
      sun: [.5, .68, .54], sunCol: '#fff0d2', sunI: 1.3, hemi: ['#dcecff', '#a59c8c', .86], exposure: 1.02, fog: ['#cfe0e8', 110, 680],
      sky: [[.86, .92, .95], [.62, .8, .92], [.2, .47, .78], [1, 1, 1], [1, .9, .7]], sea: [[.02, .25, .34], [.45, .68, .78], [1, .96, .85]],
      env: ['#3f7fc4', '#9cc8e8', '#e4f0f4', '#ffffff', '#8a8a80', '#33363a'], lit: .1, pace: .92, time: 1.18, traffic: { car: 32, taxi: 18, combi: 13, mototaxi: 0, moto: 17, bus: 9 }, bpm: 112, chords: [[43, 55, 59, 62], [40, 55, 59, 64], [48, 55, 60, 64], [50, 57, 60, 66]], scale: [67, 69, 71, 74, 76, 79, 81],
      flocks: [[70, 30], [40, 40], [85, 22], [130, 0], [-204, 150], [-204, -100], [-204, -230], [-204, 60], [110, -180]] },
    { id: 'lima', name: 'Central Lima', tag: 'Night, gridlock', best: 'altoque-best-lima', start: [0, 0, 0], night: true, river: true, splash: ['¡Al río!', 'The Rímac is not a shortcut'],
      sun: [-.5, .62, .42], sunCol: '#8fa4e0', sunI: .3, hemi: ['#6a6fa8', '#5c4448', .52], exposure: 1.25, fog: ['#2a2036', 50, 460],
      sky: [[.52, .32, .3], [.26, .19, .32], [.05, .06, .15], [.45, .31, .36], [.35, .4, .6]], sea: [[.01, .02, .04], [.12, .09, .14], [.5, .55, .8]],
      env: ['#0c1024', '#2a2440', '#6a4048', '#ffc070', '#1c181e', '#0a090c'], lit: 1.15, cock: .3, mirror: ['#12142a', '#3a2c48', '#c07a4a', '#2a2428', '#141216'], pace: .85, time: 1.25, traffic: { car: 34, taxi: 32, combi: 24, mototaxi: 5, moto: 17, bus: 12 }, bpm: 96, chords: [[45, 57, 60, 64], [50, 57, 62, 65], [40, 56, 59, 64], [45, 57, 60, 64]], scale: [69, 71, 72, 74, 76, 77, 80],
      flocks: [[10, -20], [0, -28], [22, -8], [250, -20], [246, -34], [250, -185]] },
    { id: 'surco', name: 'Surco', tag: 'Misty noon, fast roads', best: 'altoque-best-surco', start: [0, 0, 0], river: true, dry: true, drizzle: true, disc: 0,
      sun: [.25, .9, .3], sunCol: '#eef0f0', sunI: .42, hemi: ['#e8edf0', '#9a978c', 1.12], exposure: .98, fog: ['#c5cbcd', 18, 285],
      sky: [[.77, .8, .81], [.75, .78, .8], [.66, .7, .73], [.84, .86, .87], [.12, .12, .12]], sea: [[.3, .3, .3], [.6, .6, .6], [0, 0, 0]],
      env: ['#aab2b8', '#c2c9cc', '#dde1e2', '#eef0f0', '#7d7f7e', '#3a3c3e'], lit: .3, mirror: ['#b4bcc0', '#c8ced0', '#d8dcdc', '#7f8282', '#5d6062'], pace: 1.38, time: .95, traffic: { car: 42, taxi: 14, combi: 10, mototaxi: 3, moto: 15, bus: 7 }, bpm: 122, chords: [[48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [41, 57, 60, 65]], scale: [67, 69, 72, 74, 76, 79, 81],
      flocks: [[-148, -262], [-140, -300], [258, -160], [-204, 90], [-204, -40], [-204, 220]] },
    { id: 'sanisidro', name: 'San Isidro', tag: 'Blue hour, rush hour', best: 'altoque-best-sanisidro', start: [0, 0, 0], night: true, river: true, dry: true, disc: 0,
      sun: [.55, .5, .5], sunCol: '#ffb48a', sunI: .34, hemi: ['#8f9fd8', '#6a5a6a', .92], exposure: 1.14, fog: ['#6a6a98', 70, 560],
      sky: [[.95, .62, .48], [.56, .42, .62], [.1, .16, .4], [.8, .52, .56], [.7, .35, .25]], sea: [[.1, .1, .2], [.3, .3, .4], [0, 0, 0]],
      env: ['#1f2f66', '#5a5a96', '#f0a080', '#ffd9a8', '#3a3444', '#17161c'], lit: .85, cock: .55, mirror: ['#26356e', '#7a6a9c', '#f0a07a', '#4a4456', '#2a2832'], pace: 1.05, time: 1.12, traffic: { car: 50, taxi: 15, combi: 7, mototaxi: 0, moto: 17, bus: 10 }, bpm: 106, chords: [[48, 59, 64, 67], [45, 60, 64, 71], [50, 60, 65, 69], [43, 59, 64, 69]], scale: [67, 69, 71, 72, 74, 76, 79],
      flocks: [[40, -106], [84, -100], [100, -60], [20, -70], [200, -160], [240, -60], [-204, 80]] }
  ];
  let id = location.hash.slice(1); if (!G.LEVELS.some(l => l.id === id)) try { id = localStorage.getItem('altoque-level'); } catch {}
  G.level = G.LEVELS.find(l => l.id === id) || G.LEVELS[0];
  // after dark these colours give off light: they are lamps, windows and tail lights
  G.glow = G.level.night ? { '#fff6cf': 9, '#fff6d6': 9, '#ffe9b0': 10, '#ffdf9a': 6, '#ffefb0': 9, '#ffe9a6': 9, '#f4f7f8': 9, '#ffeaa0': 8, '#c8161c': 7, '#ff4a2a': 7, '#f0a030': 3 } : {};
  G.goLevel = id => { try { localStorage.setItem('altoque-level', id); } catch {} location.hash = id; location.reload(); };
}
