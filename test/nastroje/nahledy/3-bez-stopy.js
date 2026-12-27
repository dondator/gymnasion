module.exports = { nazev: 'Obchod: Bez stopy', popis: 'Záložka Stopy, druhá karta.',
  start: (T) => { T.set('nFl', 60); T.sec(12, 0); T.set('tut', 3); T.bank(30000); T.k17do.own(['char:rytir', 'rocket:draci', 'rocket:prop', 'trail:stars', 'trail:conf']); T.k17do.sel({ char: 'rytir', rocket: 'draci', trail: 'fire', v: {} }); T.menu(); T.k4do.shop('trail'); } };
