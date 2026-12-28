/* Poros su trukdžiais — išmok žodžių poras A–B, tada poras su tais pačiais pirmaisiais žodžiais A–C ir prisimink abu sąrašus. */
(function () {
  const CAT = [
    ['obuolys', 'kriaušė', 'slyva', 'vyšnia', 'citrina', 'bananas', 'apelsinas', 'persikas'],
    ['katė', 'šuo', 'arklys', 'karvė', 'ožka', 'lapė', 'vilkas', 'kiškis', 'meška', 'ežys'],
    ['stalas', 'kėdė', 'lova', 'spinta', 'lempa', 'veidrodis', 'sofa', 'lentyna'],
    ['plaktukas', 'kirvis', 'pjūklas', 'replės', 'kastuvas', 'grėblys', 'atsuktuvas', 'vinis'],
    ['traukinys', 'laivas', 'dviratis', 'autobusas', 'lėktuvas', 'valtis', 'tramvajus', 'motociklas'],
    ['medis', 'upė', 'kalnas', 'ežeras', 'debesis', 'akmuo', 'miškas', 'pieva'],
    ['kepurė', 'batas', 'paltas', 'šalikas', 'pirštinė', 'suknelė', 'megztinis', 'kojinė'],
    ['būgnas', 'smuikas', 'gitara', 'fleita', 'varpas', 'trimitas', 'arfa', 'akordeonas'],
    ['duona', 'sūris', 'sriuba', 'pyragas', 'medus', 'sviestas', 'kiaušinis', 'košė'],
    ['bažnyčia', 'mokykla', 'tiltas', 'bokštas', 'pilis', 'malūnas', 'tvartas', 'parduotuvė'],
    ['puodas', 'šaukštas', 'peilis', 'lėkštė', 'puodelis', 'keptuvė', 'šakutė', 'ąsotis'],
    ['gandras', 'varna', 'gegutė', 'pelėda', 'žvirblis', 'gulbė', 'antis', 'genys']
  ];
  const catOf = {}; CAT.forEach((c, i) => c.forEach(w => { catOf[w] = i; }));
  // lygių lentelė: porų skaičius, kiek 2 sąrašo užuominų kartojasi, 2 sąrašo klausimų, variantų, laikas porai (s), C iš tos pačios grupės kaip B, trukdis prieš testą
  const P = { n: [4, 5, 6, 6, 7, 8], rep: [0, 2, 3, 6, 7, 8], q2: [2, 2, 3, 3, 4, 4], k: [4, 4, 4, 5, 5, 6], per: [3, 2.7, 2.5, 2.5, 2.3, 2.1], same: [0, 0, 0, 0, .5, 1], delay: [0, 0, 0, 0, 6, 8] };
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function gen(L, task, r) { for (;;) { const T = attempt(L, task, r); if (T) return T; } }
  function attempt(L, task, r) {
    const n = P.n[L], used = new Set(), pick = (filter) => { const c = shuf(Object.keys(catOf).filter(w => !used.has(w) && filter(w)), r)[0]; used.add(c); return c; };
    const l1 = [];
    for (let i = 0; i < n; i++) { const a = pick(() => true); const b = pick(w => catOf[w] !== catOf[a]); l1.push([a, b]); }
    const repIdx = shuf([...Array(n).keys()], r).slice(0, P.rep[L]), l2 = [];
    repIdx.forEach(i => { const [a, b] = l1[i], same = r() < P.same[L]; l2.push([a, pick(w => catOf[w] !== catOf[a] && (same ? catOf[w] === catOf[b] && w !== b : true))]); });
    while (l2.length < n) { const a = pick(() => true); l2.push([a, pick(w => catOf[w] !== catOf[a])]); }
    if (l1.concat(l2).flat().some(w => !w)) return null; // pritrūko tinkamų žodžių — bandome iš naujo
    shuf(l2, r);
    const k = P.k[L], all = l1.concat(l2).map(p => p[1]);
    const q = (list, a, ans) => {
      const other = (list === 1 ? l2 : l1).find(p => p[0] === a), lure = other ? [other[1]] : [];
      const sameCat = L >= 4 ? shuf(Object.keys(catOf).filter(w => catOf[w] === catOf[ans] && w !== ans && !used.has(w)), r).slice(0, 1) : [];
      const rest = shuf(all.filter(w => w !== ans && !lure.includes(w)), r);
      const wrong = [...new Set(lure.concat(sameCat, rest))].filter(w => w !== ans).slice(0, k - 1);
      return { list, a, ans, lure: lure[0] || null, opts: shuf([ans, ...wrong], r) };
    };
    const q2src = shuf(l2.slice(), r).sort((x, y) => (l1.some(p => p[0] === y[0]) ? 1 : 0) - (l1.some(p => p[0] === x[0]) ? 1 : 0)).slice(0, P.q2[L]);
    const qs = shuf(l1.map(([a, b]) => q(1, a, b)).concat(q2src.map(([a, c]) => q(2, a, c))), r);
    const delay = Array.from({ length: P.delay[L] }, () => { const a = 12 + Math.floor(r() * 78), b = 3 + Math.floor(r() * 7), s = a + b;
      return { q: `${a} + ${b} = ?`, ans: String(s), opts: shuf([s, s + 1 + Math.floor(r() * 2), s - 1 - Math.floor(r() * 2)].map(String), r) }; });
    return { l1, l2, qs, delay, per: Math.round(P.per[L] * (1 - 0.02 * task) * 100) / 100, need: Math.ceil(qs.length * 0.75) };
  }

  IQ.register({
    id: 'trukdziai', name: 'Poros su trukdžiais', cat: 'atmintis',
    desc: 'Išmok dvi žodžių porų eiles su tais pačiais pirmaisiais žodžiais ir nesupainiok, kas su kuo buvo.',
    skill: 'Atsparumas trukdžiams',
    rules: '<p>Pirmiausia parodomas <b style="color:var(--p2l)">1 sąrašas</b> — žodžių poros (pvz., KATĖ — obuolys). Tada <b style="color:var(--p1)">2 sąrašas</b>, kuriame dalis pirmųjų žodžių kartojasi, bet su <b>kitais</b> antraisiais žodžiais (KATĖ — laivas). Paskui klausiama: „1 sąrašas: KATĖ — ?“ arba „2 sąrašas: KATĖ — ?“. Pasirink žodį, kuris buvo poroje <b>būtent tame sąraše</b>.</p>' +
      '<p>Užduotį įveiki atsakęs teisingai bent į 75 % klausimų. Lygiai: 1 lygis — 4 poros, 2 sąrašo žodžiai nesikartoja (silpnas trukdis); 2 lygis — 5 poros, kartojasi 2; 3 lygis — 6 poros, kartojasi 3; 4 lygis — kartojasi visi (stiprus trukdis), 5 variantai; 5 lygis — 7 poros, dalis antrųjų žodžių iš tos pačios grupės (obuolys — kriaušė), o prieš klausimus — 6 sudėties pavyzdžiai; 6 lygis — 8 poros, visi antrieji žodžiai panašūs, 8 pavyzdžiai ir 6 variantai. Poros rodomos vis trumpiau.</p>' +
      '<p>Klaviatūra: 1–6 pasirenka atsakymą, Enter — kita pora.</p>',
    unit: '%',
    icon: '<path d="M5 12h12M23 12h12M5 28h12M23 28h12"/><path d="M17 12l6 16M17 28l6-16" stroke-dasharray="3 3"/>',
    brain: { r: ['hippo', 'pfc'], a: 'glr',
      about: 'Kai tas pats ženklas susiejamas su nauja informacija, senoji sąsaja ima trukdyti naujajai ir atvirkščiai (proaktyvusis ir retroaktyvusis trukdis). Poras įrašo hipokampas, o kaktinė skiltis padeda atskirti, kuri sąsaja priklauso kuriam kontekstui, ir nuslopinti netinkamą. Todėl žaidime svarbu ne tik įsiminti, bet ir „pažymėti“ prisiminimą sąrašo kontekstu.',
      tip: 'Kurk vaizdą, kuriame matyti sąrašo spalva: 1 sąrašo poras įsivaizduok mėlynoje šviesoje, 2 sąrašo — raudonoje. Kartojantis žodžiui, sujunk abu vaizdus į istoriją: „katė pirma valgė obuolį, paskui įlipo į laivą“.' },
    gen, CAT,
    start(root, api) {
      const { h } = IQ;
      IQ.css('trukdziai', `
        .tr-wrap{display:flex;flex-direction:column;align-items:center;gap:12px;width:min(100%,460px)}
        .tr-card{width:100%;border-radius:16px;padding:16px 10px;text-align:center;background:var(--card);border:3px solid var(--c,var(--line));box-sizing:border-box}
        .tr-lab{display:inline-block;font-size:14px;font-weight:700;color:#fff;background:var(--c,var(--muted));border-radius:999px;padding:3px 12px;margin-bottom:8px}
        .tr-pair{font-size:clamp(22px,7vw,32px);font-weight:800;line-height:1.25;overflow-wrap:anywhere}
        .tr-pair span{color:var(--muted);font-weight:400}
        .tr-l1{--c:var(--p2l)}.tr-l2{--c:var(--p1)}
        .tr-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;touch-action:manipulation}
        .tr-opts .btn{min-height:48px;font-size:16px;padding:6px}
        .tr-opts .btn.ok{background:var(--good);color:#fff}.tr-opts .btn.no{background:var(--bad);color:#fff}
        .tr-dots{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;min-height:9px}
        .tr-dots i{width:9px;height:9px;border-radius:50%;background:var(--line)}.tr-dots i.on{background:var(--brand)}.tr-dots i.g{background:var(--good)}.tr-dots i.b{background:var(--bad)}
        .tr-note{color:var(--muted);font-size:14px;text-align:center;margin:0;min-height:1.3em}`);
      const L = api.level, T = gen(L, api.task, Math.random), total = T.qs.length;
      const dots = h('div', { class: 'tr-dots' }), card = h('div', { class: 'tr-card' }), opts = h('div', { class: 'tr-opts' }), note = h('p', { class: 'tr-note' });
      const nextB = h('button', { class: 'btn alt tr-next', onclick: () => step() }, 'Toliau');
      const wrap = h('div', { class: 'tr-wrap' }, dots, card, note, opts, nextB);
      const seq = [{ div: 1 }, ...T.l1.map(p => ({ list: 1, p })), { div: 2 }, ...T.l2.map(p => ({ list: 2, p }))];
      let phase = 'intro', si = -1, tm = 0, list = [], qi = 0, right = 0, lock = false;
      const marks = [];
      const lab = l => h('div', { class: 'tr-lab' }, l + ' sąrašas');
      function step() {
        if (phase !== 'study') return;
        clearTimeout(tm); si++;
        if (si >= seq.length) return afterStudy();
        const s = seq[si];
        card.className = 'tr-card tr-l' + (s.div || s.list); card.innerHTML = '';
        if (s.div) { card.append(lab(s.div), h('div', { class: 'tr-pair', style: { fontSize: '20px' } }, s.div === 1 ? 'Įsimink poras' : 'Naujos poros — senųjų nepamiršk!')); tm = api.after(1400, step); }
        else { card.append(lab(s.list), h('div', { class: 'tr-pair' }, s.p[0].toUpperCase(), h('span', null, ' — '), s.p[1])); tm = api.after(T.per * 1000, step); }
        const pairs = seq.filter(x => !x.div), idx = pairs.indexOf(s);
        dots.innerHTML = pairs.map((x, k) => `<i class="${idx >= k || (s.div === 2 && x.list === 1) ? 'on' : ''}"></i>`).join('');
        api.status(s.div ? `${s.div} sąrašas` : `${s.list} sąrašas · pora ${s.list === 1 ? idx + 1 : idx + 1 - T.l1.length}/${T.l1.length}`);
      }
      function afterStudy() {
        nextB.remove(); clearTimeout(tm); qi = 0;
        if (T.delay.length) { phase = 'delay'; list = T.delay; note.textContent = 'Trukdis: išspręsk pavyzdžius, tada — klausimai.'; }
        else { phase = 'q'; list = T.qs; }
        ask();
      }
      function ask() {
        lock = false;
        if (qi >= list.length) { if (phase === 'delay') { phase = 'q'; list = T.qs; qi = 0; } else return done(); }
        const it = list[qi];
        card.innerHTML = '';
        if (phase === 'delay') { card.className = 'tr-card'; card.append(h('div', { class: 'tr-pair' }, it.q)); dots.innerHTML = ''; }
        else {
          note.textContent = 'Kuris žodis buvo poroje šiame sąraše?';
          card.className = 'tr-card tr-l' + it.list; card.append(lab(it.list), h('div', { class: 'tr-pair' }, it.a.toUpperCase(), h('span', null, ' — ?')));
          dots.innerHTML = T.qs.map((_, k) => `<i class="${marks[k] == null ? (k === qi ? 'on' : '') : marks[k] ? 'g' : 'b'}"></i>`).join('');
        }
        opts.innerHTML = '';
        it.opts.forEach((o, k) => opts.append(h('button', { class: 'btn alt', 'data-k': k, onclick: () => answer(k) }, o)));
        api.status(phase === 'delay' ? `Trukdis ${qi + 1}/${list.length}` : `Klausimas ${qi + 1}/${total} · Teisingai: ${right} · Tikslas: ${T.need}`);
      }
      function answer(k) {
        if (lock || (phase !== 'q' && phase !== 'delay')) return;
        lock = true;
        const it = list[qi], good = it.opts[k] === it.ans, bs = opts.querySelectorAll('.btn');
        bs[k].classList.add(good ? 'ok' : 'no');
        if (!good) bs[it.opts.indexOf(it.ans)].classList.add('ok');
        if (phase === 'q') { marks[qi] = good; if (good) right++;
          if (!good && it.opts[k] === it.lure) note.textContent = `„${it.lure}“ buvo poroje kitame sąraše.`; }
        api.after(good ? 400 : 1300, () => { qi++; ask(); });
      }
      function done() {
        phase = 'done';
        const pct = Math.round(100 * right / total), t = `Teisingai ${right} iš ${total} (tikslas ${T.need}).`;
        right >= T.need ? api.win(t, pct) : api.lose(t, pct);
      }
      api.key(e => {
        if (phase === 'study' && e.key === 'Enter') { e.preventDefault(); step(); }
        if ((phase === 'q' || phase === 'delay') && /^[1-6]$/.test(e.key) && +e.key <= list[qi].opts.length) answer(+e.key - 1);
      });
      const sel = i => `.tr-opts [data-k="${i}"]`, ai = () => list[qi].opts.indexOf(list[qi].ans);
      root._t = {
        area: '.tr-wrap',
        skip: () => { if (phase === 'study') { si = seq.length - 1; step(); } },
        good: () => (phase === 'q' || phase === 'delay') && !lock ? [sel(ai())] : [],
        bad: () => (phase === 'q' || phase === 'delay') && !lock ? [sel(phase === 'delay' ? ai() : (ai() + 1) % list[qi].opts.length)] : []
      };
      const go = h('button', { class: 'btn', onclick: () => { intro.remove(); root.append(wrap); phase = 'study'; step(); } }, 'Pradėti');
      const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
        h('p', null, `Du sąrašai po ${T.l1.length} poras (kiekviena rodoma ${String(T.per).replace('.', ',')} s). ${P.rep[L] ? (P.rep[L] === T.l1.length ? 'Visi pirmieji 1 sąrašo žodžiai pasikartos 2 sąraše, bet su kitais poriniais žodžiais.' : `${P.rep[L]} iš ${T.l1.length} pirmųjų žodžių pasikartos 2 sąraše, bet su kitais poriniais žodžiais.`) : '2 sąrašo žodžiai bus kiti.'}${T.delay.length ? ` Prieš klausimus — ${T.delay.length} sudėties pavyzdžiai.` : ''}`),
        h('p', null, h('b', null, `Tikslas: teisingai atsakyti bent į ${T.need} iš ${total} klausimų.`)), go);
      root.append(intro);
      api.status(`Porų: ${T.l1.length}+${T.l2.length} · Tikslas: ${T.need}/${total}`);
    }
  });
})();
