// Partija „pojuciai2“: garsokryptis, akordai, sekimas, takelis — telefono ekranuose (360×640, 390×800), lygiai IQ 90 ir IQ 150.
// Tikrinama: žaidimo laukas telpa be slinkimo, nėra horizontalaus išlindimo, viena užduotis įveikiama per sąsają (laimėjimo langas),
// kita pralaimima; JS klaidų nėra. Garsas naršyklėje be garsiakalbių negirdimas, todėl garso žaidimuose atsakoma pagal root._t
// (teisingo / klaidingo mygtuko selektorius) tikrais paspaudimais. Judesio žaidimuose naudojami tikri pelės judesiai:
// takelyje vedama tunelio vidurio linija (laimėjimas) arba statmenai per sieną (pralaimėjimas); sekime pradžia tikru judesiu,
// toliau — pagreitintas laikas su automatiniu sekėju (root._t.auto) arba žymekliu toli nuo taikinio.
const { chromium } = require('playwright'); const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const IDS = process.argv.slice(2).length ? process.argv.slice(2) : ['garsokryptis', 'akordai', 'sekimas', 'takelis'];
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c || process.env.V) console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [W, H] of [[360, 640], [390, 800]]) {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(W + ' ' + String(e)));
    await p.goto(URL); await p.evaluate(() => localStorage.setItem('iq-v1', JSON.stringify({ plays: { x: 1 } }))); await p.reload(); await p.waitForTimeout(300);
    const overlay = () => p.evaluate(() => { const o = document.querySelector('.overlay h2'); return o ? o.textContent : null; });
    for (const id of IDS) for (const L of [0, 5]) for (const want of ['win', 'lose']) {
      const tag = `${id} L${L} ${W}×${H} ${want}`;
      await p.evaluate(i => { document.querySelectorAll('.overlay').forEach(o => o.remove()); location.hash = i; }, id); await p.waitForTimeout(250);
      await p.evaluate(l => { const s = document.querySelector('#glv'); s.value = l; s.dispatchEvent(new Event('change')); }, L); await p.waitForTimeout(200);
      await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));
      const go = p.locator('#groot button', { hasText: /^Pradėti$/ }).first();
      if (!(await go.count())) { ok(false, tag + ': nėra „Pradėti“'); continue; }
      await go.click(); await p.waitForTimeout(200);
      const fit = async ph => {
        const r = await p.evaluate(() => { const t = document.querySelector('#groot')._t, a = t && document.querySelector(t.area); if (!a) return null; window.scrollTo(0, 0);
          const q = a.getBoundingClientRect(); return { bottom: Math.round(q.bottom), right: Math.round(q.right), left: Math.round(q.left), sw: document.documentElement.scrollWidth, iw: innerWidth, ih: innerHeight }; });
        if (!r) { ok(false, `${tag} ${ph}: nėra žaidimo lauko`); return; }
        ok(r.bottom <= r.ih && r.left >= 0 && r.right <= r.iw, `${tag} ${ph}: laukas telpa (apačia ${r.bottom}/${r.ih}, dešinė ${r.right}/${r.iw})`);
        ok(r.sw <= r.iw, `${tag} ${ph}: nėra horizontalaus slinkimo (${r.sw}/${r.iw})`);
      };
      let res = null;
      if (id === 'garsokryptis' || id === 'akordai') {
        let fitted = false;
        for (let it = 0; it < 400 && !res; it++) {
          res = await overlay(); if (res) break;
          const sels = await p.evaluate(w => { const t = document.querySelector('#groot')._t; if (!t) return []; t.skip(); return t[w === 'win' ? 'good' : 'bad'](); }, want);
          if (!sels.length) { await p.waitForTimeout(120); continue; }
          if (!fitted && await p.evaluate(() => document.querySelector('#groot')._t.phase === 'answer')) { fitted = true; if (want === 'win') await fit('atsakymas'); }
          for (const s of sels) {
            if (await p.evaluate(() => !!document.querySelector('.overlay'))) break;
            await p.locator(s).first().click({ timeout: 3000 }).catch(e => ok(false, `${tag}: nepavyko paspausti ${s}: ${String(e).split('\n')[0]}`));
            await p.waitForTimeout(40);
          }
          await p.waitForTimeout(80);
        }
      } else if (id === 'sekimas') {
        if (want === 'win') await fit('žaidimas');
        const tg = await p.evaluate(() => document.querySelector('#groot')._t.target());
        await p.mouse.move(tg.x + 20, tg.y + 60); await p.mouse.move(tg.x, tg.y, { steps: 4 });
        await p.waitForTimeout(100);
        ok(await p.evaluate(() => document.querySelector('#groot')._t.phase) === 'run', `${tag}: tikras pelės judesys ant taikinio paleidžia laiką`);
        if (want === 'win') for (let i = 0; i < 15; i++) { const q = await p.evaluate(() => document.querySelector('#groot')._t.target()); await p.mouse.move(q.x, q.y); await p.waitForTimeout(16); }
        const sc0 = await p.evaluate(() => document.querySelector('#groot')._t.score.pct);
        if (want === 'win') ok(sc0 > 0, `${tag}: tikri judesiai užskaitomi kaip buvimas ant taikinio (${sc0} %)`);
        await p.evaluate(w => { const t = document.querySelector('#groot')._t; t.auto(w === 'win' ? 'follow' : 'away'); t.speed(20); }, want);
        for (let i = 0; i < 100 && !res; i++) { await p.waitForTimeout(100); res = await overlay(); }
      } else if (id === 'takelis') {
        if (want === 'win') await fit('žaidimas');
        if (want === 'win') {
          const d = await p.evaluate(() => document.querySelector('#groot')._t.dot());
          await p.mouse.move(d[0], d[1]); await p.mouse.down();
          const pts = await p.evaluate(() => document.querySelector('#groot')._t.path(3, 4));
          for (const q of pts) await p.mouse.move(q[0], q[1]);
          await p.mouse.up();
          ok(await p.evaluate(() => document.querySelector('#groot')._t.lives) === (L === 5 ? 1 : 3), `${tag}: vedant vidurio linija gyvybės neprarastos`);
        } else {
          for (let k = 0; k < 5; k++) {
            if (await overlay()) break;
            const d = await p.evaluate(() => document.querySelector('#groot')._t.dot());
            await p.mouse.move(d[0], d[1]); await p.mouse.down();
            const o = await p.evaluate(() => document.querySelector('#groot')._t.out());
            await p.mouse.move(o[0], o[1], { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150);
          }
        }
        for (let i = 0; i < 30 && !res; i++) { await p.waitForTimeout(100); res = await overlay(); }
      }
      for (let i = 0; i < 20 && !res; i++) { await p.waitForTimeout(100); res = await overlay(); }
      ok(want === 'win' ? /Puiku|įveiktas/.test(res || '') : /Nepavyko/.test(res || ''), `${tag}: rezultatas „${res}“`);
    }
    await c.close();
  }
  ok(!errs.length, 'JS klaidų nėra ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`patikrinimų: ${n}`);
  console.log(fails ? 'NEPAVYKO: ' + fails : 'POJUCIAI2 SĄSAJOS TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
})();
