// Partija „erdve2“: generatorių teisingumo ir išsprendžiamumo testas (be naršyklės).
// isklotine, pjuvis, kitapuse, tangramas, grandine, sinonimai — po 200 užduočių kiekvienam iš 6 lygių.
// Geometrija tikrinama NEPRIKLAUSOMAI nuo žaidimų kodo: išklotinės lankstomos tikrais 3D vyriais, pjūviai skaičiuojami
// rastru pagal kūno lygtis, vaizdai — projektuojant kubelius, tangramo dalys — taškų dengimu.
const path = require('path');
const G = {}; global.window = {}; global.IQ = { register: g => { G[g.id] = g; }, css() {}, h() {} };
for (const id of ['isklotine', 'pjuvis', 'kitapuse', 'tangramas', 'grandine', 'sinonimai']) require(path.join(__dirname, '..', 'games', id + '.js'));
const N = +process.env.N || 200; let T0 = Date.now(); const dt = () => { const d = ((Date.now() - T0) / 1000).toFixed(1) + ' s'; T0 = Date.now(); return d; };
let fails = 0; const bad = (m) => { if (fails < 25) console.log('FAIL ' + m); fails++; };
const rng = seed => { let s = Math.imul(seed, 2654435761) >>> 0 || 1; const f = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; for (let i = 0; i < 8; i++) f(); return f; };
const rng_old = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const V3 = { add: (a, b) => a.map((x, i) => x + b[i]), sub: (a, b) => a.map((x, i) => x - b[i]), mul: (a, k) => a.map(x => x * k), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
const close = (a, b, e = 1e-6) => a.every((x, i) => Math.abs(x - b[i]) < e);
const rd = v => v.map(x => Math.round(x * 1e6) / 1e6 + 0);

/* ===================== 1. Kubo išklotinė ===================== */
(function () {
  const g = G.isklotine, H = g._h;
  // simbolių sukimo simetrija (nustatyta pagal piešinius): 4 — nesvarbu, 2 — tik 180°, 1 — kryptingas
  const ORD = { none: 4, ring: 4, plus: 4, rombas: 4, bar: 2, arrow: 1, dot: 1, half: 1, tee: 1, ell: 1, tri: 1 };
  for (const k in ORD) if (H.SYM[k].o !== ORD[k]) bad('isklotine: simbolio ' + k + ' simetrija');
  // Rodrigo sukimas apie ašį per tašką
  const rotAx = (u, th) => { const c = Math.cos(th), s = Math.sin(th), [x, y, z] = u;
    return [[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]]; };
  const mm = (A, B) => A.map((r, i) => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const mv = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  // tikras lankstymas vyriais: popierius plokštumoje z=0, spausdinta pusė į +z, kraštai lenkiami žemyn
  function foldHinge(cells) { // cells: [[x,y], ...] (langelis [x,x+1]×[y,y+1])
    const key = c => c[0] + ',' + c[1], idx = new Map(cells.map((c, i) => [key(c), i])), T = Array(cells.length);
    T[0] = { M: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], t: [0, 0, 0] }; const q = [0];
    while (q.length) { const i = q.shift(); for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = idx.get(key([cells[i][0] + d[0], cells[i][1] + d[1]])); if (j == null || T[j]) continue;
      // vyris: bendra kraštinė; sukame vaiką 90° taip, kad kryptis d virstų -z
      const hp = [cells[i][0] + .5 + d[0] / 2, cells[i][1] + .5 + d[1] / 2, 0], ax = V3.cross([d[0], d[1], 0], [0, 0, -1]), R = rotAx(ax, Math.PI / 2);
      const P = T[i], M = mm(P.M, R), t = V3.add(P.t, mv(P.M, V3.sub(hp, mv(R, hp)))); T[j] = { M, t }; q.push(j); } }
    if (T.some(x => !x)) return null;
    const ap = (Tc, p) => V3.add(mv(Tc.M, p), Tc.t);
    const cen = [cells[0][0] + .5, cells[0][1] + .5, -.5];
    const out = cells.map((c, i) => { const ctr = ap(T[i], [c[0] + .5, c[1] + .5, 0]), n = mv(T[i].M, [0, 0, 1]); return { ctr: V3.sub(ctr, cen), n, M: T[i].M }; });
    const ok = out.every(o => close(o.ctr, V3.mul(o.n, .5), 1e-9)) && new Set(out.map(o => rd(o.n).join())).size === 6;
    return ok ? out : null;
  }
  // savos 11 išklotinių: visi heksominai, kurie susilanksto
  { let cur = new Set(['0,0']); const norm = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(c => [c[0] - mx, c[1] - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
    let sets = [[[0, 0]]]; for (let n = 1; n < 6; n++) { const nx = new Map(); for (const cs of sets) for (const c of cs) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = [c[0] + d[0], c[1] + d[1]]; if (cs.some(e => e[0] === p[0] && e[1] === p[1])) continue; const s = norm(cs.concat([p])); nx.set(JSON.stringify(s), s); } sets = [...nx.values()]; }
    const tr = [c => c, c => [-c[1], c[0]], c => [-c[0], -c[1]], c => [c[1], -c[0]], c => [-c[0], c[1]], c => [c[1], c[0]], c => [c[0], -c[1]], c => [-c[1], -c[0]]];
    const free = new Set(sets.map(cs => tr.map(t => JSON.stringify(norm(cs.map(t)))).sort()[0]));
    const nets = [...free].filter(k => foldHinge(JSON.parse(k)));
    if (nets.length !== 11 || H.NETS.length !== 11) bad(`isklotine: išklotinių ${nets.length}/${H.NETS.length}, turi būti 11`);
    void cur; }
  // projekcija neturi būti veidrodinė: matomos sienos žiūrint iš išorės — r→up prieš laikrodžio rodyklę
  for (const W of H.VIS) for (const u of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]]) { if (V3.dot(u, W) !== 0) continue;
    const r = V3.cross(u, W), a = H.PX(r), b = H.PX(u); if (a[0] * b[1] - a[1] * b[0] >= 0) bad('isklotine: veidrodinė projekcija'); }
  // 24 sukimai (savi): generuojam iš 90° sukimų apie ašis
  const ROT = (() => { const gens = [rotAx([1, 0, 0], Math.PI / 2), rotAx([0, 0, 1], Math.PI / 2)].map(M => M.map(r => r.map(Math.round))), seen = new Map(), q = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]];
    while (q.length) { const M = q.pop(), k = JSON.stringify(M); if (seen.has(k)) continue; seen.set(k, M); for (const G2 of gens) q.push(mm(G2, M)); } return [...seen.values()]; })();
  if (ROT.length !== 24) bad('isklotine: sukimų ne 24');
  const turn2 = (k) => { let v = [0, 1]; for (let i = 0; i < k; i++) v = [-v[1], v[0]]; return v; };
  const cubeOf = (tok, net) => { const f = foldHinge(net.map(c => [c.x, c.y])); if (!f) return null; return net.map((c, i) => ({ n: rd(f[i].n), t: c.t, up: rd(mv(f[i].M, [...turn2(c.k), 0])) })); };
  const eqUp = (tk, a, b) => { const o = ORD[tk.s]; return o === 4 || close(a, b) || (o === 2 && close(a, b.map(x => -x))); };
  const viewOK = (tok, cube, view) => ROT.some(Gm => H.VIS.every((W, i) => { const f = cube.find(c => close(mv(Gm, c.n), W)); return f.t === view[i].t && eqUp(tok[f.t], mv(Gm, f.up), view[i].up); }));
  for (let L = 0; L < 6; L++) for (let s = 0; s < N; s++) {
    const q = g.gen(L, s % 10, rng(1000 * L + s + 1)), tag = `isklotine L${L}#${s} ${q.type}`;
    if (q.ok < 0 || q.opts.length !== (L ? 4 : 3)) { bad(tag + ': variantų/atsakymo klaida'); continue; }
    if (new Set(q.tok.map(t => t.s + t.c)).size !== 6) bad(tag + ': žetonai kartojasi');
    if (q.type === 'A') { const c = cubeOf(q.tok, q.net), m = c[q.mark], opp = c.find(x => close(x.n, m.n.map(v => -v)));
      const hits = q.opts.filter(t => t === opp.t).length; if (!c || hits !== 1 || q.opts[q.ok] !== opp.t || q.opts.includes(m.t) || new Set(q.opts).size !== q.opts.length) bad(tag); }
    else if (q.type === 'B') { const c = cubeOf(q.tok, q.net); if (!c) { bad(tag + ': ne išklotinė'); continue; }
      const v = q.opts.map(o => viewOK(q.tok, c, o)); if (v.filter(x => x).length !== 1 || !v[q.ok]) bad(tag + ': teisingų ' + v.filter(x => x).length); }
    else { const v = q.opts.map(net => { const c = cubeOf(q.tok, net); if (!c) bad(tag + ': variantas ne išklotinė'); return c && viewOK(q.tok, c, q.view); });
      if (v.filter(x => x).length !== 1 || !v[q.ok]) bad(tag + ': teisingų ' + v.filter(x => x).length); }
  }
  console.log('isklotine: 11 išklotinių, lankstymas vyriais, ' + 6 * N + ' klausimų patikrinta (' + dt() + ')');
})();

