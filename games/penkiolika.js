/* Penkiolika — slankiojanti dėlionė. */
IQ.register({
  id: 'penkiolika',
  name: 'Penkiolika',
  cat: 'logika',
  desc: 'Stumdyk plyteles, kol skaičiai išsirikiuos iš eilės.',
  skill: 'Planavimas',
  rules: `<p>Sudėliok plyteles didėjimo tvarka iš kairės į dešinę, iš viršaus į apačią; tuščias langelis turi likti apatiniame dešiniajame kampe.</p>
  <ul><li>Spustelėk plytelę toje pačioje eilutėje ar stulpelyje kaip tuščias langelis — ji (kartu su tarp jų esančiomis) nuslys.</li>
  <li>Rodyklės klavišais arba braukdamas pirštu stumi plytelę į tuščią vietą.</li></ul>
  <p>Kiekviena pajudinta plytelė — vienas ėjimas. Rezultatas — ėjimų skaičius (mažiau — geriau). Visos dėlionės išsprendžiamos. Lygiai: 1–2 lygiai — 3×3, 3–4 lygiai — 4×4, 5–6 lygiai — 5×5.</p>`,
  lowerBetter: true,
  unit: 'ėj.',
  icon: '<rect x="5" y="5" width="30" height="30" rx="4"/><rect x="9" y="9" width="9" height="9" rx="2" fill="currentColor"/><rect x="22" y="9" width="9" height="9" rx="2"/><rect x="9" y="22" width="9" height="9" rx="2"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('penkiolika', `.pk-b{position:relative;width:min(92vw,440px);aspect-ratio:1;background:var(--line);border-radius:14px;padding:4px;touch-action:none;user-select:none;-webkit-user-select:none}
      .pk-in{position:relative;width:100%;height:100%}
      .pk-t{position:absolute;left:0;top:0;padding:3px;transition:transform .12s ease-out;cursor:pointer}
      .pk-t span{display:grid;place-items:center;width:100%;height:100%;border-radius:10px;font-weight:800;background:var(--card);color:var(--ink);
        box-shadow:inset 0 -4px 0 color-mix(in srgb,var(--ink) 14%,transparent)}
      .pk-t.ok span{background:var(--brand2);color:var(--p2l)}`);
    // lygis: [dydis, maišymo būdas]: 'd' — tiksliai tiek optimalių ėjimų (BFS), 'w' — atsitiktinis ėjimų kelias, 'r' — visiškai atsitiktinė
    const [n, mode, a0, a1] = [[3, 'd', 8, 17], [3, 'd', 18, 27], [4, 'w', 26, 54], [4, 'r'], [5, 'w', 70, 160], [5, 'r']][api.level];
    const N = n * n, amt = mode === 'r' ? 0 : Math.round(a0 + (a1 - a0) * api.task / 9);
    const pl = m => 'ėjim' + (m % 10 === 1 && m % 100 !== 11 ? 'ą' : m % 10 >= 2 && (m % 100 < 10 || m % 100 > 20) ? 'us' : 'ų');
    const rnd = IQ.seeded(api.seed);
    const ri = k => Math.floor(rnd() * k);
    const goal = [...Array(N)].map((_, i) => (i + 1) % N);
    const nbrs = b => { const r = (b / n) | 0, c = b % n, o = []; if (r) o.push(b - n); if (r < n - 1) o.push(b + n); if (c) o.push(b - 1); if (c < n - 1) o.push(b + 1); return o; };
    function solvable(a) {
      const seen = new Uint8Array(N); let cycles = 0;
      for (let i = 0; i < N; i++) if (!seen[i]) { cycles++; for (let j = i; !seen[j]; j = (a[j] || N) - 1) seen[j] = 1; }
      const b = a.indexOf(0), dist = (n - 1 - ((b / n) | 0)) + (n - 1 - b % n);
      return (N - cycles) % 2 === dist % 2;
    }
    const solved = a => a.every((v, i) => v === goal[i]);
    let p, optimal = 0;
    if (mode === 'd') { // BFS nuo išspręstos padėties iki gylio amt, atsitiktinė padėtis tame gylyje
      const key = a => a.join('');
      const seen = new Set([key(goal)]);
      let layer = [goal];
      for (let d = 0; d < amt && layer.length; d++) {
        const next = [];
        for (const a of layer) {
          const b = a.indexOf(0);
          for (const q of nbrs(b)) { const x = a.slice(); x[b] = x[q]; x[q] = 0; const k = key(x); if (!seen.has(k)) { seen.add(k); next.push(x); } }
        }
        layer = next;
      }
      p = layer[ri(layer.length)]; optimal = amt;
    } else if (mode === 'w') { // atsitiktinis kelias be grįžimų atgal
      p = goal.slice();
      let b = N - 1, prev = -1;
      for (let k = 0; k < amt; k++) { const o = nbrs(b).filter(q => q !== prev); const q = o[ri(o.length)]; p[b] = p[q]; p[q] = 0; prev = b; b = q; }
      if (solved(p)) { p[0] = goal[1]; p[1] = goal[0]; p[2] = goal[3]; p[3] = goal[2]; }
    } else {
      do {
        p = [...Array(N).keys()];
        for (let i = N - 1; i > 0; i--) { const j = ri(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
        if (!solvable(p)) { const x = p.findIndex(v => v), y = p.findIndex((v, i) => v && i > x); [p[x], p[y]] = [p[y], p[x]]; }
      } while (solved(p) || p.filter((v, i) => v === goal[i]).length > n);
    }
    const inner = h('div', { class: 'pk-in' });
    const board = h('div', { class: 'pk-b' }, inner);
    const tiles = {};
    for (let v = 1; v < N; v++) {
      const t = h('div', { class: 'pk-t', style: { width: 100 / n + '%', height: 100 / n + '%', fontSize: `min(${33 / n}vw,${168 / n}px)` } }, h('span', null, v));
      t.dataset.v = v; tiles[v] = t; inner.append(t);
    }
    root.append(board, h('p', { class: 'note', style: { margin: 0 } }, (optimal ? `Ši dėlionė išsprendžiama per ${optimal} ${pl(optimal)}. ` : '') + 'Spausk plytelę, naudok rodykles arba braukyk.'));
    let moves = 0, t0 = 0, tEnd = 0, done = false;
    const secs = () => t0 ? Math.floor(((tEnd || Date.now()) - t0) / 1000) : 0;
    const stat = () => api.status(`Ėjimai: ${moves} · Laikas: ${secs()} s`);
    function draw() {
      p.forEach((v, i) => {
        if (!v) return;
        const t = tiles[v];
        t.style.transform = `translate(${(i % n) * 100}%,${((i / n) | 0) * 100}%)`;
        t.classList.toggle('ok', v === i + 1);
      });
      stat();
    }
    function slideTo(i) { // perkelti tuščią langelį į i, stumiant tarpines plyteles
      if (api.ended || done || i < 0 || i >= N) return;
      const b = p.indexOf(0), br = (b / n) | 0, bc = b % n, r = (i / n) | 0, c = i % n;
      if (i === b || (r !== br && c !== bc)) return;
      const step = r === br ? Math.sign(c - bc) : Math.sign(r - br) * n;
      for (let k = b; k !== i; k += step) { p[k] = p[k + step]; p[k + step] = 0; moves++; }
      if (!t0) { t0 = Date.now(); api.every(500, stat); }
      draw();
      if (solved(p)) {
        done = true; tEnd = Date.now(); stat();
        api.after(180, () => api.win(`Sudėliota per ${moves} ${pl(moves)} ir ${secs()} s.` + (optimal ? ` Minimumas — ${optimal}.` : ''), moves));
      }
    }
    function dir(dr, dc) { // dr,dc — kryptis, kuria juda plytelė
      const b = p.indexOf(0), r = ((b / n) | 0) - dr, c = b % n - dc;
      if (r >= 0 && r < n && c >= 0 && c < n) slideTo(r * n + c);
    }
    let sx = 0, sy = 0, down = false;
    board.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sy = e.clientY; });
    board.addEventListener('pointerup', e => {
      if (!down) return; down = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
        if (Math.abs(dx) > Math.abs(dy)) dir(0, Math.sign(dx)); else dir(Math.sign(dy), 0);
        return;
      }
      const t = e.target.closest('.pk-t');
      if (t) slideTo(p.indexOf(+t.dataset.v));
    });
    board.addEventListener('pointercancel', () => { down = false; });
    api.key(e => {
      const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      if (d) { e.preventDefault(); dir(d[0], d[1]); }
    });
    draw();
  }
});
