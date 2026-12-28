/* Pokeris (Texas Hold'em, fiksuoto limito) — tik mokomieji taškai, jokių pinigų.
   Vertinama ne sėkmė, o sprendimų kokybė: ar tavo ėjimas atitiko tikimybių patarimą. */
(function(){
'use strict';
const C = IQ.cards;

/* ---------- variklis (be DOM, testuojamas node) ---------- */
const E = (() => {
  // korta = skaičius 0..51: rangas (c>>2)+2 (2..14), rūšis c&3 (♠♥♦♣ kaip cards.js)
  const R = c => (c >> 2) + 2, S = c => c & 3;
  const obj = c => ({ r: R(c), s: S(c), id: c });
  const FULL = Array.from({ length: 52 }, (_, i) => i);
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  /* ----- derinių vertinimas: geriausi 5 iš 5–7 kortų -> skaičius (didesnis = stipresnis) ----- */
  const RC = new Uint8Array(15), SC = new Uint8Array(4), SM = new Int32Array(4), K = [0, 0, 0, 0, 0];
  const P = (t, a, b, c, d, e) => (((((t * 16 + a) * 16 + b) * 16 + c) * 16 + d) * 16 + e);
  function sh(m) { if (m & 16384) m |= 2; for (let h = 14; h >= 5; h--) if (((m >> (h - 4)) & 31) === 31) return h; return 0; }
  function kick(n, x1, x2) { let k = 0; for (let r = 14; r >= 2 && k < n; r--) if (RC[r] && r !== x1 && r !== x2) K[k++] = r; while (k < 5) K[k++] = 0; }
  function score(cs, n) {
    n = n == null ? cs.length : n;
    RC.fill(0); SC.fill(0); SM.fill(0); let mask = 0;
    for (let i = 0; i < n; i++) { const c = cs[i], r = (c >> 2) + 2, s = c & 3; RC[r]++; SC[s]++; SM[s] |= 1 << r; mask |= 1 << r; }
    for (let s = 0; s < 4; s++) if (SC[s] >= 5) {
      const m = SM[s], h = sh(m); if (h) return P(8, h, 0, 0, 0, 0);
      let k = 0; for (let r = 14; r >= 2 && k < 5; r--) if ((m >> r) & 1) K[k++] = r;
      return P(5, K[0], K[1], K[2], K[3], K[4]);
    }
    let q = 0, t1 = 0, t2 = 0, p1 = 0, p2 = 0;
    for (let r = 14; r >= 2; r--) { const c = RC[r]; if (c === 4) q = r; else if (c === 3) { if (!t1) t1 = r; else if (!t2) t2 = r; } else if (c === 2) { if (!p1) p1 = r; else if (!p2) p2 = r; } }
    if (q) { kick(1, q, 0); return P(7, q, K[0], 0, 0, 0); }
    if (t1 && (t2 || p1)) return P(6, t1, Math.max(t2, p1), 0, 0, 0);
    const h = sh(mask); if (h) return P(4, h, 0, 0, 0, 0);
    if (t1) { kick(2, t1, 0); return P(3, t1, K[0], K[1], 0, 0); }
    if (p1 && p2) { kick(1, p1, p2); return P(2, p1, p2, K[0], 0, 0); }
    if (p1) { kick(3, p1, 0); return P(1, p1, K[0], K[1], K[2], 0); }
    kick(5, 0, 0); return P(0, K[0], K[1], K[2], K[3], K[4]);
  }
  const cat = sc => Math.floor(sc / 1048576);
  const CATS = ['aukščiausia korta', 'pora', 'dvi poros', 'trys vienodos', 'gatvė', 'spalva', 'pilnas namas', 'keturios vienodos', 'spalvota gatvė'];
  const RN = r => C.RANKS[r];
  function handName(sc) {
    const t = cat(sc), a = Math.floor(sc / 65536) & 15, b = Math.floor(sc / 4096) & 15;
    switch (t) {
      case 0: return 'aukščiausia korta ' + RN(a);
      case 1: return 'pora (' + RN(a) + ')';
      case 2: return 'dvi poros (' + RN(a) + ' ir ' + RN(b) + ')';
      case 3: return 'trys vienodos (' + RN(a) + ')';
      case 4: return 'gatvė iki ' + RN(a);
      case 5: return 'spalva (' + RN(a) + ' aukščiausia)';
      case 6: return 'pilnas namas (' + RN(a) + ' ir ' + RN(b) + ')';
      case 7: return 'keturios vienodos (' + RN(a) + ')';
      default: return a === 14 ? 'karališkoji spalvota gatvė' : 'spalvota gatvė iki ' + RN(a);
    }
  }
  const catName = sc => cat(sc) === 8 && (Math.floor(sc / 65536) & 15) === 14 ? 'karališkoji spalvota gatvė' : CATS[cat(sc)];

  /* ----- laimėjimo tikimybė (equity) prieš k priešininkų su atsitiktinėmis kortomis ----- */
  const unseen = known => { const s = new Set(known); return FULL.filter(c => !s.has(c)); };
  const newAcc = () => ({ n: 0, s: 0, s2: 0, w: 0, t: 0 });
  function add(acc, lose, ties) {
    const v = lose ? 0 : 1 / (1 + ties);
    acc.n++; acc.s += v; acc.s2 += v * v; if (!lose && !ties) acc.w++; else if (!lose) acc.t += v;
  }
  // Monte Karlo: n imčių, kaupiama į acc (galima kviesti dalimis)
  function mc(hole, board, k, n, acc, rnd) {
    rnd = rnd || Math.random; acc = acc || newAcc();
    const U = acc.U || (acc.U = unseen(hole.concat(board))), L = U.length, nb = board.length, need = 5 - nb, m = need + 2 * k;
    const a = [hole[0], hole[1], 0, 0, 0, 0, 0], o = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < nb; i++) { a[2 + i] = board[i]; o[2 + i] = board[i]; }
    for (let it = 0; it < n; it++) {
      for (let i = 0; i < m; i++) { const j = i + Math.floor(rnd() * (L - i)), x = U[i]; U[i] = U[j]; U[j] = x; }
      for (let i = 0; i < need; i++) { a[2 + nb + i] = U[i]; o[2 + nb + i] = U[i]; }
      const me = score(a, 7); let lose = false, ties = 0;
      for (let p = 0; p < k; p++) {
        o[0] = U[need + 2 * p]; o[1] = U[need + 2 * p + 1];
        const s = score(o, 7); if (s > me) { lose = true; break; } if (s === me) ties++;
      }
      add(acc, lose, ties);
    }
    return acc;
  }
  // tikslus perrinkimas pilnai lentai (5 kortos), k = 1 arba 2
  function exactRiver(hole, b5, k, U, acc) {
    const a = [hole[0], hole[1], ...b5], me = score(a, 7), o = [0, 0, ...b5], n = U.length;
    const pa = [], pb = [], ps = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { o[0] = U[i]; o[1] = U[j]; pa.push(U[i]); pb.push(U[j]); ps.push(score(o, 7)); }
    const np = ps.length;
    if (k === 1) { for (let x = 0; x < np; x++) add(acc, ps[x] > me, ps[x] === me ? 1 : 0); return acc; }
    for (let x = 0; x < np; x++) {
      const a1 = pa[x], b1 = pb[x], s1 = ps[x];
      for (let y = x + 1; y < np; y++) {
        const a2 = pa[y], b2 = pb[y];
        if (a2 === a1 || a2 === b1 || b2 === a1 || b2 === b1) continue;
        const s2 = ps[y];
        add(acc, s1 > me || s2 > me, (s1 === me) + (s2 === me));
      }
    }
    return acc;
  }
  // skaičiavimo darbas, vykdomas dalimis: step(ms) -> ar baigta
  function job(hole, board, k, n) {
    const exact = board.length >= 4 && k <= 2;
    const acc = newAcc(), U0 = unseen(hole.concat(board));
    const rivers = board.length === 5 ? [null] : U0.slice();
    let ri = 0;
    const J = { acc, exact, target: exact ? 0 : (n || 4000), done: false,
      step(ms) {
        const t0 = now();
        if (exact) {
          while (ri < rivers.length && now() - t0 < ms) {
            const r = rivers[ri++];
            exactRiver(hole, r == null ? board : board.concat([r]), k, r == null ? U0 : U0.filter(c => c !== r), acc);
          }
          J.done = ri >= rivers.length;
        } else {
          while (acc.n < J.target && now() - t0 < ms) mc(hole, board, k, Math.min(250, J.target - acc.n), acc);
          J.done = acc.n >= J.target;
        }
        return J.done;
      },
      res() { return summary(acc, exact); } };
    return J;
  }
  function summary(acc, exact) {
    const n = acc.n || 1, e = acc.s / n, v = Math.max(0, acc.s2 / n - e * e);
    return { e, win: acc.w / n, tie: acc.t / n, n: acc.n, exact: !!exact, pm: exact ? 0 : 1.96 * Math.sqrt(v / n) };
  }
  function equity(hole, board, k, n) { const j = job(hole, board, k, n); j.step(1e9); return j.res(); }

  /* ----- padedančios kortos (outs) ----- */
  // dabartinio derinio stiprumas prieš vieną atsitiktinę ranką šioje lentoje (lygiosios – pusė)
  function hs(hole, board, U, skip) {
    const nb = board.length, a = [hole[0], hole[1], ...board], me = score(a, 2 + nb), o = [0, 0, ...board];
    let s = 0, n = 0;
    for (let i = 0; i < U.length; i++) { if (U[i] === skip) continue;
      for (let j = i + 1; j < U.length; j++) { if (U[j] === skip) continue;
        o[0] = U[i]; o[1] = U[j]; const x = score(o, 2 + nb); s += x < me ? 1 : x === me ? 0.5 : 0; n++; } }
    return s / n;
  }
  const OUT_T = 0.8;
  function outs(hole, board, k) {
    if (board.length < 3 || board.length > 4) return null;
    const U = unseen(hole.concat(board)), u = U.length, nowHs = hs(hole, board, U, -1);
    const c0 = cat(score(hole.concat(board))), list = [];
    for (const x of U) {
      const b2 = board.concat([x]), c1 = cat(score(hole.concat(b2)));
      if (c1 <= c0) continue;
      const v = hs(hole, b2, U, x);
      if (Math.pow(v, k) >= OUT_T) list.push({ c: x, cat: c1, hs: v });
    }
    const n = list.length;
    return { hs: nowHs, ahead: Math.pow(nowHs, k) >= OUT_T, list, n, u,
      next: n / u, river: board.length === 3 ? 1 - ((u - n) * (u - n - 1)) / (u * (u - 1)) : n / u };
  }

  /* ----- patarimas ----- */
  const MARGIN = 0.03;
  function advise(e, x) { // x: {k, pot, toCall, pending, canBet, canRaise}
    const fair = 1 / (x.k + 1), strong = Math.min(0.9, fair + 0.10);
    const need = x.toCall > 0 ? x.toCall / (x.pot + x.toCall + x.pending) : 0;
    const agg = x.canBet ? 'bet' : x.canRaise ? 'raise' : null;
    let rec;
    if (x.toCall === 0) rec = agg && e >= strong ? agg : 'check';
    else rec = e < need ? 'fold' : x.canRaise && e >= strong ? 'raise' : 'call';
    const ok = new Set([rec]), m = MARGIN;
    if (x.toCall === 0) {
      if (rec !== 'check' && e < strong + m) ok.add('check');
      if (rec === 'check' && agg && e >= strong - m) ok.add(agg);
    } else {
      if (rec === 'fold' && e >= need - m) ok.add('call');
      if (rec !== 'fold' && e < need + m) ok.add('fold');
      if (rec === 'call' && x.canRaise && e >= strong - m) ok.add('raise');
      if (rec === 'raise' && e < strong + m) ok.add('call');
    }
    return { rec, ok, e, need, fair, strong, k: x.k, toCall: x.toCall, pot: x.pot, pending: x.pending, canBet: x.canBet, canRaise: x.canRaise };
  }

  /* ----- stalas ir statymai ----- */
  // Fiksuotas limitas: statymas/pakėlimas = didysis aklas statymas (prieš flopą ir flope), dvigubas (terne ir riveryje),
  // ne daugiau kaip 4 statymai per ratą. Pakelti galima tik pilnu dydžiu; jei taškų nepakanka – tik sulyginti visais.
  function table(names, stack, btn) {
    return { P: names.map(nm => ({ nm, stack, hole: [], bet: 0, total: 0, folded: false, allin: false, out: false, acted: false, last: '', best: 0 })),
      btn: btn == null ? -1 : btn, hand: 0, sb: 5, bb: 10, board: [], street: 0, over: true, log: [] };
  }
  const inHand = p => !p.out && !p.folded;
  const canAct = p => inHand(p) && !p.allin;
  function nxt(st, i, f) { const n = st.P.length; for (let k = 1; k <= n; k++) { const j = ((i + k) % n + n) % n; if (f(st.P[j], j)) return j; } return -1; }
  function put(st, i, x) { const p = st.P[i]; x = Math.max(0, Math.min(x, p.stack)); p.stack -= x; p.bet += x; p.total += x; if (!p.stack) p.allin = true; return x; }
  const othersCanAct = (st, i) => st.P.some((q, j) => j !== i && canAct(q));
  const needs = (st, i) => { const p = st.P[i]; return canAct(p) && (p.bet < st.cur || (!p.acted && othersCanAct(st, i))); };
  function startHand(st, rnd) {
    const act = st.P.filter(p => !p.out).length; if (act < 2) return false;
    for (const p of st.P) Object.assign(p, { hole: [], bet: 0, total: 0, folded: p.out, allin: false, acted: false, last: '', best: 0 });
    st.btn = nxt(st, st.btn < 0 ? st.P.length - 1 : st.btn, p => !p.out);
    const hu = act === 2;
    st.sbP = hu ? st.btn : nxt(st, st.btn, p => !p.out); st.bbP = nxt(st, st.sbP, p => !p.out);
    const deck = C.shuffle(FULL.slice(), rnd || Math.random);
    st.deck = deck; st.board = []; st.street = 0; st.over = false; st.result = null; st.hand++; st.log = [];
    for (let r = 0; r < 2; r++) { let i = st.btn; for (let k = 0; k < act; k++) { i = nxt(st, i, p => !p.out); st.P[i].hole.push(deck.pop()); } }
    put(st, st.sbP, st.sb); st.P[st.sbP].last = 'Mažasis aklas ' + st.P[st.sbP].bet;
    put(st, st.bbP, st.bb); st.P[st.bbP].last = 'Didysis aklas ' + st.P[st.bbP].bet;
    st.cur = st.bb; st.bets = 1; st.unit = st.bb;
    advance(st, hu ? st.sbP : nxt(st, st.bbP, p => !p.out));
    return true;
  }
  function legal(st) {
    if (st.over) return [];
    const i = st.toAct, p = st.P[i], toCall = st.cur - p.bet, out = [];
    if (toCall > 0) { out.push({ t: 'fold' }); out.push({ t: 'call', x: Math.min(toCall, p.stack) }); }
    else out.push({ t: 'check' });
    if (st.bets < 4 && p.stack >= toCall + st.unit && othersCanAct(st, i))
      out.push({ t: st.cur === 0 ? 'bet' : 'raise', to: st.cur + st.unit, x: st.cur + st.unit - p.bet });
    return out;
  }
  const pot = st => st.P.reduce((a, p) => a + p.total, 0);
  // sprendimo kontekstas žaidėjui i: bankas, kiek sulyginti, kiek dar įdėtų likę žaidėjai, jei sulygintų
  function ctx(st, i) {
    const p = st.P[i], L = legal(st), toCall = Math.min(st.cur - p.bet, p.stack);
    let pending = 0;
    st.P.forEach((q, j) => { if (j !== i && canAct(q)) pending += Math.max(0, Math.min(st.cur - q.bet, q.stack)); });
    return { k: st.P.filter((q, j) => j !== i && inHand(q)).length, pot: pot(st), toCall, pending,
      canBet: L.some(a => a.t === 'bet'), canRaise: L.some(a => a.t === 'raise') };
  }
  function act(st, a) {
    const i = st.toAct, p = st.P[i], L = legal(st), m = L.find(x => x.t === a.t);
    if (!m) throw new Error('neleistinas ėjimas ' + a.t);
    if (m.t === 'fold') { p.folded = true; p.last = 'Metė'; }
    else if (m.t === 'check') p.last = 'Tikrino';
    else if (m.t === 'call') { const x = put(st, i, m.x); p.last = p.allin ? 'Sulygino visais (' + x + ')' : 'Sulygino ' + x; }
    else { put(st, i, m.x); st.cur = m.to; st.bets++; st.P.forEach((q, j) => { if (j !== i) q.acted = false; });
      p.last = (m.t === 'bet' ? 'Statė ' + m.x : 'Pakėlė iki ' + m.to) + (p.allin ? ' (visi taškai)' : ''); }
    p.acted = true; st.lastTxt = p.last;
    st.log.push({ i, t: m.t, street: st.street });
    if (st.P.filter(inHand).length === 1) return winFold(st);
    advance(st, i + 1);
  }
  function advance(st, from) {
    const n = st.P.length;
    for (let k = 0; k < n; k++) { const j = (from + k) % n; if (needs(st, j)) { st.toAct = j; return; } }
    endRound(st);
  }
  function endRound(st) {
    for (const p of st.P) { p.bet = 0; p.acted = false; }
    st.cur = 0; st.bets = 0;
    if (st.street === 3) return showdown(st);
    st.street++;
    const d = st.street === 1 ? 3 : 1; for (let k = 0; k < d; k++) st.board.push(st.deck.pop());
    st.unit = st.street >= 2 ? 2 * st.bb : st.bb;
    for (const p of st.P) if (inHand(p) && !p.allin) p.last = '';
    advance(st, st.btn + 1);
  }
  function finishHand(st) { st.over = true; st.toAct = -1; for (const p of st.P) if (!p.out && p.stack === 0) p.out = true; }
  function winFold(st) {
    const w = st.P.findIndex(inHand), amt = pot(st);
    st.P[w].stack += amt;
    st.result = { show: false, gain: st.P.map((p, i) => (i === w ? amt : 0) - p.total), pots: [{ amount: amt, elig: [w], winners: [w] }] };
    finishHand(st);
  }
  // banko dalijimas su šoniniais bankais (tikrinama testuose nepriklausomu skaičiavimu)
  function pots(st) {
    const ins = st.P.map((p, i) => i).filter(i => inHand(st.P[i]));
    const lv = [...new Set(ins.map(i => st.P[i].total))].filter(x => x > 0).sort((a, b) => a - b);
    const out = []; let prev = 0;
    for (const L of lv) {
      const amount = st.P.reduce((a, p) => a + Math.min(p.total, L) - Math.min(p.total, prev), 0);
      out.push({ amount, elig: ins.filter(i => st.P[i].total >= L) }); prev = L;
    }
    const left = pot(st) - out.reduce((a, x) => a + x.amount, 0);
    if (left && out.length) out[out.length - 1].amount += left;
    return out;
  }
  function showdown(st) {
    const n = st.P.length;
    for (const p of st.P) if (inHand(p)) p.best = score(p.hole.concat(st.board));
    const ps = pots(st), gain = st.P.map(p => -p.total);
    for (const pt of ps) {
      const best = Math.max(...pt.elig.map(i => st.P[i].best));
      pt.winners = pt.elig.filter(i => st.P[i].best === best);
      const w = pt.winners.length, sh = Math.floor(pt.amount / w); let rem = pt.amount - sh * w;
      for (const i of pt.winners) { st.P[i].stack += sh; gain[i] += sh; }
      // nesidalijantis taškas – pirmam laimėtojui į kairę nuo dalintojo
      for (let k = 1; k <= n && rem > 0; k++) { const j = (st.btn + k) % n; if (pt.winners.includes(j)) { st.P[j].stack++; gain[j]++; rem--; } }
    }
    st.result = { show: true, pots: ps, gain };
    finishHand(st);
  }

  /* ----- kompiuterio žaidėjai ----- */
  function aiAct(st, cfg, sty, rnd) {
    rnd = rnd || Math.random;
    const i = st.toAct, p = st.P[i], L = legal(st), has = t => L.find(a => a.t === t);
    if (L.length === 1) return L[0];
    if (rnd() < cfg.mis) { const pool = L.filter(a => a.t !== 'fold' || rnd() < 0.35); return pool[Math.floor(rnd() * pool.length)] || L[0]; }
    const x = ctx(st, i);
    let e = summary(mc(p.hole, st.board, x.k, cfg.ns, null, rnd)).e;
    if (st.bets > 1) e -= cfg.resp * (st.bets - 1); // gerbia pakėlimus
    const fair = 1 / (x.k + 1), strong = Math.min(0.92, fair + cfg.aggr + sty.a);
    const agg = has('bet') || has('raise');
    if (x.toCall === 0) {
      if (agg && (e >= strong || rnd() < cfg.bluff * sty.b * (x.k <= 2 ? 1 : 0.4))) return agg;
      return has('check');
    }
    const need = x.toCall / (x.pot + x.toCall + x.pending);
    if (has('raise') && e >= strong + 0.04 * (st.bets - 1)) return has('raise');
    if (e + cfg.loose + sty.l >= need) return has('call');
    if (has('raise') && st.street >= 1 && x.k === 1 && rnd() < cfg.bluff * 0.4 * sty.b) return has('raise');
    return has('fold');
  }
  return { R, S, obj, FULL, score, cat, CATS, catName, handName, unseen, mc, exactRiver, job, summary, equity, hs, outs, OUT_T, advise, MARGIN,
    table, startHand, legal, act, ctx, pot, pots, inHand, aiAct };
})();

/* lygiai: priešininkų skaičius, dalių skaičius, reikalingas teisingų sprendimų procentas, kompiuterio savybės,
   ką tikimybių skydelis rodo prieš tavo sprendimą (vėliau parodoma viskas) */
const LV = [
  { opp: 1, hands: 6, acc: 60, mis: 0.25, loose: 0.10, aggr: 0.15, bluff: 0, resp: 0, ns: 250, live: 3 },
  { opp: 2, hands: 8, acc: 70, mis: 0.15, loose: 0.07, aggr: 0.12, bluff: 0.02, resp: 0, ns: 300, live: 3 },
  { opp: 3, hands: 8, acc: 75, mis: 0.08, loose: 0.04, aggr: 0.10, bluff: 0.04, resp: 0.02, ns: 350, live: 2 },
  { opp: 3, hands: 10, acc: 80, mis: 0.04, loose: 0.02, aggr: 0.10, bluff: 0.06, resp: 0.03, ns: 400, live: 2 },
  { opp: 4, hands: 10, acc: 85, mis: 0.02, loose: 0, aggr: 0.08, bluff: 0.08, resp: 0.04, ns: 500, live: 1 },
  { opp: 5, hands: 12, acc: 90, mis: 0, loose: 0, aggr: 0.08, bluff: 0.10, resp: 0.05, ns: 600, live: 0 }];
function cfgFor(level, task) {
  const b = LV[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  return Object.assign({}, b, { mis: b.mis * (1 - 0.5 * f), bluff: b.bluff * (1 + 0.5 * f) });
}
const STY = [{ n: 'subalansuotas stilius', l: 0, a: 0, b: 1 }, { n: 'atsargus stilius', l: -0.03, a: 0.04, b: 0.5 },
  { n: 'mėgsta sulyginti', l: 0.06, a: 0.02, b: 1 }, { n: 'agresyvus stilius', l: 0.02, a: -0.04, b: 2 }];
const NAMES = ['Rūta', 'Tomas', 'Eglė', 'Mantas', 'Giedrė'];
const ACT = { fold: 'Mesti', check: 'Tikrinti', call: 'Sulyginti', bet: 'Statyti', raise: 'Kelti' };
const STREET = ['Prieš flopą', 'Flopas', 'Ternas', 'Riveris'];
const START = 1000;
const PKEY = 'iq-pokeris-skydelis';

IQ.register({
  id: 'pokeris',
  name: 'Pokeris',
  cat: 'kortu',
  desc: 'Texas Hold\'em prieš kompiuterius: mokykis spręsti pagal tikimybes, o ne pagal nuojautą. Tik mokomieji taškai.',
  skill: 'Tikimybės ir sprendimai',
  rules: `<p><b>Jokių pinigų ir statymų – tik mokomieji taškai.</b> Taškai neturi jokios vertės, jų negalima nei pirkti, nei išmokėti. Užduotis vertina ne sėkmę, o tavo sprendimų kokybę.</p>
  <p><b>Eiga.</b> Kiekvienas gauna po 2 užverstas kortas. Dalintojo ženklas <b>D</b> kas dalį pasislenka per vieną žaidėją. Kairėje nuo dalintojo esantis žaidėjas įdeda mažąjį aklą statymą (5), kitas – didįjį (10); kai žaidžiama dviese, mažąjį deda dalintojas. Po to vyksta keturi statymų ratai: <b>prieš flopą</b>, <b>flopas</b> (atverčiamos 3 bendros kortos), <b>ternas</b> (4-oji) ir <b>riveris</b> (5-oji). Prieš flopą pirmas kalba žaidėjas po didžiojo aklo statymo (dviese – dalintojas), vėliau – pirmas likęs žaidėjas į kairę nuo dalintojo.</p>
  <p><b>Veiksmai:</b> <b>Mesti</b> – atsisakyti dalies; <b>Tikrinti</b> – praleisti, kai statymo nėra; <b>Sulyginti</b> – įdėti tiek, kiek didžiausias statymas; <b>Statyti</b> / <b>Kelti</b> – padidinti statymą. Statymai <b>fiksuoto limito</b>: prieš flopą ir flope statoma ir keliama po 10, terne ir riveryje – po 20; per ratą daugiausia 4 statymai (statymas ir 3 pakėlimai).</p>
  <p><b>Kai baigiasi taškai.</b> Visi pradeda su ${START} tšk. Jei taškų nepakanka sulyginti, gali sulyginti visais likusiais (visi taškai) – tada susidaro <b>šoniniai bankai</b>, kuriuos gali laimėti tik į juos įdėję žaidėjai. Pakelti galima tik pilnu dydžiu; jei tam nepakanka taškų, galima tik sulyginti. Praradęs visus taškus žaidėjas palieka stalą.</p>
  <p><b>Atidengimas.</b> Laimi geriausias 5 kortų derinys iš 7 (2 savo ir 5 bendrų). Deriniai nuo silpniausio: aukščiausia korta, pora, dvi poros, trys vienodos, gatvė (A-2-3-4-5 – žemiausia gatvė), spalva, pilnas namas, keturios vienodos, spalvota gatvė, karališkoji spalvota gatvė. Vienodus derinius lemia papildomos kortos; esant visiškai vienodiems deriniams bankas dalijamas po lygiai (nesidalijantis taškas – pirmam laimėtojui į kairę nuo dalintojo).</p>
  <p><b>Tikimybių skydelis</b> (įjungiamas mygtuku, nustatymas įsimenamas): <b>laimėjimo tikimybė</b> (equity) prieš tiek priešininkų, kiek dar žaidžia, laikant jų kortas atsitiktinėmis. Terne ir riveryje prieš 1–2 priešininkus ji skaičiuojama tiksliai perrenkant visus variantus, kitais atvejais – Monte Karlo metodu (≥ 4000 atsitiktinių išdalijimų, rodoma ± paklaida 95 % patikimumu). <b>Padedančios kortos</b> (outs) – nematytos kortos, kurios pagerina tavo derinį taip, kad tikimybė aplenkti visus priešininkus tampa ≥ 80 %. <b>Reikalinga tikimybė</b> = kiek sulyginti ÷ (bankas + tavo sulyginimas + kiek įdėtų dar nesulyginę žaidėjai).</p>
  <p><b>Patarimas:</b> jei tikimybė mažesnė už reikalingą – mesti; jei ji bent 10 procentinių punktų didesnė už lygią dalį (prie 4 žaidėjų lygi dalis – 25 %) – statyti ar kelti; kitaip – sulyginti arba tikrinti. Sprendimas laikomas teisingu, jei sutampa su patarimu arba tikimybė nuo ribos skiriasi mažiau nei 3 punktais. Tai mokomasis supaprastinimas: tikri žaidėjai kortų neturi atsitiktinai, todėl gyvenime reikia vertinti ir jų elgesį.</p>
  <p><b>Lygiai</b> (priešininkai · dalys · reikia teisingų sprendimų · skydelis prieš sprendimą): 1 lygis – 1 · 6 · 60 % · viskas ir patarimas; 2 lygis – 2 · 8 · 70 % · viskas ir patarimas; 3 lygis – 3 · 8 · 75 % · tikimybė, outs, banko šansai; 4 lygis – 3 · 10 · 80 % · tas pats; 5 lygis – 4 · 10 · 85 % · tik outs ir banko šansai; 6 lygis – 5 · 12 · 90 % · tik banko šansai. Po kiekvieno sprendimo parodomi visi skaičiai. Užduotis įveikta, jei pasieki reikiamą procentą ir neprarandi visų taškų. Aukštesnių lygių kompiuteriai daro mažiau klaidų, gerbia pakėlimus ir kartais blefuoja.</p>
  <p>Klaviatūra: <b>M</b> – mesti, <b>T</b> – tikrinti / sulyginti, <b>S</b> arba <b>K</b> – statyti / kelti, <b>Enter</b> – kita dalis, <b>P</b> – skydelis.</p>`,
  unit: '%',
  brain: { r: ['pfc', 'parietal'], a: 'plan', a2: 'gq',
    about: 'Pokeris čia – tikimybių ir sprendimų treniruoklis: kiekvieną kartą lygini savo laimėjimo tikimybę su tuo, kiek kainuoja tęsti. Mokaisi skaičiuoti padedančias kortas, banko šansus ir atskirti gerą sprendimą nuo laimingo atsitiktinumo. Jokių pinigų – tik mokomieji taškai.',
    how: 'Tikimybių vertinimas ir skaičių palyginimas tyrimuose siejamas su momenine skiltimi, o sprendimai pagal laukiamą naudą ir impulsų stabdymas – su prefrontaline žieve. Žaidimas nėra IQ testas ir intelekto nedidina – jis leidžia praktikuoti konkretų įgūdį.',
    tip: 'Pirmiausia palygink du skaičius: laimėjimo tikimybę ir reikalingą tikimybę. Flope padedančių kortų skaičių padaugink iš 4, terne – iš 2, ir gausi apytikrę tikimybę procentais.',
    similar: ['akis', 'durnius', 'didesne'],
    tiers: ['Su patarimais skydelyje priimi daugumą sprendimų pagal tikimybes – pagrindus jau supranti.',
      'Prie stalo su keliais priešininkais dažniausiai renkiesi pagal tikimybes – moki palyginti savo šansus su banko šansais.',
      'Be patarimo, tik iš skaičių, teisingai nusprendi daugumą situacijų – geras tikimybinis mąstymas.',
      'Pagal padedančias kortas ir banko šansus pats įvertini tikimybę ir retai klysti – stipraus mėgėjo lygis.',
      'Prie pilno stalo, matydamas tik banko šansus, mintyse įvertini laimėjimo tikimybę ir beveik neklysti – išskirtinis tikimybinis mąstymas.'] },
  icon: '<rect x="5" y="8" width="15" height="21" rx="3" transform="rotate(-10 12 18)"/><rect x="15" y="7" width="15" height="21" rx="3" transform="rotate(8 22 17)"/><circle cx="29" cy="30" r="7" fill="currentColor" fill-opacity=".2"/><circle cx="29" cy="30" r="3.5"/>',
  _eng: E, _cfg: cfgFor, _lv: LV,
  start(root, api) {
    return startGame(root, api);
  }
});

/* ---------- pagalbinės teksto funkcijos ---------- */
const pc = (x, d) => (x * 100).toFixed(d || 0).replace('.', ',') + '\u00a0%';
const kortu = n => (n % 10 === 1 && n % 100 !== 11) ? 'korta' : (n % 10 >= 2 && (n % 100 < 11 || n % 100 > 19)) ? 'kortos' : 'kortų';
const fmtN = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const oppTxt = k => k + ' ' + (k === 1 ? 'priešininką' : k < 10 ? 'priešininkus' : 'priešininkų');
function reason(r) {
  const e = pc(r.e, 1), n = pc(r.need, 1), f = pc(r.fair, 0), s = pc(r.strong, 0);
  switch (r.rec) {
    case 'fold': return 'Tavo laimėjimo tikimybė ' + e + ', o sulyginti reikia ' + n + ' banko – tikimybė per maža, ilguoju laikotarpiu sulyginimas nuostolingas.';
    case 'call': return 'Tavo laimėjimo tikimybė ' + e + ', o sulyginti reikia ' + n + ' banko – sulyginimas pelningas ilguoju laikotarpiu' + (r.canRaise ? ', bet kelti dar neverta (reikėtų bent ' + s + ').' : '.');
    case 'check': return 'Tavo laimėjimo tikimybė ' + e + ' nesiekia ' + s + ' (lygi dalis ' + f + ' + 10 punktų) – statyti neverta, tikrink nemokamai.';
    default: return 'Tavo laimėjimo tikimybė ' + e + ' – bent 10 punktų daugiau nei lygi dalis (' + f + ' prie ' + (r.k + 1) + ' žaidėjų). ' + (r.rec === 'bet' ? 'Statyk' : 'Kelk') + ': kai esi pranašesnis, verta didinti banką.';
  }
}

function startGame(root, api) {
  const { h } = IQ;
  IQ.css('pokeris', `
    .pok-wrap{width:100%;max-width:900px;display:flex;flex-direction:column;gap:10px}
    .pok-info{display:flex;gap:4px 14px;flex-wrap:wrap;justify-content:center;font-size:14px;text-align:center}
    .pok-free{font-size:12px;color:var(--muted);text-align:center;margin:0}
    .pok-opps{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:6px}
    .pok-seat{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:5px 6px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:12px;text-align:center;min-width:0}
    .pok-seat .nm{font-weight:700;font-size:14px;display:flex;gap:5px;align-items:center;justify-content:center}
    .pok-seat .sy{color:var(--muted);font-size:11px;line-height:1.1}
    .pok-seat .st{color:var(--muted)}
    .pok-seat .la{font-weight:600;min-height:1.3em;line-height:1.25}
    .pok-seat.turn{outline:3px solid var(--accent2);outline-offset:-1px}
    .pok-seat.fold{opacity:.55}
    .pok-seat.win{outline:3px solid var(--good);outline-offset:-1px}
    .pok-seat.out{opacity:.4}
    .pok-d{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--accent2);color:#1b1f2a;font-size:11px;font-weight:800;flex:none}
    .pok-cards{display:flex;gap:3px;justify-content:center;min-height:calc(var(--cw)*1.4)}
    .pok-felt{display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 6px}
    .pok-board{display:flex;gap:5px;justify-content:center;--cw:var(--cwb)}
    .pok-board .crd-slot{border-color:rgba(255,255,255,.35);background:rgba(255,255,255,.06)}
    .pok-pot{font-weight:700;font-size:15px;text-align:center}
    .pok-me{display:flex;gap:10px 14px;align-items:center;justify-content:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px;font-size:14px}
    .pok-me .pok-cards{--cw:var(--cwm)}
    .pok-me.turn{outline:3px solid var(--accent2);outline-offset:-1px}
    .pok-me.win{outline:3px solid var(--good);outline-offset:-1px}
    .pok-me .mi{display:flex;flex-direction:column;gap:2px;align-items:flex-start;min-width:0}
    .pok-me .hn{font-weight:700}
    .pok-msg{margin:0;text-align:center;font-weight:600;min-height:1.4em}
    .pok-acts .btn{min-width:96px}
    .pok-fb{margin:0;text-align:center;font-weight:600;min-height:1.4em;max-width:680px;align-self:center}
    .pok-fb.ok{color:var(--good)}.pok-fb.bad{color:var(--bad)}
    .pok-pan{font-size:14px;display:flex;flex-direction:column;gap:7px;padding:12px}
    .pok-pan p{margin:0}
    .pok-big{font-size:24px;font-weight:800}
    .pok-rec{border-left:4px solid var(--brand);padding-left:8px}
    .pok-r{color:#d4342a;color:light-dark(#c8231a,#ff7b6e)}
    .pok-res{font-weight:600;text-align:center;margin:0}
    .pok-rev{font-size:14px}
    .pok-rev h3{margin:0 0 6px;font-size:16px}
    .pok-rev ul{margin:4px 0 0;padding-left:18px}.pok-rev li{margin:3px 0}
    .pok-rev .okk{color:var(--good);font-weight:600}
    /* telefonas: stalas, tavo kortos ir veiksmų mygtukai telpa į vieną ekraną (iki 360×640) */
    @media(max-width:700px){
      .pok-wrap{gap:6px}
      .pok-info{font-size:12.5px;gap:0 10px;line-height:1.3}
      .pok-opps{grid-template-columns:repeat(auto-fit,minmax(60px,1fr));gap:4px}
      .pok-seat{padding:3px 2px;gap:0;font-size:11px;border-radius:10px}
      .pok-seat .nm{font-size:12px;gap:3px}
      .pok-seat .sy{display:none}
      .pok-seat .la{min-height:0;font-size:11px}
      .pok-d{width:16px;height:16px;font-size:10px}
      .pok-felt{padding:6px 4px;gap:4px}
      .pok-board{--cw:min(var(--cwb),46px)}
      .pok-pot{font-size:13.5px}
      .pok-me{padding:5px 8px;gap:4px 10px;font-size:13px}
      .pok-me .pok-cards{--cw:min(var(--cwm),44px)}
      .pok-msg,.pok-fb{font-size:13.5px;min-height:1.2em}
      .pok-acts{gap:6px}.pok-acts .btn{min-width:84px;min-height:44px;padding:8px 10px}
    }`);
  const cfg = cfgFor(api.level, api.task), N = cfg.opp + 1;
  const D = ms => (window.__pokFast ? 1 : ms);
  const st = E.table(['Tu'].concat(NAMES.slice(0, cfg.opp)), START, Math.floor(Math.random() * N));
  const s0 = Math.floor(Math.random() * 4), sty = [null].concat(Array.from({ length: cfg.opp }, (_, i) => STY[(s0 + i) % 4]));
  let panelOn = true; try { panelOn = localStorage.getItem(PKEY) !== '0'; } catch (e) { }
  let handNo = 0, busy = false, phase = 'intro', an = null, lastAn = null, fbTxt = '', fbCls = '', resTxt = '';
  const dec = [];

  const wrap = h('div', { class: 'pok-wrap' });
  const info = h('div', { class: 'pok-info' });
  const opps = h('div', { class: 'pok-opps' });
  const boardEl = h('div', { class: 'pok-board' }), potEl = h('div', { class: 'pok-pot' });
  const felt = h('div', { class: 'felt pok-felt' }, boardEl, potEl);
  const meEl = h('div', { class: 'pok-me' });
  const msg = h('p', { class: 'pok-msg', 'aria-live': 'polite' });
  const bF = h('button', { class: 'btn alt', onclick: () => human('fold') }, 'Mesti');
  const bC = h('button', { class: 'btn', onclick: () => human('cc') }, 'Tikrinti');
  const bR = h('button', { class: 'btn acc', onclick: () => human('br') }, 'Statyti');
  const bN = h('button', { class: 'btn', onclick: () => nextHand() }, 'Pradėti');
  const fb = h('p', { class: 'pok-fb' });
  const bP = h('button', { class: 'btn alt pok-tg', onclick: () => { panelOn = !panelOn; try { localStorage.setItem(PKEY, panelOn ? '1' : '0'); } catch (e) { } renderPanel(); } });
  const pan = h('div', { class: 'panel pok-pan', 'aria-live': 'polite' });
  const rev = h('div', { class: 'panel pok-rev', style: { display: 'none' } });
  wrap.append(info, opps, felt, meEl, msg, h('div', { class: 'row pok-acts' }, bF, bC, bR, bN), fb, h('div', { class: 'row' }, bP), pan, rev,
    h('p', { class: 'pok-free' }, 'Jokių pinigų ir statymų – tik mokomieji taškai be jokios vertės.'));
  root.append(wrap);

  const cardsTxt = cs => cs.map(c => { const o = E.obj(c); return h('span', { class: C.isRed(o) ? 'pok-r' : '' }, C.label(o)); })
    .reduce((a, x, i) => (i ? a.concat([' ', x]) : [x]), []);
  const say = t => { msg.textContent = t; };
  function sizes() {
    const W = Math.min(root.clientWidth || 360, 900);
    wrap.style.setProperty('--cwb', Math.round(Math.max(40, Math.min(64, (W - 44) / 5.4))) + 'px');
    wrap.style.setProperty('--cwm', Math.round(Math.max(46, Math.min(66, W * 0.15))) + 'px');
    opps.style.setProperty('--cw', (W < 420 ? 22 : 28) + 'px');
  }
  const pct = () => dec.length ? Math.round(dec.filter(d => d.good).length / dec.length * 100) : 100;
  function seat(i) {
    const p = st.P[i], res = st.over && st.result, showC = i === 0 || (res && res.show && E.inHand(p));
    const cards = h('div', { class: 'pok-cards' });
    if (!p.out && p.hole.length) {
      if (showC) p.hole.forEach(c => cards.append(C.el(E.obj(c))));
      else if (!p.folded) cards.append(C.el(null, { up: false }), C.el(null, { up: false }));
    }
    const g = res ? res.gain[i] : 0, won = res && g > 0;
    const best = res && res.show && E.inHand(p) && p.best ? E.handName(p.best) : '';
    const la = p.out ? 'Paliko stalą' : won ? 'Laimi +' + (g + p.total) + (best ? ' · ' + best : '') : best || p.last || (p.bet ? 'Statymas ' + p.bet : '');
    const cls = (phase === 'play' && !st.over && st.toAct === i ? ' turn' : '') + (p.folded && !p.out ? ' fold' : '') + (won ? ' win' : '') + (p.out ? ' out' : '');
    return { p, cards, la, cls, d: phase !== 'intro' && st.btn === i ? h('span', { class: 'pok-d', title: 'Dalintojas' }, 'D') : null };
  }
  function render() {
    sizes();
    const n = dec.length, g = dec.filter(d => d.good).length;
    info.innerHTML = '';
    info.append(h('span', null, 'Dalis ', h('b', null, Math.max(1, handNo) + '/' + cfg.hands)),
      h('span', null, 'Teisingi sprendimai ', h('b', null, n ? g + '/' + n + ' (' + pct() + ' %)' : '—'), ' · tikslas ≥ ' + cfg.acc + ' %'),
      h('span', null, 'Tavo taškai ', h('b', null, String(st.P[0].stack))));
    opps.innerHTML = '';
    for (let i = 1; i < N; i++) {
      const s = seat(i);
      opps.append(h('div', { class: 'pok-seat' + s.cls }, h('span', { class: 'nm' }, s.p.nm, s.d), h('span', { class: 'sy' }, sty[i].n), s.cards,
        h('span', { class: 'st' }, s.p.stack + ' tšk.' + (s.p.bet && !st.over ? ' · statė ' + s.p.bet : '')), h('span', { class: 'la' }, s.la)));
    }
    boardEl.innerHTML = '';
    for (let k = 0; k < 5; k++) boardEl.append(st.board[k] != null ? C.el(E.obj(st.board[k])) : C.slot(''));
    const pt = E.pot(st);
    potEl.textContent = phase === 'intro' ? 'Pradžioje visi turi po ' + START + ' tšk. · akli statymai 5 ir 10' :
      st.over ? 'Dalis baigta · bankas buvo ' + st.result.pots.reduce((a, x) => a + x.amount, 0) + ' tšk.' :
      STREET[st.street] + ' · bankas ' + pt + ' tšk.' + (st.cur ? ' · didžiausias statymas ' + st.cur : '');
    const m = seat(0), me = st.P[0];
    meEl.className = 'pok-me' + m.cls.replace(' fold', '');
    meEl.innerHTML = '';
    const hn = me.hole.length && st.board.length >= 3 ? 'Tavo derinys: ' + E.handName(E.score(me.hole.concat(st.board))) : me.hole.length ? 'Tavo kortos' : 'Tu';
    meEl.append(m.cards, h('div', { class: 'mi' }, h('span', { class: 'hn' }, hn, ' ', m.d), h('span', null, me.stack + ' tšk.' + (me.bet && !st.over ? ' · statei ' + me.bet : '')),
      h('span', { class: 'note' }, me.folded && !st.over ? 'Tu metei kortas' : m.la)));
    // mygtukai
    const my = phase === 'play' && !busy && !st.over && st.toAct === 0;
    const L = my ? E.legal(st) : [], f = t => L.find(a => a.t === t);
    const cc = f('check') || f('call'), br = f('bet') || f('raise');
    for (const b of [bF, bC, bR]) b.style.display = phase === 'play' && !st.over ? '' : 'none';
    bF.disabled = !f('fold');
    bC.disabled = !cc; bC.textContent = cc && cc.t === 'call' ? 'Sulyginti ' + cc.x + (cc.x >= me.stack ? ' (visi)' : '') : (!my && st.cur > me.bet ? 'Sulyginti' : 'Tikrinti');
    bR.disabled = !br; bR.textContent = br ? (br.t === 'bet' ? 'Statyti ' + br.x : 'Kelti iki ' + br.to) : (st.cur ? 'Kelti' : 'Statyti');
    bN.style.display = phase === 'intro' || phase === 'between' ? '' : 'none';
    bN.textContent = phase === 'intro' ? 'Pradėti' : 'Kita dalis';
    wrap.dataset.turn = my ? '1' : phase === 'intro' || phase === 'between' ? 'n' : phase === 'end' ? 'e' : '';
    fb.textContent = fbTxt; fb.className = 'pok-fb ' + fbCls;
    api.status('Dalis ' + Math.max(1, handNo) + '/' + cfg.hands + ' · ' + me.stack + ' tšk. · teisingi ' + (n ? pct() + ' %' : '—'));
    renderPanel();
  }
  function groupOuts(o) {
    const by = {};
    for (const x of o.list) (by[x.cat] = by[x.cat] || []).push(x.c);
    return Object.keys(by).sort((a, b) => b - a).map(k => [h('i', null, E.CATS[k] + ': ')].concat(cardsTxt(by[k])))
      .reduce((a, x, i) => (i ? a.concat(['; '], x) : x), []);
  }
  function renderPanel() {
    bP.textContent = 'Tikimybių skydelis: ' + (panelOn ? 'įjungtas' : 'išjungtas');
    bP.setAttribute('aria-pressed', panelOn ? 'true' : 'false');
    pan.style.display = panelOn ? '' : 'none';
    if (!panelOn) return;
    pan.innerHTML = '';
    const live = an && !an.decided && phase === 'play' && !st.over && st.toAct === 0;
    const a = live ? an : lastAn;
    if (!a) { pan.append(h('p', { class: 'note' }, phase === 'intro' ? 'Kai ateis tavo eilė, čia matysi laimėjimo tikimybę, padedančias kortas, banko šansus ir patarimą.' : 'Skydelis atsinaujins, kai ateis tavo eilė.')); return; }
    const lv = live ? cfg.live : 3, x = a.x;
    pan.append(h('p', null, h('b', null, (live ? 'Dabar · ' : 'Tavo paskutinis sprendimas · ') + STREET[a.street])));
    if (lv >= 2) {
      const r = a.job.res();
      pan.append(h('p', null, 'Laimėjimo tikimybė: ', h('span', { class: 'pok-big' }, !r.n ? '…' : pc(r.e, 1)), r.exact ? '' : ' ± ' + pc(r.pm, 1)),
        h('p', { class: 'note' }, 'Laimi ' + pc(r.win, 1) + ', lygiosios (tavo dalis) ' + pc(r.tie, 1) + ' · prieš ' + oppTxt(x.k) + ' su atsitiktinėmis kortomis · ' +
          (r.exact ? 'tikslus perrinkimas: ' + fmtN(r.n) + ' variantų' : 'Monte Karlo: ' + fmtN(r.n) + ' iš ' + fmtN(a.job.target) + ' atsitiktinių išdalijimų, ± – 95 % patikimumo paklaida') + (a.job.done ? '' : ' – skaičiuojama…')));
    } else pan.append(h('p', { class: 'note' }, 'Laimėjimo tikimybė šiame lygyje parodoma po tavo sprendimo – įvertink ją pats.'));
    if (a.outs) {
      if (lv >= 1) {
        const o = a.outs;
        if (o.ahead) pan.append(h('p', null, 'Tavo derinys jau dabar greičiausiai stipriausias – aplenktų visus atsitiktinius priešininkus su ≥ 80 % tikimybe.'));
        else if (!o.n) pan.append(h('p', null, 'Nėra kortų, kurios vienos tave padarytų greičiausiai stipriausiu (≥ 80 %).'));
        else pan.append(h('p', null, h('b', null, 'Tau padeda ' + o.n + ' ' + kortu(o.n) + ': '), ...groupOuts(o)),
          h('p', null, 'Tikimybė gauti kitoje kortoje: ' + pc(o.next, 1) + (a.street === 1 ? ', iki riverio: ' + pc(o.river, 1) + ' (apytiksliai ' + o.n + ' × 4 = ' + o.n * 4 + ' %)' : ' (apytiksliai ' + o.n + ' × 2 = ' + o.n * 2 + ' %)') + '.'));
      } else pan.append(h('p', { class: 'note' }, 'Padedančios kortos parodomos po tavo sprendimo.'));
    }
    if (x.toCall > 0) {
      const need = x.toCall / (x.pot + x.toCall + x.pending);
      pan.append(h('p', null, 'Banko šansai: sulyginti ' + x.toCall + ', bankas ' + x.pot + (x.pending ? ' (+' + x.pending + ', jei likę žaidėjai sulygins)' : '') + ' → reikia bent ', h('b', null, pc(need, 1)), ' laimėjimo tikimybės.'));
    } else pan.append(h('p', null, 'Statymo nėra – gali tikrinti nemokamai.'));
    pan.append(h('p', { class: 'note' }, 'Lygi dalis prie ' + (x.k + 1) + ' žaidėjų – ' + pc(1 / (x.k + 1), 0) + '; statyti ar kelti verta nuo ' + pc(Math.min(0.9, 1 / (x.k + 1) + 0.1), 0) + '.'));
    if (lv >= 3) {
      if (a.res) pan.append(h('p', { class: 'pok-rec' }, h('b', null, 'Patarimas: ' + ACT[a.res.rec] + '. '), reason(a.res)));
      else pan.append(h('p', { class: 'pok-rec note' }, 'Patarimas – kai baigsis skaičiavimas…'));
    } else pan.append(h('p', { class: 'pok-rec note' }, 'Patarimas parodomas po tavo sprendimo.'));
    if (a.decided) pan.append(h('p', { class: a.decided.good ? 'okk' : '' }, 'Tu pasirinkai: ' + ACT[a.decided.choice] + (a.decided.good ? ' ✓' : ' ✗')));
  }
  function humanTurn() {
    const me = st.P[0], x = E.ctx(st, 0), board = st.board.slice();
    an = { street: st.street, hole: me.hole.slice(), board, x, job: E.job(me.hole, board, x.k, 4000), outs: null, res: null, decided: null };
    if (board.length === 3 || board.length === 4) an.outs = E.outs(me.hole, board, x.k);
    render(); pump(an);
  }
  function fin(a) { if (a.res) return; if (!a.job.done) a.job.step(1e9); a.eq = a.job.res(); a.res = E.advise(a.eq.e, a.x); }
  function pump(a) {
    if (a !== an || api.ended || a.res) return;
    a.job.step(window.__pokFast ? 1e9 : 12);
    if (a.job.done) fin(a);
    if (window.__pokFast) window.__pokAn = a; // tik automatiniams testams
    renderPanel();
    if (!a.job.done) api.after(0, () => pump(a));
  }
  function human(kind) {
    if (busy || phase !== 'play' || st.over || st.toAct !== 0 || api.ended || !an) return;
    const L = E.legal(st), f = t => L.find(a => a.t === t);
    const a = kind === 'fold' ? f('fold') : kind === 'cc' ? f('check') || f('call') : f('bet') || f('raise');
    if (!a) return;
    fin(an);
    const r = an.res, good = r.ok.has(a.t);
    const d = { hand: handNo, street: st.street, hole: an.hole, board: an.board, r, choice: a.t, good };
    dec.push(d); an.decided = d; lastAn = an;
    fbTxt = STREET[st.street] + ': ' + (good ? '✓ ' + ACT[a.t] + (r.rec === a.t ? ' – atitinka tikimybes. ' : ' – ribinis atvejis, priimtina (patarimas: ' + ACT[r.rec] + '). ') + reason(r)
      : '✗ Patarimas buvo: ' + ACT[r.rec] + '. ' + reason(r));
    fbCls = good ? 'ok' : 'bad';
    act(a);
  }
  function act(a) {
    const i = st.toAct, s0 = st.street;
    E.act(st, a);
    let t = (i === 0 ? 'Tu' : st.P[i].nm) + ': ' + st.lastTxt.toLowerCase();
    if (!st.over && st.street !== s0) t += ' · ' + STREET[st.street] + ' atverstas';
    say(t);
    step();
  }
  function step() {
    if (api.ended) return;
    if (st.over) return handOver();
    if (st.toAct === 0) { busy = false; humanTurn(); return; }
    busy = true; render();
    const i = st.toAct, away = st.P[0].folded || st.P[0].allin;
    api.after(D(away ? 320 : 700), () => {
      if (api.ended || !root.isConnected) return;
      busy = false; act(E.aiAct(st, cfg, sty[i]));
    });
  }
  function nextHand() {
    if (api.ended || (phase !== 'intro' && phase !== 'between')) return;
    if (!E.startHand(st)) return finish();
    handNo++; phase = 'play'; an = null; resTxt = ''; rev.style.display = 'none';
    fbTxt = ''; fbCls = '';
    say('Dalis ' + handNo + ': dalintojas – ' + (st.btn === 0 ? 'tu' : st.P[st.btn].nm) + '. Akli statymai: ' + (st.sbP === 0 ? 'tu' : st.P[st.sbP].nm) + ' 5, ' + (st.bbP === 0 ? 'tu' : st.P[st.bbP].nm) + ' 10.');
    step();
  }
  const who = i => i === 0 ? 'tu' : st.P[i].nm;
  function handOver() {
    phase = 'between'; busy = false;
    const r = st.result, parts = [];
    if (!r.show) { const w = r.pots[0].winners[0]; parts.push((w === 0 ? 'Tu laimi ' : st.P[w].nm + ' laimi ') + r.pots[0].amount + ' tšk. – kiti metė kortas.'); }
    else r.pots.forEach((p, k) => {
      const nm = p.winners.map(who).join(' ir '), hn = E.handName(st.P[p.winners[0]].best);
      const lab = r.pots.length > 1 ? (k ? 'Šoninis bankas ' : 'Pagrindinis bankas ') : 'Bankas ';
      if (p.elig.length === 1) parts.push(lab + p.amount + ' tšk. grąžinamas – ' + nm + ' (niekas nesulygino).');
      else parts.push(lab + p.amount + ' tšk.: ' + (p.winners.length > 1 ? 'pasidalija ' + nm : 'laimi ' + nm) + ' – ' + hn + '.');
    });
    const g = r.gain[0];
    say(parts.join(' ') + ' Tavo rezultatas: ' + (g > 0 ? '+' : '') + g + ' tšk.');
    const mine = dec.filter(d => d.hand === handNo), bad = mine.filter(d => !d.good);
    showReview('Klaidų apžvalga · dalis ' + handNo, mine.length ? (bad.length ? bad : null) : [], mine.length);
    render();
    const left = st.P.slice(1).filter(p => !p.out).length;
    if (st.P[0].out || handNo >= cfg.hands || !left) api.after(D(900), finish);
  }
  function decLine(d) {
    const r = d.r, li = h('li', null, h('b', null, STREET[d.street] + ': '), ...cardsTxt(d.hole), d.board.length ? ' | ' : '', ...cardsTxt(d.board),
      ' – tu: ' + ACT[d.choice] + ', patarimas: ' + ACT[r.rec] + '. Tikimybė ' + pc(r.e, 1) + (r.toCall ? ', sulyginti reikėjo ' + pc(r.need, 1) : '') +
      (['bet', 'raise'].includes(r.rec) || ['bet', 'raise'].includes(d.choice) ? ', statyti ar kelti verta nuo ' + pc(r.strong, 0) : '') + '.');
    return li;
  }
  function showReview(title, list, n) {
    rev.innerHTML = ''; rev.style.display = '';
    rev.append(h('h3', null, title));
    if (!n) rev.append(h('p', { class: 'note' }, 'Šioje dalyje sprendimų priimti nereikėjo.'));
    else if (!list) rev.append(h('p', { class: 'okk' }, 'Klaidų nebuvo – visi ' + n + ' sprendimai atitiko tikimybes.'));
    else rev.append(h('p', null, 'Prieš tikimybes: ' + list.length + ' iš ' + n + '.'), h('ul', null, ...list.map(decLine)));
  }
  function finish() {
    if (api.ended || phase === 'end') return;
    phase = 'end'; busy = false;
    const n = dec.length, g = dec.filter(d => d.good).length, p = pct(), me = st.P[0];
    const bad = dec.filter(d => !d.good);
    rev.innerHTML = ''; rev.style.display = '';
    rev.append(h('h3', null, 'Klaidų apžvalga · visa partija'),
      h('p', null, 'Teisingi sprendimai: ' + g + '/' + n + ' (' + p + ' %), reikėjo ' + cfg.acc + ' %. Taškai: ' + me.stack + ' (pradžioje ' + START + ').'));
    if (bad.length) {
      const by = {}; bad.forEach(d => { const k = d.choice + '>' + d.r.rec; by[k] = (by[k] || 0) + 1; });
      const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0][0].split('>');
      rev.append(h('p', { class: 'note' }, 'Dažniausia klaida: rinkaisi „' + ACT[top[0]] + '“, nors patarimas buvo „' + ACT[top[1]] + '“ (' + by[top.join('>')] + ' k.).'), h('ul', null, ...bad.map(d => { const li = decLine(d); li.prepend('Dalis ' + d.hand + ' · '); return li; })));
    } else if (n) rev.append(h('p', { class: 'okk' }, 'Nė vienos klaidos – visi sprendimai atitiko tikimybes.'));
    render();
    const txt = 'Teisingi sprendimai: ' + g + '/' + n + ' (' + p + ' %), reikėjo ' + cfg.acc + ' %. Taškai: ' + me.stack + '.';
    if (me.out || me.stack <= 0) api.lose('Praradai visus taškus. ' + txt);
    else if (p >= cfg.acc) api.win(txt, p);
    else api.lose(txt + ' Klaidų apžvalgą rasi po stalu.');
  }
  api.key(e => {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'enter' || (k === ' ' && wrap.dataset.turn === 'n')) { if (wrap.dataset.turn === 'n') { e.preventDefault(); nextHand(); } return; }
    if (k === 'm') human('fold'); else if (k === 't' || k === 'c') human('cc'); else if (k === 's' || k === 'k' || k === 'r') human('br');
    else if (k === 'p') bP.click();
  });
  const LIVE = ['tik banko šansai', 'padedančios kortos ir banko šansai', 'tikimybė, padedančios kortos ir banko šansai', 'viskas ir patarimas'];
  fbTxt = 'Tikslas: ≥ ' + cfg.acc + ' % sprendimų pagal tikimybes per ' + cfg.hands + (cfg.hands % 10 === 1 && cfg.hands % 100 !== 11 ? ' dalį' : cfg.hands % 10 >= 2 && (cfg.hands % 100 < 11 || cfg.hands % 100 > 19) ? ' dalis' : ' dalių') + ' ir neprarasti visų taškų. Priešininkų: ' + cfg.opp + '. Ką skydelis rodo prieš sprendimą: ' + LIVE[cfg.live] + '.';
  say('Fiksuoto limito Texas Hold\'em. Jokių pinigų – tik mokomieji taškai.');
  const onR = () => { if (root.isConnected) render(); };
  window.addEventListener('resize', onR);
  render();
  return () => window.removeEventListener('resize', onR);
}
})();
