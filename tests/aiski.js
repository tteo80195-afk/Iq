// Aiški pradžia telefone: node tests/aiski.js
// Trumpas pradinis puslapis, vienas dienos planas ir viena paieška, žaidimų sąrašas atskirai,
// „Pradėti“ pirmame ekrane visuose 42 būduose, 112 ir 116 123 matomi, senos nuorodos ir įrašai veikia.
const { chromium } = require('playwright'); const path = require('path');
const url = f => 'file://' + path.resolve(__dirname, '..', f);
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h] of [[390, 800], [360, 640]]) {
    const at = w + '×' + h;
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(String(e)));
    const go = async u => { await p.goto('about:blank'); await p.goto(url(u)); await p.waitForTimeout(200); };
    const seen = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }, sel);

    // pradinis puslapis
    await go('index.html');
    const home = await p.evaluate(() => ({
      screens: document.documentElement.scrollHeight / innerHeight,
      wide: document.documentElement.scrollWidth > innerWidth,
      search: document.querySelectorAll('input[type=search]').length,
      plans: document.querySelectorAll('.todaycard, .daily').length,
      cards: document.querySelectorAll('.card').length,
      areas: document.querySelectorAll('a.area').length,
      links: ['#zaidimai', '#dvikovos', '#treniruote', '#kortu', '#vaikams', '#progresas'].filter(x => !document.querySelector('#app a[href="' + x + '"]')),
      navRows: new Set([...document.querySelectorAll('.nav a')].filter(a => !a.hidden).map(a => a.getBoundingClientRect().top)).size
    }));
    if (home.screens > 5) bad(at + ': pradinis puslapis ilgesnis nei 5 ekranai: ' + home.screens.toFixed(1));
    if (home.wide) bad(at + ': pradinis slenka į šoną');
    if (home.search !== 1) bad(at + ': pradiniame turi būti viena paieška, yra ' + home.search);
    if (home.plans !== 1) bad(at + ': pradiniame turi būti vienas dienos planas, yra ' + home.plans);
    if (home.cards) bad(at + ': žaidimų sąrašas neturi būti pradiniame (' + home.cards + ' kortelių)');
    if (home.areas !== 7) bad(at + ': turi būti 7 sritys, yra ' + home.areas);
    if (home.links.length) bad(at + ': pradiniame nėra kelio į ' + home.links.join(' '));
    if (home.navRows !== 1) bad(at + ': viršutinis meniu netelpa į vieną eilutę');
    if (!await seen('.todaycard .todayline a')) bad(at + ': „Pradėk šiandien“ mygtukas nematomas pirmame ekrane');

    // vienoje paieškoje randami ir būdai, ir žaidimai
    await p.fill('#budaiq', 'sudoku');
    if (!await p.locator('#budaihits a[href="#sudoku"]').count()) bad(at + ': pradžios paieška neranda žaidimo „sudoku“');
    await p.fill('#budaiq', 'miegas');
    if (!await p.locator('#budaihits a[href="pq.html#miegas"]').count()) bad(at + ': pradžios paieška neranda būdo „miegas“');
    await p.fill('#budaiq', 'sudoku'); await p.click('#budaihits a[href="#sudoku"]'); await p.waitForTimeout(400);
    if (!await p.$('#groot')) bad(at + ': žaidimas iš paieškos neatsidaro');

    // visų žaidimų sąrašas – atskirame puslapyje; iš žaidimo grįžtama į jį
    await go('index.html#zaidimai');
    const list = await p.evaluate(() => ({ cards: document.querySelectorAll('#list .card').length, all: IQ.games.filter(g => !g.kids).length }));
    if (list.cards !== list.all) bad(at + ': sąraše ' + list.cards + ' žaidimų, turi būti ' + list.all);
    await p.fill('#q', 'kakuro');
    if (!await p.locator('#list a[href="#kakuro"]').count()) bad(at + ': sąrašo paieška neranda kakuro');
    await p.click('#list a[href="#kakuro"]'); await p.waitForTimeout(400);
    if (await p.getAttribute('.gback', 'href') !== '#zaidimai') bad(at + ': „atgal“ iš žaidimo turi vesti į sąrašą');

    // senos nuorodos tiesiai į žaidimą ir senas zonų adresas; seni įrašai nepaliesti
    await go('index.html');
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('iq-v1', JSON.stringify({ xp: 321, wins: { kakuro: 2 }, best: {}, plays: { kakuro: 3 }, days: {}, lvl: { kakuro: 1 } })); });
    for (const hash of ['kakuro', 'sachmatai', 'kortos']) { await go('index.html#' + hash); if (!await p.$('#groot')) bad(at + ': senoji nuoroda #' + hash + ' neatidaro žaidimo'); }
    for (const hash of ['kortu', 'pvp', 'galvosukiai']) { await go('index.html#' + hash); if (!await p.locator('#app .card').count()) bad(at + ': #' + hash + ' nerodo žaidimų'); }
    await go('index.html');
    if (!/321 XP/.test(await p.textContent('.mystats'))) bad(at + ': seni įrašai nerodomi pradiniame');
    if (await p.evaluate(() => JSON.parse(localStorage.getItem('iq-v1')).wins.kakuro) !== 2) bad(at + ': seni įrašai pakeisti');

    // kategorijos mygtukas: rodo visą kategoriją net po paieškos, sąrašas matomas be slinkimo
    await go('index.html#zaidimai'); await p.fill('#q', 'šachmatai');
    await p.click('.chip[data-f="kortu"]');
    const k = await p.evaluate(() => ({ cards: document.querySelectorAll('#list .card').length, want: IQ.games.filter(g => g.cat === 'kortu').length, q: document.querySelector('#q').value, top: document.querySelector('#list .card').getBoundingClientRect().top, h: innerHeight }));
    if (k.cards !== k.want || k.q) bad(at + ': filtras po paieškos rodo ' + k.cards + ' iš ' + k.want);
    if (k.top > k.h - 60) bad(at + ': paspaudus kategoriją sąrašo nematyti');

    // pagalba randama paieška ir pradiniame
    await go('index.html');
    if (!await p.locator('.homehelp a[href="tel:112"]').count() || !await p.locator('.homehelp a[href="tel:116123"]').count()) bad(at + ': pradiniame nėra pagalbos numerių');
    for (const q of ['krizė', 'savižudybė', '116 123', 'pagalba']) { await p.fill('#budaiq', q); if (!await p.locator('#budaihits a[href="tel:116123"]').count()) bad(at + ': paieška „' + q + '“ nerodo pagalbos'); }

    // atlikus šiandienos pratimą kortelė tai parodo; iš žaidimo, atidaryto pradiniame, grįžtama į pradinį
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('iq-savaite-v1')), d = new Date(), t = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      localStorage.setItem('iq-sritys-v1', JSON.stringify({ hist: Object.fromEntries(s.items.map(key => [key, [{ d: t, l: 1, p: 100, t: '' }]])) })); });
    await go('index.html');
    if (!/✓ 1\. Atlikta/.test(await p.locator('.todaycard .todayline a').innerText())) bad(at + ': atliktas pratimas nepažymėtas');
    await p.click('.today-game'); await p.waitForTimeout(400);
    if (await p.getAttribute('.gback', 'href') !== '#') bad(at + ': iš šiandienos žaidimo „atgal“ turi vesti į pradžią');
    await p.evaluate(() => localStorage.removeItem('iq-sritys-v1'));

    // visi 42 būdai: „Pradėti“ pirmame ekrane, pagalbos numeriai matomi
    const methods = await p.evaluate(() => IQ_BUDAI.map(m => [m[0], m[1]]));
    if (methods.length !== 42) bad(at + ': būdų ' + methods.length);
    for (const [a, m] of methods) {
      await go(a + '.html#' + m);
      if (!await seen('#s-pratimas .sr-start')) bad(`${at}: ${a}#${m} „Pradėti“ nematomas pirmame ekrane`);
      if (a === 'eq' || a === 'aq') {
        for (const tel of ['112', '116123']) if (!await seen(`.sr-warn a[href="tel:${tel}"]`)) bad(`${at}: ${a}#${m} nematyti ${tel}`);
        await p.click('.sr-helpmore summary');
        for (const tel of ['080028888', '116111', '080066366']) if (!await p.locator(`.sr-warn a[href="tel:${tel}"]`).isVisible()) bad(`${at}: ${a}#${m} išskleidus nėra ${tel}`);
      }
      if (a === 'pq') {
        if (!await seen('.sr-warn a[href="tel:112"]')) bad(`${at}: ${a}#${m} nematyti 112`);
        if (!/Sustok.*skauda.*gydytoju/.test(await p.locator('.sr-warn').innerText().then(t => t.replace(/\s+/g, ' ')))) bad(`${at}: ${a}#${m} nematyti saugos įspėjimo`);
        await p.click('.sr-helpmore summary');
        if (!/Senjorams/.test(await p.locator('.sr-warn').innerText())) bad(`${at}: ${a}#${m} išskleidus nėra visų saugos taisyklių`);
      }
    }
    await c.close();
  }
  // „Pradėk šiandien“ niekada nesiūlo kortų žaidimo (tikrinami visi metai, keičiant naršyklės datą)
  {
    const c = await b.newContext({ viewport: { width: 390, height: 800 } }); const p = await c.newPage(); p.on('pageerror', e => errs.push(String(e)));
    const seen = new Map();
    for (let d = 0; d < 366; d++) {
      await c.clock.setFixedTime(new Date(2027, 0, 1 + d, 12));
      if (d === 0) await p.goto(url('index.html')); else await p.reload();
      const g = await p.evaluate(() => { const a = document.querySelector('.today-game'); const g = a && IQ.games.find(x => x.id === a.getAttribute('href').slice(1)); return g ? [g.id, g.cat] : null; });
      if (!g) { bad('diena ' + d + ': nėra šiandienos žaidimo'); break; }
      seen.set(g[0], g[1]);
    }
    const cards = [...seen].filter(([, cat]) => cat === 'kortu').map(x => x[0]);
    if (cards.length) bad('dienos pasiūlyme kortų žaidimai: ' + cards.join(' '));
    if (seen.size < 2) bad('šiandienos žaidimas nesikeičia: ' + [...seen.keys()].join(' '));
    console.log('šiandienos žaidimai per 366 dienas: ' + [...seen.keys()].join(' '));
    await c.close();
  }

  if (errs.length) bad('JS klaidos: ' + errs.slice(0, 5).join(' | '));
  await b.close();
  console.log(fails ? `AIŠKIOS PRADŽIOS TESTAI NEPRAĖJO (${fails})` : 'AIŠKIOS PRADŽIOS TESTAI PRAĖJO');
  process.exit(fails ? 1 : 0);
})();
