// Tinklo režimas (savarankiška versija): šeimininko pusės pasirinkimas (pusė / atsitiktinai) ir
// lentų tilpimas be slinkimo 390×800 ir 360×640 abiejuose telefonuose (su ryšio juosta).
const { chromium } = require('playwright'); const L = require('./p2p-lib.js');
const { ok, done } = L.harness();
const BOARD = { sachmatai: '.sach-board', saskes: '.sas-board', barikada: '.bar-svg' };
const PLAN = [ // [žaidimas, ekranas, pasirinkimas]
  ['sachmatai', [390, 800], '1'], ['sachmatai', [360, 640], 'r'],
  ['saskes', [390, 800], '0'], ['saskes', [360, 640], '1'],
  ['barikada', [390, 800], '1'], ['barikada', [360, 640], 'r'],
];
(async () => {
  const S = await L.start(); const b = await chromium.launch(); const errs = [];
  for (const [id, [W, Hh], pref] of PLAN) {
    const mk = async () => { const c = await b.newContext({ viewport: { width: W, height: Hh }, hasTouch: true, isMobile: true });
      await c.addInitScript(id => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i', '1'); localStorage.setItem('iq-v1', JSON.stringify({ mode: { [id]: 'net' }, plays: { [id]: 1 } })); localStorage.setItem('iq-p2p-v1', JSON.stringify({ local: true })); } }, id);
      const p = await c.newPage(); p.on('pageerror', e => errs.push(id + ': ' + e)); return [c, p]; };
    const [cH, H] = await mk(), [cG, G] = await mk();
    await H.goto(S.url + '#' + id);
    const sides = await H.$$eval('.p2p-side .btn', bs => bs.map(b => b.textContent));
    await H.click(`.p2p-side .btn[data-v="${pref}"]`);
    await H.click('.p2p-ghost');
    const link = await L.offerLink(H); await G.goto(link);
    const ans = await L.answerLink(G); await H.fill('.p2p-in input', ans); await H.click('.p2p-accept');
    await H.waitForSelector('.p2p-gbar:not(.lost) b', { timeout: 20000 }); await G.waitForSelector('.p2p-gbar:not(.lost) b', { timeout: 20000 });
    await L.sleep(400);
    const hs = await H.locator('.p2p-gbar b').textContent(), gs = await G.locator('.p2p-gbar b').textContent();
    const want = pref === 'r' ? null : sides[+pref];
    ok(hs !== gs && sides.includes(hs) && sides.includes(gs) && (want == null || hs === want),
      `${id} ${W}×${Hh}: pasirinkta „${pref === 'r' ? 'Atsitiktinai' : want}“ → šeimininkas ${hs}, svečias ${gs}`);
    // eina tik tas telefonas, kurio pusė pradeda (pirmoji pusė)
    const can = async P => P.evaluate(() => { const t = document.querySelector('#groot')._t; return !!(t && t.ready() && t.moves().length); });
    await L.sleep(300);
    const [ch, cg] = [await can(H), await can(G)], firstIsHost = hs === sides[0];
    ok(ch === firstIsHost && cg === !firstIsHost, `${id} ${W}×${Hh}: ėjimą gali daryti tik ${sides[0]} (šeimininkas: ${ch}, svečias: ${cg})`);
    // tilpimas abiejuose telefonuose
    for (const [P, who] of [[H, 'šeimininkas'], [G, 'svečias']]) {
      await P.evaluate(() => scrollTo(0, 0)); await L.sleep(150);
      const r = await P.evaluate(([sel]) => { const e = document.querySelector(sel), bar = document.querySelector('.p2p-gbar'); const a = e.getBoundingClientRect(), c = bar.getBoundingClientRect();
        return { t: Math.round(a.top), b: Math.round(a.bottom), bar: Math.round(c.bottom), h: innerHeight, sy: scrollY, sw: document.documentElement.scrollWidth }; }, [BOARD[id]]);
      ok(r.t >= 0 && r.b <= r.h && r.sy === 0 && r.sw <= W && r.bar <= r.t + 1, `${id} ${W}×${Hh}: ${who} – lenta telpa be slinkimo ${JSON.stringify(r)}`);
    }
    await cH.close(); await cG.close();
  }
  ok(!errs.length, 'JS klaidų nėra ' + errs.slice(0, 3).join(' | '));
  await b.close(); S.close(); done();
})();
