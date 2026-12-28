/* Golfas — pasjansas: kelk stulpelių kortas į atliekas, jei jos vienetu didesnės ar mažesnės. */
(function () {
'use strict';
// Korta = rūšis*13 + rangas-1; rangas V: A=1 … K=13
const V = c => c % 13 + 1, S = c => c / 13 | 0;
// c×d — stulpeliai×kortos; wrap — K ir A gretimi; ok — kiek kortų gali likti, kad būtų pergalė;
// easy/hard — atsitiktinių „godžių“ partijų laimėjimo dalis: lengviems lygiams turi būti ne mažesnė, sunkiems — ne didesnė
const LV = [
  { c: 6, d: 4, wrap: true, ok: 2, easy: .5 },
  { c: 7, d: 4, wrap: true, ok: 1, easy: .2 },
  { c: 7, d: 5, wrap: true, ok: 0 },
  { c: 7, d: 5, wrap: false, ok: 0 },
  { c: 7, d: 5, wrap: false, ok: 0, hard: .08 },
  { c: 8, d: 5, wrap: false, ok: 0, hard: .03 }
];
const CAP = 200000;
const TAB = [[0,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,2,0],[0,1,6,0,0,1,3,1,1,3],[12,5,11,4,2,0,0,3,0,3],[0,0,4,5,1,2,4,0,11,2],[62,44,1,12,17,15,79,13,0,8]];

function deal(rnd, cfg) {
  const d = [...Array(52).keys()];
  for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  const cols = [];
  for (let i = 0; i < cfg.c; i++) cols.push(d.slice(i * cfg.d, i * cfg.d + cfg.d));
  const n = cfg.c * cfg.d;
  return { cols, waste: [d[n]], stock: d.slice(n + 1) }; // stock[0] — kita traukiama korta
}
const adj = (a, b, wrap) => { const x = Math.abs(V(a) - V(b)); return x === 1 || (wrap && x === 12); };
// sprendėjas: DFS su aplankytų būsenų atmintimi; būsena = stulpelių aukščiai + kaladės rodyklė + atliekų viršus
function solve(cols, stock, top0, wrap, cap) {
  const C = cols.length, hts = cols.map(c => c.length), seen = new Set(), path = [];
  let nodes = 0, sp = 0, top = top0;
  function rec() {
    if (hts.every(x => !x)) return true;
    if (++nodes > cap) return false;
    const k = hts.join('') + '|' + sp + '|' + top;
    if (seen.has(k)) return false;
    seen.add(k);
    const mv = [];
    for (let i = 0; i < C; i++) if (hts[i] && adj(cols[i][hts[i] - 1], top, wrap)) mv.push(i);
    // pirmiau stulpeliai, kuriuose daugiau kortų
    mv.sort((a, b) => hts[b] - hts[a]);
    for (const i of mv) {
      const prev = top; top = cols[i][--hts[i]]; path.push(i);
      if (rec()) return true;
      path.pop(); hts[i]++; top = prev;
      if (nodes > cap) return false;
    }
    if (sp < stock.length) {
      const prev = top; top = stock[sp++]; path.push(-1);
      if (rec()) return true;
      path.pop(); sp--; top = prev;
    }
    return false;
  }
  const ok = rec();
  return { ok, nodes, path: ok ? path.slice() : null };
}
// atsitiktinės „godžios“ partijos (visada kelia, jei gali): kokia dalis laimi — lengvumo matas
function greedyRate(cols, stock, top0, wrap, rnd, n) {
  let w = 0;
  for (let g = 0; g < n; g++) {
    const hts = cols.map(c => c.length); let sp = 0, top = top0;
    for (;;) {
      const mv = []; for (let i = 0; i < hts.length; i++) if (hts[i] && adj(cols[i][hts[i] - 1], top, wrap)) mv.push(i);
      if (mv.length) { const i = mv[Math.floor(rnd() * mv.length)]; top = cols[i][--hts[i]]; }
      else if (sp < stock.length) top = stock[sp++];
      else break;
    }
    if (hts.every(x => !x)) w++;
  }
  return w / n;
}
function generate(L, T, seed, limit) {
  const cfg = LV[L], t0 = Date.now();
  let a = (TAB && TAB[L] && TAB[L][T]) || 0;
  for (let tries = 0; tries < 5000; tries++, a++) {
    const rnd = IQ.seeded(IQ.hashStr(seed + ':' + a)), st = deal(rnd, cfg);
    const gr = greedyRate(st.cols, st.stock, st.waste[0], cfg.wrap, rnd, 60);
    // rampa: vėlesnėse užduotyse reikalavimai lengvumui griežtėja
    if (cfg.easy && gr < cfg.easy * (1 - T / 15)) continue;
    if (cfg.hard && gr > cfg.hard * (1 - T / 12)) continue;
    if (!cfg.easy && !cfg.hard && gr > .3 - T * .02) continue;
    const r = solve(st.cols, st.stock, st.waste[0], cfg.wrap, CAP);
    if (r.ok) return { st, sol: r.path, a, nodes: r.nodes, gr };
    if (Date.now() - t0 > (limit || 3500)) break;
  }
  for (a = 9000; ; a++) {
    const st = deal(IQ.seeded(IQ.hashStr(seed + ':' + a)), cfg), r = solve(st.cols, st.stock, st.waste[0], true, CAP);
    if (r.ok) return { st, sol: r.path, a, nodes: r.nodes, fallback: true, wrap: true };
  }
}

IQ.register({
  id: 'golfas',
  name: 'Golfas',
  cat: 'kortu',
  desc: 'Išvalyk stulpelius keldamas kortas, kurios vienetu didesnės ar mažesnės už atliekų kortą.',
  skill: 'Planavimas',
  rules: `<p>Kortos išdėliotos stulpeliais, visos atverstos. Apatinę (viršutinę) stulpelio kortą galima perkelti į atliekas, jei ji vienetu didesnė arba mažesnė už viršutinę atliekų kortą, nepaisant rūšies (pvz. ant 7 — 6 arba 8). Tūzas = 1, valetas = 11, dama = 12, karalius = 13. Kai tinkamų kortų nėra, spausk kaladę — nauja korta atsivers atliekose.</p>
  <p>Tikslas — išvalyti visus stulpelius. Rezultatas — kiek kortų liko stulpeliuose (kuo mažiau, tuo geriau).</p>
  <p>Valdymas: spustelėk stulpelio kortą — ji keliauja į atliekas. „Atšaukti“ (Z), „Užuomina“ (H) — sprendėjo siūlomas ėjimas, tarpas — versti kaladę.</p>
  <p>Lygiai: 1 lygis — 6×4 kortos, karalius ir tūzas gretimi (K–A), pergalė, jei lieka ne daugiau 2 kortų; 2 lygis — 7×4, K–A, gali likti 1 korta; 3 lygis — 7×5, K–A, reikia išvalyti viską; 4 lygis — 7×5, K ir A nebegretimi; 5 lygis — 7×5, sudėtingi išdalijimai; 6 lygis — 8×5 (kaladėje tik 11 kortų). Kiekvienas išdalijimas patikrintas sprendėju — išvalyti visas kortas įmanoma.</p>`,
  unit: 'k.',
  lowerBetter: true,
  icon: '<path d="M12 34V6l14 6-14 6"/><path d="M6 34h22"/><circle cx="31" cy="30" r="3" fill="currentColor"/>',
  _t: { deal, solve, generate, LV, greedyRate, adj },
  start(root, api) {
    const { h } = IQ, C = IQ.cards;
    IQ.css('golfas', `
.gf{--cw:min(64px,calc((min(100vw,980px) - 70px)/var(--nc)));max-width:600px;padding:10px 8px;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.gf .crd .cr i{display:inline;font-size:max(12px,calc(var(--w)*.22))}
.gf-row{display:grid;grid-template-columns:repeat(var(--nc),var(--cw));justify-content:space-between;align-items:start}
.gf-col{position:relative}
.gf-col>.crd{position:absolute;left:0}
.gf-low{display:flex;justify-content:center;gap:calc(var(--cw)*.6);margin-top:16px;align-items:flex-start}
.gf-pile{position:relative}
.gf-cnt{position:absolute;bottom:2px;left:0;right:0;text-align:center;font-size:12px;font-weight:700;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none}
.gf-lbl{font-size:12px;text-align:center;opacity:.8;margin-top:2px}
.gf-waste{position:relative;height:calc(var(--cw)*1.4);width:calc(var(--cw)*1.6)}
.gf-waste>.crd{position:absolute;top:0}
.gf-bar{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}`);
    const L = api.level, T = api.task;
    let cfg = LV[L];
    const wait = h('p', { class: 'info' }, 'Dalijamos kortos ir sprendėju tikrinama, ar visas kortas galima nuimti…');
    root.append(wait);
    let st, wrap = cfg.wrap, moves = 0, hist = [], hint = null, fin = false;
    const memo = new Map();
    const felt = h('div', { class: 'felt gf', style: { '--nc': cfg.c } }), msg = h('p', { class: 'note', style: { margin: 0, textAlign: 'center', minHeight: '1.4em' } });
    const bUndo = h('button', { class: 'btn alt', onclick: undo }, 'Atšaukti');
    const bHint = h('button', { class: 'btn alt', onclick: showHint }, 'Užuomina');
    const bEnd = h('button', { class: 'btn', onclick: finish, style: { display: 'none' } }, 'Baigti');
    const bGive = h('button', { class: 'btn alt', onclick: () => { if (!api.ended && !fin) { fin = true; api.lose('Pasidavei. Šį išdalijimą buvo galima išvalyti — pabandyk dar kartą!', left()); } } }, 'Pasiduoti');
    const sKey = s => s.cols.map(c => c.length).join('') + '|' + s.stock.length + '|' + s.waste[s.waste.length - 1];
    function remember(s0, path) {
      const s = { cols: s0.cols.map(c => c.slice()), waste: s0.waste.slice(), stock: s0.stock.slice() };
      for (const m of path) { memo.set(sKey(s), m); if (m < 0) s.waste.push(s.stock.shift()); else s.waste.push(s.cols[m].pop()); }
    }
    api.after(30, () => {
      const g = generate(L, T, api.seed);
      st = g.st; if (g.wrap) wrap = true; remember(st, g.sol);
      wait.remove();
      root.append(felt, msg, h('div', { class: 'gf-bar' }, bUndo, bHint, bEnd, bGive));
      if (g.fallback) msg.textContent = 'Šiai užduočiai parinktas lengvesnis išdalijimas (K–A gretimi).';
      draw();
    });
    const toCard = c => ({ r: V(c) === 1 ? 14 : V(c), s: S(c), id: c });
    const need = () => cfg.ok ? `pergalei turi likti ne daugiau ${cfg.ok} k.` : 'reikia išvalyti visas kortas';
    const left = () => st.cols.reduce((a, c) => a + c.length, 0);
    const top = () => st.waste[st.waste.length - 1];
    const canPlay = i => st.cols[i].length && adj(st.cols[i][st.cols[i].length - 1], top(), wrap);
    const stuck = () => !st.stock.length && !st.cols.some((_, i) => canPlay(i));
    function push() { hist.push({ cols: st.cols.map(c => c.slice()), waste: st.waste.slice(), stock: st.stock.slice(), moves }); moves++; hint = null; msg.textContent = ''; }
    function after() {
      draw();
      if (!left() && !fin) { fin = true; api.after(350, () => api.win(`Visi stulpeliai išvalyti per ${moves} ėj.!`, 0)); return; }
      if (stuck()) {
        const n = left();
        msg.textContent = `Ėjimų nebėra, liko ${n} k. ` + (n <= cfg.ok ? '— to pakanka pergalei! Spausk „Baigti“.' : `(${need()}). Atšauk ėjimus arba spausk „Baigti“.`);
      }
    }
    function finish() {
      if (fin || api.ended) return;
      fin = true; const n = left();
      if (n <= cfg.ok) api.win(n ? `Liko tik ${n} k. — pakanka pergalei!` : 'Visi stulpeliai išvalyti!', n);
      else api.lose(`Liko ${n} k. (${need()}).`, n);
    }
    function play(i) {
      if (fin || api.ended || !st || !st.cols[i].length) return;
      if (!canPlay(i)) { api.toast(`Reikia kortos, vienetu didesnės ar mažesnės už ${C.RANKS[V(top()) === 1 ? 14 : V(top())]}`); return; }
      push(); st.waste.push(st.cols[i].pop()); after();
    }
    function drawStock() {
      if (fin || api.ended || !st) return;
      if (!st.stock.length) { api.toast('Kaladė tuščia'); return; }
      push(); st.waste.push(st.stock.shift()); after();
    }
    function undo() {
      if (fin || api.ended || !hist.length) return;
      const x = hist.pop(); st = { cols: x.cols, waste: x.waste, stock: x.stock }; moves = x.moves; hint = null; msg.textContent = ''; draw();
    }
    function showHint() {
      if (fin || api.ended || !st) return;
      let m = memo.get(sKey(st));
      if (m === undefined) { const r = solve(st.cols, st.stock, top(), wrap, CAP); if (r.ok) { remember(st, r.path); m = r.path[0]; } }
      msg.textContent = '';
      if (m === undefined) {
        msg.textContent = 'Sprendėjas neranda kelio išvalyti viską iš šios padėties — verta atšaukti kelis ėjimus.';
        const i = st.cols.findIndex((_, k) => canPlay(k));
        m = i >= 0 ? i : st.stock.length ? -1 : undefined;
      }
      hint = m === undefined ? null : { m };
      draw();
    }
    function draw() {
      if (!st) return;
      felt.innerHTML = '';
      const row = h('div', { class: 'gf-row' });
      st.cols.forEach((col, i) => {
        const ce = h('div', { class: 'gf-col', style: { height: `calc(var(--cw)*${((cfg.d - 1) * .42 + 1.4).toFixed(2)})` } });
        col.forEach((c, j) => {
          const isTop = j === col.length - 1;
          const e = C.el(toCard(c), { onclick: isTop ? () => play(i) : null, cls: isTop && hint && hint.m === i ? 'hint' : '' });
          e.style.top = `calc(var(--cw)*${(j * .42).toFixed(2)})`;
          ce.append(e);
        });
        row.append(ce);
      });
      const stockEl = st.stock.length ? C.el({ r: 2, s: 0 }, { up: false, onclick: drawStock }) : C.slot('✕', drawStock);
      stockEl.setAttribute('aria-label', 'Kaladė, liko ' + st.stock.length);
      if (hint && hint.m === -1) stockEl.classList.add('hint');
      const waste = h('div', { class: 'gf-waste' });
      const w = st.waste, show = Math.min(3, w.length);
      for (let k = w.length - show; k < w.length; k++) { const e = C.el(toCard(w[k])); e.style.left = `calc(var(--cw)*${((k - w.length + show) * .1).toFixed(2)})`; waste.append(e); }
      felt.append(row, h('div', { class: 'gf-low' },
        h('div', null, h('div', { class: 'gf-pile' }, stockEl, h('span', { class: 'gf-cnt' }, st.stock.length ? String(st.stock.length) : '')), h('div', { class: 'gf-lbl' }, 'Kaladė')),
        h('div', null, waste, h('div', { class: 'gf-lbl' }, 'Atliekos'))));
      api.status(`Ėjimai: ${moves} · Stulpeliuose liko: ${left()} · Kaladėje: ${st.stock.length}` + (cfg.ok ? ` · Pergalei: ≤ ${cfg.ok}` : '') + (wrap ? ' · K–A gretimi' : ''));
      bUndo.disabled = !hist.length || fin;
      bEnd.style.display = !fin && stuck() ? '' : 'none';
    }
    api.key(ev => {
      if (ev.target.closest && ev.target.closest('input,select,textarea')) return;
      const k = ev.key.toLowerCase();
      if (k === 'z' || k === 'backspace') { ev.preventDefault(); undo(); }
      else if (k === 'h') { ev.preventDefault(); showHint(); }
      else if (k === ' ') { ev.preventDefault(); drawStock(); }
      else if (/^[1-8]$/.test(k)) { ev.preventDefault(); play(+k - 1); }
    });
  }
});
})();
