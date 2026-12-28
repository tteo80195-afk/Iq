/* Maršrutas — įsimink miesto žemėlapyje parodytą kelią ir pakartok jį sankryža po sankryžos. */
(function () {
  const LM = [ // orientyrai [pavadinimas, SVG viewBox -10 -10 20 20]
    ['bažnyčia', '<path d="M-6 9V-1l6-5 6 5v10z" fill="#c9a063"/><path d="M0-10v7M-3-7h6" stroke="#7a4528" stroke-width="1.8"/>'],
    ['medis', '<circle cy="-2" r="7" fill="#2f9e5a"/><rect x="-1.5" y="3" width="3" height="7" fill="#7a4528"/>'],
    ['fontanas', '<ellipse cy="5" rx="8" ry="3.5" fill="#4a8fe0"/><path d="M0 4V-6M0-6q-5 2-6 7M0-6q5 2 6 7" stroke="#4a8fe0" stroke-width="1.8" fill="none"/>'],
    ['parduotuvė', '<rect x="-8" y="-2" width="16" height="11" fill="#e3a012"/><path d="M-9-2l2-6h14l2 6z" fill="#e0403a"/>'],
    ['bokštas', '<rect x="-4" y="-8" width="8" height="18" fill="#8a8f99"/><path d="M-5-8h10l-5-3z" fill="#5b6478"/>'],
    ['ligoninė', '<rect x="-8" y="-8" width="16" height="16" rx="2" fill="#fff" stroke="#d4342a" stroke-width="1.5"/><path d="M0-5v10M-5 0h10" stroke="#d4342a" stroke-width="3"/>'],
    ['tvenkinys', '<ellipse rx="9" ry="6" fill="#3fa7d6"/><path d="M-4-1q2-2 4 0t4 0" stroke="#fff" stroke-width="1.2" fill="none"/>'],
    ['vėliava', '<path d="M-5 10V-9" stroke="#5b6478" stroke-width="2"/><path d="M-4-9h11l-3 4 3 4h-11z" fill="#8a4fd6"/>'],
    ['namas', '<path d="M-8 9V-1l8-7 8 7v10z" fill="#d8508f"/><rect x="-2" y="3" width="4" height="6" fill="#5a3825"/>']
  ];
  // lygių lentelė: sankryžų tinklas G×G, kelio ilgis (žingsniai), orientyrų sk., žingsnio rodymas (ms), leidžiamos klaidos, transformuotas žemėlapis
  const P = { G: [5, 5, 6, 6, 7, 7], K: [5, 7, 9, 11, 13, 15], lm: [8, 7, 6, 4, 3, 2], ms: [800, 700, 620, 560, 500, 460], err: [2, 2, 1, 1, 1, 1], tf: [0, 0, 0, 0, 0, 1] };
  const TF = ['', 'pasuktas 90° pagal laikrodžio rodyklę', 'pasuktas 180°', 'pasuktas 90° prieš laikrodžio rodyklę', 'apverstas veidrodiškai (kairė ↔ dešinė)'];
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // transformacija t (0 — jokios, 1–3 — pasukimas k×90°, 4 — veidrodis) tinkle n×n
  function tf(r, c, t, n) { if (t === 4) return [r, n - 1 - c]; for (let i = 0; i < t; i++) [r, c] = [c, n - 1 - r]; return [r, c]; }
  function gen(L, task, rnd) {
    const G = P.G[L], K = P.K[L];
    let route;
    for (let tries = 0; !route; tries++) {
      const p = [[Math.floor(rnd() * G), Math.floor(rnd() * G)]], seen = new Set([p[0].join()]);
      while (p.length <= K) {
        const [r, c] = p[p.length - 1], prev = p[p.length - 2], nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < G && b < G && !seen.has(a + ',' + b));
        if (!nb.length) break;
        // posūkiai šiek tiek tikėtinesni nei tiesiai
        const w = nb.map(([a, b]) => prev && (a - r === r - prev[0] && b - c === c - prev[1]) ? 1 : 1.6), sum = w.reduce((x, y) => x + y);
        let x = rnd() * sum, i = 0; while (x > w[i]) x -= w[i++];
        p.push(nb[i]); seen.add(nb[i].join());
      }
      if (p.length === K + 1) route = p;
    }
    const blocks = shuf([...Array((G - 1) * (G - 1)).keys()], rnd).slice(0, P.lm[L]), types = shuf([...LM.keys()], rnd);
    const lms = blocks.map((b, i) => ({ r: Math.floor(b / (G - 1)), c: b % (G - 1), t: types[i % LM.length] }));
    return { G, route, lms, t: P.tf[L] ? 1 + Math.floor(rnd() * 4) : 0, ms: Math.round(P.ms[L] * (1 - 0.02 * task)), err: P.err[L] };
  }

  IQ.register({
    id: 'marsrutas', name: 'Maršrutas', cat: 'atmintis',
    desc: 'Stebėk, kaip miesto žemėlapyje nubrėžiamas kelias, ir pakartok jį sankryža po sankryžos.',
    skill: 'Kelio atmintis',
    rules: '<p>Miesto žemėlapyje (gatvių tinkle su orientyrais) žingsnis po žingsnio nubrėžiamas maršrutas nuo žalios pradžios sankryžos. Įsimink jį. Tada kelias dingsta, ir tu turi jį pakartoti: spausk <b>gretimą sankryžą</b>, į kurią reikia eiti toliau. Teisingas žingsnis nuspalvinamas žaliai; suklydus parodomas teisingas žingsnis ir tęsiama nuo jo.</p>' +
      '<p>Užduotį įveiki, jei klaidų ne daugiau nei leidžiama. Lygiai: 1 lygis — 5 žingsniai 5×5 tinkle, 8 orientyrai, 2 klaidos; 2 lygis — 7 žingsniai, 2 klaidos; 3 lygis — 9 žingsniai 6×6 tinkle, 1 klaida; 4 lygis — 11 žingsnių, 4 orientyrai; 5 lygis — 13 žingsnių 7×7 tinkle, 3 orientyrai; 6 lygis — 15 žingsnių, 2 orientyrai, o atkuriant žemėlapis <b>pasuktas arba apverstas</b> (orientuokis pagal orientyrus ir pradžios tašką). Kelias brėžiamas vis greičiau.</p>' +
      '<p>Klaviatūra: rodyklės — eiti į gretimą sankryžą, Enter — praleisti rodymą.</p>',
    unit: '%',
    icon: '<path d="M5 5h30v30H5zM5 20h30M20 5v30" opacity=".45"/><path d="M8 32V20h12V8h12" stroke-width="3"/><circle cx="8" cy="32" r="3" fill="currentColor"/>',
    brain: { r: ['hippo', 'parietal'], a: 'gv',
      about: 'Kelio įsiminimas remiasi erdvine atmintimi: hipokampas kuria vidinį „žemėlapį“, o momeninė skiltis seka kryptis ir posūkius savo kūno atžvilgiu. Kai žemėlapis pasuktas, tenka atsiminti kelią pagal orientyrus, o ne pagal „kairė–dešinė“, — panašiai kaip einant pažįstama gatve iš kitos pusės.',
      tip: 'Sakyk kelią žodžiais: „du į viršų, prie bokšto į dešinę, tris žemyn“. Susiek posūkius su orientyrais — jie lieka teisingi net pasukus žemėlapį.' },
    gen, tf,
    start(root, api) {
      const { h } = IQ;
      IQ.css('marsrutas', `
        .mr-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;width:min(100%,440px)}
        .mr-map{position:relative;width:min(100%,420px,calc(100vh - 230px));aspect-ratio:1;background:color-mix(in srgb,var(--good) 10%,var(--card));border-radius:14px;border:1px solid var(--line);touch-action:manipulation}
        .mr-map svg{position:absolute;inset:0;width:100%;height:100%}
        .mr-x{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:0;padding:0;background:transparent;display:grid;place-items:center}
        .mr-x::after{content:"";width:12px;height:12px;border-radius:50%;background:var(--card);border:2px solid var(--muted);box-sizing:border-box}
        .mr-x.nb::after{border-color:var(--brand);width:16px;height:16px}
        .mr-x.cur::after{background:var(--brand);border-color:var(--brand);width:20px;height:20px}
        .mr-x.start::after{background:var(--good);border-color:var(--good);width:20px;height:20px}
        .mr-x.bad::after{background:var(--bad);border-color:var(--bad)}
        .mr-msg{min-height:1.4em;margin:0;text-align:center;font-weight:600}`);
      const L = api.level, T = gen(L, api.task, Math.random), G = T.G, K = T.route.length - 1;
      const NS = 'http://www.w3.org/2000/svg', pos = i => (i + 0.5) * 100 / G;
      const map = h('div', { class: 'mr-map' }), msg = h('p', { class: 'mr-msg' });
      const skipB = h('button', { class: 'btn alt mr-skip', onclick: () => recall() }, 'Jau įsiminiau');
      const wrap = h('div', { class: 'mr-wrap' }, map, msg, skipB);
      let phase = 'intro', t = 0, cur = 0, errs = 0, lock = false, shown = 0;
      const D = (r, c) => tf(r, c, t, G); // tikros koordinatės → ekrano
      let svg, routeG, btns = [];
      function draw() {
        map.innerHTML = '';
        svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('aria-hidden', 'true');
        let s = '';
        for (let i = 0; i < G; i++) s += `<path d="M${pos(i)} ${pos(0)}V${pos(G - 1)}M${pos(0)} ${pos(i)}H${pos(G - 1)}" style="stroke:color-mix(in srgb,var(--muted) 45%,transparent)" stroke-width="${18 / G}" stroke-linecap="round"/>`;
        T.lms.forEach(m => { const [r, c] = tf(m.r, m.c, t, G - 1); const x = (c + 1) * 100 / G, y = (r + 1) * 100 / G, k = 4.2 / G;
          s += `<g transform="translate(${x} ${y}) scale(${k})" aria-label="${LM[m.t][0]}">${LM[m.t][1]}</g>`; });
        svg.innerHTML = s + '<g class="mr-route" fill="none" stroke-linecap="round" stroke-linejoin="round"></g>';
        routeG = svg.querySelector('.mr-route'); map.append(svg);
        btns = [];
        for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) {
          const b = h('button', { class: 'mr-x', 'data-i': r * G + c, 'aria-label': `Sankryža ${r + 1}, ${c + 1}`, style: { left: pos(c) + '%', top: pos(r) + '%' }, onclick: () => tap(r, c) });
          btns.push(b); map.append(b);
        }
      }
      const seg = (a, b, col, w) => { const [r1, c1] = D(...a), [r2, c2] = D(...b);
        routeG.insertAdjacentHTML('beforeend', `<path d="M${pos(c1)} ${pos(r1)}L${pos(c2)} ${pos(r2)}" style="stroke:${col}" stroke-width="${w || 22 / G}"/>`); };
      const mark = () => { btns.forEach(b => { b.classList.remove('cur', 'nb', 'start'); });
        const [sr, sc] = D(...T.route[0]); btns[sr * G + sc].classList.add('start');
        if (phase === 'recall') { const [r, c] = D(...T.route[cur]); btns[r * G + c].classList.add('cur');
          [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([a, b]) => { if (a >= 0 && b >= 0 && a < G && b < G) btns[a * G + b].classList.add('nb'); }); } };
      function show() {
        phase = 'show'; t = 0; draw(); mark(); shown = 0;
        msg.textContent = 'Įsimink kelią…';
        api.status(`Žingsnių: ${K} · Leidžiama klaidų: ${T.err}`);
        const tick = () => { if (phase !== 'show') return; if (shown >= K) { api.after(700, recall); return; }
          seg(T.route[shown], T.route[shown + 1], 'var(--accent)'); shown++; api.after(T.ms, tick); };
        api.after(600, tick);
      }
      function recall() {
        if (phase !== 'show') return;
        phase = 'recall'; skipB.remove(); t = T.t; cur = 0; draw(); mark();
        msg.textContent = t ? `Žemėlapis ${TF[t]}! Kartok kelią.` : 'Kartok kelią: spausk kitą sankryžą.';
        if (t) api.toast('Žemėlapis ' + TF[t], 2600);
        stat();
      }
      const stat = () => api.status(`Žingsnis ${cur}/${K} · Klaidos: ${errs}/${T.err}`);
      function tap(dr, dc) {
        if (phase !== 'recall' || lock) return;
        const [r, c] = D(...T.route[cur]);
        if (Math.abs(dr - r) + Math.abs(dc - c) !== 1) { msg.textContent = 'Spausk gretimą sankryžą (pažymėta mėlynu apskritimu).'; return; }
        const nx = T.route[cur + 1], [nr, nc] = D(...nx);
        if (dr === nr && dc === nc) { seg(T.route[cur], nx, 'var(--good)'); cur++; msg.textContent = cur < K ? 'Teisingai!' : 'Kelias baigtas!'; }
        else {
          errs++; const b = btns[dr * G + dc]; b.classList.add('bad'); api.after(700, () => b.classList.remove('bad'));
          seg(T.route[cur], nx, 'var(--accent2)'); cur++;
          msg.textContent = errs > T.err ? 'Per daug klaidų.' : `Klaida (${errs}/${T.err}). Geltonai — teisingas žingsnis, tęsk nuo jo.`;
        }
        mark(); stat();
        if (errs > T.err || cur >= K) {
          phase = 'done';
          for (let i = cur; i < K; i++) seg(T.route[i], T.route[i + 1], 'color-mix(in srgb,var(--accent) 60%,transparent)');
          const pct = Math.round(100 * (cur - errs) / K), txt = `Teisingų žingsnių: ${cur - errs} iš ${K}, klaidų: ${errs} (leidžiama ${T.err}).`;
          errs <= T.err ? api.win(txt, pct) : api.lose(txt, pct);
        }
      }
      api.key(e => {
        if (phase === 'show' && e.key === 'Enter') { e.preventDefault(); recall(); return; }
        const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
        if (phase === 'recall' && d) { e.preventDefault(); const [r, c] = D(...T.route[cur]); if (r + d[0] >= 0 && c + d[1] >= 0 && r + d[0] < G && c + d[1] < G) tap(r + d[0], c + d[1]); }
      });
      root._t = {
        area: '.mr-wrap',
        skip: () => recall(),
        good: () => { if (phase !== 'recall') return []; const [r, c] = D(...T.route[cur + 1]); return [`.mr-x[data-i="${r * G + c}"]`]; },
        bad: () => { if (phase !== 'recall') return []; const [r, c] = D(...T.route[cur]), [nr, nc] = D(...T.route[cur + 1]);
          const w = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].find(([a, b]) => a >= 0 && b >= 0 && a < G && b < G && !(a === nr && b === nc));
          return [`.mr-x[data-i="${w[0] * G + w[1]}"]`]; }
      };
      const go = h('button', { class: 'btn', onclick: () => { intro.remove(); root.append(wrap); show(); } }, 'Pradėti');
      const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
        h('p', null, `Bus parodytas ${K} žingsnių kelias. Įsimink jį ir pakartok.${T.t ? ' Atkuriant žemėlapis bus pasuktas arba apverstas.' : ''}`),
        h('p', null, h('b', null, `Tikslas: suklysti ne daugiau kaip ${T.err} ${T.err === 1 ? 'kartą' : 'kartus'}.`)), go);
      root.append(intro);
      api.status(`Žingsnių: ${K} · Leidžiama klaidų: ${T.err}`);
    }
  });
})();
