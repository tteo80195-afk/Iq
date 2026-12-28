const G = require('./load.js')('durnius'); const E = G._eng;
let bad = 0, cnt = 0; const ok = (c, m) => { cnt++; if (!c) { bad++; console.log('FAIL', m); } };
const subsets = (arr, k) => { const out = []; (function rec(i, cur) { if (cur.length === k) { out.push(cur.slice()); return; } for (let j = i; j < arr.length; j++) { cur.push(arr[j]); rec(j + 1, cur); cur.pop(); } })(0, []); return out; };
// brute force: visi galimi priešininko nežinomų kortų rinkiniai iš to, ko žaidėjas nematė
function brute(st, p, q, c) {
  const kn = st.hands[q].filter(x => st.known[q].includes(x.id));
  const seen = new Set([...st.hands[p], ...st.discard, ...st.table.flatMap(x => x.d ? [x.a, x.d] : [x.a])].map(x => x.id));
  if (st.talon.length) seen.add(st.trumpCard.id);
  for (let o = 0; o < st.n; o++) if (o !== p) st.known[o].forEach(id => seen.add(id));
  const pool = C36.filter(x => !seen.has(x.id) && !removed.has(x.id));
  const m = st.hands[q].length - kn.length; let hit = 0, all = 0;
  for (const S of subsets(pool, m)) { all++; if (kn.concat(S).some(x => E.beats(c, x, st.trump))) hit++; }
  return hit / all;
}
let C36, removed;
let maxErr = 0, cases = 0, peekOk = 0;
for (let t = 0; t < 400; t++) {
  const n = t % 3 === 0 ? 3 : 2;
  const st = E.deal(n);
  // pažaidžiam atsitiktinai kelis ėjimus, kad atsirastų išmestų, paimtų (žinomų) kortų ir mažesnė kaladė
  const steps = Math.floor(Math.random() * 60);
  for (let k = 0; k < steps && !st.over; k++) { const L = E.legal(st); E.apply(st, L[Math.floor(Math.random() * L.length)]); }
  if (st.over) continue;
  C36 = []; for (let o = 0; o < st.n; o++) C36.push(...st.hands[o]); C36.push(...st.talon); // visos dar žaidžiamos kortos (ne stalas ir ne išmestos)
  removed = new Set();
  const U = E.unseen(st, 0);
  if (U.length > 22) continue; // brute force tik mažiems atvejams
  for (let q = 1; q < st.n; q++) {
    if (st.out.includes(q) || !st.hands[q].length) continue;
    const kn = st.hands[q].filter(x => st.known[q].includes(x.id)).length;
    if (st.hands[q].length - kn > 6) continue;
    for (const c of st.hands[0]) {
      const a = E.beatProb(st, 0, q, c), b = brute(st, 0, q, c);
      maxErr = Math.max(maxErr, Math.abs(a - b)); cases++;
      ok(Math.abs(a - b) < 1e-9, 'prob ' + a + ' vs ' + b);
    }
    // nežvilgčiojimas: sukeičiam q nežinomas kortas su kaladės (ne paskutinės) – rezultatas turi nepasikeisti
    const unk = st.hands[q].filter(x => !st.known[q].includes(x.id));
    if (unk.length && st.talon.length > 2) {
      const before = st.hands[0].map(c => E.beatProb(st, 0, q, c)).join();
      const i = Math.floor(Math.random() * unk.length), j = Math.floor(Math.random() * (st.talon.length - 1));
      const hi = st.hands[q].indexOf(unk[i]); const tmp = st.hands[q][hi]; st.hands[q][hi] = st.talon[j]; st.talon[j] = tmp;
      const after = st.hands[0].map(c => E.beatProb(st, 0, q, c)).join();
      ok(before === after, 'peeking!'); if (before === after) peekOk++;
      ok(E.unseen(st, 0).length === U.length, 'unseen count stable');
    }
  }
}
// rankinis mažas atvejis: koziris ♥ (s=1); gynėjas turi 2 nežinomas kortas; nematytos: 3 kortos
{ let id = 0; const k = (r, s) => ({ r, s, id: id++ });
  const me = [k(9, 0)], opp = [k(10, 0), k(6, 2)], talon = [k(7, 3), k(14, 1)]; // A♥ – atverstas koziris (matomas)
  const st = { n: 2, hands: [me, opp], talon, table: [], discard: [k(6, 0), k(7, 0), k(8, 0), k(11, 0), k(12, 0), k(13, 0), k(14, 0)], out: [], known: [[], []], trump: 1, trumpCard: talon[1] };
  // nematytos: 10♠, 6♦, 7♣ (A♥ matomas). Mušti 9♠ gali tik 10♠. P = 1 - C(2,2)/C(3,2) = 2/3
  ok(E.unseen(st, 0).length === 3, 'unseen 3'); ok(Math.abs(E.beatProb(st, 0, 1, me[0]) - 2 / 3) < 1e-12, 'hand case 2/3 = ' + E.beatProb(st, 0, 1, me[0]));
  st.known[1].push(opp[0].id); ok(E.beatProb(st, 0, 1, me[0]) === 1, 'known beater -> 1');
}
console.log('durnius prob tests:', cnt, 'checks,', bad, 'failed; brute-force cases', cases, 'max err', maxErr.toExponential(1), 'no-peek swaps', peekOk);
