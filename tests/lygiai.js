// Lygių numeriai: node tests/lygiai.js
// Niekur ekrane nėra „IQ 90“ tipo lygių; anksčiau išsaugoti rezultatai (iq-v1) lieka nepakitę ir rodomi kaip 1–6 lygiai.
const { chromium } = require('playwright'); const path = require('path');
const url = 'file://' + path.resolve(__dirname, '..', 'index.html');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const BAD = /IQ\s*~?\s*\d|IQ lyg|IQ 90/;

(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 800 } });
  // senas įrašas: matrica – 1 ir 2 lygiai pilni, 3 lygyje 5 iš 10
  const old = { best: {}, plays: { matrica: 25 }, wins: { matrica: 25 }, days: {}, xp: 500, lvl: { matrica: 2 }, mask: { matrica: [1023, 1023, 31, 0, 0, 0] }, bl: { matrica: [5, 6, 7] },
    log: [{ g: 'matrica', l: 0, w: 1, t: Date.now() }, { g: 'matrica', l: 2, w: 1, t: Date.now() }] };
  await c.addInitScript(o => { if (!localStorage.getItem('iq-v1')) localStorage.setItem('iq-v1', JSON.stringify(o)); }, old);
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const text = () => p.evaluate(() => document.body.textContent);
  await p.goto(url); await p.waitForTimeout(400);
  let t = await text(); ok(!BAD.test(t), 'pradžia: liko „IQ“ lygis'); ok(/~2,5\s*vidutinis sunkumo lygis \(iš 6\)/.test(t), 'pradžia: vidutinis lygis 2,5');
  await p.goto(url + '#progresas'); await p.waitForTimeout(400);
  t = await text(); ok(!BAD.test(t), 'apžvalga: liko „IQ“ lygis: ' + (t.match(BAD) || [''])[0]);
  ok(/3 lygis( ·)? 5\/10/.test(t), 'apžvalga: matrica rodoma „3 lygis 5/10“'); ok(/vidutinis įveiktų užduočių lygis 2\./.test(t), 'apžvalga: 7 dienų vidurkis 2');
  await p.setViewportSize({ width: 360, height: 640 });
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 360, 'apžvalga 360 px slenka į šoną');
  await p.goto(url + '#matrica'); await p.waitForTimeout(400);
  const opts = await p.locator('#glv option').allTextContents();
  ok(opts.length === 6 && opts[0] === '1 lygis · Pradinis (10/10)' && opts[2].startsWith('3 lygis') && opts[2].endsWith('(5/10)') && opts[5].startsWith('6 lygis · Meistras'), 'lygių sąrašas: ' + opts.join(' | '));
  const ids = await p.evaluate(() => IQ.games.map(g => g.id));
  for (const id of ids) {
    await p.goto(url + '#' + id); await p.waitForTimeout(60);
    t = await text(); const m = t.match(new RegExp('.{0,30}(' + BAD.source + ').{0,30}'));
    ok(!m, id + ': ' + (m || [''])[0]);
  }
  const s = await p.evaluate(() => JSON.parse(localStorage.getItem('iq-v1')));
  for (const k of ['mask', 'bl', 'wins']) ok(JSON.stringify(s[k].matrica) === JSON.stringify(old[k].matrica), 'seni duomenys pakito: ' + k);
  ok(!errs.length, 'JS klaidos: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(fails ? `LYGIŲ TESTAI NEPRAĖJO (${fails})` : `LYGIŲ TESTAI PRAĖJO (${ids.length} žaidimų)`);
  process.exit(fails ? 1 : 0);
})();
