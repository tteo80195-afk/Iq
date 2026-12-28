/* Žirgo kelionė (Knight's tour). */
IQ.register({
  id: 'zirgas',
  name: 'Žirgo kelionė',
  cat: 'logika',
  desc: 'Apeik žirgu visus lentos langelius, kiekviename pabuvodamas tik kartą.',
  skill: 'Planavimas į priekį',
  rules: `<p>Žirgas juda kaip šachmatuose: raide „Г“ — du langelius viena kryptimi ir vieną statmenai. Spustelėk langelį, į kurį nori nušokti. Kiekviename langelyje galima pabuvoti tik vieną kartą. Tikslas — aplankyti visus lentos langelius.</p>
  <ul><li>Jei žirgas nebegali niekur šokti, o neaplankytų langelių dar liko — užduotis nepavyko.</li>
  <li>„Užuomina“ parodo saugų kitą ėjimą (sprendėjas ieško pilno apėjimo pagal Warnsdorffo taisyklę); užuominų skaičius ribotas.</li>
  <li>Patarimas (Warnsdorffo taisyklė): šok ten, iš kur toliau bus mažiausiai galimų ėjimų.</li></ul>
  <p>Lygiai: 1 lygis — 3×4, 2 lygis — 4×5, 3 lygis — 5×5, 4 lygis — 6×6, 5 lygis — 7×7, 6 lygis — 8×8. Nuo 5 lygio galimi ėjimai nebežymimi. Rezultatas — laikas.</p>`,
  lowerBetter: true,
  fmt: v => (v / 1000).toFixed(1) + ' s',
  icon: '<path d="M12 34h18M14 34c0-6 3-9 6-12l-6-2c-2 0-4-2-3-4l7-8c3-2 9 0 11 5s1 13 0 21"/><circle cx="20" cy="12" r="1.3" fill="currentColor"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('zirgas', `.zg-b{display:grid;gap:0;border-radius:10px;overflow:hidden;border:3px solid #7a5232;touch-action:manipulation;user-select:none}
      .zg-c{border:0;padding:0;aspect-ratio:1;display:grid;place-items:center;font-weight:700;position:relative;color:#3b2a1a}
      .zg-c.l{background:#f0d9b5}.zg-c.d{background:#b58863}
      .zg-c.v{color:rgba(40,25,10,.55)}.zg-c.v.l{background:#cfb48a}.zg-c.v.d{background:#8f6a4d}
      .zg-c.cur{background:#5b8def!important;color:#fff}
      .zg-c.mv::after{content:'';position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(29,62,199,.55)}
      .zg-c.hint{box-shadow:inset 0 0 0 4px #15925a}
      .zg-c .kn{font-size:1.5em;line-height:1}`);
    // lygis: [eilutės, stulpeliai, užuominos, rodyti galimus ėjimus]
    const [R, C, hints0, show] = [[3, 4, 3, 1], [4, 5, 3, 1], [5, 5, 2, 1], [6, 6, 2, 1], [7, 7, 1, 0], [8, 8, 1, 0]][api.level];
    let hints = Math.max(0, hints0 - (api.task >= 5 ? 1 : 0));
    const N = R * C, rnd = IQ.seeded(api.seed);
    const K = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
    const nb = [...Array(N)].map((_, i) => { const r = (i / C) | 0, c = i % C; return K.map(([a, b]) => [r + a, c + b]).filter(([y, x]) => y >= 0 && x >= 0 && y < R && x < C).map(([y, x]) => y * C + x); });
    const vis = new Uint8Array(N);
    const deg = i => nb[i].reduce((a, j) => a + !vis[j], 0);
    function complete(pos, left, budget) { // DFS su Warnsdorffo tvarka; grąžina kitą ėjimą, -1 (neįmanoma) arba -2 (neužteko laiko)
      let nodes = 0, first = -1;
      function dfs(p, l) {
        if (l === 0) return true;
        if (++nodes > budget) return false;
        const opts = nb[p].filter(j => !vis[j]).sort((a, b) => deg(a) - deg(b));
        for (const j of opts) {
          vis[j] = 1;
          const ok = dfs(j, l - 1);
          vis[j] = 0;
          if (ok) { if (p === pos) first = j; return true; }
          if (nodes > budget) return false;
        }
        return false;
      }
      const ok = dfs(pos, left);
      return ok ? (left ? first : pos) : nodes > budget ? -2 : -1;
    }
    // pradinis langelis: atsitiktinis, iš kurio apėjimas tikrai egzistuoja
    const order = [...Array(N).keys()];
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    let pos = order[0];
    for (const s of order) { vis[s] = 1; const r = complete(s, N - 1, 200000); vis[s] = 0; if (r >= 0) { pos = s; break; } }
    vis[pos] = 1;
    const num = new Int16Array(N); num[pos] = 1;
    let count = 1, t0 = 0, hintAt = -1;
    const S = Math.min(Math.floor(innerWidth * 0.92), 480);
    const board = h('div', { class: 'zg-b', style: { width: S + 'px', gridTemplateColumns: `repeat(${C},1fr)`, fontSize: Math.round(S / C * 0.34) + 'px' } });
    const cells = [...Array(N)].map((_, i) => h('button', { class: 'zg-c ' + ((((i / C) | 0) + i % C) % 2 ? 'd' : 'l'), 'aria-label': `Langelis ${String.fromCharCode(97 + i % C)}${R - ((i / C) | 0)}`, onclick: () => go(i) }));
    board.append(...cells);
    const hintBtn = h('button', { class: 'btn alt', onclick: hint });
    const msg = h('p', { class: 'info', style: { margin: 0 } }, 'Spustelėk langelį, į kurį šoks žirgas.');
    root.append(board, h('div', { class: 'row' }, hintBtn), msg);
    function draw() {
      cells.forEach((e, i) => {
        e.classList.toggle('v', !!vis[i] && i !== pos);
        e.classList.toggle('cur', i === pos);
        e.classList.toggle('mv', !!show && !vis[i] && nb[pos].includes(i));
        e.classList.toggle('hint', i === hintAt);
        e.innerHTML = i === pos ? '<span class="kn">♞</span>' : vis[i] ? String(num[i]) : '';
      });
      hintBtn.textContent = `Užuomina (${hints})`;
      hintBtn.disabled = hints <= 0 || api.ended;
      api.status(`Aplankyta: ${count}/${N}` + (t0 ? ` · Laikas: ${Math.floor((Date.now() - t0) / 1000)} s` : ''));
    }
    function go(i) {
      if (api.ended) return;
      if (vis[i] || !nb[pos].includes(i)) { if (!vis[i]) api.toast('Žirgas taip šokti negali'); return; }
      if (!t0) { t0 = Date.now(); api.every(1000, draw); }
      pos = i; vis[i] = 1; num[i] = ++count; hintAt = -1;
      draw();
      if (count === N) { const ms = Date.now() - t0; return api.after(200, () => api.win(`Aplankyti visi lentos langeliai (${N}) per ${(ms / 1000).toFixed(1)} s!`, ms)); }
      if (!nb[pos].some(j => !vis[j])) api.after(300, () => api.lose(`Žirgas įstrigo: aplankyta ${count} iš ${N} langelių.`));
    }
    function hint() {
      if (api.ended || hints <= 0) return;
      const r = complete(pos, N - count, 400000);
      if (r === -1) { msg.textContent = 'Iš šios padėties apeiti visų langelių nebeįmanoma — teks pradėti iš naujo.'; return; }
      hints--;
      hintAt = r >= 0 ? r : nb[pos].filter(j => !vis[j]).sort((a, b) => deg(a) - deg(b))[0];
      msg.textContent = 'Žaliai pažymėtas saugus kitas ėjimas.';
      draw();
    }
    draw();
  }
});
