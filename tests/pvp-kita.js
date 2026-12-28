// Įvairūs 2 žaidėjų režimo patikrinimai: Hex keitimas, režimo perjungimas, šachmatų atšaukimas prieš AI, taisyklių tekstai.
const { chromium } = require('playwright');
const SH = require('os').tmpdir()+'/pvp_';
const ok = (c, m) => console.log((c ? 'OK   ' : 'FAIL ') + m);
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto('file://'+require('path').resolve(__dirname,'..','index.html'));
  const go = async (id, mode) => { await page.evaluate(i => location.hash = i, id); await page.waitForTimeout(300); if (mode) { await page.evaluate(v => { const s = document.querySelector('#gmode'); s.value = v; s.dispatchEvent(new Event('change')); }, mode); await page.waitForTimeout(200); } await page.evaluate(() => document.querySelector('#rules').classList.remove('show')); };
  // 1) taisyklės ir pvp žymė
  const ids = ['sachmatai', 'saskes', 'barikada', 'reversi', 'keturi', 'gomoku', 'ultimate', 'mankala', 'taskai', 'hex', 'nim'];
  const rr = await page.evaluate(ids => ids.map(id => { const g = IQ.games.find(x => x.id === id); return id + ':' + (!!g.pvp) + ':' + /2 žaidėjai/.test(g.rules); }), ids);
  ok(rr.every(x => x.endsWith('true:true')), 'pvp:true ir taisyklių pastraipa: ' + rr.join(' '));
  // 2) Hex keitimas (telefone — du bakstelėjimai)
  await go('hex', 'pvp');
  const n = await page.evaluate(() => Math.round(Math.sqrt(document.querySelectorAll('.hex-c').length)));
  ok(n === 7, 'telefone numatyta Hex lenta 7×7: ' + n);
  const tap = async i => { await page.click(`.hex-c >> nth=${i}`); await page.waitForTimeout(40); };
  const i0 = 1 * n + 4; // eilė 1, stulpelis 4
  await tap(i0); let ghost = await page.evaluate(() => document.querySelectorAll('.hex-c.ghost').length);
  ok(ghost === 1, 'pirmas bakstelėjimas — šešėlis');
  await tap(i0);
  let st = await page.evaluate(() => ({ p1: [...document.querySelectorAll('.hex-c')].map((c, i) => c.classList.contains('p1') ? i : -1).filter(i => i >= 0), sw: getComputedStyle([...document.querySelectorAll('.hex-ctl .btn')][0]).display, bar: document.querySelector('.pvp-turn').textContent }));
  ok(st.p1.join() === String(i0) && st.sw !== 'none' && /Mėlynasis/.test(st.bar), 'padėtas raudonas, rodomas „Sukeisti“: ' + JSON.stringify(st));
  await page.screenshot({ path: SH + 'hex-pvp-360-swap.png', fullPage: true });
  await page.click('.hex-ctl .btn'); await page.waitForTimeout(80);
  st = await page.evaluate(() => ({ p1: document.querySelectorAll('.hex-c.p1').length, p2: [...document.querySelectorAll('.hex-c')].map((c, i) => c.classList.contains('p2') ? i : -1).filter(i => i >= 0), sw: getComputedStyle(document.querySelector('.hex-ctl .btn')).display, bar: document.querySelector('.pvp-turn').textContent }));
  ok(st.p1 === 0 && st.p2.join() === String(4 * n + 1) && st.sw === 'none' && /Raudonasis/.test(st.bar), 'po keitimo: mėlynas atspindėtas, eina Raudonasis: ' + JSON.stringify(st));
  // dydžio keitimas
  await page.selectOption('.hex-ctl select', '11'); await page.waitForTimeout(150);
  ok(await page.evaluate(() => document.querySelectorAll('.hex-c').length) === 121, 'pasirinkus 11×11 — 121 langelis');
  await page.selectOption('.hex-ctl select', '7'); await page.waitForTimeout(150);
  // 3) režimo perjungimas šachmatuose
  await go('sachmatai', 'pvp');
  await page.click('.sach-sq[aria-label^="e2"]'); await page.click('.sach-sq[aria-label^="e4"]');
  ok(await page.evaluate(() => document.querySelector('#groot')._t.n()) === 1, 'pvp: padarytas ėjimas');
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('#glv')).display === 'none'), 'pvp: lygio pasirinkimas paslėptas');
  await page.evaluate(v => { const s = document.querySelector('#gmode'); s.value = v; s.dispatchEvent(new Event('change')); }, 'ai'); await page.waitForTimeout(250);
  let s = await page.evaluate(() => ({ n: document.querySelector('#groot')._t.n(), msg: document.querySelector('.sach-msg').textContent, bar: !!document.querySelector('.pvp-turn'), glv: getComputedStyle(document.querySelector('#glv')).display }));
  ok(s.n === 0 && /Tavo ėjimas/.test(s.msg) && !s.bar && s.glv !== 'none', 'perjungus į AI — nauja partija be juostos: ' + JSON.stringify(s));
  // AI atšaukimas (2 pusėjimiai) vis dar veikia
  await page.click('.sach-sq[aria-label^="d2"]'); await page.click('.sach-sq[aria-label^="d4"]');
  await page.waitForFunction(() => document.querySelector('#groot')._t.n() === 2 && document.querySelector('#groot')._t.ready(), null, { timeout: 5000 });
  await page.click('.sach-side .btn'); await page.waitForTimeout(80);
  ok(await page.evaluate(() => document.querySelector('#groot')._t.n()) === 0, 'AI režime atšaukimas atima 2 pusėjimius');
  await page.evaluate(v => { const s = document.querySelector('#gmode'); s.value = v; s.dispatchEvent(new Event('change')); }, 'pvp'); await page.waitForTimeout(250);
  ok(await page.evaluate(() => !!document.querySelector('.pvp-turn') && document.querySelector('#groot')._t.n() === 0), 'atgal į 2 žaidėjus — nauja partija');
  // 4) šaškės: apvertimo ekrano kopija
  await go('saskes', 'pvp');
  await page.click('.sas-flip input');
  await page.click('.sas-sq >> nth=40'); await page.click('.sas-sq >> nth=33'); await page.waitForTimeout(80); // c3-b4 (a-b?)
  await page.screenshot({ path: SH + 'saskes-pvp-360-flip.png', fullPage: true });
  ok(!errs.length, 'JS klaidų nėra ' + errs.join(';'));
  await browser.close();
})();
