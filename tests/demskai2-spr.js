// Partija „demskai2“: generatorių teisingumo testas (be naršyklės), po N (200) užduočių kiekvienam iš 6 lygių.
// Tikrinama NEPRIKLAUSOMAI nuo žaidimų kodo, kur įmanoma: trupmenos – savo racionaliųjų skaičių analizatoriumi iš rodomo teksto,
// grąža – savo dinaminiu programavimu (neribotas ir ribotas kiekis), pokyčiai – lyginant abu scenos variantus.
const path = require('path');
const G = {}; global.window = {}; global.IQ = { register: g => { G[g.id] = g; }, css() {}, h() {} };
const IDS = ['paieska', 'pokyciai', 'perjungimas', 'skaiciutiese', 'trupmenos', 'graza'];
for (const id of IDS) require(path.join(__dirname, '..', 'games', id + '.js'));
const N = +process.env.N || 200; let fails = 0; const shown = new Set(); const bad = m => { const k = m.replace(/[\d−,./ ]+/g, '#').slice(0, 60); if (!shown.has(k) && shown.size < 40) { shown.add(k); console.log('FAIL ' + m); } fails++; }; // kiekvieną klaidos rūšį rodom vieną kartą
const rng = seed => { let s = Math.imul(seed + 1, 2654435761) >>> 0 || 1; const f = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; for (let i = 0; i < 8; i++) f(); return f; };
const each = (id, fn) => { const t0 = Date.now(); let worst = 0; for (let L = 0; L < 6; L++) for (let k = 0; k < N; k++) { const t = Date.now(); fn(L, k % 10, rng(L * 100003 + k * 7919 + id.length)); worst = Math.max(worst, Date.now() - t); }
  console.log(`${id}: ${6 * N} užduočių patikrinta per ${((Date.now() - t0) / 1000).toFixed(1)} s (lėčiausia ${worst} ms)`); if (worst > 1500) bad(`${id}: generavimas per lėtas (${worst} ms)`); };

/* ---------- paieska: taikinys unikalus, trukdžiai – tikras požymių derinys ---------- */
each('paieska', (L, task, r) => {
  const g = G.paieska, T = g.gen(L, task, r), key = f => f.shape + '' + f.col + f.size;
  if (T.trials.length < 20) bad(`paieska L${L}: per mažai bandymų`);
  const pres = T.trials.filter(t => t.present).length; if (pres !== T.trials.length / 2) bad(`paieska L${L}: taikinys yra ${pres}/${T.trials.length}`);
  const tk = key(T.target);
  for (const tr of T.trials) {
    const n = tr.items.filter(it => key(it) === tk).length;
    if (n !== (tr.present ? 1 : 0)) bad(`paieska L${L}: taikinių ${n}, turi būti ${tr.present ? 1 : 0}`);
    if (tr.items.length !== tr.N) bad(`paieska L${L}: objektų ${tr.items.length} ≠ ${tr.N}`);
    for (const it of tr.items) if (key(it) !== tk) { // trukdis turi skirtis lygiai vienu požymiu
      const d = (it.shape !== T.target.shape) + (it.col !== T.target.col) + (it.size !== T.target.size); if (d !== 1) bad(`paieska L${L}: trukdis skiriasi ${d} požymiais`); }
    // jokio požymio „iššokimo“: kiekviena taikinio požymio reikšmė turi būti ir tarp trukdžių (kai trukdžių ≥ tipų)
    const dis = tr.items.filter(it => key(it) !== tk);
    if (dis.length >= T.kinds.length) for (const f of ['shape', 'col'].concat(T.depth === 3 ? ['size'] : [])) if (!dis.some(it => it[f] === T.target[f])) bad(`paieska L${L}: požymis ${f} iššoka`);
    // objektai nesikerta net ir pasukti (apibrėžtiniai apskritimai nesikerta)
    for (let i = 0; i < tr.items.length; i++) for (let j = i + 1; j < tr.items.length; j++) { const a = tr.items[i], b = tr.items[j]; if (Math.hypot(a.x - b.x, a.y - b.y) < (a.s + b.s) * Math.SQRT2) bad(`paieska L${L}: objektai persidengia`); }
  }
  if (T.depth !== (L >= 3 ? 3 : 2)) bad(`paieska L${L}: gylis`);
});

