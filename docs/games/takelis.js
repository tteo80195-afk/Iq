/* Takelis — nuvesk tašką vingiuotu tuneliu nuo starto iki finišo neliesdamas sienų (vairavimo dėsnis). */
(function () {
  // lygiai (dydžiai 360 px laukui): pusplotis, taško spindulys, ilgis (lauko kraštinėmis), didžiausias posūkis segmentui (rad),
  // sienų „kvėpavimas“ (dalis pusploties), gyvybės, laiko koeficientas s/ID
  const P = { hw: [26, 22, 19, 16, 15, 17], r: [9, 8, 8, 7, 7, 7], len: [1.6, 2.1, 2.6, 3.0, 3.3, 3.2], turn: [0.5, 0.6, 0.65, 0.7, 0.75, 0.75],
    amp: [0, 0, 0, 0, 0, 0.32], lives: [3, 3, 2, 2, 1, 1], b: [0.40, 0.30, 0.22, 0.16, 0.12, 0.10], cps: [2, 2, 1, 1, 0, 0] };
  const DS = 2, PER = 2.2, WAVE = 260;   // mėginių žingsnis px; sienų bangos periodas s ir bangos ilgis px
  // Catmull–Rom kreivė per valdymo taškus, perrinkta kas DS px
  function smooth(c) {
    const out = [c[0]];
    for (let i = 0; i < c.length - 1; i++) {
      const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)];
      for (let k = 1; k <= 16; k++) { const t = k / 16, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
    }
    const res = [out[0]]; let acc = 0;
    for (let i = 1; i < out.length; i++) {
      let [x0, y0] = out[i - 1]; const [x1, y1] = out[i]; let d = Math.hypot(x1 - x0, y1 - y0);
      while (acc + d >= DS) { const f = (DS - acc) / d; x0 += (x1 - x0) * f; y0 += (y1 - y0) * f; res.push([x0, y0]); d = Math.hypot(x1 - x0, y1 - y0); acc = 0; }
      acc += d;
    }
    return res;
  }
  // tunelio patikra: ribos, mažiausias kreivumo spindulys, atstumas tarp nesusijusių tunelio dalių
  function verify(tn) {
    const { pts, hw, W, H, clr } = tn, n = pts.length, m = hw + 2;
    for (const [x, y] of pts) if (x < m || y < m || x > W - m || y > H - m) return 'ribos';
    const rho = hw + 3 * tn.sc, win = 4;
    for (let i = win; i < n - win; i++) {
      const a = pts[i - win], b = pts[i], c = pts[i + win];
      const cr = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])), la = Math.hypot(b[0] - a[0], b[1] - a[1]), lb = Math.hypot(c[0] - b[0], c[1] - b[1]), lc = Math.hypot(c[0] - a[0], c[1] - a[1]);
      if (cr > 1e-9 && la * lb * lc / (2 * cr) < rho) return 'posūkis';
    }
    const skip = Math.ceil(Math.PI * clr / 2 / DS);
    for (let i = 0; i < n; i += 2) for (let j = i + skip; j < n; j += 2) if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < clr - 2) return 'persidengia';
    return null;
  }
  function gen(L, T, r, W, H) {
    const sc = Math.min(W, H) / 360, hw = P.hw[L] * sc, dot = Math.max(6, P.r[L] * sc), gap = 10 * sc, clr = 2 * hw + gap;
    const seg = Math.max(clr * 0.8, 24 * sc), want = (P.len[L] + 0.04 * T) * Math.min(W, H), turn = P.turn[L] * (1 + 0.02 * T), m = hw + 6;
    let steps = Math.ceil(want / seg); const K = Math.ceil(Math.PI * clr / 2 / seg) + 1;
    for (let att = 0; att < 600; att++) {
      if (att === 300) steps = Math.ceil(steps * 0.9);   // labai retai: šiek tiek trumpesnis tunelis
      const c = [[m + r() * (W - 2 * m), m + r() * (H - 2 * m)]];
      let hd = Math.atan2(H / 2 - c[0][1], W / 2 - c[0][0]) + (r() - 0.5), dprev = 0, iter = 0, stuck = 0, far = 0;
      const hs = [hd];
      while (c.length <= steps && iter++ < 3000) {
        // kandidatai: atsitiktiniai posūkiai; renkamės tą, kuris palieka daugiau laisvos vietos (su atsitiktinumu)
        let best = null, bs = -Infinity;
        for (let k = 0; k < 9; k++) {
          const d = Math.max(-turn, Math.min(turn, dprev + (k / 4 - 1) * turn * 0.7 + (r() - 0.5) * turn * 0.2));
          const h2 = hs[hs.length - 1] + d, p = c[c.length - 1], q = [p[0] + Math.cos(h2) * seg, p[1] + Math.sin(h2) * seg];
          if (q[0] < m || q[1] < m || q[0] > W - m || q[1] > H - m) continue;
          let md = 3 * clr; for (let j = 0; j < c.length - K; j++) md = Math.min(md, Math.hypot(c[j][0] - q[0], c[j][1] - q[1]));
          const ew = Math.min(q[0] - m, q[1] - m, W - m - q[0], H - m - q[1]) + clr / 2;
          if (md < clr + 6 * sc) continue;
          const sc2 = Math.min(md, ew * 1.5) + r() * clr * 1.2;
          if (sc2 > bs) { bs = sc2; best = [q, h2, d]; }
        }
        const ok = !!best;
        if (ok) { c.push(best[0]); hs.push(best[1]); dprev = best[2]; }
        if (ok && c.length > far) { far = c.length; stuck = 0; }
        if (!ok) { stuck++; const back = Math.min(c.length - 1, 1 + Math.floor(r() * 3) + (stuck >> 2)); c.length -= back; hs.length -= back; dprev = 0; if (!c.length) break; }
      }
      if (c.length <= steps) continue;
      const pts = smooth(c);
      const tn = { pts, hw, dot, amp: P.amp[L], W, H, clr, sc };
      if (verify(tn)) continue;
      const n = pts.length, total = (n - 1) * DS;
      tn.nrm = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
      tn.total = total; tn.lives = P.lives[L];
      tn.cps = Array.from({ length: P.cps[L] }, (_, k) => Math.round((k + 1) * (n - 1) / (P.cps[L] + 1)));
      // vairavimo dėsnio sunkumas: ID = ∫ ds / (efektyvus plotis taško centrui)
      let id = 0; for (let i = 0; i < n; i++) id += DS / (2 * (hw * (1 - tn.amp / 2) - dot));
      tn.id = id; tn.limit = Math.round((3 + P.b[L] * id) * (1 - 0.01 * T) * 10) / 10;
      return tn;
    }
    return null;
  }
  const hwAt = (tn, i, t) => tn.amp ? tn.hw * (1 - tn.amp * (0.5 + 0.5 * Math.sin(2 * Math.PI * (t / PER - i * DS / WAVE)))) : tn.hw;
  // taško perkėlimas į (x,y) smulkiais žingsniais: 'ok' | 'crash' | 'finish'
  function move(tn, st, x, y, t) {
    const n = tn.pts.length, x0 = st.x, y0 = st.y, dx = x - x0, dy = y - y0, k = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 1.5));
    for (let s = 1; s <= k; s++) {
      const px = x0 + dx * s / k, py = y0 + dy * s / k;
      let best = Infinity, bi = st.i;
      for (let i = Math.max(0, st.i - 30); i < Math.min(n, st.i + 31); i++) { const d = Math.hypot(tn.pts[i][0] - px, tn.pts[i][1] - py); if (d < best) { best = d; bi = i; } }
      if (best > hwAt(tn, bi, t) - tn.dot) { st.x = px; st.y = py; return 'crash'; }
      st.x = px; st.y = py; st.i = bi;
      if (bi >= n - 1 - Math.ceil(tn.hw / 2 / DS)) return 'finish';
    }
    return 'ok';
  }

  IQ.register({
    id: 'takelis',
    name: 'Takelis',
    cat: 'judesys',
    desc: 'Nuvesk tašką vingiuotu tuneliu nuo starto iki finišo, neliesdamas sienų ir neviršydamas laiko.',
    skill: 'Judesio tikslumas',
    rules: '<p>Paimk tašką prie žalio starto (prispausk pirštą ar pelę šalia jo) ir <b>vesk tuneliu</b> iki languoto finišo. Taškas negali paliesti sienų. Atitraukus pirštą taškas lieka vietoje — vėl jį paimk ir tęsk. Laikas pradeda eiti, kai pirmą kartą paimi tašką.</p>' +
      '<p>Palietus sieną prarandama viena gyvybė, o taškas grįžta į paskutinį pasiektą kontrolinį tašką (jei jų yra) arba į startą. Užduotis neįveikta, jei baigiasi gyvybės arba laikas. Laiko riba apskaičiuojama pagal vairavimo (Accot–Zhai) dėsnį: kuo ilgesnis ir siauresnis tunelis, tuo daugiau laiko.</p>' +
      '<p>Sunkumas (tunelio plotis px · ilgis · posūkiai · gyvybės): 1 lygis — 52 · trumpas · švelnūs · 3, du kontroliniai taškai; 2 lygis — 44 · vidutinis · 3, du kontroliniai; 3 lygis — 38 · ilgesnis · staigesni · 2, vienas kontrolinis; 4 lygis — 32 · ilgas · staigūs · 2; 5 lygis — 30 · labai ilgas · 1 gyvybė, mažiau laiko; 6 lygis — sienos juda: tunelis bangomis siaurėja iki 23 px, 1 gyvybė. Plotis nurodytas 360 px laukui; kiekvienas tunelis sugeneruojamas iš naujo ir visada pravažiuojamas. Paskesnėse lygio užduotyse tunelis šiek tiek ilgesnis ir vingiuotesnis.</p>',
    unit: 's', lowerBetter: true, fmt: v => (v / 1000).toFixed(1).replace('.', ',') + ' s',
    icon: '<path d="M5 33c0-10 8-10 12-14s0-12 8-14 10 4 10 8" stroke-width="7" opacity=".3"/><path d="M5 33c0-10 8-10 12-14s0-12 8-14 10 4 10 8"/><circle cx="5" cy="33" r="3" fill="currentColor"/>',
    brain: {
      r: ['cereb', 'parietal'], a: 'gp',
      about: 'Žaidimas lavina tikslų, valdomą judesį siaurame kelyje. Pagal vairavimo dėsnį judesio laikas didėja su kelio ilgiu ir mažėja su jo pločiu, todėl tenka nuolat derinti greitį ir tikslumą. Tokie judesiai siejami su smegenėlėmis, kurios tikslina judesio trajektoriją, ir momenine skiltimi, kuri sieja regą su rankos padėtimi. Įgūdis praverčia rašant, piešiant, valdant pelę ar įrankius.',
      tip: 'Posūkiuose sulėtink, tiesiose atkarpose — paspartink. Žiūrėk ne į tašką, o šiek tiek į priekį tunelyje. Judančiose sienose palauk, kol siaurėjimo banga praeis.'
    },
    _h: { P, DS, gen, verify, move, hwAt, smooth },
    start(root, api) {
      const { h } = IQ;
      IQ.css('takelis', `
        .tk2-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%}
        .tk2-time{height:8px;background:var(--card2);border-radius:9px;overflow:hidden}
        .tk2-time i{display:block;height:100%;background:var(--c,var(--brand));width:100%}
        .tk2-cv{display:block;border-radius:14px;touch-action:none;user-select:none;-webkit-user-select:none;border:1px solid var(--line)}
        .tk2-hud{display:flex;gap:14px;justify-content:center;font-weight:600;flex-wrap:wrap;font-size:15px}
        .tk2-hud b{font-size:19px}`);
      const L = api.level, T = api.task;
      const W = Math.round(Math.min(Math.max(root.clientWidth || 320, 260), 520));
      const H = Math.round(Math.min(W * (W < 420 ? 1.1 : 0.85), Math.max(240, (window.innerHeight || 640) - 200)));
      const tn = gen(L, T, Math.random, W, H);
      const n = tn.pts.length, LIMIT = tn.limit;
      let lives = tn.lives, phase = 'wait', stopped = false, drag = null, t = 0, last = 0, flash = 0, cp = 0;
      const st = { x: 0, y: 0, i: 0 };
      function place(i) { st.i = i; st.x = tn.pts[i][0]; st.y = tn.pts[i][1]; }
      place(Math.min(n - 1, Math.ceil(tn.dot / 2)));

      const cv = h('canvas', { class: 'tk2-cv', style: { width: W + 'px', height: H + 'px' }, 'aria-label': 'Tunelio laukas' });
      const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
      const g = cv.getContext('2d'); g.scale(dpr, dpr);
      const bar = h('i'), time = h('div', { class: 'tk2-time', style: { width: W + 'px' } }, bar);
      const hLeft = h('b', null, LIMIT.toFixed(1).replace('.', ',') + ' s'), hLives = h('b', null, '♥'.repeat(lives));
      const hud = h('div', { class: 'tk2-hud' }, h('span', null, 'Liko: ', hLeft), h('span', null, 'Gyvybės: ', hLives));
      const game = h('div', { class: 'tk2-wrap' }, hud, time, cv);
      let col = {};
      function colors() {
        const probe = h('i', { style: { display: 'none' } }); root.append(probe);
        const v = n => { probe.style.color = ''; probe.style.color = `var(${n})`; const c = getComputedStyle(probe).color; return c && c !== 'rgba(0, 0, 0, 0)' ? c : ''; };
        col = { bg: v('--card2') || '#e9edf7', card: v('--card') || '#fff', line: v('--line') || '#ccc', ink: v('--ink') || '#121826', dot: v('--accent') || '#ff5a3c', good: v('--good') || '#15925a', bad: v('--bad') || '#d4342a', muted: v('--muted') || '#888' };
        probe.remove();
      }
      function draw() {
        g.clearRect(0, 0, W, H); g.fillStyle = col.bg; g.fillRect(0, 0, W, H);
        // tunelis — daugiakampis iš dviejų lygiagrečių kreivių
        const side = sgn => { for (let i = 0; i < n; i += 2) { const w = hwAt(tn, i, t), p = tn.pts[i]; g[i ? 'lineTo' : 'moveTo'](p[0] + sgn * tn.nrm[i][0] * w, p[1] + sgn * tn.nrm[i][1] * w); } };
        g.beginPath(); side(1);
        for (let i = n - 1 - ((n - 1) % 2); i >= 0; i -= 2) { const w = hwAt(tn, i, t), p = tn.pts[i]; g.lineTo(p[0] - tn.nrm[i][0] * w, p[1] - tn.nrm[i][1] * w); }
        g.closePath(); g.fillStyle = col.card; g.fill();
        g.lineWidth = 2.5; g.strokeStyle = flash > 0 ? col.bad : col.ink; g.lineJoin = 'round';
        g.beginPath(); side(1); g.stroke();
        g.beginPath(); for (let i = 0; i < n; i += 2) { const w = hwAt(tn, i, t), p = tn.pts[i]; g[i ? 'lineTo' : 'moveTo'](p[0] - tn.nrm[i][0] * w, p[1] - tn.nrm[i][1] * w); } g.stroke();
        // startas, kontroliniai taškai, finišas
        const p0 = tn.pts[0]; g.fillStyle = col.good; g.globalAlpha = 0.35; g.beginPath(); g.arc(p0[0], p0[1], tn.hw * 0.9, 0, 6.283); g.fill(); g.globalAlpha = 1;
        tn.cps.forEach((k, j) => { const p = tn.pts[k], w = hwAt(tn, k, t); g.strokeStyle = j < cp ? col.good : col.muted; g.lineWidth = 3; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(p[0] + tn.nrm[k][0] * w, p[1] + tn.nrm[k][1] * w); g.lineTo(p[0] - tn.nrm[k][0] * w, p[1] - tn.nrm[k][1] * w); g.stroke(); g.setLineDash([]); });
        const pe = tn.pts[n - 1], ne = tn.nrm[n - 1], we = hwAt(tn, n - 1, t), sq = Math.max(4, we / 3);
        for (let a = -3; a < 3; a++) for (let b = 0; b < 2; b++) { g.fillStyle = (a + b) % 2 ? col.ink : col.card; const tx = -ne[1], ty = ne[0];
          const cx = pe[0] + ne[0] * (a + 0.5) * sq - tx * (b + 0.5) * sq, cy = pe[1] + ne[1] * (a + 0.5) * sq - ty * (b + 0.5) * sq; g.fillRect(cx - sq / 2, cy - sq / 2, sq, sq); }
        // taškas
        g.fillStyle = col.dot; g.beginPath(); g.arc(st.x, st.y, tn.dot, 0, 6.283); g.fill();
        if (!drag && phase !== 'done') { g.strokeStyle = col.dot; g.lineWidth = 2; g.globalAlpha = 0.5 + 0.5 * Math.sin(performance.now() / 200); g.beginPath(); g.arc(st.x, st.y, tn.dot + 7, 0, 6.283); g.stroke(); g.globalAlpha = 1; }
      }
      const xy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
      cv.addEventListener('pointerdown', e => {
        e.preventDefault(); if (phase === 'done') return;
        const [x, y] = xy(e);
        if (Math.hypot(x - st.x, y - st.y) > tn.dot + 16) { api.toast('Paimk tašką — prispausk šalia jo.'); return; }
        try { cv.setPointerCapture(e.pointerId); } catch (x2) {}
        drag = { id: e.pointerId, ox: st.x - x, oy: st.y - y };
        if (phase === 'wait') { phase = 'run'; last = performance.now(); }
      });
      cv.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id || phase !== 'run') return;
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        for (const ev of (evs.length ? evs : [e])) { const [x, y] = xy(ev); if (step(x + drag.ox, y + drag.oy)) break; }
      });
      const up = e => { if (drag && e.pointerId === drag.id) drag = null; };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      function step(x, y) {
        const r = move(tn, st, x, y, t);
        while (cp < tn.cps.length && st.i >= tn.cps[cp]) cp++;
        if (r === 'finish') { finish(true); return true; }
        if (r === 'crash') {
          lives--; flash = 0.5; drag = null; hLives.textContent = '♥'.repeat(Math.max(0, lives)) || '—';
          if (lives <= 0) { finish(false, 'Taškas palietė sieną.'); return true; }
          place(cp ? tn.cps[cp - 1] : Math.min(n - 1, Math.ceil(tn.dot / 2)));
          api.toast('Palietei sieną! Paimk tašką ir tęsk.');
          return true;
        }
        return false;
      }
      function loop(now) {
        if (stopped || !root.isConnected) return;
        if (phase === 'run') {
          const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; flash = Math.max(0, flash - dt);
          // judančios sienos gali užspausti stovintį tašką
          if (tn.amp && st.i > 0) { const w = hwAt(tn, st.i, t), p = tn.pts[st.i]; if (Math.hypot(p[0] - st.x, p[1] - st.y) > w - tn.dot) step(st.x, st.y); }
          const left = Math.max(0, LIMIT - t);
          bar.style.width = left / LIMIT * 100 + '%'; hLeft.textContent = left.toFixed(1).replace('.', ',') + ' s';
          api.status(`Liko ${left.toFixed(1).replace('.', ',')} s · Gyvybės ${lives} · Nueita ${Math.round(st.i / (n - 1) * 100)} %`);
          if (left <= 0 && phase === 'run') finish(false, 'Baigėsi laikas.');
        }
        draw();
        if (phase !== 'done' || flash > 0) requestAnimationFrame(loop);
      }
      function finish(won, why) {
        if (phase === 'done') return;
        phase = 'done'; drag = null;
        const ms = Math.round(t * 1000), tt = (ms / 1000).toFixed(1).replace('.', ',');
        api.after(300, () => won ? api.win(`Finišas per ${tt} s (riba ${String(LIMIT).replace('.', ',')} s), liko gyvybių: ${lives}.`, ms)
          : api.lose(`${why} Nueita ${Math.round(st.i / (n - 1) * 100)} % kelio.`));
        requestAnimationFrame(draw);
      }
      root._t = {
        area: '.tk2-wrap', tn, get phase() { return phase; }, get lives() { return lives; }, get prog() { return st.i; },
        // kliento koordinatės: tunelio vidurio linija (kas k mėginių) ir taško padėtis
        path(k = 3, from = 0) { const q = cv.getBoundingClientRect(); const o = []; for (let i = from; i < n; i += k) o.push([q.left + tn.pts[i][0] * q.width / W, q.top + tn.pts[i][1] * q.height / H]); o.push([q.left + tn.pts[n - 1][0] * q.width / W, q.top + tn.pts[n - 1][1] * q.height / H]); return o; },
        dot() { const q = cv.getBoundingClientRect(); return [q.left + st.x * q.width / W, q.top + st.y * q.height / H, st.i]; },
        // taškas už sienos: statmenai nuo dabartinės vietos per du tunelio pločius
        out() { const q = cv.getBoundingClientRect(), nr = tn.nrm[st.i], d = tn.hw * 2.2; let x = st.x + nr[0] * d, y = st.y + nr[1] * d;
          if (x < 2 || y < 2 || x > W - 2 || y > H - 2) { x = st.x - nr[0] * d; y = st.y - nr[1] * d; } return [q.left + x * q.width / W, q.top + y * q.height / H]; }
      };
      const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
        h('p', null, `Nuvesk tašką tuneliu iki finišo neliesdamas sienų.${tn.amp ? ' Sienos juda — tunelis bangomis siaurėja.' : ''}`),
        h('p', null, h('b', null, `Laiko riba: ${String(LIMIT).replace('.', ',')} s · Gyvybės: ${tn.lives}`)));
      const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
        intro.remove(); root.append(game); colors(); api.every(1000, colors);
        requestAnimationFrame(loop);
      } }, 'Pradėti');
      intro.append(go); root.append(intro);
      api.status(`Laiko riba ${String(LIMIT).replace('.', ',')} s · Gyvybės ${tn.lives}`);
      go.focus({ preventScroll: true });
      return () => { stopped = true; };
    }
  });
})();
