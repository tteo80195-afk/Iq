/* 24 — sujunk keturis skaičius veiksmais, kad gautum 24. */
IQ.register({
  id: 'd24',
  name: '24',
  cat: 'skaiciai',
  desc: 'Sujunk keturis skaičius veiksmais + − × ÷ ir gauk 24.',
  skill: 'Skaitinis lankstumas',
  rules: '<p>Turi keturis skaičius. Kiekvieną reikia panaudoti lygiai vieną kartą ir veiksmais + − × ÷ gauti <b>24</b>.</p>' +
    '<p>Spausk skaičių, tada veiksmą, tada kitą skaičių — abu skaičiai pavirs jų rezultatu. Kai lieka vienas skaičius 24, užduotis įveikta. Trupmenos leidžiamos (aukščiausiame lygyje be jų neapsieisi).</p>' +
    '<p>„Atšaukti“ grąžina paskutinį žingsnį, „Iš pradžių“ atkuria skaičius, „Pasiduoti“ parodo sprendimą (užduotis neįskaitoma). Klaviatūra: 1–4 renkasi skaičių pagal vietą, + − * / — veiksmą, Backspace — atšaukti, Esc — iš pradžių.</p>' +
    '<p>Kuo aukštesnis lygis, tuo mažiau sprendimų turi skaičių ketvertas (5 lygis — vos vienas ar du, 6 lygis — tik per trupmenas).</p>',
  unit: '',
  fmt: v => (v / 1000).toFixed(1) + ' s',
  lowerBetter: true,
  icon: '<rect x="5" y="5" width="30" height="30" rx="6"/><text x="20" y="26" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor" stroke="none">24</text>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('d24', `
      .d24-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:min(320px,84vw);touch-action:manipulation;user-select:none}
      .d24-t{aspect-ratio:1.8;border-radius:16px;border:2px solid var(--line);background:var(--card);font-size:clamp(30px,10vw,44px);font-weight:800;display:grid;place-items:center;padding:0;line-height:1}
      .d24-t.sel{border-color:var(--brand);background:var(--brand2);box-shadow:0 0 0 3px color-mix(in srgb,var(--brand) 35%,transparent)}
      .d24-t.gone{visibility:hidden}
      .d24-t.win{border-color:var(--good);background:color-mix(in srgb,var(--good) 22%,var(--card))}
      .d24-t small{font-size:.55em;font-weight:700}
      .d24-ops{display:flex;gap:10px;justify-content:center;touch-action:manipulation}
      .d24-ops button{width:60px;height:56px;border-radius:14px;border:2px solid var(--line);background:var(--card2);font-size:28px;font-weight:800;padding:0}
      .d24-ops button.sel{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 22%,var(--card))}
      .d24-msg{min-height:1.6em;text-align:center;font-weight:600}
      .d24-sol{font-size:20px;font-weight:700;color:var(--good)}`);
    const L = api.level, T = api.task;
    const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
    const F = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
    const OPS = ['+', '−', '×', '÷'];
    function apply(p, q, op) {
      if (op === '+') return F(p.n * q.d + q.n * p.d, p.d * q.d);
      if (op === '−') return F(p.n * q.d - q.n * p.d, p.d * q.d);
      if (op === '×') return F(p.n * q.n, p.d * q.d);
      return q.n ? F(p.n * q.d, p.d * q.n) : null;
    }
    // išraiškos užrašymas su teisingais skliaustais
    function fmt(p, q, op) {
      const low = x => x.op === '+' || x.op === '−';
      let a = p.e, b = q.e;
      if ((op === '×' || op === '÷') && low(p)) a = '(' + a + ')';
      if ((op === '−' && low(q)) || (op === '×' && low(q)) || (op === '÷' && q.op)) b = '(' + b + ')';
      return a + ' ' + op + ' ' + b;
    }
    // sprendėjas: skaičiuoja sprendimų kelius, ar yra sveikaskaitis, ar be dalybos
    function solve(nums) {
      const st = { paths: 0, intPaths: 0, plain: 0, ex: null, exInt: null };
      (function rec(a) {
        if (a.length === 1) {
          const x = a[0];
          if (x.n === 24 && x.d === 1) { st.paths++; st.ex = st.ex || x.e; if (x.i) { st.intPaths++; st.exInt = st.exInt || x.e; } if (!x.v) st.plain++; }
          return;
        }
        for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) {
          if (i === j) continue;
          const p = a[i], q = a[j], rest = a.filter((_, k) => k !== i && k !== j);
          for (const op of OPS) {
            if ((op === '+' || op === '×') && i > j) continue;
            const f = apply(p, q, op); if (!f) continue;
            rec(rest.concat([{ n: f.n, d: f.d, e: fmt(p, q, op), op, i: p.i && q.i && f.d === 1, v: p.v || q.v || op === '÷' }]));
          }
        }
      })(nums.map(n => ({ n, d: 1, e: String(n), op: null, i: true, v: false })));
      return st;
    }
    // tik per trupmenas išsprendžiami ketvertai iš 1–13 (patikrinta sprendėju)
    const FRAC = [[1, 3, 4, 6], [1, 4, 5, 6], [1, 5, 5, 5], [1, 6, 6, 8], [1, 8, 12, 12], [2, 2, 11, 11], [2, 2, 13, 13], [2, 3, 5, 12],
      [2, 4, 10, 10], [2, 5, 5, 10], [2, 7, 7, 10], [3, 3, 7, 7], [3, 3, 8, 8], [4, 4, 7, 7], [5, 5, 7, 11], [5, 7, 7, 11]];
    // lygių parametrai: didžiausias skaičius, sprendimų kelių langas (a — užd. 1, b — užd. 10)
    const LV = [{ max: 9, a: 48, b: 30, open: 1, plain: 1 }, { max: 9, a: 24, b: 14, plain: 1 }, { max: 10, a: 13, b: 8 },
      { max: 13, a: 7, b: 3, int: 1 }, { max: 13, hard: 1 }, { max: 13, frac: 1 }][L];
    function pick() {
      if (LV.frac) {
        const srt = FRAC.map(q => ({ q, s: solve(q) })).sort((x, y) => y.s.paths - x.s.paths);
        const lo = Math.floor(T * 1.2), c = srt[Math.min(srt.length - 1, lo + IQ.rand(5))];
        return { q: IQ.shuffle(c.q.slice()), s: c.s };
      }
      const lo = Math.round(LV.a + (LV.b - LV.a) * T / 9), hi = LV.open ? 1e9 : Math.round(lo * 1.8 + 2);
      for (let k = 0; k < 6000; k++) {
        const q = [0, 0, 0, 0].map(() => 1 + IQ.rand(LV.max)), s = solve(q);
        if (!s.paths) continue;
        if (LV.hard) { if (s.intPaths && (T < 5 ? (s.paths <= 3 || (!s.plain && s.paths <= 6)) : s.paths <= 2)) return { q, s }; continue; }
        if (s.paths < lo || s.paths > hi || (LV.plain && !s.plain) || (LV.int && !s.intPaths)) continue;
        return { q, s };
      }
      return { q: [1, 2, 3, 4], s: solve([1, 2, 3, 4]) };
    }
    root._solve = solve; root._pick = pick; root._FRAC = FRAC;

    const P = pick();
    let tiles, sel = -1, op = null, hist = [], t0 = Date.now(), done = false;
    const init = () => P.q.map(n => ({ n, d: 1 }));
    tiles = init();
    const tileBox = h('div', { class: 'd24-tiles' });
    const opBox = h('div', { class: 'd24-ops' }, OPS.map(o => h('button', { 'aria-label': o, onclick: () => setOp(o) }, o)));
    const msg = h('div', { class: 'd24-msg', 'aria-live': 'polite' }, 'Pasirink skaičių.');
    const undoB = h('button', { class: 'btn alt', onclick: undo }, 'Atšaukti');
    const resetB = h('button', { class: 'btn alt', onclick: reset }, 'Iš pradžių');
    const giveB = h('button', { class: 'btn alt', onclick: giveUp }, 'Pasiduoti');
    root.append(h('p', { class: 'note', style: { margin: 0 } }, `Užduotis ${T + 1}/10 · ${P.q.join(', ')}`), tileBox, opBox, msg, h('div', { class: 'row' }, undoB, resetB, giveB));
    const val = t => t.d === 1 ? String(t.n) : null;
    function draw() {
      tileBox.innerHTML = '';
      tiles.forEach((t, i) => {
        const b = h('button', { class: 'd24-t' + (t ? '' : ' gone') + (i === sel ? ' sel' : ''), onclick: () => tap(i), 'aria-label': t ? (val(t) || t.n + '/' + t.d) : 'tuščia' });
        if (t) { if (t.d === 1) b.textContent = t.n; else b.innerHTML = `${t.n}<small>/${t.d}</small>`; }
        tileBox.append(b);
      });
      [...opBox.children].forEach(b => b.classList.toggle('sel', b.textContent === op));
      const left = tiles.filter(Boolean);
      if (left.length === 1 && left[0] && done) tileBox.querySelector('.d24-t:not(.gone)').classList.add('win');
      undoB.disabled = !hist.length;
      api.status(`Užduotis ${T + 1}/10 · ${Math.floor((Date.now() - t0) / 1000)} s`);
    }
    function tap(i) {
      if (done || api.ended || !tiles[i]) return;
      if (sel === -1 || i === sel) { sel = i === sel ? -1 : i; op = null; msg.textContent = sel === -1 ? 'Pasirink skaičių.' : 'Pasirink veiksmą.'; return draw(); }
      if (!op) { sel = i; msg.textContent = 'Pasirink veiksmą.'; return draw(); }
      const r = apply(tiles[sel], tiles[i], op);
      if (!r) { msg.textContent = 'Dalyti iš nulio negalima.'; return; }
      hist.push(tiles.slice());
      tiles = tiles.slice(); tiles[i] = r; tiles[sel] = null; sel = i; op = null;
      const left = tiles.filter(Boolean);
      if (left.length === 1) {
        if (r.n === 24 && r.d === 1) { done = true; sel = -1; draw(); const ms = Date.now() - t0; msg.textContent = 'Yra 24!'; api.after(500, () => api.win(`Gavai 24 per ${(ms / 1000).toFixed(1)} s.`, ms)); return; }
        msg.textContent = 'Gavai ' + (r.d === 1 ? r.n : r.n + '/' + r.d) + ', ne 24. Atšauk arba pradėk iš pradžių.';
        sel = -1;
      } else msg.textContent = 'Pasirink veiksmą arba kitą skaičių.';
      draw();
    }
    function setOp(o) {
      if (done || api.ended) return;
      if (sel === -1) { msg.textContent = 'Pirma pasirink skaičių.'; return; }
      op = op === o ? null : o; msg.textContent = op ? 'Pasirink antrą skaičių.' : 'Pasirink veiksmą.'; draw();
    }
    function undo() { if (done || !hist.length) return; tiles = hist.pop(); sel = -1; op = null; msg.textContent = 'Atšaukta.'; draw(); }
    function reset() { if (done) return; tiles = init(); hist = []; sel = -1; op = null; msg.textContent = 'Skaičiai atkurti.'; draw(); }
    function giveUp() {
      if (done || api.ended) return;
      done = true;
      msg.innerHTML = ''; msg.append('Sprendimas: ', h('span', { class: 'd24-sol' }, P.s.ex + ' = 24'));
      api.after(300, () => api.lose('Sprendimas: ' + P.s.ex + ' = 24'));
    }
    api.every(1000, () => { if (!done) draw(); });
    api.key(e => {
      if (api.ended) return;
      const k = e.key;
      if ('1234'.includes(k) && k.length === 1) tap(+k - 1);
      else if (k === '+') setOp('+');
      else if (k === '-') setOp('−');
      else if (k === '*' || k === 'x' || k === 'X') setOp('×');
      else if (k === '/' || k === ':') { e.preventDefault(); setOp('÷'); }
      else if (k === 'Backspace') { e.preventDefault(); undo(); }
      else if (k === 'Escape') reset();
    });
    draw();
  }
});
