// K56: průchod všech obrazovek ve 3 velikostech + telefon na výšku: snímky a strojová kontrola rozložení.
//   node obrazovky.js složka ['{"vps":["pc","tl","sm","tp"],"only":"menu,obchod"}']   (only = začátky jmen obrazovek)
// Pro každou obrazovku: prvek mimo plochu, překryv tlačítek, plocha pro prst < 40 px (měří se i neviditelné ::after přes
// elementFromPoint), text uříznutý / přetékající z tlačítka či dlaždice, písmo pod 9 px, hlavní tlačítko (Hrát, Znovu, pauza) zakryté.
// BALOO=složka s baloo-2-latin(-ext)-wght-normal.woff2 (npm @fontsource-variable/baloo-2) = písmo jako u hráčů; bez ní náhradní písmo.
// Snímky: <složka>/<obrazovka>-<velikost>.png, nálezy: <složka>/nalezy.json a výpis.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const { FILE, INDEX } = require('./h.js');
const fs = require('fs');
const DIR = process.argv[2] || require('os').tmpdir() + '/obrazovky', O = JSON.parse(process.argv[3] || '{}');
fs.mkdirSync(DIR, { recursive: true });
const VP = { pc: [1280, 720], tl: [844, 390, 1], sm: [667, 375, 1], tp: [390, 844, 1] };
const only = O.only ? O.only.split(',') : null, want = (k) => !only || only.some((q) => k.startsWith(q));
const UID = 'T-00000000-0000-0000-0000-0000000000f1';
const N = [], errs = [];
const bd = (a) => a.map(([n, s, l, c], i) => ({ pos: i + 1, display_name: n, score: s, lvl: l, look: c ? JSON.stringify({ c }) : null, is_me: n === 'Dominik', frame: i ? null : 'venec_zlaty', title: n === 'Dominik' ? 'novacek' : null, crown: !i, pas: 1, yr: 1 }));
const WEEK = bd([['Klára', 571340, 7, 'elf'], ['Tomáš', 448900, 5, 'peng'], ['Dominik', 352780, 6, 'santa'], ['Bára_Nováková', 283200, 3, 'santa'], ['Maxmilián_Velký', 129760, 24, 'robot'], ['Ondra', 98000, 4], ['Eliška', 45000, 2]]);
const ALL = bd([['Klára', 1571340, 17, 'elf'], ['Tomáš', 748900, 15, 'peng'], ['Bára_Nováková', 383200, 13, 'santa'], ['Dominik', 164000, 6, 'santa'], ['Maxmilián_Velký', 129760, 24, 'robot'], ['Ondra', 98000, 4], ['Eliška', 45000, 2]]);

