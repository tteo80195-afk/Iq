/* Vizualinė paieška — rask taikinį, kuris nuo trukdžių skiriasi tik požymių DERINIU (spalva × forma × dydis), atsakyk „yra“ arba „nėra“. */
(function () {
  const COL = ['#e8590c', '#1c7ed6'], COLN = ['oranžinė', 'mėlyna'], SHN = ['T', 'L'], SZN = ['didelė', 'maža'];
  // lygių lentelė: požymių derinio gylis, rinkinių dydžiai, sukimas (0 – nėra, 1 – 90° kartotiniai, 2 – bet koks), laiko riba (ms), bandymų, tikslumo riba (%)
  const P = {
    depth: [2, 2, 2, 3, 3, 3],
    sizes: [[4, 8, 12], [6, 10, 16], [8, 14, 20], [8, 14, 20], [12, 18, 24], [16, 22, 30]],
    rot: [0, 1, 2, 2, 2, 2],
    limit: [5000, 4500, 4000, 3800, 3400, 3200],
    trials: [20, 20, 24, 24, 24, 28],
    need: [80, 85, 85, 85, 88, 90]
  };
  const GRID = [5, 6, 7, 7, 7, 8];
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // taikinys ir trukdžių tipai: kiekvienas trukdis skiriasi nuo taikinio lygiai vienu požymiu
  function kinds(depth, tg) {
    const out = [{ ...tg, shape: 1 - tg.shape }, { ...tg, col: 1 - tg.col }];
    if (depth === 3) out.push({ ...tg, size: 1 - tg.size });
    return out;
  }
  function gen(L, task, r) {
    const depth = P.depth[L], tg = { shape: Math.floor(r() * 2), col: Math.floor(r() * 2), size: 0 };
    if (depth === 3) tg.size = Math.floor(r() * 2);
    const K = kinds(depth, tg), n = P.trials[L], G = GRID[L], cell = 100 / G;
    const pres = shuf(Array.from({ length: n }, (_, i) => i < n / 2), r);
    const trials = pres.map((present, i) => {
      const N = P.sizes[L][i % 3], cells = shuf(Array.from({ length: G * G }, (_, k) => k), r).slice(0, N);
      const feats = []; if (present) feats.push({ ...tg });
      const ks = shuf(K.slice(), r); // trukdžiai paskirstomi tolygiai tarp tipų
      for (let k = 0; feats.length < N; k++) feats.push({ ...ks[k % ks.length] });
      shuf(feats, r);
      const items = feats.map((f, k) => {
        const c = cells[k], rot = P.rot[L] === 0 ? 0 : P.rot[L] === 1 ? 90 * Math.floor(r() * 4) : Math.floor(r() * 360);
        return { ...f, rot, x: (c % G + .5 + (r() - .5) * .16) * cell, y: (Math.floor(c / G) + .5 + (r() - .5) * .16) * cell, s: cell * (f.size ? .19 : .28) };
      });
      return { N, present, items };
    });
    return { L, depth, target: tg, kinds: K, trials, limit: Math.round(P.limit[L] * (1 - .012 * task)), need: P.need[L], cell };
  }
  const same = (a, b) => a.shape === b.shape && a.col === b.col && a.size === b.size;
  const glyph = (it, sw) => {
    const s = it.s, d = it.shape === 0 ? `M${-s} ${-s}H${s}M0 ${-s}V${s}` : `M${-s} ${-s}V${s}H${s}`;
    return `<path d="${d}" transform="translate(${it.x.toFixed(2)} ${it.y.toFixed(2)}) rotate(${it.rot})" stroke="${COL[it.col]}" stroke-width="${sw}" stroke-linecap="square" fill="none"/>`;
  };
  const tName = (tg, depth) => `${COLN[tg.col]} ${SHN[tg.shape]}` + (depth === 3 ? ` (${SZN[tg.size]})` : '');
  // tiesinė regresija: RT priklausomybė nuo rinkinio dydžio
  function slope(pts) {
    if (pts.length < 3) return null;
    const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const sxx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0); if (!sxx) return null;
    return pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / sxx;
  }

  IQ.register({
    id: 'paieska', name: 'Vizualinė paieška', cat: 'demesys',
    desc: 'Ar tarp raidžių yra taikinys? Jis skiriasi tik spalvos, formos ir dydžio deriniu.',
    skill: 'Atrankusis dėmesys',
    rules: '<p>Viršuje parodytas <b>taikinys</b>, pvz., oranžinė T. Kiekviename paveikslėlyje atsakyk, ar jis yra: <b>Yra</b> arba <b>Nėra</b> (maždaug pusėje paveikslėlių taikinio nėra). Trukdžiai turi tą pačią spalvą <i>arba</i> tą pačią formą (aukštesniuose lygiuose – ir dydį), todėl taikinys „neiššoka“ – jį tenka ieškoti.</p>' +
      '<p>Raidės gali būti pasuktos. Kiekvienam paveikslėliui yra laiko riba; neatsakius laikoma klaida. Užduotis įveikta, jei teisingų atsakymų dalis ne mažesnė už tikslą. Pabaigoje parodomas <b>paieškos nuolydis</b> – kiek milisekundžių prideda kiekvienas papildomas objektas.</p>' +
      '<p>Klaviatūra: ← arba Y – yra, → arba N – nėra, Enter – pradėti.</p>',
    icon: '<path d="M7 9h10M12 9v12" stroke="#e8590c"/><path d="M23 7v12h9" /><path d="M8 25v9h9"/><circle cx="27" cy="28" r="6"/><path d="M31.5 32.5L36 37"/>',
    unit: 'ms', fmt: v => (v / 1000).toFixed(2).replace('.', ',') + ' s', lowerBetter: true,
    brain: { r: ['parietal', 'occipital', 'pfc'], a: 'gs', a2: 'ef',
      about: 'Klasikinis Treisman ir Wolfe tyrimų uždavinys. Kai taikinys skiriasi vienu požymiu, jis „iššoka“ (lygiagreti paieška), o kai tik požymių deriniu – dėmesį tenka nukreipti į objektus vieną po kito, todėl laikas auga su objektų skaičiumi. Momeninė skiltis valdo dėmesio „prožektorių“, pakaušinė apdoroja spalvą ir formą, kaktinė laiko taikinio aprašą.',
      tip: 'Ieškok pagal vieną požymį, kurio trukdžių mažiau (pvz., tik oranžinių), ir tarp jų tikrink formą. Žiūrėk sistemingai eilėmis, o „nėra“ spausk tik peržiūrėjęs visą lauką.' },
    gen, kinds, same, slope, P,
    start(root, api) {
      const { h } = IQ;
      IQ.css('paieska', `
        .ps-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;width:min(100%,440px)}
        .ps-top{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:40px;font-size:15px}
        .ps-tg{display:flex;align-items:center;gap:6px;font-weight:600}
        .ps-tg svg{width:38px;height:38px;background:var(--card);border:2px solid var(--line);border-radius:8px}
        .ps-n{color:var(--muted)}
        .ps-board{position:relative;width:min(calc(100vw - 24px),calc(100vh - 250px),420px);aspect-ratio:1;background:var(--card);border:3px solid var(--line);border-radius:14px;touch-action:manipulation}
        .ps-board svg{position:absolute;inset:0;width:100%;height:100%}
        .ps-board.ok{border-color:var(--good)}.ps-board.no{border-color:var(--bad)}
        .ps-fix{position:absolute;inset:0;display:grid;place-items:center;font-size:34px;color:var(--muted);pointer-events:none}
        .ps-intro{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center;font-size:15px}
        .ps-intro p{margin:0}
        .ps-btns{display:flex;gap:10px;width:100%}
        .ps-btns .btn{flex:1;min-height:56px;font-size:19px}
        .ps-bar{height:6px;width:100%;background:var(--card2);border-radius:3px;overflow:hidden}.ps-bar i{display:block;height:100%;background:var(--brand);width:0}`);
      const L = api.level, T = gen(L, api.task, Math.random), n = T.trials.length;
      const sw = (T.cell * .085).toFixed(2);
      const sample = `<svg viewBox="-10 -10 20 20">${glyph({ ...T.target, x: 0, y: 0, rot: 0, s: T.target.size ? 4.2 : 6.2 }, 2.4)}</svg>`;
      const svg = h('div', { html: '<svg viewBox="0 0 100 100" aria-hidden="true"></svg>' }).firstChild, fix = h('div', { class: 'ps-fix' });
      const board = h('div', { class: 'ps-board' }, svg, fix), nEl = h('span', { class: 'ps-n' }), barI = h('i');
      const yes = h('button', { class: 'btn ps-yes', disabled: true, onclick: () => answer(true) }, 'Yra');
      const no = h('button', { class: 'btn alt ps-no', disabled: true, onclick: () => answer(false) }, 'Nėra');
      const wrap = h('div', { class: 'ps-wrap' }, h('div', { class: 'ps-top' }, h('span', { class: 'ps-tg', html: 'Ieškok: ' + sample + `<span>${tName(T.target, T.depth)}</span>` }), nEl), board, h('div', { class: 'ps-bar' }, barI), h('div', { class: 'ps-btns' }, yes, no));
      root.append(wrap);
      let i = -1, phase = 'intro', t0 = 0, delay = { fix: 500, fb: 300 }, deadline = null;
      const res = [];
      const intro = h('div', { class: 'ps-intro' }, h('p', null, h('b', null, `Tikslas: ne mažiau kaip ${T.need} % teisingų atsakymų.`)),
        h('p', null, `${n} paveikslėlių, kiekvienam iki ${(T.limit / 1000).toFixed(1).replace('.', ',')} s. Objektų: ${P.sizes[L].join(', ')}.`),
        h('button', { class: 'btn ps-go', onclick: () => begin() }, 'Pradėti'));
      board.append(intro);
      api.status(`Taikinys: ${tName(T.target, T.depth)} · ${n} paveikslėlių`);
      function begin() { if (phase !== 'intro') return; intro.remove(); next(); }
      function next() {
        i++; svg.innerHTML = ''; board.classList.remove('ok', 'no');
        if (i >= n) return done();
        phase = 'fix'; fix.textContent = '+'; nEl.textContent = `${i + 1}/${n}`; barI.style.width = (i / n * 100) + '%';
        yes.disabled = no.disabled = true;
        api.after(delay.fix, () => {
          if (phase !== 'fix') return;
          fix.textContent = ''; svg.innerHTML = T.trials[i].items.map(it => glyph(it, sw)).join('');
          phase = 'show'; yes.disabled = no.disabled = false; t0 = performance.now();
          const my = i; deadline = api.after(T.limit, () => { if (phase === 'show' && i === my) answer(null); });
        });
      }
      function answer(v) {
        if (phase !== 'show') return;
        phase = 'fb'; clearTimeout(deadline);
        const tr = T.trials[i], rt = performance.now() - t0, ok = v === tr.present;
        res.push({ N: tr.N, present: tr.present, ok, rt, timeout: v === null });
        board.classList.add(ok ? 'ok' : 'no'); yes.disabled = no.disabled = true;
        if (v === null) api.toast('Per lėtai');
        api.status(`Teisingai: ${res.filter(x => x.ok).length}/${res.length}`);
        api.after(delay.fb, next);
      }
      function done() {
        phase = 'done'; barI.style.width = '100%';
        const c = res.filter(x => x.ok), pct = Math.round(c.length / n * 100);
        const mean = c.length ? Math.round(c.reduce((a, x) => a + x.rt, 0) / c.length) : null;
        const sp = slope(c.filter(x => x.present).map(x => [x.N, x.rt])), sa = slope(c.filter(x => !x.present).map(x => [x.N, x.rt]));
        const f = v => v == null ? '—' : Math.round(v) + ' ms/objektą';
        const txt = `Teisingai ${c.length} iš ${n} (${pct} %), tikslas ${T.need} %. Vidutinis teisingo atsakymo laikas ${mean == null ? '—' : (mean / 1000).toFixed(2).replace('.', ',') + ' s'}. Paieškos nuolydis: kai taikinys yra – ${f(sp)}, kai nėra – ${f(sa)} (kuo mažesnis, tuo efektyvesnė paieška; „nėra“ paprastai būna maždaug dvigubai lėtesnis).`;
        pct >= T.need ? api.win(txt, mean) : api.lose(txt);
      }
      api.key(e => {
        if (e.key === 'Enter' || e.key === ' ') { if (phase === 'intro') { e.preventDefault(); begin(); } return; }
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'y' || k === 'f') answer(true);
        else if (k === 'arrowright' || k === 'n' || k === 'j') answer(false);
      });
      root._t = { area: '.ps-wrap', phase: () => phase, ans: () => phase === 'show' ? (T.trials[i].present ? '.ps-yes' : '.ps-no') : null,
        wrong: () => phase === 'show' ? (T.trials[i].present ? '.ps-no' : '.ps-yes') : null, fast: () => { delay = { fix: 40, fb: 30 }; } };
    }
  });
})();
