module.exports = { nazev: 'Tajný rok 8', popis: 'Rovnou let na vteřiny. Po pádu Znovu, krajiny se pokaždé zamíchají.',
  start: (T) => { T.set('nFl', 60); T.sec(12); T.set('norev', 1); T.set('tut', 3); T.set('upl', { mag: 3, x2: 3, sled: 3, gval: 3, met: 3 }); T.set('yr', 8); T.yfinDo.pick(8); T.start(); } };
