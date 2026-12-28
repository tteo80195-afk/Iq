/* Penki iš eilės (Gomoku) 15×15 prieš kompiuterį: grėsmių šablonų vertinimas + VCF paieška. */
IQ.register({
  id: 'gomoku',
  name: 'Penki iš eilės',
  cat: 'strategija',
  pvp: true,
  desc: 'Didelėje lentoje pirmas sudėk penkis akmenėlius iš eilės.',
  skill: 'Grėsmių matymas',
  rules: '<p>Žaidžiate pakaitomis dėdami po akmenėlį į laisvą sankirtą: tu — raudonais, kompiuteris — mėlynais. Laimi tas, kuris pirmas sudeda <b>penkis</b> (ar daugiau) savo akmenėlius iš eilės gulsčiai, stačiai arba įstrižai. Stebėk atviras trejukes ir ketvertus — jas reikia blokuoti laiku!</p><p>Valdymas: spausk ant sankirtos. Jutikliniame ekrane pirmas bakstelėjimas parodo vietą, antras — padeda akmenėlį.</p><p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — Raudonasis (pradeda) ir Mėlynasis deda akmenėlius paeiliui tame pačiame įrenginyje. Kieno eilė, rodo juosta virš lentos.</p>',
  unit: 'tšk.',
  icon: '<path d="M6 8h28M6 16h28M6 24h28M6 32h28M8 6v28M16 6v28M24 6v28M32 6v28"/><circle cx="8" cy="32" r="3.4" fill="currentColor"/><circle cx="16" cy="24" r="3.4" fill="currentColor"/><circle cx="24" cy="16" r="3.4" fill="currentColor"/><circle cx="32" cy="8" r="3.4" fill="currentColor"/>',
  start(root, api) {
    const { h } = IQ;
    const N = 15, NS = 'http://www.w3.org/2000/svg';
    const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
    // Lygiai IQ 90…150: gynybos svoris, tikimybė nepastebėti atviros trejukės, triukšmas, tyčinės klaidos,
    // VCF (pergalė ketvertais) paieškos gylis, kiek kandidatų tikrinama dėl žmogaus VCF, ar kompiuteris pradeda.
    const L = api.level, T = api.task, ramp = 1 - T * 0.05;
    const P = [
      { def: 0.6, capP: 0.7, noise: 600, err: 0.25, vcf: 0, avoid: 0 },
      { def: 0.8, capP: 0.35, noise: 250, err: 0.12, vcf: 0, avoid: 0 },
      { def: 0.9, capP: 0.08, noise: 40, err: 0.05, vcf: 0, avoid: 0 },
      { def: 0.9, capP: 0, noise: 5, err: 0, vcf: 6, avoid: 3 },
      { def: 0.9, capP: 0, noise: 5, err: 0, vcf: 10, avoid: 6 },
      { def: 0.9, capP: 0, noise: 2, err: 0, vcf: 14, avoid: 10, aiFirst: true }][L];
    P.capP *= ramp; P.err *= ramp;
    IQ.css('gomoku', `
      .gomoku-svg{width:min(96vw,600px);height:auto;touch-action:manipulation;user-select:none;cursor:pointer;border-radius:12px;
        background:color-mix(in srgb,var(--accent2) 24%,var(--card));box-shadow:0 8px 22px rgba(10,20,60,.18)}
      .gomoku-svg line{stroke:var(--muted);stroke-width:.04}
      .gomoku-p1{fill:var(--p1)}.gomoku-p2{fill:var(--p2l)}
      .gomoku-ghost{opacity:.4}
      .gomoku-last{fill:var(--card)}
      .gomoku-win{stroke:var(--ink);stroke-width:.14;stroke-linecap:round;fill:none}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);
    const pvp = !!api.pvp;
    const PN = { 1: { n: 'Raudonasis', c: 'var(--p1)' }, 2: { n: 'Mėlynasis', c: 'var(--p2l)' } };

    /* ---------- šablonai ---------- */
    // Lygiai: 7 penki, 6 atviras ketvertas, 5 ketvertas, 4 atvira trejukė, 3 uždara trejukė, 2 atviras dvejetas, 1 dvejetas
    const PATS = [
      [7, ['xxxxx']],
      [6, ['_xxxx_']],
      [5, ['xxxx_', '_xxxx', 'xxx_x', 'x_xxx', 'xx_xx']],
      [4, ['__xxx_', '_xxx__', '_xx_x_', '_x_xx_']],
      [3, ['_xxx_', 'xxx__', '__xxx', 'xx_x_', '_x_xx', 'x_xx_', '_xx_x', 'xx__x', 'x__xx', 'x_x_x']],
      [2, ['__xx__', '_xx__', '__xx_', '_x_x_', '_x__x_']],
      [1, ['xx___', '___xx', 'x_x__', '__x_x', '_xx__', 'x__x_', '_x__x']]
    ];
    const b = new Int8Array(N * N);
    const inB = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
    function dirLevel(r, c, dr, dc, p, need) {
      if (need) { // rūšiavimas: per mažai savų akmenėlių šioje linijoje
        let n = 0;
        for (let k = -4; k <= 4; k++) { const rr = r + k * dr, cc = c + k * dc; if (k && inB(rr, cc) && b[rr * N + cc] === p) n++; }
        if (n < need) return 0;
      }
      let s = '';
      for (let k = -5; k <= 5; k++) {
        const rr = r + k * dr, cc = c + k * dc;
        if (k === 0) s += 'x';
        else if (!inB(rr, cc)) s += 'o';
        else { const v = b[rr * N + cc]; s += v === p ? 'x' : v ? 'o' : '_'; }
      }
      for (const [lv, list] of PATS) for (const pat of list) {
        let i = s.indexOf(pat);
        while (i >= 0) { if (i <= 5 && i + pat.length > 5) return lv; i = s.indexOf(pat, i + 1); }
      }
      return 0;
    }
    const VAL = [0, 10, 100, 350, 2000, 2500, 0, 0];
    function cellScore(r, c, p, cap, need) {
      const cnt = [0, 0, 0, 0, 0, 0, 0, 0];
      for (const [dr, dc] of DIRS) cnt[dirLevel(r, c, dr, dc, p, need || 1)]++;
      if (cnt[7]) return 1e7;
      let s;
      if (cnt[6] || cnt[5] >= 2 || (cnt[5] && cnt[4])) s = 1e6;
      else if (cnt[4] >= 2) s = 1e5;
      else { s = 0; for (let l = 1; l <= 5; l++) s += cnt[l] * VAL[l]; }
      return cap ? Math.min(s, cap) : s;
    }
    function candidates() {
      const out = [];
      for (let i = 0; i < N * N; i++) {
        if (b[i]) continue;
        const r = i / N | 0, c = i % N;
        let near = false;
        for (let dr = -2; dr <= 2 && !near; dr++) for (let dc = -2; dc <= 2; dc++) {
          const rr = r + dr, cc = c + dc;
          if (inB(rr, cc) && b[rr * N + cc]) { near = true; break; }
        }
        if (near) out.push(i);
      }
      if (!out.length) out.push((N >> 1) * N + (N >> 1));
      return out;
    }
    function ranked(p, defW, cap, noise) {
      return candidates().map(i => {
        const r = i / N | 0, c = i % N;
        const s = cellScore(r, c, p) + defW * cellScore(r, c, 3 - p, cap) + Math.random() * noise;
        return { i, s };
      }).sort((x, y) => y.s - x.s);
    }
    let nodes = 0, deadline = 0;
    function fivePoints(p) {
      const pts = [];
      for (const i of candidates()) { const r = i / N | 0, c = i % N; for (const [dr, dc] of DIRS) if (dirLevel(r, c, dr, dc, p, 4) === 7) { pts.push(i); break; } }
      return pts;
    }
    // VCF: pergalė nepertraukiamais ketvertais (priešininkas privalo blokuoti); taip pat atpažįsta
    // laiminčius taškus: atviras ketvertas, dvigubas ketvertas, ketvertas + atvira trejukė.
    function vcf(p, depth) {
      if (depth <= 0 || ++nodes > 2500 || performance.now() > deadline) return -1;
      const cs = candidates();
      for (const i of cs) { const r = i / N | 0, c = i % N; for (const [dr, dc] of DIRS) if (dirLevel(r, c, dr, dc, p, 4) === 7) return i; }
      if (fivePoints(3 - p).length) return -1; // priešininkas grasina penketu — puolimas nelaisvas
      for (const i of cs) if (cellScore(i / N | 0, i % N, p, 0, 2) >= 1e6) return i;
      for (const i of cs) {
        const r = i / N | 0, c = i % N;
        let four = false;
        for (const [dr, dc] of DIRS) { const l = dirLevel(r, c, dr, dc, p, 3); if (l === 7) return i; if (l === 5 || l === 6) four = true; }
        if (!four) continue;
        b[i] = p;
        const th = fivePoints(p);
        let ok = -1;
        if (th.length >= 2) ok = i;
        else if (th.length === 1) {
          const t = th[0], tr = t / N | 0, tc = t % N;
          let oppFour = false;
          for (const [dr, dc] of DIRS) { const l = dirLevel(tr, tc, dr, dc, 3 - p, 3); if (l >= 5) oppFour = true; }
          if (!oppFour) { b[t] = 3 - p; if (vcf(p, depth - 1) >= 0) ok = i; b[t] = 0; }
        }
        b[i] = 0;
        if (ok >= 0) return ok;
      }
      return -1;
    }
    function aiMove() {
      T_.ai++;
      deadline = performance.now() + 750;
      const cap = Math.random() < P.capP ? 3000 : 0; // „nepastebi“ atvirų trejukių
      const list = ranked(2, P.def, cap, P.noise);
      const top = list[0];
      if (top.s >= 1e6) return top.i; // laimi arba privalo blokuoti penketą
      if (Math.random() < P.err) return IQ.pick(list.slice(0, 5)).i; // tyčinė klaida
      if (P.vcf) { nodes = 0; const win = vcf(2, P.vcf); if (win >= 0) return win; }
      if (top.s >= 9e5) return top.i; // blokuojam atvirą trejukę / ketvertą
      // venk ėjimų, po kurių žmogus gauna dvigubą grėsmę (4+3, 3+3, atvirą ketvertą) ar VCF
      let safest = top.i, low = Infinity;
      for (const m of list.slice(0, P.avoid)) {
        b[m.i] = 2;
        let opp = 0;
        for (const i of candidates()) opp = Math.max(opp, cellScore(i / N | 0, i % N, 1));
        nodes = 0;
        const danger = opp >= 1e5 || vcf(1, P.vcf) >= 0;
        b[m.i] = 0;
        if (!danger) return m.i;
        if (opp < low) { low = opp; safest = m.i; }
      }
      return safest;
    }
    function winLine(i) {
      const p = b[i], r = i / N | 0, c = i % N;
      for (const [dr, dc] of DIRS) {
        let a = 0, z = 0;
        while (inB(r - (a + 1) * dr, c - (a + 1) * dc) && b[(r - (a + 1) * dr) * N + c - (a + 1) * dc] === p) a++;
        while (inB(r + (z + 1) * dr, c + (z + 1) * dc) && b[(r + (z + 1) * dr) * N + c + (z + 1) * dc] === p) z++;
        if (a + z + 1 >= 5) return [r - a * dr, c - a * dc, r + z * dr, c + z * dc];
      }
      return null;
    }

    /* ---------- vaizdas ---------- */
    const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const svg = el('svg', { viewBox: '0 0 15 15', class: 'gomoku-svg', role: 'img', 'aria-label': 'Lenta 15×15' });
    for (let k = 0; k < N; k++) {
      svg.append(el('line', { x1: .5, y1: k + .5, x2: N - .5, y2: k + .5 }), el('line', { x1: k + .5, y1: .5, x2: k + .5, y2: N - .5 }));
    }
    for (const [x, y] of [[3, 3], [11, 3], [7, 7], [3, 11], [11, 11]]) svg.append(el('circle', { cx: x + .5, cy: y + .5, r: .1, fill: 'var(--muted)' }));
    const stones = el('g', {}); svg.append(stones);
    const ghost = el('circle', { r: .42, class: 'gomoku-p1 gomoku-ghost', visibility: 'hidden' }); svg.append(ghost);
    const lastDot = el('circle', { r: .12, class: 'gomoku-last', visibility: 'hidden' }); svg.append(lastDot);
    const msg = h('p', { class: 'info' }, pvp ? 'Pradeda Raudonasis — dažniausiai centre.' : 'Tavo ėjimas. Pradėk bet kur — dažniausiai centre.');
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    root.append(pvp ? turnBar : '', svg, msg);

    const coarse = matchMedia('(pointer:coarse)').matches;
    let busy = false, over = false, moves = 0, myMoves = 0, pending = -1, who = 1, winner = 0;
    const status = () => {
      if (pvp) {
        const w = over ? winner : who;
        turnSw.style.background = w ? PN[w].c : 'var(--line)'; turnBar.style.borderColor = w ? PN[w].c : 'var(--line)';
        turnTx.textContent = over ? (winner ? 'Laimėjo ' + PN[winner].n : 'Lygiosios') : 'Eina: ' + PN[who].n;
        return api.status((over ? 'Žaidimas baigtas' : 'Eina ' + PN[who].n) + ' · akmenėlių: ' + moves);
      }
      api.status(over ? 'Žaidimas baigtas' : (busy ? 'Kompiuteris galvoja…' : 'Tavo ėjimas') + ' · akmenėlių: ' + moves);
    };
    // testams: tuščios sankirtos kaip paspaudimo vietos (jutikliniame ekrane — du bakstelėjimai)
    const T_ = root._t = { ai: 0, n: () => moves, turn: () => who - 1, ready: () => !busy && !over && !api.ended,
      moves: () => { const o = []; for (let i = 0; i < N * N; i++) if (!b[i]) { const st = { el: svg, fx: (i % N + .5) / N, fy: ((i / N | 0) + .5) / N }; o.push(coarse ? [st, st] : [st]); } return o; } };
    function put(i, p) {
      b[i] = p; moves++;
      const x = i % N + .5, y = (i / N | 0) + .5;
      stones.append(el('circle', { cx: x, cy: y, r: .42, class: 'gomoku-p' + p }));
      lastDot.setAttribute('cx', x); lastDot.setAttribute('cy', y); lastDot.setAttribute('visibility', 'visible');
      const wl = winLine(i);
      if (wl) {
        over = true; winner = p; msg.textContent = pvp ? 'Penki iš eilės — laimėjo ' + PN[p].n + '!' : p === 1 ? 'Penki iš eilės — laimėjai!' : 'Kompiuteris sudėjo penkis iš eilės.';
        svg.append(el('line', { x1: wl[1] + .5, y1: wl[0] + .5, x2: wl[3] + .5, y2: wl[2] + .5, class: 'gomoku-win' }));
        status();
        if (pvp) { api.after(800, () => api.end('Laimėjo ' + PN[p].n + ' — penki iš eilės!')); return true; }
        api.after(800, () => p === 1
          ? api.win('Sudėjai penkis iš eilės per ' + myMoves + ' ėjimų!', (L + 1) * 20 + Math.max(0, 60 - myMoves))
          : api.lose('Kompiuteris sudėjo penkis iš eilės.'));
        return true;
      }
      if (moves === N * N) { over = true; status(); msg.textContent = 'Lenta pilna — lygiosios.'; api.after(500, () => api.end('Lygiosios — lenta pilna.')); return true; }
      return false;
    }
    svg.addEventListener('click', e => {
      if (busy || over || api.ended) return;
      const rc = svg.getBoundingClientRect();
      const c = Math.floor((e.clientX - rc.left) / rc.width * N), r = Math.floor((e.clientY - rc.top) / rc.height * N);
      if (!inB(r, c)) return;
      const i = r * N + c;
      if (b[i]) return;
      if (coarse && pending !== i) {
        pending = i;
        ghost.setAttribute('cx', c + .5); ghost.setAttribute('cy', r + .5); ghost.setAttribute('visibility', 'visible');
        ghost.setAttribute('class', 'gomoku-p' + who + ' gomoku-ghost');
        msg.textContent = 'Bakstelėk dar kartą, kad padėtum akmenėlį.';
        return;
      }
      pending = -1; ghost.setAttribute('visibility', 'hidden');
      if (pvp) {
        const p = who;
        if (put(i, p)) return;
        who = 3 - p; msg.textContent = PN[p].n + ' padėjo akmenėlį (pažymėtas tašku). Eina ' + PN[who].n + '.'; status();
        return;
      }
      myMoves++;
      if (put(i, 1)) return;
      busy = true; status(); msg.textContent = 'Kompiuteris galvoja…';
      api.after(60, () => {
        const m = aiMove();
        busy = false;
        if (put(m, 2)) return;
        msg.textContent = 'Kompiuteris padėjo akmenėlį (pažymėtas tašku). Tavo ėjimas.';
        status();
      });
    });
    if (P.aiFirst && !pvp) { put((N >> 1) * N + (N >> 1), 2); msg.textContent = 'Šiame lygyje kompiuteris pradeda centre. Tavo ėjimas.'; }
    status();
  }
});
