/* Keturi iš eilės (Connect Four) prieš kompiuterį: negamax su alfa-beta ir langų euristika. */
IQ.register({
  id: 'keturi',
  name: 'Keturi iš eilės',
  cat: 'strategija',
  pvp: true,
  desc: 'Mesk žetonus į stulpelius ir pirmas sudėk keturis iš eilės.',
  skill: 'Planavimas',
  rules: '<p>Žaidžiate pakaitomis: tu — raudonais, kompiuteris — geltonais žetonais. Žetonas nukrenta į žemiausią laisvą pasirinkto stulpelio vietą. Laimi tas, kuris pirmas sudeda keturis savo žetonus iš eilės — gulsčiai, stačiai arba įstrižai. Jei lenta prisipildo — lygiosios.</p><p>Valdymas: spausk ant stulpelio arba naudok klavišus 1–7, rodykles ← → ir Enter / tarpą.</p><p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — Raudonasis (pradeda) ir Geltonasis meta žetonus paeiliui tame pačiame įrenginyje. Kieno eilė, rodo juosta virš lentos ir žetonas virš stulpelių.</p>',
  unit: 'tšk.',
  icon: '<rect x="5" y="9" width="30" height="25" rx="3"/><circle cx="12" cy="16" r="2.6"/><circle cx="20" cy="16" r="2.6"/><circle cx="28" cy="16" r="2.6" fill="currentColor"/><circle cx="12" cy="27" r="2.6" fill="currentColor"/><circle cx="20" cy="27" r="2.6" fill="currentColor"/><circle cx="28" cy="27" r="2.6"/>',
  start(root, api) {
    const { h } = IQ;
    const W = 7, H = 6, ORDER = [3, 2, 4, 1, 5, 0, 6];
    // Lygiai IQ 90…150: paieškos gylis ir tyčinių klaidų tikimybė (užduotis 0..9 klaidas šiek tiek retina).
    const L = api.level, T = api.task;
    const DEPTH = [1, 2, 4, 6, 8, 14][L]; // 6 lygis: iki 14 ėjimų, ribojama ~0,7 s
    const ERR = [0.4, 0.25, 0.12, 0.06, 0.02, 0][L] * (1 - T * 0.05);
    IQ.css('keturi', `
      .keturi-wrap{--s:min(12.4vw,62px);display:flex;flex-direction:column;align-items:center;gap:6px;touch-action:manipulation;user-select:none}
      .keturi-top,.keturi-b{display:grid;grid-template-columns:repeat(7,var(--s));gap:2px;padding:0 8px}
      .keturi-t{height:calc(var(--s)*.7);display:grid;place-items:center;cursor:pointer}
      .keturi-t.on::after{content:'';width:70%;aspect-ratio:1;border-radius:50%;background:var(--kc,var(--p1));opacity:.85;animation:keturi-bob 1s ease-in-out infinite alternate}
      @keyframes keturi-bob{to{transform:translateY(-4px)}}
      .keturi-b{background:var(--brand);border-radius:14px;padding:8px;overflow:hidden;box-shadow:0 8px 22px rgba(10,20,60,.25)}
      .keturi-c{width:var(--s);aspect-ratio:1;position:relative;display:grid;place-items:center;cursor:pointer}
      .keturi-h{width:84%;aspect-ratio:1;border-radius:50%;background:var(--card);box-shadow:inset 0 3px 5px rgba(0,0,0,.28)}
      .keturi-d{position:absolute;width:84%;aspect-ratio:1;border-radius:50%;z-index:1;box-shadow:inset 0 -4px 0 rgba(0,0,0,.18);
        animation:keturi-drop var(--t) cubic-bezier(.5,0,1,1)}
      .keturi-d.p1{background:var(--p1)}.keturi-d.p2{background:var(--accent2)}
      .keturi-d.win{outline:4px solid var(--ink);outline-offset:-2px;animation:keturi-pulse .6s ease-in-out infinite alternate}
      @keyframes keturi-drop{from{transform:translateY(calc(var(--d) * (var(--s) + 2px) * -1 - 8px))}}
      @keyframes keturi-pulse{to{transform:scale(.86)}}
      .keturi-score{display:flex;gap:18px;font-weight:600}
      .keturi-score i{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:6px}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);
    const pvp = !!api.pvp;
    const PN = { 1: { n: 'Raudonasis', c: 'var(--p1)' }, 2: { n: 'Geltonasis', c: 'var(--accent2)' } };

    /* ---------- logika ---------- */
    const LINES = [], cellLines = Array.from({ length: W * H }, () => []);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++)
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const er = r + 3 * dr, ec = c + 3 * dc;
        if (er < 0 || er >= H || ec < 0 || ec >= W) continue;
        const L = [0, 1, 2, 3].map(k => (r + k * dr) * W + c + k * dc);
        LINES.push(L); L.forEach(i => cellLines[i].push(L));
      }
    const lowest = (b, c) => { for (let r = H - 1; r >= 0; r--) if (!b[r * W + c]) return r; return -1; };
    const winAt = (b, i) => { const p = b[i]; for (const L of cellLines[i]) if (b[L[0]] === p && b[L[1]] === p && b[L[2]] === p && b[L[3]] === p) return L; return null; };
    function evalB(b) { // AI (2) požiūriu
      let s = 0;
      for (const L of LINES) {
        let a = 0, m = 0;
        for (const i of L) { if (b[i] === 2) a++; else if (b[i] === 1) m++; }
        if (a && m) continue;
        if (a === 3) s += 5; else if (a === 2) s += 2;
        if (m === 3) s -= 5; else if (m === 2) s -= 2;
      }
      for (let r = 0; r < H; r++) { const v = b[r * W + 3]; if (v === 2) s += 3; else if (v === 1) s -= 3; }
      return s;
    }
    let t0 = 0, nodes = 0, abort = false;
    function negamax(b, depth, alpha, beta, p, n) {
      if ((++nodes & 2047) === 0 && performance.now() - t0 > 700) abort = true;
      if (abort) return 0;
      if (n === W * H) return 0;
      for (const c of ORDER) { // laimėjimas vienu ėjimu
        const r = lowest(b, c); if (r < 0) continue;
        const i = r * W + c; b[i] = p; const w = winAt(b, i); b[i] = 0;
        if (w) return 1000 + depth;
      }
      if (depth === 0) return p === 2 ? evalB(b) : -evalB(b);
      let best = -Infinity;
      for (const c of ORDER) {
        const r = lowest(b, c); if (r < 0) continue;
        const i = r * W + c; b[i] = p;
        const v = -negamax(b, depth - 1, -beta, -alpha, 3 - p, n + 1);
        b[i] = 0;
        if (v > best) best = v;
        if (v > alpha) alpha = v;
        if (alpha >= beta) break;
      }
      return best;
    }
    function aiMove() {
      T_.ai++;
      const free = ORDER.filter(c => lowest(b, c) >= 0);
      if (Math.random() < ERR) return IQ.pick(free);
      for (const c of free) { const i = lowest(b, c) * W + c; b[i] = 2; const w = winAt(b, i); b[i] = 0; if (w) return c; }
      t0 = performance.now(); abort = false;
      let pick = null, order = free;
      for (let d = 1; d <= DEPTH; d++) { // laipsniškas gilinimas su laiko riba
        let best = -Infinity, cand = [];
        for (const c of order) {
          const i = lowest(b, c) * W + c; b[i] = 2;
          const v = -negamax(b, d - 1, -Infinity, -(best - 1), 1, moves + 1);
          b[i] = 0;
          if (abort) break;
          if (v > best) { best = v; cand = [c]; } else if (v === best) cand.push(c);
        }
        if (abort) break;
        pick = IQ.pick(cand);
        order = [pick, ...free.filter(c => c !== pick)];
        if (best >= 1000) break; // rasta priverstinė pergalė
      }
      return pick == null ? free[0] : pick;
    }

    /* ---------- vaizdas ---------- */
    const b = new Int8Array(W * H);
    let moves = 0, myMoves = 0, busy = false, cur = 3, over = false, who = 1;
    const tops = [], cells = [];
    const topRow = h('div', { class: 'keturi-top' });
    const board = h('div', { class: 'keturi-b', role: 'grid', 'aria-label': 'Lenta 7×6' });
    for (let c = 0; c < W; c++) tops.push(topRow.appendChild(h('div', { class: 'keturi-t', onclick: () => human(c), 'aria-label': 'Stulpelis ' + (c + 1) })));
    for (let i = 0; i < W * H; i++) {
      const el = h('div', { class: 'keturi-c', onclick: () => human(i % W) }, h('span', { class: 'keturi-h' }));
      el.onpointerenter = () => { cur = i % W; drawTop(); };
      cells.push(el); board.append(el);
    }
    const msg = h('p', { class: 'info' }, pvp ? 'Pradeda Raudonasis — pasirink stulpelį.' : 'Tavo ėjimas — pasirink stulpelį.');
    const wrap = h('div', { class: 'keturi-wrap' }, topRow, board);
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    root.append(pvp ? turnBar : '', wrap, h('div', { class: 'keturi-score' },
      h('span', null, h('i', { style: { background: 'var(--p1)' } }), pvp ? PN[1].n : 'Tu'),
      h('span', null, h('i', { style: { background: 'var(--accent2)' } }), pvp ? PN[2].n : 'Kompiuteris')), msg);
    // testams
    const T_ = root._t = { ai: 0, n: () => moves, turn: () => who - 1, ready: () => !busy && !over && !api.ended,
      moves: () => ORDER.filter(c => lowest(b, c) >= 0).map(c => [tops[c]]) };

    function drawTop() { tops.forEach((t, c) => t.classList.toggle('on', c === cur && !busy && !over && lowest(b, c) >= 0)); wrap.style.setProperty('--kc', PN[who].c); }
    function status() {
      if (pvp) {
        const w = over ? winner : who;
        turnSw.style.background = w ? PN[w].c : 'var(--line)'; turnBar.style.borderColor = w ? PN[w].c : 'var(--line)';
        turnTx.textContent = over ? (winner ? 'Laimėjo ' + PN[winner].n : 'Lygiosios') : 'Eina: ' + PN[who].n;
        return api.status((over ? 'Žaidimas baigtas' : 'Eina ' + PN[who].n) + ' · ėjimų: ' + moves);
      }
      api.status(over ? 'Žaidimas baigtas' : (busy ? 'Kompiuteris galvoja…' : 'Tavo ėjimas') + ' · ėjimų: ' + moves);
    }
    let winner = 0;
    function place(c, p) {
      const r = lowest(b, c), i = r * W + c;
      b[i] = p; moves++;
      const d = h('span', { class: 'keturi-d p' + p });
      d.style.setProperty('--d', r + 1);
      const t = 120 + 70 * (r + 1);
      d.style.setProperty('--t', t + 'ms');
      cells[i].append(d);
      return { i, t };
    }
    function finishIf(i, p) {
      const wl = winAt(b, i);
      if (wl) {
        over = true; winner = p; drawTop(); status();
        msg.textContent = pvp ? 'Keturi iš eilės — laimėjo ' + PN[p].n + '!' : p === 1 ? 'Keturi iš eilės — laimėjai!' : 'Kompiuteris sudėjo keturis iš eilės.';
        wl.forEach(k => cells[k].lastChild.classList.add('win'));
        if (pvp) { api.after(900, () => api.end('Laimėjo ' + PN[p].n + ' — keturi iš eilės!')); return true; }
        api.after(900, () => p === 1
          ? api.win('Sudėjai keturis iš eilės per ' + myMoves + ' ėjimų!', (L + 1) * 10 + (21 - myMoves))
          : api.lose('Kompiuteris sudėjo keturis iš eilės.'));
        return true;
      }
      if (moves === W * H) { over = true; drawTop(); status(); msg.textContent = 'Lenta pilna — lygiosios.'; api.after(600, () => api.end('Lygiosios — lenta pilna.')); return true; }
      return false;
    }
    function human(c) {
      if (busy || over || api.ended || lowest(b, c) < 0) return;
      if (pvp) {
        cur = c;
        const p = who, { i, t } = place(c, p);
        busy = true; drawTop(); status();
        api.after(t + 40, () => {
          busy = false;
          if (finishIf(i, p)) return;
          who = 3 - p;
          msg.textContent = PN[p].n + ' įmetė į ' + (c + 1) + ' stulpelį. Eina ' + PN[who].n + '.';
          drawTop(); status();
        });
        return;
      }
      cur = c; myMoves++;
      const { i, t } = place(c, 1);
      busy = true; drawTop(); status();
      msg.textContent = 'Kompiuteris galvoja…';
      api.after(t + 40, () => {
        if (finishIf(i, 1)) return;
        api.after(30, () => {
          const ac = aiMove();
          const res = place(ac, 2);
          api.after(res.t + 40, () => {
            busy = false;
            if (finishIf(res.i, 2)) return;
            msg.textContent = 'Kompiuteris įmetė į ' + (ac + 1) + ' stulpelį. Tavo ėjimas.';
            drawTop(); status();
          });
        });
      });
    }
    api.key(e => {
      if (e.key >= '1' && e.key <= '7') { cur = +e.key - 1; drawTop(); human(cur); }
      else if (e.key === 'ArrowLeft') { cur = (cur + W - 1) % W; drawTop(); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { cur = (cur + 1) % W; drawTop(); e.preventDefault(); }
      else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button,select,a')) { e.preventDefault(); human(cur); }
    });
    drawTop(); status();
  }
});
