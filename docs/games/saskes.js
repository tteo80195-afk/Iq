/* Šaškės — rusiškų šaškių taisyklės 8×8: privalomas kirtimas, kirtimai atgal, kirtimų grandinės, „skraidančios“ damos. */
(function(){
'use strict';
/* ================= Variklis ================= */
const E = (() => {
  const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const on = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const lastRow = s => s === 1 ? 0 : 7;
  function init() {
    const b = new Array(64).fill(0);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { if (r < 3) b[r * 8 + c] = -1; else if (r > 4) b[r * 8 + c] = 1; }
    return b;
  }
  // ar dama/šaškė langelyje sq dar gali ką nors kirsti (caps — jau nukirsti, bet dar ant lentos)
  function canCap(b, s, sq, king, caps) {
    const r = sq >> 3, c = sq & 7;
    for (const [dr, dc] of DIRS) {
      if (!king) {
        const r2 = r + 2 * dr, c2 = c + 2 * dc; if (!on(r2, c2)) continue;
        const e = (r + dr) * 8 + c + dc;
        if (b[e] * s < 0 && !caps.includes(e) && b[r2 * 8 + c2] === 0) return true;
      } else {
        let r1 = r + dr, c1 = c + dc;
        while (on(r1, c1) && b[r1 * 8 + c1] === 0) { r1 += dr; c1 += dc; }
        if (!on(r1, c1)) continue;
        const e = r1 * 8 + c1;
        if (b[e] * s < 0 && !caps.includes(e) && on(r1 + dr, c1 + dc) && b[(r1 + dr) * 8 + c1 + dc] === 0) return true;
      }
    }
    return false;
  }
  function capDFS(b, s, sq, king, path, caps, out) {
    const r = sq >> 3, c = sq & 7; let any = false;
    for (const [dr, dc] of DIRS) {
      if (!king) {
        const r2 = r + 2 * dr, c2 = c + 2 * dc; if (!on(r2, c2)) continue;
        const e = (r + dr) * 8 + c + dc, t = r2 * 8 + c2;
        if (b[e] * s < 0 && !caps.includes(e) && b[t] === 0) {
          any = true; caps.push(e); path.push(t);
          capDFS(b, s, t, r2 === lastRow(s), path, caps, out); // pasiekusi paskutinę eilę tampa dama ir kerta toliau kaip dama
          caps.pop(); path.pop();
        }
      } else {
        let r1 = r + dr, c1 = c + dc;
        while (on(r1, c1) && b[r1 * 8 + c1] === 0) { r1 += dr; c1 += dc; }
        if (!on(r1, c1)) continue;
        const e = r1 * 8 + c1;
        if (!(b[e] * s < 0) || caps.includes(e)) continue;
        const lands = []; let r2 = r1 + dr, c2 = c1 + dc;
        while (on(r2, c2) && b[r2 * 8 + c2] === 0) { lands.push(r2 * 8 + c2); r2 += dr; c2 += dc; }
        if (!lands.length) continue;
        any = true; caps.push(e);
        const cont = lands.filter(t => canCap(b, s, t, true, caps));
        for (const t of (cont.length ? cont : lands)) { path.push(t); capDFS(b, s, t, true, path, caps, out); path.pop(); }
        caps.pop();
      }
    }
    if (!any && caps.length) out.push({ path: path.slice(), caps: caps.slice() });
  }
  function gen(b, s) {
    const caps = [];
    for (let sq = 0; sq < 64; sq++) {
      const p = b[sq]; if (!p || Math.sign(p) !== s) continue;
      b[sq] = 0; capDFS(b, s, sq, Math.abs(p) === 2, [sq], [], caps); b[sq] = p;
    }
    if (caps.length) return caps;
    const mv = [];
    for (let sq = 0; sq < 64; sq++) {
      const p = b[sq]; if (!p || Math.sign(p) !== s) continue;
      const r = sq >> 3, c = sq & 7;
      for (const [dr, dc] of DIRS) {
        if (Math.abs(p) === 1) {
          if (dr !== -s) continue;
          if (on(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === 0) mv.push({ path: [sq, (r + dr) * 8 + c + dc], caps: [] });
        } else {
          let r1 = r + dr, c1 = c + dc;
          while (on(r1, c1) && b[r1 * 8 + c1] === 0) { mv.push({ path: [sq, r1 * 8 + c1], caps: [] }); r1 += dr; c1 += dc; }
        }
      }
    }
    return mv;
  }
  function apply(b, m) {
    const from = m.path[0], to = m.path[m.path.length - 1], p = b[from], s = Math.sign(p);
    b[from] = 0;
    for (const x of m.caps) b[x] = 0;
    b[to] = Math.abs(p) === 1 && m.path.some((x, i) => i && (x >> 3) === lastRow(s)) ? 2 * s : p;
    return b;
  }
  function evaluate(b, s) {
    let sc = 0, n = 0;
    for (let sq = 0; sq < 64; sq++) {
      const p = b[sq]; if (!p) continue;
      n++;
      const r = sq >> 3, c = sq & 7, w = p > 0;
      let v;
      if (p === 1 || p === -1) {
        const adv = w ? 7 - r : r;
        v = 100 + adv * 5 + (c >= 2 && c <= 5 ? 4 : 0) + (adv === 0 ? 6 : 0) + (c === 0 || c === 7 ? -3 : 0);
      } else v = 330 + (r === c || r + c === 7 ? 12 : 0);
      sc += w ? v : -v;
    }
    return sc * s;
  }
  const INF = 1e9, WIN = 10000, STOP = {};
  function search(b, s, opts) {
    const deadline = Date.now() + (opts.time || 800); let nodes = 0, canStop = false;
    const tick = () => { if ((++nodes & 511) === 0 && canStop && Date.now() > deadline) throw STOP; };
    const ord = ms => ms.sort((a, c) => c.caps.length - a.caps.length);
    function ab(b, s, d, alpha, beta, ply, lim) {
      tick();
      const ms = gen(b, s);
      if (!ms.length) return -WIN + ply;
      if (d <= 0 && (!ms[0].caps.length || ply >= lim)) return evaluate(b, s);
      let best = -INF;
      for (const m of ord(ms)) {
        const v = -ab(apply(b.slice(), m), -s, d - 1, -beta, -alpha, ply + 1, lim);
        if (v > best) best = v;
        if (v > alpha) alpha = v;
        if (alpha >= beta) break;
      }
      return best;
    }
    let root = gen(b, s);
    if (root.length <= 1) return root[0] || null;
    const noise = opts.noise || 0;
    let best = root[0];
    for (let d = 1; d <= opts.depth; d++) {
      canStop = d > 1;
      try {
        let alpha = -INF; const sc = new Map();
        for (const m of root) {
          let v = -ab(apply(b.slice(), m), -s, d - 1, -INF, noise ? INF : -alpha, 1, d + 8);
          v += noise ? (Math.random() * 2 - 1) * noise : 0;
          sc.set(m, v); if (v > alpha) alpha = v;
        }
        root = root.slice().sort((a, c) => sc.get(c) - sc.get(a));
        best = root[0];
        if (Math.abs(sc.get(best)) > WIN - 200) break;
      } catch (e) { if (e !== STOP) throw e; break; }
      if (d > 1 && Date.now() > deadline - (opts.time || 800) * 0.6) break;
    }
    return best;
  }
  return { init, gen, apply, evaluate, search };
})();

let flipEach = false; // 2 žaidėjų režime: apversti lentą ėjusiojo pusėn
/* 6 lygiai (IQ 90…150): paieškos gylis (pusėjimiai), triukšmas, atsitiktinio ėjimo tikimybė, laiko riba.
   Užduotis 0..9: triukšmas mažėja iki 40 %, klaidos — iki 50 %. */
const AI = [
  { depth: 1, noise: 60, rnd: 0.30, time: 300 },
  { depth: 2, noise: 25, rnd: 0.12, time: 400 },
  { depth: 3, noise: 12, rnd: 0.04, time: 500 },
  { depth: 4, noise: 6, rnd: 0, time: 600 },
  { depth: 6, noise: 2, rnd: 0, time: 800 },
  { depth: 12, noise: 0, rnd: 0, time: 900 }];
function aiCfg(level, task) {
  const b = AI[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  return { depth: b.depth, noise: b.noise * (1 - 0.4 * f), rnd: b.rnd * (1 - 0.5 * f), time: Math.round(b.time + (level >= 4 ? 300 * f : 0)) };
}

IQ.register({
  id: 'saskes',
  name: 'Šaškės',
  cat: 'strategija',
  pvp: true, net: true, netSides: ['Baltieji (šviesios)', 'Juodieji (tamsios)'],
  desc: 'Rusiškos šaškės prieš kompiuterį: privalomi kirtimai ir skraidančios damos.',
  skill: 'Taktinis mąstymas',
  rules: `<p>Žaidžiama pagal <b>rusiškų šaškių</b> taisykles 8×8 lentoje tamsiais langeliais. Tu — šviesios šaškės (apačioje) ir eini pirmas.</p>
  <ul><li>Paprasta šaškė eina įstrižai vienu langeliu tik į priekį, bet <b>kirsti gali ir pirmyn, ir atgal</b> — peršokdama priešo šaškę į tuščią langelį už jos.</li>
  <li><b>Kirsti privaloma.</b> Jei gali kirsti — pažymėtos šaškės, kurios privalo kirsti. Jei galimi keli kirtimai, gali rinktis bet kurį, bet pasirinktą grandinę reikia užbaigti iki galo.</li>
  <li>Šaškė, pasiekusi paskutinę eilę, tampa <b>dama</b> (♛). Dama eina ir kerta įstrižai bet kokiu atstumu („skraido“) ir gali sustoti bet kuriame laisvame langelyje už nukirstos šaškės (jei iš kurio nors jų gali kirsti toliau — privalo sustoti ten). Jei šaškė tampa dama kirtimo viduryje, ji kerta toliau jau kaip dama.</li>
  <li>Tos pačios šaškės kirtimo metu negalima peršokti du kartus; nukirstos šaškės nuimamos ėjimo pabaigoje.</li>
  <li>Laimi tas, kuris nukerta ar užblokuoja visas priešo šaškes. Jei 15 ėjimų iš eilės (abiems pusėms) juda tik damos ir niekas nekertama — lygiosios.</li></ul>
  <p>Valdymas: spausk savo šaškę, tada pažymėtą langelį. Kertant kelis kartus spausk kiekvieną nusileidimo langelį iš eilės. Sunkumas: nuo 1 lygio (kompiuteris dažnai klysta) iki 6 lygio (gilus skaičiavimas). Rezultatas — kiek ėjimų prireikė laimėti.</p>
  <p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — baltieji (šviesios, pradeda) ir juodieji eina paeiliui tame pačiame įrenginyje pagal tas pačias taisykles. Kieno ėjimas, rodo juosta virš lentos. Jei telefoną perduodate vienas kitam, įjunk „Apversti lentą kiekvieną ėjimą“ — ėjusiojo šaškės visada bus apačioje. Tokios partijos į rekordus neįskaitomos.</p>
  <p><b>2 telefonai</b> (tik savarankiškoje svetainės versijoje): kiekvienas žaidžia savo telefone, telefonai susijungia tiesiogiai. Kvietimą sukūręs žaidžia baltosiomis (šviesiomis), jo šaškės apačioje; prisijungusio telefone apačioje – juodosios.</p>`,
  unit: 'ėj.', lowerBetter: true,
  icon: '<circle cx="15" cy="25" r="8"/><circle cx="15" cy="25" r="4"/><circle cx="26" cy="14" r="8" fill="currentColor"/>',
  _eng: E, _aiCfg: aiCfg,
  start(root, api) {
    const { h } = IQ;
    IQ.css('saskes', `
      .sas-board{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));width:min(92vw,520px);aspect-ratio:1;border-radius:8px;overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,.2);touch-action:manipulation;user-select:none;-webkit-user-select:none}
      .sas-sq{position:relative;border:0;padding:0;margin:0;aspect-ratio:1;background:#eed8b4;display:grid;place-items:center}
      .sas-sq.d{background:#9b6b48;cursor:pointer}
      .sas-sq.last{background:#b8894a}
      .sas-sq.tg::after{content:'';position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(255,230,120,.85);box-shadow:0 0 0 3px rgba(60,40,10,.35);pointer-events:none}
      .sas-pc{width:80%;height:80%;border-radius:50%;display:grid;place-items:center;position:relative;pointer-events:none;font:calc(min(92vw,520px)/8*.42)/1 "Segoe UI Symbol","DejaVu Sans",serif;transition:transform .12s}
      .sas-pc.w{background:radial-gradient(circle at 35% 30%,#fffaf0,#e9dcc0 60%,#cdbb96);box-shadow:inset 0 0 0 3px #b9a47c,0 3px 4px rgba(0,0,0,.4);color:#a06a10}
      .sas-pc.b{background:radial-gradient(circle at 35% 30%,#5a4a42,#2a201b 65%,#140e0b);box-shadow:inset 0 0 0 3px #4b3b33,0 3px 4px rgba(0,0,0,.5);color:#f0c040}
      .sas-pc.ghost{opacity:.35}
      .sas-sq.sel .sas-pc{transform:scale(1.08);box-shadow:0 0 0 4px #3a7bff,0 4px 8px rgba(0,0,0,.5)}
      .sas-sq.must .sas-pc{animation:sas-pulse 1s ease-in-out infinite alternate}
      @keyframes sas-pulse{from{box-shadow:0 0 0 2px #ff5a3c,0 3px 4px rgba(0,0,0,.4)}to{box-shadow:0 0 0 6px #ff5a3c,0 3px 4px rgba(0,0,0,.4)}}
      .sas-info{display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap;font-weight:600}
      .sas-dot{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:5px}
      .sas-info .on{outline:2px solid var(--accent);outline-offset:3px;border-radius:999px;padding:0 6px}
      .sas-flip{display:flex;gap:10px;align-items:center;justify-content:center;min-height:44px;cursor:pointer;font-weight:600}
      .sas-flip input{width:22px;height:22px;flex:none;accent-color:var(--brand)}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);

    const cfg = aiCfg(api.level, api.task), pvp = !!api.pvp, net = api.net || null, myS = net ? (net.side === 0 ? 1 : -1) : 0;
    const netWait = () => !!net && (turn !== myS || !net.live());
    const NAME = { 1: 'Baltieji', '-1': 'Juodieji' }, DOT = { 1: '#efe3c8', '-1': '#2a201b' };
    const human = s => pvp || s === 1;
    let over = false, overSide = 0;
    let b = E.init(), turn = 1, partial = [], moves = E.gen(b, 1), busy = false, quiet = 0, myMoves = 0, view = null, last = [];
    const board = h('div', { class: 'sas-board', 'aria-label': 'Šaškių lenta' });
    const info = h('div', { class: 'sas-info' });
    const msg = h('p', { class: 'info', style: { margin: 0, fontWeight: 600 } });
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    let flipBox = '';
    if (pvp && !net) {
      const cb = h('input', { type: 'checkbox' }); cb.checked = flipEach;
      cb.onchange = () => { flipEach = cb.checked; render(); };
      flipBox = h('label', { class: 'sas-flip' }, cb, 'Apversti lentą kiekvieną ėjimą');
    }
    root.append(pvp ? turnBar : '', info, board, msg, flipBox);
    // i — vieta ekrane, sq — langelis lentoje (apvertus 180° sq = 63 - i; langelio spalva nesikeičia)
    const flipped = () => net ? myS === -1 : pvp && flipEach && turn === -1 && !over;
    const toSq = i => flipped() ? 63 - i : i;
    const cells = [];
    for (let i = 0; i < 64; i++) {
      const dark = ((i >> 3) + (i & 7)) % 2 === 1;
      const el = h('button', { class: dark ? 'sas-sq d' : 'sas-sq', onclick: () => click(toSq(i)) });
      if (!dark) el.tabIndex = -1;
      cells.push(el); board.append(el);
    }
    const cellOf = sq => cells[flipped() ? 63 - sq : sq];
    // testams: galimi ėjimai kaip spaudžiamų langelių sekos
    const T_ = root._t = { ai: 0, n: () => nMoves, turn: () => turn === 1 ? 0 : 1, board: () => b.slice(), side: () => turn,
      ready: () => !busy && !api.ended && !over && human(turn) && !partial.length && !netWait(),
      moves: () => moves.map(m => m.path.map(sq => () => cellOf(sq))) };
    let nMoves = 0;
    const cand = () => moves.filter(m => partial.every((x, i) => m.path[i] === x));
    const movable = () => new Set(moves.map(m => m.path[0]));

    function render() {
      // rodomas vaizdas: lenta + (dalinai atliktas ar animuojamas ėjimas)
      const shown = b.slice(); let ghosts = [], selSq = -1, targets = [];
      const v = view || (partial.length ? { path: partial, caps: (cand()[0] || { caps: [] }).caps.slice(0, partial.length - 1) } : null);
      if (v) {
        const from = v.path[0], at = v.path[v.path.length - 1];
        const p = b[from]; shown[from] = 0; shown[at] = p; ghosts = v.caps; selSq = at;
      }
      if (!view && partial.length) targets = [...new Set(cand().map(m => m.path[partial.length]))];
      const must = !view && !partial.length && human(turn) && (!net || turn === myS) && !over && moves.length && moves[0].caps.length ? movable() : new Set();
      cells.forEach((el, i) => {
        const sq = toSq(i);
        el.innerHTML = '';
        const p = shown[sq];
        if (p) el.append(h('span', { class: 'sas-pc ' + (p > 0 ? 'w' : 'b') + (ghosts.includes(sq) ? ' ghost' : '') }, Math.abs(p) === 2 ? '♛︎' : ''));
        el.classList.toggle('sel', sq === selSq);
        el.classList.toggle('tg', targets.includes(sq));
        el.classList.toggle('must', must.has(sq));
        el.classList.toggle('last', last.includes(sq));
        el.setAttribute('aria-label', 'abcdefgh'[sq & 7] + (8 - (sq >> 3)) + (p ? (pvp ? (p > 0 ? ' balta' : ' juoda') : p > 0 ? ' tavo' : ' kompiuterio') + (Math.abs(p) === 2 ? ' dama' : ' šaškė') : ''));
      });
      let nw = 0, nb = 0; b.forEach(p => { if (p > 0) nw++; else if (p < 0) nb++; });
      info.innerHTML = '';
      const on = s => pvp && !over && turn === s ? 'on' : null;
      info.append(h('span', { class: on(1) }, h('span', { class: 'sas-dot', style: { background: DOT[1], boxShadow: 'inset 0 0 0 2px #b9a47c' } }), (pvp ? 'Baltieji: ' : 'Tavo: ') + nw),
        h('span', { class: on(-1) }, h('span', { class: 'sas-dot', style: { background: DOT[-1] } }), (pvp ? 'Juodieji: ' : 'Kompiuterio: ') + nb));
      if (pvp) {
        const c = over ? overSide : turn;
        turnSw.style.background = c ? DOT[c] : 'linear-gradient(90deg,#efe3c8 50%,#2a201b 50%)';
        turnBar.style.borderColor = c === -1 ? 'var(--ink)' : 'var(--line)';
        turnTx.textContent = over ? (overSide ? 'Laimėjo ' + NAME[overSide] : 'Lygiosios') : 'Eina: ' + NAME[turn] + (net && turn === myS ? ' (tu)' : '');
      }
      let t;
      if (api.ended || over) t = 'Partija baigta.';
      else if (!human(turn)) t = 'Kompiuteris galvoja…';
      else if (partial.length > 1) t = 'Kirsk toliau — spausk kitą pažymėtą langelį.';
      else if (moves.length && moves[0].caps.length) t = 'Privalai kirsti! Kirsti galinčios šaškės pažymėtos.';
      else if (net) t = turn === myS ? 'Tavo ėjimas.' : 'Varžovo ėjimas.';
      else t = pvp ? 'Eina ' + NAME[turn].toLowerCase() + '.' : 'Tavo ėjimas.';
      msg.textContent = t;
      api.status((pvp && !over ? 'Eina ' + NAME[turn].toLowerCase() : t) + ' · ' + nw + ' : ' + nb);
    }

    function click(sq) {
      if (busy || api.ended || over || !human(turn) || netWait()) return;
      if (partial.length) {
        const next = cand().filter(m => m.path[partial.length] === sq);
        if (next.length) {
          partial.push(sq);
          const done = next.find(m => m.path.length === partial.length);
          if (done) { partial = []; commit(done); } else render();
          return;
        }
        if (partial.length === 1) {
          partial = movable().has(sq) && sq !== partial[0] ? [sq] : [];
          render();
        } else api.toast('Kirtimą reikia užbaigti.');
        return;
      }
      if (movable().has(sq)) { partial = [sq]; render(); }
      else if (Math.sign(b[sq]) === turn) api.toast(moves.length && moves[0].caps.length ? 'Privalai kirsti kita šaške!' : 'Ši šaškė dabar negali eiti.');
    }
    function commit(m, remote) {
      const p = b[m.path[0]], n0 = nMoves;
      quiet = (Math.abs(p) === 2 && !m.caps.length) ? quiet + 1 : 0;
      E.apply(b, m); last = m.path.slice(); view = null;
      if (turn === 1) myMoves++;
      nMoves++;
      turn = -turn; moves = E.gen(b, turn);
      if (net && !remote) net.send({ t: 'mv', n: n0, m: { path: m.path, caps: m.caps }, h: hash() });
      if (pvp) {
        pvpEnd(); return;
      }
      if (!moves.length) {
        render();
        const any = b.some(x => Math.sign(x) === turn);
        if (turn === -1) api.win((any ? 'Kompiuteris užblokuotas' : 'Nukirtai visas kompiuterio šaškes') + ' — laimėjai per ' + myMoves + ' ėj.!', myMoves);
        else api.lose(any ? 'Tavo šaškės užblokuotos — pralaimėjai.' : 'Kompiuteris nukirto visas tavo šaškes.');
        return;
      }
      if (quiet >= 30) { render(); api.end('Lygiosios: 15 ėjimų iš eilės judėjo tik damos be kirtimų.'); return; }
      render();
      if (turn === -1) { busy = true; api.after(80, aiMove); }
    }
    function pvpEnd() {
      if (!moves.length) {
        over = true; overSide = -turn; render();
        const any = b.some(x => Math.sign(x) === turn);
        api.end('Laimėjo ' + NAME[-turn] + ' — ' + (any ? NAME[turn].toLowerCase() + ' užblokuoti' : 'nukirstos visos priešininko šaškės') + '.');
      } else if (quiet >= 30) { over = true; overSide = 0; render(); api.end('Lygiosios: 15 ėjimų iš eilės judėjo tik damos be kirtimų.'); }
      else render();
    }
    function aiMove() {
      if (api.ended || !root.isConnected || pvp) return;
      T_.ai++;
      const m = Math.random() < cfg.rnd ? IQ.pick(moves) : E.search(b, -1, cfg);
      // animacija po vieną šuolį
      let i = 1;
      const step = () => {
        if (!root.isConnected) return;
        if (i < m.path.length - 1) { view = { path: m.path.slice(0, i + 1), caps: m.caps.slice(0, i) }; i++; render(); api.after(320, step); }
        else { busy = false; commit(m); }
      };
      view = { path: [m.path[0], m.path[1]], caps: m.caps.slice(0, 1) }; render();
      if (m.path.length > 2) { i = 2; api.after(320, step); } else api.after(220, () => { busy = false; commit(m); });
    }
    /* dviem telefonais: ėjimas + būsenos maiša; nesutapus – visa būsena iš šeimininko */
    function hash() { return IQ.hashStr(b.join(',') + '|' + turn + '|' + quiet + '|' + nMoves); }
    if (net) {
      net.on(msg => {
        if (!msg || msg.t !== 'mv' || !root.isConnected) return;
        if (over || api.ended || msg.n !== nMoves || turn === myS) return net.desync();
        const mm = msg.m || {}, key = JSON.stringify([mm.path, mm.caps]);
        const m = moves.find(x => JSON.stringify([x.path, x.caps]) === key);
        if (!m) return net.desync();
        partial = []; commit(m, true);
        if (hash() !== msg.h) net.desync();
      });
      net.sync(() => ({ b: b.slice(), turn, quiet, nMoves, last: last.slice() }), st => {
        if (!root.isConnected || !st || !Array.isArray(st.b) || st.b.length !== 64) return;
        b = st.b.slice(); turn = st.turn === -1 ? -1 : 1; quiet = st.quiet | 0; nMoves = st.nMoves | 0; last = Array.isArray(st.last) ? st.last.slice() : [];
        moves = E.gen(b, turn); partial = []; view = null; busy = false; over = false;
        pvpEnd();
      });
      T_.hash = hash; T_.net = net;
    }
    render();
  }
});
})();
