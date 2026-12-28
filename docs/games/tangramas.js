/* Tangramas — sudėk 7 klasikines dalis į siluetą. */
(function () {
'use strict';
/* Vienetas — mažojo trikampio statinis. Kai dalis pasukta 0°, 90°, 180° ar 270°, jos viršūnės yra sveikųjų skaičių tinklelyje,
   o pati dalis sudaryta iš „ketvirčių“ — trikampių, į kuriuos langelį dalija abi įstrižainės. Taip patikrinimas yra tikslus. */
const PIECES = [
  { id: 'D1', n: 'didelis trikampis', p: [[0, 0], [2, 0], [0, 2]], c: '#e8604c' }, { id: 'D2', n: 'didelis trikampis', p: [[0, 0], [2, 0], [0, 2]], c: '#3d86c6' },
  { id: 'V', n: 'vidutinis trikampis', p: [[0, 0], [2, 0], [1, 1]], c: '#4caf6e' }, { id: 'M1', n: 'mažas trikampis', p: [[0, 0], [1, 0], [0, 1]], c: '#f0b030' },
  { id: 'M2', n: 'mažas trikampis', p: [[0, 0], [1, 0], [0, 1]], c: '#9a62e0' }, { id: 'K', n: 'kvadratas', p: [[0, 0], [1, 0], [1, 1], [0, 1]], c: '#f28fb0' },
  { id: 'L', n: 'lygiagretainis', p: [[0, 0], [1, 0], [2, 1], [1, 1]], c: '#2bb3b1' }];
const C8 = [1, Math.SQRT1_2, 0, -Math.SQRT1_2, -1, -Math.SQRT1_2, 0, Math.SQRT1_2], S8 = [0, Math.SQRT1_2, 1, Math.SQRT1_2, 0, -Math.SQRT1_2, -1, -Math.SQRT1_2];
const shape = (k, r, f) => PIECES[k].p.map(([x, y]) => { if (f) x = -x; return [x * C8[r] - y * S8[r], x * S8[r] + y * C8[r]]; }); // be poslinkio
const verts = s => shape(s.k, s.r, s.f).map(([x, y]) => [x + s.x, y + s.y]);
const QC = [[.5, 1 / 6], [5 / 6, .5], [.5, 5 / 6], [1 / 6, .5]]; // ketvirčių centrai: 0 viršus(y mažas), 1 dešinė, 2 apačia, 3 kairė
function inside(P, x, y) { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (Math.abs(c) < 1e-9) return false; if (s && Math.sign(c) !== s) return false; s = Math.sign(c); } return true; }
function quarters(s) { // null, jei dalis ne tinklelyje
  if (s.r % 2 || Math.abs(s.x - Math.round(s.x)) > 1e-9 || Math.abs(s.y - Math.round(s.y)) > 1e-9) return null;
  const V = verts(s), out = [], xs = V.map(v => v[0]), ys = V.map(v => v[1]);
  for (let i = Math.floor(Math.min(...xs)); i < Math.max(...xs); i++) for (let j = Math.floor(Math.min(...ys)); j < Math.max(...ys); j++)
    for (let q = 0; q < 4; q++) if (inside(V, i + QC[q][0], j + QC[q][1])) out.push(i + ',' + j + ',' + q);
  return out;
}
const AREA = [8, 8, 4, 2, 2, 4, 4]; // ketvirčiais
const nb = key => { const [i, j, q] = key.split(',').map(Number); // kaimyniniai ketvirčiai per kraštinę
  const o = [[i, j, (q + 1) % 4], [i, j, (q + 3) % 4]]; o.push(q === 0 ? [i, j - 1, 2] : q === 2 ? [i, j + 1, 0] : q === 1 ? [i + 1, j, 3] : [i - 1, j, 1]); return o.map(a => a.join(',')); };
function perimeter(set) { let p = 0; for (const k of set) { const [i, j, q] = k.split(',').map(Number), n = nb(k); if (!set.has(n[0])) p += Math.SQRT1_2; if (!set.has(n[1])) p += Math.SQRT1_2; if (!set.has(n[2])) p += 1; } return p; }
function holes(set) { const ks = [...set].map(k => k.split(',').map(Number)), i0 = Math.min(...ks.map(k => k[0])) - 1, i1 = Math.max(...ks.map(k => k[0])) + 1, j0 = Math.min(...ks.map(k => k[1])) - 1, j1 = Math.max(...ks.map(k => k[1])) + 1;
  const seen = new Set([i0 + ',' + j0 + ',0']), st = [i0 + ',' + j0 + ',0']; let tot = 0;
  while (st.length) { const k = st.pop(); for (const n of nb(k)) { const [i, j] = n.split(',').map(Number); if (i < i0 || i > i1 || j < j0 || j > j1 || seen.has(n) || set.has(n)) continue; seen.add(n); st.push(n); } }
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let q = 0; q < 4; q++) if (!set.has(i + ',' + j + ',' + q)) tot++;
  return tot !== seen.size; }
