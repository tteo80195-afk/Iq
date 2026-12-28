/* Erdvinis sukimas — atskirk pasuktą figūrą nuo veidrodinės. */
IQ.register({
  id: 'rotacija',
  name: 'Erdvinis sukimas',
  cat: 'erdve',
  desc: 'Rask figūrą, kuri yra tik pasukta, o ne veidrodinė.',
  skill: 'Erdvinis mąstymas',
  rules: '<p>Viršuje — pavyzdinė figūra. Iš keturių variantų tik vienas yra <b>ta pati figūra, tik pasukta</b>. Kiti trys — veidrodiniai atspindžiai (taip pat pasukti), jų jokiu sukimu plokštumoje ar erdvėje nesutapdinsi su pavyzdžiu.</p>' +
    '<p>Spausk teisingą variantą arba klavišus 1–4. Vienoje užduotyje — 8 klausimai, reikia bent 6 teisingų; aukštesniuose lygiuose yra ir laiko limitas. Taškai: 100 už teisingą atsakymą minus sugaištos sekundės.</p>' +
    '<p>1–2 lygiai — plokščios figūros sukamos 90° kampais, 3 lygis — 45°, 4 lygis — bet kokiu kampu, 5–6 lygiai — erdvinės kubelių figūros (didesnės ir su laiko limitu).</p>',
  unit: 'tšk.',
  icon: '<path d="M8 8h8v8h8v8H8z"/><path d="M32 14a10 10 0 0 1-6 16" /><path d="M26 30l-1-5M26 30l5-2"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('rotacija', `
      .rt-wrap{width:min(560px,96vw);display:flex;flex-direction:column;gap:12px;align-items:center}
      .rt-ref{width:min(170px,36vw);aspect-ratio:1;background:var(--card);border:2px solid var(--brand);border-radius:16px;padding:6px}
      .rt-opts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;width:100%;touch-action:manipulation}
      @media(max-width:520px){.rt-opts{grid-template-columns:repeat(2,minmax(0,1fr));width:min(320px,86vw)}}
      .rt-o{aspect-ratio:1;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:6px;position:relative}
      .rt-o b{position:absolute;left:8px;top:4px;font-size:13px;color:var(--muted)}
      .rt-o.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card))}
      .rt-o.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
      .rt-ref svg,.rt-o svg{width:100%;height:100%;display:block}
      .rt-c{fill:color-mix(in srgb,var(--accent) 70%,var(--card));stroke:var(--ink);stroke-width:.06}
      .rt-t{fill:color-mix(in srgb,var(--p2l) 30%,var(--card));stroke:var(--ink);stroke-width:.04;stroke-linejoin:round}
      .rt-l{fill:color-mix(in srgb,var(--p2l) 62%,var(--card));stroke:var(--ink);stroke-width:.04;stroke-linejoin:round}
      .rt-r{fill:color-mix(in srgb,var(--p2l) 88%,var(--ink));stroke:var(--ink);stroke-width:.04;stroke-linejoin:round}
      .rt-bar{height:8px;width:100%;background:var(--card2);border-radius:9px;overflow:hidden}
      .rt-bar i{display:block;height:100%;background:var(--brand);border-radius:9px}`);
    const L = api.level, T = api.task, N = 8, NEED = 6;
    const R = (a, b) => a + IQ.rand(b - a + 1);
    // lygių parametrai
    const LV = [
      { d3: 0, n: [4, 5], step: 90, time: 0 },
      { d3: 0, n: [5, 6], step: 90, time: 0, rotRef: 1 },
      { d3: 0, n: [6, 7], step: 45, time: 150, rotRef: 1 },
      { d3: 0, n: [7, 8], step: 15, time: 130, rotRef: 1 },
      { d3: 1, n: [5, 6], segs: 3, time: 180 },
      { d3: 1, n: [8, 10], segs: 4, time: 170 }][L];
    const TIME = LV.time ? (LV.time - 3 * T) * 1000 : 0;

    /* ---------- 2D poliominai ---------- */
    const norm2 = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(c => [c[0] - mx, c[1] - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).join(';'); };
    const rot90 = cs => cs.map(([x, y]) => [-y, x]);
    const mir2 = cs => cs.map(([x, y]) => [-x, y]);
    function rots2(cs) { const r = []; let c = cs; for (let i = 0; i < 4; i++) { r.push(norm2(c)); c = rot90(c); } return r; }
    function poly2() {
      for (;;) {
        const n = R(LV.n[0], LV.n[1]), cs = [[0, 0]], has = new Set(['0,0']);
        while (cs.length < n) {
          const [x, y] = IQ.pick(cs), [dx, dy] = IQ.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), k = (x + dx) + ',' + (y + dy);
          if (!has.has(k)) { has.add(k); cs.push([x + dx, y + dy]); }
        }
        const rs = rots2(cs), ms = rots2(mir2(cs));
        if (new Set(rs).size < 4) continue;              // be sukimo simetrijos
        if (ms.some(m => rs.includes(m))) continue;        // chirali (atspindys ≠ pasukimas)
        const w = Math.max(...cs.map(c => c[0])) - Math.min(...cs.map(c => c[0])), hh = Math.max(...cs.map(c => c[1])) - Math.min(...cs.map(c => c[1]));
        if (Math.max(w, hh) > 4) continue;
        return cs;
      }
    }
    function svg2(cs, ang, mir) {
      const xs = cs.map(c => c[0]), ys = cs.map(c => c[1]);
      const cx = (Math.min(...xs) + Math.max(...xs) + 1) / 2, cy = (Math.min(...ys) + Math.max(...ys) + 1) / 2;
      let r = 0; cs.forEach(([x, y]) => [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => { r = Math.max(r, Math.hypot(x + a - cx, y + b - cy)); }));
      r += .25;
      const body = cs.map(([x, y]) => `<rect class="rt-c" x="${x - cx}" y="${y - cy}" width="1" height="1" rx=".08"/>`).join('');
      return `<svg viewBox="${-r} ${-r} ${2 * r} ${2 * r}" aria-hidden="true"><g transform="rotate(${ang}) scale(${mir ? -1 : 1},1)">${body}</g></svg>`;
    }
    function round2() {
      const cs = poly2(), st = LV.step, K = 360 / st;
      const refA = LV.rotRef ? IQ.rand(K) * st : 0;
      const angs = IQ.shuffle(Array.from({ length: K }, (_, i) => i * st));
      // teisingas: kampas skiriasi nuo pavyzdžio bent 30° (arba 90° žingsniu)
      const okA = angs.find(a => { const d = Math.abs(((a - refA) % 360 + 540) % 360 - 180); return d >= (st >= 90 ? 90 : 40); });
      const mirA = []; for (const a of angs) { if (mirA.length === 3) break; if (mirA.every(b => Math.abs(((a - b) % 360 + 540) % 360 - 180) >= Math.min(90, st * 2))) mirA.push(a); }
      while (mirA.length < 3) mirA.push(IQ.rand(K) * st);
      const opts = IQ.shuffle([{ ok: 1, s: svg2(cs, okA, 0) }].concat(mirA.map(a => ({ ok: 0, s: svg2(cs, a, 1) }))));
      return { ref: svg2(cs, refA, 0), opts };
    }

    /* ---------- 3D kubelių figūros ---------- */
    const ROT = (() => { // 24 sukimo matricos (perstatymai su ženklais, det = +1)
      const out = [], P = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
      for (const p of P) for (let s = 0; s < 8; s++) {
        const sg = [s & 1 ? -1 : 1, s & 2 ? -1 : 1, s & 4 ? -1 : 1];
        const M = [0, 1, 2].map(i => [0, 1, 2].map(j => j === p[i] ? sg[i] : 0));
        const det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
        if (det === 1) out.push(M);
      }
      return out;
    })();
    const app = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
    const norm3 = cs => { const m = [0, 1, 2].map(i => Math.min(...cs.map(c => c[i]))); return cs.map(c => c.map((x, i) => x - m[i])).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).join(';'); };
    function poly3() {
      for (;;) {
        const n = R(LV.n[0], LV.n[1]), cs = [[0, 0, 0]], has = new Set(['0,0,0']);
        let axis = IQ.rand(3), okk = true;
        for (let s = 0; s < LV.segs && okk; s++) {
          const left = n - cs.length, segsLeft = LV.segs - s;
          const len = s === LV.segs - 1 ? left : Math.max(1, Math.min(left - (segsLeft - 1), R(1, 3)));
          if (s) axis = IQ.pick([0, 1, 2].filter(a => a !== axis));
          const sg = IQ.pick([1, -1]);
          for (let k = 0; k < len; k++) {
            const p = cs[cs.length - 1].slice(); p[axis] += sg; const key = p.join(',');
            if (has.has(key)) { okk = false; break; }
            has.add(key); cs.push(p);
          }
        }
        if (!okk || cs.length !== n) continue;
        const forms = new Set(ROT.map(M => norm3(cs.map(c => app(M, c)))));
        const mirror = cs.map(([x, y, z]) => [-x, y, z]);
        if (ROT.some(M => forms.has(norm3(mirror.map(c => app(M, c)))))) continue; // turi būti chirali
        return cs;
      }
    }
    const PX = ([x, y, z]) => [(x - y) * 0.866, (x + y) * 0.5 - z];
    function visibleOK(cs) { // joks kubelis neturi būti visiškai uždengtas (tas pats projekcijos centras)
      const seen = new Set();
      for (const c of cs) { const k = (c[0] - c[2]) + ',' + (c[1] - c[2]); if (seen.has(k)) return false; seen.add(k); }
      return true;
    }
    function sig3(cs) { // vaizdo parašas: matomų sienelių projekcijos
      const has = new Set(cs.map(c => c.join(','))), out = [];
      const m = [0, 1, 2].map(i => Math.min(...cs.map(c => c[i])));
      for (const c of cs) {
        const p = PX(c.map((x, i) => x - m[i])).map(v => v.toFixed(2)).join(',');
        if (!has.has([c[0], c[1], c[2] + 1].join(','))) out.push('t' + p);
        if (!has.has([c[0] + 1, c[1], c[2]].join(','))) out.push('x' + p);
        if (!has.has([c[0], c[1] + 1, c[2]].join(','))) out.push('y' + p);
      }
      return out.sort().join('|');
    }
    function svg3(cs, ext) {
      const has = new Set(cs.map(c => c.join(',')));
      const ord = cs.slice().sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
      const pts = []; cs.forEach(c => [[0, 0, 0], [1, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0]].forEach(d => pts.push(PX([c[0] + d[0], c[1] + d[1], c[2] + d[2]]))));
      const mx = (Math.min(...pts.map(p => p[0])) + Math.max(...pts.map(p => p[0]))) / 2, my = (Math.min(...pts.map(p => p[1])) + Math.max(...pts.map(p => p[1]))) / 2;
      const P = v => { const [a, b] = PX(v); return (a - mx).toFixed(3) + ',' + (b - my).toFixed(3); };
      let body = '';
      for (const [x, y, z] of ord) {
        if (!has.has([x, y, z + 1].join(','))) body += `<polygon class="rt-t" points="${P([x, y, z + 1])} ${P([x + 1, y, z + 1])} ${P([x + 1, y + 1, z + 1])} ${P([x, y + 1, z + 1])}"/>`;
        if (!has.has([x + 1, y, z].join(','))) body += `<polygon class="rt-r" points="${P([x + 1, y, z])} ${P([x + 1, y + 1, z])} ${P([x + 1, y + 1, z + 1])} ${P([x + 1, y, z + 1])}"/>`;
        if (!has.has([x, y + 1, z].join(','))) body += `<polygon class="rt-l" points="${P([x, y + 1, z])} ${P([x + 1, y + 1, z])} ${P([x + 1, y + 1, z + 1])} ${P([x, y + 1, z + 1])}"/>`;
      }
      return `<svg viewBox="${-ext} ${-ext} ${2 * ext} ${2 * ext}" aria-hidden="true">${body}</svg>`;
    }
    function extent(cs) {
      const pts = []; cs.forEach(c => [[0, 0, 0], [1, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1]].forEach(d => pts.push(PX([c[0] + d[0], c[1] + d[1], c[2] + d[2]]))));
      return Math.max(Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1])) - Math.min(...pts.map(p => p[1]))) / 2;
    }
    function round3() {
      for (let tries = 0; tries < 400; tries++) {
        const cs = poly3(), mirror = cs.map(([x, y, z]) => [-x, y, z]);
        const orient = (base) => IQ.shuffle(ROT.slice()).map(M => base.map(c => app(M, c))).filter(visibleOK);
        const refs = orient(cs), mirs = orient(mirror);
        if (refs.length < 2 || mirs.length < 3) continue;
        const ref = refs[0], sref = norm3(ref);
        const ok = refs.find(o => norm3(o) !== sref);
        if (!ok) continue;
        const chosen = [ok], sigs = [sig3(ref), sig3(ok)];
        for (const m of mirs) { if (chosen.length === 4) break; const s = sig3(m); if (!sigs.includes(s) && chosen.every(c => norm3(c) !== norm3(m))) { chosen.push(m); sigs.push(s); } }
        if (chosen.length < 4) continue;
        const ext = Math.max(...[ref].concat(chosen).map(extent)) + .25;
        const opts = IQ.shuffle(chosen.map((c, i) => ({ ok: i === 0 ? 1 : 0, s: svg3(c, ext) })));
        return { ref: svg3(ref, ext), opts };
      }
      return round2();
    }
    root._round = () => LV.d3 ? round3() : round2();

    /* ---------- žaidimas ---------- */
    let qi = 0, good = 0, cur = null, lock = false, running = false, t0 = 0;
    const bar = h('div', { class: 'rt-bar' }, h('i', { style: { width: '100%' } }));
    const refEl = h('div', { class: 'rt-ref' });
    const optEl = h('div', { class: 'rt-opts' });
    const msg = h('div', { class: 'note' });
    const game = h('div', { class: 'rt-wrap' }, TIME ? bar : null, h('div', { class: 'note' }, 'Pavyzdys'), refEl, msg, optEl);
    const goal = `bent ${NEED} iš ${N} teisingai` + (TIME ? ` per ${TIME / 1000} s` : '');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', maxWidth: '440px' } },
      h('p', { style: { margin: '0 0 6px' } }, h('b', null, 'Tikslas: '), goal + '.'),
      h('p', { class: 'note', style: { margin: '0 0 12px' } }, LV.d3 ? 'Erdvinės kubelių figūros, sukamos erdvėje.' : `Plokščios figūros, sukamos ${LV.step === 15 ? 'bet kokiu' : LV.step + '°'} kampu.`),
      h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 30px' }, onclick: begin }, 'Pradėti'));
    root.append(intro);
    api.status('Tikslas: ' + goal);
    function begin() {
      if (running || api.ended) return;
      intro.remove(); root.append(game); running = true; t0 = Date.now(); ask(); api.every(250, tick);
    }
    function tick() {
      if (!running) return;
      const el = Date.now() - t0;
      if (TIME) bar.firstChild.style.width = Math.max(0, (1 - el / TIME) * 100) + '%';
      api.status(`Klausimas ${Math.min(qi + 1, N)}/${N} · Teisingai: ${good} · ${TIME ? 'Liko ' + Math.max(0, Math.ceil((TIME - el) / 1000)) : Math.floor(el / 1000)} s`);
      if (TIME && el >= TIME) finish(true);
    }
    function ask() {
      cur = root._round(); lock = false;
      refEl.innerHTML = cur.ref;
      optEl.innerHTML = '';
      cur.opts.forEach((o, i) => { const b = h('button', { class: 'rt-o', 'aria-label': 'Variantas ' + (i + 1), onclick: () => choose(i), html: o.s }); b.prepend(h('b', null, String(i + 1))); optEl.append(b); });
      msg.textContent = 'Kuris variantas — ta pati figūra, tik pasukta?';
      tick();
    }
    function choose(i) {
      if (!running || lock) return;
      lock = true;
      const ok = cur.opts[i].ok; if (ok) good++;
      [...optEl.children].forEach((b, k) => { if (cur.opts[k].ok) b.classList.add('ok'); else if (k === i) b.classList.add('bad'); });
      msg.textContent = ok ? 'Teisingai!' : 'Ne — tai veidrodinė figūra. Teisingas pažymėtas žaliai.';
      qi++;
      api.after(ok ? 600 : 1400, () => { if (!running) return; if (qi >= N) finish(false); else ask(); });
    }
    function finish(timeout) {
      if (!running) return;
      running = false; lock = true;
      const sec = Math.round((Date.now() - t0) / 1000), score = Math.max(0, good * 100 - sec);
      const text = (timeout ? 'Laikas baigėsi. ' : '') + `Teisingai ${good} iš ${N} (reikėjo ${NEED}), laikas ${sec} s.`;
      if (good >= NEED && (!timeout || qi >= N)) api.win(text, score); else api.lose(text, score);
    }
    api.key(e => {
      if (api.ended) return;
      if (!running) { if (e.key === 'Enter' && intro.isConnected) { e.preventDefault(); begin(); } return; }
      const i = '1234'.indexOf(e.key); if (i >= 0) choose(i);
    });
  }
});