/* ---------- pokyciai: lygiai vienas pokytis, tinkamo dydžio, objektai nepersidengia ---------- */
each('pokyciai', (L, task, r) => {
  const g = G.pokyciai, P = g.P, T = g.gen(L, task, r);
  for (const sc of T.scenes) {
    const ids = new Set(sc.A.map(o => o.id).concat(sc.B.map(o => o.id))), diffs = [];
    for (const id of ids) {
      const a = sc.A.find(o => o.id === id), b = sc.B.find(o => o.id === id);
      if (!a || !b) { diffs.push({ id, t: 'buvimas' }); continue; }
      const ch = ['hue', 'r', 'x', 'y', 'shape'].filter(k => Math.abs(a[k] - b[k]) > 1e-9 || (k === 'shape' && a[k] !== b[k]));
      if (ch.length) diffs.push({ id, t: ch.join(','), a, b });
    }
    if (diffs.length !== 1) { bad(`pokyciai L${L}: pokyčių ${diffs.length}`); continue; }
    const d = diffs[0]; if (d.id !== sc.id) bad(`pokyciai L${L}: pažymėtas ne tas objektas`);
    const want = { spalva: 'hue', dydis: 'r', vieta: 'x,y', buvimas: 'buvimas' }[sc.type];
    if (d.t !== want && !(sc.type === 'vieta' && (d.t === 'x' || d.t === 'y'))) bad(`pokyciai L${L}: tipas ${sc.type}, o pakito ${d.t}`);
    if (!P.types[L].includes(sc.type)) bad(`pokyciai L${L}: tipas ${sc.type} šiam lygiui negalimas`);
    if (sc.type === 'spalva') { const dh = Math.abs(d.a.hue - d.b.hue) % 360, m = Math.min(dh, 360 - dh); if (m < P.hue[L] - 1e-9) bad(`pokyciai L${L}: spalvos pokytis per mažas (${m}°)`); }
    if (sc.type === 'dydis') { const q = Math.max(d.a.r, d.b.r) / Math.min(d.a.r, d.b.r); if (q < P.grow[L] - 1e-9 || Math.min(d.a.r, d.b.r) < 2.2) bad(`pokyciai L${L}: dydžio pokytis ${q}`); }
    if (sc.type === 'vieta') { const s = Math.hypot(d.a.x - d.b.x, d.a.y - d.b.y); if (s < P.shift[L] - 1e-9) bad(`pokyciai L${L}: poslinkis ${s}`); }
    for (const V of [sc.A, sc.B]) {
      if (V.length < P.n[L] - 1) bad(`pokyciai L${L}: per mažai objektų`);
      for (const o of V) if (o.x - o.r < 0.5 || o.y - o.r < 0.5 || o.x + o.r > 99.5 || o.y + o.r > 99.5) bad(`pokyciai L${L}: objektas už ribų`);
      for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (Math.hypot(V[i].x - V[j].x, V[i].y - V[j].y) < V[i].r + V[j].r + 1) bad(`pokyciai L${L}: objektai persidengia`);
    }
  }
  if (T.scenes.length !== 5 || T.need > 5) bad(`pokyciai L${L}: scenų skaičius`);
});

