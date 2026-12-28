// Pratimų turinio patikros: node tests/sritys-logika.js
// Tikrina, kad pavyzdiniai atsakymai atitinka pačios svetainės taisykles ir užduočių duomenys nuoseklūs.
const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'sritys', f), 'utf8');
const block = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < 0) throw new Error('nerasta: ' + a); return s.slice(i, j).replace(/\bconst /g, 'var '); };
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };

// SQ: kiekvienas pavyzdinis tęstinis klausimas turi atitikti visas taisykles
eval(block(src('sq.js'), 'const SAID', 'async function runQuestions'));
for (const [said, model] of SAID) { const bad = Object.keys(CHECKS).filter(k => !CHECKS[k][1](model, said)); ok(!bad.length, 'SQ pavyzdys neatitinka (' + bad.join() + '): ' + model); }
ok(!CHECKS.open[1]('Ar tau patiko?'), 'uždaras „ar“ klausimas neturi būti laikomas atviru');
for (const q of ['Ką jautei?', 'Kokią spalvą rinkaisi?', 'O ką veikei?']) ok(CHECKS.open[1](q), 'atviras klausimas neatpažintas: ' + q);
ok(!CHECKS.other[1]('Kaip aš atrodau?'), '„aš“ klausimas turi būti atpažintas');

// IQ: sąlyginės logikos kortelės (situacijos ir generatoriai)
eval(block(src('iq.js'), 'const SCEN = ', 'async function runCards'));
const xs = { rnd: n => Math.floor(Math.random() * n), shuffle: a => a.slice().sort(() => Math.random() - .5) };
const goodRule = t => t.rule && t.why && t.cards.length === 4 && new Set(t.cards).size === 4 && t.cards.every(Boolean) && t.need.length >= 2 && t.need.every(k => k >= 0 && k < 4);
ok(SCEN.length >= 40, 'IQ situacijų per mažai: ' + SCEN.length);
for (const s of SCEN) for (const t of [FWD(s), ONLY(s, xs), ...HARD.map(f => f(s))]) ok(s.p && s.q && goodRule(t), 'IQ taisyklė: ' + t.rule);
for (const gen of [genArbitrary, genAbstract, genNegation]) for (let k = 0; k < 2000; k++) { const t = gen(xs); if (!goodRule(t)) { ok(false, 'IQ generatorius: ' + t.rule + ' ' + t.cards); break; } }

// AQ: uždavinių atsakymai perskaičiuojami nepriklausomai
eval(block(src('aq.js'), 'const PUZZLES', 'function number'));
const pairs = n => n * (n - 1) / 2, squares = n => Array.from({ length: n }, (_, i) => (i + 1) ** 2).reduce((a, b) => a + b, 0);
const snail = (h, up, down) => { let d = 0, y = 0; for (;;) { d++; y += up; if (y >= h) return d; y -= down; } };
const half = days => days - 1;
const want = [[pairs(6), pairs(10)], [(110 - 100) / 2, (12 - 10) / 2], [half(30), 12 - 2], [snail(10, 3, 2), snail(12, 4, 3)], [100 / 10 + 1, (6 - 1) * 4], [squares(3), squares(5)]];
PUZZLES.forEach((p, i) => ok(p.a === want[i][0] && p.a2 === want[i][1], 'AQ uždavinys ' + (i + 1) + ': ' + [p.a, p.a2] + ' ≠ ' + want[i]));

// CQ: apribojimų pavyzdžiai tenkina savo taisykles (daug atsitiktinių variantų)
eval(block(src('cq.js'), 'const low', '// Idėjų'));
eval(block(src('cq.js'), 'const toks', 'async function runConstraint'));
const rx = { sample: (a, n) => a.slice().sort(() => Math.random() - .5).slice(0, n) };
TASKS.forEach((mk, i) => { for (let k = 0; k < 200; k++) { const t = mk(rx); const bad = t.rules.filter(r => !r[1](t.sample)); ok(!bad.length, 'CQ ' + (i + 1) + ' lygis: pavyzdys netenkina „' + (bad[0] || [''])[0] + '“: ' + t.sample); if (bad.length) break; } });
eval(block(src('cq.js'), 'const TRIADS', 'async function runBridge'));
ok(TRIADS.every(t => !DECOY.includes(t[1]) && !t[0].includes(t[1])), 'CQ trejetai: atsakymas tarp klaidinančių ar pačiame trejete');

// PQ: dienotvarkės uždavinys visada išsprendžiamas; miego skaičiai
eval(block(src('pq.js'), 'const DAY', 'async function runBreaks').replace(/const slot[^\n]*\n/, ''));
for (let lv = 0; lv < 6; lv++) for (let k = 0; k < 2000; k++) {
  const busy = new Set(); while (busy.size < BUSY[lv]) { const i = 1 + Math.floor(Math.random() * (DAY - 2)); if (![i - 1, i, i + 1].some(j => busy.has(j))) busy.add(i); }
  const sol = greedy(busy, LIMIT[lv]);
  if (longest(sol) > LIMIT[lv] || [...sol].some(i => busy.has(i))) { ok(false, 'PQ ' + (lv + 1) + ' lygis neišsprendžiamas: ' + [...busy]); break; }
}
eval(block(src('pq.js'), 'const min = ', 'function form'));
ok(diff('23:00', '07:00') === 480 && diff('01:00', '08:30') === 450 && clock(min('07:00') - 470) === '23:10' && hm(450) === '7 val. 30 min.', 'PQ laiko skaičiavimai');

// kaladė: 10 kartų iš eilės be pasikartojimų, kai bankas ≥ 10 × per kartą imamų
eval(block(src('karkasas.js'), '  // used – jau išdalytų', '  function makeCtx'));
const mix = a => a.slice().sort(() => Math.random() - .5);
for (let n = 1; n <= 10; n++) for (const size of [10 * n, 10 * n + 3, 13 * n]) for (let k = 0; k < 50; k++) {
  let used = []; const got = [];
  for (let run = 0; run < 25; run++) { const r = deal(used, size, n, mix); used = r.used; got.push(r.pick); }
  for (let from = 0; from + 10 <= got.length; from++) {
    const inRun = got.slice(from, from + 10);
    if (inRun.some(p => new Set(p).size !== n)) { ok(false, 'kaladė: dublikatas viename kartojime'); break; }
    if (new Set(inRun.flat()).size !== 10 * n) { ok(false, `kaladė: pasikartojimas per 10 kartų (n=${n}, bankas ${size})`); break; }
  }
}

console.log(fails ? 'NEPAVYKO: ' + fails : 'TURINIO PATIKROS PRAĖJO'); process.exit(fails ? 1 : 0);
