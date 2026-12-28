/* Šachmatai — pilnos taisyklės, 0x88 ėjimų generatorius, alfa-beta paieška su tylumo paieška. */
(function(){
'use strict';
/* ================= Variklis ================= */
const E = (() => {
  const KN = [33, 31, 18, 14, -33, -31, -18, -14], KG = [17, 15, -17, -15, 16, -16, 1, -1];
  const DG = [17, 15, -17, -15], OR = [16, -16, 1, -1];
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  const T = s => s.trim().split(/[\s,]+/).map(Number);
  // lentelės iš baltųjų pusės, indeksas 0 = a8
  const PST = [null,
    T(`0 0 0 0 0 0 0 0 50 50 50 50 50 50 50 50 10 10 20 30 30 20 10 10 5 5 10 25 25 10 5 5 0 0 0 20 20 0 0 0 5 -5 -10 0 0 -10 -5 5 5 10 10 -20 -20 10 10 5 0 0 0 0 0 0 0 0`),
    T(`-50 -40 -30 -30 -30 -30 -40 -50 -40 -20 0 0 0 0 -20 -40 -30 0 10 15 15 10 0 -30 -30 5 15 20 20 15 5 -30 -30 0 15 20 20 15 0 -30 -30 5 10 15 15 10 5 -30 -40 -20 0 5 5 0 -20 -40 -50 -40 -30 -30 -30 -30 -40 -50`),
    T(`-20 -10 -10 -10 -10 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 10 10 5 0 -10 -10 5 5 10 10 5 5 -10 -10 0 10 10 10 10 0 -10 -10 10 10 10 10 10 10 -10 -10 5 0 0 0 0 5 -10 -20 -10 -10 -10 -10 -10 -10 -20`),
    T(`0 0 0 0 0 0 0 0 5 10 10 10 10 10 10 5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 0 0 0 5 5 0 0 0`),
    T(`-20 -10 -10 -5 -5 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 5 5 5 0 -10 -5 0 5 5 5 5 0 -5 0 0 5 5 5 5 0 -5 -10 5 5 5 5 5 0 -10 -10 0 5 0 0 0 0 -10 -20 -10 -10 -5 -5 -10 -10 -20`),
    T(`-30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -20 -30 -30 -40 -40 -30 -30 -20 -10 -20 -20 -20 -20 -20 -20 -10 20 20 0 0 0 0 20 20 20 30 10 0 0 10 30 20`)];
  const KEND = T(`-50 -40 -30 -20 -20 -30 -40 -50 -30 -20 -10 0 0 -10 -20 -30 -30 -10 20 30 30 20 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 20 30 30 20 -10 -30 -30 -30 0 0 0 0 -30 -30 -50 -30 -30 -30 -30 -30 -30 -50`);
  const CM = new Array(128).fill(15);
  CM[0] = 13; CM[4] = 12; CM[7] = 14; CM[112] = 7; CM[116] = 3; CM[119] = 11;
  const ki = s => s === 1 ? 0 : 1;

  function init() {
    const b = new Array(128).fill(0), back = [4, 2, 3, 5, 6, 3, 2, 4];
    for (let f = 0; f < 8; f++) { b[f] = back[f]; b[16 + f] = 1; b[96 + f] = -1; b[112 + f] = -back[f]; }
    return { b, side: 1, castle: 15, ep: -1, half: 0, full: 1, k: [4, 116], hist: [] };
  }
  function attacked(P, sq, by) {
    const b = P.b;
    if (by === 1) { if (!((sq - 15) & 0x88) && b[sq - 15] === 1) return true; if (!((sq - 17) & 0x88) && b[sq - 17] === 1) return true; }
    else { if (!((sq + 15) & 0x88) && b[sq + 15] === -1) return true; if (!((sq + 17) & 0x88) && b[sq + 17] === -1) return true; }
    for (const d of KN) { const t = sq + d; if (!(t & 0x88) && b[t] === 2 * by) return true; }
    for (const d of KG) { const t = sq + d; if (!(t & 0x88) && b[t] === 6 * by) return true; }
    for (const d of DG) { let t = sq + d; while (!(t & 0x88)) { const p = b[t]; if (p) { if (p === 3 * by || p === 5 * by) return true; break; } t += d; } }
    for (const d of OR) { let t = sq + d; while (!(t & 0x88)) { const p = b[t]; if (p) { if (p === 4 * by || p === 5 * by) return true; break; } t += d; } }
    return false;
  }
  const inCheck = (P, s) => attacked(P, P.k[ki(s)], -s);

  function gen(P, capsOnly) {
    const b = P.b, s = P.side, mv = [];
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = b[sq]; if (!p || (p > 0) !== (s > 0)) continue;
      const t = p * s;
      if (t === 1) {
        const fwd = sq + 16 * s, last = s === 1 ? 7 : 0, r = sq >> 4;
        const promo = (to, c) => { for (const q of (capsOnly ? [5] : [5, 2, 4, 3])) mv.push({ f: sq, t: to, p, c, pr: q * s, fl: 0 }); };
        if (!(fwd & 0x88) && !b[fwd]) {
          if ((fwd >> 4) === last) promo(fwd, 0);
          else if (!capsOnly) {
            mv.push({ f: sq, t: fwd, p, c: 0, pr: 0, fl: 0 });
            if (r === (s === 1 ? 1 : 6) && !b[fwd + 16 * s]) mv.push({ f: sq, t: fwd + 16 * s, p, c: 0, pr: 0, fl: 1 });
          }
        }
        for (const d of [15 * s, 17 * s]) {
          const to = sq + d; if (to & 0x88) continue;
          if (b[to] && (b[to] > 0) !== (s > 0)) { if ((to >> 4) === last) promo(to, b[to]); else mv.push({ f: sq, t: to, p, c: b[to], pr: 0, fl: 0 }); }
          else if (to === P.ep) mv.push({ f: sq, t: to, p, c: -s, pr: 0, fl: 2 });
        }
      } else if (t === 2 || t === 6) {
        for (const d of (t === 2 ? KN : KG)) {
          const to = sq + d; if (to & 0x88) continue;
          const c = b[to];
          if (c ? (c > 0) !== (s > 0) : !capsOnly) mv.push({ f: sq, t: to, p, c, pr: 0, fl: 0 });
        }
        if (t === 6 && !capsOnly) {
          const o = s === 1 ? 0 : 112, kb = s === 1 ? 1 : 4, R = 4 * s;
          if (sq === o + 4) {
            if ((P.castle & kb) && !b[o + 5] && !b[o + 6] && b[o + 7] === R && !attacked(P, o + 4, -s) && !attacked(P, o + 5, -s) && !attacked(P, o + 6, -s))
              mv.push({ f: sq, t: o + 6, p, c: 0, pr: 0, fl: 3 });
            if ((P.castle & (kb * 2)) && !b[o + 3] && !b[o + 2] && !b[o + 1] && b[o] === R && !attacked(P, o + 4, -s) && !attacked(P, o + 3, -s) && !attacked(P, o + 2, -s))
              mv.push({ f: sq, t: o + 2, p, c: 0, pr: 0, fl: 3 });
          }
        }
      } else {
        const dirs = t === 3 ? DG : t === 4 ? OR : KG;
        for (const d of dirs) {
          let to = sq + d;
          while (!(to & 0x88)) {
            const c = b[to];
            if (c) { if ((c > 0) !== (s > 0)) mv.push({ f: sq, t: to, p, c, pr: 0, fl: 0 }); break; }
            if (!capsOnly) mv.push({ f: sq, t: to, p, c: 0, pr: 0, fl: 0 });
            to += d;
          }
        }
      }
    }
    return mv;
  }
  function make(P, m) {
    const b = P.b, s = P.side;
    P.hist.push({ m, castle: P.castle, ep: P.ep, half: P.half });
    b[m.t] = m.pr || m.p; b[m.f] = 0;
    if (m.fl === 2) b[m.t - 16 * s] = 0;
    else if (m.fl === 3) { if (m.t > m.f) { b[m.f + 1] = b[m.f + 3]; b[m.f + 3] = 0; } else { b[m.f - 1] = b[m.f - 4]; b[m.f - 4] = 0; } }
    if (m.p * s === 6) P.k[ki(s)] = m.t;
    P.castle &= CM[m.f] & CM[m.t];
    P.ep = m.fl === 1 ? m.f + 16 * s : -1;
    P.half = (m.c || m.p * s === 1) ? 0 : P.half + 1;
    if (s === -1) P.full++;
    P.side = -s;
  }
  function unmake(P) {
    const hh = P.hist.pop(), m = hh.m, b = P.b, s = -P.side;
    P.side = s; b[m.f] = m.p;
    if (m.fl === 2) { b[m.t] = 0; b[m.t - 16 * s] = -s; } else b[m.t] = m.c;
    if (m.fl === 3) { if (m.t > m.f) { b[m.f + 3] = b[m.f + 1]; b[m.f + 1] = 0; } else { b[m.f - 4] = b[m.f - 1]; b[m.f - 1] = 0; } }
    if (m.p * s === 6) P.k[ki(s)] = m.f;
    P.castle = hh.castle; P.ep = hh.ep; P.half = hh.half; if (s === -1) P.full--;
  }
  const leavesKingSafe = P => !attacked(P, P.k[ki(-P.side)], P.side);
  function legal(P) {
    return gen(P, false).filter(m => { make(P, m); const ok = leavesKingSafe(P); unmake(P); return ok; });
  }
  function perft(P, d) {
    if (!d) return 1;
    let n = 0;
    for (const m of gen(P, false)) { make(P, m); if (leavesKingSafe(P)) n += perft(P, d - 1); unmake(P); }
    return n;
  }
  function key(P) {
    let k = '';
    for (let sq = 0; sq < 128; sq++) { if (sq & 0x88) { sq += 7; continue; } k += String.fromCharCode(72 + P.b[sq]); }
    // en passant svarbus tik jei iš tikrųjų galimas
    let ep = -1;
    if (P.ep >= 0) for (const d of [15, 17]) { const f = P.ep - d * P.side; if (!(f & 0x88) && P.b[f] === P.side) ep = P.ep; }
    return k + P.side + ',' + P.castle + ',' + ep;
  }
  function insufficient(P) {
    const minors = [];
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const t = Math.abs(P.b[sq]);
      if (t === 1 || t === 4 || t === 5) return false;
      if (t === 2 || t === 3) minors.push({ t, c: ((sq >> 4) + (sq & 7)) & 1 });
    }
    if (minors.length <= 1) return true;
    return minors.every(m => m.t === 3 && m.c === minors[0].c); // tik tos pačios spalvos rikiai
  }
  function evaluate(P) {
    const b = P.b; let sc = 0, npm = 0;
    for (let sq = 0; sq < 128; sq++) { if (sq & 0x88) { sq += 7; continue; } const t = Math.abs(b[sq]); if (t > 1 && t < 6) npm += VAL[t]; }
    const end = npm <= 2200;
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = b[sq]; if (!p) continue;
      const t = p > 0 ? p : -p, f = sq & 7, r = sq >> 4, idx = p > 0 ? (7 - r) * 8 + f : r * 8 + f;
      const v = VAL[t] + (t === 6 && end ? KEND[idx] : PST[t][idx]);
      sc += p > 0 ? v : -v;
    }
    return sc * P.side;
  }
  const FIG = { 2: '♞', 3: '♝', 4: '♜', 5: '♛', 6: '♚' }, F = 'abcdefgh';
  const sqn = x => F[x & 7] + ((x >> 4) + 1);
  function san(P, m, legalMs) {
    let out = '';
    const t = Math.abs(m.p);
    if (m.fl === 3) out = m.t > m.f ? 'O-O' : 'O-O-O';
    else if (t === 1) {
      if (m.c) out = F[m.f & 7] + 'x';
      out += sqn(m.t);
      if (m.pr) out += '=' + FIG[Math.abs(m.pr)];
    } else {
      out = FIG[t];
      const amb = legalMs.filter(o => o.p === m.p && o.t === m.t && o.f !== m.f);
      if (amb.length) {
        const sf = amb.some(o => (o.f & 7) === (m.f & 7)), sr = amb.some(o => (o.f >> 4) === (m.f >> 4));
        out += !sf ? F[m.f & 7] : !sr ? String((m.f >> 4) + 1) : sqn(m.f);
      }
      if (m.c) out += 'x';
      out += sqn(m.t);
    }
    make(P, m);
    if (inCheck(P, P.side)) out += legal(P).length ? '+' : '#';
    unmake(P);
    return out;
  }
  const MATE = 100000, INF = 1e9, STOP = {};
  function order(ms, first) {
    for (const m of ms) m.o = (m === first ? 1e6 : 0) + (m.c ? 10000 + 10 * VAL[Math.abs(m.c)] - VAL[Math.abs(m.p)] / 10 : 0) + (m.pr ? 9000 + VAL[Math.abs(m.pr)] : 0);
    ms.sort((a, b) => b.o - a.o);
    return ms;
  }
  /* opts: depth, time (ms), noise (cp), rep(key)->kiek kartų pozicija jau buvo */
  function search(P, opts) {
    const deadline = Date.now() + (opts.time || 1000);
    let nodes = 0, canStop = false;
    const tick = () => { if ((++nodes & 1023) === 0 && canStop && Date.now() > deadline) throw STOP; };
    function q(alpha, beta, qd) {
      tick();
      const stand = evaluate(P);
      if (stand >= beta) return stand;
      if (stand > alpha) alpha = stand;
      if (qd > 8) return stand;
      for (const m of order(gen(P, true))) {
        make(P, m);
        if (!leavesKingSafe(P)) { unmake(P); continue; }
        const v = -q(-beta, -alpha, qd + 1); unmake(P);
        if (v >= beta) return v;
        if (v > alpha) alpha = v;
      }
      return alpha;
    }
    function ab(d, alpha, beta, ply, lim) {
      tick();
      const chk = inCheck(P, P.side);
      if (d <= 0 && (!chk || ply >= lim)) return q(alpha, beta, 0);
      if (P.half >= 100) return 0;
      let best = -INF, n = 0;
      for (const m of order(gen(P, false))) {
        make(P, m);
        if (!leavesKingSafe(P)) { unmake(P); continue; }
        n++;
        const v = -ab(d - 1, -beta, -alpha, ply + 1, lim); unmake(P);
        if (v > best) best = v;
        if (v > alpha) alpha = v;
        if (alpha >= beta) break;
      }
      if (!n) return chk ? -MATE + ply : 0;
      return best;
    }
    const h0 = P.hist.length;
    let root = order(legal(P));
    if (!root.length) return null;
    const noise = opts.noise || 0;
    let best = root[0];
    for (let d = 1; d <= opts.depth; d++) {
      canStop = d > 1;
      try {
        let alpha = -INF; const sc = new Map();
        for (const m of root) {
          make(P, m);
          let v;
          if (opts.rep && opts.rep(key(P)) >= 2) v = 0;
          else v = -ab(d - 1, -INF, noise ? INF : -alpha, 1, d + 4);
          unmake(P);
          v += noise ? (Math.random() * 2 - 1) * noise : 0;
          sc.set(m, v);
          if (v > alpha) alpha = v;
        }
        root = root.slice().sort((a, b) => sc.get(b) - sc.get(a));
        best = root[0];
        if (Math.abs(sc.get(best)) > MATE - 100) break;
      } catch (e) {
        while (P.hist.length > h0) unmake(P); // atstatyti poziciją po nutrauktos paieškos
        if (e !== STOP) throw e;
        break;
      }
      if (Date.now() > deadline - (opts.time || 1000) * 0.45 && d > 1) break; // kitas gylis nespėtų
    }
    return best;
  }
  return { init, gen, legal, make, unmake, perft, inCheck, key, insufficient, evaluate, san, search, attacked };
})();

