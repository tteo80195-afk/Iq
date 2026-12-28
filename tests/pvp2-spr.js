// Partija „pvp2“: taisyklių varikliai ir kompiuterio ėjimų teisėtumas (be naršyklės).
// go — kirtimas, savižudybė, ko/superko, akys, ploto skaičiavimas su negyvais akmenimis, kompiuterio partijos;
// nardai — ėjimų generavimas (abu kauliukai / didesnysis), baras, kirtimas, išvedimas, atsitiktinės partijos;
// kinsaskes — šuolių grandinės, tikslo trikampis, prieš trukdymą taisyklė, kompiuterio partijos;
// vilkas — pergalės sąlygos, išspręsta pradinė padėtis (avys laimi), tobulos avys prieš tobulą vilką.
const fs = require('fs'), vm = require('vm'), path = require('path');
function load(id) {
  const reg = {}, ctx = { IQ: { register: g => reg[g.id] = g, css() {}, pick: a => a[Math.floor(Math.random() * a.length)] }, Math, Date, console, Set, Map, Array, Object, String, Number, JSON,
    Uint8Array, Int8Array, Int32Array, Float64Array };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.resolve(__dirname, '..', 'games', id + '.js'), 'utf8'), ctx); return reg[id];
}
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c || process.env.V) console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const sec = s => console.log('— ' + s);