/* ===================== 2. Vaizdas iš kitos pusės ===================== */
(function () {
  const g = G.kitapuse, H = g._h;
  // stebėtojo „dešinė“ kiekvienai pusei: dešinė = žiūrėjimo kryptis × aukštyn
  const RIGHT = { f: V3.cross([-1, 0, 0], [0, 0, 1]), r: V3.cross([0, -1, 0], [0, 0, 1]), b: V3.cross([1, 0, 0], [0, 0, 1]), l: V3.cross([0, 1, 0], [0, 0, 1]) };
  function project(hm, side) { const W = hm.length, D = hm[0].length, vox = []; for (let x = 0; x < W; x++) for (let y = 0; y < D; y++) for (let z = 0; z < hm[x][y]; z++) vox.push([x, y, z]);
    if (side === 't') { const m = Array.from({ length: W }, () => Array(D).fill(0)); vox.forEach(([x, y]) => { m[x][y] = 1; }); return m; } // eilutė = x (galas viršuje), stulpelis = y
    const R = RIGHT[side], cells = []; for (let x = 0; x < W; x++) for (let y = 0; y < D; y++) cells.push(V3.dot([x, y, 0], R)); const mn = Math.min(...cells), n = Math.max(...cells) - mn + 1;
    const col = Array(n).fill(0); vox.forEach(v => { const c = V3.dot(v, R) - mn; col[c] = Math.max(col[c], v[2] + 1); }); return col; }
  const P = H.P, c3 = V3.cross(H.RV, H.UV);
  if (V3.dot(c3, H.DV) < .99) bad('kitapuse: projekcija veidrodinė');
  if (!(P([1, 0, 0])[0] < 0 && P([0, 1, 0])[0] > 0)) bad('kitapuse: priekis (+x) turi būti kairėje, dešinė (+y) — dešinėje');
  for (let L = 0; L < 6; L++) for (let s = 0; s < N; s++) {
    const q = g.gen(L, s % 10, rng(2000 * L + s + 7)), tag = `kitapuse L${L}#${s} ${q.type}`, J = JSON.stringify;
    if (q.opts.length !== (L ? 4 : 3) || q.ok < 0) { bad(tag + ': variantai'); continue; }
    if (new Set(q.opts.map(J)).size !== q.opts.length) bad(tag + ': vienodi variantai');
    if (q.type === 'S') { const want = J(['f', 'r', 't'].map(sd => project(q.hm, sd))); if (J(q.views) !== want) bad(tag + ': vaizdai');
      const m = q.opts.map(o => J(['f', 'r', 't'].map(sd => project(o, sd))) === want); if (m.filter(x => x).length !== 1 || !m[q.ok]) bad(tag + ': tinka ' + m.filter(x => x).length);
      if (!q.opts.every(o => H.readable(o))) bad(tag + ': neįskaitomas statinys'); }
    else { const want = J(project(q.hm, q.side)), m = q.opts.map(o => J(o) === want); if (m.filter(x => x).length !== 1 || !m[q.ok]) bad(tag + ': tinka ' + m.filter(x => x).length);
      if (q.type === 'V' && !H.readable(q.hm)) bad(tag + ': neįskaitomas'); }
  }
  console.log('kitapuse: ' + 6 * N + ' klausimų, vaizdai perskaičiuoti iš kubelių (' + dt() + ')');
})();

