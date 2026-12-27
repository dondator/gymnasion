module.exports = { nazev: 'Menu: dárky vlevo, nové medaile', popis: 'Menu hráče v roce 4. Klepni na medaili vpravo nahoře, dvě se dají vyzvednout.',
  start: (T) => { T.set('nFl', 60); T.sec(12); T.set('yr', 4); T.bank(12450); T.k12do.set({ got: { home: 'x', yr1: 'x', vkom: 'x' }, clm: { home: 'x' } }); T.menu(); } };
