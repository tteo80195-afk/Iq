/* Laisvos ląstelės (FreeCell) — pasjansas su laisvomis ląstelėmis, išdalijimai patikrinti sprendėju. */
(function () {
'use strict';
// Korta = 0..51: rūšis S = c/13|0 (♠♥♦♣), rangas R = c%13+1 (A=1 … K=13)
const R = c => c % 13 + 1, S = c => c / 13 | 0, RED = c => { const s = c / 13 | 0; return s === 1 || s === 2; };
// fc — laisvų ląstelių skaičius; lo/hi — leidžiamas sprendėjo pastangų (išplėstų būsenų) intervalas: kuo daugiau, tuo painesnis išdalijimas
const LV = [
  { fc: 4, lo: 0, hi: 100, cap: 30000 },
  { fc: 4, lo: 100, hi: 3000, cap: 30000 },
  { fc: 3, lo: 0, hi: 3000, cap: 40000 },
  { fc: 3, lo: 300, hi: 1e9, cap: 40000 },
  { fc: 2, lo: 100, hi: 1e9, cap: 60000 },
  { fc: 1, lo: 0, hi: 1e9, cap: 80000 }
];
const TAB = [[17,22,1,14,0,9,3,7,1,2],[0,0,2,0,1,1,1,2,1,0],[0,0,1,0,0,0,0,0,0,1],[0,2,2,1,1,0,1,0,1,0],[2,0,3,0,1,0,0,1,0,0],[1,3,14,9,0,3,0,3,0,12]];

function deal(rnd, fc) {
  const d = [...Array(52).keys()];
  for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  const cols = [[], [], [], [], [], [], [], []];
  d.forEach((c, i) => cols[i % 8].push(c));
  return { cols, cells: Array(fc).fill(-1), found: [0, 0, 0, 0] };
}
const clone = st => ({ cols: st.cols.map(c => c.slice()), cells: st.cells.slice(), found: st.found.slice() });
const onTop = (a, b) => R(b) === R(a) + 1 && RED(a) !== RED(b); // a galima dėti ant b
const toF = (st, c) => st.found[S(c)] === R(c) - 1;
function safe(st, c) { const r = R(c); if (r <= 2) return true; const o = RED(c) ? [0, 3] : [1, 2]; return st.found[o[0]] >= r - 1 && st.found[o[1]] >= r - 1; }
// kiek viršutinių kortų stulpelyje sudaro taisyklingą seką
function runLen(col) { let n = col.length ? 1 : 0; while (n < col.length && onTop(col[col.length - n], col[col.length - n - 1])) n++; return n; }
const freeCells = st => st.cells.filter(x => x < 0).length;
const emptyCols = st => st.cols.filter(c => !c.length).length;
const maxMove = (st, toEmpty) => (freeCells(st) + 1) * 2 ** (emptyCols(st) - (toEmpty ? 1 : 0));
function applyM(st, m) {
  let cs;
  if (m.a === 'c') cs = st.cols[m.i].splice(st.cols[m.i].length - (m.n || 1));
  else { cs = [st.cells[m.i]]; st.cells[m.i] = -1; }
  if (m.b === 'h') st.found[S(cs[0])]++;
  else if (m.b === 'x') st.cells[m.j] = cs[0];
  else st.cols[m.j].push(...cs);
  return st;
}
function autoSafe(st, path) {
  for (let again = true; again;) {
    again = false;
    for (let i = 0; i < 8; i++) { const col = st.cols[i]; if (col.length) { const c = col[col.length - 1]; if (toF(st, c) && safe(st, c)) { const m = { a: 'c', i, b: 'h' }; applyM(st, m); if (path) path.push(m); again = true; } } }
    for (let i = 0; i < st.cells.length; i++) { const c = st.cells[i]; if (c >= 0 && toF(st, c) && safe(st, c)) { const m = { a: 'x', i, b: 'h' }; applyM(st, m); if (path) path.push(m); again = true; } }
  }
}
function gen(st) {
  const mv = [], fe = st.cols.findIndex(c => !c.length), fx = st.cells.indexOf(-1);
  const m1 = maxMove(st, false), m0 = maxMove(st, true);
  for (let i = 0; i < 8; i++) {
    const col = st.cols[i]; if (!col.length) continue;
    const top = col[col.length - 1], rl = runLen(col);
    if (toF(st, top)) mv.push({ a: 'c', i, b: 'h' });
    for (let j = 0; j < 8; j++) {
      if (j === i) continue;
      const tc = st.cols[j];
      if (tc.length) {
        const t = tc[tc.length - 1];
        // kiek kortų reikia perkelti, kad sekos galva tiktų ant t
        const n = R(t) - R(top);
        if (n >= 1 && n <= rl && n <= m1 && onTop(col[col.length - n], t)) mv.push({ a: 'c', i, n, b: 'c', j });
      } else if (j === fe && rl < col.length) {
        const n = Math.min(rl, m0);
        mv.push({ a: 'c', i, n, b: 'c', j });
        if (n > 1) mv.push({ a: 'c', i, n: 1, b: 'c', j });
      }
    }
    if (fx >= 0) mv.push({ a: 'c', i, b: 'x', j: fx });
  }
  for (let i = 0; i < st.cells.length; i++) {
    const c = st.cells[i]; if (c < 0) continue;
    if (toF(st, c)) mv.push({ a: 'x', i, b: 'h' });
    for (let j = 0; j < 8; j++) {
      const tc = st.cols[j];
      if (tc.length ? onTop(c, tc[tc.length - 1]) : j === fe) mv.push({ a: 'x', i, b: 'c', j });
    }
  }
  return mv;
}
// euristika: likusios kortos, kortos, užgulusios mažesnes, užimtos ląstelės
function heur(st) {
  let h = 0;
  for (const col of st.cols) {
    let mn = 99;
    for (let j = 0; j < col.length; j++) { const r = R(col[j]); if (r > mn) h += 1; else mn = r; if (j && !onTop(col[j], col[j - 1])) h += 0.5; }
  }
  const home = st.found[0] + st.found[1] + st.found[2] + st.found[3];
  return h + (52 - home) * 0.7 + (st.cells.length - freeCells(st)) * 0.6 - emptyCols(st) * 0.8;
}
const key = st => st.cols.map(c => String.fromCharCode(...c.map(x => x + 48))).sort().join(',') + '|' + st.cells.filter(x => x >= 0).sort((a, b) => a - b).join('.');
function solve(st0, cap) {
  const s0 = clone(st0), p0 = []; autoSafe(s0, p0);
  const heap = [], seen = new Set([key(s0)]);
  const push = n => { heap.push(n); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { let i = 0; for (;;) { let l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l].f < (m === i ? last.f : heap[m].f)) m = l; if (r < heap.length && heap[r].f < (m === i ? last.f : heap[m].f)) m = r; if (m === i) break; heap[i] = heap[m]; i = m; } heap[i] = last; } return top; };
  push({ st: s0, par: null, mv: p0, g: 0, f: heur(s0) });
  let nodes = 0;
  while (heap.length && nodes < cap) {
    const n = pop(); nodes++;
    const st = n.st;
    if (st.found[0] + st.found[1] + st.found[2] + st.found[3] === 52) {
      const path = []; for (let x = n; x; x = x.par) path.unshift(...x.mv);
      return { ok: true, nodes, path };
    }
    for (const m of gen(st)) {
      const ns = applyM(clone(st), m), mv = [m]; autoSafe(ns, mv);
      const k = key(ns); if (seen.has(k)) continue; seen.add(k);
      push({ st: ns, par: n, mv, g: n.g + 1, f: heur(ns) + (n.g + 1) * 0.05 });
    }
  }
  return { ok: false, nodes };
}
function generate(L, T, seed, limit) {
  const cfg = LV[L], t0 = Date.now();
  let a = (TAB && TAB[L] && TAB[L][T]) || 0;
  // rampa lygyje: vėlesnės užduotys — painesni išdalijimai (didesnė apatinė pastangų riba)
  const lo = cfg.lo + (cfg.lo ? T * 20 : 0), hi = cfg.hi;
  for (let tries = 0; tries < 1000; tries++, a++) {
    const st = deal(IQ.seeded(IQ.hashStr(seed + ':' + a)), cfg.fc);
    const r = solve(st, Math.min(cfg.cap, hi + 1));
    if (r.ok && r.nodes >= lo && r.nodes <= hi) return { st, sol: r.path, a, nodes: r.nodes, fc: cfg.fc };
    if (Date.now() - t0 > (limit || 3500)) break;
  }
  for (a = 1000; ; a++) {
    const st = deal(IQ.seeded(IQ.hashStr(seed + ':' + a)), 4), r = solve(st, 30000);
    if (r.ok) return { st, sol: r.path, a, nodes: r.nodes, fc: 4, fallback: true };
  }
}

