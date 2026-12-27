module.exports = { nazev: 'Obchod: nové pohony a barvy', popis: 'Obchod s 60 000 dárky na zkoušku. Kup si Dračí křídla nebo Lodní dělo, vyber barvu a zaleť si.',
  start: (T) => { T.set('nFl', 60); T.sec(12); T.set('yr', 3); T.bank(60000); T.k17do.own(['char:rytir', 'char:pirat']); T.menu(); T.k4do.shop('rocket'); } };
