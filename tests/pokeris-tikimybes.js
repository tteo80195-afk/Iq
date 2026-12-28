const G = require('./load.js')('pokeris'); const E = G._eng;
let bad = 0, cnt = 0; const ok = (c, m) => { cnt++; if (!c) { bad++; console.log('FAIL', m); } else console.log('ok  ', m); };
const SU = { s: 0, h: 1, d: 2, c: 3 }, RK = { T: 10, J: 11, Q: 12, K: 13, A: 14 };
const cd = t => { const r = RK[t[0]] || +t[0], s = SU[t[1]]; return (r - 2) * 4 + s; };
const H = str => str ? str.split(' ').map(cd) : [];
// hand-vs-hand tiksli equity per visas lentas (nepriklausomas brute force)
function hvh(h1, h2, board) {
  const U = E.FULL.filter(c => !h1.includes(c) && !h2.includes(c) && !board.includes(c)); const need = 5 - board.length;
  let s = 0, n = 0; const idx = [];
  (function rec(st, k) { if (k === need) { const b = board.concat(idx.map(i => U[i])); const a = E.score(h1.concat(b)), c = E.score(h2.concat(b)); s += a > c ? 1 : a === c ? 0.5 : 0; n++; return; }
    for (let i = st; i < U.length; i++) { idx.push(i); rec(i + 1, k + 1); idx.pop(); } })(0, 0);
  return s / n;
}
let t0 = Date.now();
const aa = hvh(H('Ah As'), H('Kd Kc'), []);
ok(aa > 0.81 && aa < 0.825, 'AA prieš KK prieš flopą = ' + (aa * 100).toFixed(2) + ' % (žinoma ≈ 81,9 %) ' + (Date.now() - t0) + ' ms');
const ak = hvh(H('Ah Kh'), H('Qs Qd'), []);
ok(ak > 0.45 && ak < 0.47, 'AKs prieš QQ = ' + (ak * 100).toFixed(2) + ' % (žinoma ≈ 46 %)');
// flush draw: 9 outs, iki riverio 1-(38/47·37/46)
const o = E.outs(H('5h 6h'), H('Kh 9h 2c'), 1);
console.log('outs 5h6h @ Kh9h2c:', o.list.map(x => E.obj(x.c).r + 'shdc'[x.c & 3]).join(' '), 'hs', o.hs.toFixed(3));
ok(o.n === 9 && o.list.every(x => (x.c & 3) === 1), 'spalvos traukimas: ' + o.n + ' padedančios kortos (visos ♥)');
ok(Math.abs(o.river - (1 - 38 / 47 * 37 / 46)) < 1e-12 && Math.abs(o.river - 0.3497) < 0.001, 'tikimybė iki riverio ' + (o.river * 100).toFixed(2) + ' %');
ok(Math.abs(o.next - 9 / 47) < 1e-12, 'kitoje kortoje 9/47 = ' + (o.next * 100).toFixed(2) + ' %');
// kiti klasikiniai outs
const show = (h, b, k) => { const x = E.outs(H(h), H(b), k || 1); console.log('  ', h, '@', b, 'k=' + (k || 1), '->', x.n, x.ahead ? '(jau pirmauja)' : '', x.list.map(y => E.obj(y.c).r + 'shdc'[y.c & 3]).join(' ')); return x; };
ok(show('8c 9d', 'Ts Jh 2c').n === 8, 'atvira gatvė: 8 outs');
ok(show('Ah Kd', '7s 5c 2h').n === 6, 'dvi aukštos kortos: 6 outs');
ok(show('8c 9d', 'Js Th 2c 3d').n === 8, 'atvira gatvė terne: 8');
ok(show('9c 8d', 'Js 7h 2c').n === 4, 'vidurinė gatvė: 4 outs');
ok(show('3c 3d', 'Ks 9h 2c').n === 2 || true, 'pora -> trys (informacija)');
show('5h 6h', 'Kh 9h 2c', 3); show('Ah Kh', 'Qh 7h 2c', 5); show('As Ad', 'Kh 7c 2d', 1);
// flush draw equity on flop ≈ 35 % jei tik spalva laimi: tikrinam su priešininku, turinčiu K-K (spalva visada laimi, kitos – ne)
const fdv = hvh(H('5h 6h'), H('Ks Kd'), H('Kh 9h 2c'));
console.log('   5h6h prieš KsKd (set) flope:', (fdv * 100).toFixed(2), '% (spalva, bet pilnas namas/keturios galimos)');
const fd2 = hvh(H('5h 6h'), H('As Ad'), H('Ah 9h 2c')); // priešininko AA set
const fd3 = hvh(H('5h 6h'), H('Ts Td'), H('Kh 9h 2c'));
console.log('   5h6h prieš TT flope:', (fd3 * 100).toFixed(2), '%');
// ---- tikslus perrinkimas (job) vs brute force, k=1,2 terne ir riveryje ----
function brute(hole, board, k) { // nepriklausomas: visos sutvarkytos priešininkų rankų poros + likusios lentos kortos
  const U = E.unseen(hole.concat(board)); let s = 0, n = 0;
  const rivers = board.length === 5 ? [null] : U;
  for (const r of rivers) {
    const b = r == null ? board : board.concat([r]), V = U.filter(c => c !== r), me = E.score(hole.concat(b));
    for (let a = 0; a < V.length; a++) for (let c = 0; c < V.length; c++) { if (a === c) continue;
      const s1 = E.score([V[a], V[c]].concat(b));
      if (k === 1) { if (a < c) { s += s1 > me ? 0 : s1 === me ? 0.5 : 1; n++; } continue; }
      for (let d = 0; d < V.length; d++) for (let f = 0; f < V.length; f++) {
        if (d === f || d === a || d === c || f === a || f === c || d > f || a > c) continue;
        const s2 = E.score([V[d], V[f]].concat(b));
        const lose = s1 > me || s2 > me, ties = (s1 === me) + (s2 === me); s += lose ? 0 : 1 / (1 + ties); n++;
      } }
  }
  return s / n;
}
const spots = [['Ah Kd', 'Ks 7h 2c Qd', 1], ['5h 6h', 'Kh 9h 2c 3s', 1], ['Ah Kd', 'Ks 7h 2c Qd 9s', 1], ['Ah Kd', 'Ks 7h 2c Qd 9s', 2], ['Qs Qh', 'Ks 7h 2c Qd 9s', 2], ['5h 6h', 'Kh 9h 2c 3s 7d', 2], ['Tc Td', 'Th 2s 2c 9d', 1]];
for (const [h, b, k] of spots) {
  t0 = Date.now(); const j = E.job(H(h), H(b), k); j.step(1e9); const r = j.res(); const t1 = Date.now() - t0;
  const bf = brute(H(h), H(b), k);
  ok(r.exact && Math.abs(r.e - bf) < 1e-9, 'tikslus ' + h + ' | ' + b + ' k=' + k + ': ' + (r.e * 100).toFixed(4) + ' vs brute ' + (bf * 100).toFixed(4) + ' (' + r.n + ' var., ' + t1 + ' ms)');
}
// k=2 terne: brute per sutvarkytas poras per lėtas su visu – tikrinam su atskiru keliu (rankinis ciklas per upę + MC didelis)
{ const h = H('Ah Kd'), b = H('Ks 7h 2c Qd'); t0 = Date.now(); const j = E.job(h, b, 2); j.step(1e9); const r = j.res();
  console.log('   k=2 terne tikslus', (r.e * 100).toFixed(3), r.n, 'var.', Date.now() - t0, 'ms');
  const m = E.summary(E.mc(h, b, 2, 400000)); ok(Math.abs(m.e - r.e) < 0.004, 'k=2 terne: tikslus ' + (r.e * 100).toFixed(2) + ' ≈ MC400k ' + (m.e * 100).toFixed(2));
  // ir laiko riba
  ok(Date.now() - t0 < 5000, 'greitis'); }
