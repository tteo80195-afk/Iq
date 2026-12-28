/* Trupmenos — palygink, suprastink, rask lygias, išrikiuok; trupmenos, mišrieji skaičiai, dešimtainės ir procentai. Visada lygiai vienas teisingas atsakymas. */
(function () {
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const R = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q); return { p: p / g, q: q / g }; };
  const eq = (a, b) => a.p * b.q === b.p * a.q, lt = (a, b) => a.p * b.q < b.p * a.q, v = x => x.p / x.q;
  const fr = (p, q) => p + '/' + q;                                       // trupmena be suprastinimo
  const mx = x => x.p > x.q && x.p % x.q ? Math.floor(x.p / x.q) + ' ' + (x.p % x.q) + '/' + x.q : x.q === 1 ? String(x.p) : fr(x.p, x.q);
  const dpl = q => { for (let k = 0; k < 7; k++) if ((10 ** k) % q === 0) return k; return -1; }; // kiek skaitmenų po kablelio (−1 – begalinė)
  const dec = x => (x.p / x.q).toFixed(dpl(x.q)).replace('.', ',');
  const pct = x => { const y = R(x.p * 100, x.q); return dec(y) + ' %'; };
  const fin = x => dpl(x.q) >= 0;
  const LYG = 'Lygūs';
  function mk(r) {
    const ri = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = a => a[Math.floor(r() * a.length)];
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const prop = (q0, q1) => { const q = ri(q0, q1); return R(ri(1, q - 1), q); };
    // pasirenka teisingą ir 3 klaidinančius (skirtingas reikšmes ir užrašus) variantus
    const choose = (good, cands, bad, k = 3) => {
      const out = [good], seen = new Set([good.s]);
      for (const c of shuf(cands)) { if (out.length > k) break; if (!c || seen.has(c.s) || bad(c) || out.some(o => o.x && c.x && eq(o.x, c.x))) continue; seen.add(c.s); out.push(c); }
      return out.length === k + 1 ? out : null;
    };
    const O = (x, s) => x && x.q > 0 && x.p > 0 ? { x, s: s || fr(x.p, x.q) } : null;
    const Q = {
      model(L) {
        const n = L ? ri(3, 12) : ri(2, 8), k = ri(1, n - 1), x = R(k, n), g = O(x, L ? mx(x) : fr(k, n));
        const c = [[n - k, n], [k, n - k], [k + 1, n], [k - 1, n], [k, n + 1], [k, n - 1], [n - k, k]].filter(([p, q]) => p >= 1 && q > p).map(([p, q]) => O(R(p, q), fr(p, q)));
        const o = choose(g, c, z => eq(z.x, x)); return o && { kind: 'model', prompt: 'Kokia figūros dalis nuspalvinta?', args: [fr(k, n)], pic: { n, k, bar: r() < .5 }, opts: o.map(z => z.s), ans: 0 };
      },
      cmp(L) {
        let a, b, sa, sb;
        if (L === 0) { if (r() < .5) { const q = ri(3, 9), p1 = ri(1, q - 1); let p2; do p2 = ri(1, q - 1); while (p2 === p1); a = R(p1, q); b = R(p2, q); sa = fr(p1, q); sb = fr(p2, q); }
          else { const q1 = ri(2, 9); let q2; do q2 = ri(2, 9); while (q2 === q1); a = R(1, q1); b = R(1, q2); sa = fr(1, q1); sb = fr(1, q2); } }
        else if (L === 1) { a = prop(2, 10); sa = fr(a.p, a.q); if (r() < .2) { const k = ri(2, 4); b = a; sb = fr(a.p * k, a.q * k); } else { do b = prop(2, 10); while (eq(a, b)); sb = fr(b.p, b.q); } }
        else if (L === 2) { a = prop(3, 12); do b = prop(3, 12); while (eq(a, b) || Math.abs(v(a) - v(b)) > .12); sa = fr(a.p, a.q); sb = fr(b.p, b.q); }
        else if (L === 3) { const w = ri(1, 4), f = prop(2, 9); a = R(w * f.q + f.p, f.q); sa = mx(a);
          if (r() < .25) { b = a; sb = fr(a.p, a.q); } else { do b = R(a.p + ri(-3, 3), a.q + ri(-1, 1)); while (eq(a, b) || b.q < 2 || b.p < 1); sb = fr(b.p, b.q); } }
        else if (L === 4) { const q = pick([4, 5, 8, 20, 25, 3, 6]); a = R(ri(1, q - 1), q); sa = fr(a.p, a.q);
          if (r() < .25 && fin(a)) b = a; else do b = R(Math.round(v(a) * 100) + pick([-5, -3, -2, 2, 3, 5]), 100); while (b.p < 1 || eq(a, b));
          sb = r() < .5 ? dec(b) : pct(b); }
        else { a = prop(7, 16); do b = prop(7, 16); while (eq(a, b) || Math.abs(v(a) - v(b)) > .035); sa = fr(a.p, a.q); sb = fr(b.p, b.q); }
        const ans = eq(a, b) ? 2 : lt(b, a) ? 0 : 1;
        return { kind: 'cmp', prompt: 'Kuris skaičius didesnis?', args: [sa, sb], opts: [sa, sb, LYG], ans };
      },
      equiv(L) {
        const x = prop(2, L > 1 ? 9 : 6), k = ri(2, 5), g = O(x, fr(x.p * k, x.q * k));
        const c = [[x.p + k, x.q + k], [x.p * k + 1, x.q * k], [x.p * k, x.q * k - 1], [x.q * k - x.p * k, x.q * k], [x.p * k, x.q + k], [x.p + 1, x.q + 1]].filter(([p, q]) => p >= 1 && q > p).map(([p, q]) => O(R(p, q), fr(p, q)));
        const o = choose(g, c, z => eq(z.x, x)); return o && { kind: 'equiv', prompt: 'Kuri trupmena lygi šiai?', args: [fr(x.p, x.q)], opts: o.map(z => z.s), ans: 0 };
      },
      simp(L) {
        const x = L > 3 ? prop(5, 20) : prop(3, 12), k = L > 3 ? ri(4, 12) : ri(2, 6), g = O(x, fr(x.p, x.q));
        const d = [2, 3, 4, 5, 6].find(dd => k % dd === 0 && dd < k) || 0;
        const half = d ? O(x, fr(x.p * k / d, x.q * k / d)) : O(x, fr(x.p * (k + 1), x.q * (k + 1)));
        const c = [[x.p + 1, x.q], [x.p, x.q + 1], [x.p, x.q - 1], [x.p * k - 1, x.q * k], [x.p + 1, x.q + 1]].filter(([p, q]) => p >= 1 && q > p).map(([p, q]) => O(R(p, q), fr(R(p, q).p, R(p, q).q)));
        const o = choose(g, c, z => eq(z.x, x), 2); if (!o) return null;
        o.push(half); const first = o[0]; shuf(o); // vienas variantas lygus, bet nesuprastintas iki galo
        return { kind: 'simp', prompt: 'Suprastink iki galo:', args: [fr(x.p * k, x.q * k)], opts: o.map(z => z.s), ans: o.indexOf(first), keep: 1 };
      },
      order(L) {
        const n = L === 5 ? 4 : 3, xs = [];
        while (xs.length < n) { const x = L === 5 ? prop(3, 20) : prop(3, 12); if (!xs.some(y => eq(x, y) || Math.abs(v(x) - v(y)) < (L === 5 ? .02 : .04))) xs.push(x); }
        const lab = xs.map(x => { if (L < 5) return fr(x.p, x.q); const t = r(); return t < .33 && fin(x) ? dec(x) : t < .66 && fin(x) ? pct(x) : fr(x.p, x.q); });
        const idx = xs.map((_, i) => i).sort((i, j) => v(xs[i]) - v(xs[j])), good = idx.map(i => lab[i]).join(' < ');
        const seen = new Set([good]), opts = [good];
        for (let t = 0; opts.length < 4 && t < 200; t++) { const s = shuf(idx.slice()).map(i => lab[i]).join(' < '); if (!seen.has(s)) { seen.add(s); opts.push(s); } }
        return { kind: 'order', prompt: 'Kuri eilė surašyta didėjimo tvarka?', args: [], opts, ans: 0 };
      },
      mixed(L) {
        const w = ri(1, 5), f = prop(2, 9), x = R(w * f.q + f.p, f.q);
        if (r() < .5) { // mišrusis → netaisyklingoji
          const c = [[w + f.p, f.q], [w * f.p + f.q, f.q], [w * f.q - f.p, f.q], [x.p, f.q + 1], [x.p + 1, f.q], [w * 10 + f.p, f.q]].filter(([p, q]) => p >= 1 && q >= 2).map(([p, q]) => O(R(p, q), fr(p, q)));
          const o = choose(O(x, fr(x.p, x.q)), c, z => eq(z.x, x)); return o && { kind: 'mixed', prompt: 'Kaip užrašyti netaisyklingąja trupmena?', args: [mx(x)], opts: o.map(z => z.s), ans: 0 };
        }
        const c = [[w, f.q - f.p], [w + 1, f.p], [w - 1, f.p], [w, f.p + 1], [w, f.p - 1], [x.p % 10 || 1, f.p]].filter(([a, p]) => a >= 1 && p >= 1 && p < f.q).map(([a, p]) => O(R(a * f.q + p, f.q), a + ' ' + p + '/' + f.q));
        const o = choose(O(x, mx(x)), c, z => eq(z.x, x)); return o && { kind: 'mixed', prompt: 'Kaip užrašyti mišriuoju skaičiumi?', args: [fr(x.p, x.q)], opts: o.map(z => z.s), ans: 0 };
      },
      missing(L) {
        const x = prop(2, 9), k = ri(2, 6), c = x.q * k, good = x.p * k;
        const cand = [x.p + c - x.q, good + 1, good - 1, x.p * (k + 1), c - good, x.p + k].filter(y => y >= 1 && y !== good);
        const opts = [String(good)]; for (const y of shuf(cand)) { if (opts.length >= 4) break; if (!opts.includes(String(y))) opts.push(String(y)); }
        return opts.length === 4 ? { kind: 'missing', prompt: `Koks skaitiklis? ${fr(x.p, x.q)} = ?/${c}`, args: [fr(x.p, x.q), String(c)], opts, ans: 0 } : null;
      },
      pct(L) {
        const qs = L === 5 ? [8, 16, 40, 25, 20, 12] : [2, 4, 5, 8, 10, 20, 25], q = pick(qs); const x = R(ri(1, q - 1), q); if (!fin(x)) return null;
        const pv = v(x) * 100;
        const c = [Math.round(pv), Math.round(pv) + 5, pv / 10, x.p * 10, x.p + x.q, pv + 10, x.q].map(y => { const z = R(Math.round(y * 100), 10000); return fin(z) && z.p > 0 ? O(z, dec(R(Math.round(y * 100), 100)) + ' %') : null; });
        const o = choose(O(x, pct(x)), c, z => eq(z.x, x)); return o && { kind: 'pct', prompt: 'Kiek procentų sudaro?', args: [fr(x.p, x.q)], opts: o.map(z => z.s), ans: 0 };
      },
      dec(L) {
        const q = pick([4, 5, 8, 20, 25, 16]), x = R(ri(1, q - 1), q); if (!fin(x)) return null;
        const c = [[x.p, x.q + 1], [x.p + 1, x.q], [x.p, x.q - 1], [Math.round(v(x) * 100), 1000], [x.q - x.p, x.q], [Math.round(v(x) * 10), 100]].filter(([p, qq]) => p >= 1 && qq > p).map(([p, qq]) => O(R(p, qq), fr(R(p, qq).p, R(p, qq).q)));
        const o = choose(O(x, fr(x.p, x.q)), c, z => eq(z.x, x)); return o && { kind: 'dec', prompt: 'Kuri trupmena lygi šiam skaičiui?', args: [dec(x)], opts: o.map(z => z.s), ans: 0 };
      },
      between(L) {
        let a, b; do { a = prop(3, 12); b = prop(3, 12); } while (!lt(a, b) || v(b) - v(a) > .15 || v(b) - v(a) < .02);
        const m = R(a.p + b.p, a.q + b.q), out = [];
        for (let t = 0; out.length < 3 && t < 400; t++) { const y = prop(3, 15); if (!lt(a, y) || !lt(y, b)) if (!eq(y, a) && !eq(y, b) && !eq(y, m) && Math.abs(v(y) - (v(a) + v(b)) / 2) < .25 && !out.some(z => eq(z, y))) out.push(y); }
        if (out.length < 3) return null;
        return { kind: 'between', prompt: `Kuri trupmena yra tarp ${fr(a.p, a.q)} ir ${fr(b.p, b.q)}?`, args: [fr(a.p, a.q), fr(b.p, b.q)], opts: [m].concat(out).map(z => fr(z.p, z.q)), ans: 0 };
      },
      max(L) {
        const xs = []; while (xs.length < 4) { const x = prop(5, 16); if (v(x) > .45 && v(x) < .8 && !xs.some(y => eq(x, y) || Math.abs(v(x) - v(y)) < .012)) xs.push(x); }
        if (xs.some(x => xs.some(y => x !== y && Math.abs(v(x) - v(y)) > .12))) return null; // turi būti artimos
        const best = xs.reduce((m, x) => lt(m, x) ? x : m), opts = xs.map(x => fr(x.p, x.q));
        return { kind: 'max', prompt: 'Kuri trupmena didžiausia?', args: [], opts, ans: xs.indexOf(best) };
      }
    };
    return { Q, shuf };
  }
  const MIX = [['model', 'model', 'model', 'cmp', 'cmp', 'cmp'], ['model', 'cmp', 'cmp', 'equiv', 'equiv'], ['simp', 'equiv', 'cmp', 'order', 'simp'],
    ['mixed', 'mixed', 'missing', 'cmp', 'order'], ['pct', 'dec', 'cmp', 'simp', 'pct'], ['order', 'between', 'max', 'pct', 'cmp']];
  const NEED = [6, 7, 7, 7, 7, 7], N = 8, SHOWARG = ['equiv', 'simp', 'mixed', 'pct', 'dec'];
  function gen(L, task, r) {
    const { Q, shuf } = mk(r), qs = [], kinds = shuf(MIX[L].concat(MIX[L]).slice(0, N));
    for (const k of kinds) { let q = null; while (!q || qs.some(o => o.args.join() === q.args.join() && o.kind === q.kind && q.args.length)) q = Q[k](L); qs.push(q); }
    // atsakymų tvarka sumaišoma (cmp lieka A, B, Lygūs)
    for (const q of qs) if (q.kind !== 'cmp') { const good = q.opts[q.ans], o = shuf(q.opts.slice()); q.opts = o; q.ans = o.indexOf(good); }
    return { qs, need: NEED[L] };
  }
  // trupmenų ir mišriųjų skaičių atvaizdavimas viename tekste
  const show = t => String(t).replace(/(\d+ )?(\d+)\/(\d+)/g, (m, w, a, b) => `${w ? w.trim() + '\u2009' : ''}<span class="tm-fr"><span>${a}</span><span>${b}</span></span>`).replace('?/', '<span class="tm-box">?</span>/');
  function pic(p) {
    const { n, k, bar } = p, F = 'var(--brand)', E = 'var(--card2)';
    if (bar) return `<svg viewBox="0 0 ${n * 20 + 4} 34" class="tm-pic">${Array.from({ length: n }, (_, i) => `<rect x="${2 + i * 20}" y="2" width="20" height="30" fill="${i < k ? F : E}" stroke="var(--ink)" stroke-width="1.5"/>`).join('')}</svg>`;
    if (n === 1) return '';
    return `<svg viewBox="-32 -32 64 64" class="tm-pic">${Array.from({ length: n }, (_, i) => { const a0 = i / n * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / n * 2 * Math.PI - Math.PI / 2;
      return `<path d="M0 0L${(30 * Math.cos(a0)).toFixed(2)} ${(30 * Math.sin(a0)).toFixed(2)}A30 30 0 0 1 ${(30 * Math.cos(a1)).toFixed(2)} ${(30 * Math.sin(a1)).toFixed(2)}Z" fill="${i < k ? F : E}" stroke="var(--ink)" stroke-width="1.2"/>`; }).join('')}</svg>`;
  }

  IQ.register({
    id: 'trupmenos', name: 'Trupmenos', cat: 'skaiciai',
    desc: 'Palygink, suprastink ir išrikiuok trupmenas, mišriuosius skaičius, dešimtaines ir procentus.',
    skill: 'Racionalieji skaičiai',
    rules: '<p>Kiekvienas klausimas turi <b>lygiai vieną teisingą atsakymą</b> – spausk jį (arba klaviatūroje 1–4). Užduotyje 8 klausimai; po kiekvieno atsakymo parodoma, kuris buvo teisingas.</p>' +
      '<p>Lygiai: 1 lygis – nuspalvintos dalys ir paprastas palyginimas; 2 lygis – skirtingi vardikliai ir lygios trupmenos; 3 lygis – suprastinimas iki galo ir rikiavimas; 4 lygis – mišrieji skaičiai ir trūkstamas skaitiklis; 5 lygis – dešimtainės trupmenos ir procentai; 6 lygis – labai artimos trupmenos, „kuri tarp“ ir mišrūs užrašai vienoje eilėje.</p><p>„Suprastink iki galo“: tinka tik nebesuprastinama trupmena, nors kitas variantas gali būti lygus.</p>',
    icon: '<circle cx="20" cy="20" r="15"/><path d="M20 20V5A15 15 0 0 1 35 20Z" fill="currentColor"/><path d="M20 20H5"/>',
    unit: 'ms', fmt: v => Math.round(v / 1000) + ' s', lowerBetter: true,
    brain: { r: ['parietal', 'pfc'], a: 'gq',
      about: 'Trupmenos – vienas sunkiausių mokyklinės matematikos žingsnių, nes „didesnis vardiklis“ reiškia mažesnę dalį. Momeninė skiltis vertina dydžius, o kaktinė slopina įprotį lyginti skaitiklius ir vardiklius atskirai (pvz., manyti, kad 3/8 > 2/5).',
      tip: 'Lygindamas trupmenas, sudaugink kryžmai: 3/8 ir 2/5 → 3·5 = 15 ir 2·8 = 16, todėl 2/5 didesnė. Artimas trupmenas palygink su 1/2 arba su tuo, kiek trūksta iki vieneto.' },
    gen, mk, R, eq, lt, MIX,
    start(root, api) {
      const { h } = IQ;
      IQ.css('trupmenos', `
        .tm-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;width:min(100%,480px)}
        .tm-top{display:flex;justify-content:space-between;width:100%;font-size:15px;color:var(--muted)}
        .tm-card{width:100%;min-height:150px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center}
        .tm-p{font-size:18px;font-weight:600;margin:0}.tm-a{font-size:34px;font-weight:800;line-height:1.1}
        .tm-pic{width:min(150px,60vw);max-height:110px}
        .tm-fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-size:.85em;line-height:1.05;margin:0 1px}
        .tm-fr span:first-child{border-bottom:2px solid currentColor;padding:0 2px}
        .tm-box{display:inline-block;border:2px dashed var(--muted);padding:0 4px;border-radius:4px}
        .tm-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}
        .tm-o{min-height:64px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-size:22px;font-weight:700;padding:4px 6px;touch-action:manipulation}
        .tm-o.long{grid-column:1/-1;font-size:20px;min-height:54px}
        .tm-o.good{border-color:var(--good);background:color-mix(in srgb,var(--good) 22%,var(--card))}
        .tm-o.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 22%,var(--card))}`);
      const L = api.level, T = gen(L, api.task, Math.random), qs = T.qs;
      const cnt = h('span'), sc = h('span'), card = h('div', { class: 'tm-card' }), opts = h('div', { class: 'tm-opts' });
      root.append(h('div', { class: 'tm-wrap' }, h('div', { class: 'tm-top' }, cnt, sc), card, opts));
      let i = -1, good = 0, phase = 'run', post = 1000; const t0 = performance.now();
      function next() {
        i++; if (i >= qs.length) return done();
        const q = qs[i]; phase = 'run'; cnt.textContent = `Klausimas ${i + 1}/${qs.length}`; sc.textContent = `Teisingai: ${good} · tikslas ${T.need}`;
        card.innerHTML = `<p class="tm-p">${show(q.prompt)}</p>` + (q.pic ? pic(q.pic) : SHOWARG.includes(q.kind) ? `<div class="tm-a">${show(q.args[0])}</div>` : '');
        opts.innerHTML = '';
        q.opts.forEach((o, k) => opts.append(h('button', { class: 'tm-o' + (q.kind === 'order' ? ' long' : ''), 'data-k': k, html: show(o), onclick: () => pickA(k) })));
        if (q.kind === 'cmp') opts.lastChild.classList.add('long');
      }
      function pickA(k) {
        if (phase !== 'run') return;
        phase = 'fb'; const q = qs[i], ok = k === q.ans; if (ok) good++;
        opts.children[q.ans].classList.add('good'); if (!ok) opts.children[k].classList.add('bad');
        sc.textContent = `Teisingai: ${good} · tikslas ${T.need}`;
        api.after(ok ? post * .6 : post * 1.6, next);
      }
      function done() {
        phase = 'done'; const ms = Math.round(performance.now() - t0);
        const txt = `Teisingai ${good} iš ${qs.length} (tikslas ${T.need}). Laikas ${Math.round(ms / 1000)} s.`;
        good >= T.need ? api.win(txt, ms) : api.lose(txt);
      }
      api.key(e => { const k = +e.key; if (k >= 1 && k <= (qs[i] ? qs[i].opts.length : 0)) pickA(k - 1); });
      api.status(`8 klausimai · tikslas ${T.need} teisingi`);
      root._t = { area: '.tm-wrap', phase: () => phase, ans: () => phase === 'run' ? qs[i].ans : null, n: () => phase === 'run' ? qs[i].opts.length : 0, fast: () => { post = 50; } };
      next();
    }
  });
})();
