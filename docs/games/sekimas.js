/* Sekimas — nepertraukiamas judančio taikinio sekimas pirštu ar pele (persekiojimo užduotis). */
(function () {
  // lygių lentelė (dydžiai 360 px laukui): taikinio spindulys, greitis px/s, kelio rūšis, krypties apsivertimų tarpas s,
  // greičio svyravimas, trukdančių taikinių skaičius, trukmė s, tikslas (% laiko ant taikinio)
  const P = { R: [34, 30, 27, 24, 21, 18], V: [75, 100, 120, 140, 160, 180], path: ['lis1', 'lis2', 'rnd', 'rnd', 'rnd', 'rnd'],
    rev: [0, 0, 0, 3, 2.2, 1.6], vary: [0, 0, 0, 0, 0.25, 0.35], nd: [0, 0, 0, 0, 1, 2], dur: [20, 20, 25, 25, 30, 30], need: [70, 70, 68, 65, 60, 55] };
  const HZ = 120;
  // bazinė kreivė vienetiniame kvadrate [-1,1]²
  function base(kind, r) {
    if (kind === 'lis1') { const ph = r() * 6.283, sx = r() < 0.5 ? 1 : -1; return u => [sx * Math.sin(u + ph), Math.sin(2 * u)]; }
    if (kind === 'lis2') { const ph = r() * 6.283, sw = r() < 0.5; return u => { const a = Math.sin((sw ? 3 : 2) * u + ph), b = Math.sin((sw ? 2 : 3) * u); return [a, b]; }; }
    const c = [0, 1].map(() => [0, 1, 2].map(k => ({ f: (0.55 + r() * 0.9) * (1 + k * 0.6), p: r() * 6.283, a: 1 / (1 + k) })));
    const raw = u => c.map(ax => ax.reduce((s, t) => s + t.a * Math.sin(t.f * u + t.p), 0));
    let mx = [0, 0]; for (let u = 0; u < 400; u += 0.05) { const q = raw(u); mx = [Math.max(mx[0], Math.abs(q[0])), Math.max(mx[1], Math.abs(q[1]))]; }
    return u => { const q = raw(u); return [q[0] / mx[0], q[1] / mx[1]]; };
  }
  // laiko „iškraipymas“: krypties apsivertimai (sklandūs, per 0,25 s greitis pereina per nulį) ir greičio svyravimas
  function warp(L, dur, r) {
    const n = Math.ceil(dur * HZ) + 2, w = new Float64Array(n), rev = P.rev[L], vary = P.vary[L], ph = r() * 6.283, TR = 0.25;
    let sign = 1, nextRev = rev ? rev * (0.6 + 0.8 * r()) : Infinity, revAt = -1, acc = 0;
    for (let i = 1; i < n; i++) {
      const t = i / HZ;
      if (t >= nextRev && revAt < 0) { revAt = t; }
      let s = sign;
      if (revAt >= 0) { const k = (t - revAt) / TR; if (k >= 1) { sign = -sign; s = sign; revAt = -1; nextRev = t + rev * (0.6 + 0.8 * r()); } else s = sign * Math.cos(Math.PI * k); }
      s *= 1 + vary * Math.sin(t * 2.7 + ph);
      acc += s / HZ; w[i] = acc;
    }
    return w;
  }
  // visa kelio lentelė laukui W×H: taikinio padėtys kas 1/120 s
  function track(L, T, r, W, H) {
    const sc = Math.min(W, H) / 360, R = P.R[L] * sc, V = P.V[L] * sc * (1 + 0.015 * T), dur = P.dur[L];
    // taikinys juda kreive pastoviu greičiu (pagal lanko ilgį), o laiko iškraipymas w duoda apsigręžimus ir greičio svyravimą
    const mk = () => {
      const f = base(P.path[L], r), ax = W / 2 - R - 4, ay = H / 2 - R - 4, mp = q => [W / 2 + q[0] * ax, H / 2 + q[1] * ay];
      const w = warp(L, dur, r), n = w.length; let mw = 0, lo = 0, hi = 0;
      for (let i = 1; i < n; i++) { mw += Math.abs(w[i] - w[i - 1]); lo = Math.min(lo, w[i]); hi = Math.max(hi, w[i]); }
      mw /= (n - 1) / HZ;
      const c = V / mw, need = c * (hi - lo) + 4, ux = [], uy = [], ud = [];
      let u = r() * 50, p = mp(f(u)), d = 0; ux.push(p[0]); uy.push(p[1]); ud.push(0);
      while (d < need) { u += 0.002; const q = mp(f(u)); d += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; ux.push(q[0]); uy.push(q[1]); ud.push(d); }
      const xs = new Float32Array(n), ys = new Float32Array(n); let j = 0;
      for (let i = 0; i < n; i++) {
        const s = c * (w[i] - lo);
        while (j < ud.length - 2 && ud[j + 1] < s) j++;
        while (j > 0 && ud[j] > s) j--;
        const k = Math.max(0, Math.min(1, (s - ud[j]) / ((ud[j + 1] - ud[j]) || 1)));
        xs[i] = ux[j] + (ux[j + 1] - ux[j]) * k; ys[i] = uy[j] + (uy[j + 1] - uy[j]) * k;
      }
      return { xs, ys };
    };
    const main = mk(), dis = Array.from({ length: P.nd[L] }, mk);
    return { W, H, R, V, dur, need: P.need[L] + Math.round(T / 4), main, dis };
  }
  const at = (p, t) => { const x = Math.min(p.xs.length - 1.001, Math.max(0, t * HZ)), i = Math.floor(x), f = x - i; return [p.xs[i] + (p.xs[i + 1] - p.xs[i]) * f, p.ys[i] + (p.ys[i + 1] - p.ys[i]) * f]; };
  // vertinimas: per kadrą dt — ar žymeklis aktyvus ir ar ne toliau kaip R nuo taikinio centro
  function accum(s, tg, ptr, dt, R) {
    s.t += dt;
    if (ptr && ptr.on) { const d = Math.hypot(ptr.x - tg[0], ptr.y - tg[1]); s.act += dt; s.dsum += d * dt; if (d <= R) { s.on += dt; return true; } }
    return false;
  }
  const result = (s, dur) => ({ pct: Math.round(s.on / dur * 1000) / 10, meanD: s.act ? s.dsum / s.act : null });

  IQ.register({
    id: 'sekimas',
    name: 'Sekimas',
    cat: 'judesys',
    desc: 'Laikyk pirštą ar pelę ant sklandžiai judančio taikinio visą laiką — kuo ilgiau, tuo geriau.',
    skill: 'Judesio sekimas',
    rules: '<p>Lauke sklandžiai juda taikinys. Uždėk ant jo pirštą (arba pelės žymeklį) — tada pradeda eiti laikas — ir <b>nepertraukiamai sek</b> jį. Skaičiuojama, kiek procentų laiko žymeklis buvo ant taikinio, ir koks vidutinis atstumas iki jo centro. Pakeltas pirštas ar pelė už lauko ribų — laikas ne ant taikinio.</p>' +
      '<p>Sunkumas (taikinio spindulys px · greitis px/s · judėjimas · trukmė · tikslas): 1 lygis — 34 · 75 · aštuoniukė · 20 s · 70 %; 2 lygis — 30 · 100 · sudėtingesnė kilpa · 20 s · 70 %; 3 lygis — 27 · 120 · atsitiktinis sklandus kelias · 25 s · 68 %; 4 lygis — 24 · 140 · netikėtai apsigręžia · 25 s · 65 %; 5 lygis — 21 · 160 · dažniau apsigręžia, kinta greitis, vienas trukdantis taikinys · 30 s · 60 %; 6 lygis — 18 · 180 · dar dažniau apsigręžia, du trukdantys taikiniai · 30 s · 55 %. Paskesnėse lygio užduotyse taikinys šiek tiek greitesnis, o tikslas iki 2 % didesnis. Dydžiai nurodyti 360 px laukui; kitame ekrane keičiasi proporcingai.</p>' +
      '<p>Tikrasis taikinys — spalvotas su baltu centru; trukdantys taikiniai — tušti žiedai. Valdymas: pirštas (laikyk prispaustą) arba pelė (nespausti nereikia).</p>',
    unit: '%',
    icon: '<path d="M4 28c6-14 12-14 16 0s10 14 16 0" stroke-dasharray="3 3"/><circle cx="28" cy="25" r="6"/><circle cx="28" cy="25" r="1.5" fill="currentColor"/>',
    brain: {
      r: ['cereb', 'parietal'], a: 'gp',
      about: 'Žaidimas lavina nepertraukiamą judesio valdymą: ranka turi nuolat sekti judantį tašką ir taisyti nukrypimus. Tokį sekimą psichologai tiria „persekiojimo“ užduotimis; jis siejamas su smegenėlėmis, kurios lygina numatytą ir tikrą judesį, bei momenine skiltimi, jungiančia regą ir rankos judesius. Netikėti apsigręžimai verčia ne tik reaguoti, bet ir nuolat atnaujinti judėjimo prognozę.',
      tip: 'Nežiūrėk į savo pirštą — žiūrėk į taikinį ir šiek tiek į priekį jo judėjimo kryptimi. Judink ranką tolygiai, be trūkčiojimų; mažos pataisos geriau nei staigūs šuoliai.'
    },
    _h: { P, HZ, track, at, accum, result, warp },
    start(root, api) {
      const { h } = IQ;
      IQ.css('sekimas', `
        .se-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%}
        .se-time{height:8px;background:var(--card2);border-radius:9px;overflow:hidden}
        .se-time i{display:block;height:100%;background:var(--c,var(--brand));width:100%}
        .se-cv{display:block;border-radius:14px;touch-action:none;user-select:none;-webkit-user-select:none;border:1px solid var(--line)}
        .se-hud{display:flex;gap:14px;justify-content:center;font-weight:600;flex-wrap:wrap;font-size:15px}
        .se-hud b{font-size:19px}`);
      const L = api.level, T = api.task;
      const W = Math.round(Math.min(Math.max(root.clientWidth || 320, 260), 520));
      const H = Math.round(Math.min(W * (W < 420 ? 1.1 : 0.85), Math.max(240, (window.innerHeight || 640) - 200)));
      const tr = track(L, T, Math.random, W, H), R = tr.R, DUR = tr.dur, NEED = tr.need;
      const s = { t: 0, on: 0, act: 0, dsum: 0 };
      let phase = 'wait', last = 0, stopped = false, mul = 1, auto = null, onNow = false;
      const ptr = { x: -99, y: -99, on: false, touch: false };

      const cv = h('canvas', { class: 'se-cv', style: { width: W + 'px', height: H + 'px' }, 'aria-label': 'Sekimo laukas' });
      const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
      const g = cv.getContext('2d'); g.scale(dpr, dpr);
      const bar = h('i'), time = h('div', { class: 'se-time', style: { width: W + 'px' } }, bar);
      const hPct = h('b', null, '0 %'), hLeft = h('b', null, DUR + ' s');
      const hud = h('div', { class: 'se-hud' }, h('span', null, 'Ant taikinio: ', hPct, ` (tikslas ${NEED} %)`), h('span', null, 'Liko: ', hLeft));
      const game = h('div', { class: 'se-wrap' }, hud, time, cv);
      let col = {};
      function colors() {
        const probe = h('i', { style: { display: 'none' } }); root.append(probe);
        const v = n => { probe.style.color = ''; probe.style.color = `var(${n})`; const c = getComputedStyle(probe).color; return c && c !== 'rgba(0, 0, 0, 0)' ? c : ''; };
        col = { bg: v('--card2') || '#e9edf7', line: v('--line') || '#ccc', tg: v('--accent') || '#ff5a3c', good: v('--good') || '#15925a', bad: v('--bad') || '#d4342a', ink: v('--ink') || '#121826', muted: v('--muted') || '#888', brand: v('--brand') || '#4b5bd6' };
        probe.remove();
      }
      function setPtr(e, on) {
        const r = cv.getBoundingClientRect();
        ptr.x = (e.clientX - r.left) * W / r.width; ptr.y = (e.clientY - r.top) * H / r.height; ptr.touch = e.pointerType !== 'mouse';
        if (on != null) ptr.on = on;
        if (phase === 'wait' && ptr.on) tryStart();
      }
      cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} setPtr(e, true); });
      cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') setPtr(e, true); else if (ptr.on) setPtr(e); });
      cv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') ptr.on = false; });
      cv.addEventListener('pointercancel', () => { ptr.on = false; });
      cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') ptr.on = false; });
      function tryStart() {
        const p = at(tr.main, 0);
        if (Math.hypot(ptr.x - p[0], ptr.y - p[1]) <= R + 6) { phase = 'run'; last = performance.now(); }
      }
      function disc(p, filled, glow) {
        g.lineWidth = 3;
        if (glow) { g.fillStyle = glow; g.globalAlpha = 0.25; g.beginPath(); g.arc(p[0], p[1], R + 9, 0, 6.283); g.fill(); g.globalAlpha = 1; }
        g.beginPath(); g.arc(p[0], p[1], R, 0, 6.283);
        if (filled) { g.fillStyle = col.tg; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0], p[1], Math.max(4, R * 0.22), 0, 6.283); g.fill(); }
        else { g.strokeStyle = L >= 5 ? col.tg : col.muted; g.stroke(); }
      }
      function draw() {
        g.clearRect(0, 0, W, H); g.fillStyle = col.bg; g.fillRect(0, 0, W, H);
        g.strokeStyle = col.line; g.lineWidth = 1;
        for (let x = 40; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        for (let y = 40; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        for (const d of tr.dis) disc(at(d, s.t), false);
        const p = at(tr.main, s.t);
        disc(p, true, phase === 'run' ? (onNow ? col.good : col.bad) : null);
        if (phase === 'wait') { g.fillStyle = col.ink; g.font = '600 15px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(matchMedia('(pointer:coarse)').matches ? 'Uždėk pirštą ant taikinio' : 'Užvesk pelę ant taikinio', W / 2, p[1] > H / 2 ? 28 : H - 18); }
        if (ptr.on && phase === 'run' && !ptr.touch) { g.strokeStyle = col.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(ptr.x - 6, ptr.y); g.lineTo(ptr.x + 6, ptr.y); g.moveTo(ptr.x, ptr.y - 6); g.lineTo(ptr.x, ptr.y + 6); g.stroke(); }
      }
      function loop(now) {
        if (stopped || !root.isConnected) return;
        if (phase === 'run') {
          let dt = Math.min(0.05, (now - last) / 1000) * mul; last = now;
          while (dt > 0 && phase === 'run') {       // smulkūs žingsniai, kad pagreitintas testas vertintų taip pat
            const d = Math.min(dt, 1 / HZ); dt -= d;
            const tg = at(tr.main, s.t);
            if (auto === 'follow') { ptr.x = tg[0]; ptr.y = tg[1]; ptr.on = true; } else if (auto === 'away') { ptr.x = 2; ptr.y = 2; ptr.on = true; }
            onNow = accum(s, tg, ptr, d, R + (ptr.touch ? 4 : 0));
            if (s.t >= DUR) finish();
          }
          const left = Math.max(0, DUR - s.t), pc = s.t ? Math.round(s.on / s.t * 100) : 0;
          bar.style.width = left / DUR * 100 + '%'; hLeft.textContent = Math.ceil(left) + ' s';
          hPct.textContent = pc + ' %'; hPct.style.color = pc >= NEED ? 'var(--good)' : 'var(--bad)';
          api.status(`Liko ${Math.ceil(left)} s · Ant taikinio ${pc} % · Tikslas ${NEED} %`);
        }
        draw();
        if (phase !== 'done') requestAnimationFrame(loop);
      }
      function finish() {
        phase = 'done';
        const r = result(s, DUR), t = `Ant taikinio ${String(r.pct).replace('.', ',')} % laiko (tikslas ${NEED} %)` + (r.meanD != null ? `, vidutinis atstumas iki centro ${Math.round(r.meanD)} px.` : '.');
        api.after(250, () => r.pct >= NEED ? api.win(t, Math.round(r.pct)) : api.lose(t, Math.round(r.pct)));
      }
      root._t = {
        area: '.se-wrap', get phase() { return phase; }, R, DUR, NEED,
        target() { const p = at(tr.main, s.t), q = cv.getBoundingClientRect(); return { x: q.left + p[0] * q.width / W, y: q.top + p[1] * q.height / H }; },
        speed(k) { mul = k; }, auto(m) { auto = m; }, get score() { return result(s, DUR); }
      };
      const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
        h('p', null, `Sek judantį taikinį ${DUR} s. ${tr.dis.length ? 'Nesusipainiok su tuščiais trukdančiais žiedais. ' : ''}Laikas pradeda eiti, kai uždedi pirštą ar pelę ant taikinio.`),
        h('p', null, h('b', null, `Tikslas: būti ant taikinio bent ${NEED} % laiko.`)));
      const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
        intro.remove(); root.append(game); colors(); api.every(1000, colors);
        requestAnimationFrame(loop);
      } }, 'Pradėti');
      intro.append(go); root.append(intro);
      api.status(`${DUR} s · Tikslas ${NEED} % laiko ant taikinio`);
      go.focus({ preventScroll: true });
      return () => { stopped = true; };
    }
  });
})();
