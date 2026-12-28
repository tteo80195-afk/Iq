/* Valdovės — N valdovių uždavinys su iš anksto padėtomis valdovėmis ir uždraustais langeliais; sprendinys vienintelis. */
(function () {
'use strict';
const HINT_MS = 30000;
const fmtT = v => Math.floor(v / 60000) + ':' + String(Math.floor(v / 1000) % 60).padStart(2, '0');
const ALL = {};
function allSolutions(N) { // visi N valdovių sprendiniai: s[r] = stulpelis
  if (ALL[N]) return ALL[N];
  const out = [], s = [];
  (function rec(r, cols, d1, d2) {
    if (r === N) { out.push(s.slice()); return; }
    let free = ~(cols | d1 | d2) & ((1 << N) - 1);
    while (free) { const b = free & -free; free ^= b; s[r] = 31 - Math.clz32(b); rec(r + 1, cols | b, ((d1 | b) << 1) & ((1 << N) - 1), (d2 | b) >> 1); }
  })(0, 0, 0, 0);
  return (ALL[N] = out);
}
//              IQ 90 100 110 120 135 150
const SIZE   = [5,   6,  7,  8,  9,  10];
const PRESET = [1,   1,  1,  1,  1,  0];   // iš anksto padėtos valdovės
const DECOY  = [2,   2,  1,  1,  0,  0];   // papildomi (nebūtini) uždrausti langeliai
function gen(level, task) {
  const N = SIZE[level], sols = allSolutions(N), S = IQ.pick(sols);
  const giv = IQ.shuffle([...Array(N).keys()]).slice(0, PRESET[level] + (level === 0 && task < 5 ? 1 : 0)).map(r => r * N + S[r]);
  const inS = new Set(S.map((c, r) => r * N + c)), forb = new Set();
  let cand = sols.filter(s => s !== S && giv.every(i => s[(i / N) | 0] === i % N));
  // godžiai uždraudžiame langelius, kurie panaikina daugiausiai alternatyvių sprendinių
  while (cand.length) {
    const cnt = new Map();
    for (const s of cand) s.forEach((c, r) => { const i = r * N + c; if (!inS.has(i)) cnt.set(i, (cnt.get(i) || 0) + 1); });
    const top = [...cnt.entries()].sort((a, b) => b[1] - a[1]), lim = top[0][1] * (level >= 4 ? 1 : 0.6);
    const i = IQ.pick(top.filter(e => e[1] >= lim))[0];
    forb.add(i); cand = cand.filter(s => s[(i / N) | 0] !== i % N);
  }
  let decoy = Math.max(0, DECOY[level] - (task >= 5 ? 1 : 0));
  for (const i of IQ.shuffle([...Array(N * N).keys()])) if (decoy > 0 && !inS.has(i) && !forb.has(i)) { forb.add(i); decoy--; }
  return { N, sol: S, giv, forb: [...forb] };
}

IQ.register({
  id: 'valdoves',
  name: 'Valdovės',
  cat: 'logika',
  desc: 'Sustatyk N valdovių taip, kad nė viena nekirstų kitos.',
  skill: 'Erdvinė logika',
  rules: '<p>Lentoje N×N pastatyk <b>N valdovių</b> taip, kad jokios dvi nestovėtų toje pačioje eilutėje, stulpelyje ar įstrižainėje. Mėlynos valdovės jau padėtos ir jų judinti negalima, o tamsūs langeliai su ✕ — uždrausti. Dėl šių apribojimų sprendinys vienintelis.</p><p><b>Valdymas:</b> spausk langelį, kad padėtum ar nuimtum valdovę (klaviatūra: rodyklės ir tarpas). Kertančios viena kitą valdovės paraudonuoja. „Rodyti kertamus“ nuspalvina langelius, kuriuos jau kerta padėtos valdovės. „Užuomina“ nuima klaidingą arba padeda teisingą valdovę (+30 s).</p>',
  lowerBetter: true, fmt: fmtT,
  icon: '<path d="M9 31h22l2-15-7 6-6-11-6 11-7-6z"/><path d="M9 35h22"/><circle cx="7" cy="14" r="1.8" fill="currentColor"/><circle cx="20" cy="9" r="1.8" fill="currentColor"/><circle cx="33" cy="14" r="1.8" fill="currentColor"/>',
  gen, allSolutions,
  start(root, api) {
    const { h } = IQ;
    const P = gen(api.level, api.task), N = P.N;
    IQ.css('vq', `.vq-b{display:grid;width:min(94vw,520px);border:3px solid #6b4a2b;border-radius:6px;overflow:hidden;touch-action:manipulation;user-select:none;font-size:calc(min(94vw,520px)/var(--qn)*.68)}
.vq-c{aspect-ratio:1;display:grid;place-items:center;position:relative;cursor:pointer;line-height:1;background:#f0d9b5;color:#1b1b1b}
.vq-c.vq-d{background:#b58863}
.vq-c.vq-f{background:#4a4a4a;color:#ddd;cursor:default}.vq-c.vq-f::after{content:'✕';font-size:.6em}
.vq-c.vq-at::before{content:'';position:absolute;inset:0;background:rgba(212,52,42,.3)}
.vq-c.vq-sel{box-shadow:inset 0 0 0 3px #ffc531}
.vq-q{position:relative;z-index:1}
.vq-g .vq-q{color:#1d3ec7}.vq-h .vq-q{color:#0f7a48}.vq-x .vq-q{color:#d4342a}`);
    const giv = new Set(P.giv), forb = new Set(P.forb), q = new Set(P.giv), hinted = new Set();
    let sel = 0, showAt = false, hints = 0, over = false;
    const t0 = Date.now(), time = () => Date.now() - t0 + hints * HINT_MS;
    const board = h('div', { class: 'vq-b', style: `grid-template-columns:repeat(${N},1fr);--qn:${N}`, role: 'grid', 'aria-label': 'Valdovių lenta' });
    const els = [...Array(N * N)].map((_, i) => { const e = h('div', { class: 'vq-c', role: 'gridcell', onclick: () => { sel = i; toggle(i); } }); board.append(e); return e; });
    const bAt = h('button', { class: 'btn alt', onclick: () => { showAt = !showAt; paint(); } }, 'Rodyti kertamus');
    root.append(board, h('div', { class: 'row' }, bAt, h('button', { class: 'btn alt', onclick: hint }, 'Užuomina (+30 s)')));
    const hits = (a, b) => { const ra = (a / N) | 0, ca = a % N, rb = (b / N) | 0, cb = b % N; return ra === rb || ca === cb || Math.abs(ra - rb) === Math.abs(ca - cb); };
    function paint() {
      const conf = new Set(); for (const a of q) for (const b of q) if (a < b && hits(a, b)) { conf.add(a); conf.add(b); }
      els.forEach((e, i) => {
        const r = (i / N) | 0, c = i % N, has = q.has(i);
        e.className = 'vq-c' + ((r + c) % 2 ? ' vq-d' : '') + (forb.has(i) ? ' vq-f' : '') + (giv.has(i) ? ' vq-g' : '') + (hinted.has(i) ? ' vq-h' : '') +
          (conf.has(i) ? ' vq-x' : '') + (i === sel ? ' vq-sel' : '') + (showAt && !has && !forb.has(i) && [...q].some(a => hits(a, i)) ? ' vq-at' : '');
        e.innerHTML = has ? '<span class="vq-q">♛</span>' : '';
        e.setAttribute('aria-label', 'Langelis ' + (r + 1) + ',' + (c + 1) + (has ? ', valdovė' : forb.has(i) ? ', uždraustas' : ''));
      });
      bAt.classList.toggle('acc', showAt);
      status(conf.size);
    }
    function toggle(i) {
      if (over || forb.has(i) || giv.has(i) || hinted.has(i)) return paint();
      if (q.has(i)) q.delete(i); else q.add(i);
      paint(); test();
    }
    function hint() {
      if (over) return;
      const wrong = [...q].filter(i => !giv.has(i) && P.sol[(i / N) | 0] !== i % N);
      if (wrong.length) { q.delete(IQ.pick(wrong)); }
      else {
        const miss = P.sol.map((c, r) => r * N + c).filter(i => !q.has(i)); if (!miss.length) return;
        const i = IQ.pick(miss); q.add(i); hinted.add(i); sel = i;
      }
      hints++; api.toast('Užuomina: +30 s'); paint(); test();
    }
    function status(conf) { api.status('Valdovės: ' + q.size + '/' + N + (conf ? ' · kertasi!' : '') + ' · ⏱ ' + fmtT(time()) + (hints ? ' · užuominų: ' + hints : '')); }
    function test() {
      if (over || q.size !== N) return;
      for (const a of q) for (const b of q) if (a < b && hits(a, b)) return;
      over = true; const ms = time(); paint();
      api.win('Visos ' + N + ' valdovės saugios! Laikas ' + fmtT(ms) + (hints ? ' (užuominų: ' + hints + ', po +30 s)' : '') + '.', ms);
    }
    api.key(e => {
      const tg = e.target.tagName;
      if (over || /^(SELECT|INPUT|TEXTAREA)$/.test(tg) || (tg === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key, mv = { ArrowUp: -N, ArrowDown: N, ArrowLeft: -1, ArrowRight: 1 }[k];
      if (mv) { e.preventDefault(); const j = sel + mv; if (j >= 0 && j < N * N && (Math.abs(mv) === N || ((j / N) | 0) === ((sel / N) | 0))) sel = j; paint(); }
      else if (k === ' ' || k === 'Enter') { e.preventDefault(); toggle(sel); }
    });
    api.every(1000, () => { if (!over) status([...q].some(a => [...q].some(b => a < b && hits(a, b)))); });
    paint();
  }
});
})();
