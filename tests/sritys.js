// 7 lavinimo puslapių testas: node tests/sritys.js [iq eq ...]   (ALL=0 – tik 1 lygis; kitaip visi 6)
// Tikrina: 7 kortelės pradžioje; 6 būdai puslapyje; visi skyriai, 14 dienų planas, ≥ 2 šaltiniai; kiekvienas pratimas
// pereinamas nuo „Pradėti“ iki rezultato tikrais paspaudimais; vidinės nuorodos; 360×640 ir 390×800 be šoninio slinkimo;
// tekstas ≥ 14 px, kontrastas ≥ 4,5 (šviesi ir tamsi tema); lietimo plotai ≥ 28 px; 0 JS klaidų.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ROOT = path.resolve(__dirname, '..'); const url = f => 'file://' + path.join(ROOT, f);
const ALLIDS = ['iq', 'eq', 'sq', 'aq', 'cq', 'pq', 'mq'];
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ALLIDS.filter(i => fs.existsSync(path.join(ROOT, i + '.html')));
const levels = process.env.ALL === '0' ? [1] : [1, 2, 3, 4, 5, 6];
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

const audit = () => {
  const W = innerWidth, out = [];
  const vis = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0 && !e.closest('svg defs'); };
  const rgb = c => { const n = (c.match(/-?[\d.]+(e-?\d+)?/g) || []).map(Number); if (c.startsWith('color(srgb')) return [n[0] * 255, n[1] * 255, n[2] * 255, n[3] == null ? 1 : n[3]]; return [n[0], n[1], n[2], n[3] == null ? 1 : n[3]]; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const bgOf = e => { const stack = []; for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } }
    let base = matchMedia('(prefers-color-scheme: dark)').matches ? [15, 19, 32] : [255, 255, 255];
    while (stack.length) { const c = stack.pop(); base = [0, 1, 2].map(i => c[i] * c[3] + base[i] * (1 - c[3])); } return base; };
  for (const e of document.querySelectorAll('body *')) {
    if (!vis(e) || e.closest('svg')) continue;
    const r = e.getBoundingClientRect();
    if (r.right > W + 1 || r.left < -1) out.push('išlenda į šoną: ' + e.tagName + '.' + e.className + ' ' + Math.round(r.right) + '>' + W);
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (own && !e.disabled && !e.closest(':disabled')) {
      const s = getComputedStyle(e), fsz = parseFloat(s.fontSize);
      if (fsz < 14) out.push('šriftas ' + fsz + 'px: ' + e.textContent.trim().slice(0, 40));
      const fg = rgb(s.color), bg = bgOf(e), a = lum(fg), b = lum(bg), con = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      if (con < 4.5) out.push('kontrastas ' + con.toFixed(2) + ': ' + e.textContent.trim().slice(0, 40));
    }
    if (e.matches('button, input, textarea, select, summary, a.sr-link, a.sr-card, a.area, a.logo, .sr-nav a, .nav a, a.sr-back, .sr-help a')) {
      const t = e.matches('input[type=checkbox]') ? e.closest('label') || e : e, q = t.getBoundingClientRect();
      if (Math.min(q.width, q.height) < 28) out.push('mažas lietimo plotas ' + Math.round(q.width) + '×' + Math.round(q.height) + ': ' + e.tagName + ' ' + (e.textContent || e.type || '').slice(0, 30));
    }
  }
  if (document.documentElement.scrollWidth > W + 1) out.push('šoninis slinkimas ' + document.documentElement.scrollWidth);
  return [...new Set(out)].slice(0, 6);
};

