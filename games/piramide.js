/* Piramidė — pasjansas: šalink kortų poras, kurių suma 13. Išdalijimai patikrinti sprendėju. */
(function () {
'use strict';
// Korta = rūšis*13 + rangas-1; vertė V: A=1 … J=11, Q=12, K=13
const V = c => c % 13 + 1, S = c => c / 13 | 0;
const INF = Infinity, FULL = (1 << 28) - 1;
// piramidės vieta i = r*(r+1)/2 + k (eilė r 0..6, k 0..r); ją dengia dvi kortos žemiau
const KIDS = [];
for (let r = 0; r < 7; r++) for (let k = 0; k <= r; k++) KIDS.push(r < 6 ? [(r + 1) * (r + 2) / 2 + k, (r + 1) * (r + 2) / 2 + k + 1] : null);
const ROW = []; for (let r = 0; r < 7; r++) for (let k = 0; k <= r; k++) ROW.push([r, k]);
const exposed = (m, i) => !(m >> i & 1) && (!KIDS[i] || ((m >> KIDS[i][0] & 1) && (m >> KIDS[i][1] & 1)));
// rd — leidžiami perdalijimai (perėjimai = rd+1); cap — sprendėjo mazgų riba; lo — min. sprendėjo pastangos (rampa)
const LV = [
  { rd: INF, cap: 4000, hi: 150 },
  { rd: 2, cap: 20000 },
  { rd: 2, cap: 30000, lo: 300 },
  { rd: 1, cap: 30000, lo: 100 },
  { rd: 1, cap: 40000, lo: 1000 },
  { rd: 0, cap: 40000, lo: 30 }
];
const TAB = [[1,0,1,0,1,0,1,0,1,1],[0,0,1,0,2,0,0,0,0,0],[0,0,0,0,2,0,3,2,9,1],[0,0,0,1,5,0,2,1,1,0],[1,0,0,0,0,9,0,1,11,1],[0,2,9,3,4,4,18,6,55,4]];

function deal(rnd) {
  const d = [...Array(52).keys()];
  for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return { pyr: d.slice(0, 28), m: 0, tal: d.slice(28), p: 0, rd: 0 };
}
const clone = st => ({ pyr: st.pyr, m: st.m, tal: st.tal.slice(), p: st.p, rd: st.rd });
function talonPos(st, maxRd) {
  const L = st.tal.length, res = [];
  for (let q = Math.max(st.p, 1); q <= L; q++) res.push({ q, rd: 0 });
  if (st.rd < maxRd) for (let q = 1; q < Math.max(st.p, 1) && q <= L; q++) res.push({ q, rd: 1 });
  return res;
}
// ėjimai: {t:'p', a, b} — dvi piramidės kortos (b<0 — karalius vienas); {t:'w', q, rd, a} — atliekų korta tal[q-1] su piramidės a (a<0 — karalius)
function applyM(st, m) {
  if (m.t === 'p') { st.m |= 1 << m.a; if (m.b >= 0) st.m |= 1 << m.b; }
  else { st.tal.splice(m.q - 1, 1); st.p = m.q - 1; st.rd += m.rd; if (m.a >= 0) st.m |= 1 << m.a; }
  return st;
}
function pairs(st) { // piramidės poros (įskaitant kortą su ją vienintele dengiančia)
  const out = [], ex = [];
  for (let i = 0; i < 28; i++) if (exposed(st.m, i)) ex.push(i);
  for (const a of ex) {
    const va = V(st.pyr[a]);
    if (va === 13) { out.push({ t: 'p', a, b: -1 }); continue; }
    for (let b = 0; b < 28; b++) {
      if (b === a || V(st.pyr[b]) !== 13 - va || (st.m >> b & 1)) continue;
      if (exposed(st.m, b) ? b > a : exposed(st.m | 1 << a, b)) out.push({ t: 'p', a, b });
    }
  }
  return { out, ex };
}
function gen(st, maxRd) {
  const { out, ex } = pairs(st), mv = out.map(m => ({ ...m, pr: 50 }));
  for (const { q, rd } of talonPos(st, maxRd)) {
    const c = st.tal[q - 1], near = q === st.p && !rd ? 5 : 0;
    if (V(c) === 13) { mv.push({ t: 'w', q, rd, a: -1, pr: 30 + near }); continue; }
    for (const a of ex) if (V(st.pyr[a]) + V(c) === 13) mv.push({ t: 'w', q, rd, a, pr: 40 + near - (q - st.p) * .01 });
  }
  mv.sort((x, y) => y.pr - x.pr);
  return mv;
}
function solve(st0, rules, cap) {
  const maxRd = rules.rd, seen = new Set(), path = [];
  let nodes = 0;
  const key = st => st.m + '|' + st.tal.join('.') + '|' + (maxRd === INF ? 0 : st.p + '|' + st.rd);
  function rec(st) {
    let na = 0;
    // karaliai piramidėje šalinami iškart (visada naudinga)
    for (let again = true; again;) { again = false; for (let i = 0; i < 28; i++) if (exposed(st.m, i) && V(st.pyr[i]) === 13) { const m = { t: 'p', a: i, b: -1 }; applyM(st, m); path.push(m); na++; again = true; } }
    if (st.m === FULL) return true;
    if (++nodes > cap) { path.length -= na; return false; }
    const k = key(st); if (seen.has(k)) { path.length -= na; return false; }
    seen.add(k);
    for (const m of gen(st, maxRd)) {
      path.push(m);
      if (rec(applyM(clone(st), m))) return true;
      path.pop();
      if (nodes > cap) break;
    }
    path.length -= na; return false;
  }
  const ok = rec(clone(st0));
  return { ok, nodes, path: ok ? path.map(({ pr, ...m }) => m) : null };
}
function generate(L, T, seed, limit) {
  const cfg = LV[L], t0 = Date.now();
  let a = (TAB && TAB[L] && TAB[L][T]) || 0;
  const lo = (cfg.lo || 0) * (T < 3 ? 0 : T < 7 ? 1 : 2), hi = (cfg.hi || INF) * (1 + T / 3);
  for (let tries = 0; tries < 3000; tries++, a++) {
    const st = deal(IQ.seeded(IQ.hashStr(seed + ':' + a)));
    const r = solve(st, cfg, cfg.cap);
    if (r.ok && r.nodes >= lo && r.nodes <= hi) return { st, sol: r.path, a, nodes: r.nodes, rules: cfg };
    if (Date.now() - t0 > (limit || 3500)) break;
  }
  for (a = 5000; ; a++) {
    const st = deal(IQ.seeded(IQ.hashStr(seed + ':' + a))), r = solve(st, LV[0], 20000);
    if (r.ok) return { st, sol: r.path, a, nodes: r.nodes, rules: LV[0], fallback: true };
  }
}

IQ.register({
  id: 'piramide',
  name: 'Piramidė',
  cat: 'kortu',
  desc: 'Išardyk kortų piramidę šalindamas poras, kurių suma lygi 13.',
  skill: 'Skaičiavimas ir planavimas',
  rules: `<p>28 kortos sudėtos į piramidę. Šalink po dvi atidengtas kortas, kurių vertių suma lygi 13: tūzas = 1, skaičiai pagal vertę, valetas = 11, dama = 12; karalius (13) šalinamas vienas. Korta atidengta, kai jos nedengia jokia žemesnės eilės korta. Korta gali sudaryti porą ir su ją vienintele dengiančia korta.</p>
  <p>Paspaudus kaladę viena korta verčiama į atliekas; viršutinė atliekų korta gali sudaryti porą su piramidės korta. Tikslas — pašalinti visas 28 piramidės kortas.</p>
  <p>Valdymas: spustelėk vieną kortą, tada antrą (karalius pašalinamas vienu spustelėjimu). „Atšaukti“ (Z), „Užuomina“ (H) — sprendėjo siūlomas ėjimas, tarpas — versti kaladę.</p>
  <p>Lygiai: 1 lygis — kaladę galima versti be galo, lengvi išdalijimai; 2 lygis — 3 perėjimai per kaladę; 3 lygis — 3 perėjimai, painesni išdalijimai; 4 lygis — 2 perėjimai; 5 lygis — 2 perėjimai, painesni; 6 lygis — tik vienas perėjimas. Kiekvienas išdalijimas patikrintas sprendėju — laimėti įmanoma. Rezultatas — ėjimų skaičius.</p>`,
  unit: 'ėj.',
  lowerBetter: true,
  icon: '<rect x="15" y="4" width="10" height="9" rx="1.5"/><rect x="9" y="15" width="10" height="9" rx="1.5"/><rect x="21" y="15" width="10" height="9" rx="1.5" fill="currentColor" fill-opacity=".3"/><rect x="3" y="26" width="10" height="9" rx="1.5"/><rect x="15" y="26" width="10" height="9" rx="1.5"/><rect x="27" y="26" width="10" height="9" rx="1.5"/>',
  _t: { deal, solve, generate, LV, applyM, clone, exposed },
  start(root, api) {
    const { h } = IQ, C = IQ.cards;
    IQ.css('piramide', `
.pm{--cw:min(64px,calc((min(100vw,980px) - 92px)/7));max-width:560px;padding:10px 8px;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.pm .crd .cr i{display:inline;font-size:max(12px,calc(var(--w)*.22))}
.pm-pyr{position:relative;margin:0 auto;width:calc(var(--cw)*7 + 6*var(--cw)*.1);height:calc(var(--cw)*(6*.62 + 1.4))}
.pm-pyr>.crd{position:absolute}
.pm-pyr>.crd.dim .cc,.pm-pyr>.crd.dim .cr.b{display:none}
.pm-low{display:flex;justify-content:center;gap:calc(var(--cw)*.5);margin-top:14px;align-items:flex-start}
.pm-pile{position:relative}
.pm-cnt{position:absolute;bottom:2px;left:0;right:0;text-align:center;font-size:12px;font-weight:700;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none}
.pm-lbl{font-size:12px;text-align:center;opacity:.8;margin-top:2px}
.pm-bar{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}`);
    const L = api.level, T = api.task;
    const wait = h('p', { class: 'info' }, 'Dalijamos kortos ir sprendėju tikrinama, ar pasjansą galima išspręsti…');
    root.append(wait);
    let st, rules, moves = 0, hist = [], sel = null, hint = null, fin = false;
    const memo = new Map();
    const felt = h('div', { class: 'felt pm' }), msg = h('p', { class: 'note', style: { margin: 0, textAlign: 'center', minHeight: '1.4em' } });
    const bUndo = h('button', { class: 'btn alt', onclick: undo }, 'Atšaukti');
    const bHint = h('button', { class: 'btn alt', onclick: showHint }, 'Užuomina');
    const bGive = h('button', { class: 'btn alt', onclick: () => { if (!api.ended && !fin) { fin = true; api.lose('Pasidavei. Šį išdalijimą buvo galima išspręsti — pabandyk dar kartą!'); } } }, 'Pasiduoti');
    const sKey = s => s.m + '|' + s.tal.join('.') + '|' + s.p + '|' + s.rd;
    function remember(s0, path) {
      const s = clone(s0);
      for (let m of path) {
        if (m.t === 'w') {
          let rd = m.rd;
          for (let g = 0; g < 200 && (rd || s.p !== m.q); g++) {
            memo.set(sKey(s), { ...m, rd });
            if (s.p < s.tal.length) s.p++; else { s.p = 0; s.rd++; rd = 0; }
          }
          m = { ...m, rd: 0 };
        }
        memo.set(sKey(s), m); applyM(s, m);
      }
    }
    api.after(30, () => {
      const g = generate(L, T, api.seed);
      st = g.st; rules = g.rules; remember(st, g.sol);
      wait.remove();
      root.append(felt, msg, h('div', { class: 'pm-bar' }, bUndo, bHint, bGive));
      if (g.fallback) msg.textContent = 'Šiai užduočiai parinktas lengvesnis išdalijimas.';
      draw();
    });
    const toCard = c => ({ r: V(c) === 1 ? 14 : V(c), s: S(c), id: c });
    const cardOf = l => l.z === 'p' ? st.pyr[l.i] : st.tal[st.p - 1];
    function push() { hist.push({ s: clone(st), moves }); moves++; sel = null; hint = null; msg.textContent = ''; }
    function after() {
      draw();
      if (st.m === FULL && !fin) { fin = true; api.after(350, () => api.win(`Piramidė išardyta per ${moves} ėj.!`, moves)); return; }
      if (deadEnd()) msg.textContent = 'Ėjimų nebeliko. Atšauk kelis ėjimus arba pasiduok.';
    }
    function deadEnd() {
      if (st.p < st.tal.length || st.rd < rules.rd && st.tal.length) return false;
      if (pairs(st).out.length) return false;
      const w = st.p ? st.tal[st.p - 1] : -1;
      if (w >= 0 && (V(w) === 13 || [...Array(28).keys()].some(i => exposed(st.m, i) && V(st.pyr[i]) + V(w) === 13))) return false;
      return true;
    }
    function drawStock() {
      if (fin || api.ended || !st) return;
      if (st.p < st.tal.length) { push(); st.p++; }
      else if (st.tal.length && st.rd < rules.rd) { push(); st.p = 0; st.rd++; }
      else { api.toast(st.tal.length ? 'Perėjimų per kaladę nebeliko' : 'Kaladė tuščia'); return; }
      after();
    }
    const avail = l => l.z === 'w' ? st.p > 0 : exposed(st.m, l.i);
    function removeL(a, b) {
      push();
      for (const l of [a, b]) if (l) { if (l.z === 'p') st.m |= 1 << l.i; else { st.tal.splice(st.p - 1, 1); st.p--; } }
      after();
    }
    function click(l) {
      if (fin || api.ended || !st) return;
      if (l.z === 's') { sel = null; drawStock(); return; }
      if (sel && sel.z === l.z && sel.i === l.i) { sel = null; draw(); return; }
      const c = cardOf(l);
      if (sel) {
        const okB = l.z === 'w' ? st.p > 0 : (exposed(st.m, l.i) || (sel.z === 'p' && exposed(st.m | 1 << sel.i, l.i)));
        const okA = sel.z === 'w' || exposed(st.m, sel.i) || (l.z === 'p' && exposed(st.m | 1 << l.i, sel.i));
        if (okA && okB && V(cardOf(sel)) + V(c) === 13) { removeL(sel, l); return; }
      }
      if (V(c) === 13 && avail(l)) { removeL(l, null); return; }
      sel = l.z === 'p' || st.p ? l : null; // galima pažymėti ir dengiamą kortą (porai su ją dengiančia)
      draw();
    }
    function undo() { if (fin || api.ended || !hist.length) return; const x = hist.pop(); st = x.s; moves = x.moves; sel = null; hint = null; msg.textContent = ''; draw(); }
    function showHint() {
      if (fin || api.ended || !st) return;
      let m = memo.get(sKey(st));
      if (!m) { const r = solve(st, rules, rules.cap); if (r.ok) { remember(st, r.path); m = memo.get(sKey(st)) || r.path[0]; } }
      sel = null; msg.textContent = '';
      if (!m) {
        msg.textContent = 'Sprendėjas neranda laiminčio tęsinio iš šios padėties — verta atšaukti kelis ėjimus.';
        m = gen(st, rules.rd)[0] || null;
      }
      hint = m && m.t === 'w' && (m.rd || m.q !== st.p) ? { t: 'draw' } : m;
      draw();
    }
    function draw() {
      if (!st) return;
      felt.innerHTML = '';
      const H = hint || {};
      const pyr = h('div', { class: 'pm-pyr' });
      for (let i = 0; i < 28; i++) {
        if (st.m >> i & 1) continue;
        const [r, k] = ROW[i];
        const isH = (H.t === 'p' && H.a === i) || (H.t === 'w' && H.a === i), isD = H.t === 'p' && H.b === i;
        const e = C.el(toCard(st.pyr[i]), { onclick: () => click({ z: 'p', i }), cls: sel && sel.z === 'p' && sel.i === i ? 'sel' : isH ? 'hint' : isD ? 'drop' : '' });
        e.style.left = `calc(var(--cw)*${((6 - r) * .55 + k * 1.1).toFixed(3)})`;
        e.style.top = `calc(var(--cw)*${(r * .62).toFixed(3)})`;
        if (!exposed(st.m, i)) e.classList.add('dim');
        pyr.append(e);
      }
      const left = st.tal.length - st.p;
      const stockEl = left ? C.el({ r: 2, s: 0 }, { up: false, onclick: () => click({ z: 's' }) }) : C.slot(st.tal.length && st.rd < rules.rd ? '↻' : '✕', () => click({ z: 's' }));
      stockEl.setAttribute('aria-label', 'Kaladė, liko ' + left);
      if (H.t === 'draw') stockEl.classList.add('hint');
      const w = st.p ? C.el(toCard(st.tal[st.p - 1]), { onclick: () => click({ z: 'w' }), cls: sel && sel.z === 'w' ? 'sel' : H.t === 'w' ? 'drop' : '' }) : C.slot('');
      if (H.t === 'w' && H.a < 0 && st.p) w.className = w.className.replace('drop', 'hint');
      const passes = rules.rd === INF ? 'be ribų' : `${st.rd + 1}/${rules.rd + 1}`;
      felt.append(pyr, h('div', { class: 'pm-low' },
        h('div', null, h('div', { class: 'pm-pile' }, stockEl, h('span', { class: 'pm-cnt' }, left ? String(left) : '')), h('div', { class: 'pm-lbl' }, 'Kaladė')),
        h('div', null, w, h('div', { class: 'pm-lbl' }, 'Atliekos'))));
      const rest = 28 - [...Array(28).keys()].filter(i => st.m >> i & 1).length;
      api.status(`Ėjimai: ${moves} · Piramidėje liko: ${rest} · Perėjimas: ${passes}`);
      bUndo.disabled = !hist.length || fin;
    }
    api.key(ev => {
      if (ev.target.closest && ev.target.closest('input,select,textarea')) return;
      const k = ev.key.toLowerCase();
      if (k === 'z' || k === 'backspace') { ev.preventDefault(); undo(); }
      else if (k === 'h') { ev.preventDefault(); showHint(); }
      else if (k === ' ') { ev.preventDefault(); click({ z: 's' }); }
      else if (k === 'escape') { sel = null; hint = null; draw(); }
    });
  }
});
})();