/* ---------------- GO ---------------- */
{
  sec('go'); const g = load('go'), E = g._eng, P = E.pt;
  const put = (b, list, c) => list.forEach(([r, cc]) => b[P(r, cc)] = c);
  // kirtimas
  let b = E.init(); put(b, [[0, 1], [1, 0]], 1); put(b, [[0, 0]], 2);
  ok(E.play(b, P(5, 5), 1, { ko: -1 }) === 0, 'go: paprastas ėjimas be kirtimo');
  b = E.init(); put(b, [[3, 4], [4, 3], [4, 5]], 1); put(b, [[4, 4]], 2);
  ok(E.play(b, P(5, 4), 1, { ko: -1 }) === 1 && b[P(4, 4)] === 0, 'go: apsuptas akmuo nukertamas');
  b = E.init(); put(b, [[0, 0], [0, 1]], 2); put(b, [[1, 0]], 1);
  ok(E.play(b, P(1, 1), 1, { ko: -1 }) === 0 && b[P(0, 0)] === 2, 'go: grupė, turinti kvėpavimą, nekertama');
  // grupė kampe: kvėpavimų nebėra po juodų ėjimo
  b = E.init(); put(b, [[0, 0], [0, 1]], 2); put(b, [[0, 2], [1, 0]], 1);
  ok(E.play(b, P(1, 1), 1, { ko: -1 }) === 2 && !b[P(0, 0)] && !b[P(0, 1)], 'go: dviejų akmenų grupė kampe nukertama');
  // savižudybė draudžiama
  b = E.init(); put(b, [[0, 1], [1, 0]], 2);
  ok(E.play(b, P(0, 0), 1, { ko: -1 }) === -1 && b[P(0, 0)] === 0, 'go: savižudybė draudžiama');
  // savižudybė, kuri kerta, leidžiama
  b = E.init(); put(b, [[0, 1], [1, 0]], 2); put(b, [[0, 2], [1, 1], [2, 0]], 1);
  ok(E.play(b, P(0, 0), 1, { ko: -1 }) === 2, 'go: ėjimas į „savižudišką“ tašką leidžiamas, jei kerta');
  // ko
  b = E.init(); put(b, [[3, 3], [4, 2], [5, 3]], 1); put(b, [[3, 4], [4, 5], [5, 4], [4, 3]], 2);
  const st = { ko: -1 }; const hist = new Set([E.key(b)]);
  ok(E.play(b, P(4, 4), 1, st) === 1 && st.ko === P(4, 3), 'go: ko kirtimas pažymi ko tašką');
  hist.add(E.key(b));
  ok(E.play(b.slice(), P(4, 3), 2, { ko: st.ko }) === -1, 'go: paprasto ko atkirtimas iškart draudžiamas');
  ok(E.legalReal(b, P(4, 3), 2, -1, hist) === null, 'go: pozicinė superko draudžia atkurti buvusią padėtį (net be ko žymės)');
  ok(E.legalReal(b, P(0, 0), 2, st.ko, hist) !== null, 'go: kiti ėjimai leidžiami');
  // akys
  b = E.init(); put(b, [[0, 1], [1, 0], [1, 1]], 1);
  ok(E.isEye(b, P(0, 0), 1) && !E.isEye(b, P(0, 0), 2), 'go: kampinė akis atpažįstama');
  b = E.init(); put(b, [[3, 4], [4, 3], [4, 5], [5, 4]], 1); put(b, [[3, 3], [5, 5]], 2);
  ok(!E.isEye(b, P(4, 4), 1), 'go: netikra akis (dvi priešininko įstrižai) neatpažįstama kaip akis');
  // ploto skaičiavimas: juoda siena 3 stulpelyje, balta — 5
  b = E.init(); for (let r = 0; r < 9; r++) { b[P(r, 3)] = 1; b[P(r, 5)] = 2; }
  let sc = E.score(b); ok(sc.B === 36 && sc.W === 36, `go: plotas 36 : 36 (${sc.B} : ${sc.W})`);
  b[P(1, 1)] = 2; sc = E.score(b); ok(sc.B === 9 && sc.W === 37, `go: be žymės priešininko akmuo „sugadina“ plotą (${sc.B} : ${sc.W})`);
  sc = E.score(b, new Set([P(1, 1)])); ok(sc.B === 36 && sc.W === 36, `go: pažymėtas negyvu — plotas grįžta juodiesiems (${sc.B} : ${sc.W})`);
  const dd = E.deadEstimate(b, 1, -1, 300); ok(dd.has(P(1, 1)) && dd.size === 1, 'go: kompiuteris pats įvertina vienišą akmenį kaip negyvą');
  // atsitiktinės partijos: baigiasi, nėra grupių be kvėpavimų
  let bad = 0;
  for (let k = 0; k < 300; k++) { const bb = E.init(); E.playout(bb, 1, { ko: -1 }, null, null); for (const p of E.PTS) if (bb[p] && !E.hasLib(bb, p)) bad++; }
  ok(!bad, 'go: 300 atsitiktinių partijų — nėra grupių be kvėpavimų');
  // kompiuteris (IQ 90 ir IQ 110) prieš atsitiktinį žaidėją su tikra superko: tik teisėti ėjimai, partija baigiasi
  for (const L of [0, 2]) {
    let illegal = 0, ended = 0, aiWins = 0, tmax = 0; const N = L ? 3 : 6;
    for (let k = 0; k < N; k++) {
      let bb = E.init(), ko = -1, turn = 1, passes = 0, n = 0; const H = new Set([E.key(bb)]);
      while (passes < 2 && n < 250) {
        let mv;
        if (turn === 2) { const t0 = Date.now(); mv = E.search(bb, 2, ko, H, g._aiCfg(L, 0)).move; tmax = Math.max(tmax, Date.now() - t0); }
        else { const c = E.candidates(bb, 1, ko).filter(p => E.legalReal(bb, p, 1, ko, H)); mv = c.length ? c[Math.floor(Math.random() * c.length)] : -1; }
        if (mv < 0) { passes++; ko = -1; }
        else { const r = E.legalReal(bb, mv, turn, ko, H); if (!r) { illegal++; break; } bb = r.b; ko = r.ko; H.add(E.key(bb)); passes = 0; }
        turn = 3 - turn; n++;
      }
      if (passes >= 2) ended++;
      const s2 = E.score(bb, E.deadEstimate(bb, turn, -1, 200)); if (s2.W + E.KOMI > s2.B) aiWins++;
    }
    ok(!illegal && ended === N, `go: IQ ${[90, 100, 110][L]} kompiuteris — ${N} partijų, neteisėtų ėjimų ${illegal}, baigtos dviem praleidimais ${ended}`);
    ok(aiWins >= N - 1, `go: IQ ${[90, 100, 110][L]} kompiuteris laimi prieš atsitiktinį žaidėją ${aiWins}/${N}; ilgiausias ėjimas ${tmax} ms`);
  }
  let t0 = Date.now(); const rr = E.search(E.init(), 1, -1, new Set(), g._aiCfg(5, 9)); const tt = Date.now() - t0;
  ok(tt < 1100 && rr.move > 0, `go: IQ 150 ėjimas per ${tt} ms (${rr.n} atsitiktinių partijų)`);
  ok(g._aiCfg(0, 0).n < g._aiCfg(1, 0).n && g._aiCfg(4, 9).n < g._aiCfg(5, 0).n * 1.5, 'go: stiprumas didėja su lygiu');
}

