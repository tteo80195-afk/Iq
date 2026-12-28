/* N-atgal — darbinės atminties užduotis (vienguba N-back). */
IQ.register({
  id: 'nback',
  name: 'N-atgal',
  cat: 'atmintis',
  desc: 'Spausk „Sutampa“, kai dabartinis ženklas toks pat kaip prieš N žingsnių.',
  skill: 'Darbinė atmintis',
  rules: '<p>3×3 tinklelyje po vieną mirksi langeliai (arba raidės, jei pasirinksi raidžių režimą). Spausk <b>Sutampa</b> (arba klavišą <b>A</b> / <b>tarpą</b>), kai dabartinė vieta (raidė) sutampa su buvusia prieš <b>N</b> žingsnių. Jei nesutampa, nieko nespausk.</p><p>Bandymų: 20+N, iš jų 7 sutapimai. Įvertinimas — subalansuotas tikslumas: pataikytų sutapimų ir teisingai praleistų nesutapimų dalių vidurkis (jei nieko nespaudi arba spaudi visada, gauni 50 %).</p><p>Lygiai: 1 lygis — N=1, 3 s tarpas, tikslas 75 %; 2 lygis — N=1, 2,4 s, 80 %; 3 lygis — N=2, 3 s, 75 %; 4 lygis — N=2, 2,5 s, 80 %; 5 lygis — N=3, 3 s, 75 %, su apgaulingais pasikartojimais; 6 lygis — N=3, 2,5 s, 80 %, su apgaulingais pasikartojimais. Paskesnėse lygio užduotyse tarpas tarp ženklų trumpėja.</p>',
  unit: '%',
  icon: '<rect x="5" y="5" width="30" height="30" rx="3"/><path d="M15 5v30M25 5v30M5 15h30M5 25h30"/><rect x="25" y="5" width="10" height="10" fill="currentColor"/><rect x="5" y="25" width="10" height="10" fill="currentColor" opacity=".45"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('nback', `
      .nback-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(80vw,330px);aspect-ratio:1;user-select:none}
      .nback-c{background:var(--card2);border-radius:12px;display:grid;place-items:center;font-size:clamp(40px,14vw,72px);font-weight:800;color:var(--brand2)}
      .nback-c.on{background:var(--p2l);box-shadow:0 0 18px color-mix(in srgb,var(--p2l) 60%,transparent)}
      .nback-c.let{background:var(--card);border:2px solid var(--line);color:var(--ink)}
      .nback-b{font-size:20px;padding:14px 40px;min-width:220px;transition:background .15s}
      .nback-b.good{background:var(--good)}.nback-b.bad{background:var(--bad)}
      .nback-g.miss{outline:3px solid var(--bad);outline-offset:4px;border-radius:12px}
      .nback-mode .btn.on{background:var(--brand);color:#fff}`);
    const L = api.level, N = [1, 1, 2, 2, 3, 3][L], T = 20 + N, MATCH = 7;
    const ISI = Math.round([3000, 2400, 3000, 2500, 3000, 2500][L] - 300 * api.task / 9), SHOW = 500;
    const GOAL = [75, 80, 75, 80, 75, 80][L], LURES = [0, 0, 1, 2, 3, 3][L];
    const LET = 'BDGKLMPRST'.split('');
    let mode = 'pos', seq = [], cur = -1, pressed = false, hits = 0, miss = 0, fa = 0, cr = 0;

    function makeSeq(k) {
      const mi = new Set(IQ.shuffle([...Array(T - N).keys()].map(i => i + N)).slice(0, MATCH));
      const s = [];
      for (let i = 0; i < T; i++) {
        if (mi.has(i)) s.push(s[i - N]);
        else { let v; do v = IQ.rand(k); while (i >= N && v === s[i - N]); s.push(v); }
      }
      // apgaulingi pasikartojimai: ženklas sutampa su buvusiu prieš N-1 arba N+1 žingsnių
      const non = IQ.shuffle([...Array(T - N - 1).keys()].map(i => i + N + 1).filter(i => !mi.has(i)));
      let lures = 0;
      for (const i of non) {
        if (lures >= LURES) break;
        const d = N > 1 && Math.random() < 0.5 ? N - 1 : N + 1;
        const v = s[i - d];
        // ne sutapimas, ir nesugadina kitų bandymų sutapimų
        if (v === s[i - N] || (i + N < T && (mi.has(i + N) || s[i + N] === v))) continue;
        s[i] = v; lures++;
      }
      return s;
    }
    const grid = h('div', { class: 'nback-g' });
    const cells = [...Array(9)].map(() => { const c = h('div', { class: 'nback-c' }); grid.append(c); return c; });
    const btn = h('button', { class: 'btn nback-b', onclick: e => { e.currentTarget.blur(); respond(); } }, 'Sutampa');
    const info = h('p', { class: 'info', style: { margin: 0, padding: '0 12px' } }, '');

    function respond() {
      if (api.ended || cur < 0 || pressed) return;
      pressed = true;
      const ok = cur >= N && seq[cur] === seq[cur - N];
      btn.classList.add(ok ? 'good' : 'bad');
    }
    function score() { // įvertina ką tik pasibaigusį bandymą
      if (cur < N) return;
      const m = seq[cur] === seq[cur - N];
      if (m && pressed) hits++; else if (m) { miss++; grid.classList.add('miss'); api.after(350, () => grid.classList.remove('miss')); }
      else if (pressed) fa++; else cr++;
    }
    function trial() {
      if (api.ended) return;
      if (cur >= 0) score();
      btn.classList.remove('good', 'bad');
      pressed = false; cur++;
      if (cur >= T) return finish();
      api.status(`N = ${N} · Bandymas ${cur + 1}/${T}` + (cur < N ? ' · tik įsimink' : ''));
      const v = seq[cur];
      if (mode === 'pos') {
        cells[v].classList.add('on');
        api.after(SHOW, () => cells[v].classList.remove('on'));
      } else {
        cells[4].textContent = LET[v];
        api.after(SHOW, () => { cells[4].textContent = ''; });
      }
      api.after(ISI, trial);
    }
    function finish() {
      const acc = Math.round((hits / MATCH + cr / (T - N - MATCH)) / 2 * 100);
      const t = `Tikslumas ${acc} %. Pataikyta sutapimų ${hits}/${MATCH}, praleista ${miss}, klaidingi paspaudimai ${fa}.`;
      acc >= GOAL ? api.win(t, acc) : api.lose(t + ` Tikslas — bent ${GOAL} %.`, acc);
    }
    api.key(e => {
      if (cur < 0 || api.ended) return;
      if (e.code === 'Space' || e.key === 'a' || e.key === 'A') { e.preventDefault(); if (!e.repeat) respond(); }
    });

    const mb = (m, t) => h('button', { class: 'btn alt' + (m === mode ? ' on' : ''), 'data-m': m, onclick: () => {
      mode = m; modes.querySelectorAll('.btn').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    } }, t);
    const modes = h('div', { class: 'row nback-mode' }, mb('pos', 'Vietos'), mb('let', 'Raidės'));
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      intro.remove();
      seq = makeSeq(mode === 'pos' ? 9 : LET.length);
      if (mode === 'let') cells[4].classList.add('let');
      info.textContent = `Spausk „Sutampa“ (A arba tarpas), kai ${mode === 'pos' ? 'vieta' : 'raidė'} tokia pat kaip prieš ${N} žingsn${N === 1 ? 'į' : 'ius'}.`;
      root.append(info, grid, btn);
      api.after(800, trial);
    } }, 'Pradėti');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))', display: 'grid', gap: '12px', justifyItems: 'center' } },
      h('p', { style: { margin: 0 } }, `Spausk „Sutampa“, kai ženklas toks pat kaip prieš ${N} žingsn${N === 1 ? 'į' : 'ius'}. Bandymų: ${T}, ženklas keičiasi kas ${(ISI / 1000).toFixed(1).replace('.', ',')} s.`),
      h('p', { style: { margin: 0 } }, h('b', null, `Tikslas: tikslumas bent ${GOAL} %.`)),
      modes, go);
    root.append(intro);
    api.status(`N = ${N} · Tikslas: ${GOAL} %`);
    go.focus({ preventScroll: true });
  }
});
