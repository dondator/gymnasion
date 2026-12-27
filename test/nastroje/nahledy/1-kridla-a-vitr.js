module.exports = { nazev: 'Dračí křídla: poryv větru', popis: 'Klepnutí = jedno mávnutí a jeden poryv. Rovnou let.',
  start: (T) => { T.set('nFl', 60); T.sec(12, 0); T.set('tut', 3); T.k17do.own(['char:rytir', 'rocket:draci', 'trail:stars']); T.k17do.sel({ char: 'rytir', rocket: 'draci', trail: 'stars', v: {} }); T.set('yPick', false); T.start(); } };
