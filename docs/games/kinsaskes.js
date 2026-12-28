/* Kiniškos šaškės — 121 skylutės žvaigždė, 2 žaidėjai, po 10 figūrėlių priešinguose trikampiuose.
   Langeliai — kubinės koordinatės (x, y, z), x+y+z=0; žvaigždė = dviejų didelių trikampių sąjunga. z — eilutė (−8 viršus … 8 apačia). */
(function(){
'use strict';
const ejimu = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'ėjimą' : n % 10 === 0 || (n % 100 > 10 && n % 100 < 20) ? 'ėjimų' : 'ėjimus');
const E = (() => {
  const C = []; // {x,z,y}
  for (let z = -8; z <= 8; z++) for (let x = -8; x <= 8; x++) { const y = -x - z;
    if ((x >= -4 && y >= -4 && z >= -4) || (x <= 4 && y <= 4 && z <= 4)) C.push({ x, y, z }); }
  const idx = new Map(C.map((c, i) => [c.x + ',' + c.z, i]));
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
  const NB = C.map(c => D.map(([dx, dz]) => { const j = idx.get((c.x + dx) + ',' + (c.z + dz)); return j == null ? -1 : j; }));
  const HOME = [C.map((c, i) => c.z >= 5 ? i : -1).filter(i => i >= 0), C.map((c, i) => c.z <= -5 ? i : -1).filter(i => i >= 0)];
  const GOAL = [HOME[1], HOME[0]];
  const inGoal = [new Uint8Array(C.length), new Uint8Array(C.length)];
  GOAL[0].forEach(i => inGoal[0][i] = 1); GOAL[1].forEach(i => inGoal[1][i] = 1);
  // atstumas iki tikslo viršūnės (0 — viršus (4,4,−8), 1 — apačia (−4,−4,8))
  const DIST = [0, 1].map(p => { const t = p ? { x: -4, y: -4, z: 8 } : { x: 4, y: 4, z: -8 }; return C.map(c => Math.max(Math.abs(c.x - t.x), Math.abs(c.y - t.y), Math.abs(c.z - t.z))); });
  const MAXN = 150; // ėjimų riba kiekvienam žaidėjui
  function init() { const b = new Int8Array(C.length); HOME[0].forEach(i => b[i] = 1); HOME[1].forEach(i => b[i] = 2); return b; }
  // visi tikslai iš langelio i: {t, path}
  function dests(b, i) {
    const out = [], par = new Map([[i, -1]]);
    const p = b[i] - 1;
    for (const j of NB[i]) if (j >= 0 && !b[j]) out.push({ t: j, path: [i, j] });
    const q = [i];
    while (q.length) { const c = q.shift();
      for (let d = 0; d < 6; d++) { const m = NB[c][d]; if (m < 0 || !b[m]) continue; const t = NB[m][d]; if (t < 0 || b[t] || par.has(t)) continue;
        par.set(t, c); q.push(t); const path = [t]; let k = c; while (k !== -1) { path.unshift(k); k = par.get(k); } out.push({ t, path }); } }
    // figūrėlė, pasiekusi tikslo trikampį, jo nebepalieka
    return inGoal[p][i] ? out.filter(m => inGoal[p][m.t]) : out;
  }
  function moves(b, p) { const out = []; for (let i = 0; i < C.length; i++) if (b[i] === p + 1) for (const m of dests(b, i)) out.push({ f: i, t: m.t, path: m.path }); return out; }
  function apply(b, m) { const n = b.slice(); n[m.t] = n[m.f]; n[m.f] = 0; return n; }
  const done = (b, p) => GOAL[p].every(i => b[i]) && GOAL[p].some(i => b[i] === p + 1);
  const inG = (b, p) => GOAL[p].reduce((a, i) => a + (b[i] === p + 1), 0);
  function sumD(b, p) { let s = 0, mx = 0; for (let i = 0; i < C.length; i++) if (b[i] === p + 1) { const d = DIST[p][i]; s += d; if (d > mx) mx = d; } return s + 0.5 * mx; }
  const evalp = (b, p) => sumD(b, 1 - p) - sumD(b, p) + (done(b, p) ? 1000 : 0) - (done(b, 1 - p) ? 1000 : 0);
  const gain = (b, m, p) => DIST[p][m.f] - DIST[p][m.t];
  function best(b, p, opt) {
    let ms = moves(b, p); if (!ms.length) return null;
    if (Math.random() < (opt.rnd || 0)) return ms[(Math.random() * ms.length) | 0];
    const nz = () => opt.noise ? (Math.random() * 2 - 1) * opt.noise : 0;
    for (const m of ms) { const n = apply(b, m); m.n = n; m.v = evalp(n, p) + nz() + Math.random() * 1e-3; if (done(n, p)) m.v += 1e5; }
    ms.sort((a, c) => c.v - a.v);
    if (opt.depth >= 2 && ms[0].v < 5e4) {
      const beam = ms.slice(0, opt.beam || 14);
      for (const m of beam) {
        let nb = m.n;
        if (opt.depth >= 3) { // priešininko geriausias (godus) atsakas
          const om = moves(nb, 1 - p); let bo = null, bv = -1e9;
          for (const o of om) { const v = gain(nb, o, 1 - p); if (v > bv) { bv = v; bo = o; } }
          if (bo) nb = apply(nb, bo);
          if (done(nb, 1 - p)) { m.v = -1e5; continue; }
        }
        let b2 = -1e9; for (const m2 of moves(nb, p)) { const v = evalp(apply(nb, m2), p); if (v > b2) b2 = v; }
        m.v = Math.max(b2, evalp(nb, p)) + nz() * 0.5;
      }
      beam.sort((a, c) => c.v - a.v); return beam[0];
    }
    return ms[0];
  }
  return { C, NB, HOME, GOAL, DIST, MAXN, init, dests, moves, apply, done, inG, sumD, best };
})();

/* 6 lygiai: atsitiktinio ėjimo tikimybė, triukšmas, gylis (1 — godus, 2 — du savo ėjimai, 3 — su priešininko atsaku), kandidatų pluoštas. */
const AI = [
  { rnd: 0.3, noise: 3, depth: 1 }, { rnd: 0.12, noise: 1.5, depth: 1 }, { rnd: 0.04, noise: 0.6, depth: 1 },
  { rnd: 0, noise: 0.3, depth: 2, beam: 8 }, { rnd: 0, noise: 0, depth: 2, beam: 16 }, { rnd: 0, noise: 0, depth: 3, beam: 24 }];
function aiCfg(level, task) {
  const a = AI[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  return Object.assign({}, a, { rnd: a.rnd * (1 - 0.5 * f), noise: a.noise * (1 - 0.5 * f) });
}

IQ.register({
  id: 'kinsaskes',
  name: 'Kiniškos šaškės',
  cat: 'strategija',
  pvp: true,
  desc: 'Šuoliuok grandinėmis per figūrėles ir pirmas perkelk visas 10 į priešingą trikampį.',
  skill: 'Planavimas ir erdvė',
  rules: `<p>Žvaigždės formos lenta su 121 skylute. Kiekvienas žaidėjas turi 10 figūrėlių savo trikampyje; tikslas — pirmam perkelti jas visas į <b>priešingą</b> trikampį. Raudonasis eina pirmas iš apačios į viršų, mėlynasis — iš viršaus į apačią.</p>
  <p>Per ėjimą perkeli vieną figūrėlę: <b>arba</b> į gretimą tuščią skylutę, <b>arba</b> šuoliu per gretimą (savo ar priešininko) figūrėlę į tuščią skylutę už jos. Šuolius galima jungti į grandinę ir sustoti po bet kurio iš jų. Figūrėlės nekertamos. Figūrėlė, pasiekusi tikslo trikampį, jo nebepalieka (gali judėti jo viduje).</p>
  <p><b>Prieš trukdymą:</b> jei priešininkas palieka savo figūrėlių tavo tiksle (savo pradiniame trikampyje), laimi, kai užpildai visas likusias tikslo skylutes — tikslas turi būti pilnas ir jame turi būti bent viena tavo figūrėlė. Jei per ${E.MAXN} ėjimų niekas nelaimi, laimi tas, kurio tiksle daugiau figūrėlių (kitaip lygiosios).</p>
  <p><b>Valdymas:</b> bakstelėk savo figūrėlę — taškeliais pažymėtos visos vietos, kur ji gali nueiti (ir šuolių grandinių pabaigos); bakstelėk tikslą. Paskutinis ėjimas parodomas linija. Prieš kompiuterį žaidi raudonaisiais. 1 lygyje kompiuteris dažnai eina atsitiktinai, 4 lygyje planuoja du savo ėjimus, o 6 lygyje — ir priešininko atsakymą. Rezultatas — per kiek ėjimų laimėjai (mažiau — geriau).</p>
  <p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — raudonasis ir mėlynasis eina paeiliui tame pačiame įrenginyje.</p>`,
  unit: 'ėj.', lowerBetter: true,
  icon: '<path d="M20 3l5 9h10l-5 8 5 8H25l-5 9-5-9H5l5-8-5-8h10z"/><circle cx="20" cy="9" r="2" fill="currentColor"/><circle cx="20" cy="31" r="2"/><circle cx="20" cy="20" r="2" fill="currentColor"/>',
  brain: { r: ['pfc', 'parietal'], a: 'plan', a2: 'gv',
    about: 'Kiniškose šaškėse nieko nekertama — laimi tas, kuris geriau išnaudoja kitų figūrėlių „laiptus“ ilgoms šuolių grandinėms. Tenka erdviškai matyti kelią per kelis šuolius ir planuoti, kad tavo figūrėlės padėtų viena kitai. Tai lavina šio žaidimo erdvinio planavimo įgūdį.',
    tip: 'Nepalik atsilikusių figūrėlių — jos pabaigoje kainuoja daug ėjimų. Statyk figūrėles taip, kad kitos galėtų per jas šokti tolyn, ir stebėk, kokius „laiptus“ paliekia priešininkas.' },
  _eng: E, _aiCfg: aiCfg,
  start(root, api) {
    const { h } = IQ, NS = 'http://www.w3.org/2000/svg';
    IQ.css('kinsaskes', `
      .ks-wrap{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%}
      .ks-svg{width:min(94vw,470px,calc((100dvh - 215px) * .88));min-width:280px;height:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none}
      .ks-star{fill:var(--card2);stroke:var(--line);stroke-width:.06}
      .ks-tri0{fill:color-mix(in srgb,var(--p1) 22%,transparent)}.ks-tri1{fill:color-mix(in srgb,var(--p2l) 22%,transparent)}
      .ks-hole{fill:var(--bg);stroke:var(--muted);stroke-width:.05}
      .ks-p1{fill:var(--p1);stroke:color-mix(in srgb,var(--p1) 60%,#000);stroke-width:.07}.ks-p2{fill:var(--p2l);stroke:color-mix(in srgb,var(--p2l) 60%,#000);stroke-width:.07}
      .ks-sel{fill:none;stroke:var(--accent2);stroke-width:.14}
      .ks-dot{fill:var(--good);pointer-events:none}
      .ks-trail{fill:none;stroke:var(--accent2);stroke-width:.1;stroke-linecap:round;stroke-linejoin:round;opacity:.9;pointer-events:none}
      .ks-hit{fill:transparent;cursor:pointer}
      .ks-info{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;font-weight:600;font-size:14px;color:var(--muted)}
      .ks-msg{margin:0;font-weight:600;text-align:center;font-size:15px;min-height:1.5em}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);
    const pvp = !!api.pvp, cfg = aiCfg(api.level, api.task);
    const NAME = ['Raudonasis', 'Mėlynasis'], COL = ['var(--p1)', 'var(--p2l)'];
    const human = p => pvp || p === 0;
    let b = E.init(), turn = 0, sel = -1, busy = false, over = false, trail = null, nMoves = 0, cnt = [0, 0];
    const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const XY = E.C.map(c => [c.x + c.z / 2, c.z * 0.866]);
    const svg = el('svg', { viewBox: '-6.75 -7.55 13.5 15.1', class: 'ks-svg', role: 'img', 'aria-label': 'Kiniškų šaškių žvaigždė' });
    const tri = (pts, cls) => svg.append(el('polygon', { points: pts.map(p => p.join(',')).join(' '), class: cls }));
    const S = 0.866, R = 0.62; // žvaigždės kontūras: du trikampiai
    tri([[0, -8 * S - R], [6 + R * 0.9, 4 * S + R / 2], [-6 - R * 0.9, 4 * S + R / 2]], 'ks-star');
    tri([[0, 8 * S + R], [6 + R * 0.9, -4 * S - R / 2], [-6 - R * 0.9, -4 * S - R / 2]], 'ks-star');
    tri([[0, 8 * S + 0.5], [2.1, 4.33 - 0.35], [-2.1, 4.33 - 0.35]], 'ks-tri0');
    tri([[0, -8 * S - 0.5], [2.1, -4.33 + 0.35], [-2.1, -4.33 + 0.35]], 'ks-tri1');
    E.C.forEach((c, i) => svg.append(el('circle', { cx: XY[i][0], cy: XY[i][1], r: 0.3, class: 'ks-hole' })));
    const layer = el('g', {}); svg.append(layer);
    const hits = E.C.map((c, i) => { const e = el('circle', { cx: XY[i][0], cy: XY[i][1], r: 0.5, class: 'ks-hit', 'data-i': i, 'data-z': c.z }); e.addEventListener('click', () => tap(i)); svg.append(e); return e; });
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    const info = h('div', { class: 'ks-info' }), msg = h('p', { class: 'ks-msg' });
    root.append(h('div', { class: 'ks-wrap' }, pvp ? turnBar : '', svg, msg, info));
    const T_ = root._t = { ai: 0, aiMs: 0, n: () => nMoves, eng: E, turn: () => turn,
      ready: () => !busy && !over && !api.ended && human(turn),
      moves: () => (busy || over || api.ended || !human(turn)) ? [] : E.moves(b, turn).map(m => [hits[m.f], hits[m.t]]),
      board: () => Array.from(b) };

    function render(text) {
      layer.innerHTML = '';
      if (trail) layer.append(el('polyline', { points: trail.map(i => XY[i].join(',')).join(' '), class: 'ks-trail' }));
      b.forEach((v, i) => { if (v) layer.append(el('circle', { cx: XY[i][0], cy: XY[i][1], r: 0.4, class: 'ks-p' + v, 'data-i': i })); });
      if (sel >= 0) { layer.append(el('circle', { cx: XY[sel][0], cy: XY[sel][1], r: 0.5, class: 'ks-sel' }));
        for (const m of E.dests(b, sel)) layer.append(el('circle', { cx: XY[m.t][0], cy: XY[m.t][1], r: 0.17, class: 'ks-dot' })); }
      info.textContent = (pvp ? 'Tiksle: raudonasis ' : 'Tiksle: tu ') + E.inG(b, 0) + '/10 · ' + (pvp ? 'mėlynasis ' : 'kompiuteris ') + E.inG(b, 1) + '/10';
      msg.textContent = text || (over ? 'Partija baigta.' : !human(turn) ? 'Kompiuteris galvoja…' : sel >= 0 ? 'Bakstelėk pažymėtą vietą (arba kitą savo figūrėlę).' : (pvp ? 'Eina ' + NAME[turn].toLowerCase() + ' — ' : 'Tavo ėjimas — ') + 'bakstelėk savo figūrėlę.');
      if (pvp) { turnSw.style.background = COL[turn]; turnBar.style.borderColor = COL[turn]; turnTx.textContent = over ? 'Partija baigta' : 'Eina: ' + NAME[turn]; }
      api.status(over ? 'Partija baigta' : (pvp ? 'Eina ' + NAME[turn].toLowerCase() : turn === 0 ? 'Tavo ėjimas' : 'Kompiuterio ėjimas') + ' · ėj. ' + (cnt[turn] + 1));
    }
    function tap(i) {
      if (busy || over || api.ended || !human(turn)) return;
      if (sel >= 0) { const m = E.dests(b, sel).find(x => x.t === i); if (m) return move({ f: sel, t: i, path: m.path }); }
      if (b[i] === turn + 1) { sel = sel === i ? -1 : i; if (sel >= 0 && !E.dests(b, sel).length) { api.toast('Ši figūrėlė dabar negali judėti.'); sel = -1; } render(); return; }
      if (sel >= 0) { sel = -1; render(); }
    }
    function move(m) {
      b = E.apply(b, m); trail = m.path; sel = -1; nMoves++; cnt[turn]++;
      const me = turn, op = 1 - turn;
      if (E.done(b, me)) return finish(me, 'užpildė tikslo trikampį');
      if (E.done(b, op)) return finish(op, 'tikslo trikampis užpildytas');
      if (cnt[0] >= E.MAXN && cnt[1] >= E.MAXN) { const a = E.inG(b, 0), c = E.inG(b, 1); return finish(a > c ? 0 : c > a ? 1 : -1, 'pasiekta ' + E.MAXN + ' ėjimų riba, tiksle ' + Math.max(a, c) + ' : ' + Math.min(a, c)); }
      turn = op;
      if (!E.moves(b, turn).length) { api.toast(NAME[turn] + ' negali judėti ir praleidžia'); turn = 1 - turn; }
      if (!human(turn)) { busy = true; render(); api.after(120, aiMove); } else render();
    }
    function finish(w, why) {
      over = true; busy = false; render();
      if (pvp) return api.end(w < 0 ? 'Lygiosios — ' + why + '.' : 'Laimėjo ' + NAME[w] + ' — ' + why + '!');
      if (w === 0) api.win('Laimėjai per ' + ejimu(cnt[0]) + '!', cnt[0]);
      else if (w === 1) api.lose('Kompiuteris pirmas užpildė tikslą (' + why + ').');
      else api.end('Lygiosios — ' + why + '.');
    }
    function aiMove() {
      if (api.ended || over || !root.isConnected || pvp) return;
      T_.ai++;
      const t0 = Date.now(), m = E.best(b, 1, cfg); busy = false; T_.aiMs = Math.max(T_.aiMs, Date.now() - t0);
      if (!m) { turn = 0; render(); return; }
      move(m);
    }
    render(pvp ? 'Pradeda raudonasis (apačioje).' : 'Tu — raudonieji apačioje. Pradėk: bakstelėk figūrėlę.');
  }
});
})();
