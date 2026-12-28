/* Nim — pavyzdinis žaidimas, rodantis IQ.register kontraktą. */
IQ.register({
  id: 'nim',
  name: 'Nimas',
  cat: 'strategija',
  pvp: true,
  desc: 'Imk degtukus iš eilių. Kas paima paskutinį — laimi.',
  skill: 'Matematinė strategija',
  rules: '<p>Savo ėjimu pasirink vieną eilę ir paimk iš jos kiek nori degtukų (bent vieną): spausk ant degtuko — bus paimti jis ir visi dešiniau esantys. Kas paima paskutinį degtuką, laimi. Užuomina: ieškok XOR dėsningumo.</p>' +
    '<p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — Raudonasis ir Mėlynasis ima degtukus paeiliui tame pačiame įrenginyje (pradeda Raudonasis). Kieno eilė, rodo spalvota juosta virš degtukų.</p>',
  icon: '<path d="M8 32V12M16 32V8M24 32V14M32 32V10"/><circle cx="8" cy="11" r="2" fill="currentColor"/><circle cx="16" cy="7" r="2" fill="currentColor"/><circle cx="24" cy="13" r="2" fill="currentColor"/><circle cx="32" cy="9" r="2" fill="currentColor"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('nim', `.nim-row{display:flex;gap:2px;align-items:center;min-height:64px;padding:6px 12px;border-radius:12px}
      .nim-row:hover{background:var(--card2)}
      .nim-m{width:28px;height:56px;border:0;padding:0;border-radius:4px;background:linear-gradient(var(--accent) 0 14px,var(--accent2) 14px) center/14px 100% no-repeat;cursor:pointer}
      .nim-m.hot{opacity:.35}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);
    const pvp = !!api.pvp;
    const PN = [{ n: 'Raudonasis', c: 'var(--p1)' }, { n: 'Mėlynasis', c: 'var(--p2l)' }];
    // Lygis: eilių skaičius ir dydis auga; kompiuteris klysta vis rečiau. 2 žaidėjų režime — 4 eilės iki 7 degtukų.
    const L = api.level, T = api.task;
    const rows = pvp ? 4 : [3, 4, 4, 5, 5, 6][L];
    const maxN = pvp ? 7 : [5, 6, 7, 8, 9, 10][L];
    const piles = Array.from({ length: rows }, () => 1 + IQ.rand(maxN));
    // garantuojam laiminčią poziciją žaidėjui (XOR != 0), kad užduotis būtų įveikiama
    if (!piles.reduce((a, b) => a ^ b, 0)) piles[0] = piles[0] % maxN + 1;
    let busy = false, turn = 0, nMoves = 0;
    const board = h('div', { class: 'panel' });
    const msg = h('p', { class: 'info' }, pvp ? 'Pradeda Raudonasis.' : 'Tavo ėjimas.');
    const sw = h('i'), tx = h('span');
    const bar = h('div', { class: 'pvp-turn', role: 'status' }, sw, tx);
    if (pvp) root.append(bar);
    root.append(board, msg);
    const xor = () => piles.reduce((a, b) => a ^ b, 0);
    // testams: galimi ėjimai kaip spaudžiamų elementų sąrašai
    const T_ = root._t = { ai: 0, n: () => nMoves, turn: () => turn, ready: () => !busy && !api.ended,
      moves: () => [...board.querySelectorAll('.nim-m')].map(b => [b]) };
    function draw() {
      board.innerHTML = '';
      piles.forEach((n, r) => {
        const row = h('div', { class: 'nim-row' });
        for (let i = 0; i < n; i++) {
          const b = h('button', { class: 'nim-m', 'aria-label': `Eilė ${r + 1}: paimti ${n - i}`,
            onclick: () => take(r, n - i) });
          b.onmouseenter = () => [...row.children].forEach((c, k) => c.classList.toggle('hot', k >= i));
          row.append(b);
        }
        row.onmouseleave = () => [...row.children].forEach(c => c.classList.remove('hot'));
        board.append(row);
      });
      const left = piles.reduce((a, b) => a + b, 0);
      if (pvp) {
        sw.style.background = PN[turn].c; bar.style.borderColor = PN[turn].c;
        tx.textContent = (left ? 'Eina: ' : 'Laimėjo ') + PN[turn].n;
        api.status((left ? 'Eina ' + PN[turn].n + ' · ' : '') + 'Liko degtukų: ' + left);
      } else api.status('Liko degtukų: ' + left);
    }
    function take(r, k) {
      if (busy || api.ended) return;
      piles[r] -= k; nMoves++;
      if (pvp) {
        const who = PN[turn].n;
        if (!piles.some(x => x)) { draw(); msg.textContent = who + ' paėmė paskutinį degtuką.'; return api.end('Laimėjo ' + who + ' — paėmė paskutinį degtuką.'); }
        turn = 1 - turn; draw();
        msg.textContent = `${who} paėmė ${k} iš ${r + 1} eilės. Eina ${PN[turn].n}.`;
        return;
      }
      draw();
      if (!piles.some(x => x)) return api.win('Paėmei paskutinį degtuką!');
      busy = true; msg.textContent = 'Kompiuteris galvoja…';
      api.after(600, ai);
    }
    function ai() {
      T_.ai++;
      let r = -1, k = 1;
      const smart = Math.random() < Math.min(1, [0.25, 0.45, 0.65, 0.8, 0.92, 1][L] + T * 0.01);
      if (smart && xor()) {
        const x = xor();
        r = piles.findIndex(p => (p ^ x) < p); k = piles[r] - (piles[r] ^ x);
      }
      if (r < 0) { const nz = piles.map((p, i) => p ? i : -1).filter(i => i >= 0); r = IQ.pick(nz); k = 1 + IQ.rand(piles[r]); }
      piles[r] -= k; nMoves++; draw(); busy = false;
      msg.textContent = `Kompiuteris paėmė ${k} iš ${r + 1} eilės. Tavo ėjimas.`;
      if (!piles.some(x => x)) api.lose('Kompiuteris paėmė paskutinį degtuką.');
    }
    draw();
  }
});