/* ---------- perjungimas: atsakymai apibrėžti, perjungimų ir nesuderinamų bandymų dalis ---------- */
each('perjungimas', (L, task, r) => {
  const g = G.perjungimas, T = g.gen(L, task, r), n = T.trials.length;
  const truth = (s, rule) => rule === 0 ? s.d % 2 === 0 : rule === 1 ? s.d > 5 : s.sh === 0;
  let sw = 0, inc = 0;
  T.trials.forEach((t, i) => {
    if (!(t.d >= 1 && t.d <= 9 && t.d !== 5)) bad(`perjungimas L${L}: skaičius ${t.d}`);
    if (t.ans !== truth(t, t.rule)) bad(`perjungimas L${L}: neteisingas atsakymas`);
    if (t.rule >= T.nr) bad(`perjungimas L${L}: taisyklė ${t.rule}`);
    if (i && t.sw !== (t.rule !== T.trials[i - 1].rule)) bad(`perjungimas L${L}: perjungimo žymė`);
    if (t.sw) sw++;
    if (new Set(Array.from({ length: T.nr }, (_, k) => truth(t, k))).size > 1) inc++;
  });
  if (T.order === 'ab') { if (!T.trials.every((t, i) => !i || t.sw === (i % 2 === 0))) bad(`perjungimas L${L}: AABB tvarka`); }
  else if (Math.abs(sw / (n - 1) - .5) > .05) bad(`perjungimas L${L}: perjungimų dalis ${sw}/${n - 1}`);
  if (inc !== n / 2) bad(`perjungimas L${L}: nesuderinamų ${inc}/${n}`);
  if (L >= 3 && new Set(T.trials.map(t => t.rule)).size !== 3) bad(`perjungimas L${L}: ne visos 3 taisyklės`);
  if (n < 20) bad(`perjungimas L${L}: per mažai bandymų`);
});

/* ---------- racionalieji skaičiai iš rodomo teksto ---------- */
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const Q = (p, q) => { p = BigInt(p); q = BigInt(q); if (q < 0n) { p = -p; q = -q; } const g = gcd(p, q) || 1n; return [p / g, q / g]; };
const qeq = (a, b) => a[0] * b[1] === b[0] * a[1], qlt = (a, b) => a[0] * b[1] < b[0] * a[1];
function parse(s) {
  s = s.trim().replace(/−/g, '-'); let m;
  if ((m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/))) { const w = BigInt(m[2]), a = BigInt(m[3]), b = BigInt(m[4]); if (a >= b) return null; return Q((m[1] ? -1n : 1n) * (w * b + a), b); }
  if ((m = s.match(/^(-?\d+)\/(\d+)$/))) return Q(m[1], m[2]);
  if ((m = s.match(/^(-?\d+)(?:,(\d+))? %$/))) { const fr = m[2] || ''; return Q(BigInt(m[1] + fr), 100n * 10n ** BigInt(fr.length)); }
  if ((m = s.match(/^(-?\d+),(\d+)$/))) return Q(BigInt(m[1] + m[2]), 10n ** BigInt(m[2].length));
  if ((m = s.match(/^-?\d+$/))) return Q(s, 1);
  return null;
}
// patikrinam patį analizatorių
for (const [s, p, q] of [['3/8', 3, 8], ['2 1/3', 7, 3], ['−1 2/3', -5, 3], ['37,5 %', 3, 8], ['0,375', 3, 8], ['−0,45', -9, 20], ['20 %', 1, 5], ['12', 12, 1]]) { const x = parse(s); if (!x || !qeq(x, Q(p, q))) bad('analizatorius: ' + s); }

