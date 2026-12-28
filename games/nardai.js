/* Nardai — klasikinės nardų (backgammon) taisyklės be dvigubinimo kauliuko ir be jokių statymų.
   Pozicija: Int8Array(29): [1..24] taškai (+ baltieji, − juodieji), [25] baltųjų baras, [26] juodųjų baras, [27] baltųjų išvesta, [28] juodųjų išvesta.
   Baltieji (0) eina 24→1 ir išveda už 1, juodieji (1) eina 1→24 ir išveda už 24. Baras: baltųjų f=25, juodųjų f=0; išvedimas: baltųjų t=0, juodųjų t=25. */
(function(){
'use strict';
const akiu = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'akis' : n % 10 === 0 || (n % 100 > 10 && n % 100 < 20) ? 'akių' : 'akys');
const E = (() => {
  const BAR = [25, 26], OFF = [27, 28];
  function init() { const A = new Int8Array(29);
    A[24] = 2; A[13] = 5; A[8] = 3; A[6] = 5; A[1] = -2; A[12] = -5; A[17] = -3; A[19] = -5; return A; }
  const own = (A, i, s) => s ? Math.max(0, -A[i]) : Math.max(0, A[i]);
  function allHome(A, s) { if (A[BAR[s]]) return false; if (!s) { for (let i = 7; i <= 24; i++) if (A[i] > 0) return false; } else { for (let i = 1; i <= 18; i++) if (A[i] < 0) return false; } return true; }
  // vieno kauliuko ėjimai: {f, t, d, hit}
  function steps(A, s, d) {
    const sg = s ? -1 : 1, out = [];
    if (A[BAR[s]] > 0) { const t = s ? d : 25 - d; if (A[t] * sg >= -1) out.push({ f: s ? 0 : 25, t, d, hit: A[t] * sg === -1 }); return out; }
    const home = allHome(A, s);
    for (let i = 1; i <= 24; i++) {
      if (A[i] * sg <= 0) continue;
      const t = s ? i + d : i - d;
      if (t >= 1 && t <= 24) { if (A[t] * sg >= -1) out.push({ f: i, t, d, hit: A[t] * sg === -1 }); }
      else if (home) {
        const dist = s ? 25 - i : i;
        let ok = dist === d;
        if (!ok && dist < d) { ok = true; if (!s) { for (let j = i + 1; j <= 6; j++) if (A[j] > 0) { ok = false; break; } } else { for (let j = 19; j < i; j++) if (A[j] < 0) { ok = false; break; } } }
        if (ok) out.push({ f: i, t: s ? 25 : 0, d, hit: false });
      }
    }
    return out;
  }
  function apply(A0, m, s) {
    const A = A0.slice(), sg = s ? -1 : 1;
    if (m.f === (s ? 0 : 25)) A[BAR[s]]--; else A[m.f] -= sg;
    if (m.t === (s ? 25 : 0)) A[OFF[s]]++;
    else { if (A[m.t] * sg === -1) { A[m.t] = 0; A[BAR[1 - s]]++; } A[m.t] += sg; }
    return A;
  }
  const key = A => String.fromCharCode(...A.map(x => x + 40));
  const remove1 = (a, d) => { const r = a.slice(); r.splice(r.indexOf(d), 1); return r; };
  function maxDepth(A, s, rem, memo) {
    if (!rem.length) return 0;
    const k = key(A) + rem.join(''); if (memo.has(k)) return memo.get(k);
    let best = 0;
    for (const d of new Set(rem)) { for (const m of steps(A, s, d)) { best = Math.max(best, 1 + maxDepth(apply(A, m, s), s, remove1(rem, d), memo)); if (best === rem.length) break; } if (best === rem.length) break; }
    memo.set(k, best); return best;
  }
  // galimi šio momento ėjimai su likusiais kauliukais (taisyklės: išnaudoti kuo daugiau kauliukų; jei tik vieną — didesnįjį, jei galima)
  function legalSteps(A, s, rem) {
    const memo = new Map(); let all = [];
    for (const d of new Set(rem)) for (const m of steps(A, s, d)) all.push({ m, len: 1 + maxDepth(apply(A, m, s), s, remove1(rem, d), memo) });
    if (!all.length) return [];
    const ml = Math.max(...all.map(x => x.len));
    all = all.filter(x => x.len === ml);
    if (ml === 1 && rem.length === 2 && rem[0] !== rem[1]) { const hi = Math.max(...rem); if (all.some(x => x.m.d === hi)) all = all.filter(x => x.m.d === hi); }
    return all.map(x => x.m);
  }
  // visos skirtingos galutinės pozicijos (pilnas ėjimas) su keliu
  function turns(A, s, dice) {
    const rem0 = dice[0] === dice[1] ? [dice[0], dice[0], dice[0], dice[0]] : [dice[0], dice[1]];
    const leaves = new Map(), seen = new Set();
    let ml = 0;
    (function rec(A, rem, path) {
      const k = key(A) + '|' + rem.join(''); if (seen.has(k)) return; seen.add(k);
      let any = false;
      for (const d of new Set(rem)) for (const m of steps(A, s, d)) { any = true; rec(apply(A, m, s), remove1(rem, d), path.concat([m])); }
      if (!any) { ml = Math.max(ml, path.length); const kk = key(A); const o = leaves.get(kk); if (!o || o.path.length < path.length || (o.path.length === path.length && path.length === 1 && path[0].d > o.path[0].d)) leaves.set(kk, { A, path }); }
    })(A, rem0, []);
    let out = [...leaves.values()].filter(x => x.path.length === ml);
    if (ml === 1 && rem0.length === 2 && rem0[0] !== rem0[1]) { const hi = Math.max(...rem0); if (out.some(x => x.path[0].d === hi)) out = out.filter(x => x.path[0].d === hi); }
    return out;
  }
  function pip(A, s) { let p = 25 * A[BAR[s]]; for (let i = 1; i <= 24; i++) { const n = own(A, i, s); if (n) p += n * (s ? 25 - i : i); } return p; }
  const winner = A => A[27] === 15 ? 0 : A[28] === 15 ? 1 : -1;
  // tikimybė pataikyti į vieną tašką atstumu d (1..24) vienu metimu (tiesioginiai ir sudėtiniai šūviai, be blokų)
  const HIT = [0, 11, 12, 14, 15, 15, 17, 6, 6, 5, 3, 2, 3, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1].map(x => x / 36);
  function evaluate(A, s) {
    const w = winner(A); if (w >= 0) return w === s ? 1e4 : -1e4;
    const o = 1 - s, sg = s ? -1 : 1;
    // kontaktas: ar priešininkai dar turi praeiti vienas pro kitą
    let minS = 99, maxO = -1;
    for (let i = 1; i <= 24; i++) { const pos = s ? 25 - i : i; if (own(A, i, s)) minS = Math.min(minS, pos); if (own(A, i, o)) maxO = Math.max(maxO, pos); }
    if (A[BAR[s]]) minS = 0; if (A[BAR[o]]) maxO = 25;
    const contact = maxO > minS || A[BAR[s]] > 0 || A[BAR[o]] > 0;
    let v = pip(A, o) - pip(A, s);
    if (!contact) { // lenktynės: dar baudžiam už tarpus namuose
      return v * 1.2 + (A[OFF[s]] - A[OFF[o]]) * 0.5;
    }
    const side = t => { let blotRisk = 0, made = 0, home = 0, prime = 0, run = 0, anchors = 0; const sgt = t ? -1 : 1;
      for (let k = 1; k <= 24; k++) { const i = t ? 25 - k : k; // k — atstumas iki išvedimo
        const n = A[i] * sgt;
        if (n >= 2) { made++; run++; prime = Math.max(prime, run); if (k <= 6) home++; if (k >= 19) anchors++; } else run = 0;
        if (n === 1) { // pavienė: kas gali į ją pataikyti (priešininkas ateina iš savo pusės arba nuo baro)
          let miss = 1;
          for (let j = 1; j <= 24; j++) { const src = t ? i + j : i - j;
            const cnt = src >= 1 && src <= 24 ? own(A, src, 1 - t) : src === (t ? 25 : 0) ? A[BAR[1 - t]] : 0;
            if (cnt && HIT[j]) miss *= Math.pow(1 - HIT[j], Math.min(cnt, 2));
          }
          blotRisk += (1 - miss) * (25 - k + 4); } }
      return { blotRisk, made, home, prime, anchors }; };
    const S = side(s), O = side(o);
    v += -S.blotRisk * 0.9 + O.blotRisk * 0.6;
    v += (S.home - O.home) * 3 + (S.prime * S.prime - O.prime * O.prime) * 1.2 + (S.made - O.made) * 1 + (S.anchors - O.anchors) * 2;
    v += (A[BAR[o]] - A[BAR[s]]) * 4;
    return v;
  }
  const ROLLS = []; for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) ROLLS.push([a, b, a === b ? 1 / 36 : 2 / 36]);
  function choose(A, s, dice, opt) {
    const ts = turns(A, s, dice);
    if (!ts.length) return null;
    if (ts.length === 1 || Math.random() < (opt.rnd || 0)) return ts[(Math.random() * ts.length) | 0].path;
    for (const t of ts) t.v = evaluate(t.A, s) + (opt.noise ? (Math.random() * 2 - 1) * opt.noise : 0);
    ts.sort((x, y) => y.v - x.v);
    if (!opt.top) return ts[0].path;
    const t0 = Date.now(), cand = ts.slice(0, opt.top);
    let best = null, bv = -Infinity;
    for (const c of cand) {
      if (winner(c.A) === s) return c.path;
      let ev = 0;
      for (const [a, b, p] of ROLLS) {
        const rs = turns(c.A, 1 - s, [a, b]);
        let worst = rs.length ? Infinity : evaluate(c.A, s);
        for (const r of rs) { const e = evaluate(r.A, s); if (e < worst) worst = e; }
        ev += p * worst;
      }
      if (ev > bv) { bv = ev; best = c; }
      if (Date.now() - t0 > (opt.ms || 900)) break;
    }
    return best.path;
  }
  return { init, steps, apply, legalSteps, turns, pip, winner, evaluate, choose, allHome, own, key, BAR, OFF };
})();

