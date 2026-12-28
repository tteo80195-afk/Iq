/* Greita aritmetika — 60 s mintinio skaičiavimo sprintas. */
IQ.register({
  id: 'aritmetika',
  name: 'Greita aritmetika',
  cat: 'skaiciai',
  desc: 'Per 60 sekundžių išspręsk kuo daugiau pavyzdžių.',
  skill: 'Mintinis skaičiavimas',
  rules: '<p>Paspausk „Pradėti“ ir per 60 sekundžių spręsk pavyzdžius. Atsakymą rink ekrano klaviatūra arba skaičių klavišais. Teisingas atsakymas priimamas automatiškai, vos jį surenki.</p>' +
    '<p>Kai surinkai tiek skaitmenų, kiek jų turi atsakymas (arba paspaudei Enter), o atsakymas neteisingas, gauni −1 tašką. „Praleisti“ (arba tarpas) duoda kitą pavyzdį be baudos, bet kainuoja laiko. Backspace trina skaitmenį.</p>' +
    '<p>Rezultatas = teisingi − klaidingi. Užduotis įveikta, jei pasieki tikslą (jis rodomas prieš pradedant). Aukštesniuose lygiuose — didesni skaičiai, daugyba, dalyba, kvadratai ir mišrūs veiksmai.</p>',
  unit: 'tšk.',
  icon: '<path d="M8 12h10M13 7v10M23 12h10M8 28h10M24 24l8 8M32 24l-8 8"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('aritmetika', `
      .ar-wrap{width:min(340px,94vw);display:flex;flex-direction:column;gap:12px;align-items:stretch}
      .ar-bar{height:8px;background:var(--card2);border-radius:9px;overflow:hidden}
      .ar-bar i{display:block;height:100%;background:var(--brand);border-radius:9px;transition:width .1s linear}
      .ar-q{font-size:clamp(30px,9vw,48px);font-weight:800;text-align:center;letter-spacing:.02em;min-height:1.3em;white-space:nowrap}
      .ar-in{font-size:clamp(30px,9vw,44px);font-weight:700;text-align:center;min-height:1.5em;border:2px solid var(--line);border-radius:14px;background:var(--card);padding:2px 10px}
      .ar-in.ok{border-color:var(--good);color:var(--good)} .ar-in.bad{border-color:var(--bad);color:var(--bad)}
      .ar-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;touch-action:manipulation;user-select:none}
      .ar-pad button{min-height:56px;font-size:24px;font-weight:700;border:1px solid var(--line);background:var(--card);border-radius:12px}
      .ar-pad button:active{background:var(--brand2)}
      .ar-pad .sm{font-size:15px;font-weight:600;color:var(--muted)}
      .ar-fb{text-align:center;min-height:1.5em;font-weight:600}
      .ar-fb.ok{color:var(--good)} .ar-fb.bad{color:var(--bad)}`);
    const R = (a, b) => a + IQ.rand(b - a + 1);
    const L = api.level, TOTAL = 60000;
    // Tikslas (teisingi − klaidingi per 60 s) pagal lygį + nedidelis augimas per užduotis
    const GOAL = [10, 11, 12, 13, 13, 12][L] + Math.floor(api.task / 4);
    const DESC = ['sudėtis ir atimtis iki 20', 'sudėtis, atimtis iki 50, daugyba iš 2–5',
      'sudėtis, atimtis iki 100, daugybos lentelė, dalyba', 'dviženkliai skaičiai, daugyba ir dalyba iki 12×12',
      'triženkliai, dviženklis × vienaženklis, kvadratai 11–20', 'triženkliai, dviženklis × dviženklis, kvadratai iki 30, mišrūs veiksmai'][L];
    let q = null, inp = '', good = 0, bad = 0, t0 = 0, running = false, lock = false;

    function mk(text, ans) { return { text, ans: String(ans) }; }
    function add(a, b) { return mk(a + ' + ' + b, a + b); }
    function sub(a, b) { return mk(a + ' − ' + b, a - b); }
    function mul(a, b) { return mk(a + ' × ' + b, a * b); }
    function dvd(q, b) { return mk(q * b + ' ÷ ' + b, q); }
    function gen() {
      const k = Math.random();
      switch (L) {
        case 0: { if (k < .55) { const a = R(1, 10), b = R(1, 10); return add(a, b); } const a = R(5, 20); return sub(a, R(1, a - 1)); }
        case 1: { if (k < .4) return add(R(5, 30), R(5, 30)); if (k < .75) { const a = R(10, 50); return sub(a, R(2, a - 2)); } return mul(R(2, 5), R(2, 10)); }
        case 2: { if (k < .25) return add(R(10, 60), R(10, 40)); if (k < .5) { const a = R(20, 99); return sub(a, R(5, a - 5)); }
          if (k < .78) return mul(R(2, 10), R(2, 10)); return dvd(R(2, 10), R(2, 10)); }
        case 3: { if (k < .25) return add(R(15, 99), R(15, 99)); if (k < .5) { const a = R(50, 150); return sub(a, R(12, a - 10)); }
          if (k < .75) return mul(R(3, 12), R(3, 12)); return dvd(R(3, 12), R(3, 12)); }
        case 4: { if (k < .2) return add(R(50, 250), R(15, 99)); if (k < .4) { const a = R(100, 300); return sub(a, R(15, a - 20)); }
          if (k < .6) return mul(R(12, 25), R(3, 9)); if (k < .8) return dvd(R(6, 25), R(3, 12)); const a = R(11, 20); return mk(a + '²', a * a); }
        default: { if (k < .15) return add(R(100, 600), R(100, 399)); if (k < .3) { const a = R(200, 999); return sub(a, R(100, a - 50)); }
          if (k < .5) return mul(R(11, 19), R(11, 19)); if (k < .65) { const a = R(11, 30); return mk(a + '²', a * a); }
          if (k < .8) return dvd(R(11, 30), R(6, 15));
          const a = R(3, 12), b = R(3, 12), c = R(5, 60);
          return Math.random() < .5 ? mk(a + ' × ' + b + ' + ' + c, a * b + c) : mk(a * b + c + ' − ' + a + ' × ' + b, c); }
      }
    }

    const bar = h('div', { class: 'ar-bar' }, h('i', { style: { width: '100%' } }));
    const qEl = h('div', { class: 'ar-q', 'aria-live': 'polite' }, '?');
    const inEl = h('div', { class: 'ar-in' }, ' ');
    const fb = h('div', { class: 'ar-fb' }, '');
    const pad = h('div', { class: 'ar-pad' });
    ['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0', 'Praleisti'].forEach(k => {
      pad.append(h('button', { class: k.length > 1 ? 'sm' : '', 'aria-label': k === '⌫' ? 'Trinti' : k,
        onclick: () => press(k === '⌫' ? 'back' : k === 'Praleisti' ? 'skip' : k) }, k));
    });
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', maxWidth: '420px' } },
      h('p', { style: { margin: '0 0 6px' } }, h('b', null, 'Tikslas: '), `bent ${GOAL} tšk. per 60 s`),
      h('p', { class: 'note', style: { margin: '0 0 12px' } }, 'Pavyzdžiai: ' + DESC + '. Klaida −1 tšk.'),
      h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 30px' }, onclick: begin }, 'Pradėti'));
    const wrap = h('div', { class: 'ar-wrap' }, bar, qEl, inEl, fb, pad);
    root.append(intro, wrap);
    pad.style.opacity = '.5';
    api.status(`Tikslas: ${GOAL} tšk. · paspausk „Pradėti“`);

    const score = () => Math.max(0, good - bad);
    function show() { inEl.textContent = inp || ' '; }
    function next() { q = gen(); qEl.textContent = q.text + ' = ?'; inp = ''; inEl.className = 'ar-in'; show(); }
    function begin() {
      if (running || api.ended) return;
      intro.remove(); pad.style.opacity = ''; running = true; t0 = Date.now(); next();
      api.every(100, tick); tick();
    }
    function tick() {
      if (!running) return;
      const left = Math.max(0, TOTAL - (Date.now() - t0));
      bar.firstChild.style.width = (left / TOTAL * 100) + '%';
      api.status(`Liko ${Math.ceil(left / 1000)} s · Taškai: ${score()}/${GOAL} · Klaidų: ${bad}`);
      if (left <= 0) finish();
    }
    function finish() {
      running = false;
      const s = score(), text = `Teisingai: ${good}, klaidų: ${bad}. Tikslas buvo ${GOAL} tšk.`;
      if (s >= GOAL) api.win(text, s); else api.lose(text, s);
    }
    function judge() {
      const ok = inp === q.ans;
      if (ok) { good++; fb.textContent = '✓ ' + q.text + ' = ' + q.ans; }
      else { bad++; fb.textContent = '✗ ' + q.text + ' = ' + q.ans + ' (−1)'; }
      inEl.className = 'ar-in ' + (ok ? 'ok' : 'bad'); fb.className = 'ar-fb ' + (ok ? 'ok' : 'bad');
      lock = true;
      api.after(ok ? 180 : 650, () => { lock = false; if (running) next(); });
    }
    function press(k) {
      if (!running || lock) return;
      if (k === 'back') { inp = inp.slice(0, -1); show(); return; }
      if (k === 'skip') { fb.className = 'ar-fb'; fb.textContent = 'Praleista: ' + q.text + ' = ' + q.ans; next(); return; }
      if (k === 'enter') { if (inp) judge(); return; }
      if (inp.length >= 4) return;
      inp += k; show();
      if (inp === q.ans || inp.length >= q.ans.length) judge();
    }
    api.key(e => {
      if (api.ended) return;
      if (!running) { if ((e.key === 'Enter' || e.key === ' ') && intro.isConnected) { e.preventDefault(); begin(); } return; }
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') { e.preventDefault(); press('back'); }
      else if (e.key === 'Enter') press('enter');
      else if (e.key === ' ') { e.preventDefault(); press('skip'); }
    });
    // testams: generatorius
    root._gen = gen;
  }
});
