/* Atminties kortos — rask poras. */
IQ.register({
  id: 'kortos',
  name: 'Atminties kortos',
  cat: 'atmintis',
  desc: 'Atversk kortas po dvi ir surask visas vienodas poras.',
  skill: 'Vaizdinė atmintis',
  rules: '<p>Spausk kortą, kad ją atverstum, tada spausk antrą. Jei piešiniai (forma ir spalva) sutampa, pora lieka atversta, jei ne, kortos vėl užsiverčia. Surask visas poras neviršydamas ėjimų normos (vienas ėjimas = dvi atverstos kortos). Galima naudoti ir klaviatūrą: Tab ir Enter.</p><p>1 lygis — 4×3 (6 poros), 2 lygis — 4×4 (8), 3 lygis — 5×4 (10), 4 lygis — 6×4 (12), 5 lygis — 6×5 (15), 6 lygis — 6×6 (18 porų, kai kurios formos kartojasi kitomis spalvomis). Kiekvienoje paskesnėje lygio užduotyje ėjimų norma šiek tiek griežtesnė.</p>',
  unit: 'ėj.',
  lowerBetter: true,
  icon: '<rect x="5" y="8" width="13" height="18" rx="2"/><rect x="22" y="14" width="13" height="18" rx="2"/><circle cx="28.5" cy="23" r="3.5" fill="currentColor"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('kortos', `
      .kortos-g{display:grid;gap:clamp(5px,1.6vw,10px);touch-action:manipulation;user-select:none}
      .kortos-c{position:relative;aspect-ratio:4/5;border:0;padding:0;background:none;perspective:600px;border-radius:10px}
      .kortos-in{position:absolute;inset:0;transition:transform .35s;transform-style:preserve-3d}
      .kortos-c.up .kortos-in{transform:rotateY(180deg)}
      .kortos-f,.kortos-b{position:absolute;inset:0;border-radius:10px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:grid;place-items:center}
      .kortos-b{background:var(--brand);background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.13) 0 6px,transparent 6px 12px);box-shadow:0 2px 6px rgba(0,0,0,.18)}
      .kortos-f{background:var(--card);border:2px solid var(--line);transform:rotateY(180deg)}
      .kortos-f svg{width:72%;height:72%}
      .kortos-c.ok .kortos-f{border-color:var(--good);background:color-mix(in srgb,var(--good) 10%,var(--card))}
      .kortos-c.bad .kortos-f{border-color:var(--bad)}
      .kortos-c.ok{cursor:default}`);
    // [stulpeliai, eilutės, ėjimų norma 1-ai užduočiai]; norma griežtėja per užduotis
    const LV = [[4, 3, 14], [4, 4, 17], [5, 4, 20], [6, 4, 23], [6, 5, 28], [6, 6, 33]][api.level];
    const [cols, rows, base] = LV, pairs = cols * rows / 2;
    const target = base - Math.floor(api.task * 2 / 9);
    const COL = ['#e5484d', '#1f7aec', '#20a464', '#f0a020', '#9b5de5', '#0fb5b5', '#ff5fa8', '#8a5a2b'];
    const SH = [
      c => `<circle cx="50" cy="50" r="34" fill="${c}"/>`,
      c => `<rect x="18" y="18" width="64" height="64" rx="6" fill="${c}"/>`,
      c => `<path d="M50 12L88 84H12z" fill="${c}"/>`,
      c => `<path d="M50 8L90 50L50 92L10 50z" fill="${c}"/>`,
      c => `<path d="M50 8l11 30h32l-26 19 10 31-27-19-27 19 10-31-26-19h32z" fill="${c}"/>`,
      c => `<path d="M30 14h40l20 36-20 36H30L10 50z" fill="${c}"/>`,
      c => `<path d="M38 10h24v28h28v24H62v28H38V62H10V38h28z" fill="${c}"/>`,
      c => `<circle cx="50" cy="50" r="34" fill="none" stroke="${c}" stroke-width="14"/>`,
      c => `<path d="M14 26h72v18H14zM14 56h72v18H14z" fill="${c}"/>`,
      c => `<path d="M50 90C20 66 8 50 8 34a20 20 0 0 1 42-8 20 20 0 0 1 42 8c0 16-12 32-42 56z" fill="${c}"/>`
    ];
    // Unikalūs simboliai: pirmiausia skirtingos formos, paskui forma×spalva deriniai.
    const combos = IQ.shuffle(SH.flatMap((_, s) => COL.map((_, c) => [s, c])));
    const chosen = [], usedS = new Set(), usedC = new Set();
    for (const cb of combos) if (chosen.length < pairs && !usedS.has(cb[0]) && !usedC.has(cb[1])) { chosen.push(cb); usedS.add(cb[0]); usedC.add(cb[1]); }
    for (const cb of combos) if (chosen.length < pairs && !chosen.includes(cb)) chosen.push(cb);
    const deck = IQ.shuffle(chosen.flatMap((cb, i) => [i, i]));
    const SN = ['apskritimas', 'kvadratas', 'trikampis', 'rombas', 'žvaigždė', 'šešiakampis', 'kryžius', 'žiedas', 'dvi juostos', 'širdis'];
    const CN = ['raudona', 'mėlyna', 'žalia', 'oranžinė', 'violetinė', 'žydra', 'rožinė', 'ruda'];

    let open = [], moves = 0, found = 0, t0 = 0, lock = false, pend = null;
    const grid = h('div', { class: 'kortos-g', style: { gridTemplateColumns: `repeat(${cols},minmax(0,1fr))`, width: `min(94vw,${cols * 84}px)` } });
    const cards = deck.map((sym, i) => {
      const [s, c] = chosen[sym];
      const b = h('button', { class: 'kortos-c', 'aria-label': 'Korta ' + (i + 1), onclick: () => flip(i) },
        h('div', { class: 'kortos-in' }, h('div', { class: 'kortos-b' }),
          h('div', { class: 'kortos-f', html: `<svg viewBox="0 0 100 100">${SH[s](COL[c])}</svg>` })));
      grid.append(b); return b;
    });
    const secs = () => ((performance.now() - t0) / 1000).toFixed(0);
    const stat = () => api.status(`Ėjimai: ${moves}/${target} · Poros: ${found}/${pairs}` + (t0 ? ` · ${secs()} s` : ''));

    function resolve() { // užverčia nesutapusią porą
      if (!pend) return;
      pend.forEach(j => { cards[j].classList.remove('up', 'bad'); cards[j].setAttribute('aria-label', 'Korta ' + (j + 1)); });
      pend = null; open = []; lock = false;
    }
    const poros = k => k % 10 === 1 && k % 100 !== 11 ? 'pora' : (k % 10 === 0 || (k % 100 > 10 && k % 100 < 20) ? 'porų' : 'poros');
    function outOfMoves() {
      lock = true;
      api.after(1100, () => api.lose(`Išnaudoti visi ${target} ėjimai, o rasta tik ${found} ${poros(found)} iš ${pairs}.`));
    }
    function flip(i) {
      if (api.ended || !t0) return;
      if (pend) resolve();
      const b = cards[i];
      if (lock || b.classList.contains('up')) return;
      b.classList.add('up'); open.push(i);
      const [s, col] = chosen[deck[i]]; b.setAttribute('aria-label', `Korta ${i + 1}: ${SN[s]}, ${CN[col]}`);
      if (open.length < 2) return;
      moves++;
      const [a, c] = open;
      if (deck[a] === deck[c]) {
        found++; open = [];
        api.after(300, () => { cards[a].classList.add('ok'); cards[c].classList.add('ok'); });
        if (found === pairs) {
          stat(); lock = true;
          const tm = secs();
          api.after(700, () => moves <= target
            ? api.win(`Visos poros rastos per ${moves} ėjimus ir ${tm} s (norma ${target}).`, moves)
            : api.lose(`Visos poros rastos per ${moves} ėjimus ir ${tm} s, bet norma — ne daugiau kaip ${target} ėjimų.`, moves));
        } else if (moves >= target) outOfMoves();
      } else if (moves >= target) { // nebetelpama į normą
        api.after(380, () => { cards[a].classList.add('bad'); cards[c].classList.add('bad'); });
        outOfMoves();
      } else {
        const p = pend = [a, c];
        api.after(380, () => { if (pend === p) { cards[a].classList.add('bad'); cards[c].classList.add('bad'); } });
        api.after(1000, () => { if (pend === p) resolve(); });
      }
      stat();
    }

    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      intro.remove(); root.append(grid); t0 = performance.now(); stat();
      api.every(1000, () => { if (!api.ended && found < pairs) stat(); });
    } }, 'Pradėti');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, `Įsimink, kur kokia korta, ir surask visas ${pairs} ${({ pora: 'porą', poros: 'poras', porų: 'porų' })[poros(pairs)]} (${cols}×${rows}).`),
      h('p', null, h('b', null, `Tikslas: ne daugiau kaip ${target} ėjimų.`)), go);
    root.append(intro);
    api.status(`${cols}×${rows} · ${pairs} ${poros(pairs)} · Tikslas: ≤ ${target} ėj.`);
    go.focus({ preventScroll: true });
  }
});
