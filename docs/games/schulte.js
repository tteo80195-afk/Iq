/* Schulte lentelė — rask skaičius iš eilės kuo greičiau. */
IQ.register({
  id: 'schulte',
  name: 'Schulte lentelė',
  cat: 'demesys',
  desc: 'Spausk išmėtytus skaičius didėjimo tvarka kuo greičiau.',
  skill: 'Regėjimo paieška',
  rules: '<p>Lentelėje atsitiktine tvarka išdėlioti skaičiai. Spausk juos iš eilės: 1, 2, 3… kuo greičiau. IQ 135 ir IQ 150 lygiuose skaičiai maišomi su raidėmis ir spausti reikia pakaitomis: 1, A, 2, B, 3, C… Neteisingas paspaudimas sumirksi raudonai ir prideda 1 s baudos. IQ 90 lygyje jau rasti skaičiai pritemsta.</p><p>Reikia spėti iki laiko limito. Lygiai: IQ 90 — 4×4 per 30 s; IQ 100 — 5×5 per 50 s; IQ 110 — 5×5 per 35 s; IQ 120 — 6×6 per 60 s; IQ 135 — 5×5 su raidėmis (1–13, A–L) per 60 s; IQ 150 — 6×6 su raidėmis (1–18, A–S) per 80 s. Paskesnėse lygio užduotyse limitas iki 12 % trumpesnis.</p>',
  lowerBetter: true,
  fmt: v => (v / 1000).toFixed(1).replace('.', ',') + ' s',
  icon: '<rect x="5" y="5" width="30" height="30" rx="3"/><path d="M15 5v30M25 5v30M5 15h30M5 25h30"/><text x="10" y="13.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">3</text><text x="20" y="23.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">1</text><text x="30" y="33.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">2</text>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('schulte', `
      .schulte-g{width:min(92vw,460px);aspect-ratio:1;gap:4px}
      .schulte-g .gcell{font-size:clamp(18px,5.5vw,30px);cursor:pointer;transition:background .15s;color:var(--ink)}
      .schulte-g .gcell.ok{background:color-mix(in srgb,var(--good) 30%,var(--card))}
      .schulte-g .gcell.no{background:color-mix(in srgb,var(--bad) 40%,var(--card))}
      .schulte-g .gcell.done{color:var(--muted);opacity:.55}
      .schulte-g .gcell.let{color:var(--p2l)}
      .schulte-n{font-size:20px}.schulte-n b{font-size:28px;color:var(--p2l)}`);
    const L = api.level, n = [4, 5, 5, 6, 5, 6][L], mixed = L >= 4;
    const target = Math.round([30, 50, 35, 60, 60, 80][L] * (1 - 0.12 * api.task / 9)) * 1000;
    const LET = 'ABCDEFGHIJKLMNOPRS';
    const order = mixed ? [...Array(n * n)].map((_, i) => i % 2 ? LET[i >> 1] : String((i >> 1) + 1)) : [...Array(n * n)].map((_, i) => String(i + 1));
    let idx = 0, errs = 0, t0 = 0, done = 0;
    const grid = h('div', { class: 'gboard schulte-g', style: { gridTemplateColumns: `repeat(${n},1fr)` } });
    const nextEl = h('div', { class: 'schulte-n' });
    IQ.shuffle(order.slice()).forEach(v => {
      const b = h('button', { class: 'gcell' + (/\d/.test(v) ? '' : ' let'), onpointerdown: e => { e.preventDefault(); tap(b, v); } }, v);
      b.addEventListener('click', e => { if (e.detail === 0) tap(b, v); });
      grid.append(b);
    });
    const el = () => performance.now() - t0 + errs * 1000;
    const secs = () => (el() / 1000).toFixed(1).replace('.', ',');
    const stat = () => { api.status(`Ieškok: ${order[idx] || '—'} · ${idx}/${order.length} · Klaidos: ${errs} · ${secs()} / ${target / 1000} s`); nextEl.innerHTML = `Ieškok: <b>${order[idx] || '✓'}</b>`; };
    function flash(b, c) { b.classList.add(c); api.after(220, () => b.classList.remove(c)); }
    function tap(b, v) {
      if (!t0 || api.ended || idx >= order.length) return;
      if (v !== order[idx]) { errs++; flash(b, 'no'); stat(); return; }
      idx++; done = idx; flash(b, 'ok');
      if (L === 0) b.classList.add('done');
      stat();
      if (idx === order.length) {
        const ms = Math.round(el());
        const t = `Laikas ${(ms / 1000).toFixed(1).replace('.', ',')} s` + (errs ? ` (iš jų ${errs} s baudos už klaidas).` : ', be klaidų.');
        api.after(250, () => ms <= target ? api.win(t, ms) : api.lose(t + ` Limitas — ${target / 1000} s.`, ms));
      }
    }
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      intro.remove(); root.append(nextEl, grid); t0 = performance.now(); stat();
      api.every(100, () => {
        if (api.ended || idx >= order.length) return;
        stat();
        if (el() > target) { idx = order.length; api.lose(`Laikas baigėsi (${target / 1000} s). Rasta ${done} iš ${order.length}.`); }
      });
    } }, 'Pradėti');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, mixed ? `Spausk pakaitomis skaičius ir raides: 1, A, 2, B, 3, C… iki ${order[order.length - 1]}.` : `Spausk skaičius nuo 1 iki ${n * n} iš eilės kuo greičiau.`, ' Laikas pradedamas skaičiuoti paspaudus „Pradėti“.'),
      h('p', null, h('b', null, `Tikslas: spėti per ${target / 1000} s.`)), go);
    root.append(intro);
    api.status(`${n}×${n} · Tikslas: ${target / 1000} s`);
    go.focus({ preventScroll: true });
  }
});
