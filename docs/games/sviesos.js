/* Šviesų išjungimas (Lights Out). */
IQ.register({
  id: 'sviesos',
  name: 'Šviesų išjungimas',
  cat: 'logika',
  desc: 'Užgesink visas lemputes — kiekvienas paspaudimas perjungia ir kaimynes.',
  skill: 'Sisteminis mąstymas',
  rules: `<p>Paspaudus lemputę perjungiama ji pati ir keturios jos kaimynės (viršuje, apačioje, kairėje, dešinėje): degančios užgęsta, užgesusios užsidega. Tikslas — užgesinti visas lemputes.</p>
  <p>Kiekviena užduotis sugeneruota iš tuščios lentos atsitiktiniais paspaudimais, todėl visada išsprendžiama. Lygiuose IQ 90–110 mygtukas „Rodyti sprendimą“ pažymi, kurias lemputes reikia paspausti (tada rezultatas neįskaitomas). Nuo IQ 120 užuominos nėra, o paspaudimų skaičius ribotas.</p>
  <p>Rezultatas — paspaudimų skaičius (mažiau — geriau). Valdymas: pele, pirštu arba Tab + Enter.</p>`,
  lowerBetter: true,
  unit: 'pasp.',
  icon: '<circle cx="20" cy="17" r="8"/><path d="M16 29h8M17 33h6M20 9V5M28 17h4M8 17h4M26 11l3-3M14 11l-3-3"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('sviesos', `.sv-b{display:grid;gap:6px;width:min(92vw,420px);padding:8px;background:var(--card2);border-radius:16px;touch-action:manipulation;user-select:none}
      .sv-c{aspect-ratio:1;border:0;border-radius:12px;background:var(--card);box-shadow:inset 0 -3px 0 var(--line);transition:background .15s,box-shadow .15s;position:relative;padding:0}
      .sv-c.on{background:radial-gradient(circle at 50% 40%,#fff6c8,var(--accent2) 60%,#f0a400);box-shadow:0 0 16px color-mix(in srgb,var(--accent2) 70%,transparent)}
      .sv-c.hint::after{content:'';position:absolute;inset:26%;border-radius:50%;border:3px dashed var(--bad)}`);
    // lygis: [lentos dydis, atsitiktinių paspaudimų sk. (užd. 0 → 9), papildomų ėjimų virš minimumo riba (null — be ribos)]
    const [n, k0, k1, slack] = [[4, 3, 5, null], [5, 5, 8, null], [5, 8, 12, null], [6, 10, 14, 10], [7, 13, 18, 8], [8, 18, 26, 6]][api.level];
    const k = Math.round(k0 + (k1 - k0) * api.task / 9);
    const N = n * n, rnd = IQ.seeded(api.seed);
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const around = i => { const r = (i / n) | 0, c = i % n, o = [i]; if (r) o.push(i - n); if (r < n - 1) o.push(i + n); if (c) o.push(i - 1); if (c < n - 1) o.push(i + 1); return o; };
    function solve(st) { // GF(2) Gauso eliminacija; grąžina mažiausią paspaudimų rinkinį
      const rows = [];
      for (let j = 0; j < N; j++) { const row = new Uint8Array(N + 1); around(j).forEach(i => row[i] = 1); row[N] = st[j]; rows.push(row); }
      const pivCol = [], free = []; let r = 0;
      for (let c = 0; c < N; c++) {
        let q = r; while (q < N && !rows[q][c]) q++;
        if (q === N) { free.push(c); continue; }
        [rows[r], rows[q]] = [rows[q], rows[r]];
        for (let q2 = 0; q2 < N; q2++) if (q2 !== r && rows[q2][c]) for (let x = c; x <= N; x++) rows[q2][x] ^= rows[r][x];
        pivCol[r++] = c;
      }
      for (let q = r; q < N; q++) if (rows[q][N]) return null;
      let best = null, bw = 1e9;
      for (let m = 0; m < 1 << free.length; m++) {
        const x = new Uint8Array(N);
        free.forEach((c, b) => x[c] = (m >> b) & 1);
        for (let i = 0; i < r; i++) { let v = rows[i][N]; for (const c of free) if (rows[i][c] && x[c]) v ^= 1; x[pivCol[i]] = v; }
        const w = x.reduce((a, b) => a + b, 0);
        if (w < bw) { bw = w; best = x; }
      }
      return best;
    }
    const lit = new Uint8Array(N);
    let minSol = 0;
    for (let tries = 0; tries < 60; tries++) {
      lit.fill(0);
      shuf([...Array(N).keys()]).slice(0, k).forEach(i => around(i).forEach(j => lit[j] ^= 1));
      const s = solve(lit);
      minSol = s.reduce((a, b) => a + b, 0);
      if (minSol >= k - 1) break;
    }
    const pl = m => 'paspaudim' + (m % 10 === 1 && m % 100 !== 11 ? 'ą' : m % 10 >= 2 && (m % 100 < 10 || m % 100 > 20) ? 'us' : 'ų');
    let moves = 0, hint = false;
    const board = h('div', { class: 'sv-b', style: { gridTemplateColumns: `repeat(${n},1fr)` } });
    const cells = [...Array(N)].map((_, i) => h('button', { class: 'sv-c', 'aria-label': `Lemputė ${((i / n) | 0) + 1}, ${i % n + 1}`, onclick: () => press(i) }));
    board.append(...cells);
    const hintBtn = h('button', { class: 'btn alt', onclick: () => { hint = !hint; hintBtn.textContent = hint ? 'Slėpti sprendimą' : 'Rodyti sprendimą'; draw(); } }, 'Rodyti sprendimą');
    const limit = slack == null ? 0 : minSol + slack;
    root.append(board, slack == null ? h('div', { class: 'row' }, hintBtn) : '',
      h('p', { class: 'note', style: { margin: 0, textAlign: 'center' } }, `Šią užduotį galima išspręsti per ${minSol} ${pl(minSol)}.` + (limit ? ` Tikslas: ne daugiau kaip ${limit} ${pl(limit)}.` : '')));
    let used = false;
    function draw() {
      const sol = hint ? solve(lit) : null;
      if (hint) used = true;
      cells.forEach((c, i) => {
        c.classList.toggle('on', !!lit[i]);
        c.classList.toggle('hint', !!(sol && sol[i]));
        c.setAttribute('aria-pressed', lit[i] ? 'true' : 'false');
      });
      api.status(`Paspaudimai: ${moves}${limit ? ' / ' + limit : ''} · Dega: ${lit.reduce((a, b) => a + b, 0)}` + (used ? ' · su užuomina' : ''));
    }
    function press(i) {
      if (api.ended) return;
      around(i).forEach(j => lit[j] ^= 1);
      moves++; draw();
      if (!lit.some(v => v)) {
        if (used) api.win(`Visos lemputės užgesintos per ${moves} ${pl(moves)} (naudota užuomina, rezultatas neįskaitomas).`);
        else api.win(`Visos lemputės užgesintos per ${moves} ${pl(moves)}! Minimumas buvo ${minSol}.`, moves);
      } else if (limit && moves >= limit) {
        const on = lit.reduce((a, b) => a + b, 0);
        api.lose(`Paspaudimų limitas (${limit}) išnaudotas, bet dar dega ${on} ${on % 10 === 1 && on % 100 !== 11 ? 'lemputė' : on % 10 >= 2 && (on % 100 < 10 || on % 100 > 20) ? 'lemputės' : 'lempučių'}.`);
      }
    }
    draw();
  }
});
