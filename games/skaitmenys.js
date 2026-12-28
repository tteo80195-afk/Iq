/* Skaičių atmintis — skaitmenų eilės (digit span) užduotis. */
IQ.register({
  id: 'skaitmenys',
  name: 'Skaičių atmintis',
  cat: 'atmintis',
  desc: 'Įsimink po vieną rodomus skaitmenis ir surink juos iš atminties.',
  skill: 'Trumpalaikė atmintis',
  rules: '<p>Ekrane po vieną parodomi skaitmenys. Kai jie dingsta, surink juos ta pačia tvarka (IQ 135 ir IQ 150 lygiuose — <b>atvirkštine</b> tvarka, nuo paskutinio). Atsakymas pateikiamas automatiškai, kai surenki visus skaitmenis. Po teisingo atsakymo eilė pailgėja vienu skaitmeniu, po klaidos kartojamas tas pats ilgis. Po 2 klaidų žaidimas baigiasi.</p><p>Rink mygtukais arba klaviatūra (0–9, Backspace — ištrinti). Rezultatas — ilgiausia teisingai atkurta eilė. Tikslai: IQ 90 — 5, IQ 100 — 6, IQ 110 — 7, IQ 120 — 8 skaitmenys; IQ 135 — 6 atbulai, IQ 150 — 7 atbulai. Paskesnėse lygio užduotyse skaitmenys rodomi trumpiau.</p>',
  unit: 'sk.',
  icon: '<rect x="4" y="10" width="32" height="20" rx="4"/><text x="20" y="25" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor" stroke="none">472</text>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('skaitmenys', `
      .skaitmenys-d{font-size:clamp(64px,22vw,120px);font-weight:800;min-height:1.3em;line-height:1.3;text-align:center;color:var(--brand)}
      .skaitmenys-d.pop{animation:skaitmenys-p .25s}
      @keyframes skaitmenys-p{from{transform:scale(.6);opacity:.2}}
      .skaitmenys-in{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:54px}
      .skaitmenys-in span{width:40px;height:50px;border-radius:10px;border:2px solid var(--line);display:grid;place-items:center;font-size:26px;font-weight:700;background:var(--card)}
      .skaitmenys-in span.f{border-color:var(--brand)}
      .skaitmenys-in.ok span{border-color:var(--good);background:color-mix(in srgb,var(--good) 15%,var(--card))}
      .skaitmenys-in.bad span{border-color:var(--bad)}
      .skaitmenys-k{display:grid;grid-template-columns:repeat(3,64px);gap:8px;touch-action:manipulation}
      .skaitmenys-k button{height:56px;font-size:24px}`);
    const L = api.level, back = L >= 4;
    const startLen = [3, 4, 4, 5, 3, 4][L], target = [5, 6, 7, 8, 6, 7][L], cap = target + 3;
    const ON = Math.round([1000, 900, 800, 700, 900, 800][L] * (1 - 0.12 * api.task / 9)), OFF = 250;
    let len = startLen, seq = [], typed = [], mistakes = 0, best = 0, accept = false;

    const disp = h('div', { class: 'skaitmenys-d' });
    const msg = h('p', { class: 'info', style: { margin: 0, padding: '0 12px' } });
    const boxes = h('div', { class: 'skaitmenys-in' });
    const pad = h('div', { class: 'skaitmenys-k' });
    [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0].forEach(k => pad.append(h('button', { class: 'btn alt', 'aria-label': k === '⌫' ? 'Ištrinti' : String(k), onclick: () => k === '⌫' ? del() : type(k) }, String(k))));
    const stat = () => api.status(`Ilgis: ${len} · Klaidos: ${mistakes}/2 · Geriausia: ${best} · Tikslas: ${target}`);

    function drawBoxes() {
      boxes.innerHTML = '';
      for (let i = 0; i < len; i++) boxes.append(h('span', { class: i < typed.length ? 'f' : '' }, i < typed.length ? String(typed[i]) : ''));
    }
    function round() {
      seq = []; typed = []; accept = false;
      for (let i = 0; i < len; i++) { let d; do d = IQ.rand(10); while (d === seq[i - 1]); seq.push(d); }
      boxes.className = 'skaitmenys-in'; boxes.innerHTML = ''; pad.style.visibility = 'hidden';
      msg.textContent = 'Įsimink…'; stat();
      seq.forEach((d, i) => {
        api.after(700 + i * (ON + OFF), () => { disp.textContent = d; disp.classList.remove('pop'); void disp.offsetWidth; disp.classList.add('pop'); });
        api.after(700 + i * (ON + OFF) + ON, () => { disp.textContent = ''; });
      });
      api.after(700 + len * (ON + OFF), () => {
        accept = true; pad.style.visibility = ''; drawBoxes();
        msg.textContent = back ? 'Surink skaitmenis atvirkštine tvarka (nuo paskutinio).' : 'Surink skaitmenis ta pačia tvarka.';
      });
    }
    function type(d) {
      if (!accept || api.ended) return;
      typed.push(d); drawBoxes();
      if (typed.length === len) check();
    }
    function del() { if (accept && typed.length) { typed.pop(); drawBoxes(); } }
    function check() {
      accept = false;
      const want = back ? seq.slice().reverse() : seq;
      const ok = want.every((d, i) => d === typed[i]);
      boxes.classList.add(ok ? 'ok' : 'bad');
      if (ok) { best = Math.max(best, len); len++; msg.textContent = best === target ? 'Tikslas pasiektas! Tęsk rekordui.' : 'Teisingai!'; }
      else { mistakes++; msg.textContent = 'Klaida. Buvo: ' + want.join(' '); }
      stat();
      if (mistakes >= 2 || best >= cap) {
        api.after(1600, () => {
          const t = `Ilgiausia teisingai atkurta eilė: ${best} skaitm.` + (back ? ' (atbulai)' : '');
          best >= target ? api.win(t, best) : api.lose(t + ` Tikslas — ${target}.`, best);
        });
      } else api.after(ok ? 900 : 1800, round);
    }
    api.key(e => {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); type(+e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); del(); }
    });
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      intro.remove(); root.append(disp, msg, boxes, pad); round();
    } }, 'Pradėti');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, `Įsimink rodomus skaitmenis ir surink juos ${back ? 'atvirkštine' : 'ta pačia'} tvarka. Pradedame nuo ${startLen} skaitmenų, po 2 klaidų — pabaiga.`),
      h('p', null, h('b', null, `Tikslas: teisingai atkurti ${target} skaitmenų eilę${back ? ' atbulai' : ''}.`)), go);
    root.append(intro);
    api.status((back ? 'Atbulinė eilė' : 'Tiesioginė eilė') + ` · Tikslas: ${target}`);
    go.focus({ preventScroll: true });
  }
});
