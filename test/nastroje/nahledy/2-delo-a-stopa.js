module.exports = { nazev: 'Lodní dělo se stopou', popis: 'Hvězdičky vyletí ve shluku s každým výstřelem.',
  start: (T) => { T.set('nFl', 60); T.sec(12, 0); T.set('tut', 3); T.k17do.own(['char:pirat', 'rocket:delo', 'trail:stars']); T.k17do.sel({ char: 'pirat', rocket: 'delo', trail: 'stars', v: {} }); T.set('yPick', false); T.start(); } };