/* ===================== 3. Pjūvis ===================== */
(function () {
  const g = G.pjuvis;
  function inside(S, p) { const [x, y, z] = p, e = 1e-12;
    switch (S.kind) {
      case 'kubas': case 'gretasienis': { const { a, b, c } = S.dims; return x >= -e && x <= a + e && y >= -e && y <= b + e && z >= -e && z <= c + e; }
      case 'prizme': return z >= 0 && z <= S.dims.h && y >= 0 && y <= Math.sqrt(3) * x + e && y <= Math.sqrt(3) * (1 - x) + e;
      case 'piramide': { const k = .5 * (1 - z / S.dims.h); return z >= 0 && z <= S.dims.h && Math.abs(x - .5) <= k && Math.abs(y - .5) <= k; }
      case 'tetraedras': { const V = S.V, c = V3.mul(V.reduce(V3.add, [0, 0, 0]), .25); // kiekvienai sienai — taškas toje pačioje pusėje kaip centras
        return [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 3, 1], [1, 2, 3, 0]].every(([i, j, k, o]) => { const n = V3.cross(V3.sub(V[j], V[i]), V3.sub(V[k], V[i])); return V3.dot(n, V3.sub(p, V[i])) * V3.dot(n, V3.sub(V[o], V[i])) >= -e; }); }
      case 'cilindras': return z >= 0 && z <= S.dims.h && (x - .5) ** 2 + (y - .5) ** 2 <= .25;
      case 'kugis': return z >= 0 && z <= S.dims.h && Math.hypot(x - .5, y - .5) <= .5 * (1 - z / S.dims.h);
      case 'profilis': { if (y < 0 || y > S.Ly) return false; let c = false; const P = S.prof; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
    } }
  function rasterSec(S, n, d) { // plokštumos taškai p = n*d + u*e1 + v*e2; pirmiau stambus rastras ribai rasti, paskui smulkus
    const a = Math.abs(n[0]) < .5 ? [1, 0, 0] : [0, 1, 0], e1 = V3.cross(n, a).map((x, i, A) => x / Math.hypot(...A)), e2 = V3.cross(n, e1), o = V3.mul(n, d);
    const at = (u, v) => V3.add(o, V3.add(V3.mul(e1, u), V3.mul(e2, v)));
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const C = 110, R = 2.6;
    for (let i = 0; i < C; i++) for (let j = 0; j < C; j++) { const u = -R + (i + .5) * 2 * R / C, v = -R + (j + .5) * 2 * R / C; if (inside(S, at(u, v))) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } }
    const pad = 2 * R / C * 1.5; u0 -= pad; v0 -= pad; u1 += pad; v1 += pad;
    const M = 220, su_ = (u1 - u0) / M, sv_ = (v1 - v0) / M, grid = new Uint8Array(M * M); let A = 0, su = 0, sv = 0, suu = 0, svv = 0, suv = 0;
    for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) { const u = u0 + (i + .5) * su_, v = v0 + (j + .5) * sv_;
      if (inside(S, at(u, v))) { grid[i * M + j] = 1; A++; su += u; sv += v; suu += u * u; svv += v * v; suv += u * v; } }
    const da = su_ * sv_, cu = su / A, cv = sv / A, xx = suu / A - cu * cu, yy = svv / A - cv * cv, xy = suv / A - cu * cv, tr = xx + yy, de = Math.sqrt(((xx - yy) / 2) ** 2 + xy * xy);
    let comps = 0; const seen = new Uint8Array(M * M); for (let k = 0; k < M * M; k++) if (grid[k] && !seen[k]) { let sz = 0; const stck = [k]; seen[k] = 1; while (stck.length) { const c = stck.pop(), i = Math.floor(c / M), j = c % M; sz++;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj, kk = ii * M + jj; if (ii >= 0 && jj >= 0 && ii < M && jj < M && grid[kk] && !seen[kk]) { seen[kk] = 1; stck.push(kk); } } } if (sz > A * .01) comps++; } // rastro trupiniai neskaičiuojami
    return { A: A * da, eig: (tr / 2 - de) / (tr / 2 + de), comps };
  }
  function poly(parts) { let A = 0, per = 0, sx = 0, sy = 0; const cs = [], angs = [];
    parts = parts.map(p => { const s = p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0); return s < 0 ? p.slice().reverse() : p; });
    // momentai trikampiais iš pirmo taško
    let xx = 0, yy = 0, xy = 0;
    for (const p of parts) { for (let i = 1; i + 1 < p.length; i++) { const t = [p[0], p[i], p[i + 1]], a = ((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])) / 2;
        const gx = (t[0][0] + t[1][0] + t[2][0]) / 3, gy = (t[0][1] + t[1][1] + t[2][1]) / 3; A += a; sx += a * gx; sy += a * gy;
        const ex = t.map(q => q[0]), ey = t.map(q => q[1]); xx += a / 6 * (ex[0] ** 2 + ex[1] ** 2 + ex[2] ** 2 + ex[0] * ex[1] + ex[1] * ex[2] + ex[0] * ex[2]); yy += a / 6 * (ey[0] ** 2 + ey[1] ** 2 + ey[2] ** 2 + ey[0] * ey[1] + ey[1] * ey[2] + ey[0] * ey[2]);
        xy += a / 12 * (2 * ex[0] * ey[0] + 2 * ex[1] * ey[1] + 2 * ex[2] * ey[2] + ex[0] * ey[1] + ex[1] * ey[0] + ex[1] * ey[2] + ex[2] * ey[1] + ex[0] * ey[2] + ex[2] * ey[0]); }
      for (let i = 0; i < p.length; i++) { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length]; per += Math.hypot(c[0] - b[0], c[1] - b[1]);
        const t = Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) * 180 / Math.PI; if (Math.abs(t) > 20) angs.push(180 - t); } }
    const cx = sx / A, cy = sy / A, ixx = xx / A - cx * cx, iyy = yy / A - cy * cy, ixy = xy / A - cx * cy, tr = ixx + iyy, de = Math.sqrt(((ixx - iyy) / 2) ** 2 + ixy * ixy);
    return { A, eig: (tr / 2 - de) / (tr / 2 + de), comp: 4 * Math.PI * A / per / per, corners: angs.length, angs: angs.sort((a, b) => a - b), parts: parts.length }; }
  const differ = (a, b) => a.parts !== b.parts || a.corners !== b.corners || Math.abs(a.eig - b.eig) > .1 || Math.abs(a.comp - b.comp) > .035 || a.angs.some((x, i) => Math.abs(x - b.angs[i]) > 10);
  const kinds = {};
  for (let L = 0; L < 6; L++) for (let s = 0; s < N; s++) {
    const q = g.gen(L, s % 10, rng(3000 * L + s + 3)), tag = `pjuvis L${L}#${s} ${q.kind}`; kinds[q.kind] = 1;
    const r = rasterSec(q.S, q.plane.n, q.plane.d), c = poly(q.opts[q.ok]);
    if (Math.abs(c.A - r.A) / r.A > .03 || Math.abs(c.eig - r.eig) > .03 || c.parts !== r.comps) bad(`${tag}: pjūvis nesutampa (plotas ${c.A.toFixed(3)}/${r.A.toFixed(3)}, eig ${c.eig.toFixed(3)}/${r.eig.toFixed(3)}, dalys ${c.parts}/${r.comps})`);
    const ds = q.opts.map(poly); for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) if (!differ(ds[i], ds[j])) bad(`${tag}: variantai ${i + 1} ir ${j + 1} per panašūs`);
    if (q.opts.length !== (L ? 4 : 3)) bad(tag + ': variantų skaičius');
  }
  console.log('pjuvis: ' + 6 * N + ' pjūvių sutikrinta rastru; kūnai: ' + Object.keys(kinds).join(', ') + ' (' + dt() + ')');
})();

