/* Magiškas kvadratas — 3×3, 4×4 arba 5×5 su dalimi duotų skaičių; likę skaičiai nustatomi vienareikšmiškai. */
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
function mLines(n) {
  const L = [];
  for (let k = 0; k < n; k++) { L.push([...Array(n)].map((_, j) => k * n + j)); L.push([...Array(n)].map((_, j) => j * n + k)); }
  L.push([...Array(n)].map((_, j) => j * n + j)); L.push([...Array(n)].map((_, j) => j * n + n - 1 - j));
  return L;
}
// Sprendiklis: g — 0 tuščia; grąžina {n: sprendinių skaičius iki limit (99 — viršyta riba), sol}
function msolve(n, g0, limit, maxNodes, rnd) {
  const NN = n * n, M = n * (NN + 1) / 2, g = g0.slice(), L = mLines(n);
  const cellL = [...Array(NN)].map(() => []); L.forEach((l, k) => l.forEach(i => cellL[i].push(k)));
  const sum = L.map(l => l.reduce((a, i) => a + g[i], 0)), emp = L.map(l => l.filter(i => !g[i]).length);
  const used = new Array(NN + 2).fill(false);
  for (const v of g) if (v) { if (used[v]) return { n: 0 }; used[v] = true; }
  if (L.some((l, k) => !emp[k] && sum[k] !== M)) return { n: 0 };
  let cnt = 0, nodes = 0, sol = null;
  const bounds = (k, e) => { // ar likusiais e nepanaudotais skaičiais galima pasiekti M
    if (!e) return sum[k] === M;
    let lo = 0, hi = 0, a = 0, b = 0;
    for (let v = 1; v <= NN && a < e; v++) if (!used[v]) { lo += v; a++; }
    for (let v = NN; v >= 1 && b < e; v--) if (!used[v]) { hi += v; b++; }
    return sum[k] + lo <= M && sum[k] + hi >= M;
  };
  (function rec() {
    if (++nodes > maxNodes) return true;
    let bk = -1; for (let k = 0; k < L.length; k++) if (emp[k] && (bk < 0 || emp[k] < emp[bk])) bk = k;
    if (bk < 0) { cnt++; if (!sol) sol = g.slice(); return cnt >= limit; }
    const i = L[bk].find(x => !g[x]);
    let cand = emp[bk] === 1 ? [M - sum[bk]] : [...Array(NN)].map((_, v) => v + 1).filter(v => !used[v]);
    if (rnd && cand.length > 1) IQ.shuffle(cand);
    for (const v of cand) {
      if (v < 1 || v > NN || used[v]) continue;
      g[i] = v; used[v] = true; for (const k of cellL[i]) { sum[k] += v; emp[k]--; }
      let ok = true; for (const k of cellL[i]) if (!bounds(k, emp[k])) { ok = false; break; }
      const stop = ok && rec();
      for (const k of cellL[i]) { sum[k] -= v; emp[k]++; } used[v] = false; g[i] = 0;
      if (stop) return true;
    }
    return false;
  })();
  return { n: nodes > maxNodes ? 99 : cnt, sol };
}
function symm(n, g) { // atsitiktinė iš 8 kvadrato simetrijų
  const k = IQ.rand(8), o = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    let a = r, b = c; if (k & 1) b = n - 1 - b; if (k & 2) a = n - 1 - a; if (k & 4) [a, b] = [b, a];
    o[r * n + c] = g[a * n + b];
  }
  return o;
}
function fullSquare(n) {
  if (n === 3) return symm(3, [2, 7, 6, 9, 5, 1, 4, 3, 8]);
  if (n === 5) { // pandiagonalinis: 5·A + B + 1, A ir B — ortogonalūs „tiesiniai“ lotyniški kvadratai
    const PQ = [[1, 2], [1, 3], [2, 1], [2, 4], [3, 1], [3, 4], [4, 2], [4, 3]];
    let a, b; do { a = IQ.pick(PQ); b = IQ.pick(PQ); } while ((a[0] * b[1] - a[1] * b[0]) % 5 === 0);
    const ra = IQ.rand(5), rb = IQ.rand(5), g = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) g.push(5 * ((a[0] * r + a[1] * c + ra) % 5) + ((b[0] * r + b[1] * c + rb) % 5) + 1);
    const flip = Math.random() < 0.5;
    return symm(5, flip ? g.map(v => 26 - v) : g);
  }
  for (;;) { const r = msolve(n, Array(n * n).fill(0), 1, 20000, true); if (r.sol) return r.sol; }
}
//              IQ 90 100 110 120 135 150
const SIZE   = [3,   4,  4,  5,  5,  5];
const GIVENS = [3,   9,  7,  14, 11, 8];  // siekiamas duotų skaičių kiekis (per užduotis mažėja)
const RAMP   = [1,   1,  1,  2,  2,  2];
function gen(level, task) {
  const n = SIZE[level], sol = fullSquare(n), g = sol.slice(), t0 = Date.now();
  const target = GIVENS[level] - Math.round(RAMP[level] * task / 9);
  let giv = n * n;
  for (const i of IQ.shuffle([...Array(n * n).keys()])) {
    if (giv <= target || Date.now() - t0 > 1000) break;
    const v = g[i]; g[i] = 0;
    if (msolve(n, g, 2, 60000).n === 1) giv--; else g[i] = v;
  }
  return { n, sol, g };
}

