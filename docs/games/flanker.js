/* Strėlės — Eriksen flanker užduotis. */
IQ.register({
  id: 'flanker',
  name: 'Strėlės',
  cat: 'demesys',
  desc: 'Nurodyk, kur rodo vidurinė strėlė, nekreipdamas dėmesio į kaimynes.',
  skill: 'Selektyvus dėmesys',
  rules: '<p>Rodoma 5 strėlių eilė. Kuo greičiau nurodyk, į kurią pusę rodo <b>vidurinė</b> strėlė: klavišais <b>←</b> / <b>→</b> arba mygtukais. Šoninės strėlės kartais rodo ta pačia, kartais priešinga kryptimi — jos tik trukdo. Neatsakius laiku, bandymas laikomas klaida.</p><p>40 bandymų. Rezultatas — teisingų atsakymų per minutę atsakymo laiko; užduotis įveikta pasiekus tikslumo tikslą. Sunkumas (laikas atsakyti, tikslumas): 1 lygis — 2,5 s, 80 %; 2 lygis — 2 s, 85 %; 3 lygis — 1,5 s, 90 %, daugiau trukdančių eilių; 4 lygis — 1,2 s, 90 %, strėlės šokinėja aukštyn ir žemyn; 5 lygis — 1 s, 92 %, šokinėja į visas puses; 6 lygis — 0,75 s, 95 %. Paskesnėse lygio užduotyse laikas atsakyti iki 10 % trumpesnis.</p>',
  unit: 'teis./min',
  icon: '<path d="M4 20h7M8 16l-4 4 4 4M15 20h10M21 15l5 5-5 5M29 20h7M32 16l4 4-4 4"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('flanker', `
      .flanker-a{width:min(92vw,520px);height:clamp(150px,30vh,220px);background:var(--card);border:3px solid var(--line);border-radius:18px;position:relative;overflow:hidden;transition:border-color .12s}
      .flanker-a.ok{border-color:var(--good)}.flanker-a.no{border-color:var(--bad)}
      .flanker-r{position:absolute;left:50%;transform:translate(-50%,-50%);display:flex;gap:clamp(2px,1vw,8px);color:var(--ink)}
      .flanker-r svg{width:clamp(42px,13vw,72px);height:clamp(42px,13vw,72px)}
      .flanker-x{position:absolute;inset:0;display:grid;place-items:center;font-size:36px;color:var(--muted)}
      .flanker-f{position:absolute;inset:0;display:grid;place-items:center;font-size:24px;font-weight:700}
      .flanker-b{display:flex;gap:12px;touch-action:manipulation}
      .flanker-b button{width:min(42vw,150px);height:64px;font-size:30px}`);
    const L = api.level, T = 40, LIM = Math.round([2500, 2000, 1500, 1200, 1000, 750][L] * (1 - 0.1 * api.task / 9));
    const WIN = [80, 85, 90, 90, 92, 95][L], CONG = [0.5, 0.5, 0.4, 0.35, 0.3, 0.25][L], JIT = [0, 0, 0, 1, 2, 2][L];
    const arrow = d => `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="${d > 0 ? 'M6 20h26M22 9l11 11-11 11' : 'M34 20H8M18 9L7 20l11 11'}"/></svg>`;
    // pusiau suderinti / nesuderinti, sumaišyti
    const plan = IQ.shuffle([...Array(T)].map((_, i) => ({ cong: i < Math.round(T * CONG), dir: i % 2 ? -1 : 1 })));
    let k = -1, t0 = 0, accept = false, correct = 0, sumRT = 0, tid = 0;
    const rt = { c: [], i: [] };
    const area = h('div', { class: 'flanker-a' });
    const btn = (d, t) => h('button', { class: 'btn alt', 'aria-label': d < 0 ? 'Kairėn' : 'Dešinėn', onclick: e => { e.currentTarget.blur(); answer(d); } }, t);
    const bar = h('div', { class: 'flanker-b' }, btn(-1, '←'), btn(1, '→'));
    const stat = () => api.status(`Bandymas ${Math.min(k + 1, T)}/${T} · Teisingai: ${correct}`);

    function next() {
      if (api.ended) return;
      k++;
      if (k >= T) return finish();
      area.className = 'flanker-a'; area.innerHTML = '<div class="flanker-x">+</div>'; stat();
      api.after(400 + Math.random() * 300, () => {
        const p = plan[k], fl = p.cong ? p.dir : -p.dir;
        area.innerHTML = `<div class="flanker-r" style="top:50%">${[fl, fl, p.dir, fl, fl].map(arrow).join('')}</div>`;
        if (JIT) { // poslinkis neišeinant už lauko ribų
          const row = area.firstChild, dx = Math.max(0, (area.clientWidth - row.offsetWidth) / 2 - 6), dy = Math.max(0, (area.clientHeight - row.offsetHeight) / 2 - 6);
          row.style.top = `calc(50% + ${((Math.random() * 2 - 1) * dy).toFixed(0)}px)`;
          if (JIT > 1) row.style.left = `calc(50% + ${((Math.random() * 2 - 1) * dx).toFixed(0)}px)`;
        }
        t0 = performance.now(); accept = true;
        const my = ++tid;
        api.after(LIM, () => { if (my === tid && accept) { accept = false; sumRT += LIM; feedback(false, 'Per lėtai!'); } });
      });
    }
    function feedback(ok, txt) {
      area.classList.add(ok ? 'ok' : 'no');
      if (txt) area.innerHTML = `<div class="flanker-f" style="color:var(--bad)">${txt}</div>`;
      api.after(ok ? 200 : 600, next);
    }
    function answer(d) {
      if (!accept || api.ended) return;
      accept = false; tid++;
      const ms = performance.now() - t0, p = plan[k], ok = d === p.dir;
      sumRT += ms;
      if (ok) { correct++; (p.cong ? rt.c : rt.i).push(ms); }
      stat();
      feedback(ok, ok ? '' : 'Klaida');
    }
    const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
    function finish() {
      const acc = Math.round(correct / T * 100), score = Math.round(correct / (sumRT / 60000));
      const ac = avg(rt.c), ai = avg(rt.i);
      area.innerHTML = `<div class="flanker-f">${acc} %</div>`;
      const t = `Teisingai ${correct}/${T} (${acc} %). Vidutinis laikas: suderintos ${ac ?? '—'} ms, nesuderintos ${ai ?? '—'} ms` +
        (ac != null && ai != null ? ` (skirtumas ${ai - ac} ms).` : '.');
      acc >= WIN ? api.win(t, score) : api.lose(t + ` Tikslas — bent ${WIN} % tikslumo.`, score);
    }
    api.key(e => {
      if (api.ended) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (!e.repeat) answer(e.key === 'ArrowLeft' ? -1 : 1); }
    });
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      intro.remove(); root.append(area, bar); next();
    } }, 'Pradėti');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, `Kur rodo VIDURINĖ strėlė? Spausk ← arba → kuo greičiau. 40 bandymų, kiekvienam ${(LIM / 1000).toFixed(2).replace('.', ',')} s.`),
      h('p', null, h('b', null, `Tikslas: bent ${WIN} % teisingų atsakymų.`)), go);
    root.append(intro);
    api.status(`${T} bandymų · Tikslas: ${WIN} %`);
    go.focus({ preventScroll: true });
  }
});
