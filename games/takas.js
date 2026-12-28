/* Sujunk taškus — Trail Making testas. */
IQ.register({
  id: 'takas',
  name: 'Sujunk taškus',
  cat: 'demesys',
  desc: 'Kuo greičiau sujunk išmėtytus apskritimus iš eilės.',
  skill: 'Dėmesio perjungimas',
  rules: '<p>Spausk apskritimus iš eilės — tarp jų nusities linija. Žemesniuose lygiuose: 1 → 2 → 3 …, nuo 4 lygio — pakaitomis skaičiai ir raidės: 1 → A → 2 → B → 3 → C … Neteisingas paspaudimas sumirksi raudonai ir prideda 1 s baudos.</p><p>Laikas pradedamas skaičiuoti paspaudus „Pradėti“; reikia spėti iki limito. Lygiai: 1 lygis — 1–12 per 40 s; 2 lygis — 1–15 per 35 s; 3 lygis — 1–25 per 45 s; 4 lygis — 1–8 ir A–G per 45 s; 5 lygis — 1–13 ir A–L per 70 s; 6 lygis — 1–13 ir A–L per 50 s. Paskesnėse lygio užduotyse limitas iki 12 % trumpesnis.</p>',
  lowerBetter: true,
  fmt: v => (v / 1000).toFixed(1).replace('.', ',') + ' s',
  icon: '<circle cx="9" cy="10" r="4"/><circle cx="30" cy="14" r="4"/><circle cx="14" cy="31" r="4"/><path d="M13 11l13 2M27 17l-10 11"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('takas', `
      .takas-s{width:min(94vw,680px);height:auto;background:var(--card);border:1px solid var(--line);border-radius:16px;touch-action:manipulation;user-select:none;display:block}
      .takas-s g.c{cursor:pointer}
      .takas-s g.c circle{fill:var(--card2);stroke:var(--line);stroke-width:.5;transition:fill .15s}
      .takas-s g.c text{fill:var(--ink);font-weight:700;pointer-events:none}
      .takas-s g.c.let text{fill:var(--p2l)}
      .takas-s g.c.done circle{fill:var(--brand);stroke:var(--brand)}
      .takas-s g.c.done text{fill:#fff}
      .takas-s g.c.no circle{fill:var(--bad)}
      .takas-s g.c.first circle{stroke:var(--good);stroke-width:1}
      .takas-s line{stroke:var(--brand);stroke-width:1;stroke-linecap:round;opacity:.75}`);
    const L = api.level, N = [12, 15, 25, 15, 25, 25][L], mixed = L >= 3;
    const target = Math.round([40, 35, 45, 45, 70, 50][L] * (1 - 0.12 * api.task / 9)) * 1000;
    const LET = 'ABCDEFGHIJKL';
    const seq = [...Array(N)].map((_, i) => mixed ? (i % 2 ? LET[i >> 1] : String((i >> 1) + 1)) : String(i + 1));
    const narrow = (root.clientWidth || innerWidth) < 520;
    const W = 100, H = narrow ? 128 : 70, R = narrow ? 5.4 : 4;
    function place() {
      for (let gap = 2.2 * R + 4; ; gap -= 0.5) {
        for (let attempt = 0; attempt < 40; attempt++) {
          const pts = [];
          for (let t = 0; t < 4000 && pts.length < seq.length; t++) {
            const x = R + 1 + Math.random() * (W - 2 * R - 2), y = R + 1 + Math.random() * (H - 2 * R - 2);
            if (pts.every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 >= gap * gap)) pts.push([x, y]);
          }
          if (pts.length === seq.length) return pts;
        }
      }
    }
    const pos = place();
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'takas-s');
    const lines = document.createElementNS(NS, 'g'); svg.append(lines);
    let idx = 0, errs = 0, t0 = 0;
    const nodes = seq.map((v, i) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'c' + (/\d/.test(v) ? '' : ' let') + (i === 0 ? ' first' : ''));
      g.setAttribute('role', 'button'); g.setAttribute('aria-label', v);
      const [x, y] = pos[i];
      g.innerHTML = `<circle cx="${x}" cy="${y}" r="${R + 1.2}" fill="transparent" style="fill:transparent;stroke:none"/><circle cx="${x}" cy="${y}" r="${R}"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${R * (v.length > 1 ? 0.95 : 1.1)}">${v}</text>`;
      g.addEventListener('pointerdown', e => { e.preventDefault(); tap(i); });
      svg.append(g); return g;
    });
    const el = () => performance.now() - t0 + errs * 1000;
    const secs = () => (el() / 1000).toFixed(1).replace('.', ',');
    const stat = () => api.status(`Kitas: ${seq[idx] || '—'} · ${idx}/${seq.length} · Klaidos: ${errs} · ${secs()} / ${target / 1000} s`);
    function tap(i) {
      if (!t0 || api.ended || idx >= seq.length) return;
      if (i !== idx) {
        if (i < idx) return; // jau sujungtas
        errs++; nodes[i].classList.add('no'); api.after(300, () => nodes[i].classList.remove('no')); stat(); return;
      }
      if (idx > 0) {
        const ln = document.createElementNS(NS, 'line'), a = pos[idx - 1], b = pos[idx];
        ln.setAttribute('x1', a[0]); ln.setAttribute('y1', a[1]); ln.setAttribute('x2', b[0]); ln.setAttribute('y2', b[1]);
        lines.append(ln);
      }
      nodes[idx].classList.add('done'); idx++; stat();
      if (idx === seq.length) {
        const ms = Math.round(el());
        const t = `Laikas ${(ms / 1000).toFixed(1).replace('.', ',')} s` + (errs ? ` (iš jų ${errs} s baudos už klaidas).` : ', be klaidų.');
        api.after(300, () => ms <= target ? api.win(t, ms) : api.lose(t + ` Limitas — ${target / 1000} s.`, ms));
      }
    }
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      intro.remove(); root.append(svg); t0 = performance.now(); stat();
      api.every(100, () => {
        if (api.ended || idx >= seq.length) return;
        stat();
        if (el() > target) { const k = idx; idx = seq.length; api.lose(`Laikas baigėsi (${target / 1000} s). Sujungta ${k} iš ${seq.length}.`); }
      });
    } }, 'Pradėti');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, mixed ? `Sujunk pakaitomis: 1 → A → 2 → B → 3 → C … → ${seq[N - 1]}.` : `Sujunk apskritimus nuo 1 iki ${N} iš eilės kuo greičiau.`),
      h('p', null, h('b', null, `Tikslas: spėti per ${target / 1000} s.`)), go);
    root.append(intro);
    api.status(`${N} apskritim${N % 10 === 0 || (N > 10 && N < 20) ? 'ų' : 'ai'} · Tikslas: ${target / 1000} s`);
    go.focus({ preventScroll: true });
  }
});
