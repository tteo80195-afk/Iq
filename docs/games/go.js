/* Go 9×9 — ploto (kinų) skaičiavimas, komi 6,5, pozicinė superko taisyklė; kompiuteris — MCTS su RAVE ir lengvomis atsitiktinėmis partijomis. */
(function(){
'use strict';
const E = (() => {
  const N = 9, W = N + 2, SZ = W * W, DIRS = [1, -1, W, -W], DIAG = [W + 1, W - 1, -W + 1, -W - 1], KOMI = 6.5;
  const PTS = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) PTS.push((r + 1) * W + c + 1);
  const rc = p => [((p / W) | 0) - 1, (p % W) - 1], pt = (r, c) => (r + 1) * W + c + 1;
  function init() { const b = new Uint8Array(SZ).fill(3); for (const p of PTS) b[p] = 0; return b; }
  const mark = new Int32Array(SZ); let gen = 1;
  const stk = new Int32Array(SZ);
  function hasLib(b, p) { // ar grupė, kuriai priklauso p, turi bent vieną kvėpavimą
    const c = b[p]; gen++; let n = 0; stk[n++] = p; mark[p] = gen;
    while (n) { const x = stk[--n]; for (let k = 0; k < 4; k++) { const q = x + DIRS[k], v = b[q]; if (v === 0) return true; if (v === c && mark[q] !== gen) { mark[q] = gen; stk[n++] = q; } } }
    return false;
  }
  function group(b, p) { // [akmenys, kvėpavimų aibė]
    const c = b[p], st = [p], seen = new Set([p]), libs = new Set();
    for (let i = 0; i < st.length; i++) for (const d of DIRS) { const q = st[i] + d; if (b[q] === 0) libs.add(q); else if (b[q] === c && !seen.has(q)) { seen.add(q); st.push(q); } }
    return [st, libs];
  }
  function remove(b, p) { const c = b[p]; let n = 0, k = 0; stk[k++] = p; b[p] = 0; n++;
    while (k) { const x = stk[--k]; for (const d of DIRS) { const q = x + d; if (b[q] === c) { b[q] = 0; stk[k++] = q; n++; } } } return n; }
  // s = {ko}; grąžina paimtų akmenų skaičių (>=0) arba -1, jei ėjimas negalimas (užimta, ko, savižudybė)
  function play(b, p, c, s) {
    if (b[p] !== 0 || p === s.ko) return -1;
    b[p] = c; const o = 3 - c; let cap = 0, capP = -1;
    for (let k = 0; k < 4; k++) { const q = p + DIRS[k]; if (b[q] === o && !hasLib(b, q)) { cap += remove(b, q); capP = q; } }
    if (!cap && !hasLib(b, p)) { b[p] = 0; return -1; }
    let ko = -1;
    if (cap === 1) { let e = 0, own = 0; for (const d of DIRS) { const v = b[p + d]; if (v === 0) e++; else if (v === c) own++; } if (e === 1 && !own) ko = capP; }
    s.ko = ko; return cap;
  }
  function isEye(b, p, c) {
    for (let k = 0; k < 4; k++) { const v = b[p + DIRS[k]]; if (v !== c && v !== 3) return false; }
    let bad = 0, edge = 0; for (let k = 0; k < 4; k++) { const v = b[p + DIAG[k]]; if (v === 3) edge = 1; else if (v === 3 - c) bad++; }
    return edge ? bad === 0 : bad < 2;
  }
  const key = b => { let s = ''; for (const p of PTS) s += b[p]; return s; };
  // tikras teisėtumas su pozicine superko: hist — buvusių padėčių aibė
  function legalReal(b, p, c, ko, hist) { const t = b.slice(), s = { ko }; if (play(t, p, c, s) < 0) return null; if (hist && hist.has(key(t))) return null; return { b: t, ko: s.ko }; }
  // ploto skaičiavimas su pažymėtais negyvais akmenimis
  function score(b, dead) {
    const t = b.slice(); if (dead) for (const p of dead) t[p] = 0;
    const own = new Int8Array(SZ); let B = 0, Wh = 0; const seen = new Uint8Array(SZ);
    for (const p of PTS) {
      if (t[p] === 1) { B++; own[p] = 1; } else if (t[p] === 2) { Wh++; own[p] = -1; }
      else if (!seen[p]) {
        const reg = [p]; seen[p] = 1; let bn = 0, wn = 0;
        for (let i = 0; i < reg.length; i++) for (const d of DIRS) { const q = reg[i] + d, v = t[q]; if (v === 0 && !seen[q]) { seen[q] = 1; reg.push(q); } else if (v === 1) bn = 1; else if (v === 2) wn = 1; }
        if (bn && !wn) { B += reg.length; reg.forEach(q => own[q] = 1); } else if (wn && !bn) { Wh += reg.length; reg.forEach(q => own[q] = -1); }
      }
    }
    return { B, W: Wh, own };
  }
  // greitas pabaigos skaičiavimas atsitiktinei partijai (visi tušti taškai — akys)
  function quick(b, own) {
    let s = 0;
    for (const p of PTS) { let v = b[p], o = 0;
      if (v === 1) o = 1; else if (v === 2) o = -1;
      else { let bn = 0, wn = 0; for (let k = 0; k < 4; k++) { const q = b[p + DIRS[k]]; if (q === 1) bn = 1; else if (q === 2) wn = 1; } o = bn && !wn ? 1 : wn && !bn ? -1 : 0; }
      s += o; if (own) own[p] += o; }
    return s;
  }
  function playout(b, c, s, seq, own) {
    let passes = 0;
    for (let mv = 0; mv < 160 && passes < 2; mv++) {
      const off = (Math.random() * 81) | 0; let done = false;
      for (let i = 0; i < 81; i++) { const p = PTS[(off + i) % 81];
        if (b[p] !== 0 || isEye(b, p, c)) continue;
        if (play(b, p, c, s) >= 0) { if (seq) seq.push(p, c); done = true; break; } }
      passes = done ? 0 : passes + 1; if (!done) s.ko = -1;
      c = 3 - c;
    }
    return quick(b, own);
  }
  function candidates(b, c, ko) { const out = []; for (const p of PTS) { if (b[p] !== 0 || isEye(b, p, c)) continue; const t = b.slice(); if (play(t, p, c, { ko }) >= 0) out.push(p); } return out; }
  // MCTS su RAVE. Grąžina { move, win } — move = -1 reiškia „praleisti“
  function search(b0, c0, ko0, hist, opt) {
    const t0 = Date.now(), K = 600;
    const root = { m: -1, c: 3 - c0, n: 0, w: 0, an: 0, aw: 0, ch: null };
    const expand = (nd, b, c, ko, isRoot) => { nd.ch = candidates(b, c, ko).filter(p => !isRoot || legalReal(b, p, c, ko, hist)).map(p => ({ m: p, c, n: 0, w: 0, an: 0, aw: 0, ch: null })); };
    expand(root, b0, c0, ko0, true);
    if (!root.ch.length) return { move: -1, win: 0.5, n: 0 };
    if (root.ch.length === 1) return { move: root.ch[0].m, win: 0.5, n: 0 };
    const first = new Uint8Array(SZ);
    let it = 0;
    for (; it < opt.n; it++) {
      if ((it & 63) === 0 && Date.now() - t0 > opt.ms) break;
      const b = b0.slice(), s = { ko: ko0 }; let c = c0, nd = root; const path = [root], seq = [];
      while (nd.ch && nd.ch.length) {
        let best = null, bv = -1;
        for (const ch of nd.ch) {
          let v;
          if (ch.n === 0 && ch.an === 0) v = 0.9 + Math.random() * 0.01;
          else { const beta = ch.an ? Math.sqrt(K / (3 * ch.n + K)) : 0, aq = ch.an ? ch.aw / ch.an : 0, q = ch.n ? ch.w / ch.n : aq;
            v = beta * aq + (1 - beta) * q + (ch.n ? 0.1 * Math.sqrt(Math.log(nd.n + 1) / ch.n) : 0); }
          if (v > bv) { bv = v; best = ch; }
        }
        if (play(b, best.m, c, s) < 0) { nd.ch.splice(nd.ch.indexOf(best), 1); if (!nd.ch.length) break; continue; }
        seq.push(best.m, c); nd = best; path.push(nd); c = 3 - c;
        if (nd.n === 0) break;
      }
      if (nd.n > 0 && !nd.ch) { expand(nd, b, c, s.ko, false); }
      const tl = seq.length;
      const sc = playout(b, c, s, seq, null) - KOMI;
      const bw = sc > 0 ? 1 : 0; // 1 — laimėjo juodieji
      // atgalinis atnaujinimas + AMAF (pirmas ėjimas į tašką po mazgo)
      first.fill(0);
      let j = seq.length - 2;
      for (let i = path.length - 1; i >= 0; i--) {
        const lim = 2 * i; // seq indeksas, nuo kurio ėjimai yra po mazgo path[i]
        while (j >= lim) { first[seq[j]] = seq[j + 1]; j -= 2; }
        const n = path[i]; n.n++; n.w += (n.c === 1 ? bw : 1 - bw);
        if (n.ch) for (const ch of n.ch) if (first[ch.m] === ch.c) { ch.an++; ch.aw += (ch.c === 1 ? bw : 1 - bw); }
      }
      void tl;
    }
    let best = null; for (const ch of root.ch) if (!best || ch.n > best.n) best = ch;
    return { move: best.m, win: best.n ? best.w / best.n : 0.5, n: it, root };
  }
  // savininkystės įvertis (negyvoms grupėms nustatyti)
  function ownership(b, c, ko, n) {
    const own = new Float64Array(SZ);
    for (let i = 0; i < n; i++) playout(b.slice(), c, { ko }, null, own);
    for (const p of PTS) own[p] /= n;
    return own;
  }
  function deadEstimate(b, c, ko, n = 400) {
    const own = ownership(b, c, ko, n), dead = new Set(), seen = new Set();
    for (const p of PTS) if (b[p] && !seen.has(p)) {
      const [st] = group(b, p); st.forEach(q => seen.add(q));
      const avg = st.reduce((a, q) => a + own[q], 0) / st.length;
      if (b[p] === 1 ? avg < -0.3 : avg > 0.3) st.forEach(q => dead.add(q));
    }
    return dead;
  }
  return { N, W, SZ, PTS, KOMI, rc, pt, init, play, isEye, hasLib, group, key, legalReal, score, quick, playout, candidates, search, ownership, deadEstimate };
})();

/* 6 lygiai: atsitiktinių partijų skaičius (stiprumas), laiko riba ir atsitiktinio ėjimo tikimybė. Užduotis 0..9: +40 % partijų, klaidos — iki pusės. */
const AI = [
  { n: 120, ms: 300, rnd: 0.3 }, { n: 400, ms: 400, rnd: 0.12 }, { n: 1200, ms: 500, rnd: 0.04 },
  { n: 3000, ms: 650, rnd: 0 }, { n: 6000, ms: 800, rnd: 0 }, { n: 12000, ms: 950, rnd: 0 }];
function aiCfg(level, task) {
  const a = AI[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  return { n: Math.round(a.n * (1 + 0.4 * f)), ms: a.ms, rnd: a.rnd * (1 - 0.5 * f) };
}

IQ.register({
  id: 'go',
  name: 'Go 9×9',
  cat: 'strategija',
  pvp: true,
  desc: 'Apsupk tuščią plotą ir priešininko akmenis mažoje 9×9 lentoje.',
  skill: 'Strateginis planavimas',
  rules: `<p>Juodieji ir baltieji paeiliui deda po akmenį ant linijų susikirtimų (pradeda juodieji). Linijomis besiliečiantys tos pačios spalvos akmenys sudaro grupę. Laisvi gretimi susikirtimai — grupės kvėpavimai. Jei paskutinį grupės kvėpavimą užimi, grupė nuimama nuo lentos. Savižudiškas ėjimas (tavo grupė liktų be kvėpavimų nieko nepaėmus) draudžiamas. Galioja <b>pozicinė superko</b> taisyklė: negalima ėjimu atkurti padėties, kuri lentoje jau buvo (tai apima ir paprastą „ko“).</p>
  <p>Ėjimą galima praleisti mygtuku „Praleisti“. Kai abu praleidžia vienas po kito, partija sustoja: bakstelėk grupes, kurios negali išgyventi, kad jas pažymėtum negyvomis (dar kartą bakstelėjus žymė nuimama), ir patvirtink. Skaičiuojama <b>ploto (kinų) būdu</b>: tavo akmenys lentoje + tušti plotai, kuriuos supa tik tavo akmenys; negyvi akmenys atitenka priešininkui. Baltieji gauna 6,5 taško kompensaciją (komi), todėl lygiųjų nebūna.</p>
  <p>Prieš kompiuterį žaidi juodaisiais. Po dviejų praleidimų kompiuteris pats pažymi, jo manymu, negyvas grupes. Jei žymes pakeiti ir kompiuteris nesutinka, partija tęsiama, kad ginčą išspręstumėte lentoje. Kompiuteris naudoja Monte Karlo medžio paiešką: IQ 90 lygyje jis kiekvienam ėjimui sužaidžia apie 120 atsitiktinių partijų ir dažnai klysta, IQ 150 — tiek, kiek spėja per maždaug sekundę (apie 10 000). Rezultatas — kiek taškų laimėjai.</p>
  <p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — juodieji ir baltieji eina paeiliui tame pačiame įrenginyje. Pabaigoje negyvas grupes žymite kartu, o rezultatą turi patvirtinti abu; pakeitus žymes patvirtinimai atšaukiami. Jei nesutariate — „Tęsti partiją“.</p>`,
  unit: 'tšk.',
  icon: '<rect x="5" y="5" width="30" height="30" rx="2"/><path d="M5 15h30M5 25h30M15 5v30M25 5v30"/><circle cx="15" cy="15" r="4.5" fill="currentColor"/><circle cx="25" cy="25" r="4.5" fill="currentColor"/><circle cx="25" cy="15" r="4.5" fill="var(--card)"/>',
  brain: { r: ['pfc', 'parietal'], a: 'plan', a2: 'gv',
    about: 'Go — sena Rytų Azijos strategijos žaidimų šeima, kurioje nėra figūrų su skirtingomis galiomis: viską lemia akmenų išsidėstymas. Reikia vienu metu vertinti kelias lentos dalis, nuspręsti, kurios grupės gyvos, ir pasirinkti tarp saugumo ir ploto. Tai lavina būtent šio žaidimo planavimo ir pozicijos vertinimo įgūdžius.',
    tip: 'Pradžioje užimk kampus ir kraštus — ten plotą apsupti lengviausia. Grupei, kad išgyventų, reikia dviejų atskirų akių. Prieš puolant patikrink, ar tavo paties grupės neturi tik vieno kvėpavimo.' },
  _eng: E, _aiCfg: aiCfg,
  start(root, api) {
    const { h } = IQ, NS = 'http://www.w3.org/2000/svg';
    IQ.css('go', `
      .go-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%}
      .go-svg{width:min(94vw,460px,calc(100dvh - 250px));min-width:250px;height:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none;border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,.2)}
      .go-bg{fill:#dcb36a}.go-ln{stroke:#3b2a10;stroke-width:.045}.go-star{fill:#3b2a10}
      .go-s1{fill:#1a1a1a;stroke:#000;stroke-width:.03}.go-s2{fill:#f6f6f2;stroke:#666;stroke-width:.03}
      .go-dead{opacity:.38}.go-last{fill:none;stroke:var(--accent);stroke-width:.09}
      .go-t1{fill:#1a1a1a}.go-t2{fill:#f6f6f2;stroke:#555;stroke-width:.02}
      .go-hit{fill:transparent;cursor:pointer}
      .go-info{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;font-weight:600;font-size:15px}
      .go-info i{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:5px;border:1px solid var(--muted)}
      .go-ctl .btn{min-width:44px}
      .go-msg{margin:0;font-weight:600;text-align:center;font-size:15px;min-height:1.5em}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);
    const pvp = !!api.pvp, cfg = aiCfg(api.level, api.task);
    const NAME = { 1: 'Juodieji', 2: 'Baltieji' }, COL = { 1: '#111', 2: '#fff' };
    const human = c => pvp || c === 1;
    let b = E.init(), turn = 1, ko = -1, passes = 0, phase = 'play', last = -1, busy = false, nMoves = 0;
    const hist = new Set([E.key(b)]), capt = { 1: 0, 2: 0 };
    let dead = new Set(), aiDead = null, conf = { 1: false, 2: false };
    const fmt = x => String(x).replace('.', ',');
    const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const svg = el('svg', { viewBox: '0 0 10 10', class: 'go-svg', role: 'img', 'aria-label': 'Go lenta 9×9' });
    svg.append(el('rect', { x: 0, y: 0, width: 10, height: 10, class: 'go-bg' }));
    for (let i = 1; i <= 9; i++) { svg.append(el('line', { x1: 1, y1: i, x2: 9, y2: i, class: 'go-ln' }), el('line', { x1: i, y1: 1, x2: i, y2: 9, class: 'go-ln' })); }
    for (const [x, y] of [[3, 3], [7, 3], [5, 5], [3, 7], [7, 7]]) svg.append(el('circle', { cx: x, cy: y, r: 0.09, class: 'go-star' }));
    const layer = el('g', {}); svg.append(layer);
    const hits = {};
    for (const p of E.PTS) { const [r, c] = E.rc(p); const R = el('rect', { x: c + 0.5, y: r + 0.5, width: 1, height: 1, class: 'go-hit', 'data-p': p }); R.addEventListener('click', () => tap(p)); hits[p] = R; svg.append(R); }
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    const info = h('div', { class: 'go-info' }), msg = h('p', { class: 'go-msg' });
    const bPass = h('button', { class: 'btn alt', onclick: () => doPass() }, 'Praleisti');
    const bConf = h('button', { class: 'btn', onclick: () => confirm() }, 'Patvirtinti');
    const bRes = h('button', { class: 'btn alt', onclick: () => resume() }, 'Tęsti partiją');
    const ctl = h('div', { class: 'row go-ctl' }, bPass, bConf, bRes);
    const wrap = h('div', { class: 'go-wrap' }, pvp ? turnBar : '', svg, info, msg, ctl);
    root.append(wrap);
    const T_ = root._t = { ai: 0, aiMs: 0, n: () => nMoves, eng: E,
      turn: () => phase === 'score' ? (pvp && conf[1] ? 1 : 0) : turn - 1,
      ready: () => !busy && !api.ended && phase !== 'over' && (phase === 'score' || human(turn)),
      moves: () => {
        if (api.ended || phase === 'over' || busy) return [];
        if (phase === 'score') return [[bConf]];
        if (!human(turn)) return [];
        const ms = E.candidates(b, turn, ko).filter(p => E.legalReal(b, p, turn, ko, hist));
        return ms.length ? ms.map(p => [hits[p]]) : [[bPass]];
      },
      state: () => ({ b: Array.from(b), turn, phase, dead: [...dead] }) };

    function render(text) {
      layer.innerHTML = '';
      const sc = phase === 'play' ? null : E.score(b, dead);
      for (const p of E.PTS) { const [r, c] = E.rc(p);
        if (b[p]) layer.append(el('circle', { cx: c + 1, cy: r + 1, r: 0.46, class: 'go-s' + b[p] + (dead.has(p) ? ' go-dead' : '') }));
        if (sc && sc.own[p] && (!b[p] || dead.has(p))) layer.append(el('rect', { x: c + 0.8, y: r + 0.8, width: 0.4, height: 0.4, class: 'go-t' + (sc.own[p] > 0 ? 1 : 2) }));
        if (p === last && b[p]) layer.append(el('circle', { cx: c + 1, cy: r + 1, r: 0.2, class: 'go-last' }));
      }
      info.innerHTML = '';
      if (sc) info.append(h('span', null, h('i', { style: { background: '#111' } }), 'Juodieji: ' + sc.B), h('span', null, h('i', { style: { background: '#fff' } }), 'Baltieji: ' + sc.W + ' + ' + fmt(E.KOMI)));
      else info.append(h('span', null, h('i', { style: { background: '#111' } }), (pvp ? 'Juodieji' : 'Tu') + ' paėmė: ' + capt[1]), h('span', null, h('i', { style: { background: '#fff' } }), (pvp ? 'Baltieji' : 'Kompiuteris') + ' paėmė: ' + capt[2]));
      bPass.hidden = phase !== 'play'; bConf.hidden = bRes.hidden = phase !== 'score';
      bPass.disabled = busy || !human(turn) || api.ended;
      if (phase === 'score') bConf.textContent = pvp ? (conf[1] ? 'Patvirtina baltieji' : 'Patvirtina juodieji') : 'Patvirtinti';
      let t = text;
      if (!t) {
        if (phase === 'score') t = pvp ? 'Bakstelėkite negyvas grupes, tada abu patvirtinkite rezultatą.' : 'Kompiuteris pažymėjo negyvas grupes. Gali pakeisti žymes arba patvirtinti.';
        else if (phase === 'over') t = 'Partija baigta.';
        else t = pvp ? 'Eina ' + NAME[turn].toLowerCase() + '.' : turn === 1 ? 'Tavo ėjimas — bakstelėk susikirtimą.' : 'Kompiuteris galvoja…';
      }
      msg.textContent = t;
      const c = phase === 'score' ? (pvp ? (conf[1] ? 2 : 1) : 1) : turn;
      if (pvp) { turnSw.style.background = COL[c]; turnBar.style.borderColor = c === 1 ? 'var(--ink)' : 'var(--line)';
        turnTx.textContent = phase === 'score' ? 'Tvirtina: ' + NAME[c] : phase === 'over' ? 'Partija baigta' : 'Eina: ' + NAME[turn]; }
      api.status(phase === 'score' ? 'Skaičiavimas' : phase === 'over' ? 'Partija baigta' : (pvp ? 'Eina ' + NAME[turn].toLowerCase() : turn === 1 ? 'Tavo ėjimas' : 'Kompiuterio ėjimas') + ' · ėjimas ' + (nMoves + 1));
    }
    function tap(p) {
      if (api.ended || busy || phase === 'over') return;
      if (phase === 'score') { // negyvų grupių žymėjimas
        if (!b[p]) return;
        const [st] = E.group(b, p), on = !dead.has(p);
        st.forEach(q => on ? dead.add(q) : dead.delete(q));
        conf = { 1: false, 2: false }; render(); return;
      }
      if (!human(turn)) return;
      if (b[p]) return;
      const r = E.legalReal(b, p, turn, ko, null);
      if (!r) { api.toast(p === ko ? 'Ko: šio akmens dar negalima atkirsti — pirma paeik kitur.' : 'Savižudiškas ėjimas draudžiamas.'); return; }
      if (hist.has(E.key(r.b))) { api.toast('Superko: padėtis pasikartotų — rinkis kitą ėjimą.'); return; }
      place(p);
    }
    function place(p) {
      const s = { ko }, cap = E.play(b, p, turn, s); ko = s.ko; capt[turn] += cap; hist.add(E.key(b));
      last = p; passes = 0; nMoves++; next();
    }
    function doPass() { if (busy || api.ended || phase !== 'play' || !human(turn)) return; pass(); }
    function pass() {
      passes++; nMoves++; ko = -1; last = -1;
      if (pvp) api.toast(NAME[turn] + ' praleidžia');
      if (passes >= 2 || nMoves >= 250) return toScore();
      next();
    }
    function next() {
      turn = 3 - turn;
      if (nMoves >= 250) return toScore();
      if (!human(turn)) { busy = true; render(); api.after(60, aiMove); }
      else render();
    }
    function toScore() {
      phase = 'score'; busy = false; conf = { 1: false, 2: false };
      if (!pvp) { aiDead = E.deadEstimate(b, turn, -1, 300); dead = new Set(aiDead); }
      render(); if (pvp) api.toast('Abu praleido — žymėkite negyvas grupes');
    }
    function resume() {
      if (api.ended || phase !== 'score') return;
      phase = 'play'; passes = 0; dead = new Set(); turn = 1;
      render('Partija tęsiama. Eina ' + (pvp ? 'juodieji' : 'tu') + '.');
    }
    function confirm() {
      if (api.ended || phase !== 'score') return;
      if (pvp) { if (!conf[1]) { conf[1] = true; render(); return; } conf[2] = true; return finish(); }
      const same = aiDead.size === dead.size && [...dead].every(p => aiDead.has(p));
      if (!same) { api.toast('Kompiuteris nesutinka su žymėmis — partija tęsiama.'); return resume(); }
      finish();
    }
    function finish() {
      phase = 'over'; const sc = E.score(b, dead), d = sc.B - sc.W - E.KOMI;
      render();
      const txt = sc.B + ' : ' + fmt(sc.W + E.KOMI);
      if (pvp) return api.end((d > 0 ? 'Laimėjo Juodieji ' : 'Laimėjo Baltieji ') + txt + ' (skirtumas ' + fmt(Math.abs(d)) + ').');
      if (d > 0) api.win('Laimėjai ' + txt + ' — skirtumas ' + fmt(d) + ' tšk.', d);
      else api.lose('Kompiuteris laimėjo ' + fmt(sc.W + E.KOMI) + ' : ' + sc.B + '.');
    }
    function aiMove() {
      if (api.ended || !root.isConnected || pvp || phase !== 'play') return;
      T_.ai++; const t0 = Date.now();
      let mv;
      const cand = E.candidates(b, 2, ko).filter(p => E.legalReal(b, p, 2, ko, hist));
      if (!cand.length) mv = -1;
      else if (passes === 1) { // žmogus praleido: jei pagal įvertį kompiuteris laimi — irgi praleidžia
        const dd = E.deadEstimate(b, 2, ko, 200), sc = E.score(b, dd);
        mv = sc.W + E.KOMI > sc.B ? -1 : E.search(b, 2, ko, hist, cfg).move;
      } else if (Math.random() < cfg.rnd) mv = IQ.pick(cand);
      else mv = E.search(b, 2, ko, hist, cfg).move;
      busy = false; T_.aiMs = Math.max(T_.aiMs, Date.now() - t0);
      if (mv < 0) { api.toast('Kompiuteris praleidžia'); pass(); }
      else place(mv);
    }
    render(pvp ? 'Pradeda juodieji.' : 'Tu žaidi juodaisiais ir pradedi.');
  }
});
})();