/* ---------------- NARDAI ---------------- */
{
  sec('nardai'); const g = load('nardai'), E = g._eng;
  const mk = (white, black, bar = [0, 0]) => { const A = new Int8Array(29); let nw = 0, nb = 0;
    for (const [i, n] of white) { A[i] = n; nw += n; } for (const [i, n] of black) { A[i] = -n; nb += n; }
    A[25] = bar[0]; A[26] = bar[1]; A[27] = 15 - nw - bar[0]; A[28] = 15 - nb - bar[1]; return A; };
  const S = ms => ms.map(m => m.f + '/' + m.t + ':' + m.d).sort().join(' ');
  let A = E.init(); ok(E.pip(A, 0) === 167 && E.pip(A, 1) === 167, 'nardai: pradžioje po 167 akis');
  ok(S(E.legalSteps(A, 0, [3, 1])).includes('8/5:3') && S(E.legalSteps(A, 0, [3, 1])).includes('6/5:1'), 'nardai: 3–1 pradžioje galima 8/5 ir 6/5');
  ok(!E.legalSteps(A, 0, [5, 5]).some(m => m.f === 24), 'nardai: 24/19 su 5 negalima (19 užimtas 5 juodųjų)');
  // privaloma išnaudoti abu kauliukus
  A = mk([[9, 1], [24, 1]], [[4, 2], [19, 2], [16, 2]]);
  ok(E.steps(A, 0, 3).length === 2 && S(E.legalSteps(A, 0, [5, 3])) === '9/6:3', `nardai: privaloma rinktis ėjimą, leidžiantį panaudoti abu kauliukus (${S(E.legalSteps(A, 0, [5, 3]))})`);
  // jei galima tik vieną — didesnįjį
  A = mk([[13, 1]], [[6, 2]]);
  ok(S(E.legalSteps(A, 0, [6, 1])) === '13/7:6', `nardai: galima panaudoti tik vieną kauliuką — privalomas didesnysis (${S(E.legalSteps(A, 0, [6, 1]))})`);
  // dublis — keturi ėjimai
  A = E.init(); const tt = E.turns(A, 0, [2, 2]); ok(tt.length > 5 && tt.every(t => t.path.length === 4), 'nardai: dublis — 4 perkėlimai');
  // baras: pirmiausia įvesti; užblokuota — ėjimų nėra
  A = mk([[13, 5], [6, 5], [8, 4]], [[1, 2], [12, 5], [17, 3], [19, 5]], [1, 0]);
  ok(E.steps(A, 0, 3).every(m => m.f === 25) && E.steps(A, 0, 3)[0].t === 22, 'nardai: su šaške ant baro galima tik įvesti (25→22)');
  ok(E.steps(A, 0, 6).length === 0, 'nardai: įėjimas į užimtą tašką (19) negalimas');
  // kirtimas
  A = mk([[13, 15]], [[10, 1], [1, 14]]);
  const hitM = E.steps(A, 0, 3).find(m => m.t === 10); const A2 = E.apply(A, hitM, 0);
  ok(hitM.hit && A2[26] === 1 && A2[10] === 1, 'nardai: pavienė priešininko šaškė nukertama ant baro');
  // išvedimas
  A = mk([[2, 1], [5, 1]], [[20, 2]]);
  ok(S(E.steps(A, 0, 6)) === '5/0:6', `nardai: didesniu skaičiumi išvedama tik toliausia šaškė (${S(E.steps(A, 0, 6))})`);
  ok(S(E.steps(A, 0, 2)).includes('2/0:2') && S(E.steps(A, 0, 2)).includes('5/3:2'), 'nardai: tiksliu skaičiumi galima išvesti');
  A = mk([[2, 1], [8, 1]], [[20, 2]]);
  ok(!E.steps(A, 0, 2).some(m => m.t === 0), 'nardai: kol ne visos namuose — išvesti negalima');
  A = mk([], [[22, 1]]); A[27] = 15; ok(E.winner(A) === 0, 'nardai: 15 išvestų — pergalė');
  // atsitiktinės partijos
  let badCount = 0, noWin = 0, illegal = 0;
  for (let k = 0; k < 300; k++) { let A = E.init(), s = k % 2, n = 0;
    while (E.winner(A) < 0 && n < 3000) { const d = [1 + Math.random() * 6 | 0, 1 + Math.random() * 6 | 0];
      const ts = E.turns(A, s, d);
      if (ts.length) { const t = ts[Math.random() * ts.length | 0]; let rem = d[0] === d[1] ? [d[0], d[0], d[0], d[0]] : d.slice();
        for (const m of t.path) { if (k < 40 && !E.legalSteps(A, s, rem).some(x => x.f === m.f && x.t === m.t && x.d === m.d)) illegal++; rem.splice(rem.indexOf(m.d), 1); A = E.apply(A, m, s); if (E.winner(A) >= 0) break; } }
      let c0 = A[25] + A[27], c1 = A[26] + A[28]; for (let i = 1; i <= 24; i++) { if (A[i] > 0) c0 += A[i]; else c1 -= A[i]; } if (c0 !== 15 || c1 !== 15) badCount++;
      s = 1 - s; n++; }
    if (E.winner(A) < 0) noWin++; }
  ok(!badCount && !noWin && !illegal, `nardai: 300 atsitiktinių partijų baigiasi pergale, šaškių po 15, žingsniai sutampa su leistinais (${badCount}/${noWin}/${illegal})`);
  // lygiai: IQ 120 prieš IQ 90
  const match = (La, Lb, n) => { let w = 0; for (let k = 0; k < n; k++) { let A = E.init(), s = k % 2, q = 0; while (E.winner(A) < 0 && q < 3000) { const d = [1 + Math.random() * 6 | 0, 1 + Math.random() * 6 | 0]; const p = E.choose(A, s, d, g._aiCfg(s ? Lb : La, 0)); if (p) for (const m of p) A = E.apply(A, m, s); s = 1 - s; q++; } if (E.winner(A) === 0) w++; } return w; };
  const w30 = match(3, 0, 60); ok(w30 >= 42, `nardai: IQ 120 kompiuteris laimi prieš IQ 90 ${w30}/60`);
  const t0 = Date.now(); let mx = 0; for (const d of [[6, 6], [5, 5], [3, 3], [6, 5]]) { const t1 = Date.now(); E.choose(E.init(), 0, d, g._aiCfg(5, 9)); mx = Math.max(mx, Date.now() - t1); }
  ok(mx < 1000, `nardai: IQ 150 ilgiausias ėjimo skaičiavimas ${mx} ms (${Date.now() - t0} ms iš viso)`);
}

