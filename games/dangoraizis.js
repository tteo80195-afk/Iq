/* Dangoraižiai (Skyscrapers) — lotyniškas kvadratas su matomumo užuominomis aplink kraštus; unikalumas tikrinamas sprendikliu. */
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
const vis = a => { let m = 0, k = 0; for (const v of a) if (v > m) { m = v; k++; } return k; };
const PERMS = {};
function perms(N) { // visos 1..N perstatos su matomumu iš abiejų galų
  if (PERMS[N]) return PERMS[N];
  const out = [], a = [...Array(N)].map((_, k) => k + 1);
  (function rec(k) {
    if (k === N) { out.push({ p: a.slice(), f: vis(a), b: vis(a.slice().reverse()) }); return; }
    for (let j = k; j < N; j++) { [a[k], a[j]] = [a[j], a[k]]; rec(k + 1); [a[k], a[j]] = [a[j], a[k]]; }
  })(0);
  return (PERMS[N] = out);
}
// Linijos: eilutės (užuominos kairėje 3N+r ir dešinėje N+r) ir stulpeliai (viršuje c, apačioje 2N+c)
function lines(N) {
  const L = [];
  for (let k = 0; k < N; k++) {
    L.push({ cells: [...Array(N)].map((_, j) => k * N + j), a: 3 * N + k, b: N + k });
    L.push({ cells: [...Array(N)].map((_, j) => j * N + k), a: k, b: 2 * N + k });
  }
  return L;
}
// clue — kiek dangoraižių matosi iš kiekvienos iš 4N vietų: 0..N-1 viršus, N..2N-1 dešinė, 2N..3N-1 apačia, 3N..4N-1 kairė
function clueOf(N, sol, k) {
  const line = lines(N).find(l => l.a === k || l.b === k), v = line.cells.map(i => sol[i]);
  return line.a === k ? vis(v) : vis(v.reverse());
}
const single = m => m && !(m & (m - 1));
function solve(N, clue, giv, limit) {
  const FULL = (1 << (N + 1)) - 2, LS = lines(N), P = perms(N);
  const lp = LS.map(l => (clue[l.a] || clue[l.b]) ? P.filter(q => (!clue[l.a] || q.f === clue[l.a]) && (!clue[l.b] || q.b === clue[l.b])) : null);
  let n = 0, nodes = 0; const sols = [];
  function prop(d) {
    for (let ch = true; ch;) {
      ch = false;
      for (let li = 0; li < LS.length; li++) {
        const L = LS[li].cells;
        for (const i of L) if (single(d[i])) for (const j of L) if (j !== i && d[j] & d[i]) { d[j] &= ~d[i]; if (!d[j]) return false; ch = true; }
        for (let v = 1; v <= N; v++) {
          let cnt = 0, at = -1; for (const i of L) if ((d[i] >> v) & 1) { cnt++; at = i; }
          if (!cnt) return false;
          if (cnt === 1 && d[at] !== 1 << v) { d[at] = 1 << v; ch = true; }
        }
        if (lp[li]) { // užuominos linija: lieka tik perstatos, suderinamos su dabartiniais kandidatais
          const u = Array(N).fill(0);
          for (const q of lp[li]) { let ok = true; for (let j = 0; j < N; j++) if (!((d[L[j]] >> q.p[j]) & 1)) { ok = false; break; } if (ok) for (let j = 0; j < N; j++) u[j] |= 1 << q.p[j]; }
          for (let j = 0; j < N; j++) { const m = d[L[j]] & u[j]; if (!m) return false; if (m !== d[L[j]]) { d[L[j]] = m; ch = true; } }
        }
      }
    }
    return true;
  }
  (function rec(d) {
    if (++nodes > 20000) return true;
    if (!prop(d)) return false;
    let bi = -1, bc = 99;
    for (let i = 0; i < N * N; i++) { const k = pc(d[i]); if (k > 1 && k < bc) { bc = k; bi = i; } }
    if (bi < 0) { n++; sols.push(d.map(m => 31 - Math.clz32(m))); return n >= limit; }
    for (let v = 1; v <= N; v++) if ((d[bi] >> v) & 1) { const e = d.slice(); e[bi] = 1 << v; if (rec(e)) return true; }
    return false;
  })(giv.map(v => v ? 1 << v : FULL));
  return { n: nodes > 20000 ? 99 : n, sols };
}
//             IQ 90  100  110  120  135  150
const SIZE  = [4,    4,   5,   5,   6,   7];
const KEEP  = [.75, .45, .6,  .4,  .4,  .35];  // mažiausia paliekamų užuominų dalis (iš 4N)
function gen(level, task) {
  const N = SIZE[level];
  for (;;) {
    const sol = latin(N), clue = [...Array(4 * N)].map((_, k) => clueOf(N, sol, k)), giv = Array(N * N).fill(0);
    // jei net visos užuominos nevienareikšmės — pridedame duotų skaičių
    let r = solve(N, clue, giv, 2), guard = 0;
    while (r.n === 2 && guard++ < 10) {
      const alt = r.sols.find(s => s.some((v, i) => v !== sol[i])), diff = alt.map((v, i) => v !== sol[i] ? i : -1).filter(i => i >= 0);
      const i = IQ.pick(diff); giv[i] = sol[i]; r = solve(N, clue, giv, 2);
    }
    if (r.n !== 1) continue;
    const floor = Math.round(4 * N * Math.max(0, KEEP[level] - task * 0.02));
    let on = 4 * N;
    for (const k of IQ.shuffle([...Array(4 * N).keys()])) {
      if (on <= floor) break;
      const v = clue[k]; clue[k] = 0;
      if (solve(N, clue, giv, 2).n === 1) on--; else clue[k] = v;
    }
    return { N, sol, clue, giv };
  }
}

