// Partija „pojuciai2“: generatorių ir geometrijos teisingumas (be naršyklės), po 200 užduočių kiekvienam iš 6 lygių.
// garsokryptis — erdvinio garso parametrai (ITD/ILD), vienintelis teisingas atsakymas; akordai — dažniai atitinka intervalus
// ±1 cento tikslumu, klasė nustatoma nepriklausoma lentele; sekimas — kelias lauke, sklandus, vidutinis greitis, vertinimas;
// takelis — tunelis lauke, nepersidengia, kreivumas, pravažiuojamas vidurio linija, sienų riba tiksli.
const path = require('path');
const G = {}; global.window = {}; global.IQ = { register: g => { G[g.id] = g; }, css() {}, h() {} };
for (const id of ['garsokryptis', 'akordai', 'sekimas', 'takelis']) require(path.join(__dirname, '..', 'games', id + '.js'));
const N = +process.env.N || 200;
let fails = 0, checks = 0; const bad = m => { if (fails < 30) console.log('FAIL ' + m); fails++; };
const ok = (c, m) => { checks++; if (!c) bad(m); };
const rng = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

/* ===================== 1. Garso kryptis ===================== */
(function () {
  const H = G.garsokryptis._h;
  // fizika: kairėje — kairė ausis girdi anksčiau (dešinė vėluoja) ir garsiau; ITD ≤ 0,66 ms; simetrija
  for (let az = -90; az <= 90; az += 5) {
    const s = H.spat(az), m = H.spat(-az);
    ok(Math.abs(s.itd) <= 0.00066 && Math.abs(s.pan) <= 1, `garsokryptis: ribos ${az}°`);
    ok(Math.abs(s.pan + m.pan) < 1e-12 && Math.abs(s.dl - m.dr) < 1e-12, `garsokryptis: simetrija ${az}°`);
    if (az < 0) ok(s.pan < 0 && s.dr > 0 && s.dl === 0, `garsokryptis: kairė ${az}°`);
    if (az > 0) ok(s.pan > 0 && s.dl > 0 && s.dr === 0, `garsokryptis: dešinė ${az}°`);
    if (az > -90) ok(s.pan > H.spat(az - 5).pan && s.itd > H.spat(az - 5).itd, `garsokryptis: monotoniškumas ${az}°`);
  }
  ok(Math.abs(H.spat(90).itd - 0.000656) < 0.00001, 'garsokryptis: ITD 90° ≈ 0,656 ms (Woodworth)');
  const stats = [];
  for (let L = 0; L < 6; L++) {
    const ps = H.POS[L];
    ok(ps.every((a, i) => i === 0 || a > ps[i - 1]) && ps.every((a, i) => a === -ps[ps.length - 1 - i]), `garsokryptis L${L}: padėtys simetriškos ir didėja`);
    let minItd = 1, minPan = 1;
    for (let i = 1; i < ps.length; i++) { minItd = Math.min(minItd, H.spat(ps[i]).itd - H.spat(ps[i - 1]).itd); minPan = Math.min(minPan, H.spat(ps[i]).pan - H.spat(ps[i - 1]).pan); }
    ok(minItd >= 50e-6 && minPan >= 0.08, `garsokryptis L${L}: gretimų padėčių skirtumas per mažas (ITD ${minItd}, pan ${minPan})`);
    stats.push(`L${L}: ${ps.length} padėtys, min ΔITD ${Math.round(minItd * 1e6)} µs, min Δpan ${minPan.toFixed(2)}`);
    for (let k = 0; k < N; k++) {
      const T = k % 10, tr = H.gen(L, T, rng(1000 * L + k + 1));
      ok(tr.length === H.N, `garsokryptis L${L}: bandymų ${tr.length}`);
      ok(tr.filter(t => t.moving).length === H.P.move[L], `garsokryptis L${L}: judančių garsų skaičius`);
      const cnt = Array(ps.length).fill(0); tr.filter(t => !t.moving).forEach(t => cnt[t.a]++);
      ok(Math.max(...cnt) <= Math.ceil((H.N - H.P.move[L]) / ps.length), `garsokryptis L${L}: padėtys pasiskirsto tolygiai`);
      for (const t of tr) {
        ok(t.az0 === ps[t.a] && t.az1 === ps[t.b] && t.dur > 0.2 && t.dur <= 1.25 && t.vol > 0.7 && t.vol <= 1 && [0, 1, 2].includes(t.kind), `garsokryptis L${L}: bandymo laukai`);
        if (t.moving) ok(Math.abs(t.a - t.b) >= 2, `garsokryptis L${L}: judesys per ≥2 padėtis`);
        // lygiai vienas teisingas atsakymas tarp visų galimų (viena padėtis arba pora)
        let good = 0;
        if (t.moving) { for (let i = 0; i < ps.length; i++) for (let j = 0; j < ps.length; j++) if (i !== j && H.check(t, [i, j])) good++; for (let i = 0; i < ps.length; i++) if (H.check(t, [i])) good += 10; }
        else { for (let i = 0; i < ps.length; i++) if (H.check(t, [i])) good++; }
        ok(good === 1, `garsokryptis L${L}: teisingų atsakymų ${good}`);
      }
    }
  }
  console.log('garsokryptis: ' + stats.join('; '));
})();

