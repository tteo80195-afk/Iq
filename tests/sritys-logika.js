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
eval(block(src('aq.js'), '  // kiekvienas lygis – uždavinių šeima', '  function number'));
{
  const r = n => Math.floor(Math.random() * n);
  const pairs = n => { let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c++; return c; };
  const snail = (h, up, down) => { let d = 0, y = 0; for (;;) { d++; y += up; if (y >= h) return d; y -= down; } };
  const squares = (a, b) => { let c = 0; for (let k = 1; k <= Math.min(a, b); k++) for (let i = 0; i + k <= a; i++) for (let j = 0; j + k <= b; j++) c++; return c; };
  const want = [([n, m]) => [pairs(n), pairs(m)], ([k, , e]) => [k, e], ([d, h]) => [d - 1, h - 2], ([h, u, w, h2, u2, w2]) => [snail(h, u, w), snail(h2, u2, w2)], ([, gaps, parts, min]) => [gaps + 1, (parts - 1) * min], ([a, b, c, d]) => [squares(a, b), squares(c, d)]];
  PUZZLES.forEach((mk, i) => {
    const seen = new Set();
    for (let k = 0; k < 3000; k++) { const p = mk(r), w = want[i](p.nums); seen.add(p.q); if (p.a !== w[0] || p.a2 !== w[1] || !(p.a > 0 && p.a2 > 0) || /undefined|NaN/.test(p.q + p.m + p.q2)) { ok(false, 'AQ uždavinys ' + (i + 1) + ': ' + [p.nums, p.a, p.a2, w].join(' / ')); break; } }
    ok(seen.size >= 30, 'AQ uždavinys ' + (i + 1) + ': per mažai variantų (' + seen.size + ')');
  });
  eval(block(src('aq.js'), '  const FIX = ', '  async function runGrowth'));
  ok(FIX.length >= 60 && FIX.every(f => f.length === 4), 'AQ frazių bankas');
  ok(FIX.every(f => /(?<![\p{L}])dar(?![\p{L}])|kol kas/iu.test(f[1]) && /[\p{L}](siu|šiu|sim|šim)(?![\p{L}])/u.test(f[1]) && !/niekada|visada/i.test(f[1])), 'AQ pavyzdinės frazės netenkina savo taisyklių');
}

// CQ: apribojimų pavyzdžiai tenkina savo taisykles (daug atsitiktinių variantų)
eval(block(src('cq.js'), 'const low', '// Idėjų'));
eval(block(src('cq.js'), 'const toks', 'async function runConstraint'));
const rx = { sample: (a, n) => a.slice().sort(() => Math.random() - .5).slice(0, n) };
rx.draw = (name, a, n) => rx.sample(a, n);
TASKS.forEach((mk, i) => { for (let k = 0; k < 200; k++) { const t = mk(rx); const bad = t.rules.filter(r => !r[1](t.sample)); ok(!bad.length, 'CQ ' + (i + 1) + ' lygis: pavyzdys netenkina „' + (bad[0] || [''])[0] + '“: ' + t.sample); if (bad.length) break; } });
eval(block(src('cq.js'), 'const TRIADS', 'async function runBridge'));
ok(TRIADS.every(t => !DECOY.includes(t[1]) && !t[0].includes(t[1]) && t[0].length === 3), 'CQ trejetai: atsakymas tarp klaidinančių ar pačiame trejete');
ok(TRIADS.length >= 50 && new Set(TRIADS.map(t => t[1])).size === TRIADS.length, 'CQ trejetų bankas');
eval(block(src('cq.js'), '  // principas|pavyzdys', '  async function runAnalogy'));
ok(AN.length >= 50 && AN.every(a => a.p && a.base && a.deep && a.surf) && new Set(AN.map(a => a.deep)).size === AN.length, 'CQ analogijų bankas');

// PQ: dienotvarkės uždavinys visada išsprendžiamas; miego skaičiai
eval(block(src('pq.js'), '  /* ---------- užuominų ir veiklų bankai ---------- */', '  /* ---------- 1. '));
ok([WALKTIPS, BALTIPS, EVENING, RELAXTIPS].every(a => a.length >= 30 && new Set(a).size === a.length) && BREAKIDEAS.length >= 36 && new Set(BREAKIDEAS).size === BREAKIDEAS.length, 'PQ užuominų bankai');
ok(![WALKTIPS, BALTIPS, EVENING, RELAXTIPS, BREAKIDEAS].flat().some(t => /kalorij|diet|svor[io] tiksl|numesti/i.test(t)), 'PQ: jokių dietų ar svorio tikslų');
eval(block(src('pq.js'), '  // judesiai pagal grupes', '  const STR = ['));
ok(LEGS.length + ARMS.length + TRUNK.length >= 12, 'PQ judesių bankas');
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

// MQ: bankų dydžiai ir nuoseklumas (dėl kaladės: bankas ≥ 10 × daugiausia traukiamų)
eval(block(src('mq.js'), 'const DIL', 'async function runDilemma'));
ok(DIL.length >= 24 && new Set(DIL.map(d => d.t)).size === DIL.length && DIL.every(d => d.o.length === 2 && d.tw && d.c.length === 6 && d.c.filter(c => c[0] === 0).length === 3), 'MQ dilemos');
eval(block(src('mq.js'), 'const CL', 'async function runCounter'));
ok(CL.length >= 40 && new Set(CL.map(c => c[0])).size === CL.length && CL.every(c => c.length === 4 && new Set(c).size === 4), 'MQ teiginiai');
eval(block(src('mq.js'), 'const VEIL', 'async function runVeil'));
ok(VEIL.length >= 20 && new Set(VEIL.map(v => v.t)).size === VEIL.length && VEIL.every(v => v.roles.length === 4 && v.roles.every(r => r.length === 2) && v.total % v.step === 0 && /^(mažiau|daugiau)$/.test(v.good)), 'MQ dalybos');
eval(block(src('mq.js'), 'const SW', 'const SCALE'));
ok(SW.length >= 80 && new Set(SW.map(w => w[0])).size === SW.length && SW.every(w => w[1] !== w[2] && (w[1] !== 'Tu' || w[3]) && w[2] !== 'Tu'), 'MQ poelgių poros');
eval(block(src('mq.js'), 'const SC = [', 'async function runBystander'));
ok(SC.length === 3 && SC.every(g => g.length >= 10 && g.every(c => c.t && c.clue && c.wait && c.help && c.risky && c.help !== c.risky)) && new Set(SC.flat().map(c => c.t)).size === SC.flat().length, 'MQ stebėtojo scenarijai');
eval(block(src('mq.js'), 'const SIT', 'const MARKS'));
ok(SIT.length >= 30 && new Set(SIT).size === SIT.length, 'MQ situacijos');

console.log(fails ? 'NEPAVYKO: ' + fails : 'TURINIO PATIKROS PRAĖJO'); process.exit(fails ? 1 : 0);
