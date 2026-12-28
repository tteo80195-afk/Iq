/* Pirkinių sąrašas — įsimink pirkinių sąrašą ir surink prekes nuo lentynos, kurioje daug panašių prekių. */
(function () {
  const CAT = [
    ['obuolys', 'kriaušė', 'bananas', 'apelsinas', 'citrina', 'mandarinai', 'slyvos', 'vynuogės', 'persikai'],
    ['bulvės', 'morkos', 'burokėliai', 'svogūnai', 'česnakas', 'agurkai', 'pomidorai', 'kopūstas', 'salotos'],
    ['pienas', 'kefyras', 'jogurtas', 'grietinė', 'grietinėlė', 'sūris', 'varškė', 'sviestas', 'margarinas'],
    ['vištiena', 'kalakutiena', 'kiauliena', 'jautiena', 'dešra', 'dešrelės', 'kumpis', 'silkė', 'lašiša'],
    ['duona', 'batonas', 'bandelės', 'riestainiai', 'sausainiai', 'meduoliai', 'pyragas'],
    ['ryžiai', 'grikiai', 'makaronai', 'miltai', 'cukrus', 'druska', 'dribsniai', 'kava', 'arbata'],
    ['sultys', 'limonadas', 'gira', 'vanduo', 'kakava'],
    ['muilas', 'šampūnas', 'dantų pasta', 'servetėlės', 'skalbiklis', 'minkštiklis', 'kempinės', 'šluostės'],
    ['šokoladas', 'saldainiai', 'ledai', 'medus', 'uogienė', 'zefyrai'],
    ['kiaušiniai', 'aliejus', 'actas', 'kečupas', 'majonezas', 'garstyčios', 'krienai']
  ];
  // labai panašios prekės (supainiojamos poros)
  const CLOSE = [['obuolys', 'kriaušė'], ['apelsinas', 'mandarinai'], ['citrina', 'apelsinas'], ['slyvos', 'vynuogės'], ['persikai', 'slyvos'], ['morkos', 'burokėliai'], ['svogūnai', 'česnakas'],
    ['agurkai', 'pomidorai'], ['kopūstas', 'salotos'], ['pienas', 'kefyras'], ['kefyras', 'jogurtas'], ['grietinė', 'grietinėlė'], ['sūris', 'varškė'], ['sviestas', 'margarinas'],
    ['vištiena', 'kalakutiena'], ['kiauliena', 'jautiena'], ['dešra', 'dešrelės'], ['dešra', 'kumpis'], ['silkė', 'lašiša'], ['duona', 'batonas'], ['bandelės', 'riestainiai'], ['sausainiai', 'meduoliai'],
    ['ryžiai', 'grikiai'], ['makaronai', 'ryžiai'], ['miltai', 'cukrus'], ['cukrus', 'druska'], ['kava', 'arbata'], ['kakava', 'kava'], ['sultys', 'limonadas'], ['gira', 'limonadas'],
    ['muilas', 'šampūnas'], ['skalbiklis', 'minkštiklis'], ['kempinės', 'šluostės'], ['servetėlės', 'šluostės'], ['šokoladas', 'saldainiai'], ['medus', 'uogienė'], ['ledai', 'zefyrai'],
    ['aliejus', 'actas'], ['kečupas', 'majonezas'], ['garstyčios', 'krienai'], ['bulvės', 'burokėliai']];
  const ALL = CAT.flat(), catOf = {}; CAT.forEach((c, i) => c.forEach(w => { catOf[w] = i; }));
  const near = w => CLOSE.filter(p => p.includes(w)).map(p => p[0] === w ? p[1] : p[0]);
  // lygių lentelė: sąrašo ilgis, lentynos dydis, artimų porų trukdžių, tos pačios grupės trukdžių, laikas prekei (s), ar svarbi tvarka
  const P = { n: [5, 6, 7, 8, 9, 10], shelf: [12, 15, 18, 20, 24, 24], close: [0, 1, 2, 4, 5, 7], same: [0, 2, 4, 5, 6, 6], per: [1.8, 1.6, 1.5, 1.4, 1.5, 1.4], order: [0, 0, 0, 0, 1, 1] };
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lcs = (a, b) => { const d = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]); return d[a.length][b.length]; };
  function gen(L, task, r) {
    const n = P.n[L], list = [];
    // aukštesniuose lygiuose renkamės daugiau prekių, turinčių „antrininkų“
    const pool = shuf(ALL.slice(), r).sort((a, b) => (P.close[L] ? near(b).length > 0 : 0) - (P.close[L] ? near(a).length > 0 : 0));
    for (const w of pool) { if (list.length >= n) break; if (!list.some(x => near(x).includes(w))) list.push(w); }
    shuf(list, r);
    const inList = new Set(list), dis = new Set();
    const add = (cands, k) => { for (const w of shuf(cands, r)) { if (k <= 0) break; if (!inList.has(w) && !dis.has(w)) { dis.add(w); k--; } } };
    add(list.flatMap(near), P.close[L]);
    add(ALL.filter(w => list.some(x => catOf[x] === catOf[w])), P.same[L]);
    const used = new Set(list.map(w => catOf[w]));
    add(ALL.filter(w => !used.has(catOf[w])), P.shelf[L] - n - dis.size);
    add(ALL, P.shelf[L] - n - dis.size);
    const shelf = shuf(list.concat([...dis]), r);
    return { list, shelf, order: !!P.order[L], view: Math.round((1 + n * P.per[L]) * (1 - 0.02 * task) * 10) / 10,
      needHit: n - 1, maxFa: 1, needOrd: n - 2, closeN: [...dis].filter(w => list.some(x => near(x).includes(w))).length };
  }

  IQ.register({
    id: 'pirkiniai', name: 'Pirkinių sąrašas', cat: 'atmintis',
    desc: 'Įsimink pirkinių sąrašą ir surink prekes nuo lentynos, kurioje gausu panašių.',
    skill: 'Žodinė atmintis',
    rules: '<p>Trumpam parodomas pirkinių sąrašas. Kai jis paslepiamas, atsiranda parduotuvės lentyna: <b>spausk prekes, kurios buvo sąraše</b> (dar kartą paspaudus — atžymima), tada „Į kasą“. Lentynoje daug kitų prekių, aukštesniuose lygiuose — labai panašių (obuolys ir kriaušė, grietinė ir grietinėlė).</p>' +
      '<p>Užduotį įveiki, jei pažymėjai bent sąrašo ilgis − 1 prekių ir ne daugiau kaip vieną nereikalingą. Nuo 5 lygio svarbi ir <b>tvarka</b>: prekes spausk ta tvarka, kokia jos buvo sąraše (bent sąrašo ilgis − 2 prekių turi būti teisinga tvarka). Lygiai: 1 lygis — 5 prekės, 12 lentynoje, trukdžiai nepanašūs; 2 lygis — 6 prekės, 15 lentynoje; 3 lygis — 7 prekės, 18 lentynoje, daugėja tos pačios grupės prekių; 4 lygis — 8 prekės, 20 lentynoje, 4 labai panašios; 5 lygis — 9 prekės tam tikra tvarka, 24 lentynoje; 6 lygis — 10 prekių tvarka, 7 labai panašios. Paskesnėse užduotyse sąrašas rodomas trumpiau.</p>' +
      '<p>Klaviatūra: Tab ir Enter.</p>',
    unit: '%',
    icon: '<path d="M4 7h5l4 18h18l4-12H11"/><circle cx="15" cy="31" r="2.5"/><circle cx="28" cy="31" r="2.5"/>',
    brain: { r: ['hippo', 'temporal', 'pfc'], a: 'glr',
      about: 'Laisvas žodžių sąrašo atkūrimas — klasikinis žodinės atminties uždavinys. Žodžių reikšmes ir grupes padeda apdoroti smilkininė skiltis, įrašyti — hipokampas, o kaktinė skiltis tikrina, ar „prisimintas“ žodis tikrai buvo sąraše, ar tik panašus (dėl to kriaušė vietoj obuolio — dažna klaida). Tvarkos įsiminimas papildomai apkrauna darbinę atmintį.',
      tip: 'Grupuok prekes pagal parduotuvės skyrius („pieno: kefyras, sūris; daržovės: morkos“) arba sukurk trumpą istoriją. Prie panašių prekių sustok ir paklausk savęs: ar mačiau būtent šį žodį?' },
    gen, CAT, CLOSE, lcs,
    start(root, api) {
      const { h } = IQ;
      IQ.css('pirkiniai', `
        .pk-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;width:min(100%,480px)}
        .pk-note{background:color-mix(in srgb,var(--accent2) 18%,var(--card));border:1px solid var(--line);border-radius:6px 6px 16px 6px;padding:10px 22px;margin:0;font-size:19px;line-height:1.5;min-width:180px;box-shadow:0 4px 14px rgba(0,0,0,.12)}
        .pk-note li{padding-left:4px}
        .pk-shelf{display:grid;grid-template-columns:repeat(var(--c),1fr);gap:5px;width:100%;padding:8px;background:color-mix(in srgb,var(--muted) 14%,var(--card));border-radius:12px;box-sizing:border-box;touch-action:manipulation}
        .pk-it{min-height:44px;border-radius:9px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-size:15px;line-height:1.15;padding:3px;position:relative;overflow-wrap:break-word}
        .pk-it.on{border-color:var(--brand);background:var(--brand2);font-weight:700}
        .pk-it b{position:absolute;top:-7px;right:-5px;background:var(--brand);color:#fff;border-radius:999px;font-size:12px;min-width:18px;line-height:18px}
        .pk-it.hit{border-color:var(--good);background:color-mix(in srgb,var(--good) 25%,var(--card))}
        .pk-it.fa{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 22%,var(--card))}
        .pk-it.miss{border-style:dashed;border-color:var(--good)}
        .pk-msg{min-height:1.4em;margin:0;text-align:center;font-weight:600}
        .pk-time{color:var(--muted);margin:0}`);
      const L = api.level, T = gen(L, api.task, Math.random), n = T.list.length;
      const wrap = h('div', { class: 'pk-wrap' }), msg = h('p', { class: 'pk-msg' });
      const doneB = h('button', { class: 'btn pk-done', onclick: () => finish() }, 'Į kasą');
      let phase = 'intro', picked = [], tiles = [];
      function study() {
        phase = 'study';
        const ol = h(T.order ? 'ol' : 'ul', { class: 'pk-note' }, ...T.list.map(w => h('li', null, w)));
        const tm = h('p', { class: 'pk-time' }), okB = h('button', { class: 'btn alt pk-skip', onclick: () => recall() }, 'Įsiminiau');
        wrap.append(h('div', { class: 'pk-msg' }, T.order ? 'Įsimink prekes ir jų tvarką' : 'Įsimink pirkinių sąrašą'), ol, tm, okB);
        let left = Math.ceil(T.view); tm.textContent = `Liko ${left} s`;
        api.every(1000, () => { if (phase !== 'study') return; left--; tm.textContent = `Liko ${left} s`; if (left <= 0) recall(); });
        api.status(`Prekių: ${n} · Laikas: ${String(T.view).replace('.', ',')} s`);
      }
      function recall() {
        if (phase !== 'study') return;
        phase = 'recall'; wrap.innerHTML = '';
        const shelf = h('div', { class: 'pk-shelf', style: { '--c': 3 } });
        tiles = T.shelf.map((w, i) => { const b = h('button', { class: 'pk-it', 'data-w': i, onclick: () => tap(i) }, w); shelf.append(b); return b; });
        wrap.append(msg, shelf, doneB); render();
      }
      function tap(i) {
        if (phase !== 'recall') return;
        const k = picked.indexOf(i);
        if (k >= 0) picked.splice(k, 1); else picked.push(i);
        render();
      }
      function render() {
        tiles.forEach((b, i) => { const k = picked.indexOf(i); b.classList.toggle('on', k >= 0); const old = b.querySelector('b'); if (old) old.remove(); if (T.order && k >= 0) b.append(h('b', null, String(k + 1))); });
        msg.textContent = `Pažymėta: ${picked.length} iš ${n}` + (T.order ? ' (svarbi tvarka)' : '');
        doneB.disabled = !picked.length;
        api.status(`Pažymėta: ${picked.length}/${n} · Tikslas: ${T.needHit}+${T.order ? `, tvarka ${T.needOrd}+` : ''}`);
      }
      function finish() {
        if (phase !== 'recall' || !picked.length) return;
        phase = 'done'; doneB.disabled = true;
        const words = picked.map(i => T.shelf[i]), hits = words.filter(w => T.list.includes(w)).length, fa = words.length - hits;
        tiles.forEach((b, i) => { const w = T.shelf[i], p = picked.includes(i); if (p) b.classList.add(T.list.includes(w) ? 'hit' : 'fa'); else if (T.list.includes(w)) b.classList.add('miss'); });
        const ord = T.order ? lcs(words, T.list) : null;
        const ok = hits >= T.needHit && fa <= T.maxFa && (!T.order || ord >= T.needOrd);
        const txt = `Rasta ${hits} iš ${n}, nereikalingų: ${fa}${T.order ? `, teisinga tvarka: ${ord}` : ''}. Tikslas: bent ${T.needHit}, ne daugiau kaip 1 nereikalinga${T.order ? `, tvarka bent ${T.needOrd}` : ''}. Sąrašas: ${T.list.join(', ')}.`;
        msg.textContent = `Rasta ${hits}/${n}, nereikalingų ${fa}`;
        const pct = Math.max(0, Math.round(100 * (hits - fa) / n));
        ok ? api.win(txt, pct) : api.lose(txt, pct);
      }
      root._t = {
        area: '.pk-wrap',
        skip: () => recall(),
        good: () => phase === 'recall' && !picked.length ? T.list.map(w => `.pk-it[data-w="${T.shelf.indexOf(w)}"]`).concat('.pk-done') : [],
        bad: () => phase === 'recall' && !picked.length ? T.shelf.map((w, i) => T.list.includes(w) ? null : `.pk-it[data-w="${i}"]`).filter(Boolean).slice(0, 3).concat('.pk-done') : []
      };
      const go = h('button', { class: 'btn', onclick: () => { intro.remove(); root.append(wrap); study(); } }, 'Pradėti');
      const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
        h('p', null, `Sąrašą (${n} ${n >= 10 ? 'prekių' : 'prekės'}) matysi ${String(T.view).replace('.', ',')} s.${T.order ? ' Svarbi ir prekių tvarka.' : ''}`),
        h('p', null, h('b', null, `Tikslas: rasti bent ${T.needHit} iš ${n}, ne daugiau kaip 1 nereikalinga${T.order ? `, bent ${T.needOrd} teisinga tvarka` : ''}.`)), go);
      root.append(intro);
      api.status(`Prekių: ${n} · Lentynoje: ${T.shelf.length}`);
    }
  });
})();
