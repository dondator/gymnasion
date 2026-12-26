// ukázka: rovnou obrazovka po letu Rudého měsíce (bez letu)
module.exports = {
  nazev: 'Rudý měsíc: po letu',
  popis: 'Otevře rovnou obrazovku po letu, není potřeba letět. Čísla jsou vymyšlená.',
  start: async (T) => {
    const ms = (n) => new Promise((r) => setTimeout(r, n)), sc = (p) => Math.floor((250000 * p * 1000 + (p * 1000) ** 2) / 500000);
    const W = [['Klára', 204, 'peng'], ['Tomáš', 96, 'robot'], ['Bára', 71, 'elf'], ['Náhled', 80], ['Ondra', 44, 'snow'], ['Eliška', 31]].sort((a, b) => b[1] - a[1])
      .map(([n, p, c], i) => ({ pos: i + 1, display_name: n, score: sc(p), lvl: 3, look: c ? JSON.stringify({ c }) : '', is_me: n === 'Náhled' }));
    T.set('nFl', 30); T.sec(7); T.bank(2450); T.set('norev', 1); T.n8().info = { meritko: 'rm', rm_v: T.k21().RM.V, rm_mety: { p: [[26550, 300], [74550, 1000], [193200, 3000]], mam: [], den: { s: 20, d: 200, je: false } } };
    T.lbBoard({ week: W, day: W, all: W }); T.menu(); T.k21do.go();
    T.k5set({ obs: [], prs: [], nextObs: 1e9, nextBall: 1e9 });
    let n = 0; while (T.k21().pos < 80 && n++ < 9000) { T.k5set({ obs: [], prs: [], nextObs: 1e9, nextBall: 1e9 }); T.hold(T.g().y > 250); T.step(1 / 60); }
    T.hold(false); T.lb({ rank: 3, rank_old: 5, new_best: true, total: 24, passed: [], passed_n: 2, meta: [{ m: 1, d: 300 }, { m: 2, d: 1000 }], den: 200 }); T.n8die(); await ms(400); T.lbBoard({ week: W, day: W, all: W });
  },
};
