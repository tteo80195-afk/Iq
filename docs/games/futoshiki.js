/* Futoshiki — lotyniškas kvadratas su nelygybių ženklais tarp langelių; užuominos šalinamos, kol sprendinys lieka vienintelis. */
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
function latin(N) {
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
// Sprendiklis su propagacija (nelygybių ribos, vieniši kandidatai eilutėse/stulpeliuose).
// fixed — duoti skaičiai (0 = tuščia), ineq — aktyvios poros [a, b], reiškiančios a < b
const single = m => m && !(m & (m - 1));
function solve(N, fixed, ineq, limit) {
  const NN = N * N, FULL = (1 << (N + 1)) - 2, lines = [];
  for (let k = 0; k < N; k++) { lines.push([...Array(N)].map((_, j) => k * N + j)); lines.push([...Array(N)].map((_, j) => j * N + k)); }
  const hi = m => 31 - Math.clz32(m), lo = m => 31 - Math.clz32(m & -m);
  let n = 0, nodes = 0;
  function prop(d) {
    for (let ch = true; ch;) {
      ch = false;
      for (const [a, b] of ineq) {
        const na = d[a] & ((1 << hi(d[b])) - 1); if (!na) return false; if (na !== d[a]) { d[a] = na; ch = true; }
        const nb = d[b] & ~((2 << lo(d[a])) - 1); if (!nb) return false; if (nb !== d[b]) { d[b] = nb; ch = true; }
      }
      for (const L of lines) {
        for (const i of L) if (single(d[i])) for (const j of L) if (j !== i && d[j] & d[i]) { d[j] &= ~d[i]; if (!d[j]) return false; ch = true; }
        for (let v = 1; v <= N; v++) {
          let cnt = 0, at = -1; for (const i of L) if ((d[i] >> v) & 1) { cnt++; at = i; }
          if (!cnt) return false;
          if (cnt === 1 && d[at] !== 1 << v) { d[at] = 1 << v; ch = true; }
        }
      }
    }
    return true;
  }
  (function rec(d) {
    if (++nodes > 100000) return true;
    if (!prop(d)) return false;
    let bi = -1, bc = 99;
    for (let i = 0; i < NN; i++) { const k = pc(d[i]); if (k > 1 && k < bc) { bc = k; bi = i; } }
    if (bi < 0) { n++; return n >= limit; }
    for (let v = 1; v <= N; v++) if ((d[bi] >> v) & 1) { const e = d.slice(); e[bi] = 1 << v; if (rec(e)) return true; }
    return false;
  })(fixed.map(v => v ? 1 << v : FULL));
  return { n: nodes > 100000 ? 99 : n };
}
//              IQ 90  100  110  120  135  150
const SIZE   = [4,    5,   5,   6,   6,   7];
const SIGNS  = [.55, .5,  .4,  .3,  .25, .2];   // mažiausia paliekamų ženklų dalis
const MINGIV = [3,    2,   0,   1,   0,   0];  // mažiausiai paliekamų duotų skaičių
function gen(level, task) {
  const N = SIZE[level], sol = latin(N);
  const pairs = [];
  for (let i = 0; i < N * N; i++) {
    if (i % N < N - 1) pairs.push(sol[i] < sol[i + 1] ? [i, i + 1] : [i + 1, i]);
    if (i < N * (N - 1)) pairs.push(sol[i] < sol[i + N] ? [i, i + N] : [i + N, i]);
  }
  const giv = sol.slice(), on = pairs.map(() => true);
  const floor = Math.round(pairs.length * (SIGNS[level] - task * 0.008));
  let nOn = pairs.length, nGiv = N * N;
  const unique = () => solve(N, giv, pairs.filter((_, k) => on[k]), 2).n === 1;
  // užuominos šalinamos, kol sprendinys lieka vienintelis: pirmiausia duoti skaičiai (iki MINGIV), tada ženklai (iki SIGNS dalies)
  const items = IQ.shuffle([...Array(N * N).keys()].map(i => ['g', i])).concat(IQ.shuffle(pairs.map((_, k) => ['s', k])));
  for (const [t, k] of items) {
    if (t === 'g') { if (nGiv <= MINGIV[level]) continue; const v = giv[k]; giv[k] = 0; if (unique()) nGiv--; else giv[k] = v; }
    else { if (nOn <= floor) continue; on[k] = false; if (unique()) nOn--; else on[k] = true; }
  }
  return { N, sol, giv, ineq: pairs.filter((_, k) => on[k]) };
}

IQ.register({
  id: 'futoshiki',
  name: 'Futoshiki',
  cat: 'logika',
  desc: 'Lotyniškas kvadratas su ženklais „mažiau“ ir „daugiau“ tarp langelių.',
  skill: 'Loginė dedukcija',
  rules: '<p>Užpildyk N×N lentelę skaičiais 1–N: kiekvienoje eilutėje ir stulpelyje kiekvienas skaičius po kartą. Ženklai tarp gretimų langelių rodo, kuris skaičius didesnis: <b>&lt;</b>, <b>&gt;</b> (horizontaliai) ir <b>∧</b>, <b>∨</b> (vertikaliai; smaigalys rodo į mažesnį). Kai kurie skaičiai jau duoti. Sprendinys vienintelis.</p><p><b>Valdymas:</b> pasirink langelį ir spausk skaičių (ar klaviatūra; rodyklės, Backspace). ✎ Pieštukas (P) — kandidatai. „Rodyti klaidas“ pažymi klaidas ir pažeistus ženklus, „Užuomina“ įrašo vieną teisingą skaičių (+30 s).</p>',
  lowerBetter: true, fmt: fmtT,
  icon: '<rect x="5" y="5" width="12" height="12" rx="2"/><rect x="23" y="5" width="12" height="12" rx="2"/><rect x="5" y="23" width="12" height="12" rx="2"/><rect x="23" y="23" width="12" height="12" rx="2"/><path d="M21.5 9l-3 2 3 2M9 21.5l2-2.5 2 2.5" stroke-width="1.8"/>',
  gen, solve,
  start(root, api) {
    const { h } = IQ;
    const P = gen(api.level, api.task), N = P.N, M = 2 * N - 1, W = `min(94vw,${N * 64 + (N - 1) * 26}px)`;
    IQ.css('ft', `.ft-b{display:grid;width:var(--fw);font-size:calc(var(--fw)/var(--fu)*.55)}
.ft-b .ft-cell{aspect-ratio:1;border:2px solid var(--line);border-radius:8px}
.ft-s{display:grid;place-items:center;color:var(--muted);font-weight:800;font-size:.8em;line-height:1;user-select:none}
.ft-s.ft-bad{color:var(--bad)}`);
    const board = h('div', { class: 'ft-b', role: 'group', 'aria-label': 'Futoshiki lenta', style: `--fw:${W};--fu:${N + 0.4 * (N - 1)};grid-template-columns:${Array.from({ length: M }, (_, k) => k % 2 ? '.4fr' : '1fr').join(' ')}` });
    const cells = [], signs = [];
    for (let R = 0; R < M; R++) for (let Cc = 0; Cc < M; Cc++) {
      if (R % 2 === 0 && Cc % 2 === 0) {
        const i = (R / 2) * N + Cc / 2, el = h('div'); board.append(el);
        cells.push({ el, r: R / 2, c: Cc / 2, sol: P.sol[i], given: !!P.giv[i] });
      } else if (R % 2 !== Cc % 2) {
        const a = R % 2 ? ((R - 1) / 2) * N + Cc / 2 : (R / 2) * N + (Cc - 1) / 2, b = R % 2 ? a + N : a + 1;
        const q = P.ineq.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
        let t = '';
        if (q) t = R % 2 ? (q[0] === a ? '∧' : '∨') : (q[0] === a ? '<' : '>');
        const el = h('div', { class: 'ft-s' }, t); board.append(el);
        if (q) signs.push({ el, lo: q[0], hi: q[1] });
      } else board.append(h('div'));
    }
    root.append(board);
    digitGame(root, api, {
      p: 'ft', n: N, cells, full: N,
      peer: (a, b) => cells[a].r === cells[b].r || cells[a].c === cells[b].c,
      extra(sel, chk) { for (const s of signs) { const x = cells[s.lo].v, y = cells[s.hi].v; s.el.classList.toggle('ft-bad', chk && !!x && !!y && x >= y); } }
    });
  }
});
})();