/* ===================== 4. Tangramas ===================== */
(function () {
  const g = G.tangramas, H = g._h;
  // klasikinės dalys: plotai 2,2,1,½,½,1,1 (mažojo trikampio statinis = 1)
  const area = p => Math.abs(p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0)) / 2;
  const want = [2, 2, 1, .5, .5, 1, 1]; H.PIECES.forEach((p, i) => { if (Math.abs(area(p.p) - want[i]) > 1e-9) bad('tangramas: dalies ' + p.id + ' plotas'); });
  const pose = (s) => H.PIECES[s.k].p.map(([x, y]) => { if (s.f) x = -x; const a = s.r * Math.PI / 4; return [x * Math.cos(a) - y * Math.sin(a) + s.x, x * Math.sin(a) + y * Math.cos(a) + s.y]; });
  const inP = (P, x, y) => { let sg = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (Math.abs(c) < 1e-9) return false; if (sg && Math.sign(c) !== sg) return false; sg = Math.sign(c); } return true; };
  const inTarget = (T, x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i - .5, fy = y - j - .5; // kuris ketvirtis: pagal įstrižaines
    const q = Math.abs(fx) > Math.abs(fy) ? (fx > 0 ? 1 : 3) : (fy > 0 ? 2 : 0); return T.has(i + ',' + j + ',' + q); };
  for (let L = 0; L < 6; L++) for (let s = 0; s < Math.min(N, 120); s++) {
    const q = g.gen(L, s % 10, rng(4000 * L + s + 11)), tag = `tangramas L${L}#${s}`;
    if (q.sol.length !== 7 || new Set(q.sol.map(p => p.k)).size !== 7) { bad(tag + ': ne 7 dalių'); continue; }
    const polys = q.sol.map(pose); let errs = 0, cov = 0;
    for (let x = -0.5; x < q.w + .5; x += 1 / 7) for (let y = -0.5; y < q.h + .5; y += 1 / 7) { const px = x + .0123, py = y + .0317, n = polys.filter(P => inP(P, px, py)).length, t = inTarget(q.target, px, py);
      if (n > 1 || (t && n !== 1) || (!t && n)) errs++; if (t) cov++; }
    if (errs) bad(`${tag}: ${errs} taškų nesutampa`);
    if (q.target.size !== 32 || cov < 300) bad(`${tag}: silueto plotas ${q.target.size / 4}`);
    if (!H.check(q.sol, q.target)) bad(tag + ': žaidimo patikra nepriima sprendimo');
    if (H.holes(q.target)) bad(tag + ': siluete skylė');
  }
  console.log('tangramas: siluetai sutikrinti taškų dengimu, 6 lygiai (' + dt() + ')');
})();

