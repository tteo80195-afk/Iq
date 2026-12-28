/* Stroop testas — pasakyk rašalo spalvą, ne žodį. */
IQ.register({
  id: 'stroop',
  name: 'Stroop testas',
  cat: 'demesys',
  desc: 'Spalvų pavadinimai parašyti kita spalva — rinkis rašalo spalvą, ne žodį.',
  skill: 'Trukdžių slopinimas',
  rules: '<p>Ekrane rodomas spalvos pavadinimas (RAUDONA, MĖLYNA, ŽALIA, GELTONA), parašytas kokia nors spalva. Pasirink <b>rašalo spalvą</b>, o ne tai, kas parašyta. Atsakyk mygtukais arba klavišais <b>1–4</b>.</p><p>Įvertinimas — teisingų atsakymų per minutę ir tikslumas; abu turi pasiekti lygio tikslą. Lygiai: 1 lygis — 20 bandymų, ≥ 80 %, ≥ 20/min; 2 lygis — 30 bandymų, ≥ 85 %, ≥ 30/min; 3 lygis — 45 s, ≥ 90 %, ≥ 35/min; 4 lygis — 60 s, ≥ 90 %, ≥ 40/min; 5 lygis — 60 s, mygtukų užrašai nuspalvinti klaidinančiomis spalvomis, ≥ 90 %, ≥ 45/min; 6 lygis — kaip 5 lygis, bet beveik visi žodžiai nesutampa su spalva, ≥ 92 %, ≥ 50/min. Paskesnėse lygio užduotyse greičio tikslas iki 3/min didesnis.</p><p>Pabaigoje parodomas Stroop efektas: kiek lėčiau atsakai, kai žodis ir spalva nesutampa.</p>',
  unit: 'teis./min',
  icon: '<text x="20" y="25" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor" stroke="none">ŽAL</text><path d="M6 31h28"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('stroop', `
      .stroop-w{font-size:clamp(40px,12vw,76px);font-weight:800;letter-spacing:.02em;min-height:1.5em;display:grid;place-items:center;width:min(92vw,520px);border-radius:16px;border:3px solid transparent;background:var(--card);transition:border-color .12s}
      .stroop-w.ok{border-color:var(--good)}.stroop-w.no{border-color:var(--bad)}
      .stroop-b{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:min(92vw,520px);touch-action:manipulation}
      .stroop-b button{min-height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:clamp(12px,3.4vw,16px);padding:6px 2px}
      .stroop-b i{display:block;width:30px;height:18px;border-radius:5px}
      .stroop-b small{opacity:.6}
      .stroop-r{display:grid;grid-template-columns:auto auto;gap:4px 14px;font-size:16px;text-align:left;margin:8px auto 0;width:max-content}`);
    const NAMES = ['RAUDONA', 'MĖLYNA', 'ŽALIA', 'GELTONA'];
    const LBL = ['Raudona', 'Mėlyna', 'Žalia', 'Geltona'];
    const INK = ['#e5484d', '#2a6fe8', '#18a058', '#dba800'];
    const L = api.level;
    const TRIALS = [20, 30, 0, 0, 0, 0][L], DUR = [0, 0, 45, 60, 60, 60][L] * 1000, timed = DUR > 0;
    const ACC = [80, 85, 90, 90, 90, 92][L], CPM = [20, 30, 35, 40, 45, 50][L] + Math.round(3 * api.task / 9);
    const CONG = [0.4, 0.35, 0.3, 0.25, 0.2, 0.1][L], misleading = L >= 4;
    let t0 = 0, ts = 0, word = 0, ink = 0, accept = false, n = 0, correct = 0, last = 0;
    const rt = { c: [], i: [] };
    const wEl = h('div', { class: 'stroop-w' });
    const bar = h('div', { class: 'stroop-b' });
    LBL.forEach((l, i) => {
      const misl = misleading ? INK[(i + 1 + IQ.rand(3)) % 4] : null;
      bar.append(h('button', { class: 'btn alt', onclick: e => { e.currentTarget.blur(); answer(i); } },
        misleading ? null : h('i', { style: { background: INK[i] } }),
        h('span', { style: misl ? { color: misl, fontWeight: 800 } : null }, l), h('small', null, String(i + 1))));
    });
    const left = () => Math.max(0, Math.ceil((DUR - (performance.now() - ts)) / 1000));
    const stat = () => api.status((timed ? `Liko ${left()} s` : `Bandymas ${Math.min(n + 1, TRIALS)}/${TRIALS}`) + ` · Teisingai: ${correct}/${n}`);
    function next() {
      if (api.ended) return;
      if (!timed && n >= TRIALS) return finish();
      if (timed && performance.now() - ts >= DUR) return finish();
      const cong = Math.random() < CONG;
      word = IQ.rand(4);
      ink = cong ? word : (word + 1 + IQ.rand(3)) % 4;
      wEl.className = 'stroop-w'; wEl.textContent = NAMES[word]; wEl.style.color = INK[ink];
      t0 = performance.now(); accept = true; stat();
    }
    function answer(i) {
      if (!accept || api.ended) return;
      accept = false;
      const now = performance.now(), ok = i === ink;
      n++; last = now;
      if (ok) { correct++; (word === ink ? rt.c : rt.i).push(now - t0); }
      wEl.classList.add(ok ? 'ok' : 'no');
      stat();
      api.after(ok ? 180 : 450, () => { wEl.textContent = ''; wEl.className = 'stroop-w'; api.after(150, next); });
    }
    const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
    function finish() {
      if (api.ended) return;
      accept = false;
      const el = Math.max(1, (timed ? Math.min(DUR, last - ts) : last - ts));
      const cpm = n ? Math.round(correct / (timed ? DUR : el) * 60000) : 0;
      const acc = n ? Math.round(correct / n * 100) : 0;
      const ac = avg(rt.c), ai = avg(rt.i);
      const eff = ac != null && ai != null ? `${ai - ac >= 0 ? '+' : ''}${ai - ac} ms` : '—';
      const rep = h('div', null,
        `Teisingai ${correct}/${n} (${acc} %).`,
        h('div', { class: 'stroop-r' },
          'Sutampa (žodis = spalva):', h('b', null, ac != null ? ac + ' ms' : '—'),
          'Nesutampa:', h('b', null, ai != null ? ai + ' ms' : '—'),
          'Stroop efektas:', h('b', null, eff)),
        h('div', { class: 'note' }, `Tikslas: ≥ ${ACC} % ir ≥ ${CPM} teisingų per minutę. Tavo: ${acc} %, ${cpm}/min.`));
      wEl.textContent = ''; bar.remove();
      root.append(h('div', { class: 'panel', style: { textAlign: 'center' } }, rep.cloneNode(true)));
      acc >= ACC && cpm >= CPM && n >= 10 ? api.win(rep, cpm) : api.lose(rep, cpm);
    }
    api.key(e => {
      const d = +e.key;
      if (d >= 1 && d <= 4) { e.preventDefault(); if (!e.repeat) answer(d - 1); }
    });
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      intro.remove(); root.append(wEl, bar); ts = performance.now(); next();
      if (timed) { api.every(250, () => { if (!api.ended) stat(); }); api.after(DUR, finish); }
    } }, 'Pradėti');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, 'Rinkis spalvą, kuria parašytas žodis, o ne žodžio reikšmę. Pavyzdžiui: ',
        h('b', { style: { color: INK[1] } }, 'ŽALIA'), ' → Mėlyna. ', timed ? `Laikas: ${DUR / 1000} s.` : `${TRIALS} bandymų.`),
      h('p', null, h('b', null, `Tikslas: tikslumas ≥ ${ACC} % ir ≥ ${CPM} teisingų atsakymų per minutę.`)), go);
    root.append(intro);
    api.status((timed ? `${DUR / 1000} s` : `${TRIALS} bandymų`) + ` · Tikslas: ${ACC} %, ${CPM}/min`);
    go.focus({ preventScroll: true });
  }
});
