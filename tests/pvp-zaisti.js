// node play.js <id> [games=1] [mode=pvp|ai] [width=1000] [speed=8]
// Žaidžia pilną partiją per UI atsitiktiniais galimais ėjimais (root._t.moves()).
const { chromium } = require('playwright');
const [id, nG = '1', mode = 'pvp', W = '1000', SPEED = '8'] = process.argv.slice(2);
const EXP = require('./pvp-expect.js');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage(process.env.TOUCH ? { viewport: { width: +W, height: 780 }, hasTouch: true, isMobile: true, colorScheme: process.env.DARK ? 'dark' : 'light' } : { viewport: { width: +W, height: 900 }, colorScheme: process.env.DARK ? 'dark' : 'light' });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(sp => {
    const st = window.setTimeout, si = window.setInterval;
    window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / sp, ...a);
    window.setInterval = (f, ms, ...a) => si(f, Math.max(4, (ms || 0) / sp), ...a);
  }, +SPEED);
  await page.goto('file://'+require('path').resolve(__dirname,'..','index.html'));
  await page.evaluate(i => location.hash = i, id);
  await page.waitForTimeout(300);
  await page.evaluate(v => { const s = document.querySelector('#gmode'); s.value = v; s.dispatchEvent(new Event('change')); }, mode);
  await page.waitForTimeout(200);
  await page.evaluate(() => document.querySelector('#rules').classList.remove('show'));
  if (process.env.PRECLICK) { await page.click(process.env.PRECLICK); await page.waitForTimeout(100); }
  const results = [];
  for (let g = 0; g < +nG; g++) {
    if (g) { await page.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.remove())); await page.evaluate(() => document.querySelector('#grs').click()); await page.waitForTimeout(150); }
    const R = await playOne(page);
    results.push(R);
    console.log(`${id} ${mode} #${g + 1}: ${R.ok ? 'OK ' : 'FAIL'} moves=${R.moves} ai=${R.ai} turns=${R.turns.join('')} | ${R.h2} | ${R.text}${R.why ? ' | ' + R.why : ''}`);
  }
  if (errs.length) console.log('JS KLAIDOS:', errs.slice(0, 5));
  const bad = results.filter(r => !r.ok).length + (errs.length ? 1 : 0);
  console.log(`${id} ${mode}: ${results.length - results.filter(r => !r.ok).length}/${results.length} OK`);
  await browser.close();
  process.exit(bad ? 1 : 0);
})();

async function waitReady(page, ms = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const s = await page.evaluate(() => {
      const r = document.querySelector('#groot'), T = r && r._t;
      if (document.querySelector('.overlay')) return 'over';
      if (T && (!T.ready || T.ready()) && T.moves().length) return 'ready';
      return 'wait';
    });
    if (s !== 'wait') return s;
    await page.waitForTimeout(15);
  }
  return 'timeout';
}

async function playOne(page) {
  const turns = [], hist = [];
  let moves = 0, why = '';
  const exp = EXP[id] || {};
  for (let k = 0; k < 4000; k++) {
    const s = await waitReady(page);
    if (s === 'over') break;
    if (s === 'timeout') { why = 'timeout waiting ready'; break; }
    const info = await page.evaluate(([pick]) => {
      const T = document.querySelector('#groot')._t;
      const ms = T.moves();
      let m = ms[Math.floor(Math.random() * ms.length)];
      // pasirinktinai (tik testui): dažniau rinktis žaidimą greitinantį ėjimą — vis tiek iš galimų ėjimų sąrašo
      if (pick) { const i = (0, eval)(pick)(ms); if (i != null && ms[i]) m = ms[i]; }
      window.__mv = m;
      return { n: m.length, turn: T.turn(), cnt: T.n(), ai: T.ai };
    }, [exp.pick && !process.env.NOPICK ? exp.pick.toString() : null]);
    turns.push(info.turn);
    for (let j = 0; j < info.n; j++) {
      const tgt = await page.evaluate(j => {
        document.querySelectorAll('[data-tc]').forEach(e => e.removeAttribute('data-tc'));
        let s = window.__mv[j];
        if (typeof s === 'function') s = s();
        if (!s) return null;
        if (s instanceof Element) { s.setAttribute('data-tc', '1'); return 'el'; }
        s.el.scrollIntoView({ block: 'center' });
        const r = s.el.getBoundingClientRect();
        return { x: r.left + r.width * s.fx, y: r.top + r.height * s.fy };
      }, j);
      if (tgt === 'el') { try { await page.click('[data-tc="1"]', { timeout: 5000 }); } catch (e) { why = 'click failed: ' + String(e).split('\n')[0]; break; } }
      else if (tgt) await page.mouse.click(tgt.x, tgt.y);
      else { why = 'step ' + j + ' missing'; break; }
      await page.waitForTimeout(5);
    }
    if (why) break;
    moves++;
    if (process.env.SHOT_AT && moves === +process.env.SHOT_AT) {
      await waitReady(page); await page.waitForTimeout(300);
      await page.screenshot({ path: `${require('os').tmpdir()}/pvp_${id}-${mode}-${W}${process.env.DARK ? '-d' : ''}.png`, fullPage: true });
      if (process.env.STOP) return { ok: true, moves, ai: 0, turns: [], h2: 'shot', text: '', why: '' };
    }
    // ar po žmogaus ėjimo nepadarė ėjimo kompiuteris?
    const after = await page.evaluate(() => { const T = document.querySelector('#groot')._t; return { ai: T.ai, cnt: T.n() }; });
    hist.push(after.cnt);
    if (mode === 'pvp' && after.ai) { why = 'AI moved'; break; }
  }
  await page.waitForTimeout(400);
  const end = await page.evaluate(() => {
    const o = document.querySelector('.overlay');
    const T = document.querySelector('#groot')._t;
    return { h2: o ? o.querySelector('h2').textContent : '', text: o ? o.querySelector('.sc').textContent : '', n: document.querySelectorAll('.overlay').length, ai: T.ai,
      status: document.querySelector('#gst').textContent };
  });
  // 2-as patikrinimas: po pabaigos paspaudimai nieko nekeičia, overlay vienas
  const probe = exp.probe && mode === 'pvp' ? await page.evaluate(exp.probe) : null;
  end.exp = exp.exp && mode === 'pvp' ? exp.exp(turns[turns.length - 1], probe) : null;
  let ok = !why && end.n === 1;
  if (!why && end.n !== 1) why = 'overlays=' + end.n;
  if (mode === 'pvp') {
    if (end.h2 !== 'Partija baigta') { ok = false; why = why || 'h2=' + end.h2; }
    if (end.ai) { ok = false; why = why || 'ai=' + end.ai; }
    if (end.exp != null && !end.text.startsWith(end.exp)) { ok = false; why = why || 'expected "' + end.exp + '"'; }
    if (end.exp == null) { ok = false; why = why || 'no expectation'; }
  }
  return { ok, moves, ai: end.ai, turns: compress(turns), h2: end.h2, text: end.text, why: why + (why ? ' status=' + end.status : '') };
}
function compress(a) { return a.length > 60 ? a.slice(0, 30).concat(['…'], a.slice(-20)) : a; }
