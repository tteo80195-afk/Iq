/* Rask kitokį — „kas netinka“ užduotys ir Raveno tipo matricos. */
IQ.register({
  id: 'kitoks',
  name: 'Rask kitokį',
  cat: 'logika',
  desc: 'Rask figūrą, kuri netinka, arba trūkstamą matricos langelį.',
  skill: 'Abstraktus mąstymas',
  rules: '<p><b>Kas netinka:</b> visos figūros, išskyrus vieną, turi bendrą savybę (forma, spalva, kiekis, užpildas, dydis, veidrodinis atspindys, formos ir spalvos atitikimas, lyginis kiekis). Spausk tą vieną kitokią (arba jos numerį klaviatūra).</p>' +
    '<p><b>Matricos (IQ 135–150):</b> 3×3 lentelėje kiekviena eilutė paklūsta toms pačioms taisyklėms (pvz., kiekis didėja, figūra sukasi, kiekvienoje eilutėje — visos trys formos). Iš 6 variantų pasirink, kas turi būti vietoje „?“ (klavišai 1–6).</p>' +
    '<p>Po atsakymo parodoma taisyklė; „Toliau“ arba Enter — kitas klausimas. Užduotyje 6 klausimai, reikia bent 5 teisingų.</p>',
  fmt: v => v + '/6',
  icon: '<circle cx="11" cy="11" r="5"/><circle cx="29" cy="11" r="5"/><circle cx="11" cy="29" r="5"/><rect x="24" y="24" width="10" height="10" fill="currentColor"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('kitoks', `
      .kt-wrap{width:min(560px,96vw);display:flex;flex-direction:column;gap:12px;align-items:center}
      .kt-grid{display:grid;gap:8px;touch-action:manipulation}
      .kt-c{width:min(108px,27vw);aspect-ratio:1;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:4px;position:relative;display:block}
      button.kt-c{cursor:pointer}
      .kt-c svg{width:100%;height:100%;display:block}
      .kt-c b{position:absolute;left:6px;top:2px;font-size:12px;color:var(--muted)}
      .kt-c.q{display:grid;place-items:center;font-size:36px;font-weight:800;color:var(--muted);border-style:dashed}
      .kt-c.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card))}
      .kt-c.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
      .kt-opts .kt-c{width:min(96px,26vw)}
      .kt-ex{text-align:center;max-width:520px;min-height:1.5em}
      .kt-ex b.g{color:var(--good)} .kt-ex b.r{color:var(--bad)}`);
    const L = api.level, T = api.task, N = 6, NEED = 5;
    const R = (a, b) => a + IQ.rand(b - a + 1);
    const SH = ['circle', 'square', 'tri', 'diamond', 'pent', 'hex', 'star', 'cross'];
    const SHN = { circle: 'apskritimai', square: 'kvadratai', tri: 'trikampiai', diamond: 'rombai', pent: 'penkiakampiai', hex: 'šešiakampiai', star: 'žvaigždės', cross: 'kryžiai', arrow: 'rodyklės', flag: 'vėliavėlės' };
    const COL = ['#e8590c', '#1c7ed6', '#2f9e44', '#ae3ec9', '#e0a100'];
    const COLN = ['oranžinės', 'mėlynos', 'žalios', 'violetinės', 'geltonos'];
    const FILLS = ['solid', 'outline', 'stripe'];
    const FILLN = { solid: 'pilnai nuspalvintos', outline: 'tik kontūrai', stripe: 'brūkšniuotos' };
    let uid = 0;

    /* ---------- piešimas ---------- */
    function shapePath(s, r) {
      const poly = (n, off) => Array.from({ length: n }, (_, i) => { const a = (off + i * 360 / n) * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; });
      const P = pts => 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z';
      switch (s) {
        case 'circle': return `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
        case 'square': return P(poly(4, 45).map(p => [p[0] * .9, p[1] * .9]));
        case 'tri': return P(poly(3, 0).map(p => [p[0], p[1] + r * .15]));
        case 'diamond': return P([[0, -r], [r * .7, 0], [0, r], [-r * .7, 0]]);
        case 'pent': return P(poly(5, 0));
        case 'hex': return P(poly(6, 30));
        case 'star': return P(Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180, q = i % 2 ? r * .45 : r; return [q * Math.sin(a), -q * Math.cos(a)]; }));
        case 'cross': { const t = r * .33; return P([[-t, -r], [t, -r], [t, -t], [r, -t], [r, t], [t, t], [t, r], [-t, r], [-t, t], [-r, t], [-r, -t], [-t, -t]]); }
        case 'arrow': return P([[0, -r], [r * .75, -r * .1], [r * .28, -r * .1], [r * .28, r], [-r * .28, r], [-r * .28, -r * .1], [-r * .75, -r * .1]]);
        case 'flag': return P([[-r * .5, r], [-r * .5, -r], [r * .8, -r * .55], [-r * .1, -r * .1], [-r * .1, r]]);
      }
    }
    const POS = { 1: [[50, 50]], 2: [[29, 50], [71, 50]], 3: [[50, 28], [28, 70], [72, 70]], 4: [[29, 29], [71, 29], [29, 71], [71, 71]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]] };
    const RAD = { 1: 32, 2: 18, 3: 17, 4: 16, 5: 13 };
    function svg(f) {
      const id = 'ktp' + (++uid), c = COL[f.color];
      let r = RAD[f.count] * (f.size === 0 ? .6 : 1);
      const fill = f.fill === 'solid' ? c : f.fill === 'stripe' ? `url(#${id})` : 'none';
      const d = shapePath(f.shape, r);
      const items = POS[f.count].map(([x, y]) => `<path d="${d}" transform="translate(${x} ${y}) rotate(${f.rot || 0}) scale(${f.mir ? -1 : 1} 1)" fill="${fill}" stroke="${c}" stroke-width="3.2" stroke-linejoin="round"/>`).join('');
      const defs = f.fill === 'stripe' ? `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.6" height="6" fill="${c}"/></pattern></defs>` : '';
      return `<svg viewBox="0 0 100 100" aria-hidden="true">${defs}${items}</svg>`;
    }

    /* ---------- „kas netinka“ ---------- */
    const ATTR = ['shape', 'color', 'count', 'fill', 'size'];
    const VALS = { shape: SH, color: [0, 1, 2, 3, 4], count: [1, 2, 3, 4], fill: FILLS, size: [0, 1] };
    const LVO = [
      { n: [4], rules: ['shape', 'color'], vary: 0 },
      { n: [6], rules: ['shape', 'color', 'count', 'fill'], vary: 1 },
      { n: [6, 9], rules: ['count', 'fill', 'size', 'shape', 'color'], vary: 2 },
      { n: [9], rules: ['mirror', 'pair', 'parity'], vary: 2 }];
    function spread(n, vals) { // reikšmės, kiekviena pasikartoja bent 2 kartus
      const k = Math.min(vals.length, Math.max(2, Math.floor(n / 2)), R(2, 3));
      const vs = IQ.shuffle(vals.slice()).slice(0, k), out = [];
      for (let i = 0; i < n; i++) out.push(vs[i % k]);
      return IQ.shuffle(out);
    }
    function okDistractors(items, skip) {
      for (const a of ATTR) {
        if (skip.includes(a)) continue;
        const cnt = {}; items.forEach(f => cnt[f[a]] = (cnt[f[a]] || 0) + 1);
        if (Object.values(cnt).some(c => c === 1)) return false;
      }
      return true;
    }
    function oddRound() {
      const P = LVO[L];
      for (let tries = 0; tries < 500; tries++) {
        const n = IQ.pick(P.n), rule = IQ.pick(P.rules);
        const base = { shape: IQ.pick(SH), color: IQ.rand(5), count: IQ.pick([1, 1, 2, 3]), fill: rule === 'fill' ? IQ.pick(FILLS) : 'solid', size: 1, rot: 0 };
        const items = Array.from({ length: n }, () => ({ ...base }));
        const fixed = rule === 'mirror' ? ['shape', 'count', 'size', 'fill'] : rule === 'pair' ? ['shape', 'color'] : rule === 'parity' ? ['count'] : [rule];
        const pool = ATTR.filter(a => !fixed.includes(a) && !(a === 'size' && rule !== 'size' && L < 3));
        const vary = IQ.shuffle(pool).slice(0, P.vary + (T >= 5 && L >= 1 ? 1 : 0));
        for (const a of vary) { const vs = spread(n, VALS[a].filter(v => !(a === 'count' && v > 3 && n > 6))); items.forEach((f, i) => f[a] = vs[i]); }
        const odd = IQ.rand(n);
        let text;
        if (rule === 'mirror') {
          items.forEach(f => { f.shape = 'flag'; f.count = 1; f.size = 1; f.fill = 'solid'; f.rot = IQ.rand(8) * 45; });
          items[odd].mir = 1;
          text = 'Visos figūros — ta pati vėliavėlė, tik pasukta; ši yra veidrodinis atspindys.';
        } else if (rule === 'pair') {
          const shapes = IQ.shuffle(SH.slice()).slice(0, n / 3), cols = IQ.shuffle([0, 1, 2, 3, 4]).slice(0, n / 3);
          const order = IQ.shuffle(Array.from({ length: n }, (_, i) => i % (n / 3)));
          items.forEach((f, i) => { f.shape = shapes[order[i]]; f.color = cols[order[i]]; });
          const g = order[odd], other = (g + 1 + IQ.rand(n / 3 - 1)) % (n / 3);
          items[odd].color = cols[other];
          text = `Kiekviena forma turi savo spalvą (pvz., ${SHN[shapes[g]]} — ${COLN[cols[g]]} spalvos), o čia ši taisyklė pažeista.`;
        } else if (rule === 'parity') {
          const even = Math.random() < .5;
          const vs = spread(n, even ? [2, 4] : [1, 3]);
          items.forEach((f, i) => f.count = vs[i]);
          items[odd].count = even ? IQ.pick([1, 3]) : IQ.pick([2, 4]);
          text = `Visur ${even ? 'lyginis' : 'nelyginis'} figūrų skaičius (${even ? '2 arba 4' : '1 arba 3'}), tik čia — ${even ? 'nelyginis' : 'lyginis'}.`;
        } else {
          const ov = IQ.pick(VALS[rule].filter(v => v !== base[rule]));
          items[odd][rule] = ov;
          text = {
            shape: `Visur — ${SHN[base.shape]}, tik čia kita forma.`,
            color: `Visos figūros ${COLN[base.color]} spalvos, tik ši — kitos.`,
            count: `Visuose langeliuose po ${base.count} figūr${base.count === 1 ? 'ą' : 'as'}, tik čia — ${ov}.`,
            fill: `Visos figūros ${FILLN[base.fill]}, tik ši — ne.`,
            size: `Visos figūros ${base.size ? 'didelės' : 'mažos'}, tik ši — ${base.size ? 'maža' : 'didelė'}.`
          }[rule];
        }
        if (rule === 'parity' && items.filter(f => f.count % 2 !== items[odd].count % 2).length !== n - 1) continue;
        if (!okDistractors(items, rule === 'pair' ? ['shape', 'color'] : rule === 'parity' ? ['count'] : rule === 'mirror' ? ['shape'] : [rule])) continue;
        // visos figūros skirtingos (išskyrus veidrodinę užduotį, kur skiriasi posūkiu)
        if (rule !== 'mirror' && new Set(items.map(f => JSON.stringify(f))).size < (P.vary ? 3 : 2)) continue;
        return { kind: 'odd', items, odd, text };
      }
    }

    /* ---------- Raveno matricos ---------- */
    function ravenRound() {
      const nRules = (L === 4 ? 2 : 3) + (T >= 5 ? 1 : 0);
      for (let tries = 0; tries < 500; tries++) {
        const useRot = (L === 5 || T >= 5) && Math.random() < .6;
        const cand = useRot ? ['rot', 'count', 'color', 'fill'] : ['shape', 'count', 'color', 'fill'];
        const act = IQ.shuffle(cand).slice(0, nRules);
        if (useRot && !act.includes('rot')) act[0] = 'rot';
        const cells = [];
        const rules = {}, texts = [];
        // konstantos
        const base = { shape: useRot ? IQ.pick(['arrow', 'flag']) : IQ.pick(SH), color: IQ.rand(5), count: 1, fill: 'solid', size: 1, rot: 0 };
        for (const a of act) {
          if (a === 'count') { const kind = IQ.pick(['prog', 'prog', 'dist']); const st = [R(1, 2), R(1, 2), R(1, 2)], tri = IQ.shuffle([1, 2, 3]);
            rules.count = (r, c) => kind === 'prog' ? st[r] + c : tri[(c + r) % 3];
            texts.push(kind === 'prog' ? 'figūrų skaičius kiekvienoje eilutėje didėja vienetu' : 'kiekvienoje eilutėje yra 1, 2 ir 3 figūros'); }
          if (a === 'shape') { const sh = IQ.shuffle(SH.slice()).slice(0, 3), sft = IQ.pick([1, 2]); rules.shape = (r, c) => sh[(c + r * sft) % 3]; texts.push('kiekvienoje eilutėje yra visos trys formos'); }
          if (a === 'color') { const kind = IQ.pick(['row', 'dist']), cl = IQ.shuffle([0, 1, 2, 3, 4]).slice(0, 3), sft = IQ.pick([1, 2]);
            rules.color = (r, c) => kind === 'row' ? cl[r] : cl[(c + r * sft) % 3]; texts.push(kind === 'row' ? 'spalva eilutėje nesikeičia' : 'kiekvienoje eilutėje yra visos trys spalvos'); }
          if (a === 'fill') { const sft = IQ.pick([1, 2]), fo = IQ.shuffle(FILLS.slice()); rules.fill = (r, c) => fo[(c + r * sft) % 3]; texts.push('kiekvienoje eilutėje — trys skirtingi užpildai'); }
          if (a === 'rot') { const step = IQ.pick([45, 90]), st = [IQ.rand(8) * 45, IQ.rand(8) * 45, IQ.rand(8) * 45]; rules.rot = (r, c) => (st[r] + c * step) % 360; texts.push(`kiekviena kita figūra eilutėje pasukta dar ${step}° pagal laikrodžio rodyklę`); }
        }
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
          const f = { ...base }; for (const a in rules) f[a] = rules[a](r, c); cells.push(f);
        }
        const ans = cells[8], key = f => JSON.stringify([f.shape, f.color, f.count, f.fill, f.rot % 360]);
        // klaidingi variantai: pakeičiamas vienas (kartais du) požymis
        const alt = a => {
          if (a === 'count') return [1, 2, 3, 4].filter(v => v !== ans.count);
          if (a === 'shape') return (rules.shape ? [0, 1, 2].map(c => rules.shape(0, c)) : SH).filter(v => v !== ans.shape);
          if (a === 'color') return [0, 1, 2, 3, 4].filter(v => v !== ans.color);
          if (a === 'fill') return FILLS.filter(v => v !== ans.fill);
          if (a === 'rot') return [45, 90, 135, 180, 225, 270, 315].map(d => (ans.rot + d) % 360);
          return [];
        };
        const seen = new Set([key(ans)]), opts = [ans];
        const attrs = act.concat(['color', 'count', 'fill']);
        for (let k = 0; k < 200 && opts.length < 6; k++) {
          const f = { ...ans }, n = k < 60 ? 1 : 2;
          for (const a of IQ.shuffle(k < 30 ? act.slice() : attrs.slice()).slice(0, n)) { const v = alt(a); if (v.length) f[a] = IQ.pick(v); }
          if (!seen.has(key(f))) { seen.add(key(f)); opts.push(f); }
        }
        if (opts.length < 6) continue;
        const text = texts.join('; ') + '.';
        return { kind: 'raven', cells, opts: IQ.shuffle(opts), ans, key, text: text[0].toUpperCase() + text.slice(1) };
      }
    }
    const makeRound = () => { for (;;) { const r = L >= 4 ? ravenRound() : oddRound(); if (r) return r; } };
    root._round = makeRound;

    /* ---------- žaidimas ---------- */
    let qi = 0, good = 0, cur = null, answered = false;
    const head = h('p', { class: 'note', style: { margin: 0 } });
    const board = h('div', { class: 'kt-wrap' });
    const ex = h('div', { class: 'kt-ex', 'aria-live': 'polite' });
    const nextB = h('button', { class: 'btn', onclick: next, style: { display: 'none' } }, 'Toliau');
    root.append(h('div', { class: 'kt-wrap' }, head, board, ex, nextB));
    const st = () => api.status(`Klausimas ${Math.min(qi + 1, N)}/${N} · Teisingai: ${good} · Tikslas: ${NEED}/${N}`);
    function ask() {
      cur = makeRound(); answered = false; board.innerHTML = ''; ex.textContent = ''; nextB.style.display = 'none';
      if (cur.kind === 'odd') {
        head.textContent = `Klausimas ${qi + 1}/${N}. Kuri figūra netinka?`;
        const cols = cur.items.length === 4 ? 2 : 3;
        const g = h('div', { class: 'kt-grid', style: { gridTemplateColumns: `repeat(${cols},auto)` } });
        cur.items.forEach((f, i) => { const b = h('button', { class: 'kt-c', html: svg(f), 'aria-label': 'Figūra ' + (i + 1), onclick: () => answer(i) }); b.prepend(h('b', null, String(i + 1))); g.append(b); });
        board.append(g);
      } else {
        head.textContent = `Klausimas ${qi + 1}/${N}. Kas turi būti vietoje „?“`;
        const g = h('div', { class: 'kt-grid', style: { gridTemplateColumns: 'repeat(3,auto)' } });
        cur.cells.forEach((f, i) => g.append(i === 8 ? h('div', { class: 'kt-c q' }, '?') : h('div', { class: 'kt-c', html: svg(f) })));
        const o = h('div', { class: 'kt-grid kt-opts', style: { gridTemplateColumns: 'repeat(3,auto)' } });
        cur.opts.forEach((f, i) => { const b = h('button', { class: 'kt-c', html: svg(f), 'aria-label': 'Variantas ' + (i + 1), onclick: () => answer(i) }); b.prepend(h('b', null, String(i + 1))); o.append(b); });
        board.append(g, h('p', { class: 'note', style: { margin: 0 } }, 'Variantai:'), o);
      }
      st();
    }
    function answer(i) {
      if (answered || api.ended) return;
      answered = true;
      const btns = board.querySelectorAll('button.kt-c');
      const right = cur.kind === 'odd' ? cur.odd : cur.opts.findIndex(f => cur.key(f) === cur.key(cur.ans));
      const ok = i === right; if (ok) good++;
      btns[right].classList.add('ok'); if (!ok) btns[i].classList.add('bad');
      if (cur.kind === 'raven') { const q = board.querySelector('.kt-c.q'); q.classList.remove('q'); q.innerHTML = svg(cur.ans); q.classList.add('ok'); }
      ex.innerHTML = ''; ex.append(ok ? h('b', { class: 'g' }, 'Teisingai! ') : h('b', { class: 'r' }, 'Neteisingai. '), cur.text);
      qi++; st();
      nextB.textContent = qi >= N ? 'Baigti' : 'Toliau'; nextB.style.display = ''; nextB.focus();
    }
    function next() {
      if (!answered || api.ended) return;
      if (qi >= N) { const t = `Teisingai ${good} iš ${N} (reikėjo ${NEED}).`; return good >= NEED ? api.win(t, good) : api.lose(t, good); }
      ask();
    }
    api.key(e => {
      if (api.ended) return;
      if (answered) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } return; }
      const n = cur.kind === 'odd' ? cur.items.length : 6, k = +e.key;
      if (k >= 1 && k <= n) answer(k - 1);
    });
    ask();
  }
});
