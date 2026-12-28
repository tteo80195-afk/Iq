/* Barikada — lenktynių stalo žaidimas: kauliukas, keliai piramidėje, barikados. Originalus lentos išdėstymas. */
(function(){
'use strict';
/* ================= Lenta ================= */
// [eilė y, nuo x, iki x] — ištisinė eilė; [y, [x…]] — pavieniai jungiamieji langeliai
const SPEC = [[0, 0, 16], [1, [5, 11]], [2, 0, 16], [3, [2, 8, 14]], [4, 2, 14], [5, [4, 12]], [6, 4, 12], [7, [6, 10]], [8, 6, 10], [9, [8]], [10, [8]]];
const NODES = [], IDX = {}, ADJ = [], FULL = {};
for (const [y, a, b] of SPEC) {
  const xs = Array.isArray(a) ? a : Array.from({ length: b - a + 1 }, (_, i) => a + i);
  FULL[y] = !Array.isArray(a);
  for (const x of xs) { IDX[x + ',' + y] = NODES.length; NODES.push({ x, y }); ADJ.push([]); }
}
const link = (a, b) => { ADJ[a].push(b); ADJ[b].push(a); };
NODES.forEach(({ x, y }, i) => {
  if (FULL[y] && IDX[(x + 1) + ',' + y] != null) link(i, IDX[(x + 1) + ',' + y]);
  if (IDX[x + ',' + (y + 1)] != null) link(i, IDX[x + ',' + (y + 1)]);
});
const GOAL = IDX['8,10'];
const BARR_ORDER = ['8,9', '6,7', '10,7', '4,5', '12,5', '2,3', '14,3', '8,6', '8,8', '8,4', '8,2'].map(k => IDX[k]);
const canHoldBarr = v => NODES[v].y >= 2 && v !== GOAL;
const BCOST = 4; // papildoma „kaina“ pereiti per barikadą (reikia ją nuimti tiksliu metimu)

/* Variklis: S = {pos:[[4 figūros]...], barr:Set, exits:[...]}; -1 = namuose */
const E = {
  movesFor(S, p, roll) {
    const res = [], own = v => S.pos[p].includes(v);
    let homeDone = false;
    S.pos[p].forEach((start, i) => {
      if (start === GOAL) return;
      if (start === -1) { if (homeDone) return; homeDone = true; }
      const seen = new Map();
      const dfs = (v, rem, path) => {
        if (rem === 0) { if (!own(v) && !seen.has(v)) seen.set(v, path.slice()); return; }
        for (const w of ADJ[v]) {
          if (path.includes(w)) continue;
          if (rem > 1 && (S.barr.has(w) || w === GOAL)) continue; // per barikadą neperšokama
          path.push(w); dfs(w, rem - 1, path); path.pop();
        }
      };
      if (start === -1) dfs(S.exits[p], roll - 1, [S.exits[p]]); else dfs(start, roll, [start]);
      for (const [to, path] of seen) res.push({ piece: i, to, path });
    });
    return res;
  },
  apply(S, p, m) {
    S.pos[p][m.piece] = m.to;
    let victim = null;
    S.pos.forEach((arr, q) => { if (q !== p) arr.forEach((v, j) => { if (v === m.to) { arr[j] = -1; victim = { q, j }; } }); });
    const barr = S.barr.has(m.to);
    if (barr) S.barr.delete(m.to);
    return { victim, barr, goal: m.to === GOAL };
  },
  // svertinis atstumas iki tikslo (barikada brangesnė)
  dist(barr) {
    const n = NODES.length, D = new Array(n).fill(1e9), done = new Array(n).fill(false);
    D[GOAL] = 0;
    for (let k = 0; k < n; k++) {
      let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || D[i] < D[u])) u = i;
      done[u] = true; const c = 1 + (barr.has(u) ? BCOST : 0);
      for (const w of ADJ[u]) if (D[u] + c < D[w]) D[w] = D[u] + c;
    }
    return D;
  },
  validPlaces(S) {
    const occ = new Set(S.pos.flat());
    return NODES.map((_, v) => v).filter(v => canHoldBarr(v) && !S.barr.has(v) && !occ.has(v));
  },
  pdist(S, D, p, v) { return v === -1 ? D[S.exits[p]] + 1 : D[v]; }
};
// ar priešininkas gali pasiekti langelį v per 1–6 žingsnius (BFS, barikados neperleidžiamos)
function threatened(S, p, v) {
  for (let q = 0; q < S.pos.length; q++) {
    if (q === p) continue;
    for (const st of new Set(S.pos[q])) {
      if (st === GOAL) continue;
      const start = st === -1 ? S.exits[q] : st, off = st === -1 ? 1 : 0;
      let fr = [start], seen = new Set(fr);
      for (let d = off; d <= 6 && fr.length; d++) {
        if (d > 0 && fr.includes(v)) return true;
        const nx = [];
        for (const u of fr) for (const w of ADJ[u]) if (!seen.has(w) && (!S.barr.has(w) || w === v)) { seen.add(w); nx.push(w); }
        fr = nx;
      }
      if (off === 1 && start === v) return true;
    }
  }
  return false;
}
function aiChoose(S, p, ms, cfg) {
  if (Math.random() < cfg.rnd) return IQ.pick(ms);
  const D = E.dist(S.barr), Dh = D[S.exits[p]] + 1;
  let best = null, bs = -1e9;
  for (const m of ms) {
    const from = S.pos[p][m.piece], before = E.pdist(S, D, p, from), after = D[m.to];
    let s = before - after;
    if (m.to === GOAL) s += 1e6;
    S.pos.forEach((arr, q) => { if (q !== p) arr.forEach(v => { if (v === m.to) s += 6 + (E.pdist(S, D, q, -1) - D[v]) * 0.8 + (cfg.gang && q === 0 ? 8 : 0); }); });
    if (S.barr.has(m.to)) s += cfg.barrBonus;
    if (from === -1) s += 1.5;
    if (cfg.focus) s += (Dh - after) * 0.15 * cfg.focus; // varo pirmaujančią figūrą
    if (cfg.risk) {
      const saved = S.pos[p][m.piece]; S.pos[p][m.piece] = m.to;
      if (m.to !== GOAL && threatened(S, p, m.to)) s -= 2 + (Dh - after) * 0.3;
      S.pos[p][m.piece] = saved;
    }
    s += Math.random() * 0.01;
    if (s > bs) { bs = s; best = m; }
  }
  return best;
}
function aiPlace(S, p, cfg) {
  const opts = E.validPlaces(S);
  if (Math.random() >= cfg.smart) { const up = opts.filter(v => NODES[v].y >= 3); return IQ.pick(up.length ? up : opts); }
  const D = E.dist(S.barr);
  let best = opts[0], bs = -1e9;
  for (const v of opts) {
    S.barr.add(v); const D2 = E.dist(S.barr); S.barr.delete(v);
    let s = 0;
    S.pos.forEach((arr, q) => {
      const dh = E.pdist(S, D, q, -1);
      arr.forEach(x => {
        if (x === GOAL) return;
        const inc = E.pdist(S, D2, q, x) - E.pdist(S, D, q, x), prog = dh - E.pdist(S, D, q, x);
        if (q === p) s -= inc * 0.6;
        else s += inc * (1 + Math.max(0, prog) / 6) * (cfg.gang && q === 0 ? 1.6 : 1);
      });
    });
    s += Math.random() * 0.05;
    if (s > bs) { bs = s; best = v; }
  }
  return best;
}

