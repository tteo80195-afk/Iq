/* Spalvų rūšiavimas — kamuoliukų mėgintuvėliuose rūšiavimas. */
IQ.register({
  id: 'spalvos',
  name: 'Spalvų rūšiavimas',
  cat: 'logika',
  desc: 'Perpilk kamuoliukus taip, kad kiekviename mėgintuvėlyje liktų vienos spalvos.',
  skill: 'Planavimas',
  rules: `<p>Kiekviename mėgintuvėlyje telpa 4 kamuoliukai. Spustelėk mėgintuvėlį, iš kurio pilsi, tada tą, į kurį pilsi. Perkelti galima tik į tuščią mėgintuvėlį arba ant tos pačios spalvos kamuoliuko; vienu ėjimu perkeliami visi viršuje esantys tos pačios spalvos kamuoliukai, kiek tik telpa.</p>
  <p>Tikslas — kad kiekviename mėgintuvėlyje būtų tik vienos spalvos kamuoliukai (4 vienodi arba tuščia). Kiekviena spalva turi ir savo ženklą, todėl žaisti galima ir neskiriant spalvų.</p>
  <ul><li>„Atšaukti“ (arba Z) grąžina ėjimą. Klaviatūra: skaičiai 1–9 ir 0 — mėgintuvėlio pasirinkimas.</li></ul>
  <p>Lygiai: 1 lygis — 3 spalvos, 2 lygis — 5, 3 lygis — 7, 4 lygis — 9 (visur 2 tušti mėgintuvėliai); 5 lygis — 5–6 spalvos ir 6 lygis — 7–8 spalvos, bet tik su vienu tuščiu mėgintuvėliu. Kiekviena užduotis patikrinta sprendėju. Rezultatas — ėjimų skaičius.</p>`,
  lowerBetter: true,
  unit: 'ėj.',
  icon: '<path d="M8 6v24a4 4 0 0 0 8 0V6M24 6v24a4 4 0 0 0 8 0V6"/><circle cx="12" cy="29" r="2.5" fill="currentColor"/><circle cx="12" cy="22" r="2.5" fill="currentColor"/><circle cx="28" cy="29" r="2.5"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('spalvos', `.sp-b{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 8px;max-width:min(96vw,640px);user-select:none;-webkit-user-select:none;touch-action:manipulation}
      .sp-t{width:calc(var(--sp) + 12px);height:calc(var(--sp)*4 + var(--sp)*.9 + 14px);border:3px solid color-mix(in srgb,var(--ink) 45%,transparent);border-top:0;border-radius:0 0 calc(var(--sp)/1.6) calc(var(--sp)/1.6);
        background:color-mix(in srgb,var(--card2) 70%,transparent);display:flex;flex-direction:column-reverse;align-items:center;gap:2px;padding:4px 0 6px;cursor:pointer;transition:transform .12s,box-shadow .12s}
      .sp-t.sel{transform:translateY(-8px);box-shadow:0 6px 0 -2px var(--brand)}
      .sp-t.ok{border-color:var(--good)}
      .sp-ball{width:var(--sp);height:var(--sp);border-radius:50%;display:grid;place-items:center;box-shadow:inset -3px -4px 0 rgba(0,0,0,.18),inset 3px 3px 0 rgba(255,255,255,.25);transition:transform .12s}
      .sp-t.sel .sp-ball.up{transform:translateY(calc(var(--sp)*-.5))}
      .sp-ball svg{width:58%;height:58%}`);
    // lygis: [spalvų sk., tuščių mėgintuvėlių sk.]
    const L = api.level, T = api.task;
    const [n, e] = [[3, 2], [5, 2], [7, 2], [9, 2], [T < 5 ? 5 : 6, 1], [T < 5 ? 7 : 8, 1]][L];
    const CAP = 4;
    const COL = ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#8e24aa', '#fb8c00', '#00acc1', '#ec407a', '#6d4c41'];
    const SYM = ['<circle cx="10" cy="10" r="5"/>', '<path d="M10 3l7 13H3z"/>', '<rect x="4" y="4" width="12" height="12"/>', '<path d="M10 2l8 8-8 8-8-8z"/>',
      '<path d="M8 3h4v5h5v4h-5v5H8v-5H3V8h5z"/>', '<path d="M4 6.5L6.5 4 10 7.5 13.5 4 16 6.5 12.5 10 16 13.5 13.5 16 10 12.5 6.5 16 4 13.5 7.5 10z"/>',
      '<path d="M10 3a7 7 0 1 0 .01 0zM10 7a3 3 0 1 1-.01 0z" fill-rule="evenodd"/>', '<rect x="3" y="7.5" width="14" height="5"/>', '<path d="M10 2l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6L10 14.4 5 17.2l1.2-5.6L2 7.8l5.6-.6z"/>'];
    const rnd = IQ.seeded(api.seed);
    const done = t => t.every(x => !x.length || (x.length === CAP && x.every(v => v === x[0])));
    const topRun = A => { const c = A[A.length - 1]; let r = 1; while (r < A.length && A[A.length - 1 - r] === c) r++; return r; };
    const canPour = (t, a, b) => a !== b && t[a].length && t[b].length < CAP && (!t[b].length || t[b][t[b].length - 1] === t[a][t[a].length - 1]);
    function solvable(t0) { // DFS su aplankytų būsenų aibe
      const seen = new Set(); let nodes = 0;
      const key = t => t.map(x => x.join('')).sort().join('|');
      function dfs(t) {
        if (done(t)) return true;
        if (++nodes > 200000) return false;
        const k = key(t); if (seen.has(k)) return false; seen.add(k);
        const mv = [];
        for (let a = 0; a < t.length; a++) {
          if (!t[a].length) continue;
          const run = topRun(t[a]), pure = run === t[a].length; let emptyTried = false;
          for (let b = 0; b < t.length; b++) {
            if (!canPour(t, a, b)) continue;
            if (!t[b].length) { if (pure || emptyTried) continue; emptyTried = true; }
            const k2 = Math.min(run, CAP - t[b].length);
            mv.push([a, b, k2, (t[b].length ? 10 : 0) + (k2 === run ? 5 : 0)]);
          }
        }
        mv.sort((x, y) => y[3] - x[3]);
        for (const [a, b, k2] of mv) {
          const nt = t.map(x => x.slice());
          for (let i = 0; i < k2; i++) nt[b].push(nt[a].pop());
          if (dfs(nt)) return true;
          if (nodes > 200000) return false;
        }
        return false;
      }
      return dfs(t0);
    }
    let tubes;
    for (let tries = 0; tries < 3000; tries++) {
      const balls = [];
      for (let c = 0; c < n; c++) for (let k = 0; k < CAP; k++) balls.push(c);
      for (let i = balls.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [balls[i], balls[j]] = [balls[j], balls[i]]; }
      tubes = [];
      for (let i = 0; i < n; i++) tubes.push(balls.slice(i * CAP, i * CAP + CAP));
      for (let i = 0; i < e; i++) tubes.push([]);
      if (tubes.some(x => x.length && x.every(v => v === x[0]))) continue;
      if (solvable(tubes)) break;
    }
    const perRow = tubes.length <= 7 ? tubes.length : Math.ceil(tubes.length / 2);
    const sp = Math.max(24, Math.min(40, Math.floor((Math.min(innerWidth, 640) - 40) / perRow) - 26));
    const board = h('div', { class: 'sp-b', style: { maxWidth: perRow * (sp + 26) + 'px', paddingTop: Math.round(sp * 0.6 + 10) + 'px' } });
    board.style.setProperty('--sp', sp + 'px');
    const tEls = tubes.map((_, i) => h('button', { class: 'sp-t', 'aria-label': `Mėgintuvėlis ${i + 1}`, onclick: () => tap(i) }));
    board.append(...tEls);
    const undoBtn = h('button', { class: 'btn alt', onclick: undo }, 'Atšaukti');
    const msg = h('p', { class: 'info', style: { margin: 0 } }, '');
    root.append(board, h('div', { class: 'row' }, undoBtn), msg);
    let sel = -1, moves = 0, fin = false;
    const hist = [];
    const ball = c => h('div', { class: 'sp-ball', style: { background: COL[c] }, html: `<svg viewBox="0 0 20 20" fill="rgba(255,255,255,.85)">${SYM[c]}</svg>` });
    function anyMove() { for (let a = 0; a < tubes.length; a++) for (let b = 0; b < tubes.length; b++) if (canPour(tubes, a, b) && !(topRun(tubes[a]) === tubes[a].length && !tubes[b].length)) return true; return false; }
    function draw() {
      tEls.forEach((el, i) => {
        el.innerHTML = '';
        const A = tubes[i], run = A.length ? topRun(A) : 0;
        A.forEach((c, k) => { const b = ball(c); if (sel === i && k >= A.length - run) b.classList.add('up'); el.append(b); });
        el.classList.toggle('sel', sel === i);
        el.classList.toggle('ok', A.length === CAP && A.every(v => v === A[0]));
      });
      undoBtn.disabled = !hist.length || fin;
      api.status(`Ėjimai: ${moves} · Surūšiuota: ${tubes.filter(A => A.length === CAP && A.every(v => v === A[0])).length}/${n}`);
      msg.textContent = !fin && !anyMove() ? 'Naudingų ėjimų nebėra — atšauk kelis ėjimus.' : '';
    }
    function tap(i) {
      if (api.ended || fin) return;
      if (sel < 0) { if (tubes[i].length) sel = i; }
      else if (sel === i) sel = -1;
      else if (canPour(tubes, sel, i)) {
        const k = Math.min(topRun(tubes[sel]), CAP - tubes[i].length);
        for (let q = 0; q < k; q++) tubes[i].push(tubes[sel].pop());
        hist.push([sel, i, k]); moves++; sel = -1;
        if (done(tubes)) {
          fin = true; draw();
          return api.after(300, () => api.win(`Visos spalvos surūšiuotos per ${moves} ${moves % 10 === 1 && moves % 100 !== 11 ? 'ėjimą' : moves % 10 >= 2 && (moves % 100 < 10 || moves % 100 > 20) ? 'ėjimus' : 'ėjimų'}!`, moves));
        }
      } else { sel = tubes[i].length ? i : -1; }
      draw();
    }
    function undo() {
      if (api.ended || fin || !hist.length) return;
      const [a, b, k] = hist.pop();
      for (let q = 0; q < k; q++) tubes[a].push(tubes[b].pop());
      moves--; sel = -1; draw();
    }
    api.key(ev => {
      if (ev.target.closest && ev.target.closest('input,select,textarea')) return;
      if (/^[0-9]$/.test(ev.key)) { ev.preventDefault(); const i = ev.key === '0' ? 9 : +ev.key - 1; if (i < tubes.length) tap(i); }
      else if (ev.key === 'z' || ev.key === 'Z' || ev.key === 'Backspace') { ev.preventDefault(); undo(); }
      else if (ev.key === 'Escape') { sel = -1; draw(); }
    });
    draw();
  }
});