/* ---------- skaiciutiese ---------- */
each('skaiciutiese', (L, task, r) => {
  const g = G.skaiciutiese, T = g.gen(L, task, r);
  if (T.items.length !== 8) bad(`skaiciutiese L${L}: skaičių ${T.items.length}`);
  const seen = new Set();
  for (const it of T.items) {
    const x = parse(it.label); if (!x) { bad(`skaiciutiese L${L}: neatpažintas užrašas „${it.label}“`); continue; }
    const f = Number(x[0]) / Number(x[1]);
    if (Math.abs((f - it.a) / (it.b - it.a) - it.f) > 1e-9) bad(`skaiciutiese L${L}: vieta ${it.label} neatitinka`);
    if (!(qlt(Q(it.a, 1), x) && qlt(x, Q(it.b, 1)))) bad(`skaiciutiese L${L}: ${it.label} ne tiesėje ${it.a}…${it.b}`);
    if (it.f < .04 || it.f > .96) bad(`skaiciutiese L${L}: per arti galo`);
    if (g.pae(it.f, it) !== 0) bad(`skaiciutiese L${L}: tiksli vieta ≠ 0 klaidos`);
    if (seen.has(it.label + it.a + it.b)) bad(`skaiciutiese L${L}: kartojasi ${it.label}`); seen.add(it.label + it.a + it.b);
  }
  const nfr = T.items.filter(o => o.label.includes('/')).length;
  if ((L === 4 && nfr !== 8) || (L === 5 && nfr < 2)) bad(`skaiciutiese L${L}: trupmenų ${nfr}`);
  if (L >= 2 && !T.items.some(it => it.a < 0 || it.a >= 200 || it.b > 100)) bad(`skaiciutiese L${L}: nėra sudėtingesnių tiesių`);
  if (!(T.thr > 0 && T.thr <= 7)) bad(`skaiciutiese L${L}: riba ${T.thr}`);
});

/* ---------- trupmenos: lygiai vienas teisingas atsakymas, tikrinant tiksliąja aritmetika ---------- */
const kindsSeen = {};
each('trupmenos', (L, task, r) => {
  const g = G.trupmenos, T = g.gen(L, task, r);
  if (T.qs.length !== 8) bad(`trupmenos L${L}: klausimų ${T.qs.length}`);
  for (const q of T.qs) {
    (kindsSeen[L] = kindsSeen[L] || new Set()).add(q.kind);
    const A = q.args.map(parse), O = q.opts.map(s => q.kind === 'order' ? s.split(' < ').map(parse) : s === 'Lygūs' ? 'eq' : parse(s));
    if (O.some(o => o == null || (Array.isArray(o) && Array.isArray(o[0]) && o.some(z => z == null)))) { bad(`trupmenos L${L} ${q.kind}: neatpažintas variantas ${q.opts.join(' ; ')}`); continue; }
    if (new Set(q.opts).size !== q.opts.length) bad(`trupmenos L${L} ${q.kind}: pasikartojantys variantai`);
    let good;
    switch (q.kind) {
      case 'model': good = O.map(o => qeq(o, Q(q.pic.k, q.pic.n))); if (q.args[0] !== q.pic.k + '/' + q.pic.n) bad('trupmenos model args'); break;
      case 'cmp': { const [a, b] = A; good = [qlt(b, a), qlt(a, b), qeq(a, b)]; if (q.opts[0] !== q.args[0] || q.opts[1] !== q.args[1]) bad('trupmenos cmp opts'); break; }
      case 'equiv': case 'mixed': case 'pct': case 'dec': good = O.map(o => qeq(o, A[0])); break;
      case 'simp': good = q.opts.map((s, i) => qeq(O[i], A[0]) && /^\d+\/\d+$/.test(s) && gcd(O[i][0], O[i][1]) === 1n && s === O[i][0] + '/' + O[i][1]); break;
      case 'missing': { const c = A[1]; good = O.map(o => qeq(Q(o[0] * 1n, c[0]), A[0])); break; }
      case 'order': good = O.map(seq => seq.every((x, i) => !i || qlt(seq[i - 1], x))); if (new Set(O[0].map(x => x.join())).size !== O[0].length) bad('trupmenos order: lygios reikšmės'); break;
      case 'between': good = O.map(o => qlt(A[0], o) && qlt(o, A[1])); break;
      case 'max': good = O.map(o => O.every(z => z === o || qlt(z, o))); break;
      default: bad('trupmenos: nežinomas tipas ' + q.kind); good = [];
    }
    const n = good.filter(Boolean).length;
    if (n !== 1 || !good[q.ans]) bad(`trupmenos L${L} ${q.kind}: teisingų ${n}, nurodytas ${q.ans}: ${q.prompt} ${q.args.join('|')} → ${q.opts.join(' ; ')}`);
    if (q.kind !== 'cmp' && q.kind !== 'order' && q.opts.length !== 4) bad(`trupmenos L${L} ${q.kind}: variantų ${q.opts.length}`);
    // visi trupmenų variantai teigiami
    if (O.some(o => Array.isArray(o) && typeof o[0] === 'bigint' && o[0] <= 0n)) bad(`trupmenos L${L} ${q.kind}: neteigiamas variantas`);
  }
});
for (let L = 0; L < 6; L++) if (!kindsSeen[L] || kindsSeen[L].size < 2) bad(`trupmenos L${L}: per mažai klausimų tipų`);
console.log('trupmenos: klausimų tipai pagal lygį: ' + Object.entries(kindsSeen).map(([L, s]) => L + ':' + [...s].join('/')).join('  '));

