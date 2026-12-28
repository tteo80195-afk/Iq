/* Ar vienodi? — dvi trumpos melodijos: vienodos ar skirtingos? Skirtumai mažėja ir darosi subtilesni. */
IQ.register({
  id: 'skirtumas',
  name: 'Ar vienodi?',
  cat: 'klausa',
  desc: 'Išklausyk dvi trumpas melodijas ir nuspręsk, ar jos vienodos.',
  skill: 'Klausos skiriamoji geba',
  rules: '<p>Skamba dvi trumpos melodijos viena po kitos. Atsakyk, ar jos <b>vienodos</b>, ar <b>skirtingos</b>. Lygiai pusė porų yra skirtingos. Skirtumas visada tik vienas: pakeista viena nata, sukeistos dvi gretimos natos arba (nuo 5 lygio) pakeista vienos natos trukmė — ritmas. Po atsakymo parodoma, kas buvo pakeista.</p>' +
    '<p>Užduotį sudaro 10 porų; ją įveiki, jei atsakai teisingai bent 8. Lygiai: 1 lygis — 4 natos, pakeista nata skiriasi 4–7 pustoniais; 2 lygis — 5 natos, 2–3 pustoniai; 3 lygis — 5–6 natos, 1–2 pustoniai arba sukeitimas; 4 lygis — 6 natos, 1 pustonis arba sukeitimas; 5 lygis — 7 natos su ritmu, dar ir ritmo pokytis (natos trukmė pakinta 0,4 dūžio); 6 lygis — 8 natos, ketvirtadalis tono (50 c) ir ritmo pokytis 0,25 dūžio. Kuo toliau, tuo melodijos greitesnės. 1–2 lygiuose kiekvieną porą galima išklausyti dar kartą.</p>' +
    '<p>Valdymas: mygtukai arba klavišai <b>V</b> / <b>1</b> — vienodos, <b>S</b> / <b>2</b> — skirtingos, <b>R</b> — klausyti dar. Rekomenduojamos ausinės.</p>',
  unit: '%',
  icon: '<path d="M4 14q4-6 8 0t8 0"/><path d="M20 26q4-6 8 0t8 0"/><path d="M27 9h6M27 13h6M7 31l6-6M7 25l6 6" stroke-width="2"/>',
  brain: {
    r: ['temporal', 'pfc'], a: 'ga',
    about: 'Žaidimas lavina klausos skiriamąją gebą ir trumpalaikę klausos atmintį: pirmą melodiją reikia išlaikyti galvoje ir palyginti su antra. Melodijų ir ritmo pokyčių pastebėjimas siejamas su smilkininės skilties klausos žieve, o palyginimas ir sprendimas — su kaktinės skilties darbine atmintimi. Panašiu principu tiriamas ir muzikinis gabumas (pvz., Seashore ar Gordono testuose). Lavinant šį gebėjimą lengviau skirti panašiai skambančius žodžius, kirčiavimą ir intonaciją svetimoje kalboje.',
    tip: 'Klausydamas pirmos melodijos, tyliai „dainuok“ ją mintyse ir stebėk kontūrą bei ritmą. Antros melodijos metu lygink natą po natos — skirtumas dažniausiai pasigirsta kaip „ne ten“ pakilęs garsas ar suklupęs ritmas.'
  },
  start(root, api) {
    const { h } = IQ;
    IQ.css('skirtumas', `
      .sk-wrap{width:min(520px,94vw);display:flex;flex-direction:column;align-items:center;gap:14px}
      .sk-ms{display:grid;grid-template-columns:1fr 1fr;gap:14px;width:100%}
      .sk-m{border-radius:16px;background:var(--card2);border:2px solid var(--line);padding:14px 10px;text-align:center;font-weight:700;color:var(--muted);transition:background .15s,border-color .15s,color .15s}
      .sk-m.on{background:color-mix(in srgb,var(--c,var(--brand)) 18%,var(--card));border-color:var(--c,var(--brand));color:var(--ink)}
      .sk-eq{display:flex;gap:4px;justify-content:center;align-items:flex-end;height:46px;margin-top:8px}
      .sk-eq i{width:7px;height:10px;border-radius:3px;background:currentColor;opacity:.35}
      .sk-m.on .sk-eq i{opacity:1;animation:sk-b .7s ease-in-out infinite alternate}
      .sk-m.on .sk-eq i:nth-child(2){animation-delay:-.2s}.sk-m.on .sk-eq i:nth-child(3){animation-delay:-.45s}.sk-m.on .sk-eq i:nth-child(4){animation-delay:-.1s}.sk-m.on .sk-eq i:nth-child(5){animation-delay:-.6s}
      @keyframes sk-b{from{height:8px}to{height:42px}}
      .sk-ans{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;touch-action:manipulation}
      .sk-ans .btn{min-height:58px;font-size:18px}
      .sk-msg{min-height:3em;font-weight:600;font-size:17px;text-align:center}
      .sk-msg.good{color:var(--good)}.sk-msg.bad{color:var(--bad)}
      .sk-dots{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
      .sk-dots i{width:14px;height:14px;border-radius:50%;background:var(--card2);border:1.5px solid var(--line)}
      .sk-dots i.g{background:var(--good);border-color:var(--good)}.sk-dots i.b{background:var(--bad);border-color:var(--bad)}
      .sk-dots i.cur{outline:2px solid var(--c,var(--brand));outline-offset:2px}`);
    const L = api.level, T = api.task;
    // types: [tipas, tikimybė]; shift — pustoniais [min,max]
    const P = [
      { n: 4, beat: 420, shift: [4, 7], types: [['note', 1]], rhythm: false, rep: 1 },
      { n: 5, beat: 380, shift: [2, 3], types: [['note', 1]], rhythm: false, rep: 1 },
      { n: 5, beat: 340, shift: [1, 2], types: [['note', .6], ['swap', .4]], rhythm: false, rep: 0 },
      { n: 6, beat: 320, shift: [1, 1], types: [['note', .5], ['swap', .5]], rhythm: false, rep: 0 },
      { n: 7, beat: 300, shift: [1, 1], types: [['note', .35], ['swap', .3], ['time', .35]], tchg: .4, rhythm: true, rep: 0 },
      { n: 8, beat: 270, shift: [.5, .5], types: [['note', .35], ['swap', .25], ['time', .4]], tchg: .25, rhythm: true, rep: 0 }][L];
    const NN = P.n + (L === 2 && T >= 5 ? 1 : 0), BEAT = Math.round(P.beat * (1 - 0.015 * T));
    const N = 10, NEED = 8;
    const SCALE = [57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79];
    const order = IQ.shuffle(Array.from({ length: N }, (_, i) => i < N / 2)); // lygiai pusė vienodų porų
    let ctx = null, trial = -1, correct = 0, phase = 'intro', cur = null, reps = 0;

    function audioInit() {
      try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
      catch (e) { ctx = null; return false; }
    }
    function tone(midi, at, dur) {
      if (!ctx) return;
      try {
        const t = ctx.currentTime + at, f = 440 * Math.pow(2, (midi - 69) / 12);
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.12, t + Math.min(0.2, dur * 0.6));
        g.gain.setValueAtTime(0.12, t + dur - 0.035); g.gain.linearRampToValueAtTime(0, t + dur);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
      } catch (e) { /* be garso */ }
    }
    function genMelody() {
      let idx = 3 + IQ.rand(6);
      const p = [], d = [];
      while (p.length < NN) {
        p.push(SCALE[idx]);
        let s; do { s = IQ.pick([-2, -1, -1, 1, 1, 2, 3, -3]); } while (idx + s < 0 || idx + s >= SCALE.length);
        idx += s;
      }
      for (let i = 0; i < NN - 1;) {
        const x = P.rhythm ? IQ.pick([1, 1, 1, 2, 'pora']) : 1;
        if (x === 'pora' && i + 1 < NN - 1) { d[i] = d[i + 1] = 0.5; i += 2; } // pusinės — poromis
        else { d[i] = x === 'pora' ? 1 : x; i++; }
      }
      d[NN - 1] = 2;
      return { p, d };
    }
    function pickType() { let r = Math.random(); for (const [t, w] of P.types) { if ((r -= w) < 0) return t; } return P.types[0][0]; }
    const ord = i => (i + 1) + '-oji';
    function changeMelody(m) {
      const p = m.p.slice(), d = m.d.slice(), type = pickType();
      if (type === 'swap') {
        const opts = []; for (let i = 0; i < NN - 1; i++) if (p[i] !== p[i + 1]) opts.push(i);
        const i = IQ.pick(opts);[p[i], p[i + 1]] = [p[i + 1], p[i]];
        return { p, d, what: `Sukeistos ${i + 1}-oji ir ${i + 2}-oji natos.` };
      }
      if (type === 'time') {
        const i = 1 + IQ.rand(NN - 2), longer = Math.random() < 0.5 || d[i] <= 0.5;
        d[i] += longer ? P.tchg : -P.tchg; // pokytis — dalis taktinio vieneto
        return { p, d, what: `Pakeistas ritmas: ${ord(i)} nata ${longer ? 'ilgesnė' : 'trumpesnė'}.` };
      }
      const i = L <= 1 ? 1 + IQ.rand(NN - 1) : IQ.rand(NN);
      const mag = P.shift[0] + Math.random() * (P.shift[1] - P.shift[0]), s = mag >= 1 ? Math.round(mag) : mag;
      let up = Math.random() < 0.5;
      if (p[i] + s > 81) up = false; if (p[i] - s < 52) up = true;
      p[i] += up ? s : -s;
      const sz = s === 0.5 ? 'ketvirtadaliu tono' : s === 1 ? '1 pustoniu' : s + ' pustoniais';
      return { p, d, what: `Pakeista ${ord(i)} nata (${sz} ${up ? 'aukščiau' : 'žemiau'}).` };
    }

    const m1 = h('div', { class: 'sk-m' }, '1 melodija', h('div', { class: 'sk-eq' }, [1, 2, 3, 4, 5].map(() => h('i'))));
    const m2 = h('div', { class: 'sk-m' }, '2 melodija', h('div', { class: 'sk-eq' }, [1, 2, 3, 4, 5].map(() => h('i'))));
    const msg = h('div', { class: 'sk-msg', 'aria-live': 'polite' });
    const ansB = ['Vienodos', 'Skirtingos'].map((t, i) => h('button', { class: 'btn', onclick: () => answer(i === 0) }, t));
    const repB = h('button', { class: 'btn alt', onclick: replay }, '↻ Klausyti dar');
    const dots = h('div', { class: 'sk-dots', 'aria-hidden': 'true' }, Array.from({ length: N }, () => h('i')));
    const game = h('div', { class: 'sk-wrap' }, h('div', { class: 'sk-ms' }, m1, m2), msg, h('div', { class: 'sk-ans' }, ansB), repB, dots);
    root._gen = () => { const a = genMelody(); return { a, b: changeMelody(a) }; };
    root._state = { get phase() { return phase; }, get trial() { return trial; }, get correct() { return correct; }, get cur() { return cur; }, NN, BEAT, N, NEED };

    function setBtns(on) { ansB.forEach(b => b.disabled = !on); repB.disabled = !on || reps <= 0; repB.style.display = P.rep ? '' : 'none'; }
    function status() { api.status(`Pora ${trial + 1}/${N} · Teisingai ${correct} · ${NN} natos · Tikslas ${NEED}/${N}`); }
    function schedule(m, at0, el) {
      let at = at0;
      m.p.forEach((p, i) => { const dur = m.d[i] * BEAT / 1000; tone(p, at, dur * 0.85); at += dur; });
      api.after(at0 * 1000, () => el.classList.add('on'));
      api.after(at * 1000, () => el.classList.remove('on'));
      return at;
    }
    function play() {
      phase = 'play'; setBtns(false); msg.className = 'sk-msg'; msg.textContent = 'Klausyk…';
      const end1 = schedule(cur.a, 0.3, m1);
      const end2 = schedule(cur.b, end1 + 0.9, m2);
      api.after(end2 * 1000 + 100, () => { phase = 'answer'; setBtns(true); msg.textContent = 'Ar melodijos vienodos?'; });
    }
    function next() {
      trial++;
      if (trial >= N) return finish();
      [...dots.children].forEach((d, i) => d.classList.toggle('cur', i === trial));
      const a = genMelody(), same = order[trial];
      cur = { a, b: same ? { p: a.p, d: a.d, what: '' } : changeMelody(a), same };
      reps = P.rep; status(); play();
    }
    function replay() { if (phase !== 'answer' || reps <= 0) return; reps--; play(); }
    function answer(saysSame) {
      if (phase !== 'answer') return;
      phase = 'fb'; setBtns(false);
      const ok = saysSame === cur.same; if (ok) correct++;
      dots.children[trial].classList.add(ok ? 'g' : 'b');
      msg.className = 'sk-msg ' + (ok ? 'good' : 'bad');
      msg.textContent = (ok ? 'Teisingai! ' : 'Ne. ') + (cur.same ? 'Melodijos buvo vienodos.' : cur.b.what);
      status();
      api.after(ok ? 1300 : 2300, next);
    }
    function finish() {
      phase = 'done';
      const pct = Math.round(correct / N * 100), t = `Teisingai ${correct} iš ${N}.`;
      correct >= NEED ? api.win(t, pct) : api.lose(t + ` Reikėjo bent ${NEED}.`, pct);
    }
    api.key(e => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'v' || k === '1') { e.preventDefault(); answer(true); }
      else if (k === 's' || k === '2') { e.preventDefault(); answer(false); }
      else if (k === 'r') replay();
    });

    const kinds = { note: 'pakeista nata', swap: 'sukeistos natos', time: 'pakeistas ritmas' };
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, `Išgirsi dvi ${NN} natų melodijas. Galimi skirtumai: ${P.types.map(t => kinds[t[0]]).join(', ')}.`),
      h('p', null, h('b', null, `Tikslas: bent ${NEED} teisingi atsakymai iš ${N}.`)),
      h('p', { class: 'note' }, 'Rekomenduojamos ausinės. Įsijunk garsą.'));
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      if (!audioInit()) { intro.append(h('p', { style: { color: 'var(--bad)', fontWeight: 600 } }, 'Šioje naršyklėje garsas nepasiekiamas. Pabandyk kitą naršyklę arba įrenginį.')); go.disabled = true; return; }
      intro.remove(); root.append(game); next();
    } }, 'Pradėti');
    intro.append(go);
    root.append(intro);
    api.status(`${NN} natos · Tikslas ${NEED}/${N}`);
    go.focus({ preventScroll: true });
    return () => { if (ctx) try { ctx.close(); } catch (e) {} };
  }
});
