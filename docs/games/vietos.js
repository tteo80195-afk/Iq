/* Kur kas buvo? — daiktų ir vietų atmintis: įsimink, kur kambaryje stovėjo daiktai, ir sudėk juos atgal. */
(function () {
  const OBJ = [ // [pavadinimas, SVG (viewBox 0 0 40 40, spalva = currentColor)]
    ['puodelis', '<path d="M9 12h18v14a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6z" fill="currentColor"/><path d="M27 15h3a4 4 0 0 1 0 9h-3" fill="none" stroke="currentColor" stroke-width="3"/>'],
    ['knyga', '<rect x="9" y="6" width="22" height="28" rx="2" fill="currentColor"/><path d="M13 6v28M17 12h10M17 17h8" stroke="#fff" stroke-width="2" opacity=".75"/>'],
    ['laikrodis', '<circle cx="20" cy="20" r="14" fill="currentColor"/><circle cx="20" cy="20" r="10.5" fill="#fff" opacity=".85"/><path d="M20 12v8l5 4" stroke="#222" stroke-width="2.4" fill="none" stroke-linecap="round"/>'],
    ['raktas', '<circle cx="12" cy="20" r="7" fill="none" stroke="currentColor" stroke-width="4"/><path d="M19 20h16M29 20v6M34 20v5" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'],
    ['skėtis', '<path d="M5 21a15 15 0 0 1 30 0z" fill="currentColor"/><path d="M20 21v10a3 3 0 0 1-6 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'],
    ['obuolys', '<path d="M20 13c-5-4-14-2-14 8 0 8 6 14 10 13 2 0 2-1 4-1s2 1 4 1c4 1 10-5 10-13 0-10-9-12-14-8z" fill="currentColor"/><path d="M20 13c0-4 1-6 4-8" stroke="currentColor" stroke-width="2.5" fill="none"/>'],
    ['kamuolys', '<circle cx="20" cy="20" r="14" fill="currentColor"/><path d="M8 13c8 4 16 4 24 0M8 27c8-4 16-4 24 0M20 6v28" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>'],
    ['lempa', '<path d="M12 6h16l5 14H7z" fill="currentColor"/><path d="M20 20v11M12 33h16" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>'],
    ['gėlė', '<path d="M12 26h16l-3 10H15z" fill="currentColor"/><path d="M20 26V14" stroke="currentColor" stroke-width="2.5"/><circle cx="20" cy="10" r="4" fill="currentColor"/><circle cx="14" cy="13" r="3.5" fill="currentColor"/><circle cx="26" cy="13" r="3.5" fill="currentColor"/>'],
    ['kepurė', '<path d="M9 26c0-10 4-16 11-16s11 6 11 16z" fill="currentColor"/><rect x="4" y="25" width="32" height="5" rx="2.5" fill="currentColor"/>'],
    ['akiniai', '<circle cx="11" cy="22" r="6.5" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="29" cy="22" r="6.5" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M17.5 21q2.5-3 5 0M4.5 21 3 14M35.5 21 37 14" stroke="currentColor" stroke-width="3" fill="none"/>'],
    ['žvaigždė', '<path d="M20 4l4.7 10 10.8 1.3-8 7.4 2.1 10.7L20 28l-9.6 5.4 2.1-10.7-8-7.4L15.3 14z" fill="currentColor"/>'],
    ['varpas', '<path d="M20 6c-7 0-10 6-10 13v6l-4 5h28l-4-5v-6c0-7-3-13-10-13z" fill="currentColor"/><circle cx="20" cy="33" r="3.5" fill="currentColor"/>'],
    ['žuvis', '<path d="M5 20c6-9 18-10 25 0-7 10-19 9-25 0z" fill="currentColor"/><path d="M29 20l7-7v14z" fill="currentColor"/><circle cx="12" cy="18" r="2" fill="#fff"/>'],
    ['žvakė', '<rect x="14" y="16" width="12" height="20" rx="2" fill="currentColor"/><path d="M20 4c4 5 4 8 0 10-4-2-4-5 0-10z" fill="#ffb020"/>'],
    ['batas', '<path d="M8 8h11v14l13 4c3 1 3 8 0 8H8z" fill="currentColor"/>']
  ];
  const COL = [['#e0403a', 'raudonas'], ['#2f6fe0', 'mėlynas'], ['#1f9e5a', 'žalias'], ['#e3a012', 'geltonas'], ['#8a4fd6', 'violetinis'], ['#d8508f', 'rožinis']];
  // lygių lentelė: kambarys N×N, daiktų skaičius, panašių porų skaičius, rodymo laikas vienam daiktui (s), pasuktas kambarys
  const P = { N: [4, 4, 5, 5, 6, 6], n: [4, 5, 6, 7, 8, 9], sim: [0, 0, 0, 2, 3, 4], per: [2, 1.7, 1.5, 1.35, 1.2, 1.1], rot: [0, 0, 0, 0, 0, 1] };
  // pasukimas k kartų po 90° pagal laikrodžio rodyklę (veikia ir sienų koordinatėms -1 ir N)
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rot = (r, c, k, N) => { for (let i = 0; i < k; i++) [r, c] = [c, N - 1 - r]; return [r, c]; };
  const unrot = (r, c, k, N) => rot(r, c, (4 - k) % 4, N);
  function gen(L, task, rnd) {
    const N = P.N[L], n = P.n[L], sim = P.sim[L];
    const types = shuf([...OBJ.keys()], rnd);
    const objs = [];
    for (let i = 0; i < sim; i++) { // panaši pora: ta pati forma, kita spalva
      const cs = shuf([...COL.keys()], rnd);
      objs.push({ t: types[i], c: cs[0] }, { t: types[i], c: cs[1] });
    }
    for (let i = sim; objs.length < n; i++) objs.push({ t: types[i], c: Math.floor(rnd() * COL.length) });
    const cells = shuf([...Array(N * N).keys()], rnd).slice(0, n);
    objs.forEach((o, i) => { o.r = Math.floor(cells[i] / N); o.cc = cells[i] % N; });
    return { N, objs: shuf(objs, rnd), k: P.rot[L] ? 1 + Math.floor(rnd() * 3) : 0, door: Math.floor(rnd() * N), win: Math.floor(rnd() * N),
      view: Math.round(n * P.per[L] * (1 - 0.02 * task) * 10) / 10, need: n - 1 };
  }
  const points = (o, r, c) => r == null ? 0 : (Math.max(Math.abs(o.r - r), Math.abs(o.cc - c)) === 0 ? 1 : Math.max(Math.abs(o.r - r), Math.abs(o.cc - c)) === 1 ? 0.5 : 0);

  IQ.register({
    id: 'vietos', name: 'Kur kas buvo?', cat: 'atmintis',
    desc: 'Įsimink, kur kambaryje stovėjo daiktai, ir sudėk juos atgal į savo vietas.',
    skill: 'Vietų atmintis',
    rules: '<p>Kambaryje (langelių tinklelyje) trumpam parodomi daiktai. Įsimink, kas kur stovi, ir spausk „Įsiminiau“ (arba palauk, kol laikas baigsis). Tada daiktai dingsta ir atsiduria lentynoje apačioje: <b>paliesk daiktą, tada langelį</b>, kur jis stovėjo (galima ir nutempti pirštu). Padėtą daiktą galima vėl paimti paliečiant jį. Kai visi daiktai padėti, spausk „Tikrinti“.</p>' +
      '<p>Taškai: tiksli vieta — 1 taškas, gretimas langelis (ir įstrižai) — pusė taško. Užduotį įveiki surinkęs ne mažiau kaip <b>daiktų skaičius − 1</b> taškų. Lygiai: 1 lygis — 4 daiktai 4×4 kambaryje; 2 lygis — 5; 3 lygis — 6 daiktai 5×5; 4 lygis — 7 daiktai, tarp jų 2 poros vienodų daiktų, besiskiriančių tik spalva; 5 lygis — 8 daiktai 6×6, 3 tokios poros; 6 lygis — 9 daiktai, 4 poros, o atkuriant kambarys <b>pasuktas</b> (orientuokis pagal duris ir langą). Aukštesniuose lygiuose ir paskesnėse užduotyse kiekvienam daiktui skiriama mažiau laiko.</p>' +
      '<p>Klaviatūra: Tab — pereiti tarp mygtukų, Enter — pasirinkti.</p>',
    unit: '%',
    icon: '<rect x="5" y="5" width="30" height="30" rx="2"/><path d="M5 17h30M17 5v30"/><circle cx="11" cy="11" r="3" fill="currentColor"/><path d="M26 25l3 3 5-6"/>',
    brain: { r: ['hippo', 'parietal'], a: 'glr',
      about: 'Daikto ir jo vietos susiejimas (objekto–vietos atmintis) — kasdienė užduotis: kur padėjau raktus, akinius ar telefoną. Tokiam susiejimui svarbus hipokampas ir gretima smilkininės skilties žievė, o momeninė skiltis padeda atsiminti erdvinius santykius. Aukščiausiame lygyje kambarys pasukamas, todėl tenka atsiminti ne vaizdą, o daiktų išdėstymą kambario atžvilgiu.',
      tip: 'Susiek daiktus su kambario orientyrais: „puodelis — kampe prie durų, raktas — dviem langeliais nuo lango“. Vienodus daiktus įsimink kaip porą: „raudonas kairiau už mėlyną“.' },
    gen, rot, unrot, points,
    start(root, api) {
      const { h } = IQ;
      IQ.css('vietos', `
        .vt-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;width:min(100%,440px)}
        .vt-room{--n:4;position:relative;width:min(100%,420px,calc(100vh - 270px));aspect-ratio:1;padding:9px;background:var(--line);border-radius:6px;box-sizing:border-box}
        .vt-grid{display:grid;grid-template-columns:repeat(var(--n),1fr);grid-template-rows:repeat(var(--n),1fr);gap:2px;width:100%;height:100%;background:color-mix(in srgb,var(--line) 60%,var(--card));touch-action:manipulation}
        .vt-cell{border:0;padding:0;margin:0;min-width:0;min-height:0;background:var(--card);display:grid;place-items:center;position:relative;color:inherit}
        .vt-cell svg,.vt-it svg,.vt-ghost svg{width:78%;height:78%;pointer-events:none}
        .vt-cell.tgt{background:var(--brand2)}
        .vt-cell.ok{background:color-mix(in srgb,var(--good) 30%,var(--card))}
        .vt-cell.near{background:color-mix(in srgb,var(--accent2) 40%,var(--card))}
        .vt-cell.bad{background:color-mix(in srgb,var(--bad) 28%,var(--card))}
        .vt-cell .vt-ans{position:absolute;inset:18%;opacity:.4}
        .vt-door,.vt-win{position:absolute;background:var(--p1);border-radius:3px;pointer-events:none}
        .vt-win{background:var(--p2l)}
        .vt-tray{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;min-height:50px;width:100%}
        .vt-it{width:46px;height:46px;border-radius:10px;border:2px solid var(--line);background:var(--card);padding:0;display:grid;place-items:center;touch-action:none}
        .vt-it.sel{border-color:var(--brand);box-shadow:0 0 0 3px color-mix(in srgb,var(--brand) 35%,transparent)}
        .vt-ghost{position:fixed;width:46px;height:46px;pointer-events:none;z-index:50;opacity:.85;transform:translate(-50%,-60%);display:grid;place-items:center}
        .vt-msg{min-height:1.4em;margin:0;text-align:center;font-weight:600}`);
      const L = api.level, rnd = Math.random, T = gen(L, api.task, rnd), N = T.N, n = T.objs.length;
      const svg = o => `<svg viewBox="0 0 40 40" style="color:${COL[o.c][0]}">${OBJ[o.t][1]}</svg>`;
      const label = o => OBJ[o.t][0] + ' (' + COL[o.c][1] + ')';
      const place = Array(n).fill(null); // [r,c] kambario koordinatėmis
      let phase = 'intro', sel = -1, k = 0, timer = 0, dropAt = 0;
      const grid = h('div', { class: 'vt-grid' });
      const room = h('div', { class: 'vt-room', style: { '--n': N } }, grid);
      const tray = h('div', { class: 'vt-tray' });
      const msg = h('p', { class: 'vt-msg' });
      const btn = h('button', { class: 'btn vt-btn', onclick: () => phase === 'study' ? recall() : check() }, 'Įsiminiau');
      const wrap = h('div', { class: 'vt-wrap' }, room, msg, tray, btn);
      const cells = [];
      for (let d = 0; d < N * N; d++) {
        const b = h('button', { class: 'vt-cell', 'data-d': d, onclick: () => tapCell(d) });
        cells.push(b); grid.append(b);
      }
      const at = (r, c) => { const [dr, dc] = rot(r, c, k, N); return dr * N + dc; }; // kambario → ekrano langelis
      function feature(cls, r, c) { // durys / langas ant sienos (r arba c lygus -1 / N)
        const [dr, dc] = rot(r, c, k, N), s = 100 / N, e = h('div', { class: cls });
        const off = v => `calc(9px + (100% - 18px) * ${(v * s + s * 0.1) / 100})`;
        if (dr < 0 || dr >= N) Object.assign(e.style, { left: off(dc), width: `calc((100% - 18px) * ${s * 0.8 / 100})`, height: '7px', [dr < 0 ? 'top' : 'bottom']: '1px' });
        else Object.assign(e.style, { top: off(dr), height: `calc((100% - 18px) * ${s * 0.8 / 100})`, width: '7px', [dc < 0 ? 'left' : 'right']: '1px' });
        room.append(e);
      }
      function drawFeatures() { room.querySelectorAll('.vt-door,.vt-win').forEach(e => e.remove()); feature('vt-door', -1, T.door); feature('vt-win', T.win, -1); }
      function render() {
        cells.forEach(b => { b.innerHTML = ''; b.className = 'vt-cell'; b.setAttribute('aria-label', 'Tuščias langelis'); });
        if (phase === 'study') T.objs.forEach(o => { const b = cells[at(o.r, o.cc)]; b.innerHTML = svg(o); b.setAttribute('aria-label', label(o)); });
        else place.forEach((p, i) => { if (p) { const b = cells[at(p[0], p[1])]; b.innerHTML = svg(T.objs[i]); b.setAttribute('aria-label', label(T.objs[i])); b.dataset.o = i; } });
        tray.innerHTML = '';
        if (phase === 'recall') T.objs.forEach((o, i) => {
          if (place[i]) return;
          const it = h('button', { class: 'vt-it' + (i === sel ? ' sel' : ''), 'data-o': i, 'aria-label': label(o), html: svg(o), onclick: () => { if (Date.now() - dropAt < 300) return; sel = sel === i ? -1 : i; render(); } });
          it.addEventListener('pointerdown', e => drag(e, i));
          tray.append(it);
        });
        if (phase === 'recall') { const left = place.filter(p => !p).length; btn.disabled = left > 0; msg.textContent = left ? (sel >= 0 ? 'Paliesk langelį, kur stovėjo ' + OBJ[T.objs[sel].t][0] + '.' : `Liko padėti: ${left}. Paliesk daiktą, tada langelį.`) : 'Visi daiktai padėti — spausk „Tikrinti“.'; }
      }
      function drag(e, i) {
        if (phase !== 'recall') return;
        const x0 = e.clientX, y0 = e.clientY; let ghost = null;
        const mv = ev => { if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) { ghost = h('div', { class: 'vt-ghost', html: svg(T.objs[i]) }); document.body.append(ghost); }
          if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; } };
        const up = ev => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
          if (!ghost) return; ghost.remove(); dropAt = Date.now();
          const el = document.elementFromPoint(ev.clientX, ev.clientY), c = el && el.closest('.vt-cell');
          if (c && root.contains(c)) { sel = i; tapCell(+c.dataset.d); } };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      }
      function tapCell(d) {
        if (phase !== 'recall') return;
        const [r, c] = unrot(Math.floor(d / N), d % N, k, N);
        const occ = place.findIndex(p => p && p[0] === r && p[1] === c);
        if (sel >= 0) { if (occ >= 0) place[occ] = null; place[sel] = [r, c]; sel = -1; }
        else if (occ >= 0) { place[occ] = null; sel = occ; }
        render();
      }
      function study() {
        phase = 'study'; k = 0; drawFeatures(); render();
        let left = Math.ceil(T.view);
        msg.textContent = `Įsimink! Liko ${left} s`;
        timer = api.every(1000, () => { left--; if (phase !== 'study') return; if (left <= 0) recall(); else msg.textContent = `Įsimink! Liko ${left} s`; });
        api.status(`Daiktų: ${n} · Laikas: ${String(T.view).replace('.', ',')} s · Tikslas: ${T.need} tšk.`);
      }
      function recall() {
        if (phase !== 'study') return;
        clearInterval(timer); phase = 'recall'; k = T.k; btn.textContent = 'Tikrinti';
        drawFeatures(); render();
        if (k) api.toast('Kambarys pasuktas! Orientuokis pagal duris ir langą.', 2600);
      }
      function check() {
        if (phase !== 'recall' || place.some(p => !p)) return;
        phase = 'done'; btn.disabled = true;
        let pts = 0;
        T.objs.forEach((o, i) => {
          const p = place[i], s = points(o, p[0], p[1]); pts += s;
          cells[at(p[0], p[1])].classList.add(s === 1 ? 'ok' : s ? 'near' : 'bad');
          if (s < 1) { const t = cells[at(o.r, o.cc)]; t.classList.add('tgt'); if (!t.querySelector('svg')) t.append(h('div', { class: 'vt-ans', html: svg(o) })); }
        });
        const pct = Math.round(100 * pts / n), txt = `Surinkai ${String(pts).replace('.', ',')} iš ${n} tšk. (tikslas ${T.need}).`;
        msg.textContent = txt;
        pts >= T.need ? api.win(txt, pct) : api.lose(txt + ' Pusiau skaidrūs daiktai rodo tikras vietas.', pct);
      }
      root._t = {
        area: '.vt-wrap',
        skip: () => recall(),
        good: () => phase !== 'recall' ? [] : T.objs.flatMap((o, i) => [`.vt-it[data-o="${i}"]`, `.vt-cell[data-d="${at(o.r, o.cc)}"]`]).concat('.vt-btn'),
        bad: () => { if (phase !== 'recall') return []; const used = new Set(), out = [];
          T.objs.forEach((o, i) => { let best = -1; for (let d = 0; d < N * N; d++) { const [r, c] = unrot(Math.floor(d / N), d % N, k, N); if (!used.has(d) && points(o, r, c) === 0) { best = d; break; } }
            used.add(best); out.push(`.vt-it[data-o="${i}"]`, `.vt-cell[data-d="${best}"]`); });
          return out.concat('.vt-btn'); }
      };
      const go = h('button', { class: 'btn', onclick: () => { intro.remove(); root.append(wrap); study(); } }, 'Pradėti');
      const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
        h('p', null, `Įsimink, kur stovi ${n} daiktai. Turėsi ${String(T.view).replace('.', ',')} s.${T.k ? ' Atkuriant kambarys bus pasuktas — įsimink ir durų (raudona) bei lango (mėlyna) padėtį.' : ''}`),
        h('p', null, h('b', null, `Tikslas: surinkti bent ${T.need} iš ${n} taškų.`)), go);
      root.append(intro);
      api.status(`Daiktų: ${n} · Tikslas: ${T.need} tšk.`);
    }
  });
})();
