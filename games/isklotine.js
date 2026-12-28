/* Kubo išklotinė — sulankstyk išklotinę mintyse: priešingos sienos, kubo vaizdai ir išklotinės. */
(function () {
'use strict';
/* ---------- 3D pagalbinės ---------- */
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mv = (M, v) => [0, 1, 2].map(i => M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]);
const vk = v => v.join(',');
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const VIS = [Z, X, Y]; // matomos sienos izometriniame vaizde: viršus, dešinė, kairė
const ROT = (() => { const out = [], P = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const p of P) for (let s = 0; s < 8; s++) { const M = [0, 1, 2].map(i => [0, 1, 2].map(j => j === p[i] ? (s >> i & 1 ? -1 : 1) : 0));
    if (dot(cross(M[0], M[1]), M[2]) === 1) out.push(M); } return out; })();
const turn = (n, v, k) => { for (let i = 0; i < ((k % 4) + 4) % 4; i++) v = cross(n, v); return v; }; // sukimas prieš laikrodžio rodyklę (žiūrint iš išorės)
/* Lankstymas: kubas „rieda“ po lubomis-išklotine; langelio siena — ta, kuri tuo metu viršuje (spausdinta pusė lieka išorėje). */
function fold(cells) {
  const key = c => c[0] + ',' + c[1], idx = new Map(cells.map((c, i) => [key(c), i]));
  const res = Array(cells.length); res[0] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; // M: kūno vektorius -> pasaulio
  const q = [0];
  while (q.length) { const i = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = idx.get(key([cells[i][0] + dx, cells[i][1] + dy]));
      if (j == null || res[j]) continue;
      const d = [dx, dy, 0], a = cross(Z, d), Q = v => { const p = dot(v, d), r = dot(v, Z), s = dot(v, a); return [0, 1, 2].map(t => p * Z[t] - r * d[t] + s * a[t]); };
      const M = res[i], cols = [0, 1, 2].map(c => Q([M[0][c], M[1][c], M[2][c]]));
      res[j] = [0, 1, 2].map(r => [0, 1, 2].map(c => cols[c][r])); q.push(j); } }
  if (res.some(r => !r)) return null;
  const out = res.map(M => ({ n: [M[2][0], M[2][1], M[2][2]], u: [M[1][0], M[1][1], M[1][2]] })); // M^T·z, M^T·y
  return new Set(out.map(o => vk(o.n))).size === 6 ? out : null;
}
/* Visos 11 kubo išklotinių: perrenkam heksominus ir paliekam tuos, kurie susilanksto. */
const T8 = [c => c, c => [-c[1], c[0]], c => [-c[0], -c[1]], c => [c[1], -c[0]], c => [-c[0], c[1]], c => [c[1], c[0]], c => [c[0], -c[1]], c => [-c[1], -c[0]]];
const normP = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(c => [c[0] - mx, c[1] - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
const NETS = (() => { let cur = new Map([['0,0', [[0, 0]]]]);
  for (let n = 1; n < 6; n++) { const nx = new Map();
    for (const cs of cur.values()) for (const c of cs) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = [c[0] + dx, c[1] + dy];
      if (cs.some(e => e[0] === p[0] && e[1] === p[1])) continue; const s = normP(cs.concat([p])); nx.set(JSON.stringify(s), s); }
    cur = nx; }
  const free = new Map(); for (const cs of cur.values()) { const k = T8.map(t => JSON.stringify(normP(cs.map(t)))).sort()[0]; free.set(k, JSON.parse(k)); }
  return [...free.values()].filter(cs => fold(cs)).map(cs => ({ cs, easy: [0, 1].some(a => { const cnt = {}; cs.forEach(c => cnt[c[1 - a]] = (cnt[c[1 - a]] || 0) + 1); return Object.values(cnt).includes(4); }) }));
})();
/* ---------- simboliai (vietinės koordinatės, y į viršų, ±0,5) ---------- */
const poly = p => `<polygon points="${p}"/>`;
const SYM = {
  none: { o: 4, d: '' }, ring: { o: 4, d: '<circle r=".25" fill="none" stroke-width=".1"/>' }, plus: { o: 4, d: poly('-.08,.32 .08,.32 .08,.08 .32,.08 .32,-.08 .08,-.08 .08,-.32 -.08,-.32 -.08,-.08 -.32,-.08 -.32,.08 -.08,.08') },
  rombas: { o: 4, d: poly('0,.32 .32,0 0,-.32 -.32,0') }, bar: { o: 2, d: poly('-.38,-.1 .38,-.1 .38,.1 -.38,.1') },
  arrow: { o: 1, d: poly('0,.37 .27,.06 .1,.06 .1,-.35 -.1,-.35 -.1,.06 -.27,.06') }, dot: { o: 1, d: '<circle cx="-.2" cy=".2" r=".14"/>' },
  half: { o: 1, d: poly('-.4,.04 .4,.04 .4,.4 -.4,.4') }, tee: { o: 1, d: poly('-.32,.34 .32,.34 .32,.17 .08,.17 .08,-.34 -.08,-.34 -.08,.17 -.32,.17') },
  ell: { o: 1, d: poly('-.28,.34 -.1,.34 -.1,-.16 .28,-.16 .28,-.34 -.28,-.34') }, tri: { o: 1, d: poly('-.4,.4 .4,.4 -.4,-.4') }
};
const COL = ['#e8604c', '#f0b030', '#4caf6e', '#3d86c6', '#9a62e0', '#f28fb0'], MONO = '#d3dbe8';
const canon = (t, up) => { const o = SYM[t.s].o; if (o === 4) return '*'; if (o === 2) { const m = up.map(x => -x); return vk(vk(up) > vk(m) ? up : m); } return vk(up); };
/* kubas: {vk(normalė): {t: žetono nr., up: kūno vektorius}} */
const viewOf = (cube, G) => VIS.map(W => { const n = Object.keys(cube).find(k => vk(mv(G, k.split(',').map(Number))) === vk(W)); return { t: cube[n].t, up: mv(G, cube[n].up) }; });
const sigV = (tok, v) => v.map(e => e.t + ':' + canon(tok[e.t], e.up)).join('|');
const allV = (tok, cube) => new Set(ROT.map(G => sigV(tok, viewOf(cube, G))));
const LV = [ // tipai: A priešinga siena, B vaizdas pagal išklotinę, C išklotinė pagal vaizdą
  { pool: ['none'], col: 1, easy: 1, nOpt: 3, types: 'AAB', time: 0 },
  { pool: ['none', 'ring', 'plus', 'rombas'], col: 1, nOpt: 4, types: 'AB', time: 0 },
  { pool: ['ring', 'plus', 'rombas', 'arrow', 'dot', 'half', 'tee'], ori: 3, col: 1, nOpt: 4, types: 'ABBC', time: 0 },
  { pool: ['bar', 'arrow', 'dot', 'half', 'tee', 'ell', 'tri'], ori: 5, col: 1, nOpt: 4, types: 'BBC', time: 60 },
  { pool: ['bar', 'arrow', 'dot', 'half', 'tee', 'ell', 'tri'], ori: 6, col: 0, nOpt: 4, types: 'BC', time: 45 },
  { pool: ['arrow', 'dot', 'half', 'tee', 'ell', 'tri'], ori: 6, col: 0, close: 1, nOpt: 4, types: 'BCC', time: 35 }];
function gen(L, T, rnd) {
  const R = n => Math.floor(rnd() * n), pick = a => a[R(a.length)], shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lv = LV[L], type = lv.types[(T + R(lv.types.length)) % lv.types.length];
  // žetonai: spalva + simbolis, visi skirtingi
  let syms; if (lv.ori) { const or = shuf(lv.pool.filter(s => SYM[s].o < 4)), ot = shuf(lv.pool.filter(s => SYM[s].o === 4)); syms = or.slice(0, lv.ori).concat(ot, or.slice(lv.ori)).slice(0, 6); }
  else syms = Array.from({ length: 6 }, () => pick(lv.pool));
  const cols = shuf(COL.slice()), tok = shuf(syms.map((s, i) => ({ s, c: lv.col ? cols[i] : MONO })));
  const faces = [X, Y, Z, [-1, 0, 0], [0, -1, 0], [0, 0, -1]], cube = {};
  faces.forEach((n, i) => { const tg = faces.filter(f => dot(f, n) === 0); cube[vk(n)] = { t: i, up: pick(tg) }; });
  const shape = () => { const ns = NETS.filter(n => !lv.easy || n.easy), t = pick(T8); return normP(pick(ns).cs.map(t)); };
  const netOf = (cs, cb) => { const f = fold(cs); return cs.map((c, i) => { const F = cb[vk(f[i].n)]; let k = [0, 1, 2, 3].find(k => vk(turn(f[i].n, f[i].u, k)) === vk(F.up));
    const o = SYM[tok[F.t].s].o; if (o === 4) k = R(4); else if (o === 2) k = (k + 2 * R(2)) % 4; return { x: c[0], y: c[1], t: F.t, k }; }); };
  const mirror = cb => { const o = {}; for (const k in cb) { const n = k.split(',').map(Number); o[vk([-n[0], n[1], n[2]])] = { t: cb[k].t, up: [-cb[k].up[0], cb[k].up[1], cb[k].up[2]] }; } return o; };
  const valid = allV(tok, cube);
  if (type === 'A') {
    const net = netOf(shape(), cube), f = fold(net.map(c => [c.x, c.y])), i = R(6), j = f.findIndex(o => vk(o.n) === vk(f[i].n.map(x => -x)));
    const others = shuf([0, 1, 2, 3, 4, 5].filter(k => k !== i && k !== j)).slice(0, lv.nOpt - 1).map(k => net[k].t);
    const opts = shuf(others.concat([net[j].t])); return { type, tok, net, mark: i, opts, ok: opts.indexOf(net[j].t) };
  }
  if (type === 'B') {
    const net = netOf(shape(), cube), G = pick(ROT), good = viewOf(cube, G), seen = new Set([sigV(tok, good)]), opts = [good];
    for (let g = 0; opts.length < lv.nOpt && g < 500; g++) {
      const m = lv.close ? pick(['r', 'r', 'm', 's']) : pick(['r', 's', 'm', 'o']); let v = viewOf(cube, G).map(e => ({ ...e }));
      if (m === 'r') { const i = R(3); v[i].up = turn(VIS[i], v[i].up, 1 + R(3)); }
      else if (m === 's') { const i = R(3), j = (i + 1 + R(2)) % 3; [v[i].t, v[j].t] = [v[j].t, v[i].t]; }
      else if (m === 'm') v = viewOf(mirror(cube), pick(ROT));
      else { const i = R(3), opp = Object.keys(cube).find(k => cube[k].t !== v[i].t && vk(mv(G, k.split(',').map(Number))) === vk(VIS[i].map(x => -x)));
        v[i] = { t: cube[opp].t, up: pick([X, Y, Z, X.map(x => -x), Y.map(x => -x), Z.map(x => -x)].filter(u => dot(u, VIS[i]) === 0)) }; }
      const s = sigV(tok, v); if (valid.has(s) || seen.has(s)) continue; seen.add(s); opts.push(v);
    }
    const o2 = shuf(opts.slice()); return { type, tok, net, opts: o2, ok: o2.indexOf(good) };
  }
  // C: kuri išklotinė susilanksto į parodytą kubą
  const view = viewOf(cube, pick(ROT)), vs = sigV(tok, view), good = netOf(shape(), cube), opts = [good], seen = new Set();
  for (let g = 0; opts.length < lv.nOpt && g < 500; g++) {
    let cb = JSON.parse(JSON.stringify(cube)); const ks = Object.keys(cb), m = lv.close ? pick(['r', 'm', 's']) : pick(['r', 's', 'm', 'o']);
    if (m === 'm') cb = mirror(cb);
    else if (m === 'r') { const k = pick(ks); cb[k].up = turn(k.split(',').map(Number), cb[k].up, 1 + R(3)); }
    else { const a = pick(ks), b = pick(ks.filter(k => k !== a && (m === 'o') === (dot(k.split(',').map(Number), a.split(',').map(Number)) === -1))); [cb[a].t, cb[b].t] = [cb[b].t, cb[a].t]; }
    if (allV(tok, cb).has(vs)) continue;
    const net = netOf(shape(), cb), key = JSON.stringify(net.map(c => [c.x, c.y, c.t, SYM[tok[c.t].s].o === 4 ? 0 : c.k]));
    if (seen.has(key)) continue; seen.add(key); opts.push(net);
  }
  const o2 = shuf(opts.slice()); return { type, tok, view, opts: o2, ok: o2.indexOf(good) };
}
/* ---------- piešimas ---------- */
const symG = (tk, tr) => tk.s === 'none' ? '' : `<g transform="${tr}" fill="#1b2130" stroke="#1b2130" stroke-width="0">${SYM[tk.s].d}</g>`;
function netSvg(tok, net, mark) {
  const W = Math.max(...net.map(c => c.x)) + 1, H = Math.max(...net.map(c => c.y)) + 1;
  return `<svg viewBox="-.1 -.1 ${W + .2} ${H + .2}" aria-hidden="true">` + net.map((c, i) => { const x = c.x, y = H - 1 - c.y;
    return `<rect x="${x}" y="${y}" width="1" height="1" fill="${tok[c.t].c}" stroke="${i === mark ? 'var(--accent)' : '#1b2130'}" stroke-width="${i === mark ? .12 : .035}"/>` + symG(tok[c.t], `translate(${x + .5} ${y + .5}) scale(1 -1) rotate(${90 * c.k})`) +
      (i === mark ? `<circle cx="${x + .5}" cy="${y + .5}" r=".44" fill="none" stroke="var(--accent)" stroke-width=".07" stroke-dasharray=".12 .08"/>` : ''); }).join('') + '</svg>';
}
// dešinioji sistema, žiūrima iš taško (1,1,1): +x siena kairėje apačioje, +y — dešinėje
const PX = v => [(v[1] - v[0]) * 0.866, (v[0] + v[1]) * 0.5 - v[2]];
function cubeSvg(tok, view) {
  const shade = ['', 'filter:brightness(.78)', 'filter:brightness(.9)'];
  return '<svg viewBox="-1.05 -1.1 2.1 2.2" aria-hidden="true">' + view.map((e, i) => { const W = VIS[i], up = e.up, r = cross(up, W), c = W.map(x => x / 2);
    const pt = (a, b) => PX(c.map((x, j) => x + a * r[j] + b * up[j])).map(z => z.toFixed(3)).join(',');
    const [A, B] = PX(r), [C, D] = PX(up), [E, F] = PX(c);
    return `<g style="${shade[i]}"><polygon points="${pt(-.5, -.5)} ${pt(.5, -.5)} ${pt(.5, .5)} ${pt(-.5, .5)}" fill="${tok[e.t].c}" stroke="#1b2130" stroke-width=".03" stroke-linejoin="round"/>${symG(tok[e.t], `matrix(${A} ${B} ${C} ${D} ${E} ${F})`)}</g>`; }).join('') + '</svg>';
}
const symSvg = tk => `<svg viewBox="-.55 -.55 1.1 1.1" aria-hidden="true"><rect x="-.5" y="-.5" width="1" height="1" rx=".08" fill="${tk.c}" stroke="#1b2130" stroke-width=".03"/>${symG(tk, 'scale(1 -1)')}</svg>`;

IQ.register({
  id: 'isklotine', name: 'Kubo išklotinė', cat: 'erdve',
  desc: 'Sulankstyk kubą mintyse: priešingos sienos, kubo vaizdai ir išklotinės.',
  skill: 'Erdvinė vaizduotė',
  rules: '<p>Išklotinė — tai iškarpa, iš kurios sulenkus kraštus gaunamas kubas (piešiniai lieka išorėje). Klausimų rūšys:</p><ul>' +
    '<li><b>Priešinga siena:</b> kuri siena bus priešais pažymėtą (punktyru) sieną?</li><li><b>Kuris kubas?</b> Kuris iš kubų gaunamas sulankstant išklotinę? Svarbu ir tai, kurios sienos yra greta, ir kaip pasukti piešiniai.</li>' +
    '<li><b>Kuri išklotinė?</b> Iš kurios išklotinės galima sulankstyti parodytą kubą?</li></ul>' +
    '<p>Spausk atsakymą arba klavišus 1–4. Užduotyje 6 klausimai, galima suklysti vieną kartą. Aukštesniuose lygiuose yra laiko limitas klausimui ir dažnesni beveik vienodi variantai.</p>' +
    '<p>1 lygis — tik spalvos ir paprastos išklotinės, 2 lygis — visos 11 išklotinių, 3 lygis — atsiranda kryptingi piešiniai, 4 lygis — visi piešiniai kryptingi, 5–6 lygiai — vienspalviai kubai, laikas ribotas.</p>',
  unit: 'tšk.',
  icon: '<path d="M14 6h8v8h8v8h-8v8h-8v-8H6v-8h8z"/><path d="M14 14h8v8h-8z"/>',
  brain: { r: ['parietal', 'occipital'], a: 'gv',
    about: 'Išklotinių lankstymas mintyse — klasikinė erdvinės vaizduotės užduotis (panaši yra daugelyje gebėjimų testų). Sprendžiant reikia mintyse sukti ir lenkti plokštumas, o tai siejama su momeninės ir pakaušinės skilčių veikla. Tyrimai rodo, kad tokių užduočių sprendimas su praktika gerėja, tačiau tai nereiškia, kad keičiasi bendras intelektas.',
    tip: 'Pasirink vieną sieną kaip „dugną“ ir lenk aplink ją po vieną kaimynę. Priešingos sienos išklotinėje niekada neliečia viena kitos ir eilėje yra per vieną langelį.' },
  gen, _h: { fold, NETS, SYM, ROT, allV, sigV, viewOf, PX, VIS, cross },
  start(root, api) {
    const { h } = IQ;
    IQ.css('isklotine', `
      .ik-wrap{width:min(560px,100%);display:flex;flex-direction:column;align-items:center;gap:8px}
      .ik-q{font-weight:600;text-align:center;font-size:15px;line-height:1.3;min-height:20px}
      .ik-main{width:min(250px,70vw);height:min(170px,27vh);display:grid;place-items:center}
      .ik-main svg{width:100%;height:100%}
      .ik-opts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;width:100%;touch-action:manipulation}
      .ik-opts.n3{grid-template-columns:repeat(3,minmax(0,1fr))}
      @media(max-width:560px){.ik-opts{grid-template-columns:repeat(2,minmax(0,1fr))}.ik-opts.n3{grid-template-columns:repeat(3,minmax(0,1fr))}}
      .ik-o{position:relative;height:min(124px,19vh);min-height:72px;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:8px 6px 6px;color:var(--ink)}
      .ik-o.sym{height:min(96px,15vh)}
      .ik-o svg{width:100%;height:100%;display:block}
      .ik-o b{position:absolute;left:7px;top:3px;font-size:12px;color:var(--muted)}
      .ik-o.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card))}
      .ik-o.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
      .ik-bar{height:6px;width:100%;background:var(--card2);border-radius:9px;overflow:hidden}.ik-bar i{display:block;height:100%;background:var(--brand)}
      .ik-dots{display:flex;gap:6px}.ik-dots i{width:12px;height:12px;border-radius:50%;background:var(--card2);border:1px solid var(--line)}
      .ik-dots i.g{background:var(--good)}.ik-dots i.b{background:var(--bad)}`);
    const L = api.level, lv = LV[L], N = 6, TIME = lv.time ? (lv.time - api.task) * 1000 : 0;
    let qi = 0, good = 0, bad = 0, score = 0, q, busy = false, t0 = 0;
    const qEl = h('div', { class: 'ik-q' }), main = h('div', { class: 'ik-main' }), opts = h('div', { class: 'ik-opts' }), bar = h('div', { class: 'ik-bar' }, h('i')), dots = h('div', { class: 'ik-dots' });
    const wrap = h('div', { class: 'ik-wrap' }, qEl, main, opts, TIME ? bar : null, dots); root.append(wrap);
    const TXT = { A: 'Kuri siena bus priešais pažymėtą?', B: 'Kuris kubas sulankstomas iš šios išklotinės?', C: 'Iš kurios išklotinės sulankstomas šis kubas?' };
    function next() {
      if (bad > 1) return api.lose(`Teisingai ${good} iš ${qi}. Leidžiama suklysti tik kartą.`, score);
      if (qi >= N) return api.win(`Teisingai ${good} iš ${N}.`, score);
      q = gen(L, api.task, Math.random); busy = false; t0 = Date.now();
      qEl.textContent = TXT[q.type];
      main.innerHTML = q.type === 'C' ? cubeSvg(q.tok, q.view) : netSvg(q.tok, q.net, q.type === 'A' ? q.mark : -1);
      opts.className = 'ik-opts' + (q.opts.length === 3 ? ' n3' : ''); opts.innerHTML = '';
      q.opts.forEach((o, i) => { const b = h('button', { class: 'ik-o' + (q.type === 'A' ? ' sym' : ''), 'data-opt': i, 'aria-label': 'Variantas ' + (i + 1), onclick: () => answer(i) }, h('b', null, String(i + 1)));
        b.insertAdjacentHTML('beforeend', q.type === 'A' ? symSvg(q.tok[o]) : q.type === 'B' ? cubeSvg(q.tok, o) : netSvg(q.tok, o, -1)); opts.append(b); });
      dots.innerHTML = ''; for (let i = 0; i < N; i++) dots.append(h('i', { class: i < qi ? (hist[i] ? 'g' : 'b') : '' }));
      api.status(`Klausimas ${qi + 1}/${N} · klaidų ${bad}/1`);
    }
    const hist = [];
    function answer(i) {
      if (busy || api.ended) return; busy = true;
      const ok = i === q.ok, bs = opts.children;
      if (i >= 0) bs[i].classList.add(ok ? 'ok' : 'bad'); bs[q.ok].classList.add('ok');
      hist.push(ok); qi++;
      if (ok) { good++; score += 100 + (TIME ? Math.max(0, Math.round((TIME - (Date.now() - t0)) / 1000)) : 0); } else bad++;
      api.after(ok ? 450 : 1300, next);
    }
    if (TIME) api.every(100, () => { if (busy || api.ended) return; const left = TIME - (Date.now() - t0); bar.firstChild.style.width = Math.max(0, left / TIME * 100) + '%'; if (left <= 0) { api.toast('Laikas baigėsi'); answer(-1); } });
    api.key(e => { const n = +e.key; if (n >= 1 && n <= q.opts.length) answer(n - 1); });
    root._t = { ok: () => q.ok, q: () => q, expire: () => { t0 = -1e12; } };
    next();
  }
});
})();
