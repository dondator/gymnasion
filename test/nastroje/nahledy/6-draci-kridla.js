module.exports = { nazev: 'Dračí křídla v letu', popis: 'Pomalejší mávání, na zemi složená.',
  start: (T) => { T.set('nFl', 60); T.sec(12, 0); T.set('tut', 3); T.k17do.own(['char:rytir', 'rocket:draci']); T.k17do.sel({ char: 'rytir', rocket: 'draci', trail: 'fire', v: {} }); T.set('yPick', false); T.start(); } };