IQ.register({
  id: 'magiskas',
  name: 'Magiškas kvadratas',
  cat: 'logika',
  desc: 'Surašyk skaičius taip, kad visų eilučių, stulpelių ir įstrižainių sumos būtų vienodos.',
  skill: 'Skaičiavimas ir logika',
  rules: '<p>Į N×N kvadratą surašyk skaičius nuo 1 iki N² (kiekvieną po kartą) taip, kad kiekvienos eilutės, kiekvieno stulpelio ir abiejų įstrižainių suma būtų lygi <b>magiškajai sumai</b> (3×3 — 15, 4×4 — 34, 5×5 — 65). Kai kurie skaičiai jau įrašyti; likę nustatomi vienareikšmiškai.</p><p>Sumos rodomos eilučių gale ir po stulpeliais: žalia — teisinga, raudona — per daug arba neteisinga pilna linija. Įstrižainių sumos — kampuose (↘ ir ↙).</p><p><b>Valdymas:</b> pasirink langelį ir spausk skaičių apačioje arba klaviatūroje (dviženklį skaičių rink greitai vieną skaitmenį po kito, pvz. 1 ir 2 = 12). Rodyklės — judėti, Backspace — trinti. Jau panaudoti skaičiai mygtukuose papilkėja. „Užuomina“ įrašo vieną teisingą skaičių (+30 s).</p>',
  lowerBetter: true, fmt: fmtT,
  icon: '<rect x="6" y="6" width="28" height="28" rx="3"/><path d="M15.3 6v28M24.7 6v28M6 15.3h28M6 24.7h28" stroke-width="1.4"/><text x="10.6" y="13.4" font-size="6.5" fill="currentColor" stroke="none" text-anchor="middle" font-weight="700">2</text><text x="20" y="22.8" font-size="6.5" fill="currentColor" stroke="none" text-anchor="middle" font-weight="700">5</text><text x="29.4" y="32.2" font-size="6.5" fill="currentColor" stroke="none" text-anchor="middle" font-weight="700">8</text>',
  gen, msolve,
  start(root, api) {
    const { h } = IQ;
    const P = gen(api.level, api.task), n = P.n, NN = n * n, M = n * (NN + 1) / 2, L = mLines(n);
    IQ.css('mg', `.mg-b{display:grid;width:min(92vw,${n * 84 + 70}px);gap:4px;font-size:calc(min(92vw,${n * 84 + 70}px)/var(--mn)*.42)}
.mg-b .mg-cell{aspect-ratio:1;border:2px solid var(--line);border-radius:10px}
.mg-s{display:grid;place-items:center;font-size:.72em;font-weight:700;color:var(--muted);border-radius:8px;background:var(--card2);aspect-ratio:1}
.mg-s.mg-ok{color:#fff;background:var(--good)}.mg-s.mg-bad{color:#fff;background:var(--bad)}
.mg-e{aspect-ratio:1}
.mg-goal{font-size:15px;color:var(--muted)}`);
    const board = h('div', { class: 'mg-b', style: `grid-template-columns:repeat(${n},1fr) .8fr;--mn:${n + 0.8}`, role: 'grid', 'aria-label': 'Magiškas kvadratas' });
    // išdėstymas: viršuje dešinėje ↙ įstrižainės suma; eilutės su sumomis dešinėje; apačioje stulpelių sumos ir ↘ suma
    const sumEl = []; // indeksai kaip mLines: 2k — eilutė k, 2k+1 — stulpelis k, 2n — ↘, 2n+1 — ↙
    for (let c = 0; c < n; c++) board.append(h('div', { class: 'mg-e' }));
    board.append(sumEl[2 * n + 1] = h('div', { class: 'mg-s', title: 'Įstrižainė ↙' }));
    const cells = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) { const i = r * n + c, el = h('div'); board.append(el); cells.push({ el, r, c, sol: P.sol[i], given: !!P.g[i] }); }
      board.append(sumEl[2 * r] = h('div', { class: 'mg-s', title: 'Eilutės suma' }));
    }
    for (let c = 0; c < n; c++) board.append(sumEl[2 * c + 1] = h('div', { class: 'mg-s', title: 'Stulpelio suma' }));
    board.append(sumEl[2 * n] = h('div', { class: 'mg-s', title: 'Įstrižainė ↘' }));
    root.append(h('div', { class: 'mg-goal' }, 'Magiškoji suma: ', h('b', null, String(M)), ' · skaičiai 1–' + NN), board);
    digitGame(root, api, {
      p: 'mg', n: NN, cells, full: 1, pencil: false,
      peer: (a, b) => cells[a].r === cells[b].r || cells[a].c === cells[b].c,
      extra() {
        L.forEach((l, k) => {
          const v = l.map(i => cells[i].v), s = v.reduce((a, b) => a + b, 0), full = v.every(x => x);
          const e = sumEl[k]; e.textContent = (k === 2 * n ? '↘' : k === 2 * n + 1 ? '↙' : '') + s;
          e.classList.toggle('mg-ok', full && s === M); e.classList.toggle('mg-bad', s > M || (full && s !== M));
        });
      },
      solved: () => { // priimamas bet koks teisingas magiškas kvadratas su duotais skaičiais
        const v = cells.map(c => c.v);
        return v.every(x => x) && new Set(v).size === NN && L.every(l => l.reduce((a, i) => a + v[i], 0) === M);
      }
    });
  }
});
})();
