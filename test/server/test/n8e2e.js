// Průchod hrou proti místnímu PostgreSQL se serverem nr8 (bez Supabase): rpc z hry se přesměrují na psql.
// PGHOST=/tmp/pg8 PGPORT=5455 PGDATABASE=nr8_test node test/server/test/n8e2e.js   (po spust.sh)
const { execFileSync } = require('child_process');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const path = require('path');
const DB = process.env.PGDATABASE || 'nr8_test';
const psql = (sql) => execFileSync('psql', ['-U', 'postgres', '-d', DB, '-At', '-v', 'ON_ERROR_STOP=1', '-c', sql], { encoding: 'utf8' }).trim();
const U = '00000000-0000-0000-0000-0000000000e1';
let ok = 0, bad = 0;
const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { bad++; console.log('SELHALO', m); } };
const lit = (v) => (v === null || v === undefined ? 'null' : typeof v === 'number' ? String(v) : Array.isArray(v) ? 'array[' + v.map(lit).join(', ') + ']::text[]' : typeof v === 'object' ? "'" + JSON.stringify(v).replace(/'/g, "''") + "'::jsonb" : "'" + String(v).replace(/'/g, "''") + "'");
function rpc(fn, args, uid) {
  const set = psql(`select proretset from pg_proc where proname = '${fn}' limit 1`) === 't';
  const call = `public.${fn}(${Object.entries(args || {}).map(([k, v]) => `${k} => ${lit(v)}`).join(', ')})`;
  const q = set ? `select coalesce(jsonb_agg(x), '[]') from ${call} x` : `select to_jsonb(${call})`;
  try {
    const out = execFileSync('psql', ['-U', 'postgres', '-d', DB, '-At', '-v', 'ON_ERROR_STOP=1', '-c',
      `select set_config('request.jwt.claim.sub', '${uid || U}', false); set role authenticated; ${q}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim().split('\n');
    return { data: JSON.parse(out[out.length - 1] || 'null'), error: null };
  } catch (e) { return { data: null, error: { message: String(e.stderr || e.message).slice(0, 300) } }; }
}
(async () => {
  psql(`truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil, nr_ohlas restart identity cascade; delete from nr_cfg where k='spusteno'; update nr_cfg set v='2' where k='postup_v';
        delete from profiles; delete from auth.users; insert into auth.users(id, email) values ('${U}', 'testik@hrac.gymnasion.app');
        insert into profiles(id, role, display_name, login_slug) values ('${U}', 'guest', 'Testík', 'testik')`);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route(/^https?:/, (r) => r.abort());
  await ctx.exposeFunction('__rpc', (fn, a) => rpc(fn, a));
  await ctx.addInitScript((sid) => {
    sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Testík', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
    localStorage.setItem('xm:' + sid + ':tv', '3'); localStorage.setItem('xm:' + sid + ':fl', '1');
    const cl = { rpc: (fn, a) => window.__rpc(fn, a), from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
    window.supabase = { createClient: () => cl };
  }, 'T-' + U);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('file://' + path.resolve(__dirname, '../../hra.html'));
  await page.waitForTimeout(1500);
  t(await page.evaluate(() => __t.n8().avail === true), 'hra našla server nr8');
  // let: start, pár vteřin hry, náraz
  await page.evaluate(() => { localStorage.setItem('xm:' + JSON.parse(sessionStorage.getItem('gy-user-test')).sid + ':cs', '{}'); __t.start(); });
  await page.waitForTimeout(3000);
  const s1 = await page.evaluate(() => { for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); return __t.state(); });
  // K45: první let stojí na místě, dokud hráč neodehraje návod Drž a Pusť (hra ho sama nepustí a skóre 0 odměnu nedostane)
  const t1 = await page.evaluate(() => { for (let i = 0; i < 60 * 40 && __t.state().t < 4 && __t.state().st === 'play'; i++) { const G = __t.g(); __t.hold(i % 120 < 60 ? G.y > G.CEIL + 80 : false); __t.step(1 / 60); } __t.hold(false); return __t.state(); });
  t(t1.st === 'play' && t1.t >= 4, 'první let se po Drž a Pusť rozjede: ' + t1.st + ', t = ' + Math.round(t1.t * 10) / 10);
  await page.evaluate(() => __t.n8die());
  console.log('    stav před nárazem:', s1.st, 't =', Math.round(s1.t * 10) / 10);
  await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(1500); // okno po letu přijde 1,5 s herního času po pádu
  const L = psql(`select stav || ':' || coalesce(sc1, -1) || ':' || coalesce(sum->>'st', '?') from nr_let order by id desc limit 1`);
  t(/^(ok|k):[1-9]/.test(L), 'let se skóre zapsaný na serveru: ' + L);
  // K63: žebříček se odemyká až za Vesnicí (15. let), po prvním letu proto v okně není; s daty ze serveru se kontroluje níž
  t(await page.evaluate(() => __t.econ().screen === 'end' && !document.querySelector('#k11B')), 'po prvním letu okno bez žebříčku (ještě zamčený)');
  // žebříček se třemi záložkami
  await page.evaluate(() => __t.n8do.board('week').then((r) => (window.__wk = r)));
  await page.waitForTimeout(800);
  t(await page.evaluate(() => window.__wk && !window.__wk.error), 'žebříček Týden se načte');
  // uzávěrka minulého týdne → odměna → okno v menu → vyzvednout
  psql(`update nr_let set t0 = t0 - interval '8 days', t1 = t1 - interval '8 days'; select nr_uzaverka();`);
  const bank0 = await page.evaluate(() => __t.state().bank);
  await page.evaluate(() => { __t.n8().odmT = 0; __t.menu(); });
  await page.waitForTimeout(1500);
  const has = await page.evaluate(() => !!document.querySelector('.n8take'));
  t(has, 'okno výsledků s tlačítkem Vyzvednout');
  if (has) { await page.click('.n8take'); await page.waitForTimeout(1200); }
  const bank1 = await page.evaluate(() => __t.state().bank);
  t(bank1 >= bank0 + 20000, `dárky připsané (${bank0} → ${bank1})`);
  t(psql(`select count(*) from nr_odmena where vyzvednuto is null and druh = 'w'`) === '0', 'odměna týdne vyzvednutá');
  t(await page.evaluate(() => __t.k12do.medFlag('korunky')), 'medFlag("korunky") po výhře týdne');
  // profil a záloha postupu
  await page.evaluate(() => { __t.n8do.prof(); __t.n8do.save(); });
  await page.waitForTimeout(1500);
  t(psql(`select count(*) from nr_profil where look is not null`) === '1', 'vzhled uložený do profilu');
  t(psql(`select count(*) from nr_postup`) === '1', 'postup zálohovaný');
  // K34: zpráva autorovi z okna ve hře → řádek v nr_ohlas, 300 dárků a titul Rádce
  const d0 = +psql(`select coalesce(max(darky), 0) from nr_penize`);
  await page.evaluate(() => { __t.menu(); __t.ohlas.open(); });
  await page.fill('.oh-f textarea', "Zpráva z průchodu hrou, d'Artagnan a „uvozovky“.");
  await page.click('.oh-send');
  await page.waitForTimeout(1200);
  t(/300 dárků/.test(await page.evaluate(() => (document.querySelector('.oh-ok') || {}).textContent || '')), 'poděkování s odměnou');
  t(psql(`select druh || ':' || (text like '%Artagnan%') || ':' || (ctx->>'w') from nr_ohlas`) === 'napad:true:1280' && +psql(`select max(darky) from nr_penize`) === d0 + 300, 'zpráva uložená, dárky v peněžence');
  await page.evaluate(() => { const w = document.querySelector('.ohw'); if (w) w.remove(); });
  // K53: příběh od 2. kapitoly – místo letu se posílá od začátku roku (dřív jen v kapitole a server let odmítl)
  for (const [sek, p0, p1] of [[3, 120, 240], [9, 360, 480]]) {
    psql(`update nr_let set t0 = t0 - interval '10 seconds'; insert into nr_let(user_id, yr, p0, p1, sc1, stav, t0, t1) values ('${U}', 1, ${p0 - 40}, ${p0}, 1000, 'ok', now() - interval '99 seconds', now() - interval '50 seconds')`);
    await page.evaluate((s) => { __t.menu(); __t.sec(s); __t.start(); for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); }, sek);
    await page.waitForTimeout(1500);
    psql(`update nr_let set t0 = t0 - interval '115 seconds' where stav = 'run'`);
    await page.evaluate(() => { __t.set('passDone', true); __t.n8die(); });
    await page.waitForTimeout(2500);
    const z = psql(`select p0 || ':' || round(p1) || ':' || stav || ':' || coalesce(duvod, '') from nr_let where t1 is not null order by id desc limit 1`);
    t(z.startsWith(`${p0}:${p1}:ok`) || z.startsWith(`${p0}:${p1}:k:Let`), `příběh, konec kapitoly od ${p0} s se na serveru počítá: ` + z);
  }
  // K53 medaile: server uzná jen stupně, na které má data; zbytek se vrátí mezi čekající a nic se neúčtuje
  psql(`update nr_stat set s = s || '{"fl":50,"del":20}'`);
  await page.evaluate(() => { __t.menu(); __t.k12do.set({ S: { fl: 50, del: 5000 }, got: {}, clm: {} }); __t.k12do.medCheck(null, false); });
  await page.evaluate(() => __t.n8do.rpc('nr_pen_stav').then((r) => __t.pendo.apply(r.pen)));
  const m0 = +psql(`select max(darky) from nr_penize`);
  await page.evaluate(() => { __t.k12do.medClaim('fl'); __t.k12do.medClaim('ch'); });
  await page.waitForFunction(() => __t.pen().Q.length === 0, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(300);
  const md = await page.evaluate(() => ({ b: __t.state().bank, c: Object.keys(__t.k12().M.clm).join(), w: __t.k12().wait.filter((k) => /^ch/.test(k)).join(), s: (document.querySelector('.n8say') || {}).textContent }));
  t(+psql(`select max(darky) from nr_penize`) === m0 + 100 && md.b === m0 + 100 && md.c === 'fl1' && md.w === 'ch1,ch2,ch3,ch4', 'medaile: 50 letů zaplaceno, vymyšlené komíny ne a čekají dál: ' + JSON.stringify(md));
  t(/Komíny celkem.*čeká/.test(md.s || ''), 'hláška o neuznané medaili');
  // K51 nabídka dne: hra ji načte ze serveru, koupí se slevou v obchodě, server účtuje svou cenu, po koupi Koupeno
  psql(`update nr_penize set darky = 400000`);
  await page.evaluate(() => { __t.set('secU', 3); return __t.pendo.flush().then(() => __t.n8do.rpc('nr_pen_stav')).then((r) => __t.pendo.apply(r.pen)).then(() => __t.nabdo.load(true)); });
  await page.waitForFunction(() => __t.nab(), null, { timeout: 20000 }).catch(() => {});
  const nb = await page.evaluate(() => __t.nab());
  t(nb && nb.cena < nb.puvodni && nb.konec > Date.now() && psql(`select nab->>'kus' || ':' || (nab->>'cena') from nr_penize`) === nb.kus + ':' + nb.cena, 'nabídka dne ze serveru: ' + JSON.stringify(nb));
  if (nb) {
    await page.evaluate(() => { __t.k4do.shop('up'); document.getElementById('nabS').click(); document.getElementById('actB').click(); });
    await page.waitForFunction(() => __t.pen().busy === 0, null, { timeout: 20000 }).catch(() => {});
    t(psql(`select castka || ':' || (info->>'id') || ':' || (info->>'nab') from nr_pen_pohyb where druh = 'nakup' order by id desc limit 1`) === `-${nb.cena}:${nb.kus}:${nb.sleva}`, 'nákup nabídky zaúčtovaný za cenu serveru');
    await page.evaluate(() => __t.nabdo.load(true));
    await page.waitForTimeout(1200);
    const po = await page.evaluate(() => ({ n: __t.nab(), b: __t.state().bank, t: document.querySelector('.nabS').textContent }));
    t(po.n && po.n.koupeno && /Koupeno/.test(po.t) && po.b === +psql(`select darky from nr_penize`), 'po koupi Koupeno, konto hry = server');
  }
  await page.evaluate(() => __t.menu());
  // odemčený žebříček: klasický let → v Podrobnostech Celkem ze serveru s mým nejlepším skóre
  await page.evaluate(() => { __t.sec(4); __t.menu(); __t.start(); });
  await page.evaluate(() => { for (let i = 0; i < 1500 && !(__t.state().st === 'play' && __t.state().t % 40 > 4); i++) { const G = __t.g(); __t.hold(i % 120 < 60 ? G.y > G.CEIL + 80 : false); __t.step(1 / 60); } __t.hold(false); __t.n8die(); });
  await page.waitForFunction(() => { const s = __t.k11().lb; return document.querySelector('#k11B') && s && s.st !== 'load' && !s.rm; }, null, { timeout: 20000 }).catch(() => {});
  const lk = await page.evaluate(() => { const s = __t.k11().lb, e = document.querySelector('#k11B .me'); return { st: s && s.st, me: e && e.querySelector('.k11nm').textContent, rk: e && e.querySelector('.k11rk').textContent }; });
  t(lk.st === 'ok' && lk.me === 'Testík' && lk.rk === '1.', 'okno po letu má žebříček Celkem ze serveru: ' + JSON.stringify(lk));
  await page.evaluate(() => __t.menu());
  // K21 Rudý měsíc proti serveru: měřítko 'rm', let druhu rm, žebříček Týden a řádek s místem a odměnou (K62, dřív karta „Kdyby týden skončil teď“)
  // K84: mety a první let dne proti serveru – pro zkoušku Bronz už od 100 bodů a první let dne od 2 s (let tady trvá asi 7 s)
  psql(`update nr_cfg set v = '"rm"' where k = 'meritko'; update nr_let set t0 = t0 - interval '5 seconds'; update nr_cfg set v = '[[100,300],[9000000,1000],[9900000,3000]]' where k = 'rm_mety'; update nr_cfg set v = '{"s":2,"d":200}' where k = 'rm_den'`);
  const d84 = +psql(`select coalesce(sum(darky), 0) from nr_penize`);
  await page.evaluate(() => __t.n8do.probe());
  await page.waitForTimeout(800);
  t(await page.evaluate(() => __t.n8do.rmOn()), 'hra pozná server s Rudým měsícem');
  const cel0 = psql(`select coalesce(max(sc1), 0) from nr_let where rezim = 'k' and stav = 'ok'`);
  await page.evaluate(() => __t.k21do.pre());
  await page.waitForTimeout(700);
  const q84 = await page.evaluate(() => ({ info: __t.k84().info, tiles: document.querySelectorAll('.k85m .r').length, ok: document.querySelectorAll('.k85m .r.ok').length, day: !!document.querySelector('.k84d') }));
  t(q84.info && q84.info.mam.length === 0 && q84.info.den.je === false && q84.tiles === 3 && q84.ok === 0 && q84.day, 'K84: před startem tři mety a štítek prvního letu dne ze serveru (nr_info.rm_mety): ' + JSON.stringify(q84.info));
  await page.evaluate(() => { __t.k21do.go(); });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { for (let i = 0; i < 300; i++) __t.step(1 / 60); });
  await page.evaluate(() => __t.n8die());
  await page.waitForTimeout(3000);
  const R = psql(`select rezim || ':' || stav || ':' || coalesce(sc1, -1) from nr_let order by id desc limit 1`);
  t(/^rm:(ok|k):\d+/.test(R), 'let Rudého měsíce zapsaný na serveru: ' + R);
  // K82: skóre ve hře = skóre na serveru (stejná pozice na desetiny, stejný vzorec) a let má verzi pravidel 2
  const rmc = await page.evaluate(() => ({ sc: __t.k21().res && __t.k21().res.sc, pos: __t.k21().res && __t.k21().res.pos }));
  t(R === 'rm:ok:' + rmc.sc && psql(`select pv || ':' || p1 from nr_let order by id desc limit 1`) === '3:' + rmc.pos, 'Rudý měsíc: skóre hry = skóre serveru, verze 2: ' + JSON.stringify(rmc) + ' / ' + R);
  t(psql(`select coalesce(max(sc1), 0) from nr_let where rezim = 'k' and stav = 'ok'`) === cel0, 'Celkem beze změny');
  // K84: server připsal Bronz (300) a první let dne (200); hra to ukáže kartami a srovná konto i stav met
  await page.waitForFunction(() => __t.k84().res, null, { timeout: 20000 }).catch(() => {});
  const r84 = await page.evaluate(() => ({ res: __t.k84().res, endB: __t.k84().endB, mam: (__t.n8().info.rm_mety || {}).mam, je: ((__t.n8().info.rm_mety || {}).den || {}).je, W: __t.pen().W && __t.pen().W.d, cards: [...document.querySelectorAll('.p3cel .k84c')].map((e) => e.textContent.replace(/\s+/g, ' ')) }));
  const s84 = psql(`select coalesce(sum(castka), 0) || ':' || count(*) from nr_pen_pohyb where druh in ('rmm', 'rmd')`), d85 = +psql(`select coalesce(sum(darky), 0) from nr_penize`);
  t(JSON.stringify(r84.res) === '{"meta":[1],"den":200}' && r84.endB === 500 && s84 === '500:2', 'K84: let dostal Bronz + první let dne (server 500 ve 2 zápisech, hra ' + JSON.stringify(r84.res) + ')');
  t(r84.mam.join() === '1' && r84.je === true && r84.W === d85 && d85 - d84 >= 500, 'K84: konto ve hře = konto na serveru (' + r84.W + ' / ' + d85 + '), stav met srovnaný');
  psql(`update nr_cfg set v = '[[37200,300],[120000,1000],[330000,3000]]' where k = 'rm_mety'; update nr_cfg set v = '{"s":20,"d":200}' where k = 'rm_den'`);
  await page.waitForFunction(() => { const s = __t.k11().lb; return s && s.st !== 'load' && document.querySelector('.k79p'); }, null, { timeout: 20000 }).catch(() => {});
  t(await page.evaluate(() => { const s = __t.k11().lb; return !!(s && s.rm && s.st === 'ok'); }), 'po letu žebříček Týden z Rudého měsíce: ' + JSON.stringify(await page.evaluate(() => __t.k11().lb && __t.k11().lb.st)));
  // K79: místo řádku .p3wk karta „Kdyby týden skončil teď“ (.k79p: místo v <strong>, odměna v <b>)
  const wk = await page.evaluate(() => { const c = document.querySelector('.k79p'); return c ? ((c.querySelector('strong') || {}).textContent || '') + ' ' + ((c.querySelector('b') || {}).textContent || '') : ''; }).then((x) => x.replace(/\s/g, ' ')), o1 = +psql(`select (v->>0)::int from nr_cfg where k = 'odm_tyden'`) || 0;
  t(/^1\. místo \+[\d ]+/.test(wk) && (!o1 || +wk.split('+')[1].replace(/\D/g, '') === o1), 'po letu místo v týdnu a odměna: ' + wk + ' / server ' + o1);
  // K82 nová hra × starý server (hra nahraná dřív než SQL): nr_info nemá rm_v a nr_rm_start(p_v) neexistuje. Hra nesmí spadnout:
  // Rudý měsíc ukáže „Bez připojení“, let se odehraje a nikam se neposílá; po nasazení SQL (rm_v = 2) se sama chytí.
  const n1 = psql(`select count(*) from nr_let where rezim = 'rm'`);
  await page.evaluate(() => { window.__rpcNew = window.__rpc; window.__rpcLog = [];
    window.__rpc = async (fn, a) => { window.__rpcLog.push(fn); if (fn === 'nr_rm_start') return { data: null, error: { message: 'Could not find the function public.nr_rm_start(p_v) in the schema cache' } };
      const r = await window.__rpcNew(fn, a); if (fn === 'nr_info' && r && r.data) delete r.data.rm_v; return r; };
    __t.menu(); __t.n8do.probe(); });
  await page.waitForTimeout(1200);
  t(await page.evaluate(() => __t.n8().avail === true && !__t.n8do.rmOn()), 'nová hra × starý server: server běží, ale Rudý měsíc hra bez shody verze nezapne');
  await page.evaluate(() => { __t.k21do.pre(); });
  await page.waitForTimeout(900);
  t(await page.evaluate(() => /Bez připojení/.test((document.querySelector('#k21Rows .k21off') || {}).textContent || '')), 'nová hra × starý server: před startem „Bez připojení“ místo žebříčku');
  await page.evaluate(() => { __t.k21do.go(); });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { for (let i = 0; i < 300; i++) __t.step(1 / 60); });
  await page.evaluate(() => __t.n8die());
  await page.waitForFunction(() => __t.econ().screen === 'end' && __t.k79() && __t.k79().st === 'off', null, { timeout: 20000 }).catch(() => {});
  const os = await page.evaluate(() => ({ st: __t.k79() && __t.k79().st, log: window.__rpcLog.filter((f) => f === 'nr_rm_start' || f === 'nr_let_konec' || f === 'nr_let_start'), scr: __t.econ().screen }));
  t(os.scr === 'end' && os.st === 'off' && !os.log.length && psql(`select count(*) from nr_let where rezim = 'rm'`) === n1, 'nová hra × starý server: let se odehrál, nikam se neposlal, po letu „Bez připojení“: ' + JSON.stringify(os));
  await page.evaluate(() => { window.__rpc = window.__rpcNew; __t.menu(); __t.n8do.probe(); });
  await page.waitForTimeout(1200);
  t(await page.evaluate(() => __t.n8do.rmOn()), 'po nasazení SQL (rm_v = 2) hra Rudý měsíc zase pozná');
  psql(`update nr_cfg set v = '"posun"' where k = 'meritko'`);
  await page.evaluate(() => { __t.menu(); __t.n8do.probe(); });
  await page.waitForTimeout(800);
  // bez připojení: let se odehraje, na server nic nejde, hráč vidí značku
  const n0 = psql('select count(*) from nr_let');
  await page.evaluate(() => { window.__rpcOk = window.__rpc; window.__rpc = () => Promise.reject(new Error('Failed to fetch')); __t.start(); });
  await page.evaluate(() => { for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); });
  await page.waitForTimeout(800);
  await page.evaluate(() => __t.n8die());
  await page.waitForTimeout(1500);
  // okno po letu přijde až 1,5 s herního času po pádu; na pomalém stroji to je víc než 1,5 s skutečných
  await page.waitForFunction(() => { const e = document.querySelector('.k11be'); return e && !/Načítám/.test(e.textContent); }, null, { timeout: 20000 }).catch(() => {});
  t(psql('select count(*) from nr_let') === n0, 'offline let se neodeslal');
  t(await page.evaluate(() => /Bez připojení/.test(__t.n8().off)), 'značka „bez připojení“');
  t(await page.evaluate(() => /Bez připojení/.test((document.querySelector('.k11be') || {}).textContent || '')), 'značka je v okně po letu');
  await page.evaluate(() => { window.__rpc = window.__rpcOk; });
  t(errs.length === 0, 'bez chyb na stránce ' + JSON.stringify(errs));
  // ---------- K92-ucet: PŘEVOD POSTUPU HOSTA DO NOVÉHO ÚČTU ----------
  // Stav, jaký nechá přihlašovací stránka po založení účtu (kontroluje ho test/nastroje/prihlaseni.js): postup hosta přepsaný pod
  // nový účet + značka gy-prevod. Hra ho má jednou poslat serveru a nic neztratit; podruhé převod nejde.
  const POSTUP = { tv: '3', fl: '23', cs: '{}', upv: '4', yr: '0', pas: '1', sec: '5', bank: '3210', own3: '["char:santa","rocket:rk","trail:fire","char:santaB"]', up: '{"mag":2,"x2":1}', gad: '["bag2"]',
    stat: '{"v":1,"fl":23,"air":2400,"lng":95,"g":5200,"gMx":410,"del":140,"near":90,"row":60}', med: '{"got":{"p1":"2026-12-26"},"clm":{"p1":"2026-12-26"},"seen":1,"v":2}', k7lv: '{"lvl":4,"st":3,"tot":80}', lowfx: '1' };
  async function hrac(uid, jm) {
    psql(`insert into auth.users(id, email) values ('${uid}', '${jm}@hrac.gymnasion.app'); insert into profiles(id, role, display_name, login_slug) values ('${uid}', 'guest', '${jm}', '${jm}')`);
    const c = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await c.route(/^https?:/, (r) => r.abort());
    await c.exposeFunction('__rpc', (fn, a) => rpc(fn, a, uid));
    await c.addInitScript(([sid, P]) => {
      sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Nový', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
      if (!localStorage.getItem('__jednou')) {
        localStorage.setItem('__jednou', '1');
        for (const k in P) localStorage.setItem('xm:' + sid + ':' + k, P[k]);
        localStorage.setItem('gy-prevod', JSON.stringify({ sid, t: Date.now() }));
      }
      const cl = { rpc: (fn, a) => window.__rpc(fn, a), from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
      window.supabase = { createClient: () => cl };
    }, ['T-' + uid, POSTUP]);
    const p = await c.newPage();
    p.on('pageerror', (e) => errs.push('převod: ' + e));
    await p.goto('file://' + path.resolve(__dirname, '../../hra.html'));
    return { c, p };
  }
  const stav = (p) => p.evaluate(() => { const e = __t.econ(), sid = JSON.parse(sessionStorage.getItem('gy-user-test')).sid, L = (k) => localStorage.getItem('xm:' + sid + ':' + k);
    return { bank: e.bank, mag: e.upl.mag, x2: e.upl.x2, pas: e.pasU, sec: e.secU, own: L('own3'), gad: L('gad'), lowfx: L('lowfx'), fl: L('fl'), clm: JSON.parse(L('med') || '{}').clm, zn: JSON.parse(localStorage.getItem('gy-prevod') || 'null'), say: (document.querySelector('.n8say') || {}).textContent || '', pen: __t.n8().pen }; });
  const U2 = '00000000-0000-0000-0000-0000000000e2', U3 = '00000000-0000-0000-0000-0000000000e3';
  let h = await hrac(U2, 'novacek');
  await h.p.waitForFunction(() => window.__t && __t.n8().pen === true && !localStorage.getItem('gy-prevod'), null, { timeout: 15000 }).catch(() => {});
  await h.p.waitForTimeout(800);
  let q = await stav(h.p);
  t(q.bank === 3210 && q.mag === 2 && q.x2 === 1 && /santaB/.test(q.own) && /bag2/.test(q.gad) && q.pas === 1 && q.sec === 5 && q.fl === '23' && q.lowfx === '1' && q.clm.p1,
    'převod: nový účet má ve hře stejný rok, úseky, dárky, koupené věci, vylepšení, medaile i nastavení ' + JSON.stringify(q));
  t(!q.zn && /Postup je uložený v účtu/.test(q.say), 'převod: značka je pryč a hráč to ví: „' + q.say + '“');
  t(psql(`select darky || ':' || own::text || ':' || gad::text || ':' || (up->>'mag') || ':' || lvl || ':' || (med ? 'p1') from nr_penize where user_id = '${U2}'`) === '3210:["char:santaB"]:["bag2"]:2:4:true',
    'převod: peněženka na serveru = co měl host: ' + psql(`select darky || ':' || own::text || ':' || gad::text || ':' || (up->>'mag') || ':' || lvl from nr_penize where user_id = '${U2}'`));
  t(psql(`select pos from nr_prevod where user_id = '${U2}'`) === '200' && psql(`select nr_start_ok('${U2}', 1, 200) is null`) === 't', 'převod: server odemkl úsek, kam host doletěl');
  await h.p.waitForFunction(() => false, null, { timeout: 1500 }).catch(() => {});
  t(+psql(`select (data->>'bank')::int from nr_postup where user_id = '${U2}'`) === 3210, 'převod: záloha postupu na serveru');
  await h.p.reload(); await h.p.waitForFunction(() => window.__t && __t.n8().pen === true, null, { timeout: 15000 }).catch(() => {}); await h.p.waitForTimeout(600);
  q = await stav(h.p);
  t(q.bank === 3210 && q.mag === 2 && /santaB/.test(q.own) && psql(`select count(*) from nr_pen_pohyb where user_id = '${U2}' and druh = 'prevod'`) === '1', 'převod: po novém načtení stejný stav, na serveru jediný zápis');
  t(rpc('nr_ucet_prevod', { p: { d: 99999 } }, U2).data.duvod === 'uz' && psql(`select darky from nr_penize where user_id = '${U2}'`) === '3210', 'převod nejde dvakrát');
  // let z převzatého úseku server otevře (dostane se do žebříčku)
  t(rpc('nr_let_start', { p_yr: 1, p_pos: 200 }, U2).data.ok === true, 'převod: let z převzatého úseku server přijme');
  await h.c.close();
  // nová hra × starý server (SQL ještě není nahrané): hráč se dozví pravdu, hra to zkusí znovu; po nahrání SQL se věci vrátí
  psql('drop function public.nr_ucet_prevod(jsonb)');
  h = await hrac(U3, 'pozdejsi');
  await h.p.waitForFunction(() => window.__t && __t.n8().pen === true, null, { timeout: 15000 }).catch(() => {}); await h.p.waitForTimeout(800);
  q = await stav(h.p);
  t(q.bank === 0 && q.pas === 1 && q.sec === 5 && q.fl === '23' && q.zn && q.zn.p && q.zn.p.d === 3210 && q.zn.r === 1 && /zatím nepřenesly/.test(q.say),
    'starý server: postup zůstal, dárky a věci zatím ne, značka je drží a hráč to ví: „' + q.say + '“ ' + JSON.stringify({ bank: q.bank, zn: q.zn && q.zn.p && q.zn.p.d }));
  await h.p.reload(); await h.p.waitForFunction(() => window.__t && __t.n8().pen === true, null, { timeout: 15000 }).catch(() => {}); await h.p.waitForTimeout(800);
  q = await stav(h.p);
  t(q.bank === 0 && q.zn && !q.say, 'starý server: při dalším spuštění se zkouší znovu, už bez řečí');
  execFileSync('psql', ['-U', 'postgres', '-d', DB, '-q', '-v', 'ON_ERROR_STOP=1', '-f', path.resolve(__dirname, '../nr11_update_1_1_2.sql')], { stdio: 'ignore' });
  await h.p.reload(); await h.p.waitForFunction(() => window.__t && __t.n8().pen === true && !localStorage.getItem('gy-prevod'), null, { timeout: 15000 }).catch(() => {}); await h.p.waitForTimeout(800);
  q = await stav(h.p);
  t(q.bank === 3210 && q.mag === 2 && /santaB/.test(q.own) && /bag2/.test(q.gad) && !q.zn, 'po nahrání SQL: dárky, věci a vylepšení se do účtu vrátily ' + JSON.stringify({ bank: q.bank, own: q.own, gad: q.gad }));
  await h.c.close();
  t(errs.length === 0, 'převod: bez chyb na stránce ' + JSON.stringify(errs));
  await browser.close();
  console.log(bad ? `SELHALO ${bad}, OK ${ok}` : `OK ${ok} kontrol průchodu`);
  process.exit(bad ? 1 : 0);
})();
