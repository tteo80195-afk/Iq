/* Minų laukas — klasikinis „Minesweeper“. */
IQ.register({
  id: 'minos',
  name: 'Minų laukas',
  cat: 'logika',
  desc: 'Atverk visus saugius langelius ir neužlipk ant minos.',
  skill: 'Loginis samprotavimas',
  rules: `<p>Atverk visus langelius, kuriuose nėra minų. Skaičius rodo, kiek minų slepiasi aplinkiniuose 8 langeliuose. Pirmas paspaudimas visada saugus ir atveria plotą, o laukas sugeneruojamas taip, kad jį būtų galima išspręsti vien logika, be spėliojimo.</p>
  <ul><li><b>Atverti</b> — spustelėk langelį.</li>
  <li><b>Vėliavėlė</b> — dešinysis pelės klavišas, ilgas paspaudimas telefone arba įjunk mygtuką „Žymėti vėliavėles“ (tada ilgas paspaudimas atveria).</li>
  <li><b>Akordas</b> — spustelėk atvertą skaičių, kai aplink jį pažymėta tiek pat vėliavėlių: atsivers visi likę kaimynai.</li>
  <li>Klaviatūra: rodyklės — judėti, Enter — atverti, F — vėliavėlė.</li></ul>
  <p>Lygiai: 1 lygis — 8×8 (7–10 minų), 2 lygis — 9×9 (10–14), 3 lygis — 12×12 (20–28), 4 lygis — 16×16 (36–46), 5 lygis — 16×16 (46–56), 6 lygis — 30×16 (85–99); minų daugėja su kiekviena užduotimi. Rezultatas — sugaištas laikas (mažiau — geriau).</p>`,
  lowerBetter: true,
  fmt: v => (v / 1000).toFixed(1) + ' s',
  icon: '<circle cx="20" cy="21" r="9" fill="currentColor"/><path d="M20 6v6M20 30v6M5 21h6M29 21h6M9.5 10.5l4 4M26.5 27.5l4 4M30.5 10.5l-4 4M13.5 27.5l-4 4"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('minos', `.ms-wrap{max-width:100%;overflow:auto;padding:4px;-webkit-overflow-scrolling:touch}
      .ms-b{display:grid;gap:2px;background:var(--line);padding:3px;border-radius:10px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:manipulation;width:max-content}
      .ms-c{width:var(--ms);height:var(--ms);border:0;padding:0;border-radius:4px;display:grid;place-items:center;font-weight:700;font-size:calc(var(--ms)*.56);line-height:1;
        background:linear-gradient(145deg,color-mix(in srgb,var(--brand) 22%,var(--card2)),color-mix(in srgb,var(--brand) 38%,var(--card2)));color:var(--ink)}
      .ms-c svg{width:70%;height:70%}
      .ms-c.ms-o{background:var(--card);cursor:default}
      .ms-c.ms-boom{background:var(--bad)}
      .ms-c.ms-x{background:color-mix(in srgb,var(--bad) 30%,var(--card))}
      .ms-n1{color:var(--p2l)}.ms-n2{color:var(--good)}.ms-n3{color:var(--bad)}.ms-n4{color:light-dark(#5b21b6,#c4a8ff)}
      .ms-n5{color:light-dark(#9a3412,#ffad7a)}.ms-n6{color:light-dark(#0f766e,#5eead4)}.ms-n7{color:var(--ink)}.ms-n8{color:var(--muted)}
      .ms-mode[aria-pressed="true"]{background:var(--accent);color:#fff}`);
    const FLAG = '<svg viewBox="0 0 20 20"><path d="M6 17V3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7 3l9 3.5L7 10z" fill="var(--accent)"/></svg>';
    const MINE = '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="5" fill="currentColor"/><path d="M10 2v16M2 10h16M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    // lygis: [eilutės, stulpeliai, minų min, minų max] — minų skaičius auga su užduotimi
    const T = [[8, 8, 7, 10], [9, 9, 10, 14], [12, 12, 20, 28], [16, 16, 36, 46], [16, 16, 46, 56], [16, 30, 85, 99]][api.level];
    const avail = Math.min(innerWidth, 1240) - 44;
    let [R, C] = T;
    const M = T[2] + Math.round((T[3] - T[2]) * api.task / 9);
    if (C === 30 && avail < 30 * 28) { R = 30; C = 16; }
    const S = Math.max(26, Math.min(C <= 9 ? 46 : 36, Math.floor(avail / C) - 2));
    const N = R * C;
    const mine = new Uint8Array(N), open = new Uint8Array(N), flag = new Uint8Array(N), cnt = new Uint8Array(N);
    let placed = false, t0 = 0, opened = 0, flags = 0, flagMode = false, tEnd = 0;
    const fmt = ms => (ms / 1000).toFixed(1) + ' s';

    const board = h('div', { class: 'ms-b', style: { gridTemplateColumns: `repeat(${C},var(--ms))` } });
    board.style.setProperty('--ms', S + 'px');
    const cells = [];
    for (let i = 0; i < N; i++) {
      const b = h('button', { class: 'ms-c', 'data-i': i, 'aria-label': `Langelis ${Math.floor(i / C) + 1}, ${i % C + 1}` });
      cells.push(b); board.append(b);
    }
    const modeBtn = h('button', { class: 'btn alt ms-mode', 'aria-pressed': 'false', onclick: () => {
      flagMode = !flagMode; modeBtn.setAttribute('aria-pressed', flagMode); modeBtn.textContent = flagMode ? 'Žymėjimas: ĮJUNGTAS' : 'Žymėti vėliavėles';
    } }, 'Žymėti vėliavėles');
    root.append(h('div', { class: 'row' }, modeBtn), h('div', { class: 'ms-wrap' }, board),
      h('p', { class: 'note', style: { textAlign: 'center', margin: 0, padding: '0 8px' } }, 'Ilgas paspaudimas arba dešinysis klavišas — vėliavėlė.'));

    function nb(i) {
      const r = (i / C) | 0, c = i % C, out = [];
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < R && cc >= 0 && cc < C) out.push(rr * C + cc);
      }
      return out;
    }
    function stat() {
      const t = placed ? ((tEnd || Date.now()) - t0) : 0;
      api.status(`Liko minų: ${M - flags} · Laikas: ${Math.floor(t / 1000)} s`);
    }
    const NB = [...Array(N)].map((_, i) => nb(i));
    function logicSolvable(safe) { // paprastas sprendėjas: vienos taisyklės + poaibių taisyklė
      const op = new Uint8Array(N), mk = new Uint8Array(N); let o = 0;
      const rev = i => { const st = [i]; while (st.length) { const j = st.pop(); if (op[j]) continue; op[j] = 1; o++; if (!cnt[j]) for (const k of NB[j]) if (!op[k]) st.push(k); } };
      rev(safe);
      let prog = true;
      while (prog && o < N - M) {
        prog = false;
        const cons = new Map();
        for (let i = 0; i < N; i++) {
          if (!op[i] || !cnt[i]) continue;
          const U = []; let m = cnt[i];
          for (const j of NB[i]) { if (mk[j]) m--; else if (!op[j]) U.push(j); }
          if (!U.length) continue;
          if (m === 0) { U.forEach(rev); prog = true; }
          else if (m === U.length) { U.forEach(j => mk[j] = 1); prog = true; }
          else cons.set(i, { U, m });
        }
        if (prog) continue;
        outer: for (const [i, A] of cons) {
          const r = (i / C) | 0, c = i % C;
          for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
            const rr = r + dr, cc = c + dc;
            if ((!dr && !dc) || rr < 0 || rr >= R || cc < 0 || cc >= C) continue;
            const B = cons.get(rr * C + cc);
            if (!B || !A.U.every(x => B.U.includes(x))) continue;
            const D = B.U.filter(x => !A.U.includes(x)), dm = B.m - A.m;
            if (!D.length) continue;
            if (dm === 0) { D.forEach(rev); prog = true; break outer; }
            if (dm === D.length) { D.forEach(j => mk[j] = 1); prog = true; break outer; }
          }
        }
      }
      return o === N - M;
    }
    function place(safe) {
      const ban = new Set([safe, ...NB[safe]]);
      const cand = [];
      for (let i = 0; i < N; i++) if (!ban.has(i)) cand.push(i);
      const tEnd0 = Date.now() + 1200;
      do {
        IQ.shuffle(cand); mine.fill(0);
        for (let k = 0; k < M; k++) mine[cand[k]] = 1;
        for (let i = 0; i < N; i++) cnt[i] = NB[i].reduce((a, j) => a + mine[j], 0);
      } while (!logicSolvable(safe) && Date.now() < tEnd0);
      placed = true; t0 = Date.now();
      api.every(250, stat);
    }
    function paint(i) {
      const e = cells[i];
      e.className = 'ms-c'; e.innerHTML = '';
      if (open[i]) {
        e.classList.add('ms-o');
        if (mine[i]) e.innerHTML = MINE;
        else if (cnt[i]) { e.textContent = cnt[i]; e.classList.add('ms-n' + cnt[i]); }
      } else if (flag[i]) e.innerHTML = FLAG;
    }
    function reveal(i) {
      if (open[i] || flag[i]) return;
      if (mine[i]) return boom(i);
      const st = [i];
      while (st.length) {
        const j = st.pop();
        if (open[j] || flag[j]) continue;
        open[j] = 1; opened++; paint(j);
        if (cnt[j] === 0) for (const k of nb(j)) if (!open[k] && !flag[k]) st.push(k);
      }
    }
    function chord(i) {
      if (!open[i] || !cnt[i]) return;
      const ns = nb(i);
      if (ns.reduce((a, j) => a + flag[j], 0) !== cnt[i]) return;
      for (const j of ns) if (!open[j] && !flag[j]) { reveal(j); if (api.ended) return; }
    }
    function boom(i) {
      tEnd = Date.now();
      for (let j = 0; j < N; j++) {
        if (mine[j] && !flag[j]) { open[j] = 1; paint(j); }
        else if (flag[j] && !mine[j]) cells[j].classList.add('ms-x');
      }
      cells[i].classList.add('ms-boom');
      stat();
      api.lose('Užlipai ant minos! Atverta ' + opened + ' iš ' + (N - M) + ' saugių langelių.');
    }
    function check() {
      if (api.ended || opened !== N - M) return;
      tEnd = Date.now();
      const ms = tEnd - t0;
      for (let i = 0; i < N; i++) if (mine[i] && !flag[i]) { flag[i] = 1; paint(i); }
      flags = M; stat();
      api.win('Visos minos rastos per ' + fmt(ms) + '.', ms);
    }
    function act(i, asFlag) {
      if (api.ended || i < 0) return;
      if (asFlag) {
        if (open[i]) chord(i);
        else { flag[i] ^= 1; flags += flag[i] ? 1 : -1; paint(i); stat(); }
      } else {
        if (flag[i]) return;
        if (!placed) place(i);
        if (open[i]) chord(i); else reveal(i);
      }
      check();
    }

    const idx = e => { const b = e.target.closest('.ms-c'); return b ? +b.dataset.i : -1; };
    let lpT = null, lpFired = false, ptype = 'mouse', sx = 0, sy = 0;
    const clearLP = () => { if (lpT) { clearTimeout(lpT); lpT = null; } };
    board.addEventListener('pointerdown', e => {
      ptype = e.pointerType; lpFired = false; clearLP();
      const i = idx(e);
      if (i < 0 || e.pointerType === 'mouse') return;
      sx = e.clientX; sy = e.clientY;
      lpT = api.after(430, () => { lpT = null; lpFired = true; act(i, !flagMode); if (navigator.vibrate) navigator.vibrate(25); });
    });
    board.addEventListener('pointermove', e => { if (lpT && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clearLP(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => board.addEventListener(t, clearLP));
    board.addEventListener('click', e => { if (lpFired) { lpFired = false; return; } act(idx(e), flagMode); });
    board.addEventListener('contextmenu', e => { e.preventDefault(); if (ptype === 'mouse') act(idx(e), true); });
    api.key(e => {
      const a = document.activeElement;
      if (!a || !a.classList || !a.classList.contains('ms-c')) return;
      const i = +a.dataset.i, r = (i / C) | 0, c = i % C;
      const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      if (mv) {
        e.preventDefault();
        const rr = Math.max(0, Math.min(R - 1, r + mv[0])), cc = Math.max(0, Math.min(C - 1, c + mv[1]));
        cells[rr * C + cc].focus();
      } else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); act(i, true); }
    });
    stat();
  }
});
