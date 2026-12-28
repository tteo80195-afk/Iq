// Vietos žaidimui telefone testas:
// 1) visuose žaidimuose 390×800 viršutinė juosta ≤ 110 px, svetainės antraštė paslėpta;
// 2) šachmatų lenta, pokerio stalas su veiksmų mygtukais ir kryžiažodis su klaviatūra telpa be slinkimo 390×800 ir 360×640.
const { chromium } = require('playwright'); const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  const ids = await p.evaluate(() => IQ.games.map(g => g.id));
  let worst = 0, worstId = '';
  for (const id of ids) {
    await p.evaluate(i => { location.hash = i; }, id); await p.waitForTimeout(120);
    const r = await p.evaluate(() => ({ top: getComputedStyle(document.querySelector('.top')).display, bar: Math.round(document.querySelector('.gtop .gbar').getBoundingClientRect().bottom), menu: !!document.querySelector('#gmenu') && getComputedStyle(document.querySelector('#gmenu')).display !== 'none' }));
    if (r.bar > worst) { worst = r.bar; worstId = id; }
    if (r.top !== 'none' || r.bar > 110 || !r.menu) ok(false, `${id}: antraštė=${r.top}, juosta iki ${r.bar}px, meniu=${r.menu}`);
    await p.evaluate(() => { location.hash = ''; });
  }
  ok(worst <= 110, `visuose ${ids.length} žaidimų viršus ≤ 110 px (daugiausia ${worst}px – ${worstId})`);
  // pavadinimas ir būsena juostoje nenukerpami (360×640), juosta ≤ 56 px; patikrinama ir pradėjus žaidimą
  { const c2 = await b.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true }); const q = await c2.newPage();
    q.on('pageerror', e => errs.push(String(e)));
    await q.goto(URL); await q.evaluate(() => { localStorage.clear(); localStorage.setItem('iq-v1', JSON.stringify({ menuHint: 1 })); }); await q.reload(); await q.waitForTimeout(300);
    const bad = [];
    const meas = () => q.evaluate(() => { const h = document.querySelector('.gbar h1'), st = document.querySelector('#gst'), bar = document.querySelector('.gtop .gbar');
      return { bar: Math.round(bar.getBoundingClientRect().bottom), h1: h.scrollWidth > h.clientWidth + 1, st: st.textContent && st.scrollHeight > st.clientHeight + 1, stxt: st.textContent, name: h.textContent }; });
    for (const id of ids) {
      await q.evaluate(i => { location.hash = i; }, id); await q.waitForTimeout(250);
      let m = await meas(); const probs = [];
      if (m.bar > 56) probs.push('juosta ' + m.bar + 'px'); if (m.h1) probs.push('pavadinimas nukirptas'); if (m.st) probs.push('būsena nukirpta: „' + m.stxt + '“');
      const stb = q.locator('#groot button', { hasText: /^(Pradėti|Pradėti žaidimą|Žaisti)$/ }).first(); if (await stb.count()) { await stb.click().catch(() => {}); }
      await q.waitForTimeout(900); m = await meas();
      if (m.bar > 56) probs.push('juosta ' + m.bar + 'px (žaidžiant)'); if (m.st) probs.push('būsena nukirpta žaidžiant: „' + m.stxt + '“');
      if (probs.length) bad.push(id + ': ' + probs.join(', '));
      await q.evaluate(() => { location.hash = ''; document.querySelectorAll('.overlay').forEach(o => o.remove()); });
    }
    ok(!bad.length, `360×640: visų ${ids.length} žaidimų pavadinimas ir būsena matomi visi, juosta ≤ 56 px` + (bad.length ? '\n   ' + bad.join('\n   ') : ''));
    // patarimas apie meniu – tik kartą per visą naudojimą ir juostoje
    await q.evaluate(() => { localStorage.clear(); }); await q.reload(); await q.waitForTimeout(200);
    await q.evaluate(() => { location.hash = 'isklotine'; }); await q.waitForTimeout(600);
    const h1 = await q.evaluate(() => { const t = document.querySelector('.ghint'); if (!t) return null; const r = t.getBoundingClientRect(); return { b: Math.round(r.bottom), t: Math.round(r.top) }; });
    await q.evaluate(() => { location.hash = ''; }); await q.waitForTimeout(150); await q.evaluate(() => { location.hash = 'pjuvis'; }); await q.waitForTimeout(600);
    const h2 = await q.evaluate(() => !!document.querySelector('.ghint')); await q.reload(); await q.waitForTimeout(600);
    const h3 = await q.evaluate(() => !!document.querySelector('.ghint'));
    ok(h1 && h1.b <= 56 && !h2 && !h3, `patarimas „mygtuke ☰“ rodomas tik vieną kartą ir tik juostoje (${JSON.stringify(h1)}, antrame žaidime: ${h2}, po perkrovimo: ${h3})`);
    await c2.close(); }
  // lapas iš apačios
  await p.evaluate(() => { location.hash = 'kakuro'; }); await p.waitForTimeout(300);
  await p.click('#gmenu'); await p.waitForTimeout(350);
  const sh = await p.evaluate(() => { const r = document.querySelector('#gctl').getBoundingClientRect(); return { vis: r.top < innerHeight && r.bottom <= innerHeight + 1, tasks: document.querySelectorAll('#gctl .tk').length }; });
  ok(sh.vis && sh.tasks === 10, `meniu lapas atsidaro apačioje su 10 užduočių (${JSON.stringify(sh)})`);
  await p.click('#gctl .tk >> nth=3'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.querySelector('#gctl').classList.contains('open') && document.querySelector('.tk.cur').textContent === '4'), 'pasirinkus užduotį lapas užsidaro, pradėta 4 užduotis');
  await ctx.close();
  const inView = (sel) => `(()=>{ const e=document.querySelector('${sel}'); if(!e) return null; const r=e.getBoundingClientRect(); return {t:Math.round(r.top), b:Math.round(r.bottom), h:innerHeight, w:Math.round(r.width), sy:scrollY}; })()`;
  for (const [W, H] of [[390, 800], [360, 640]]) {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
    const q = await c.newPage(); q.on('pageerror', e => errs.push(String(e)));
    await q.goto(URL); await q.evaluate(() => { localStorage.clear(); localStorage.setItem('iq-v1', JSON.stringify({ plays: { sachmatai: 1, pokeris: 1, kryziazodis: 1 }, lvl: { kryziazodis: 5, pokeris: 5 } })); }); await q.reload();
    const fit = (r) => r && r.t >= 0 && r.b <= r.h && r.sy === 0;
    // šachmatai
    await q.evaluate(() => { location.hash = 'sachmatai'; }); await q.waitForTimeout(500);
    let r = await q.evaluate(inView('.sach-board')); ok(fit(r), `${W}×${H} šachmatų lenta telpa ${JSON.stringify(r)}`);
    // pokeris: laukiam, kol bus žaidėjo eilė
    await q.evaluate(() => { location.hash = 'pokeris'; }); await q.waitForTimeout(400);
    const st = q.locator('#groot button', { hasText: /Pradėti|Žaisti/ }).first(); if (await st.count()) { await st.click(); }
    await q.waitForFunction(() => [...document.querySelectorAll('.pok-acts button')].some(b => !b.disabled && b.offsetParent), null, { timeout: 30000 }).catch(() => {});
    await q.evaluate(() => scrollTo(0, 0)); await q.waitForTimeout(200);
    const pf = await q.evaluate(inView('.pok-felt')), pm = await q.evaluate(inView('.pok-me')), pa = await q.evaluate(inView('.pok-acts'));
    ok(fit(pf) && fit(pm) && fit(pa), `${W}×${H} pokerio stalas, tavo kortos ir mygtukai telpa ${JSON.stringify({ pf, pm, pa })}`);
    // kryžiažodis (sunkiausias lygis, didžiausia lentelė)
    await q.evaluate(() => { location.hash = 'kryziazodis'; }); await q.waitForTimeout(600); await q.evaluate(() => scrollTo(0, 0)); await q.waitForTimeout(200);
    const kg = await q.evaluate(inView('.kz-grid')), kd = await q.evaluate(inView('.kz-dock'));
    ok(fit(kg) && fit(kd) && kd.t >= kg.b - 1, `${W}×${H} kryžiažodis ir klaviatūra telpa ${JSON.stringify({ kg, kd })}`);
    await c.close();
  }
  ok(!errs.length, 'JS klaidų nėra ' + errs.slice(0, 3).join(' | '));
  await b.close();
  // 3) tinklo režimas (savarankiška versija, 2 telefonai): lentos su ryšio juosta telpa 390×800 ir 360×640 + pusės pasirinkimas
  try { const out = require('child_process').execFileSync('node', [path.join(__dirname, 'p2p-puse-telpa.js')], { encoding: 'utf8', timeout: 900000 });
    const fl = out.split('\n').filter(l => l.startsWith('FAIL')); ok(!fl.length, 'tinklo režimo lentos telpa ir pusės pasirinkimas veikia (p2p-puse-telpa.js)' + (fl.length ? ': ' + fl.join(' | ') : ''));
  } catch (e) { ok(false, 'p2p-puse-telpa.js: ' + String(e.stdout || e).split('\n').filter(l => l.startsWith('FAIL')).join(' | ')); }
  console.log(fails ? 'NEPAVYKO: ' + fails : 'TILPIMO TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
})();
