// Partija „demskai2“: naršyklės testas. Kiekvienam žaidimui, lygiams 0 ir 5, ekranams 360×640 ir 390×800:
// žaidimo laukas telpa be slinkimo (ir prieš pradedant, ir žaidžiant), nėra horizontalaus perpildymo, tekstas ≥ 12 px,
// viena užduotis laimima per sąsają, viena pralaimima; JS klaidų nėra. SHOT=<aplankas> – ekrano nuotraukos.
const { chromium } = require('playwright'); const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const AREA = { paieska: '.ps-wrap', pokyciai: '.pc-wrap', perjungimas: '.pj2-wrap', skaiciutiese: '.st-wrap', trupmenos: '.tm-wrap', graza: '.gz-wrap' };
const GO = { paieska: '.ps-go', pokyciai: '.pc-go', perjungimas: '.pj2-go' };
const only = process.argv.slice(2), ids = only.length ? only : Object.keys(AREA);
let fails = 0; const ok = (c, m) => { if (!c || process.env.V) console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const [w, hh] of [[360, 640], [390, 800]]) for (const dark of [false, true]) {
    if (dark && w !== 360) continue; // tamsi tema – tik mažame ekrane (užtenka išdėstymui ir kontrastui patikrinti)
    const c = await b.newContext({ viewport: { width: w, height: hh }, hasTouch: true, colorScheme: dark ? 'dark' : 'light' });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text())) errs.push(m.text()); });
    await p.goto(URL); await p.evaluate(() => localStorage.setItem('iq-v1', JSON.stringify({ plays: { x: 1 } }))); await p.reload(); await p.waitForTimeout(200);
    for (const id of ids) for (const L of [0, 5]) {
      const tag = `${id} L${L} ${w}×${hh}${dark ? ' tamsi' : ''}`;
      const open = async () => { await p.evaluate(() => document.querySelectorAll('.overlay,.toast').forEach(o => o.remove()));
        await p.evaluate(i => { location.hash = ''; location.hash = i; }, id); await p.waitForTimeout(250);
        await p.evaluate(L => { const s = document.querySelector('#glv'); s.value = String(L); s.dispatchEvent(new Event('change')); }, L); await p.waitForTimeout(300);
        await p.evaluate(() => document.querySelector('#groot')._t.fast()); };
      const over = () => p.evaluate(() => { const o = document.querySelector('.overlay h2'); return o ? o.textContent : null; });
      const T = (fn, a) => p.evaluate(([fn, a]) => { const t = document.querySelector('#groot')._t; return t[fn](a); }, [fn, a]);
      const fit = async (when) => {
        const f = await p.evaluate(sel => { const e = document.querySelector(sel), r = e.getBoundingClientRect();
          const small = [...e.querySelectorAll('*')].filter(x => !(x instanceof SVGElement) && [...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && x.getBoundingClientRect().width > 0 && parseFloat(getComputedStyle(x).fontSize) < 12).map(x => x.className + ':' + getComputedStyle(x).fontSize);
          return { top: r.top, bot: r.bottom, sw: document.documentElement.scrollWidth, iw: innerWidth, ih: innerHeight, sy: scrollY, small }; }, AREA[id]);
        ok(f.top >= 0 && f.bot <= f.ih + 0.5 && f.sy === 0, `${tag}: laukas telpa ${when} (${Math.round(f.top)}–${Math.round(f.bot)} iš ${f.ih})`);
        ok(f.sw <= f.iw, `${tag}: be horizontalaus perpildymo ${when} (${f.sw})`);
        ok(!f.small.length, `${tag}: tekstas ≥ 12 px ${when} ${f.small.slice(0, 3).join(', ')}`);
      };
      const shot = async (k) => { if (process.env.SHOT) await p.screenshot({ path: path.join(process.env.SHOT, `${id}-${L}-${w}${dark ? 'd' : ''}-${k}.png`) }); };
      const waitPhase = async (ph) => { for (let k = 0; k < 200; k++) { if (await over()) return false; if (await T('phase') === ph) return true; await p.waitForTimeout(15); } return false; };
      // 1) tilpimas ir laimėjimas
      await open(); await fit('prieš pradedant');
      if (GO[id]) await p.click(GO[id]);
      let res = null, shotDone = false;
      for (let s = 0; s < 80 && !(res = await over()); s++) {
        if (id === 'paieska' || id === 'perjungimas') { if (!await waitPhase('show')) continue; if (!shotDone) { await fit('žaidžiant'); await shot('a'); shotDone = true; } await p.click(await T('ans')); }
        else if (id === 'pokyciai') { if (!await waitPhase('run')) continue; if (!shotDone) { await fit('žaidžiant'); await shot('a'); shotDone = true; } const [x, y] = await T('pt'); await p.mouse.click(x, y); await p.waitForTimeout(30); }
        else if (id === 'skaiciutiese') { if (!await waitPhase('run')) continue; const f = await T('truth'), [x, y] = await T('x', f); await p.mouse.click(x, y); if (!shotDone) { await fit('žaidžiant'); await shot('a'); shotDone = true; } await p.click('.st-ok'); }
        else if (id === 'trupmenos') { if (!await waitPhase('run')) continue; if (!shotDone) { await fit('žaidžiant'); await shot('a'); shotDone = true; } await p.click(`.tm-o[data-k="${await T('ans')}"]`); }
        else if (id === 'graza') { if (!await waitPhase('run')) continue; for (const v of await T('sol')) await p.click(`.gz-d[data-v="${v}"]`); if (!shotDone) { await fit('žaidžiant'); await shot('a'); shotDone = true; } await p.click('.gz-ok'); }
        await p.waitForTimeout(20);
      }
      ok(res === 'Puiku!' || res === 'Lygis įveiktas!', `${tag}: laimėta per sąsają (${res})`);
      // 2) pralaimėjimas
      await open(); if (GO[id]) await p.click(GO[id]); res = null; let wrongTaps = 0;
      for (let s = 0; s < 80 && !(res = await over()); s++) {
        if (id === 'paieska' || id === 'perjungimas') { if (!await waitPhase('show')) continue; await p.click(await T('wrong')); }
        else if (id === 'pokyciai') { if (!await waitPhase('run')) continue;
          if (wrongTaps < 3) { const [x, y] = await T('wrongPt'); await p.mouse.click(x, y); wrongTaps++; } else await p.click('.pc-skip'); await p.waitForTimeout(30); }
        else if (id === 'skaiciutiese') { if (!await waitPhase('run')) continue; const f = await T('truth'), [x, y] = await T('x', (f + .5) % 1); await p.mouse.click(x, y); await p.click('.st-ok'); }
        else if (id === 'trupmenos') { if (!await waitPhase('run')) continue; await p.click(`.tm-o[data-k="${((await T('ans')) + 1) % (await T('n'))}"]`); }
        else if (id === 'graza') { if (!await waitPhase('run')) continue; await p.locator('.gz-d:not([disabled])').first().click(); await p.click('.gz-ok'); }
        await p.waitForTimeout(20);
      }
      ok(res === 'Nepavyko', `${tag}: pralaimėta (${res})`);
      if (id === 'pokyciai') ok(wrongTaps === 3, `${tag}: trys klaidingi paspaudimai užbaigia sceną`);
    }
    ok(!errs.length, `${w}×${hh}${dark ? ' tamsi' : ''}: JS klaidų nėra ${errs.slice(0, 3).join(' | ')}`);
    await c.close();
  }
  await b.close();
  console.log(fails ? 'NEPAVYKO: ' + fails : 'DEMSKAI2 SĄSAJOS TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
})();
