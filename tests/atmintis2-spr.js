// Partija „atmintis2“: generatorių teisingumas ir išsprendžiamumas visuose 6 lygiuose (po 200+ užduočių lygiui).
// Paleidimas: node tests/atmintis2-spr.js
const path = require('path');
const G = {};
global.IQ = { register(g) { G[g.id] = g; } };
for (const id of ['vietos', 'veidai', 'istorija', 'trukdziai', 'marsrutas', 'pirkiniai']) require(path.join(__dirname, '..', 'games', id + '.js'));
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; if (fails < 40) console.log('FAIL ' + m); } };
const seeded = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
const N = 200;
const optsOk = (it, tag, min = 3) => {
  ok(it.opts.filter(o => o === it.ans).length === 1, `${tag}: teisingas atsakymas variantuose lygiai kartą (${it.ans} / ${it.opts})`);
  ok(new Set(it.opts).size === it.opts.length, `${tag}: variantai nesikartoja (${it.opts})`);
  ok(it.opts.length >= min && it.opts.every(o => typeof o === 'string' && o.length), `${tag}: bent ${min} netušti variantai (${it.opts})`);
};
const stat = {};

/* ---- vietos ---- */
{
  const g = G.vietos;
  for (let L = 0; L < 6; L++) for (let s = 0; s < N; s++) {
    const r = seeded(1000 * L + s + 1), T = g.gen(L, s % 10, r), tag = `vietos L${L} #${s}`, n = T.objs.length;
    ok(n === [4, 5, 6, 7, 8, 9][L] && T.N === [4, 4, 5, 5, 6, 6][L], tag + ': daiktų ir kambario dydis');
    ok(new Set(T.objs.map(o => o.r * T.N + o.cc)).size === n && T.objs.every(o => o.r >= 0 && o.cc >= 0 && o.r < T.N && o.cc < T.N), tag + ': vietos skirtingos ir kambaryje');
    ok(new Set(T.objs.map(o => o.t + ':' + o.c)).size === n, tag + ': daiktai skiriasi (forma arba spalva)');
    const types = {}; T.objs.forEach(o => { types[o.t] = (types[o.t] || 0) + 1; });
    ok(Object.values(types).filter(v => v === 2).length === [0, 0, 0, 2, 3, 4][L] && Object.values(types).every(v => v <= 2), tag + ': panašių porų skaičius');
    ok(L < 5 ? T.k === 0 : T.k >= 1 && T.k <= 3, tag + ': pasukimas tik IQ 150');
    for (let a = -1; a <= T.N; a++) for (let b = -1; b <= T.N; b++) { const [x, y] = g.rot(a, b, T.k, T.N); const [p, q] = g.unrot(x, y, T.k, T.N); if (p !== a || q !== b) ok(false, tag + ': pasukimas grįžtamas'); }
    const full = T.objs.reduce((a, o) => a + g.points(o, o.r, o.cc), 0);
    ok(full === n && full >= T.need && T.need === n - 1, tag + ': teisingas sudėliojimas įveikia užduotį');
    ok(T.view > 0 && T.view < 15, tag + ': rodymo laikas');
  }
}
/* ---- veidai ---- */
{
  const g = G.veidai, minD = [3, 3, 3, 3, 2, 2];
  for (let L = 0; L < 6; L++) for (let s = 0; s < N; s++) {
    const T = g.gen(L, s % 10, seeded(2000 * L + s + 7)), tag = `veidai L${L} #${s}`, n = T.people.length;
    ok(n === [3, 4, 5, 6, 7, 8][L], tag + ': žmonių skaičius');
    ok(new Set(T.people.map(p => p.name)).size === n, tag + ': vardai skirtingi');
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) ok(g.dist(T.people[i], T.people[j]) >= minD[L], tag + ': veidai pakankamai skirtingi');
    const lures = T.trials.filter(t => t.lure), prof = L >= 3;
    ok(lures.length === [0, 0, 0, 0, 2, 3][L], tag + ': naujų panašių veidų skaičius');
    ok(T.trials.length === n * (prof ? 2 : 1) + lures.length, tag + ': klausimų skaičius');
    lures.forEach(t => { ok(t.p && T.people.every(p => g.dist(p, t.p) >= 2) && T.people.some(p => g.dist(p, t.p) === 2), tag + ': naujas veidas skiriasi nuo visų, bet panašus į vieną'); ok(t.ans === T.NOT, tag + ': naujam veidui teisinga „Nematytas“'); });
    T.trials.forEach((t, i) => {
      optsOk(t, `${tag} kl.${i}`);
      if (!t.lure) { ok(T.people.includes(t.p), tag + ': klausimas apie matytą žmogų');
        ok(t.kind === 'name' ? t.ans === t.p.name : true, tag + ': vardo atsakymas teisingas'); }
      if (L >= 4) ok(t.kind === 'prof' || t.opts.includes(T.NOT), tag + ': „Nematytas“ yra kiekviename vardo klausime');
    });
    T.people.forEach(p => ok(T.trials.some(t => t.p === p && t.kind === 'name') && (!prof || T.trials.some(t => t.p === p && t.kind === 'prof')), tag + ': apie kiekvieną žmogų klausiama'));
    // profesijos klausimas eina iškart po to paties žmogaus vardo
    T.trials.forEach((t, i) => { if (t.kind === 'prof') ok(i > 0 && T.trials[i - 1].p === t.p && T.trials[i - 1].kind === 'name', tag + ': profesija po vardo'); });
    ok(typeof g.face(T.people[0]) === 'string' && g.face(T.people[0]).startsWith('<svg'), tag + ': veidas piešiamas');
  }
}
/* ---- istorija ---- */
{
  const g = G.istorija, sentences = [[3, 4], [5, 6], [6, 8]];
  g.S.forEach((B, b) => B.forEach((st, i) => {
    const T = g.gen(b * 2, 0, seeded(77 + i));
    const sc = (T.text.match(/[.!?](\s|$)/g) || []).length;
    ok(sc >= sentences[b][0] && sc <= sentences[b][1], `istorija ${b}/${i}: sakinių ${sc}`);
    ok(st.q.length >= [4, 5, 6][b] - (st.ev && b ? 1 : 0), `istorija ${b}/${i}: pakankamai klausimų (${st.q.length})`);
    if (st.ev) ok(st.ev.length >= 3, `istorija ${b}/${i}: bent 3 įvykiai`);
  }));
  ok(g.S.every(B => B.length === 12) && g.S.flat().length >= 36, 'istorija: bent 36 istorijos');
  for (let L = 0; L < 6; L++) {
    const B = g.S[[0, 0, 1, 1, 2, 2][L]];
    for (let s = 0; s < N + B.length * 20; s++) {
      const si = s < B.length * 20 ? s % B.length : undefined;
      const T = g.gen(L, s % 10, seeded(3000 * L + s + 3), si), tag = `istorija L${L} #${s}`;
      const all = [T.text].concat(...T.qs.map(q => [q.q, ...q.opts]));
      ok(all.every(x => !/[{}|]|undefined|NaN/.test(x)), tag + ': visos žymės užpildytos ' + all.find(x => /[{}|]|undefined|NaN/.test(x)));
      ok(T.qs.length === [3, 4, 4, 5, 5, 6][L] && T.need === T.qs.length - 1, tag + ': klausimų skaičius ir tikslas');
      ok(new Set(T.qs.map(q => q.q)).size === T.qs.length, tag + ': klausimai nesikartoja');
      T.qs.forEach((q, i) => {
        optsOk(q, `${tag} kl.${i} „${q.q}“`, Math.min(3, [3, 3, 4, 4, 4, 4][L]));
        ok(q.opts.length <= [3, 3, 4, 4, 4, 4][L], tag + ': variantų ne daugiau nei leidžia lygis');
        if (/^\d+$/.test(q.ans) && !/km\)/.test(q.q)) ok(new RegExp('(^|\\D)' + q.ans + ' ').test(T.text), `${tag}: skaičius ${q.ans} yra tekste`);
        if (/^Kas .*\?$/.test(q.q) && /^[A-ZĄČĘĖĮŠŲŪŽ][a-ząčęėįšųūž]+$/.test(q.ans) && !/įvyko/.test(q.q)) ok(T.text.includes(q.ans.slice(0, -2)), `${tag}: vardas ${q.ans} yra tekste`);
      });
      const st = si == null ? null : B[si];
      if (st && st.ev && L >= 2) ok(T.qs.some(q => /įvyko/.test(q.q)), tag + ': yra įvykių tvarkos klausimas');
      ok(T.inter.length === [0, 0, 0, 0, 6, 8][L], tag + ': trukdžio pavyzdžių skaičius');
      T.inter.forEach((q, i) => { optsOk(q, `${tag} trukdis ${i}`); const [a, b] = q.q.match(/\d+/g).map(Number); ok(+q.ans === a + b, tag + ': trukdžio atsakymas'); });
      ok(T.read >= 8 && T.read <= 40, tag + ': skaitymo laikas ' + T.read);
    }
  }
}
/* ---- trukdziai ---- */
{
  const g = G.trukdziai, catOf = {}; g.CAT.forEach((c, i) => c.forEach(w => { catOf[w] = i; }));
  for (let L = 0; L < 6; L++) for (let s = 0; s < N; s++) {
    const T = g.gen(L, s % 10, seeded(4000 * L + s + 11)), tag = `trukdziai L${L} #${s}`, n = [4, 5, 6, 6, 7, 8][L];
    const words = T.l1.concat(T.l2).flat();
    ok(T.l1.length === n && T.l2.length === n && words.every(w => typeof w === 'string' && catOf[w] != null), tag + ': sąrašai pilni, žodžiai iš žodyno');
    ok(new Set(T.l1.map(p => p[0])).size === n && new Set(T.l2.map(p => p[0])).size === n, tag + ': užuominos sąraše nesikartoja');
    const tg = T.l1.concat(T.l2).map(p => p[1]);
    ok(new Set(tg).size === tg.length, tag + ': antrieji žodžiai visi skirtingi');
    ok(tg.every(w => !T.l1.some(p => p[0] === w) && !T.l2.some(p => p[0] === w)), tag + ': antrasis žodis nėra užuomina');
    T.l1.concat(T.l2).forEach(([a, b]) => ok(catOf[a] !== catOf[b], tag + ': poros žodžiai iš skirtingų grupių'));
    const rep = T.l2.filter(p => T.l1.some(q => q[0] === p[0]));
    ok(rep.length === [0, 2, 3, 6, 7, 8][L], tag + ': kartojasi ' + rep.length);
    if (L === 5) rep.forEach(([a, c]) => ok(catOf[c] === catOf[T.l1.find(q => q[0] === a)[1]], tag + ': IQ 150 — C iš tos pačios grupės kaip B'));
    ok(T.qs.length === n + [2, 2, 3, 3, 4, 4][L] && T.need === Math.ceil(T.qs.length * .75), tag + ': klausimų skaičius');
    T.qs.forEach((q, i) => {
      optsOk(q, `${tag} kl.${i}`, [4, 4, 4, 5, 5, 6][L]);
      const src = (q.list === 1 ? T.l1 : T.l2).find(p => p[0] === q.a);
      ok(src && src[1] === q.ans, tag + ': atsakymas — tikrasis poros žodis tame sąraše');
      const other = (q.list === 1 ? T.l2 : T.l1).find(p => p[0] === q.a);
      if (other) ok(q.opts.includes(other[1]) && q.lure === other[1], tag + ': kito sąrašo žodis įtrauktas kaip trukdis');
    });
    T.delay.forEach(q => optsOk(q, tag + ' trukdis'));
    ok(T.delay.length === [0, 0, 0, 0, 6, 8][L], tag + ': trukdžio ilgis');
  }
}
/* ---- marsrutas ---- */
{
  const g = G.marsrutas;
  for (let L = 0; L < 6; L++) for (let s = 0; s < N; s++) {
    const T = g.gen(L, s % 10, seeded(5000 * L + s + 5)), tag = `marsrutas L${L} #${s}`, G_ = T.G, R = T.route;
    ok(G_ === [5, 5, 6, 6, 7, 7][L] && R.length === [5, 7, 9, 11, 13, 15][L] + 1, tag + ': tinklas ir kelio ilgis');
    ok(R.every(([r, c]) => r >= 0 && c >= 0 && r < G_ && c < G_), tag + ': kelias tinkle');
    ok(new Set(R.map(p => p.join())).size === R.length, tag + ': sankryžos nesikartoja');
    for (let i = 1; i < R.length; i++) ok(Math.abs(R[i][0] - R[i - 1][0]) + Math.abs(R[i][1] - R[i - 1][1]) === 1, tag + ': žingsniai į gretimą sankryžą');
    ok(T.lms.length === [8, 7, 6, 4, 3, 2][L] && new Set(T.lms.map(m => m.r + ',' + m.c)).size === T.lms.length && T.lms.every(m => m.r < G_ - 1 && m.c < G_ - 1), tag + ': orientyrai kvartaluose');
    ok(L < 5 ? T.t === 0 : T.t >= 1 && T.t <= 4, tag + ': transformacija tik IQ 150');
    for (const n of [G_, G_ - 1]) { const img = new Set(); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) img.add(g.tf(r, c, T.t, n).join()); ok(img.size === n * n, tag + ': transformacija abipusiškai vienareikšmė'); }
    const D = R.map(([r, c]) => g.tf(r, c, T.t, G_));
    for (let i = 1; i < D.length; i++) ok(Math.abs(D[i][0] - D[i - 1][0]) + Math.abs(D[i][1] - D[i - 1][1]) === 1, tag + ': transformuotas kelias išlieka tinkamas');
    ok(T.err >= 1 && T.ms >= 300, tag + ': klaidų riba ir greitis');
  }
}
/* ---- pirkiniai ---- */
{
  const g = G.pirkiniai, all = new Set(g.CAT.flat()), near = w => g.CLOSE.filter(p => p.includes(w)).map(p => p[0] === w ? p[1] : p[0]);
  ok(all.size === g.CAT.flat().length, 'pirkiniai: žodyne prekės nesikartoja');
  ok(g.CLOSE.flat().every(w => all.has(w)), 'pirkiniai: panašių porų žodžiai yra žodyne');
  for (let L = 0; L < 6; L++) for (let s = 0; s < N; s++) {
    const T = g.gen(L, s % 10, seeded(6000 * L + s + 9)), tag = `pirkiniai L${L} #${s}`, n = [5, 6, 7, 8, 9, 10][L];
    ok(T.list.length === n && new Set(T.list).size === n && T.list.every(w => all.has(w)), tag + ': sąrašas');
    ok(T.shelf.length === [12, 15, 18, 20, 24, 24][L] && new Set(T.shelf).size === T.shelf.length && T.shelf.every(w => all.has(w)), tag + ': lentyna');
    ok(T.list.every(w => T.shelf.includes(w)), tag + ': visos sąrašo prekės yra lentynoje');
    ok(T.list.every(w => !near(w).some(x => T.list.includes(x))), tag + ': sąraše nėra supainiojamų porų');
    ok(T.closeN >= [0, 1, 2, 4, 5, 7][L], tag + ': labai panašių trukdžių ' + T.closeN);
    if (L === 0) ok(T.closeN <= 1, tag + ': IQ 90 trukdžiai nepanašūs');
    ok(g.lcs(T.list, T.list) === n && T.needHit === n - 1 && T.needOrd === n - 2 && T.order === (L >= 4), tag + ': tikslai pasiekiami');
    stat.closeMax = Math.max(stat.closeMax || 0, T.closeN);
  }
}
console.log(`patikrinimų: ${checks}`);
console.log(fails ? 'NEPAVYKO: ' + fails : 'ATMINTIS2 GENERATORIŲ TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
