/* Veidai ir vardai — susiek nupieštus (sugeneruotus, ne tikrų žmonių) veidus su vardais ir profesijomis. */
(function () {
  const NAMES = {
    m: ['Jonas', 'Tomas', 'Mantas', 'Lukas', 'Paulius', 'Darius', 'Andrius', 'Marius', 'Rokas', 'Matas', 'Domas', 'Karolis', 'Vytautas', 'Saulius', 'Giedrius', 'Linas', 'Arnas', 'Justas', 'Ignas', 'Povilas', 'Kęstutis', 'Rimas', 'Algirdas', 'Edvinas'],
    f: ['Rūta', 'Eglė', 'Ieva', 'Greta', 'Austėja', 'Gabija', 'Lina', 'Asta', 'Jurgita', 'Rasa', 'Indrė', 'Milda', 'Agnė', 'Kotryna', 'Ugnė', 'Vaida', 'Dalia', 'Neringa', 'Aistė', 'Simona', 'Laura', 'Gintarė', 'Jolanta', 'Monika']
  };
  const PROF = [['gydytojas', 'gydytoja'], ['mokytojas', 'mokytoja'], ['virėjas', 'virėja'], ['vairuotojas', 'vairuotoja'], ['pardavėjas', 'pardavėja'],
    ['programuotojas', 'programuotoja'], ['dailininkas', 'dailininkė'], ['kirpėjas', 'kirpėja'], ['ūkininkas', 'ūkininkė'], ['bibliotekininkas', 'bibliotekininkė'],
    ['statybininkas', 'statybininkė'], ['muzikantas', 'muzikantė'], ['paštininkas', 'paštininkė'], ['siuvėjas', 'siuvėja'], ['fotografas', 'fotografė'],
    ['inžinierius', 'inžinierė'], ['slaugytojas', 'slaugytoja'], ['kepėjas', 'kepėja'], ['sodininkas', 'sodininkė'], ['vertėjas', 'vertėja']];
  const SKIN = ['#f6d7c3', '#eebd98', '#d9a077', '#b77a52', '#8a5a3c'];
  const HAIR = ['#2a1d17', '#5a3825', '#93582f', '#d4ad6a', '#a8a8ad', '#a5442a'];
  const SHIRT = ['#3f6fd8', '#e0603f', '#2f9e74', '#8c5bd6', '#d9a521', '#d04f86', '#4b5563'];
  const STY = { m: ['short', 'buzz', 'side', 'curly', 'bald'], f: ['long', 'bob', 'bun', 'pony', 'curlyf'] };
  const KEYS = ['skin', 'hc', 'hs', 'gl', 'fx', 'sh', 'shirt'];
  const N = { skin: SKIN.length, hc: HAIR.length, hs: 5, gl: 3, fx: 3, sh: 3, shirt: SHIRT.length };
  // lygių lentelė
  const P = { n: [3, 4, 5, 6, 7, 8], per: [3.6, 3.2, 3, 3.6, 3.3, 3], opts: [3, 4, 4, 4, 5, 5], prof: [0, 0, 0, 1, 1, 1], lures: [0, 0, 0, 0, 2, 3], minD: [3, 3, 3, 3, 2, 2], cluster: [0, 0, 2, 2, 3, 3] };
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dist = (a, b) => a.g !== b.g ? 9 : KEYS.filter(k => a[k] !== b[k]).length;
  function randLook(r, base) {
    const g = base ? base.g : (r() < .5 ? 'm' : 'f'), R = k => Math.floor(r() * N[k]);
    const o = { g, skin: R('skin'), hc: R('hc'), hs: R('hs'), gl: r() < .55 ? 0 : 1 + Math.floor(r() * 2), fx: r() < .45 ? 0 : 1 + Math.floor(r() * 2), sh: R('sh'), shirt: R('shirt') };
    if (base) { o.skin = base.skin; o.hc = base.hc; }
    return o;
  }
  function gen(L, task, r) {
    const n = P.n[L], people = [];
    const C = P.cluster[L]; let base = null; // C > 0: grupės po C žmonių su ta pačia lytimi, oda ir plaukų spalva
    for (let tries = 0; people.length < n && tries < 5000; tries++) {
      const first = !C || people.length % C === 0;
      const f = randLook(r, first ? null : base);
      if (people.some(p => dist(p, f) < P.minD[L])) continue;
      if (first) base = f;
      people.push(f);
    }
    const usedN = { m: shuf(NAMES.m.slice(), r), f: shuf(NAMES.f.slice(), r) }, profs = shuf([...PROF.keys()], r);
    people.forEach((p, i) => { p.name = usedN[p.g][i]; p.prof = profs[i]; });
    const others = (p, key, pool) => { // klaidingi variantai: pirma kitų matytų tos pačios lyties žmonių, tada iš sąrašo
      const seen = shuf(people.filter(q => q !== p && q.g === (p.g)).map(q => key === 'name' ? q.name : PROF[q.prof][q.g === 'm' ? 0 : 1]), r);
      return [...new Set(seen.concat(shuf(pool.slice(), r)))];
    };
    const trials = [], k = P.opts[L], NOT = 'Nematytas';
    people.forEach(p => {
      const nm = others(p, 'name', NAMES[p.g]).filter(x => x !== p.name).slice(0, k - 1);
      trials.push({ p, kind: 'name', ans: p.name, opts: shuf([p.name, ...nm], r).concat(P.lures[L] ? [NOT] : []) });
      if (P.prof[L]) { const pr = PROF[p.prof][p.g === 'm' ? 0 : 1], pool = PROF.map(x => x[p.g === 'm' ? 0 : 1]);
        trials.push({ p, kind: 'prof', ans: pr, opts: shuf([pr, ...others(p, 'prof', pool).filter(x => x !== pr).slice(0, k - 1)], r) }); }
    });
    for (let i = 0; i < P.lures[L]; i++) { // naujas veidas, panašus į matytą (skiriasi 2 ryškiais bruožais)
      const src = people[Math.floor(r() * n)];
      let f = null;
      for (let t = 0; t < 500 && !f; t++) {
        const c = Object.assign({}, src); delete c.name; delete c.prof;
        shuf(['hs', 'gl', 'fx', 'shirt', 'hc'], r).slice(0, 2).forEach(key => { c[key] = (c[key] + 1 + Math.floor(r() * (N[key] - 1))) % N[key]; });
        if (people.every(p => dist(p, c) >= 2) && trials.every(t => !t.lure || dist(t.p, c) >= 2)) f = c;
      }
      const nm = shuf([src.name, ...others(src, 'name', NAMES[src.g]).filter(x => x !== src.name)].slice(0, k), r);
      trials.push({ p: f, lure: true, kind: 'name', ans: NOT, opts: nm.concat(NOT) });
    }
    // klausimų tvarka: vardų klausimai sumaišyti, profesijos klausimas — iškart po to paties žmogaus vardo
    const groups = shuf(people.map(p => trials.filter(t => t.p === p)).concat(trials.filter(t => t.lure).map(t => [t])), r);
    return { people: shuf(people.slice(), r), trials: groups.flat(), per: Math.round(P.per[L] * (1 - 0.02 * task) * 100) / 100, NOT };
  }
  function face(p) {
    const R = [25, 23, 21][p.sh], Ry = [27, 29, 31][p.sh], skin = SKIN[p.skin], hair = HAIR[p.hc], out = [], top = 56 - Ry;
    const cap = (fy, cx = 50) => `<path d="M${50 - R - 2} 60C${50 - R - 3} ${top - 12} ${50 + R + 3} ${top - 12} ${50 + R + 2} 60L${50 + R - 2} 47Q${cx} ${fy} ${50 - R + 2} 47Z" fill="${hair}"/>`;
    const hs = STY[p.g][p.hs];
    if (hs === 'long') out.push(`<path d="M${50 - R - 4} 50C${50 - R - 6} 95 ${50 - R + 2} 104 50 104S${50 + R + 6} 95 ${50 + R + 4} 50Z" fill="${hair}"/>`);
    if (hs === 'bob') out.push(`<path d="M${50 - R - 5} 50L${50 - R - 4} 78Q50 84 ${50 + R + 4} 78L${50 + R + 5} 50Z" fill="${hair}"/>`);
    if (hs === 'pony') out.push(`<ellipse cx="${50 + R + 4}" cy="72" rx="6" ry="17" fill="${hair}"/>`);
    if (hs === 'curlyf') for (let i = 0; i < 7; i++) out.push(`<circle cx="${50 + (i - 3) * 10}" cy="${74 - Math.abs(i - 3) * 9}" r="9" fill="${hair}"/>`);
    if (hs === 'bun') out.push(`<circle cx="50" cy="${top - 4}" r="9" fill="${hair}"/>`);
    out.push(`<path d="M10 120C14 102 32 95 50 95S86 102 90 120Z" fill="${SHIRT[p.shirt]}"/><rect x="43" y="76" width="14" height="22" rx="5" fill="${skin}"/>`);
    out.push(`<ellipse cx="${50 - R}" cy="58" rx="4" ry="6" fill="${skin}"/><ellipse cx="${50 + R}" cy="58" rx="4" ry="6" fill="${skin}"/><ellipse cx="50" cy="56" rx="${R}" ry="${Ry}" fill="${skin}"/>`);
    out.push(`<circle cx="41" cy="55" r="2.6" fill="#2a1d17"/><circle cx="59" cy="55" r="2.6" fill="#2a1d17"/><path d="M36 48q5-3 10 0M54 48q5-3 10 0" stroke="${hs === 'bald' ? HAIR[0] : hair}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
    out.push(`<path d="M50 56q-3 6-1 8h3" stroke="#00000055" stroke-width="1.4" fill="none"/><path d="M43 69q7 5 14 0" stroke="#9a3b3b" stroke-width="2" fill="none" stroke-linecap="round"/>`);
    if (hs === 'short' || hs === 'long' || hs === 'bob' || hs === 'pony' || hs === 'bun') out.push(cap(hs === 'short' ? 36 : 40));
    if (hs === 'buzz') out.push(`<g opacity=".6">${cap(32)}</g>`);
    if (hs === 'side') out.push(cap(46, 38));
    if (hs === 'curly' || hs === 'curlyf') { out.push(cap(34)); for (let i = 0; i < 6; i++) out.push(`<circle cx="${50 + (i - 2.5) * 8.5}" cy="${top + 1 + Math.abs(i - 2.5) * 2.5}" r="6.5" fill="${hair}"/>`); }
    if (hs === 'bald') out.push(`<path d="M${50 - R} 60q-1-12 4-16l2 12zM${50 + R} 60q1-12-4-16l-2 12z" fill="${hair}"/>`);
    if (p.g === 'm' && p.fx === 2) out.push(`<path d="M${50 - R + 1} 58Q${50 - R + 3} ${56 + Ry + 8} 50 ${56 + Ry + 6}Q${50 + R - 3} ${56 + Ry + 8} ${50 + R - 1} 58L${50 + R - 6} 62Q${50 + R - 8} 76 50 76Q${50 - R + 8} 76 ${50 - R + 6} 62Z" fill="${hair}"/>`);
    if (p.g === 'm' && p.fx >= 1) out.push(`<path d="M41 66q9-5 18 0q-9 0-18 0z" stroke="${hair}" stroke-width="3" fill="${hair}" stroke-linejoin="round"/>`);
    if (p.g === 'f' && p.fx) out.push(`<circle cx="${50 - R}" cy="66" r="2.6" fill="${p.fx === 1 ? '#e3b23c' : '#d04f86'}"/><circle cx="${50 + R}" cy="66" r="2.6" fill="${p.fx === 1 ? '#e3b23c' : '#d04f86'}"/>`);
    if (p.gl === 1) out.push('<g fill="none" stroke="#1d1d24" stroke-width="1.8"><circle cx="41" cy="55" r="6.5"/><circle cx="59" cy="55" r="6.5"/><path d="M47.5 55h5"/></g>');
    if (p.gl === 2) out.push('<g fill="none" stroke="#1d1d24" stroke-width="2"><rect x="33" y="50" width="15" height="10" rx="1.5"/><rect x="52" y="50" width="15" height="10" rx="1.5"/><path d="M48 54h4"/></g>');
    return `<svg viewBox="0 0 100 120" aria-hidden="true">${out.join('')}</svg>`;
  }

  IQ.register({
    id: 'veidai', name: 'Veidai ir vardai', cat: 'atmintis',
    desc: 'Susipažink su nupieštais žmonėmis, tada atpažink juos ir prisimink vardus bei profesijas.',
    skill: 'Asociatyvi atmintis',
    rules: '<p>Vienas po kito parodomi nupiešti žmonės (sugeneruoti, ne tikri) su vardais, o nuo 4 lygio — ir profesijomis. Paskui rodomi tie patys veidai kita tvarka: pasirink teisingą vardą, o po jo — profesiją. Nuo 5 lygio tarp jų įmaišomi <b>nauji, labai panašūs veidai</b> (skiriasi dviem bruožais, pvz., šukuosena ir akiniais) — jiems rinkis „Nematytas“.</p>' +
      '<p>Užduotį įveiki atsakęs teisingai bent į 75 % klausimų. Lygiai: 1 lygis — 3 žmonės, 3 variantai; 2 lygis — 4 žmonės; 3 lygis — 5 žmonės, kai kurie panašūs (tos pačios odos ir plaukų spalvos); 4 lygis — 6 žmonės su profesijomis; 5 lygis — 7 žmonės ir 2 nauji panašūs veidai; 6 lygis — 8 žmonės, 3 nauji veidai ir 5 variantai. Paskesnėse užduotyse kiekvienas veidas rodomas trumpiau. Mygtukas „Toliau“ leidžia pereiti prie kito veido anksčiau.</p>' +
      '<p>Klaviatūra: skaičiai 1–6 pasirenka atsakymą, Enter — „Toliau“.</p>',
    unit: '%',
    icon: '<circle cx="20" cy="16" r="9"/><path d="M6 36c2-8 8-11 14-11s12 3 14 11"/><circle cx="17" cy="15" r="1" fill="currentColor"/><circle cx="23" cy="15" r="1" fill="currentColor"/>',
    brain: { r: ['hippo', 'temporal'], a: 'glr',
      about: 'Vardo ir veido susiejimas — vienas sunkiausių kasdienės atminties uždavinių: veidą atpažįstame greitai, o vardas „neateina“. Veidus apdoroja smilkininės skilties apačioje esanti veidų sritis, o naujas sąsajas tarp veido, vardo ir kitos informacijos įrašo hipokampas. Panašūs nauji veidai tikrina, ar įsiminei tikslius bruožus, o ne bendrą įspūdį.',
      tip: 'Ieškok ryškaus bruožo ir susiek jį su vardu ar profesija: „Rūta — su apvaliais akiniais, kaip bibliotekininkė“. Garsiai mintyse pakartok vardą, kol veidas dar matomas.' },
    gen, face, dist,
    start(root, api) {
      const { h } = IQ;
      IQ.css('veidai', `
        .vd-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;width:min(100%,440px)}
        .vd-face{width:min(52vw,190px,calc(100vh - 430px));min-width:120px;aspect-ratio:100/120;background:var(--card2);border-radius:16px;overflow:hidden}
        .vd-face svg{width:100%;height:100%;display:block}
        .vd-name{font-size:26px;font-weight:800;text-align:center;line-height:1.15;min-height:1.2em}
        .vd-prof{font-size:18px;color:var(--muted);text-align:center;min-height:1.3em}
        .vd-q{font-weight:600;text-align:center;min-height:1.4em;margin:0}
        .vd-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;touch-action:manipulation}
        .vd-opts .btn{min-height:46px;font-size:16px;padding:6px 8px}
        .vd-opts .btn.ok{background:var(--good);color:#fff}.vd-opts .btn.no{background:var(--bad);color:#fff}
        .vd-dots{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}
        .vd-dots i{width:9px;height:9px;border-radius:50%;background:var(--line)}.vd-dots i.on{background:var(--brand)}
        .vd-dots i.g{background:var(--good)}.vd-dots i.b{background:var(--bad)}`);
      const L = api.level, T = gen(L, api.task, Math.random), total = T.trials.length, need = Math.ceil(total * 0.75);
      const fbox = h('div', { class: 'vd-face' }), nm = h('div', { class: 'vd-name' }), pr = h('div', { class: 'vd-prof' });
      const q = h('p', { class: 'vd-q' }), opts = h('div', { class: 'vd-opts' }), dots = h('div', { class: 'vd-dots' });
      const nextB = h('button', { class: 'btn alt vd-next', onclick: () => phase === 'study' && show(si + 1) }, 'Toliau');
      const wrap = h('div', { class: 'vd-wrap' }, dots, fbox, nm, pr, q, opts, nextB);
      let phase = 'intro', si = -1, ti = -1, right = 0, lock = false, tm = 0;
      const marks = [];
      function show(i) {
        if (phase !== 'study') return;
        clearTimeout(tm); si = i;
        if (i >= T.people.length) return test();
        const p = T.people[i];
        dots.innerHTML = T.people.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('');
        fbox.innerHTML = face(p); nm.textContent = p.name; pr.textContent = P.prof[L] ? PROF[p.prof][p.g === 'm' ? 0 : 1] : '';
        api.status(`Susipažinimas: ${i + 1}/${T.people.length}`);
        tm = api.after(T.per * 1000, () => show(i + 1));
      }
      function test() {
        phase = 'test'; nextB.remove(); nm.remove(); pr.remove(); ask(0);
      }
      function ask(i) {
        ti = i; lock = false;
        if (i >= total) return done();
        const t = T.trials[i];
        dots.innerHTML = T.trials.map((_, k) => `<i class="${marks[k] == null ? (k === i ? 'on' : '') : marks[k] ? 'g' : 'b'}"></i>`).join('');
        fbox.innerHTML = face(t.p);
        q.textContent = t.kind === 'name' ? 'Koks šio žmogaus vardas?' : 'Kokia jo profesija?';
        if (t.kind === 'prof') q.textContent = t.p.g === 'm' ? 'Kokia jo profesija?' : 'Kokia jos profesija?';
        opts.innerHTML = '';
        t.opts.forEach((o, k) => opts.append(h('button', { class: 'btn alt', 'data-k': k, onclick: () => answer(k) }, o)));
        api.status(`Klausimas ${i + 1}/${total} · Teisingai: ${right} · Tikslas: ${need}`);
      }
      function answer(k) {
        if (phase !== 'test' || lock) return;
        lock = true;
        const t = T.trials[ti], good = t.opts[k] === t.ans, bs = opts.querySelectorAll('.btn');
        marks[ti] = good; if (good) right++;
        bs[k].classList.add(good ? 'ok' : 'no');
        if (!good) bs[t.opts.indexOf(t.ans)].classList.add('ok');
        // jei neatpažino vardo, profesijos klausimas vis tiek užduodamas (vertinamas atskirai)
        api.after(good ? 450 : 1100, () => ask(ti + 1));
      }
      function done() {
        phase = 'done';
        const pct = Math.round(100 * right / total), txt = `Teisingai ${right} iš ${total} (tikslas ${need}).`;
        right >= need ? api.win(txt, pct) : api.lose(txt, pct);
      }
      api.key(e => {
        if (phase === 'study' && e.key === 'Enter') { e.preventDefault(); show(si + 1); }
        if (phase === 'test' && /^[1-6]$/.test(e.key) && +e.key <= T.trials[ti].opts.length) answer(+e.key - 1);
      });
      root._t = {
        area: '.vd-wrap',
        skip: () => { if (phase === 'study') show(T.people.length); },
        good: () => phase === 'test' && !lock ? [`.vd-opts [data-k="${T.trials[ti].opts.indexOf(T.trials[ti].ans)}"]`] : [],
        bad: () => phase === 'test' && !lock ? [`.vd-opts [data-k="${(T.trials[ti].opts.indexOf(T.trials[ti].ans) + 1) % T.trials[ti].opts.length}"]`] : []
      };
      const go = h('button', { class: 'btn', onclick: () => { intro.remove(); root.append(wrap); phase = 'study'; show(0); } }, 'Pradėti');
      const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
        h('p', null, `Susipažinsi su ${T.people.length} žmonėmis (kiekvienas rodomas ${String(T.per).replace('.', ',')} s). Įsimink jų vardus${P.prof[L] ? ' ir profesijas' : ''}.${P.lures[L] ? ' Teste bus ir naujų, panašių veidų — jiems rinkis „Nematytas“.' : ''}`),
        h('p', null, h('b', null, `Tikslas: teisingai atsakyti bent į ${need} iš ${total} klausimų.`)), go);
      root.append(intro);
      api.status(`Žmonių: ${T.people.length} · Tikslas: ${need}/${total}`);
    }
  });
})();
