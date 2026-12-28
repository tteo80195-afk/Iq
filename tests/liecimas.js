// Telefono (360×640) tinkamumo testas visiems žaidimams:
//  1) matomi mygtukai ne mažesni nei 28 px (lietimo plotas);
//  2) kortų kampų ženklai (rangas ir rūšis) ne mažesni nei 12 px, rašto spalva kontrastinga.
const { chromium } = require('playwright'); const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const only = process.argv.slice(2);
let fails = 0; const ok = (c, m) => { if (!c || process.env.V) console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  const ids = only.length ? only : await p.evaluate(() => IQ.games.map(g => g.id));
  let checked = 0, cardsSeen = 0;
  for (const id of ids) {
    await p.evaluate(i => { location.hash = i; }, id); await p.waitForTimeout(500);
    // paspaudžiam „Pradėti“, jei yra, kad matytume žaidimo valdiklius
    const st = p.locator('#groot button', { hasText: /^(Pradėti|Pradėti žaidimą|Žaisti)$/ }).first(); if (await st.count()) { await st.click().catch(() => {}); await p.waitForTimeout(500); }
    const r = await p.evaluate(() => {
      const vis = e => { const s = getComputedStyle(e), q = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && q.width > 0 && q.height > 0 && !e.closest('.gctl') && !e.closest('details:not([open])'); };
      const small = [...document.querySelectorAll('#groot button, #groot [role=button]')].filter(vis).filter(e => { const q = e.getBoundingClientRect(); return Math.min(q.width, q.height) < 28; })
        .map(e => (e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + '×' + Math.round(e.getBoundingClientRect().height));
      const lum = c => { const m = c.match(/[\d.]+/g).map(Number); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
      const corners = [...document.querySelectorAll('#groot .crd:not(.back) .cr')].filter(e => e.getBoundingClientRect().width > 0);
      let minFs = 99, minCon = 99;
      for (const e of corners) { const fs = parseFloat(getComputedStyle(e).fontSize), fi = e.querySelector('i') ? parseFloat(getComputedStyle(e.querySelector('i')).fontSize) : fs; minFs = Math.min(minFs, fs, fi);
        const fg = lum(getComputedStyle(e).color), bg = lum(getComputedStyle(e.closest('.crd')).backgroundColor); const con = (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05); minCon = Math.min(minCon, con); }
      return { small, cards: corners.length, minFs, minCon: Math.round(minCon * 10) / 10 };
    });
    checked++;
    ok(!r.small.length, `${id}: mygtukai < 28 px: ${r.small.length} ${r.small.slice(0, 4).join(', ')}`);
    if (r.cards) { cardsSeen++; ok(r.minFs >= 12 && r.minCon >= 4.5, `${id}: kortų ženklai ${r.minFs}px, kontrastas ${r.minCon}`); }
    await p.evaluate(() => { location.hash = ''; document.querySelectorAll('.overlay').forEach(o => o.remove()); });
  }
  ok(!errs.length, 'JS klaidų nėra ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`patikrinta žaidimų: ${checked}, su kortomis: ${cardsSeen}`);
  console.log(fails ? 'NEPAVYKO: ' + fails : 'LIETIMO IR KORTŲ TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
})();
