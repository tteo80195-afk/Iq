// Klaviatūros testas: node tests/sritys-klaviatura.js [iq ...]
// Visi 42 pratimai atliekami vien Tab, Enter, tarpo klavišu ir rašymu; fokusas visada matomas.
const { chromium } = require('playwright'); const path = require('path');
const url = f => 'file://' + path.resolve(__dirname, '..', f);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['iq', 'eq', 'sq', 'aq', 'cq', 'pq', 'mq'];
const level = Number(process.env.LEVEL || 1);
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1000, height: 700 } });
  await c.addInitScript(() => { window.SR_SPEED = 25; });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(p.url().split('/').pop() + ': ' + e));
  // Tab, kol fokusuotas elementas atitiks sąlygą
  const tabTo = async sel => {
    for (let i = 0; i < 160; i++) {
      if (await p.evaluate(s => !!document.activeElement && document.activeElement.matches(s), sel)) return i;
      await p.keyboard.press('Tab');
    }
    return -1;
  };
  const outlined = () => p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; });
  let total = 0;
  for (const id of ids) {
    await p.goto(url(id + '.html')); await p.waitForTimeout(150);
    const list = await p.evaluate(() => SR.config.methods.map(m => m.id));
    for (const m of list) {
      const where = `${id}#${m}`; let unseen = 0;
      await p.goto(url(id + '.html') + '#' + m); await p.reload(); await p.waitForTimeout(120);
      // lygio mygtukas: po paspaudimo fokusas lieka ant jo
      if (await tabTo(`.sr-lv[aria-label="${level} lygis"]`) < 0) { bad(where + ': lygio mygtuko nepasiekti'); continue; }
      await p.keyboard.press('Enter'); await p.waitForTimeout(40);
      if (!await p.evaluate(l => document.activeElement.getAttribute('aria-label') === l + ' lygis', level)) bad(where + ': parinkus lygį fokusas dingo');
      if (await tabTo('.sr-start') < 0) { bad(where + ': „Pradėti“ nepasiekiamas'); continue; }
      await p.keyboard.press('Enter');
      let done = false, lost = 0, maxTabs = 0;
      const t0 = Date.now();
      while (!done && Date.now() - t0 < 45000) {
        const a = await p.evaluate(() => SR.step());
        if (a.done) { done = true; break; }
        if (a.wait) { await p.waitForTimeout(25); continue; }
        // ar fokusas neiškrito iš pratimo (tada žmogus turėtų eiti iš naujo nuo puslapio pradžios)
        if (await p.evaluate(() => !document.activeElement || document.activeElement === document.body)) lost++;
        const n = await tabTo('[data-auto]');
        if (n < 0) { if (!await p.locator('[data-auto]').count()) continue; bad(where + ': elemento nepasiekti klaviatūra: ' + await p.locator('[data-auto]').evaluate(e => e.outerHTML.slice(0, 80))); break; }
        maxTabs = Math.max(maxTabs, n);
        if (!await outlined()) unseen++;
        if (a.fill != null && await p.evaluate(() => document.activeElement.type === 'time')) {
          // testo naršyklė rodo 12 val. laiką, todėl „23:00“ renkama kaip 11, 00, p
          const [h, mm] = a.fill.split(':').map(Number);
          for (const k of String(h % 12 || 12).padStart(2, '0') + String(mm).padStart(2, '0') + (h < 12 ? 'a' : 'p')) await p.keyboard.press(k);
          if (await p.evaluate(() => document.activeElement.value) !== a.fill) bad(where + ': laiko neįmanoma surinkti klaviatūra: ' + a.fill);
        }
        else if (a.fill != null) { await p.keyboard.press('Control+a'); await p.keyboard.type(a.fill); }
        else if (a.hold) { await p.keyboard.down(' '); await p.waitForTimeout(a.hold / 25 + 60); await p.keyboard.up(' '); }
        else await p.keyboard.press(await p.evaluate(() => document.activeElement.type === 'checkbox') ? ' ' : 'Enter');
        await p.waitForTimeout(15);
      }
      total++;
      if (!done) bad(where + ': klaviatūra nepasiekė rezultato: ' + (await p.locator('.sr-box').innerText()).slice(0, 100).replace(/\n/g, ' '));
      if (unseen) bad(`${where}: fokusas nematomas ${unseen} kart.`);
      if (lost) bad(`${where}: fokusas iškrito į puslapio pradžią ${lost} kart.`);
      if (done) {
        if (await tabTo('.sr-result ~ .sr-row .btn') < 0) bad(where + ': rezultate „Dar kartą“ nepasiekiamas');
      }
    }
  }
  if (errs.length) bad('JS klaidos: ' + errs.slice(0, 5).join(' | '));
  await b.close();
  console.log(fails ? `KLAVIATŪROS TESTAI NEPRAĖJO (${fails})` : `KLAVIATŪROS TESTAI PRAĖJO (${total} pratimų, ${level} lygis)`);
  process.exit(fails ? 1 : 0);
})();