/* ---------------- KINIŠKOS ŠAŠKĖS ---------------- */
{
  sec('kinsaskes'); const g = load('kinsaskes'), E = g._eng;
  ok(E.C.length === 121 && E.HOME[0].length === 10 && E.HOME[1].length === 10, 'kinsaskes: 121 skylutė, po 10 trikampyje');
  ok(E.NB.every((ns, i) => ns.every(j => j < 0 || E.NB[j].includes(i))), 'kinsaskes: kaimynystė simetriška');
  const at = (x, z) => E.C.findIndex(c => c.x === x && c.z === z);
  // šuolių grandinė: figūrėlė (0,0), kaimynai, per kuriuos galima šokti
  let b = new Int8Array(121); const s0 = at(0, 2); b[s0] = 1; b[at(0, 1)] = 2; b[at(1, -1)] = 1; b[at(-1, 0)] = 2;
  const ds = E.dests(b, s0), d1 = ds.find(m => m.t === at(0, 0)), d2 = ds.find(m => m.t === at(2, -2)), d3 = ds.find(m => m.t === at(-2, 0));
  ok(d1 && d1.path.length === 2, 'kinsaskes: šuolis per gretimą figūrėlę');
  ok(d2 && d2.path.length === 3 && d3 && d3.path.length === 3, 'kinsaskes: šuolių grandinė į dvi puses (2 šuoliai)');
  const pathOk = ds.every(m => m.path.every((c, k) => !k || E.NB[m.path[k - 1]].includes(c) || E.NB[m.path[k - 1]].some((mid, dd) => mid >= 0 && b[mid] && E.NB[mid][dd] === c)));
  ok(pathOk && !ds.some(m => b[m.t]), 'kinsaskes: visi keliai — žingsniai arba šuoliai per figūrėles, tikslai tušti');
  ok(ds.filter(m => m.path.length === 2 && E.NB[s0].includes(m.t)).length === 5, 'kinsaskes: 5 paprasti žingsniai į tuščius kaimynus');
  // iš tikslo trikampio išeiti negalima
  b = new Int8Array(121); const gi = E.GOAL[0].find(i => E.C[i].z === -5); b[gi] = 1;
  ok(E.dests(b, gi).every(m => E.GOAL[0].includes(m.t)), 'kinsaskes: figūrėlė tikslo trikampyje jo nebepalieka');
  // tikslo užpildymas ir prieš trukdymą
  b = new Int8Array(121); E.GOAL[0].forEach((i, k) => b[i] = k < 9 ? 1 : 2);
  ok(E.done(b, 0), 'kinsaskes: tikslas pilnas su priešininko figūrėle — pergalė (prieš trukdymą)');
  b = new Int8Array(121); E.GOAL[0].forEach(i => b[i] = 2); ok(!E.done(b, 0), 'kinsaskes: tikslas pilnas vien priešininko figūrėlių — ne pergalė');
  b = new Int8Array(121); E.GOAL[0].slice(1).forEach(i => b[i] = 1); ok(!E.done(b, 0), 'kinsaskes: 9 iš 10 — dar ne pergalė');
  // kompiuterių partijos: tik teisėti ėjimai, baigiasi
  let illegal = 0, unfinished = 0, tmax = 0, games = 0;
  for (const [La, Lb] of [[0, 0], [1, 2], [3, 3], [4, 5], [5, 5], [5, 0]]) for (let k = 0; k < 4; k++) {
    let b = E.init(), p = 0, cnt = [0, 0], res = -2; games++;
    while (res === -2) { const t0 = Date.now(), m = E.best(b, p, g._aiCfg(p ? Lb : La, k)); tmax = Math.max(tmax, Date.now() - t0);
      if (m && !E.moves(b, p).some(x => x.f === m.f && x.t === m.t)) { illegal++; break; }
      if (m) { b = E.apply(b, m); cnt[p]++; }
      if (E.done(b, p)) res = p; else if (E.done(b, 1 - p)) res = 1 - p; else if (cnt[0] >= E.MAXN && cnt[1] >= E.MAXN) res = -1;
      p = 1 - p; }
    if (res < 0) unfinished++; }
  ok(!illegal, `kinsaskes: ${games} kompiuterių partijų — neteisėtų ėjimų ${illegal}`);
  ok(unfinished <= 1, `kinsaskes: partijos baigiasi užpildytu tikslu (iki ribos nebaigta: ${unfinished}); ilgiausias ėjimas ${tmax} ms`);
  ok(tmax < 1000, 'kinsaskes: kompiuterio ėjimas < 1 s');
  let w = 0; for (let k = 0; k < 10; k++) { let b = E.init(), p = k % 2, c = [0, 0], r = -1; while (r < 0 && c[0] < 200) { const m = E.best(b, p, g._aiCfg(p ? 0 : 4, 0)); if (m) { b = E.apply(b, m); c[p]++; } if (E.done(b, p)) r = p; p = 1 - p; } if (r === 0) w++; }
  ok(w >= 9, `kinsaskes: IQ 135 kompiuteris laimi prieš IQ 90 ${w}/10`);
}