const LV = [
  { per: [9, 13.5], box: 5, lines: 'all', orient: 0, hints: 3, time: 600 }, { per: [10, 15], box: 5, lines: 'all', orient: 1, hints: 3, time: 480 },
  { per: [11, 16], box: 6, lines: 'big', orient: 1, hints: 3, time: 420 }, { per: [12, 17.5], box: 6, lines: '', orient: 2, hints: 2, time: 360 },
  { per: [14, 20], box: 6, lines: '', orient: 2, hints: 1, time: 300 }, { per: [16, 24], box: 6, lines: '', orient: 2, hints: 1, time: 240 }];
const KEY = (i, j, q) => ((i + 64) * 256 + (j + 64)) * 4 + q, UNK = k => [(k >> 10) - 64, ((k >> 2) & 255) - 64, k & 3];
const NBK = k => { const [i, j, q] = UNK(k); return [KEY(i, j, (q + 1) % 4), KEY(i, j, (q + 3) % 4), q === 0 ? KEY(i, j - 1, 2) : q === 2 ? KEY(i, j + 1, 0) : q === 1 ? KEY(i + 1, j, 3) : KEY(i - 1, j, 1)]; };
const BASE = {}; // dalis/posūkis/apvertimas -> ketvirčiai (i,j,q)
const baseQ = (k, r, f) => BASE[k + '/' + r + '/' + f] || (BASE[k + '/' + r + '/' + f] = quarters({ k, r, f, x: 0, y: 0 }).map(s => s.split(',').map(Number)));
function gen(L, T, rnd) {
  const lv = LV[L];
  for (let g = 0; g < 3000; g++) {
    const order = [0, 1, 2, 3, 4, 5, 6].sort(() => rnd() - .5), used = new Set(), sol = [];
    let ok = true, bx = [1e9, -1e9, 1e9, -1e9];
    for (const k of order) {
      const cands = [];
      for (let r = 0; r < 8; r += 2) for (const f of k === 6 ? [0, 1] : [0]) {
        const base = baseQ(k, r, f);
        for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) {
          let i0 = bx[0], i1 = bx[1], j0 = bx[2], j1 = bx[3], clash = false; const qs = [];
          for (const [i, j, q] of base) { const kk = KEY(i + x, j + y, q); if (used.has(kk)) { clash = true; break; } qs.push(kk); i0 = Math.min(i0, i + x); i1 = Math.max(i1, i + x); j0 = Math.min(j0, j + y); j1 = Math.max(j1, j + y); }
          if (clash || i1 - i0 >= lv.box || j1 - j0 >= lv.box) continue;
          let touch = 0; if (used.size) { for (const s of qs) for (const n of NBK(s)) if (used.has(n)) touch++; if (!touch) continue; }
          cands.push({ s: { k, r, f, x, y }, qs, touch, b: [i0, i1, j0, j1] });
        }
      }
      if (!cands.length) { ok = false; break; }
      cands.sort((a, b) => b.touch - a.touch); const c = cands[Math.min(cands.length - 1, Math.floor(rnd() * rnd() * cands.length * (L < 2 ? .3 : 1)))];
      c.qs.forEach(s => used.add(s)); sol.push(c.s); bx = c.b;
    }
    if (!ok || used.size !== 32) continue;
    const ks = [...used].map(UNK), set = new Set(ks.map(k => k.join(',')));
    const per = perimeter(set); if (per < lv.per[0] || per > lv.per[1] || holes(set)) continue;
    const mi = bx[0], mj = bx[2]; // normalizuojam į (0,0)
    sol.forEach(s => { s.x -= mi; s.y -= mj; }); sol.sort((a, b) => a.k - b.k);
    const target = new Set(ks.map(([i, j, q]) => (i - mi) + ',' + (j - mj) + ',' + q));
    return { sol, target, w: bx[1] - mi + 1, h: bx[3] - mj + 1, per };
  }
  throw new Error('tangramas: nepavyko');
}
function check(pcs, target) { // ar dalys tiksliai užpildo siluetą
  const u = new Set(); let n = 0;
  for (const s of pcs) { const q = quarters(s); if (!q) return false; for (const k of q) { if (!target.has(k)) return false; u.add(k); } n += q.length; }
  return n === 32 && u.size === 32;
}

