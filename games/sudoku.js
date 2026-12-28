/* Sudoku — 9×9, unikalus sprendinys, lygiai pagal duotų skaičių kiekį ir reikalingas technikas. */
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
const BOX = i => ((i / 27) | 0) * 3 + (((i % 9) / 3) | 0);
const UNITS = [];
for (let k = 0; k < 9; k++) {
  UNITS.push([...Array(9)].map((_, j) => k * 9 + j), [...Array(9)].map((_, j) => j * 9 + k),
    [...Array(9)].map((_, j) => (((k / 3) | 0) * 3 + ((j / 3) | 0)) * 9 + (k % 3) * 3 + (j % 3)));
}
// Sprendinių skaičiavimas (iki limit) su MRV; rnd — atsitiktinė skaitmenų tvarka (pilnos lentos generavimui)
function solve(g0, limit, rnd) {
  const g = g0.slice(), rw = Array(9).fill(0), cl = Array(9).fill(0), bx = Array(9).fill(0);
  for (let i = 0; i < 81; i++) if (g[i]) {
    const b = 1 << g[i], r = (i / 9) | 0, c = i % 9, x = BOX(i);
    if ((rw[r] | cl[c] | bx[x]) & b) return { n: 0 };
    rw[r] |= b; cl[c] |= b; bx[x] |= b;
  }
  let n = 0, sol = null;
  (function rec() {
    let bi = -1, bm = 0, bc = 10;
    for (let i = 0; i < 81; i++) if (!g[i]) {
      const m = ~(rw[(i / 9) | 0] | cl[i % 9] | bx[BOX(i)]) & 1022, k = pc(m);
      if (k < bc) { bc = k; bi = i; bm = m; if (k < 2) break; }
    }
    if (bi < 0) { n++; if (!sol) sol = g.slice(); return n >= limit; }
    if (!bc) return false;
    const ds = []; for (let d = 1; d <= 9; d++) if ((bm >> d) & 1) ds.push(d);
    if (rnd) IQ.shuffle(ds);
    const r = (bi / 9) | 0, c = bi % 9, x = BOX(bi);
    for (const d of ds) {
      const b = 1 << d; g[bi] = d; rw[r] |= b; cl[c] |= b; bx[x] |= b;
      const stop = rec();
      rw[r] &= ~b; cl[c] &= ~b; bx[x] &= ~b; g[bi] = 0;
      if (stop) return true;
    }
    return false;
  })();
  return { n, sol };
}
// Ar išsprendžiama vien „vienišiais“ (nuogi + paslėpti) — lengvesnių lygių technikos
function singles(g0) {
  const g = g0.slice();
  for (let ch = true; ch;) {
    ch = false;
    const cand = g.map((v, i) => {
      if (v) return 0;
      let m = 1022; for (const u of [UNITS[((i / 9) | 0) * 3], UNITS[(i % 9) * 3 + 1], UNITS[BOX(i) * 3 + 2]]) for (const j of u) m &= ~(1 << g[j]);
      return m;
    });
    for (let i = 0; i < 81; i++) if (!g[i]) {
      if (!cand[i]) return false;
      if (pc(cand[i]) === 1) { g[i] = 31 - Math.clz32(cand[i]); ch = true; }
    }
    if (ch) continue;
    for (const u of UNITS) for (let d = 1; d <= 9; d++) {
      if (u.some(j => g[j] === d)) continue;
      const w = u.filter(j => !g[j] && (cand[j] >> d) & 1);
      if (!w.length) return false;
      if (w.length === 1) { g[w[0]] = d; ch = true; }
    }
  }
  return g.every(v => v);
}
//            IQ 90 100 110 120 135 150
const GIVENS = [45, 38, 33, 29, 26, 23, 21];
function gen(level, task) {
  const target = Math.round(lerp(GIVENS[level], GIVENS[level + 1], task / 10));
  const easy = level <= 2, t0 = Date.now();
  let best = null;
  for (let att = 0; att < 30; att++) {
    const sol = solve(Array(81).fill(0), 1, true).sol, g = sol.slice();
    let giv = 81;
    for (const i of IQ.shuffle([...Array(81).keys()])) {
      if (giv <= target) break;
      const t = g[i]; g[i] = 0;
      if (easy ? singles(g) : solve(g, 2).n === 1) giv--; else g[i] = t;
    }
    const hard = level >= 4 && singles(g); // aukščiausiems lygiams norime, kad neužtektų vienišių
    const score = Math.max(0, giv - target) + (hard ? 3 : 0);
    if (!best || score < best.score) best = { g, sol, score, giv };
    if (score === 0 || Date.now() - t0 > 900) break;
  }
  return best;
}

