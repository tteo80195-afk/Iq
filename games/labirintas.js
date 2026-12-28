/* Labirintas — sugeneruotas tobulas labirintas (rekursinis grįžimas). */
IQ.register({
  id: 'labirintas',
  name: 'Labirintas',
  cat: 'erdve',
  desc: 'Rask kelią iš kairiojo viršutinio kampo į išėjimą.',
  skill: 'Erdvinė orientacija',
  rules: `<p>Nuvesk mėlyną taškelį iki žalio išėjimo apatiniame dešiniajame kampe. Labirintas „tobulas“: tarp bet kurių dviejų vietų yra lygiai vienas kelias.</p>
  <ul><li>Rodyklės arba WASD — vienas žingsnis (laikant — juda toliau).</li>
  <li>Ekrano mygtukai — žingsnis (laikant — kartojama).</li>
  <li>Braukimas pirštu — bėgimas koridoriumi iki artimiausios sankryžos.</li></ul>
  <p>Lygiai: 1 lygis — 8×8, 2 lygis — 12×12, 3 lygis — 16×16, 4 lygis — 20×20 (nuo 3 lygio yra laiko riba), 5 ir 6 lygiai — dideli labirintai rūke: matai tik artimiausius langelius (aplankytos vietos įsimenamos). Rezultatas — laikas.</p>`,
  lowerBetter: true,
  fmt: v => (v / 1000).toFixed(1) + ' s',
  icon: '<path d="M5 5h30v30H5zM5 13h14M27 5v16M13 13v14M21 21h14M5 27h16M27 27v8"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('labirintas', `.lb-c{touch-action:none;border-radius:12px;background:var(--card);border:1px solid var(--line);display:block}
      .lb-pad{display:grid;grid-template-columns:repeat(3,56px);gap:6px}
      .lb-pad .btn{padding:0;height:50px;font-size:20px;touch-action:none}`);
    // lygis: [dydis, rūko spindulys (0 — be rūko), laiko riba: sek. optimalaus kelio langeliui; rūke — sek. kiekvienam labirinto langeliui (0 — be ribos)]
    const [base, fog, spc] = [[8, 0, 0], [12, 0, 0], [16, 0, 1.0], [20, 0, 0.75], [20, 3, 0.55], [24, 2, 0.45]][api.level];
    const n = base + Math.floor(api.task / 3);
    const rnd = Math.random; // kiekvienas bandymas — naujas labirintas
    const N = n * n, open = new Uint8Array(N); // bitai: 1 — šiaurė, 2 — rytai, 4 — pietūs, 8 — vakarai
    const D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
    { // iteracinis rekursinis grįžimas
      const seen = new Uint8Array(N), st = [0]; seen[0] = 1;
      while (st.length) {
        const c = st[st.length - 1], x = c % n, y = (c / n) | 0;
        const opts = D.filter(([dx, dy]) => { const xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < n && yy < n && !seen[yy * n + xx]; });
        if (!opts.length) { st.pop(); continue; }
        const [dx, dy, b, ob] = opts[Math.floor(rnd() * opts.length)];
        const k = (y + dy) * n + x + dx;
        open[c] |= b; open[k] |= ob; seen[k] = 1; st.push(k);
      }
    }
    const goal = N - 1;
    const dist = new Int32Array(N).fill(-1); { const q = [0]; dist[0] = 0; while (q.length) { const c = q.shift(); D.forEach(([dx, dy, b]) => { if (open[c] & b) { const k = c + dy * n + dx; if (dist[k] < 0) { dist[k] = dist[c] + 1; q.push(k); } } }); } }
    const pathLen = dist[goal];
    const limit = !spc ? 0 : fog ? Math.round(N * spc + 30) : Math.round(pathLen * spc + 15);
    const px = Math.min(Math.floor(innerWidth * 0.92), 560), cs = px / n, dpr = window.devicePixelRatio || 1;
    const cv = h('canvas', { class: 'lb-c', width: Math.round(px * dpr), height: Math.round(px * dpr), style: { width: px + 'px', height: px + 'px' }, 'aria-label': 'Labirintas' });
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const col = v => { const e = h('span', { style: { color: `var(${v})`, display: 'none' } }); root.append(e); const c = getComputedStyle(e).color; e.remove(); return c; };
    const C = { ink: col('--ink'), brand: col('--brand'), p2l: col('--p2l'), good: col('--good'), card2: col('--card2'), fog: col('--line'), accent: col('--accent2') };
    let pos = 0, t0 = 0, tEnd = 0, steps = 0, fin = false;
    const seenC = new Uint8Array(N), trail = new Uint8Array(N);
    trail[0] = 1;
    const reveal = () => { if (!fog) return; const x0 = pos % n, y0 = (pos / n) | 0; for (let y = Math.max(0, y0 - fog); y <= Math.min(n - 1, y0 + fog); y++) for (let x = Math.max(0, x0 - fog); x <= Math.min(n - 1, x0 + fog); x++) if ((x - x0) ** 2 + (y - y0) ** 2 <= fog * fog + 1) seenC[y * n + x] = 1; };
    function draw() {
      ctx.clearRect(0, 0, px, px);
      ctx.fillStyle = C.p2l; ctx.globalAlpha = 0.16;
      for (let c = 0; c < N; c++) if (trail[c]) ctx.fillRect((c % n) * cs, ((c / n) | 0) * cs, cs, cs);
      ctx.globalAlpha = 1;
      const gx = (goal % n) * cs, gy = ((goal / n) | 0) * cs;
      ctx.fillStyle = C.good; ctx.fillRect(gx + cs * 0.15, gy + cs * 0.15, cs * 0.7, cs * 0.7);
      ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1.5, cs / 7); ctx.lineCap = 'round';
      ctx.beginPath();
      for (let c = 0; c < N; c++) {
        if (fog && !seenC[c]) continue;
        const x = (c % n) * cs, y = ((c / n) | 0) * cs;
        if (!(open[c] & 1)) { ctx.moveTo(x, y); ctx.lineTo(x + cs, y); }
        if (!(open[c] & 8)) { ctx.moveTo(x, y); ctx.lineTo(x, y + cs); }
        if (c % n === n - 1 && !(open[c] & 2)) { ctx.moveTo(x + cs, y); ctx.lineTo(x + cs, y + cs); }
        if (c >= N - n && !(open[c] & 4)) { ctx.moveTo(x, y + cs); ctx.lineTo(x + cs, y + cs); }
      }
      ctx.stroke();
      if (fog) {
        ctx.fillStyle = C.fog;
        for (let c = 0; c < N; c++) if (!seenC[c] && c !== goal) ctx.fillRect((c % n) * cs - 0.5, ((c / n) | 0) * cs - 0.5, cs + 1, cs + 1);
      }
      const x = (pos % n + 0.5) * cs, y = (((pos / n) | 0) + 0.5) * cs;
      ctx.fillStyle = C.p2l; ctx.beginPath(); ctx.arc(x, y, cs * 0.32, 0, Math.PI * 2); ctx.fill();
    }
    const secs = () => t0 ? ((tEnd || Date.now()) - t0) / 1000 : 0;
    const stat = () => api.status(`Laikas: ${Math.floor(secs())} s${limit ? ' / ' + limit + ' s' : ''} · Žingsniai: ${steps}`);
    function move(d, quiet) {
      if (api.ended || fin) return false;
      const [dx, dy, b] = D[d];
      if (!(open[pos] & b)) return false;
      if (!t0) { t0 = Date.now(); api.every(250, tick); }
      pos += dy * n + dx; steps++; trail[pos] = 1; reveal();
      if (!quiet) { draw(); stat(); }
      if (pos === goal) {
        fin = true; tEnd = Date.now(); draw(); stat();
        const ms = tEnd - t0;
        api.after(150, () => api.win(`Išėjimas rastas per ${(ms / 1000).toFixed(1)} s (${steps} žingsn., trumpiausias kelias — ${pathLen}).`, ms));
      }
      return true;
    }
    function tick() {
      stat();
      if (limit && !fin && secs() > limit) { fin = true; tEnd = t0 + limit * 1000; stat(); api.lose(`Laikas baigėsi (${limit} s). Iki išėjimo dar liko ${distTo()} žingsn.`); }
    }
    function distTo() { const dd = new Int32Array(N).fill(-1), q = [pos]; dd[pos] = 0; while (q.length) { const c = q.shift(); if (c === goal) return dd[c]; D.forEach(([dx, dy, b]) => { if (open[c] & b) { const k = c + dy * n + dx; if (dd[k] < 0) { dd[k] = dd[c] + 1; q.push(k); } } }); } return 0; }
    function run(d) { // bėgti koridoriumi iki sankryžos
      let prev = d, guard = 0;
      if (!move(d, true)) return;
      while (guard++ < N && !fin) {
        const exits = [0, 1, 2, 3].filter(k => (open[pos] & D[k][2]) && k !== (prev + 2) % 4);
        if (exits.length !== 1) break;
        prev = exits[0]; move(prev, true);
      }
      draw(); stat();
    }
    const dirOf = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3, W: 0, D: 1, S: 2, A: 3 };
    api.key(e => {
      if (e.target.closest && e.target.closest('input,select,textarea')) return;
      const d = dirOf[e.key];
      if (d != null) { e.preventDefault(); move(d); }
    });
    let sx = 0, sy = 0, down = false;
    cv.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sy = e.clientY; e.preventDefault(); });
    cv.addEventListener('pointerup', e => {
      if (!down) return; down = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      run(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    });
    cv.addEventListener('pointercancel', () => { down = false; });
    let rep = null;
    const stopRep = () => { if (rep) { clearInterval(rep); rep = null; } };
    const btn = (lab, d, txt) => {
      const b = h('button', { class: 'btn alt', 'aria-label': lab }, txt);
      b.addEventListener('pointerdown', e => { e.preventDefault(); stopRep(); move(d); rep = api.every(120, () => move(d)); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, stopRep));
      b.addEventListener('click', e => { if (e.detail === 0) move(d); });
      return b;
    };
    const pad = h('div', { class: 'lb-pad' }, h('span'), btn('Aukštyn', 0, '↑'), h('span'), btn('Kairėn', 3, '←'), btn('Žemyn', 2, '↓'), btn('Dešinėn', 1, '→'));
    root.append(cv, pad, h('p', { class: 'note', style: { margin: 0, textAlign: 'center' } },
      `Labirintas ${n}×${n}` + (fog ? ' · rūkas' : '') + (limit ? ` · laiko riba ${limit} s` : ' · be laiko ribos') + ' · braukite pirštu — bėgsite koridoriumi.'));
    reveal(); draw(); stat();
    return stopRep;
  }
});
