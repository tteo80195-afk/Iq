// Derinių vertinimo testai: žinomi atvejai + palyginimas su nepriklausomu paprastu vertintoju
const G = require('./load.js')('pokeris'); const E = G._eng;
let bad = 0, cnt = 0; const ok = (c, m) => { cnt++; if (!c) { bad++; console.log('FAIL', m); } };
const SU = { s: 0, h: 1, d: 2, c: 3 }, RK = { T: 10, J: 11, Q: 12, K: 13, A: 14 };
const cd = t => { const r = RK[t[0]] || +t[0], s = SU[t[1]]; return (r - 2) * 4 + s; };
const H = str => str.split(' ').map(cd);
const sc = str => E.score(H(str));
// ---- nepriklausomas paprastas vertintojas: geriausias iš 21 penketo ----
function eval5(cs) {
  const rs = cs.map(c => (c >> 2) + 2).sort((a, b) => b - a), ss = cs.map(c => c & 3);
  const flush = ss.every(s => s === ss[0]);
  const cnt = {}; rs.forEach(r => cnt[r] = (cnt[r] || 0) + 1);
  const g = Object.entries(cnt).map(([r, c]) => [c, +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  let st = 0; const u = [...new Set(rs)];
  if (u.length === 5) { if (u[0] - u[4] === 4) st = u[0]; else if (u.join() === '14,5,4,3,2') st = 5; }
  let v;
  if (st && flush) v = [8, st]; else if (g[0][0] === 4) v = [7, g[0][1], g[1][1]];
  else if (g[0][0] === 3 && g[1][0] === 2) v = [6, g[0][1], g[1][1]]; else if (flush) v = [5, ...rs];
  else if (st) v = [4, st]; else if (g[0][0] === 3) v = [3, g[0][1], g[1][1], g[2][1]];
  else if (g[0][0] === 2 && g[1][0] === 2) v = [2, g[0][1], g[1][1], g[2][1]];
  else if (g[0][0] === 2) v = [1, g[0][1], g[1][1], g[2][1], g[3][1]]; else v = [0, ...rs];
  while (v.length < 6) v.push(0);
  return v.reduce((a, x) => a * 16 + x, 0);
}
function slow(cs) { let best = -1; const n = cs.length;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const five = cs.filter((_, i) => i !== a && i !== b);
    if (n === 7) best = Math.max(best, eval5(five)); }
  if (n === 6) for (let a = 0; a < 6; a++) best = Math.max(best, eval5(cs.filter((_, i) => i !== a)));
  if (n === 5) best = eval5(cs);
  return best; }
// ---- žinomi atvejai: 9 kategorijos ----
const cases = [
  ['As Ks Qs Js Ts 2d 3c', 8, 'karališkoji spalvota gatvė'], ['9h 8h 7h 6h 5h Ad Ac', 8, 'spalvota gatvė iki 9'],
  ['Ah 2h 3h 4h 5h Kd Kc', 8, 'spalvota gatvė iki 5'], ['7c 7d 7h 7s Kd 2c 3c', 7, 'keturios vienodos (7)'],
  ['Qc Qd Qh 4s 4d 2c 3c', 6, 'pilnas namas (Q ir 4)'], ['Ad Jd 8d 4d 2d Kc Qc', 5, 'spalva (A aukščiausia)'],
  ['Ts 9d 8c 7h 6s 2c 2d', 4, 'gatvė iki 10'], ['Ad 2c 3h 4s 5d Kc 9c', 4, 'gatvė iki 5'],
  ['8s 8d 8c Kh 3s 2c 9d', 3, 'trys vienodos (8)'], ['Js Jd 4c 4h As 2c 9d', 2, 'dvi poros (J ir 4)'],
  ['Ts Td 4c 7h As 2c 9d', 1, 'pora (10)'], ['As Qd 4c 7h 9s 2c Jd', 0, 'aukščiausia korta A']];
for (const [h, c, nm] of cases) { const s = sc(h); ok(E.cat(s) === c, h + ' cat ' + E.cat(s)); ok(E.handName(s) === nm, h + ': ' + E.handName(s) + ' != ' + nm); }
ok(E.catName(sc('As Ks Qs Js Ts 2d 3c')) === 'karališkoji spalvota gatvė', 'royal name');
// eilė tarp kategorijų
for (let i = 1; i < cases.length; i++) ok(sc(cases[i - 1][0]) >= sc(cases[i][0]), 'order ' + i);
// spyriai (kickers)
ok(sc('As Ad Kc 7h 5s 3c 2d') > sc('As Ad Qc 7h 5s 3c 2d'), 'pair kicker K>Q');
ok(sc('As Ad Kc Qh 5s 3c 2d') > sc('As Ad Kc Jh 9s 3c 2d'), 'pair 3rd kicker');
ok(sc('Ks Kd 9c 9h As 3c 2d') > sc('Ks Kd 9c 9h Qs 3c 2d'), 'two pair kicker');
ok(sc('Ks Kd 9c 9h 4s 4c Ad') === sc('Ks Kd 9c 9h As 3c 2d'), 'three pairs: best two + best kicker');
ok(sc('Ks Kd 9c 9h 4s 4c 2d') === sc('Ks Kd 9c 9h 4s 3c 2d'), 'three pairs: 4 as kicker');
ok(sc('7s 7d 7c 7h As 3c 2d') > sc('7s 7d 7c 7h Ks Qc Jd'), 'quads kicker');
ok(sc('7s 7d 7c 5h 5s 5c 2d') === sc('7s 7d 7c 5h 5s 9c 2d'), 'two trips -> full house 7 over 5');
ok(sc('8s 8d 8c As Kc 3h 2d') > sc('8s 8d 8c As Qc Jh 2d'), 'trips kicker');
ok(sc('Ah Jh 8h 4h 3h 2h Kc') === sc('Ah Jh 8h 4h 3h Kc 2c'), '6-card flush uses top 5');
ok(sc('Ad 2c 3h 4s 5d 6c Kc') > sc('Ad 2c 3h 4s 5d Kc 9c'), '6-high straight beats wheel');
ok(sc('Ad Kc Qh Js Td 9c 2c') > sc('Kc Qh Js Td 9c 2c 3d'), 'broadway > K-high straight');
ok(sc('Ah 2h 3h 4h 5h 6h Kd') > sc('Ah 2h 3h 4h 5h Kd Qd'), 'SF 6 > SF 5');
ok(sc('As Ks Qd Jc 9h 3c 2d') > sc('As Ks Qd Jc 8h 3c 2d'), 'high card 5th kicker');
ok(sc('As Ks Qd Jc 9h 8c 2d') === sc('As Ks Qd Jc 9h 7c 6d'), 'high card only top 5 count');
// lygiosios ir dalijimas – per lentą
ok(sc('2s 3d Ah Kh Qd Jc Tc') === sc('4s 5d Ah Kh Qd Jc Tc'), 'board straight -> split');
// ---- atsitiktinis palyginimas su lėtuoju vertintoju ----
let mism = 0; const N = +process.argv[2] || 200000;
for (let t = 0; t < N; t++) {
  const d = E.FULL.slice(); for (let i = 0; i < 7; i++) { const j = i + Math.floor(Math.random() * (52 - i)); [d[i], d[j]] = [d[j], d[i]]; }
  const n = t % 10 === 0 ? 5 : t % 10 === 1 ? 6 : 7, cs = d.slice(0, n);
  if (E.score(cs) !== slow(cs)) { mism++; if (mism < 5) console.log('MISMATCH', cs, E.score(cs), slow(cs)); }
}
ok(mism === 0, 'random mismatches ' + mism);
// pagal kategorijas: tikslus kategorijų dažnis 7 kortoms (žinomi skaičiai iš 133 784 560) – Monte Karlo
const freq = new Array(9).fill(0); const M = 400000;
for (let t = 0; t < M; t++) { const d = E.FULL.slice(); for (let i = 0; i < 7; i++) { const j = i + Math.floor(Math.random() * (52 - i)); [d[i], d[j]] = [d[j], d[i]]; } freq[E.cat(E.score(d.slice(0, 7)))]++; }
const ref = [23294460, 58627800, 31433400, 6461620, 6180020, 4047644, 3473184, 224848, 41584].map(x => x / 133784560);
console.log('kategorijų dažniai (gauta / tikslu):', freq.map((f, i) => (f / M * 100).toFixed(3) + '/' + (ref[i] * 100).toFixed(3)).join('  '));
freq.forEach((f, i) => { const p = ref[i], se = Math.sqrt(p * (1 - p) / M); ok(Math.abs(f / M - p) < 5 * se, 'freq cat ' + i); });
console.log('eval tests:', cnt, 'checks,', bad, 'failed; random compared', N);
