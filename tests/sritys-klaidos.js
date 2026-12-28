// Anksčiau rastos klaidos, kad negrįžtų: node tests/sritys-klaidos.js
const { chromium } = require('playwright'); const path = require('path');
const url = f => 'file://' + path.resolve(__dirname, '..', f);
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 360, height: 640 } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const open = async (pg, page, method) => { await pg.goto(url(page + '.html') + '#' + method); await pg.reload(); await pg.waitForTimeout(150); };
  const store = () => p.evaluate(() => JSON.parse(localStorage.getItem('iq-sritys-v1')));

  // kito skirtuko įrašas neperrašomas sena kopija
  await open(p, 'eq', 'veidai');
  const p2 = await c.newPage(); await open(p2, 'iq', 'sukimas');
  await p2.evaluate(() => { const s = JSON.parse(localStorage.getItem('iq-sritys-v1')) || {}; s.hist = { 'iq.sukimas': [{ d: '2026-01-01', l: 1, p: 50, t: '' }] }; localStorage.setItem('iq-sritys-v1', JSON.stringify(s)); });
  await p.waitForTimeout(200); await p.click('.sr-lv[aria-label="2 lygis"]');
  if (!((await store()).hist || {})['iq.sukimas']) bad('kito skirtuko rezultatai dingo');
  await p2.close();

  // dvigubas paspaudimas neatsako į kitą klausimą
  await open(p, 'mq', 'priesinga');
  await p.click('.sr-start'); await p.waitForTimeout(100);
  if (await p.locator('.sr-opt').count()) {
    await p.locator('.sr-opt').first().click();
    await p.locator('.sr-next').dblclick(); await p.waitForTimeout(150);
    if (await p.locator('.sr-fb').count()) bad('dvigubas paspaudimas „Toliau“ atsakė į kitą klausimą');
  }

  // „Baigti anksčiau“ suveikia iškart
  await open(p, 'eq', 'kvepavimas');
  await p.click('.sr-lv[aria-label="6 lygis"]'); await p.click('.sr-start');
  await p.click('.sr-box .btn:has-text("Toliau")');
  await p.waitForTimeout(2000);
  const box = await p.locator('.sr-box .iq-match').boundingBox();
  if (!box || box.y < 0 || box.y + box.height > 641) bad('„Iškvėpiau“ nematomas 360×640');
  await p.click('.sr-box .btn:has-text("Baigti anksčiau")'); await p.waitForTimeout(600);
  if (!/O dabar/.test(await p.locator('.sr-box').innerText())) bad('„Baigti anksčiau“ nesuveikė iškart');

  // sugadinta saugykla nesulaužo puslapių
  for (const [k, v, page, hash, sel] of [
    ['iq-sritys-v1', '5', 'iq', 'sukimas', '.sr-start'],
    ['iq-sritys-v1', '{"plan":5,"lvl":{"iq.sukimas":9},"hist":{"iq.sukimas":[null]}}', 'iq', 'sukimas', '.sr-start'],
    ['iq-sritys-v1', '{"hist":{"iq.sukimas":[null]}}', 'index', '', '#ms-savaite li, .wkp li, a[href="iq.html"]'],
    ['iq-savaite-v1', '{"items":"abcdefg"}', 'index', '', 'a[href="iq.html"]'],
    ['iq-v1', '5', 'index', '', 'a[href="iq.html"]'],
  ]) {
    await p.goto(url('iq.html')); await p.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [k, v]);
    await p.goto(url(page + '.html') + '#' + hash); await p.reload(); await p.waitForTimeout(400);
    if (!await p.locator(sel).count()) bad(`sugadinta ${k}=${v}: ${page} neatsidaro`);
    if (await p.locator('text=Kraunama…').isVisible().catch(() => false)) bad(`sugadinta ${k}=${v}: ${page} liko „Kraunama…“`);
  }
  await p.goto(url('iq.html') + '#%'); await p.reload(); await p.waitForTimeout(200);
  if ((await p.locator('#sr').innerText()).trim().length < 20) bad('iq.html#% rodo tuščią puslapį');

  if (errs.length) bad('JS klaidos: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(fails ? `KLAIDŲ TESTAI NEPRAĖJO (${fails})` : 'KLAIDŲ TESTAI PRAĖJO');
  process.exit(fails ? 1 : 0);
})();
