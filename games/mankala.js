/* Mankala (Kalah taisyklės) prieš kompiuterį: minimax su alfa-beta ir laipsnišku gilinimu. */
IQ.register({
  id: 'mankala',
  name: 'Mankala',
  cat: 'strategija',
  pvp: true,
  desc: 'Sėk sėklas per duobutes ir surink į savo sandėlį daugiau nei priešininkas.',
  skill: 'Skaičiavimas į priekį',
  rules: '<p>Tavo — apatinė 6 duobučių eilė ir sandėlis dešinėje, kompiuterio — viršutinė eilė ir sandėlis kairėje. Ėjimu paimi visas sėklas iš savo duobutės ir sėji po vieną į kitas duobutes prieš laikrodžio rodyklę (į dešinę apačioje, į kairę viršuje), įskaitant savo sandėlį, bet praleisdamas priešininko sandėlį.</p><ul><li>Jei paskutinė sėkla patenka į <b>tavo sandėlį</b> — eini dar kartą.</li><li>Jei paskutinė sėkla patenka į <b>tuščią tavo duobutę</b>, o priešingoje duobutėje yra sėklų — pasiimi jas abi į sandėlį.</li><li>Kai vieno žaidėjo duobutės ištuštėja, žaidimas baigiasi: likusios sėklos atitenka tos pusės savininkui. Laimi tas, kurio sandėlyje daugiau sėklų.</li></ul><p>Valdymas: spausk ant savo duobutės arba klavišus 1–6.</p><p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — Raudonasis (apatinė eilė, pradeda) ir Mėlynasis (viršutinė eilė) eina paeiliui tame pačiame įrenginyje; po 4 sėklas duobutėje, taisyklės tos pačios (ir papildomas ėjimas). Telefoną patogu padėti tarp žaidėjų. Kieno eilė, rodo juosta virš lentos ir paryškintos duobutės.</p>',
  unit: 'sėkl.',
  icon: '<rect x="3" y="11" width="34" height="18" rx="9"/><circle cx="13" cy="16" r="2.4"/><circle cx="20" cy="16" r="2.4"/><circle cx="27" cy="16" r="2.4"/><circle cx="13" cy="24" r="2.4" fill="currentColor"/><circle cx="20" cy="24" r="2.4" fill="currentColor"/><circle cx="27" cy="24" r="2.4" fill="currentColor"/>',
  start(root, api) {
    const { h } = IQ;
    // Lygiai IQ 90…150: sėklų duobutėje, didžiausias paieškos gylis, tyčinių klaidų tikimybė, ar kompiuteris pradeda.
    const L = api.level, T = api.task, pvp = !!api.pvp;
    const PN = { 1: { n: 'Raudonasis', g: 'Raudonojo', c: 'var(--p1)' }, 2: { n: 'Mėlynasis', g: 'Mėlynojo', c: 'var(--p2l)' } };
    const SEEDS = pvp ? 4 : [3, 4, 4, 4, 4, 4][L];
    const DEPTH = [1, 2, 4, 6, 10, 20][L];
    const ERR = [0.4, 0.25, 0.12, 0.05, 0, 0][L] * (1 - T * 0.05);
    const AI_FIRST = L === 5 && T % 2 === 1;
    const TIME = 650;
    IQ.css('mankala', `
      .mankala-b{--s:min(9.8vw,62px);display:grid;grid-template-columns:calc(var(--s)*1.05) repeat(6,var(--s)) calc(var(--s)*1.05);grid-template-rows:var(--s) var(--s);
        gap:clamp(3px,1vw,7px);padding:clamp(6px,2vw,12px);border-radius:calc(var(--s)*.6);background:color-mix(in srgb,var(--accent2) 30%,var(--card2));box-shadow:0 8px 22px rgba(10,20,60,.2);touch-action:manipulation;user-select:none}
      .mankala-p{position:relative;border:0;padding:0;border-radius:50%;background:var(--card);box-shadow:inset 0 3px 7px rgba(0,0,0,.22);display:grid;place-items:center;overflow:hidden}
      .mankala-st{grid-row:1/3;border-radius:calc(var(--s)*.5)}
      .mankala-st.s2{grid-column:1}.mankala-st.s1{grid-column:8}
      .mankala-p.top{grid-row:1;grid-column:var(--cw)}.mankala-p.mine{grid-row:2;grid-column:var(--cw)}
      @media(max-width:520px){
        .mankala-b{--s:min(13.5vw,62px);grid-template-columns:repeat(6,var(--s));grid-template-rows:calc(var(--s)*.75) var(--s) var(--s) calc(var(--s)*.75)}
        .mankala-st.s2{grid-column:1/7;grid-row:1}.mankala-st.s1{grid-column:1/7;grid-row:4}
        .mankala-p.top{grid-row:2;grid-column:var(--cn)}.mankala-p.mine{grid-row:3;grid-column:var(--cn)}
        .mankala-lab .w{display:none}}
      @media(min-width:521px){.mankala-lab .n{display:none}}
      .mankala-p.mine:not(:disabled){cursor:pointer;outline:2px solid var(--p1);outline-offset:-2px}
      .mankala-p.top:not(:disabled){cursor:pointer;outline:2px solid var(--p2l);outline-offset:-2px}
      .mankala-p:disabled{cursor:default;color:inherit;opacity:1}
      .mankala-p.hl{background:var(--brand2)}
      .mankala-p.cap{background:color-mix(in srgb,var(--good) 30%,var(--card))}
      .mankala-n{position:relative;z-index:1;font-weight:800;font-size:calc(var(--s)*.34)}
      .mankala-st .mankala-n{font-size:calc(var(--s)*.42)}
      .mankala-dots{position:absolute;inset:0}
      .mankala-dots i{position:absolute;left:50%;top:50%;width:calc(var(--s)*.12);height:calc(var(--s)*.12);margin:calc(var(--s)*-.06);border-radius:50%;background:var(--accent);
        transform:rotate(calc(var(--k) * 36deg)) translateY(calc(var(--s)*-.34))}
      .mankala-st .mankala-dots{display:none}
      .mankala-lab{display:flex;justify-content:space-between;width:min(96vw,560px);font-weight:600;color:var(--muted);font-size:14px}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);

    /* ---------- logika ---------- */
    // indeksai: 0..5 žaidėjo duobutės, 6 žaidėjo sandėlis, 7..12 kompiuterio duobutės, 13 kompiuterio sandėlis
    const STORE = { 1: 6, 2: 13 };
    const own = (p, i) => p === 1 ? i <= 5 : i >= 7 && i <= 12;
    const sideSum = (s, p) => { let t = 0; for (let k = 0; k < 6; k++) t += s[(p === 1 ? 0 : 7) + k]; return t; };
    function sow(s, pit, p) { // keičia s; grąžina {path, extra, cap, over}
      let n = s[pit], i = pit; s[pit] = 0;
      const path = [];
      while (n) { i = (i + 1) % 14; if (i === STORE[3 - p]) continue; s[i]++; n--; path.push(i); }
      let cap = -1;
      if (own(p, i) && s[i] === 1 && s[12 - i] > 0) { cap = 12 - i; s[STORE[p]] += s[cap] + 1; s[cap] = 0; s[i] = 0; }
      let over = false;
      if (!sideSum(s, 1) || !sideSum(s, 2)) {
        over = true;
        for (let k = 0; k < 6; k++) { s[6] += s[k]; s[k] = 0; s[13] += s[7 + k]; s[7 + k] = 0; }
      }
      return { path, extra: !over && i === STORE[p], cap, over, last: i };
    }
    const moves = (s, p) => { const o = []; for (let k = 0; k < 6; k++) { const i = (p === 1 ? 0 : 7) + k; if (s[i]) o.push(i); } return o; };
    let t0 = 0, abort = false, nodes = 0;
    function search(s, depth, alpha, beta, p) { // vertė kompiuterio (2) požiūriu – minimax
      if ((++nodes & 1023) === 0 && performance.now() - t0 > TIME) abort = true;
      if (abort) return 0;
      const ms = moves(s, p);
      if (!ms.length || depth === 0) return (s[13] - s[6]) * 10 + (sideSum(s, 2) - sideSum(s, 1));
      let best = p === 2 ? -Infinity : Infinity;
      for (const m of ms) {
        const c = s.slice(); const r = sow(c, m, p);
        const v = r.over ? (c[13] - c[6]) * 1000 : search(c, depth - 1, alpha, beta, r.extra ? p : 3 - p);
        if (p === 2) { if (v > best) best = v; if (v > alpha) alpha = v; }
        else { if (v < best) best = v; if (v < beta) beta = v; }
        if (alpha >= beta) break;
      }
      return best;
    }
    function aiMove() {
      T_.ai++;
      const ms = moves(S, 2);
      if (ms.length === 1) return ms[0];
      if (Math.random() < ERR) return IQ.pick(ms);
      t0 = performance.now(); abort = false;
      let bestM = ms[0];
      for (let d = 1; d <= DEPTH; d++) {
        let bv = -Infinity, bm = ms[0], cand = [];
        // ankstesnio gylio geriausias ėjimas pirmas
        const order = [bestM, ...ms.filter(m => m !== bestM)];
        for (const m of order) {
          const c = S.slice(); const r = sow(c, m, 2);
          const v = r.over ? (c[13] - c[6]) * 1000 : search(c, d - 1, -Infinity, Infinity, r.extra ? 2 : 1);
          if (abort) break;
          if (v > bv) { bv = v; bm = m; cand = [m]; } else if (v === bv) cand.push(m);
        }
        if (abort) break;
        bestM = d === 1 ? IQ.pick(cand) : bm;
        if (Math.abs(bv) >= 1000) break; // rezultatas jau aiškus
      }
      return bestM;
    }

    /* ---------- vaizdas ---------- */
    const S = new Array(14).fill(SEEDS); S[6] = 0; S[13] = 0;
    let busy = false, over = false, who = 1, nMoves = 0;
    const board = h('div', { class: 'mankala-b' });
    const pits = [];
    const mkPit = (i, cls, k) => {
      const b = h('button', { class: 'mankala-p ' + cls, disabled: true, onclick: () => human(i) },
        h('span', { class: 'mankala-dots' }), h('span', { class: 'mankala-n' }));
      if (k != null) { b.style.setProperty('--cw', k + 2); b.style.setProperty('--cn', k + 1); }
      b.setAttribute('aria-label', pvp ? (i === 6 ? 'Raudonojo sandėlis' : i === 13 ? 'Mėlynojo sandėlis' : (i < 6 ? 'Raudonojo duobutė ' + (i + 1) : 'Mėlynojo duobutė ' + (i - 6)))
        : i === 6 ? 'Tavo sandėlis' : i === 13 ? 'Kompiuterio sandėlis' : (i < 6 ? 'Tavo duobutė ' + (i + 1) : 'Kompiuterio duobutė'));
      pits[i] = b; board.append(b);
    };
    mkPit(13, 'mankala-st s2');
    for (let k = 0; k < 6; k++) mkPit(12 - k, 'top', k);
    for (let k = 0; k < 6; k++) mkPit(k, 'mine', k);
    mkPit(6, 'mankala-st s1');
    const msg = h('p', { class: 'info' }, pvp ? 'Pradeda Raudonasis — pasirink duobutę apatinėje eilėje.' : 'Tavo ėjimas — pasirink duobutę apatinėje eilėje.');
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    const [aS, aN, bN, bS] = pvp ? ['Mėlynojo sandėlis', 'Mėlynasis ◀', 'Raudonasis ▶', 'Raudonojo sandėlis'] : ['Kompiuterio sandėlis', 'Kompiuteris ◀', 'Tu ▶', 'Tavo sandėlis'];
    root.append(pvp ? turnBar : '', h('div', { class: 'mankala-lab' }, h('span', { class: 'w' }, '◀ ' + aS), h('span', { class: 'n' }, '▲ ' + aS), h('span', null, aN)),
      board, h('div', { class: 'mankala-lab' }, h('span', null, bN), h('span', { class: 'w' }, bS + ' ▶'), h('span', { class: 'n' }, bS + ' ▼')), msg);
    // testams
    const T_ = root._t = { ai: 0, n: () => nMoves, turn: () => who - 1, ready: () => !busy && !over && !api.ended, moves: () => moves(S, who).map(i => [pits[i]]) };

    function draw(s, hl, cap) {
      pits.forEach((b, i) => {
        const n = s[i];
        b.querySelector('.mankala-n').textContent = n;
        const dots = b.querySelector('.mankala-dots'), want = i === 6 || i === 13 ? 0 : Math.min(n, 10);
        while (dots.children.length < want) { const d = h('i'); d.style.setProperty('--k', dots.children.length); dots.append(d); }
        while (dots.children.length > want) dots.lastChild.remove();
        b.classList.toggle('hl', i === hl);
        b.classList.toggle('cap', cap != null && (i === cap));
        b.disabled = !(own(pvp ? who : 1, i) && n > 0 && !busy && !over);
      });
      if (pvp) {
        const w = over ? Math.sign(s[6] - s[13]) : 0, c = over ? (w > 0 ? 1 : w < 0 ? 2 : 0) : who;
        turnSw.style.background = c ? PN[c].c : 'var(--line)'; turnBar.style.borderColor = c ? PN[c].c : 'var(--line)';
        turnTx.textContent = over ? (c ? 'Laimėjo ' + PN[c].n : 'Lygiosios') : 'Eina: ' + PN[who].n;
        return api.status((over ? 'Žaidimas baigtas' : busy ? 'Sėjama…' : 'Eina ' + PN[who].n) + ` · sandėliai ${s[6]}:${s[13]}`);
      }
      api.status((over ? 'Žaidimas baigtas' : busy ? 'Sėjama…' : 'Tavo ėjimas') + ` · sandėliai ${s[6]}:${s[13]}`);
    }
    // animuotas sėjimas: po vieną sėklą
    function animate(pit, p, done) {
      const before = S.slice();
      const r = sow(S, pit, p);
      const disp = before.slice(); disp[pit] = 0;
      busy = true; draw(disp, pit);
      const step = Math.max(70, Math.min(170, 1400 / r.path.length));
      let k = 0;
      const next = () => {
        if (k < r.path.length) { disp[r.path[k]]++; draw(disp, r.path[k]); k++; api.after(step, next); return; }
        if (r.cap >= 0 || r.over) {
          if (r.cap >= 0) draw(disp, r.last, r.cap);
          api.after(r.cap >= 0 ? 450 : 200, () => { draw(S); done(r); });
        } else { draw(S, r.last); done(r); }
      };
      api.after(step, next);
    }
    function end() {
      over = true; busy = false; draw(S); msg.textContent = 'Žaidimas baigtas: likusios sėklos nukeliauja į sandėlius.';
      const me = S[6], ai = S[13];
      if (pvp) return api.after(500, () => api.end(me === ai ? `Lygiosios: po ${me} sėklų.` : 'Laimėjo ' + PN[me > ai ? 1 : 2].n + ` — ${Math.max(me, ai)} : ${Math.min(me, ai)} sėklų.`));
      api.after(500, () => me > ai ? api.win(`Surinkai ${me} sėklų prieš ${ai}!`, me)
        : me < ai ? api.lose(`Kompiuteris surinko ${ai} sėklų, tu — ${me}.`) : api.end(`Lygiosios: po ${me} sėklų.`));
    }
    function aiTurn() {
      if (pvp) return;
      msg.textContent = 'Kompiuteris galvoja…'; busy = true; draw(S);
      api.after(250, () => {
        const m = aiMove();
        animate(m, 2, r => {
          if (r.over) return end();
          if (r.extra) { msg.textContent = 'Kompiuteris eina dar kartą.'; return api.after(300, aiTurn); }
          busy = false;
          msg.textContent = r.cap >= 0 ? 'Kompiuteris paėmė tavo sėklas! Tavo ėjimas.' : 'Tavo ėjimas.';
          draw(S);
        });
      });
    }
    function human(i) {
      if (pvp) {
        if (busy || over || api.ended || !own(who, i) || !S[i]) return;
        const p = who; nMoves++;
        return animate(i, p, r => {
          busy = false;
          if (r.over) return end();
          if (r.extra) { msg.textContent = 'Paskutinė sėkla sandėlyje — ' + PN[p].n + ' eina dar kartą!'; return draw(S); }
          who = 3 - p;
          msg.textContent = (r.cap >= 0 ? PN[p].n + ' paėmė sėklas iš priešingos duobutės! ' : '') + 'Eina ' + PN[who].n + '.';
          draw(S);
        });
      }
      if (busy || over || api.ended || i > 5 || !S[i]) return;
      nMoves++;
      animate(i, 1, r => {
        if (r.over) return end();
        if (r.extra) { busy = false; msg.textContent = 'Paskutinė sėkla sandėlyje — eik dar kartą!'; return draw(S); }
        if (r.cap >= 0) api.toast('Paėmei sėklas iš priešingos duobutės!');
        aiTurn();
      });
    }
    api.key(e => { if (e.key >= '1' && e.key <= '6') human(pvp && who === 2 ? 13 - +e.key : +e.key - 1); });
    draw(S);
    if (AI_FIRST && !pvp) aiTurn();
  }
});
