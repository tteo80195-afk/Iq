/* Voras (Spider) — dviejų kaladžių pasjansas, išdalijimai patikrinti sprendėju. */
(function () {
'use strict';
// Korta = rūšis*13 + rangas-1 (A=1 … K=13); 104 kortos (1, 2 arba 4 rūšys, kiekviena atitinkamai kartojama)
const R = c => c % 13 + 1, S = c => c / 13 | 0;
function deal(rnd, ns) {
  const d = [];
  for (let k = 0; k < 104; k++) d.push(((k / 13 | 0) % ns) * 13 + k % 13);
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  const cols = [], down = []; let n = 0;
  for (let i = 0; i < 10; i++) { const m = i < 4 ? 6 : 5; cols.push(d.slice(n, n + m)); n += m; down.push(m - 1); }
  return { cols, down, stock: d.slice(n), sp: 0, done: 0 };
}
const seq = (a, b) => S(a) === S(b) && R(a) === R(b) + 1;
function runStartC(col, dn) { let j = col.length - 1; while (j > dn && seq(col[j - 1], col[j])) j--; return j; }
function colH(col, dn) {
  let h = dn * 2.5;
  for (let j = dn + 1; j < col.length; j++) if (!seq(col[j - 1], col[j])) h += R(col[j - 1]) === R(col[j]) + 1 ? 1 : 2.2;
  return col.length ? h : -2;
}
const colK = (col, dn) => dn + String.fromCharCode.apply(null, col.map(x => x + 48));
// internal node state
function mk(st) { const s = { cols: st.cols.map(c => c.slice()), down: st.down.slice(), stock: st.stock, sp: st.sp, done: st.done, ks: [], hs: [] }; for (let i = 0; i < 10; i++) upd(s, i); return s; }
function upd(s, i) { s.ks[i] = colK(s.cols[i], s.down[i]); s.hs[i] = colH(s.cols[i], s.down[i]); }
function child(s) { return { cols: s.cols.slice(), down: s.down.slice(), stock: s.stock, sp: s.sp, done: s.done, ks: s.ks.slice(), hs: s.hs.slice() }; }
function fix(s, i, path) { // flip + remove completed run
  let col = s.cols[i];
  if (col.length >= 13 && R(col[col.length - 1]) === 1 && col.length - runStartC(col, s.down[i]) >= 13) { if (path) path.push({ t: 'x', i, suit: S(col[col.length - 1]) }); col.length -= 13; s.done++; }
  if (s.down[i] >= col.length) s.down[i] = Math.max(0, col.length - 1);
  upd(s, i);
}
function step(s, m, path) { // returns new state
  const n = child(s);
  if (m.t === 'd') { for (let i = 0; i < 10; i++) { n.cols[i] = n.cols[i].concat([n.stock[n.sp * 10 + i]]); } n.sp++; for (let i = 0; i < 10; i++) fix(n, i, path); }
  else { const a = n.cols[m.i], run = a.slice(m.j); n.cols[m.i] = a.slice(0, m.j); n.cols[m.to] = n.cols[m.to].concat(run); fix(n, m.i, path); fix(n, m.to, path); }
  return n;
}
function gen(s) {
  const mv = []; const fe = s.cols.findIndex(c => !c.length);
  for (let i = 0; i < 10; i++) {
    const col = s.cols[i]; if (!col.length) continue;
    const dn = s.down[i], rs = runStartC(col, dn), x = col[rs], rev = rs === dn && dn > 0, nat = rs > dn && R(col[rs - 1]) === R(x) + 1;
    for (let t = 0; t < 10; t++) {
      if (t === i) continue; const tc = s.cols[t]; if (!tc.length) continue;
      const top = tc[tc.length - 1]; if (R(top) !== R(x) + 1) continue;
      const same = S(top) === S(x);
      mv.push({ t: 'm', i, j: rs, to: t, pr: same ? 100 + (rev ? 20 : 0) - (nat ? 10 : 0) : rev ? 60 : nat ? 1 : 40 });
    }
    if (fe >= 0 && rs > 0) { mv.push({ t: 'm', i, j: rs, to: fe, pr: 20 + (rev ? 25 : 0) }); if (col.length - 1 > rs) mv.push({ t: 'm', i, j: col.length - 1, to: fe, pr: 10 }); }
  }
  return mv;
}
const heur = s => { let h = 0; for (let i = 0; i < 10; i++) h += s.hs[i]; return h + (5 - s.sp) * 12 + (8 - s.done) * 2; };
const key = s => s.ks.slice().sort().join(',') + s.sp;
function solve(st0, cap, K, SC) {
  K = K || 4; SC = SC || 3000;
  const seen = new Set();
  let nodes = 0;
  const push = (heap, n) => { heap.push(n); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; };
  const pop = heap => { const top = heap[0], last = heap.pop(); if (heap.length) { let i = 0; for (;;) { let l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l].f < (m === i ? last.f : heap[m].f)) m = l; if (r < heap.length && heap[r].f < (m === i ? last.f : heap[m].f)) m = r; if (m === i) break; heap[i] = heap[m]; i = m; } heap[i] = last; } return top; };
  const pathOf = n => { const p = []; for (let x = n; x; x = x.par) p.unshift(...x.mv); return p; };
  function stage(st, pre) {
    const heap = [], cands = [];
    push(heap, { st, par: null, mv: [], f: heur(st) }); seen.add(key(st));
    let local = 0;
    while (heap.length && local < SC && nodes < cap) {
      const n = pop(heap); nodes++; local++;
      if (n.st.done === 8) return pre.concat(pathOf(n));
      if (n.st.sp < 5 && n.st.cols.every(c => c.length)) { const mv = [{ t: 'd' }], ds = step(n.st, mv[0], mv); cands.push({ n, ds, mv, v: heur(ds) }); }
      for (const m of gen(n.st)) {
        const mv = [m], ns = step(n.st, m, mv);
        const k = key(ns); if (seen.has(k)) continue; seen.add(k);
        push(heap, { st: ns, par: n, mv, f: heur(ns) - m.pr * 0.001 });
      }
    }
    cands.sort((a, b) => a.v - b.v);
    const used = new Set(); let tried = 0;
    for (const c of cands) {
      if (tried >= K || nodes >= cap) break;
      const k = key(c.ds); if (used.has(k) || seen.has(k)) continue; used.add(k); seen.add(k); tried++;
      const r = stage(c.ds, pre.concat(pathOf(c.n), c.mv));
      if (r) return r;
    }
    return null;
  }
  const path = stage(mk(st0), []);
  return path ? { ok: true, nodes, path: path.map(({ pr, ...m }) => m) } : { ok: false, nodes };
}
// ns — rūšių skaičius; ok:[K,SC,cap] — sprendėjo nustatymai, su kuriais išdalijimas turi būti išspręstas;
// hard:[K,SC] (nuo užduoties ht) — su tokiu greitu sprendėju išdalijimas NETURI būti išsprendžiamas (painesnis); mn — min. sprendėjo pastangos
const LV = [
  { ns: 1, ok: [1, 30, 3000] },
  { ns: 1, ok: [4, 1000, 30000], hard: [1, 100], ht: 4 },
  { ns: 2, ok: [1, 150, 5000] },
  { ns: 2, ok: [4, 1500, 40000], hard: [2, 300], ht: 4 },
  { ns: 4, ok: [4, 3000, 60000] },
  { ns: 4, ok: [4, 3000, 100000], mn: 15000, mt: 3 }
];
const TAB = [[2,0,1,1,1,0,4,0,0,2],[0,0,0,0,36,30,0,31,104,73],[1,2,0,0,0,0,6,0,2,1],[0,0,0,0,1,4,0,1,2,1],[2,2,3,1,5,0,1,6,1,0],[1,0,1,0,3,2,1,2,2,1]];
function generate(L, T, seed, limit) {
  const cfg = LV[L], t0 = Date.now();
  let a = (TAB && TAB[L] && TAB[L][T]) || 0;
  for (let tries = 0; tries < 1000; tries++, a++) {
    const st = deal(IQ.seeded(IQ.hashStr(seed + ':' + a)), cfg.ns);
    if (cfg.hard && T >= cfg.ht && solve(st, 3000, cfg.hard[0], cfg.hard[1]).ok) continue;
    const r = solve(st, cfg.ok[2], cfg.ok[0], cfg.ok[1]);
    if (r.ok && (!cfg.mn || T < cfg.mt || r.nodes >= cfg.mn)) return { st, sol: r.path, a, nodes: r.nodes, ns: cfg.ns };
    if (Date.now() - t0 > (limit || 3500)) break;
  }
  for (a = 1000; ; a++) {
    const st = deal(IQ.seeded(IQ.hashStr(seed + ':' + a)), 1), r = solve(st, 30000, 4, 1000);
    if (r.ok) return { st, sol: r.path, a, nodes: r.nodes, ns: 1, fallback: true };
  }
}

