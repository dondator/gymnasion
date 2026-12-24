// K70: přihlášení – automaticky vyplněná přezdívka a heslo (Chrome, Edge, aplikace z plochy). node test70.js [složka pro snímek]
// Skutečné automatické vyplnění v bezhlavém Chromu spustit nejde (chce uložené heslo v profilu a správce hesel). Napodobuje se:
// políčko dostane třídu .af-t, pravidla stránky pro :-webkit-autofill / :autofill se zkopírují na .af-t a k tomu se přidá to,
// co dělá prohlížeč sám (světle modré pozadí !important). Kontrola: takové políčko se vykreslí BOD PO BODU stejně jako ručně napsané.
// „Před“ ve snímku = totéž bez pravidel K70 (hranaté modré pozadí, malé systémové písmo, počítadlo 0 / 16).
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const fs = require('fs'), path = require('path'), OUT = process.argv[2] || '';
const { INDEX, DIR } = require('./h.js');
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else { nBad++; console.log('SELHALO: ' + t, x === undefined ? '' : JSON.stringify(x).slice(0, 300)); } };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const errs = [], shots = [];
  async function open(vp, novy) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: vp.width < 900, isMobile: vp.width < 900 });
    await ctx.route(/^https?:/, (r) => r.abort());
    await ctx.addInitScript((novy) => {
      if (!novy) localStorage.setItem('gy-byl', '1');
      const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve({ data: null, error: null }) };
      const cl = { auth: { getSession: () => Promise.resolve({ data: {} }), signOut: () => Promise.resolve({}) }, from: () => q, rpc: () => Promise.resolve({ data: null, error: null }) };
      window.supabase = { createClient: () => cl };
      // stránka se ptá el.matches(":-webkit-autofill"): napodobené políčko odpoví ano
      const m0 = Element.prototype.matches;
      Element.prototype.matches = function (s) { return (s === ':-webkit-autofill' || s === ':autofill') && this.classList.contains('af-t') ? true : m0.call(this, s); };
      // k70 = pravidla stránky pro automatické vyplnění přepsaná na .af-t; ua = co dělá prohlížeč; stare = stav před K70
      window.__af = (ids, mode, noTr) => {
        document.querySelectorAll('style[data-af]').forEach((e) => e.remove());
        document.querySelectorAll('.af-t').forEach((e) => { e.classList.remove('af-t'); e.style.cssText = ''; });
        if (!mode) return 0;
        let css = '', n = 0;
        if (mode === 'k70') for (const sh of document.styleSheets) { let rs = []; try { rs = sh.cssRules; } catch (e) {} for (const r of rs) if (r.selectorText && /autofill/.test(r.selectorText)) { css += r.cssText.replace(/:-webkit-autofill|:autofill/g, '.af-t') + '\n'; n++; } }
        css += 'input.af-t{background-color:#E8F0FE !important}' + (noTr ? 'input.af-t{transition:none !important}' : '');
        if (mode === 'stare') css += '.in input.af-t{border-radius:0;font:400 13.33px Arial,sans-serif}';
        const st = document.createElement('style'); st.dataset.af = '1'; st.textContent = css; document.head.appendChild(st);
        ids.forEach((i) => document.getElementById(i).classList.add('af-t'));
        return n;
      };
    }, !!novy);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(INDEX); await p.waitForTimeout(500);
    return { p, ctx };
  }
  const blur = (p) => p.evaluate(() => document.activeElement && document.activeElement.blur());
  const sharp = (() => { try { return require('sharp'); } catch (e) { return require('/opt/npm-tools/node_modules/sharp'); } })();
  const snap = async (p, id) => { const r = await sharp(await p.locator('#' + id).screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return r; };
  // stejne = nejvýš 60 odlišných bodů (vyhlazení v jednom sloupci bodů na levém kraji při necelém měřítku, např. okno 1366 × 768: 41 bodů;
  // chyba jich dělá tisíce) a žádné body navíc v barvě pozadí prohlížeče (modra)
  const stejne = (a, b, t) => lisi(a, b, t) <= 60 && modra(a) <= modra(b) + 2;
  // t = od jakého rozdílu barev se bod počítá (0–765). Bez přechodu (nouzový stav, kdyby prohlížeč přechod nepoužil) se povoluje 48:
  // v jedné řadě bodů u kraje výřezu je pak proužek o odstín světlejší.
  const lisi = (a, b, t = 24) => { if (a.info.width !== b.info.width || a.info.height !== b.info.height) return 1e9; let n = 0; for (let i = 0; i < a.data.length; i += 3) if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > t) n++; return n; };
  const kde = (a, b) => { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let i = 0; i < a.data.length; i += 3) if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 24) { const q = i / 3, x = q % a.info.width, y = Math.floor(q / a.info.width); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1, y1, a.info.width, a.info.height]; };
  const modra = (a) => { let n = 0; for (let i = 0; i < a.data.length; i += 3) if (Math.abs(a.data[i] - 232) + Math.abs(a.data[i + 1] - 240) + Math.abs(a.data[i + 2] - 254) < 6) n++; return n; };
  for (const [s, vp] of [['1280', { width: 1280, height: 720 }], ['1366', { width: 1366, height: 768 }], ['390', { width: 390, height: 844 }]]) {
    const { p, ctx } = await open(vp);
    await p.fill('#nick', 'DoMm'); await p.fill('#pin', 'heslo123'); await blur(p); await p.waitForTimeout(150);
    const ruc = [await snap(p, 'nickW'), await snap(p, 'pinW')];
    if (OUT && s === '1280') shots.push(['ručně napsané (vzor)', await p.locator('.card').screenshot()]);
    // stav před K70: zkouška musí chybu vidět
    await p.evaluate(() => window.__af(['nick', 'pin'], 'stare', true)); await p.waitForTimeout(120);
    ok(s + ' bez K70 se vyplněné políčko liší (kontrola chybu pozná)', lisi(await snap(p, 'nickW'), ruc[0]) > 2000 && modra(await snap(p, 'pinW')) > modra(ruc[1]) + 2000);
    if (OUT && s === '1280') {
      await p.evaluate(() => { const c = document.getElementById('cnt'), k = c.cloneNode(); k.removeAttribute('id'); k.className = 'cnt k70x'; k.textContent = '0 / 16'; c.after(k); c.style.display = 'none'; });
      shots.push(['před: automaticky vyplněno (napodobeno)', await p.locator('.card').screenshot()]);
      await p.evaluate(() => { document.querySelector('.k70x').remove(); document.getElementById('cnt').style.display = ''; });
    }
    // s K70: stejné jako ručně napsané – jednou s přechodem, jednou bez (kryje sám vnitřní stín)
    for (const noTr of [false, true]) {
      const n = await p.evaluate((noTr) => window.__af(['nick', 'pin'], 'k70', noTr), noTr); await p.waitForTimeout(150);
      ok(s + ' stránka má pravidla pro automatické vyplnění', n >= 6, n);
      const a = [await snap(p, 'nickW'), await snap(p, 'pinW')];
      ok(s + ' přezdívka: vyplněná vypadá stejně jako napsaná' + (noTr ? ' (bez přechodu)' : ''), stejne(a[0], ruc[0], noTr ? 48 : 24), [lisi(a[0], ruc[0]), modra(a[0]), modra(ruc[0]), kde(a[0], ruc[0])]);
      ok(s + ' heslo: vyplněné vypadá stejně jako napsané' + (noTr ? ' (bez přechodu)' : ''), stejne(a[1], ruc[1], noTr ? 48 : 24), [lisi(a[1], ruc[1]), modra(a[1]), modra(ruc[1])]);
    }
    if (OUT && s === '1280') shots.push(['po: automaticky vyplněno (napodobeno)', await p.locator('.card').screenshot()]);
    const cs = await p.evaluate(() => { const c = getComputedStyle(document.getElementById('nick')); return { sh: c.boxShadow, r: c.borderTopLeftRadius, r2: c.borderTopRightRadius, f: c.webkitTextFillColor, bg: c.backgroundColor }; });
    ok(s + ' políčko: vnitřní stín kryje pozadí prohlížeče, levé rohy 20 px, barva písma herní', /inset/.test(cs.sh) && /rgb\(255, 255, 255\)/.test(cs.sh) && cs.r === '20px' && cs.r2 === '0px' && cs.f === 'rgb(5, 13, 46)' && cs.bg === 'rgb(232, 240, 254)', cs);
    // červený rámeček chyby i u vyplněného políčka
    await p.evaluate(() => window.__af(null)); await p.evaluate(() => document.getElementById('nickW').classList.add('err')); await p.waitForTimeout(80);
    const e0 = await snap(p, 'nickW');
    for (const noTr of [false, true]) {
      await p.evaluate((noTr) => window.__af(['nick'], 'k70', noTr), noTr); await p.waitForTimeout(120);
      const e1 = await snap(p, 'nickW');
      ok(s + ' chybné políčko: vyplněné vypadá stejně jako napsané' + (noTr ? ' (bez přechodu)' : ''), stejne(e1, e0, noTr ? 48 : 24), [lisi(e1, e0), modra(e1), modra(e0)]);
    }
    await p.evaluate(() => { window.__af(null); document.getElementById('nickW').classList.remove('err'); });
    const fl = await p.evaluate(() => { for (const sh of document.styleSheets) { let rs = []; try { rs = sh.cssRules; } catch (e) {} for (const r of rs) if (r.selectorText && /autofill::first-line/.test(r.selectorText)) return r.cssText; } return ''; });
    ok(s + ' herní písmo i u vyplněného textu (::first-line)', /Baloo 2/.test(fl) || /--ak-font/.test(fl), fl);
    // počítadlo: vyplněno, ale hodnota ještě není stránce vydaná (Chrome před prvním dotykem) = počítadlo schované, ne „0 / 16“
    const cnt = () => p.evaluate(() => { const c = document.getElementById('cnt'); return c.textContent + (getComputedStyle(c).visibility === 'hidden' ? ' (schované)' : ''); });
    await p.evaluate(() => { document.getElementById('nick').value = ''; window.__af(['nick', 'pin'], 'k70'); }); await p.waitForTimeout(200);
    ok(s + ' počítadlo: vyplněno bez vydané hodnoty = schované', /schované/.test(await cnt()), await cnt());
    // hodnota vydaná bez události input: počítadlo se přepočítá samo (hlídání po načtení)
    await p.evaluate(() => { document.getElementById('nick').value = 'DoMm'; }); await p.waitForTimeout(400);
    ok(s + ' počítadlo: po vyplnění samo ukáže 4 / 16', (await cnt()) === '4 / 16', await cnt());
    // po době hlídání: stačí dotyk stránky
    await p.waitForTimeout(6600);
    await p.evaluate(() => { document.getElementById('nick').value = 'DoMmmm'; }); await p.waitForTimeout(300);
    const pred = await cnt();
    await p.mouse.click(5, 5); await p.waitForTimeout(150);
    ok(s + ' počítadlo: po dotyku stránky 6 / 16', (await cnt()) === '6 / 16', [pred, await cnt()]);
    await p.evaluate(() => window.__af(null)); await p.fill('#nick', ''); await p.waitForTimeout(100);
    ok(s + ' počítadlo: prázdné ručně = 0 / 16 a je vidět', (await cnt()) === '0 / 16', await cnt());
    // záložka Nový hráč: tři políčka
    await p.click('#tReg'); await p.fill('#nick', 'DoMm'); await p.fill('#pin', 'heslo123'); await p.fill('#pin2', 'heslo123'); await blur(p); await p.waitForTimeout(500);
    const r0 = [await snap(p, 'nickW'), await snap(p, 'pinW'), await snap(p, 'pin2W')];
    await p.evaluate(() => window.__af(['nick', 'pin', 'pin2'], 'k70', true)); await p.waitForTimeout(150);
    const r1 = [await snap(p, 'nickW'), await snap(p, 'pinW'), await snap(p, 'pin2W')];
    ok(s + ' Nový hráč: všechna tři vyplněná políčka vypadají stejně jako napsaná', r1.every((x, i) => stejne(x, r0[i], 48)), r1.map((x, i) => [lisi(x, r0[i]), modra(x), modra(r0[i])]));
    await ctx.close();
  }
  // hra: žádné políčko <input>, které by prohlížeč uměl vyplnit (jen textarea – Napsat autorovi a kopírování)
  const hra = fs.readFileSync(path.join(DIR, 'hra.html'), 'utf8');
  ok('hra.html nemá žádný <input> (heslo se mění jen přes autora)', !/<input[\s>]/i.test(hra.replace(/^\s*\/\/.*$/gm, '')) && !/createElement\(["']input["']\)/.test(hra));
  ok('bez chyb na stránce', errs.length === 0, errs.slice(0, 3));
  if (OUT && shots.length) {
    fs.mkdirSync(OUT, { recursive: true });
    const pg = await b.newPage({ viewport: { width: 760, height: 100 } });
    await pg.setContent('<body style="margin:0;background:#0C1B4D;font:700 20px Arial;color:#fff;padding:16px">' + shots.map(([t, d]) => '<p style="margin:6px 0 8px">' + t + '</p><img style="display:block;margin-bottom:20px" src="data:image/png;base64,' + d.toString('base64') + '">').join('') + '</body>');
    await pg.waitForTimeout(200);
    await pg.screenshot({ path: path.join(OUT, 'prihlaseni.png'), fullPage: true });
  }
  await b.close();
  console.log(nBad ? 'SELHALO ' + nBad + ' (OK ' + nOk + ')' : nOk + ' OK');
  process.exit(nBad ? 1 : 0);
})();
