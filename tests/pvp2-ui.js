// Partija „pvp2“ (go, nardai, kinsaskes, vilkas): naršyklės testas.
//  1) 360×640 ir 390×800, lygiai 0 ir 5 bei 2 žaidėjų režimas: lenta su valdikliais telpa be slinkimo, nėra horizontalaus perpildymo;
//  2) 390×800: viena partija prieš kompiuterį (IQ 90) iki galo atsitiktiniais galimais ėjimais per root._t.moves() — rodomas laimėjimo/pralaimėjimo langas;
//     vilkui — abiem pusėm; IQ 150: kompiuterio atsakymas trunka < 1,5 s;
//  3) 390×800: viena 2 žaidėjų partija iki galo — „Partija baigta“, kompiuteris neina; JS klaidų nėra.
const { chromium } = require('playwright'); const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const AREA = { go: '.go-wrap', nardai: '.nd-wrap', kinsaskes: '.ks-wrap', vilkas: '.vk-wrap' };
const only = process.argv.slice(2), ids = only.length ? only : Object.keys(AREA);
const SP = 8; // laikmačiai greitinami (kaip pvp-zaisti.js)
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const [w, hh] of [[360, 640], [390, 800]]) {
    const c = await b.newContext({ viewport: { width: w, height: hh }, hasTouch: true });
    const p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.addInitScript(sp => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / sp, ...a); }, SP);
    await p.goto(URL); await p.evaluate(() => localStorage.setItem('iq-v1', JSON.stringify({ plays: { x: 1 } }))); await p.reload(); await p.waitForTimeout(200);
    const open = async (id, mode, L) => {
      await p.evaluate(() => document.querySelectorAll('.overlay,.toast').forEach(o => o.remove()));
      await p.evaluate(i => { location.hash = ''; location.hash = i; }, id); await p.waitForTimeout(250);
      await p.evaluate(v => { const s = document.querySelector('#gmode'); if (s.value !== v) { s.value = v; s.dispatchEvent(new Event('change')); } }, mode); await p.waitForTimeout(150);
      if (mode === 'ai') { await p.evaluate(L => { const s = document.querySelector('#glv'); s.value = String(L); s.dispatchEvent(new Event('change')); }, L); await p.waitForTimeout(250); }
    };
    const fit = async (id, tag) => {
      const f = await p.evaluate(sel => { const e = document.querySelector(sel), r = e.getBoundingClientRect(); return { top: r.top, bot: r.bottom, sw: document.documentElement.scrollWidth, iw: innerWidth, ih: innerHeight, sy: scrollY }; }, AREA[id]);
      ok(f.top >= 0 && f.bot <= f.ih + 0.5 && f.sy === 0, `${tag}: lenta su valdikliais telpa (${Math.round(f.top)}–${Math.round(f.bot)} iš ${f.ih})`);
      ok(f.sw <= f.iw, `${tag}: be horizontalaus perpildymo (${f.sw})`);
    };
    // žaidžia iki pabaigos atsitiktiniais galimais ėjimais; grąžina {h2, n, ai, why}
    const playOut = async (pick) => {
      let n = 0, why = '';
      for (let k = 0; k < 3000; k++) {
        let s = 'wait'; const t0 = Date.now();
        while (s === 'wait' && Date.now() - t0 < 20000) { s = await p.evaluate(() => { const T = document.querySelector('#groot')._t; if (document.querySelector('.overlay')) return 'over'; return T.ready() && T.moves().length ? 'ready' : 'wait'; }); if (s === 'wait') await p.waitForTimeout(15); }
        if (s === 'over') break; if (s === 'wait') { why = 'laukimo riba'; break; }
        const nSteps = await p.evaluate(pk => { const T = document.querySelector('#groot')._t, ms = T.moves(); let i = Math.floor(Math.random() * ms.length);
          if (pk) { const j = (0, eval)(pk)(ms, T); if (j != null) i = j; } window.__mv = ms[i]; return ms[i].length; }, pick ? pick.toString() : null);
        for (let j = 0; j < nSteps; j++) {
          await p.evaluate(j => { document.querySelectorAll('[data-tc]').forEach(e => e.removeAttribute('data-tc')); window.__mv[j].setAttribute('data-tc', '1'); }, j);
          try { await p.click('[data-tc="1"]', { timeout: 4000 }); } catch (e) { why = 'paspaudimas: ' + String(e).split('\n')[0]; break; }
        }
        if (why) break; n++;
      }
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const o = document.querySelector('.overlay h2'); return { h2: o ? o.textContent : null, sc: o ? o.parentElement.querySelector('.sc').textContent : '', ai: document.querySelector('#groot')._t.ai, nOv: document.querySelectorAll('.overlay').length }; });
      return Object.assign(r, { n, why });
    };
    const greedyKs = (ms, T) => { if (Math.random() > 0.8) return null; const t = T.turn(); let bi = null, bv = -99; ms.forEach((m, i) => { const g = (+m[0].dataset.z - +m[1].dataset.z) * (t ? -1 : 1) + Math.random() * 0.5; if (g > bv) { bv = g; bi = i; } }); return bi; };
    for (const id of ids) {
      for (const L of [0, 5]) { await open(id, 'ai', L); await fit(id, `${id} L${L} ${w}×${hh}`); }
      await open(id, 'pvp'); await fit(id, `${id} 2 žaid. ${w}×${hh}`);
      if (w !== 390) continue;
      // 2) partija prieš kompiuterį (IQ 90)
      const sides = id === 'vilkas' ? ['avys', 'vilkas'] : [null];
      for (const sd of sides) {
        await open(id, 'ai', 0);
        if (sd === 'vilkas') { await p.click('.vk-side .btn:nth-of-type(2)'); await p.waitForTimeout(200); }
        const r = await playOut(id === 'kinsaskes' ? greedyKs : null);
        ok(!r.why && r.nOv === 1 && ['Puiku!', 'Nepavyko', 'Pabaiga', 'Lygis įveiktas!'].includes(r.h2) && r.ai > 0, `${id}${sd ? ' (' + sd + ')' : ''} prieš kompiuterį: partija baigta (${r.h2}; ${r.n} ėj., kompiuteris ${r.ai}) ${r.sc.slice(0, 60)} ${r.why}`);
      }
      // IQ 150: kompiuterio atsakymo laikas
      await open(id, 'ai', 5);
      if (id === 'vilkas') { await p.click('.vk-side .btn:nth-of-type(1)'); await p.waitForTimeout(200); }
      for (let k = 0; k < 8; k++) {
        const t0 = Date.now(); let st = 'wait';
        while (Date.now() - t0 < 8000) { st = await p.evaluate(() => { const T = document.querySelector('#groot')._t; return document.querySelector('.overlay') ? 'over' : T.ready() && T.moves().length ? 'ready' : 'wait'; }); if (st !== 'wait') break; await p.waitForTimeout(10); }
        if (st !== 'ready') break;
        const nS = await p.evaluate(() => { const ms = document.querySelector('#groot')._t.moves(); window.__mv = ms[Math.floor(Math.random() * ms.length)]; return window.__mv.length; });
        for (let j = 0; j < nS; j++) { await p.evaluate(j => { document.querySelectorAll('[data-tc]').forEach(e => e.removeAttribute('data-tc')); window.__mv[j].setAttribute('data-tc', '1'); }, j); await p.click('[data-tc="1"]'); }
      }
      const am = await p.evaluate(() => { const T = document.querySelector('#groot')._t; return { n: T.ai, ms: T.aiMs }; });
      ok(am.n > 0 && am.ms < 1000, `${id} IQ 150: kompiuteris ėjo ${am.n} k., ilgiausias skaičiavimas ${am.ms} ms (< 1000)`);
      // 3) 2 žaidėjų partija
      await open(id, 'pvp');
      const r = await playOut(id === 'kinsaskes' ? greedyKs : null);
      ok(!r.why && r.nOv === 1 && r.h2 === 'Partija baigta' && r.ai === 0 && /^(Laimėjo|Lygiosios)/.test(r.sc), `${id} 2 žaidėjai: partija baigta (${r.n} ėj.) ${r.sc.slice(0, 70)} ${r.why}`);
    }
    ok(!errs.length, `${w}×${hh}: JS klaidų nėra ${errs.slice(0, 3).join(' | ')}`);
    await c.close();
  }
  await b.close();
  console.log(fails ? 'NEPAVYKO: ' + fails : 'PVP2 SĄSAJOS TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
})();