IQ.register({
  id: 'tangramas', name: 'Tangramas', cat: 'erdve',
  desc: 'Sudėk septynias tangramo dalis į pateiktą siluetą.',
  skill: 'Erdvinė dėlionė',
  rules: '<p>Tangramą sudaro 7 dalys: 2 dideli, 1 vidutinis ir 2 maži trikampiai, kvadratas ir lygiagretainis. Sudėk <b>visas</b> dalis taip, kad jos tiksliai užpildytų viršuje parodytą siluetą (dalys negali persidengti).</p>' +
    '<p><b>Valdymas:</b> tempk dalį pirštu ar pele — paleista ji prisikabina prie tinklelio. Paliesk dalį, kad ją pažymėtum, tada mygtuku <b>↻</b> suk po 45°, o <b>⇋</b> — apversk (svarbu lygiagretainiui). Klaviatūra: Tab — kita dalis, R — sukti, F — apversti, rodyklės — stumti.</p>' +
    '<p>Kiekvienas siluetas sudarytas iš tikros dalių dėlionės, todėl visada išsprendžiamas. 1–2 lygiuose silueto viduje matomos dalių ribos, 3 lygyje — tik didžiųjų trikampių, aukštesniuose — jokių; formos vis sudėtingesnės. Užuomina parodo vienos dalies vietą. Laikas ribotas.</p>',
  fmt: v => Math.round(v / 1000) + ' s', lowerBetter: true,
  icon: '<path d="M6 6h28L20 20z"/><path d="M6 6v28l14-14z"/><path d="M34 6v14l-7-7z"/><path d="M20 20l7 7-7 7-7-7z"/>',
  brain: { r: ['parietal', 'occipital'], a: 'gv', a2: 'gf',
    about: 'Tangramas — senas kiniškas galvosūkis. Reikia matyti, kaip sudėtinga forma suskyla į paprastas dalis, ir mintyse sukti bei apversti figūras. Tai siejama su momeninės ir pakaušinės skilčių erdviniu apdorojimu ir planavimu. Tyrimai rodo, kad dėlionių praktika gerina erdvinius įgūdžius, ypač vaikams, tačiau poveikis bendram intelektui neįrodytas.',
    tip: 'Pradėk nuo didžiųjų trikampių: jie užima pusę ploto ir paprastai telpa tik į kelias vietas. Smailius silueto kampus dažniausiai užpildo trikampių kampai.' },
  gen, _h: { quarters, check, PIECES, perimeter, holes },
  start(root, api) {
    const { h } = IQ;
    IQ.css('tangramas', `
      .tg-wrap{width:min(540px,100%);display:flex;flex-direction:column;align-items:center;gap:8px}
      .tg-svg{width:100%;max-height:calc(100svh - 150px);aspect-ratio:var(--ar);touch-action:none;user-select:none;-webkit-user-select:none;background:var(--card);border:1px solid var(--line);border-radius:14px}
      .tg-tq{fill:color-mix(in srgb,var(--ink) 72%,var(--card));stroke:color-mix(in srgb,var(--ink) 72%,var(--card));stroke-width:.03}
      .tg-in{stroke:var(--card);stroke-width:.05;stroke-linecap:round}
      .tg-p{stroke:var(--ink);stroke-width:.04;stroke-linejoin:round;cursor:grab;opacity:.93}
      .tg-p.sel{stroke:var(--accent2);stroke-width:.1}
      .tg-hint{fill:none;stroke:var(--accent2);stroke-width:.08;stroke-dasharray:.15 .1}
      .tg-grid{stroke:var(--line);stroke-width:.015}
      .tg-ctl{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
      .tg-ctl .btn{min-width:56px}`);
    const L = api.level, lv = LV[L], pz = gen(L, api.task, Math.random), t0 = Date.now(); let TIME = (lv.time - api.task * 5) * 1000;
    const BW = 10, TOP = 6.4, BH = TOP + 4.6, ox = Math.floor((BW - pz.w) / 2), oy = Math.max(0, Math.floor((6 - pz.h) / 2));
    const target = new Set([...pz.target].map(k => { const [i, j, q] = k.split(',').map(Number); return (i + ox) + ',' + (j + oy) + ',' + q; }));
    const sol = pz.sol.map(s => ({ ...s, x: s.x + ox, y: s.y + oy }));
    // padėklas: dalys apačioje
    const SLOT = [[1.5, TOP + 1.3], [4.6, TOP + 1.3], [7.9, TOP + 1.2], [1.2, TOP + 3.6], [3, TOP + 3.6], [4.9, TOP + 3.6], [7.6, TOP + 3.5]];
    const pcs = PIECES.map((p, k) => { const s0 = sol.find(s => s.k === k), r = lv.orient === 0 ? s0.r : lv.orient === 1 ? 2 * IQ.rand(4) : IQ.rand(8);
      const s = { k, r, f: k === 6 && lv.orient ? IQ.rand(2) : (lv.orient ? 0 : s0.f), x: 0, y: 0 }; place(s, SLOT[k][0], SLOT[k][1]); return s; });
    function cen(s) { const V = shape(s.k, s.r, s.f); return [V.reduce((a, v) => a + v[0], 0) / V.length, V.reduce((a, v) => a + v[1], 0) / V.length]; }
    function place(s, cx, cy) { const c = cen(s); s.x = cx - c[0]; s.y = cy - c[1]; }
    function snap(s) { const g = s.r % 2 ? 2 : 1; s.x = Math.round(s.x * g) / g; s.y = Math.round(s.y * g) / g;
      const V = verts(s), x0 = Math.min(...V.map(v => v[0])), x1 = Math.max(...V.map(v => v[0])), y0 = Math.min(...V.map(v => v[1])), y1 = Math.max(...V.map(v => v[1]));
      if (x0 < -1e-9) s.x += Math.ceil(-x0); else if (x1 > BW + 1e-9) s.x -= Math.ceil(x1 - BW); if (y0 < -1e-9) s.y += Math.ceil(-y0); else if (y1 > BH + 1e-9) s.y -= Math.ceil(y1 - BH); }
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${BW} ${BH}`); svg.setAttribute('class', 'tg-svg'); svg.style.setProperty('--ar', BW + '/' + BH);
    svg.setAttribute('role', 'application'); svg.setAttribute('aria-label', 'Tangramo lenta');
    let bg = `<line class="tg-grid" x1="0" x2="${BW}" y1="${TOP}" y2="${TOP}"/>`;
    for (const k of target) { const [i, j, q] = k.split(',').map(Number), c = [i + .5, j + .5], cs = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      bg += `<polygon class="tg-tq" points="${[cs[q], cs[(q + 1) % 4], c].map(p => p.join(',')).join(' ')}"/>`; }
    for (const s of sol) if (lv.lines === 'all' || (lv.lines === 'big' && s.k < 2)) bg += `<polygon points="${verts(s).map(p => p.join(',')).join(' ')}" fill="none" class="tg-in"/>`;
    svg.innerHTML = bg + '<g class="tg-hints"></g><g class="tg-pcs"></g>';
    const gH = svg.querySelector('.tg-hints'), gP = svg.querySelector('.tg-pcs');
    let sel = -1, drag = null, hintsLeft = lv.hints, moves = 0;
    const els = pcs.map((s, k) => { const e = document.createElementNS(NS, 'polygon'); e.setAttribute('class', 'tg-p'); e.setAttribute('fill', PIECES[k].c); e.dataset.k = k; gP.append(e); return e; });
    function draw() { pcs.forEach((s, k) => { els[k].setAttribute('points', verts(s).map(p => p.map(v => v.toFixed(3)).join(',')).join(' ')); els[k].classList.toggle('sel', k === sel); });
      if (sel >= 0) gP.append(els[sel]); }
    const pt = e => { const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
    svg.addEventListener('pointerdown', e => { const t = e.target.closest('.tg-p'); if (!t || api.ended) return; e.preventDefault(); sel = +t.dataset.k; const p = pt(e);
      drag = { k: sel, dx: p[0] - pcs[sel].x, dy: p[1] - pcs[sel].y, id: e.pointerId }; svg.setPointerCapture(e.pointerId); draw(); });
    svg.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const p = pt(e), s = pcs[drag.k]; s.x = p[0] - drag.dx; s.y = p[1] - drag.dy; draw(); });
    const up = e => { if (!drag || e.pointerId !== drag.id) return; snap(pcs[drag.k]); drag = null; moves++; draw(); test(); };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    function rot() { if (sel < 0) return api.toast('Pirmiau paliesk dalį'); const s = pcs[sel], c = cen(s), cx = s.x + c[0], cy = s.y + c[1]; s.r = (s.r + 1) % 8; place(s, cx, cy); snap(s); moves++; draw(); test(); }
    function flip() { if (sel < 0) return api.toast('Pirmiau paliesk dalį'); const s = pcs[sel], c = cen(s), cx = s.x + c[0], cy = s.y + c[1]; s.f ^= 1; s.r = (8 - s.r) % 8; place(s, cx, cy); snap(s); moves++; draw(); test(); }
    function hint() { if (hintsLeft <= 0) return;
      const done = new Set(); pcs.forEach(p => { const q = quarters(p); if (q) q.forEach(k => done.add(k)); });
      const cand = sol.filter(s => { const q = quarters(s); return !q.every(k => done.has(k)); }); if (!cand.length) return;
      const s = IQ.pick(cand); hintsLeft--; gH.insertAdjacentHTML('beforeend', `<polygon class="tg-hint" points="${verts(s).map(p => p.join(',')).join(' ')}"/>`);
      hb.textContent = 'Užuomina (' + hintsLeft + ')'; hb.disabled = hintsLeft <= 0; api.toast('Punktyru parodyta: ' + PIECES[s.k].n); }
    function test() { if (!api.ended && check(pcs, target)) { const ms = Date.now() - t0; api.win(`Siluetas sudėtas per ${Math.round(ms / 1000)} s (${moves} veiksm.).`, ms); } }
    const hb = h('button', { class: 'btn alt', onclick: hint, disabled: hintsLeft <= 0 }, 'Užuomina (' + hintsLeft + ')');
    const ctl = h('div', { class: 'tg-ctl' }, h('button', { class: 'btn', onclick: rot, 'aria-label': 'Sukti 45°' }, '↻ 45°'), h('button', { class: 'btn alt', onclick: flip, 'aria-label': 'Apversti' }, '⇋'), hb);
    root.append(h('div', { class: 'tg-wrap' }, svg, ctl));
    api.key(e => { if (api.ended) return; const k = e.key;
      if (k === 'Tab') { e.preventDefault(); sel = (sel + 1) % 7; draw(); } else if (k === 'r' || k === 'R') rot(); else if (k === 'f' || k === 'F') flip();
      else if (sel >= 0 && k.startsWith('Arrow')) { e.preventDefault(); const s = pcs[sel], st = s.r % 2 ? .5 : 1; if (k === 'ArrowLeft') s.x -= st; if (k === 'ArrowRight') s.x += st; if (k === 'ArrowUp') s.y -= st; if (k === 'ArrowDown') s.y += st; snap(s); moves++; draw(); test(); } });
    api.every(500, () => { if (api.ended) return; const left = TIME - (Date.now() - t0); api.status(`Liko ${Math.max(0, Math.ceil(left / 1000))} s`);
      if (left <= 0) api.lose('Laikas baigėsi. Užuominos padeda pradėti nuo didžiųjų trikampių.'); });
    api.status(`Liko ${Math.round(TIME / 1000)} s`);
    root._t = { sol, pcs, target, place: k => { const s = sol.find(q => q.k === k); Object.assign(pcs[k], { r: s.r, f: s.f, x: s.x, y: s.y }); draw(); test(); },
      expire: () => { TIME = 0; }, els: () => els, sel: () => sel };
    draw();
  }
});
})();
