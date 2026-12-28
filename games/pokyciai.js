/* Pokyčių aklumas — du scenos variantai mirksi pakaitomis su tuščiu kadru tarp jų; rask vienintelį pasikeitusį objektą. */
(function () {
  const SHAPES = ['circle', 'square', 'tri', 'diamond', 'star', 'plus'];
  // lygių lentelė: objektų, tinklelis, rodymo ir tuščio kadro trukmė (ms), laikas scenai (s), pokyčių tipai, pokyčio dydis
  const P = {
    n: [6, 9, 12, 15, 18, 22], grid: [4, 4, 5, 5, 6, 6],
    on: [700, 560, 450, 360, 300, 250], off: [150, 120, 100, 90, 80, 80],
    time: [30, 26, 24, 22, 20, 18], need: [4, 4, 4, 4, 4, 4], scenes: 5,
    types: [['spalva', 'buvimas'], ['spalva', 'buvimas', 'vieta'], ['spalva', 'buvimas', 'vieta', 'dydis'], ['spalva', 'buvimas', 'vieta', 'dydis'], ['spalva', 'buvimas', 'vieta', 'dydis'], ['spalva', 'buvimas', 'vieta', 'dydis']],
    hue: [150, 120, 90, 65, 50, 40],        // spalvos poslinkis (laipsniais)
    grow: [1.75, 1.6, 1.5, 1.4, 1.32, 1.26], // dydžio santykis
    shift: [18, 15, 13, 11, 9.5, 8],         // poslinkis (vienetais iš 100)
    small: [1, 1, 1, .9, .8, .75]            // kokio dydžio objektas „atsiranda/dingsta“
  };
  const GAP = 1.5;
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const free = (o, list, skip) => o.x - o.r >= 1 && o.y - o.r >= 1 && o.x + o.r <= 99 && o.y + o.r <= 99 &&
    list.every(q => q === skip || q.id === o.id || Math.hypot(q.x - o.x, q.y - o.y) >= q.r + o.r + GAP);
  function scene(L, r) {
    const G = P.grid[L], c = 100 / G, n = P.n[L];
    for (;;) {
      const cells = shuf(Array.from({ length: G * G }, (_, k) => k), r).slice(0, n);
      const hues = shuf(Array.from({ length: 12 }, (_, k) => k * 30), r);
      const objs = cells.map((k, i) => ({ id: i, shape: SHAPES[Math.floor(r() * SHAPES.length)], hue: (hues[i % 12] + Math.floor(r() * 10)) % 360,
        r: c * (.22 + r() * .08), x: (k % G + .5 + (r() - .5) * .2) * c, y: (Math.floor(k / G) + .5 + (r() - .5) * .2) * c }));
      const type = P.types[L][Math.floor(r() * P.types[L].length)], ci = Math.floor(r() * n), A = objs.map(o => ({ ...o }));
      let B = objs.map(o => ({ ...o })), o = B[ci], ok = true;
      if (type === 'spalva') o.hue = (o.hue + (r() < .5 ? -1 : 1) * P.hue[L] + 360) % 360;
      else if (type === 'dydis') {
        const big = { ...o, r: o.r * P.grow[L] }, small = { ...o, r: o.r / P.grow[L] };
        const cand = [big, small].filter(q => free(q, B, o)); if (!cand.length) ok = false; else B[ci] = cand[Math.floor(r() * cand.length)];
        if (B[ci].r < 2.2) ok = false; // per mažas, kad būtų matomas
      } else if (type === 'vieta') {
        const cand = [];
        for (let a = 0; a < 16; a++) { const t = a / 16 * 2 * Math.PI, q = { ...o, x: o.x + Math.cos(t) * P.shift[L], y: o.y + Math.sin(t) * P.shift[L] }; if (free(q, B, o)) cand.push(q); }
        if (!cand.length) ok = false; else B[ci] = cand[Math.floor(r() * cand.length)];
      } else { // buvimas: objektas yra tik viename variante
        A[ci].r = B[ci].r = o.r * P.small[L];
        if (r() < .5) B = B.filter((_, k) => k !== ci); else A.splice(ci, 1);
      }
      if (ok) return { A, B, type, id: ci };
    }
  }
  function gen(L, task, r) {
    return { scenes: Array.from({ length: P.scenes }, () => scene(L, r)), time: Math.round(P.time[L] * (1 - .015 * task)), need: P.need[L], on: P.on[L], off: P.off[L] };
  }
  const col = hue => `hsl(${hue},72%,50%)`;
  function draw(o) {
    const { x, y, r } = o, f = `fill="${col(o.hue)}"`;
    if (o.shape === 'circle') return `<circle cx="${x}" cy="${y}" r="${r}" ${f}/>`;
    if (o.shape === 'square') { const s = r * .86; return `<rect x="${x - s}" y="${y - s}" width="${2 * s}" height="${2 * s}" rx="${r * .15}" ${f}/>`; }
    const pts = k => k.map(([a, d]) => `${(x + Math.sin(a) * d * r).toFixed(2)},${(y - Math.cos(a) * d * r).toFixed(2)}`).join(' ');
    if (o.shape === 'tri') return `<polygon points="${pts([[0, 1], [2.094, 1], [4.189, 1]].map(([a, d]) => [a, d * 1.08]))}" ${f}/>`;
    if (o.shape === 'diamond') return `<polygon points="${pts([[0, 1], [1.571, .78], [3.142, 1], [4.712, .78]])}" ${f}/>`;
    if (o.shape === 'star') return `<polygon points="${pts(Array.from({ length: 10 }, (_, k) => [k * Math.PI / 5, k % 2 ? .45 : 1.05]))}" ${f}/>`;
    const w = r * .36; return `<path d="M${x - w} ${y - r}h${2 * w}v${r - w}h${r - w}v${2 * w}h${w - r}v${r - w}h${-2 * w}v${w - r}h${w - r}v${-2 * w}h${r - w}z" ${f}/>`;
  }

  IQ.register({
    id: 'pokyciai', name: 'Pokyčių aklumas', cat: 'demesys',
    desc: 'Du scenos variantai mirksi pakaitomis – rask vienintelį pasikeitusį objektą.',
    skill: 'Vizualinis dėmesys',
    rules: '<p>Paveikslėlis greitai keičiasi: <b>variantas A → tuščias kadras → variantas B → tuščias kadras…</b> Abu variantai skiriasi <b>lygiai vienu</b> objektu: pakito jo spalva, dydis, vieta arba jis atsiranda ir dingsta. Tuščias kadras paslepia judesį, todėl pokytį tenka ieškoti dėmesiu.</p>' +
      '<p><b>Spausk ant pasikeitusio objekto.</b> Trys klaidingi paspaudimai arba pasibaigęs laikas – scena neįskaityta; „Nematau“ – praleisti sceną. Užduotyje 5 scenos, tikslas parodytas prieš pradedant.</p><p>Klaviatūra: Enter – pradėti, N – praleisti sceną.</p>',
    icon: '<rect x="4" y="8" width="14" height="24" rx="2"/><rect x="22" y="8" width="14" height="24" rx="2"/><circle cx="11" cy="15" r="3" fill="currentColor"/><path d="M8 26h6"/><circle cx="29" cy="15" r="3"/><path d="M26 26h6"/>',
    unit: 'ms', fmt: v => (v / 1000).toFixed(1).replace('.', ',') + ' s', lowerBetter: true,
    brain: { r: ['parietal', 'occipital', 'pfc'], a: 'gs', a2: 'ef',
      about: 'Mirksėjimo metodas (Rensink, 1997): tuščias kadras panaikina judesio signalą, todėl pokytis pastebimas tik tada, kai dėmesys atsitiktinai užkliūva už to objekto. Pakaušinė skiltis mato abu variantus, momeninė perkelia dėmesį nuo objekto prie objekto, o kaktinė laiko „ką jau patikrinau“.',
      tip: 'Netaikyk į visą vaizdą iš karto – tikrink po 2–3 objektus per kelis mirksnius ir judėk sistemingai (pvz., eilėmis). Dažniausiai praleidžiamos ne centro, o kraštų smulkmenos.' },
    gen, P, SHAPES,
    start(root, api) {
      const { h } = IQ;
      IQ.css('pokyciai', `
        .pc-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;width:min(100%,440px)}
        .pc-top{display:flex;justify-content:space-between;gap:8px;width:100%;min-height:28px;font-size:15px}
        .pc-top b{font-weight:600}.pc-top span{color:var(--muted)}
        .pc-board{position:relative;width:min(calc(100vw - 24px),calc(100vh - 230px),420px);aspect-ratio:1;background:var(--card);border:3px solid var(--line);border-radius:14px;touch-action:manipulation;overflow:hidden}
        .pc-board>svg{position:absolute;inset:0;width:100%;height:100%;cursor:pointer}
        .pc-board.ok{border-color:var(--good)}.pc-board.no{border-color:var(--bad)}
        .pc-intro{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center;font-size:15px;background:var(--card)}
        .pc-intro p{margin:0}
        .pc-btns{display:flex;gap:10px;width:100%;align-items:center}
        .pc-btns .btn{min-height:48px}.pc-msg{flex:1;font-size:15px;min-height:1.4em}
        .pc-ring{fill:none;stroke:var(--good);stroke-width:1.2;stroke-dasharray:2 1.4}`);
      const L = api.level, T = gen(L, api.task, Math.random), S = T.scenes;
      const svg = h('div', { html: '<svg viewBox="0 0 100 100" role="img" aria-label="Scena"><g class="pc-a"></g><g class="pc-b"></g><g class="pc-h"></g></svg>' }).firstChild;
      const gA = svg.querySelector('.pc-a'), gB = svg.querySelector('.pc-b'), gH = svg.querySelector('.pc-h');
      const board = h('div', { class: 'pc-board' }, svg), info = h('b'), left = h('span'), msg = h('span', { class: 'pc-msg' });
      const skip = h('button', { class: 'btn alt pc-skip', disabled: true, onclick: () => endScene(false, 'Praleista') }, 'Nematau');
      root.append(h('div', { class: 'pc-wrap' }, h('div', { class: 'pc-top' }, info, left), board, h('div', { class: 'pc-btns' }, msg, skip)));
      let si = -1, phase = 'intro', tok = 0, errs = 0, t0 = 0, tl = 0, found = 0, times = [], post = 1100;
      const intro = h('div', { class: 'pc-intro' }, h('p', null, h('b', null, `Tikslas: rasti pokytį bent ${T.need} scenose iš ${S.length}.`)),
        h('p', null, `Objektų: ${P.n[L]}. Kiekvienai scenai – ${T.time} s. Galimi pokyčiai: ${P.types[L].join(', ')}.`),
        h('button', { class: 'btn pc-go', onclick: () => begin() }, 'Pradėti'));
      board.append(intro);
      api.status(`5 scenos · objektų ${P.n[L]} · tikslas ${T.need}`);
      function begin() { if (phase !== 'intro') return; intro.remove(); next(); }
      function next() {
        si++; board.classList.remove('ok', 'no'); gH.innerHTML = ''; msg.textContent = '';
        if (si >= S.length) return done();
        const sc = S[si]; errs = 0; phase = 'run'; skip.disabled = false;
        gA.innerHTML = sc.A.map(draw).join(''); gB.innerHTML = sc.B.map(draw).join('');
        info.textContent = `Scena ${si + 1}/${S.length} · rasta ${found}`;
        const my = ++tok; t0 = performance.now(); tl = T.time;
        const cyc = k => { if (my !== tok) return; gA.style.visibility = k % 4 === 0 ? 'visible' : 'hidden'; gB.style.visibility = k % 4 === 2 ? 'visible' : 'hidden';
          api.after(k % 2 ? T.off : T.on, () => cyc(k + 1)); };
        cyc(0);
        const tick = () => { if (my !== tok) return; const s = Math.max(0, Math.ceil(tl - (performance.now() - t0) / 1000)); left.textContent = `Liko ${s} s`; if (s <= 0) endScene(false, 'Laikas baigėsi'); else api.after(250, tick); };
        tick();
      }
      function hit(px, py) {
        const sc = S[si]; let best = null, bd = 1e9;
        for (const o of sc.A.concat(sc.B)) { const d = Math.hypot(o.x - px, o.y - py); if (d <= o.r + 3.5 && d - o.r < bd) { bd = d - o.r; best = o; } }
        return best;
      }
      svg.addEventListener('pointerdown', e => {
        if (phase !== 'run') return;
        const m = svg.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), o = hit(q.x, q.y);
        if (!o) { msg.textContent = 'Spausk tiesiai ant objekto.'; return; }
        if (o.id === S[si].id) return endScene(true, 'Rasta!');
        errs++; msg.textContent = `Ne tas (klaidų: ${errs}/3)`; board.classList.add('no'); api.after(200, () => board.classList.remove('no'));
        if (errs >= 3) endScene(false, 'Trys klaidos');
      });
      function endScene(ok, why) {
        if (phase !== 'run') return;
        phase = 'post'; tok++; skip.disabled = true;
        const sc = S[si], ms = performance.now() - t0;
        if (ok) { found++; times.push(ms); }
        gA.style.visibility = 'visible'; gB.style.visibility = 'hidden';
        const both = sc.A.concat(sc.B).filter(o => o.id === sc.id);
        gH.innerHTML = both.map(o => `<circle class="pc-ring" cx="${o.x}" cy="${o.y}" r="${o.r + 3}"/>`).join('');
        board.classList.add(ok ? 'ok' : 'no');
        msg.textContent = `${why} Pokytis: ${sc.type}.`;
        info.textContent = `Scena ${si + 1}/${S.length} · rasta ${found}`;
        api.after(post, next);
      }
      function done() {
        phase = 'done';
        const mean = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null;
        const txt = `Pokytis rastas ${found} scenose iš ${S.length} (tikslas ${T.need}).` + (mean ? ` Vidutiniškai prireikė ${(mean / 1000).toFixed(1).replace('.', ',')} s.` : '');
        found >= T.need ? api.win(txt, mean) : api.lose(txt);
      }
      api.key(e => { if (e.key === 'Enter' && phase === 'intro') { e.preventDefault(); begin(); } else if (e.key.toLowerCase() === 'n') endScene(false, 'Praleista'); });
      const scr = o => { const m = svg.getScreenCTM(); return [o.x * m.a + m.e, o.y * m.d + m.f]; };
      root._t = { area: '.pc-wrap', phase: () => phase,
        pt: () => phase === 'run' ? scr(S[si].A.concat(S[si].B).find(o => o.id === S[si].id)) : null,
        wrongPt: () => { if (phase !== 'run') return null; const sc = S[si], c = sc.A.concat(sc.B).find(o => o.id === sc.id); const o = sc.A.filter(q => q.id !== sc.id && Math.hypot(q.x - c.x, q.y - c.y) > q.r + c.r + 8)[0]; return scr(o); },
        fast: () => { post = 60; } };
      return () => { tok++; };
    }
  });
})();