const AUTO_KEY = 'iq-solit-auto';
IQ.register({
  id: 'laisvos',
  name: 'Laisvos ląstelės',
  cat: 'kortu',
  desc: 'FreeCell: visos kortos atverstos — sudėliok jas į namus pasinaudodamas laisvomis ląstelėmis.',
  skill: 'Planavimas',
  rules: `<p>Visos 52 kortos išdalytos į 8 stulpelius ir matomos. Tikslas — sudėti jas į 4 namų krūveles (viršuje dešinėje) pagal rūšis nuo tūzo iki karaliaus.</p>
  <p>Stulpeliuose kortas dėk mažėjančia tvarka keisdamas spalvą (raudona ant juodos ir atvirkščiai). Į laisvą ląstelę (viršuje kairėje) galima padėti bet kurią vieną kortą. Į tuščią stulpelį — bet kurią kortą arba seką. Iš karto perkelti galima tiek kortų iš sekos, kiek leidžia laisvos vietos: (laisvos ląstelės + 1) × 2<sup>tušti stulpeliai</sup>.</p>
  <p>Valdymas: spustelėk kortą (pažymima ji ir visa seka virš jos), tada stulpelį, ląstelę ar namus. Du kartus spustelėjus kortą ji keliauja į namus. „Atšaukti“ (Z), „Užuomina“ (H) — sprendėjo siūlomas ėjimas, „Auto“ — akivaizdžios kortos pačios keliauja į namus.</p>
  <p>Lygiai: 1 lygis — 4 ląstelės, labai lengvi išdalijimai; 2 lygis — 4 ląstelės; 3 lygis — 3 ląstelės; 4 lygis — 3 ląstelės, painesni išdalijimai; 5 lygis — 2 ląstelės; 6 lygis — tik 1 ląstelė. Kiekvienas išdalijimas patikrintas sprendėju. Rezultatas — ėjimų skaičius.</p>`,
  unit: 'ėj.',
  lowerBetter: true,
  icon: '<rect x="4" y="5" width="8" height="11" rx="1.5"/><rect x="16" y="5" width="8" height="11" rx="1.5" stroke-dasharray="2 2"/><rect x="28" y="5" width="8" height="11" rx="1.5" fill="currentColor"/><rect x="8" y="20" width="10" height="14" rx="1.5"/><rect x="22" y="20" width="10" height="14" rx="1.5"/>',
  _t: { deal, solve, generate, LV, applyM, clone, maxMove, runLen },
  start(root, api) {
    const { h } = IQ, C = IQ.cards;
    IQ.css('laisvos', `
.fc{--cw:min(64px,calc((min(100vw,980px) - 80px)/8));max-width:620px;padding:8px;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.fc .crd .cr i{display:inline;font-size:max(12px,calc(var(--w)*.22))}
.fc-row{display:grid;grid-template-columns:repeat(8,var(--cw));justify-content:space-between;align-items:start}
.fc-col{position:relative;min-height:calc(var(--cw)*1.4)}
.fc-col>.crd,.fc-col>.crd-slot{position:absolute;left:0}
.fc-tab{margin-top:10px}
.fc .crd-slot.cell{border-style:solid}
.fc-bar{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}
.fc-bar label{display:flex;gap:6px;align-items:center;min-height:44px;font-weight:500}
.fc-bar input{width:20px;height:20px}`);
    const L = api.level, T = api.task;
    const wait = h('p', { class: 'info' }, 'Dalijamos kortos ir sprendėju tikrinama, ar pasjansą galima išspręsti…');
    root.append(wait);
    let st, moves = 0, hist = [], sel = null, hint = null, fin = false, auto = (()=>{ try { return localStorage.getItem(AUTO_KEY) !== '0'; } catch (e) { return true; } })(), capH = 30000;
    const memo = new Map();
    const felt = h('div', { class: 'felt fc' }), msg = h('p', { class: 'note', style: { margin: 0, textAlign: 'center', minHeight: '1.4em' } });
    const bUndo = h('button', { class: 'btn alt', onclick: undo }, 'Atšaukti');
    const bHint = h('button', { class: 'btn alt', onclick: showHint }, 'Užuomina');
    const cb = h('input', { type: 'checkbox', onchange: () => { auto = cb.checked; try { localStorage.setItem(AUTO_KEY, auto ? '1' : '0'); } catch (e) {} if (auto && st) { autoSafe(st); draw(); check(); } } });
    cb.checked = auto;
    const bGive = h('button', { class: 'btn alt', onclick: () => { if (!api.ended && !fin) { fin = true; api.lose('Pasidavei. Šį išdalijimą buvo galima išspręsti — pabandyk dar kartą!'); } } }, 'Pasiduoti');
    const sKey = s => s.cols.map(c => c.join('.')).join('/') + '|' + s.cells.join('.');
    function remember(s0, path) { const s = clone(s0); for (const m of path) { memo.set(sKey(s), m); applyM(s, m); } }

    api.after(30, () => {
      const g = generate(L, T, api.seed);
      st = g.st; capH = LV[L].cap; remember(st, g.sol);
      wait.remove();
      root.append(felt, msg, h('div', { class: 'fc-bar' }, bUndo, bHint, h('label', null, cb, 'Auto'), bGive));
      if (g.fallback) msg.textContent = 'Šiai užduočiai parinktas lengvesnis išdalijimas.';
      if (auto) autoSafe(st);
      draw();
    });
    const toCard = c => ({ r: R(c) === 1 ? 14 : R(c), s: S(c), id: c });
    const selCard = l => l.z === 't' ? st.cols[l.i][l.j] : l.z === 'x' ? st.cells[l.i] : -1;
    function validRun(i, j) { const col = st.cols[i]; for (let k = j + 1; k < col.length; k++) if (!onTop(col[k], col[k - 1])) return false; return true; }
    // vartotojo ėjimas iš pažymėtos vietos į dst ({z:'t'|'c',i} / {z:'x',i} / {z:'f'})
    function tryMove(src, dst) {
      let m = null;
      if (dst.z === 'f') {
        if (src.z === 't' && src.j === st.cols[src.i].length - 1 && toF(st, st.cols[src.i][src.j])) m = { a: 'c', i: src.i, b: 'h' };
        if (src.z === 'x' && toF(st, st.cells[src.i])) m = { a: 'x', i: src.i, b: 'h' };
      } else if (dst.z === 'x') {
        const j = st.cells[dst.i] < 0 ? dst.i : st.cells.indexOf(-1);
        if (j >= 0 && src.z === 't' && src.j === st.cols[src.i].length - 1) m = { a: 'c', i: src.i, b: 'x', j };
      } else {
        const tc = st.cols[dst.i], c = selCard(src);
        if (src.z === 't' && src.i === dst.i) return false;
        if (tc.length && !onTop(c, tc[tc.length - 1])) return false;
        if (src.z === 'x') m = { a: 'x', i: src.i, b: 'c', j: dst.i };
        else {
          const n = st.cols[src.i].length - src.j, mx = maxMove(st, !tc.length);
          if (n > mx) { api.toast(`Galima perkelti tik ${mx} k. — trūksta laisvų vietų`); return false; }
          m = { a: 'c', i: src.i, n, b: 'c', j: dst.i };
        }
      }
      if (!m) return false;
      hist.push({ s: clone(st), moves }); moves++; sel = null; hint = null;
      applyM(st, m);
      if (auto) autoSafe(st);
      draw(); check(); return true;
    }
    function check() {
      if (!fin && st.found.reduce((a, b) => a + b, 0) === 52) { fin = true; draw(); api.after(350, () => api.win(`Visos kortos namuose per ${moves} ėj.!`, moves)); }
    }
    function undo() { if (fin || api.ended || !hist.length) return; const x = hist.pop(); st = x.s; moves = x.moves; sel = null; hint = null; draw(); }
    function click(l) {
      if (fin || api.ended || !st) return;
      if (sel) {
        const same = sel.z === l.z && sel.i === l.i && (l.z !== 't' || sel.j === l.j);
        if (same) { const s = sel; sel = null; if (!tryMove(s, { z: 'f' })) draw(); return; }
        const dst = l.z === 'f' ? { z: 'f' } : l.z === 'x' ? { z: 'x', i: l.i } : { z: 't', i: l.i };
        if (tryMove(sel, dst)) return;
      }
      sel = null;
      if (l.z === 't' && l.j < st.cols[l.i].length && validRun(l.i, l.j)) sel = l;
      else if (l.z === 'x' && st.cells[l.i] >= 0) sel = l;
      draw();
    }
    function showHint() {
      if (fin || api.ended || !st) return;
      let m = memo.get(sKey(st));
      if (!m) { const r = solve(st, capH); if (r.ok) { remember(st, r.path); m = r.path[0]; } }
      sel = null; msg.textContent = '';
      if (!m) { msg.textContent = 'Sprendėjas neranda laiminčio tęsinio iš šios padėties — verta atšaukti kelis ėjimus.'; hint = gen(st)[0] || null; }
      else hint = m;
      draw();
    }
    function draw() {
      if (!st) return;
      felt.innerHTML = '';
      const H = hint || {};
      const top = h('div', { class: 'fc-row' });
      st.cells.forEach((c, i) => {
        const isSrc = H.a === 'x' && H.i === i, isDst = H.b === 'x' && H.j === i;
        const e = c >= 0 ? C.el(toCard(c), { onclick: () => click({ z: 'x', i }), cls: sel && sel.z === 'x' && sel.i === i ? 'sel' : isSrc ? 'hint' : '' })
          : C.slot('', () => click({ z: 'x', i }));
        if (c < 0) { e.classList.add('cell'); e.setAttribute('aria-label', 'Laisva ląstelė'); }
        if (isDst) e.classList.add('drop');
        top.append(h('div', { class: 'fc-col' }, e));
      });
      for (let k = st.cells.length; k < 4; k++) top.append(h('div'));
      const hc = H.b === 'h' ? (H.a === 'c' ? st.cols[H.i][st.cols[H.i].length - 1] : st.cells[H.i]) : -1;
      for (let s = 0; s < 4; s++) {
        const f = st.found[s];
        const e = f ? C.el(toCard(s * 13 + f - 1), { onclick: () => click({ z: 'f', i: s }) }) : C.slot(C.SUITS[s], () => click({ z: 'f', i: s }));
        if (hc >= 0 && S(hc) === s) e.classList.add('drop');
        top.append(h('div', { class: 'fc-col' }, e));
      }
      const tab = h('div', { class: 'fc-row fc-tab' });
      for (let i = 0; i < 8; i++) {
        const col = st.cols[i];
        const step = col.length > 12 ? Math.max(.26, 4.6 / (col.length - 1)) : .38;
        const ce = h('div', { class: 'fc-col', onclick: ev => { if (ev.target === ce) click({ z: 'c', i }); } });
        const isDst = H.b === 'c' && H.j === i;
        if (!col.length) { const sl = C.slot('', () => click({ z: 'c', i })); if (isDst) sl.classList.add('drop'); ce.append(sl); }
        col.forEach((c, j) => {
          const isSel = sel && sel.z === 't' && sel.i === i && j >= sel.j;
          const isSrc = H.a === 'c' && H.i === i && j >= col.length - (H.b === 'c' ? H.n || 1 : 1);
          const e = C.el(toCard(c), { onclick: () => click({ z: 't', i, j }), cls: isSel ? 'sel' : isSrc ? 'hint' : isDst && j === col.length - 1 ? 'drop' : '' });
          e.style.top = `calc(var(--cw)*${(j * step).toFixed(3)})`;
          ce.append(e);
        });
        ce.style.height = `calc(var(--cw)*${(Math.max(0, col.length - 1) * step + 1.4).toFixed(3)})`;
        tab.append(ce);
      }
      felt.append(top, tab);
      const home = st.found.reduce((a, b) => a + b, 0);
      api.status(`Ėjimai: ${moves} · Namuose: ${home}/52 · Laisvos ląstelės: ${freeCells(st)}/${st.cells.length} · Galima kelti: ${maxMove(st, false)} k.`);
      bUndo.disabled = !hist.length || fin;
    }
    api.key(ev => {
      if (ev.target.closest && ev.target.closest('input,select,textarea')) return;
      const k = ev.key.toLowerCase();
      if (k === 'z' || k === 'backspace') { ev.preventDefault(); undo(); }
      else if (k === 'h') { ev.preventDefault(); showHint(); }
      else if (k === 'escape') { sel = null; hint = null; draw(); }
    });
  }
});
})();
