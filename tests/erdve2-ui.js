// Partija „erdve2“: naršyklės testas. Kiekvienam žaidimui, lygiams 0 ir 5, ekranams 360×640 ir 390×800:
// žaidimo laukas telpa be slinkimo, nėra horizontalaus perpildymo, viena užduotis laimima per sąsają, viena pralaimima; JS klaidų nėra.
const { chromium } = require('playwright'); const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const AREA = { isklotine: '.ik-wrap', kitapuse: '.kp-wrap', pjuvis: '.pj-wrap', tangramas: '.tg-wrap', grandine: '.gr-wrap', sinonimai: '.sn-wrap' };
const only = process.argv.slice(2), ids = only.length ? only : Object.keys(AREA);
let fails = 0; const ok = (c, m) => { if (!c || process.env.V) console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const [w, hh] of [[360, 640], [390, 800]]) {
    const c = await b.newContext({ viewport: { width: w, height: hh }, hasTouch: true });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text())) errs.push(m.text()); }); // kitų partijų dar nesukurti failai — ne mūsų klaida
    await p.goto(URL); await p.evaluate(() => localStorage.setItem('iq-v1', JSON.stringify({ plays: { x: 1 } }))); await p.reload(); await p.waitForTimeout(200);
    for (const id of ids) for (const L of [0, 5]) {
      const tag = `${id} L${L} ${w}×${hh}`;
      const open = async () => { await p.evaluate(() => document.querySelectorAll('.overlay,.toast').forEach(o => o.remove()));
        await p.evaluate(i => { location.hash = ''; location.hash = i; }, id); await p.waitForTimeout(250);
        await p.evaluate(L => { const s = document.querySelector('#glv'); s.value = String(L); s.dispatchEvent(new Event('change')); }, L); await p.waitForTimeout(350); };
      const over = () => p.evaluate(() => { const o = document.querySelector('.overlay h2'); return o ? o.textContent : null; });
      // 1) tilpimas
      await open();
      const fit = await p.evaluate(sel => { const e = document.querySelector(sel), r = e.getBoundingClientRect(); return { top: r.top, bot: r.bottom, sw: document.documentElement.scrollWidth, iw: innerWidth, ih: innerHeight, sy: scrollY }; }, AREA[id]);
      ok(fit.top >= 0 && fit.bot <= fit.ih + 0.5 && fit.sy === 0, `${tag}: laukas telpa (${Math.round(fit.top)}–${Math.round(fit.bot)} iš ${fit.ih})`);
      ok(fit.sw <= fit.iw, `${tag}: be horizontalaus perpildymo (${fit.sw})`);
      // 2) laimėjimas per sąsają
      let res = null;
      if (id === 'tangramas') {
        const before = await p.evaluate(() => document.querySelector('.tg-p').getAttribute('points'));
        const bb = await p.locator('.tg-p').first().boundingBox();
        const pt = await p.evaluate(() => { const e = document.querySelector('.tg-p'), s = e.ownerSVGElement, P = e.getAttribute('points').split(' ').map(q => q.split(',').map(Number)), c = [P.reduce((a, q) => a + q[0], 0) / P.length, P.reduce((a, q) => a + q[1], 0) / P.length], m = s.getScreenCTM(); return [c[0] * m.a + m.e, c[1] * m.d + m.f]; });
        await p.mouse.move(pt[0], pt[1]); await p.mouse.down(); await p.mouse.move(pt[0] - 40, pt[1] - 120, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(100);
        const after = await p.evaluate(() => document.querySelector('.tg-p').getAttribute('points'));
        ok(bb && before !== after, `${tag}: dalį galima tempti pele`);
        await p.click('.tg-ctl .btn'); // sukti pažymėtą
        for (let k = 0; k < 7; k++) await p.evaluate(k => document.querySelector('#groot')._t.place(k), k);
        await p.waitForTimeout(300); res = await over();
      } else if (id === 'grandine') {
        for (let s = 0; s < 20 && !(res = await over()); s++) {
          const [cur, nx] = await p.evaluate(() => { const t = document.querySelector('#groot')._t; return [t.cur(), t.step()]; });
          const i = [...cur].findIndex((ch, k) => ch !== nx[k]);
          await p.locator('.gr-t').nth(i).click(); await p.locator(`.gr-k[data-l="${nx[i]}"]`).click(); await p.waitForTimeout(80);
        }
      } else {
        for (let s = 0; s < 12 && !(res = await over()); s++) { const k = await p.evaluate(() => document.querySelector('#groot')._t.ok()); await p.locator(`[data-opt="${k}"]`).click(); await p.waitForTimeout(650); }
      }
      ok(res === 'Puiku!' || res === 'Lygis įveiktas!', `${tag}: laimėta per sąsają (${res})`);
      // 3) pralaimėjimas
      await open(); res = null;
      if (id === 'tangramas') { await p.evaluate(() => document.querySelector('#groot')._t.expire()); await p.waitForTimeout(700); res = await over(); }
      else if (id === 'grandine') {
        for (let s = 0; s < 30 && !(res = await over()); s++) {
          const [cur, nx] = await p.evaluate(() => { const t = document.querySelector('#groot')._t; return [t.cur(), t.away() || t.step()]; });
          const i = [...cur].findIndex((ch, k) => ch !== nx[k]);
          await p.locator('.gr-t').nth(i).click(); await p.locator(`.gr-k[data-l="${nx[i]}"]`).click(); await p.waitForTimeout(80);
        }
      } else {
        for (let s = 0; s < 12 && !(res = await over()); s++) { const [k, n] = await p.evaluate(() => { const t = document.querySelector('#groot')._t; return [t.ok(), t.q().opts.length]; }); await p.locator(`[data-opt="${(k + 1) % n}"]`).click(); await p.waitForTimeout(1500); }
      }
      ok(res === 'Nepavyko', `${tag}: pralaimėta (${res})`);
    }
    ok(!errs.length, `${w}×${hh}: JS klaidų nėra ${errs.slice(0, 3).join(' | ')}`);
    await c.close();
  }
  await b.close();
  console.log(fails ? 'NEPAVYKO: ' + fails : 'ERDVE2 SĄSAJOS TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
})();
