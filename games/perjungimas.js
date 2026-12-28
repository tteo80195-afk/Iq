/* Užduočių perjungimas — tą patį skaičių vertink pagal taisyklę, kurią nurodo užuomina; matuojama perjungimo kaina. */
(function () {
  const RULES = [
    { k: 'lyg', q: 'Lyginis?', c: '#1c7ed6', f: s => s.d % 2 === 0 },
    { k: 'daug', q: 'Daugiau už 5?', c: '#e8590c', f: s => s.d > 5 },
    { k: 'apv', q: 'Apskritime?', c: '#2b8a3e', f: s => s.sh === 0 }
  ];
  const DIG = [1, 2, 3, 4, 6, 7, 8, 9];
  // lygių lentelė: taisyklių, eiliškumas (ab – nuspėjama AABB, rnd – atsitiktinis), užuominos laikas prieš skaičių (ms), spalvų pagalba, laiko riba, bandymų, tikslumo ir greičio ribos
  const P = {
    rules: [2, 2, 2, 3, 3, 3], order: ['ab', 'ab', 'rnd', 'rnd', 'rnd', 'rnd'], cue: [800, 600, 400, 300, 200, 0], color: [1, 1, 1, 1, 0, 0],
    limit: [3500, 3000, 2800, 2600, 2400, 2200], trials: [24, 24, 28, 30, 32, 32], acc: [80, 85, 85, 85, 88, 90], rt: [1800, 1600, 1500, 1450, 1400, 1300]
  };
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const answers = (s, nr) => RULES.slice(0, nr).map(R => R.f(s));
  function gen(L, task, r) {
    const n = P.trials[L], nr = P.rules[L], seq = [];
    if (P.order[L] === 'ab') { const s0 = Math.floor(r() * 2); for (let i = 0; i < n; i++) seq.push((s0 + (i >> 1)) % 2); }
    else {
      const sw = shuf(Array.from({ length: n - 1 }, (_, i) => i < (n - 1) / 2), r); seq.push(Math.floor(r() * nr));
      for (let i = 1; i < n; i++) { const p = seq[i - 1]; seq.push(sw[i - 1] ? (p + 1 + Math.floor(r() * (nr - 1))) % nr : p); }
    }
    const inc = shuf(Array.from({ length: n }, (_, i) => i % 2 === 0), r); // pusė bandymų nesuderinami (taisyklės duoda skirtingus atsakymus)
    const trials = seq.map((rule, i) => {
      let s; do { s = { d: DIG[Math.floor(r() * DIG.length)], sh: Math.floor(r() * 2), col: Math.floor(r() * 2) }; }
      while (new Set(answers(s, nr)).size === 1 ? inc[i] : !inc[i]);
      return { ...s, rule, sw: i > 0 && rule !== seq[i - 1], ans: RULES[rule].f(s) };
    });
    return { trials, nr, cue: P.cue[L], color: !!P.color[L], limit: Math.round(P.limit[L] * (1 - .01 * task)), acc: P.acc[L], rt: Math.round(P.rt[L] * (1 - .005 * task)), order: P.order[L] };
  }
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

  IQ.register({
    id: 'perjungimas', name: 'Užduočių perjungimas', cat: 'demesys',
    desc: 'Tas pats skaičius – kita taisyklė: greitai persijunk tarp „lyginis?“ ir „daugiau už 5?“.',
    skill: 'Kognityvinis lankstumas',
    rules: '<p>Virš skaičiaus parodoma <b>užuomina-klausimas</b>: „Lyginis?“, „Daugiau už 5?“, o aukštesniuose lygiuose ir „Apskritime?“ (ar skaičius nupieštas apskritime). Atsakyk <b>Taip</b> arba <b>Ne</b> pagal tuo metu galiojančią taisyklę. Skaičiaus 5 nebūna.</p>' +
      '<p>1–2 lygiuose taisyklės keičiasi nuspėjamai (po dvi iš eilės), nuo 3 lygio – atsitiktinai; aukštesniuose lygiuose užuomina parodoma vėliau, o nuo 5 lygio nebeturi spalvos. Užduotis įveikta, jei pasiekti abu tikslai: teisingų atsakymų dalis ir vidutinis laikas. Pabaigoje parodoma <b>perjungimo kaina</b> – kiek lėčiau atsakai, kai taisyklė ką tik pasikeitė.</p>' +
      '<p>Klaviatūra: ← arba T – taip, → arba N – ne, Enter – pradėti.</p>',
    icon: '<rect x="11" y="15" width="18" height="18" rx="9"/><text x="20" y="29" text-anchor="middle" font-size="12" fill="currentColor" stroke="none" font-weight="700">7</text><path d="M6 10h10M24 10h10"/><path d="M13 6l3 4-3 4M27 6l-3 4 3 4"/>',
    unit: 'ms', fmt: v => (v / 1000).toFixed(2).replace('.', ',') + ' s', lowerBetter: true,
    brain: { r: ['pfc', 'acc', 'parietal'], a: 'ef', a2: 'gs',
      about: 'Užduočių perjungimo paradigma (Rogers ir Monsell, 1995). Pasikeitus taisyklei, kaktinė skiltis turi „perkrauti“ užduoties nustatymą, o priekinė juostinė žievė pastebi konfliktą, kai skaičius pagal skirtingas taisykles reikalauja skirtingų atsakymų. Todėl po perjungimo atsakoma lėčiau – tai perjungimo kaina.',
      tip: 'Kai pasirodo užuomina, mintyse ištark taisyklę („lyginis“) dar prieš pamatydamas skaičių. Nesuderinamiems skaičiams (pvz., 7 – nelyginis, bet daugiau už 5) neskubėk spausti pagal ankstesnę taisyklę.' },
    gen, RULES, answers, P,
    start(root, api) {
      const { h } = IQ;
      IQ.css('perjungimas', `
        .pj2-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;width:min(100%,420px)}
        .pj2-top{display:flex;justify-content:space-between;width:100%;font-size:15px;color:var(--muted);min-height:24px}
        .pj2-board{position:relative;width:100%;height:min(330px,calc(100vh - 230px));min-height:240px;background:var(--card);border:3px solid var(--line);border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;touch-action:manipulation}
        .pj2-board.ok{border-color:var(--good)}.pj2-board.no{border-color:var(--bad)}
        .pj2-cue{font-size:24px;font-weight:700;padding:6px 16px;border-radius:12px;min-height:48px;border:3px solid transparent;color:var(--ink)}
        .pj2-cue.col{border-color:var(--rc);background:color-mix(in srgb,var(--rc) 16%,var(--card))}
        .pj2-st{width:110px;height:110px;display:grid;place-items:center;font-size:58px;font-weight:800;border:6px solid var(--ink);color:var(--ink)}
        .pj2-st.c0{border-radius:50%}.pj2-st.c1{border-radius:8px}.pj2-st.hide{visibility:hidden}
        .pj2-intro{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center;font-size:15px;background:var(--card);border-radius:14px}
        .pj2-intro p{margin:0}
        .pj2-btns{display:flex;gap:10px;width:100%}.pj2-btns .btn{flex:1;min-height:58px;font-size:20px}`);
      const L = api.level, T = gen(L, api.task, Math.random), n = T.trials.length;
      const cue = h('div', { class: 'pj2-cue' }), stim = h('div', { class: 'pj2-st hide' }), board = h('div', { class: 'pj2-board' }, cue, stim);
      const cnt = h('span'), sc = h('span');
      const yes = h('button', { class: 'btn pj2-y', disabled: true, onclick: () => answer(true) }, 'Taip');
      const no = h('button', { class: 'btn alt pj2-n', disabled: true, onclick: () => answer(false) }, 'Ne');
      root.append(h('div', { class: 'pj2-wrap' }, h('div', { class: 'pj2-top' }, cnt, sc), board, h('div', { class: 'pj2-btns' }, yes, no)));
      let i = -1, phase = 'intro', t0 = 0, dl = null, iti = 450, fb = 300; const res = [];
      const rl = RULES.slice(0, T.nr).map(R => `„${R.q}“`).join(', ');
      const intro = h('div', { class: 'pj2-intro' }, h('p', null, h('b', null, `Tikslas: ≥ ${T.acc} % teisingai ir vidutiniškai ≤ ${(T.rt / 1000).toFixed(2).replace('.', ',')} s.`)),
        h('p', null, `Taisyklės: ${rl}. ${T.order === 'ab' ? 'Jos keičiasi kas du skaičius.' : 'Jos keičiasi atsitiktinai.'} ${n} skaičių.`),
        h('button', { class: 'btn pj2-go', onclick: () => begin() }, 'Pradėti'));
      board.append(intro);
      api.status(`${n} skaičių · ${T.nr} taisyklės`);
      function begin() { if (phase !== 'intro') return; intro.remove(); next(); }
      function next() {
        i++; board.classList.remove('ok', 'no'); stim.className = 'pj2-st hide'; cue.textContent = ''; cue.className = 'pj2-cue';
        yes.disabled = no.disabled = true;
        if (i >= n) return done();
        cnt.textContent = `${i + 1}/${n}`; phase = 'iti';
        const t = T.trials[i], R = RULES[t.rule];
        const showCue = () => { cue.textContent = R.q; if (T.color) { cue.classList.add('col'); cue.style.setProperty('--rc', R.c); } };
        api.after(iti, () => {
          if (T.cue) { showCue(); phase = 'cue'; api.after(T.cue, show); } else { showCue(); show(); }
        });
        function show() {
          stim.textContent = t.d; stim.className = 'pj2-st c' + t.sh;
          phase = 'show'; yes.disabled = no.disabled = false; t0 = performance.now();
          const my = i; dl = api.after(T.limit, () => { if (phase === 'show' && i === my) answer(null); });
        }
      }
      function answer(v) {
        if (phase !== 'show') return;
        phase = 'fb'; clearTimeout(dl);
        const t = T.trials[i], ok = v === t.ans;
        res.push({ ok, rt: performance.now() - t0, sw: t.sw, first: i === 0, prevOk: i > 0 && res[i - 1].ok });
        board.classList.add(ok ? 'ok' : 'no'); yes.disabled = no.disabled = true;
        if (v === null) api.toast('Per lėtai');
        sc.textContent = `Teisingai: ${res.filter(x => x.ok).length}`;
        api.after(fb, next);
      }
      function done() {
        phase = 'done';
        const c = res.filter(x => x.ok), pct = Math.round(c.length / n * 100), m = mean(c.map(x => x.rt));
        const clean = res.filter(x => x.ok && !x.first && x.prevOk), ms = mean(clean.filter(x => x.sw).map(x => x.rt)), mr = mean(clean.filter(x => !x.sw).map(x => x.rt));
        const es = res.filter(x => !x.first && x.sw), er = res.filter(x => !x.first && !x.sw);
        const errS = es.length ? Math.round(es.filter(x => !x.ok).length / es.length * 100) : 0, errR = er.length ? Math.round(er.filter(x => !x.ok).length / er.length * 100) : 0;
        const f = v => (v / 1000).toFixed(2).replace('.', ',') + ' s';
        const pass = pct >= T.acc && m != null && m <= T.rt;
        const txt = `Teisingai ${c.length}/${n} (${pct} %, tikslas ${T.acc} %). Vidutinis laikas ${m == null ? '—' : f(m)} (tikslas ≤ ${f(T.rt)}). ` +
          (ms != null && mr != null ? `Perjungimo kaina: ${Math.round(ms - mr)} ms (po pasikeitimo ${f(ms)}, kai taisyklė kartojasi – ${f(mr)}); klaidų po pasikeitimo ${errS} %, kartojant ${errR} %.` : '');
        pass ? api.win(txt, Math.round(m)) : api.lose(txt);
      }
      api.key(e => {
        if (e.key === 'Enter' || e.key === ' ') { if (phase === 'intro') { e.preventDefault(); begin(); } return; }
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 't') answer(true); else if (k === 'arrowright' || k === 'n') answer(false);
      });
      root._t = { area: '.pj2-wrap', phase: () => phase, ans: () => phase === 'show' ? (T.trials[i].ans ? '.pj2-y' : '.pj2-n') : null,
        wrong: () => phase === 'show' ? (T.trials[i].ans ? '.pj2-n' : '.pj2-y') : null, fast: () => { iti = 30; fb = 30; T.cue = Math.min(T.cue, 30); } };
    }
  });
})();