// podvržený server: přihlášený hráč s nabídkou dne (o.nab), jinak host / nový hráč
function mock(o) {
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid: o.sid, name: o.name, cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const p = 'xm:' + o.sid + ':';
  if (!localStorage.getItem(p + 'tv')) { localStorage.setItem(p + 'tv', '3'); for (const k in o.ls) localStorage.setItem(p + k, JSON.stringify(o.ls[k])); }
  const S = (window.__S = { d: 21450, own: ['char:santaB', 'trail:snow'], calls: [] });
  const pen = () => ({ d: S.d, own: S.own.slice(), gad: ['bomb'], up: { mag: 2, x2: 1 }, one: {}, col: 0, ms: 5 });
  const now = Date.now();
  const F = {
    nr_info: () => ({ meritko: 'rm', ohlasy: true, konec_tydne: new Date(now + 2.4 * 864e5).toISOString(), konec_dne: new Date(now + 5.3 * 36e5).toISOString(), odmeny_tyden: [20000, 12000, 8000, 3000], odm_den: [1500, 1000, 600], odm_ucast: 1000, kosm: { ramecky: ['venec_zlaty', 'polarka', 'venec_bronzovy'], tituly: ['novacek', 'radce', 'vitez_tydne'], titul: 'novacek' }, nej: { best: 2, fl: 1, g: 3 } }),
    nr_pen_stav: () => ({ ok: true, pen: pen() }), nr_let_start: () => ({ ok: true, id: 1 }), nr_rm_start: () => ({ ok: true, id: 1 }), nr_let_konec: () => ({ ok: true, stav: 'ok', skore: 1, rekord: 1, misto: 4, hracu: 24, okoli: [], pripsano: 0, pen: pen() }),
    nr_nabidka: () => ({ ok: true, nab: { kus: 'rocket:star', puvodni: 24000, cena: 19200, sleva: 20, koupeno: false, konec: 'x', zbyva: 18723 } }),
    nr_minuly_tyden: () => ({ meritko: 'rm', obdobi: '2026-12-14', do: '2026-12-20', hracu: 24, ja: { misto: 3, hodnota: 352780 }, odmena: { darky: 8000, vyzvednuto: true, ramecek: 'venec_bronzovy' }, radky: ['Klára', 'Tomáš', 'Dominik', 'Bára'].map((jmeno, i) => ({ misto: i + 1, jmeno, hodnota: 571340 - i * 99000, lvl: 7 - i, ja: jmeno === 'Dominik', look: null })) }),
    nr_ohlas_posli: () => ({ ok: true, id: 1, odmena: { darky: 300, titul: 'radce' }, pen: pen() }),
    nr_zebricek: () => [], nr_profil_uloz: () => ({ ok: true }), nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [], nr_pen_denni: () => ({ ok: true, pen: pen() }), nr_pen_med: () => ({ ok: true, pen: pen() }),
  };
  const cl = { rpc: (fn, a) => { S.calls.push(fn); const f = o.srv && F[fn]; return new Promise((r) => setTimeout(() => r({ data: f ? JSON.parse(JSON.stringify(f(a || {}))) : null, error: f ? null : { message: 'function ' + fn + ' does not exist' } }), 20)); },
    from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
  window.supabase = { createClient: () => cl };
}

// strojová kontrola v stránce; vrací seznam nálezů [druh, prvek, podrobnost]
const KONTROLA = (hlavni) => {
  const out = [], R = (e) => e.getBoundingClientRect();
  const jm = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')) + ((t) => (t ? ' „' + t.slice(0, 28) + '“' : ''))((e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' '));
  // vrstva navrchu: poslední otevřené okno, jinak celá stránka
  const okna = [...document.querySelectorAll('.n8ov,.k7w,.ak-pz,.ohw,.mapw,.rv-box,.k35w,.oh-q')].filter((e) => R(e).width > 0 && getComputedStyle(e).visibility !== 'hidden');
  const top = okna.length && !document.body.dataset.cele ? okna[okna.length - 1] : document.body;
  const vis = (e) => { const r = R(e); if (r.width < 2 || r.height < 2) return false; for (let q = e; q && q !== document.documentElement; q = q.parentElement) { const c = getComputedStyle(q); if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < 0.05) return false; } return true; };
  const uvnitrPosunu = (e) => { for (let q = e.parentElement; q; q = q.parentElement) { const c = getComputedStyle(q); if (/auto|scroll/.test(c.overflowY + c.overflowX) && (q.scrollHeight > q.clientHeight + 2 || q.scrollWidth > q.clientWidth + 2)) return q; } return null; };
  const el = [...top.querySelectorAll('button,a[href],input,textarea,[role=slider],[role=switch],[data-t],.k7slot')].filter(vis).filter((e) => !e.parentElement.closest('button,a[href]') && getComputedStyle(e).pointerEvents !== 'none');
  const W = innerWidth, H = innerHeight;
  for (const e of [...top.querySelectorAll('*')].filter((e) => !e.closest('svg') && e.tagName !== 'CANVAS' && !e.closest('.ak-fly,.k14sp,.k9st'))) {
    if (!vis(e)) continue;
    const r = R(e), ps = uvnitrPosunu(e);
    if (!ps && (r.left < -1.5 || r.top < -1.5 || r.right > W + 1.5 || r.bottom > H + 1.5) && (e.matches('button,a,b,span,p,.n8tile') && (e.textContent.trim() || e.matches('button')))) out.push(['mimo okraj', jm(e), [r.left, r.top, r.right, r.bottom].map(Math.round).join()]);
    // text: jen prvky, které samy nesou text
    const tx = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!tx.length) continue;
    const c = getComputedStyle(e), g = document.createRange(); g.setStartBefore(tx[0]); g.setEndAfter(tx[tx.length - 1]); const t = g.getBoundingClientRect();
    const st = document.querySelector('.ak-st,.st'), kk = st ? Math.max(R(st).width, R(st).height) / Math.max(st.offsetWidth, st.offsetHeight) : 1, fs = parseFloat(c.fontSize) * (st && st.contains(e) ? kk : 1);
    if (fs < 9) out.push(['malé písmo', jm(e), fs.toFixed(1) + ' px']);
    if (/hidden|clip/.test(c.overflowX) && c.webkitLineClamp === 'none' && e.scrollWidth > e.clientWidth + 2) out.push([c.textOverflow === 'ellipsis' ? 'text se třemi tečkami' : 'uříznutý text', jm(e), e.scrollWidth + ' > ' + e.clientWidth]);
    // záměr: štítky přesahující okraj (cenovka slotu, Mise dne, Soutěž týdne, Vánoce 2026, −20 %)
    const box = !e.closest('.ak-slp,.k7dt,.k17x') && e.closest('button,a[href],.n8tile,.sh-card,.n8ct,.k14t,.ak-m,.ak-chip,.k7day');
    if (box) { const b = R(box); if (t.left < b.left - 2 || t.right > b.right + 2 || t.top < b.top - 5 || t.bottom > b.bottom + 5) out.push(['text přes okraj rámečku', jm(e), 'v ' + jm(box).slice(0, 40) + ' ' + [t.left - b.left, t.top - b.top, b.right - t.right, b.bottom - t.bottom].map((v) => v.toFixed(0)).join()]); }
    // text zakrytý jiným prvkem (střed textu patří někomu cizímu)
    if (t.width > 2 && t.left >= 0 && t.top >= 0 && t.right <= W && t.bottom <= H && !ps) { const z = document.elementsFromPoint((t.left + t.right) / 2, (t.top + t.bottom) / 2).find((q) => !q.closest('.ak-fly') && getComputedStyle(q).pointerEvents !== 'none'); if (z && !z.contains(e) && !e.contains(z) && c.pointerEvents !== 'none' && !(z.tagName === 'CANVAS')) out.push(['text zakrytý', jm(e), 'pod ' + jm(z).slice(0, 50)]); }
  }
  // tlačítka: velikost pro prst (skutečná plocha, která reaguje) a překryvy
  const kryje = (e, x, y) => { const z = document.elementFromPoint(x, y); return !!z && (z === e || e.contains(z)); };
  if (matchMedia('(pointer: coarse)').matches || document.documentElement.ontouchstart !== undefined)
    for (const e of el) {
      if (uvnitrPosunu(e)) { const q = R(uvnitrPosunu(e)), r = R(e); if (r.bottom > q.bottom + 1 || r.top < q.top - 1 || r.left < q.left - 1 || r.right > q.right + 1) continue; }
      if (e.disabled) continue;
      const r = R(e), cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; if (!kryje(e, cx, cy)) { if (!e.matches('input')) out.push(['tlačítko zakryté', jm(e), jm(document.elementFromPoint(cx, cy) || document.body).slice(0, 60)]); continue; }
      let l = 0, p = 0, n = 0, d = 0; while (l < 60 && kryje(e, cx - l - 1, cy)) l++; while (p < 60 && kryje(e, cx + p + 1, cy)) p++; while (n < 60 && kryje(e, cx, cy - n - 1)) n++; while (d < 60 && kryje(e, cx, cy + d + 1)) d++;
      const w = l + p + 1, h = n + d + 1; if (w < 39 || h < 39) out.push(['malá plocha pro prst', jm(e), w + ' × ' + h + ' px']);
    }
  for (let i = 0; i < el.length; i++) for (let j = i + 1; j < el.length; j++) { const a = R(el[i]), b = R(el[j]); if (el[i].contains(el[j]) || el[j].contains(el[i]) || el[i].matches('.ak-hero,#k17more') || el[j].matches('.ak-hero,#k17more')) continue; const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (x > 2 && y > 2) out.push(['překryv tlačítek', jm(el[i]) + ' × ' + jm(el[j]), x.toFixed(0) + ' × ' + y.toFixed(0) + ' px']); }
  for (const s of hlavni || []) { const e = document.querySelector(s); if (!e || !vis(e)) { out.push(['hlavní prvek chybí', s, '']); continue; } const r = R(e); for (const [u, v] of [[0.5, 0.5], [0.12, 0.5], [0.88, 0.5], [0.5, 0.15], [0.5, 0.85]]) if (!kryje(e, r.left + r.width * u, r.top + r.height * v)) { out.push(['hlavní tlačítko zakryté', s, jm(document.elementFromPoint(r.left + r.width * u, r.top + r.height * v) || document.body).slice(0, 60)]); break; } }
  return out;
};

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  for (const v of O.vps || ['pc', 'tl', 'sm', 'tp']) {
    const [width, height, touch] = VP[v];
    const novy = async (o, url = FILE) => {
      const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: O.dsf || (touch ? 2 : 1) });
      await ctx.route(/^https?:/, (r) => {
        const u = r.request().url(), f = (u.match(/baloo\/(.+woff2)/) || [])[1];
        if (process.env.BALOO && /fonts\.googleapis/.test(u)) return r.fulfill({ contentType: 'text/css', headers: { 'access-control-allow-origin': '*' }, body: ['latin-ext', 'latin'].map((q) => `@font-face{font-family:"Baloo 2";font-weight:400 800;font-display:swap;src:url(https://fonts.gstatic.com/baloo/baloo-2-${q}-wght-normal.woff2) format("woff2");unicode-range:${q === 'latin' ? 'U+0000-00FF,U+0131,U+2000-206F,U+20AC,U+2122,U+2212' : 'U+0100-02BA,U+1E00-1EFF,U+20A0-20AB'}}`).join('') });
        if (process.env.BALOO && f) return r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(process.env.BALOO + '/' + f) });
        return r.abort();
      });
      if (o) await ctx.addInitScript(mock, o);
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errs.push(v + ': ' + e));
      if (url) { await page.goto(url); await page.waitForTimeout(900); }
      return { ctx, page, ev: (f, a) => page.evaluate(f, a) };
    };
    const snim = async (p, jmeno, hlavni, ms = 350) => {
      await p.page.waitForTimeout(ms);
      await p.page.screenshot({ path: `${DIR}/${jmeno}-${v}.png` });
      for (const q of await p.ev(KONTROLA, hlavni)) N.push({ o: jmeno, v, druh: q[0], prvek: q[1], pozn: q[2] });
    };
    const usek = async (jm, f) => { if (!want(jm)) return; try { await f(); } catch (e) { errs.push(`${v} ${jm}: ${String(e).split('\n')[0]}`); console.log('CHYBA', v, jm, String(e).slice(0, 300)); } };
    const HRAC = { sid: UID, name: 'Dominik', srv: 1, ls: { fl: 12, intro: 1, tut: 3, sec: 7, pas: 2, 'xm-santa-best': 164000, 'xm-santa-nfl': 30 } }, HOST = { sid: 'T-host', name: 'Host', ls: { fl: 5, intro: 1, tut: 3 } };
    const hrac = async (sec = 7) => { const p = await novy(HRAC); await p.ev(([sec, W, A]) => { const T = __t; T.k7day('2026-12-24'); T.set('nFl', 30); T.k7do.set({ L: { lvl: 6, st: 22 }, Y: { last: '2026-12-23', st: 4, best: 4 } }); T.sec(sec); T.bank(21450); T.lbBoard({ week: W, day: W.slice(0, 4), all: A }); T.menu(); }, [sec, WEEK, ALL]); return p; };
    const hlasky = (p) => p.ev(() => document.querySelectorAll('.bdgt').forEach((e) => e.remove()));

    await usek('prihlaseni', async () => {
      const p = await novy(null, null);
      await p.ctx.addInitScript(() => { const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve({ data: window.__in || localStorage.__in ? { id: 'u1', display_name: 'Maxmilián_Velký', blocked: false } : null, error: null }) }; window.supabase = { createClient: () => ({ auth: { getSession: () => Promise.resolve({ data: localStorage.__in ? { session: { user: { id: 'u1' } } } : {} }), signOut: () => Promise.resolve({}) }, from: () => q, rpc: () => Promise.resolve({ data: null, error: null }) }) }; });
      await p.page.goto(INDEX); await p.page.waitForTimeout(700);
      await p.page.click('#tLog'); await snim(p, 'prihlaseni-login', ['#goBtn']);
      await p.page.click('#goBtn'); await snim(p, 'prihlaseni-chyba', ['#goBtn']);
      await p.page.click('#tReg'); await snim(p, 'prihlaseni-registrace', ['#goBtn']);
      await p.ev(() => (localStorage.__in = 1)); await p.page.reload(); await p.page.waitForTimeout(700);
      await snim(p, 'prihlaseni-prihlaseny', ['#play']);
      await p.ctx.close();
    });
    await usek('menu', async () => {
      let p = await novy({ sid: 'T-host', name: 'Host', ls: {} }); await snim(p, 'menu-novy', ['#go']); await p.ctx.close();
      p = await novy(HOST); await snim(p, 'menu-host', ['#go']); await p.ctx.close();
      p = await hrac(); await hlasky(p); await snim(p, 'menu-hrac', ['#go'], 700);
      await p.ev(() => { __t.sec(12); __t.set('yr', 3); __t.set('ycU', 4); __t.set('yPick', true); __t.menu(); }); await hlasky(p); await snim(p, 'menu-rok3', ['#go'], 700); await p.ctx.close();
    });
    await usek('mapa', async () => {
      const p = await hrac(); await p.ev(() => __t.map()); await snim(p, 'mapa-rok1');
      for (const yr of [2, 3, 4, 5]) { await p.ev((yr) => { document.querySelectorAll('.mapw').forEach((e) => e.remove()); __t.sec(12); __t.set('yr', yr); __t.set('ycU', 3); __t.set('yPick', true); __t.menu(); __t.map(); }, yr); await snim(p, 'mapa-rok' + yr); }
      await p.ctx.close();
    });
    await usek('obchod', async () => {
      for (const [kdo, o] of [['nabidka', 1], ['host', 0]]) {
        const p = o ? await hrac() : await novy(HOST);
        if (!o) await p.ev(() => { __t.sec(7); __t.bank(900); });
        else await p.page.waitForFunction(() => __t.nab(), null, { timeout: 8000 }).catch(() => errs.push('nabídka se nenačetla'));
        for (const t of ['up', 'one', 'gad', 'char', 'rocket', 'trail']) { await p.ev((t) => __t.k4do.shop(t), t); await snim(p, `obchod-${kdo}-${t}`); }
        await p.ctx.close();
      }
    });
    await usek('medaile', async () => {
      const p = await hrac(); await p.ev(() => { __t.k12do.set({ S: { g: 12000, fl: 60, del: 40, near: 300, row: 100 } }); __t.k12do.medCheck(); __t.menu(); });
      for (const i of [0, 1]) { await p.ev((i) => { document.querySelectorAll('.k7w').forEach((e) => e.remove()); __t.k12do.open(i); }, i); await snim(p, 'medaile-' + (i + 1)); }
      for (const i of [0, 1]) { await p.ev((i) => { document.querySelectorAll('.k7w').forEach((e) => e.remove()); __t.k12do.stat(i); }, i); await snim(p, 'statistiky-' + (i + 1)); }
      await p.ctx.close();
    });
    await usek('zebricek', async () => {
      const p = await hrac(); await p.ev(([W, A]) => { __t.n8do.board = (s) => Promise.resolve({ data: s === 'all' ? A : s === 'day' ? W.slice(0, 4) : W, error: null }); }, [WEEK, ALL]);
      for (const s of ['week', 'day', 'all']) { await p.ev((s) => { document.querySelectorAll('.n8ov').forEach((e) => e.remove()); __t.n8u.openBoard(s); }, s); await snim(p, 'zebricek-' + { week: 'tyden', day: 'dnes', all: 'celkem' }[s]); }
      await p.ev(() => { document.querySelectorAll('.n8ov').forEach((e) => e.remove()); __t.n8u.openBoard('week'); }); await p.page.waitForTimeout(200); await p.page.click('.n8prev'); await snim(p, 'zebricek-minuly');
      await p.ev(() => { document.querySelectorAll('.n8ov').forEach((e) => e.remove()); __t.menu(); __t.n8do.board = () => Promise.resolve({ data: [], error: null }); __t.n8u.openBoard('day'); }); await snim(p, 'zebricek-prazdny');
      await p.ctx.close();
    });
    await usek('karta', async () => {
      const p = await hrac(); await p.page.click('.ak-pn'); await snim(p, 'karta-vlastni');
      await p.page.click('.k7slot[data-k=frame]'); await snim(p, 'karta-ramecek');
      await p.ev(() => { __t.menu(); }); await p.page.click('.ak-pn'); await p.page.waitForTimeout(200); await p.page.click('.k7slot[data-k=title]'); await snim(p, 'karta-titul');
      await p.ev(() => { __t.menu(); document.querySelectorAll('.n8ov,.k7w').forEach((e) => e.remove()); __t.n8u.card({ jmeno: 'Maxmilián_Velký', look: '{"c":"peng","cv":0,"lp":62}', lvl: 24, ramecek: 'venec_zlaty', titul: 'vitez_tydne', serie: 9, rekord: 412300, nejdal: 'x', misto: 2, med: 12, rm: { misto: 3, skore: 184200 }, uspechy: { vyhry_tyden: 2, vyhry_den: 5, top3_tyden: 4 }, nej: { best: 2, fl: 1, air: 3, g: 1, gMx: 2, del: 3, near: 1, row: 2 } }); });
      await snim(p, 'karta-cizi'); await p.ctx.close();
    });
    await usek('denni', async () => { const p = await hrac(); await p.ev(() => __t.k7do.daily()); await snim(p, 'denni-darek'); await p.ctx.close(); });
    await usek('nastaveni', async () => {
      const p = await hrac(); await p.page.click('#akSetB'); await snim(p, 'nastaveni-menu');
      await p.page.click('#pzO'); await snim(p, 'nastaveni-odhlasit'); await p.page.click('.nso [data-n]');
      await p.page.click('#pzSnd'); await snim(p, 'nastaveni-zvuky'); await p.ctx.close();
    });
    await usek('ohlas', async () => {
      const p = await hrac(); await p.ev(() => __t.ohlas.open()); await snim(p, 'ohlas-napsat');
      await p.page.fill('.oh-f textarea', 'Líbilo by se mi závodit s kamarádem ve stejném levelu, třeba ve dvou na jednom telefonu.'); await snim(p, 'ohlas-text');
      await p.page.click('.oh-send'); await snim(p, 'ohlas-odmena', null, 600); await p.ctx.close();
      const q = await hrac(); await q.ev(() => __t.ohlas.ask()); await snim(q, 'ohlas-bavi', ['#go'], 700); await q.ctx.close();
    });
    await usek('rudy', async () => {
      const p = await hrac(); await p.page.waitForTimeout(400); await p.page.click('#k21C'); await hlasky(p); await snim(p, 'rudy-predstartem', ['#go'], 600);
      await p.ev(() => { window.__god = true; __t.set('norev', 1); document.getElementById('go').click(); }); await snim(p, 'rudy-let', ['#akPb'], 6000);
      await p.ev((W) => { window.__god = false; __t.lb({ rank: 3, rank_old: 5, new_best: true, best: 352780, total: 24, passed: [], passed_n: 2 }); __t.n8die(); }, WEEK);
      await p.page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 }); await snim(p, 'rudy-poletu', ['#go'], 6500); await p.ctx.close();
      const h = await novy(HOST); await h.ev(() => { __t.sec(7); __t.menu(); }); await h.page.waitForTimeout(400); await h.page.click('#k21C'); await snim(h, 'rudy-host', ['#go'], 600); await h.ctx.close();
      const z = await novy(HOST); await z.ev(() => { __t.sec(1); __t.set('nFl', 9); __t.menu(); }); await z.page.waitForTimeout(400); if (await z.page.$('#k21C')) errs.push(`${v} rudy: zamčený Rudý měsíc nemá být v menu (K63)`); await snim(z, 'rudy-zamceno', ['#go'], 500); await z.ctx.close();
    });
    // let: každá kapitola roků 1–5 a Rudého měsíce, 45 s od začátku kapitoly; pilot je nezranitelný a kličkuje
    const LET = ([yr, ch, s]) => {
      const T = __t; window.__frz = true; window.__god = true; T.set('norev', 1); T.set('gad', null);
      if (yr === 'rm') T.k21do.go();
      else if (yr === 1) { T.set('yr', 1); T.set('yPick', false); T.sec(12, ch * 3); T.start(); }
      else { T.sec(12); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet(0); T.start(); }
      const leti = (n) => { for (let i = 0; i < n; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 250 + 80 * Math.sin(i / 50)); T.step(1 / 60); } };
      if (yr !== 1) for (let k = 0; k < ch; k++) { T.setT(119.95); for (let i = 0; i < 9 && T.g().pas === k; i++) T.step(1 / 60); }
      T.setT(s); leti(8 * 60); for (let i = 0; i < 90; i++) { leti(1); T.draw(); } window.__leti = leti; return [T.g().pas, T.g().st];
    };
    await usek('let', async () => {
      const p = await hrac();
      for (const yr of [1, 2, 3, 4, 5, 'rm']) for (let ch = 0; ch < 4; ch++) {
        await p.ev(() => { __t.menu(); window.__god = false; });
        const r = await p.ev(LET, [yr, ch, 44]); if (r[0] !== ch || r[1] !== 'play') errs.push(`${v} let ${yr}-${ch}: ${r}`);
        await snim(p, `let-${yr === 'rm' ? 'rm' : 'rok' + yr}-${ch + 1}`, ['#akPb'], 60);
      }
      await p.ctx.close();
    });
    await usek('zaletu', async () => {
      const p = await hrac();
      // průlet záchytným bodem (rok 1 i 2), tři okamžiky animace panelu
      for (const [yr, t0] of [[1, 39.6], [2, 59.6]]) {
        await p.ev(() => __t.menu()); await p.ev(LET, [yr, 0, 25]); await p.ev((t0) => { __t.setT(t0); }, t0);
        for (const [i, n] of [[1, 40], [2, 40], [3, 60]]) { await p.ev((n) => { for (let i = 0; i < n; i++) { __leti(1); __t.draw(); } }, n); await snim(p, `zaletu-bod-rok${yr}-${i}`, ['#akPb'], 40); }
      }
      // splněná mise a nová medaile za letu
      await p.ev(() => { __t.menu(); }); await p.ev(LET, [1, 0, 12]);
      await p.ev(() => { const M = __t.k7().M.m; M[0] = { k: 'g', s: 1, n: 5, d: 1, p: 0 }; __t.k5set({ gifts: 40 }); for (let i = 0; i < 50; i++) { __leti(1); __t.draw(); } }); await snim(p, 'zaletu-mise', ['#akPb'], 40);
      // přelet do další kapitoly
      await p.ev(() => __t.menu()); await p.ev(LET, [2, 0, 60]); await p.ev(() => { __t.setT(118.5); for (let i = 0; i < 200; i++) { __leti(1); __t.draw(); } }); await snim(p, 'zaletu-prelet', ['#akPb'], 40);
      await p.ev(() => { window.__frz = false; }); await p.page.keyboard.press('Escape'); await snim(p, 'pauza', ['#resB']);
      await p.ctx.close();
      // první let: návod
      const q = await novy({ sid: 'T-host', name: 'Host', ls: { intro: 1 } }); await q.ev(() => { window.__god = true; __t.start(); }); await snim(q, 'zaletu-navod', null, 1300); await q.ctx.close();
    });
    await usek('poletu', async () => {
      const konec = async (p, jm, f, ms = 6500) => { await p.ev(() => { window.__oe = document.querySelector('.ak-end'); window.__frz = true; }); await p.ev(f); await p.ev(() => { window.__frz = false; }); await p.page.waitForFunction(() => __t.econ().screen === 'end' && document.querySelector('.ak-end') && document.querySelector('.ak-end') !== window.__oe, null, { timeout: 40000 }); await snim(p, jm, ['#go'], ms); };
      const LB = (nb) => ({ rank: 4, rank_old: nb ? 6 : 4, new_best: nb, best: 164000, total: 24, passed: nb ? [{ name: 'Maxmilián_Velký', score: 129760, pas: 1 }] : [], passed_n: nb ? 2 : 0 });
      const Z = `(g, ms, t0) => { const T = __t; T.set('norev', 1); T.set('gad', null); window.__god = true; T.start(); const M = T.k7().M.m; for (let i = 0; i < 3; i++) M[i] = ms ? { k: 'g', s: 1, n: 5 + i, d: i + 1, p: 0 } : { k: 'g', s: 1, n: 5000 + i, d: i + 1, p: 0 }; if (t0) T.setT(t0); for (let i = 0; i < 300; i++) T.step(1 / 60); T.k5set({ gifts: g }); window.__god = false; if (!t0 || t0 < 100) T.n8die(); }`;
      const pust = (p, g, ms, t0) => p.ev(`(${Z})(${g}, ${ms}, ${t0 || 0})`);
      const scena = async (jm, sec, nb, f) => { const p = await hrac(sec); await p.ev((d) => __t.lb(d), LB(nb)); await f(p, jm); await p.ctx.close(); };
      const letak = (g, ms, t0) => `(${Z})(${g}, ${ms}, ${t0 || 0})`;
      await scena('poletu-bezny', 7, false, (p, jm) => konec(p, jm, letak(38, 0, 20)));
      await scena('poletu-rekord', 7, true, (p, jm) => konec(p, jm, `__t.set('best', 1);` + letak(236, 1, 20)));
      await scena('poletu-uroven', 7, true, async (p) => { await p.ev(() => __t.k7do.set({ L: { lvl: 2, st: 24 } })); await konec(p, 'poletu-uroven-oslava', letak(140, 1, 20), 2700); await snim(p, 'poletu-uroven', ['#go'], 5500); });
      await scena('poletu-medaile', 7, false, async (p) => { await p.ev(() => __t.k12do.set({ S: { g: 3990 } })); await konec(p, 'poletu-medaile', letak(60, 0, 20), 1900); });
      await scena('poletu-kapitola', 5, true, (p, jm) => konec(p, jm, `(() => { const T = __t; T.sec(3); T.set('norev', 1); T.csForce(2); window.__god = true; T.start(); T.setT(117); T.k5set({ gifts: 180 }); for (let i = 0; i < 60 * 40 && T.econ().screen !== 'end'; i++) T.step(1 / 60); window.__god = false; })()`));
      await scena('poletu-rok', 11, true, (p, jm) => konec(p, jm, `(() => { const T = __t; T.sec(11); T.set('norev', 1); T.csForce(2); window.__god = true; T.start(); T.setT(118); T.k5set({ gifts: 180 }); for (let i = 0; i < 60 * 90 && T.econ().screen !== 'end'; i++) T.step(1 / 60); window.__god = false; })()`));
      await scena('poletu-rok3', 12, true, (p, jm) => konec(p, jm, `(() => { const T = __t; T.set('yr', 3); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet(2); T.set('norev', 1); window.__god = true; T.start(); T.setT(70); for (let i = 0; i < 200; i++) T.step(1 / 60); T.k5set({ gifts: 180 }); window.__god = false; T.n8die(); })()`));
    });
    await usek('sance', async () => {
      const p = await hrac(); await p.ev(() => { __t.set('gad', null); __t.set('norev', 0); __t.start(); window.__god = true; }); await p.page.waitForTimeout(1500);
      await p.ev(() => { window.__god = false; for (let k = 0; k < 8 && __t.g().st === 'play'; k++) { const g = __t.g(); __t.k5set({ obs: [{ k: 'ch', x: g.PX, y: g.y, len: 200, a: Math.PI / 2, spin: 0, min: 999 }] }); for (let i = 0; i < 20 && __t.g().st === 'play'; i++) __t.step(1 / 60); } });
      await snim(p, 'sance', ['#rvGo'], 700); await p.ctx.close();
    });
  }
  await browser.close();
  // stejný nález ve víc velikostech na jeden řádek
  const G = new Map(); for (const q of N) { const k = [q.o, q.druh, q.prvek].join('|'); if (!G.has(k)) G.set(k, Object.assign({}, q, { v: [] })); G.get(k).v.push(q.v + ' ' + q.pozn); }
  fs.writeFileSync(DIR + '/nalezy.json', JSON.stringify({ N, errs }, null, 1));
  for (const q of G.values()) console.log(`${q.druh.padEnd(24)}${q.o.padEnd(24)}${q.prvek}  [${q.v.join(' | ')}]`);
  console.log('chyby:', errs);
  console.log(N.length + ' nálezů');
})();