(async () => {
  const b = await chromium.launch();
  const errs = [];
  async function open(w, h, scheme) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, colorScheme: scheme });
    await c.addInitScript(() => { window.SR_SPEED = 25; });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(p.url().split('/').pop() + ': ' + e)); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|net::ERR/.test(m.text())) errs.push(p.url().split('/').pop() + ': ' + m.text()); });
    return p;
  }
  const check = async (p, where) => { const r = await p.evaluate(audit); if (r.length) bad(where + ': ' + r.join(' | ')); };
  const p = await open(360, 640, 'light'), dark = await open(390, 800, 'dark');
  const links = new Set();
  const collect = async (pg) => (await pg.$$eval('a[href]', a => a.map(x => x.getAttribute('href')))).forEach(h => { if (!/^(https?|tel|mailto):/.test(h)) links.add(pg.url().split('/').pop().split('#')[0] + ' ' + h); });
  const methods = {};
  await p.goto(url('index.html')); await p.waitForTimeout(400);
  const gameIds = new Set(await p.evaluate(() => IQ.games.map(g => g.id)));

  await p.goto(url('index.html')); await p.waitForTimeout(400);
  const areas = await p.$$eval('a.area', a => a.map(x => x.getAttribute('href')));
  if (areas.join() !== ALLIDS.map(i => i + '.html').join()) bad('pradžios puslapyje turi būti 7 kortelės, yra: ' + areas.join());
  for (const [pg, n] of [[p, '360 šviesi'], [dark, '390 tamsi']]) {
    if (pg === dark) { await pg.goto(url('index.html')); await pg.waitForTimeout(400); }
    const r = (await pg.evaluate(audit)).filter(x => !/mažas lietimo|šriftas|kontrastas/.test(x) ); if (r.length) bad('pradžia ' + n + ': ' + r.join(' | '));
    const s = await pg.$$eval('.areas *', els => els.filter(e => parseFloat(getComputedStyle(e).fontSize) < 14).length); if (s) bad('pradžios kortelėse šriftas < 14 px');
  }

  for (const id of ids) {
    for (const pg of [p, dark]) { await pg.goto(url(id + '.html')); await pg.waitForTimeout(150); await check(pg, id + ' apžvalga ' + (pg === p ? '360' : '390 tamsi')); }
    await collect(p);
    const deepOn = await p.evaluate(() => Object.keys(window.SR_DEEP || {}).some(k => k.startsWith(SR.config.id + '.')));
    const list = await p.evaluate(() => SR.config.methods.map(m => m.id)); methods[id] = list;
    if (list.length !== 6 || await p.locator('.sr-card').count() !== 6) bad(id + ': turi būti 6 būdai');
    for (const m of list) {
      const t0 = Date.now();
      for (const pg of [p, dark]) {
        await pg.evaluate(h => { location.hash = h; }, m); await pg.waitForTimeout(100);
        await check(pg, `${id}#${m} ${pg === p ? '360' : '390 tamsi'}`);
      }
      await collect(p);
      // nuorodos į žaidimus: kiekviena – tikra <a> su tekstu, id egzistuoja, tekste nėra adresų
      const gm = await p.evaluate(() => { const c = SR.config.methods.find(x => x.id === decodeURIComponent(location.hash.slice(1)));
        return { want: (c.games || []).map(g => g[0]), got: [...document.querySelectorAll('.sr-main a[href^="index.html#"]')].map(a => [a.getAttribute('href').split('#')[1], a.textContent.trim()]), raw: /index\.html|file:\/\//.test(document.querySelector('#sr').textContent) }; });
      if (gm.raw) bad(`${id}#${m} puslapio tekste matyti adresas („index.html“ ar „file://“)`);
      for (const g of gm.want) { if (!gm.got.some(([h, t]) => h === g && t.length > 1)) bad(`${id}#${m} nėra nuorodos į žaidimą „${g}“`); if (!gameIds.has(g)) bad(`${id}#${m} nėra žaidimo „${g}“`); }
      // telefone 360×640: kelias iki pratimo matomas pirmame ekrane
      const first = await p.evaluate(() => { scrollTo(0, 0); const vis = e => { const r = e && e.getBoundingClientRect(); return !!r && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; };
        return { go: vis(document.querySelector('.sr-go')), start: vis(document.querySelector('.sr-start')), warn: !!document.querySelector('.sr-warn'), tel: [...document.querySelectorAll('.sr-warn a[href="tel:112"]')].some(a => a.getBoundingClientRect().height > 0) }; });
      if (!first.go) bad(`${id}#${m} pirmame ekrane nematyti mygtuko „Į pratimą“`);
      if (!first.warn && !first.start) bad(`${id}#${m} be įspėjimo, bet „Pradėti“ netelpa pirmame ekrane`);
      if (['eq', 'aq', 'pq'].includes(id) && !first.tel) bad(`${id}#${m} nematyti 112`);
      await p.click('.sr-go');
      if (!await p.evaluate(() => { const r = document.querySelector('.sr-start').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })) bad(`${id}#${m} paspaudus „Į pratimą“ nematyti „Pradėti“`);
      await p.evaluate(() => scrollTo(0, 0));
      if (deepOn) {
        // suskleidžiami skyriai: visi 7, apie 1500 žodžių būdui; atidaryti irgi telpa
        const d = await p.evaluate(() => { const all = [...document.querySelectorAll('.sr-more')]; const words = document.querySelector('.sr-main').textContent.split(/\s+/).filter(w => /\p{L}/u.test(w)).length;
          const top = document.querySelector('.sr-sec').id; return { n: all.length, words, top }; });
        if (d.n !== 7) bad(`${id}#${m} suskleidžiamų skyrių ${d.n}, turi būti 7`);
        if (await p.evaluate(() => /\[object |undefined|NaN/.test(document.querySelector('.sr-main').textContent))) bad(`${id}#${m} puslapyje matyti „[object…]“, „undefined“ ar „NaN“`);
          if (d.words < 1500) bad(`${id}#${m} tik ${d.words} žodžių`);
        if (d.top !== 's-pratimas') bad(`${id}#${m} pratimas ne viršuje`);
        for (const pg of [p, dark]) { await pg.$$eval('.sr-more', a => a.forEach(x => x.open = true)); await check(pg, `${id}#${m} išskleista ${pg === p ? '360' : '390 tamsi'}`); await pg.$$eval('.sr-more', a => a.forEach(x => x.open = false)); }
        await collect(p);
        console.log(`    ${m}: ${d.words} žodžių`);
      }
      const info = await p.evaluate(() => { const c = SR.config.methods.find(x => x.id === decodeURIComponent(location.hash.slice(1)));
        return { secs: document.querySelectorAll('.sr-sec').length, plan: c.plan.length, src: c.sources.filter(s => /^https:\/\//.test(s.url) && s.says && s.title).length, lv: c.ex.levels.length, steps: c.steps.length, mist: c.mistakes.length, ev: ['s', 'v', 'l'].includes(c.evidence), text: document.querySelector('#sr').textContent.length }; });
      if (info.secs < 8 || info.plan !== 14 || info.src < 2 || info.lv !== 6 || info.steps < 4 || info.mist < 3 || !info.ev) bad(`${id}#${m} trūksta turinio ${JSON.stringify(info)}`);
      for (const lv of levels) {
        const pg = lv % 2 ? p : dark;
        await pg.click(`.sr-lv >> nth=${lv - 1}`);
        await pg.click('.sr-start');
        let done = false, clicks = 0, audits = 0;
        for (let k = 0; k < 4000 && !done; k++) {
          const a = await pg.evaluate(() => SR.step());
          if (a.done) { done = true; break; }
          if (a.wait) { await pg.waitForTimeout(40); continue; }
          if (audits < 4 && (clicks === 0 || clicks === 2 || clicks === 5 || clicks === 9)) { audits++; await check(pg, `${id}#${m} ${lv} lygis, ${clicks} žingsnis`); }
          const t = pg.locator('[data-auto="1"]');
          try {
            if (a.fill != null) await t.fill(a.fill, { timeout: 2000 });
            else if (a.hold) { await t.dispatchEvent('pointerdown'); await pg.waitForTimeout(a.hold); await t.dispatchEvent('pointerup'); }
            else await t.click({ timeout: 2000 });
            clicks++;
          } catch (e) { if (!/detached|not attached|not stable|disabled/.test(String(e))) { bad(`${id}#${m} ${lv} lygis: ${String(e).split('\n')[0]}`); break; } }
        }
        // užduočių bankai: per 10 kartų iš eilės nė viena neturi pasikartoti
        for (const d of await pg.evaluate(() => (window.SR_DRAWN || []).splice(0))) {
          if (d.size < 10 * d.n) bad(`${id}#${m} ${lv} lygis: bankas „${d.name}“ per mažas – ${d.size}, o per kartą imama ${d.n}`);
          if (d.unique !== d.size) bad(`${id}#${m} ${lv} lygis: banke „${d.name}“ yra dublikatų (${d.size - d.unique})`);
        }
        if (!done) bad(`${id}#${m} ${lv} lygis: pratimas nebaigtas`); else await check(pg, `${id}#${m} ${lv} lygio rezultatas`);
        if (errs.length) { bad(`${id}#${m} ${lv} lygis: ${errs.splice(0).slice(0, 3).join(' | ')}`); }
      }
      console.log(`… ${id}#${m} ${Math.round((Date.now() - t0) / 1000)} s`);
    }
  }
  // vidinės nuorodos
  await p.goto(url('index.html')); await p.waitForTimeout(300);
  const games = new Set(await p.evaluate(() => IQ.games.map(g => g.id).concat(['galvosukiai', 'pvp', 'kortu', 'treniruote', 'dvikovos', 'vaikams', 'progresas'])));
  for (const l of links) {
    const [from, href] = l.split(' '); let [file, hash] = href.split('#'); file = file || from;
    if (!fs.existsSync(path.join(ROOT, file))) { if (ALLIDS.includes(file.replace('.html', '')) && !ids.includes(file.replace('.html', ''))) continue; bad(`${from}: nėra failo ${href}`); continue; }
    if (!hash) continue;
    const t = file.replace('.html', '');
    if (file === 'index.html') { if (!games.has(hash)) bad(`${from}: nežinoma nuoroda ${href}`); }
    else if (methods[t] && !methods[t].includes(hash)) bad(`${from}: nėra būdo ${href}`);
  }
  if (errs.length) bad(errs.slice(0, 5).join(' | '));
  await b.close();
  console.log(fails ? 'NEPAVYKO: ' + fails : `SRIČIŲ TESTAI PRAĖJO (${ids.join(', ')}; lygiai ${levels.join('')}; ${links.size} vidinių nuorodų)`);
  process.exit(fails ? 1 : 0);
})();
