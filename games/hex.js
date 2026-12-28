/* Hex prieš kompiuterį: dviejų atstumų (two-distance) vertinimas + alfa-beta paieška tarp geriausių kandidatų. */
let hexPvpN = 0; // 2 žaidėjų režimo lentos dydis (0 — pagal ekraną: telefone 7, kitur 9)
IQ.register({
  id: 'hex',
  name: 'Hex',
  cat: 'strategija',
  pvp: true,
  desc: 'Sujunk dvi savo lentos puses nenutrūkstama šešiakampių grandine.',
  skill: 'Erdvinis planavimas',
  rules: '<p>Lenta — rombas iš šešiakampių. Tu žaidi <b>raudonais</b> ir turi sujungti <b>viršutinį ir apatinį</b> (raudonus) kraštus, kompiuteris — <b>mėlynais</b> ir jungia <b>kairįjį ir dešinįjį</b> kraštus. Pakaitomis užimate po vieną laisvą langelį. Kas pirmas sujungia savo kraštus nenutrūkstama grandine, laimi. Lygiųjų Hex žaidime nebūna.</p><p>Patarimas: „tiltas“ — du akmenys per vieną langelį įstrižai — beveik visada sujungtas, nes turi du bendrus kaimynus.</p><p>Aukščiausiame lygyje galioja <b>keitimo taisyklė</b>: jei pirmą ėjimą padarysi per arti centro, kompiuteris gali jį „perimti“ — tavo akmuo tampa mėlynu (atspindėtas per įstrižainę), o tu eini dar kartą.</p><p>Valdymas: spausk ant langelio. Jutikliniame ekrane pirmas bakstelėjimas parodo vietą, antras — patvirtina.</p><p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — Raudonasis (jungia viršų ir apačią, pradeda) ir Mėlynasis (jungia kairę ir dešinę) eina paeiliui tame pačiame įrenginyje. Lentos dydį (7×7, 9×9, 11×11) pasirink po lenta. Kad pirmas ėjimas nebūtų per stiprus, Mėlynasis savo pirmu ėjimu gali paspausti „Sukeisti“ — Raudonojo akmuo tampa mėlynu (atspindėtas per įstrižainę), ir vėl eina Raudonasis.</p>',
  unit: 'tšk.',
  icon: '<path d="M14 6l6 3.5v7L14 20l-6-3.5v-7z"/><path d="M26 6l6 3.5v7L26 20l-6-3.5v-7z" fill="currentColor"/><path d="M20 16.5l6 3.5v7l-6 3.5-6-3.5v-7z" fill="currentColor"/><path d="M8 27l6 3.5"/>',
  start(root, api) {
    const { h } = IQ;
    const NS = 'http://www.w3.org/2000/svg';
    // Lygiai IQ 90…150: lentos dydis, vertinimas (1 = trumpiausias kelias, 2 = dviejų atstumų), paieškos gylis,
    // kandidatų skaičius, tyčinių klaidų tikimybė, keitimo taisyklė.
    const L = api.level, T = api.task, pvp = !!api.pvp;
    const PN = { 1: { n: 'Raudonasis', c: 'var(--p1)', d: 'viršų su apačia' }, 2: { n: 'Mėlynasis', c: 'var(--p2l)', d: 'kairę su dešine' } };
    if (pvp && !hexPvpN) hexPvpN = matchMedia('(max-width:520px)').matches ? 7 : 9;
    const P = [
      { n: 5, ev: 1, depth: 1, k: 99, err: 0.45 },
      { n: 6, ev: 1, depth: 1, k: 99, err: 0.2 },
      { n: 7, ev: 2, depth: 1, k: 99, err: 0.06 },
      { n: 8, ev: 2, depth: 2, k: 12, err: 0 },
      { n: 9, ev: 2, depth: 2, k: 20, err: 0 },
      { n: 11, ev: 2, depth: 2, k: 30, err: 0, swap: true }][L];
    P.err *= 1 - T * 0.05;
    const n = pvp ? hexPvpN : P.n, NN = n * n;
    IQ.css('hex', `
      .hex-svg{width:min(96vw,640px);height:auto;touch-action:manipulation;user-select:none}
      .hex-c{fill:var(--card);stroke:var(--line);stroke-width:.06;cursor:pointer}
      .hex-c.p1{fill:var(--p1);cursor:default}.hex-c.p2{fill:var(--p2l);cursor:default}
      .hex-c.ghost{fill:color-mix(in srgb,var(--p1) 40%,var(--card))}
      .hex-c.ghost.g2{fill:color-mix(in srgb,var(--p2l) 40%,var(--card))}
      .hex-ctl{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:6px}
      .hex-c.last{stroke:var(--ink);stroke-width:.14}
      .hex-c.win{stroke:var(--accent2);stroke-width:.18}
      .hex-r{fill:var(--p1)}.hex-b{fill:var(--p2l)}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);

    /* ---------- logika ---------- */
    const NB = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const o = [];
      for (const [dr, dc] of [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, -1]]) {
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < n && cc >= 0 && cc < n) o.push(rr * n + cc);
      }
      NB.push(o);
    }
    // p=1 (raudonas) jungia eilutes 0 ir n-1; p=2 (mėlynas) jungia stulpelius 0 ir n-1
    const onSide = (i, p, s) => p === 1 ? (i / n | 0) === (s ? n - 1 : 0) : i % n === (s ? n - 1 : 0);
    function winPath(b, p) { // grąžina laimėjusią grandinę arba null
      const prev = new Int32Array(NN).fill(-2), q = [];
      for (let i = 0; i < NN; i++) if (b[i] === p && onSide(i, p, 0)) { prev[i] = -1; q.push(i); }
      for (let qi = 0; qi < q.length; qi++) {
        const x = q[qi];
        if (onSide(x, p, 1)) { const path = []; for (let y = x; y >= 0; y = prev[y]) path.push(y); return path; }
        for (const y of NB[x]) if (b[y] === p && prev[y] === -2) { prev[y] = x; q.push(y); }
      }
      return null;
    }
    // atstumas nuo krašto s žaidėjui p kiekvienam laisvam langeliui
    function dist(b, p, s, two) {
      const INF = 999, d = new Int16Array(NN).fill(INF);
      // savo akmenų grupės: tuščių langelių „efektyvūs kaimynai“ per grupes
      const grp = new Int32Array(NN).fill(-1), gAdj = [], gSide = [];
      for (let i = 0; i < NN; i++) if (b[i] === p && grp[i] < 0) {
        const id = gAdj.length, adj = new Set(); let side = false; const st = [i]; grp[i] = id;
        while (st.length) {
          const x = st.pop(); if (onSide(x, p, s)) side = true;
          for (const y of NB[x]) { if (b[y] === p && grp[y] < 0) { grp[y] = id; st.push(y); } else if (!b[y]) adj.add(y); }
        }
        gAdj.push([...adj]); gSide.push(side);
      }
      const nbr = [], touch = new Uint8Array(NN);
      for (let i = 0; i < NN; i++) {
        if (b[i]) { nbr.push(null); continue; }
        const set = new Set(); let t = onSide(i, p, s);
        for (const y of NB[i]) {
          if (!b[y]) set.add(y);
          else if (b[y] === p) { const g = grp[y]; if (gSide[g]) t = true; for (const z of gAdj[g]) if (z !== i) set.add(z); }
        }
        touch[i] = t; nbr.push([...set]);
        if (t) d[i] = 1;
      }
      let changed = true;
      while (changed) {
        changed = false;
        for (let i = 0; i < NN; i++) {
          if (b[i] || touch[i]) continue;
          let m1 = INF, m2 = INF;
          for (const y of nbr[i]) { const v = d[y]; if (v < m1) { m2 = m1; m1 = v; } else if (v < m2) m2 = v; }
          const nv = (two ? m2 : m1) + 1;
          if (nv < d[i]) { d[i] = nv; changed = true; }
        }
      }
      return d;
    }
    function potentials(b, p) { // [min potencialas, kiek langelių jį pasiekia, pot masyvas]
      const a = dist(b, p, 0, P.ev === 2), z = dist(b, p, 1, P.ev === 2);
      let mn = 9999, cnt = 0; const pot = new Int16Array(NN).fill(9999);
      for (let i = 0; i < NN; i++) if (!b[i]) { const v = a[i] + z[i]; pot[i] = v; if (v < mn) { mn = v; cnt = 1; } else if (v === mn) cnt++; }
      return [mn, cnt, pot];
    }
    function evaluate(b, p) { // vertė žaidėjo p požiūriu (ėjimą jau atliko priešininkas)
      const me = potentials(b, p), op = potentials(b, 3 - p);
      return { v: (op[0] - me[0]) * 100 + (me[1] - op[1]), me, op };
    }
    function ordered(b, p, ev) {
      const out = [];
      for (let i = 0; i < NN; i++) if (!b[i]) out.push([i, ev.me[2][i] + ev.op[2][i]]);
      out.sort((x, y) => x[1] - y[1]);
      return out.slice(0, P.k).map(x => x[0]);
    }
    function negamax(b, depth, alpha, beta, p) { // p ruošiasi eiti
      if (winPath(b, 3 - p)) return -100000 - depth;
      const ev = evaluate(b, p);
      if (depth === 0) return ev.v;
      let best = -Infinity;
      for (const m of ordered(b, p, ev)) {
        b[m] = p;
        const v = -negamax(b, depth - 1, -beta, -alpha, 3 - p);
        b[m] = 0;
        if (v > best) best = v;
        if (v > alpha) alpha = v;
        if (alpha >= beta) break;
      }
      return best;
    }
    function aiMove() {
      T_.ai++;
      const empt = []; for (let i = 0; i < NN; i++) if (!b[i]) empt.push(i);
      for (const m of empt) { b[m] = 2; const w = winPath(b, 2); b[m] = 0; if (w) return m; } // laimi iškart
      for (const m of empt) { b[m] = 1; const w = winPath(b, 1); b[m] = 0; if (w) return m; } // blokuoja
      const ev = evaluate(b, 2);
      if (Math.random() < P.err) return IQ.pick(ordered(b, 2, ev).slice(0, 8));
      const cands = P.depth === 1 ? empt : ordered(b, 2, ev);
      let best = -Infinity, bestM = [];
      for (const m of cands) {
        b[m] = 2;
        const v = -negamax(b, P.depth - 1, -Infinity, -best + 1, 1);
        b[m] = 0;
        if (v > best) { best = v; bestM = [m]; } else if (v === best) bestM.push(m);
      }
      return IQ.pick(bestM);
    }

    /* ---------- vaizdas ---------- */
    const SQ = Math.sqrt(3);
    const cx = i => SQ * ((i % n) + (i / n | 0) / 2), cy = i => 1.5 * (i / n | 0);
    const hexPts = (x, y, s) => [0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 180 * (60 * k - 30); return (x + s * Math.cos(a)).toFixed(3) + ',' + (y + s * Math.sin(a)).toFixed(3); }).join(' ');
    const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const TL = [cx(0), cy(0)], TR = [cx(n - 1), cy(n - 1)], BL = [cx(NN - n), cy(NN - n)], BR = [cx(NN - 1), cy(NN - 1)];
    const C = [(TL[0] + BR[0]) / 2, (TL[1] + BR[1]) / 2], k = 1 + 1.7 / (0.75 * (n - 1));
    const ex = p => [C[0] + (p[0] - C[0]) * k, C[1] + (p[1] - C[1]) * k];
    const [tl, tr, bl, br] = [TL, TR, BL, BR].map(ex);
    const xs = [tl[0], tr[0], bl[0], br[0]], ys = [tl[1], bl[1]];
    const pad = .3, vb = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad];
    const svg = el('svg', { viewBox: vb.map(v => v.toFixed(2)).join(' '), class: 'hex-svg', role: 'img', 'aria-label': `Hex lenta ${n}×${n}` });
    const tri = (a, b2, cls) => svg.append(el('polygon', { points: [C, a, b2].map(q => q.join(',')).join(' '), class: cls }));
    tri(tl, tr, 'hex-r'); tri(bl, br, 'hex-r'); tri(tl, bl, 'hex-b'); tri(tr, br, 'hex-b');
    const cells = [];
    for (let i = 0; i < NN; i++) {
      const p = el('polygon', { points: hexPts(cx(i), cy(i), 1), class: 'hex-c' });
      p.addEventListener('click', () => human(i));
      cells.push(svg.appendChild(p));
    }
    const msg = h('p', { class: 'info' }, pvp ? 'Pradeda Raudonasis — junk viršų su apačia.' : 'Tavo ėjimas. Junk viršų su apačia.');
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    let ctl = '', swapBtn = null;
    if (pvp) {
      swapBtn = h('button', { class: 'btn acc', onclick: () => swap() }, 'Sukeisti (keitimo taisyklė)');
      const sizeSel = h('select', { class: 'btn alt', 'aria-label': 'Lentos dydis', onchange: e => { hexPvpN = +e.target.value; api.restart(); } },
        ...[7, 9, 11].map(k => h('option', { value: k }, 'Lenta ' + k + '×' + k)));
      sizeSel.value = n;
      ctl = h('div', { class: 'hex-ctl' }, swapBtn, sizeSel);
    }
    root.append(pvp ? turnBar : '', svg, msg, ctl);

    const b = new Int8Array(NN);
    const coarse = matchMedia('(pointer:coarse)').matches;
    let busy = false, over = false, last = -1, pending = -1, myMoves = 0, who = 1, nMoves = 0, winner = 0;
    // testams: laisvi langeliai (jutikliniame ekrane — du bakstelėjimai) ir, kai galima, keitimo mygtukas
    const T_ = root._t = { ai: 0, n: () => nMoves, turn: () => who - 1, ready: () => !busy && !over && !api.ended,
      moves: () => { const o = []; for (let i = 0; i < NN; i++) if (!b[i]) o.push(coarse ? [cells[i], cells[i]] : [cells[i]]); if (swapOk()) o.push([swapBtn]); return o; } };
    const swapOk = () => pvp && nMoves === 1 && who === 2 && !over;
    function swap() {
      if (!swapOk() || api.ended) return;
      const i = b.findIndex(x => x === 1), r = i / n | 0, c = i % n, j = c * n + r;
      b[i] = 0; b[j] = 2; last = j; pending = -1; who = 1; nMoves++;
      msg.textContent = 'Mėlynasis pasinaudojo keitimo taisykle: akmuo tapo mėlynu. Eina Raudonasis.';
      draw();
    }
    function draw() {
      cells.forEach((c, i) => c.setAttribute('class', 'hex-c' + (b[i] ? ' p' + b[i] : '') + (i === last ? ' last' : '') + (i === pending ? ' ghost' + (who === 2 ? ' g2' : '') : '')));
      if (pvp) {
        swapBtn.style.display = swapOk() ? '' : 'none';
        const w = over ? winner : who;
        turnSw.style.background = PN[w].c; turnBar.style.borderColor = PN[w].c;
        turnTx.textContent = over ? 'Laimėjo ' + PN[w].n : 'Eina: ' + PN[who].n + (who === 1 ? ' ↕' : ' ↔');
        return api.status((over ? 'Žaidimas baigtas' : 'Eina ' + PN[who].n) + ` · ${n}×${n} · ėjimų: ${nMoves}`);
      }
      api.status((over ? 'Žaidimas baigtas' : busy ? 'Kompiuteris galvoja…' : 'Tavo ėjimas') + ` · ${n}×${n} · ėjimų: ${myMoves}`);
    }
    function checkWin(p) {
      const path = winPath(b, p);
      if (!path) return false;
      over = true; busy = false; winner = p; draw();
      msg.textContent = pvp ? 'Kraštai sujungti — laimėjo ' + PN[p].n + '!' : p === 1 ? 'Kraštai sujungti — laimėjai!' : 'Kompiuteris sujungė savo kraštus.';
      path.forEach(i => cells[i].classList.add('win'));
      if (pvp) { api.after(900, () => api.end('Laimėjo ' + PN[p].n + ' — sujungė ' + PN[p].d + '!')); return true; }
      api.after(900, () => p === 1 ? api.win(`Sujungei kraštus per ${myMoves} ėjimų!`, (L + 1) * 20 + Math.max(0, NN - myMoves * 2))
        : api.lose('Kompiuteris sujungė kairę ir dešinę.'));
      return true;
    }
    function human(i) {
      if (busy || over || api.ended || b[i]) return;
      if (coarse && pending !== i) { pending = i; msg.textContent = 'Bakstelėk dar kartą, kad patvirtintum.'; return draw(); }
      if (pvp) {
        const p = who;
        pending = -1; b[i] = p; last = i; nMoves++;
        if (checkWin(p)) return;
        who = 3 - p; msg.textContent = 'Eina ' + PN[who].n + ' — junk ' + PN[who].d + '.' + (swapOk() ? ' Gali ir sukeisti.' : '');
        return draw();
      }
      pending = -1; b[i] = 1; last = i; myMoves++;
      if (checkWin(1)) return;
      busy = true; draw(); msg.textContent = 'Kompiuteris galvoja…';
      api.after(60, () => {
        const r = i / n | 0, c = i % n, mid = (n - 1) / 2;
        if (P.swap && myMoves === 1 && Math.abs(r - mid) + Math.abs(c - mid) <= n / 3) {
          // keitimo taisyklė: akmuo tampa mėlynu, atspindėtas per įstrižainę
          b[i] = 0; const j = c * n + r; b[j] = 2; last = j; busy = false;
          msg.textContent = 'Kompiuteris pasinaudojo keitimo taisykle: tavo akmuo tapo mėlynu. Tavo ėjimas.';
          return draw();
        }
        const m = aiMove();
        b[m] = 2; last = m; busy = false;
        if (checkWin(2)) return;
        msg.textContent = 'Tavo ėjimas.';
        draw();
      });
    }
    draw();
  }
});
