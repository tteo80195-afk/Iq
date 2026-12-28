// Teksto pratimų testas: node tests/sritys-tekstas.js
// Beprasmė įvestis („asdf asdf“) negauna pagyrimo: švelniai perklausiama, bet antru paspaudimu priimama.
const { chromium } = require('playwright'); const path = require('path');
const url = f => 'file://' + path.resolve(__dirname, '..', f);
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
  await c.addInitScript(() => { window.SR_SPEED = 25; });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const open = async (page, method, level) => {
    await p.goto(url(page + '.html') + '#' + method); await p.waitForTimeout(150);
    await p.click(`.sr-lv[aria-label="${level} lygis"]`); await p.click('.sr-start'); await p.waitForTimeout(100);
  };
  const asked = () => p.locator('.sr-box .sr-ask').count();
  const text = () => p.locator('.sr-box').innerText();

  // 1) atpažinimo taisyklės
  await p.goto(url('aq.html')); await p.waitForTimeout(200);
  const junk = ['asdf asdf', 'asdf', 'sdfsdf jkjk', 'qwe qwe', 'aaaa', 'hahaha', 'lkj lkj', 'фывфыв', '123', '!!!', '', 'a', 'taip taip taip', 'sdfgh'];
  const fine = ['Norėčiau daugiau judėti', 'tris kartus pasimankštinti', 'I want to sleep more', 'the strengths of my friend', 'Jei būsiu pavargęs, tai eisiu 5 min.', 'taip', 'ne', 'tai', 'TV ir DNR', 'dainininkė dainuoja', 'laikyti gėles', 'Šito dar nemoku, rytoj pabandysiu kitaip', 'per daug darbų', 'mygtukas'];
  for (const s of junk) if (!await p.evaluate(v => SR.textIssue([v]), s)) bad(`„${s}“ turėtų būti perklausta`);
  for (const s of fine) { const r = await p.evaluate(v => SR.textIssue([v]), s); if (r) bad(`„${s}“ neturėtų būti perklausta (${r})`); }
  if (await p.evaluate(() => SR.textIssue(['eiti pasivaikščioti', 'Eiti pasivaikščioti.'])) !== 'dup') bad('pasikartojantis atsakymas turi būti pastebėtas');

  // 2) aq#woop: „asdf asdf“ negauna „Planas paruoštas“
  await open('aq', 'woop', 1);
  for (let step = 0; step < 4; step++) {
    const head = await p.locator('.sr-box .sr-q').innerText();
    await p.fill('.sr-box input[type=text]', 'asdf asdf asdf'); await p.click('.sr-box .btn:has-text("Toliau")');
    if (await p.locator('.sr-result').count() || await p.locator('.sr-box .sr-q').innerText() !== head || !await asked()) { bad(`aq#woop ${step + 1} žingsnis: nėra perklausimo`); break; }
    await p.click('.sr-box .btn:has-text("Toliau")'); await p.waitForTimeout(60);
  }
  let t = await text();
  if (/Planas paruoštas/.test(t) || !/Planas užrašytas, bet dar neaiškus/.test(t) || !/šis rezultatas nieko nesako/.test(t)) bad('aq#woop su beprasmiu tekstu: netinkamas rezultatas: ' + t.slice(0, 120));
  await open('aq', 'woop', 1);
  await p.click('.sr-box .sr-opt:has-text("Taip")'); // „Ar ankstesnis planas suveikė?“
  for (const v of ['tris kartus pasimankštinti', 'jausiuosi daug žvalesnis', 'vakarais jaučiu nuovargį', 'jei būsiu pavargęs, tai pajudėsiu penkias minutes']) {
    await p.fill('.sr-box input[type=text]', v); await p.click('.sr-box .btn:has-text("Toliau")'); await p.waitForTimeout(60);
    if (await asked()) { bad('aq#woop perklausė dėl gero teksto: ' + v); break; }
  }
  t = await text(); if (!/Planas paruoštas/.test(t) || /nieko nesako/.test(t)) bad('aq#woop su geru tekstu: nėra „Planas paruoštas“');

  // 3) cq#panaudojimai: „asdf“ neįskaitoma iš karto
  await open('cq', 'panaudojimai', 1);
  const add = async v => { await p.fill('.sr-box input[type=text]', v); await p.click('.sr-box .btn:has-text("Pridėti")'); };
  const n = () => p.locator('.sr-box ol li').count();
  await add('asdf'); if (await n() !== 0 || !await asked()) bad('cq#panaudojimai: „asdf“ įskaityta be perklausimo');
  await add('laikyti gėles'); if (await n() !== 1 || await asked()) bad('cq#panaudojimai: gera idėja turi būti priimta iš karto');
  await add('laikyti gėles'); if (await n() !== 1 || !/Tokia jau yra/.test(await text())) bad('cq#panaudojimai: pasikartojimas turi būti atmestas');
  await add('sdfg'); await p.click('.sr-box .btn:has-text("Pridėti")'); if (await n() !== 2) bad('cq#panaudojimai: antras paspaudimas turi priimti (neblokuojame)');
  await add(''); if (!/Įrašyk idėją/.test(await text())) bad('cq#panaudojimai: tuščias laukelis – nieko nepasakyta');

  // 4) visi kiti laisvo teksto pratimai: perklausia, bet neužblokuoja
  const LIST = [['eq', 'ivardijimas', 4], ['eq', 'perkainojimas', 6], ['eq', 'rasymas', 1], ['eq', 'atjauta', 6], ['sq', 'klausimai', 1], ['sq', 'naujienos', 6],
    ['aq', 'jeigu-tai', 1], ['aq', 'augimas', 6], ['aq', 'zingsniai', 6], ['cq', 'asociacijos', 6], ['cq', 'inkubacija', 1], ['cq', 'scamper', 2], ['cq', 'analogijos', 6],
    ['mq', 'dilemos', 6], ['mq', 'priesinga', 6], ['mq', 'sydas', 6], ['mq', 'stebetojas', 3], ['mq', 'atstumas', 2]];
  let seq = 0;
  for (const [page, method, level] of LIST) {
    const where = `${page}#${method} ${level} lygis`;
    await open(page, method, level);
    let typed = 0, warned = 0, done = false;
    for (let i = 0; i < 700 && !done; i++) {
      const a = await p.evaluate(() => SR.step());
      if (await asked()) warned++;
      if (a.done) done = true;
      else if (a.wait) await p.waitForTimeout(30);
      else if (a.fill != null) {
        const free = await p.locator('[data-auto]').evaluate(e => e.tagName === 'TEXTAREA' || (e.type === 'text' && e.inputMode !== 'numeric'));
        if (free) typed++;
        const word = 'sdfg' + 'abcdefgh'[seq % 8] + 'hjkl'; seq++;
        const value = !free ? a.fill : method === 'asociacijos' ? word : `asdf jei ${word} tai qwer asdf zxcv ?`;
        await p.fill('[data-auto]', value);
      } else if (a.hold) { await p.locator('[data-auto]').dispatchEvent('pointerdown'); await p.waitForTimeout(a.hold / 25 + 30); await p.locator('[data-auto]').dispatchEvent('pointerup'); }
      else await p.click('[data-auto]', { timeout: 3000 }).catch(() => {});
    }
    if (!done) bad(where + ': su beprasmiu tekstu nepavyko pabaigti – ' + (await text()).slice(0, 100));
    else if (typed && !warned && !/nieko nesako/.test(await text())) bad(where + ': beprasmis tekstas priimtas be perklausimo');
    else if (!typed && !['jeigu-tai', 'augimas', 'asociacijos'].includes(method)) bad(where + ': testas nerado teksto laukelio');
  }

  if (errs.length) bad('JS klaidos: ' + errs.slice(0, 5).join(' | '));
  await b.close();
  console.log(fails ? `TEKSTO TESTAI NEPRAĖJO (${fails})` : 'TEKSTO TESTAI PRAĖJO');
  process.exit(fails ? 1 : 0);
})();
