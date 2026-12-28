// Ribinių įvesčių testas (skaičių ir laiko laukai): node tests/sritys-ribos.js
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
    await p.click(`.sr-lv[aria-label="${level} lygis"]`); await p.click('.sr-start'); await p.waitForTimeout(120);
  };
  const box = () => p.locator('.sr-box').innerText();
  const inputs = () => p.locator('.sr-box input');
  const fill = async vals => { for (let i = 0; i < vals.length; i++) await inputs().nth(i).fill(vals[i]); };
  const press = async label => { await p.click(`.sr-box .btn:has-text("${label}")`); await p.waitForTimeout(100); };
  const done = () => p.locator('.sr-result').count();

  // miegas: neįtikėtinas laikas perklausiamas, antrą kartą priimamas
  await open('pq', 'miegas', 1); await fill(['07:00', '06:00']); await press('Skaičiuoti');
  if (await done() || !/neįprasta/.test(await box())) bad('pq#miegas 07:00→06:00 turi būti perklausta');
  await press('Skaičiuoti'); if (!await done() || !/23 val/.test(await box())) bad('pq#miegas: antrą kartą turi priimti');
  await open('pq', 'miegas', 1); await fill(['23:00', '23:00']); await press('Skaičiuoti');
  if (await done() || !/neįprasta/.test(await box())) bad('pq#miegas 0 val. lovoje turi būti perklausta');
  await fill(['23:00', '07:00']); await press('Skaičiuoti'); if (!await done() || !/8 val. 0 min/.test(await box())) bad('pq#miegas: įprasta naktis turi būti priimta iš karto');
  // minutės
  await open('pq', 'miegas', 3); await fill(['23:00', '07:00', '-50', '10']); await press('Skaičiuoti');
  if (await done() || !/ne neigiamas/.test(await box())) bad('pq#miegas: neigiamos minutės turi būti atmestos');
  await fill(['23:00', '07:00', '900', '10']); await press('Skaičiuoti'); if (await done() || !/nuo 0 iki 600/.test(await box())) bad('pq#miegas: 900 min. turi būti atmesta');
  await fill(['23:00', '07:00', '2.5', '10']); await press('Skaičiuoti'); if (await done() || !/sveikas skaičius/.test(await box())) bad('pq#miegas: 2,5 min. turi būti atmesta');
  await fill(['23:00', '00:30', '100', '0']); await press('Skaičiuoti'); if (await done() || !/didesnė už laiką lovoje/.test(await box())) bad('pq#miegas: minučių daugiau nei lovoje turi būti atmesta');
  await fill(['23:00', '07:00', '', '10']); await press('Skaičiuoti'); if (await done() || !/Užpildyk/.test(await box())) bad('pq#miegas: tuščias laukas');
  await fill(['23:00', '07:00', '20', '10']); await press('Skaičiuoti'); if (!await done() || !/7 val. 30 min/.test(await box())) bad('pq#miegas: geros reikšmės');
  // kėlimosi laikai per vidurnaktį
  await open('pq', 'miegas', 4);
  for (const t of ['23:50', '00:10', '00:00']) { await fill([t]); await press('Skaičiuoti'); }
  if (!/skirtumas: 0 val. 20 min/.test(await box())) bad('pq#miegas 4 lygis: skirtumas per vidurnaktį: ' + (await box()).slice(0, 80));

  // dalybos
  await open('mq', 'sydas', 1);
  const total = Number((await box()).match(/iš (\d+)/)[1]); const n = await inputs().count();
  const vals = a => a.concat(Array(n - a.length).fill('0'));
  const tryShare = async (a, want, what) => { await fill(vals(a)); await press('Patvirtinti'); const t = await box(); if (!want.test(t)) bad(`mq#sydas ${what}: ${t.slice(-90)}`); };
  await tryShare([String(total + 50), '-50'], /negali būti neigiami/, 'neigiami skaičiai');
  await tryShare([String(total - 1)], /Suma turi būti lygiai/, 'per maža suma');
  await tryShare([String(total - 0.5), '0.5'], /sveikus skaičius/, 'trupmenos');
  await fill(vals([''])); await inputs().nth(0).fill(''); await press('Patvirtinti'); if (!/prie kiekvieno dalyvio/.test(await box())) bad('mq#sydas: tuščias laukas');
  await fill(vals([String(total)])); await press('Patvirtinti'); if (!/Burtai/.test(await box())) bad('mq#sydas: teisinga suma turi būti priimta');

  // bandymai: tik sveikas skaičius
  await open('aq', 'bandymai', 1);
  for (const v of ['', '-5', '1e3', 'abc', '2,5']) { await inputs().nth(0).fill(v); await press('Bandyti'); if (!/Pirma parašyk skaičių|sveikąjį skaičių/.test(await box())) bad(`aq#bandymai: „${v}“ turi būti atmesta`); }
  if (!await p.locator('.sr-box .btn:has-text("Rodyti metodą")').isDisabled()) bad('aq#bandymai: netinkama įvestis neturi skaičiuotis bandymu');

  // įtampa: laikas rodomas ir skaičiumi
  await open('aq', 'itampa', 1); await press(await p.locator('.sr-box .btn').first().innerText());
  await p.locator('.sr-box .sr-opt').first().click(); await p.waitForTimeout(100);
  if (!/Liko \d+ s/.test(await box())) bad('aq#itampa: laikas nerodomas skaičiumi');

  if (errs.length) bad('JS klaidos: ' + errs.slice(0, 5).join(' | '));
  await b.close();
  console.log(fails ? `RIBŲ TESTAI NEPRAĖJO (${fails})` : 'RIBŲ TESTAI PRAĖJO');
  process.exit(fails ? 1 : 0);
})();
