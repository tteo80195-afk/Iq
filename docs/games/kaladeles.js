/* Kaladėlių pasjansas (Peg Solitaire). */
IQ.register({
  id: 'kaladeles',
  name: 'Kaladėlių pasjansas',
  cat: 'logika',
  desc: 'Šokinėk kaladėlėmis per kaimynes, kol liks tik viena.',
  skill: 'Planavimas į priekį',
  rules: `<p>Kaladėlė gali peršokti per gretimą kaladėlę į tuščią skylutę už jos (tiesia linija); peršoktoji nuimama. Tikslas — palikti lentoje tik vieną kaladėlę.</p>
  <ul><li>Spustelėk kaladėlę (arba ją tempk), tada spustelėk pažymėtą tuščią skylutę.</li>
  <li>Kryžiaus lentoje šokama tik horizontaliai ir vertikaliai, trikampėje — ir įstrižai (6 kryptys).</li>
  <li>„Atšaukti“ grąžina paskutinį ėjimą (aukštesniuose lygiuose atšaukimų skaičius ribotas).</li></ul>
  <p>Lygiai: 1–2 lygiai — nedidelės pozicijos kryžiaus lentoje; 3 lygis — trikampė lenta; 4 lygis — didelės pozicijos; 5 lygis — pilna 33 skylučių lenta; 6 lygis — paskutinė kaladėlė turi likti nurodytoje vietoje arba žaidžiama 37 skylučių prancūziška lenta. Visos užduotys patikrintos sprendėju — jos išsprendžiamos. Rezultatas — laikas.</p>`,
  lowerBetter: true,
  fmt: v => (v / 1000).toFixed(1) + ' s',
  icon: '<circle cx="20" cy="8" r="3.5" fill="currentColor"/><circle cx="8" cy="20" r="3.5" fill="currentColor"/><circle cx="20" cy="20" r="3.5"/><circle cx="32" cy="20" r="3.5" fill="currentColor"/><circle cx="20" cy="32" r="3.5" fill="currentColor"/><path d="M14 9c-4 2-6 5-6 7"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('kaladeles', `.kl-b{position:relative;touch-action:none;user-select:none;-webkit-user-select:none;background:color-mix(in srgb,var(--accent2) 18%,var(--card));border:1px solid var(--line);border-radius:20px;box-sizing:content-box;padding:10px}
      .kl-h{position:absolute;border:0;padding:0;border-radius:50%;background:transparent;display:grid;place-items:center}
      .kl-h::before{content:'';width:46%;height:46%;border-radius:50%;background:color-mix(in srgb,var(--ink) 22%,transparent);box-shadow:inset 0 2px 3px rgba(0,0,0,.35)}
      .kl-h.peg::before{width:76%;height:76%;background:radial-gradient(circle at 35% 30%,#ffd0a8,#e5682f 55%,#9c3a12);box-shadow:0 3px 5px rgba(0,0,0,.35)}
      .kl-h.mv::before{outline:3px solid var(--brand);outline-offset:2px}
      .kl-h.sel::before{background:radial-gradient(circle at 35% 30%,#d6e0ff,#4d6bff 55%,#1d3ec7)}
      .kl-h.tg::before{width:56%;height:56%;background:color-mix(in srgb,var(--good) 45%,transparent);box-shadow:0 0 0 3px var(--good)}
      .kl-h.goal{box-shadow:inset 0 0 0 3px var(--accent)}`);
    const rnd = IQ.seeded(api.seed);
    const ri = k => Math.floor(rnd() * k);
    const L = api.level, T = api.task;
    // lentos
    const cross = french => { const o = []; for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) { const corner = (r < 2 || r > 4) && (c < 2 || c > 4); if (!corner || (french && (r === 1 || r === 5) && (c === 1 || c === 5))) o.push([r, c]); } return o; };
    const tri = () => { const o = []; for (let r = 0; r < 5; r++) for (let c = 0; c <= r; c++) o.push([r, c]); return o; };
    const D4 = [[0, 1], [1, 0], [0, -1], [-1, 0]], D6 = D4.concat([[1, 1], [-1, -1]]);
    let kind = 'eng', mode, param, goal = -1;
    // lygis: IQ90 atv. generacija 4→8 kaladėlės; IQ100 9→14; IQ110 trikampis (įv. tuščia skylutė); IQ120 16→23; IQ135 pilna lenta; IQ150 baigti nurodytoje vietoje / prancūziška
    if (L === 0) { mode = 'rev'; param = 4 + Math.round(T * 4 / 9); }
    else if (L === 1) { mode = 'rev'; param = 9 + Math.round(T * 5 / 9); }
    else if (L === 2) { kind = 'tri'; mode = 'full'; }
    else if (L === 3) { mode = 'rev'; param = 16 + Math.round(T * 7 / 9); }
    else if (L === 4) { mode = 'full'; }
    else if (T < 5) { mode = 'full'; goal = 1; }
    else { kind = 'fr'; mode = 'full'; }
    const cells = kind === 'tri' ? tri() : cross(kind === 'fr');
    const dirs = kind === 'tri' ? D6 : D4;
    const id = {}; cells.forEach(([r, c], i) => id[r + ',' + c] = i);
    const at = (r, c) => id[r + ',' + c] ?? -1;
    const N = cells.length;
    const jumps = []; // [iš, per, į]
    cells.forEach(([r, c], i) => dirs.forEach(([dr, dc]) => { const o = at(r + dr, c + dc), t = at(r + 2 * dr, c + 2 * dc); if (o >= 0 && t >= 0) jumps.push([i, o, t]); }));
    const peg = new Uint8Array(N);
    const centre = at(3, 3);
    if (mode === 'rev') { // atvirkštiniai šuoliai nuo vienos kaladėlės centre — visada išsprendžiama
      let best = null;
      for (let tries = 0; tries < 40; tries++) {
        peg.fill(0); peg[centre] = 1;
        let cnt = 1;
        while (cnt < param) {
          const opts = jumps.filter(([f, o, t]) => peg[t] && !peg[o] && !peg[f]);
          if (!opts.length) break;
          const [f, o, t] = opts[ri(opts.length)];
          peg[t] = 0; peg[o] = 1; peg[f] = 1; cnt++;
        }
        if (cnt === param) { best = peg.slice(); break; }
      }
      if (best) peg.set(best);
    } else {
      peg.fill(1);
      let hole;
      if (kind === 'tri') { const order = [0, 4, 3, 12, 7, 1, 10, 6, 11, 14]; hole = order[T]; }
      else if (kind === 'fr') hole = at(...[[0, 2], [4, 0], [6, 4], [2, 6], [0, 4]][T - 5]); // vienintelė išsprendžiama tuščių skylučių klasė
      else if (L === 4) hole = at(...[[3, 3], [2, 3], [0, 3], [3, 4], [1, 3], [2, 2], [0, 2], [4, 5], [3, 1], [5, 2]][T]);
      else hole = at(...[[3, 3], [2, 3], [0, 2], [4, 4], [1, 3]][T]);
      peg[hole] = 0;
      if (goal > 0) goal = hole;
    }
    const pegCount = () => peg.reduce((a, b) => a + b, 0);
    const kp = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'kaladėlė' : n % 10 >= 2 && (n % 100 < 10 || n % 100 > 20) ? 'kaladėlės' : 'kaladėlių');
    const undoMax = L <= 2 ? Infinity : L === 3 ? 5 : 3;
    let undoLeft = undoMax, sel = -1, t0 = 0, hist = [];

    // atvaizdavimas
    const unit = kind === 'tri' ? 'min(17vw,72px)' : 'min(12vw,58px)';
    const pos = ([r, c]) => kind === 'tri' ? [c - r / 2 + 2, r * 0.88] : [c, r];
    const W = kind === 'tri' ? 5 : 7, H = kind === 'tri' ? 4 * 0.88 + 1 : 7;
    const board = h('div', { class: 'kl-b', style: { width: `calc(${unit}*${W})`, height: `calc(${unit}*${H})` } });
    const els = cells.map((rc, i) => {
      const [x, y] = pos(rc);
      const e = h('button', { class: 'kl-h', 'data-i': i, 'aria-label': `Skylutė ${rc[0] + 1}, ${rc[1] + 1}`,
        style: { left: `calc(10px + ${unit}*${x})`, top: `calc(10px + ${unit}*${y})`, width: unit, height: unit } });
      board.append(e); return e;
    });
    const undoBtn = h('button', { class: 'btn alt', onclick: undo }, 'Atšaukti');
    const giveBtn = h('button', { class: 'btn alt', style: { display: 'none' }, onclick: () => api.lose(`Pasidavei. Lentoje liko ${kp(pegCount())}.`) }, 'Pasiduoti');
    const msg = h('p', { class: 'info', style: { margin: 0 } }, goal >= 0 ? 'Paskutinė kaladėlė turi likti oranžiškai pažymėtoje skylutėje.' : 'Palik lentoje vieną kaladėlę.');
    root.append(board, h('div', { class: 'row' }, undoBtn, giveBtn), msg);

    const legal = i => jumps.filter(([f, o, t]) => f === i && peg[f] && peg[o] && !peg[t]);
    const anyMove = () => jumps.some(([f, o, t]) => peg[f] && peg[o] && !peg[t]);
    function draw() {
      const tg = sel >= 0 ? legal(sel).map(j => j[2]) : [];
      els.forEach((e, i) => {
        e.className = 'kl-h' + (peg[i] ? ' peg' : '') + (i === sel ? ' sel' : '') + (L <= 1 && sel < 0 && peg[i] && legal(i).length ? ' mv' : '') + (tg.includes(i) ? ' tg' : '') + (i === goal ? ' goal' : '');
      });
      undoBtn.disabled = !hist.length || undoLeft <= 0;
      undoBtn.textContent = 'Atšaukti' + (undoMax < Infinity ? ` (${undoLeft})` : '');
      api.status(`Kaladėlių: ${pegCount()} · Ėjimai: ${hist.length}`);
    }
    function jump(j) {
      if (!t0) { t0 = Date.now(); }
      const [f, o, t] = j;
      peg[f] = 0; peg[o] = 0; peg[t] = 1; hist.push(j); sel = -1;
      draw(); check();
    }
    function undo() {
      if (api.ended || !hist.length || undoLeft <= 0) return;
      const [f, o, t] = hist.pop(); peg[f] = 1; peg[o] = 1; peg[t] = 0; undoLeft--; sel = -1;
      giveBtn.style.display = 'none';
      msg.textContent = goal >= 0 ? 'Paskutinė kaladėlė turi likti oranžiškai pažymėtoje skylutėje.' : 'Palik lentoje vieną kaladėlę.';
      draw();
    }
    function check() {
      const n = pegCount();
      if (n === 1) {
        const ms = Date.now() - t0, last = peg.indexOf(1);
        if (goal >= 0 && last !== goal) {
          if (undoLeft > 0) { msg.textContent = 'Liko viena kaladėlė, bet ne pažymėtoje vietoje. Atšauk ėjimus arba pasiduok.'; giveBtn.style.display = ''; return; }
          return api.lose('Liko viena kaladėlė, bet ne pažymėtoje skylutėje.');
        }
        return api.win(`Liko viena kaladėlė${last === centre && goal < 0 && kind !== 'tri' ? ' — ir net pačiame centre!' : '!'} Laikas: ${(ms / 1000).toFixed(1)} s.`, ms);
      }
      if (!anyMove()) {
        if (undoLeft > 0 && hist.length) { msg.textContent = `Nebėra galimų ėjimų (liko ${n}). Atšauk ėjimą arba pasiduok.`; giveBtn.style.display = ''; }
        else api.lose(`Nebėra galimų ėjimų. Lentoje liko ${kp(n)}.`);
      }
    }
    function tap(i, fromDown) {
      if (api.ended || i < 0) return;
      if (sel >= 0) {
        const j = legal(sel).find(j => j[2] === i);
        if (j) return jump(j);
      }
      if (peg[i] && legal(i).length) { sel = (sel === i && !fromDown) ? -1 : i; }
      else if (!fromDown) sel = -1;
      draw();
    }
    const holeAt = (x, y) => { const e = document.elementFromPoint(x, y); const b = e && e.closest('.kl-h'); return b && board.contains(b) ? +b.dataset.i : -1; };
    let downI = -1, wasSel = -1;
    board.addEventListener('pointerdown', e => {
      downI = holeAt(e.clientX, e.clientY); wasSel = sel;
      if (downI >= 0 && peg[downI]) tap(downI, true);
    });
    board.addEventListener('pointerup', e => {
      const up = holeAt(e.clientX, e.clientY);
      if (downI < 0 || up < 0) { downI = -1; return; }
      if (up !== downI) tap(up, false); // tempimas
      else if (!peg[up]) tap(up, false);
      else if (wasSel === up) { sel = -1; draw(); }
      downI = -1;
    });
    board.addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('.kl-h'); if (b) tap(+b.dataset.i, false); } });
    api.key(e => { if ((e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') && !e.target.closest('input,select')) { e.preventDefault(); undo(); } });
    draw();
  }
});