IQ.register({
  id: 'dangoraizis',
  name: 'Dangoraižiai',
  cat: 'logika',
  desc: 'Pastatyk skirtingo aukščio dangoraižius taip, kad iš kraštų matytųsi nurodytas jų skaičius.',
  skill: 'Erdvinė logika',
  rules: '<p>Kiekviename langelyje stovi dangoraižis, kurio aukštis 1–N; kiekvienoje eilutėje ir stulpelyje visi aukščiai skirtingi. Skaičiai aplink lentą rodo, <b>kiek dangoraižių matosi</b> žiūrint iš tos vietos išilgai eilutės ar stulpelio: aukštesnis pastatas užstoja visus žemesnius už jo. Pvz. eilutėje 2-4-1-3 iš kairės matosi 2 (2 ir 4), iš dešinės — 2 (3 ir 4). Sprendinys vienintelis.</p><p><b>Valdymas:</b> pasirink langelį, spausk skaičių (ar klaviatūra; rodyklės, Backspace). ✎ Pieštukas (P) — kandidatai. Užuomina tampa žalia, kai linija užpildyta ją tenkinančiai. „Užuomina“ įrašo vieną teisingą skaičių (+30 s).</p>',
  lowerBetter: true, fmt: fmtT,
  icon: '<path d="M6 34h28"/><rect x="8" y="20" width="6" height="14"/><rect x="17" y="8" width="7" height="26"/><rect x="27" y="15" width="5" height="19"/>',
  gen, solve, clueOf,
  start(root, api) {
    const { h } = IQ;
    const P = gen(api.level, api.task), N = P.N, S = N + 2, LS = lines(N);
    IQ.css('dg', `.dg-b{display:grid;width:min(94vw,460px);gap:3px;font-size:calc(min(94vw,460px)/var(--dn)*.5)}
.dg-b .dg-cell{aspect-ratio:1;border-radius:6px;border:1.5px solid var(--line)}
.dg-c{display:grid;place-items:center;font-weight:700;color:var(--muted);font-size:.85em;aspect-ratio:1}
.dg-c.dg-ok{color:var(--good)}.dg-c.dg-bad{color:var(--bad)}`);
    const board = h('div', { class: 'dg-b', style: `grid-template-columns:repeat(${S},1fr);--dn:${S}`, role: 'group', 'aria-label': 'Dangoraižių lenta' });
    const clueEl = {}, cells = [];
    for (let R = 0; R < S; R++) for (let C = 0; C < S; C++) {
      const inR = R > 0 && R <= N, inC = C > 0 && C <= N;
      if (inR && inC) { const i = (R - 1) * N + C - 1, el = h('div'); board.append(el); cells.push({ el, r: R - 1, c: C - 1, sol: P.sol[i], given: !!P.giv[i] }); continue; }
      let k = -1;
      if (R === 0 && inC) k = C - 1; else if (C === S - 1 && inR) k = N + R - 1; else if (R === S - 1 && inC) k = 2 * N + C - 1; else if (C === 0 && inR) k = 3 * N + R - 1;
      const el = h('div', { class: 'dg-c' }, k >= 0 && P.clue[k] ? String(P.clue[k]) : '');
      if (k >= 0 && P.clue[k]) clueEl[k] = el;
      board.append(el);
    }
    root.append(board);
    digitGame(root, api, {
      p: 'dg', n: N, cells, full: N,
      peer: (a, b) => cells[a].r === cells[b].r || cells[a].c === cells[b].c,
      extra(sel, chk) {
        for (const l of LS) {
          const v = l.cells.map(i => cells[i].v), full = v.every(x => x) && new Set(v).size === N;
          for (const [k, seq] of [[l.a, v], [l.b, v.slice().reverse()]]) if (clueEl[k]) {
            const okk = full && vis(seq) === P.clue[k];
            clueEl[k].classList.toggle('dg-ok', okk); clueEl[k].classList.toggle('dg-bad', chk && full && !okk);
          }
        }
      }
    });
  }
});
})();
