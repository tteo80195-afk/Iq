// Naujoko kelio testas (360×640): node tests/sritys-naujokas.js
// Po „Toliau“ matyti naujas ekranas; paaiškinimas ir mygtukas matomi; teisingas atsakymas pasakomas žodžiais;
// „Enter“ veikia; nėra tuščių žingsnių; tylių mygtukų nėra.
const { chromium } = require('playwright'); const path = require('path');
const url = f => 'file://' + path.resolve(__dirname, '..', f);
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
  await c.addInitScript(() => { window.SR_SPEED = 25; });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const open = async (page, method, level) => {
    await p.goto(url(page + '.html') + '#' + method); await p.reload(); await p.waitForTimeout(150);
    await p.click(`.sr-lv[aria-label="${level} lygis"]`); await p.click('.sr-start'); await p.waitForTimeout(150);
  };
  const box = () => p.locator('.sr-box').innerText();
  // ar elementas matomas ekrane
  const seen = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= -1 && r.bottom <= innerHeight + 1; }, sel);
  const click = async sel => { await p.click(sel); await p.waitForTimeout(120); };

  // 1) po „Toliau“ naujas klausimas matomas, o po atsakymo – paaiškinimas ir „Toliau“
  for (const [page, method, level] of [['iq', 'desningumai', 1], ['eq', 'veidai', 1], ['eq', 'perkainojimas', 1], ['sq', 'uzkalbink', 1], ['cq', 'asociacijos', 1], ['iq', 'sukimas', 1]]) {
    const where = `${page}#${method}`;
    await open(page, method, level);
    for (let i = 0; i < 30 && !await p.locator('.sr-box .sr-opt:not([disabled])').count(); i++) await p.locator('.sr-box .btn').first().click().catch(() => {});
    let wrongSeen = false;
    for (let q = 0; q < 4; q++) {
      if (await p.locator('.sr-result').count()) break;
      const n = await p.locator('.sr-box .sr-opt:not([disabled])').count();
      if (!n) break;
      await p.locator('.sr-box .sr-opt').nth(q % n).scrollIntoViewIfNeeded(); await p.locator('.sr-box .sr-opt').nth(q % n).click(); await p.waitForTimeout(120);
      if (!await p.locator('.sr-box .sr-next').count()) { await p.waitForTimeout(150); continue; }
      if (!await seen('.sr-box .sr-next')) bad(`${where}: po atsakymo „Toliau“ už ekrano`);
      const fb = await p.locator('.sr-box .sr-fb').last().innerText().catch(() => '');
      if (/^Ne\./.test(fb)) { wrongSeen = true; if (!/Teisingas atsakymas/.test(fb)) bad(`${where}: neteisingai atsakius nepasakytas teisingas atsakymas: ${fb.slice(0, 80)}`); }
      else if (!/^Taip\./.test(fb)) bad(`${where}: po atsakymo nėra „Taip.“ ar „Ne.“: ${fb.slice(0, 80)}`);
      // laukiame, kol ekranas pasikeis (apkrautame kompiuteryje fiksuoto laukimo neužtenka)
      const old = await box(); await click('.sr-box .sr-next');
      await p.waitForFunction(t => document.querySelector('.sr-box').innerText !== t, old, { timeout: 5000 }).catch(() => bad(where + ': „Toliau“ nepakeitė ekrano'));
      if (!await p.locator('.sr-result').count()) {
        const top = await p.evaluate(() => { const e = document.querySelector('.sr-box').firstElementChild; return e ? Math.round(e.getBoundingClientRect().top) : 9999; });
        if (top < -1 || top > 600) bad(`${where}: po „Toliau“ naujas ekranas nematomas (viršus ${top}, ${q + 1} klausimas): ` + (await box()).slice(0, 70).replace(/\n/g, " ") + " | " + await p.evaluate(() => [scrollY, Math.round(document.querySelector(".sr-box").getBoundingClientRect().top), document.activeElement.tagName + "." + document.activeElement.className].join(" ")));
      }
    }
    if (!wrongSeen) console.log(`pastaba: ${where} – šį kartą neteisingo atsakymo nepasitaikė`);
  }

  // 2) „Enter“ veikia teksto laukeliuose
  await open('cq', 'panaudojimai', 1);
  await p.fill('.sr-box input[type=text]', 'gėlių vazonas'); await p.press('.sr-box input[type=text]', 'Enter');
  if (await p.locator('.sr-box ol li').count() !== 1) bad('cq#panaudojimai: „Enter“ neprideda idėjos');
  await click('.sr-box .btn:has-text("Baigti")');
  if (!/Tavo idėjos: gėlių vazonas/.test(await box())) bad('cq#panaudojimai: rezultate nėra idėjų sąrašo');
  await open('cq', 'asociacijos', 2);
  await p.fill('.sr-box input[type=text]', 'bandymas'); await p.press('.sr-box input[type=text]', 'Enter'); await p.waitForTimeout(100);
  if (!/Sumanytas žodis|Taip\./.test(await box())) bad('cq#asociacijos: „Enter“ netikrina');
  if (!await seen('.sr-box .sr-row .btn')) bad('cq#asociacijos: po tikrinimo mygtukas už ekrano');

  // 3) eq#ivardijimas 1 lygis: be tuščio žingsnio
  await open('eq', 'ivardijimas', 1);
  for (let i = 0; i < 20 && !await p.locator('.sr-result').count(); i++) {
    const a = await p.evaluate(() => SR.step()); if (a.wait) { await p.waitForTimeout(40); continue; }
    if (/Užbaik aprašą/.test(await box())) { bad('eq#ivardijimas 1 lygis: rodomas tuščias „Užbaik aprašą“ žingsnis'); break; }
    if (!a.done) await p.click('[data-auto]').catch(() => {});
  }
  if (!await p.locator('.sr-result').count()) bad('eq#ivardijimas 1 lygis nepasiekė rezultato');

  // 4) pusiausvyra: trumpas bakstelėjimas neįrašo 0 s
  await open('pq', 'pusiausvyra', 1);
  await click('.sr-box .btn >> nth=0');
  if (!/Pirmas bandymas/.test(await box())) bad('pq#pusiausvyra 1 lygis: simetriškai pozai turi būti „Pirmas bandymas“');
  await p.locator('.pq-hold').dispatchEvent('pointerdown'); await p.locator('.pq-hold').dispatchEvent('pointerup'); await p.waitForTimeout(100);
  if (await p.locator('.pq-hold').isDisabled() || !/Laikyk mygtuką nuspaustą/.test(await box())) bad('pq#pusiausvyra: bakstelėjimas užrakina mygtuką ar nepaaiškina');

  // 5) tušti mygtukai pasako, ko trūksta
  await open('iq', 'salygos', 1);
  for (let i = 0; i < 5 && !await p.locator('.sr-box .iq-card').count(); i++) await p.locator('.sr-box .btn').first().click();
  await click('.sr-box .btn:has-text("Tikrinti")');
  if (!/Pirma pažymėk/.test(await box())) bad('iq#salygos: tuščias „Tikrinti“ tyli');
  await open('sq', 'as-teiginiai', 1);
  if (/Netinkamų dalių/.test(await box())) bad('sq#as-teiginiai 1 lygis: minimos netinkamos dalys, kurių nėra');
  await click('.sr-box .btn:has-text("Tikrinti")');
  if (!/Pirma sudėk sakinį/.test(await box())) bad('sq#as-teiginiai: tuščias „Tikrinti“ tyli');
  await open('sq', 'naujienos', 1);
  if (!/Keturi atsako/.test(await box())) bad('sq#naujienos: tipai nepaaiškinti prieš pirmą klausimą');

  // 6) jei–tai: suklydus parodomas planas
  await open('aq', 'jeigu-tai', 1);
  await click('.sr-box .btn:has-text("Pradėti treniruotę")');
  let shown = false;
  for (let i = 0; i < 24 && !shown && !await p.locator('.sr-result').count(); i++) {
    await p.locator('.sr-box .sr-opt:not([disabled])').first().waitFor({ timeout: 5000 }).catch(() => {});
    const n = await p.locator('.sr-box .sr-opt:not([disabled])').count();
    if (n) { const old = await box(); await p.locator('.sr-box .sr-opt').nth(i % n).click(); await p.waitForFunction(t => document.querySelector('.sr-box').innerText !== t, old, { timeout: 5000 }).catch(() => {}); }
    shown = /Planas buvo|plano nebuvo/.test(await box());
  }
  if (!shown) bad('aq#jeigu-tai: suklydus neparodomas planas');

  if (errs.length) bad('JS klaidos: ' + errs.slice(0, 5).join(' | '));
  await b.close();
  console.log(fails ? `NAUJOKO TESTAI NEPRAĖJO (${fails})` : 'NAUJOKO TESTAI PRAĖJO');
  process.exit(fails ? 1 : 0);
})();
