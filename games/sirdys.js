/* Širdys (Hearts) — 4 žaidėjai, 52 kortos, perdavimas, pikų dama 13 taškų, „mėnulio šūvis“. */
(function(){
'use strict';
const C = IQ.cards;

/* ---------- variklis ---------- */
const E = (() => {
  const pts = c => c.s === 1 ? 1 : (c.s === 0 && c.r === 12 ? 13 : 0);
  const isQS = c => c.s === 0 && c.r === 12;
  const is2C = c => c.s === 3 && c.r === 2;
  const DIR = [1, 3, 2, 0]; // kairėn, dešinėn, priešais, neperduodama
  function deal(rnd) {
    const d = C.shuffle(C.deck(2), rnd || Math.random);
    return { hands: [0, 1, 2, 3].map(i => d.slice(i * 13, i * 13 + 13)), trick: [], turn: -1, taken: [0, 0, 0, 0], tricks: [0, 0, 0, 0],
      broken: false, n: 0, played: [], voids: [0, 1, 2, 3].map(() => [0, 0, 0, 0]), passed: [[], [], [], []], over: false, score: null, last: null };
  }
  // perdavimas: sel[p] — 3 kortos; dir — 1/2/3
  function doPass(st, sel, dir) {
    if (dir) {
      for (let p = 0; p < 4; p++) for (const c of sel[p]) st.hands[p].splice(st.hands[p].findIndex(x => x.id === c.id), 1);
      for (let p = 0; p < 4; p++) { st.hands[(p + dir) % 4].push(...sel[p]); st.passed[p] = sel[p].slice(); st.passTo = dir; }
    }
    startPlay(st);
  }
  function startPlay(st) { st.turn = st.hands.findIndex(h => h.some(is2C)); st.leader = st.turn; }
  function legal(st) {
    const h = st.hands[st.turn];
    if (!st.trick.length) {
      if (st.n === 0) return h.filter(is2C);
      const nh = h.filter(c => c.s !== 1);
      return st.broken || !nh.length ? h.slice() : nh;
    }
    const ls = st.trick[0].c.s, f = h.filter(c => c.s === ls);
    if (f.length) return f;
    if (st.n === 0) { const np = h.filter(c => !pts(c)); if (np.length) return np; }
    return h.slice();
  }
  function winner(tr) { const ls = tr[0].c.s; let w = tr[0]; for (const x of tr) if (x.c.s === ls && x.c.r > w.c.r) w = x; return w; }
  function play(st, c) {
    const p = st.turn, h = st.hands[p], i = h.findIndex(x => x.id === c.id);
    if (i < 0) throw new Error('nėra rankoje');
    h.splice(i, 1);
    if (st.trick.length && c.s !== st.trick[0].c.s) st.voids[p][st.trick[0].c.s] = 1;
    if (c.s === 1) st.broken = true;
    st.trick.push({ p, c }); st.played.push(c);
    if (st.trick.length === 4) {
      const w = winner(st.trick).p, s = st.trick.reduce((a, x) => a + pts(x.c), 0);
      st.taken[w] += s; st.tricks[w]++; st.last = { trick: st.trick, w, s };
      st.trick = []; st.n++; st.turn = w;
      if (st.n === 13) {
        st.over = true; const m = st.taken.indexOf(26);
        st.moon = m; st.score = m >= 0 ? st.taken.map((x, q) => q === m ? 0 : 26) : st.taken.slice();
      }
    } else st.turn = (p + 1) % 4;
    return st;
  }
  function clone(st) {
    return Object.assign({}, st, { hands: st.hands.map(h => h.slice()), trick: st.trick.slice(), taken: st.taken.slice(), tricks: st.tricks.slice(),
      played: st.played.slice(), voids: st.voids.map(v => v.slice()), passed: st.passed.map(v => v.slice()) });
  }

  /* ---------- kompiuteris ---------- */
  function choosePass(hand, cfg) {
    if (cfg.pass === 0) return C.shuffle(hand.slice()).slice(0, 3);
    const cnt = [0, 0, 0, 0]; hand.forEach(c => cnt[c.s]++);
    const hasQ = hand.some(isQS), sp = cnt[0];
    const danger = c => {
      if (cfg.pass === 1) return c.r * 4 + (c.s === 0 || c.s === 1 ? 1 : 0);
      if (isQS(c)) return sp <= 4 ? 100 : 5;
      if (c.s === 0 && c.r > 12) return hasQ && sp > 4 ? 8 : 70 + c.r;
      if (c.s === 0) return c.r - 10;
      if (c.s === 1) return c.r >= 10 ? 30 + c.r : c.r - 4;
      return c.r + (cnt[c.s] <= 3 ? 22 - cnt[c.s] * 3 : 0) + (c.r >= 12 ? 8 : 0);
    };
    return hand.slice().sort((a, b) => danger(b) - danger(a)).slice(0, 3);
  }
  function heur(st, cfg) {
    const p = st.turn, h = st.hands[p], L = legal(st);
    if (L.length === 1) return L[0];
    if (cfg.rand && Math.random() < cfg.rand) return L[Math.floor(Math.random() * L.length)];
    const byR = (a, b) => a.r - b.r, max = a => a.reduce((x, y) => y.r > x.r ? y : x), min = a => a.reduce((x, y) => y.r < x.r ? y : x);
    const qsOut = st.played.some(isQS), holdQ = h.some(isQS);
    if (!st.trick.length) {
      if (!cfg.smart) return min(L);
      let best = null, bs = 1e9;
      for (const c of L) {
        const outs = []; for (let r = 2; r <= 14; r++) if (!st.played.some(x => x.s === c.s && x.r === r) && !h.some(x => x.s === c.s && x.r === r)) outs.push(r);
        let s = c.r;
        if (!outs.length) s += 30;
        else if (c.r < outs[0]) s -= 6;
        if (c.s === 0) { if (holdQ) s += c.r >= 12 ? 40 : 6; else if (!qsOut) s += c.r > 12 ? 40 : -5; }
        if (c.s === 1) s += 6;
        if (cfg.count) for (let q = 0; q < 4; q++) if (q !== p && st.voids[q][c.s] && outs.length) s += 7;
        if (s < bs) { bs = s; best = c; }
      }
      return best;
    }
    const ls = st.trick[0].c.s, w = st.trick.filter(x => x.c.s === ls).reduce((a, x) => x.c.r > a.r ? x.c : a, st.trick[0].c);
    const ptsIn = st.trick.reduce((a, x) => a + pts(x.c), 0), last = st.trick.length === 3;
    if (L[0].s === ls) {
      const q = L.find(isQS);
      if (q && w.r > 12) return q;
      const nq = L.filter(c => !isQS(c));
      if (cfg.smart && last && ptsIn === 0 && nq.length && !(ls === 0 && !qsOut && holdQ)) return max(nq);
      const under = L.filter(c => c.r < w.r);
      if (under.length) { const u = under.filter(c => !isQS(c)); return max(u.length ? u : under); }
      if (last) return max(nq.length ? nq : L);
      if (cfg.smart && ls === 0 && !qsOut) { const lo = nq.filter(c => c.r < 12); if (lo.length) return max(lo); }
      return min(nq.length ? nq : L);
    }
    const q = L.find(isQS); if (q) return q;
    if (!qsOut) { const ak = L.filter(c => c.s === 0 && c.r > 12); if (ak.length) return max(ak); }
    const hs = L.filter(c => c.s === 1); if (hs.length) return max(hs);
    if (!cfg.smart) return max(L);
    const cnt = [0, 0, 0, 0]; h.forEach(c => cnt[c.s]++);
    return L.slice().sort((a, b) => (b.r + (cnt[b.s] <= 2 ? 6 : 0)) - (a.r + (cnt[a.s] <= 2 ? 6 : 0)))[0];
  }
  // Monte Karlo: išdalinam nežinomas kortas pagal žinomus faktus ir sužaidžiam iki galo
  function sampleWorld(st, p) {
    const known = new Set(st.hands[p].map(c => c.id)); st.played.forEach(c => known.add(c.id));
    const fixed = [[], [], [], []];
    if (st.passTo) { const r = (p + st.passTo) % 4; for (const c of st.passed[p]) if (!known.has(c.id)) { fixed[r].push(c); known.add(c.id); } }
    const pool = []; for (let q = 0; q < 4; q++) if (q !== p) for (const c of st.hands[q]) if (!known.has(c.id)) pool.push(c);
    for (let tries = 0; tries < 30; tries++) {
      C.shuffle(pool); const hs = fixed.map(f => f.slice()); let ok = true;
      for (const c of pool) {
        const cand = []; for (let q = 0; q < 4; q++) if (q !== p && hs[q].length < st.hands[q].length && (tries > 25 || !st.voids[q][c.s])) cand.push(q);
        if (!cand.length) { ok = false; break; }
        hs[cand[Math.floor(Math.random() * cand.length)]].push(c);
      }
      if (ok) { const w = clone(st); for (let q = 0; q < 4; q++) if (q !== p) w.hands[q] = hs[q]; return w; }
    }
    return clone(st);
  }
  const PCFG = { smart: 1, count: 1 };
  function mc(st, cfg) {
    const p = st.turn, L = legal(st);
    if (L.length === 1) return L[0];
    const tot = new Map(L.map(c => [c.id, 0])), dl = Date.now() + (cfg.ms || 500);
    let k = 0;
    for (; k < cfg.mc && (k < 6 || Date.now() < dl); k++) {
      const w = sampleWorld(st, p);
      for (const c of L) {
        const s = play(clone(w), c);
        while (!s.over) play(s, heur(s, PCFG));
        const my = s.score[p], others = s.score.filter((x, q) => q !== p);
        tot.set(c.id, tot.get(c.id) + my - (cfg.rel ? Math.min(...others) * 0.3 : 0));
      }
    }
    let best = L[0]; for (const c of L) if (tot.get(c.id) < tot.get(best.id) - 1e-9) best = c;
    return best;
  }
  function ai(st, cfg) { return cfg.mc ? mc(st, cfg) : heur(st, cfg); }
  return { pts, isQS, DIR, deal, doPass, startPlay, legal, play, winner, clone, choosePass, heur, mc, ai };
})();

/* lygiai: IQ 90 atsitiktiniai ėjimai; 100 paprasta euristika; 110 gudrus perdavimas ir dama; 120 + skaičiuoja kortas ir tuščias rūšis;
   135 Monte Karlo (24–40 sužaidimų); 150 Monte Karlo (70–120) — tikslas 6 lygis: mažiausiai taškų ir ne daugiau kaip 4 */
const LV = [
  { rand: 1, rand9: 0.8, pass: 0 },
  { rand: 0.3, rand9: 0.12, pass: 1 },
  { rand: 0.15, rand9: 0.05, pass: 2, smart: 1 },
  { rand: 0.04, rand9: 0, pass: 2, smart: 1, count: 1 },
  { pass: 2, smart: 1, count: 1, mc: 24, mc9: 40, ms: 500 },
  { pass: 2, smart: 1, count: 1, mc: 70, mc9: 120, ms: 700, rel: 1, max: 4 }];
function cfgFor(level, task) {
  const b = LV[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  const c = Object.assign({}, b);
  if (b.rand != null) c.rand = b.rand + (b.rand9 - b.rand) * f;
  if (b.mc) c.mc = Math.round(b.mc + (b.mc9 - b.mc) * f);
  return c;
}
const NAMES = ['Tu', 'Vakarai', 'Šiaurė', 'Rytai'];
const DIRN = { 1: 'kairėn (Vakarams)', 3: 'dešinėn (Rytams)', 2: 'priešais (Šiaurei)' };

IQ.register({
  id: 'sirdys',
  name: 'Širdys',
  cat: 'kortu',
  desc: 'Venk širdžių ir pikų damos — laimi surinkęs mažiausiai taškų.',
  skill: 'Kortų skaičiavimas',
  rules: `<p>Žaidžia keturi: tu (apačioje), Vakarai, Šiaurė ir Rytai; ėjimas eina pagal laikrodžio rodyklę (tu → Vakarai → Šiaurė → Rytai). Kiekvienas gauna po 13 kortų iš 52 kortų kaladės.</p>
  <p><b>Perdavimas.</b> Prieš žaidimą kiekvienas perduoda 3 kortas: 1-oje, 5-oje, 9-oje užduotyje — kairėn, 2-oje, 6-oje, 10-oje — dešinėn, 3-ioje ir 7-oje — priešais, 4-oje ir 8-oje — neperduodama.</p>
  <p><b>Kirtimai.</b> Pirmą kirtimą pradeda turintis kryžių dvejetuką (2♣). Būtina dėti tos pačios rūšies kortą, kokia pradėta; jei jos neturi — dėk bet kurią. Kirtimą laimi aukščiausia pradėtos rūšies korta (kozirių nėra), jos savininkas pradeda kitą kirtimą. Pirmame kirtime negalima dėti širdžių ir pikų damos (nebent kitų kortų neturi). Širdimis pradėti negalima, kol jos „nesulaužytos“ (kol kas nors neatsikratė širdies; pikų dama jų nesulaužo), nebent turi tik širdis.</p>
  <p><b>Taškai.</b> Kiekviena širdis — 1 taškas, pikų dama (Q♠) — 13 taškų. Jei vienas žaidėjas surenka visus 26 taškus („nušauna mėnulį“), jis gauna 0, o visi kiti — po 26.</p>
  <p><b>Užduotis</b> — viena dalis (13 kirtimų): įveikta, jei tavo taškų <b>mažiausiai</b> (lygybė tinka); 6 lygyje dar ir ne daugiau kaip 4 taškai. Lygiai: 1 lygis — kompiuteriai žaidžia atsitiktinai; 2 lygis — paprastai; 3 lygis — gudriai perduoda ir saugosi damos; 4 lygis — skaičiuoja kortas ir įsimena, kas kokios rūšies neturi; 5 ir 6 lygiai — kiekvieną ėjimą tikrina daugybe galimų kortų išdėstymų. 1–3 lygiuose gali žiūrėti išėjusių kortų lentelę.</p>
  <p>Valdymas: spausk kortą (tinkamos paryškintos). Perduodant pažymėk 3 kortas ir spausk „Perduoti“.</p>`,
  unit: 'tšk.', lowerBetter: true,
  icon: '<path d="M20 33C9 25 6 19 6 14a7 7 0 0 1 14-2 7 7 0 0 1 14 2c0 5-3 11-14 19z"/>',
  _eng: E, _cfg: cfgFor,
  start(root, api) {
    const { h } = IQ;
    IQ.css('sirdys', `
      .sir-wrap{width:100%;max-width:760px;display:flex;flex-direction:column;gap:8px;align-items:center}
      .sir-felt{display:grid;grid-template-columns:minmax(58px,1fr) auto minmax(58px,1fr);grid-template-rows:auto auto;gap:6px;align-items:center;justify-items:center;padding:10px 6px;max-width:620px}
      .sir-seat{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:13px;text-align:center;line-height:1.25;border-radius:10px;padding:4px 6px}
      .sir-seat b{font-size:14px}
      .sir-seat.turn{outline:3px solid var(--accent2)}
      .sir-seat .pt{font-weight:700;color:var(--accent2)}
      .sir-n{grid-column:1/4;justify-self:center}
      .sir-mid{position:relative;width:calc(var(--cw)*2.9);height:calc(var(--cw)*3.6)}
      .sir-mid .crd{position:absolute;transition:transform .2s}
      .sir-mid .p0{left:calc(var(--cw)*.95);bottom:0}
      .sir-mid .p1{left:0;top:calc(var(--cw)*1.1)}
      .sir-mid .p2{left:calc(var(--cw)*.95);top:0}
      .sir-mid .p3{right:0;top:calc(var(--cw)*1.1)}
      .sir-msg{margin:0;font-weight:600;text-align:center;min-height:1.6em}
      .sir-hand{display:flex;justify-content:center;padding-top:10px;width:100%}
      .sir-hand .crd{transition:transform .12s}
      .sir-grid{display:grid;grid-template-columns:auto repeat(13,minmax(0,1fr));gap:2px;font-size:12px;width:min(100%,520px)}
      .sir-grid span{text-align:center;border-radius:4px;padding:2px 0;background:var(--card2)}
      .sir-grid span.out{opacity:.25;text-decoration:line-through}
      .sir-grid span.red{color:var(--bad)}`);
    const cfg = cfgFor(api.level, api.task), dir = E.DIR[api.task % 4];
    const st = E.deal();
    let phase = dir ? 'pass' : 'play', sel = [], recv = [], busy = false, showGrid = false;
    const wrap = h('div', { class: 'sir-wrap' });
    const seats = [0, 1, 2, 3].map(p => h('div', { class: 'sir-seat' + (p === 2 ? ' sir-n' : '') }));
    const mid = h('div', { class: 'sir-mid' });
    const felt = h('div', { class: 'felt sir-felt' }, seats[2], seats[1], mid, seats[3]);
    const msg = h('p', { class: 'sir-msg' });
    const hand = h('div', { class: 'sir-hand' });
    const bPass = h('button', { class: 'btn', onclick: doPassHuman }, 'Perduoti');
    const bGrid = h('button', { class: 'btn alt', onclick: () => { showGrid = !showGrid; render(); } }, 'Išėjusios kortos');
    const grid = h('div', { class: 'sir-grid' });
    const info = h('span', { class: 'note' });
    wrap.append(felt, msg, hand, h('div', { class: 'row' }, bPass, api.level <= 2 ? bGrid : null, info), grid);
    root.append(wrap);
    let cw = 50;
    function sizes() { const W = Math.min(root.clientWidth || 360, 760); cw = Math.round(Math.max(40, Math.min(62, W * 0.13))); wrap.style.setProperty('--cw', cw + 'px'); return W; }
    const sortH = cs => cs.slice().sort((a, b) => ([2, 3, 1, 0][a.s] - [2, 3, 1, 0][b.s]) || (a.r - b.r));
    function render() {
      const W = sizes();
      for (let p = 1; p < 4; p++) {
        const s = seats[p]; s.innerHTML = '';
        s.className = 'sir-seat' + (p === 2 ? ' sir-n' : '') + (phase === 'play' && st.turn === p && !st.over ? ' turn' : '');
        s.append(h('b', null, NAMES[p]), h('span', null, st.hands[p].length + ' kort.'), h('span', { class: 'pt' }, st.taken[p] + ' tšk.'));
      }
      mid.innerHTML = '';
      const tr = st.trick.length ? st.trick : (st.last && busy ? st.last.trick : []);
      for (const x of tr) mid.append(C.el(x.c, { cls: 'p' + x.p }));
      hand.innerHTML = '';
      const cards = sortH(st.hands[0]);
      const legal = phase === 'play' && st.turn === 0 && !busy && !st.over ? E.legal(st) : null;
      const vis = cards.length > 1 ? Math.min(cw * 1.05, (W - 10 - cw) / (cards.length - 1)) : cw;
      cards.forEach((c, i) => {
        let cls = '';
        if (phase === 'pass' && sel.some(x => x.id === c.id)) cls = 'sel';
        else if (legal && !legal.some(x => x.id === c.id)) cls = 'dim';
        if (recv.some(x => x.id === c.id) && phase === 'play' && st.n === 0) cls += ' hint';
        const e = C.el(c, { onclick: () => clickCard(c), cls });
        if (i) e.style.marginLeft = (vis - cw) + 'px';
        hand.append(e);
      });
      bPass.style.display = phase === 'pass' ? '' : 'none';
      bPass.disabled = sel.length !== 3;
      bPass.textContent = 'Perduoti ' + (DIRN[dir] || '');
      info.textContent = 'Tavo taškai: ' + st.taken[0] + (st.broken ? ' · širdys sulaužytos' : '');
      wrap.dataset.turn = (phase === 'pass' || (legal && legal.length)) ? '1' : '';
      grid.style.display = showGrid ? '' : 'none';
      if (showGrid) {
        grid.innerHTML = '';
        for (const s of [3, 2, 0, 1]) {
          grid.append(h('span', { class: C.isRed({ s }) ? 'red' : '' }, C.SUITS[s]));
          for (let r = 2; r <= 14; r++) grid.append(h('span', { class: (st.played.some(c => c.s === s && c.r === r) ? 'out' : '') + (st.hands[0].some(c => c.s === s && c.r === r) ? '' : '') }, C.RANKS[r]));
        }
      }
      api.status(phase === 'pass' ? 'Perdavimas' : st.over ? 'Dalis baigta' : (st.turn === 0 ? 'Tavo ėjimas' : NAMES[st.turn] + ' galvoja') + ' · kirtimas ' + Math.min(13, st.n + 1) + '/13');
    }
    function clickCard(c) {
      if (api.ended || busy) return;
      if (phase === 'pass') {
        const i = sel.findIndex(x => x.id === c.id);
        if (i >= 0) sel.splice(i, 1); else if (sel.length < 3) sel.push(c); else api.toast('Jau pažymėjai 3 kortas.');
        msg.textContent = 'Pažymėta ' + sel.length + '/3 kortų perdavimui ' + DIRN[dir] + '.';
        return render();
      }
      if (st.turn !== 0 || st.over) return;
      if (!E.legal(st).some(x => x.id === c.id)) {
        const ls = st.trick.length ? st.trick[0].c.s : -1;
        api.toast(st.n === 0 && !st.trick.length ? 'Pirmą kirtimą pradėk 2♣.' : ls >= 0 && st.hands[0].some(x => x.s === ls) ? 'Privalai dėti ' + C.SUIT_LT[ls] + ' kortą.' : ls < 0 ? 'Širdys dar nesulaužytos.' : 'Pirmame kirtime taškų dėti negalima.');
        return;
      }
      put(c);
    }
    function doPassHuman() {
      if (phase !== 'pass' || sel.length !== 3 || busy) return;
      const all = [sel.slice()];
      for (let p = 1; p < 4; p++) all.push(E.choosePass(st.hands[p], cfg));
      recv = all[(4 - dir) % 4].slice();
      E.doPass(st, all, dir);
      phase = 'play';
      msg.textContent = 'Gavai: ' + recv.map(C.label).join(' ') + ' (pažymėtos žaliai).';
      next();
    }
    function put(c) {
      const p = st.turn; E.play(st, c);
      if (p !== 0) msg.textContent = NAMES[p] + ': ' + C.label(c);
      if (!st.trick.length) {
        const L = st.last; busy = true;
        msg.textContent = (L.w === 0 ? 'Kirtimą paėmei tu' : 'Kirtimą paėmė ' + NAMES[L.w]) + (L.s ? ' (+' + L.s + ' tšk.)' : '') + '.';
        render();
        api.after(1100, () => { busy = false; next(); });
        return;
      }
      next();
    }
    function next() {
      if (api.ended) return;
      render();
      if (st.over) return finish();
      if (st.turn === 0) {
        if (!st.trick.length) msg.textContent = st.n === 0 ? 'Tu turi 2♣ — pradėk kirtimą.' : (msg.textContent + ' Tavo eilė pradėti.');
        return;
      }
      busy = true; render();
      api.after(520, () => { if (api.ended || !root.isConnected) return; busy = false; put(E.ai(st, cfg)); });
    }
    function finish() {
      render();
      const sc = st.score, my = sc[0], mn = Math.min(...sc);
      const txt = (st.moon >= 0 ? (st.moon === 0 ? 'Nušovei mėnulį! ' : NAMES[st.moon] + ' nušovė mėnulį! ') : '') + 'Taškai: ' + sc.map((x, p) => NAMES[p] + ' ' + x).join(', ') + '.';
      if (my <= mn && (!cfg.max || my <= cfg.max)) api.win(txt, my);
      else api.lose(txt + (my <= mn ? ' Reikėjo ne daugiau kaip ' + cfg.max + ' tšk.' : ' Tavo taškų ne mažiausiai.'));
    }
    if (phase === 'pass') msg.textContent = 'Pažymėk 3 kortas, kurias perduosi ' + DIRN[dir] + '.';
    else { E.startPlay(st); msg.textContent = 'Šioje dalyje kortos neperduodamos.'; }
    const onR = () => { if (root.isConnected) render(); };
    window.addEventListener('resize', onR);
    if (phase === 'play') { busy = true; render(); api.after(900, () => { busy = false; next(); }); } else render();
    return () => window.removeEventListener('resize', onR);
  }
});
})();