IQ.register({
  id: 'voras',
  name: 'Voras',
  cat: 'kortu',
  desc: 'Dviejų kaladžių pasjansas: sudėliok vienos rūšies sekas nuo karaliaus iki tūzo.',
  skill: 'Planavimas',
  rules: `<p>104 kortos išdalytos į 10 stulpelių, likusios 50 laukia kaladėje. Tikslas — stulpeliuose sudėti vienos rūšies seką nuo karaliaus iki tūzo (K, Q, J, 10 … 2, A): tokia pilna seka pati iškeliauja į namus. Sudėk visas 8 sekas.</p>
  <p>Kortą galima dėti ant vienetu didesnės bet kurios rūšies kortos (pvz. 7 ant 8). Kartu perkelti galima tik <b>vienos rūšies</b> mažėjančią seką. Į tuščią stulpelį dedama bet kuri korta ar seka. Atidengta užversta korta atsiverčia. Paspaudus kaladę į kiekvieną stulpelį padedama po kortą (tik kai nėra tuščių stulpelių).</p>
  <p>Valdymas: spustelėk kortą (pažymima ji ir seka virš jos), tada stulpelį. Du kartus spustelėjus — seka keliauja į geriausią vietą (pirmiausia ant tos pačios rūšies). „Atšaukti“ (Z), „Užuomina“ (H) — sprendėjo siūlomas ėjimas, tarpas — dalinti iš kaladės.</p>
  <p>Lygiai: 1 lygis — viena rūšis (♠), lengvas išdalijimas; 2 lygis — viena rūšis; 3 lygis — dvi rūšys (♠ ♥), lengvesnis išdalijimas; 4 lygis — dvi rūšys; 5 lygis — keturios rūšys; 6 lygis — keturios rūšys, painesni išdalijimai. Kiekvienas išdalijimas patikrintas sprendėju — laimėti įmanoma. Rezultatas — ėjimų skaičius.</p>`,
  unit: 'ėj.',
  lowerBetter: true,
  icon: '<circle cx="20" cy="21" r="5" fill="currentColor"/><circle cx="20" cy="13" r="3" fill="currentColor"/><path d="M15 18l-7-5-3 3M15 22l-8 0-3 4M16 25l-6 5-1 5M25 18l7-5 3 3M25 22l8 0 3 4M24 25l6 5 1 5"/>',
  _t: { deal, solve, generate, LV, step, mk },
  start(root, api) {
    const { h } = IQ, C = IQ.cards;
    IQ.css('voras', `
.vr{--cw:min(62px,calc((min(100vw,980px) - 64px)/10));max-width:720px;padding:6px;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.vr .crd .cr{font-size:max(12px,calc(var(--w)*.32));left:4%}
.vr .crd .cr i{display:inline;font-size:max(12px,calc(var(--w)*.28))}
.vr .crd .cr.b{display:none}
.vr-row{display:grid;grid-template-columns:repeat(10,var(--cw));justify-content:space-between;align-items:start}
.vr-col{position:relative;min-height:calc(var(--cw)*1.4)}
.vr-col>.crd,.vr-col>.crd-slot{position:absolute;left:0}
.vr-top{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px}
.vr-home{display:flex;gap:2px}
.vr-home .crd,.vr-home .crd-slot{--w:calc(var(--cw)*.75)}
.vr-st{position:relative}
.vr-cnt{position:absolute;bottom:2px;left:0;right:0;text-align:center;font-size:12px;font-weight:700;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none}
.vr-bar{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}`);
    const L = api.level, T = api.task;
    const wait = h('p', { class: 'info' }, 'Dalijamos kortos ir sprendėju tikrinama, ar pasjansą galima išspręsti…');
    root.append(wait);
    let s, moves = 0, hist = [], sel = null, hint = null, fin = false, homeSuits = [];
    const memo = new Map();
    const felt = h('div', { class: 'felt vr' }), msg = h('p', { class: 'note', style: { margin: 0, textAlign: 'center', minHeight: '1.4em' } });
    const bUndo = h('button', { class: 'btn alt', onclick: undo }, 'Atšaukti');
    const bHint = h('button', { class: 'btn alt', onclick: showHint }, 'Užuomina');
    const bGive = h('button', { class: 'btn alt', onclick: () => { if (!api.ended && !fin) { fin = true; api.lose('Pasidavei. Šį išdalijimą buvo galima išspręsti — pabandyk dar kartą!'); } } }, 'Pasiduoti');
    const eKey = x => x.ks.join(',') + '|' + x.sp;
    function remember(x, path) { for (const m of path) { if (m.t === 'x') continue; memo.set(eKey(x), m); x = step(x, m); } }
    api.after(30, () => {
      const g = generate(L, T, api.seed);
      s = mk(g.st); remember(s, g.sol);
      wait.remove();
      root.append(felt, msg, h('div', { class: 'vr-bar' }, bUndo, bHint, bGive));
      if (g.fallback) msg.textContent = 'Šiai užduočiai parinktas lengvesnis išdalijimas.';
      draw();
    });
    const toCard = c => ({ r: R(c) === 1 ? 14 : R(c), s: S(c), id: c });
    function apply(m) {
      hist.push({ s, moves, hs: homeSuits.slice() }); moves++; sel = null; hint = null; msg.textContent = '';
      const path = []; s = step(s, m, path);
      for (const x of path) if (x.t === 'x') homeSuits.push(x.suit);
      draw();
      if (s.done === 8 && !fin) { fin = true; api.after(350, () => api.win(`Visos 8 sekos sudėtos per ${moves} ėj.!`, moves)); }
    }
    function canTo(i, j, t) { if (t === i) return false; const tc = s.cols[t]; return !tc.length || R(tc[tc.length - 1]) === R(s.cols[i][j]) + 1; }
    function bestTarget(i, j) {
      const x = s.cols[i][j]; let any = -1, emp = -1;
      for (let t = 0; t < 10; t++) {
        if (t === i) continue; const tc = s.cols[t];
        if (!tc.length) { if (emp < 0 && j > 0) emp = t; continue; }
        const top = tc[tc.length - 1];
        if (R(top) === R(x) + 1) { if (S(top) === S(x)) return t; if (any < 0) any = t; }
      }
      return any >= 0 ? any : emp;
    }
    function dealStock() {
      if (fin || api.ended || !s) return;
      if (s.sp >= 5) { api.toast('Kaladė tuščia'); return; }
      if (s.cols.some(c => !c.length)) { api.toast('Dalinti galima tik kai nėra tuščių stulpelių'); return; }
      apply({ t: 'd' });
    }
    function click(i, j) {
      if (fin || api.ended || !s) return;
      const col = s.cols[i];
      if (sel) {
        if (sel.i === i && sel.j === j) { const t = bestTarget(i, j); sel = null; if (t >= 0) apply({ t: 'm', i, j, to: t }); else { api.toast('Šios sekos nėra kur dėti'); draw(); } return; }
        if (canTo(sel.i, sel.j, i)) { apply({ t: 'm', i: sel.i, j: sel.j, to: i }); return; }
      }
      sel = null;
      if (j != null && j >= s.down[i] && j >= runStartC(col, s.down[i])) sel = { i, j };
      else if (j != null && j >= s.down[i]) api.toast('Kartu kelti galima tik vienos rūšies mažėjančią seką');
      draw();
    }
    function undo() { if (fin || api.ended || !hist.length) return; const x = hist.pop(); s = x.s; moves = x.moves; homeSuits = x.hs; sel = null; hint = null; draw(); }
    function showHint() {
      if (fin || api.ended || !s) return;
      let m = memo.get(eKey(s));
      if (!m) { const cfg = LV[L]; const r = solve(s, cfg.ok[2], cfg.ok[0], cfg.ok[1]); if (r.ok) { remember(s, r.path); m = memo.get(eKey(s)); } }
      sel = null; msg.textContent = '';
      if (!m) {
        msg.textContent = 'Sprendėjas neranda laiminčio tęsinio iš šios padėties — verta atšaukti kelis ėjimus.';
        m = gen(s).sort((a, b) => b.pr - a.pr)[0] || (s.sp < 5 && s.cols.every(c => c.length) ? { t: 'd' } : null);
      }
      hint = m; draw();
    }
    function draw() {
      if (!s) return;
      felt.innerHTML = '';
      const H = hint || {};
      const left = 5 - s.sp;
      const stockEl = left ? C.el({ r: 2, s: 0 }, { up: false, onclick: dealStock }) : C.slot('✕', dealStock);
      stockEl.setAttribute('aria-label', 'Kaladė: liko dalinimų ' + left);
      if (H.t === 'd') stockEl.classList.add('hint');
      const home = h('div', { class: 'vr-home' });
      for (let k = 0; k < 8; k++) home.append(k < homeSuits.length ? C.el({ r: 13, s: homeSuits[k] }) : C.slot(''));
      felt.append(h('div', { class: 'vr-top' }, h('div', { class: 'vr-st' }, stockEl, h('span', { class: 'vr-cnt' }, left ? String(left) : '')), home));
      const tab = h('div', { class: 'vr-row' });
      for (let i = 0; i < 10; i++) {
        const col = s.cols[i], dn = s.down[i], nu = col.length - dn;
        const up = nu > 1 ? Math.min(.42, Math.max(.2, (12.5 - 1.4 - dn * .14) / (nu - 1))) : .42;
        const ce = h('div', { class: 'vr-col', onclick: ev => { if (ev.target === ce) click(i, null); } });
        const isDst = H.t === 'm' && H.to === i;
        if (!col.length) { const sl = C.slot('', () => click(i, null)); if (isDst) sl.classList.add('drop'); ce.append(sl); }
        let y = 0;
        col.forEach((c, j) => {
          const fu = j >= dn;
          const isSel = sel && sel.i === i && j >= sel.j, isSrc = H.t === 'm' && H.i === i && j >= H.j;
          const e = C.el(fu ? toCard(c) : { r: 2, s: 0 }, { up: fu, onclick: () => click(i, j), cls: isSel ? 'sel' : isSrc ? 'hint' : isDst && j === col.length - 1 ? 'drop' : '' });
          e.style.top = `calc(var(--cw)*${y.toFixed(3)})`;
          ce.append(e);
          if (j < col.length - 1) y += fu ? up : .14;
        });
        ce.style.height = `calc(var(--cw)*${(y + 1.4).toFixed(3)})`;
        tab.append(ce);
      }
      felt.append(tab);
      api.status(`Ėjimai: ${moves} · Sekos: ${s.done}/8 · Liko dalinimų: ${left}`);
      bUndo.disabled = !hist.length || fin;
    }
    api.key(ev => {
      if (ev.target.closest && ev.target.closest('input,select,textarea')) return;
      const k = ev.key.toLowerCase();
      if (k === 'z' || k === 'backspace') { ev.preventDefault(); undo(); }
      else if (k === 'h') { ev.preventDefault(); showHint(); }
      else if (k === ' ') { ev.preventDefault(); dealStock(); }
      else if (k === 'escape') { sel = null; hint = null; draw(); }
    });
  }
});
})();
