/* Skaičių narvai (KenKen tipo) — lotyniškas kvadratas su narvų aritmetikos tikslais; unikalumas tikrinamas sprendikliu. */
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
    for (let s = 0; s < 40; s++) { r += dr; c += dc; if (r < 0 || c < 0 || r >= R || c >= W) return; const j = at[r + ',' + c]; if (j != null) { sel = j; return paint(); } }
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
function latin(N) { // atsitiktinis lotyniškas kvadratas (plokščias masyvas)
  const g = Array(N * N).fill(0), rm = Array(N).fill(0), cm = Array(N).fill(0);
  const digits = [...Array(N)].map((_, k) => k + 1);
  (function rec(i) {
    if (i === N * N) return true;
    const r = (i / N) | 0, c = i % N;
    for (const d of IQ.shuffle(digits.slice())) {
      const b = 1 << d; if ((rm[r] | cm[c]) & b) continue;
      g[i] = d; rm[r] |= b; cm[c] |= b;
      if (rec(i + 1)) return true;
      rm[r] &= ~b; cm[c] &= ~b;
    }
    g[i] = 0; return false;
  })(0);
  return g;
}
const nbr = (i, N) => { const r = (i / N) | 0, c = i % N, o = []; if (r) o.push(i - N); if (r < N - 1) o.push(i + N); if (c) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; };
const SYM = { '+': '+', '-': '−', '*': '×', '/': '÷', '': '' };
function sat(op, t, v) {
  if (op === '') return v[0] === t;
  if (op === '+') return v.reduce((a, b) => a + b, 0) === t;
  if (op === '*') return v.reduce((a, b) => a * b, 1) === t;
  const a = Math.max(v[0], v[1]), b = Math.min(v[0], v[1]);
  return op === '-' ? a - b === t : a === b * t;
}
function opsFor(v, allowed) {
  if (v.length === 1) return [''];
  const o = v.length === 2 ? ['+', '*', '-'].concat(Math.max(...v) % Math.min(...v) === 0 ? ['/'] : []) : ['+', '*'];
  const f = o.filter(x => allowed.includes(x));
  return f.length ? f : ['+'];
}
// Narvas: tikslas pagal operaciją ir visi galimi reikšmių rinkiniai (be pasikartojimų toje pačioje eilutėje/stulpelyje)
function mkCage(cells, op, sol, N) {
  const v = cells.map(i => sol[i]);
  const t = op === '' ? v[0] : op === '+' ? v.reduce((a, b) => a + b, 0) : op === '*' ? v.reduce((a, b) => a * b, 1)
    : op === '-' ? Math.abs(v[0] - v[1]) : Math.max(...v) / Math.min(...v);
  const tup = [], cur = [];
  (function rec(p) {
    if (p === cells.length) { if (sat(op, t, cur)) tup.push(cur.slice()); return; }
    for (let d = 1; d <= N; d++) {
      let ok = true;
      for (let q = 0; q < p; q++) if (cur[q] === d && (((cells[q] / N) | 0) === ((cells[p] / N) | 0) || cells[q] % N === cells[p] % N)) { ok = false; break; }
      if (ok) { cur[p] = d; rec(p + 1); }
    }
  })(0);
  return { cells, op, t, tup };
}
function pickOp(v, allowed) { // dalyba ir atimtis dviem langeliams — dažniau
  const o = opsFor(v, allowed);
  if (o.includes('/') && Math.random() < 0.5) return '/';
  if (o.includes('-') && Math.random() < 0.5) return '-';
  return IQ.pick(o);
}
function solve(N, cages, limit) {
  const NN = N * N, g = Array(NN).fill(0), rm = Array(N).fill(0), cm = Array(N).fill(0), cageOf = [], pos = [];
  cages.forEach((k, ci) => k.cells.forEach((x, p) => { cageOf[x] = ci; pos[x] = p; }));
  const sols = []; let nodes = 0;
  const masks = ci => {
    const k = cages[ci], m = Array(k.cells.length).fill(0);
    outer: for (const t of k.tup) {
      for (let p = 0; p < t.length; p++) { const v = g[k.cells[p]]; if (v && v !== t[p]) continue outer; }
      for (let p = 0; p < t.length; p++) m[p] |= 1 << t[p];
    }
    return m;
  };
  (function rec() {
    if (++nodes > 200000) return true;
    const cm2 = []; let bi = -1, bm = 0, bc = 99;
    for (let i = 0; i < NN; i++) if (!g[i]) {
      const ci = cageOf[i]; if (!cm2[ci]) cm2[ci] = masks(ci);
      const m = cm2[ci][pos[i]] & ~(rm[(i / N) | 0] | cm[i % N]), k = pc(m);
      if (k < bc) { bc = k; bi = i; bm = m; if (k < 2) break; }
    }
    if (bi < 0) { sols.push(g.slice()); return sols.length >= limit; }
    if (!bc) return false;
    const r = (bi / N) | 0, c = bi % N;
    for (let d = 1; d <= N; d++) if ((bm >> d) & 1) {
      const b = 1 << d; g[bi] = d; rm[r] |= b; cm[c] |= b;
      const stop = rec();
      rm[r] &= ~b; cm[c] &= ~b; g[bi] = 0;
      if (stop) return true;
    }
    return false;
  })();
  return { n: nodes > 200000 ? 99 : sols.length, sols };
}
// Lygiai:        IQ 90         IQ 100        IQ 110        IQ 120         IQ 135         IQ 150
const SIZE   = [4,            4,            5,            5,             6,             7];
const MAXONE = [2,            1,            2,            1,             2,             2];   // siekiamas didžiausias vienetinių narvų skaičius
const ALLOP = ['+', '-', '*', '/'];
const OPS    = [['+', '-'],   ALLOP,        ALLOP,        ALLOP,         ALLOP,         ALLOP];
const CAGEW  = [[1, 6, 2, 0], [1, 5, 3, 1], [1, 5, 3, 1], [.5, 4, 4, 2], [.5, 4, 4, 2], [.2, 3, 4, 3]]; // narvų dydžių 1..4 svoriai
function gen(level, task) {
  const N = SIZE[level], allowed = OPS[level], w = CAGEW[level].slice();
  w[0] *= 1 - task / 12; w[3] *= 1 + task / 10; // užduoties rampa: mažiau vienetinių, daugiau didelių narvų
  const tot = w.reduce((a, b) => a + b, 0);
  const pickSize = () => { let x = Math.random() * tot; for (let s = 0; s < 4; s++) { x -= w[s]; if (x < 0) return s + 1; } return 2; };
  const t0 = Date.now(); let best = null;
  // kelis bandymus renkamės tą, kuriame mažiausiai vienetinių narvų (jie — dovanoti skaičiai)
  while (!best || (best.ones > MAXONE[level] && Date.now() - t0 < 400)) {
    const p = once(N, allowed, pickSize);
    if (p && (!best || p.ones < best.ones)) best = p;
  }
  return best;
}
function once(N, allowed, pickSize) {
  {
    const sol = latin(N), id = Array(N * N).fill(-1), groups = [];
    for (const s of IQ.shuffle([...Array(N * N).keys()])) {
      if (id[s] >= 0) continue;
      const want = pickSize(), cells = [s]; id[s] = groups.length;
      while (cells.length < want) {
        const fr = []; for (const x of cells) for (const y of nbr(x, N)) if (id[y] < 0) fr.push(y);
        if (!fr.length) break;
        const y = IQ.pick(fr); id[y] = groups.length; cells.push(y);
      }
      groups.push(cells);
    }
    let cages = groups.map(cs => mkCage(cs, pickOp(cs.map(i => sol[i]), allowed), sol, N));
    for (let it = 0; it < 100; it++) {
      const r = solve(N, cages, 2);
      if (r.n === 1) return { N, sol, cages, ones: cages.filter(k => k.cells.length === 1).length };
      if (r.n > 2) break;
      const alt = r.sols.find(s => s.some((v, i) => v !== sol[i]));
      const diff = [...Array(N * N).keys()].filter(i => alt[i] !== sol[i]), x = IQ.pick(diff);
      const ci = cages.findIndex(k => k.cells.includes(x)), k = cages[ci];
      // 1) kita operacija, kuri atmeta alternatyvų sprendinį
      const nk = IQ.shuffle(opsFor(k.cells.map(i => sol[i]), allowed).filter(o => o !== k.op))
        .map(o => mkCage(k.cells, o, sol, N)).find(c => !sat(c.op, c.t, c.cells.map(i => alt[i])));
      if (nk) { cages[ci] = nk; continue; }
      // 2) atskiriame langelį x į vienetinį narvą, likusią dalį skaidome į jungias dalis
      const rest = k.cells.filter(i => i !== x), parts = [];
      const left = new Set(rest);
      while (left.size) {
        const st = [left.values().next().value], comp = []; left.delete(st[0]);
        while (st.length) { const u = st.pop(); comp.push(u); for (const y of nbr(u, N)) if (left.has(y)) { left.delete(y); st.push(y); } }
        parts.push(comp);
      }
      cages.splice(ci, 1, mkCage([x], '', sol, N), ...parts.map(cs => mkCage(cs, pickOp(cs.map(i => sol[i]), allowed), sol, N)));
    }
  }
  return null;
}

