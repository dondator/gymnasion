// K17: kosmetika – nabídka a ceny, čtyři stupně vzácnosti, vánoční limitované kusy (prodej do K17.END, vlastník je má dál),
// kusy za výkon (achHas / medFlag, příznak serveru wk1) nejdou koupit, automatické ladění barev podle postavy, převod starých dat,
// náhoda hry nezávisí na kosmetice, let a scéna s novými kusy bez chyb, nic v obchodě nepřetéká (1280×720, 844×390, 390×844).
// node test17.js   (obrázky ke schválení dělá kosmetika.js)
const { open } = require('./h.js');
(async () => {
  let bad = 0;
  const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
  const allErrs = [];
  const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 };
  // ---------- A) nabídka, vzácnost, limitované a výkonové kusy, ladění, nákup, kód uložení, let
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0, wait: 600 });
    allErrs.push(errs);
    const R = await page.evaluate(() => {
      const T = window.__t, D = T.k17do, out = [];
      const ok = (n, c, x) => out.push([n, !!c, x]);
      T.k7day('2026-12-18');
      const K = () => T.k17();
      const row = (c, id) => K().list[c].find((q) => q.id === id);
      // 1) nabídka a ceny podle schváleného seznamu
      const EXP = {
        // pořadí = pořadí v obchodě: vzácnost, v ní cena, kusy za výkon na konci své vzácnosti
        char: [['santa', 'Santa červený', 0, 0], ['santaB', 'Santa modrý', 0, 1500], ['santaG', 'Santa zelený', 0, 1500], ['elf', 'Elf', 1, 5000, 'lim'], ['pernik2', 'Perníček', 1, 5000, 'lim'], ['snow', 'Sněhulák', 1, 8000, 'lim'], ['sob2', 'Sob Rudolf', 1, 8000, 'lim'], ['peng', 'Tučňák', 1, 9000], ['medved', 'Lední medvěd', 1, 9000], ['robot', 'Robot', 1, 12000], ['mumie', 'Mumie', 1, 15000], ['ghost', 'Přízrak', 2, 24000], ['cert', 'Čert', 2, 24000], ['astro', 'Astronaut', 2, 30000], ['ninja', 'Nindža', 2, 36000], ['pirat', 'Pirát', 3, 60000], ['rytir', 'Rytíř', 3, 65000], ['zomb', 'Zombík', 3, 0, 'zombie'], ['santaZ', 'Santa zlatý', 3, 0, 'goldSanta'], ['kramp', 'Krampus', 3, 0, 'krampus'], ['hvezd', 'Hvězdný Santa', 4, 150000], ['ledkral', 'Ledový král', 4, 180000], ['fenix', 'Fénix', 4, 200000]],
        rocket: [['rk', 'Raketa', 0, 0], ['jet', 'Raketový batoh', 0, 1500], ['prop', 'Vrtulový batoh', 0, 1500], ['twin', 'Dvojitá raketa', 1, 8000], ['wing', 'Křídla s tryskou', 1, 8000], ['hul', 'Cukrová hůl', 1, 8000, 'lim'], ['star', 'Hvězdný motor', 2, 24000], ['draci', 'Dračí křídla', 3, 45000], ['delo', 'Lodní dělo', 3, 45000], ['comet', 'Zlatá kometa', 3, 0, 'legRocket'], ['metla', 'Ohnivá metla', 3, 0, 'krampus'], ['mlhov', 'Mlhovina', 4, 100000], ['boure', 'Sněžná bouře', 4, 150000], ['ohnkr', 'Ohnivá křídla', 4, 150000]],
        trail: [['fire', 'Jiskry', 0, 0], ['none', 'Bez stopy', 0, 0], ['snow', 'Vločky', 0, 1500], ['conf', 'Konfety', 0, 1500], ['stars', 'Hvězdičky', 1, 8000], ['gifts', 'Dárečky', 1, 8000], ['cukr', 'Cukroví', 1, 8000, 'lim'], ['aur', 'Polární záře', 2, 24000], ['silv', 'Ohňostroj', 2, 24000], ['crown', 'Korunky', 3, 0, 'korunky']],
      };
      const badRows = [];
      for (const c in EXP) for (const e of EXP[c]) {
        const r = row(c, e[0]);
        if (!r || r.n !== e[1] || r.r !== e[2] || r.p !== e[3] || (e[4] === 'lim' ? !r.m.lim : e[4] ? r.m.ach !== e[4] : r.m.lim || r.m.ach) || r.m.old) badRows.push([c, e[0], r && { n: r.n, r: r.r, p: r.p, m: r.m }]);
      }
      ok('1a nabídka: názvy, vzácnost, ceny, vánoční a výkonové kusy podle seznamu (23 postav, 14 pohonů, 10 stop)', badRows.length === 0, badRows);
      const vis = K().vis;
      ok('1b v obchodě jen nový seznam (starší kusy nikdo nevlastní → nejsou vidět), pořadí podle vzácnosti a ceny, za výkon na konci vzácnosti',
        JSON.stringify(vis) === JSON.stringify({ char: EXP.char.map((e) => e[0]).filter((i) => i !== 'santaB' && i !== 'santaG'), /* K65: barvy Santy v jedné kartě */ rocket: EXP.rocket.map((e) => e[0]), trail: EXP.trail.map((e) => e[0]) }), vis);
      ok('1c pohony 2 běžné po 1 500, 3 vzácné po 8 000, 1 epický, 2 legendární po 45 000, 2 za výkon, 3 mytické 100 000 a 2× 150 000 (+ základní raketa zdarma); stopy stejně, epické 2',
        ['rocket', 'trail'].every((c) => JSON.stringify(EXP[c].slice(1).filter((e) => e[0] !== 'none').map((e) => [e[2], e[3]])) === '[[0,1500],[0,1500],[1,8000],[1,8000],[1,8000],[2,24000],' + (c === 'trail' ? '[2,24000],[3,0]]' : '[3,45000],[3,45000],[3,0],[3,0],[4,100000],[4,150000],[4,150000]]')));
      ok('1d staré postavy, pohony a stopy jsou „starší kusy“ (neprodávají se)', ['skel', 'alien', 'pern', 'deer', 'shiba', 'capy'].every((id) => row('char', id).m.old && !row('char', id).sale) && ['sack', 'ufo', 'duck'].every((id) => row('rocket', id).m.old) && ['bub', 'pizza', 'gold'].every((id) => row('trail', id).m.old));
      // 2) vzácnost: čtyři stupně, štítek na každé kartě
      ok('2a pět stupňů vzácnosti', K().RAR.map((r) => r[0]).join() === 'Běžná,Vzácná,Epická,Legendární,Mytická', K().RAR);
      T.set('nFl', 30); T.sec(7); T.bank(0);
      const cards = {};
      for (const c of ['char', 'rocket', 'trail']) {
        T.k4do.shop(c);
        cards[c] = [...document.querySelectorAll('.sh-grid .sh-cd')].map((b) => ({ id: b.dataset.i, r: (b.querySelector('.k17r') || {}).textContent, x: (b.querySelector('.k17x') || {}).textContent || '', s: b.querySelector('small').textContent }));
      }
      const RN = K().RAR.map((r) => r[0]);
      ok('2b každá karta má štítek vzácnosti podle dat', ['char', 'rocket', 'trail'].every((c) => cards[c].every((q) => q.r === RN[row(c, q.id).r])), cards.char.map((q) => q.r));
      ok('2c vánoční kusy mají štítek „Vánoce 2026“, ostatní ne', cards.char.filter((q) => q.x === 'Vánoce 2026').map((q) => q.id).join() === 'elf,pernik2,snow,sob2' && ['rocket', 'trail'].map((c) => cards[c].filter((q) => q.x === 'Vánoce 2026').map((q) => q.id).join()).join() === 'hul,cukr', cards.char.map((q) => q.x));
      ok('2d kusy za výkon mají místo ceny podmínku', /Doleť domů v\sroce\s5/.test(cards.char.find((q) => q.id === 'zomb').s) && /Splň všech 8\svýzev/.test(cards.char.find((q) => q.id === 'santaZ').s) && /30 dní/.test(cards.rocket.find((q) => q.id === 'comet').s) && /1\. místo v týdnu/.test(cards.trail.find((q) => q.id === 'crown').s), [cards.char.find((q) => q.id === 'zomb').s, cards.trail.find((q) => q.id === 'crown').s]);
      ok('2e cena s mezerou po tisících', /1\s500/.test(cards.rocket.find((q) => q.id === 'jet').s) && /36\s000/.test(cards.char.find((q) => q.id === 'ninja').s));
      // 3) nákup: koupit → vybráno, peníze ubydou; drahé nejde
      T.bank(1500); T.k4do.shop('char');
      // K65: tři barvy Santy = jedna karta; modrá se vybere kolečkem v náhledu
      document.querySelector('.k65b[data-i="santaB"]').click();
      let a = document.getElementById('actB'); if (a) a.click();
      ok('3a koupě Santy modrého za 1 500: konto 0, vlastní, vybraný', T.econ().bank === 0 && K().own.includes('char:santaB') && K().sel.char === 'santaB', { bank: T.econ().bank, sel: K().sel.char });
      document.querySelector('.sh-cd[data-i="peng"]').click();
      ok('3b na drahý kus chybí dárky: tlačítko nekoupí', !document.getElementById('actB') && /chybí/.test(document.querySelector('.sh-act').textContent) && !K().own.includes('char:peng'));
      // 4) kusy za výkon: nejdou koupit ani s penězi; odemknou se medailí / příznakem serveru
      T.bank(99999); T.k4do.shop('char'); document.querySelector('.sh-cd[data-i="zomb"]').click();
      a = document.getElementById('actB');
      ok('4a Zombík nejde koupit (zámek s podmínkou), dárky zůstanou', !a && document.querySelector('.sh-act').disabled && /roce\s5/.test(document.querySelector('.sh-act').textContent) && T.econ().bank === 99999 && !row('char', 'zomb').has);
      T.k12do.set({ got: { home: '2026-12-18', yr1: '2026-12-18' } });
      ok('4b0 po roce 1 ani 2 Zombík ještě není (K46)', !row('char', 'zomb').has && !row('char', 'santaZ').has);
      T.k12do.set({ got: { home: '2026-12-18', yr1: '2026-12-18', yr2: '2026-12-18' } });
      ok('4b rok 3 dokončený do 27. 12. (dřívější podmínka) je Zombík odemčený, zlatý Santa ještě ne', T.k12do.medFlag('zombie') && T.k12do.achHas('home') && row('char', 'zomb').has && !row('char', 'santaZ').has);
      T.k12do.set({ got: { home: '2026-12-18', yr1: '2026-12-18', yr2: '2026-12-18', yr4: '2026-12-18', st4: '2026-12-18' } });
      ok('4c rok 5 dokončený do 27. 12. → Santa zlatý, série 30 dní → Zlatá kometa', row('char', 'santaZ').has && row('rocket', 'comet').has);
      T.k4do.shop('char'); document.querySelector('.sh-cd[data-i="santaZ"]').click();
      ok('4d odemčený kus se dá vybrat zdarma a zapíše se mezi vlastněné', K().sel.char === 'santaZ' && K().own.includes('char:santaZ') && T.econ().bank === 99999);
      ok('4e korunky (1. místo v týdnu) zamčené, dokud server nenastaví příznak', !row('trail', 'crown').has);
      D.flag('korunky', 1);
      ok('4f příznak serveru korunky (medFlag, K20) korunky odemkne', row('trail', 'crown').has && row('trail', 'crown').p === 0);
      D.flag('korunky', 0);
      // 5) vánoční kusy: do 15. 1. 2027 v prodeji, potom ne; kdo koupil, má je dál
      T.bank(20000); T.k7day('2027-01-15'); T.k4do.shop('char');
      ok('5a 15. 1. 2027 jsou Elf a Sněhulák ještě v prodeji', row('char', 'elf').sale && K().vis.char.includes('snow'));
      document.querySelector('.sh-cd[data-i="elf"]').click(); a = document.getElementById('actB'); if (a) a.click();
      ok('5b koupě Elfa za 5 000 (+ případná odměna sbírky)', K().own.includes('char:elf') && T.econ().bank >= 15000 && T.econ().bank <= 15700, T.econ().bank);
      T.k7day('2027-01-16'); T.k4do.shop('char');
      ok('5c po konci prodeje Sněhulák v nabídce není a nejde koupit, Elf (koupený) zůstává a jde vybrat', !row('char', 'snow').sale && !K().vis.char.includes('snow') && K().vis.char.includes('elf') && row('char', 'elf').has && row('char', 'snow').st === 'gone', K().vis.char);
      document.querySelector('.sh-cd[data-i="elf"]').click();
      ok('5d vlastník po konci prodeje Elfa vybere', K().sel.char === 'elf');
      // 6) ladění barev podle postavy
      const TN = { santa: 'warm', santaB: 'ice', santaG: 'gold', peng: 'ice', robot: 'ice', astro: 'warm', ninja: 'warm', elf: 'warm', snow: 'ice', mumie: 'gold', ghost: 'ice', zomb: 'gold', santaZ: 'gold', medved: 'ice', sob2: 'warm', pernik2: 'warm', cert: 'warm', rytir: 'ice', pirat: 'warm', kramp: 'warm', ledkral: 'ice', fenix: 'warm', hvezd: 'gold' };
      const tb = Object.keys(TN).filter((id) => { D.sel({ char: id }); return K().look.tone !== TN[id]; });
      ok('6a každá postava má v datech ladění (teplé / ledové / zlaté) a hra ho použije', tb.length === 0, tb);
      const TONE = K().TONE, inSet = (cols, set) => cols.every((c) => set.includes(c));
      const tcol = (ch, k) => { D.sel({ char: ch }); return D.trail(k, 40).map((p) => p.c); };
      // K92: jiskry jdou z plamene pohonu, takže mají barvu pohonu, ne postavy
      const PB = K().PB;
      ok('6b jiskry (základní stopa) v barvě pohonu: červená raketa teplé u červeného i modrého Santy, modrá raketa modré',
        inSet(tcol('santaB', 'fire'), TONE.warm.fl) && inSet(tcol('santa', 'fire'), TONE.warm.fl) && tcol('santaB', 'fire').join() === tcol('santa', 'fire').join()
        && (D.own(K().own.concat('v:rocket:rk:modra')), D.sel({ v: { 'rocket:rk': 'modra' } }), inSet(tcol('santa', 'fire'), PB.modra.fl.concat(PB.modra.t)) && tcol('santa', 'fire').some((c) => c === PB.modra.fl[1])) && (D.sel({ v: { 'rocket:rk': 'grey' } }), true));
      ok('6c speciální stopa (hvězdičky) se přeladí: teplé / ledové / zlaté', inSet(tcol('santa', 'stars'), TONE.warm.p.concat('#FFFFFF')) && inSet(tcol('santaB', 'stars'), TONE.ice.p.concat('#FFFFFF')) && inSet(tcol('santaG', 'stars'), TONE.gold.p.concat('#FFFFFF')));
      ok('6d legendární korunky mají jednu podobu nezávisle na postavě', tcol('santa', 'crown').join() === tcol('santaB', 'crown').join());
      // pohon: počet pixelů hlavní barvy ladění na plátně
      const px = (ch, pk, col, pv) => {
        D.sel({ char: ch }); const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d', { willReadFrequently: true });
        x.translate(100, 100); x.scale(2, 2); const L = Object.assign(K().L, { pack: pk, pv: pv || 'grey' }); D.fig(x, L, { sw: 2, pv: 1 });
        const d = x.getImageData(0, 0, 200, 200).data, n = parseInt(col.slice(1), 16); let k = 0;
        for (let i = 0; i < d.length; i += 4) if (d[i] === n >> 16 && d[i + 1] === ((n >> 8) & 255) && d[i + 2] === (n & 255)) k++;
        return k;
      };
      // K92: barva pohonu se neřídí postavou; výchozí je červená, jinou barvu dá jen varianta pohonu (pv)
      const pj = { w: px('santa', 'jet', TONE.warm.b), i: px('santaB', 'jet', TONE.warm.b), ry: px('rytir', 'jet', TONE.warm.b), wi: px('santaB', 'jet', TONE.ice.b), led: px('santa', 'jet', TONE.ice.b, 'ledova'), ciz: px('santa', 'jet', PB.modra.b, 'modra') };
      ok('6e Raketový batoh: červený u červeného i modrého Santy a u Rytíře; ledový jen s barvou Ledová; barva, která k pohonu nepatří = výchozí', pj.w > 150 && pj.i > 150 && pj.ry > 150 && pj.wi < 20 && pj.led > 150 && pj.ciz < 20, pj);
      const pk = { r: px('santa', 'rk', '#F0303A'), b2: px('santaB', 'rk', '#F0303A'), m: px('santa', 'rk', PB.modra.b, 'modra'), g: px('santa', 'rk', PB.zelena.b, 'zelena'), st: px('santa', 'rk', '#ef4444', 'red') };
      ok('6f základní raketa: výchozí červená špička u každé postavy, koupená barva ji přebarví, starší celobarevná raketa se kreslí dál', pk.r > 100 && pk.b2 > 100 && pk.m > 100 && pk.g > 100 && pk.st > 300, pk);
      const pc = { a: px('santa', 'comet', '#FFD21F'), b: px('santaB', 'comet', '#FFD21F') };
      ok('6g legendární kometa má vlastní zlatou podobu u každé postavy', pc.a > 150 && pc.a === pc.b, pc);
      // 6h) obě pózy (pohon zapnutý / vypnutý) se u každé postavy liší; ruka se s letem pohupuje
      const IDS = EXP.char.map((e) => e[0]);
      const pix = (id, o, fl) => { D.sel({ char: id }); const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); x.translate(80, 80); x.scale(1.5, 1.5); const L = Object.assign(K().L, { pack: 'rk', pv: 'grey' }); D.fig(x, L, Object.assign({ sw: 2, pv: 1, noRocket: true }, o)); return c.toDataURL(); };
      const pz = IDS.filter((id) => pix(id, { pu: 1 }) === pix(id, { pu: 0 }));
      ok('6h každá postava má dvě pózy (pohon zapnutý / vypnutý se liší)', pz.length === 0, pz);
      // 6i) avatary: hlava zepředu pro všech 19 postav, každá jiná, dlaždice v barvě postavy
      const av = IDS.map((id) => { const c = T.k17do.ava(id, 64); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return { id, n, u: c.toDataURL() }; });
      ok('6i avatar (hlava zepředu) pro všech 23 postav: vykreslený a každý jiný', av.every((a) => a.n > 64 * 64 * 0.7) && new Set(av.map((a) => a.u)).size === 23, av.map((a) => a.id + ':' + a.n));
      D.sel({ char: 'santa' });
      // 8) náhoda hry nezávisí na kosmetice; let s novými kusy bez chyb
      const fly = (sel) => {
        D.sel(sel); window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(1); T.pause(false);
        let s = 5; Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
        const dn = Date.now; Date.now = () => 1700000012345;
        T.start(); Date.now = dn; for (let i = 0; i < 360; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 300); T.step(1 / 60); if (i % 30 === 0) T.draw(); }
        const G = T.g(); return JSON.stringify(G.obs.map((o) => [Math.round(o.x), Math.round(o.y), o.k])) + '|' + G.prs.length;
      };
      const f0 = fly({ char: 'santa', rocket: 'rk', trail: 'fire' }), f1 = fly({ char: 'santaZ', rocket: 'comet', trail: 'crown' }), f2 = fly({ char: 'ninja', rocket: 'prop', trail: 'aur' }), f3 = fly({ char: 'peng', rocket: 'star', trail: 'gifts' });
      ok('8a stejný let s jinou postavou, pohonem a stopou má stejné překážky (kosmetika nemění náhodu hry)', f0 === f1 && f0 === f2 && f0 === f3, [f0, f1, f2, f3].map((q) => q.slice(0, 60)));
      // 9) scéna (konec kapitoly) s novou postavou a pohonem
      D.sel({ char: 'santaZ', rocket: 'wing', trail: 'snow' }); T.csForce(1); T.scene('e', 0);
      for (let i = 0; i < 600; i++) { T.step(1 / 60); if (i % 20 === 0) T.draw(); }
      ok('9a scéna konce kapitoly se zlatým Santou a křídly proběhne', true);
      D.sel({ char: 'santa', rocket: 'rk', trail: 'fire' }); T.csForce(0);
      return out;
    });
    for (const r of R) ok(r[0], r[1], r[2]);
    await browser.close();
  }
  // ---------- B) převod starých dat (vlastněné barvy Santy, staré kusy vybrané)
  {
    const ls = Object.assign({}, LS0, {
      'xm:T-host:own3': ['v:char:santa:blue', 'v:char:santa:gold', 'v:char:santa:purple', 'char:pern', 'rocket:ufo', 'trail:pizza', 'v:rocket:rk:pink'],
      'xm:T-host:sel3': { char: 'santa', rocket: 'ufo', trail: 'pizza', v: { 'char:santa': 'blue', 'rocket:rk': 'pink' } },
      'xm:T-host:stat': { v: 1, fl: 10, chr: { santaB: 7, santa: 2 } },
    });
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls, wait: 600 });
    allErrs.push(errs);
    const R = await page.evaluate(() => {
      const T = window.__t, out = [], K = () => T.k17();
      const ok = (n, c, x) => out.push([n, !!c, x]);
      T.k7day('2026-12-18');
      ok('10a koupená modrá a zlatá barva Santy = vlastní Santa modrý a Santa zlatý', K().own.includes('char:santaB') && K().own.includes('char:santaZ'), K().own);
      ok('10b dřív vybraný modrý Santa zůstane vybraný (Santa modrý), starý pohon a stopa taky', K().sel.char === 'santaB' && K().sel.rocket === 'ufo' && K().sel.trail === 'pizza', K().sel);
      ok('10c nic koupeného nezmizelo (staré zápisy zůstaly)', ['v:char:santa:blue', 'v:char:santa:purple', 'char:pern', 'rocket:ufo', 'trail:pizza'].every((q) => K().own.includes(q)));
      T.set('nFl', 30); T.sec(7);
      T.k4do.shop('char');
      const old = [...document.querySelectorAll('.sh-grid .sh-cd')].filter((b) => b.querySelector('.k17x.old')).map((b) => b.dataset.i);
      ok('10d starší kusy ve sbírce: Perníček se štítkem „Starší kus“ pod nadpisem „Starší kusy“', old.join() === 'pern' && /Starší kusy/.test(document.querySelector('.k17h').textContent), old);
      ok('10e Santa zlatý (koupený dřív) je vidět jako vlastní, i bez medaile', K().list.char.find((q) => q.id === 'santaZ').has);
      document.querySelector('.k65b[data-i="santa"]').click();
      ok('10f u Santy červeného přepínač jen dřív koupené fialové (2 barvy), ne modrá/zlatá', document.querySelectorAll('.sh-vb').length === 2, document.querySelectorAll('.sh-vb').length);
      T.k4do.shop('rocket');
      ok('10g starý pohon Létající talíř vidět a vybraný', [...document.querySelectorAll('.sh-cd.on')].map((b) => b.dataset.i).join() === 'ufo');
      // statistika a karta hráče znají nová jména
      T.menu(); T.k12do.stat(1); const st = document.getElementById('ov').innerText;
      ok('10h statistika „Nejčastější postava“ = Santa modrý', /Nejčastější postava\s*Santa modrý/i.test(st), (st.match(/Nejčastější postava[^\n]*\n?[^\n]*/) || [''])[0]);
      T.k17do.sel({ char: 'santaB' }); T.menu(); T.k12do.stat(1); const cd = document.getElementById('ov').innerText;
      ok('10i statistiky ukážou postavu „Santa modrý“ (K27: postava už není na kartě)', /Postava\s*Santa modrý/i.test(cd), (cd.match(/Postava[^\n]*\n?[^\n]*/) || [''])[0]);
      return out;
    });
    for (const r of R) ok(r[0], r[1], r[2]);
    await browser.close();
  }
  // ---------- C) rozložení obchodu: nic nepřetéká, karty se nepřekrývají, náhled uvnitř panelu
  for (const [w, h] of [[1280, 720], [844, 390], [390, 844]]) {
    const { browser, page, errs } = await open({ width: w, height: h }, { ls: LS0, wait: 600, touch: w < h });
    allErrs.push(errs);
    const R = await page.evaluate(() => {
      const T = window.__t, res = {};
      T.k7day('2026-12-18'); T.set('nFl', 30); T.sec(7); T.bank(500);
      for (const c of ['char', 'rocket', 'trail']) {
        T.k4do.shop(c);
        const bad = [], gr = document.querySelector('.sh-grid'), cs = [...gr.querySelectorAll('.sh-cd')];
        // projede i kartu za výkon a vánoční (delší texty) ve velkém náhledu
        for (const b of cs) {
          const r = b.getBoundingClientRect();
          for (const e of b.querySelectorAll('b, .k17r, small, small span, canvas')) {
            const q = e.getBoundingClientRect();
            if (q.width === 0) continue;
            if (e.scrollWidth > e.clientWidth + 1 && e.tagName !== 'CANVAS') bad.push([b.dataset.i, e.tagName, 'přetéká']);
            if (q.left < r.left - 1 || q.right > r.right + 1 || q.bottom > r.bottom + 1 || q.top < r.top - 1) bad.push([b.dataset.i, e.className || e.tagName, 'mimo kartu']);
          }
        }
        for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
          const a = cs[i].getBoundingClientRect(), b = cs[j].getBoundingClientRect();
          if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push([cs[i].dataset.i, cs[j].dataset.i, 'překryv']);
        }
        for (const id of c === 'char' ? ['zomb', 'elf', 'santa'] : c === 'rocket' ? ['comet', 'wing'] : ['crown', 'aur']) {
          document.querySelector('.sh-cd[data-i="' + id + '"]').click();
          const p = document.querySelector('.sh-pv').getBoundingClientRect();
          for (const e of document.querySelectorAll('.sh-pv > *, .sh-pv .k17tg > *, .sh-act span')) {
            const q = e.getBoundingClientRect();
            if (q.width && (q.left < p.left - 1 || q.right > p.right + 1 || q.bottom > p.bottom + 1)) bad.push(['náhled', id, e.className || e.tagName]);
            if (e.scrollWidth > e.clientWidth + 1 && e.tagName !== 'CANVAS') bad.push(['náhled', id, e.className || e.tagName, 'přetéká']);
          }
        }
        res[c] = { n: cs.length, bad };
      }
      return res;
    });
    ok(`11 ${w}×${h}: karty a náhled (postavy, pohony, stopy) nic nepřetéká, nepřekrývá se`, ['char', 'rocket', 'trail'].every((c) => R[c].bad.length === 0 && R[c].n >= 7), ['char', 'rocket', 'trail'].map((c) => R[c].bad.slice(0, 4)));
    await browser.close();
  }
  const ee = allErrs.flat();
  ok('bez chyb na stránce', ee.length === 0, ee.slice(0, 3));
  console.log(L.join('\n'));
  console.log(bad ? `\n${bad} CHYB` : `\nvše OK (${L.length})`);
  process.exit(bad ? 1 : 0);
})();
