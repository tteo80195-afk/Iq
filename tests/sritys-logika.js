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

// IQ: sąlyginės logikos kortelės
eval(block(src('iq.js'), "const T = (rule", 'async function runCards'));
RULES.forEach((set, i) => { ok(set.length >= 4, 'IQ lygiui ' + (i + 1) + ' reikia ≥ 4 taisyklių'); set.forEach(t => ok(t.cards.length === 4 && t.need.length >= 2 && t.need.every(k => k >= 0 && k < 4) && t.why, 'IQ taisyklė: ' + t.rule)); });

console.log(fails ? 'NEPAVYKO: ' + fails : 'TURINIO PATIKROS PRAĖJO'); process.exit(fails ? 1 : 0);