IQ.register({
  id: 'kenken',
  name: 'Skaičių narvai',
  cat: 'logika',
  desc: 'Lotyniškas kvadratas, kuriame narvų skaičiai turi duoti nurodytą rezultatą.',
  skill: 'Aritmetinė logika',
  rules: '<p>Užpildyk N×N lentelę skaičiais 1–N taip, kad kiekvienoje eilutėje ir stulpelyje kiekvienas skaičius būtų po kartą. Storomis linijomis apvesti <b>narvai</b>: jų skaičiai, sujungti nurodytu veiksmu, turi duoti narvo kampe parašytą rezultatą (pvz. „12×“ — sandauga 12, „2÷“ — didesnis padalytas iš mažesnio lygu 2, „3−“ — skirtumas 3). Vieno langelio narve skaičius jau žinomas. Narve skaičiai gali kartotis, jei jie ne toje pačioje eilutėje ar stulpelyje. Sprendinys vienintelis.</p><p><b>Valdymas:</b> pasirink langelį, spausk skaičių (ar klaviatūra; rodyklės, Backspace). ✎ Pieštukas (P) — kandidatai. „Užuomina“ įrašo vieną teisingą skaičių (+30 s).</p><p>Žemiausiame lygyje tik sudėtis ir atimtis 4×4, aukščiausiame — 6×6 su dideliais narvais.</p>',
  lowerBetter: true, fmt: fmtT,
  icon: '<rect x="6" y="6" width="28" height="28" rx="2"/><path d="M20 6v14H6M20 20h14M26 20v14" stroke-width="1.6"/><text x="9" y="13" font-size="6.5" fill="currentColor" stroke="none" font-weight="700">6+</text><text x="23" y="13" font-size="6.5" fill="currentColor" stroke="none" font-weight="700">2÷</text>',
  gen, solve,
  start(root, api) {
    const { h } = IQ;
    const P = gen(api.level, api.task), N = P.N;
    IQ.css('kk', `.kk-b{display:grid;width:min(94vw,480px);border:2.5px solid var(--ink);border-radius:6px;overflow:hidden;background:var(--card);font-size:calc(min(94vw,480px)/var(--kn)*.5)}
.kk-b .kk-cell{aspect-ratio:1;border-top:1px solid var(--line);border-left:1px solid var(--line)}
.kk-b .kk-T{border-top:2.5px solid var(--ink)}.kk-b .kk-L{border-left:2.5px solid var(--ink)}
.kk-lab{position:absolute;top:4%;left:6%;font-size:.42em;font-weight:700;color:var(--ink);line-height:1;pointer-events:none}
.kk-lab.kk-bad{color:var(--bad)}
.kk-cell .kk-mk{padding-top:34%}`);
    const cageOf = []; P.cages.forEach((k, ci) => k.cells.forEach(x => { cageOf[x] = ci; }));
    const board = h('div', { class: 'kk-b', style: `grid-template-columns:repeat(${N},1fr);--kn:${N}`, role: 'grid', 'aria-label': 'Narvų lenta' });
    const labs = [];
    const cells = P.sol.map((v, i) => {
      const r = (i / N) | 0, c = i % N, ci = cageOf[i], k = P.cages[ci];
      const top = !r || cageOf[i - N] !== ci, left = !c || cageOf[i - 1] !== ci;
      const box = h('span');
      const el = h('div', { class: (top ? 'kk-T ' : '') + (left ? 'kk-L' : '') }, box);
      if (Math.min(...k.cells) === i) { const lb = h('span', { class: 'kk-lab' }, k.t + SYM[k.op]); labs[ci] = lb; el.append(lb); }
      board.append(el);
      return { el, box, r, c, sol: v, given: k.cells.length === 1 };
    });
    root.append(board);
    digitGame(root, api, {
      p: 'kk', n: N, cells, full: N,
      peer: (a, b) => cells[a].r === cells[b].r || cells[a].c === cells[b].c || cageOf[a] === cageOf[b],
      extra(sel, chk) { // pilnai užpildytas narvas su neteisingu rezultatu — raudona etiketė (kai įjungtas klaidų rodymas)
        P.cages.forEach((k, ci) => { const v = k.cells.map(x => cells[x].v); labs[ci].classList.toggle('kk-bad', chk && v.every(x => x) && !sat(k.op, k.t, v)); });
      }
    });
  }
});
})();