/* ---------- graza: optimumas nepriklausomu DP, visada pasiekiamas, kasos ribos ---------- */
const DEN = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
function minPieces(amount, cnt) { // paprastas DP: dp[a] su ribotu kiekiu – kiekvieną vienetą dedam po vieną (0/1 kuprinė)
  const INF = 1e9; let dp = new Array(amount + 1).fill(INF); dp[0] = 0;
  DEN.forEach((d, i) => { const k = Math.min(cnt[i], Math.floor(amount / d)); for (let c = 0; c < k; c++) for (let a = amount; a >= d; a--) if (dp[a - d] + 1 < dp[a]) dp[a] = dp[a - d] + 1; });
  return dp[amount] >= INF ? null : dp[amount];
}
let traps = 0;
each('graza', (L, task, r) => {
  const g = G.graza, P = g.P, T = g.gen(L, task, r);
  if (T.rounds.length !== 5) bad(`graza L${L}: pirkėjų ${T.rounds.length}`);
  let tr = 0;
  for (const x of T.rounds) {
    const m = minPieces(x.amount, x.till);
    if (m == null) { bad(`graza L${L}: suma ${x.amount} nepasiekiama`); continue; }
    if (m !== x.min) bad(`graza L${L}: optimumas ${x.min}, DP rado ${m}`);
    const s = x.opt.reduce((a, n, i) => a + n * DEN[i], 0), c = x.opt.reduce((a, b) => a + b, 0);
    if (s !== x.amount || c !== x.min || x.opt.some((n, i) => n > x.till[i])) bad(`graza L${L}: pavyzdinis sprendimas netinka`);
    if (x.mode === 'change' && (x.paid - x.price !== x.amount || x.price < 1 || x.paid <= x.price)) bad(`graza L${L}: grąžos aritmetika`);
    if (!P.modes[L].includes(x.mode)) bad(`graza L${L}: režimas ${x.mode}`);
    if (x.amount < 1 || x.amount > 10000) bad(`graza L${L}: suma ${x.amount}`);
    if (x.trap) { tr++; // godus būdas tikrai neoptimalus arba nepasiekia sumos
      let a = x.amount, n = 0; for (let i = DEN.length - 1; i >= 0; i--) { const k = Math.min(x.till[i], Math.floor(a / DEN[i])); a -= k * DEN[i]; n += k; }
      if (a === 0 && n === m) bad(`graza L${L}: „spąstai“, bet godus būdas optimalus`); }
  }
  if (tr < P.traps[L]) bad(`graza L${L}: spąstų ${tr} < ${P.traps[L]}`);
  traps += tr;
});
console.log(`graza: pirkėjų su „godaus būdo spąstais“: ${traps}`);

console.log(fails ? 'NEPAVYKO: ' + fails : 'DEMSKAI2 GENERATORIŲ TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
