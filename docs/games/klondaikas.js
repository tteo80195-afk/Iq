/* Klondaikas — klasikinis pasjansas su sprendėju patikrintais išdalijimais. */
(function () {
'use strict';
// Korta = sveikasis skaičius 0..51: rūšis s = c/13|0 (♠♥♦♣), rangas R = c%13+1 (A=1 … K=13)
const R = c => c % 13 + 1, S = c => c / 13 | 0, RED = c => { const s = c / 13 | 0; return s === 1 || s === 2; };
const INF = Infinity;
// k — kiek kortų traukiama, rd — leidžiami perdalijimai (perėjimai = rd+1), cap — sprendėjo mazgų riba
const LV = [
  { k: 1, rd: INF, cap: 3000, easy: true },
  { k: 1, rd: INF, cap: 20000 },
  { k: 1, rd: 2, cap: 20000 },
  { k: 3, rd: INF, cap: 30000 },
  { k: 3, rd: 2, cap: 50000 },
  { k: 3, rd: 0, cap: 100000 }
];
// Iš anksto (node) rasti pirmieji išsprendžiami bandymai kiekvienai užduočiai — tik pagreitis, naršyklė vis tiek patikrina sprendėju.
const TAB = [[3,6,5,13,2,1,2,0,5,0],[1,0,0,0,1,1,8,3,9,1],[1,3,0,1,2,13,3,3,1,5],[1,0,0,1,0,4,0,2,4,1],[2,2,0,0,1,3,2,4,0,0],[62,61,12,83,44,7,102,75,190,29]];
const MINN = [0, 0, 0, 50, 50, 150, 150, 400, 400, 1000];

function deal(rnd) {
  const d = [...Array(52).keys()];
  for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  const cols = [], down = []; let n = 0;
  for (let i = 0; i < 7; i++) { cols.push(d.slice(n, n + i + 1)); n += i + 1; down.push(i); }
  return { cols, down, found: [0, 0, 0, 0], tal: d.slice(n), p: 0, rd: 0 };
}
const clone = st => ({ cols: st.cols.map(c => c.slice()), down: st.down.slice(), found: st.found.slice(), tal: st.tal.slice(), p: st.p, rd: st.rd });
function fits(c, col) { if (!col.length) return R(c) === 13; const t = col[col.length - 1]; return R(t) === R(c) + 1 && RED(t) !== RED(c); }
function flip(st, i) { const n = st.cols[i].length; if (st.down[i] >= n) st.down[i] = Math.max(0, n - 1); }
const toF = (st, c) => st.found[S(c)] === R(c) - 1;
function safe(st, c) { const r = R(c); if (r <= 2) return true; const o = RED(c) ? [0, 3] : [1, 2]; return st.found[o[0]] >= r - 1 && st.found[o[1]] >= r - 1; }
// Pasiekiamos atliekų pozicijos q (q = kortų skaičius atliekose; žaidžiama korta tal[q-1]); rd:1 — reikia perdalyti
function talonPos(st, k, maxRd) {
  const L = st.tal.length, res = [], seen = new Set();
  if (!L) return res;
  if (st.p > 0) { res.push({ q: st.p, rd: 0 }); seen.add(st.p); }
  for (let q = st.p; q < L;) { q = Math.min(q + k, L); if (!seen.has(q)) { res.push({ q, rd: 0 }); seen.add(q); } }
  if (st.rd < maxRd) for (let q = 0; q < L;) { q = Math.min(q + k, L); if (!seen.has(q)) { res.push({ q, rd: 1 }); seen.add(q); } }
  return res;
}
function applyM(st, m) {
  if (m.t === 'tf') { const c = st.cols[m.i].pop(); st.found[S(c)]++; flip(st, m.i); }
  else if (m.t === 'tt') { const run = st.cols[m.i].splice(m.j); st.cols[m.to].push(...run); flip(st, m.i); }
  else if (m.t === 'w') { const c = st.tal.splice(m.q - 1, 1)[0]; st.p = m.q - 1; st.rd += m.rd; if (m.to < 0) st.found[S(c)]++; else st.cols[m.to].push(c); }
  return st;
}
function gen(st, k, maxRd) {
  const mv = [], firstEmpty = st.cols.findIndex(c => !c.length);
  for (let i = 0; i < 7; i++) {
    const col = st.cols[i]; if (!col.length) continue;
    const c = col[col.length - 1];
    if (toF(st, c)) mv.push({ t: 'tf', i, pr: 60 });
    for (let j = st.down[i]; j < col.length; j++) {
      const x = col[j], whole = j === st.down[i];
      if (!whole) { const u = col[j - 1]; if (!toF(st, u)) continue; }
      for (let to = 0; to < 7; to++) {
        if (to === i) continue;
        const tc = st.cols[to];
        if (!tc.length && (to !== firstEmpty || (whole && st.down[i] === 0))) continue;
        if (!fits(x, tc)) continue;
        mv.push({ t: 'tt', i, j, to, pr: whole ? (st.down[i] ? 80 + st.down[i] : 20) : 65 });
      }
    }
  }
  for (const { q, rd } of talonPos(st, k, maxRd)) {
    const c = st.tal[q - 1], near = q === st.p && !rd ? 5 : 0;
    if (toF(st, c)) mv.push({ t: 'w', q, rd, to: -1, pr: 70 + near });
    for (let to = 0; to < 7; to++) {
      if (!st.cols[to].length && to !== firstEmpty) continue;
      if (fits(c, st.cols[to])) mv.push({ t: 'w', q, rd, to, pr: 40 + near });
    }
  }
  mv.sort((a, b) => b.pr - a.pr);
  return mv;
}
// Visos kortos atverstos ir kaladė tuščia — pasjansas visada užbaigiamas: dedame mažiausias kortas į namus.
function finish(st, path) {
  for (;;) {
    let best = -1;
    for (let i = 0; i < 7; i++) { const col = st.cols[i]; if (col.length && toF(st, col[col.length - 1]) && (best < 0 || R(col[col.length - 1]) < R(st.cols[best][st.cols[best].length - 1]))) best = i; }
    if (best < 0) break;
    applyM(st, { t: 'tf', i: best }); path.push({ t: 'tf', i: best });
  }
  return path;
}
function solve(st0, rules, cap) {
  const k = rules.k, maxRd = rules.rd, seen = new Set(), path = [];
  let nodes = 0;
  const ch = c => String.fromCharCode(65 + c);
  const key = st => st.cols.map((c, i) => st.down[i] + c.map(ch).join('')).sort().join(',') + '|' + st.tal.map(ch).join('') + '|' + (k === 1 && maxRd === INF ? 0 : st.p) + '|' + (maxRd === INF ? 0 : st.rd);
  let endSt = null;
  function rec(st) {
    let na = 0;
    for (let again = true; again;) {
      again = false;
      for (let i = 0; i < 7; i++) { const col = st.cols[i]; if (!col.length) continue; const c = col[col.length - 1]; if (toF(st, c) && safe(st, c)) { applyM(st, { t: 'tf', i }); path.push({ t: 'tf', i }); na++; again = true; } }
    }
    if (!st.tal.length && st.down.every(d => d === 0)) { endSt = st; return true; }
    if (++nodes > cap) { path.length -= na; return false; }
    const kk = key(st); if (seen.has(kk)) { path.length -= na; return false; }
    seen.add(kk);
    for (const m of gen(st, k, maxRd)) {
      path.push(m);
      if (rec(applyM(clone(st), m))) return true;
      path.pop();
      if (nodes > cap) break;
    }
    path.length -= na; return false;
  }
  const ok = rec(clone(st0));
  return { ok, nodes, path: ok ? finish(endSt, path).map(({ pr, ...m }) => m) : null };
}
// Kiek kortų guli ant tūzų (lengviausiam lygiui — tūzai neturi būti giliai užkasti)
const buried = st => st.cols.reduce((a, col) => a + col.reduce((b, c, j) => b + (R(c) === 1 ? col.length - 1 - j : 0), 0), 0);
function generate(L, T, seed, limit) {
  const cfg = LV[L], t0 = Date.now();
  let a = (TAB && TAB[L] && TAB[L][T]) || 0;
  for (let tries = 0; tries < 1000; tries++, a++) {
    const st = deal(IQ.seeded(IQ.hashStr(seed + ':' + a)));
    if (cfg.easy && buried(st) > 3 + (T >> 1)) continue;
    const r = solve(st, cfg, cfg.cap);
    // užduoties rampa lygyje: vėlesnėms užduotims reikia, kad sprendėjas daugiau paieškotų (mažiau tiesmukas kelias)
    if (r.ok && (cfg.easy ? r.nodes <= 200 + 100 * T : r.nodes >= MINN[T])) return { st, sol: r.path, a, nodes: r.nodes, rules: cfg };
    if (Date.now() - t0 > (limit || 3500)) break;
  }
  // atsarginis variantas: lengviausios taisyklės (visada greitai randama)
  for (a = 1000; ; a++) {
    const st = deal(IQ.seeded(IQ.hashStr(seed + ':' + a))), r = solve(st, LV[0], 20000);
    if (r.ok) return { st, sol: r.path, a, nodes: r.nodes, rules: LV[0], fallback: true };
  }
}

const AUTO_KEY = 'iq-solit-auto';
IQ.register({
  id: 'klondaikas',
  name: 'Klondaikas',
  cat: 'kortu',
  desc: 'Klasikinis pasjansas: sudėk visas kortas į namus pagal rūšis nuo tūzo iki karaliaus.',
  skill: 'Planavimas',
  rules: `<p>Tikslas — perkelti visas 52 kortas į keturias namų krūveles (viršuje dešinėje): kiekvienai rūšiai (♠ pikai, ♥ širdys, ♦ būgnai, ♣ kryžiai) nuo tūzo iki karaliaus.</p>
  <p>Septyniuose stulpeliuose kortas dėk mažėjančia tvarka, keisdamas spalvą (pvz. raudona 9 ant juodos 10). Galima perkelti ir visą atverstų kortų seką. Į tuščią stulpelį dedamas tik karalius (arba seka nuo karaliaus). Atidengta užversta korta atsiverčia. Paspaudus kaladę (viršuje kairėje) kortos verčiamos į atliekas; viršutinė atliekų korta žaidžiama.</p>
  <p>Valdymas: spustelėk kortą (pažymima), tada vietą, kur ją dėti. Du kartus spustelėjus tą pačią kortą ji keliauja į namus. „Atšaukti“ (Z) grąžina ėjimą, „Užuomina“ (H) parodo sprendėjo siūlomą ėjimą, tarpas — traukti iš kaladės. Varnelė „Auto“ pati sudeda akivaizdžias kortas į namus.</p>
  <p>Lygiai: 1 lygis — traukiama po 1, kaladę galima versti be galo, lengvi išdalijimai (tūzai negiliai); 2 lygis — po 1, be ribų; 3 lygis — po 1, 3 perėjimai per kaladę; 4 lygis — po 3, be ribų; 5 lygis — po 3, 3 perėjimai; 6 lygis — po 3, tik vienas perėjimas (reikia gerai apgalvoti). Kiekvienas išdalijimas iš anksto patikrintas sprendėju — laimėti visada įmanoma. Rezultatas — ėjimų skaičius.</p>`,
  unit: 'ėj.',
  lowerBetter: true,
  icon: '<rect x="4" y="6" width="12" height="17" rx="2"/><rect x="14" y="11" width="12" height="17" rx="2" fill="currentColor" fill-opacity=".25"/><rect x="24" y="16" width="12" height="17" rx="2"/>',
  _t: { deal, solve, generate, LV, applyM, clone, talonPos, buried },
  start(root, api) {
    const { h } = IQ, C = IQ.cards;
    IQ.css('klondaikas', `
.kl{--cw:min(68px,calc((min(100vw,980px) - 78px)/7));max-width:620px;padding:8px;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.kl .crd .cr i{display:inline;font-size:max(12px,calc(var(--w)*.22))}
.kl-row{display:grid;grid-template-columns:repeat(7,var(--cw));justify-content:space-between;align-items:start}
.kl-col{position:relative;min-height:calc(var(--cw)*1.4)}
.kl-col>.crd,.kl-col>.crd-slot{position:absolute;left:0}
.kl-waste{position:relative;height:calc(var(--cw)*1.4);grid-column:span 2}
.kl-waste>.crd{position:absolute;top:0}
.kl-cnt{position:absolute;bottom:2px;left:0;right:0;text-align:center;font-size:12px;font-weight:700;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none}
.kl-tab{margin-top:10px}
.kl-bar{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}
.kl-bar label{display:flex;gap:6px;align-items:center;min-height:44px;font-weight:500}
.kl-bar input{width:20px;height:20px}`);
    const L = api.level, T = api.task;
    const wait = h('p', { class: 'info' }, 'Dalijamos kortos ir sprendėju tikrinama, ar pasjansą galima išspręsti…');
    root.append(wait);
    let st, rules, moves = 0, hist = [], sel = null, hint = null, fin = false, auto = (()=>{ try { return localStorage.getItem(AUTO_KEY) !== '0'; } catch (e) { return true; } })();
    const memo = new Map(); // būsenos raktas -> sprendėjo ėjimas
    const felt = h('div', { class: 'felt kl' }), msg = h('p', { class: 'note', style: { margin: 0, textAlign: 'center', minHeight: '1.4em' } });
    const bUndo = h('button', { class: 'btn alt', onclick: undo }, 'Atšaukti');
    const bHint = h('button', { class: 'btn alt', onclick: showHint }, 'Užuomina');
    const bFin = h('button', { class: 'btn', onclick: autoFinish, style: { display: 'none' } }, 'Užbaigti');
    const cb = h('input', { type: 'checkbox', onchange: () => { auto = cb.checked; try { localStorage.setItem(AUTO_KEY, auto ? '1' : '0'); } catch (e) {} if (auto) { autoMoves(); draw(); } } });
    cb.checked = auto;
    const bGive = h('button', { class: 'btn alt', onclick: () => { if (!api.ended && !fin) { fin = true; api.lose('Pasidavei. Šį išdalijimą buvo galima išspręsti — pabandyk dar kartą!'); } } }, 'Pasiduoti');
    const bar = h('div', { class: 'kl-bar' }, bUndo, bHint, bFin, h('label', null, cb, 'Auto'), bGive);
    const sKey = s => s.cols.map((c, i) => s.down[i] + ':' + c.join('.')).join('/') + '|' + s.tal.join('.') + '|' + s.p + '|' + s.rd;
    // įsimenam sprendėjo kelią; kaladės traukimai išskleidžiami, kad užuomina veiktų ir tarpinėse būsenose
    function remember(s0, path) {
      const s = clone(s0);
      for (let m of path) {
        if (m.t === 'w') {
          let rd = m.rd;
          for (let g = 0; g < 200 && (rd || s.p !== m.q); g++) {
            memo.set(sKey(s), { ...m, rd });
            if (s.p < s.tal.length) s.p = Math.min(s.p + rules.k, s.tal.length); else { s.p = 0; s.rd++; rd = 0; }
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
      root.append(felt, msg, bar);
      if (g.fallback) msg.textContent = 'Šiai užduočiai parinktas lengvesnis išdalijimas.';
      draw();
    });

    const topF = s => st.found[s] ? s * 13 + st.found[s] - 1 : -1;
    function locCard(l) {
      if (l.z === 't') return st.cols[l.i][l.j];
      if (l.z === 'w') return st.p ? st.tal[st.p - 1] : -1;
      if (l.z === 'f') return topF(l.s);
      return -1;
    }
    // vartotojo ėjimas: iš vietos src į tikslą dst ({z:'t',i} arba {z:'f'})
    function tryMove(src, dst) {
      const c = locCard(src); if (c < 0) return false;
      if (dst.z === 'f') {
        if (src.z === 'f') return false;
        if (src.z === 't' && src.j !== st.cols[src.i].length - 1) return false;
        if (!toF(st, c)) return false;
        push();
        if (src.z === 't') applyM(st, { t: 'tf', i: src.i });
        else applyM(st, { t: 'w', q: st.p, rd: 0, to: -1 });
        return done();
      }
      const to = dst.i;
      if (src.z === 't' && src.i === to) return false;
      if (!fits(c, st.cols[to])) return false;
      push();
      if (src.z === 't') applyM(st, { t: 'tt', i: src.i, j: src.j, to });
      else if (src.z === 'w') applyM(st, { t: 'w', q: st.p, rd: 0, to });
      else { st.found[src.s]--; st.cols[to].push(c); }
      return done();
    }
    function push() { hist.push({ s: clone(st), moves }); moves++; sel = null; hint = null; }
    function done() { if (auto) autoMoves(); draw(); check(); return true; }
    function autoMoves() {
      for (let again = true; again;) {
        again = false;
        for (let i = 0; i < 7; i++) { const col = st.cols[i]; if (col.length) { const c = col[col.length - 1]; if (toF(st, c) && safe(st, c)) { applyM(st, { t: 'tf', i }); again = true; } } }
        // po 3 traukiant atliekų kortos neliečiamos: jų paėmimas pakeistų, kurios kortos bus pasiekiamos
        if (st.p && rules.k === 1) { const c = st.tal[st.p - 1]; if (toF(st, c) && safe(st, c)) { applyM(st, { t: 'w', q: st.p, rd: 0, to: -1 }); again = true; } }
      }
    }
    function drawStock() {
      if (fin || api.ended) return;
      const Lt = st.tal.length;
      if (st.p < Lt) { push(); st.p = Math.min(st.p + rules.k, Lt); }
      else if (Lt && st.rd < rules.rd) { push(); st.p = 0; st.rd++; }
      else { api.toast(Lt ? 'Perėjimų per kaladę nebeliko' : 'Kaladė tuščia'); return; }
      done();
    }
    function check() {
      const home = st.found.reduce((a, b) => a + b, 0);
      if (home === 52 && !fin) {
        fin = true; draw();
        api.after(350, () => api.win(`Visos kortos namuose per ${moves} ėj.!`, moves));
      }
    }
    function autoFinish() {
      if (fin) return;
      push();
      const tmp = finish(clone(st), []);
      for (const m of tmp) applyM(st, m);
      draw(); check();
    }
    function undo() {
      if (fin || api.ended || !hist.length) return;
      const x = hist.pop(); st = x.s; moves = x.moves; sel = null; hint = null; draw();
    }
    function click(l) {
      if (fin || api.ended || !st) return;
      if (l.z === 's') { sel = null; drawStock(); return; }
      if (sel) {
        const same = sel.z === l.z && (l.z !== 't' || (sel.i === l.i && sel.j === l.j)) && (l.z !== 'f' || sel.s === l.s);
        if (same) { const s = sel; sel = null; if (!(s.z !== 'f' && tryMove(s, { z: 'f' }))) draw(); return; }
        const dst = l.z === 'f' ? { z: 'f' } : l.z === 't' || l.z === 'c' ? { z: 't', i: l.i } : null;
        if (dst && tryMove(sel, dst)) return;
      }
      sel = null;
      if (l.z === 't' && l.j >= st.down[l.i] && l.j < st.cols[l.i].length) sel = l;
      else if (l.z === 'w' && st.p) sel = l;
      else if (l.z === 'f' && st.found[l.s]) sel = l;
      draw();
    }
    function showHint() {
      if (fin || api.ended || !st) return;
      let m = memo.get(sKey(st));
      if (!m) {
        const r = solve(st, rules, rules.cap);
        if (r.ok) { remember(st, r.path); m = r.path[0]; }
      }
      sel = null;
      if (!m) {
        // nėra žinomo laiminčio tęsinio: parodom bent kokį saugų ėjimą
        const any = gen(st, rules.k, rules.rd).find(x => x.t !== 'w' || (x.q === st.p && !x.rd));
        msg.textContent = 'Sprendėjas neranda laiminčio tęsinio iš šios padėties — verta atšaukti kelis ėjimus.';
        if (any) hint = any; else if (st.p < st.tal.length || st.rd < rules.rd) hint = { t: 'draw' };
      } else if (m.t === 'w' && (m.rd || m.q !== st.p)) hint = { t: 'draw' };
      else hint = m;
      draw();
    }
    const off = (dn, n) => { const a = []; let y = 0; for (let j = 0; j < n; j++) { a.push(y); y += j < dn ? .17 : .4; } return a; };
    function draw() {
      if (!st) return;
      felt.innerHTML = '';
      const H = hint || {};
      const top = h('div', { class: 'kl-row' });
      // kaladė
      const left = st.tal.length - st.p;
      const stockEl = left ? C.el({ r: 2, s: 0 }, { up: false, onclick: () => click({ z: 's' }) })
        : C.slot(st.tal.length && st.rd < rules.rd ? '↻' : '✕', () => click({ z: 's' }));
      if (H.t === 'draw') stockEl.classList.add(left ? 'hint' : 'drop');
      const sw = h('div', { class: 'kl-col' }, stockEl, h('span', { class: 'kl-cnt' }, left ? String(left) : ''));
      stockEl.setAttribute('aria-label', 'Kaladė, liko ' + left);
      // atliekos
      const waste = h('div', { class: 'kl-waste' });
      const show = Math.min(st.p, rules.k === 3 ? 3 : 1);
      for (let q = st.p - show; q < st.p; q++) {
        const isTop = q === st.p - 1, c = st.tal[q];
        const e = C.el(toCard(c), { onclick: isTop ? () => click({ z: 'w' }) : null, cls: isTop && sel && sel.z === 'w' ? 'sel' : isTop && H.t === 'w' ? 'hint' : '' });
        e.style.left = `calc(var(--cw)*${(q - st.p + show) * .32})`;
        waste.append(e);
      }
      top.append(sw, waste);
      for (let s = 0; s < 4; s++) {
        const t = topF(s);
        const tgtF = H.t && H.to === -1 || H.t === 'tf';
        const hintMe = tgtF && hintCard() >= 0 && S(hintCard()) === s;
        const e = t >= 0 ? C.el(toCard(t), { onclick: () => click({ z: 'f', s }), cls: sel && sel.z === 'f' && sel.s === s ? 'sel' : hintMe ? 'drop' : '' })
          : C.slot(C.SUITS[s], () => click({ z: 'f', s }));
        if (t < 0 && hintMe) e.classList.add('drop');
        top.append(h('div', { class: 'kl-col' }, e));
      }
      const tab = h('div', { class: 'kl-row kl-tab' });
      for (let i = 0; i < 7; i++) {
        const col = st.cols[i], ys = off(st.down[i], col.length);
        const ce = h('div', { class: 'kl-col', onclick: ev => { if (ev.target === ce) click({ z: 'c', i }); } });
        const tgt = (H.t === 'tt' || H.t === 'w') && H.to === i;
        if (!col.length) { const sl = C.slot('K', () => click({ z: 'c', i })); if (tgt) sl.classList.add('drop'); ce.append(sl); }
        col.forEach((c, j) => {
          const up = j >= st.down[i];
          const isSel = sel && sel.z === 't' && sel.i === i && j >= sel.j;
          const isHint = (H.t === 'tt' && H.i === i && j >= H.j) || (H.t === 'tf' && H.i === i && j === col.length - 1);
          const e = C.el(up ? toCard(c) : { r: 2, s: 0 }, { up, onclick: () => click({ z: 't', i, j }), cls: isSel ? 'sel' : isHint ? 'hint' : tgt && j === col.length - 1 ? 'drop' : '' });
          e.style.top = `calc(var(--cw)*${ys[j]})`;
          ce.append(e);
        });
        ce.style.height = `calc(var(--cw)*${(ys.length ? ys[ys.length - 1] : 0) + 1.4})`;
        tab.append(ce);
      }
      felt.append(top, tab);
      const home = st.found.reduce((a, b) => a + b, 0);
      const passes = rules.rd === INF ? '' : ` · Perėjimas ${st.rd + 1}/${rules.rd + 1}`;
      api.status(`Ėjimai: ${moves} · Namuose: ${home}/52${passes} · Traukiama po ${rules.k}`);
      bUndo.disabled = !hist.length || fin;
      bFin.style.display = !fin && !st.tal.length && st.down.every(d => d === 0) && home < 52 ? '' : 'none';
      if (!hint) msg.textContent = msg.textContent.startsWith('Šiai') ? msg.textContent : '';
    }
    function hintCard() {
      const H = hint || {};
      if (H.t === 'tf') { const col = st.cols[H.i]; return col[col.length - 1]; }
      if (H.t === 'w') return st.tal[st.p - 1];
      return -1;
    }
    const toCard = c => ({ r: R(c) === 1 ? 14 : R(c), s: S(c), id: c });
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
