/* Kakuro — generuojamas išdėstymas, užpildas ir sumos; unikalumas tikrinamas sprendikliu su sumų kombinacijomis. */
(function () {
'use strict';
/* ---- Bendras skaitmenų tinklelio variklis: pasirinkimas, skaičių klaviatūra, pieštukas, klaidos, užuomina, laikas ---- */
const HINT_MS = 30000;
const fmtT = v => Math.floor(v / 60000) + ':' + String(Math.floor(v / 1000) % 60).padStart(2, '0');
const pc = m => { let k = 0; while (m) { m &= m - 1; k++; } return k; };
const lerp = (a, b, t) => a + (b - a) * t;
function digitGame(root, api, o) {
  // o: p (klasės priešdėlis), n (didžiausias skaitmuo), cells [{el, box?, r, c, sol, given}], peer(i,j),
  //    full (kiek kartų galima naudoti skaitmenį), solved() (nebūtina), extra(sel, chk) (nebūtina), pencil (false = išjungti)
  const { h } = IQ, P = o.p, C = o.cells, N = o.n, canPen = o.pencil !== false && N <= 9;
  IQ.css(P + '-dg', `
.${P}-cell{position:relative;display:grid;place-items:center;cursor:pointer;background:var(--card);color:var(--p2l);font-weight:600;line-height:1;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.${P}-cell.${P}-pe{background:color-mix(in srgb,var(--brand2) 55%,var(--card))}
.${P}-cell.${P}-same{background:color-mix(in srgb,var(--accent2) 38%,var(--card))}
.${P}-cell.${P}-sel{background:var(--brand2);box-shadow:inset 0 0 0 2px var(--brand)}
.${P}-cell.${P}-giv{color:var(--ink);font-weight:800}
.${P}-cell.${P}-hint{color:var(--good)}
.${P}-cell.${P}-err{color:var(--bad);background:color-mix(in srgb,var(--bad) 18%,var(--card))}
.${P}-mk{display:grid;grid-template-columns:repeat(3,1fr);width:100%;height:100%;padding:7%;font-size:.38em;font-weight:500;color:var(--muted);text-align:center;align-content:space-around;line-height:1.05}
.${P}-pad{display:grid;gap:6px;width:min(96vw,520px)}
.${P}-pad button{min-height:46px;font-size:20px;font-weight:700;border-radius:10px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);touch-action:manipulation;padding:0}
.${P}-pad button.${P}-full{opacity:.3}
.${P}-tools{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.${P}-tools .btn.on{background:var(--accent);color:#fff}`);
  const at = {}; let R = 0, W = 0;
  let sel = Math.max(0, C.findIndex(c => !c.given)), pen = false, chk = false, hints = 0, over = false, lastKey = { i: -1, t: 0 };
  C.forEach((c, i) => {
    at[c.r + ',' + c.c] = i; R = Math.max(R, c.r + 1); W = Math.max(W, c.c + 1);
    c.v = c.given ? c.sol : 0; c.m = 0;
    c.el.classList.add(P + '-cell');
    c.el.setAttribute('role', 'button');
    c.el.addEventListener('focus', () => { if (sel !== i) { sel = i; paint(); } });
    c.el.addEventListener('click', () => { sel = i; paint(); });
  });
  const t0 = Date.now(), time = () => Date.now() - t0 + hints * HINT_MS;
  const pad = h('div', { class: P + '-pad' }), btns = [];
  for (let d = 1; d <= N; d++) { const b = h('button', { onclick: () => input(d), 'aria-label': 'Įrašyti ' + d }, String(d)); btns.push(b); pad.append(b); }
  pad.append(h('button', { onclick: () => input(0), 'aria-label': 'Trinti', title: 'Trinti (Backspace)' }, '⌫'));
  const k = N + 1, rows = Math.ceil(k / (innerWidth < 560 ? 6 : 10));
  pad.style.gridTemplateColumns = `repeat(${Math.ceil(k / rows)},minmax(0,1fr))`;
  const bPen = canPen ? h('button', { class: 'btn alt', title: 'Klavišas P', onclick: () => { pen = !pen; paint(); } }, '✎ Pieštukas') : null;
  const bChk = h('button', { class: 'btn alt', onclick: () => { chk = !chk; paint(); } }, 'Rodyti klaidas');
  root.append(pad, h('div', { class: P + '-tools' }, bPen, bChk, h('button', { class: 'btn alt', onclick: hint }, 'Užuomina (+30 s)')));
  const marks = m => { let s = ''; for (let d = 1; d <= N; d++) s += '<span>' + ((m >> d) & 1 ? d : '') + '</span>'; return s; };
  function paint() {
    const sv = C[sel].v, cnt = new Array(N + 1).fill(0);
    C.forEach((c, i) => {
      cnt[c.v]++;
      const cl = c.el.classList;
      cl.toggle(P + '-sel', i === sel); cl.toggle(P + '-pe', i !== sel && o.peer(sel, i));
      cl.toggle(P + '-same', i !== sel && !!sv && c.v === sv);
      cl.toggle(P + '-giv', !!c.given); cl.toggle(P + '-hint', !!c.hint);
      cl.toggle(P + '-err', chk && !!c.v && c.v !== c.sol);
      (c.box || c.el).innerHTML = c.v ? String(c.v) : c.m ? '<span class="' + P + '-mk">' + marks(c.m) + '</span>' : '';
      c.el.setAttribute('aria-label', `${c.r + 1} eilutė, ${c.c + 1} stulpelis: ${c.v || (c.m ? 'kandidatai' : 'tuščia')}${c.given ? ', duota' : ''}`);
      c.el.tabIndex = i === sel ? 0 : -1;
    });
    btns.forEach((b, d) => b.classList.toggle(P + '-full', !!o.full && cnt[d + 1] >= o.full));
    if (bPen) bPen.classList.toggle('on', pen);
    bChk.classList.toggle('on', chk);
    if (o.extra) o.extra(sel, chk);
  }
  function clearPeers(i, d) { C.forEach((x, j) => { if (j !== i && o.peer(i, j)) x.m &= ~(1 << d); }); }
  function input(d) {
    if (over) return; const c = C[sel]; if (c.given || c.hint) return;
    if (!d) { if (c.v) c.v = 0; else c.m = 0; }
    else if (pen) { c.v = 0; c.m ^= 1 << d; }
    else { c.v = d; c.m = 0; clearPeers(sel, d); }
    paint(); test();
  }
  function move(dr, dc) {
    let r = C[sel].r, c = C[sel].c;
    for (let s = 0; s < 40; s++) { r += dr; c += dc; if (r < 0 || c < 0 || r >= R || c >= W) return; const j = at[r + ',' + c]; if (j != null) { const had = C.some(x => x.el === document.activeElement); sel = j; paint(); if (had) C[j].el.focus(); return; } }
  }
  function hint() {
    if (over) return;
    const bad = []; C.forEach((c, i) => { if (!c.given && c.v !== c.sol) bad.push(i); });
    if (!bad.length) return;
    const i = bad.includes(sel) ? sel : IQ.pick(bad), c = C[i];
    c.v = c.sol; c.m = 0; c.hint = 1; hints++; sel = i; clearPeers(i, c.v);
    api.toast('Užuomina: +30 s'); paint(); status(); test();
  }
  api.key(e => {
    if (over || /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const kk = e.key, mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[kk];
    if (mv) { e.preventDefault(); move(mv[0], mv[1]); }
    else if (/^\d$/.test(kk)) {
      let d = +kk; const now = Date.now(), c = C[sel];
      if (N > 9 && lastKey.i === sel && now - lastKey.t < 1500 && c.v && !c.given && !c.hint && c.v * 10 + d <= N) d = c.v * 10 + d;
      lastKey = { i: sel, t: now };
      if (d <= N) { e.preventDefault(); input(d); }
    }
    else if (kk === 'Backspace' || kk === 'Delete') { e.preventDefault(); input(0); }
    else if ((kk === 'p' || kk === 'P') && canPen) { pen = !pen; paint(); }
  });
  function status() { api.status('⏱ ' + fmtT(time()) + (hints ? ' · užuominų: ' + hints : '') + (o.stat ? ' · ' + o.stat() : '')); }
  function test() {
    if (over || !(o.solved ? o.solved() : C.every(c => c.v === c.sol))) return;
    over = true; const ms = time(); paint(); status();
    api.win('Išspręsta per ' + fmtT(ms) + (hints ? ' (užuominų: ' + hints + ', po +30 s)' : '') + '.', ms);
  }
  api.every(1000, () => { if (!over) status(); });
  paint(); status();
  return { paint };
}
// COMB[k][s] — visų k skirtingų skaitmenų rinkinių, kurių suma s, kaukės (bitai 1..9)
const COMB = [...Array(10)].map(() => [...Array(46)].map(() => []));
for (let m = 0; m < 512; m++) { const mask = m << 1; let k = 0, s = 0; for (let d = 1; d <= 9; d++) if ((mask >> d) & 1) { k++; s += d; } COMB[k][s].push(mask); }
const comboText = (mask) => { const a = []; for (let d = 1; d <= 9; d++) if ((mask >> d) & 1) a.push(d); return a.join('+'); };

// Išdėstymas: (n+1)×(n+1), 0 eilutė ir stulpelis juodi; 180° simetrija. Juodi langeliai dedami po vieną, tik jei
// kiekvienas baltas langelis lieka dviejose ≥2 ilgio atkarpose ir baltieji jungūs. Pirmiausia skaidomos per ilgos atkarpos.
function layout(n, maxRun, pb, q2) {
  const S = n + 1;
  for (let att = 0; att < 30; att++) {
    const B = []; for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) B.push(!r || !c);
    const runLen = (i, st) => {
      let k = 1, j = i - st; while (!B[j]) { k++; j -= st; }
      j = i + st; while (j < S * S && !B[j] && (st === S || ((j / S) | 0) === ((i / S) | 0))) { k++; j += st; }
      return k;
    };
    const ok = () => { for (let i = 0; i < S * S; i++) if (!B[i] && (runLen(i, 1) < 2 || runLen(i, S) < 2)) return false; return connected(B, S); };
    const tryBlack = i => {
      const p = (S - ((i / S) | 0)) * S + (S - (i % S));
      B[i] = B[p] = true; if (ok()) return true;
      B[i] = B[p] = false; return false;
    };
    const in2x2 = i => [[0, 0], [0, -1], [-1, 0], [-1, -1]].some(([dr, dc]) => { const t = i + dr * S + dc; return !B[t] && !B[t + 1] && !B[t + S] && !B[t + S + 1]; });
    for (let fails = 0; fails < 200;) {
      const whites = []; for (let i = 0; i < S * S; i++) if (!B[i]) whites.push(i);
      const long = whites.filter(i => runLen(i, 1) > maxRun || runLen(i, S) > maxRun);
      let pool = long;
      if (!long.length) {
        if (1 - whites.length / (n * n) >= pb) break;
        const bl = Math.random() < q2 ? whites.filter(in2x2) : [];
        pool = bl.length ? bl : whites;
      }
      if (!tryBlack(IQ.pick(pool))) fails++;
    }
    let good = true; for (let i = 0; i < S * S; i++) if (!B[i] && (runLen(i, 1) > maxRun || runLen(i, S) > maxRun)) good = false;
    if (good) return B;
  }
  return null;
}
function build(n, B) {
  const S = n + 1, idx = {}, cells = [], runs = [];
  for (let i = 0; i < S * S; i++) if (!B[i]) { idx[i] = cells.length; cells.push({ i, r: (i / S) | 0, c: i % S, runs: [] }); }
  for (let i = 0; i < S * S; i++) if (B[i]) for (const [d, st] of [['a', 1], ['d', S]]) {
    const list = []; let j = i + st;
    while (j < S * S && !B[j] && (st === S || ((j / S) | 0) === ((i / S) | 0))) { list.push(idx[j]); j += st; }
    if (list.length) { list.forEach(x => cells[x].runs.push(runs.length)); runs.push({ clue: i, dir: d, cells: list, sum: 0 }); }
  }
  return { cells, runs };
}
// Atsitiktinis užpildymas be pasikartojimų atkarpose (tik langeliai, kurių fill[x]==0)
function fillCells(cells, runs, fill) {
  const todo = cells.map((_, x) => x).filter(x => !fill[x]);
  const rec = k => {
    if (k === todo.length) return true;
    const x = todo[k]; let used = 0;
    for (const ri of cells[x].runs) for (const y of runs[ri].cells) used |= 1 << fill[y];
    for (const d of IQ.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (!((used >> d) & 1)) { fill[x] = d; if (rec(k + 1)) return true; }
    fill[x] = 0; return false;
  };
  return rec(0);
}
// Sričių (domenų) propagacija: atkarpos kombinacijos + vienetų pašalinimas. false — prieštara.
const single = m => m && !(m & (m - 1));
function prop(cells, runs, dom) {
  for (let ch = true; ch;) {
    ch = false;
    for (const run of runs) {
      let uni = 0;
      for (const c of COMB[run.cells.length][run.sum]) {
        let cov = 0, ok = true;
        for (const x of run.cells) { const m = dom[x] & c; if (!m) { ok = false; break; } cov |= m; }
        if (ok && cov === c) uni |= c;
      }
      for (const x of run.cells) { const m = dom[x] & uni; if (!m) return false; if (m !== dom[x]) { dom[x] = m; ch = true; } }
    }
    for (let x = 0; x < cells.length; x++) if (single(dom[x])) for (const ri of cells[x].runs) for (const y of runs[ri].cells)
      if (y !== x && dom[y] & dom[x]) { dom[y] &= ~dom[x]; if (!dom[y]) return false; ch = true; }
  }
  return true;
}
// Sprendiklis: propagacija + šakojimas; grąžina sprendinių skaičių (iki limit) ir juos
function solve(cells, runs, limit, maxNodes = 30000, dom0 = null) {
  const sols = []; let nodes = 0;
  (function rec(dom) {
    if (++nodes > maxNodes) return true;
    if (!prop(cells, runs, dom)) return false;
    let bx = -1, bc = 10;
    for (let x = 0; x < cells.length; x++) { const k = pc(dom[x]); if (k > 1 && k < bc) { bc = k; bx = x; } }
    if (bx < 0) { sols.push(dom.map(m => 31 - Math.clz32(m))); return sols.length >= limit; }
    for (let d = 1; d <= 9; d++) if ((dom[bx] >> d) & 1) { const nd = dom.slice(); nd[bx] = 1 << d; if (rec(nd)) return true; }
    return false;
  })(dom0 || Array(cells.length).fill(1022));
  return { n: nodes > maxNodes ? 99 : sols.length, sols, nodes };
}
//               IQ 90  100  110  120  135  150
const SIZE =    [5,    6,   7,   8,   9,   10];
const MAXRUN =  [3,    4,   4,   5,   6,   7];
const PBLACK =  [.34, .34, .36, .38, .40, .42];
const Q2X2 =    [0,    .1,  .2,  .3,  .4,  .4];  // tikimybė rinktis langelį iš 2×2 balto bloko
function connected(B, S) {
  const whites = []; for (let i = 0; i < S * S; i++) if (!B[i]) whites.push(i);
  if (!whites.length) return false;
  const seen = new Set([whites[0]]), st = [whites[0]];
  while (st.length) { const i = st.pop(); for (const j of [i - 1, i + 1, i - S, i + S]) if (j >= 0 && j < S * S && !B[j] && !seen.has(j)) { seen.add(j); st.push(j); } }
  return seen.size === whites.length;
}
// Ar baltą langelį i galima paversti juodu: abiejose kryptyse likusios dalys turi būti 0 arba ≥2 ilgio
function canBlack(B, S, i) {
  for (const st of [1, S]) for (const sg of [-1, 1]) {
    let k = 0, j = i + sg * st;
    while (j >= 0 && j < S * S && !B[j] && (st === S || ((j / S) | 0) === ((i / S) | 0))) { k++; j += sg * st; }
    if (k === 1) return false;
  }
  B[i] = true; const ok = connected(B, S); B[i] = false; return ok;
}
function attempt(n, maxRun, pb, q2, t0, budget) {
  const S = n + 1, B = layout(n, maxRun, pb, q2); if (!B) return null;
  let { cells, runs } = build(n, B);
  const fill = Array(cells.length).fill(0);
  if (!fillCells(cells, runs, fill)) return null;
  const G = Array(S * S).fill(0); cells.forEach((c, x) => { G[c.i] = fill[x]; }); // skaitmenys pagal tinklelio vietą
  const minWhite = Math.ceil(n * n * 0.42);
  for (let it = 0; it < 120 && Date.now() - t0 < budget; it++) {
    runs.forEach(r => { r.sum = r.cells.reduce((a, x) => a + G[cells[x].i], 0); });
    const res = solve(cells, runs, 2);
    if (res.n === 1) return { n, B, cells, runs, fill: cells.map(c => G[c.i]) };
    const cur = cells.map(c => G[c.i]);
    if (res.n > 2) { // per daug šakų: įterpiame juodą langelį ilgiausioje atkarpoje
      const cand = cells.map((c, x) => x).filter(x => canBlack(B, S, cells[x].i)).sort((a, b) => Math.max(...cells[b].runs.map(r => runs[r].cells.length)) - Math.max(...cells[a].runs.map(r => runs[r].cells.length)) || Math.random() - .5);
      if (!cand.length || cells.length <= minWhite) return null;
      B[cells[cand[0]].i] = true; G[cells[cand[0]].i] = 0; ({ cells, runs } = build(n, B)); continue;
    }
    const alt = res.sols.find(s => s.some((d, x) => d !== cur[x]));
    const diff = IQ.shuffle(alt.map((d, x) => d !== cur[x] ? x : -1).filter(x => x >= 0)), D = new Set(diff);
    // 1) dviprasmišką langelį paverčiame juodu (nauja užuominų pora visiškai nutraukia šį dviprasmiškumą)
    const bl = cells.length > minWhite ? diff.find(x => canBlack(B, S, cells[x].i)) : undefined;
    if (bl !== undefined) { B[cells[bl].i] = true; G[cells[bl].i] = 0; ({ cells, runs } = build(n, B)); continue; }
    // 2) pakeičiame vieno dviprasmiško langelio skaitmenį; pirmenybė pakeitimams, kurie panaikina šį vietinį dviprasmiškumą
    //    (tikrinama mažu sprendikliu, kai visi kiti langeliai užfiksuoti)
    const tries = [], good = [];
    const usedBy = (x, f) => { let u = 0; for (const ri of cells[x].runs) for (const y of runs[ri].cells) if (y !== x) u |= 1 << f[y]; return u; };
    const localOK = f => { // ar, užfiksavus visus ne-D langelius, D langeliai nustatomi vienareikšmiškai
      for (const r of runs) r.sum = r.cells.reduce((a, y) => a + f[y], 0);
      const ok = solve(cells, runs, 2, 200, f.map((v, y) => D.has(y) ? 1022 : 1 << v)).n === 1;
      for (const r of runs) r.sum = r.cells.reduce((a, y) => a + cur[y], 0);
      return ok;
    };
    for (const x of diff.slice(0, 6)) {
      const u = usedBy(x, cur);
      for (let d = 1; d <= 9; d++) if (d !== cur[x] && !((u >> d) & 1)) {
        tries.push([[x, d]]);
        const f = cur.slice(); f[x] = d; if (localOK(f)) good.push([[x, d]]);
      }
    }
    const mv = good.length ? IQ.pick(good) : tries.length && Math.random() < 0.85 ? IQ.pick(tries) : null;
    if (mv) for (const [x, d] of mv) G[cells[x].i] = d;
    else { // perpildome visą vieną atkarpą
      const f = cur.slice(); for (const y of runs[IQ.pick(cells[diff[0]].runs)].cells) f[y] = 0;
      if (fillCells(cells, runs, f)) cells.forEach((c, y) => { G[c.i] = f[y]; });
    }
  }
  return null;
}
function gen(level, task) {
  const t0 = Date.now(), n = SIZE[level], maxRun = MAXRUN[level], pb = PBLACK[level] - task * 0.003;
  // pirmiausia bandome pilną dydį; jei per ilgai — vienu mažesnę lentą, galiausiai dar mažesnę
  for (const [dn, until] of [[0, 800], [1, 1150], [2, 1e9]]) {
    while (Date.now() - t0 < until) {
      const r = attempt(Math.max(4, n - dn), Math.max(3, maxRun - dn), pb, Q2X2[level], t0, Math.min(until, Date.now() - t0 + 1000));
      if (r) return r;
    }
  }
}

IQ.register({
  id: 'kakuro',
  name: 'Kakuro',
  cat: 'logika',
  desc: 'Skaičių kryžiažodis: skaitmenys 1–9 turi sudaryti nurodytas sumas.',
  skill: 'Skaičiavimas ir logika',
  rules: '<p>Į baltus langelius įrašyk skaitmenis 1–9. Kiekviena ištisinė balta atkarpa turi duoti sumą, nurodytą jos pradžioje esančiame pilkame langelyje: <b>viršutinis dešinys</b> skaičius — atkarpos į dešinę suma, <b>apatinis kairys</b> — atkarpos žemyn suma. Vienoje atkarpoje skaitmenys nesikartoja. Sprendinys vienintelis.</p><p><b>Valdymas:</b> pasirink langelį ir spausk skaitmenį (arba klaviatūra; rodyklės — judėti, Backspace — trinti). <b>✎ Pieštukas</b> (P) — kandidatai. Po lenta rodomos galimos pasirinktų atkarpų kombinacijos, pvz. „17 per 2: 8+9“. „Užuomina“ įrašo vieną teisingą skaitmenį (+30 s).</p><p>Rezultatas — sprendimo laikas. Aukštesni lygiai — didesnė lenta ir ilgesnės atkarpos.</p>',
  lowerBetter: true, fmt: fmtT,
  icon: '<rect x="5" y="5" width="30" height="30" rx="3"/><path d="M5 5l10 10M15 5v30M5 15h30M25 15v20M15 25h20" stroke-width="1.8"/><text x="12" y="10" font-size="5.5" fill="currentColor" stroke="none" text-anchor="middle" font-weight="700">9</text><text x="8.5" y="14" font-size="5.5" fill="currentColor" stroke="none" text-anchor="middle" font-weight="700">6</text>',
  gen, solve,
  start(root, api) {
    const { h } = IQ;
    const P = gen(api.level, api.task), S = P.n + 1;
    const W = `min(96vw,${Math.min(560, S * 58)}px)`;
    IQ.css('kak', `.kak-b{display:grid;width:var(--kw);gap:1px;background:var(--line);border:2px solid var(--line);border-radius:8px;overflow:hidden;font-size:calc(var(--kw)/var(--ks)*.54)}
.kak-b>div{aspect-ratio:1}
.kak-b .kak-cell{background:light-dark(var(--card),#2c3557)}
.kak-blk{background:light-dark(color-mix(in srgb,var(--card2) 70%,var(--line)),#0b0f1a)}
.kak-clue{position:relative;background-color:light-dark(var(--card2),#141a2c);background-image:linear-gradient(to top right,transparent calc(50% - .8px),var(--muted) calc(50% - .8px),var(--muted) calc(50% + .8px),transparent calc(50% + .8px));color:var(--ink);font-weight:700;font-size:.62em}
.kak-clue span{position:absolute;line-height:1}.kak-clue .kak-a{top:9%;right:9%}.kak-clue .kak-d{bottom:9%;left:9%}
.kak-clue.kak-hl{background-color:color-mix(in srgb,var(--accent2) 45%,var(--card2))}
.kak-clue span.kak-ok{color:var(--good)}.kak-clue span.kak-bad{color:var(--bad)}
.kak-help{width:min(96vw,560px);min-height:3.2em;font-size:15px;display:grid;gap:4px}
.kak-help b{color:var(--ink)}.kak-help .kak-x{color:var(--muted);text-decoration:line-through;opacity:.6}
.kak-help .kak-c{display:inline-block;padding:1px 7px;margin:1px 2px;border-radius:7px;background:var(--card2);font-weight:600}`);
    const board = h('div', { class: 'kak-b', style: `--kw:${W};--ks:${S};grid-template-columns:repeat(${S},1fr)`, role: 'group', 'aria-label': 'Kakuro lenta' });
    const clueEl = {}, cells = [];
    for (let i = 0; i < S * S; i++) {
      if (P.B[i]) {
        const ra = P.runs.find(r => r.clue === i && r.dir === 'a'), rd = P.runs.find(r => r.clue === i && r.dir === 'd');
        const el = (ra || rd) ? h('div', { class: 'kak-clue' }, ra ? h('span', { class: 'kak-a' }, String(ra.sum)) : null, rd ? h('span', { class: 'kak-d' }, String(rd.sum)) : null) : h('div', { class: 'kak-blk' });
        clueEl[i] = el; board.append(el);
      } else {
        const x = cells.length, el = h('div'); board.append(el);
        cells.push({ el, r: (i / S) | 0, c: i % S, sol: P.fill[x], runs: P.cells[x].runs });
      }
    }
    const help = h('div', { class: 'kak-help', 'aria-live': 'polite' });
    root.append(board, help);
    const runSpan = ri => clueEl[P.runs[ri].clue].querySelector(P.runs[ri].dir === 'a' ? '.kak-a' : '.kak-d');
    digitGame(root, api, {
      p: 'kak', n: 9, cells,
      peer: (a, b) => cells[a].runs.some(r => cells[b].runs.includes(r)),
      extra(sel) {
        Object.values(clueEl).forEach(e => e.classList.remove('kak-hl'));
        help.innerHTML = '';
        P.runs.forEach((run, ri) => { // atkarpos būsena: žalia, kai užpildyta teisingai, raudona — kai suma ar kartojimai neteisingi
          const vs = run.cells.map(x => cells[x].v), full = vs.every(v => v), s = vs.reduce((a, b) => a + b, 0);
          const sp = runSpan(ri); const okk = full && s === run.sum && new Set(vs).size === vs.length;
          sp.classList.toggle('kak-ok', okk); sp.classList.toggle('kak-bad', (full && !okk) || s > run.sum);
        });
        for (const ri of cells[sel].runs) {
          const run = P.runs[ri], k = run.cells.length; clueEl[run.clue].classList.add('kak-hl');
          let have = 0; run.cells.forEach(x => { if (cells[x].v) have |= 1 << cells[x].v; });
          const list = COMB[k][run.sum];
          const items = list.slice(0, 10).map(m => `<span class="kak-c ${(m & have) === have ? '' : 'kak-x'}">${comboText(m)}</span>`).join('') + (list.length > 10 ? ' …' : '');
          help.append(h('div', { html: `<b>${run.dir === 'a' ? '→' : '↓'} ${run.sum} per ${k}:</b> ${items}` }));
        }
      }
    });
  }
});
})();
