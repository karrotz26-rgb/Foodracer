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
      flocks: [[70, 30], [40, 40], [85, 22], [130, 0], [-204, 150], [-204, -100], [-204, -230], [-204, 60], [110, -180]] }
  ];
  let id = location.hash.slice(1); if (!G.LEVELS.some(l => l.id === id)) try { id = localStorage.getItem('altoque-level'); } catch {}
  G.level = G.LEVELS.find(l => l.id === id) || G.LEVELS[0];
  G.goLevel = id => { try { localStorage.setItem('altoque-level', id); } catch {} location.hash = id; location.reload(); };
}