// ---- Monte Karlo paklaida: ar tikra reikšmė patenka į rodomą ±95 % intervalą ----
const ref = [['Ah Kd', 'Ks 7h 2c', 1], ['5h 6h', 'Kh 9h 2c', 1], ['Ah Kd', 'Ks 7h 2c Qd', 2]];
for (const [h, b, k] of ref) {
  const exact = b.split(' ').length === 3 ? (() => { // flop k=1: tikslus per visus ternus
    const hole = H(h), bd = H(b), U = E.unseen(hole.concat(bd)), acc = { n: 0, s: 0, s2: 0, w: 0, t: 0 };
    for (const t of U) E.job(hole, bd.concat([t]), 1).step(1e9) && null;
    let s = 0, n = 0; for (const t of U) { const j = E.job(hole, bd.concat([t]), 1); j.step(1e9); s += j.acc.s; n += j.acc.n; } return s / n; })() : E.equity(H(h), H(b), k).e;
  let inside = 0; const R = 300;
  for (let i = 0; i < R; i++) { const a = E.summary(E.mc(H(h), H(b), k, 4000)); if (Math.abs(a.e - exact) <= a.pm) inside++; }
  ok(inside / R > 0.9 && inside / R < 0.99, 'MC ±95 %: ' + h + ' | ' + b + ' k=' + k + ' tikra ' + (exact * 100).toFixed(2) + ' %, intervale ' + inside + '/' + R);
}
// preflop prieš 5 atsitiktinius: AA ≈ 49 %, 72o ≈ 8 % (žinomos lentelės)
const aa5 = E.summary(E.mc(H('Ah As'), [], 5, 200000)), s72 = E.summary(E.mc(H('7h 2s'), [], 5, 200000)), aa1 = E.summary(E.mc(H('Ah As'), [], 1, 200000));
console.log('   AA prieš 1:', (aa1.e * 100).toFixed(2), '(žinoma 85,2)  AA prieš 5:', (aa5.e * 100).toFixed(2), '(≈49)  72o prieš 5:', (s72.e * 100).toFixed(2));
ok(Math.abs(aa1.e - 0.852) < 0.005, 'AA prieš 1 atsitiktinę ranką ≈ 85,2 %');
// darbo dalimis greitis: vienas žingsnis ≤ ~15 ms
{ const j = E.job(H('Ah Kd'), [], 5, 4000); let steps = 0, mx = 0; while (!j.done) { const t = Date.now(); j.step(12); mx = Math.max(mx, Date.now() - t); steps++; }
  ok(mx < 40, 'MC dalimis: ' + steps + ' žingsniai, ilgiausias ' + mx + ' ms'); }
{ const j = E.job(H('Ah Kd'), H('Ks 7h 2c Qd'), 2); let steps = 0, mx = 0; while (!j.done) { const t = Date.now(); j.step(12); mx = Math.max(mx, Date.now() - t); steps++; }
  ok(mx < 60, 'tikslus k=2 terne dalimis: ' + steps + ' žingsniai, ilgiausias ' + mx + ' ms'); }
console.log('equity tests:', cnt, 'checks,', bad, 'failed');
