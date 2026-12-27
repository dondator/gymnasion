module.exports = { nazev: 'Co je nového', popis: 'Klepni na ozubené kolo se štítkem Nové, pak na Co je nového a rozklikni verze.',
  start: (T) => { try { for (const k of Object.keys(localStorage)) if (/:nove$/.test(k)) localStorage.removeItem(k); } catch (e) {} T.set('nFl', 60); T.sec(12, 0); T.set('norev', 1); T.set('tut', 3); T.menu(); } };
