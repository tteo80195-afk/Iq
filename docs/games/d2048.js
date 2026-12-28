/* 2048 — sujunk vienodas plyteles. */
IQ.register({
  id: 'd2048',
  name: '2048',
  cat: 'skaiciai',
  desc: 'Stumk plyteles ir jungk vienodus skaičius, kol pasieksi tikslą.',
  skill: 'Strateginis planavimas',
  rules: `<p>Visos plytelės slenka pasirinkta kryptimi. Dvi vienodos susidūrusios plytelės susijungia į vieną (2+2=4, 4+4=8…), o jų suma pridedama prie taškų. Po kiekvieno ėjimo atsiranda nauja plytelė (2 arba 4).</p>
  <ul><li>Valdymas: rodyklės arba WASD, telefone — braukimas pirštu, taip pat mygtukai po lenta.</li>
  <li>Akmuo (pilkas langelis) nejuda ir pro jį plytelės nepraslysta.</li></ul>
  <p>Užduotis įveikta, kai pasieki tikslinę plytelę; jei ėjimų nebelieka — nepavyko. Lygiai: 1 lygis — 256, 2 lygis — 512, 3 lygis — 1024, 4 lygis — 1024 su akmeniu, 5 lygis — 2048, 6 lygis — 2048 su akmeniu.</p>`,
  unit: 'tšk.',
  icon: '<rect x="5" y="5" width="13" height="13" rx="3"/><rect x="22" y="5" width="13" height="13" rx="3" fill="currentColor"/><rect x="5" y="22" width="13" height="13" rx="3" fill="currentColor"/><rect x="22" y="22" width="13" height="13" rx="3"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('d2048', `.dg-b{position:relative;background:color-mix(in srgb,var(--ink) 16%,var(--card2));border-radius:14px;touch-action:none;user-select:none;-webkit-user-select:none}
      .dg-e,.dg-t{position:absolute;left:0;top:0;border-radius:9px}
      .dg-e{background:color-mix(in srgb,var(--card) 55%,transparent)}
      .dg-s{background:repeating-linear-gradient(45deg,#6b7280,#6b7280 6px,#575e6b 6px,#575e6b 12px)!important}
      .dg-t{display:grid;place-items:center;font-weight:800;transition:transform .1s ease-in-out;z-index:1}
      .dg-t.nw{animation:dg-in .16s ease-out}.dg-t.pop{animation:dg-pop .16s ease-out}
      @keyframes dg-in{from{scale:.2;opacity:.2}}@keyframes dg-pop{50%{scale:1.14}}
      .dg-pad{display:grid;grid-template-columns:repeat(3,52px);gap:6px}
      .dg-pad .btn{padding:0;height:48px;font-size:20px}`);
    // lygis: [tikslas, akmuo?] ; užduotis didina pradinių plytelių skaičių (2 → 5)
    const [target, stone] = [[256, 0], [512, 0], [1024, 0], [1024, 1], [2048, 0], [2048, 1]][api.level];
    const n = 4, rnd = IQ.seeded(api.seed);
    const gap = 8, size = Math.min(Math.floor(innerWidth * 0.92), 440);
    const cell = (size - gap * (n + 1)) / n;
    const xy = (r, c) => `translate(${gap + c * (cell + gap)}px,${gap + r * (cell + gap)}px)`;
    const board = h('div', { class: 'dg-b', style: { width: size + 'px', height: size + 'px' } });
    const STONE = { stone: true };
    const g = [...Array(n)].map(() => Array(n).fill(null));
    let stonePos = null;
    if (stone) { const k = Math.floor(rnd() * 4); stonePos = [[0, 0], [0, 3], [3, 0], [3, 3]][k]; g[stonePos[0]][stonePos[1]] = STONE; }
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const e = h('div', { class: 'dg-e' + (g[r][c] === STONE ? ' dg-s' : ''), style: { width: cell + 'px', height: cell + 'px', transform: xy(r, c) } });
      board.append(e);
    }
    const pal = ['#eee4da', '#ede0c8', '#f2b179', '#f59563', '#f67c5f', '#f65e3b', '#edcf72', '#edcc61', '#edc850', '#edc53f', '#edc22e', '#3c3a32', '#2b2a26'];
    function paint(t) {
      const k = Math.log2(t.v) - 1, d = String(t.v).length;
      t.el.textContent = t.v;
      t.el.style.background = pal[Math.min(k, pal.length - 1)];
      t.el.style.color = k < 2 ? '#5b5248' : '#fff';
      t.el.style.fontSize = Math.round(cell * [0.5, 0.5, 0.42, 0.34, 0.28][d]) + 'px';
    }
    function addTile(r, c, v, cls) {
      const t = { v, r, c, el: h('div', { class: 'dg-t ' + (cls || ''), style: { width: cell + 'px', height: cell + 'px', transform: xy(r, c) } }) };
      paint(t); board.append(t.el); g[r][c] = t; return t;
    }
    const empties = () => { const o = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!g[r][c]) o.push([r, c]); return o; };
    function spawn(rand, cls) { const e = empties(); if (!e.length) return; const [r, c] = e[Math.floor(rand() * e.length)]; addTile(r, c, rand() < 0.1 ? 4 : 2, cls); }
    const startTiles = 2 + Math.floor(api.task / 3);
    for (let i = 0; i < startTiles; i++) spawn(rnd, 'nw');
    let score = 0, moves = 0, busy = false, queued = null, done = false;
    const stat = () => api.status(`Taškai: ${score} · Tikslas: ${target} · Ėjimai: ${moves}`);
    const pad = h('div', { class: 'dg-pad' },
      h('span'), h('button', { class: 'btn alt', 'aria-label': 'Aukštyn', onclick: () => go(-1, 0) }, '↑'), h('span'),
      h('button', { class: 'btn alt', 'aria-label': 'Kairėn', onclick: () => go(0, -1) }, '←'),
      h('button', { class: 'btn alt', 'aria-label': 'Žemyn', onclick: () => go(1, 0) }, '↓'),
      h('button', { class: 'btn alt', 'aria-label': 'Dešinėn', onclick: () => go(0, 1) }, '→'));
    root.append(board, pad, h('p', { class: 'note', style: { margin: 0 } }, `Tikslas — plytelė ${target}.` + (stone ? ' Kampe stovi akmuo.' : '')));

    function canMove() {
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const t = g[r][c];
        if (!t) return true;
        if (t === STONE) continue;
        for (const [dr, dc] of [[0, 1], [1, 0]]) { const u = g[r + dr] && g[r + dr][c + dc]; if (u && u !== STONE && u.v === t.v) return true; }
      }
      return false;
    }
    function go(dr, dc) {
      if (api.ended || done) return;
      if (busy) { queued = [dr, dc]; return; }
      let moved = false, gained = 0;
      const gone = [], popped = [];
      for (let a = 0; a < n; a++) {
        // eilutė/stulpelis nuo krašto, į kurį stumiama
        const line = [];
        for (let b = 0; b < n; b++) {
          const k = (dr + dc > 0) ? n - 1 - b : b;
          line.push(dr ? [k, a] : [a, k]);
        }
        let slot = 0, last = null;
        const placed = [];
        line.forEach(([r, c], i) => {
          const t = g[r][c];
          if (t === STONE) { slot = i + 1; last = null; return; }
          if (!t) return;
          g[r][c] = null;
          if (last && last.v === t.v && !last.m) {
            last.m = true; last.v *= 2; gained += last.v;
            t.r = last.r; t.c = last.c; gone.push(t); popped.push(last); moved = true;
          } else {
            const [rr, cc] = line[slot++];
            if (rr !== r || cc !== c) moved = true;
            t.r = rr; t.c = cc; t.m = false; last = t; placed.push(t);
          }
        });
        placed.forEach(t => { g[t.r][t.c] = t; t.m = false; });
      }
      if (!moved) return;
      moves++; score += gained; busy = true;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const t = g[r][c]; if (t && t !== STONE) t.el.style.transform = xy(r, c); }
      gone.forEach(t => { t.el.style.transform = xy(t.r, t.c); t.el.style.zIndex = 0; });
      stat();
      api.after(105, () => {
        gone.forEach(t => t.el.remove());
        popped.forEach(t => { paint(t); t.el.classList.remove('nw', 'pop'); void t.el.offsetWidth; t.el.classList.add('pop'); });
        spawn(Math.random, 'nw');
        busy = false;
        if (popped.some(t => t.v >= target)) { done = true; api.after(250, () => api.win(`Pasiekei ${target}! Taškai: ${score}, ėjimai: ${moves}.`, score)); return; }
        if (!canMove()) { done = true; api.record(score); api.after(400, () => api.lose(`Ėjimų nebeliko. Didžiausia plytelė — ${Math.max(...g.flat().filter(t => t && t !== STONE).map(t => t.v))}, taškai: ${score}.`)); return; }
        if (queued) { const q = queued; queued = null; go(q[0], q[1]); }
      });
    }
    api.key(e => {
      if (e.target.closest && e.target.closest('input,select,textarea')) return;
      const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1], W: [-1, 0], S: [1, 0], A: [0, -1], D: [0, 1] }[e.key];
      if (d) { e.preventDefault(); go(d[0], d[1]); }
    });
    let sx = 0, sy = 0, down = false;
    board.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sy = e.clientY; });
    board.addEventListener('pointerup', e => {
      if (!down) return; down = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) go(0, Math.sign(dx)); else go(Math.sign(dy), 0);
    });
    board.addEventListener('pointercancel', () => { down = false; });
    stat();
  }
});
