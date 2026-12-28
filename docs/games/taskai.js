/* Taškai ir langeliai (Dots and Boxes) prieš kompiuterį: saugūs ėjimai, grandinių kontrolė, žaidimo pabaigos paieška. */
let taskaiPvpN = 4; // 2 žaidėjų režimo lentos dydis (langelių)
IQ.register({
  id: 'taskai',
  name: 'Taškai ir langeliai',
  cat: 'strategija',
  pvp: true,
  desc: 'Junk taškus brūkšniais ir uždaryk daugiau langelių nei kompiuteris.',
  skill: 'Strateginis planavimas',
  rules: '<p>Pakaitomis brėžiate po vieną brūkšnį tarp dviejų gretimų taškų (gulsčiai arba stačiai). Kas nubrėžia ketvirtąją langelio kraštinę, tas langelį <b>uždaro</b> (jis nusidažo jo spalva) ir <b>eina dar kartą</b>. Kai visi brūkšniai nubrėžti, laimi tas, kuris uždarė daugiau langelių.</p><p>Patarimas: nebrėžk trečiosios langelio kraštinės — taip dovanoji langelį. Žaidimo pabaigoje stenkis, kad ilgas grandines atiduoti tektų priešininkui.</p><p>Valdymas: spausk tarp dviejų taškų (bet kur šalia brūkšnio).</p><p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — Raudonasis (pradeda) ir Mėlynasis brėžia paeiliui tame pačiame įrenginyje; uždaręs langelį eini dar kartą. Lentos dydį (3×3–6×6) pasirink po lenta. Kieno eilė, rodo juosta virš lentos.</p>',
  unit: 'lang.',
  icon: '<circle cx="8" cy="8" r="2" fill="currentColor"/><circle cx="20" cy="8" r="2" fill="currentColor"/><circle cx="32" cy="8" r="2" fill="currentColor"/><circle cx="8" cy="20" r="2" fill="currentColor"/><circle cx="20" cy="20" r="2" fill="currentColor"/><circle cx="32" cy="20" r="2" fill="currentColor"/><circle cx="8" cy="32" r="2" fill="currentColor"/><circle cx="20" cy="32" r="2" fill="currentColor"/><circle cx="32" cy="32" r="2" fill="currentColor"/><path d="M8 8h12v12H8zM20 20h12M32 20v12"/><rect x="10.5" y="10.5" width="7" height="7" fill="currentColor" stroke="none" opacity=".45"/>',
  start(root, api) {
    const { h } = IQ;
    const NS = 'http://www.w3.org/2000/svg';
    // Lygiai IQ 90…150: lentos dydis (langelių), tikimybė paimti dovanotą langelį, tikimybė rinktis saugų ėjimą,
    // ar atiduoda mažiausiai (min), ar naudoja dvigubo atidavimo triuką (dd), iki kiek saugių ėjimų skaičiuoja pabaigą (search).
    const L = api.level, T = api.task, pvp = !!api.pvp;
    const PN = { 1: { n: 'Raudonasis', c: 'var(--p1)' }, 2: { n: 'Mėlynasis', c: 'var(--p2l)' } };
    const P = [
      { n: 3, cap: 0.6, safe: 0.45, min: false, dd: false, search: 0 },
      { n: 4, cap: 0.85, safe: 0.8, min: false, dd: false, search: 0 },
      { n: 4, cap: 1, safe: 1, min: true, dd: false, search: 0 },
      { n: 4, cap: 1, safe: 1, min: true, dd: true, search: 0 },
      { n: 5, cap: 1, safe: 1, min: true, dd: true, search: 10 },
      { n: 6, cap: 1, safe: 1, min: true, dd: true, search: 14 }][L];
    P.cap = Math.min(1, P.cap + T * 0.02); P.safe = Math.min(1, P.safe + T * 0.02);
    const N = pvp ? taskaiPvpN : P.n, HN = (N + 1) * N, NE = HN + N * (N + 1);
    IQ.css('taskai', `
      .taskai-svg{width:min(94vw,520px);height:auto;touch-action:manipulation;user-select:none}
      .taskai-e{stroke:var(--line);stroke-width:.07;stroke-linecap:round;stroke-dasharray:.08 .14}
      .taskai-e.on{stroke:var(--ink);stroke-width:.12;stroke-dasharray:none}
      .taskai-e.last{stroke:var(--accent);animation:taskai-flash .5s}
      @keyframes taskai-flash{from{stroke-width:.3}}
      .taskai-hit{fill:transparent;cursor:pointer}
      .taskai-hit.on{cursor:default}
      .taskai-box{opacity:0;transition:opacity .3s}
      .taskai-box.o1{fill:var(--p1);opacity:.55}.taskai-box.o2{fill:var(--p2l);opacity:.55}
      .taskai-dot{fill:var(--ink)}
      .taskai-sc{display:flex;gap:22px;font-weight:700;font-size:18px}
      .taskai-sc i{display:inline-block;width:14px;height:14px;border-radius:4px;margin-right:6px;vertical-align:-1px}
      .taskai-sc .on{outline:2px solid var(--accent);outline-offset:3px;border-radius:999px;padding:0 6px}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);

    /* ---------- struktūra ---------- */
    const Hid = (r, c) => r * N + c, Vid = (r, c) => HN + r * (N + 1) + c;
    const boxEdges = [], edgeBoxes = Array.from({ length: NE }, () => []);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const b = r * N + c, es = [Hid(r, c), Hid(r + 1, c), Vid(r, c), Vid(r, c + 1)];
      boxEdges.push(es); es.forEach(e => edgeBoxes[e].push(b));
    }
    const E = new Uint8Array(NE), owner = new Int8Array(N * N);
    const sides = (E, b) => { const s = boxEdges[b]; return E[s[0]] + E[s[1]] + E[s[2]] + E[s[3]]; };
    const completes = (E, e) => edgeBoxes[e].filter(b => sides(E, b) === 3).length;
    const isSafe = (E, e) => !E[e] && edgeBoxes[e].every(b => sides(E, b) <= 1);
    const free = E => { const o = []; for (let e = 0; e < NE; e++) if (!E[e]) o.push(e); return o; };
    function giveCount(E0, e) { // kiek langelių priešininkas paimtų godžiai po ėjimo e
      const E = E0.slice(); E[e] = 1;
      let n = 0, found = true;
      while (found) {
        found = false;
        for (let x = 0; x < NE; x++) if (!E[x]) { const k = completes(E, x); if (k) { E[x] = 1; n += k; found = true; } }
      }
      return n;
    }
    function comps(E, skip) { // neuždarytų langelių komponentės (sujungtos nenubrėžtomis kraštinėmis)
      const seen = new Uint8Array(N * N), out = [];
      for (let b = 0; b < N * N; b++) {
        if (seen[b] || sides(E, b) === 4 || (skip && skip.has(b))) continue;
        let n = 0; const st = [b]; seen[b] = 1;
        while (st.length) {
          const x = st.pop(); n++;
          for (const e of boxEdges[x]) if (!E[e]) for (const y of edgeBoxes[e]) if (!seen[y] && !(skip && skip.has(y))) { seen[y] = 1; st.push(y); }
        }
        out.push(n);
      }
      return out.sort((a, b) => a - b);
    }
    const memoV = new Map();
    function V(list) { // grynasis rezultatas žaidėjui, kuris privalo atidaryti vieną iš grandinių
      if (!list.length) return 0;
      const key = list.join(',');
      if (memoV.has(key)) return memoV.get(key);
      let best = -Infinity;
      for (let i = 0; i < list.length; i++) {
        if (i && list[i] === list[i - 1]) continue;
        const Ln = list[i], rest = list.slice(0, i).concat(list.slice(i + 1)), vr = V(rest);
        let recv = Ln + vr;
        if (Ln >= 3) recv = Math.max(recv, Ln - 4 - vr);
        best = Math.max(best, -recv);
      }
      memoV.set(key, best);
      return best;
    }
    let nodes = 0;
    function safeSearch(E, memo) { // grąžina [vertė ėjančiajam, ėjimas]
      const safe = free(E).filter(e => isSafe(E, e));
      if (!safe.length) return [V(comps(E)), -1];
      const key = E.join('');
      if (memo.has(key)) return memo.get(key);
      if (++nodes > 40000) return [0, safe[0]];
      let best = [-Infinity, safe[0]];
      for (const e of safe) {
        E[e] = 1; const v = -safeSearch(E, memo)[0]; E[e] = 0;
        if (v > best[0]) best = [v, e];
      }
      memo.set(key, best);
      return best;
    }
    function chain2(E, e) { // ar e — dviejų langelių grandinės pradžia; grąžina {b, b2, f}
      const bs = edgeBoxes[e], b = bs.find(x => sides(E, x) === 3), b2 = bs.find(x => x !== b);
      if (b2 == null || sides(E, b2) !== 2) return null;
      const f = boxEdges[b2].find(x => !E[x] && x !== e);
      const b3 = edgeBoxes[f].find(x => x !== b2);
      if (b3 != null && sides(E, b3) >= 2) return null;
      return { b, b2, f };
    }
    function aiMove() {
      T_.ai++;
      const fr = free(E);
      const caps = fr.filter(e => completes(E, e) > 0).sort((a, b) => completes(E, b) - completes(E, a));
      const safe = fr.filter(e => isSafe(E, e));
      if (caps.length && Math.random() < P.cap) {
        if (P.dd && !safe.length) {
          const info = caps.map(e => chain2(E, e));
          const other = caps.filter((e, i) => !info[i]);
          if (other.length) return other[0];
          if (caps.length === 1) {
            const c = info[0], rest = comps(E, new Set([c.b, c.b2]));
            if (rest.length && V(rest) < -2) return c.f; // dvigubas atidavimas: išlaikom kontrolę
          }
        }
        return caps[0];
      }
      if (safe.length && Math.random() < P.safe) {
        if (P.search && safe.length <= P.search) { nodes = 0; const r = safeSearch(E.slice(), new Map()); if (r[1] >= 0) return r[1]; }
        return IQ.pick(safe);
      }
      const pool = fr.filter(e => !completes(E, e));
      const cand = pool.length ? pool : fr;
      if (!P.min) return IQ.pick(cand);
      let best = [], bv = Infinity;
      for (const e of cand) {
        const v = giveCount(E, e) * 2 - (edgeBoxes[e].length === 2 ? 1 : 0); // lygiomis — vidinis brūkšnys
        if (v < bv) { bv = v; best = [e]; } else if (v === bv) best.push(e);
      }
      return IQ.pick(best);
    }

    /* ---------- vaizdas ---------- */
    const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const M = 0.45;
    const svg = el('svg', { viewBox: `${-M} ${-M} ${N + 2 * M} ${N + 2 * M}`, class: 'taskai-svg', role: 'img', 'aria-label': `Lenta ${N}×${N} langelių` });
    const boxEls = [], lineEls = [], hitEls = [];
    for (let b = 0; b < N * N; b++) boxEls.push(svg.appendChild(el('rect', { x: b % N + .08, y: (b / N | 0) + .08, width: .84, height: .84, rx: .08, class: 'taskai-box' })));
    const ends = e => e < HN ? [e % N, e / N | 0, e % N + 1, e / N | 0] : (x => [x % (N + 1), x / (N + 1) | 0, x % (N + 1), (x / (N + 1) | 0) + 1])(e - HN);
    for (let e = 0; e < NE; e++) {
      const [x1, y1, x2, y2] = ends(e);
      lineEls.push(svg.appendChild(el('line', { x1, y1, x2, y2, class: 'taskai-e' })));
    }
    for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) svg.append(el('circle', { cx: c, cy: r, r: .1, class: 'taskai-dot' }));
    for (let e = 0; e < NE; e++) { // rombai, dengiantys visą lentą — patogu bakstelėti
      const [x1, y1, x2, y2] = ends(e), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, hz = y1 === y2;
      const pts = hz ? [[x1, y1], [mx, my - .5], [x2, y2], [mx, my + .5]] : [[x1, y1], [mx + .5, my], [x2, y2], [mx - .5, my]];
      const p = el('polygon', { points: pts.map(q => q.join(',')).join(' '), class: 'taskai-hit' });
      p.addEventListener('click', () => human(e));
      hitEls.push(svg.appendChild(p));
    }
    const sc1 = h('b', null, '0'), sc2 = h('b', null, '0');
    const msg = h('p', { class: 'info' }, pvp ? 'Pradeda Raudonasis — nubrėžk brūkšnį.' : 'Tavo ėjimas — nubrėžk brūkšnį.');
    const lab1 = h('span', null, h('i', { style: { background: 'var(--p1)' } }), pvp ? 'Raudonasis ' : 'Tu ', sc1);
    const lab2 = h('span', null, h('i', { style: { background: 'var(--p2l)' } }), pvp ? 'Mėlynasis ' : 'Kompiuteris ', sc2);
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    let sizeSel = '';
    if (pvp) {
      sizeSel = h('select', { class: 'btn alt', 'aria-label': 'Lentos dydis', onchange: e => { taskaiPvpN = +e.target.value; api.restart(); } },
        ...[3, 4, 5, 6].map(k => h('option', { value: k }, 'Lenta ' + k + '×' + k)));
      sizeSel.value = N;
    }
    root.append(pvp ? turnBar : '', h('div', { class: 'taskai-sc' }, lab1, lab2), svg, msg, sizeSel);

    let busy = false, over = false, last = -1, who = 1, nMoves = 0;
    // testams
    const T_ = root._t = { ai: 0, n: () => nMoves, turn: () => who - 1, ready: () => !busy && !over && !api.ended, moves: () => free(E).map(e => [hitEls[e]]) };
    const score = p => owner.filter(x => x === p).length;
    function draw() {
      for (let e = 0; e < NE; e++) { lineEls[e].classList.toggle('on', !!E[e]); lineEls[e].classList.toggle('last', e === last); hitEls[e].classList.toggle('on', !!E[e]); }
      for (let b = 0; b < N * N; b++) boxEls[b].setAttribute('class', 'taskai-box' + (owner[b] ? ' o' + owner[b] : ''));
      sc1.textContent = score(1); sc2.textContent = score(2);
      if (pvp) {
        const a = score(1), z = score(2), c = over ? (a > z ? 1 : z > a ? 2 : 0) : who;
        lab1.classList.toggle('on', !over && who === 1); lab2.classList.toggle('on', !over && who === 2);
        turnSw.style.background = c ? PN[c].c : 'var(--line)'; turnBar.style.borderColor = c ? PN[c].c : 'var(--line)';
        turnTx.textContent = over ? (c ? 'Laimėjo ' + PN[c].n : 'Lygiosios') : 'Eina: ' + PN[who].n;
        return api.status((over ? 'Žaidimas baigtas' : 'Eina ' + PN[who].n) + ` · ${a}:${z}`);
      }
      api.status((over ? 'Žaidimas baigtas' : busy ? 'Kompiuterio ėjimas…' : 'Tavo ėjimas') + ` · ${score(1)}:${score(2)}`);
    }
    function play(e, p) { // grąžina uždarytų langelių skaičių
      E[e] = 1; last = e;
      let k = 0;
      for (const b of edgeBoxes[e]) if (sides(E, b) === 4) { owner[b] = p; k++; }
      return k;
    }
    function checkEnd() {
      if (E.some(x => !x)) return false;
      over = true; busy = false; draw(); msg.textContent = 'Visi brūkšniai nubrėžti.';
      const a = score(1), b = score(2);
      if (pvp) { api.after(600, () => api.end(a === b ? `Lygiosios: po ${a} langelių.` : 'Laimėjo ' + PN[a > b ? 1 : 2].n + ` — ${Math.max(a, b)} : ${Math.min(a, b)} langelių.`)); return true; }
      api.after(600, () => a > b ? api.win(`Uždarei ${a} langelių iš ${N * N}!`, a)
        : a < b ? api.lose(`Kompiuteris uždarė ${b}, tu — ${a}.`) : api.end(`Lygiosios: po ${a} langelių.`));
      return true;
    }
    function aiTurn() {
      const e = aiMove();
      const k = play(e, 2);
      draw();
      if (checkEnd()) return;
      if (k) { msg.textContent = 'Kompiuteris uždarė langelį ir eina dar kartą…'; api.after(420, aiTurn); return; }
      busy = false; msg.textContent = 'Tavo ėjimas.'; draw();
    }
    function human(e) {
      if (busy || over || api.ended || E[e]) return;
      nMoves++;
      if (pvp) {
        const p = who, k = play(e, p);
        if (!k) who = 3 - p;
        draw();
        if (checkEnd()) return;
        msg.textContent = k ? PN[p].n + ' uždarė langelį ir eina dar kartą!' : 'Eina ' + PN[who].n + '.';
        return;
      }
      const k = play(e, 1);
      draw();
      if (checkEnd()) return;
      if (k) { msg.textContent = 'Uždarei langelį — eik dar kartą!'; return; }
      busy = true; msg.textContent = 'Kompiuteris galvoja…'; draw();
      api.after(380, aiTurn);
    }
    draw();
  }
});