/* ================= Žaidimas ================= */
let playBlack = false, flipEach = false; // flipEach — 2 žaidėjų režime lenta apverčiama ėjusiojo pusėn
const GLYPH = ['', '♟', '♞', '♝', '♜', '♛', '♚'].map(g => g && g + '︎');
/* 6 lygiai (IQ 90…150): gylis, triukšmas vertinime (cp), atsitiktinio ėjimo tikimybė, laiko riba.
   Užduotis 0..9 švelniai stiprina: triukšmas ir klaidos mažėja iki 40 %/50 %, laikas ilgėja. */
const AI = [
  { depth: 1, noise: 160, rnd: 0.30, time: 400 },
  { depth: 1, noise: 70, rnd: 0.10, time: 400 },
  { depth: 2, noise: 35, rnd: 0.04, time: 600 },
  { depth: 3, noise: 18, rnd: 0, time: 700 },
  { depth: 4, noise: 6, rnd: 0, time: 800 },
  { depth: 6, noise: 0, rnd: 0, time: 900 }];
function aiCfg(level, task) {
  const b = AI[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  return { depth: b.depth, noise: b.noise * (1 - 0.4 * f), rnd: b.rnd * (1 - 0.5 * f), time: Math.round(b.time + (level >= 4 ? 300 * f : 0)) };
}

IQ.register({
  id: 'sachmatai',
  name: 'Šachmatai',
  cat: 'strategija',
  pvp: true, net: true, netSides: ['Baltieji', 'Juodieji'],
  desc: 'Klasikiniai šachmatai prieš kompiuterį su visomis taisyklėmis.',
  skill: 'Planavimas',
  rules: `<p>Paspausk savo figūrą, tada langelį, į kurį nori ją perkelti — galimi ėjimai pažymėti taškeliais (kirtimai — žiedais). Galioja visos taisyklės: rokiruotė (negalima, jei karalius stovi, eina per ar patenka į kertamą langelį), kirtimas prasilenkiant, pėstininko virsmas (pasirinksi figūrą), šachas, matas ir patas.</p>
  <p>Lygiosios: patas, 50 ėjimų be kirtimo ir be pėstininko ėjimo, triskart pasikartojusi pozicija arba per mažai figūrų matui. Mygtukas „Atšaukti“ atima tavo ir kompiuterio paskutinius ėjimus (nuo IQ 120 lygio atšaukimų skaičius ribotas: 5, 3, 1). Galima žaisti ir juodaisiais. Užduotis įveikta, kai paskelbi matą; lygiosios užduoties neįskaito. Žemesniuose lygiuose kompiuteris kartais suklysta, IQ 150 lygyje skaičiuoja iki 6 pusėjimių gylio. Rezultatas — kiek ėjimų prireikė laimėti (mažiau — geriau).</p>
  <p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — baltieji ir juodieji eina paeiliui tame pačiame įrenginyje, taisyklės tos pačios. Kieno ėjimas, rodo juosta virš lentos. Jei telefoną perduodate vienas kitam, įjunk „Apversti lentą kiekvieną ėjimą“ — lenta pasisuks ėjusiojo pusėn, o figūros liks stačios. „Atšaukti“ atima vieną paskutinį ėjimą. Tokios partijos į rekordus neįskaitomos.</p>
  <p><b>2 telefonai</b> (tik savarankiškoje svetainės versijoje): kiekvienas žaidžia savo telefone, telefonai susijungia tiesiogiai. Kvietimą sukūręs žaidžia baltaisiais. Ėjimų atšaukti negalima.</p>`,
  unit: 'ėj.', lowerBetter: true,
  icon: '<circle cx="20" cy="10" r="4.5"/><path d="M15.5 18h9M17 18c0 6-2 9-5 12h16c-3-3-5-6-5-12M10 34h20"/>',
  _eng: E, _aiCfg: aiCfg,
  start(root, api) {
    const { h } = IQ;
    IQ.css('sachmatai', `
      .sach-wrap{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;align-items:flex-start;width:100%}
      .sach-col{display:flex;flex-direction:column;gap:6px;width:min(92vw,520px)}
      .sach-board{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));width:100%;aspect-ratio:1;border-radius:8px;overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,.2);touch-action:manipulation;user-select:none;-webkit-user-select:none;position:relative}
      .sach-sq{position:relative;border:0;padding:0;margin:0;display:grid;place-items:center;aspect-ratio:1;background:#eed8b4;cursor:pointer;font:400 calc(min(92vw,520px)/8*.76)/1 "Segoe UI Symbol","DejaVu Sans","Noto Sans Symbols2","Arial Unicode MS",serif}
      .sach-sq.d{background:#b5835c}
      .sach-sq::before{content:'';position:absolute;inset:0;pointer-events:none}
      .sach-sq.last::before{background:rgba(255,212,0,.42)}
      .sach-sq.sel::before{background:rgba(40,90,230,.45)}
      .sach-sq.chk::before{background:radial-gradient(circle,rgba(255,30,10,.95) 0,rgba(255,30,10,.55) 45%,rgba(255,30,10,0) 72%)}
      .sach-sq.tg::after{content:'';position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(25,35,70,.38);pointer-events:none}
      .sach-sq.tg.tc::after{width:84%;height:84%;background:none;border:max(3px,.6vmin) solid rgba(25,35,70,.42);box-sizing:border-box}
      .sach-pc{position:relative;z-index:1;pointer-events:none;transform:translateY(-2%)}
      .sach-pc.w{color:#fffdf7;-webkit-text-stroke:1.4px #2a2118;text-shadow:0 2px 2px rgba(0,0,0,.35)}
      .sach-pc.b{color:#17120d;text-shadow:0 1px 1px rgba(255,255,255,.35)}
      .sach-co{position:absolute;font:700 clamp(8px,2.2vw,11px)/1 system-ui,sans-serif;pointer-events:none;color:#6f4d33}
      .sach-sq.d .sach-co{color:#f3e2c8}
      .sach-co.r{left:3px;top:3px}.sach-co.f{right:3px;bottom:2px}
      .sach-cap{min-height:26px;font:22px/1.1 "Segoe UI Symbol","DejaVu Sans",serif;color:var(--ink);display:flex;align-items:center;gap:1px;flex-wrap:wrap}
      .sach-cap b{font:600 13px system-ui,sans-serif;color:var(--muted);margin-left:6px}
      .sach-side{width:min(92vw,250px);display:flex;flex-direction:column;gap:10px}
      .sach-side .btn{width:100%}
      .sach-msg{margin:0;font-weight:600;min-height:1.5em}
      .sach-moves{max-height:300px;overflow:auto;display:grid;grid-template-columns:2.4em 1fr 1fr;gap:2px 6px;font:15px/1.5 "Segoe UI Symbol","DejaVu Sans",system-ui,sans-serif;align-content:start}
      .sach-moves .n{color:var(--muted)}
      .sach-promo{position:absolute;inset:0;background:rgba(10,14,30,.5);display:grid;place-items:center;z-index:3}
      .sach-promo>div{background:var(--card);border-radius:14px;padding:12px;display:flex;gap:8px;box-shadow:0 10px 30px rgba(0,0,0,.4)}
      .sach-promo button{width:min(16vw,64px);height:min(16vw,64px);border-radius:10px;border:2px solid var(--line);background:#eed8b4;font:calc(min(16vw,64px)*.7)/1 "Segoe UI Symbol","DejaVu Sans",serif;padding:0}
      .sach-flip{display:flex;gap:10px;align-items:center;min-height:44px;cursor:pointer;font-weight:600}
      .sach-flip input{width:22px;height:22px;flex:none;accent-color:var(--brand)}
      .sach-cap .who{font:700 14px system-ui,sans-serif;color:var(--ink);margin-right:6px;padding:2px 8px;border-radius:999px;border:2px solid var(--line)}
      .sach-cap .who.on{border-color:var(--accent);background:var(--card2)}
      @media(max-width:820px){.sach-moves{max-height:160px}}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);

    const pvp = !!api.pvp, net = api.net || null, myCol = net ? (net.side === 0 ? 1 : -1) : 0;
    const me = pvp ? 1 : playBlack ? -1 : 1, cfg = aiCfg(api.level, api.task);
    const mover = () => pvp ? P.side : me; // kas dabar valdo figūras
    const view = () => net ? myCol : pvp && flipEach ? P.side : me; // kurios spalvos pusė apačioje
    const netWait = () => !!net && (P.side !== myCol || !net.live()); // dviem telefonais: ne mano eilė arba nėra ryšio
    const NAME = { 1: 'Baltieji', '-1': 'Juodieji' };
    const P = E.init(), sans = [], keys = [E.key(P)];
    let sel = -1, legalMs = E.legal(P), busy = false, undos = [Infinity, Infinity, Infinity, 5, 3, 1][api.level] ?? 1;

    const board = h('div', { class: 'sach-board', role: 'grid', 'aria-label': 'Šachmatų lenta' });
    const capTop = h('div', { class: 'sach-cap' }), capBot = h('div', { class: 'sach-cap' });
    const msg = h('p', { class: 'sach-msg' });
    const movesEl = h('div', { class: 'sach-moves', 'aria-label': 'Ėjimų sąrašas' });
    const undoBtn = h('button', { class: 'btn alt', onclick: undo }, '↶ Atšaukti ėjimą');
    let colBtn;
    if (net) colBtn = h('div', { class: 'note' }, 'Tu žaidi ' + (myCol === 1 ? 'baltaisiais' : 'juodaisiais') + '. Ėjimų atšaukti negalima.');
    else if (pvp) {
      const cb = h('input', { type: 'checkbox' }); cb.checked = flipEach;
      cb.onchange = () => { flipEach = cb.checked; sel = -1; render(); };
      colBtn = h('label', { class: 'sach-flip' }, cb, 'Apversti lentą kiekvieną ėjimą');
    } else colBtn = h('button', { class: 'btn alt', onclick: () => { playBlack = !playBlack; api.restart(); } }, playBlack ? 'Žaisti baltaisiais' : 'Žaisti juodaisiais');
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    if (net) undoBtn.hidden = true;
    const side = h('div', { class: 'sach-side panel' }, msg, undoBtn, colBtn, h('div', { class: 'note' }, 'Ėjimai'), movesEl);
    root.append(h('div', { class: 'sach-wrap' }, h('div', { class: 'sach-col' }, pvp ? turnBar : '', capTop, board, capBot), side));

    const cells = [];
    for (let i = 0; i < 64; i++) {
      const cl = { r: i >> 3, c: i & 7 };
      cl.el = h('button', { class: 'sach-sq', onclick: () => click(cl.sq) });
      cells.push(cl);
      board.append(cl.el);
    }
    let shownView = 0;
    function orient() { // langelių išdėstymas pagal tai, kuri pusė apačioje
      const v = view(); if (v === shownView) return; shownView = v;
      for (const cl of cells) {
        cl.rank = v === 1 ? 7 - cl.r : cl.r; cl.file = v === 1 ? cl.c : 7 - cl.c; cl.sq = cl.rank * 16 + cl.file;
        cl.el.classList.toggle('d', (cl.rank + cl.file) % 2 === 0);
      }
    }
    const cellOf = sq => cells.find(cl => cl.sq === sq).el;
    // testams: galimi ėjimai kaip spaudžiamų elementų sekos
    const T_ = root._t = { ai: 0, pos: P, n: () => P.hist.length, turn: () => P.side === 1 ? 0 : 1,
      ready: () => !busy && !api.ended && P.side === mover() && !netWait(),
      moves: () => legalMs.map(m => [cellOf(m.f), cellOf(m.t)].concat(m.pr ? [() => board.querySelector('.sach-promo button[data-t="' + Math.abs(m.pr) + '"]')] : [])) };
    const sqName = sq => 'abcdefgh'[sq & 7] + ((sq >> 4) + 1);

    function render() {
      orient();
      const last = P.hist.length ? P.hist[P.hist.length - 1].m : null;
      const chkSq = E.inCheck(P, P.side) ? P.k[P.side === 1 ? 0 : 1] : -1;
      const tg = sel >= 0 ? legalMs.filter(m => m.f === sel) : [];
      for (const cl of cells) {
        const p = P.b[cl.sq], el = cl.el;
        el.innerHTML = '';
        if (p) el.append(h('span', { class: 'sach-pc ' + (p > 0 ? 'w' : 'b') }, GLYPH[Math.abs(p)]));
        if (cl.c === 0) el.append(h('span', { class: 'sach-co r' }, String(cl.rank + 1)));
        if (cl.r === 7) el.append(h('span', { class: 'sach-co f' }, 'abcdefgh'[cl.file]));
        const t = tg.find(m => m.t === cl.sq);
        el.classList.toggle('sel', cl.sq === sel);
        el.classList.toggle('last', !!last && (cl.sq === last.f || cl.sq === last.t));
        el.classList.toggle('chk', cl.sq === chkSq);
        el.classList.toggle('tg', !!t);
        el.classList.toggle('tc', !!t && !!t.c);
        el.setAttribute('aria-label', sqName(cl.sq) + (p ? ' ' + (p > 0 ? 'baltas ' : 'juodas ') + ['', 'pėstininkas', 'žirgas', 'rikis', 'bokštas', 'valdovė', 'karalius'][Math.abs(p)] : ''));
      }
      // nukirstos figūros
      const cnt = { 1: [0, 0, 0, 0, 0, 0, 0], '-1': [0, 0, 0, 0, 0, 0, 0] };
      let mat = 0;
      for (let sq = 0; sq < 128; sq++) { if (sq & 0x88) { sq += 7; continue; } const p = P.b[sq]; if (p) { cnt[Math.sign(p)][Math.abs(p)]++; mat += Math.sign(p) * [0, 1, 3, 3, 5, 9, 0][Math.abs(p)]; } }
      const START = [0, 8, 2, 2, 2, 1, 1];
      const lost = col => { let s = ''; for (const t of [5, 4, 3, 2, 1]) s += GLYPH[t].repeat(Math.max(0, START[t] - cnt[col][t])); return s; };
      const vw = view(), md = mat * vw;
      capBot.innerHTML = ''; capTop.innerHTML = '';
      const who = col => pvp ? h('span', { class: 'who' + (P.side === col && !api.ended ? ' on' : '') }, NAME[col]) : '';
      capBot.append(who(vw), h('span', null, lost(-vw)), h('b', null, md > 0 ? '+' + md : ''));
      capTop.append(who(-vw), h('span', null, lost(vw)), h('b', null, md < 0 ? '+' + (-md) : ''));
      // ėjimų sąrašas
      movesEl.innerHTML = '';
      for (let i = 0; i < sans.length; i += 2) movesEl.append(h('span', { class: 'n' }, (i / 2 + 1) + '.'), h('span', null, sans[i]), h('span', null, sans[i + 1] || ''));
      movesEl.scrollTop = movesEl.scrollHeight;
      undoBtn.disabled = busy || api.ended || P.hist.length < (pvp ? 1 : 2) || (!pvp && undos <= 0);
      undoBtn.textContent = '↶ Atšaukti' + (!pvp && undos < 99 ? ' (liko ' + undos + ')' : ' ėjimą');
      const chk = chkSq >= 0;
      let t;
      if (api.ended || over) t = 'Partija baigta.';
      else if (busy) t = 'Kompiuteris galvoja…';
      else if (net) t = (P.side === myCol ? 'Tavo ėjimas' : 'Varžovo ėjimas') + (chk ? ' — šachas!' : '');
      else if (pvp) t = 'Eina ' + NAME[P.side].toLowerCase() + (chk ? ' — šachas!' : '');
      else t = 'Tavo ėjimas (' + (me === 1 ? 'baltieji' : 'juodieji') + ')' + (chk ? ' — šachas!' : '');
      if (pvp) {
        const sc = over ? overSide : P.side;
        turnSw.style.background = sc === 1 ? '#fffdf7' : sc === -1 ? '#17120d' : 'linear-gradient(90deg,#fffdf7 50%,#17120d 50%)';
        turnBar.style.borderColor = chk && !over ? 'var(--bad)' : P.side === 1 ? 'var(--line)' : 'var(--ink)';
        turnTx.textContent = over ? overText : 'Eina: ' + NAME[P.side] + (net && P.side === myCol ? ' (tu)' : '') + (chk ? ' — šachas!' : '');
      }
      msg.textContent = t; msg.style.color = chk && !busy && !api.ended ? 'var(--bad)' : '';
      api.status(t + ' · ėjimas ' + (Math.floor(sans.length / 2) + 1));
    }

    function click(sq) {
      if (busy || api.ended || over || P.side !== mover() || netWait()) return;
      if (sel >= 0) {
        const ms = legalMs.filter(m => m.f === sel && m.t === sq);
        if (ms.length > 1) return promo(ms);
        if (ms.length) return play(ms[0]);
      }
      const p = P.b[sq];
      sel = p && Math.sign(p) === mover() && sel !== sq ? sq : -1;
      render();
    }
    function promo(ms) {
      const ov = h('div', { class: 'sach-promo' }, h('div', null, ...[5, 4, 3, 2].map(t =>
        h('button', { 'data-t': t, 'aria-label': ['', '', 'Žirgas', 'Rikis', 'Bokštas', 'Valdovė'][t], onclick: e => { e.stopPropagation(); ov.remove(); play(ms.find(m => Math.abs(m.pr) === t)); } },
          h('span', { class: 'sach-pc ' + (mover() === 1 ? 'w' : 'b') }, GLYPH[t])))));
      ov.onclick = () => ov.remove();
      board.append(ov);
    }
    function play(m, remote) {
      const n0 = P.hist.length;
      sans.push(E.san(P, m, legalMs));
      E.make(P, m);
      keys.push(E.key(P));
      sel = -1; legalMs = E.legal(P);
      if (net && !remote) net.send({ t: 'mv', n: n0, m: { f: m.f, t: m.t, pr: m.pr || 0 }, h: hash() });
      if (finished()) { render(); return; }
      if (!pvp && P.side !== me) { busy = true; render(); api.after(60, aiMove); }
      else render();
    }
    function aiMove() {
      if (api.ended || !root.isConnected || pvp) return;
      T_.ai++;
      const k = keys;
      const m = Math.random() < cfg.rnd ? IQ.pick(legalMs) : E.search(P, Object.assign({ rep: key => k.filter(x => x === key).length }, cfg));
      busy = false;
      if (m) play(m);
    }
    let over = false, overText = '', overSide = 0;
    function pvpEnd(t, short, w) { over = true; overText = short; overSide = w || 0; api.end(t); return true; }
    function finished() {
      const myMoves = Math.ceil(sans.length / 2);
      if (pvp) {
        if (!legalMs.length) {
          if (E.inCheck(P, P.side)) return pvpEnd('Laimėjo ' + NAME[-P.side] + ' — šachas ir matas!', 'Matas! Laimėjo ' + NAME[-P.side], -P.side);
          return pvpEnd('Lygiosios — patas.', 'Lygiosios (patas)');
        }
        if (P.half >= 100) return pvpEnd('Lygiosios: 50 ėjimų be kirtimų ir be pėstininkų ėjimų.', 'Lygiosios');
        if (keys.filter(x => x === keys[keys.length - 1]).length >= 3) return pvpEnd('Lygiosios: ta pati pozicija pasikartojo tris kartus.', 'Lygiosios');
        if (E.insufficient(P)) return pvpEnd('Lygiosios: nebeužtenka figūrų matui.', 'Lygiosios');
        return false;
      }
      if (!legalMs.length) {
        if (E.inCheck(P, P.side)) {
          if (P.side === me) api.lose('Šachas ir matas. Šįkart laimėjo kompiuteris.');
          else api.win('Šachas ir matas! Laimėjai per ' + myMoves + ' ėj.', myMoves);
        } else api.end('Patas — lygiosios.');
        return true;
      }
      if (P.half >= 100) { api.end('Lygiosios: 50 ėjimų be kirtimų ir be pėstininkų ėjimų.'); return true; }
      if (keys.filter(x => x === keys[keys.length - 1]).length >= 3) { api.end('Lygiosios: ta pati pozicija pasikartojo tris kartus.'); return true; }
      if (E.insufficient(P)) { api.end('Lygiosios: nebeužtenka figūrų matui.'); return true; }
      return false;
    }
    function undo() {
      if (pvp) {
        if (api.ended || over || !P.hist.length) return;
        E.unmake(P); sans.pop(); keys.pop();
        sel = -1; legalMs = E.legal(P); render(); return;
      }
      if (busy || api.ended || P.side !== me || P.hist.length < 2 || undos <= 0) return;
      undos--;
      for (let i = 0; i < 2; i++) { E.unmake(P); sans.pop(); keys.pop(); }
      sel = -1; legalMs = E.legal(P); render();
    }
    /* dviem telefonais: ėjimas + būsenos maiša; nesutapus – visa būsena iš šeimininko */
    function hash() { return IQ.hashStr(E.key(P) + '|' + P.half + '|' + P.full + '|' + sans.length); }
    if (net) {
      net.on(msg => {
        if (!msg || msg.t !== 'mv' || !root.isConnected) return;
        if (over || api.ended || msg.n !== P.hist.length || P.side === myCol) return net.desync();
        const mm = msg.m || {}, m = legalMs.find(x => x.f === mm.f && x.t === mm.t && (x.pr || 0) === (mm.pr || 0));
        if (!m) return net.desync();
        play(m, true);
        if (hash() !== msg.h) net.desync();
      });
      net.sync(() => ({ P: JSON.parse(JSON.stringify({ b: P.b, side: P.side, castle: P.castle, ep: P.ep, half: P.half, full: P.full, k: P.k, hist: P.hist })), sans: sans.slice(), keys: keys.slice() }),
        s => {
          if (!root.isConnected || !s || !s.P || !Array.isArray(s.P.b)) return;
          Object.assign(P, JSON.parse(JSON.stringify(s.P)));
          sans.splice(0, sans.length, ...s.sans); keys.splice(0, keys.length, ...s.keys);
          sel = -1; legalMs = E.legal(P); over = false;
          board.querySelectorAll('.sach-promo').forEach(o => o.remove());
          if (!finished()) render(); else render();
        });
      T_.hash = hash; T_.net = net;
    }
    render();
    if (!pvp && me === -1) { busy = true; render(); api.after(400, aiMove); }
  }
});
})();
