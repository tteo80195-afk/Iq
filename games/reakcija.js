/* Reakcijos laikas — spausk, kai tik pasikeičia spalva. */
IQ.register({
  id: 'reakcija',
  name: 'Reakcijos laikas',
  cat: 'demesys',
  desc: 'Lauk, kol laukas taps žalias, ir spausk kuo greičiau.',
  skill: 'Reakcijos greitis',
  rules: '<p>Palauk, kol pilkas laukas taps <b>žalias</b> (po 1,5–4 s), ir kuo greičiau spausk ant jo (pele, pirštu arba <b>tarpo</b> klavišu). Paspaudus per anksti, tai skaičiuojama kaip klaida ir bandymas kartojamas. Iš viso 5 matuojami bandymai, rezultatas — vidutinis reakcijos laikas.</p><p>Nuo 4 lygio kartais laukas tampa <b>raudonas</b> — tada <b>nespausk</b> (susilaikymo užduotis). Viršijus leistiną klaidų skaičių užduotis iškart neįveikta.</p><p>Tikslai (vidurkis, leistinos klaidos): 1 lygis — iki 450 ms, 2; 2 lygis — iki 400 ms, 2; 3 lygis — iki 350 ms, 1; 4 lygis — iki 330 ms, 1, 2 raudoni; 5 lygis — iki 300 ms, 1, 3 raudoni; 6 lygis — iki 270 ms, 0, 3 raudoni. Paskesnėse lygio užduotyse laiko riba iki 11 ms griežtesnė.</p>',
  lowerBetter: true,
  fmt: v => v + ' ms',
  icon: '<circle cx="20" cy="22" r="13"/><path d="M20 22l5-6M17 5h6M20 5v4"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('reakcija', `
      .reakcija-a{width:min(92vw,560px);height:clamp(220px,45vh,340px);border-radius:20px;border:0;display:grid;place-items:center;text-align:center;font-size:clamp(22px,6vw,34px);font-weight:700;color:#fff;background:#6b7489;touch-action:manipulation;user-select:none;padding:16px;line-height:1.25}
      .reakcija-a.go{background:#1faa5b}.reakcija-a.stop{background:#d93a30}.reakcija-a.info{background:var(--brand)}
      .reakcija-a small{display:block;font-size:16px;font-weight:500;opacity:.9;margin-top:6px}
      .reakcija-t{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:34px}
      .reakcija-t span{padding:4px 10px;border-radius:999px;background:var(--card2);font-weight:600;font-size:15px}
      .reakcija-t span.f{background:color-mix(in srgb,var(--bad) 25%,var(--card2))}`);
    const L = api.level, GO = 5;
    const target = [450, 400, 350, 330, 300, 270][L] - Math.round(api.task * 1.2), maxF = [2, 2, 1, 1, 1, 0][L];
    const NOGO = [0, 0, 0, 2, 3, 3][L];
    // Bandymų eilė: true = spausti, false = raudona (nespausti)
    const queue = IQ.shuffle([...Array(GO).fill(true), ...Array(NOGO).fill(false)]);
    let state = 'idle', t0 = 0, times = [], faults = 0, tid = 0;
    const area = h('button', { class: 'reakcija-a info', onpointerdown: e => { e.preventDefault(); hit(); } });
    area.addEventListener('click', e => { if (e.detail === 0) hit(); });
    const chips = h('div', { class: 'reakcija-t' });
    const set = (cls, html) => { area.className = 'reakcija-a ' + cls; area.innerHTML = html; };
    const stat = () => api.status(`Bandymas ${Math.min(times.length + 1, GO)}/${GO} · Klaidos: ${faults}` + (times.length ? ` · Vidurkis: ${avg()} ms` : ''));
    const avg = () => Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    const chip = (t, f) => chips.append(h('span', { class: f ? 'f' : '' }, t));

    function arm() {
      if (api.ended) return;
      if (!queue.length) return finish();
      state = 'wait'; stat();
      set('', 'Palauk…<small>Spausk, kai taps žalia</small>');
      const my = ++tid;
      api.after(1500 + Math.random() * 2500, () => {
        if (my !== tid || state !== 'wait') return;
        if (queue[0]) { state = 'go'; set('go', 'SPAUSK!'); t0 = performance.now(); }
        else {
          state = 'nogo'; set('stop', 'Nespausk!'); t0 = performance.now();
          api.after(1300, () => { if (my === tid && state === 'nogo') { queue.shift(); result('info', 'Gerai, susilaikei'); chip('✓ susilaikei'); } });
        }
      });
    }
    function result(cls, html) {
      state = 'pause'; tid++; set(cls, html); stat();
      if (faults > maxF) {
        state = 'done';
        api.after(900, () => api.lose(`Per daug klaidų: ${faults} (leistina ${maxF}).`));
        return;
      }
      api.after(1300, arm);
    }
    function hit() {
      if (api.ended) return;
      if (state === 'idle') { state = 'pause'; arm(); return; }
      if (state === 'wait') { faults++; chip('per anksti', 1); result('stop', 'Per anksti!<small>Bandymas kartojamas</small>'); return; }
      if (state === 'nogo') { faults++; queue.shift(); chip('raudona!', 1); result('stop', 'Buvo raudona — nereikėjo spausti!'); return; }
      if (state === 'go') {
        const ms = Math.round(performance.now() - t0);
        times.push(ms); queue.shift(); chip(ms + ' ms');
        result('info', ms + ' ms<small>' + (queue.length ? 'Ruoškis kitam…' : 'Paskutinis!') + '</small>');
      }
    }
    function finish() {
      state = 'done';
      const a = avg(), best = Math.min(...times);
      set('info', a + ' ms<small>vidutinis laikas</small>');
      const t = `Vidutinis reakcijos laikas ${a} ms (geriausias ${best} ms), klaidų: ${faults}.`;
      a <= target && faults <= maxF ? api.win(t, a)
        : api.lose(t + ` Tikslas — vidurkis iki ${target} ms.`, a);
    }
    api.key(e => {
      if (api.ended) return;
      if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) hit(); }
    });
    set('info', 'Pradėti<small>' + (NOGO ? 'Spausk, kai žalia. Kai raudona — nespausk!' : 'Spausk, kai laukas taps žalias') +
      ` · 5 bandymai</small><small><b>Tikslas: vidurkis iki ${target} ms, ${maxF ? 'klaidų ne daugiau kaip ' + maxF : 'be klaidų'}.</b></small>`);
    root.append(area, chips);
    api.status(`${GO} bandymai · Tikslas: ≤ ${target} ms`);
  }
});
