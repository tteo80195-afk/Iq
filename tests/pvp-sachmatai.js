// Šachmatų 2 žaidėjų režimo specialūs patikrinimai: matas (kvailio matas), apvertimas, atšaukimas, virsmas.
const { chromium } = require('playwright');
const SH = require('os').tmpdir()+'/pvp_';
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto('file://'+require('path').resolve(__dirname,'..','index.html'));
  await page.evaluate(() => location.hash = 'sachmatai'); await page.waitForTimeout(300);
  await page.evaluate(v => { const s = document.querySelector('#gmode'); s.value = v; s.dispatchEvent(new Event('change')); }, 'pvp'); await page.waitForTimeout(200);
  await page.evaluate(() => document.querySelector('#rules').classList.remove('show'));
  const sq = async n => { await page.click(`.sach-sq[aria-label^="${n}"]`); await page.waitForTimeout(40); };
  const mv = async (a, b) => { await sq(a); await sq(b); };
  const st = () => page.evaluate(() => ({ status: document.querySelector('#gst').textContent, bar: document.querySelector('.pvp-turn').textContent,
    bottomLeft: document.querySelector('.sach-sq').getAttribute('aria-label'), n: document.querySelector('#groot')._t.n(), ov: (document.querySelector('.overlay .sc') || {}).textContent || '' }));
  const ok = (c, m) => console.log((c ? 'OK   ' : 'FAIL ') + m);
  let s = await st();
  ok(s.bar === 'Eina: Baltieji' && /Eina baltieji/.test(s.status), 'pradžia: ' + s.bar + ' | ' + s.status);
  ok(s.bottomLeft.startsWith('a8'), 'be apvertimo viršuje kairėje a8: ' + s.bottomLeft);
  await page.screenshot({ path: SH + 'sach-pvp-360-start.png', fullPage: true });
  // apvertimas
  await page.click('.sach-flip input'); await page.waitForTimeout(50);
  await mv('e2', 'e4');
  s = await st();
  ok(s.bar === 'Eina: Juodieji' && s.bottomLeft.startsWith('h1'), 'po e4 su apvertimu: juodųjų vaizdas (kairėje viršuje h1): ' + s.bottomLeft + ' | ' + s.bar);
  // juodieji iš savo pusės: pasirinkimas ir taikiniai
  await sq('e7');
  const tg = await page.evaluate(() => [...document.querySelectorAll('.sach-sq.tg')].map(e => e.getAttribute('aria-label').slice(0, 2)).sort().join(','));
  ok(tg === 'e5,e6', 'juodojo pėstininko e7 taikiniai: ' + tg);
  await page.screenshot({ path: SH + 'sach-pvp-360-flipped.png', fullPage: true });
  await sq('e5');
  s = await st(); ok(s.bottomLeft.startsWith('a8') && s.bar === 'Eina: Baltieji', 'vėl baltųjų vaizdas');
  // atšaukimas: vienas ėjimas
  await page.click('.sach-side .btn'); await page.waitForTimeout(50);
  s = await st(); ok(s.n === 1 && s.bar === 'Eina: Juodieji' && s.bottomLeft.startsWith('h1'), 'atšaukta 1 ėj.: n=' + s.n + ' ' + s.bar);
  await page.click('.sach-flip input'); await page.waitForTimeout(50); // išjungti
  s = await st(); ok(s.bottomLeft.startsWith('a8'), 'išjungus apvertimą — baltųjų vaizdas');
  // svetimos figūros negalima paimti
  await sq('d2'); const selW = await page.evaluate(() => !!document.querySelector('.sach-sq.sel'));
  ok(!selW, 'juodųjų eilė: baltos figūros pasirinkti negalima');
  // kvailio matas: (1. e4 jau) ... juodieji g5?? — naudojam: 1.e4 g5 2.Nc3 f5 3.Qh5#
  await mv('g7', 'g5'); await mv('b1', 'c3'); await mv('f7', 'f5'); await mv('d1', 'h5');
  await page.waitForTimeout(300);
  s = await st();
  ok(/^Laimėjo Baltieji — šachas ir matas/.test(s.ov), 'matas: ' + s.ov + ' | bar=' + s.bar);
  const n = await page.evaluate(() => document.querySelectorAll('.overlay').length);
  ok(n === 1, 'vienas langas „Partija baigta“');
  await page.screenshot({ path: SH + 'sach-pvp-360-mate.png', fullPage: true });
  // virsmas: Žaisti dar ir greita partija iki virsmo
  await page.click('.overlay .btn'); await page.waitForTimeout(200);
  for (const [a, b] of [['h2', 'h4'], ['g7', 'g5'], ['h4', 'g5'], ['h7', 'h6'], ['g5', 'h6'], ['e7', 'e6'], ['h6', 'h7'], ['e6', 'e5']]) await mv(a, b);
  await mv('h7', 'g8');
  const promo = await page.evaluate(() => document.querySelectorAll('.sach-promo button').length);
  ok(promo === 4, 'virsmo pasirinkimas: ' + promo + ' mygtukai');
  await page.screenshot({ path: SH + 'sach-pvp-360-promo.png', fullPage: true });
  await page.click('.sach-promo button[data-t="2"]'); await page.waitForTimeout(80);
  const h8 = await page.evaluate(() => document.querySelector('.sach-sq[aria-label^="g8"]').getAttribute('aria-label'));
  ok(h8 === 'g8 baltas žirgas', 'virsmas į žirgą: ' + h8);
  s = await st(); ok(s.bar === 'Eina: Juodieji', 'po virsmo eina juodieji');
  ok(!errs.length, 'JS klaidų nėra ' + errs.join(';'));
  await browser.close();
})();