/* ===================== 2. Akordai ir intervalai ===================== */
(function () {
  const H = G.akordai._h;
  // NEPRIKLAUSOMA lentelė: mygtuko tekstas → leistini pustonių rinkiniai (nuo žemiausio garso)
  const DEF = {
    'Mažorinis': [[0, 4, 7]], 'Minorinis': [[0, 3, 7]], 'Padidintasis': [[0, 4, 8]], 'Sumažintasis': [[0, 3, 6]],
    'Didžioji tercija': [[0, 4]], 'Grynoji kvarta': [[0, 5]], 'Grynoji kvinta': [[0, 7]], 'Grynoji oktava': [[0, 12]],
    'Sekunda': [[0, 1], [0, 2]], 'Tercija': [[0, 3], [0, 4]], 'Kvarta': [[0, 5]], 'Kvinta': [[0, 7]], 'Seksta': [[0, 8], [0, 9]], 'Septima': [[0, 10], [0, 11]], 'Oktava': [[0, 12]],
    'Dominantinis septakordas': [[0, 4, 7, 10]], 'Didysis mažorinis septakordas': [[0, 4, 7, 11]], 'Mažasis minorinis septakordas': [[0, 3, 7, 10]],
    'Mažorinis trigarsis': [[0, 4, 7]], 'Mažorinis sekstakordas': [[0, 3, 8]], 'Mažorinis kvartsekstakordas': [[0, 5, 9]],
    'Minorinis trigarsis': [[0, 3, 7]], 'Minorinis sekstakordas': [[0, 4, 9]], 'Minorinis kvartsekstakordas': [[0, 5, 8]]
  };
  const EXP = [['Mažorinis', 'Minorinis'], ['Didžioji tercija', 'Grynoji kvarta', 'Grynoji kvinta', 'Grynoji oktava'], ['Sekunda', 'Tercija', 'Kvarta', 'Kvinta', 'Seksta', 'Septima', 'Oktava'],
    ['Mažorinis', 'Minorinis', 'Padidintasis', 'Sumažintasis'], ['Mažorinis', 'Minorinis', 'Padidintasis', 'Sumažintasis', 'Dominantinis septakordas', 'Didysis mažorinis septakordas', 'Mažasis minorinis septakordas'],
    ['Mažorinis trigarsis', 'Mažorinis sekstakordas', 'Mažorinis kvartsekstakordas', 'Minorinis trigarsis', 'Minorinis sekstakordas', 'Minorinis kvartsekstakordas']];
  let maxCent = 0, fMin = 1e9, fMax = 0;
  for (let L = 0; L < 6; L++) {
    const names = H.CLS[L].map(c => c[0]);
    ok(JSON.stringify(names) === JSON.stringify(EXP[L]), `akordai L${L}: atsakymų sąrašas ${names.join(', ')}`);
    for (let k = 0; k < N; k++) {
      const T = k % 10, tr = H.gen(L, T, rng(7000 + 100 * L + k));
      ok(tr.length === H.N, `akordai L${L}: bandymų ${tr.length}`);
      const seen = new Set(tr.map(t => t.c));
      ok(seen.size === Math.min(names.length, H.N), `akordai L${L}: ne visos klasės pasitaiko (${seen.size})`);
      for (let i = 2; i < tr.length; i++) ok(!(tr[i].c === tr[i - 1].c && tr[i].c === tr[i - 2].c), `akordai L${L}: trys vienodi iš eilės`);
      for (const t of tr) {
        const f = H.freqs(t);
        // dažniai: lygiai temperuota sistema, A4 = 440 Hz
        t.notes.forEach((m, i) => ok(Math.abs(f[i] - 440 * Math.pow(2, (m - 69) / 12)) < 1e-9, `akordai L${L}: dažnis`));
        fMin = Math.min(fMin, ...f); fMax = Math.max(fMax, ...f);
        // intervalai nuo žemiausio garso centais; turi sutapti su numatytu ±1 c
        const cents = f.map(x => 1200 * Math.log2(x / f[0])), semis = cents.map(c => Math.round(c / 100));
        cents.forEach((c, i) => { const e = Math.abs(c - semis[i] * 100); maxCent = Math.max(maxCent, e); ok(e <= 1, `akordai L${L}: ${e} c nuokrypis`); });
        ok(JSON.stringify(semis) === JSON.stringify(t.semis), `akordai L${L}: pustoniai ${semis} ≠ ${t.semis}`);
        // nepriklausomas klasifikavimas: kurie mygtukai tinka šiems garsams? Turi tikti lygiai vienas — teisingasis
        const fits = names.filter(n => DEF[n].some(d => JSON.stringify(d) === JSON.stringify(semis)));
        ok(fits.length === 1 && fits[0] === names[t.c], `akordai L${L}: ${semis} tinka ${fits.join('/')} (laukta ${names[t.c]})`);
        ok(['arp', 'mel', 'harm', 'blk'].includes(t.mode) && [0, 1, 2].includes(t.tone), `akordai L${L}: grojimo būdas`);
      }
    }
  }
  ok(fMin >= 90 && fMax <= 1100, `akordai: dažnių ribos ${fMin.toFixed(0)}–${fMax.toFixed(0)} Hz`);
  console.log(`akordai: didžiausias nuokrypis nuo numatyto intervalo ${maxCent.toExponential(1)} c; dažniai ${fMin.toFixed(0)}–${fMax.toFixed(0)} Hz`);
})();

