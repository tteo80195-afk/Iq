// Pradžios puslapio testas: node tests/sritys-pradzia.js
// Paieška per 42 būdus, „Mano savaitė“ (po vieną būdą iš kiekvienos srities), telefonas, abi temos.
const { chromium } = require('playwright'); const path = require('path');
const audit = require('./sritys-audit.js');
const url = f => 'file://' + path.resolve(__dirname, '..', f);
const AREAS = ['iq', 'eq', 'sq', 'aq', 'cq', 'pq', 'mq'];
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

(async () => {
  const b = await chromium.launch(); const errs = [];
  async function open(w, h, scheme) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, colorScheme: scheme });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(String(e))); return p;
  }
  const home = async p => { await p.goto(url('index.html')); await p.reload(); await p.waitForSelector('.week'); };
  const p = await open(360, 640, 'light');

  // sąrašas sutampa su sričių puslapiais
  await home(p);
  const list = await p.evaluate(() => IQ_BUDAI);
  if (list.length !== 42) bad('sąraše turi būti 42 būdai, yra ' + list.length);
  for (const a of AREAS) {
    await p.goto(url(a + '.html')); await p.waitForTimeout(150);
    const real = await p.evaluate(() => SR.config.methods.map(m => [m.id, m.title, m.sub]));
    const mine = list.filter(m => m[0] === a).map(m => [m[1], m[2], m[3]]);
    if (JSON.stringify(real) !== JSON.stringify(mine)) bad(a + ': budai.js nesutampa su puslapiu');
  }

  // be istorijos
  await home(p);
  const oldRecords = JSON.stringify({ xp: 123, marker: 'seni rekordai' });
  await p.evaluate(v => { localStorage.clear(); localStorage.setItem('iq-v1', v); }, oldRecords); await home(p);
  const items = () => p.$$eval('.weekall .weeklist a', a => a.map(x => ({ href: x.getAttribute('href'), day: x.querySelector('em').textContent, st: x.querySelector('span').textContent })));
  let w = await items();
  if (w.length !== 7) bad('savaitėje turi būti 7 dienos, yra ' + w.length);
  if (w.map(x => x.href.split('.')[0]).join() !== AREAS.join()) bad('savaitėje turi būti po vieną būdą iš kiekvienos srities: ' + w.map(x => x.href).join(' '));
  if (w[0].day !== 'Šiandien' || new Set(w.map(x => x.day)).size !== 7) bad('dienų pavadinimai netinkami: ' + w.map(x => x.day).join());
  if (!w.every(x => x.st === 'dar nebandyta')) bad('be istorijos visi turi būti „dar nebandyta“');
  // išdėstymas pakeistas (aiški pradžia telefone): šiandienos būdas nebe atskira eilutė su kortele po ja, o viena „Pradėk šiandien“ kortelė
  if (await p.locator('.todaycard').count() !== 1 || await p.locator('.todaycard .todayline a').count() !== 1 || await p.locator('.week .weeklist a:visible').count() !== 0) bad('viršuje turi būti tik šiandienos būdas');
  if (!/Jau bandyta: 0 iš 42/.test(await p.locator('.weektried summary').innerText())) bad('turi rodyti 0 iš 42');

  const first = await p.evaluate(() => { scrollTo(0, 0); const a = document.querySelector('.todayline a'), r = a.getBoundingClientRect(); return { href: a.getAttribute('href'), seen: r.top >= 0 && r.bottom <= innerHeight, h: r.height }; });
  if (!first.seen || first.href !== w[0].href || first.h < 28) bad('šiandienos būdas turi būti matomas pirmame ekrane: ' + JSON.stringify(first));

  // su istorija: planas nesikeičia, būsena atsinaujina
  const today = await p.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const key = h => h.replace('.html#', '.');
  await p.evaluate(([done, old, t]) => localStorage.setItem('iq-sritys-v1', JSON.stringify({ hist: { [done]: [{ d: t, l: 1, p: 80, t: '' }], [old]: [{ d: '2020-01-05', l: 1, p: null, t: '' }, { d: '2020-01-06', l: 2, p: null, t: '' }] } })), [key(w[0].href), key(w[1].href), today]);
  await home(p);
  const w2 = await items();
  if (w2.map(x => x.href).join() !== w.map(x => x.href).join()) bad('planas pasikeitė vidury savaitės');
  if (!/šią savaitę bandyta/.test(w2[0].st) || w2[1].st !== 'bandyta anksčiau (2 kartai)' || w2[2].st !== 'dar nebandyta') bad('būsenos netinkamos: ' + w2.slice(0, 3).map(x => x.st).join(' | '));
  if (!/Jau bandyta: 2 iš 42/.test(await p.locator('.weektried summary').innerText())) bad('turi rodyti 2 iš 42');
  const txt = await p.locator('.week').innerText();
  if (/taškų|taškai|XP|[A-Z]Q\s*[=~]\s*\d|\d+\s*%/.test(txt)) bad('savaitėje neturi būti taškų ar „EQ =“: ' + txt.slice(0, 200));

  // nauja savaitė po 7 dienų pasirenka dar nebandytus
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('iq-savaite-v1')); s.start = '2020-01-01'; localStorage.setItem('iq-savaite-v1', JSON.stringify(s)); });
  await home(p);
  const w3 = await items();
  if (w3[0].href === w[0].href || w3[1].href === w[1].href) bad('nauja savaitė turi siūlyti nebandytus būdus');
  if (await p.evaluate(() => JSON.parse(localStorage.getItem('iq-savaite-v1')).start) !== today) bad('nauja savaitė turi prasidėti šiandien');
  await p.click('.weekall summary'); await p.click('#weeknew');
  const w4 = await items();
  if (w4.filter((x, i) => x.href !== w3[i].href).length < 7) bad('„Sudaryti kitą savaitę“ turi pakeisti visus 7 būdus');
  if (!await p.locator('.weekall[open]').count()) bad('po „Sudaryti kitą savaitę“ sąrašas turi likti atidarytas');
  if (await p.evaluate(() => localStorage.getItem('iq-v1')) !== oldRecords) { const now = await p.evaluate(() => JSON.parse(localStorage.getItem('iq-v1'))); if (now.xp !== 123) bad('seni rekordai (iq-v1) pakeisti'); }

  // paieška
  const find = async q => { await p.fill('#budaiq', q); return p.$$eval('#budaihits a', a => a.map(x => x.getAttribute('href'))); };
  for (const [q, want] of [['stresas', 'eq.html#perkainojimas'], ['miegas', 'pq.html#miegas'], ['miego', 'pq.html#miegas'], ['itampa', 'aq.html#itampa'], ['ginčas', 'mq.html#atstumas'], ['Mintinis sukimas', 'iq.html#sukimas'], ['SQ', 'sq.html#klausymas'], ['atmintis', 'iq.html#natgal']])
    if (!(await find(q)).includes(want)) bad(`paieška „${q}“ neranda ${want}`);
  for (const m of list) { const r = await find(m[2]); if (r[0] !== `${m[0]}.html#${m[1]}` && !r.slice(0, 2).includes(`${m[0]}.html#${m[1]}`)) bad(`paieška pagal pavadinimą „${m[2]}“ neranda būdo`); }
  if ((await find('qqqzzz')).length || !/Nieko nerasta/.test(await p.locator('#budaihits').innerText())) bad('nerastai užklausai turi būti „Nieko nerasta“');
  if ((await find('')).length || (await p.locator('#budaihits').innerText()).trim()) bad('tuščia paieška nieko neturi rodyti');
  await find('miegas'); await p.click('#budaihits a[href="pq.html#miegas"]'); await p.waitForTimeout(300);
  if (!/pq\.html#miegas$/.test(p.url()) || !await p.locator('.sr-go').count()) bad('paieškos rezultatas neatveria būdo');

  // telefonas ir temos: tikriname tik naujus blokus
  for (const [pg, n] of [[p, '360 šviesi'], [await open(390, 800, 'dark'), '390 tamsi']]) {
    await home(pg); await pg.fill('#budaiq', 'stresas'); await pg.click('.weekall summary'); await pg.click('.weektried summary');
    const r = await pg.evaluate(audit);
    if (r.some(x => /šoninis|išlenda/.test(x))) bad(n + ': ' + r.join(' | '));
    const small = await pg.evaluate(() => [...document.querySelectorAll('#budaihits *, .week *')].filter(e => e.offsetParent && [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).map(e => e.textContent.slice(0, 30)));
    if (small.length) bad(n + ' šriftas < 14 px: ' + small.slice(0, 4).join(' | '));
    const contrast = r.filter(x => /kontrastas|mažas lietimo/.test(x)); if (contrast.length) console.log('pastaba ' + n + ': ' + contrast.join(' | '));
    await pg.screenshot({ path: path.join(process.env.SHOTS || '/tmp', 'pradzia-' + (n.startsWith('360') ? '360' : '390') + '.png') });
  }

  if (errs.length) bad('JS klaidos: ' + errs.slice(0, 5).join(' | '));
  await b.close();
  console.log(fails ? `PRADŽIOS TESTAI NEPRAĖJO (${fails})` : 'PRADŽIOS TESTAI PRAĖJO');
  process.exit(fails ? 1 : 0);
})();