/* 6 lygiai: atsitiktinio ėjimo tikimybė, vertinimo triukšmas (akimis), kiek geriausių kandidatų tikrinama pagal priešininko atsakymus (1 ėjimo „expectimax“). */
const AI = [
  { rnd: 0.45, noise: 25, top: 0 }, { rnd: 0.15, noise: 10, top: 0 }, { rnd: 0.04, noise: 4, top: 0 },
  { rnd: 0, noise: 0, top: 0 }, { rnd: 0, noise: 0, top: 4 }, { rnd: 0, noise: 0, top: 9 }];
function aiCfg(level, task) {
  const a = AI[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  return { rnd: a.rnd * (1 - 0.5 * f), noise: a.noise * (1 - 0.5 * f), top: a.top ? a.top + Math.round(2 * f) : 0, ms: 800 };
}

IQ.register({
  id: 'nardai',
  name: 'Nardai',
  cat: 'strategija',
  pvp: true,
  desc: 'Mesk du kauliukus, apeik lentą ir pirmas išvesk visas 15 šaškių.',
  skill: 'Tikimybės ir rizika',
  rules: `<p>Klasikinės nardų (angl. <i>backgammon</i>) taisyklės, bet <b>be dvigubinimo kauliuko ir be jokių statymų</b> — žaidžiama tik dėl pergalės. Kiekvienas turi 15 šaškių. Baltieji eina prieš laikrodžio rodyklę: nuo viršutinio dešiniojo kampo per viršų į kairę, tada apačia į dešinę ir išveda į dešinįjį apatinį dėklą. Juodieji eina priešinga kryptimi ir išveda į viršutinį dėklą. Pradžioje kiekvienas meta po kauliuką — didesnį išmetęs pradeda ir naudoja abu skaičius.</p>
  <p>Paspaudęs „Mesti kauliukus“, šaškes perkeli tiek taškų, kiek rodo kiekvienas kauliukas (vieną šaškę galima perkelti abiem). Išmetus porą (dublį), ėjimų yra keturi. Negalima statyti į tašką, kur stovi 2 ar daugiau priešininko šaškių. Į tašką su viena priešininko šaške statyti galima — ji nukertama ir padedama ant baro (vidurinė juosta); kol ant baro yra tavo šaškė, pirma turi ją įvesti į priešininko namus. Privaloma išnaudoti abu kauliukus, jei įmanoma; jei galima tik vieną — didesnįjį.</p>
  <p>Kai visos tavo šaškės yra tavo namuose (paskutiniuose 6 taškuose), gali jas išvesti: tiksliu skaičiumi arba didesniu, jei toliau šaškių nebėra. Laimi pirmas išvedęs visas 15. Jei pralaimėjęs nė vienos neišvedė, tai <i>gamonas</i>; jei dar turi šaškę ant baro ar laimėtojo namuose — <i>bekgamonas</i> (tik užrašas, taškai nedauginami).</p>
  <p><b>Valdymas:</b> bakstelėk šaškę (tašką) — paryškės galimi tikslai; bakstelėk tikslą. Išvedimui bakstelėk dėklą dešinėje. „Atšaukti“ grąžina šio ėjimo perkėlimus. Prieš kompiuterį žaidi baltaisiais. 1 lygyje kompiuteris dažnai eina atsitiktinai, o 6 lygyje — vertina pozicijas ir skaičiuoja kiekvieną galimą tavo atsakymo metimą. Rezultatas — kiek akių (taškų iki pabaigos) liko kompiuteriui.</p>
  <p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — kauliukus metate ir einate paeiliui tame pačiame įrenginyje.</p>`,
  unit: 'akių',
  icon: '<rect x="4" y="6" width="32" height="28" rx="2"/><path d="M7 6l3 11 3-11M15 6l3 11 3-11M23 34l3-11 3 11M7 34l3-11 3 11"/><rect x="25" y="9" width="8" height="8" rx="1.5"/><circle cx="29" cy="13" r="1.2" fill="currentColor"/>',
  brain: { r: ['pfc', 'parietal'], a: 'plan', a2: 'gq',
    about: 'Nardai jungia skaičiavimą ir sprendimus esant neapibrėžtumui: kiekvieną ėjimą tenka rinktis tarp saugaus ir rizikingo, įvertinant, kokia tikimybė, kad priešininkas pataikys į pavienę šaškę. Treniruojamas mintinis akių skaičiavimas ir rizikos vertinimas būtent šiame žaidime.',
    tip: 'Pavienė šaškė 1–6 taškų atstumu nuo priešininko kerta maždaug kas trečiu metimu, 7–12 taškų — daug rečiau. Stenkis statyti po dvi šaškes į tašką ir kurti kelių taškų iš eilės užtvarą.' },
  _eng: E, _aiCfg: aiCfg,
  start(root, api) {
    const { h } = IQ, NS = 'http://www.w3.org/2000/svg';
    IQ.css('nardai', `
      .nd-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%}
      .nd-svg{width:min(96vw,560px,calc((100dvh - 230px) * 1.2));min-width:300px;height:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none}
      .nd-bd{fill:#e6cf9f;stroke:#6b4a22;stroke-width:3}.nd-bar{fill:#6b4a22}.nd-tray{fill:#8a6431}
      .nd-p0{fill:#a5432f}.nd-p1{fill:#2f5e79}
      .nd-c0{fill:#f7f3ea;stroke:#4a4030;stroke-width:1.5}.nd-c1{fill:#26221e;stroke:#c9bfae;stroke-width:1.5}
      .nd-n{font:700 12px system-ui,sans-serif;text-anchor:middle;dominant-baseline:central;pointer-events:none}
      .nd-n0{fill:#222}.nd-n1{fill:#fff}
      .nd-hit{fill:transparent;cursor:pointer}
      .nd-sel{fill:none;stroke:#ffc531;stroke-width:3}
      .nd-tg{fill:#ffc531;opacity:.55;pointer-events:none}
      .nd-die{fill:#fff;stroke:#333;stroke-width:1.5}.nd-die.used{opacity:.35}.nd-pip{fill:#222}
      .nd-off{fill:#f7f3ea;stroke:#4a4030;stroke-width:.8}.nd-off.b{fill:#26221e;stroke:#c9bfae}
      .nd-info{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;font-weight:600;font-size:14px;color:var(--muted)}
      .nd-msg{margin:0;font-weight:600;text-align:center;font-size:15px;min-height:1.5em}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);
    const pvp = !!api.pvp, cfg = aiCfg(api.level, api.task);
    const NAME = ['Baltieji', 'Juodieji'], COL = ['#f7f3ea', '#26221e'];
    const human = s => pvp || s === 0;
    let A = E.init(), turn = 0, dice = [], rem = [], phase = 'roll', busy = false, sel = null, snap = null, nSteps = 0, lastT = -1;
    const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    // geometrija (viewBox 362×300)
    const PW = 26, X0 = 3, BX = 159, X1 = 181, TX = 339, TOP = 4, BOT = 296, PH = 122;
    const colX = i => { // taško i (1..24) centras x ir ar viršuje
      if (i >= 13) { const k = i - 13; return [k < 6 ? X0 + PW * k + PW / 2 : X1 + PW * (k - 6) + PW / 2, true]; }
      const k = 12 - i; return [k < 6 ? X0 + PW * k + PW / 2 : X1 + PW * (k - 6) + PW / 2, false]; };
    const svg = el('svg', { viewBox: '0 0 362 300', class: 'nd-svg', role: 'img', 'aria-label': 'Nardų lenta' });
    svg.append(el('rect', { x: 1.5, y: 1.5, width: 359, height: 297, rx: 6, class: 'nd-bd' }), el('rect', { x: BX, y: 1.5, width: X1 - BX, height: 297, class: 'nd-bar' }), el('rect', { x: TX - 1, y: 1.5, width: 362 - TX - 0.5, height: 297, class: 'nd-tray' }));
    for (let i = 1; i <= 24; i++) { const [x, top] = colX(i); const y0 = top ? TOP : BOT, y1 = top ? TOP + PH : BOT - PH;
      svg.append(el('polygon', { points: `${x - PW / 2 + 1},${y0} ${x + PW / 2 - 1},${y0} ${x},${y1}`, class: 'nd-p' + (i % 2) })); }
    const layer = el('g', {}); svg.append(layer);
    const hit = {}; // 1..24 taškai, 'bar0','bar1','off0','off1'
    const mkHit = (k, x, y, w, hh) => { const r = el('rect', { x, y, width: w, height: hh, class: 'nd-hit', 'data-k': k }); r.addEventListener('click', () => tap(k)); svg.append(r); hit[k] = r; };
    for (let i = 1; i <= 24; i++) { const [x, top] = colX(i); mkHit(i, x - PW / 2, top ? 0 : 150, PW, 150); }
    mkHit('bar0', BX, 150, X1 - BX, 150); mkHit('bar1', BX, 0, X1 - BX, 150);
    mkHit('off0', TX - 1, 150, 362 - TX, 150); mkHit('off1', TX - 1, 0, 362 - TX, 150);
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    const info = h('div', { class: 'nd-info' }), msg = h('p', { class: 'nd-msg' });
    const bRoll = h('button', { class: 'btn', onclick: () => roll() }, 'Mesti kauliukus');
    const bUndo = h('button', { class: 'btn alt', onclick: () => undo() }, 'Atšaukti');
    const wrap = h('div', { class: 'nd-wrap' }, pvp ? turnBar : '', svg, h('div', { class: 'row' }, bRoll, bUndo), msg, info);
    root.append(wrap);
    const kOf = (f, s) => f === (s ? 0 : 25) ? 'bar' + s : f; // šaltinio raktas
    const kTo = (t, s) => t === (s ? 25 : 0) ? 'off' + s : t;
    const legal = () => phase === 'move' ? E.legalSteps(A, turn, rem) : [];
    const T_ = root._t = { ai: 0, aiMs: 0, n: () => nSteps, eng: E, turn: () => turn,
      ready: () => !busy && !api.ended && phase !== 'over' && human(turn) && (phase === 'roll' || phase === 'move'),
      moves: () => { if (busy || api.ended || !human(turn)) return []; if (phase === 'roll') return [[bRoll]];
        if (phase !== 'move') return []; return legal().map(m => [hit[kOf(m.f, turn)], hit[kTo(m.t, turn)]]); },
      pos: () => Array.from(A) };

    function die(x, y, v, used) { const g = el('g', {}); g.append(el('rect', { x, y, width: 24, height: 24, rx: 4, class: 'nd-die' + (used ? ' used' : '') }));
      const P = { 1: [[12, 12]], 2: [[6, 6], [18, 18]], 3: [[6, 6], [12, 12], [18, 18]], 4: [[6, 6], [18, 6], [6, 18], [18, 18]], 5: [[6, 6], [18, 6], [12, 12], [6, 18], [18, 18]], 6: [[6, 6], [18, 6], [6, 12], [18, 12], [6, 18], [18, 18]] }[v];
      for (const [a, b] of P) g.append(el('circle', { cx: x + a, cy: y + b, r: 2.4, class: 'nd-pip' + (used ? ' used' : '') })); if (used) g.setAttribute('opacity', '.4'); layer.append(g); }
    function stack(x, top, n, s, small) {
      const r = small ? 10 : 12, step = small ? 20 : 24, show = Math.min(n, 5);
      for (let j = 0; j < show; j++) { const cy = top ? TOP + r + j * step : BOT - r - j * step; layer.append(el('circle', { cx: x, cy, r, class: 'nd-c' + s }));
        if (j === show - 1 && n > 5) { const t = el('text', { x, y: cy, class: 'nd-n nd-n' + s }); t.textContent = n; layer.append(t); } }
    }
    function render(text) {
      layer.innerHTML = '';
      const ls = legal(), mine = new Set(ls.map(m => kOf(m.f, turn)));
      for (let i = 1; i <= 24; i++) { const [x, top] = colX(i); if (A[i]) stack(x, top, Math.abs(A[i]), A[i] > 0 ? 0 : 1, false); }
      const bx = (BX + X1) / 2;
      for (const s of [0, 1]) { const n = A[E.BAR[s]]; for (let j = 0; j < Math.min(n, 4); j++) { const cy = s ? 128 - j * 21 : 172 + j * 21; layer.append(el('circle', { cx: bx, cy, r: 10, class: 'nd-c' + s })); if (j === Math.min(n, 4) - 1 && n > 1) { const t = el('text', { x: bx, y: cy, class: 'nd-n nd-n' + s }); t.textContent = n; layer.append(t); } } }
      for (const s of [0, 1]) { const n = A[E.OFF[s]]; for (let j = 0; j < n; j++) layer.append(el('rect', { x: TX + 2, y: s ? 6 + j * 9 : 288 - j * 9, width: 17, height: 6, rx: 1.5, class: 'nd-off' + (s ? ' b' : '') })); }
      svg.dataset.off0 = A[27]; svg.dataset.off1 = A[28];
      if (dice.length) { const used = dice.length - rem.length, xs = dice.length === 4 ? [196, 224, 252, 280] : [222, 254];
        dice.forEach((v, j) => die(xs[j] - (turn ? 160 : 0), 138, v, j < used)); } // kauliukai — einančiojo pusėje
      if (sel != null) { const k = sel; const r = hit[k]; layer.append(el('rect', { x: +r.getAttribute('x') + 1.5, y: +r.getAttribute('y') + 1.5, width: +r.getAttribute('width') - 3, height: +r.getAttribute('height') - 3, rx: 4, class: 'nd-sel' }));
        for (const m of ls) if (kOf(m.f, turn) === k) { const r2 = hit[kTo(m.t, turn)]; layer.append(el('rect', { x: +r2.getAttribute('x') + 3, y: +r2.getAttribute('y') + 3, width: +r2.getAttribute('width') - 6, height: +r2.getAttribute('height') - 6, rx: 4, class: 'nd-tg' })); } }
      else if (phase === 'move' && human(turn)) for (const k of mine) { const r = hit[k]; layer.append(el('rect', { x: +r.getAttribute('x') + 4, y: +r.getAttribute('y') + (+r.getAttribute('y') ? 146 : 0), width: +r.getAttribute('width') - 8, height: 4, rx: 2, class: 'nd-tg' })); }
      bRoll.hidden = !(phase === 'roll' && human(turn));
      bRoll.textContent = 'Mesti kauliukus';
      bUndo.hidden = !(phase === 'move' && human(turn));
      bUndo.disabled = !snap || nSteps === snap.n;
      const p0 = E.pip(A, 0), p1 = E.pip(A, 1);
      info.textContent = pvp ? `Akių iki pabaigos: baltieji ${p0} · juodieji ${p1}` : `Akių iki pabaigos: tu ${p0} · kompiuteris ${p1}`;
      let t = text;
      if (!t) {
        if (phase === 'over') t = 'Partija baigta.';
        else if (!human(turn)) t = 'Kompiuteris eina…';
        else if (phase === 'roll') t = (pvp ? 'Eina ' + NAME[turn].toLowerCase() + ' — ' : 'Tavo eilė — ') + 'mesk kauliukus.';
        else t = sel == null ? 'Bakstelėk šaškę, kurią nori perkelti (kauliukai: ' + rem.join(', ') + ').' : 'Bakstelėk paryškintą tikslą.';
      }
      msg.textContent = t;
      if (pvp) { turnSw.style.background = COL[turn]; turnBar.style.borderColor = turn ? 'var(--ink)' : 'var(--line)'; turnTx.textContent = phase === 'over' ? 'Partija baigta' : 'Eina: ' + NAME[turn]; }
      api.status(phase === 'over' ? 'Partija baigta' : (pvp ? 'Eina ' + NAME[turn].toLowerCase() : turn === 0 ? 'Tavo eilė' : 'Kompiuterio eilė') + (dice.length ? ' · kauliukai ' + dice.slice(0, 2).join('–') : ''));
    }
    const rnd6 = () => 1 + ((Math.random() * 6) | 0);
    function setDice(a, b) { dice = a === b ? [a, a, a, a] : [a, b]; rem = dice.slice(); }
    function roll() {
      if (busy || api.ended || phase !== 'roll' || !human(turn)) return;
      setDice(rnd6(), rnd6()); begin();
    }
    function begin() { // kauliukai jau išmesti
      phase = 'move'; sel = null; snap = { A: A.slice(), rem: rem.slice(), n: nSteps };
      if (!legal().length) { busy = true; render((human(turn) ? (pvp ? NAME[turn] + ' negali paeiti' : 'Negali paeiti') : 'Kompiuteris negali paeiti') + ' (' + dice.slice(0, 2).join('–') + ') — eilė pereina.'); api.after(1300, () => { busy = false; endTurn(); }); return; }
      if (!human(turn)) { busy = true; render(); api.after(250, aiMove); return; }
      render();
    }
    function tap(k) {
      if (busy || api.ended || phase !== 'move' || !human(turn)) return;
      const ls = legal();
      if (sel != null) { const ms = ls.filter(m => kOf(m.f, turn) === sel && kTo(m.t, turn) === k);
        if (ms.length) { ms.sort((a, b) => a.d - b.d); return step(ms[0]); } }
      if (ls.some(m => kOf(m.f, turn) === k)) { sel = sel === k ? null : k; render(); return; }
      if (sel != null) { sel = null; render(); }
    }
    function step(m) {
      A = E.apply(A, m, turn); rem.splice(rem.indexOf(m.d), 1); nSteps++; sel = null; lastT = m.t;
      if (E.winner(A) >= 0) return finish(E.winner(A));
      if (!rem.length || !legal().length) { if (human(turn)) { busy = true; render(); api.after(450, () => { busy = false; endTurn(); }); } else render(); return false; }
      render(); return true;
    }
    function undo() { if (busy || !snap || phase !== 'move' || !human(turn)) return; A = snap.A.slice(); rem = snap.rem.slice(); nSteps = snap.n; sel = null; render(); }
    function endTurn() {
      if (api.ended || phase === 'over') return;
      turn = 1 - turn; dice = []; rem = []; sel = null; snap = null;
      if (human(turn)) { phase = 'roll'; render(); }
      else { phase = 'ai'; busy = true; render(); api.after(400, () => { setDice(rnd6(), rnd6()); busy = false; begin(); }); }
    }
    function aiMove() {
      if (api.ended || !root.isConnected || pvp) return;
      T_.ai++;
      const t0 = Date.now(), path = E.choose(A, 1, dice.slice(0, 2), cfg) || []; T_.aiMs = Math.max(T_.aiMs, Date.now() - t0);
      let k = 0;
      const go = () => { if (api.ended || !root.isConnected) return;
        if (k >= path.length) { busy = false; endTurn(); return; }
        const m = path[k++]; A = E.apply(A, m, 1); rem.splice(rem.indexOf(m.d), 1); nSteps++;
        if (E.winner(A) >= 0) { busy = false; return finish(1); }
        render(); api.after(420, go); };
      go();
    }
    function finish(w) {
      phase = 'over'; busy = false; sel = null; render();
      const l = 1 - w, lb = A[E.BAR[l]] > 0 || (() => { for (let i = 1; i <= 24; i++) { const home = w ? i >= 19 : i <= 6; if (home && E.own(A, i, l)) return true; } return false; })();
      const kind = A[E.OFF[l]] ? '' : lb ? ' (bekgamonas)' : ' (gamonas)';
      if (pvp) return api.end('Laimėjo ' + NAME[w] + kind + '.');
      if (w === 0) api.win('Laimėjai' + kind + '! Kompiuteriui liko ' + akiu(E.pip(A, 1)) + '.', E.pip(A, 1));
      else api.lose('Kompiuteris išvedė visas šaškes' + kind + '. Tau liko ' + akiu(E.pip(A, 0)) + '.');
    }
    // pradžios metimas: po vieną kauliuką, didesnis pradeda
    let a, b; do { a = rnd6(); b = rnd6(); } while (a === b);
    turn = a > b ? 0 : 1; setDice(a, b);
    const who = pvp ? NAME[turn] : turn === 0 ? 'Tu' : 'Kompiuteris';
    api.toast((pvp ? 'Baltieji ' : 'Tu ') + a + ', ' + (pvp ? 'juodieji ' : 'kompiuteris ') + b + ' — pradeda ' + who.toLowerCase());
    phase = 'move'; begin();
    if (human(turn)) render('Pradžios metimas ' + a + ' ir ' + b + ': pradeda ' + (pvp ? NAME[turn].toLowerCase() : 'tu') + '. Bakstelėk šaškę.');
  }
});
})();
