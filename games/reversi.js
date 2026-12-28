/* Reversi (Otelas) — 8×8, minimaksas su alfa-beta, pozicijų svoriais, judrumu ir tiksliu pabaigos skaičiavimu. */
(function(){
'use strict';
const E = (() => {
  const D = [-9, -8, -7, -1, 1, 7, 8, 9];
  const W = [
    120, -20, 20, 5, 5, 20, -20, 120,
    -20, -40, -5, -5, -5, -5, -40, -20,
    20, -5, 15, 3, 3, 15, -5, 20,
    5, -5, 3, 3, 3, 3, -5, 5,
    5, -5, 3, 3, 3, 3, -5, 5,
    20, -5, 15, 3, 3, 15, -5, 20,
    -20, -40, -5, -5, -5, -5, -40, -20,
    120, -20, 20, 5, 5, 20, -20, 120];
  const CORN = { 9: 0, 14: 7, 49: 56, 54: 63, 1: 0, 8: 0, 6: 7, 15: 7, 48: 56, 57: 56, 55: 63, 62: 63 };
  function init() { const b = new Array(64).fill(0); b[27] = b[36] = -1; b[28] = b[35] = 1; return b; }
  // kryptis tinkama, jei nuo sq einant d nekertamas lentos kraštas
  function flips(b, sq, s) {
    if (b[sq]) return null;
    const out = [];
    for (const d of D) {
      let t = sq + d, prevCol = sq & 7; const run = [];
      while (t >= 0 && t < 64 && Math.abs((t & 7) - prevCol) <= 1 && b[t] === -s) { run.push(t); prevCol = t & 7; t += d; }
      if (run.length && t >= 0 && t < 64 && Math.abs((t & 7) - prevCol) <= 1 && b[t] === s) out.push(...run);
    }
    return out.length ? out : null;
  }
  function moves(b, s) { const ms = []; for (let sq = 0; sq < 64; sq++) { const f = flips(b, sq, s); if (f) ms.push({ sq, f }); } return ms; }
  function apply(b, m, s) { b[m.sq] = s; for (const x of m.f) b[x] = s; return b; }
  const count = (b, s) => b.reduce((a, x) => a + (x === s), 0);
  function evaluate(b, s) {
    let pos = 0;
    for (let i = 0; i < 64; i++) if (b[i]) {
      let w = W[i];
      if (i in CORN && b[CORN[i]]) w = 4; // kampas jau užimtas — šalia esantys langeliai nebepavojingi
      pos += w * b[i];
    }
    const my = moves(b, s).length, op = moves(b, -s).length;
    const mob = my + op ? 60 * (my - op) / (my + op + 2) : 0;
    return pos * s + mob;
  }
  const INF = 1e9, STOP = {};
  function search(b, s, opts) {
    const empties = b.filter(x => !x).length;
    const T = opts.time || 800, deadline = Date.now() + T, t0 = Date.now();
    let nodes = 0, canStop = false, exact = false;
    const tick = () => { if ((++nodes & 255) === 0 && canStop && Date.now() > deadline) throw STOP; };
    function ab(b, s, d, alpha, beta, passed) {
      tick();
      const ms = moves(b, s);
      if (!ms.length) {
        if (passed || !moves(b, -s).length) { const diff = count(b, s) - count(b, -s); return diff * 10000 + (diff > 0 ? 1 : diff < 0 ? -1 : 0); }
        return -ab(b, -s, d, -beta, -alpha, true);
      }
      if (d <= 0) return exact ? (count(b, s) - count(b, -s)) * 10000 : evaluate(b, s);
      ms.sort((x, y) => W[y.sq] - W[x.sq]);
      let best = -INF;
      for (const m of ms) {
        const v = -ab(apply(b.slice(), m, s), -s, d - 1, -beta, -alpha, false);
        if (v > best) best = v;
        if (v > alpha) alpha = v;
        if (alpha >= beta) break;
      }
      return best;
    }
    let root = moves(b, s);
    if (root.length <= 1) return root[0] || null;
    root.sort((x, y) => W[y.sq] - W[x.sq]);
    function runRoot(d, noise) {
      let alpha = -INF; const sc = new Map();
      for (const m of root) {
        let v = -ab(apply(b.slice(), m, s), -s, d - 1, -INF, noise ? INF : -alpha, false);
        v += noise ? (Math.random() * 2 - 1) * noise : 0;
        sc.set(m, v); if (v > alpha) alpha = v;
      }
      return root.slice().sort((x, y) => sc.get(y) - sc.get(x));
    }
    const tryExact = empties <= (opts.exact || 0);
    // 1) euristinė paieška didinant gylį
    for (let d = 1; d <= Math.min(opts.depth, empties); d++) {
      canStop = d > 1;
      try { root = runRoot(d, opts.noise || 0); } catch (e) { if (e !== STOP) throw e; break; }
      if (d > 1 && Date.now() - t0 > T * (tryExact ? 0.3 : 0.4)) break;
    }
    // 2) tiksli pabaiga, jei spėjama iki laiko ribos
    if (tryExact) {
      exact = true; canStop = true;
      try { root = runRoot(empties, 0); } catch (e) { if (e !== STOP) throw e; }
    }
    return root[0];
  }
  return { init, flips, moves, apply, count, evaluate, search };
})();

/* 6 lygiai (IQ 90…150): gylis, triukšmas, atsitiktinio ėjimo tikimybė, tikslaus pabaigos skaičiavimo riba (tuščių langelių), laikas.
   Užduotis 0..9: triukšmas mažėja iki 40 %, klaidos — iki 50 %. */
const AI = [
  { depth: 1, noise: 40, rnd: 0.35, exact: 0, time: 300 },
  { depth: 2, noise: 20, rnd: 0.12, exact: 0, time: 400 },
  { depth: 3, noise: 8, rnd: 0.04, exact: 6, time: 500 },
  { depth: 4, noise: 3, rnd: 0, exact: 8, time: 600 },
  { depth: 5, noise: 0, rnd: 0, exact: 10, time: 700 },
  { depth: 9, noise: 0, rnd: 0, exact: 14, time: 900 }];
function aiCfg(level, task) {
  const b = AI[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  return { depth: b.depth, exact: b.exact, noise: b.noise * (1 - 0.4 * f), rnd: b.rnd * (1 - 0.5 * f), time: Math.round(b.time + (level >= 4 ? 300 * f : 0)) };
}

IQ.register({
  id: 'reversi',
  name: 'Reversi',
  cat: 'strategija',
  pvp: true,
  desc: 'Apsupk priešininko diskus ir apversk juos į savo spalvą.',
  skill: 'Strateginis planavimas',
  rules: `<p>Tu žaidi juodaisiais ir eini pirmas. Dėk diską taip, kad tarp jo ir kito tavo disko tiesia linija (horizontaliai, vertikaliai ar įstrižai) būtų nenutrūkstama kompiuterio diskų eilė — visi jie apsivers į tavo spalvą. Galimi ėjimai pažymėti taškeliais.</p>
  <p>Jei negali padaryti nė vieno ėjimo, praleidi eilę. Žaidimas baigiasi, kai ėjimų neturi nė vienas. Laimi tas, kurio diskų daugiau. Patarimas: kampai labai vertingi, o langeliai šalia tuščio kampo — pavojingi.</p>
  <p>Sunkumas: nuo 1 lygio (kompiuteris dažnai klysta) iki 6 lygio (gilus skaičiavimas ir tiksli pabaiga). Rezultatas — tavo diskų skaičius pergalės metu.</p>
  <p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — juodieji (pradeda) ir baltieji deda diskus paeiliui tame pačiame įrenginyje; taisyklės tos pačios, galimi ėjimai pažymėti tam, kieno eilė. Kieno ėjimas, rodo juosta virš lentos.</p>`,
  unit: 'disk.',
  icon: '<rect x="5" y="5" width="30" height="30" rx="3"/><circle cx="15" cy="15" r="5" fill="currentColor"/><circle cx="25" cy="25" r="5" fill="currentColor"/><circle cx="25" cy="15" r="5"/><circle cx="15" cy="25" r="5"/>',
  _eng: E, _aiCfg: aiCfg,
  start(root, api) {
    const { h } = IQ;
    IQ.css('reversi', `
      .rev-board{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:2px;padding:6px;width:min(92vw,500px);aspect-ratio:1;background:#1d5e3a;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.25);touch-action:manipulation;user-select:none;-webkit-user-select:none}
      .rev-sq{border:0;padding:0;margin:0;background:#2f8a55;border-radius:3px;display:grid;place-items:center;position:relative;cursor:pointer;aspect-ratio:1}
      .rev-sq.last{background:#3aa266}
      .rev-d{width:82%;height:82%;border-radius:50%;transition:background .25s,transform .25s;pointer-events:none}
      .rev-d.b{background:radial-gradient(circle at 35% 30%,#555,#111 70%);box-shadow:0 2px 3px rgba(0,0,0,.5)}
      .rev-d.w{background:radial-gradient(circle at 35% 30%,#fff,#ddd 70%);box-shadow:0 2px 3px rgba(0,0,0,.45)}
      .rev-d.flip{animation:rev-flip .3s}
      @keyframes rev-flip{50%{transform:scaleX(.1)}}
      .rev-sq.mv::after{content:'';width:26%;height:26%;border-radius:50%;background:rgba(0,0,0,.28);box-shadow:inset 0 0 0 2px rgba(255,255,255,.25)}
      .rev-info{display:flex;gap:18px;justify-content:center;align-items:center;font-weight:600;flex-wrap:wrap}
      .rev-info i{display:inline-block;width:16px;height:16px;border-radius:50%;vertical-align:-3px;margin-right:6px;border:1px solid var(--line)}`);

    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);
    const cfg = aiCfg(api.level, api.task), pvp = !!api.pvp;
    const NAME = { 1: 'Juodieji', '-1': 'Baltieji' }, COL = { 1: '#111', '-1': '#fff' };
    const human = s => pvp || s === 1;
    let b = E.init(), turn = 1, busy = false, last = -1, flipped = [], over = false, overSide = 0, nMoves = 0;
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    if (pvp) root.append(turnBar);
    const info = h('div', { class: 'rev-info' });
    const board = h('div', { class: 'rev-board', 'aria-label': 'Reversi lenta' });
    const msg = h('p', { class: 'info', style: { margin: 0, fontWeight: 600 } });
    root.append(info, board, msg);
    const cells = [];
    for (let sq = 0; sq < 64; sq++) { const el = h('button', { class: 'rev-sq', onclick: () => click(sq) }); cells.push(el); board.append(el); }
    // testams
    const T_ = root._t = { ai: 0, n: () => nMoves, turn: () => turn === 1 ? 0 : 1,
      ready: () => !busy && !api.ended && !over && human(turn), moves: () => E.moves(b, turn).map(m => [cells[m.sq]]) };

    function render(text) {
      const ms = human(turn) && !busy && !api.ended && !over ? E.moves(b, turn).map(m => m.sq) : [];
      cells.forEach((el, sq) => {
        el.innerHTML = '';
        if (b[sq]) el.append(h('span', { class: 'rev-d ' + (b[sq] > 0 ? 'b' : 'w') + (flipped.includes(sq) ? ' flip' : '') }));
        el.classList.toggle('mv', ms.includes(sq));
        el.classList.toggle('last', sq === last);
        el.setAttribute('aria-label', 'abcdefgh'[sq & 7] + (8 - (sq >> 3)) + (b[sq] ? (b[sq] > 0 ? ' juodas' : ' baltas') : ms.includes(sq) ? ' galimas ėjimas' : ''));
      });
      const nb = E.count(b, 1), nw = E.count(b, -1);
      info.innerHTML = '';
      info.append(h('span', null, h('i', { style: { background: '#111' } }), (pvp ? 'Juodieji: ' : 'Tu: ') + nb), h('span', null, h('i', { style: { background: '#fff' } }), (pvp ? 'Baltieji: ' : 'Kompiuteris: ') + nw));
      if (pvp) {
        const t = text || (api.ended || over ? 'Partija baigta.' : 'Eina ' + NAME[turn].toLowerCase() + ' — dėk diską pažymėtame langelyje.');
        msg.textContent = t;
        const c = over ? overSide : turn;
        turnSw.style.background = c ? COL[c] : 'linear-gradient(90deg,#111 50%,#fff 50%)';
        turnBar.style.borderColor = c === 1 ? 'var(--ink)' : 'var(--line)';
        turnTx.textContent = over ? (overSide ? 'Laimėjo ' + NAME[overSide] : 'Lygiosios') : 'Eina: ' + NAME[turn];
        api.status((over ? 'Partija baigta' : 'Eina ' + NAME[turn].toLowerCase()) + ' · juodi ' + nb + ' : balti ' + nw);
        return;
      }
      const t = text || (api.ended ? 'Partija baigta.' : turn === 1 ? 'Tavo ėjimas — dėk diską pažymėtame langelyje.' : 'Kompiuteris galvoja…');
      msg.textContent = t;
      api.status((turn === 1 ? 'Tavo ėjimas' : 'Kompiuterio ėjimas') + ' · juodi ' + nb + ' : balti ' + nw);
    }
    function click(sq) {
      if (busy || api.ended || over || !human(turn)) return;
      const f = E.flips(b, sq, turn);
      if (!f) { if (!b[sq]) api.toast('Čia nieko neapverstum.'); return; }
      place({ sq, f }, turn);
    }
    function place(m, s) {
      E.apply(b, m, s); last = m.sq; flipped = m.f; nMoves++;
      next(-s);
    }
    function finish() {
      const nb = E.count(b, 1), nw = E.count(b, -1);
      if (pvp) {
        over = true; overSide = Math.sign(nb - nw); render();
        return api.end(nb === nw ? 'Lygiosios ' + nb + ' : ' + nw + '.' : 'Laimėjo ' + NAME[overSide] + ' ' + Math.max(nb, nw) + ' : ' + Math.min(nb, nw) + '!');
      }
      render();
      if (nb > nw) api.win('Laimėjai ' + nb + ' : ' + nw + '!', nb);
      else if (nb < nw) api.lose('Kompiuteris laimėjo ' + nw + ' : ' + nb + '.');
      else api.end('Lygiosios ' + nb + ' : ' + nw + '.');
    }
    function next(s) {
      if (!E.moves(b, s).length) {
        if (!E.moves(b, -s).length) return finish();
        turn = -s;
        if (pvp) { render(NAME[s] + ' neturi ėjimų ir praleidžia — vėl eina ' + NAME[-s].toLowerCase() + '.'); api.toast(NAME[s] + ' praleidžia ėjimą'); return; }
        if (s === 1) { render('Neturi ėjimų — praleidi eilę.'); api.toast('Neturi ėjimų — eilė pereina kompiuteriui'); busy = true; api.after(900, aiMove); }
        else { busy = false; render('Kompiuteris neturi ėjimų ir praleidžia. Vėl tavo eilė.'); }
        return;
      }
      turn = s;
      if (s === -1 && !pvp) { busy = true; render(); api.after(350, aiMove); }
      else { busy = false; render(); }
    }
    function aiMove() {
      if (api.ended || !root.isConnected || pvp) return;
      T_.ai++;
      const ms = E.moves(b, -1);
      const m = Math.random() < cfg.rnd ? IQ.pick(ms) : E.search(b, -1, cfg);
      busy = false;
      place(m, -1);
    }
    render();
  }
});
})();