/* ===================== 3. Sekimas ===================== */
(function () {
  const H = G.sekimas._h, rep = [];
  for (let L = 0; L < 6; L++) {
    let spdErr = 0, maxStep = 0, rev = 0, lag = [], lag60 = [], ms = 0;
    for (let k = 0; k < N; k++) {
      const T = k % 10, [W, Hh] = k % 2 ? [324, 356] : [354, 389];
      const t0 = Date.now(), tr = H.track(L, T, rng(30000 + 1000 * L + k), W, Hh); ms = Math.max(ms, Date.now() - t0);
      ok(tr.main.xs.length >= tr.dur * H.HZ && tr.dis.length === H.P.nd[L], `sekimas L${L}: kelio ilgis / trukdžiai`);
      for (const p of [tr.main, ...tr.dis]) for (let i = 0; i < p.xs.length; i++) if (!(p.xs[i] >= tr.R - 0.01 && p.xs[i] <= W - tr.R + 0.01 && p.ys[i] >= tr.R - 0.01 && p.ys[i] <= Hh - tr.R + 0.01)) { bad(`sekimas L${L}: taikinys išeina iš lauko`); break; }
      // greitis: vidutinis turi atitikti lygio greitį ±12 %, šuolių nėra
      let len = 0, mx = 0, sgn = 0, flips = 0, pvx = 0, pvy = 0;
      for (let i = 1; i < tr.main.xs.length; i++) {
        const vx = tr.main.xs[i] - tr.main.xs[i - 1], vy = tr.main.ys[i] - tr.main.ys[i - 1], d = Math.hypot(vx, vy); len += d; mx = Math.max(mx, d);
        if (i > 1 && d > 0.05 && Math.hypot(pvx, pvy) > 0.05) { const c = (vx * pvx + vy * pvy) / d / Math.hypot(pvx, pvy); void c; }
        const dot = i > 12 ? vx * (tr.main.xs[i - 12] - tr.main.xs[i - 13]) + vy * (tr.main.ys[i - 12] - tr.main.ys[i - 13]) : 1; if (dot < 0 && sgn >= 0) { flips++; sgn = -1; } else if (dot > 0) sgn = 1;
        pvx = vx; pvy = vy;
      }
      const v = len / tr.dur; spdErr = Math.max(spdErr, Math.abs(v / tr.V - 1)); maxStep = Math.max(maxStep, mx * H.HZ / tr.V);
      rev += flips;
      // vertinimas: tobulas sekėjas — 100 %, nutolęs — 0 %, vėluojantis 100 ms — tarpinis
      const run = f => { const s = { t: 0, on: 0, act: 0, dsum: 0 }; for (let t = 0; t < tr.dur - 1e-9; t += 1 / H.HZ) H.accum(s, H.at(tr.main, t), f(t), 1 / H.HZ, tr.R); return H.result(s, tr.dur); };
      const perfect = run(t => { const p = H.at(tr.main, t); return { x: p[0], y: p[1], on: true }; });
      ok(perfect.pct >= 99.9 && perfect.meanD < 1e-6, `sekimas L${L}: tobulas sekėjas ${perfect.pct} %`);
      ok(run(() => ({ x: -500, y: -500, on: true })).pct === 0 && run(t => { const p = H.at(tr.main, t); return { x: p[0], y: p[1], on: false }; }).pct === 0, `sekimas L${L}: nutolęs / pakeltas pirštas`);
      if (k < 40) lag60.push(run(t => { const p = H.at(tr.main, Math.max(0, t - 0.06)); return { x: p[0], y: p[1], on: true }; }).pct);
      if (k < 40) lag.push(run(t => { const p = H.at(tr.main, Math.max(0, t - 0.1)); return { x: p[0], y: p[1], on: true }; }).pct);
    }
    ok(spdErr < 0.12, `sekimas L${L}: vidutinio greičio paklaida ${Math.round(spdErr * 100)} %`);
    ok(maxStep < 3.5, `sekimas L${L}: didžiausias greitis ${maxStep.toFixed(2)}× vidutinio`);
    if (H.P.rev[L]) ok(rev / N >= Math.floor(H.P.dur[L] / H.P.rev[L] / 2), `sekimas L${L}: per mažai apsigręžimų (${rev / N})`);
    ok(ms < 1500, `sekimas L${L}: generavimas ${ms} ms`);
    const lagMed = lag.sort((a, b) => a - b)[lag.length >> 1];
    const lag60Med = lag60.sort((a, b) => a - b)[lag60.length >> 1];
    // pasiekiamumas: sekėjas, vėluojantis 60 ms, įveikia visus lygius; vėluojantis 100 ms — visus, išskyrus aukščiausią
    ok(lag60Med >= H.P.need[L] + 2, `sekimas L${L}: 60 ms vėluojantis sekėjas turėtų įveikti lygį (${lag60Med} %)`);
    if (L < 5) ok(lagMed >= H.P.need[L], `sekimas L${L}: 100 ms vėluojantis sekėjas turėtų įveikti lygį (${lagMed} %)`);
    rep.push(`L${L}: greičio paklaida ≤${Math.round(spdErr * 100)} %, apsigręžimų vid. ${(rev / N).toFixed(1)}, vėlavimas 60/100 ms → ${lag60Med}/${lagMed} % (tikslas ${H.P.need[L]} %)`);
  }
  console.log('sekimas: ' + rep.join('; '));
})();

