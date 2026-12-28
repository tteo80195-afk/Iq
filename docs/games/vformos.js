/* Formos ir spalvos — vaikų figūrų, spalvų, kūnų ir simetrijos žaidimas (5–10 m.). */
(function () {
  'use strict';
  // ---- Vaikų raundas: n klausimų, už teisingą atsakymą iš pirmo karto – žvaigždutė ----
  function kidRound(P, root, api, o) {
    const { h } = IQ;
    IQ.css(P + '-round', `
      .${P}-w{width:min(100%,760px);display:flex;flex-direction:column;align-items:center;gap:12px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
      .${P}-dots{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}
      .${P}-dot{width:28px;height:28px;fill:none;stroke:var(--line);stroke-width:2;stroke-linejoin:round}
      .${P}-dot.c{stroke:var(--c,var(--brand));stroke-width:2.6}
      .${P}-dot.g{fill:#ffc531;stroke:#e09a00}
      .${P}-dot.m{fill:var(--card2);stroke:var(--muted)}
      .${P}-q{font-size:clamp(20px,5vw,26px);font-weight:700;text-align:center;line-height:1.25;max-width:640px}
      .${P}-show{width:100%;display:flex;justify-content:center}
      .${P}-o{display:grid;gap:clamp(8px,2.4vw,14px);width:100%;max-width:680px}
      .${P}-b{min-height:72px;border:3px solid var(--line);background:var(--card);border-radius:18px;padding:6px;display:flex;align-items:center;justify-content:center;font-size:clamp(28px,8vw,40px);font-weight:800;color:var(--ink);box-shadow:0 3px 0 var(--line);transition:transform .12s}
      .${P}-b:active{transform:translateY(2px)}
      .${P}-b svg{display:block;width:100%;height:auto;max-width:150px}
      .${P}-b.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 18%,var(--card));box-shadow:0 3px 0 var(--good)}
      .${P}-b.no{border-color:var(--bad);opacity:.45;animation:${P}-sh .35s}
      .${P}-b.hint{animation:${P}-pop .5s 2}
      .${P}-fb{min-height:34px;font-size:clamp(20px,5vw,26px);font-weight:800;text-align:center}
      .${P}-fb.g{color:var(--good)}.${P}-fb.b{color:var(--bad)}
      @keyframes ${P}-sh{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
      @keyframes ${P}-pop{50%{transform:scale(1.07)}}`);
    const PRAISE = ['Šaunuolis!', 'Puiku!', 'Teisingai!', 'Valio!', 'Nuostabu!', 'Taip ir yra!'];
    const dots = h('div', { class: P + '-dots', 'aria-hidden': 'true' });
    const txt = h('div', { class: P + '-q' });
    const show = h('div', { class: P + '-show' });
    const grid = h('div', { class: P + '-o' });
    const fb = h('div', { class: P + '-fb', 'aria-live': 'polite' });
    root.append(h('div', { class: P + '-w' }, dots, txt, show, grid, fb));
    let qi = 0, stars = 0, wrong = 0, lock = false, cur = null, btns = [];
    const res = [];
    const STAR = 'M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.1l1.5-7L2 9.3l7-.8z';
    const drawDots = () => { dots.innerHTML = Array.from({ length: o.n }, (_, k) => `<svg class="${P}-dot ${res[k] === 1 ? 'g' : res[k] === 0 ? 'm' : k === qi ? 'c' : ''}" viewBox="0 0 24 24"><path d="${STAR}"/></svg>`).join(''); };
    const stat = () => api.status(`Klausimas ${Math.min(qi + 1, o.n)}/${o.n} · ★ ${stars} · reikia ${o.need}`);
    const say = (t, good) => { fb.textContent = t; fb.className = P + '-fb ' + (good ? 'g' : 'b'); };
    function ask() {
      lock = false; wrong = 0; say('', true);
      const q = cur = o.gen(qi);
      txt.textContent = q.text;
      show.innerHTML = ''; show.style.display = q.show ? '' : 'none';
      if (q.show) show.append(q.show);
      const opts = q.keep ? q.opts.slice() : IQ.shuffle(q.opts.slice());
      grid.innerHTML = '';
      grid.style.gridTemplateColumns = `repeat(${q.cols || (opts.length <= 4 ? opts.length : 3)},minmax(0,1fr))`;
      grid.style.maxWidth = q.maxW || '';
      btns = opts.map((op, k) => {
        const b = h('button', { class: P + '-b', 'aria-label': op.aria || ('Atsakymas ' + (k + 1)), onclick: () => choose(b) }, op.c);
        if (op.style) Object.assign(b.style, op.style);
        b._ok = !!op.ok; grid.append(b); return b;
      });
      drawDots(); stat();
      if (q.onShow) q.onShow(show, () => cur === q && !lock);
    }
    function choose(b) {
      if (lock || api.ended || b.disabled) return;
      if (b._ok) {
        lock = true; b.classList.add('ok');
        if (!wrong) { stars++; res[qi] = 1; say(IQ.pick(PRAISE), true); } else { res[qi] = 0; say('Dabar teisingai!', true); }
        next(cur.after || 1000);
      } else {
        wrong++; b.classList.add('no'); b.disabled = true;
        const left = btns.filter(x => !x.disabled);
        if (wrong >= 2 || left.length <= 1) {
          lock = true; res[qi] = 0;
          btns.filter(x => x._ok).forEach(x => x.classList.add('ok', 'hint'));
          say(cur.explain ? 'Štai: ' + cur.explain : 'Štai teisingas atsakymas.', false);
          next(cur.explain ? 2600 : 1900);
        } else say('Beveik! Pabandyk dar.', false);
      }
      stat();
    }
    function next(ms) {
      drawDots();
      api.after(ms, () => {
        qi++;
        if (qi < o.n) return ask();
        drawDots(); stat();
        if (stars >= o.need) api.win(`Surinkai ${stars} iš ${o.n} žvaigždučių! Šaunuolis!`, stars);
        else api.lose(`Surinkai ${stars} iš ${o.n} žvaigždučių, o reikia bent ${o.need}. Nieko tokio – pabandyk dar kartą!`, stars);
      });
    }
    api.key(e => { const k = +e.key; if (k >= 1 && k <= btns.length) { e.preventDefault(); btns[k - 1].click(); } });
    root._kid = { get q() { return cur; }, get btns() { return btns; }, get qi() { return qi; } };
    ask();
  }
  const R = (a, b) => a + IQ.rand(b - a + 1);
  const O = '#3b2f3a';
  // Spalvos: pavadinimas galininku (vyr. / mot. giminė)
  const COL = [
    { k: 'raudona', c: '#e53935', m: 'raudoną', f: 'raudoną' },
    { k: 'mėlyna', c: '#1e6fe0', m: 'mėlyną', f: 'mėlyną' },
    { k: 'geltona', c: '#fdd835', m: 'geltoną', f: 'geltoną' },
    { k: 'žalia', c: '#2eaa4f', m: 'žalią', f: 'žalią' },
    { k: 'oranžinė', c: '#fb8c00', m: 'oranžinį', f: 'oranžinę' },
    { k: 'violetinė', c: '#8e44ad', m: 'violetinį', f: 'violetinę' },
    { k: 'rožinė', c: '#f48fb1', m: 'rožinį', f: 'rožinę' }
  ];
  const poly = (k, r, a0 = -90, cx = 50, cy = 50) => Array.from({ length: k }, (_, i) => { const a = (a0 + i * 360 / k) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const P = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  const star = r => { const o = []; for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? r * 0.45 : r; o.push([50 + q * Math.cos(a), 52 + q * Math.sin(a)]); } return o; };
  // Plokščios figūros: d(r) – kelias, kai „spindulys“ r; g – giminė; rot – ar galima sukti
  const SH = {
    apskritimas: { m: 'apskritimą', g: 'm', rot: 0, d: r => `M${50 - r} 50a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z` },
    kvadratas: { m: 'kvadratą', g: 'm', rot: 0, d: r => P([[50 - r * .82, 50 - r * .82], [50 + r * .82, 50 - r * .82], [50 + r * .82, 50 + r * .82], [50 - r * .82, 50 + r * .82]]) },
    trikampis: { m: 'trikampį', g: 'm', rot: 1, d: r => P(poly(3, r * 1.1, -90, 50, 56)) },
    staciakampis: { m: 'stačiakampį', g: 'm', rot: 1, d: r => P([[50 - r, 50 - r * .55], [50 + r, 50 - r * .55], [50 + r, 50 + r * .55], [50 - r, 50 + r * .55]]) },
    ovalas: { m: 'ovalą', g: 'm', rot: 1, d: r => `M${50 - r} 50a${r} ${r * .6} 0 1 0 ${2 * r} 0a${r} ${r * .6} 0 1 0 ${-2 * r} 0Z` },
    zvaigzde: { m: 'žvaigždę', g: 'f', rot: 2, d: r => P(star(r * 1.05)) },
    sirdele: { m: 'širdelę', g: 'f', rot: 2, d: r => { const s = r / 40; const f = (x, y) => (50 + (x - 50) * s).toFixed(1) + ' ' + (50 + (y - 50) * s).toFixed(1); return `M${f(50, 86)}C${f(16, 62)} ${f(6, 40)} ${f(18, 24)}C${f(30, 10)} ${f(46, 16)} ${f(50, 30)}C${f(54, 16)} ${f(70, 10)} ${f(82, 24)}C${f(94, 40)} ${f(84, 62)} ${f(50, 86)}Z`; } },
    rombas: { m: 'rombą', g: 'm', rot: 0, d: r => P([[50, 50 - r], [50 + r * .62, 50], [50, 50 + r], [50 - r * .62, 50]]) }
  };
  const tile = inner => { const d = document.createElement('div'); d.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`; return d.firstChild; };
  const shapeSvg = it => `<path d="${SH[it.sh].d(it.big ? 40 : 22)}" fill="${COL[it.col].c}" stroke="${O}" stroke-width="3" stroke-linejoin="round" transform="rotate(${it.rot || 0} 50 50)"/>`;
  const randRot = sh => SH[sh].rot === 1 ? R(-60, 60) : SH[sh].rot === 2 ? R(-35, 35) : 0;

  // ---------- 1) figūra / spalva / dydis ----------
  function qAttr(L, t) {
    let shapes, cols, attrs, n;
    if (L === 0) { shapes = ['apskritimas', 'kvadratas', 'trikampis']; cols = [0, 1, 2, 3]; attrs = [IQ.pick(['sh', 'col'])]; n = t < 5 ? 3 : 4; }
    else if (L === 1) { shapes = ['apskritimas', 'kvadratas', 'trikampis', 'staciakampis', 'ovalas', 'zvaigzde', 'sirdele']; cols = [0, 1, 2, 3, 4, 5, 6]; attrs = Math.random() < 0.3 ? ['sh'] : ['sh', 'col']; n = t < 5 ? 4 : 5; }
    else { shapes = Object.keys(SH); cols = [0, 1, 2, 3, 4, 5, 6]; attrs = ['big', 'col', 'sh']; n = 6; }
    const rot = L >= 2;
    const mk = () => ({ sh: IQ.pick(shapes), col: IQ.pick(cols), big: L < 2 ? true : Math.random() < 0.5 });
    const target = mk();
    const match = it => attrs.every(a => it[a] === target[a]);
    const key = it => it.sh + it.col + it.big;
    const items = [target], keys = new Set([key(target)]);
    const add = it => { if (!match(it) && !keys.has(key(it))) { items.push(it); keys.add(key(it)); } };
    // Kai kurie klaidingi skiriasi tik vienu požymiu (taip įdomiau)
    for (let g = 0; g < 200 && items.length < n; g++) {
      const it = mk();
      if (attrs.length > 1 && g < 60) { Object.assign(it, target); const a = IQ.pick(attrs); if (a === 'big') it.big = !it.big; else if (a === 'col') it.col = IQ.pick(cols); else it.sh = IQ.pick(shapes); }
      if (L === 0 && attrs[0] === 'sh' && items.length < shapes.length) { if (items.some(x => x.sh === it.sh)) continue; }
      if (L === 0 && attrs[0] === 'col' && items.some(x => x.col === it.col)) continue;
      add(it);
    }
    if (L >= 2 && !items.some(x => x.big !== target.big)) { // abu dydžiai turi būti matomi
      const j = items.findIndex((x, i) => i && !keys.has(x.sh + x.col + !x.big));
      if (j > 0) items[j].big = !items[j].big;
    }
    items.forEach(it => { it.rot = rot ? randRot(it.sh) : 0; });
    const S = SH[target.sh], C = COL[target.col], g = S.g;
    const words = attrs.length === 1 ? (attrs[0] === 'sh' ? S.m : C.f + ' figūrą')
      : (attrs.includes('big') ? (target.big ? (g === 'f' ? 'didelę ' : 'didelį ') : 'mažą ') : '') + C[g] + ' ' + S.m;
    return { text: 'Rask ' + words + '.', cols: n === 4 ? 2 : 3, maxW: n === 4 ? '360px' : '520px', opts: items.map(it => ({ c: tile(shapeSvg(it)), ok: match(it), aria: (it.big ? 'didelis ' : 'mažas ') + COL[it.col].k + ' ' + it.sh })) };
  }

  // ---------- 2) erdviniai kūnai ----------
  const shade = (c, a) => `<path d="${c}" fill="#000" opacity="${a}" stroke="none"/>`;
  const SOL = {
    rutulys: { m: 'rutulį', d: c => `<circle cx="50" cy="52" r="36" fill="${c}"/><path d="M86 52a36 36 0 0 1-72 0a36 18 0 0 0 72 0z" fill="#000" opacity=".16" stroke="none"/><ellipse cx="38" cy="38" rx="10" ry="7" fill="#fff" opacity=".55" stroke="none"/><circle cx="50" cy="52" r="36" fill="none"/>` },
    kubas: { m: 'kubą', d: c => `<path d="M18 38H62V82H18Z" fill="${c}"/><path d="M18 38L36 20H80L62 38Z" fill="${c}"/><path d="M18 38L36 20H80L62 38Z" fill="#fff" opacity=".35"/><path d="M62 38L80 20V64L62 82Z" fill="${c}"/>${shade('M62 38L80 20V64L62 82Z', .25)}` },
    gretasienis: { m: 'stačiakampį gretasienį', d: c => `<path d="M8 46H70V80H8Z" fill="${c}"/><path d="M8 46L26 30H88L70 46Z" fill="${c}"/><path d="M8 46L26 30H88L70 46Z" fill="#fff" opacity=".35"/><path d="M70 46L88 30V64L70 80Z" fill="${c}"/>${shade('M70 46L88 30V64L70 80Z', .25)}` },
    cilindras: { m: 'cilindrą', d: c => `<path d="M22 24V78A28 10 0 0 0 78 78V24Z" fill="${c}"/>${shade('M62 24V87A28 10 0 0 0 78 78V24Z', .16)}<ellipse cx="50" cy="24" rx="28" ry="10" fill="${c}"/><ellipse cx="50" cy="24" rx="28" ry="10" fill="#fff" opacity=".35"/>` },
    kugis: { m: 'kūgį', d: c => `<path d="M50 10L20 78A30 10 0 0 0 80 78Z" fill="${c}"/>${shade('M50 10L80 78A30 10 0 0 1 58 88Z', .18)}<path d="M20 78A30 10 0 0 1 80 78" fill="none" stroke-dasharray="4 4" stroke-width="1.6"/>` },
    piramide: { m: 'piramidę', d: c => `<path d="M50 10L12 70L46 86Z" fill="${c}"/><path d="M50 10L46 86L88 70Z" fill="${c}"/>${shade('M50 10L46 86L88 70Z', .22)}<path d="M12 70L56 58L88 70M56 58L50 10" fill="none" stroke-dasharray="4 4" stroke-width="1.6"/>` }
  };
  const solidSvg = (k, col) => `<g stroke="${O}" stroke-width="2.5" stroke-linejoin="round">${SOL[k].d(COL[col].c)}</g>`;
  function qSolid(L, t) {
    const pool = L >= 5 ? Object.keys(SOL) : Object.keys(SOL).filter(k => k !== 'gretasienis');
    const n = t < 5 ? 4 : 5, ks = IQ.shuffle(pool.slice()).slice(0, n), target = ks[0];
    const cols = IQ.shuffle([0, 1, 3, 4, 5, 6, 2]);
    return { text: `Rask ${SOL[target].m}.`, cols: n === 4 ? 2 : 3, maxW: n === 4 ? '360px' : '520px', opts: ks.map((k, i) => ({ c: tile(solidSvg(k, cols[i])), ok: k === target, aria: k })) };
  }
  // Kūnų savybės: [klausimas, tinka(k)]
  const PROPS = [
    ['Kuris kūnas turi 6 vienodas kvadrato formos sienas?', k => k === 'kubas'],
    ['Kuris kūnas turi tik vieną viršūnę?', k => k === 'kugis'],
    ['Kuris kūnas neturi nei briaunų, nei viršūnių ir rieda į visas puses?', k => k === 'rutulys'],
    ['Kurio kūno dvi sienos (pagrindai) yra skrituliai, o pats jis gali riedėti?', k => k === 'cilindras'],
    ['Kurio kūno šoninės sienos yra trikampiai?', k => k === 'piramide'],
    ['Kuris kūnas turi 6 stačiakampio formos sienas, bet ne visos jos kvadratai?', k => k === 'gretasienis']
  ];
  function qSolidProp(L, t) {
    const pool = L >= 5 ? Object.keys(SOL) : Object.keys(SOL).filter(k => k !== 'gretasienis');
    const props = PROPS.filter(p => pool.some(p[1]));
    const [text, ok] = IQ.pick(props);
    const target = pool.find(ok), others = IQ.shuffle(pool.filter(k => !ok(k)));
    const n = L >= 5 && t >= 5 ? 5 : 4, ks = [target, ...others.slice(0, n - 1)];
    // gretasienį visada rodom kartu su kubu (ir atvirkščiai), kad klausimas būtų apgalvotas
    const cols = IQ.shuffle([0, 1, 3, 4, 5, 6]);
    return { text, cols: n === 4 ? 2 : 3, maxW: n === 4 ? '360px' : '520px', opts: ks.map((k, i) => ({ c: tile(solidSvg(k, cols[i % cols.length])), ok: k === target, aria: k })) };
  }

  // ---------- 3) daugiakampiai pagal kampų skaičių ----------
  const NK = { 3: 'trikampį', 4: 'keturkampį', 5: 'penkiakampį', 6: 'šešiakampį', 7: 'septynkampį', 8: 'aštuonkampį' };
  const NKn = { 3: 'trikampis', 4: 'keturkampis', 5: 'penkiakampis', 6: 'šešiakampis', 7: 'septynkampis', 8: 'aštuonkampis' };
  function randPoly(k) { // iškilas netaisyklingas daugiakampis su aiškiais kampais
    for (;;) {
      const base = Math.random() * 360, step = 360 / k;
      const pts = Array.from({ length: k }, (_, i) => { const a = (base + i * step + (Math.random() - 0.5) * step * 0.5) * Math.PI / 180, r = 30 + Math.random() * 10; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; });
      let ok = true;
      for (let i = 0; i < k && ok; i++) {
        const a = pts[(i + k - 1) % k], b = pts[i], c = pts[(i + 1) % k];
        const v1 = [b[0] - a[0], b[1] - a[1]], v2 = [c[0] - b[0], c[1] - b[1]];
        const cr = v1[0] * v2[1] - v1[1] * v2[0], dt = v1[0] * v2[0] + v1[1] * v2[1];
        const turn = Math.atan2(cr, dt) * 180 / Math.PI;
        if (turn < 22) ok = false; // iškilas ir kampas aiškiai matomas
        if (Math.hypot(...v2) < 14) ok = false;
      }
      if (ok) return pts;
    }
  }
  function qPoly(L, t) {
    const maxK = L === 3 ? (t < 5 ? 6 : 7) : 8, minK = 3;
    const ks = IQ.shuffle(Array.from({ length: maxK - minK + 1 }, (_, i) => i + minK)).slice(0, t < 5 && L === 3 ? 4 : 5);
    const target = ks[0], cols = IQ.shuffle([0, 1, 2, 3, 4, 5, 6]);
    const text = L === 3 ? `Rask ${NK[target]} – figūrą su ${target} kampais.` : `Rask ${NK[target]}.`;
    return { text, cols: ks.length === 4 ? 2 : 3, maxW: ks.length === 4 ? '360px' : '520px', explain: `${NKn[target]} turi ${target} kampus`,
      opts: ks.map((k, i) => ({ c: tile(`<path d="${P(randPoly(k))}" fill="${COL[cols[i]].c}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`), ok: k === target, aria: k + ' kampai' })) };
  }

  // ---------- 4) simetrija ----------
  // Mažiausias (per visas ašis) didžiausias atstumas tarp atspindėtų ir tikrų viršūnių: ~0 – simetriška.
  function symErr(pts, only) {
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    let best = 1e9, bestA = 0;
    for (let d = 0; d < 180; d += 1) {
      if (only != null && Math.abs(((d - only + 90) % 180 + 180) % 180 - 90) > 0.01) continue;
      const a = d * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a);
      let mx = 0;
      for (const p of pts) {
        const x = p[0] - cx, y = p[1] - cy, dot = x * ux + y * uy;
        const rx = 2 * dot * ux - x + cx, ry = 2 * dot * uy - y + cy;
        let mn = 1e9; for (const q of pts) mn = Math.min(mn, Math.hypot(q[0] - rx, q[1] - ry));
        mx = Math.max(mx, mn);
      }
      if (mx < best) { best = mx; bestA = d; }
    }
    return { e: best, a: bestA };
  }
  function symPoly() { // simetriškas (vertikali ašis) daugiakampis, kuris turi TIK šią ašį
    for (;;) {
      const m = R(2, 3), half = [];
      const ys = Array.from({ length: m }, () => R(16, 84)).sort((a, b) => a - b);
      if (ys.some((y, i) => i && y - ys[i - 1] < 12) || ys[0] < 20) continue;
      ys.forEach(y => half.push([50 + R(10, 38), y]));
      const top = [50, R(8, ys[0] - 6)], bot = Math.random() < 0.5 ? [50, R(ys[m - 1] + 6, 94)] : null;
      const pts = [top, ...half, ...(bot ? [bot] : []), ...half.slice().reverse().map(p => [100 - p[0], p[1]])];
      if (!isSimple(pts)) continue;
      // tik viena ašis: kitomis kryptimis aiškiai nesimetriška
      let ok = true;
      for (let d = 0; d < 180 && ok; d += 1) { if (Math.abs(d - 90) < 12) continue; if (symErr(pts, d).e < 10) ok = false; }
      if (ok) return pts;
    }
  }
  function isSimple(pts) { // nėra susikertančių kraštinių
    const n = pts.length, cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      const a = pts[i], b = pts[(i + 1) % n], c = pts[j], d = pts[(j + 1) % n];
      if (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) return false;
    }
    return true;
  }
  function nearSym(strong) { // beveik simetriškas: pastumtos 1–2 viršūnės
    for (;;) {
      const p = symPoly().map(q => q.slice()), m = strong ? 2 : 1;
      for (let i = 0; i < m; i++) { const j = IQ.rand(p.length), a = Math.random() * 6.283, d = strong ? R(14, 20) : R(11, 15); p[j][0] += d * Math.cos(a); p[j][1] += d * Math.sin(a); }
      if (p.every(q => q[0] > 3 && q[0] < 97 && q[1] > 3 && q[1] < 97) && isSimple(p) && symErr(p).e >= 8) return p;
    }
  }
  function qSym(L, t) {
    const n = t < 5 ? 4 : 5, target = symPoly(), rot = t >= 5 ? IQ.pick([0, 90, 45, -45]) : 0;
    const cols = IQ.shuffle([0, 1, 2, 3, 4, 5, 6]);
    const opts = [{ c: tile(`<path d="${P(target)}" transform="rotate(${rot} 50 50)" fill="${COL[cols[0]].c}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`), ok: true, aria: 'simetriška' }];
    for (let i = 1; i < n; i++) opts.push({ c: tile(`<path d="${P(nearSym(t < 5))}" transform="rotate(${t >= 5 ? IQ.pick([0, 90, 45, -45]) : 0} 50 50)" fill="${COL[cols[i]].c}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`), ok: false, aria: 'nesimetriška' });
    return { text: 'Kuri figūra simetriška? (ją galima perlenkti per pusę, kad abi dalys sutaptų)', cols: n === 4 ? 2 : 3, maxW: n === 4 ? '360px' : '520px', opts };
  }
  function qAxis(L, t) {
    const pts = symPoly(), col = COL[IQ.pick([0, 1, 3, 4, 5])].c;
    const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const lines = [['M50 2V98', true], [`M2 ${cy.toFixed(1)}H98`, false], ['M8 8L92 92', false], ['M92 8L8 92', false], [`M${IQ.pick([34, 66])} 2V98`, false]];
    const use = [lines[0], ...IQ.shuffle(lines.slice(1)).slice(0, t < 5 ? 3 : 4)];
    return { text: 'Kuriame paveikslėlyje simetrijos ašis nubrėžta teisingai?', cols: use.length === 4 ? 2 : 3, maxW: use.length === 4 ? '360px' : '520px',
      opts: use.map(([d, ok]) => ({ c: tile(`<path d="${P(pts)}" fill="${col}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="${d}" stroke="var(--ink)" stroke-width="3.2" stroke-dasharray="7 5"/>`), ok, aria: ok ? 'teisinga ašis' : 'neteisinga ašis' })) };
  }
  // Simetrijos ašių skaičius: [figūros kelias, ašių sk.]
  const AXES = [
    () => [SH.kvadratas.d(36), 4], () => [SH.staciakampis.d(40), 2], () => [P(poly(3, 40, -90, 50, 56)), 3],
    () => [P([[50, 12], [80, 86], [20, 86]]), 1], () => [SH.rombas.d(42), 2], () => [P(poly(5, 40)), 5], () => [P(poly(6, 40, 0)), 6],
    () => [SH.sirdele.d(40), 1], () => [P([[18, 84], [86, 84], [40, 16]]), 0], () => [P([[14, 74], [62, 74], [86, 26], [38, 26]]), 0],
    () => [P([[50, 8], [86, 40], [86, 90], [14, 90], [14, 40]]), 1]
  ];
  function qAxes(L, t) {
    const [d, n] = IQ.pick(AXES)();
    const vals = IQ.shuffle([0, 1, 2, 3, 4, 5, 6].filter(v => v !== n)).slice(0, 3).concat(n);
    const show = document.createElement('div'); show.className = 'vfo-sh';
    show.innerHTML = `<svg viewBox="0 0 100 100"><path d="${d}" fill="${COL[IQ.pick([0, 1, 3, 4, 5])].c}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round" transform="rotate(${t >= 5 ? IQ.pick([0, 15, -20, 30]) : 0} 50 50)"/></svg>`;
    return { text: 'Kiek simetrijos ašių turi ši figūra?', show, cols: 4, opts: vals.map(v => ({ c: String(v), ok: v === n, aria: String(v) })), explain: `${n}` };
  }
  // Veidrodinis atspindys langeliuose
  function qMirror(L, t) {
    const N = t < 5 ? 4 : 5, cA = '#1e6fe0', cB = '#fb8c00';
    for (;;) {
      const g = Array.from({ length: N }, () => Array.from({ length: N }, () => 0));
      const cells = R(N + 1, N + 3);
      for (let i = 0; i < cells; i++) g[IQ.rand(N)][IQ.rand(N)] = t >= 5 && Math.random() < 0.35 ? 2 : 1;
      const flipH = g.map(r => r.slice().reverse()), flipV = g.slice().reverse(), rot = flipV.map(r => r.slice().reverse());
      const moved = flipH.map(r => r.slice()); { const i = IQ.rand(N), j = IQ.rand(N); moved[i][j] = moved[i][j] ? 0 : 1; }
      const ks = [flipH, g, flipV, rot, moved].map(x => x.map(r => r.join('')).join('/'));
      if (new Set(ks).size !== 5) continue;
      const draw = (m, x0, y0, s) => m.map((r, i) => r.map((v, j) => `<rect x="${x0 + j * s}" y="${y0 + i * s}" width="${s}" height="${s}" fill="${v === 1 ? cA : v === 2 ? cB : 'var(--card)'}" stroke="var(--line)" stroke-width="1.2"/>`).join('')).join('');
      const s = 80 / N, show = document.createElement('div'); show.className = 'vfo-sh vfo-wide';
      show.innerHTML = `<svg viewBox="0 0 200 100">${draw(g, 4, 10, s)}<path d="M100 2V98" stroke="#5aa9e6" stroke-width="5"/><text transform="rotate(-90 92 50)" x="92" y="53" font-size="9" text-anchor="middle" fill="var(--muted)">veidrodis</text><rect x="114" y="10" width="80" height="80" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 4"/><text x="154" y="62" font-size="34" font-weight="800" text-anchor="middle" fill="var(--muted)">?</text></svg>`;
      const use = [[flipH, true], ...IQ.shuffle([[g, false], [flipV, false], [rot, false], [moved, false]]).slice(0, t < 5 ? 3 : 3)];
      return { text: 'Kaip atrodys šis piešinys veidrodyje?', show, cols: 2, maxW: '400px', opts: use.map(([m, ok]) => ({ c: tile(draw(m, 10, 10, s)), ok, aria: ok ? 'atspindys' : 'kitas' })) };
    }
  }
  // Kubo išklotinės: tikrinama „ritinant“ kubą per langelius
  function foldsToCube(cells) {
    const set = new Set(cells.map(c => c.join(','))), seen = new Map();
    const st = [[cells[0], { B: 'B', T: 'T', E: 'E', W: 'W', N: 'N', S: 'S' }]];
    seen.set(cells[0].join(','), 'B');
    const roll = (o, d) => { const r = Object.assign({}, o);
      if (d === 'E') { r.B = o.E; r.E = o.T; r.T = o.W; r.W = o.B; } if (d === 'W') { r.B = o.W; r.W = o.T; r.T = o.E; r.E = o.B; }
      if (d === 'N') { r.B = o.N; r.N = o.T; r.T = o.S; r.S = o.B; } if (d === 'S') { r.B = o.S; r.S = o.T; r.T = o.N; r.N = o.B; } return r; };
    while (st.length) {
      const [[x, y], o] = st.pop();
      for (const [d, dx, dy] of [['E', 1, 0], ['W', -1, 0], ['N', 0, -1], ['S', 0, 1]]) {
        const k = (x + dx) + ',' + (y + dy);
        if (set.has(k) && !seen.has(k)) { const r = roll(o, d); seen.set(k, r.B); st.push([[x + dx, y + dy], r]); }
      }
    }
    return seen.size === 6 && new Set(seen.values()).size === 6;
  }
  function randHexomino() {
    const c = [[0, 0]], has = k => c.some(p => p[0] === k[0] && p[1] === k[1]);
    while (c.length < 6) { const b = IQ.pick(c), d = IQ.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), n = [b[0] + d[0], b[1] + d[1]]; if (!has(n)) c.push(n); }
    const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1]));
    return c.map(p => [p[0] - mx, p[1] - my]);
  }
  function canonFree(c) { // vienoda forma, nepaisant pasukimo ir apvertimo
    let best = null;
    for (let f = 0; f < 8; f++) {
      const q = c.map(([x, y]) => { let a = f & 1 ? -x : x, b = y; if (f & 2) [a, b] = [b, a]; if (f & 4) [a, b] = [-a, -b]; return [a, b]; });
      const mx = Math.min(...q.map(p => p[0])), my = Math.min(...q.map(p => p[1]));
      const k = q.map(p => (p[0] - mx) + ',' + (p[1] - my)).sort().join(';');
      if (best == null || k < best) best = k;
    }
    return best;
  }
  const has2x2 = c => c.some(([x, y]) => [[1, 0], [0, 1], [1, 1]].every(([a, b]) => c.some(p => p[0] === x + a && p[1] === y + b)));
  function qNet(L, t) {
    const valid = [], invalid = [], seen = new Set();
    for (let g = 0; g < 30000 && (valid.length < 1 || invalid.length < 3); g++) {
      const c = randHexomino(), w = Math.max(...c.map(p => p[0])) + 1, hg = Math.max(...c.map(p => p[1])) + 1;
      if (w > 5 || hg > 5) continue;
      const k = canonFree(c); if (seen.has(k)) continue;
      const ok = foldsToCube(c);
      if (ok && valid.length < 1) { valid.push([c, true, w, hg]); seen.add(k); }
      else if (!ok && invalid.length < 3 && (t < 5 || !has2x2(c))) { invalid.push([c, false, w, hg]); seen.add(k); }
    }
    return { text: 'Kurią išklotinę galima sulankstyti į kubą?', cols: 2, maxW: '400px', opts: valid.concat(invalid).map(([c, ok, w, hg]) => {
      const s = 88 / Math.max(4, w, hg), x0 = 50 - w * s / 2, y0 = 50 - hg * s / 2;
      return { c: tile(c.map(p => `<rect x="${(x0 + p[0] * s).toFixed(1)}" y="${(y0 + p[1] * s).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="#ffc531" stroke="${O}" stroke-width="2"/>`).join('')), ok, aria: ok ? 'kubo išklotinė' : 'ne kubo' };
    }) };
  }

  // [klausimų sk., reikia, tipų ciklas pagal užduotį]
  const LV = [
    [6, 4, t => ['attr']],
    [6, 4, t => ['attr']],
    [7, 5, t => ['attr']],
    [7, 5, t => t < 5 ? ['solid', 'poly', 'attr'] : ['solid', 'poly', 'attr', 'poly']],
    [8, 6, t => ['sym', 'prop', 'axis', 'poly']],
    [8, 6, t => t < 5 ? ['mirror', 'axes', 'prop', 'sym'] : ['mirror', 'net', 'axes', 'prop']]
  ];
  const GENS = { attr: qAttr, solid: qSolid, prop: qSolidProp, poly: qPoly, sym: qSym, axis: qAxis, axes: qAxes, mirror: qMirror, net: qNet };

  IQ.register({
    id: 'vformos',
    name: 'Formos ir spalvos',
    cat: 'vaikai',
    kids: true,
    desc: 'Rask paprašytą figūrą, spalvą, erdvinį kūną ar simetrišką piešinį.',
    skill: 'Formų pažinimas',
    brain: { r: ['occipital', 'parietal'], a: 'gv',
      about: 'Vaikas mokosi atpažinti ir pavadinti figūras bei spalvas, o vyresni – derinti kelis požymius (dydis, spalva, forma), atpažinti pasuktas figūras, erdvinius kūnus, simetriją ir kubo išklotines. Formų ir spalvų atpažinimas siejamas su pakaušine skiltimi (regos žieve), o figūrų sukimas mintyse, simetrija ir erdvė – su momenine skiltimi. Šie gebėjimai padeda geometrijos pamokose, piešiant, konstruojant ir skaitant žemėlapius.',
      tip: 'Prieš spausdamas pasakyk garsiai, ko ieškai, pvz., „mažas – mėlynas – trikampis“, ir patikrink kiekvieną požymį atskirai.' },
    rules: '<p>Perskaityk (arba paprašyk suaugusiojo perskaityti) užduotį ir paspausk tinkamą paveikslėlį. Klaviatūra: skaičiai 1–6 pagal paveikslėlio vietą. Už teisingą atsakymą iš pirmo karto – žvaigždutė; suklydus galima bandyti dar kartą.</p><p>Amžius: 5 m. – apskritimas, kvadratas, trikampis ir 4 pagrindinės spalvos; 6 m. – daugiau figūrų ir spalvų, figūra + spalva; 7 m. – dydis + spalva + figūra, figūros pasuktos; 8 m. – erdviniai kūnai (rutulys, kubas, cilindras, kūgis, piramidė) ir daugiakampiai pagal kampų skaičių; 9 m. – simetrija ir kūnų savybės; 10 m. – veidrodinis atspindys, simetrijos ašių skaičius, kubo išklotinės.</p>',
    unit: '★',
    icon: '<circle cx="12" cy="13" r="7"/><rect x="22" y="6" width="13" height="13" rx="1.5"/><path d="M12 22l8 13H4z" fill="currentColor"/><path d="M28 23l7 6-7 6-7-6z"/>',
    start(root, api) {
      IQ.css('vfo', `
        .vfo-sh{width:min(70vw,230px);background:light-dark(#fffaf0,#262d48);border:2px solid var(--line);border-radius:20px;padding:10px}
        .vfo-sh.vfo-wide{width:min(100%,460px)}
        .vfo-sh svg{display:block;width:100%;height:auto}`);
      const [n, need, types] = LV[api.level];
      const cyc = types(api.task), st = IQ.rand(cyc.length);
      kidRound('vfo', root, api, { n, need, gen: i => GENS[cyc[(st + i) % cyc.length]](api.level, api.task) });
    }
  });
})();
