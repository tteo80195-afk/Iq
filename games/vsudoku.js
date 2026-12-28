/* Mažasis sudoku — 4×4 su paveikslėliais, 4×4 su skaičiais ir 6×6 (2×3 dėžutės) vaikams.
   Kiekviena užduotis generuojama iš pilnos lentelės, langeliai šalinami tik tol, kol sprendinys lieka vienintelis. */
(function () {
  // amžius 5..10 → [kraštinė, paveikslėliai?, duotų langelių skaičius užduotims 0..9 (nuo — iki), leidžiamos klaidos]
  const P = [
    [4, true, 12, 11, 4],
    [4, true, 10, 8, 4],
    [4, false, 8, 6, 3],
    [6, false, 24, 21, 3],
    [6, false, 20, 17, 3],
    [6, false, 16, 13, 3]];
  const givensFor = (L, T) => { const p = P[L]; return Math.round(p[2] - (p[2] - p[3]) * T / 9); };

  function boxOf(n) { return n === 4 ? [2, 2] : [2, 3]; } // [dėžutės aukštis, plotis]
  // Sprendinių skaičius (iki lim), g — masyvas (0 = tuščia)
  function countSol(g, n, lim) {
    const [bh, bw] = boxOf(n); let cnt = 0;
    const ok = (i, v) => {
      const r = (i / n) | 0, c = i % n;
      for (let k = 0; k < n; k++) if (g[r * n + k] === v || g[k * n + c] === v) return false;
      const r0 = r - r % bh, c0 = c - c % bw;
      for (let y = r0; y < r0 + bh; y++) for (let x = c0; x < c0 + bw; x++) if (g[y * n + x] === v) return false;
      return true;
    };
    (function rec() {
      if (cnt >= lim) return;
      let best = -1, bestOpts = null;
      for (let i = 0; i < n * n; i++) if (!g[i]) {
        const o = []; for (let v = 1; v <= n; v++) if (ok(i, v)) o.push(v);
        if (!o.length) return;
        if (!bestOpts || o.length < bestOpts.length) { best = i; bestOpts = o; if (o.length === 1) break; }
      }
      if (best < 0) { cnt++; return; }
      for (const v of bestOpts) { g[best] = v; rec(); g[best] = 0; if (cnt >= lim) return; }
    })();
    return cnt;
  }
  function fullGrid(n, rnd) {
    const g = new Array(n * n).fill(0), [bh, bw] = boxOf(n);
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    (function rec(i) {
      if (i === n * n) return true;
      const r = (i / n) | 0, c = i % n;
      for (const v of sh([...Array(n)].map((_, k) => k + 1))) {
        let bad = false;
        for (let k = 0; k < n && !bad; k++) if (g[r * n + k] === v || g[k * n + c] === v) bad = true;
        const r0 = r - r % bh, c0 = c - c % bw;
        for (let y = r0; y < r0 + bh && !bad; y++) for (let x = c0; x < c0 + bw; x++) if (g[y * n + x] === v) bad = true;
        if (bad) continue;
        g[i] = v; if (rec(i + 1)) return true; g[i] = 0;
      }
      return false;
    })(0);
    return g;
  }
  // Grąžina {n, pics, sol, puz, maxErr}
  function gen(L, T, rnd) {
    rnd = rnd || Math.random;
    const [n, pics, , , maxErr] = P[L], target = givensFor(L, T);
    let bestTry = null;
    for (let attempt = 0; attempt < 40; attempt++) {
      const sol = fullGrid(n, rnd), puz = sol.slice();
      const order = [...Array(n * n).keys()];
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      let givens = n * n;
      for (const i of order) {
        if (givens <= target) break;
        const v = puz[i]; puz[i] = 0;
        if (countSol(puz.slice(), n, 2) === 1) givens--; else puz[i] = v;
      }
      if (givens === target) return { n, pics, sol, puz, maxErr };
      if (!bestTry || givens < bestTry.g) bestTry = { g: givens, r: { n, pics, sol, puz, maxErr } };
    }
    return bestTry.r;
  }

  const O = '#3d2b1f';
  const starPts = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5, q = i % 2 ? r : R; return (cx + q * Math.sin(a)).toFixed(1) + ',' + (cy - q * Math.cos(a)).toFixed(1); }).join(' ');
  const PICS = [
    { n: 'obuolys', s: `<path d="M50 30C30 17 11 32 16 56C20 80 38 91 50 84C62 91 80 80 84 56C89 32 70 17 50 30Z" fill="#e53935" stroke="${O}" stroke-width="3"/><path d="M50 30Q50 18 57 9" stroke="${O}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M55 21Q67 7 80 14Q69 27 55 21Z" fill="#43a047" stroke="${O}" stroke-width="2.5"/><ellipse cx="33" cy="47" rx="6" ry="10" fill="#fff" opacity=".45"/>` },
    { n: 'žvaigždė', s: `<polygon points="${starPts(50, 54, 44, 19)}" fill="#fdd835" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` },
    { n: 'žuvis', s: `<path d="M72 50L93 31L93 69Z" fill="#1e88e5" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M10 50C24 24 60 22 76 50C60 78 24 76 10 50Z" fill="#42a5f5" stroke="${O}" stroke-width="3"/><path d="M40 34Q50 44 40 66" stroke="${O}" stroke-width="2.5" fill="none"/><circle cx="25" cy="46" r="6" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="26" cy="46" r="3" fill="${O}"/>` },
    { n: 'lapas', s: `<path d="M16 84C14 44 44 14 86 14C86 56 58 86 16 84Z" fill="#66bb6a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M16 84L72 28M38 62L36 44M50 50L66 50M30 72L48 72" stroke="${O}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` }];
  const pic = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${PICS[k - 1].s}</svg>`;

  IQ.register({
    id: 'vsudoku',
    name: 'Mažasis sudoku',
    cat: 'vaikai',
    kids: true,
    desc: 'Užpildyk lentelę taip, kad kiekvienoje eilutėje, stulpelyje ir dėžutėje viskas būtų po vieną kartą.',
    skill: 'Loginis mąstymas',
    rules: `<p>Kiekvienoje <b>eilutėje</b>, kiekviename <b>stulpelyje</b> ir kiekvienoje storu rėmeliu apvestoje <b>dėžutėje</b> kiekvienas paveikslėlis (ar skaičius) turi būti lygiai po vieną kartą.</p>
    <ul><li>Paspausk tuščią langelį, tada apačioje — paveikslėlį arba skaičių.</li>
    <li>Klaviatūra: rodyklės — langelio pasirinkimas, skaičiai 1–4 (1–6) — įrašymas.</li>
    <li>Jei pasirinkta netinkamai, langelis sumirksi raudonai. Galima suklysti kelis kartus (5–6 m. — 4, vyresniems — 3).</li></ul>
    <p>Amžius: 5 m. — 4×4 su paveikslėliais, trūksta tik 4–5 langelių; 6 m. — 4×4 su paveikslėliais, trūksta 6–8; 7 m. — 4×4 su skaičiais; 8–10 m. — 6×6 su dėžutėmis 2×3, kuo vyresniam, tuo mažiau duotų skaičių. Kiekviena užduotis turi vienintelį sprendinį.</p>`,
    brain: {
      r: ['pfc', 'parietal'], a: 'gf',
      about: 'Mažasis sudoku moko vaiką laikytis kelių taisyklių vienu metu ir daryti išvadas: „čia negali būti žuvies, nes ji jau yra šioje eilutėje“. Toks pašalinimo būdu grįstas mąstymas siejamas su kaktinės skilties (planavimas, darbinė atmintis) ir momeninės skilties (erdvinis eilučių bei stulpelių suvokimas) veikla. Paveikslėlių versija tinka dar neskaitantiems vaikams, nes taisyklės tos pačios kaip skaičių sudoku. Kasdienybėje tai padeda nuosekliai spręsti užduotis, tikrinti savo atsakymą ir nesiskubinti spėlioti.',
      tip: 'Paskatinkite vaiką ieškoti eilutės ar dėžutės, kurioje trūksta tik vieno paveikslėlio, ir garsiai paaiškinti, kodėl ten tinka būtent jis.'
    },
    fmt: v => v + ' klaid.',
    lowerBetter: true,
    icon: '<rect x="5" y="5" width="30" height="30" rx="3"/><path d="M20 5v30M5 20h30M12.5 5v30M27.5 5v30M5 12.5h30M5 27.5h30" stroke-width="1.2"/><circle cx="12.5" cy="12.5" r="3" fill="currentColor"/><path d="M27 25l1.6 3.2 3.4.4-2.5 2.3.7 3.4-3.2-1.7-3 1.7.6-3.4-2.5-2.3 3.4-.4z" fill="currentColor" stroke="none"/>',
    _gen: gen, _count: countSol,
    start(root, api) {
      const { h } = IQ;
      IQ.css('vsudoku', `
      .vs{display:flex;flex-direction:column;align-items:center;gap:14px;width:100%}
      .vs-q{font-size:clamp(18px,4.6vw,24px);font-weight:700;text-align:center;margin:0}
      .vs-b{display:grid;gap:9px;background:#ff8a00;padding:8px;border-radius:18px;touch-action:manipulation;user-select:none}
      .vs-box{display:grid;gap:3px}
      .vs-c{width:var(--cs);height:var(--cs);border:0;border-radius:10px;background:var(--card);display:grid;place-items:center;padding:3px;font-size:calc(var(--cs)*.5);font-weight:800;color:var(--ink);touch-action:manipulation}
      .vs-c svg{width:86%;height:86%;display:block}
      .vs-c.gv{background:color-mix(in srgb,var(--ink) 11%,var(--card))}
      .vs-c.hl{background:color-mix(in srgb,#ff8a00 14%,var(--card))}
      .vs-c.gv.hl{background:color-mix(in srgb,#ff8a00 14%,color-mix(in srgb,var(--ink) 11%,var(--card)))}
      .vs-c.sel{background:color-mix(in srgb,#ff8a00 40%,var(--card));box-shadow:inset 0 0 0 3px #b35f00}
      .vs-c.us{color:var(--brand)}
      :root[data-theme=dark] .vs-c.us{color:#8fa8ff}
      @media(prefers-color-scheme:dark){:root:not([data-theme=light]) .vs-c.us{color:#8fa8ff}}
      .vs-c.bad{background:color-mix(in srgb,var(--bad) 45%,var(--card));animation:vs-sh .35s}
      .vs-c.pop{animation:vs-pop .35s}
      .vs-pal{display:flex;gap:min(10px,1.6vw);flex-wrap:wrap;justify-content:center}
      .vs-p{width:min(72px,13.5vw);height:72px;border-radius:20px;border:3px solid var(--line);background:var(--card);box-shadow:0 4px 0 var(--line);font-size:34px;font-weight:800;color:var(--ink);display:grid;place-items:center;padding:6px;touch-action:manipulation}
      .vs-p svg{width:100%;height:100%}
      .vs-p:active{transform:translateY(3px);box-shadow:0 1px 0 var(--line)}
      .vs-p.dim{opacity:.35}
      .vs-fb{min-height:1.5em;font-size:20px;font-weight:700;text-align:center}
      .vs-fb.g{color:var(--good)} .vs-fb.r{color:var(--bad)}
      .vs-hearts{font-size:22px;letter-spacing:4px;color:var(--bad)}
      @keyframes vs-sh{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
      @keyframes vs-pop{50%{transform:scale(1.15)}}`);
      const L = api.level, T = api.task;
      const { n, pics, sol, puz, maxErr } = gen(L, T);
      const [bh, bw] = boxOf(n);
      const cur = puz.slice();
      let sel = -1, errs = 0, done = false;
      const cs = n === 4 ? 'min(19vw,86px)' : 'min(13.4vw,64px)';
      const board = h('div', { class: 'vs-b', style: { '--cs': cs, gridTemplateColumns: `repeat(${n / bw},auto)` } });
      const cells = [];
      for (let by = 0; by < n / bh; by++) for (let bx = 0; bx < n / bw; bx++) {
        const box = h('div', { class: 'vs-box', style: { gridTemplateColumns: `repeat(${bw},auto)` } });
        for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
          const i = (by * bh + y) * n + bx * bw + x;
          const c = h('button', { class: 'vs-c' + (puz[i] ? ' gv' : ''), 'aria-label': 'Langelis ' + ((i / n | 0) + 1) + ' eilutė, ' + (i % n + 1) + ' stulpelis', onclick: () => select(i) });
          cells[i] = c; box.append(c);
        }
        board.append(box);
      }
      const fb = h('div', { class: 'vs-fb' }, ' ');
      const hearts = h('div', { class: 'vs-hearts', 'aria-label': 'Likę bandymai' });
      const pal = h('div', { class: 'vs-pal' });
      const palB = [];
      for (let v = 1; v <= n; v++) {
        const b = h('button', { class: 'vs-p', 'aria-label': pics ? PICS[v - 1].n : String(v), onclick: () => place(v) });
        if (pics) b.innerHTML = pic(v); else b.textContent = v;
        palB[v] = b; pal.append(b);
      }
      root.append(h('div', { class: 'vs' },
        h('p', { class: 'vs-q' }, pics ? 'Kiekvienoje eilutėje, stulpelyje ir dėžutėje — visi skirtingi!' : 'Kiekvienoje eilutėje, stulpelyje ir dėžutėje — skaičiai 1–' + n + ' po vieną kartą!'),
        board, fb, pal, hearts));
      const show = (i) => { const c = cells[i]; c.dataset.v = cur[i]; if (!cur[i]) { c.innerHTML = ''; return; } if (pics) c.innerHTML = pic(cur[i]); else c.textContent = cur[i]; };
      function paint() {
        for (let i = 0; i < n * n; i++) {
          const c = cells[i];
          const same = sel >= 0 && ((i / n | 0) === (sel / n | 0) || i % n === sel % n ||
            ((i / n | 0) - (i / n | 0) % bh === (sel / n | 0) - (sel / n | 0) % bh && i % n - i % n % bw === sel % n - sel % n % bw));
          c.classList.toggle('hl', same && i !== sel);
          c.classList.toggle('sel', i === sel);
        }
        for (let v = 1; v <= n; v++) palB[v].classList.toggle('dim', cur.filter(x => x === v).length >= n);
        hearts.textContent = '♥'.repeat(Math.max(0, maxErr - errs + 1)) ;
        const left = cur.filter(x => !x).length;
        api.status(`Liko užpildyti: ${left} · Klaidos: ${errs}`);
      }
      function select(i) {
        if (done) return;
        if (puz[i]) { sel = -1; paint(); return; }
        sel = i; paint();
      }
      function place(v) {
        if (done || api.ended) return;
        if (sel < 0 || cur[sel]) {
          fb.className = 'vs-fb'; fb.textContent = 'Pirma paspausk tuščią langelį.';
          const first = cur.findIndex(x => !x);
          if (first >= 0) { cells[first].classList.add('pop'); api.after(400, () => cells[first].classList.remove('pop')); }
          return;
        }
        const c = cells[sel];
        if (sol[sel] === v) {
          cur[sel] = v; show(sel); c.classList.add('us', 'pop'); const cc = c; api.after(400, () => cc.classList.remove('pop'));
          fb.className = 'vs-fb g'; fb.textContent = IQ.pick(['Puiku!', 'Teisingai!', 'Šaunu!', 'Taip!']);
          const nxt = cur.findIndex(x => !x);
          sel = -1;
          if (nxt < 0) {
            done = true; paint();
            api.after(600, () => api.win(errs ? `Lentelė užpildyta! Klaidų: ${errs}.` : 'Lentelė užpildyta be klaidų! Šaunuolis!', errs));
            return;
          }
        } else {
          errs++;
          c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad');
          const cc = c; api.after(700, () => cc.classList.remove('bad'));
          fb.className = 'vs-fb r';
          fb.textContent = 'Beveik! Pažiūrėk į eilutę, stulpelį ir dėžutę.';
          if (errs > maxErr) {
            done = true; paint();
            api.after(700, () => api.lose('Šįkart nepavyko. Pabandyk dar kartą — tau tikrai pavyks!'));
            return;
          }
        }
        paint();
      }
      api.key(e => {
        if (e.target.closest && e.target.closest('input,select,textarea')) return;
        const d = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (d) {
          e.preventDefault();
          let i = sel < 0 ? 0 : sel;
          for (let k = 0; k < n * n; k++) { i = (i + d + n * n) % (n * n); if (!puz[i]) break; }
          select(i); return;
        }
        const v = +e.key; if (v >= 1 && v <= n) { e.preventDefault(); place(v); }
      });
      for (let i = 0; i < n * n; i++) show(i);
      paint();
    }
  });
})();
