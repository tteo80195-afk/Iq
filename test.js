// Naudojimas: node test.js [id ...]  — atidaro kiekvieną žaidimą ir praneša apie JS klaidas.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const url = 'file://' + path.resolve(__dirname, 'index.html');
  await page.goto(url);
  await page.waitForTimeout(300);
  const all = await page.evaluate(() => IQ.games.map(g => g.id));
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : all;
  console.log('Registruota žaidimų:', all.length);
  for (const id of ids) {
    errs.length = 0;
    if (!all.includes(id)) { console.log('TRŪKSTA', id); continue; }
    await page.evaluate(i => location.hash = i, id);
    await page.waitForTimeout(400);
    // keli atsitiktiniai paspaudimai žaidimo srityje
    const box = await page.locator('#groot').boundingBox();
    for (let k = 0; k < 6 && box; k++) {
      await page.mouse.click(box.x + Math.random() * box.width, box.y + Math.random() * Math.min(box.height, 600)).catch(() => {});
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.remove()));
    await page.click('#grs').catch(() => {});
    await page.waitForTimeout(200);
    const empty = await page.evaluate(() => document.querySelector('#groot').children.length === 0);
    console.log((errs.length || empty ? 'KLAIDA ' : 'ok     ') + id + (empty ? ' (tuščia)' : '') + (errs.length ? '\n   ' + errs.slice(0, 3).join('\n   ') : ''));
    if (process.env.SHOT) await page.screenshot({ path: path.join(process.env.SHOT, id + '.png') });
    await page.evaluate(() => location.hash = '');
  }
  await browser.close();
})();
