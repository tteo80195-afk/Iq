// Partija „atmintis2“: vietos, veidai, istorija, trukdziai, marsrutas, pirkiniai.
// Telefono ekranuose (360×640, 390×800), lygiai IQ 90 ir IQ 150: žaidimo laukas telpa be slinkimo, nėra horizontalaus
// išlindimo, viena užduotis per sąsają įveikiama (laimėjimo langas), kita pralaimima; JS klaidų nėra.
// Žaidimai testui atveria root._t: area (žaidimo lauko selektorius), skip() (praleisti įsiminimo laiką),
// good()/bad() — selektorių sąrašas, kuriuos paspaudus atsakoma teisingai / klaidingai.
const { chromium } = require('playwright'); const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const IDS = process.argv.slice(2).length ? process.argv.slice(2) : ['vietos', 'veidai', 'istorija', 'trukdziai', 'marsrutas', 'pirkiniai'];
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c || process.env.V) console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [W, H] of [[360, 640], [390, 800]]) {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(W + ' ' + String(e)));
    await p.goto(URL); await p.evaluate(() => localStorage.setItem('iq-v1', JSON.stringify({ plays: { x: 1 } }))); await p.reload(); await p.waitForTimeout(300);
    for (const id of IDS) for (const L of [0, 5]) for (const want of ['win', 'lose']) {
      const tag = `${id} L${L} ${W}×${H} ${want}`;
      await p.evaluate(i => { document.querySelectorAll('.overlay').forEach(o => o.remove()); location.hash = i; }, id); await p.waitForTimeout(250);
      await p.evaluate(l => { const s = document.querySelector('#glv'); s.value = l; s.dispatchEvent(new Event('change')); }, L); await p.waitForTimeout(200);
      await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));
      const go = p.locator('#groot button', { hasText: /^Pradėti$/ }).first();
      if (!(await go.count())) { ok(false, tag + ': nėra „Pradėti“'); continue; }
      await go.click(); await p.waitForTimeout(150);
      const fit = async ph => {
        const r = await p.evaluate(() => { const t = document.querySelector('#groot')._t, a = t && document.querySelector(t.area); if (!a) return null; window.scrollTo(0, 0);
          const q = a.getBoundingClientRect(); return { bottom: Math.round(q.bottom), right: Math.round(q.right), left: Math.round(q.left), sw: document.documentElement.scrollWidth, iw: innerWidth, ih: innerHeight }; });
        if (!r) { ok(false, `${tag} ${ph}: nėra žaidimo lauko`); return; }
        ok(r.bottom <= r.ih && r.left >= 0 && r.right <= r.iw, `${tag} ${ph}: laukas telpa (apačia ${r.bottom}/${r.ih}, dešinė ${r.right}/${r.iw})`);
        ok(r.sw <= r.iw, `${tag} ${ph}: nėra horizontalaus slinkimo (${r.sw}/${r.iw})`);
      };
      if (want === 'win') await fit('įsiminimas');
      let fitted = false, res = null;
      for (let it = 0; it < 400 && !res; it++) {
        res = await p.evaluate(() => { const o = document.querySelector('.overlay h2'); return o ? o.textContent : null; });
        if (res) break;
        const sels = await p.evaluate(w => { const t = document.querySelector('#groot')._t; if (!t) return []; t.skip(); return t[w === 'win' ? 'good' : 'bad'](); }, want);
        if (!sels.length) { await p.waitForTimeout(120); continue; }
        if (!fitted && want === 'win') { fitted = true; await fit('atkūrimas'); }
        for (const s of sels) {
          if (await p.evaluate(() => !!document.querySelector('.overlay'))) break;
          await p.locator(s).first().click({ timeout: 3000 }).catch(e => ok(false, `${tag}: nepavyko paspausti ${s}: ${String(e).split('\n')[0]}`));
          await p.waitForTimeout(40);
        }
        await p.waitForTimeout(80);
      }
      ok(want === 'win' ? /Puiku|įveiktas/.test(res || '') : /Nepavyko/.test(res || ''), `${tag}: rezultatas „${res}“`);
    }
    await c.close();
  }
  ok(!errs.length, 'JS klaidų nėra ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`patikrinimų: ${n}`);
  console.log(fails ? 'NEPAVYKO: ' + fails : 'ATMINTIS2 SĄSAJOS TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
})();
