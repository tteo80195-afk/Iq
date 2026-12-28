/* Nonograma (piešinėlių galvosūkis) — atsitiktinis paveikslėlis, kurio unikalumas užtikrinamas eilučių sprendikliu. */
(function () {
'use strict';
const HINT_MS = 30000;
const fmtT = v => Math.floor(v / 60000) + ':' + String(Math.floor(v / 1000) % 60).padStart(2, '0');
const clueOf = a => { const o = []; let k = 0; for (const x of a) { if (x === 1) k++; else if (k) { o.push(k); k = 0; } } if (k) o.push(k); return o; };

// Vienos linijos sprendimas: line — -1 nežinoma, 0 tuščia, 1 užpildyta. Grąžina patikslintą liniją arba null (prieštara).
function solveLine(line, clue) {
  const n = line.length, k = clue.length;
  // F[i][j] — ar langeliai i..n-1 gali sutalpinti blokus j..k-1
  const F = [...Array(n + 2)].map(() => Array(k + 1).fill(false));
  F[n][k] = F[n + 1][k] = true;
  const fits = (i, len) => { if (i + len > n) return false; for (let t = i; t < i + len; t++) if (line[t] === 0) return false; return i + len === n || line[i + len] !== 1; };
  for (let i = n - 1; i >= 0; i--) for (let j = k; j >= 0; j--) {
    let v = line[i] !== 1 && F[i + 1][j];
    if (!v && j < k && fits(i, clue[j])) v = F[Math.min(n + 1, i + clue[j] + 1)][j + 1];
    F[i][j] = v;
  }
  if (!F[0][0]) return null;
  const can1 = Array(n).fill(false), can0 = Array(n).fill(false), seen = new Set(['0,0']), st = [[0, 0]];
  while (st.length) {
    const [i, j] = st.pop();
    if (i >= n) continue;
    if (line[i] !== 1 && F[i + 1][j]) { can0[i] = true; const key = (i + 1) + ',' + j; if (!seen.has(key)) { seen.add(key); st.push([i + 1, j]); } }
    if (j < k && fits(i, clue[j])) {
      const ni = Math.min(n + 1, i + clue[j] + 1);
      if (F[ni][j + 1]) {
        for (let t = i; t < i + clue[j]; t++) can1[t] = true;
        if (i + clue[j] < n) can0[i + clue[j]] = true;
        const key = ni + ',' + (j + 1); if (!seen.has(key)) { seen.add(key); st.push([ni, j + 1]); }
      }
    }
  }
  return line.map((x, t) => can1[t] && can0[t] ? -1 : can1[t] ? 1 : 0);
}
// Visos lentos sprendimas vien eilučių logika; grąžina būsenų masyvą (gali likti -1)
function lineSolve(n, rows, cols, start) {
  const g = start ? start.slice() : Array(n * n).fill(-1);
  for (let ch = true; ch;) {
    ch = false;
    for (let k = 0; k < 2 * n; k++) {
      const idx = [...Array(n)].map((_, j) => k < n ? k * n + j : j * n + (k - n)), line = idx.map(i => g[i]);
      if (!line.includes(-1)) continue;
      const res = solveLine(line, k < n ? rows[k] : cols[k - n]);
      if (!res) return null;
      res.forEach((x, j) => { if (x !== line[j]) { g[idx[j]] = x; ch = true; } });
    }
  }
  return g;
}
//              IQ 90 100  110  120  135  150
const SIZE   = [5,   8,   10,  12,  15,  15];
const DENS   = [.62, .6,  .58, .56, .52, .47];
function gen(level, task) {
  const n = SIZE[level], d = DENS[level] - task * 0.004, t0 = Date.now();
  let best = null;
  for (;;) {
    const sol = [];
    const mirror = Math.random() < 0.4; // dalis paveikslėlių simetriški — atrodo labiau kaip piešinukai
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) sol.push(mirror && c >= n / 2 ? sol[r * n + n - 1 - c] : Math.random() < d ? 1 : 0);
    const rows = [...Array(n)].map((_, r) => clueOf(sol.slice(r * n, r * n + n))), cols = [...Array(n)].map((_, c) => clueOf(sol.filter((_, i) => i % n === c)));
    const g = lineSolve(n, rows, cols), unk = g.filter(x => x < 0).length;
    if (!unk) return { n, sol, rows, cols, giv: [] };
    if (!best || unk < best.unk) best = { n, sol, rows, cols, unk };
    if (Date.now() - t0 > 900) break;
  }
  // atsarginis kelias: atskleidžiame po vieną nežinomą langelį (rodomas kaip duotas), kol lenta išsprendžiama logika
  const giv = [];
  let g = lineSolve(best.n, best.rows, best.cols);
  while (g.includes(-1)) {
    const i = IQ.pick(g.map((x, j) => x < 0 ? j : -1).filter(j => j >= 0));
    giv.push(i); g[i] = best.sol[i]; g = lineSolve(best.n, best.rows, best.cols, g);
  }
  return { n: best.n, sol: best.sol, rows: best.rows, cols: best.cols, giv };
}

IQ.register({
  id: 'nonograma',
  name: 'Nonograma',
  cat: 'logika',
  desc: 'Pagal skaičius eilučių ir stulpelių kraštuose atkurk paslėptą paveikslėlį.',
  skill: 'Loginė dedukcija',
  rules: '<p>Skaičiai prie kiekvienos eilutės (kairėje) ir stulpelio (viršuje) nurodo iš eilės einančių užpildytų langelių grupių ilgius: pvz. „3 1“ reiškia grupę iš 3, po to bent vieną tuščią langelį ir grupę iš 1. Užpildyk langelius taip, kad visos eilutės ir stulpeliai atitiktų savo skaičius. Paveikslėlį galima išspręsti vien logika, be spėliojimo.</p><p><b>Valdymas:</b> spausk langelį (ar vesk per kelis), kad užpildytum; dešinysis pelės klavišas arba režimas <b>✕</b> pažymi tikrai tuščius langelius. Klaviatūra: rodyklės, tarpas — užpildyti, X — žymėti tuščią. Įvykdyta eilutės ar stulpelio užuomina papilkėja. „Rodyti klaidas“ pažymi klaidingus langelius, „Užuomina“ teisingai pažymi vieną langelį (+30 s).</p>',
  lowerBetter: true, fmt: fmtT,
  icon: '<rect x="12" y="12" width="22" height="22" rx="2"/><path d="M12 19.3h22M12 26.6h22M19.3 12v22M26.6 12v22" stroke-width="1.4"/><rect x="12" y="12" width="7.3" height="7.3" fill="currentColor"/><rect x="19.3" y="19.3" width="7.3" height="7.3" fill="currentColor"/><rect x="26.6" y="26.6" width="7.3" height="7.3" fill="currentColor"/><path d="M4 15.5h5M4 23h5M15.5 4v5M23 4v5" stroke-width="2"/>',
  gen, lineSolve,
  start(root, api) {
    const { h } = IQ;
    const P = gen(api.level, api.task), n = P.n;
    const W = `min(96vw,${Math.min(600, 120 + n * 34)}px)`;
    IQ.css('ng', `.ng-b{display:grid;width:var(--nw);gap:1px;background:var(--line);border:2px solid var(--ink);border-radius:6px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-size:calc(var(--nw)/var(--nn)*.56)}
.ng-k{background:var(--card2);color:var(--ink);font-weight:700;display:flex;gap:.28em;align-items:center;justify-content:flex-end;padding:0 .4em;line-height:1.05;white-space:nowrap}
.ng-k.ng-col{flex-direction:column;justify-content:flex-end;padding:.3em 0}
.ng-k.ng-done{color:var(--muted);opacity:.55}
.ng-k.ng-hl{background:color-mix(in srgb,var(--accent2) 40%,var(--card2))}
.ng-c{background:var(--card);aspect-ratio:1;position:relative;cursor:pointer}
.ng-c.ng-f{background:var(--ink)}
.ng-c.ng-x::after{content:'✕';position:absolute;inset:0;display:grid;place-items:center;color:var(--muted);font-size:.9em}
.ng-c.ng-g.ng-f{background:color-mix(in srgb,var(--ink) 70%,var(--brand))}
.ng-c.ng-h.ng-f{background:var(--good)}.ng-c.ng-h.ng-x::after{color:var(--good)}
.ng-c.ng-sel{box-shadow:inset 0 0 0 3px var(--accent2)}
.ng-c.ng-w{background:var(--bad)!important}.ng-c.ng-w::after{color:#fff}
.ng-R{border-right:2px solid var(--ink)}.ng-D{border-bottom:2px solid var(--ink)}
.ng-corner{background:var(--card2)}`);
    const st = Array(n * n).fill(0), lock = Array(n * n).fill(false), hinted = [];
    P.giv.forEach(i => { st[i] = P.sol[i] ? 1 : 2; lock[i] = true; });
    let mode = 1, sel = 0, chk = false, hints = 0, over = false, drag = null;
    const t0 = Date.now(), time = () => Date.now() - t0 + hints * HINT_MS;
    const maxRow = Math.max(...P.rows.map(r => r.length || 1));
    const board = h('div', { class: 'ng-b', style: `--nw:${W};--nn:${n + maxRow * 0.55};grid-template-columns:auto repeat(${n},1fr)`, role: 'grid', 'aria-label': 'Nonogramos lenta' });
    board.append(h('div', { class: 'ng-corner' }));
    const colEl = P.cols.map((c, k) => { const e = h('div', { class: 'ng-k ng-col' + (k % 5 === 4 && k < n - 1 ? ' ng-R' : '') }, ...(c.length ? c : [0]).map(x => h('span', null, String(x)))); board.append(e); return e; });
    const rowEl = [], cel = [];
    for (let r = 0; r < n; r++) {
      const e = h('div', { class: 'ng-k' + (r % 5 === 4 && r < n - 1 ? ' ng-D' : '') }, ...(P.rows[r].length ? P.rows[r] : [0]).map(x => h('span', null, String(x))));
      rowEl.push(e); board.append(e);
      for (let c = 0; c < n; c++) {
        const i = r * n + c;
        const el = h('div', { class: 'ng-c', 'data-i': i, role: 'gridcell' });
        el.dataset.b = (c % 5 === 4 && c < n - 1 ? ' ng-R' : '') + (r % 5 === 4 && r < n - 1 ? ' ng-D' : '');
        cel.push(el); board.append(el);
      }
    }
    const bMode = h('button', { class: 'btn alt', onclick: () => { mode = mode === 1 ? 2 : 1; paint(); } });
    const bChk = h('button', { class: 'btn alt', onclick: () => { chk = !chk; paint(); } }, 'Rodyti klaidas');
    root.append(board, h('div', { class: 'row' }, bMode, bChk, h('button', { class: 'btn alt', onclick: hint }, 'Užuomina (+30 s)')));
    const lineIdx = k => [...Array(n)].map((_, j) => k < n ? k * n + j : j * n + (k - n));
    const lineOK = k => { const a = lineIdx(k).map(i => st[i] === 1 ? 1 : 0); return clueOf(a).join() === (k < n ? P.rows[k] : P.cols[k - n]).join(); };
    function paint() {
      cel.forEach((e, i) => {
        e.className = 'ng-c' + e.dataset.b + (st[i] === 1 ? ' ng-f' : st[i] === 2 ? ' ng-x' : '') + (lock[i] ? ' ng-g' : '') + (hinted[i] ? ' ng-h' : '') +
          (i === sel ? ' ng-sel' : '') + (chk && ((st[i] === 1 && !P.sol[i]) || (st[i] === 2 && P.sol[i])) ? ' ng-w' : '');
      });
      const sr = (sel / n) | 0, sc = sel % n;
      rowEl.forEach((e, r) => { e.classList.toggle('ng-done', lineOK(r)); e.classList.toggle('ng-hl', r === sr); });
      colEl.forEach((e, c) => { e.classList.toggle('ng-done', lineOK(n + c)); e.classList.toggle('ng-hl', c === sc); });
      bMode.textContent = mode === 1 ? 'Režimas: ■ pildyti' : 'Režimas: ✕ žymėti';
      bChk.classList.toggle('acc', chk);
    }
    function apply(i, target, from) {
      if (over || lock[i] || hinted[i]) return;
      if (st[i] !== from && st[i] !== 0) return; // tempiant neperrašome kitokio žymėjimo
      st[i] = target;
    }
    const cellAt = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.dataset && e.dataset.i != null && board.contains(e) ? +e.dataset.i : -1; };
    board.addEventListener('contextmenu', e => e.preventDefault());
    board.addEventListener('pointerdown', e => {
      const i = cellAt(e.clientX, e.clientY); if (i < 0 || over) return;
      e.preventDefault();
      const m = e.button === 2 ? 2 : mode, from = st[i], target = from === m ? 0 : m;
      sel = i; drag = { target, from, last: i };
      apply(i, target, from); paint();
    });
    board.addEventListener('pointermove', e => {
      if (!drag) return;
      const i = cellAt(e.clientX, e.clientY); if (i < 0 || i === drag.last) return;
      drag.last = i; sel = i; apply(i, drag.target, drag.from); paint();
    });
    const end = () => { if (drag) { drag = null; test(); } };
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    function hint() {
      if (over) return;
      const wrong = st.map((s, i) => (s === 1 && !P.sol[i]) || (s === 2 && P.sol[i]) ? i : -1).filter(i => i >= 0);
      const empty = st.map((s, i) => s === 0 && P.sol[i] ? i : -1).filter(i => i >= 0);
      const pool = wrong.length ? wrong : empty; if (!pool.length) return;
      const i = pool.includes(sel) ? sel : IQ.pick(pool);
      st[i] = P.sol[i] ? 1 : 2; hinted[i] = true; hints++; sel = i;
      api.toast('Užuomina: +30 s'); paint(); status(); test();
    }
    function status() { api.status('⏱ ' + fmtT(time()) + (hints ? ' · užuominų: ' + hints : '') + ' · ' + n + '×' + n); }
    function test() {
      if (over) return;
      for (let k = 0; k < 2 * n; k++) if (!lineOK(k)) return;
      over = true; const ms = time(); status();
      st.forEach((s, i) => { if (!P.sol[i] && s === 1) st[i] = 0; }); paint();
      api.win('Paveikslėlis atkurtas per ' + fmtT(ms) + (hints ? ' (užuominų: ' + hints + ', po +30 s)' : '') + '.', ms);
    }
    api.key(e => {
      if (over || /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key, mv = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[k];
      if (mv) { e.preventDefault(); const j = sel + mv; if (j >= 0 && j < n * n && (Math.abs(mv) === n || ((j / n) | 0) === ((sel / n) | 0))) sel = j; paint(); }
      else if (k === ' ' || k === 'Enter') { if (e.target.tagName === 'BUTTON') return; e.preventDefault(); apply(sel, st[sel] === 1 ? 0 : 1, st[sel]); paint(); test(); }
      else if (k === 'x' || k === 'X') { apply(sel, st[sel] === 2 ? 0 : 2, st[sel]); paint(); test(); }
    });
    api.every(1000, () => { if (!over) status(); });
    paint(); status();
    return () => { window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
  }
});
})();