/* ===================== 5. Žodžių grandinė ===================== */
(function () {
  const g = G.grandine, W = g._h.WORDS, D = new Set(W), LT = 'aąbcčdeęėfghiįyjklmnoprsštuųūvzž';
  if (D.size !== W.length) bad('grandine: žodžiai kartojasi');
  for (const w of W) if (![...w].every(c => LT.includes(c)) || w.length < 4 || w.length > 6) bad('grandine: blogas žodis ' + w);
  const one = (a, b) => a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1;
  const dist = (a, b) => { const d = new Map([[a, 0]]), q = [a]; while (q.length) { const w = q.shift(); if (w === b) return d.get(w); for (const v of W) if (!d.has(v) && one(w, v)) { d.set(v, d.get(w) + 1); q.push(v); } } return Infinity; };
  const RNG = [[2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 9]];
  for (let L = 0; L < 6; L++) for (let s = 0; s < N; s++) {
    const q = g.gen(L, s % 10, rng(5000 * L + s + 5)), tag = `grandine L${L}#${s} ${q.start}->${q.goal}`, d = dist(q.start, q.goal);
    if (d !== q.min || d < RNG[L][0] || d > RNG[L][1]) bad(`${tag}: atstumas ${d}, žaidime ${q.min}`);
    if (q.path.length !== q.min + 1 || q.path[0] !== q.start || q.path[q.min] !== q.goal || q.path.some((w, i) => i && !one(q.path[i - 1], w)) || q.path.some(w => !D.has(w))) bad(tag + ': kelias');
    if (q.limit < q.min) bad(tag + ': limitas');
  }
  console.log('grandine: ' + W.length + ' žodžiai, ' + 6 * N + ' grandinių perskaičiuota BFS');
})();