/* ---------------- VILKAS IR AVYS ---------------- */
{
  sec('vilkas'); const g = load('vilkas'), E = g._eng;
  const mask = ks => ks.reduce((a, k) => (a | (1 << k)) >>> 0, 0), K = (r, c) => E.K[r * 8 + c];
  ok(E.sheepMoves(E.WOLF0, E.SHEEP0).length === 7 && E.wolfMoves(E.WOLF0, E.SHEEP0).length === 2, 'vilkas: pradžioje avys turi 7 ėjimus, vilkas — 2');
  ok(E.sheepMoves(E.WOLF0, E.SHEEP0).every(m => E.SQ[m.t][0] === E.SQ[m.f][0] + 1), 'vilkas: avys eina tik pirmyn (žemyn)');
  ok(E.wolfMoves(K(4, 3), 0).length === 4, 'vilkas: vilkas eina į visas 4 puses');
  ok(E.result(K(0, 3), E.SHEEP0 & ~(1 << K(0, 3)), 1) === 1, 'vilkas: pasiekęs viršutinę eilę vilkas laimi');
  ok(E.result(K(7, 0), mask([K(6, 1), K(2, 1), K(2, 3), K(2, 5)]), 0) === 2, 'vilkas: užspaustas kampe vilkas pralaimi');
  ok(E.result(K(5, 4), mask([K(4, 3), K(4, 5), K(6, 3), K(6, 5)]), 0) === 2, 'vilkas: apsuptas iš 4 pusių vilkas pralaimi');
  ok(E.result(K(0, 1), mask([K(7, 0), K(7, 2), K(7, 4), K(7, 6)]), 1) === 1, 'vilkas: avys nebegali paeiti — laimi vilkas');
  ok(E.sheepWin(E.WOLF0, E.SHEEP0, 0) === true, 'vilkas: išspręsta — pradinėje padėtyje tobulai žaidžiant laimi avys');
  const perfS = { rnd: 0, err: 0 }, perfW = g._aiCfg(5, 9, 'vilkas');
  const play = (w, m, t, cs, cw) => { let n = 0; while (n < 200) { const r = E.result(w, m, t); if (r) return r;
    if (t === 0) { const k = E.wolfAI(w, m, cw); if (!E.wolfMoves(w, m).includes(k)) return -1; w = k; }
    else { const mv = E.sheepAI(w, m, cs); if (!E.sheepMoves(w, m).some(x => x.m === mv.m)) return -1; m = mv.m; }
    t = 1 - t; n++; } return 0; };
  let sw = 0; for (let k = 0; k < 30; k++) if (play(E.WOLF0, E.SHEEP0, 0, perfS, perfW) === 2) sw++;
  ok(sw === 30, `vilkas: tobulos avys prieš IQ 150 vilką laimi ${sw}/30`);
  sw = 0; for (let k = 0; k < 30; k++) if (play(E.WOLF0, E.SHEEP0, 0, perfS, { rnd: 1 }) === 2) sw++;
  ok(sw === 30, `vilkas: tobulos avys prieš atsitiktinį vilką laimi ${sw}/30`);
  // avių klaida — IQ 150 vilkas ja pasinaudoja
  const w1 = E.wolfMoves(E.WOLF0, E.SHEEP0)[0], bad = E.sheepMoves(w1, E.SHEEP0).find(x => !E.sheepWin(w1, x.m, 0));
  ok(!!bad, 'vilkas: yra pralaiminti avių klaida jau 1-ame ėjime');
  let ww = 0; for (let k = 0; k < 20; k++) if (play(w1, bad.m, 0, perfS, perfW) === 1) ww++;
  ok(ww === 20, `vilkas: po avių klaidos IQ 150 vilkas laimi net prieš tobulas avis ${ww}/20`);
  // visi lygiai: teisėti ėjimai, partijos baigiasi
  let bad2 = 0, unf = 0, tmax = 0;
  for (let L = 0; L < 6; L++) for (let k = 0; k < 15; k++) { const t0 = Date.now(), r = play(E.WOLF0, E.SHEEP0, 0, g._aiCfg(L, k % 10, 'avys'), g._aiCfg(5 - L, k % 10, 'vilkas')); tmax = Math.max(tmax, Date.now() - t0); if (r < 0) bad2++; if (r === 0) unf++; }
  ok(!bad2 && !unf, `vilkas: 90 partijų tarp visų lygių — neteisėtų ${bad2}, nebaigtų ${unf}; ilgiausia partija ${tmax} ms`);
  // lygiai: kompiuteris-avys stiprėja (prieš IQ 150 vilką)
  const rate = L => { let s = 0; for (let k = 0; k < 40; k++) if (play(E.WOLF0, E.SHEEP0, 0, g._aiCfg(L, 0, 'avys'), perfW) === 2) s++; return s; };
  const r0 = rate(0), r5 = rate(5); ok(r5 > r0 + 15, `vilkas: IQ 150 avys prieš tobulą vilką laimi ${r5}/40, IQ 90 avys — ${r0}/40`);
}

console.log(`patikrinimų: ${checks}`);
console.log(fails ? 'NEPAVYKO: ' + fails : 'PVP2 TAISYKLIŲ TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
