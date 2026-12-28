// Pratimų vidinių ekranų patikra: node tests/sritys-ekranai.js [iq ...]
// Visi 42 pratimai, 1 ir 6 lygis: kiekvienas naujas ekranas 360×640 (šviesi) ir 390×800 (tamsi) tema –
// šoninis slinkimas, šriftas ≥ 14 px, kontrastas ≥ 4,5, lietimo plotai ≥ 28 px. Šviesioje temoje – ir antras kartas.
const { chromium } = require('playwright'); const path = require('path');
const audit = require('./sritys-audit.js');
const url = f => 'file://' + path.resolve(__dirname, '..', f);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['iq', 'eq', 'sq', 'aq', 'cq', 'pq', 'mq'];
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

(async () => {
  const b = await chromium.launch(); const errs = []; let screens = 0;
  for (const [w, h, scheme] of [[360, 640, 'light'], [390, 800, 'dark']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, colorScheme: scheme });
    await c.addInitScript(() => { window.SR_SPEED = 25; });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(String(e)));
    for (const id of ids) {
      await p.goto(url(id + '.html')); await p.waitForTimeout(150);
      const list = await p.evaluate(() => SR.config.methods.map(m => m.id));
      for (const m of list) for (const level of [1, 6]) {
        const where = `${id}#${m} ${level} lygis ${w} ${scheme}`, found = new Set(); let last = '';
        await p.goto(url(id + '.html') + '#' + m); await p.reload(); await p.waitForTimeout(100);
        await p.click(`.sr-lv[aria-label="${level} lygis"]`); await p.click('.sr-start');
        const look = async () => {
          const key = await p.evaluate(() => document.querySelector('.sr-box').innerHTML.replace(/\d+/g, '').replace(/ style="[^"]*"/g, ''));
          if (key === last) return; last = key; screens++;
          (await p.evaluate(audit, '.sr-box')).forEach(x => found.add(x));
        };
        // šviesioje temoje pereiname du kartus: antrą – per „Dar kartą“, kai jau yra ankstesnio karto duomenys
        for (let round = 1; round <= (scheme === 'light' ? 2 : 1); round++) {
          if (round === 2) await p.click('.sr-box .sr-row .btn:has-text("Dar kartą")');
          const t0 = Date.now(); let done = false;
          while (!done && Date.now() - t0 < 30000) {
            await look();
            const a = await p.evaluate(() => SR.step());
            if (a.done) done = true;
            else if (a.wait) await p.waitForTimeout(25);
            else if (a.fill != null) await p.fill('[data-auto]', a.fill).catch(() => {});
            else if (a.hold) { await p.locator('[data-auto]').dispatchEvent('pointerdown'); await p.waitForTimeout(a.hold / 25 + 40); await p.locator('[data-auto]').dispatchEvent('pointerup'); }
            else await p.click('[data-auto]', { timeout: 3000 }).catch(() => {});
          }
          await look();
          if (!done) { bad(`${where}, ${round} kartas: nepasiektas rezultatas: ` + (await p.locator('.sr-box').innerText()).slice(0, 80).replace(/\n/g, ' ')); break; }
        }
        if (found.size) bad(where + ': ' + [...found].slice(0, 5).join(' | '));
      }
    }
    await c.close();
  }
  if (errs.length) bad('JS klaidos: ' + errs.slice(0, 5).join(' | '));
  await b.close();
  console.log(fails ? `EKRANŲ TESTAI NEPRAĖJO (${fails})` : `EKRANŲ TESTAI PRAĖJO (${screens} ekranų)`);
  process.exit(fails ? 1 : 0);
})();
