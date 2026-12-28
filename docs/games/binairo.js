/* Binairo — dviejų spalvų tinklelis: ne daugiau dviejų iš eilės, po lygiai kiekvienoje linijoje, linijos nesikartoja. */
(function () {
'use strict';
const HINT_MS = 30000;
const fmtT = v => Math.floor(v / 60000) + ':' + String(Math.floor(v / 1000) % 60).padStart(2, '0');

// ok: ar langelio i reikšmė nepažeidžia taisyklių jo eilutėje ir stulpelyje (g: -1 tuščia, 0/1)
function ok(g, n, i) {
  const r = (i / n) | 0, c = i % n, v = g[i], half = n / 2;
  for (const [st, base, k] of [[1, r * n, c], [n, c, r]]) {
    let cnt = 0, full = true;
    for (let j = 0; j < n; j++) { const x = g[base + j * st]; if (x === v) cnt++; if (x < 0) full = false; }
    if (cnt > half) return false;
    for (let s = Math.max(0, k - 2); s <= Math.min(n - 3, k); s++) { const a = g[base + s * st]; if (a >= 0 && a === g[base + (s + 1) * st] && a === g[base + (s + 2) * st]) return false; }
    if (full) for (let o = 0; o < n; o++) { // užpildyta linija negali sutapti su kita užpildyta lygiagrečia linija
      if (o === (st === 1 ? r : c)) continue;
      const ob = st === 1 ? o * n : o; let same = true;
      for (let j = 0; j < n; j++) { const x = g[ob + j * st]; if (x < 0 || x !== g[base + j * st]) { same = false; break; } }
      if (same) return false;
    }
  }
  return true;
}
// Paprasta logika: langelis, kuriame viena spalva iškart pažeistų taisyklę, gauna kitą spalvą. false — prieštara.
function prop(g, n) {
  for (let ch = true; ch;) {
    ch = false;
    for (let i = 0; i < n * n; i++) if (g[i] < 0) {
      g[i] = 0; const a = ok(g, n, i); g[i] = 1; const b = ok(g, n, i); g[i] = -1;
      if (!a && !b) return false;
      if (!a || !b) { g[i] = a ? 0 : 1; ch = true; }
    }
  }
  return true;
}
const propSolves = (g0, n) => { const g = g0.slice(); return prop(g, n) && !g.includes(-1); };
function count(g0, n, limit, maxNodes = 20000) {
  let cnt = 0, nodes = 0;
  (function rec(g) {
    if (++nodes > maxNodes) { cnt = 99; return true; }
    if (!prop(g, n)) return false;
    const i = g.indexOf(-1);
    if (i < 0) { cnt++; return cnt >= limit; }
    for (const v of [0, 1]) { const h = g.slice(); h[i] = v; if (ok(h, n, i) && rec(h)) return true; }
    return false;
  })(g0.slice());
  return cnt;
}
function fullGrid(n) { // atsitiktinė taisyklinga pilna lenta (eilutė po eilutės)
  const rows = [];
  for (let m = 0; m < 1 << n; m++) {
    const a = [...Array(n)].map((_, j) => (m >> j) & 1);
    if (a.filter(x => x).length !== n / 2) continue;
    let bad = false; for (let j = 0; j + 2 < n; j++) if (a[j] === a[j + 1] && a[j] === a[j + 2]) bad = true;
    if (!bad) rows.push(a);
  }
  const g = [];
  const fits = (row, r) => {
    for (let c = 0; c < n; c++) {
      let ones = row[c]; for (let k = 0; k < r; k++) ones += g[k][c];
      if (ones > n / 2 || r + 1 - ones > n / 2) return false;
      if (r >= 2 && g[r - 1][c] === row[c] && g[r - 2][c] === row[c]) return false;
    }
    return !g.some(x => x.every((v, j) => v === row[j]));
  };
  let nodes = 0;
  (function rec(r) {
    if (r === n) { // stulpeliai neturi kartotis
      const cols = [...Array(n)].map((_, c) => g.map(x => x[c]).join(''));
      return new Set(cols).size === n;
    }
    if (++nodes > 50000) return false;
    for (const row of IQ.shuffle(rows.slice())) if (fits(row, r)) { g.push(row); if (rec(r + 1)) return true; g.pop(); }
    return false;
  })(0);
  return g.length === n ? g.flat() : fullGrid(n);
}
//             IQ 90 100 110 120 135 150
const SIZE  = [6,   6,  8,  8,  10, 12];
const EASY  = [1,   1,  1,  0,  0,  0];   // 1 — sprendžiama vien paprasta logika (be spėliojimo ir eilučių palyginimo)
const EXTRA = [6,   2,  3,  0,  0,  0];   // papildomai paliekami langeliai (mažėja per užduotis)
function gen(level, task) {
  const n = SIZE[level], sol = fullGrid(n), g = sol.slice(), t0 = Date.now();
  // 1) šaliname langelius, kol lenta sprendžiama paprasta logika; 2) sunkesniems lygiams — toliau, kol sprendinys vienintelis
  for (const i of IQ.shuffle([...Array(n * n).keys()])) { const v = g[i]; g[i] = -1; if (!propSolves(g, n)) g[i] = v; }
  if (!EASY[level]) for (const i of IQ.shuffle([...Array(n * n).keys()])) {
    if (g[i] < 0 || Date.now() - t0 > 850) continue;
    const v = g[i]; g[i] = -1; if (count(g, n, 2, 600) !== 1) g[i] = v;
  }
  let extra = Math.max(0, EXTRA[level] - Math.floor(task / 2));
  for (const i of IQ.shuffle([...Array(n * n).keys()])) if (extra > 0 && g[i] < 0) { g[i] = sol[i]; extra--; }
  return { n, sol, g };
}

IQ.register({
  id: 'binairo',
  name: 'Binairo',
  cat: 'logika',
  desc: 'Nuspalvink tinklelį dviem spalvomis pagal tris paprastas taisykles.',
  skill: 'Loginė dedukcija',
  rules: '<p>Kiekvieną langelį nuspalvink <b>oranžine</b> arba <b>mėlyna</b> spalva:</p><ul><li>daugiau nei du tos pačios spalvos langeliai iš eilės (horizontaliai ar vertikaliai) negalimi;</li><li>kiekvienoje eilutėje ir stulpelyje abiejų spalvų po lygiai;</li><li>dvi eilutės (ar du stulpeliai) negali būti visiškai vienodi.</li></ul><p>Sprendinys vienintelis. Žemesniuose lygiuose užtenka paprastų išvadų, aukštesniuose reikės lyginti eilutes ir galvoti keliais žingsniais į priekį.</p><p><b>Valdymas:</b> spausk langelį: tuščias → oranžinis → mėlynas → tuščias. Klaviatūra: rodyklės, 1 — oranžinis, 2 — mėlynas, 0/Backspace — trinti, tarpas — keisti. Taisyklių pažeidimai pažymimi raudonu rėmeliu; „Rodyti klaidas“ parodo, kurie langeliai nesutampa su sprendiniu, „Užuomina“ teisingai nuspalvina vieną langelį (+30 s).</p>',
  lowerBetter: true, fmt: fmtT,
  icon: '<circle cx="12" cy="12" r="5" fill="currentColor"/><circle cx="28" cy="12" r="5"/><circle cx="12" cy="28" r="5"/><circle cx="28" cy="28" r="5" fill="currentColor"/>',
  gen, count, propSolves,
  start(root, api) {
    const { h } = IQ;
    const P = gen(api.level, api.task), n = P.n;
    IQ.css('bn', `.bn-b{display:grid;width:min(94vw,${Math.min(520, n * 56)}px);gap:3px;background:var(--line);padding:3px;border-radius:10px;touch-action:manipulation;user-select:none}
.bn-c{aspect-ratio:1;border:0;padding:0;background:var(--card);border-radius:5px;display:grid;place-items:center;cursor:pointer}
.bn-c i{display:block;width:76%;height:76%;border-radius:50%}
.bn-c.bn-o i{background:var(--accent)}.bn-c.bn-u i{background:var(--p2l)}
.bn-c.bn-g i{width:84%;height:84%;border-radius:22%}
.bn-c.bn-h i{box-shadow:0 0 0 3px var(--good)}
.bn-c.bn-sel{outline:3px solid var(--accent2);outline-offset:-1px}
.bn-c.bn-x{box-shadow:inset 0 0 0 3px var(--bad)}
.bn-c.bn-w{background:color-mix(in srgb,var(--bad) 22%,var(--card))}
.bn-cnt{font-size:14px;color:var(--muted)}`);
    const v = P.g.slice(), given = P.g.map(x => x >= 0), hinted = [];
    let sel = v.indexOf(-1), chk = false, hints = 0, over = false;
    const t0 = Date.now(), time = () => Date.now() - t0 + hints * HINT_MS;
    const board = h('div', { class: 'bn-b', style: { gridTemplateColumns: `repeat(${n},1fr)` }, role: 'grid', 'aria-label': 'Binairo lenta' });
    const els = v.map((_, i) => { const b = h('div', { class: 'bn-c', role: 'gridcell', 'aria-label': 'Langelis ' + (((i / n) | 0) + 1) + ',' + ((i % n) + 1), onclick: () => { sel = i; cycle(i); } }, h('i')); board.append(b); return b; });
    const info = h('div', { class: 'bn-cnt' });
    const bChk = h('button', { class: 'btn alt', onclick: () => { chk = !chk; paint(); } }, 'Rodyti klaidas');
    root.append(board, info, h('div', { class: 'row' }, bChk, h('button', { class: 'btn alt', onclick: hint }, 'Užuomina (+30 s)')));
    function violations() { // langeliai, pažeidžiantys taisykles (trys iš eilės, per daug vienos spalvos, vienodos pilnos linijos)
      const bad = new Set();
      for (const st of [1, n]) for (let k = 0; k < n; k++) {
        const idx = [...Array(n)].map((_, j) => st === 1 ? k * n + j : j * n + k), vals = idx.map(i => v[i]);
        for (let j = 0; j + 2 < n; j++) if (vals[j] >= 0 && vals[j] === vals[j + 1] && vals[j] === vals[j + 2]) [0, 1, 2].forEach(d => bad.add(idx[j + d]));
        for (const col of [0, 1]) if (vals.filter(x => x === col).length > n / 2) idx.forEach(i => { if (v[i] === col) bad.add(i); });
        if (!vals.includes(-1)) for (let o = k + 1; o < n; o++) {
          const oi = [...Array(n)].map((_, j) => st === 1 ? o * n + j : j * n + o);
          if (oi.every((i, j) => v[i] === vals[j])) idx.concat(oi).forEach(i => bad.add(i));
        }
      }
      return bad;
    }
    function paint() {
      const bad = violations();
      els.forEach((e, i) => {
        e.className = 'bn-c' + (v[i] === 0 ? ' bn-o' : v[i] === 1 ? ' bn-u' : '') + (given[i] ? ' bn-g' : '') + (hinted[i] ? ' bn-h' : '') +
          (i === sel ? ' bn-sel' : '') + (bad.has(i) ? ' bn-x' : '') + (chk && v[i] >= 0 && v[i] !== P.sol[i] ? ' bn-w' : '');
      });
      bChk.classList.toggle('acc', chk);
      info.textContent = 'Užpildyta ' + v.filter(x => x >= 0).length + ' / ' + n * n;
    }
    function set(i, x) {
      if (over || given[i] || hinted[i]) return;
      v[i] = x; paint(); test();
    }
    const cycle = i => { if (!given[i] && !hinted[i]) set(i, v[i] === -1 ? 0 : v[i] === 0 ? 1 : -1); else paint(); };
    function hint() {
      if (over) return;
      const bad = v.map((x, i) => x !== P.sol[i] ? i : -1).filter(i => i >= 0);
      if (!bad.length) return;
      const i = bad.includes(sel) ? sel : IQ.pick(bad);
      v[i] = P.sol[i]; hinted[i] = true; hints++; sel = i; api.toast('Užuomina: +30 s'); paint(); status(); test();
    }
    function status() { api.status('⏱ ' + fmtT(time()) + (hints ? ' · užuominų: ' + hints : '') + ' · ' + n + '×' + n); }
    function test() {
      if (over || v.some((x, i) => x !== P.sol[i])) return;
      over = true; const ms = time(); status();
      api.win('Išspręsta per ' + fmtT(ms) + (hints ? ' (užuominų: ' + hints + ', po +30 s)' : '') + '.', ms);
    }
    api.key(e => {
      if (over || /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key, mv = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[k];
      if (sel < 0) sel = 0;
      if (mv) { e.preventDefault(); const j = sel + mv; if (j >= 0 && j < n * n && (Math.abs(mv) === n || ((j / n) | 0) === ((sel / n) | 0))) sel = j; paint(); }
      else if (k === '1') set(sel, 0);
      else if (k === '2') set(sel, 1);
      else if (k === '0' || k === 'Backspace' || k === 'Delete') { e.preventDefault(); set(sel, -1); }
      else if (k === ' ') { e.preventDefault(); cycle(sel); }
    });
    api.every(1000, () => { if (!over) status(); });
    paint(); status();
  }
});
})();