/* 6 lygiai (IQ 90…150). opp — kompiuterio priešininkų skaičius, barr — pradinių barikadų skaičius,
   rnd — atsitiktinio ėjimo tikimybė, smart — tikimybė barikadą statyti protingai, risk — vengia būti nukirstas,
   gang — kompiuteriai visų pirma puola tave. Užduotis 0..9: rnd mažėja iki 50 %, smart didėja. */
const LV = [
  { opp: 1, barr: 6, rnd: 0.50, smart: 0.0, risk: false, gang: false, barrBonus: 2 },
  { opp: 1, barr: 7, rnd: 0.25, smart: 0.3, risk: false, gang: false, barrBonus: 3 },
  { opp: 1, barr: 8, rnd: 0.10, smart: 0.7, risk: true, gang: false, barrBonus: 4 },
  { opp: 1, barr: 9, rnd: 0.00, smart: 1.0, risk: true, gang: false, barrBonus: 4 },
  { opp: 2, barr: 9, rnd: 0.05, smart: 1.0, risk: true, gang: true, barrBonus: 4 },
  { opp: 2, barr: 10, rnd: 0.00, smart: 1.0, risk: true, gang: true, barrBonus: 4, focus: 1 }];
function lvCfg(level, task) {
  const b = LV[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  return Object.assign({}, b, { rnd: b.rnd * (1 - 0.5 * f), smart: Math.min(1, b.smart + 0.3 * f) });
}
const PLAYERS = [
  { name: 'Tu', gen: 'tavo', col: 'var(--p1)', exit: IDX['2,0'] },
  { name: 'Mėlynasis', gen: 'mėlynojo', col: 'var(--p2l)', exit: IDX['14,0'] },
  { name: 'Žaliasis', gen: 'žaliojo', col: '#17a35c', exit: IDX['8,0'] }];
// 2 žaidėjų režimas (vienas įrenginys): abu žmonės, pradinių barikadų — 9
const PLAYERS2 = [
  { name: 'Raudonasis', gen: 'raudonojo', col: 'var(--p1)', exit: IDX['2,0'] },
  { name: 'Mėlynasis', gen: 'mėlynojo', col: 'var(--p2l)', exit: IDX['14,0'] }];

IQ.register({
  id: 'barikada',
  name: 'Barikada',
  cat: 'strategija',
  pvp: true, net: true, netSides: ['Raudonasis', 'Mėlynasis'],
  desc: 'Mesk kauliuką, lenktyniauk iki viršūnės ir statyk barikadas priešininkams.',
  skill: 'Planavimas ir rizika',
  rules: `<p>Tikslas — pirmam nuvesti bet kurią savo (raudoną) figūrą į <b>žvaigždę</b> lentos viršuje. Kiekvienas turi 4 figūras namuose apačioje.</p>
  <ul><li>Mesk kauliuką (mygtukas arba tarpo klavišas) ir paeik viena figūra <b>lygiai tiek žingsnių</b> keliais. Išeinant iš namų pirmas žingsnis — į langelį virš namų.</li>
  <li>Per vieną ėjimą negalima grįžti į tą patį langelį. Per kitas figūras peršokti galima, bet ant savos figūros sustoti negalima.</li>
  <li><b>Per barikadą (▦) praeiti negalima</b>, bet galima ant jos sustoti tiksliu metimu. Tada barikadą perkeli į bet kurį laisvą langelį (ne dviejose apatinėse eilėse ir ne į žvaigždę) — užtverk kelią priešininkui!</li>
  <li>Sustojęs ant priešininko figūros, nusiunti ją atgal į namus.</li>
  <li>Į žvaigždę reikia patekti tiksliu metimu. Jei nėra galimo ėjimo, eilė praleidžiama.</li></ul>
  <p>Valdymas: po metimo pažymėtos figūros, kurios gali eiti; spausk figūrą, tada vieną iš paryškintų langelių. Lygiai: IQ 90–120 — vienas kompiuterio priešininkas, IQ 135–150 — du; aukštesniuose lygiuose kompiuteris gudriau stato barikadas, o IQ 150 lygyje abu priešininkai puola tave. Rezultatas — kiek kartų metei kauliuką (mažiau — geriau).</p>
  <p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — Raudonasis ir Mėlynasis paeiliui meta kauliuką ir eina tame pačiame įrenginyje (telefoną galima perduoti vienas kitam). Pradeda Raudonasis, lentoje 9 barikados, taisyklės tos pačios. Kieno eilė, rodo juosta viršuje, kauliuko spalva ir paryškinti namai. Paėmęs barikadą, ją perkelia tas, kieno eilė.</p>
  <p><b>2 telefonai</b> (tik savarankiškoje svetainės versijoje): kiekvienas žaidžia savo telefone, telefonai susijungia tiesiogiai. Kvietimą sukūręs žaidžia Raudonuoju, prisijungęs – Mėlynuoju. Kauliuką meta tas, kieno eilė; metimas persiunčiamas kitam telefonui.</p>`,
  unit: 'mest.', lowerBetter: true,
  icon: '<path d="M20 5l2.5 5 5.5.5-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.5z" fill="currentColor"/><path d="M6 34h28M10 34v-7M30 34v-7M10 27h20"/><rect x="16" y="24" width="8" height="6" rx="1"/>',
  _eng: E, _graph: { NODES, ADJ, GOAL, BARR_ORDER, IDX }, _ai: { aiChoose, aiPlace, threatened }, _lvCfg: lvCfg,
  start(root, api) {
    const { h } = IQ;
    IQ.css('barikada', `
      .bar-svg{width:min(96vw,620px);height:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none;display:block}
      .bar-svg .e{stroke:var(--line);stroke-width:5;stroke-linecap:round}
      .bar-svg .n{fill:var(--card);stroke:var(--muted);stroke-width:2}
      .bar-svg .hit{fill:transparent;cursor:pointer}
      .bar-svg .tg{fill:none;stroke:var(--accent2);stroke-width:4;animation:bar-p .8s ease-in-out infinite alternate;pointer-events:none}
      .bar-svg .pl{fill:none;stroke:var(--good);stroke-width:3;stroke-dasharray:4 3;pointer-events:none}
      .bar-svg .mv{fill:none;stroke:var(--ink);stroke-width:2.5;stroke-dasharray:3 3;pointer-events:none}
      .bar-svg .sel{fill:none;stroke:var(--ink);stroke-width:3.5;pointer-events:none}
      .bar-svg .pc{stroke:var(--card);stroke-width:2.5;cursor:pointer}
      .bar-svg .home{fill:var(--card2);stroke-width:2.5}
      @keyframes bar-p{from{stroke-opacity:1}to{stroke-opacity:.35}}
      .bar-ctl{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap}
      .bar-die{width:64px;height:64px;border-radius:14px;border:0;background:var(--card);box-shadow:0 0 0 2px var(--line),0 4px 10px rgba(0,0,0,.15);padding:6px;cursor:pointer}
      .bar-die:disabled{cursor:default}
      .bar-die.go{box-shadow:0 0 0 3px var(--accent),0 4px 12px rgba(0,0,0,.2)}
      .bar-msg{font-weight:600;min-width:min(90vw,300px);text-align:center;margin:0}
      .bar-leg{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;font-size:14px;color:var(--muted)}
      .bar-leg i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:5px;vertical-align:-1px}`);

    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);
    const pvp = !!api.pvp;
    const cfg = lvCfg(api.level, api.task);
    const np = pvp ? 2 : 1 + cfg.opp;
    const PL = pvp ? PLAYERS2 : PLAYERS.slice(0, np);
    const human = p => pvp || p === 0;
    const net = api.net || null, mySide = net ? net.side : -1;
    const ctrl = p => net ? p === mySide && net.live() : human(p); // ar šis telefonas dabar valdo žaidėją p
    let epoch = 0, seq = 0, queue = [];
    const S = { pos: PL.map(() => [-1, -1, -1, -1]), barr: new Set(BARR_ORDER.slice(0, pvp ? 9 : cfg.barr)), exits: PL.map(p => p.exit) };
    let cur = 0, phase = 'roll', die = 0, moves = [], sel = null, anim = null, rolls = 0, events = [];

    const X = x => 22 + x * 29.75, Y = y => 26 + (10 - y) * 35;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 520 460'); svg.setAttribute('class', 'bar-svg');
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Barikados lenta');
    const dieBtn = h('button', { class: 'bar-die', 'aria-label': 'Mesti kauliuką', onclick: () => humanRoll() });
    const msg = h('p', { class: 'bar-msg' });
    const leg = h('div', { class: 'bar-leg' }, ...PL.map(p => h('span', null, h('i', { style: { background: p.col } }), p.name)),
      h('span', null, '▦ barikada'), h('span', null, '★ tikslas'));
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    root.append(pvp ? turnBar : '', h('div', { class: 'bar-ctl' }, dieBtn, msg), svg, leg);
    let nAct = 0, winner = -1;
    // testams: galimi veiksmai kaip spaudžiamų elementų sekos (SVG perpiešiamas, todėl elementai ieškomi tik spaudžiant)
    const hitN = v => () => svg.querySelector('.hit[data-n="' + v + '"]');
    const hitPc = j => () => S.pos[cur][j] === -1 ? svg.querySelector('.hit[data-pc="' + cur + ',' + j + '"]') : hitN(S.pos[cur][j])();
    const T_ = root._t = { ai: 0, n: () => nAct, turn: () => cur,
      ready: () => !api.ended && ctrl(cur) && (phase === 'roll' || phase === 'pick' || phase === 'place'),
      moves: () => phase === 'roll' ? [[dieBtn]] : phase === 'pick' ? moves.map(m => [hitPc(m.piece), hitN(m.to)])
        : phase === 'place' ? E.validPlaces(S).map(v => [hitN(v)]) : [] };

    const PIPS = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
    function drawDie() {
      const c = PL[cur].col;
      dieBtn.innerHTML = '<svg viewBox="0 0 40 40" width="100%" height="100%"><rect x="1" y="1" width="38" height="38" rx="8" fill="' + c + '" opacity=".14"/>' +
        (die ? PIPS[die].map(([a, b]) => `<circle cx="${a * 10}" cy="${b * 10}" r="3.6" fill="${c}"/>`).join('') : '<text x="20" y="27" text-anchor="middle" font-size="18" font-weight="700" fill="' + c + '">?</text>') + '</svg>';
      dieBtn.disabled = !(phase === 'roll' && ctrl(cur));
      dieBtn.classList.toggle('go', !dieBtn.disabled);
    }
    const homeSlot = (p, j) => { const x = X(NODES[PL[p].exit].x), y = Y(0) + 52; return [x + (j % 2 ? 11 : -11), y + (j < 2 ? -10 : 11)]; };

    function render() {
      let s = '';
      ADJ.forEach((ns, a) => ns.forEach(b => { if (b > a) s += `<line class="e" x1="${X(NODES[a].x)}" y1="${Y(NODES[a].y)}" x2="${X(NODES[b].x)}" y2="${Y(NODES[b].y)}"/>`; }));
      PL.forEach((p, i) => { const x = X(NODES[p.exit].x); s += `<line class="e" x1="${x}" y1="${Y(0)}" x2="${x}" y2="${Y(0) + 30}"/><rect class="home" x="${x - 27}" y="${Y(0) + 28}" width="54" height="46" rx="10" stroke="${p.col}"${pvp && i === cur && winner < 0 ? ' stroke-width="5.5"' : ''}/>`; });
      const tgs = phase === 'pick' && sel != null ? new Set(moves.filter(m => m.piece === sel).map(m => m.to)) : new Set();
      const places = phase === 'place' && ctrl(cur) ? new Set(E.validPlaces(S)) : new Set();
      NODES.forEach(({ x, y }, v) => {
        const cx = X(x), cy = Y(y);
        if (v === GOAL) s += `<circle cx="${cx}" cy="${cy}" r="15" fill="var(--accent2)" stroke="var(--ink)" stroke-width="2"/><path d="M${cx} ${cy - 10}l2.9 6 6.6.7-5 4.4 1.4 6.5-5.9-3.4-5.9 3.4 1.4-6.5-5-4.4 6.6-.7z" fill="var(--ink)"/>`;
        else s += `<circle class="n" cx="${cx}" cy="${cy}" r="${y === 0 && PL.some(p => p.exit === v) ? 10.5 : 9}"/>`;
        if (S.barr.has(v)) s += `<g transform="translate(${cx - 10} ${cy - 10})"><rect width="20" height="20" rx="4" fill="#f4f1ea" stroke="#3b3530" stroke-width="2"/><path d="M4 16L16 4M4 9L9 4M11 16L16 11" stroke="#d4342a" stroke-width="2.6" stroke-linecap="round"/></g>`;
        if (places.has(v)) s += `<circle class="pl" cx="${cx}" cy="${cy}" r="12"/>`;
      });
      // figūros
      const movable = phase === 'pick' ? new Set(moves.map(m => m.piece)) : new Set();
      S.pos.forEach((arr, p) => arr.forEach((v, j) => {
        let cx, cy;
        if (anim && anim.p === p && anim.j === j) { cx = X(NODES[anim.v].x); cy = Y(NODES[anim.v].y); }
        else if (v === -1) [cx, cy] = homeSlot(p, j);
        else { cx = X(NODES[v].x); cy = Y(NODES[v].y); }
        const mine = p === cur && ctrl(cur);
        const isMov = mine && (movable.has(j) || (v === -1 && [...movable].some(k => S.pos[cur][k] === -1)));
        s += `<circle class="pc" cx="${cx}" cy="${cy}" r="${v === -1 && !(anim && anim.p === p && anim.j === j) ? 8.5 : 9.5}" fill="${PL[p].col}" data-pc="${p},${j}" ${v >= 0 ? 'data-n="' + v + '"' : ''}/>`;
        if (isMov) s += `<circle class="${sel === j || (v === -1 && sel != null && S.pos[cur][sel] === -1) ? 'sel' : 'mv'}" cx="${cx}" cy="${cy}" r="13.5"/>`;
      }));
      tgs.forEach(v => { s += `<circle class="tg" cx="${X(NODES[v].x)}" cy="${Y(NODES[v].y)}" r="14"/>`; });
      // paspaudimo zonos virš visko
      NODES.forEach(({ x, y }, v) => { s += `<circle class="hit" cx="${X(x)}" cy="${Y(y)}" r="14.5" data-n="${v}"/>`; });
      const hp = pvp ? cur : 0;
      S.pos[hp].forEach((v, j) => { if (v === -1) { const [cx, cy] = homeSlot(hp, j); s += `<circle class="hit" cx="${cx}" cy="${cy}" r="10" data-pc="${hp},${j}"/>`; } });
      svg.innerHTML = s;
      drawDie();
      if (pvp) {
        const w = winner >= 0 ? winner : cur;
        turnSw.style.background = PL[w].col; turnBar.style.borderColor = PL[w].col;
        turnTx.textContent = (winner >= 0 ? 'Laimėjo ' : 'Eina: ') + PL[w].name + (net && w === mySide ? ' (tu)' : '');
        const hm = q => S.pos[q].filter(v => v === -1).length;
        api.status(`${winner >= 0 ? 'Laimėjo ' + PL[winner].name : 'Eina ' + PL[cur].name} · namuose ${hm(0)}:${hm(1)}`);
        return;
      }
      const home = S.pos[0].filter(v => v === -1).length;
      api.status(`${PL[cur].name === 'Tu' ? 'Tavo eilė' : PL[cur].name + ' eina'} · metimų: ${rolls} · namuose: ${home}/4`);
    }
    const stable = () => !anim && (phase === 'roll' || phase === 'pick' || phase === 'place');
    function say(t) { msg.textContent = t; }

    svg.addEventListener('click', e => {
      const t = e.target.closest('[data-n],[data-pc]'); if (!t || !ctrl(cur) || api.ended) return;
      const n = t.dataset.n != null ? +t.dataset.n : null;
      let pc = null;
      if (t.dataset.pc) { const [p, j] = t.dataset.pc.split(',').map(Number); if (p === cur) pc = j; }
      if (n != null && pc == null) { const j = S.pos[cur].indexOf(n); if (j >= 0) pc = j; }
      if (phase === 'roll') { say('Pirmiau mesk kauliuką!'); return; }
      if (phase === 'place') {
        if (n != null && E.validPlaces(S).includes(n)) { netSend({ k: 'place', v: n }); placeAt(n); }
        else api.toast('Barikadą galima dėti tik į pažymėtą laisvą langelį');
        return;
      }
      if (phase !== 'pick') return;
      if (sel != null && n != null) { const m = moves.find(x => x.piece === sel && x.to === n); if (m) { netSend({ k: 'move', piece: m.piece, to: m.to }); return doMove(cur, m); } }
      if (pc != null) {
        if (S.pos[cur][pc] === -1) { const rep = moves.find(m => S.pos[cur][m.piece] === -1); if (rep) pc = rep.piece; }
        if (moves.some(m => m.piece === pc)) { sel = pc; render(); say('Pasirink paryškintą langelį.'); return; }
        api.toast('Ši figūra su tokiu metimu eiti negali');
      }
    });
    api.key(e => { if ((e.key === ' ' || e.key === 'Enter') && phase === 'roll' && ctrl(cur) && !api.ended && document.activeElement !== dieBtn) { e.preventDefault(); humanRoll(); } });

    function rollDie(cb, final) {
      let k = 0; const ep = epoch;
      const tick = () => {
        if (!root.isConnected || ep !== epoch) return;
        die = 1 + IQ.rand(6); if (k === 6 && final) die = final; drawDie();
        if (++k < 7) api.after(55 + k * 8, tick); else cb();
      };
      tick();
    }
    function humanRoll(forced) {
      if (phase !== 'roll' || api.ended) return;
      if (!forced && !ctrl(cur)) return;
      const final = forced || (net ? 1 + IQ.rand(6) : 0);
      if (net && !forced) netSend({ k: 'roll', d: final });
      phase = 'busy'; rolls++; nAct++;
      const ep = epoch;
      rollDie(() => {
        moves = E.movesFor(S, cur, die);
        if (!moves.length) { phase = 'busy'; render(); say((pvp ? PL[cur].name + ': iškrito ' : 'Iškrito ') + die + ' — nėra galimo ėjimo, eilė praleidžiama.'); api.after(1300, () => { if (ep === epoch) nextTurn(); }); return; }
        phase = 'pick';
        const pieces = new Set(moves.map(m => m.piece));
        sel = pieces.size === 1 ? [...pieces][0] : null;
        render();
        say((pvp ? PL[cur].name + ': iškrito ' : 'Iškrito ') + die + '. ' + (net && cur !== mySide ? 'Laukiama varžovo ėjimo…' : sel != null ? 'Pasirink paryškintą langelį.' : 'Pasirink figūrą.'));
      }, final);
    }
    function placeAt(n) { S.barr.add(n); nAct++; phase = 'busy'; render(); nextTurn(); }
    function doMove(p, m) {
      phase = 'busy'; sel = null;
      if (human(p)) nAct++;
      let k = 0; const ep = epoch;
      const step = () => {
        if (!root.isConnected || ep !== epoch) return;
        anim = { p, j: m.piece, v: m.path[k] }; render();
        if (++k < m.path.length) api.after(150, step);
        else api.after(120, () => { if (ep !== epoch) return; anim = null; finish(p, m); });
      };
      step();
    }
    function finish(p, m) {
      const r = E.apply(S, p, m);
      render();
      if (r.goal) {
        if (pvp) { winner = p; render(); say(PL[p].name + ' pasiekė žvaigždę!'); api.end('Laimėjo ' + PL[p].name + ' — figūra pasiekė žvaigždę!'); return; }
        if (p === 0) api.win('Tavo figūra pasiekė tikslą! Prireikė ' + rolls + ' metimų.', rolls);
        else api.lose(PL[p].name + ' pirmas pasiekė tikslą.');
        return;
      }
      let t = '';
      if (r.victim && pvp) t = PL[p].name + ' nusiuntė ' + PL[r.victim.q].gen + ' figūrą į namus! ';
      else if (r.victim) t = r.victim.q === 0 ? PL[p].name + ' nusiuntė tavo figūrą į namus! ' : (p === 0 ? 'Nusiuntei ' + PL[r.victim.q].gen + ' figūrą į namus! ' : PL[p].name + ' nusiuntė ' + PL[r.victim.q].gen + ' figūrą į namus. ');
      if (r.barr) {
        if (human(p)) { phase = 'place'; render(); say(t + (net && p !== mySide ? PL[p].name + ' paėmė barikadą ir ją perkels.' : pvp ? PL[p].name + ' paėmė barikadą — padėk ją į pažymėtą laisvą langelį.' : 'Paėmei barikadą — padėk ją į pažymėtą laisvą langelį.')); return; }
        const v = aiPlace(S, p, cfg); S.barr.add(v);
        t += PL[p].name + ' perkėlė barikadą.';
      }
      if (t) { say(t); if (!human(p)) events.push(t.trim()); }
      render();
      const ep = epoch;
      api.after(t ? 900 : 250, () => { if (ep === epoch) nextTurn(); });
    }
    function nextTurn() {
      if (api.ended || !root.isConnected) return;
      cur = (cur + 1) % np; die = 0; moves = []; sel = null;
      if (pvp) { phase = 'roll'; render(); say(net ? (cur === mySide ? 'Tavo eilė (' + PL[cur].name + ') — mesk kauliuką.' : 'Laukiama, kol ' + PL[cur].name + ' mes kauliuką…') : 'Eina ' + PL[cur].name + ' — mesk kauliuką.'); return; }
      if (cur === 0) { phase = 'roll'; render(); say((events.join(' ') + ' Tavo eilė — mesk kauliuką.').trim()); events = []; return; }
      phase = 'busy'; render();
      T_.ai++;
      api.after(350, () => rollDie(() => {
        const ms = E.movesFor(S, cur, die);
        if (!ms.length) { say(PL[cur].name + ': iškrito ' + die + ', ėjimo nėra.'); api.after(900, nextTurn); return; }
        say(PL[cur].name + ': iškrito ' + die + '.');
        doMove(cur, aiChoose(S, cur, ms, cfg));
      }));
    }
    /* dviem telefonais: kiekvienas veiksmas (metimas, ėjimas, barikada) siunčiamas su eilės numeriu ir būsenos maiša PRIEŠ veiksmą.
       Gauti veiksmai vykdomi tik ramioje būsenoje (ne animacijos metu); nesutapus – visa būsena iš šeimininko. */
    function snapObj() { return { pos: S.pos.map(a => a.slice()), barr: [...S.barr].sort((a, b) => a - b), cur, phase, die: phase === 'roll' ? 0 : die, seq, winner, rolls }; }
    function hash() { const o = snapObj(); delete o.rolls; return IQ.hashStr(JSON.stringify(o)); }
    function netSend(a) { if (!net) return; net.send({ t: 'mv', n: seq, h: hash(), m: a }); seq++; }
    function drain() {
      while (net && queue.length && stable() && !api.ended && root.isConnected) {
        const msg = queue.shift(), a = msg.m || {};
        if (msg.n !== seq || msg.h !== hash() || cur === mySide) { queue = []; return net.desync(); }
        if (a.k === 'roll' && phase === 'roll' && a.d >= 1 && a.d <= 6) { seq++; humanRoll(a.d | 0); }
        else if (a.k === 'move' && phase === 'pick') { const m = moves.find(x => x.piece === a.piece && x.to === a.to); if (!m) { queue = []; return net.desync(); } seq++; doMove(cur, m); }
        else if (a.k === 'place' && phase === 'place' && E.validPlaces(S).includes(a.v)) { seq++; placeAt(a.v); }
        else { queue = []; return net.desync(); }
      }
    }
    if (net) {
      net.on(msg => { if (msg && msg.t === 'mv' && root.isConnected) { queue.push(msg); drain(); } });
      api.every(120, drain);
      net.sync(() => (stable() && !queue.length) ? snapObj() : null, st => {
        if (!root.isConnected || !st || !Array.isArray(st.pos) || st.pos.length !== 2) return;
        epoch++; queue = []; anim = null; sel = null;
        S.pos = st.pos.map(a => a.slice()); S.barr = new Set(st.barr); cur = st.cur === 1 ? 1 : 0;
        phase = ['roll', 'pick', 'place'].includes(st.phase) ? st.phase : 'roll'; die = st.die | 0; seq = st.seq | 0; rolls = st.rolls | 0;
        moves = phase === 'pick' ? E.movesFor(S, cur, die) : [];
        if (phase === 'pick') { const pcs = new Set(moves.map(m => m.piece)); sel = pcs.size === 1 ? [...pcs][0] : null; }
        render();
        if (st.winner >= 0 && winner < 0) { winner = st.winner; render(); api.end('Laimėjo ' + PL[winner].name + ' — figūra pasiekė žvaigždę!'); return; }
        say(phase === 'roll' ? (cur === mySide ? 'Tavo eilė (' + PL[cur].name + ') — mesk kauliuką.' : 'Laukiama, kol ' + PL[cur].name + ' mes kauliuką…') : phase === 'pick' ? (cur === mySide ? 'Iškrito ' + die + '. Pasirink figūrą.' : 'Laukiama varžovo ėjimo…') : (cur === mySide ? 'Padėk barikadą į pažymėtą laisvą langelį.' : PL[cur].name + ' perkelia barikadą.'));
      });
      T_.hash = hash; T_.net = net; T_.seq = () => seq;
    }
    render();
    say(net ? (mySide === 0 ? 'Tavo eilė (Raudonasis) — mesk kauliuką.' : 'Pradeda Raudonasis — laukiama jo metimo…') : pvp ? 'Pradeda Raudonasis — mesk kauliuką (arba spausk tarpą).' : 'Tavo eilė — mesk kauliuką (arba spausk tarpą).');
  }
});
})();
