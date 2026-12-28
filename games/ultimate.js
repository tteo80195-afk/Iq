/* Super kryžiukai (Ultimate tic-tac-toe) prieš kompiuterį: Monte Karlo medžio paieška (MCTS). */
IQ.register({
  id: 'ultimate',
  name: 'Super kryžiukai',
  cat: 'strategija',
  pvp: true,
  desc: 'Devynios mažos kryžiukų lentos vienoje: tavo ėjimas lemia, kur žais priešininkas.',
  skill: 'Strateginis mąstymas',
  rules: '<p>Didelę lentą sudaro 9 mažos kryžiukų-nuliukų lentos. Tu žaidi <b>✕</b>, kompiuteris — <b>◯</b>. Mažą lentą laimi tas, kas joje pirmas sudeda tris iš eilės. Visą žaidimą laimi tas, kas laimi tris mažas lentas iš eilės.</p><p>Svarbiausia taisyklė: langelis, kurį pasirenki mažoje lentoje, nurodo, <b>kurioje mažoje lentoje turės žaisti priešininkas</b> (pvz., pažymėjus viršutinį dešinį langelį, priešininkas žais viršutinėje dešinėje lentoje). Jei ta lenta jau baigta (laimėta ar pilna), galima žaisti bet kurioje neužbaigtoje lentoje. Galimos lentos paryškintos. Jei ėjimų nebeliko, o trijų lentų iš eilės niekas neturi, laimi tas, kas laimėjo daugiau mažų lentų (jei po lygiai — lygiosios).</p><p>Valdymas: spausk ant langelio.</p><p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — Raudonasis (✕, pradeda) ir Mėlynasis (◯) eina paeiliui tame pačiame įrenginyje. Kieno eilė, rodo juosta virš lentos, o lentos, kuriose galima žaisti, paryškintos.</p>',
  unit: 'tšk.',
  icon: '<path d="M15 5v30M25 5v30M5 15h30M5 25h30"/><path d="M7 7l6 6M13 7l-6 6"/><circle cx="20" cy="20" r="3"/><path d="M27 27l6 6M33 27l-6 6"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('ultimate', `
      .ultimate-big{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(94vw,480px);padding:8px;border-radius:14px;background:var(--line);touch-action:manipulation;user-select:none}
      .ultimate-sb{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:4px;border-radius:9px;background:var(--card2);transition:background .2s,box-shadow .2s}
      .ultimate-sb.play{background:var(--brand2);box-shadow:0 0 0 3px var(--brand)}
      .ultimate-c{aspect-ratio:1;border:0;padding:0;border-radius:5px;background:var(--card);display:grid;place-items:center;cursor:default}
      .ultimate-sb.play .ultimate-c:empty{cursor:pointer}
      .ultimate-c.last{box-shadow:inset 0 0 0 2px var(--accent2)}
      .ultimate-c svg,.ultimate-ov svg{width:72%;height:72%;fill:none;stroke-width:13;stroke-linecap:round}
      .ultimate-x{stroke:var(--p1)}.ultimate-o{stroke:var(--p2l)}
      .ultimate-ov{position:absolute;inset:0;display:grid;place-items:center;border-radius:9px;background:color-mix(in srgb,var(--card) 70%,transparent);pointer-events:none}
      .ultimate-ov svg{stroke-width:9}
      .ultimate-ov.d{font-weight:700;color:var(--muted);font-size:clamp(14px,4vw,20px)}
      .ultimate-big.won .ultimate-sb.wl{box-shadow:0 0 0 4px var(--ink)}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);
    const pvp = !!api.pvp;
    const PN = { 1: { n: 'Raudonasis', s: '✕', c: 'var(--p1)' }, 2: { n: 'Mėlynasis', s: '◯', c: 'var(--p2l)' } };
    const X_SVG = '<svg viewBox="0 0 100 100" class="ultimate-x"><path d="M22 22l56 56M78 22l-56 56"/></svg>';
    const O_SVG = '<svg viewBox="0 0 100 100" class="ultimate-o"><circle cx="50" cy="50" r="30"/></svg>';
    // Lygiai IQ 90…150: MCTS iteracijų skaičius, laiko riba (ms) ir tyčinių klaidų tikimybė; užduotis (0..9) šiek tiek stiprina.
    const L = api.level, T = api.task;
    const ITERS = Math.round([40, 200, 800, 2500, 8000, 60000][L] * (1 + T * 0.05));
    const TIME = [150, 250, 400, 600, 800, 900][L];
    const ERR = [0.35, 0.15, 0.06, 0, 0, 0][L] * (1 - T * 0.05);
    const L3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

    /* ---------- logika ---------- */
    // būsena: c[81] (lenta*9+langelis), sw[9] (0 vyksta, 1/2 laimėjo, 3 lygiosios), nb (privaloma lenta arba -1), p (kieno ėjimas)
    const mk = () => ({ c: new Int8Array(81), sw: new Int8Array(9), nb: -1, p: 1 });
    const copy = s => ({ c: s.c.slice(), sw: s.sw.slice(), nb: s.nb, p: s.p });
    function line3(get, p) { for (const L of L3) if (get(L[0]) === p && get(L[1]) === p && get(L[2]) === p) return L; return null; }
    function legal(s) {
      const out = [];
      for (let bi = 0; bi < 9; bi++) {
        if (s.sw[bi] || (s.nb >= 0 && s.nb !== bi)) continue;
        for (let k = 0; k < 9; k++) if (!s.c[bi * 9 + k]) out.push(bi * 9 + k);
      }
      return out;
    }
    function apply(s, m) { // grąžina: 0 tęsiama, 1/2 laimėtojas, 3 lygiosios
      const p = s.p, bi = m / 9 | 0, base = bi * 9;
      s.c[m] = p;
      if (line3(k => s.c[base + k], p)) s.sw[bi] = p;
      else { let full = true; for (let k = 0; k < 9; k++) if (!s.c[base + k]) { full = false; break; } if (full) s.sw[bi] = 3; }
      const t = m % 9;
      s.nb = s.sw[t] ? -1 : t;
      s.p = 3 - p;
      if (s.sw[bi] === p && line3(k => s.sw[k], p)) return p;
      let a = 0, z = 0;
      for (let k = 0; k < 9; k++) { const v = s.sw[k]; if (!v) return 0; if (v === 1) a++; else if (v === 2) z++; }
      return a > z ? 1 : z > a ? 2 : 3; // ėjimų nebeliko: daugiau lentų turintis laimi
    }
    function playout(s) {
      let r = 0;
      while (!r) { const ms = legal(s); r = apply(s, ms[Math.random() * ms.length | 0]); }
      return r;
    }
    function mcts(rootS, iters, ms) {
      const t0 = performance.now();
      const rootN = { m: -1, par: null, kids: [], untried: legal(rootS), n: 0, w: 0, by: 3 - rootS.p, res: 0 };
      for (let it = 0; it < iters; it++) {
        if ((it & 63) === 0 && performance.now() - t0 > ms) break;
        let node = rootN; const s = copy(rootS); let res = 0;
        while (!node.untried.length && node.kids.length) { // atranka (UCT)
          const lg = Math.log(node.n);
          let best = null, bv = -1;
          for (const k of node.kids) { const v = k.w / k.n + 1.3 * Math.sqrt(lg / k.n); if (v > bv) { bv = v; best = k; } }
          node = best; res = apply(s, node.m);
        }
        if (node.res) res = node.res;
        else if (node.untried.length) { // išplėtimas
          const j = Math.random() * node.untried.length | 0, m = node.untried[j];
          node.untried[j] = node.untried[node.untried.length - 1]; node.untried.pop();
          const by = s.p; res = apply(s, m);
          const kid = { m, par: node, kids: [], untried: res ? [] : legal(s), n: 0, w: 0, by, res };
          node.kids.push(kid); node = kid;
        }
        if (!res) res = playout(s);
        for (let x = node; x; x = x.par) { x.n++; x.w += res === 3 ? 0.5 : (res === x.by ? 1 : 0); }
      }
      let best = null;
      for (const k of rootN.kids) if (!best || k.n > best.n) best = k;
      return best.m;
    }
    function aiMove() {
      T_.ai++;
      const ms = legal(S);
      for (const m of ms) { const t = copy(S); if (apply(t, m) === 2) return m; } // laimi iškart
      if (Math.random() < ERR) return IQ.pick(ms);
      return mcts(S, ITERS, TIME);
    }

    /* ---------- vaizdas ---------- */
    const S = mk();
    let busy = false, over = false, last = -1, myMoves = 0;
    const big = h('div', { class: 'ultimate-big' });
    const sbs = [], cells = [];
    for (let bi = 0; bi < 9; bi++) {
      const sb = h('div', { class: 'ultimate-sb' });
      for (let k = 0; k < 9; k++) {
        const m = bi * 9 + k;
        cells.push(sb.appendChild(h('button', { class: 'ultimate-c', 'aria-label': `Lenta ${bi + 1}, langelis ${k + 1}`, onclick: () => human(m) })));
      }
      sbs.push(sb); big.append(sb);
    }
    const msg = h('p', { class: 'info' }, pvp ? 'Pradeda Raudonasis (✕) — bet kurioje lentoje.' : 'Tavo ėjimas — gali pradėti bet kurioje lentoje.');
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    root.append(pvp ? turnBar : '', big, msg);
    let winner = 0, nMoves = 0;
    // testams
    const T_ = root._t = { ai: 0, n: () => nMoves, turn: () => S.p - 1, ready: () => !busy && !over && !api.ended, moves: () => legal(S).map(m => [cells[m]]) };
    function draw() {
      const lg = new Set(over || busy ? [] : legal(S).map(m => m / 9 | 0));
      for (let bi = 0; bi < 9; bi++) {
        const sb = sbs[bi];
        sb.classList.toggle('play', lg.has(bi));
        let ov = sb.querySelector('.ultimate-ov');
        if (S.sw[bi] && !ov) {
          ov = h('div', { class: 'ultimate-ov' + (S.sw[bi] === 3 ? ' d' : ''), html: S.sw[bi] === 1 ? X_SVG : S.sw[bi] === 2 ? O_SVG : 'lygu' });
          sb.append(ov);
        }
      }
      cells.forEach((el, m) => {
        const v = S.c[m];
        if (v && !el.firstChild) el.innerHTML = v === 1 ? X_SVG : O_SVG;
        el.classList.toggle('last', m === last);
      });
      const mine = [...S.sw].filter(x => x === 1).length, his = [...S.sw].filter(x => x === 2).length;
      if (pvp) {
        const w = over ? winner : S.p;
        turnSw.style.background = w ? PN[w].c : 'var(--line)'; turnBar.style.borderColor = w ? PN[w].c : 'var(--line)';
        turnTx.textContent = over ? (winner ? 'Laimėjo ' + PN[winner].n + ' ' + PN[winner].s : 'Lygiosios') : 'Eina: ' + PN[S.p].n + ' ' + PN[S.p].s;
        return api.status((over ? 'Žaidimas baigtas' : 'Eina ' + PN[S.p].n) + ` · lentos ✕ ${mine} : ◯ ${his}`);
      }
      api.status((over ? 'Žaidimas baigtas' : busy ? 'Kompiuteris galvoja…' : 'Tavo ėjimas') + ` · lentos ${mine}:${his}`);
    }
    function finish(r) {
      over = true; msg.textContent = 'Žaidimas baigtas.';
      const wl = r === 1 || r === 2 ? line3(k => S.sw[k], r) : null;
      if (wl) { big.classList.add('won'); wl.forEach(k => sbs[k].classList.add('wl')); }
      winner = r === 1 || r === 2 ? r : 0;
      draw();
      const mine = [...S.sw].filter(x => x === 1).length;
      if (pvp) {
        const his = [...S.sw].filter(x => x === 2).length;
        return api.after(900, () => api.end(winner ? 'Laimėjo ' + PN[winner].n + ' (' + PN[winner].s + ') — ' + (wl ? 'trys lentos iš eilės!' : `ėjimų nebeliko, daugiau laimėtų lentų (${Math.max(mine, his)} : ${Math.min(mine, his)}).`)
          : `Lygiosios — ėjimų nebeliko, lentų po lygiai (${mine} : ${his}).`));
      }
      api.after(900, () => r === 1 ? api.win(wl ? 'Laimėjai tris lentas iš eilės!' : 'Ėjimų nebeliko, bet laimėjai daugiau lentų!', (L + 1) * 10 + mine)
        : r === 2 ? api.lose(wl ? 'Kompiuteris laimėjo tris lentas iš eilės.' : 'Ėjimų nebeliko — kompiuteris laimėjo daugiau lentų.')
        : api.end('Lygiosios — ėjimų nebeliko, lentų po lygiai.'));
    }
    function human(m) {
      if (busy || over || api.ended || !legal(S).includes(m)) return;
      nMoves++;
      if (pvp) {
        const p = S.p; last = m;
        const r = apply(S, m);
        if (r) return finish(r);
        msg.textContent = PN[p].n + ' ėjo. Eina ' + PN[S.p].n + ' (' + PN[S.p].s + ') — ' + (S.nb < 0 ? 'bet kurioje neužbaigtoje lentoje.' : 'paryškintoje lentoje.');
        return draw();
      }
      myMoves++; last = m;
      const r = apply(S, m);
      if (r) return finish(r);
      busy = true; draw(); msg.textContent = 'Kompiuteris galvoja…';
      api.after(60, () => {
        const am = aiMove();
        last = am; busy = false;
        const r2 = apply(S, am);
        if (r2) return finish(r2);
        msg.textContent = S.nb < 0 ? 'Gali žaisti bet kurioje neužbaigtoje lentoje.' : 'Tavo ėjimas paryškintoje lentoje.';
        draw();
      });
    }
    draw();
  }
});
