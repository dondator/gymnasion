// K80 (větev roky67, jen návrh): node nahled.js rok-6 --hra=<hra.html sloučená s větví roky67>
module.exports = { nazev: 'Rok 6: Perníkový svět', popis: 'Vlastní vzhled roku 6. Hraje se normálně, vylepšení jsou zapnutá.',
  start: (T) => { T.set('nFl', 60); T.sec(12); T.set('norev', 1); T.set('upl', { mag: 3, x2: 3, sled: 3, gval: 3, met: 3 }); T.set('yr', 6); T.set('yPick', true); T.start(); T.set('tut', 3); } };