/* ===================== 6. Sinonimai ir antonimai ===================== */
(function () {
  const g = G.sinonimai, H = g._h, LT = 'aąbcčdeęėfghiįyjklmnoprsštuųūvzž';
  const allW = [...H.SYN.flatMap(c => c.w), ...H.ANT.flatMap(a => a.a), ...H.CATS.flatMap(c => c.w)];
  for (const w of allW) if (![...w].every(c => LT.includes(c))) bad('sinonimai: blogas žodis ' + w);
  const synW = H.SYN.flatMap(c => c.w); if (new Set(synW).size !== synW.length) bad('sinonimai: žodis keliose sinonimų grupėse');
  const catW = H.CATS.flatMap(c => c.w); if (new Set(catW).size !== catW.length) bad('sinonimai: kategorijos kertasi');
  for (const { a } of H.ANT) if (H.syn(a[0]).includes(a[1])) bad('sinonimai: ' + a + ' ir sinonimai, ir antonimai');
  const pairs = H.pairs(); if (pairs < 150) bad('sinonimai: porų tik ' + pairs);
  // savarankiškai: sinonimų ir antonimų ryšiai
  const synOf = w => new Set(H.SYN.filter(c => c.w.includes(w)).flatMap(c => c.w).filter(x => x !== w));
  const antOf = w => { const s = new Set(); for (const x of [w, ...synOf(w)]) for (const { a } of H.ANT) { const o = a[0] === x ? a[1] : a[1] === x ? a[0] : null; if (o) [o, ...synOf(o)].forEach(y => s.add(y)); } return s; };
  const seenTypes = {};
  for (let L = 0; L < 6; L++) for (let s = 0; s < N; s++) {
    const q = g.gen(L, s % 10, rng(6000 * L + s + 9)), tag = `sinonimai L${L}#${s} ${q.type} ${q.w}`; seenTypes[L + q.type] = 1;
    if (new Set(q.opts).size !== q.opts.length || q.opts.length !== (L ? 4 : 3)) { bad(tag + ': variantai'); continue; }
    if (q.type === 'S') { const n = q.opts.filter(o => synOf(q.w).has(o)); if (n.length !== 1 || q.opts[q.ok] !== n[0] || q.opts.includes(q.w)) bad(tag + ': ' + q.opts); }
    else if (q.type === 'A') { const n = q.opts.filter(o => antOf(q.w).has(o)); if (n.length !== 1 || q.opts[q.ok] !== n[0] || q.opts.includes(q.w)) bad(tag + ': ' + q.opts); }
    else if (q.type === 'O') { const c = H.CATS.find(c => c.n === q.cat), inA = q.opts.filter(o => c.w.includes(o)); if (inA.length !== 3 || c.w.includes(q.opts[q.ok])) bad(tag); }
    else { const it = H.CTX.find(x => x[0] === q.s); if (!it || q.opts[q.ok] !== it[1] || !/\[.+\]/.test(q.s)) bad(tag); }
  }
  if (!seenTypes['5C'] || !seenTypes['2O'] || !seenTypes['1A']) bad('sinonimai: trūksta klausimų rūšių');
  console.log(`sinonimai: ${pairs} sinonimų ir antonimų porų, ${H.CATS.length} kategorijos, ${H.CTX.length} kontekstų; ${6 * N} klausimų patikrinta`);
})();

console.log(fails ? 'NEPAVYKO: ' + fails : 'ERDVE2 GENERATORIŲ TESTAI PRAĖJO');
process.exit(fails ? 1 : 0);
