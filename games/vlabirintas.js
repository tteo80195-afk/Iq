/* Pelytės kelias — vaikų labirintas: nuvesk pelytę iki sūrio (10 m. — pirma paimk raktą).
   Labirintas generuojamas rekursiniu grįžimu (tobulas labirintas), jaunesniems papildomai išgriaunamos kelios sienos. */
(function () {
  // amžius 5..10 → [dydis užd. 0–4, dydis užd. 5–9, aklaviečių atvėrimo tikimybė, energijos koeficientas (0 — be ribos), raktas]
  const P = [
    [4, 5, 0.6, 0, false],
    [5, 6, 0.35, 0, false],
    [6, 7, 0.2, 0, false],
    [8, 9, 0, 2.0, false],
    [10, 11, 0, 1.8, false],
    [12, 12, 0, 1.9, true]];
  const D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dy, bitas, priešingas bitas
  function bfs(open, n, s) {
    const N = n * n, d = new Int32Array(N).fill(-1), q = [s]; d[s] = 0;
    for (let qi = 0; qi < q.length; qi++) {
      const c = q[qi];
      for (const [dx, dy, b] of D) if (open[c] & b) { const k = c + dy * n + dx; if (d[k] < 0) { d[k] = d[c] + 1; q.push(k); } }
    }
    return d;
  }
  function gen(L, T, rnd) {
    rnd = rnd || Math.random;
    const [n1, n2, braid, ef, hasKey] = P[L];
    const n = T < 5 ? n1 : n2, N = n * n, open = new Uint8Array(N);
    const seen = new Uint8Array(N), st = [0]; seen[0] = 1;
    while (st.length) {
      const c = st[st.length - 1], x = c % n, y = (c / n) | 0;
      const opts = D.filter(([dx, dy]) => { const xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < n && yy < n && !seen[yy * n + xx]; });
      if (!opts.length) { st.pop(); continue; }
      const [dx, dy, b, ob] = opts[Math.floor(rnd() * opts.length)];
      const k = (y + dy) * n + x + dx;
      open[c] |= b; open[k] |= ob; seen[k] = 1; st.push(k);
    }
    // jaunesniems — atveriame dalį aklaviečių (atsiranda keli keliai)
    if (braid) for (let c = 0; c < N; c++) {
      const deg = D.filter(d => open[c] & d[2]).length;
      if (deg !== 1 || rnd() >= braid) continue;
      const x = c % n, y = (c / n) | 0;
      const cand = D.filter(([dx, dy, b]) => !(open[c] & b) && x + dx >= 0 && y + dy >= 0 && x + dx < n && y + dy < n);
      if (!cand.length) continue;
      const [dx, dy, b, ob] = cand[Math.floor(rnd() * cand.length)];
      open[c] |= b; open[c + dy * n + dx] |= ob;
    }
    const start = 0, ds = bfs(open, n, start);
    let goal = N - 1;
    if (L >= 3) { let m = -1; for (let c = 0; c < N; c++) if (ds[c] > m && c !== start) { m = ds[c]; goal = c; } }
    let key = -1, opt = ds[goal];
    if (hasKey) {
      // raktas — šalia pagrindinio kelio esančioje šakoje; kuo vėlesnė užduotis, tuo didesnis lankstas
      const dg = bfs(open, n, goal), cand = [];
      for (let c = 0; c < N; c++) { const det = ds[c] + dg[c] - ds[goal]; if (c !== goal && c !== start && det >= 4) cand.push([det, c]); }
      cand.sort((a, b) => a[0] - b[0]);
      if (cand.length) {
        const fr = 0.35 + 0.45 * T / 9, i = Math.min(cand.length - 1, Math.floor(cand.length * (fr + rnd() * 0.15)));
        key = cand[i][1]; opt = ds[key] + dg[key];
      }
    }
    const budget = ef ? Math.ceil(opt * ef) + 6 : 0;
    return { n, open, start, goal, key, opt, budget };
  }

  const O = '#3d2b1f';
  const MOUSE = `<g stroke="${O}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M18 66C6 70 6 84 18 86" fill="none" stroke="#ec7fa6" stroke-width="3.2"/>
    <ellipse cx="46" cy="62" rx="30" ry="20" fill="#9ea7b3"/>
    <circle cx="64" cy="36" r="11" fill="#f7a8c4"/>
    <path d="M58 46C70 36 90 50 92 60C84 66 64 70 58 62Z" fill="#9ea7b3"/>
    <circle cx="92" cy="60" r="4" fill="#ec4f86"/>
    <circle cx="76" cy="52" r="3.6" fill="${O}" stroke="none"/>
    <path d="M86 66L98 70M86 64L98 60" fill="none" stroke-width="1.6"/></g>`;
  const CHEESE = `<g stroke="${O}" stroke-width="2.4" stroke-linejoin="round"><path d="M10 72L86 72L86 40L10 58Z" fill="#ffca28"/><path d="M10 58L86 40L66 26Z" fill="#ffe082"/>
    <circle cx="34" cy="62" r="5" fill="#f9a825"/><circle cx="64" cy="56" r="7" fill="#f9a825"/><circle cx="76" cy="66" r="3" fill="#f9a825"/></g>`;
  const KEY = `<g stroke="${O}" stroke-width="2.4" stroke-linejoin="round"><circle cx="30" cy="50" r="17" fill="#ffd54f"/><circle cx="30" cy="50" r="6" fill="var(--card)"/>
    <path d="M46 45H90V55H82V66H72V55H62V64H52V55H46Z" fill="#ffd54f"/></g>`;
  const LOCK = `<g stroke="${O}" stroke-width="2.6"><path d="M38 52V40a12 12 0 0 1 24 0V52" fill="none" stroke-width="5"/><rect x="30" y="50" width="40" height="32" rx="6" fill="#8d6e63"/><circle cx="50" cy="63" r="4" fill="${O}"/><path d="M50 64V73" stroke-width="4"/></g>`;

  IQ.register({
    id: 'vlabirintas',
    name: 'Pelytės kelias',
    cat: 'vaikai',
    kids: true,
    desc: 'Nuvesk pelytę per labirintą iki sūrio.',
    skill: 'Erdvinė orientacija',
    rules: `<p>Padėk pelytei nueiti iki sūrio. Per sienas eiti negalima.</p>
    <ul><li>Spausk langelį šalia pelytės (arba toje pačioje eilutėje / stulpelyje, jei kelias tiesus) — pelytė ten nueis.</li>
    <li>Arba spausk dideles rodykles po labirintu, braukyk pirštu per labirintą, naudok klaviatūros rodykles.</li>
    <li>8–10 m.: pelytė turi ribotai <b>energijos</b> (žingsnių). Prieš eidamas pažiūrėk akimis, kur veda kelias — klaidžiojant po aklavietes energija baigiasi.</li>
    <li>10 m.: sūris užrakintas — pirmiausia paimk <b>raktą</b>.</li></ul>
    <p>Amžius: 5 m. — 4×4–5×5 su keliais keliais, 6 m. — 5×5–6×6, 7 m. — 6×6–7×7 (be žingsnių ribos), 8 m. — 8×8–9×9, 9 m. — 10×10–11×11, 10 m. — 12×12 su raktu. Labirintas visada turi kelią iki sūrio.</p>`,
    brain: {
      r: ['hippo', 'parietal'], a: 'gv',
      about: 'Labirinte vaikas mintyse „nueina“ kelią prieš žengdamas, o vėliau prisimena, kur jau buvo ir kurie keliai veda į aklavietę. Erdvinė orientacija ir vietų žemėlapio kūrimas siejami su hipokampu, o kelio planavimas ir krypčių (kairė, dešinė, aukštyn, žemyn) suvokimas — su momenine skiltimi. Vyresniųjų lygiuose ribota energija moko pirma pagalvoti, o tik tada veikti, o raktas reikalauja suplanuoti kelią dviem etapais. Kasdienybėje tai padeda orientuotis naujoje vietoje, skaityti žemėlapius ir planuoti veiksmų seką.',
      tip: 'Paprašykite vaiko pirštu „nubraukti“ kelią nuo sūrio atgal iki pelytės — sprendžiant nuo galo aklavietės matosi lengviau.'
    },
    fmt: v => v + ' žingsn.',
    lowerBetter: true,
    icon: '<path d="M5 5h30v30H5zM5 15h12M23 5v12M15 23v12M23 25h12"/><circle cx="10" cy="29" r="3" fill="currentColor"/><path d="M27 33l7-4v4z" fill="currentColor"/>',
    _gen: gen, _bfs: bfs,
    start(root, api) {
      const { h } = IQ;
      IQ.css('vlabirintas', `
      .vl{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}
      .vl-q{font-size:clamp(18px,4.6vw,24px);font-weight:700;text-align:center;margin:0}
      .vl-b{display:block;touch-action:none;user-select:none;border-radius:16px;background:var(--card);box-shadow:0 0 0 4px #ff8a00}
      .vl-b .tk{transition:transform .09s linear}
      .vl-pad{display:grid;grid-template-columns:repeat(3,72px);grid-template-rows:repeat(2,64px);gap:8px}
      .vl-pad button{border-radius:18px;border:3px solid var(--line);background:var(--card);box-shadow:0 4px 0 var(--line);font-size:30px;font-weight:800;color:var(--ink);touch-action:manipulation;padding:0}
      .vl-pad button:active{transform:translateY(3px);box-shadow:0 1px 0 var(--line)}
      .vl-en{width:min(92vw,420px);display:flex;align-items:center;gap:10px;font-weight:700}
      .vl-en .tr{flex:1;height:16px;border-radius:9px;background:var(--card2);overflow:hidden}
      .vl-en i{display:block;height:100%;background:#ff8a00;border-radius:9px;transition:width .2s}
      .vl-fb{min-height:1.5em;font-size:20px;font-weight:700;text-align:center}
      .vl-fb.g{color:var(--good)}`);
      const L = api.level, T = api.task;
      const M = gen(L, T);
      const { n, open, goal, opt, budget } = M;
      let key = M.key, hasKey = key < 0, pos = M.start, steps = 0, fin = false, busy = false, face = 1;
      const px = Math.min(Math.floor(innerWidth * 0.92), 520), cs = 100 / n;
      const visited = new Set([pos]);
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '-1.5 -1.5 103 103'); svg.setAttribute('width', px); svg.setAttribute('height', px);
      svg.setAttribute('class', 'vl-b'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Labirintas ' + n + '×' + n);
      const cx = c => (c % n) * cs, cy = c => ((c / n) | 0) * cs;
      let walls = '';
      for (let c = 0; c < n * n; c++) {
        const x = cx(c), y = cy(c);
        if (!(open[c] & 1)) walls += `M${x} ${y}h${cs}`;
        if (!(open[c] & 8)) walls += `M${x} ${y}v${cs}`;
        if (c % n === n - 1) walls += `M${x + cs} ${y}v${cs}`;
        if (c >= n * n - n) walls += `M${x} ${y + cs}h${cs}`;
      }
      const sw = Math.max(1.4, Math.min(3, 18 / n));
      const pic = (inner, cls) => `<g class="${cls}"><g transform="scale(${cs / 100})">${inner}</g></g>`;
      svg.innerHTML = `<g class="crumbs"></g>
        ${pic(CHEESE, 'ch')}${key >= 0 ? pic(LOCK, 'lk') + pic(KEY, 'ky') : ''}
        <path d="${walls}" fill="none" stroke="var(--p2l)" stroke-width="${sw}" stroke-linecap="round"/>
        <g class="tk ms"><g class="msf">${MOUSE}</g></g>`;
      const place = (sel, c) => { const g = svg.querySelector(sel); if (g) g.setAttribute('transform', `translate(${cx(c)} ${cy(c)})`); };
      place('.ch', goal);
      if (key >= 0) svg.querySelector('.lk').setAttribute('transform', `translate(${cx(goal) + cs * 0.5} ${cy(goal) - cs * 0.12}) scale(0.55)`);
      if (key >= 0) place('.ky', key);
      const crumbs = svg.querySelector('.crumbs'), ms = svg.querySelector('.ms'), msf = svg.querySelector('.msf');
      function drawMouse() {
        ms.style.transform = `translate(${cx(pos)}px,${cy(pos)}px)`;
        msf.setAttribute('transform', face > 0 ? `scale(${cs / 100})` : `translate(${cs} 0) scale(${-cs / 100} ${cs / 100})`);
      }
      function crumb(c) {
        const e = document.createElementNS(NS, 'circle');
        e.setAttribute('cx', cx(c) + cs / 2); e.setAttribute('cy', cy(c) + cs / 2); e.setAttribute('r', cs * 0.09); e.setAttribute('fill', '#ffb300');
        crumbs.append(e);
      }
      const fb = h('div', { class: 'vl-fb' }, ' ');
      const enBar = h('i'), enTxt = h('span');
      const en = budget ? h('div', { class: 'vl-en' }, h('span', null, 'Energija'), h('span', { class: 'tr' }, enBar), enTxt) : null;
      function stat() {
        api.status(`Žingsniai: ${steps}` + (budget ? ` · Liko energijos: ${budget - steps}` : '') + (M.key >= 0 ? (hasKey ? ' · Raktas paimtas' : ' · Pirma paimk raktą') : ''));
        if (en) { enBar.style.width = Math.max(0, 100 * (budget - steps) / budget) + '%'; enTxt.textContent = budget - steps; }
      }
      const canGo = (c, d) => !!(open[c] & D[d][2]);
      const nb = (c, d) => c + D[d][1] * n + D[d][0];
      function step(d) {
        if (fin || api.ended || !canGo(pos, d)) return false;
        if (D[d][0]) face = D[d][0];
        pos = nb(pos, d); steps++;
        if (!visited.has(pos)) { visited.add(pos); crumb(pos); }
        drawMouse();
        if (!hasKey && pos === key) {
          hasKey = true; svg.querySelector('.ky').remove(); svg.querySelector('.lk').remove();
          fb.className = 'vl-fb g'; fb.textContent = 'Raktas paimtas! Dabar — prie sūrio.';
        }
        if (pos === goal && hasKey) {
          fin = true;
          fb.className = 'vl-fb g'; fb.textContent = 'Ura! Sūris rastas!';
          stat();
          const good = steps <= opt + 2;
          api.after(500, () => api.win(`Pelytė rado sūrį! Žingsnių: ${steps}${good ? ' — trumpiausiu keliu!' : ` (trumpiausias kelias — ${opt}).`}`, steps));
          return false;
        }
        if (pos === goal && !hasKey) { fb.className = 'vl-fb'; fb.textContent = 'Sūris užrakintas. Surask raktą!'; }
        stat();
        if (budget && steps >= budget) {
          fin = true;
          fb.className = 'vl-fb'; fb.textContent = 'Pelytė pavargo…';
          api.after(500, () => api.lose('Pelytė pavargo ir atsigulė pailsėti. Pabandyk dar kartą — pirma akimis surask kelią!'));
          return false;
        }
        return true;
      }
      // judėjimas keliais žingsniais (animuotai)
      function walk(dirs) {
        if (busy || fin || !dirs.length) return;
        busy = true; let i = 0;
        const next = () => { if (i < dirs.length && step(dirs[i++]) && i < dirs.length) api.after(95, next); else busy = false; };
        next();
      }
      function run(d) { // braukimas: eiti koridoriumi iki sankryžos
        const dirs = []; let c = pos, prev = d, guard = 0;
        if (!canGo(c, d)) return nudge();
        dirs.push(d); c = nb(c, d);
        while (guard++ < n * n && c !== goal && c !== key) {
          const ex = [0, 1, 2, 3].filter(k => canGo(c, k) && k !== (prev + 2) % 4);
          if (ex.length !== 1) break;
          prev = ex[0]; dirs.push(prev); c = nb(c, prev);
        }
        walk(dirs);
      }
      function nudge() { fb.className = 'vl-fb'; fb.textContent = 'Ten siena — pabandyk kitur.'; }
      function tapCell(t) {
        if (t === pos) return;
        const x0 = pos % n, y0 = (pos / n) | 0, x1 = t % n, y1 = (t / n) | 0;
        if (x0 !== x1 && y0 !== y1) return nudge();
        const d = x0 === x1 ? (y1 > y0 ? 2 : 0) : (x1 > x0 ? 1 : 3);
        const len = Math.abs(x1 - x0) + Math.abs(y1 - y0), dirs = [];
        let c = pos;
        for (let k = 0; k < len; k++) { if (!canGo(c, d)) return nudge(); dirs.push(d); c = nb(c, d); }
        fb.textContent = ' ';
        walk(dirs);
      }
      let sx = 0, sy = 0, down = false;
      svg.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sy = e.clientY; e.preventDefault(); });
      svg.addEventListener('pointerup', e => {
        if (!down) return; down = false;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.max(Math.abs(dx), Math.abs(dy)) >= 24) { run(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); return; }
        const r = svg.getBoundingClientRect(), k = 103 / r.width;
        const x = Math.floor(((e.clientX - r.left) * k - 1.5) / cs), y = Math.floor(((e.clientY - r.top) * k - 1.5) / cs);
        if (x >= 0 && y >= 0 && x < n && y < n) tapCell(y * n + x);
      });
      svg.addEventListener('pointercancel', () => { down = false; });
      const ab = (lab, d, t) => h('button', { 'aria-label': lab, onclick: () => { fb.textContent = ' '; if (!canGo(pos, d)) nudge(); else walk([d]); } }, t);
      const pad = h('div', { class: 'vl-pad' }, h('span'), ab('Aukštyn', 0, '↑'), h('span'), ab('Kairėn', 3, '←'), ab('Žemyn', 2, '↓'), ab('Dešinėn', 1, '→'));
      api.key(e => {
        if (e.target.closest && e.target.closest('input,select,textarea')) return;
        const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key];
        if (d != null) { e.preventDefault(); if (canGo(pos, d)) walk([d]); else nudge(); }
      });
      root.append(h('div', { class: 'vl' },
        h('p', { class: 'vl-q' }, M.key >= 0 ? 'Paimk raktą ir nuvesk pelytę iki sūrio!' : 'Nuvesk pelytę iki sūrio!'),
        en, svg, fb, pad));
      crumb(pos); drawMouse(); stat();
      root.querySelector('.vl-b .tk').getBoundingClientRect();
    }
  });
})();