/* ===================== 4. Takelis ===================== */
(function () {
  const H = G.takelis._h, rep = [];
  for (let L = 0; L < 6; L++) {
    let ms = 0, lim = [], spd = [], minM = 1e9, len = [];
    for (let k = 0; k < N; k++) {
      const T = k % 10, [W, Hh] = [[324, 356], [354, 389], [520, 572]][k % 3];
      const t0 = Date.now(), tn = H.gen(L, T, rng(50000 + 1000 * L + k), W, Hh); ms = Math.max(ms, Date.now() - t0);
      if (!tn) { bad(`takelis L${L}: nepavyko sugeneruoti (${W}×${Hh})`); continue; }
      const pts = tn.pts, n = pts.length, sc = Math.min(W, Hh) / 360;
      // ilgis
      let L2 = 0; for (let i = 1; i < n; i++) L2 += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      ok(L2 >= (H.P.len[L] + 0.04 * T) * Math.min(W, Hh) * 0.9, `takelis L${L}: per trumpas (${Math.round(L2)})`);
      len.push(L2 / Math.min(W, Hh));
      // visas tunelis lauke
      ok(pts.every(([x, y]) => x - tn.hw >= 0 && y - tn.hw >= 0 && x + tn.hw <= W && y + tn.hw <= Hh), `takelis L${L}: tunelis išeina iš lauko`);
      // nepriklausomai: kreivumo spindulys (per 5 mėginius) ≥ pusplotis + 2 px, kad vidinė siena nesusikirstų
      let minR = 1e9;
      for (let i = 5; i < n - 5; i++) { const a = pts[i - 5], b = pts[i], c = pts[i + 5];
        const A = Math.hypot(b[0] - c[0], b[1] - c[1]), B = Math.hypot(a[0] - c[0], a[1] - c[1]), C = Math.hypot(a[0] - b[0], a[1] - b[1]), s2 = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
        if (s2 > 1e-9) minR = Math.min(minR, A * B * C / (2 * s2)); }
      ok(minR >= tn.hw + 2, `takelis L${L}: per staigus posūkis (spindulys ${minR.toFixed(1)} < ${(tn.hw + 2).toFixed(1)})`);
      // nepriklausomai: tolimos tunelio dalys (lankas ≥ π·plotis) turi būti atskirtos ne plonesne kaip 4 px siena
      const wall = 2 * tn.hw + 4, skip = Math.ceil(Math.PI * (2 * tn.hw) / 2 / H.DS) + 4; let minD = 1e9;
      for (let i = 0; i < n; i += 3) for (let j = i + skip; j < n; j += 3) minD = Math.min(minD, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
      ok(minD >= wall - 3, `takelis L${L}: tunelio dalys persidengia (${minD.toFixed(1)} < ${wall.toFixed(1)})`);
      // judančios sienos niekada neužspaudžia taško vidurio linijoje: tarpas ≥ 3 px
      let m = 1e9; for (let t = 0; t < 6; t += 0.05) for (let i = 0; i < n; i += 4) m = Math.min(m, H.hwAt(tn, i, t) - tn.dot); minM = Math.min(minM, m / sc);
      ok(m >= 3, `takelis L${L}: tarpas tarp taško ir sienos ${m.toFixed(1)} px`);
      // vidurio linija pravažiuojama per ‚move‘ (žaidimo variklis), skirtingais laikais (judančios sienos)
      for (const t of [0, 0.7, 1.9]) { const st = { x: pts[4][0], y: pts[4][1], i: 4 }; let r = 'ok'; for (let i = 7; i < n && r === 'ok'; i += 3) r = H.move(tn, st, pts[i][0], pts[i][1], t + i * 0.002); if (r === 'ok') r = H.move(tn, st, pts[n - 1][0], pts[n - 1][1], t);
        ok(r === 'finish', `takelis L${L}: vidurio linija nepravažiuojama (${r}, ${st.i}/${n})`); }
      // sienos riba tiksli: statmenai nuo vidurio per (pusplotis − taškas ± 1,5 px)
      if (!tn.amp) for (const i of [Math.floor(n / 3), Math.floor(n / 2)]) {
        const lim2 = tn.hw - tn.dot, nr = tn.nrm[i];
        const a = { x: pts[i][0], y: pts[i][1], i }, b = { x: pts[i][0], y: pts[i][1], i };
        ok(H.move(tn, a, pts[i][0] + nr[0] * (lim2 - 1.5), pts[i][1] + nr[1] * (lim2 - 1.5), 0) === 'ok', `takelis L${L}: arti sienos neturi būti smūgio`);
        ok(H.move(tn, b, pts[i][0] - nr[0] * (lim2 + 1.5), pts[i][1] - nr[1] * (lim2 + 1.5), 0) === 'crash', `takelis L${L}: už sienos turi būti smūgis`);
      }
      // trumpinys tiesiai per lauką į finišą — smūgis (nebent kelias beveik tiesus)
      { const st = { x: pts[4][0], y: pts[4][1], i: 4 }; const r = H.move(tn, st, pts[n - 1][0], pts[n - 1][1], 0); let dev = 0;
        for (let i = 0; i < n; i += 4) { const ax = pts[n - 1][0] - pts[4][0], ay = pts[n - 1][1] - pts[4][1], l = Math.hypot(ax, ay) || 1; dev = Math.max(dev, Math.abs((pts[i][0] - pts[4][0]) * ay - (pts[i][1] - pts[4][1]) * ax) / l); }
        if (dev > tn.hw) ok(r === 'crash', `takelis L${L}: trumpinys per sieną nepastebėtas (${r})`); }
      ok(tn.limit > 3 && tn.lives === H.P.lives[L] && tn.cps.every((c, i) => c > 0 && c < n - 1 && (!i || c > tn.cps[i - 1])), `takelis L${L}: riba / gyvybės / kontroliniai taškai`);
      lim.push(tn.limit); spd.push(L2 / tn.limit / sc);
    }
    ok(ms < 1500, `takelis L${L}: generavimas ${ms} ms`);
    const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
    rep.push(`L${L}: ilgis ${avg(len).toFixed(1)}×, riba ${Math.min(...lim)}–${Math.max(...lim)} s, reikiamas vid. greitis ${Math.round(avg(spd))} px/s (360 px lauke), tarpas iki sienos ≥ ${minM.toFixed(1)} px, gen. ≤ ${ms} ms`);
  }
  console.log('takelis: ' + rep.join('\n         '));
})();

console.log(`patikrinimų: ${checks}`);
console.log(fails ? 'NEPAVYKO: ' + fails : 'POJUCIAI2 GENERATORIŲ TESTAI PRAĖJO'); process.exit(fails ? 1 : 0);
