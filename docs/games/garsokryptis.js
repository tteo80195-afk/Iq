/* Garso kryptis — su ausinėmis atpažink, iš kurios pusės (ir kur judėdamas) sklido garsas. */
(function () {
  // padėtys (azimutas laipsniais: −90 — visai kairėje, 0 — priekyje, 90 — visai dešinėje)
  const POS = [[-90, 0, 90], [-60, 0, 60], [-90, -45, 0, 45, 90], [-60, -30, 0, 30, 60], [-90, -60, -30, 0, 30, 60, 90], [-60, -40, -20, 0, 20, 40, 60]];
  const P = { move: [0, 0, 0, 0, 4, 5], need: [8, 8, 8, 8, 7, 7], rep: [Infinity, Infinity, 3, 2, 1, 1], dur: [0.6, 0.5, 0.45, 0.4, 0.35, 0.3], rove: [0, 0, 0, 1, 1, 1] };
  const N = 10, KINDS = ['triukšmas', 'tonas', 'akordas'];
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // erdvinis garsas: garsumo skirtumas (StereoPanner) ir laiko skirtumas tarp ausų (Woodworth formulė, galvos spindulys 8,75 cm)
  function spat(az) {
    const th = Math.abs(az) * Math.PI / 180, itd = 0.0875 / 343 * (th + Math.sin(th));
    return { pan: 0.8 * Math.sin(az * Math.PI / 180), dl: az > 0 ? itd : 0, dr: az < 0 ? itd : 0, itd: Math.sign(az) * itd };
  }
  function gen(L, T, r) {
    const ps = POS[L], k = ps.length, mv = P.move[L], out = [];
    const st = []; while (st.length < N - mv) st.push(...shuf([...Array(k).keys()], r).slice(0, Math.min(k, N - mv - st.length)));
    st.forEach(a => out.push({ a, b: a }));
    for (let i = 0; i < mv; i++) {   // judantis garsas: bent per 2 padėtis
      let a, b; do { a = Math.floor(r() * k); b = Math.floor(r() * k); } while (Math.abs(a - b) < 2);
      out.push({ a, b });
    }
    shuf(out, r);
    const dur = P.dur[L] * (1 - 0.03 * T);
    return out.map(o => ({ ...o, az0: ps[o.a], az1: ps[o.b], moving: o.a !== o.b,
      kind: L === 0 ? (r() < 0.5 ? 0 : 2) : Math.floor(r() * 3), f: 300 + Math.round(r() * 500),
      dur: o.a !== o.b ? 1.2 - 0.02 * T : dur, vol: P.rove[L] && T >= 3 ? 0.75 + 0.25 * r() : 1 }));
  }
  const check = (tr, ans) => tr.moving ? ans.length === 2 && ans[0] === tr.a && ans[1] === tr.b : ans.length === 1 && ans[0] === tr.a;
  let calOK = false;   // ausinių patikra galioja iki puslapio perkrovimo

  IQ.register({
    id: 'garsokryptis',
    name: 'Garso kryptis',
    cat: 'klausa',
    desc: 'Su ausinėmis išgirsk garsą ir pasakyk, iš kur jis sklido — o aukštesniuose lygiuose, iš kur į kur judėjo.',
    skill: 'Erdvinė klausa',
    rules: '<p><b>Reikia ausinių</b> (laidinių arba belaidžių), uždėtų teisingai: L — kairėje ausyje. Per telefono garsiakalbį kryptis beveik negirdima. Prieš pirmą užduotį trumpai patikrinsime, ar girdi kairę ir dešinę pusę.</p>' +
      '<p>Skamba trumpas garsas (triukšmas, tonas arba akordas). Spustelėk padėtį lanke, iš kurios jis sklido. Jei garsas <b>judėjo</b>, spustelėk dvi padėtis: pradžią ir pabaigą. Kryptis sukuriama dviem būdais, kaip girdime tikrovėje: garsumo skirtumu tarp ausų ir labai mažu (iki 0,66 ms) laiko skirtumu.</p>' +
      '<p>Užduotį sudaro 10 garsų. 1 lygis — 3 padėtys (kairė, centras, dešinė), tikslas 8/10; 2 lygis — 3 padėtys arčiau centro (±60°), 8/10; 3 lygis — 5 padėtys kas 45°, 8/10, 3 pakartojimai; 4 lygis — 5 padėtys kas 30°, kintantis garsumas, 8/10, 2 pakartojimai; 5 lygis — 7 padėtys kas 30°, 4 garsai iš 10 juda, 7/10, 1 pakartojimas; 6 lygis — 7 padėtys kas 20°, pusė garsų juda, 7/10, 1 pakartojimas. Paskesnėse lygio užduotyse garsai trumpesni.</p>' +
      '<p>Valdymas: mygtukai lanke arba klavišai <b>1…7</b> iš kairės į dešinę, <b>R</b> — klausyti dar kartą.</p>',
    unit: '%',
    icon: '<circle cx="20" cy="24" r="7"/><path d="M13 24h-2M27 24h2"/><path d="M8 14a16 16 0 0 1 24 0"/><path d="M3 9a23 23 0 0 1 34 0"/><circle cx="31" cy="10" r="2.5" fill="currentColor"/>',
    brain: {
      r: ['temporal'], a: 'ga',
      about: 'Žaidimas lavina erdvinę klausą — gebėjimą pagal skirtumus tarp abiejų ausų nustatyti, iš kur sklinda garsas. Smegenų kamiene lyginamas garso atėjimo laikas ir garsumas abiejose ausyse, o krypties suvokimas ir judančio garso sekimas siejami su klausos žieve smilkininėje skiltyje ir užpakaline „kur“ klausos sistema. Šis gebėjimas padeda orientuotis gatvėje ir išskirti kalbantįjį triukšmingoje aplinkoje.',
      tip: 'Nežiūrėk į ekraną, kol skamba garsas — užsimerk ir įsivaizduok, kur galvos viduje jį girdi. Lygink su centru: ar garsas „traukia“ į vieną ausį ir kiek stipriai.'
    },
    _h: { POS, P, N, spat, gen, check },
    start(root, api) {
      const { h } = IQ;
      IQ.css('garsokryptis', `
        .gk-wrap{width:min(520px,100%);display:flex;flex-direction:column;align-items:center;gap:10px}
        .gk-arena{position:relative;width:100%;max-width:400px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
        .gk-arc{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
        .gk-arc path{fill:none;stroke:var(--line);stroke-width:2;stroke-dasharray:4 6}
        .gk-head{position:absolute;width:54px;height:54px;border-radius:50%;background:var(--card2);border:2px solid var(--line);transform:translate(-50%,-50%);display:grid;place-items:center;font-size:12px;color:var(--muted)}
        .gk-head:before,.gk-head:after{content:"";position:absolute;top:15px;width:9px;height:20px;border-radius:5px;background:var(--muted)}
        .gk-head:before{left:-7px}.gk-head:after{right:-7px}
        .gk-head.on{border-color:var(--c,var(--brand));box-shadow:0 0 0 6px color-mix(in srgb,var(--c,var(--brand)) 25%,transparent)}
        .gk-p{position:absolute;transform:translate(-50%,-50%);min-width:48px;height:48px;border-radius:24px;padding:0 6px;font-size:15px;font-weight:700;border:2px solid transparent}
        .gk-p.st{border-color:var(--c,var(--brand));background:color-mix(in srgb,var(--c,var(--brand)) 22%,var(--card2))}
        .gk-p.ok{background:var(--good);color:#fff}.gk-p.no{background:var(--bad);color:#fff}.gk-p.okst{outline:3px solid var(--good);outline-offset:2px}
        .gk-cap{position:absolute;font-size:12px;font-weight:700;color:var(--muted);letter-spacing:.06em}
        .gk-msg{min-height:1.5em;font-weight:600;font-size:17px;text-align:center}
        .gk-msg.good{color:var(--good)}.gk-msg.bad{color:var(--bad)}
        .gk-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;width:100%}
        .gk-row .btn{min-height:52px;flex:1 1 130px;font-size:17px}
        .gk-dots{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
        .gk-dots i{width:14px;height:14px;border-radius:50%;background:var(--card2);border:1.5px solid var(--line)}
        .gk-dots i.g{background:var(--good);border-color:var(--good)}.gk-dots i.b{background:var(--bad);border-color:var(--bad)}
        .gk-dots i.cur{outline:2px solid var(--c,var(--brand));outline-offset:2px}
        .gk-hp{display:flex;align-items:center;gap:10px;justify-content:center;font-weight:700;font-size:18px}`);
      const L = api.level, T = api.task, PS = POS[L], NEED = P.need[L], REP = P.rep[L];
      const trials = gen(L, T, Math.random);
      let ctx = null, noise = null, trial = -1, correct = 0, reps = REP, phase = 'intro', cur = null, sel = [], cal = null;

      function audioInit() {
        try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {});
          noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          return true; } catch (e) { ctx = null; return false; }
      }
      // garsas: šaltinis → gaubtinė → StereoPanner → kanalų skirstytuvas → dvi vėlinimo linijos (ITD) → kairė/dešinė
      function sound(tr, at) {
        if (!ctx) return;
        try {
          const t = ctx.currentTime + at, d = tr.dur, s0 = spat(tr.az0), s1 = spat(tr.az1), v = 0.3 * tr.vol;
          const env = ctx.createGain(), merge = ctx.createChannelMerger(2), dl = ctx.createDelay(0.01), dr = ctx.createDelay(0.01);
          if (ctx.createStereoPanner) {
            const pan = ctx.createStereoPanner(), split = ctx.createChannelSplitter(2);
            pan.pan.setValueAtTime(s0.pan, t); pan.pan.linearRampToValueAtTime(s1.pan, t + d);
            env.connect(pan); pan.connect(split); split.connect(dl, 0); split.connect(dr, 1);
          } else { // atsarginis variantas senoms naršyklėms: dvi garsumo grandys
            const gl = ctx.createGain(), gr = ctx.createGain(), q = x => (x + 1) * Math.PI / 4;
            gl.gain.setValueAtTime(Math.cos(q(s0.pan)), t); gl.gain.linearRampToValueAtTime(Math.cos(q(s1.pan)), t + d);
            gr.gain.setValueAtTime(Math.sin(q(s0.pan)), t); gr.gain.linearRampToValueAtTime(Math.sin(q(s1.pan)), t + d);
            env.connect(gl); env.connect(gr); gl.connect(dl); gr.connect(dr);
          }
          dl.connect(merge, 0, 0); dr.connect(merge, 0, 1);
          dl.delayTime.setValueAtTime(s0.dl, t); dl.delayTime.linearRampToValueAtTime(s1.dl, t + d);
          dr.delayTime.setValueAtTime(s0.dr, t); dr.delayTime.linearRampToValueAtTime(s1.dr, t + d);
          merge.connect(ctx.destination);
          env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(v, t + 0.015); env.gain.setValueAtTime(v, t + d - 0.04); env.gain.linearRampToValueAtTime(0, t + d);
          const srcs = [];
          if (tr.kind === 0) { const b = ctx.createBufferSource(); b.buffer = noise; srcs.push(b); }
          else for (const m of tr.kind === 1 ? [1] : [1, 1.26, 1.5]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(tr.f * m, t); srcs.push(o); }
          const mix = ctx.createGain(); mix.gain.value = tr.kind === 2 ? 0.5 : 1; mix.connect(env);
          srcs.forEach(s => { s.connect(mix); s.start(t); s.stop(t + d + 0.05); });
        } catch (e) { /* be garso */ }
      }

      // lankas su padėtimis
      const arena = h('div', { class: 'gk-arena' });
      const head = h('div', { class: 'gk-head' }, 'tu');
      const posB = PS.map((az, i) => h('button', { class: 'btn alt gk-p', 'aria-label': az === 0 ? 'priekyje, centre' : (az < 0 ? 'kairėje ' : 'dešinėje ') + Math.abs(az) + '°', onclick: () => pick(i) },
        PS.length === 3 ? (az < 0 ? 'Kairė' : az > 0 ? 'Dešinė' : 'Centras') : Math.abs(az) + '°'));
      function layout() {
        const W = Math.min(400, root.clientWidth || 320), R = W / 2 - (PS.length === 3 ? 44 : 30), cx = W / 2, cy = R + 30, H = cy + 34;
        arena.style.height = H + 'px';
        const mx = Math.max(...PS), k = 86 / mx;
        PS.forEach((az, i) => { const a = az * k * Math.PI / 180; Object.assign(posB[i].style, { left: cx + R * Math.sin(a) + 'px', top: cy - R * Math.cos(a) + 'px' }); });
        Object.assign(head.style, { left: cx + 'px', top: cy + 'px' });
        arc.innerHTML = `<path d="M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}"/>`;
        capL.style.cssText = `left:4px;top:${cy + 14}px`; capR.style.cssText = `right:4px;top:${cy + 14}px`;
      }
      const arc = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); arc.setAttribute('class', 'gk-arc');
      const capL = h('span', { class: 'gk-cap' }, 'KAIRĖ'), capR = h('span', { class: 'gk-cap' }, 'DEŠINĖ');
      arena.append(arc, capL, capR, head, ...posB);
      const msg = h('div', { class: 'gk-msg', 'aria-live': 'polite' });
      const repB = h('button', { class: 'btn alt', onclick: replay }, '');
      const dots = h('div', { class: 'gk-dots', 'aria-hidden': 'true' }, Array.from({ length: N }, () => h('i')));
      const wrap = h('div', { class: 'gk-wrap' });

      function setBtns(on) { posB.forEach(b => b.disabled = !on); repB.disabled = !on || reps <= 0; }
      function repLabel() { repB.textContent = REP === Infinity ? '↻ Klausyti dar' : `↻ Klausyti dar (${reps})`; }
      function status() { api.status(`Garsas ${Math.min(trial + 1, N)}/${N} · Teisingai ${correct} · Tikslas ${NEED}/${N}`); }
      function play() {
        phase = 'play'; setBtns(false); sel = []; posB.forEach(b => b.classList.remove('st', 'ok', 'no', 'okst'));
        msg.className = 'gk-msg'; msg.textContent = 'Klausyk…';
        sound(cur, 0.25); head.classList.add('on');
        api.after((0.25 + cur.dur) * 1000, ready);
      }
      function ready() {
        if (phase !== 'play') return;
        phase = 'answer'; head.classList.remove('on'); setBtns(true);
        msg.textContent = cur.moving ? 'Garsas judėjo. Iš kur?' : 'Iš kur sklido garsas?';
      }
      function next() {
        trial++;
        if (trial >= N) return finish();
        [...dots.children].forEach((d, i) => d.classList.toggle('cur', i === trial));
        cur = trials[trial]; status(); play();
      }
      function replay() { if (phase !== 'answer' || reps <= 0) return; reps--; repLabel(); play(); }
      function pick(i) {
        if (phase !== 'answer') return;
        if (cur.moving && sel.length === 0) { sel = [i]; posB[i].classList.add('st'); msg.textContent = 'O kur garsas nukeliavo?'; return; }
        if (cur.moving && sel[0] === i) { sel = []; posB[i].classList.remove('st'); msg.textContent = 'Garsas judėjo. Iš kur?'; return; }
        sel.push(i);
        phase = 'fb'; setBtns(false);
        const ok = check(cur, sel); if (ok) correct++;
        dots.children[trial].classList.add(ok ? 'g' : 'b');
        posB.forEach(b => b.classList.remove('st'));
        if (!ok) sel.forEach(j => posB[j].classList.add('no'));
        posB[cur.b].classList.add('ok'); if (cur.moving) posB[cur.a].classList.add('okst');
        const nm = j => PS[j] === 0 ? 'centras' : (PS[j] < 0 ? 'kairė ' : 'dešinė ') + Math.abs(PS[j]) + '°';
        msg.className = 'gk-msg ' + (ok ? 'good' : 'bad');
        msg.textContent = (ok ? 'Teisingai! ' : 'Ne. ') + (cur.moving ? `Garsas judėjo: ${nm(cur.a)} → ${nm(cur.b)}.` : `Garsas: ${nm(cur.a)}.`);
        status();
        api.after(ok ? 1000 : 1900, next);
      }
      function finish() {
        phase = 'done';
        const pct = Math.round(correct / N * 100), t = `Teisingai ${correct} iš ${N}.`;
        correct >= NEED ? api.win(t, pct) : api.lose(t + ` Reikėjo bent ${NEED}.`, pct);
      }
      function begin() {
        wrap.innerHTML = ''; wrap.append(arena, msg, h('div', { class: 'gk-row' }, repB), dots);
        layout(); repLabel(); next();
      }
      // ausinių patikra: du garsai (kairėje ir dešinėje) atsitiktine tvarka
      function calibrate() {
        phase = 'cal'; cal = { order: Math.random() < 0.5 ? [-90, 90] : [90, -90], i: 0, ok: 0 };
        const cm = h('div', { class: 'gk-msg', 'aria-live': 'polite' });
        const bL = h('button', { class: 'btn alt', onclick: () => calAns(-90) }, '◀ Kairėje'), bR = h('button', { class: 'btn alt', onclick: () => calAns(90) }, 'Dešinėje ▶');
        const again = h('button', { class: 'btn alt', onclick: () => calPlay() }, '↻ Groti dar');
        wrap.innerHTML = '';
        wrap.append(h('div', { class: 'gk-hp' }, '🎧 Ausinių patikra'), h('p', { class: 'note', style: { textAlign: 'center', margin: 0 } }, 'Išgirsi du garsus. Pasakyk, kurioje ausyje girdi kiekvieną.'), cm, h('div', { class: 'gk-row gk-cal' }, bL, bR), again);
        cal.msg = cm;
        function calPlay() { cm.className = 'gk-msg'; cm.textContent = `Garsas ${cal.i + 1} iš 2: kurioje pusėje?`; sound({ az0: cal.order[cal.i], az1: cal.order[cal.i], dur: 0.6, kind: 0, vol: 1 }, 0.1); }
        function calAns(side) {
          if (side === cal.order[cal.i]) cal.ok++;
          cal.i++;
          if (cal.i < 2) return api.after(250, calPlay);
          if (cal.ok === 2) { calOK = true; cm.className = 'gk-msg good'; cm.textContent = 'Puiku, ausinės veikia teisingai.'; [bL, bR, again].forEach(b => b.disabled = true); api.after(900, begin); return; }
          cm.className = 'gk-msg bad';
          cm.textContent = 'Atrodo, kad ausinės sukeistos (L turi būti kairėje) arba garsas sklinda iš vieno garsiakalbio.';
          wrap.querySelector('.gk-cal').replaceChildren(h('button', { class: 'btn', onclick: calibrate }, 'Tikrinti dar'), h('button', { class: 'btn alt', onclick: begin }, 'Pradėti vis tiek'));
          again.remove();
        }
        cal.ans = calAns;
        api.after(400, calPlay);
      }
      api.key(e => {
        if (e.repeat) return;
        const k = e.key.toLowerCase();
        if (/^[1-7]$/.test(k) && +k <= PS.length) { e.preventDefault(); pick(+k - 1); } else if (k === 'r') replay();
      });
      root._t = {
        area: '.gk-wrap', trials,
        skip() { if (phase === 'play') ready(); },
        good() {
          if (phase === 'cal' && cal.i < 2) return [`.gk-cal .btn:nth-child(${cal.order[cal.i] < 0 ? 1 : 2})`];
          if (phase !== 'answer') return [];
          return (cur.moving && !sel.length ? [cur.a, cur.b] : [cur.b]).map(i => `.gk-p:nth-of-type(${i + 1})`);
        },
        bad() {
          if (phase === 'cal' && cal.i < 2) return this.good();
          if (phase !== 'answer') return [];
          const w = (cur.b + 1) % PS.length;
          return (cur.moving && !sel.length ? [cur.a, w === cur.a ? (w + 1) % PS.length : w] : [w]).map(i => `.gk-p:nth-of-type(${i + 1})`);
        },
        get phase() { return phase; }
      };

      const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
        h('div', { class: 'gk-hp' }, '🎧 Reikia ausinių'),
        h('p', null, `Išgirsi ${N} trumpų garsų ir pasakysi, iš kur kiekvienas sklido (${PS.length} padėtys${P.move[L] ? `, ${P.move[L]} garsai juda` : ''}).`),
        h('p', null, h('b', null, `Tikslas: bent ${NEED} teisingi iš ${N}.`)),
        h('p', { class: 'note' }, 'Per telefono garsiakalbį kryptis beveik negirdima — užsidėk ausines (L — kairėje) ir įsijunk garsą (pradėk tyliai).'));
      const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
        if (!audioInit()) { intro.append(h('p', { style: { color: 'var(--bad)', fontWeight: 600 } }, 'Šioje naršyklėje garsas nepasiekiamas. Pabandyk kitą naršyklę arba įrenginį.')); go.disabled = true; return; }
        intro.remove(); root.append(wrap);
        calOK ? begin() : calibrate();
      } }, 'Pradėti');
      intro.append(go); root.append(intro);
      api.status(`${PS.length} padėtys · Tikslas ${NEED}/${N}`);
      go.focus({ preventScroll: true });
      return () => { if (ctx) try { ctx.close(); } catch (e) {} };
    }
  });
})();
