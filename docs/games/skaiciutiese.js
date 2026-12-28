/* Skaičių tiesė — padėk skaičių (sveikąjį, neigiamą, dešimtainį ar trupmeną) ant tiesės, kurioje pažymėti tik galai. */
(function () {
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const R = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q); return { p: p / g, q: q / g }; };
  const val = x => x.p / x.q;
  const MINUS = '−';
  // tekstas: sveikasis, dešimtainis (su kableliu), trupmena arba mišrusis skaičius
  function fmt(x, style) {
    const neg = x.p < 0, p = Math.abs(x.p), q = x.q, s = neg ? MINUS : '';
    if (q === 1) return s + p;
    if (style === 'dec') { let d = 0, qq = q; while (qq % 10 === 0) { qq /= 10; d++; } if (qq !== 1) { let k = 0; while ((10 ** k) % q) k++; d = k; } return s + (p / q).toFixed(d).replace('.', ','); }
    if (style === 'mixed' && p > q) return s + Math.floor(p / q) + ' ' + (p % q) + '/' + q;
    return s + p + '/' + q;
  }
  // lygių lentelė: tiesių rūšys ir PAE riba (% nuo tiesės ilgio)
  const KINDS = [
    [{ a: 0, b: 10, q: 1 }, { a: 0, b: 20, q: 1 }],
    [{ a: 0, b: 100, q: 1 }, { a: 0, b: 50, q: 1 }, { a: 0, b: 100, q: 1 }],
    [{ a: 0, b: 1000, q: 1 }, { a: -10, b: 10, q: 1 }, { a: -50, b: 50, q: 1 }, { a: -100, b: 100, q: 1 }],
    [{ a: 0, b: 1, q: 100, st: 'dec' }, { a: 0, b: 10, q: 10, st: 'dec' }, { a: -1, b: 1, q: 100, st: 'dec' }, { a: 0, b: 1000, q: 1 }],
    [{ a: 0, b: 1, qs: [3, 4, 5, 6, 8, 10, 12], st: 'frac' }, { a: 0, b: 2, qs: [3, 4, 5, 6, 8], st: 'mixed' }, { a: 0, b: 3, qs: [2, 3, 4, 5], st: 'mixed' }, { a: -1, b: 1, qs: [3, 4, 5, 6, 8], st: 'frac' }],
    [{ a: 200, b: 800, q: 1 }, { a: -3, b: 2, qs: [2, 3, 4, 5, 6], st: 'mixed' }, { a: 0, b: 1, qs: [7, 9, 11, 12, 13, 15, 16], st: 'frac' }, { a: -1, b: 0, q: 100, st: 'dec' }, { a: 0, b: 1, q: 1000, st: 'dec' }, { a: 1000, b: 5000, q: 1 }]
  ];
  const THR = [7, 5, 4.5, 4, 3.5, 3], TICK = [1, 1, 0, 0, 0, 0], N = 8;
  function item(k, r) {
    for (;;) {
      const qs = k.qs || [k.q], q = qs[Math.floor(r() * qs.length)];
      const lo = k.a * q, hi = k.b * q, p = lo + 1 + Math.floor(r() * (hi - lo - 1));
      const x = R(p, q); if (k.qs && x.q === 1) continue; // trupmenų tiesėje – tikra trupmena
      if (k.st === 'dec' && x.q === 1) continue;
      const f = (val(x) - k.a) / (k.b - k.a); if (f < .04 || f > .96) continue;
      return { x, label: fmt(x, k.st), a: k.a, b: k.b, f };
    }
  }
  function gen(L, task, r) {
    const ks = KINDS[L], items = [];
    while (items.length < N) {
      const it = item(ks[items.length % ks.length], r);
      if (TICK[L] && Math.abs(it.f - .5) < .04) continue;
      if (items.some(o => o.a === it.a && o.b === it.b && Math.abs(o.f - it.f) < .06)) continue;
      items.push(it);
    }
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    return { items, thr: Math.round(THR[L] * (1 - .015 * task) * 100) / 100, tick: !!TICK[L] };
  }
  const pae = (f, it) => Math.abs(f - it.f) * 100;
  const show = t => t.replace(/^(−?)(?:(\d+) )?(\d+)\/(\d+)$/, (m, s, w, a, b) => `${s}${w ? w + '\u2009' : ''}<span class="st-fr"><span>${a}</span><span>${b}</span></span>`);
  const pc = v => v.toFixed(1).replace('.', ',') + ' %';

  IQ.register({
    id: 'skaiciutiese', name: 'Skaičių tiesė', cat: 'skaiciai',
    desc: 'Padėk skaičių ant tiesės, kurioje pažymėti tik galai: sveikieji, neigiami, dešimtainiai, trupmenos.',
    skill: 'Skaičių dydžio jausmas',
    rules: '<p>Viršuje parodytas skaičius. <b>Spustelėk arba tempk žymeklį</b> ant tiesės ten, kur, tavo manymu, tas skaičius yra, ir spausk <b>„Patvirtinti“</b>. Pažymėti tik tiesės galai (1–2 lygiuose dar ir vidurys be skaičiaus).</p>' +
      '<p>Po kiekvieno atsakymo parodoma tikroji vieta ir klaida – atstumas procentais nuo viso tiesės ilgio. Užduotyje 8 skaičiai; ji įveikta, jei <b>vidutinė klaida</b> neviršija tikslo. Lygiai: 0–10 ir 0–100 → 0–1000 ir neigiami → dešimtainiai → trupmenos ir mišrieji skaičiai → neįprastos tiesės (pvz., 200–800, −3…2).</p>' +
      '<p>Klaviatūra: ← → perkelia žymeklį (su Shift – smulkiau), Enter – patvirtinti.</p>',
    icon: '<path d="M4 26h32M4 21v10M36 21v10M20 23v6"/><path d="M26 8l4 8h-8z" fill="currentColor"/><path d="M26 16v8"/>',
    unit: '%', fmt: v => pc(v / 10), lowerBetter: true,
    brain: { r: ['parietal', 'pfc'], a: 'gq',
      about: 'Skaičių tiesės užduotis (Siegler ir Opfer, 2003) parodo vidinę „skaičių tiesę“ – kaip mintyse išdėstome dydžius. Ją palaiko momeninės skilties vagelė (intraparietalinė sritis); vaikams ir pradedantiesiems ji būna „suspausta“ ties dideliais skaičiais. Trupmenų ir neigiamų skaičių padėjimas reikalauja ir kaktinės skilties skaičiavimo.',
      tip: 'Naudok atramos taškus: pirmiausia rask vidurį, ketvirčius ar nulį, tada derink. Trupmeną paversk dešimtainiu skaičiumi (3/8 ≈ 0,38), o neįprastoje tiesėje (200–800) skaičiuok atstumą nuo pradžios: 437 − 200 = 237 iš 600.' },
    gen, fmt, R, pae, KINDS, THR,
    start(root, api) {
      const { h } = IQ;
      IQ.css('skaiciutiese', `
        .st-wrap{display:flex;flex-direction:column;align-items:center;gap:12px;width:min(100%,560px)}
        .st-top{display:flex;justify-content:space-between;width:100%;font-size:15px;color:var(--muted)}
        .st-q{font-size:44px;font-weight:800;min-height:70px;display:flex;align-items:center;gap:2px;line-height:1}
        .st-fr{display:inline-flex;flex-direction:column;align-items:center;font-size:.62em;vertical-align:middle}
        .st-fr span:first-child{border-bottom:2px solid currentColor;padding:0 3px}
        .st-line{position:relative;width:100%;height:132px;background:var(--card);border:1px solid var(--line);border-radius:14px;touch-action:none;cursor:pointer;user-select:none}
        .st-ax{position:absolute;left:28px;right:28px;top:66px;height:4px;background:var(--ink);border-radius:2px}
        .st-tk{position:absolute;top:-12px;width:3px;height:28px;background:var(--ink);transform:translateX(-50%)}
        .st-tk.mid{height:18px;top:-7px;background:var(--muted)}
        .st-lb{position:absolute;top:22px;transform:translateX(-50%);font-weight:700;font-size:17px;white-space:nowrap}
        .st-mk{position:absolute;top:-58px;width:44px;height:58px;transform:translateX(-50%);display:none}
        .st-mk::before{content:'';position:absolute;left:50%;bottom:0;width:4px;height:30px;background:var(--brand);transform:translateX(-50%)}
        .st-mk::after{content:'';position:absolute;left:50%;top:6px;width:26px;height:26px;border-radius:50% 50% 50% 0;background:var(--brand);transform:translateX(-50%) rotate(-45deg)}
        .st-tr{position:absolute;top:-16px;width:4px;height:36px;background:var(--good);transform:translateX(-50%);display:none}
        .st-tr b{position:absolute;top:38px;left:50%;transform:translateX(-50%);color:var(--good);font-size:15px;white-space:nowrap}
        .st-row{display:flex;gap:10px;align-items:center;width:100%}
        .st-row .btn{min-height:50px;min-width:150px;font-size:18px}.st-msg{flex:1;font-size:15px;min-height:1.4em}
        .st-intro{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}.st-intro p{margin:0}`);
      const L = api.level, T = gen(L, api.task, Math.random), its = T.items;
      const q = h('div', { class: 'st-q' }), cnt = h('span'), avg = h('span');
      const ax = h('div', { class: 'st-ax' }), mk = h('div', { class: 'st-mk' }), tr = h('div', { class: 'st-tr' }, h('b'));
      const line = h('div', { class: 'st-line', role: 'slider', 'aria-label': 'Skaičių tiesė', tabindex: 0 }, ax);
      ax.append(mk, tr);
      const okB = h('button', { class: 'btn st-ok', disabled: true, onclick: () => confirm() }, 'Patvirtinti'), msg = h('span', { class: 'st-msg' });
      const wrap = h('div', { class: 'st-wrap' }, h('div', { class: 'st-top' }, cnt, avg), q, line, h('div', { class: 'st-row' }, msg, okB));
      root.append(wrap);
      let i = -1, f = null, phase = 'run', errs = [], post = 1300, drag = false;
      function next() {
        i++; tr.style.display = 'none'; mk.style.display = 'none'; f = null; okB.disabled = true; msg.textContent = '';
        if (i >= its.length) return done();
        const it = its[i]; phase = 'run';
        q.innerHTML = show(it.label); cnt.textContent = `${i + 1}/${its.length}`;
        ax.querySelectorAll('.st-tk,.st-lb').forEach(e => e.remove());
        const lab = (v, x) => { ax.append(h('div', { class: 'st-tk', style: { left: x + '%' } }), h('div', { class: 'st-lb', html: show(fmt(R(v, 1), 'int')), style: { left: x + '%' } })); };
        lab(it.a, 0); lab(it.b, 100);
        if (T.tick) ax.append(h('div', { class: 'st-tk mid', style: { left: '50%' } }));
        line.setAttribute('aria-valuemin', it.a); line.setAttribute('aria-valuemax', it.b);
      }
      function place(v) {
        if (phase !== 'run') return;
        f = Math.max(0, Math.min(1, v)); mk.style.display = 'block'; mk.style.left = (f * 100) + '%'; okB.disabled = false;
        line.setAttribute('aria-valuenow', Math.round(f * 1000) / 10);
      }
      const fx = e => { const r = ax.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
      line.addEventListener('pointerdown', e => { if (phase !== 'run') return; drag = true; try { line.setPointerCapture(e.pointerId); } catch (_) {} place(fx(e)); });
      line.addEventListener('pointermove', e => { if (drag) place(fx(e)); });
      const up = () => { drag = false; }; line.addEventListener('pointerup', up); line.addEventListener('pointercancel', up);
      function confirm() {
        if (phase !== 'run' || f == null) return;
        phase = 'fb'; okB.disabled = true;
        const it = its[i], e = pae(f, it); errs.push(e);
        tr.style.display = 'block'; tr.style.left = (it.f * 100) + '%'; tr.querySelector('b').innerHTML = show(it.label);
        msg.textContent = `Klaida: ${pc(e)}`;
        const m = errs.reduce((a, b) => a + b, 0) / errs.length; avg.textContent = `Vidutinė klaida ${pc(m)} (tikslas ≤ ${pc(T.thr)})`;
        api.after(post, next);
      }
      function done() {
        phase = 'done';
        const m = errs.reduce((a, b) => a + b, 0) / errs.length, worst = Math.max(...errs);
        const txt = `Vidutinė klaida ${pc(m)} (tikslas ≤ ${pc(T.thr)}), didžiausia ${pc(worst)}.`;
        m <= T.thr ? api.win(txt, Math.round(m * 10)) : api.lose(txt);
      }
      api.key(e => {
        if (phase !== 'run') return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const d = (e.shiftKey ? .002 : .01) * (e.key === 'ArrowLeft' ? -1 : 1); place((f == null ? .5 : f) + d); }
        else if (e.key === 'Enter') { e.preventDefault(); confirm(); }
      });
      api.status(`8 skaičiai · tikslas: vidutinė klaida ≤ ${pc(T.thr)}`);
      avg.textContent = `Tikslas: vidutinė klaida ≤ ${pc(T.thr)}`;
      root._t = { area: '.st-wrap', phase: () => phase, truth: () => phase === 'run' ? its[i].f : null,
        x: v => { const r = ax.getBoundingClientRect(); return [r.left + v * r.width, r.top + r.height / 2]; }, fast: () => { post = 40; } };
      next();
    }
  });
})();
