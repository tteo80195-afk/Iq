/* Vidinis laikrodis — sustabdyk laikmatį po N sekundžių jo nematydamas; aukštesniuose lygiuose ir „tęsk ritmą be metronomo“. */
IQ.register({
  id: 'laikas',
  name: 'Vidinis laikrodis',
  cat: 'judesys',
  desc: 'Sustabdyk nematomą laikmatį lygiai po nurodyto sekundžių skaičiaus.',
  skill: 'Laiko pojūtis',
  rules: '<p><b>Laiko atkarpa.</b> Paspausk „Pradėti“, o tada „Stop“, kai manai, kad praėjo nurodytas sekundžių skaičius. Laikmatis nerodomas — tik po bandymo pamatysi, kiek iš tiesų praėjo.</p>' +
    '<p><b>Tęsk ritmą</b> (nuo 4 lygio, 2-as ir 4-as bandymai). Metronomas skamba ir mirksi kelis kartus, tada nutyla. Tęsk bakstelėdamas tuo pačiu tempu nurodytą smūgių skaičių. Vertinama, kiek tavo smūgiai nukrypo nuo tikrojo tempo (pirmasis tavo smūgis — atskaitos taškas).</p>' +
    '<p>Užduotį sudaro 5 bandymai; ją įveiki, jei vidutinė paklaida (procentais nuo laiko) neviršija ribos. Sunkumas (sekundės · riba): 1 lygis — 3–5 s · 25 %; 2 lygis — 4–7 s · 20 %; 3 lygis — 5–10 s · 15 %; 4 lygis — 6–12 s · 11 % + ritmas 700 ms × 6; 5 lygis — 8–16 s · 8 % + ritmas 600 ms × 8; 6 lygis — 10–20 s · 5 % + ritmas 900 ms × 10. Kiekvienoje paskesnėje lygio užduotyje riba šiek tiek griežtesnė.</p>' +
    '<p>Valdymas: didelis mygtukas arba <b>tarpas</b> / <b>Enter</b>.</p>',
  fmt: v => v.toFixed(1).replace('.', ',') + ' %',
  lowerBetter: true,
  icon: '<circle cx="20" cy="22" r="13"/><path d="M20 22V14M16 4h8M20 4v5M31 10l2-2"/>',
  brain: {
    r: ['cereb', 'pfc'], a: 'gp',
    about: 'Žaidimas lavina vidinį laikrodį — gebėjimą be laikrodžio įvertinti sekundžių trukmę ir išlaikyti pastovų tempą. Trumpų intervalų (iki sekundės) laikymas siejamas su smegenėlėmis, o ilgesnių — su baziniais branduoliais ir kaktinės skilties dėmesio bei darbinės atminties tinklu. Ritmo tęsimas be metronomo yra klasikinis smegenėlių funkcijos tyrimo uždavinys. Tikslesnis laiko pojūtis padeda muzikoje, sporte, vairuojant ir planuojant kasdienius veiksmus.',
    tip: 'Skaičiuok tolygiu tempu, pavyzdžiui „vienas-tūkstantis, du-tūkstantis…“, ir nesiblaškyk. Tęsdamas ritmą judink koją ar galvą kartu su metronomu ir išlaikyk tą patį judesį jam nutilus.'
  },
  start(root, api) {
    const { h } = IQ;
    IQ.css('laikas', `
      .la-wrap{width:min(520px,94vw);display:flex;flex-direction:column;align-items:center;gap:14px}
      .la-goal{font-size:clamp(22px,6vw,30px);font-weight:800;text-align:center;line-height:1.2;min-height:2.4em;display:grid;place-items:center}
      .la-btn{width:clamp(170px,52vw,220px);aspect-ratio:1;border-radius:50%;border:0;font-size:26px;font-weight:800;color:#fff;background:var(--c,var(--brand));box-shadow:inset 0 -10px 0 rgba(0,0,0,.18);touch-action:manipulation;user-select:none;-webkit-user-select:none;transition:transform .06s,filter .06s}
      .la-btn.stop{background:var(--accent)}
      .la-btn.on{transform:scale(.95);filter:brightness(1.2)}
      .la-btn:disabled{filter:grayscale(.7);opacity:.6}
      .la-beat{width:22px;height:22px;border-radius:50%;background:var(--card2);border:2px solid var(--line);transition:background .05s}
      .la-beat.on{background:var(--accent2);border-color:var(--accent2)}
      .la-msg{min-height:3em;font-weight:600;font-size:17px;text-align:center}
      .la-bar{position:relative;width:100%;height:30px;background:var(--card2);border-radius:10px;overflow:hidden}
      .la-bar .tg{position:absolute;top:0;bottom:0;width:3px;margin-left:-1px;background:var(--ink)}
      .la-bar .ok{position:absolute;top:0;bottom:0;background:color-mix(in srgb,var(--good) 30%,transparent)}
      .la-bar .me{position:absolute;top:5px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:var(--accent);border:2px solid var(--card)}
      .la-tries{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;width:100%}
      .la-tries div{background:var(--card2);border-radius:10px;padding:6px 2px;text-align:center;font-size:13px;color:var(--muted);line-height:1.3}
      .la-tries div b{display:block;font-size:16px;color:var(--ink)}
      .la-tries div.cur{outline:2px solid var(--c,var(--brand))}
      .la-tries div.g b{color:var(--good)}.la-tries div.b b{color:var(--bad)}`);
    const L = api.level, T = api.task;
    const P = [
      { r: [3, 5], thr: 25 }, { r: [4, 7], thr: 20 }, { r: [5, 10], thr: 15 },
      { r: [6, 12], thr: 11, I: 700, M: 6 }, { r: [8, 16], thr: 8, I: 600, M: 8 }, { r: [10, 20], thr: 5, I: 900, M: 10 }][L];
    const THR = Math.round(P.thr * (1 - 0.012 * T) * 10) / 10, TRIES = 5, CLICKS = 6;
    const kinds = Array.from({ length: TRIES }, (_, i) => P.I && i % 2 === 1 ? 'cont' : 'prod');
    // skirtingos trukmės kiekvienam bandymui
    const secs = IQ.shuffle(Array.from({ length: P.r[1] - P.r[0] + 1 }, (_, i) => P.r[0] + i));
    while (secs.length < TRIES) secs.push(P.r[0] + IQ.rand(P.r[1] - P.r[0] + 1));
    const fmt1 = v => v.toFixed(1).replace('.', ',');
    let ctx = null, tr = 0, phase = 'intro', t0 = 0, lastClick = 0, taps = [], errs = [], autoT = null;

    function audioInit() {
      try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
      catch (e) { ctx = null; return false; }
    }
    function click(at, f, vol) {
      if (!ctx) return;
      try {
        const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.11);
      } catch (e) { /* be garso */ }
    }

    const goal = h('div', { class: 'la-goal', 'aria-live': 'polite' });
    const beat = h('div', { class: 'la-beat', 'aria-hidden': 'true' });
    const btn = h('button', { class: 'la-btn', onpointerdown: e => { e.preventDefault(); press(performance.now()); } }, 'Pradėti');
    btn.addEventListener('click', e => { if (e.detail === 0) press(performance.now()); });
    const msg = h('div', { class: 'la-msg', 'aria-live': 'polite' });
    const bar = h('div', { class: 'la-bar' }); bar.style.visibility = 'hidden';
    const tries = h('div', { class: 'la-tries' }, kinds.map((k, i) => h('div', null, (i + 1) + '. ' + (k === 'prod' ? secs[i] + ' s' : 'ritmas'), h('b', null, '—'))));
    const nextB = h('button', { class: 'btn', onclick: () => { nextB.style.display = 'none'; setup(); btn.focus({ preventScroll: true }); } }, 'Kitas bandymas');
    nextB.style.display = 'none';
    const game = h('div', { class: 'la-wrap' }, tries, goal, beat, btn, bar, msg, nextB);
    root._state = { get phase() { return phase; }, get tr() { return tr; }, get kind() { return kinds[tr]; }, get sec() { return secs[tr]; }, get lastClick() { return lastClick; }, get errs() { return errs; }, I: P.I, M: P.M, THR };
    root._press = t => press(t);

    function status() { api.status(`Bandymas ${Math.min(tr + 1, TRIES)}/${TRIES} · Riba ${fmt1(THR)} %` + (errs.length ? ` · Vidurkis ${fmt1(errs.reduce((a, b) => a + b, 0) / errs.length)} %` : '')); }
    function setup() {
      [...tries.children].forEach((d, i) => d.classList.toggle('cur', i === tr));
      bar.style.visibility = 'hidden'; msg.textContent = ''; status();
      btn.disabled = false; btn.className = 'la-btn';
      if (kinds[tr] === 'prod') {
        phase = 'wait'; beat.style.display = 'none';
        goal.textContent = `Sustabdyk po ${secs[tr]} s`;
        btn.textContent = 'Pradėti';
      } else {
        phase = 'cwait'; beat.style.display = '';
        goal.textContent = `Tęsk ritmą: ${P.M} smūgių`;
        btn.textContent = 'Metronomas';
        msg.textContent = `Metronomas suskambės ${CLICKS} kartus (gali baksnoti kartu). Jam nutilus, tęsk dar ${P.M} smūgių tuo pačiu tempu.`;
      }
    }
    function press(t) {
      if (api.ended) return;
      btn.classList.add('on'); api.after(90, () => btn.classList.remove('on'));
      if (phase === 'wait') {           // laiko atkarpos pradžia
        phase = 'run'; t0 = t; btn.textContent = 'Stop'; btn.classList.add('stop'); msg.textContent = 'Skaičiuok mintyse…';
        click(0, 660, 0.25);
        autoT = api.after(secs[tr] * 3000, () => { if (phase === 'run') press(t0 + secs[tr] * 3000); });
      } else if (phase === 'run') {
        if (t - t0 < 300) return;
        click(0, 520, 0.25);
        const el = (t - t0) / 1000, err = Math.min(100, Math.abs(el - secs[tr]) / secs[tr] * 100);
        const sign = el >= secs[tr] ? '+' : '−';
        showBar(el / (secs[tr] * 2), secs[tr]);
        done(err, `Tikslas ${secs[tr]} s · praėjo ${fmt1(el)} s (${sign}${fmt1(err)} %)`);
      } else if (phase === 'cwait') {   // metronomo pradžia
        phase = 'metro'; btn.disabled = true; taps = []; btn.textContent = 'Klausyk';
        const start = performance.now() + 500;
        for (let j = 0; j < CLICKS; j++) {
          click(0.5 + j * P.I / 1000, j ? 880 : 1100, 0.35);
          api.after(500 + j * P.I, () => beat.classList.add('on'));
          api.after(500 + j * P.I + 100, () => beat.classList.remove('on'));
        }
        lastClick = start + (CLICKS - 1) * P.I;
        api.after(500 + (CLICKS - 1) * P.I - 250, () => { btn.disabled = false; btn.textContent = 'Bakst'; });
        api.after(500 + (CLICKS - 1) * P.I + P.I * 0.4, () => { if (phase === 'metro') { phase = 'cont'; goal.textContent = `Tęsk: 0 / ${P.M}`; armTimeout(); } });
      } else if (phase === 'metro' || phase === 'cont') {
        click(0, 600, 0.22);
        if (t < lastClick + P.I * 0.4) return;   // baksnojimas kartu su metronomu neskaičiuojamas
        phase = 'cont'; taps.push(t); goal.textContent = `Tęsk: ${taps.length} / ${P.M}`;
        if (taps.length >= P.M) return evalCont();
        armTimeout();
      }
    }
    function armTimeout() {
      if (autoT) clearTimeout(autoT);
      autoT = api.after(P.I * 3 + 1500, () => { if (phase === 'cont') evalCont(); });
    }
    function evalCont() {
      phase = 'fb';
      let err = 100, text;
      if (taps.length >= P.M) {
        let s = 0;
        for (let k = 1; k < P.M; k++) s += Math.abs(taps[k] - taps[0] - k * P.I);
        err = Math.min(100, s / (P.M - 1) / (P.I * P.M / 2) * 100);
        const iti = (taps[P.M - 1] - taps[0]) / (P.M - 1);
        text = `Tempas: tavo ${Math.round(iti)} ms, tikras ${P.I} ms · paklaida ${fmt1(err)} %`;
        showBar(0.5 + (iti - P.I) / P.I * 2.5, null, iti);
      } else text = `Per mažai smūgių (${taps.length} iš ${P.M}) — paklaida 100 %.`;
      done(err, text);
    }
    function showBar(frac, sec, iti) {
      bar.innerHTML = ''; bar.style.visibility = '';
      const tol = THR / 100;
      const okW = sec != null ? tol * 50 : tol * 250;
      bar.append(h('i', { class: 'ok', style: { left: (50 - okW) + '%', width: (2 * okW) + '%' } }), h('i', { class: 'tg', style: { left: '50%' } }),
        h('i', { class: 'me', style: { left: Math.max(2, Math.min(98, frac * 100)) + '%' } }));
    }
    function done(err, text) {
      phase = 'fb'; btn.disabled = true; btn.className = 'la-btn'; btn.textContent = '✓';
      if (autoT) { clearTimeout(autoT); autoT = null; }
      err = Math.round(err * 10) / 10; errs.push(err);
      const cell = tries.children[tr]; cell.querySelector('b').textContent = fmt1(err) + ' %'; cell.classList.add(err <= THR ? 'g' : 'b');
      msg.textContent = text;
      tr++; status();
      if (tr >= TRIES) {
        phase = 'done';
        const mean = Math.round(errs.reduce((a, b) => a + b, 0) / TRIES * 10) / 10;
        const t = `Vidutinė paklaida ${fmt1(mean)} % (riba ${fmt1(THR)} %).`;
        api.after(1200, () => mean <= THR ? api.win(t, mean) : api.lose(t, mean));
        return;
      }
      nextB.style.display = ''; nextB.focus({ preventScroll: true });
    }
    api.key(e => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      if (!['wait', 'run', 'cwait', 'metro', 'cont'].includes(phase)) return;
      if (e.target === nextB && nextB.style.display !== 'none') return;
      e.preventDefault(); if (!e.repeat && !btn.disabled) press(performance.now());
    });

    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, `5 bandymai: sustabdyk nematomą laikmatį po ${P.r[0]}–${P.r[1]} s` + (P.I ? `, o 2-ame ir 4-ame bandyme tęsk metronomo ritmą (${P.I} ms, ${P.M} smūgių).` : '.')),
      h('p', null, h('b', null, `Tikslas: vidutinė paklaida ne didesnė kaip ${fmt1(THR)} %.`)),
      h('p', { class: 'note' }, 'Nežiūrėk į laikrodį — pasitikėk vidiniu laiko pojūčiu.'));
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      audioInit(); // garsas nebūtinas
      intro.remove(); root.append(game); setup();
    } }, 'Pradėti');
    intro.append(go);
    root.append(intro);
    api.status(`5 bandymai · Riba ${fmt1(THR)} %`);
    go.focus({ preventScroll: true });
    return () => { if (ctx) try { ctx.close(); } catch (e) {} };
  }
});
