/* Ritmas — išgirsk ir pamatyk ritmą, tada atkartok jį bakstelėdamas. Vertinama laiko paklaida milisekundėmis. */
IQ.register({
  id: 'ritmas',
  name: 'Ritmas',
  cat: 'judesys',
  desc: 'Išklausyk ritmą ir atkartok jį kuo tiksliau bakstelėdamas.',
  skill: 'Ritmo pojūtis',
  rules: '<p>Kompiuteris groja ritmą: kiekvienas smūgis skamba ir sumirksi dideliame būgne, o juostoje matyti smūgių išdėstymas (nuo 5 lygio juosta nerodoma — tik garsas ir mirksėjimas). Kai pasirodo „Tavo eilė“, bakstelėk būgną (arba spausk <b>tarpo</b> klavišą) tuo pačiu ritmu ir tempu. Pradėti gali, kada nori — vertinami tarpai tarp smūgių, ne pradžios momentas.</p>' +
    '<p>Paklaida — vidutinis tavo smūgių nuokrypis nuo tikrojo ritmo milisekundėmis. Užduotį įveiki, jei smūgių skaičius teisingas, nė vienas smūgis nenukrypo per toli nuo savo vietos (leistinas nuokrypis parodomas prieš pradedant), o vidutinė paklaida neviršija ribos. Turi 2 bandymus. Lygiai (smūgiai · tempas · riba): 1 lygis — 4–5 · 80 k/min · 160 ms; 2 lygis — 5–6, pusinės poros · 88 · 140 ms; 3 lygis — 6–7, punktyrinis ritmas · 96 · 120 ms; 4 lygis — 8–9, sinkopės · 100 · 100 ms; 5 lygis — 10–11 · 108 · 80 ms, be juostos; 6 lygis — 11–12, šešioliktinės · 112 · 65 ms, be juostos.</p>' +
    '<p>Valdymas: bakstelėk būgną pele ar pirštu arba spausk <b>tarpą</b>; <b>R</b> — klausyti dar kartą (kol nepradėjai).</p>',
  fmt: v => v + ' ms',
  lowerBetter: true,
  icon: '<ellipse cx="20" cy="15" rx="13" ry="5"/><path d="M7 15v12c0 3 6 5 13 5s13-2 13-5V15"/><path d="M11 5l7 8M29 5l-7 8"/>',
  brain: {
    r: ['cereb'], a: 'gp',
    about: 'Žaidimas lavina ritmo suvokimą ir tikslų judesių laikymą: girdėtą laiko raštą reikia išlaikyti atmintyje ir atkartoti milisekundžių tikslumu. Tokia laiko kontrolė siejama su smegenėlėmis ir baziniais branduoliais, o ritmo suvokimas — ir su papildoma motorine bei klausos žieve. Smegenėlės nuolat lygina numatytą judesio laiką su tikru ir jį koreguoja. Geras ritmo pojūtis padeda šokant, grojant, sportuojant, o tyrimai sieja jį ir su sklandesniu skaitymu bei kalba.',
    tip: 'Rask pastovų pulsą: mintyse skaičiuok „vienas-ir-du-ir“ ir dėk smūgius ant jo. Ilgus tarpus matuok pulsais, o ne „iš akies“.'
  },
  start(root, api) {
    const { h } = IQ;
    IQ.css('ritmas', `
      .ri-wrap{width:min(560px,94vw);display:flex;flex-direction:column;align-items:center;gap:14px}
      .ri-line{position:relative;width:100%;height:76px;background:var(--card2);border-radius:14px;overflow:hidden}
      .ri-line .bt{position:absolute;top:0;bottom:0;width:1px;background:var(--line)}
      .ri-line .pm{position:absolute;top:14px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--c,var(--brand));opacity:.55;transition:opacity .1s,transform .1s}
      .ri-line .pm.on{opacity:1;transform:scale(1.35)}
      .ri-line .um{position:absolute;top:44px;width:14px;height:14px;margin-left:-7px;border-radius:3px;background:var(--ink);transform:rotate(45deg)}
      .ri-line .um.bad{background:var(--bad);box-shadow:0 0 0 3px color-mix(in srgb,var(--bad) 35%,transparent)}
      .ri-line .cur{position:absolute;top:0;bottom:0;width:3px;margin-left:-1px;background:var(--accent2);left:0}
      .ri-line.hide .pm{opacity:0}
      .ri-line .hid{position:absolute;inset:0;display:grid;place-items:center;color:var(--muted);font-weight:600}
      .ri-pad{width:clamp(170px,52vw,230px);aspect-ratio:1;border-radius:50%;border:0;background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--c,var(--brand)) 70%,#fff),var(--c,var(--brand)));color:#fff;font-size:22px;font-weight:800;box-shadow:inset 0 -10px 0 rgba(0,0,0,.18),0 6px 0 color-mix(in srgb,var(--c,var(--brand)) 60%,#000);touch-action:manipulation;user-select:none;-webkit-user-select:none;transition:transform .06s,filter .06s}
      .ri-pad.on{transform:scale(.95) translateY(3px);filter:brightness(1.25)}
      .ri-pad.wait{filter:grayscale(.6) opacity(.65)}
      .ri-msg{min-height:1.6em;font-weight:600;font-size:18px;text-align:center}
      .ri-msg.good{color:var(--good)}.ri-msg.bad{color:var(--bad)}
      .ri-cnt{font-size:15px;color:var(--muted);min-height:1.4em}`);
    const L = api.level, T = api.task;
    // grid: vieneto dalis ketvirtinėje (2 = aštuntinės, 4 = šešioliktinės); opts: galimi tarpai vienetais ('p' = dviejų trumpų pora)
    const P = [
      { n: 4, bpm: 80, grid: 2, opts: [2, 2, 4], thr: 160, show: true },
      { n: 5, bpm: 88, grid: 2, opts: [2, 2, 4, 'p'], thr: 140, show: true },
      { n: 6, bpm: 96, grid: 2, opts: [2, 2, 4, 'p', 'd'], thr: 120, show: true },
      { n: 8, bpm: 100, grid: 2, opts: [1, 2, 2, 3, 'p'], thr: 100, show: true },
      { n: 10, bpm: 108, grid: 2, opts: [1, 1, 2, 2, 3], thr: 80, show: false },
      { n: 11, bpm: 112, grid: 4, opts: [2, 2, 3, 3, 4, 1, 6], thr: 65, show: false }][L];
    const N = P.n + (T >= 5 ? 1 : 0), BPM = P.bpm + T, THR = Math.round(P.thr * (1 - 0.01 * T));
    const UNIT = 60000 / BPM / P.grid, REPS = P.show ? Infinity : 1, ATTEMPTS = 2;
    const TOL = Math.round(Math.min(2 * THR, 0.75 * UNIT)); // didžiausias leistinas vieno smūgio nuokrypis
    let ctx = null, phase = 'intro', ons = [], taps = [], attempt = 0, best = null, reps = REPS, lastErr = null;

    function audioInit() {
      try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
      catch (e) { ctx = null; return false; }
    }
    function click(at, f, vol) {
      if (!ctx) return;
      try {
        const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.08);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.12);
      } catch (e) { /* be garso */ }
    }
    // ritmo generavimas: N smūgių = N-1 tarpų
    function gen() {
      for (;;) {
        const iv = [];
        while (iv.length < N - 1) {
          const o = IQ.pick(P.opts), left = N - 1 - iv.length;
          if (o === 'p') { if (left >= 2) iv.push(1, 1); continue; }
          if (o === 'd') { if (left >= 2) iv.push(3, 1); continue; }
          if (o === 1 && iv.length && iv[iv.length - 1] === 1 && (iv.length < 2 || iv[iv.length - 2] === 1)) continue; // ne daugiau 2 trumpų iš eilės
          iv.push(o);
        }
        const uniq = new Set(iv).size;
        if (uniq >= Math.min(2, N - 1)) { const on = [0]; iv.forEach(d => on.push(on[on.length - 1] + d * UNIT)); return on; }
      }
    }
    const line = h('div', { class: 'ri-line' + (P.show ? '' : ' hide') });
    const pad = h('button', { class: 'ri-pad wait', 'aria-label': 'Būgnas', onpointerdown: e => { e.preventDefault(); tap(performance.now()); } }, 'BAKST');
    const msg = h('div', { class: 'ri-msg', 'aria-live': 'polite' });
    const cnt = h('div', { class: 'ri-cnt' });
    const repB = h('button', { class: 'btn alt', onclick: replay }, '');
    const againB = h('button', { class: 'btn', onclick: () => { againB.style.display = 'none'; listen(); } }, 'Bandyti dar kartą');
    againB.style.display = 'none';
    const game = h('div', { class: 'ri-wrap' }, line, msg, pad, cnt, h('div', { class: 'row' }, repB, againB));
    root._state = { get phase() { return phase; }, get ons() { return ons; }, get taps() { return taps; }, get err() { return lastErr; }, get attempt() { return attempt; }, N, BPM, THR, UNIT };
    root._tap = t => tap(t);

    function drawLine(user) {
      line.innerHTML = '';
      const total = ons[ons.length - 1], mg = total * 0.06, span = total + 2 * mg;
      const x = t => ((t + mg) / span * 100) + '%';
      const beat = UNIT * P.grid;
      if (P.show || user) for (let b = 0; b <= total + 1; b += beat) line.append(h('i', { class: 'bt', style: { left: x(b) } }));
      ons.forEach(t => line.append(h('i', { class: 'pm', style: { left: x(t) } })));
      if (user) {
        line.classList.remove('hide');
        user.forEach(t => line.append(h('i', { class: 'um', style: { left: x(t) } })));
      } else if (!P.show) line.append(h('div', { class: 'hid' }, 'Klausyk ir žiūrėk į būgną'));
      const c = h('i', { class: 'cur', style: { left: x(0), opacity: 0 } }); line.append(c);
      return { c, x };
    }
    function repLabel() {
      repB.textContent = REPS === Infinity ? '↻ Klausyti dar' : `↻ Klausyti dar (${reps})`;
      repB.disabled = !(phase === 'ready' && taps.length === 0 && reps > 0);
    }
    function status() { api.status(`Bandymas ${attempt + 1}/${ATTEMPTS} · ${N} smūgių · ${BPM} k/min · Riba ${THR} ms`); }
    function play() {
      phase = 'play'; pad.classList.add('wait'); repLabel(); cnt.textContent = '';
      msg.className = 'ri-msg'; msg.textContent = 'Klausyk…';
      const { c, x } = drawLine(null);
      const marks = line.querySelectorAll('.pm'), t0 = 400;
      ons.forEach((t, i) => {
        click((t0 + t) / 1000, 1100, 0.35);
        api.after(t0 + t, () => { pad.classList.add('on'); marks[i].classList.add('on'); });
        api.after(t0 + t + 110, () => { pad.classList.remove('on'); marks[i].classList.remove('on'); });
      });
      const total = ons[ons.length - 1];
      if (P.show) api.after(t0, () => { c.style.opacity = 1; c.style.transition = `left ${total}ms linear`; c.style.left = x(total); });
      api.after(t0 + total + 400, () => {
        c.style.opacity = 0; phase = 'ready'; taps = []; pad.classList.remove('wait'); repLabel();
        msg.textContent = 'Tavo eilė — bakstelėk ritmą'; cnt.textContent = `0 / ${N}`;
      });
    }
    function listen() { reps = REPS; status(); play(); }
    function replay() { if (phase !== 'ready' || taps.length || reps <= 0) return; reps--; play(); }
    let toId = null;
    function tap(t) {
      if (phase !== 'ready' || api.ended) return;
      taps.push(t); click(0, 700, 0.3);
      pad.classList.add('on'); api.after(90, () => pad.classList.remove('on'));
      cnt.textContent = `${taps.length} / ${N}`; repLabel();
      if (toId) clearTimeout(toId);
      if (taps.length >= N) { phase = 'eval'; api.after(250, evaluate); return; }
      // jei ilgai nebaksnoji — vertiname tai, ką turime
      const maxGap = Math.max(...ons.slice(1).map((o, i) => o - ons[i]));
      toId = api.after(maxGap * 2 + 1200, () => { if (phase === 'ready') { phase = 'eval'; evaluate(); } });
    }
    function evaluate() {
      pad.classList.add('wait');
      const u = taps.map(t => t - taps[0]);
      let err = null, worst = 0;
      if (u.length === N) {
        // poslinkis — mediana (atsparus vienai klaidai); paklaida — vidutinis absoliutus nuokrypis
        const d = u.map((t, i) => t - ons[i]), sd = d.slice().sort((a, b) => a - b);
        const off = N % 2 ? sd[(N - 1) / 2] : (sd[N / 2 - 1] + sd[N / 2]) / 2;
        const dev = d.map(x => Math.abs(x - off));
        err = Math.round(dev.reduce((a, b) => a + b, 0) / N); worst = Math.round(Math.max(...dev));
        drawLine(u.map(t => t - off));
        line.querySelectorAll('.um').forEach((m, i) => { if (dev[i] > TOL) m.classList.add('bad'); });
      } else drawLine(u);
      lastErr = err; root._state.worst = worst;
      const okRhythm = err != null && worst <= TOL;
      if (okRhythm && (best == null || err < best)) best = err;
      const ok = okRhythm && err <= THR;
      attempt++;
      msg.className = 'ri-msg ' + (ok ? 'good' : 'bad');
      msg.textContent = err == null ? `Smūgių: ${u.length}, o reikėjo ${N}.` : !okRhythm ? `Smūgis ne vietoje: nuokrypis ${worst} ms (leidžiama ${TOL} ms).` : (ok ? `Puiku! Paklaida ${err} ms (riba ${THR}).` : `Paklaida ${err} ms — per daug (riba ${THR}).`);
      cnt.textContent = 'Taškai — tikras ritmas, rombai — tavo smūgiai.';
      phase = 'fb';
      if (ok) { phase = 'done'; api.after(900, () => api.win(`Paklaida ${err} ms (riba ${THR} ms), ${N} smūgių.`, err)); return; }
      if (attempt >= ATTEMPTS) {
        phase = 'done';
        api.after(1400, () => api.lose(best == null ? `Nepavyko teisingai atkartoti ritmo (${N} smūgių, kiekvienas ne toliau kaip ${TOL} ms nuo savo vietos).` : `Geriausia paklaida ${best} ms, o riba — ${THR} ms.`, best == null ? undefined : best));
        return;
      }
      againB.style.display = ''; status();
    }
    api.key(e => {
      if (e.key === ' ' || e.key === 'Enter') { if (phase !== 'ready') return; e.preventDefault(); if (!e.repeat) tap(performance.now()); }
      else if (e.key.toLowerCase() === 'r' && !e.repeat) replay();
    });

    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(540px, calc(100% - 20px))' } },
      h('p', null, `Išklausyk ${N} smūgių ritmą (${BPM} k/min) ir atkartok jį bakstelėdamas būgną arba spausdamas tarpą.${P.show ? '' : ' Ritmo juosta nerodoma.'}`),
      h('p', null, h('b', null, `Tikslas: ${N} smūgiai, vidutinė paklaida ne didesnė kaip ${THR} ms, o kiekvienas smūgis ne toliau kaip ${TOL} ms nuo savo vietos. Turi ${ATTEMPTS} bandymus.`)),
      h('p', { class: 'note' }, 'Įsijunk garsą (žaisti galima ir be jo — būgnas mirksi).'));
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      if (!audioInit()) api.toast('Garsas nepasiekiamas — sek mirksėjimą');
      intro.remove(); root.append(game); ons = gen(); listen();
    } }, 'Pradėti');
    intro.append(go);
    root.append(intro);
    api.status(`${N} smūgių · ${BPM} k/min · Riba ${THR} ms`);
    go.focus({ preventScroll: true });
    return () => { if (ctx) try { ctx.close(); } catch (e) {} };
  }
});
