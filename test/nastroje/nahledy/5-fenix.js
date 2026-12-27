module.exports = { nazev: 'Fénix v letu', popis: 'Ohnivá křídla: klepnutí = jedno mávnutí a hrst jisker.',
  start: (T) => { T.set('nFl', 60); T.sec(12, 0); T.set('tut', 3); T.k17do.own(['char:fenix', 'rocket:ohnkr']); T.k17do.sel({ char: 'fenix', rocket: 'ohnkr', trail: 'fire', v: {} }); T.set('yPick', false); T.start(); } };