IQ.register({
  id: 'sudoku',
  name: 'Sudoku',
  cat: 'logika',
  desc: 'Užpildyk 9×9 lentelę skaitmenimis 1–9 be pasikartojimų.',
  skill: 'Loginė dedukcija',
  rules: '<p>Kiekvienoje eilutėje, stulpelyje ir paryškintame 3×3 kvadrate turi būti visi skaitmenys 1–9 po vieną kartą. Sprendinys visada vienintelis.</p><p><b>Valdymas:</b> pasirink langelį ir spausk skaitmenį apačioje arba klaviatūroje (rodyklės — judėti, Backspace — trinti). <b>✎ Pieštukas</b> (klavišas P) leidžia užsirašyti kandidatus. Tas pats skaitmuo ir susiję langeliai paryškinami. „Rodyti klaidas“ pažymi neteisingus skaitmenis, „Užuomina“ įrašo vieną teisingą (+30 s).</p><p>Rezultatas — sprendimo laikas. Žemesniuose lygiuose užtenka paprastų „vienišių“, aukščiausiuose reikės gudresnių technikų.</p>',
  lowerBetter: true, fmt: fmtT,
  icon: '<rect x="6" y="6" width="28" height="28" rx="3"/><path d="M15.3 6v28M24.7 6v28M6 15.3h28M6 24.7h28" stroke-width="1.6"/><text x="10.6" y="13.6" font-size="7" fill="currentColor" stroke="none" text-anchor="middle" font-weight="700">5</text><text x="29.4" y="32.4" font-size="7" fill="currentColor" stroke="none" text-anchor="middle" font-weight="700">3</text>',
  gen,
  start(root, api) {
    const { h } = IQ;
    IQ.css('sd', `.sd-b{display:grid;grid-template-columns:repeat(9,1fr);width:min(94vw,500px);gap:1px;background:var(--line);border:2.5px solid var(--ink);border-radius:8px;overflow:hidden;font-size:calc(min(94vw,500px)/9*.56)}
.sd-b .sd-cell{aspect-ratio:1}.sd-b .sd-R{border-right:2px solid var(--ink)}.sd-b .sd-D{border-bottom:2px solid var(--ink)}`);
    const { g, sol } = gen(api.level, api.task);
    const board = h('div', { class: 'sd-b', role: 'group', 'aria-label': 'Sudoku lenta' });
    const cells = sol.map((v, i) => {
      const r = (i / 9) | 0, c = i % 9;
      const el = h('div', { class: (c % 3 === 2 && c < 8 ? 'sd-R ' : '') + (r % 3 === 2 && r < 8 ? 'sd-D' : '') });
      board.append(el);
      return { el, r, c, sol: v, given: !!g[i] };
    });
    root.append(board);
    const givN = g.filter(v => v).length;
    digitGame(root, api, {
      p: 'sd', n: 9, cells, full: 9,
      peer: (a, b) => cells[a].r === cells[b].r || cells[a].c === cells[b].c || BOX(a) === BOX(b),
      stat: () => 'duota ' + givN
    });
  }
});
})();
