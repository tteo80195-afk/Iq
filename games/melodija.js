/* Melodijos atmintis — išgirsk melodiją ksilofonu ir atkartok ją. Aukščiausiuose lygiuose klavišai nešviečia. */
IQ.register({
  id: 'melodija',
  name: 'Melodijos atmintis',
  cat: 'klausa',
  desc: 'Išklausyk trumpą melodiją ksilofonu ir atkartok ją klavišais.',
  skill: 'Klausos atmintis',
  rules: '<p>Kompiuteris groja trumpą melodiją ksilofonu. Kai pasirodo „Tavo eilė“, spausk tuos pačius klavišus ta pačia tvarka (ritmas nesvarbu). Žemesniuose lygiuose grojamas klavišas užsidega, todėl padeda ir akys; nuo <b>5 lygio</b> klavišai nebešviečia (parodoma tik pirmoji nata) — melodiją reikia atpažinti vien iš klausos. Kairėje žemiausi garsai, dešinėje — aukščiausi.</p>' +
    '<p>Užduotį sudaro 3 melodijos; ją įveiki, jei be klaidų atkartoji bent 2. Suklydus parodoma teisinga melodija. Kol dar nepradėjai kartoti, melodiją galima išklausyti dar kartą (6 lygyje — ne). Lygiai: 1 lygis — 5 klavišai, 3–4 natos; 2 lygis — 5 klavišai, 4–5 natos; 3 lygis — 6 klavišai, 5–6 natos; 4 lygis — 7 klavišai, 6–7 natos, greičiau; 5 lygis — 6 klavišai be švieselių, 4–5 natos; 6 lygis — 8 klavišai be švieselių, 5–6 natos su didesniais šuoliais. Antroje lygio pusėje melodija viena nata ilgesnė.</p>' +
    '<p>Valdymas: pele ar pirštu, arba klavišai <b>1–8</b> iš kairės; <b>R</b> — klausyti dar kartą. Rekomenduojamos ausinės.</p>',
  fmt: v => v + '/3',
  icon: '<rect x="5" y="9" width="5" height="24" rx="1.5"/><rect x="13" y="11" width="5" height="20" rx="1.5"/><rect x="21" y="13" width="5" height="16" rx="1.5"/><rect x="29" y="15" width="5" height="12" rx="1.5"/>',
  brain: {
    r: ['temporal', 'pfc'], a: 'ga',
    about: 'Žaidimas lavina klausos (tonų) darbinę atmintį: reikia išlaikyti galvoje natų seką ir susieti kiekvieną garsą su jo vieta skalėje. Melodijų suvokimas siejamas su smilkininės skilties klausos žieve (ypač dešiniąja), o sekos išlaikymas — su kaktinės skilties darbinės atminties tinklu. Aukščiausiuose lygiuose klavišai nešviečia, todėl tenka remtis vien santykine klausa — tai, ką muzikantai treniruoja diktantais. Geresnė klausos atmintis padeda įsiminti melodijas, frazes svetima kalba ir žodžiu pasakytus nurodymus.',
    tip: 'Sek melodijos kontūrą: ar ji kyla, leidžiasi, šokinėja? Įsimink ją kaip „aukštyn-aukštyn-žemyn“, o pirmąją natą naudok kaip atskaitos tašką.'
  },
  start(root, api) {
    const { h } = IQ;
    IQ.css('melodija', `
      .me-wrap{width:min(580px,96vw);display:flex;flex-direction:column;align-items:center;gap:14px}
      .me-x{display:flex;gap:clamp(4px,1.6vw,10px);align-items:center;justify-content:center;width:100%;height:clamp(170px,46vw,230px);padding:10px clamp(6px,2vw,14px);background:color-mix(in srgb,var(--ink) 8%,var(--card2));border-radius:18px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
      .me-k{flex:1 1 0;max-width:62px;border:0;border-radius:10px;background:var(--kc);position:relative;padding:0 0 8px;display:flex;align-items:flex-end;justify-content:center;font-weight:800;font-size:15px;color:rgba(255,255,255,.9);box-shadow:inset 0 -6px 0 rgba(0,0,0,.18),0 2px 0 rgba(0,0,0,.15);filter:saturate(.75) brightness(.92);transition:transform .08s,filter .08s,box-shadow .08s}
      .me-k::before,.me-k::after{content:'';position:absolute;left:50%;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:rgba(0,0,0,.25)}
      .me-k::before{top:12%}.me-k::after{bottom:24%}
      .me-k.on{filter:saturate(1.2) brightness(1.18);transform:scale(1.06);box-shadow:0 0 0 3px var(--card),0 0 22px var(--kc)}
      .me-k.bad{box-shadow:0 0 0 4px var(--bad)}
      .me-x.wait .me-k{cursor:default}
      .me-msg{min-height:1.6em;font-weight:600;font-size:18px;text-align:center}
      .me-msg.good{color:var(--good)}.me-msg.bad{color:var(--bad)}
      .me-prog{display:flex;gap:6px;min-height:14px}
      .me-prog i{width:12px;height:12px;border-radius:50%;background:var(--card2);border:1.5px solid var(--line)}
      .me-prog i.f{background:var(--c,var(--brand));border-color:var(--c,var(--brand))}
      .me-rounds{display:flex;gap:8px}
      .me-rounds span{padding:4px 12px;border-radius:999px;background:var(--card2);font-weight:600;font-size:14px;color:var(--muted)}
      .me-rounds span.g{background:color-mix(in srgb,var(--good) 25%,var(--card));color:var(--ink)}
      .me-rounds span.b{background:color-mix(in srgb,var(--bad) 22%,var(--card));color:var(--ink)}`);
    const L = api.level, T = api.task;
    const P = [
      { k: 5, lit: true, len: 3, ms: 650, rep: 2, step: 0 },
      { k: 5, lit: true, len: 4, ms: 560, rep: 1, step: 0 },
      { k: 6, lit: true, len: 5, ms: 500, rep: 1, step: 0 },
      { k: 7, lit: true, len: 6, ms: 430, rep: 1, step: 0 },
      { k: 6, lit: false, len: 4, ms: 560, rep: 1, step: 2 },
      { k: 8, lit: false, len: 5, ms: 480, rep: 0, step: 4 }][L];
    const LEN = P.len + (T >= 5 ? 1 : 0), MS = Math.round(P.ms * (1 - 0.012 * T));
    const ROUNDS = 3, NEED = 2;
    const SCALES = { 5: [72, 74, 76, 79, 81], 6: [72, 74, 76, 77, 79, 81], 7: [72, 74, 76, 77, 79, 81, 83], 8: [72, 74, 76, 77, 79, 81, 83, 84] };
    const FREQ = SCALES[P.k].map(m => 440 * Math.pow(2, (m - 69) / 12));
    const COLS = ['#e5484d', '#f07020', '#e8a100', '#20a464', '#0fa5a5', '#1f7aec', '#7b5de5', '#d6127e'];
    let ctx = null, mel = [], pos = 0, round = 0, wins = 0, reps = P.rep, phase = 'intro', res = [];

    function audioInit() {
      try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
      catch (e) { ctx = null; return false; }
    }
    function note(i, at) {
      if (!ctx) return;
      try {
        const t = ctx.currentTime + (at || 0);
        for (const [m, v, d] of [[1, 0.32, 0.9], [4, 0.05, 0.22], [10, 0.015, 0.05]]) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine'; o.frequency.setValueAtTime(FREQ[i] * m, t);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, t + d);
          o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d + 0.05);
        }
      } catch (e) { /* be garso */ }
    }

    const xylo = h('div', { class: 'me-x wait' });
    const keys = FREQ.map((f, i) => {
      const k = h('button', { class: 'me-k', 'aria-label': 'Klavišas ' + (i + 1), style: { '--kc': COLS[i], height: (100 - i * (42 / (P.k - 1))) + '%' }, onpointerdown: e => { e.preventDefault(); press(i); } }, String(i + 1));
      k.addEventListener('click', e => { if (e.detail === 0) press(i); });
      xylo.append(k); return k;
    });
    const msg = h('div', { class: 'me-msg', 'aria-live': 'polite' });
    const prog = h('div', { class: 'me-prog', 'aria-hidden': 'true' });
    const rounds = h('div', { class: 'me-rounds' }, Array.from({ length: ROUNDS }, (_, i) => h('span', null, (i + 1) + ' melodija')));
    const repB = h('button', { class: 'btn alt', onclick: replay }, '');
    const listenB = h('button', { class: 'btn', onclick: () => { if (phase === 'free') playRound(); } }, 'Klausyti melodijos');
    const game = h('div', { class: 'me-wrap' }, rounds, msg, xylo, prog, h('div', { class: 'row' }, listenB, repB));
    root._state = { get phase() { return phase; }, get mel() { return mel; }, get pos() { return pos; }, get round() { return round; }, get wins() { return wins; }, P, LEN, MS, get audio() { return !!ctx; } };

    function flash(i, ms, cls) {
      const k = keys[i]; k.classList.add(cls || 'on');
      api.after(ms, () => k.classList.remove(cls || 'on'));
    }
    function repLabel() {
      repB.textContent = `↻ Klausyti dar (${reps})`;
      repB.style.display = P.rep ? '' : 'none';
      repB.disabled = !(phase === 'input' && pos === 0 && reps > 0);
    }
    function status() { api.status(`Melodija ${round + 1}/${ROUNDS} · ${LEN} natos · Atkartota ${wins} · Tikslas ${NEED}/${ROUNDS}`); }
    function drawProg() { prog.innerHTML = ''; for (let i = 0; i < LEN; i++) prog.append(h('i', { class: i < pos ? 'f' : '' })); }

    function makeMelody() {
      const m = [IQ.rand(P.k)];
      while (m.length < LEN) {
        const prev = m[m.length - 1]; let n;
        if (!P.step) { do n = IQ.rand(P.k); while (n === prev || (m.length > 1 && n === m[m.length - 2] && Math.random() < 0.5)); }
        else { do { const s = 1 + IQ.rand(P.step); n = prev + (Math.random() < 0.5 ? -s : s); } while (n < 0 || n >= P.k || (m.length > 1 && n === m[m.length - 2] && Math.random() < 0.6)); }
        m.push(n);
      }
      return m;
    }
    // groja melodiją; showAll — rodyti visas natas (demonstracija po klaidos)
    function playMel(showAll, done) {
      phase = 'play'; xylo.classList.add('wait'); repLabel(); listenB.style.display = 'none';
      const step = MS / 1000;
      mel.forEach((n, j) => {
        note(n, 0.3 + j * step);
        if (showAll || P.lit || j === 0) api.after(300 + j * MS, () => flash(n, MS * 0.7));
      });
      api.after(300 + mel.length * MS + 150, done);
    }
    function startInput() {
      phase = 'input'; pos = 0; xylo.classList.remove('wait'); drawProg(); repLabel();
      msg.className = 'me-msg'; msg.textContent = 'Tavo eilė';
    }
    function playRound() {
      msg.className = 'me-msg'; msg.textContent = 'Klausyk…'; status();
      playMel(false, startInput);
    }
    function newRound() {
      mel = makeMelody(); reps = P.rep; pos = 0; drawProg(); status();
      if (P.lit) { api.after(500, playRound); msg.className = 'me-msg'; msg.textContent = 'Klausyk…'; listenB.style.display = 'none'; }
      else { // be švieselių: leidžiama išbandyti klavišus
        phase = 'free'; xylo.classList.remove('wait'); listenB.style.display = ''; repLabel();
        msg.className = 'me-msg'; msg.textContent = 'Gali išbandyti klavišus. Pasiruošęs? Spausk „Klausyti melodijos“.';
      }
    }
    function replay() {
      if (phase !== 'input' || pos !== 0 || reps <= 0) return;
      reps--; playRound();
    }
    function press(i) {
      if (api.ended) return;
      if (phase === 'free') { note(i); flash(i, 200); return; }
      if (phase !== 'input') return;
      note(i); flash(i, 220);
      if (i !== mel[pos]) {
        phase = 'fb'; xylo.classList.add('wait'); repLabel();
        flash(i, 900, 'bad');
        msg.className = 'me-msg bad'; msg.textContent = 'Klaida! Štai teisinga melodija:';
        api.after(1000, () => playMel(true, () => endRound(false)));
        return;
      }
      pos++; drawProg(); repLabel();
      if (pos === mel.length) {
        phase = 'fb'; xylo.classList.add('wait');
        msg.className = 'me-msg good'; msg.textContent = 'Teisingai!';
        api.after(700, () => endRound(true));
      }
    }
    function endRound(ok) {
      if (ok) wins++;
      res.push(ok); rounds.children[round].classList.add(ok ? 'g' : 'b');
      round++;
      const left = ROUNDS - round;
      if (wins >= NEED || wins + left < NEED) {
        phase = 'done'; xylo.classList.add('wait');
        const t = `Be klaidų atkartojai ${wins} iš ${round} melodijų (${LEN} natos).`;
        api.after(500, () => wins >= NEED ? api.win(t, wins) : api.lose(t + ` Reikėjo ${NEED}.`, wins));
        return;
      }
      api.after(500, newRound);
    }
    api.key(e => {
      if (e.repeat) return;
      const d = +e.key;
      if (d >= 1 && d <= P.k) { e.preventDefault(); press(d - 1); }
      else if (e.key.toLowerCase() === 'r') replay();
    });

    const how = P.lit ? 'Grojami klavišai užsidegs.' : 'Klavišai nešvies (užsidegs tik pirmoji nata) — klausyk atidžiai.';
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(540px, calc(100% - 20px))' } },
      h('p', null, `Išklausyk ${LEN} natų melodiją ${P.k} klavišų ksilofonu ir atkartok ją. ${how}`),
      h('p', null, h('b', null, `Tikslas: be klaidų atkartoti ${NEED} iš ${ROUNDS} melodijų.`)),
      h('p', { class: 'note' }, 'Rekomenduojamos ausinės. Įsijunk garsą.'));
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      const okA = audioInit();
      if (!okA && !P.lit) { intro.append(h('p', { style: { color: 'var(--bad)', fontWeight: 600 } }, 'Šioje naršyklėje garsas nepasiekiamas, o šiame lygyje be jo žaisti neįmanoma. Pabandyk kitą naršyklę arba žemesnį lygį.')); go.disabled = true; return; }
      if (!okA) api.toast('Garsas nepasiekiamas — žaisk pagal švieseles');
      intro.remove(); root.append(game); newRound();
    } }, 'Pradėti');
    intro.append(go);
    root.append(intro);
    api.status(`${P.k} klavišai · ${LEN} natos · Tikslas ${NEED}/${ROUNDS}`);
    go.focus({ preventScroll: true });
    return () => { if (ctx) try { ctx.close(); } catch (e) {} };
  }
});
