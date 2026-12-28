/* Akordai ir intervalai — išgirsk sintezuotą akordą ar intervalą ir atpažink jo rūšį. */
(function () {
  // intervalų pavadinimai pagal pustonių skaičių (0–12)
  const IV = ['prima', 'mažoji sekunda', 'didžioji sekunda', 'mažoji tercija', 'didžioji tercija', 'grynoji kvarta', 'tritonas',
    'grynoji kvinta', 'mažoji seksta', 'didžioji seksta', 'mažoji septima', 'didžioji septima', 'grynoji oktava'];
  const GEN = [['Sekunda', [1, 2]], ['Tercija', [3, 4]], ['Kvarta', [5]], ['Kvinta', [7]], ['Seksta', [8, 9]], ['Septima', [10, 11]], ['Oktava', [12]]];
  const TRI = { 'Mažorinis': [0, 4, 7], 'Minorinis': [0, 3, 7], 'Padidintasis': [0, 4, 8], 'Sumažintasis': [0, 3, 6] };
  const SEPT = { 'Dominantinis septakordas': [0, 4, 7, 10], 'Didysis mažorinis septakordas': [0, 4, 7, 11], 'Mažasis minorinis septakordas': [0, 3, 7, 10] };
  const inv = (s, k) => { let a = s.slice(); for (let i = 0; i < k; i++) a = a.slice(1).concat(a[0] + 12); return a.map(x => x - a[0]); };
  // lygio klasės: [mygtuko tekstas, galimi pustonių rinkiniai (nuo žemiausio garso)]
  const one = (n, s) => [n, [s]];
  const CLS = [
    ['Mažorinis', 'Minorinis'].map(n => one(n, TRI[n])),
    [4, 5, 7, 12].map(k => [IV[k][0].toUpperCase() + IV[k].slice(1), [[0, k]]]),
    GEN.map(([n, ks]) => [n, ks.map(k => [0, k])]),
    Object.keys(TRI).map(n => one(n, TRI[n])),
    Object.keys(TRI).map(n => one(n, TRI[n])).concat(Object.keys(SEPT).map(n => one(n, SEPT[n]))),
    ['Mažorinis', 'Minorinis'].flatMap(q => [['trigarsis', 0], ['sekstakordas', 1], ['kvartsekstakordas', 2]].map(([n, k]) => one(q + ' ' + n, inv(TRI[q], k))))
  ];
  const KIND = ['mažorinis ar minorinis trigarsis', '4 intervalai', '7 intervalų rūšys', '4 trigarsių rūšys', 'trigarsiai ir septakordai', 'trigarsių apvertimai'];
  const P = { need: [8, 8, 8, 8, 7, 7], rep: [Infinity, Infinity, 4, 3, 2, 1], lo: [55, 52, 50, 48, 46, 45], hi: [64, 67, 69, 70, 70, 71], dur: [1.6, 1.4, 1.3, 1.2, 1.1, 1.0] };
  const N = 10;
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // N bandymų: klasės tolygiai (kiekviena bent kartą, jei telpa), atsitiktinė tonacija ir grojimo būdas
  function gen(L, T, r) {
    const C = CLS[L], k = C.length, cl = [];
    while (cl.length < N) cl.push(...shuf([...Array(k).keys()], r).slice(0, Math.min(k, N - cl.length)));
    const triple = () => cl.some((c, i) => i >= 2 && c === cl[i - 1] && c === cl[i - 2]);
    for (let a = 0; a < 200 && (a === 0 || triple()); a++) shuf(cl, r);   // ne daugiau kaip du vienodi iš eilės
    const mode = L === 0 ? (T < 5 ? 'arp' : 'blk') : L <= 2 ? (L === 2 && T >= 5 ? 'harm' : 'mel') : L === 3 && T < 5 ? 'arp' : 'blk';
    return cl.map(c => {
      const sets = C[c][1], semis = sets[Math.floor(r() * sets.length)];
      const span = P.hi[L] - P.lo[L] + Math.round(T / 3);
      const bass = P.lo[L] - Math.round(T / 6) + Math.floor(r() * (span + 1));
      return { c, semis, bass, notes: semis.map(s => bass + s), mode, tone: Math.floor(r() * 3) };
    });
  }
  const freqs = it => it.notes.map(hz);

  IQ.register({
    id: 'akordai',
    name: 'Akordai ir intervalai',
    cat: 'klausa',
    desc: 'Išgirsk akordą ar intervalą ir atpažink jo rūšį: nuo mažoro ir minoro iki septakordų ir apvertimų.',
    skill: 'Harmoninė klausa',
    rules: '<p>Skamba keli vienu metu (arba vienas po kito) grojami garsai. Pasirink, kas tai: akordo rūšis arba intervalas tarp dviejų garsų. Po atsakymo klaviatūroje parodomi grotieji garsai.</p>' +
      '<p>Užduotį sudaro 10 bandymų. Lygiai: 1 lygis — mažorinis ar minorinis trigarsis (pirmiau garsai po vieną, paskui kartu), tikslas 8/10; 2 lygis — 4 intervalai (didžioji tercija, grynoji kvarta, kvinta, oktava), 8/10; 3 lygis — 7 intervalų rūšys nuo sekundos iki oktavos (mažoji ir didžioji laikomos ta pačia rūšimi), 8/10, 4 pakartojimai; 4 lygis — mažorinis, minorinis, padidintasis, sumažintasis trigarsis, 8/10, 3 pakartojimai; 5 lygis — dar trys septakordai, 7/10, 2 pakartojimai; 6 lygis — mažorinis ar minorinis trigarsis ir jo apvertimas (sekstakordas, kvartsekstakordas), 7/10, 1 pakartojimas. Paskesnėse lygio užduotyse garsai skamba platesniame registre ir dažniau tik kartu.</p>' +
      '<p>Valdymas: mygtukai arba skaičių klavišai <b>1…7</b>, <b>R</b> — klausyti dar kartą. Įsijunk garsą; ausinės nebūtinos.</p>',
    unit: '%',
    icon: '<path d="M10 33V9l20-4v24"/><circle cx="7" cy="33" r="3.5" fill="currentColor"/><circle cx="27" cy="29" r="3.5" fill="currentColor"/><path d="M10 15l20-4"/>',
    brain: {
      r: ['temporal'], a: 'ga',
      about: 'Žaidimas lavina harmoninę klausą — gebėjimą išskirti kelis kartu skambančius garsus ir atpažinti, kokį intervalą ar akordą jie sudaro. Tokia analizė siejama su klausos žieve smilkininėje skiltyje, ypač dešiniajame pusrutulyje, kuri apdoroja garsų aukščių santykius ir sąskambio „spalvą“. Intervalų ir akordų atpažinimas yra įprasta muzikos mokymo dalis; jis praverčia dainuojant, grojant ir klausantis muzikos.',
      tip: 'Mažoras dažnai skamba „šviesiai“, minoras — „liūdniau“, padidintasis — „neišspręstai“, sumažintasis — „įtemptai“. Intervalus galima prisiminti pagal žinomų dainų pradžias.'
    },
    _h: { CLS, IV, GEN, TRI, SEPT, gen, freqs, hz, P, N },
    start(root, api) {
      const { h } = IQ;
      IQ.css('akordai', `
        .ak-wrap{width:min(520px,100%);display:flex;flex-direction:column;align-items:center;gap:10px}
        .ak-pn{width:100%;height:auto;max-height:92px;display:block}
        .ak-pn .w{fill:var(--card);stroke:var(--line)}.ak-pn .b{fill:var(--ink)}
        .ak-pn .on{fill:var(--c,var(--brand))}.ak-pn .w.on{fill:color-mix(in srgb,var(--c,var(--brand)) 55%,var(--card))}
        .ak-msg{min-height:1.5em;font-weight:600;font-size:17px;text-align:center}
        .ak-msg.good{color:var(--good)}.ak-msg.bad{color:var(--bad)}
        .ak-ans{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px;width:100%;touch-action:manipulation}
        .ak-ans .btn{min-height:48px;font-size:15px;line-height:1.15;padding:6px 8px}
        .ak-ans .btn.ok{background:var(--good);color:#fff}.ak-ans .btn.no{background:var(--bad);color:#fff}
        .ak-dots{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
        .ak-dots i{width:14px;height:14px;border-radius:50%;background:var(--card2);border:1.5px solid var(--line)}
        .ak-dots i.g{background:var(--good);border-color:var(--good)}.ak-dots i.b{background:var(--bad);border-color:var(--bad)}
        .ak-dots i.cur{outline:2px solid var(--c,var(--brand));outline-offset:2px}`);
      const L = api.level, T = api.task, C = CLS[L], NEED = P.need[L], REP = P.rep[L], DUR = P.dur[L] * (1 - 0.02 * T);
      const trials = gen(L, T, Math.random);
      let ctx = null, waves = [], trial = -1, correct = 0, reps = REP, phase = 'intro', cur = null;

      function audioInit() {
        try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {});
          // trys tembrai: harmonikų amplitudės (adityvinė sintezė)
          waves = [[0, 1, .5, .33, .25, .2, .16, .14], [0, 1, .2, .35, .08, .12, .03], [0, 1, .6, .2, .3, .1, .15, .05, .08]].map(a => ctx.createPeriodicWave(new Float32Array(a.length), Float32Array.from(a)));
          return true; } catch (e) { ctx = null; return false; }
      }
      function note(f, at, dur, vol, w) {
        if (!ctx) return;
        try {
          const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
          o.setPeriodicWave(waves[w]); o.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(vol * 0.55, t + 0.3);
          g.gain.setValueAtTime(vol * 0.55, t + dur - 0.12); g.gain.linearRampToValueAtTime(0, t + dur);
          o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
        } catch (e) { /* be garso */ }
      }
      // grojimas: 'arp' — po vieną, tada kartu; 'mel' — po vieną (melodinis), tada kartu; 'harm'/'blk' — tik kartu
      function sound(it) {
        const fs = freqs(it), v = 0.16 / Math.sqrt(fs.length), step = 0.42;
        let at = 0.15;
        if (it.mode === 'arp' || it.mode === 'mel') { fs.forEach((f, i) => note(f, at + i * step, step + 0.05, v * 1.4, it.tone)); at += fs.length * step + 0.25; }
        fs.forEach(f => note(f, at, DUR, v, it.tone));
        return (at + DUR) * 1000;
      }
      // klaviatūra: nuo C arba F žemiau boso, 2 oktavos
      const pn = svgEl('svg', { class: 'ak-pn', viewBox: '0 0 280 70', 'aria-hidden': 'true' });
      function svgEl(t, a) { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); return e; }
      const BLK = [1, 3, 6, 8, 10];
      function piano(notes) {
        pn.innerHTML = '';
        const b = notes ? notes[0] : 60, pc = b % 12, start = b - (pc >= 5 ? pc - 5 : pc);
        const whites = [], blacks = [];
        for (let m = start; m < start + 24; m++) (BLK.includes(m % 12) ? blacks : whites).push(m);
        const ww = 280 / whites.length;
        whites.forEach((m, i) => pn.append(svgEl('rect', { x: i * ww, y: 0, width: ww, height: 70, rx: 2, class: 'w' + (notes && notes.includes(m) ? ' on' : '') })));
        blacks.forEach(m => { const i = whites.indexOf(m - 1); pn.append(svgEl('rect', { x: (i + 1) * ww - ww * 0.32, y: 0, width: ww * 0.64, height: 42, rx: 2, class: 'b' + (notes && notes.includes(m) ? ' on' : '') })); });
      }
      const msg = h('div', { class: 'ak-msg', 'aria-live': 'polite' });
            const ansB = C.map((c, i) => h('button', { class: 'btn alt', onclick: () => answer(i) }, c[0]));
      const ans = h('div', { class: 'ak-ans', style: { '--n': 2 } }, ansB);
      if (C.length % 2) ansB[C.length - 1].style.gridColumn = '1 / -1';
      const repB = h('button', { class: 'btn alt', onclick: replay }, '');
      const dots = h('div', { class: 'ak-dots', 'aria-hidden': 'true' }, Array.from({ length: N }, () => h('i')));
      const game = h('div', { class: 'ak-wrap' }, pn, msg, ans, repB, dots);
      piano(null);

      function setBtns(on) { ansB.forEach(b => b.disabled = !on); repB.disabled = !on || reps <= 0; }
      function repLabel() { repB.textContent = REP === Infinity ? '↻ Klausyti dar' : `↻ Klausyti dar (${reps})`; repB.style.display = REP ? '' : 'none'; }
      function status() { api.status(`Bandymas ${Math.min(trial + 1, N)}/${N} · Teisingai ${correct} · Tikslas ${NEED}/${N}`); }
      let playT = 0;
      function play() {
        phase = 'play'; setBtns(false); piano(null);
        msg.className = 'ak-msg'; msg.textContent = 'Klausyk…';
        const ms = sound(cur);
        playT = api.after(ms, ready);
      }
      function ready() { if (phase !== 'play') return; phase = 'answer'; setBtns(true); msg.textContent = 'Kas tai buvo?'; }
      function next() {
        trial++;
        if (trial >= N) return finish();
        [...dots.children].forEach((d, i) => d.classList.toggle('cur', i === trial));
        ansB.forEach(b => b.className = 'btn alt');
        cur = trials[trial]; status(); play();
      }
      function replay() { if (phase !== 'answer' || reps <= 0) return; reps--; repLabel(); play(); }
      function answer(i) {
        if (phase !== 'answer') return;
        phase = 'fb'; setBtns(false);
        const ok = i === cur.c; if (ok) correct++;
        dots.children[trial].classList.add(ok ? 'g' : 'b');
        ansB[cur.c].className = 'btn ok'; if (!ok) ansB[i].className = 'btn no';
        piano(cur.notes);
        msg.className = 'ak-msg ' + (ok ? 'good' : 'bad');
        msg.textContent = (ok ? 'Teisingai! ' : 'Ne, tai ') + (ok ? '' : C[cur.c][0].toLowerCase() + '.');
        status();
        api.after(ok ? 1000 : 1800, next);
      }
      function finish() {
        phase = 'done';
        const pct = Math.round(correct / N * 100), t = `Teisingai ${correct} iš ${N}.`;
        correct >= NEED ? api.win(t, pct) : api.lose(t + ` Reikėjo bent ${NEED}.`, pct);
      }
      api.key(e => {
        if (e.repeat) return;
        const k = e.key.toLowerCase();
        if (/^[1-9]$/.test(k) && +k <= C.length) { e.preventDefault(); answer(+k - 1); } else if (k === 'r') replay();
      });
      root._t = {
        area: '.ak-wrap', trials,
        skip() { if (phase === 'play') ready(); },
        good() { return phase === 'answer' ? [`.ak-ans .btn:nth-child(${cur.c + 1})`] : []; },
        bad() { return phase === 'answer' ? [`.ak-ans .btn:nth-child(${(cur.c + 1) % C.length + 1})`] : []; },
        get phase() { return phase; }
      };

      const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
        h('p', null, `Šiame lygyje: ${KIND[L]}. Išklausyk ir pasirink teisingą atsakymą.`),
        h('p', null, h('b', null, `Tikslas: bent ${NEED} teisingi iš ${N}.`), REP === Infinity ? ' Klausyti galima kiek nori.' : ` Pakartoti galima ${REP} k. per užduotį.`),
        h('p', { class: 'note' }, 'Įsijunk garsą.'));
      const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
        if (!audioInit()) { intro.append(h('p', { style: { color: 'var(--bad)', fontWeight: 600 } }, 'Šioje naršyklėje garsas nepasiekiamas. Pabandyk kitą naršyklę arba įrenginį.')); go.disabled = true; return; }
        intro.remove(); root.append(game); repLabel(); next();
      } }, 'Pradėti');
      intro.append(go); root.append(intro);
      api.status(`${KIND[L][0].toUpperCase() + KIND[L].slice(1)} · Tikslas ${NEED}/${N}`);
      go.focus({ preventScroll: true });
      return () => { if (ctx) try { ctx.close(); } catch (e) {} };
    }
  });
})();
