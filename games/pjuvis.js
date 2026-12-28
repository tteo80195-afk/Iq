/* Pjūvis — kokią figūrą gausi perpjovęs kūną plokštuma? */
(function () {
'use strict';
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, k) => a.map(x => x * k);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => mul(a, 1 / Math.hypot(...a));
/* ---------- kūnai: briaunainiai (cilindras ir kūgis — 96 kampų prizmė ir piramidė) ---------- */
const SEG = 96;
function poly(V, F) { const c = mul(V.reduce(add, [0, 0, 0]), 1 / V.length);
  const faces = F.map(f => { let n = nrm(cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]]))); if (dot(n, sub(V[f[0]], c)) < 0) n = mul(n, -1); return { f, n }; });
  const E = new Map(); faces.forEach((fc, i) => fc.f.forEach((a, k) => { const b = fc.f[(k + 1) % fc.f.length], key = Math.min(a, b) + '-' + Math.max(a, b); if (!E.has(key)) E.set(key, { a, b, fs: [] }); E.get(key).fs.push(i); }));
  return { V, faces, E: [...E.values()], c }; }
const ring = (r, z, k = SEG) => Array.from({ length: k }, (_, i) => [.5 + r * Math.cos(2 * Math.PI * i / k), .5 + r * Math.sin(2 * Math.PI * i / k), z]);
const SOLIDS = {
  kubas: () => box(1, 1, 1), gretasienis: () => box(...[[1, .6, 1.3], [1.4, .7, .8], [.7, .7, 1.4]][Math.floor(Math.random() * 3)]),
  prizme: () => { const t = [[0, 0], [1, 0], [.5, .866]], h = 1.2, V = t.map(p => [p[0], p[1], 0]).concat(t.map(p => [p[0], p[1], h]));
    return Object.assign(poly(V, [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]]), { kind: 'prizme', dims: { h } }); },
  piramide: () => Object.assign(poly([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [.5, .5, 1.1]], [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]), { kind: 'piramide', dims: { h: 1.1 } }),
  tetraedras: () => { const V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(p => p.map(x => .5 + x * .42)); return Object.assign(poly(V, [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]]), { kind: 'tetraedras' }); },
  cilindras: () => { const h = 1.2, V = ring(.5, 0).concat(ring(.5, h)), F = [Array.from({ length: SEG }, (_, i) => i), Array.from({ length: SEG }, (_, i) => SEG + i)];
    for (let i = 0; i < SEG; i++) F.push([i, (i + 1) % SEG, SEG + (i + 1) % SEG, SEG + i]); return Object.assign(poly(V, F), { kind: 'cilindras', curved: 1, dims: { r: .5, h } }); },
  kugis: () => { const h = 1.3, V = ring(.5, 0).concat([[.5, .5, h]]), F = [Array.from({ length: SEG }, (_, i) => i)];
    for (let i = 0; i < SEG; i++) F.push([i, (i + 1) % SEG, SEG]); return Object.assign(poly(V, F), { kind: 'kugis', curved: 1, dims: { r: .5, h } }); },
  profilis: () => { const Ps = [ // L, T, U profiliai (x,z), ištempti išilgai y
      [[0, 0], [1.2, 0], [1.2, .45], [.45, .45], [.45, 1.2], [0, 1.2]], [[0, 0], [1.2, 0], [1.2, .4], [.8, .4], [.8, 1.1], [.4, 1.1], [.4, .4], [0, .4]].map(p => [p[0], 1.1 - p[1]]).reverse(),
      [[0, 0], [1.2, 0], [1.2, 1.1], [.85, 1.1], [.85, .45], [.35, .45], [.35, 1.1], [0, 1.1]]], i = Math.floor(Math.random() * 3), P = Ps[i], Ly = .9;
    return { kind: 'profilis', pn: 'LTU'[i], prof: P, Ly, V: P.map(p => [p[0], 0, p[1]]).concat(P.map(p => [p[0], Ly, p[1]])), c: [.6, Ly / 2, .55] }; }
};
function box(a, b, c) { const V = []; for (const z of [0, c]) for (const [x, y] of [[0, 0], [a, 0], [a, b], [0, b]]) V.push([x, y, z]);
  return Object.assign(poly(V, [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]), { kind: a === b && b === c ? 'kubas' : 'gretasienis', dims: { a, b, c } }); }
/* ---------- pjūvis ---------- */
function basis(n) { const a = Math.abs(n[2]) < .9 ? [0, 0, 1] : [1, 0, 0], e1 = nrm(cross(a, n)); return [e1, cross(n, e1)]; }
function section(S, n, d) { // grąžina dalis (daugiakampius) plokštumos koordinatėmis ir 3D taškais
  const [e1, e2] = basis(n), o = mul(n, d), to2 = p => [dot(sub(p, o), e1), dot(sub(p, o), e2)];
  if (S.kind === 'profilis') return profSection(S, n, d, to2);
  const pts = [];
  for (const { a, b } of S.E) { const A = S.V[a], B = S.V[b], sa = dot(A, n) - d, sb = dot(B, n) - d;
    if (Math.abs(sa) < 1e-9) pts.push(A); if (Math.abs(sb) < 1e-9) pts.push(B);
    if (sa * sb < 0 && Math.abs(sa) > 1e-9 && Math.abs(sb) > 1e-9) pts.push(add(A, mul(sub(B, A), sa / (sa - sb)))); }
  const u = []; for (const p of pts) if (!u.some(q => Math.hypot(...sub(p, q)) < 1e-7)) u.push(p);
  if (u.length < 3) return null;
  const c2 = u.map(to2), m = [c2.reduce((s, p) => s + p[0], 0) / c2.length, c2.reduce((s, p) => s + p[1], 0) / c2.length];
  const ord = u.map((p, i) => i).sort((i, j) => Math.atan2(c2[i][1] - m[1], c2[i][0] - m[0]) - Math.atan2(c2[j][1] - m[1], c2[j][0] - m[0]));
  return { parts: [ord.map(i => c2[i])], p3: [ord.map(i => u[i])] };
}
function profSection(S, n, d, to2) { // tik plokštumos, statmenos y (profilis) arba lygiagrečios y (stačiakampiai)
  const Ly = S.Ly, P = S.prof;
  if (Math.abs(n[1]) > .99) { const y = d / n[1], p3 = P.map(p => [p[0], y, p[1]]); return { parts: [p3.map(to2)], p3: [p3] }; }
  // tiesė n0*x + n2*z = d profilio plokštumoje: atkarpos viduje profilio
  const dir = [-n[2], n[0]], p0 = [n[0] * d, n[2] * d], ts = [];
  P.forEach((A, i) => { const B = P[(i + 1) % P.length], e = [B[0] - A[0], B[1] - A[1]], den = dir[0] * e[1] - dir[1] * e[0]; if (Math.abs(den) < 1e-12) return;
    const w = [A[0] - p0[0], A[1] - p0[1]], t = (w[0] * e[1] - w[1] * e[0]) / den, s = (w[0] * dir[1] - w[1] * dir[0]) / den; if (s >= -1e-9 && s < 1 - 1e-9) ts.push(t); });
  ts.sort((a, b) => a - b); const parts = [], p3s = [];
  for (let i = 0; i + 1 < ts.length; i += 2) { const a = [p0[0] + dir[0] * ts[i], p0[1] + dir[1] * ts[i]], b = [p0[0] + dir[0] * ts[i + 1], p0[1] + dir[1] * ts[i + 1]];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6) continue;
    const q = [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], Ly, b[1]], [a[0], Ly, a[1]]]; parts.push(q.map(to2)); p3s.push(q); }
  return parts.length ? { parts, p3: p3s } : null;
}
/* ---------- formos aprašas (panašumui tikrinti: nepriklauso nuo dydžio, posūkio ir atspindžio) ---------- */
function moments(parts) { let A = 0, cx = 0, cy = 0;
  parts = parts.map(p => p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0) < 0 ? p.slice().reverse() : p);
  for (const p of parts) for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length], c = x0 * y1 - x1 * y0; A += c / 2; cx += (x0 + x1) * c / 6; cy += (y0 + y1) * c / 6; }
  cx /= A; cy /= A; let xx = 0, yy = 0, xy = 0;
  for (const p of parts) for (let i = 0; i < p.length; i++) { const x0 = p[i][0] - cx, y0 = p[i][1] - cy, x1 = p[(i + 1) % p.length][0] - cx, y1 = p[(i + 1) % p.length][1] - cy, c = x0 * y1 - x1 * y0;
    xx += (y0 * y0 + y0 * y1 + y1 * y1) * c / 12; yy += (x0 * x0 + x0 * x1 + x1 * x1) * c / 12; xy += (x0 * y1 + 2 * x0 * y0 + 2 * x1 * y1 + x1 * y0) * c / 24; }
  const tr = xx + yy, de = Math.sqrt(((xx - yy) / 2) ** 2 + xy * xy), l1 = tr / 2 + de, l2 = tr / 2 - de;
  return { A: Math.abs(A), cx, cy, eig: Math.abs(l2 / l1), ang: 0.5 * Math.atan2(-2 * xy, yy - xx) }; }
function desc(parts) {
  const m = moments(parts); let per = 0; const angles = [];
  for (const p of parts) { const s = Math.sign(p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0));
    for (let i = 0; i < p.length; i++) { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length];
      per += Math.hypot(c[0] - b[0], c[1] - b[1]);
      const t = Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) * s * 180 / Math.PI;
      if (Math.abs(t) > 20) angles.push(Math.round(180 - t)); } }
  return { parts: parts.length, corners: angles.length, angles: angles.sort((a, b) => a - b), eig: m.eig, comp: 4 * Math.PI * m.A / per / per };
}
function same(a, b) { if (a.parts !== b.parts || a.corners !== b.corners) return false;
  if (Math.abs(a.eig - b.eig) > .12 || Math.abs(a.comp - b.comp) > .04) return false;
  return a.angles.every((x, i) => Math.abs(x - b.angles[i]) <= 12); }
const ambiguous = parts => parts.some(p => p.some((b, i) => { const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length];
  const t = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) * 180 / Math.PI);
  return t > 12 && t < 28; })); // neaiškus kampas (nei tiesu, nei aiškus kampas)
/* ---------- figūrų katalogas klaidingiems variantams ---------- */
const regp = (k, r = 1, sx = 1) => Array.from({ length: k }, (_, i) => [sx * r * Math.cos(2 * Math.PI * i / k + Math.PI / 2), r * Math.sin(2 * Math.PI * i / k + Math.PI / 2)]);
const CAT = {
  kv: () => [[0, 0], [1, 0], [1, 1], [0, 1]], st: r => [[0, 0], [r, 0], [r, 1], [0, 1]],
  tl: () => regp(3), tlyg: k => [[-.5, 0], [.5, 0], [0, k]], tst: r => [[0, 0], [r, 0], [0, 1]], tic: () => [[0, 0], [1, 0], [.25, .8]],
  trap: k => [[0, 0], [1, 0], [.5 + k / 2, .6], [.5 - k / 2, .6]], lyg: () => [[0, 0], [1, 0], [1.4, .7], [.4, .7]], romb: () => [[0, 0], [.6, .9], [0, 1.8], [-.6, .9]],
  p5: () => regp(5), p5n: () => [[0, 0], [1, 0], [1, .6], [.6, 1], [0, 1]], h6: () => regp(6), h6n: () => [[0, 0], [1, 0], [1.4, .5], [1, 1], [0, 1], [-.25, .5]],
  apv: () => regp(64), elip: k => regp(64, 1, k), dd: () => regp(64, 1, 1.5).filter(p => p[1] > -.55), par: () => Array.from({ length: 33 }, (_, i) => { const x = -1 + i / 16; return [x, 1 - x * x]; }),
  L: () => [[0, 0], [1, 0], [1, .4], [.4, .4], [.4, 1], [0, 1]], dvi: () => [[[0, 0], [.4, 0], [.4, 1], [0, 1]], [[.7, 0], [1.1, 0], [1.1, 1], [.7, 1]]]
};
const catShape = (k, rnd) => { const f = CAT[k], r = rnd(); const s = k === 'st' ? f(1.3 + r * 1.5) : k === 'tlyg' ? f(.4 + r * 1.6) : k === 'tst' ? f(.6 + r) : k === 'trap' ? f(.2 + r * .5) : k === 'elip' ? f(1.4 + r * 1.4) : f();
  return Array.isArray(s[0][0]) ? s : [s]; };
const FAM = { poly: ['kv', 'st', 'tl', 'tlyg', 'tst', 'tic', 'trap', 'lyg', 'romb', 'p5', 'p5n', 'h6', 'h6n'], curv: ['apv', 'elip', 'dd', 'par', 'st', 'tlyg', 'kv', 'trap'], prof: ['L', 'dvi', 'st', 'kv', 'trap', 'p5n', 'h6n'] };
/* ---------- pjūvių parinkimas ---------- */
const LV = [
  { S: ['kubas', 'gretasienis', 'cilindras'], tier: [0, 0], nOpt: 3, show: 'fill', time: 0 },
  { S: ['kubas', 'gretasienis', 'prizme', 'piramide', 'cilindras', 'kugis'], tier: [0, 1], nOpt: 4, show: 'fill', time: 0 },
  { S: ['kubas', 'gretasienis', 'prizme', 'piramide', 'tetraedras', 'cilindras', 'kugis'], tier: [1, 2], nOpt: 4, show: 'fill', time: 0 },
  { S: ['kubas', 'gretasienis', 'prizme', 'piramide', 'tetraedras', 'profilis'], tier: [2, 3], nOpt: 4, show: 'line', time: 0, close: 1 },
  { S: ['kubas', 'prizme', 'piramide', 'tetraedras', 'cilindras', 'kugis', 'profilis'], tier: [2, 3], nOpt: 4, show: 'line', time: 60, close: 1 },
  { S: ['kubas', 'gretasienis', 'piramide', 'tetraedras', 'cilindras', 'kugis', 'profilis'], tier: [3, 3], nOpt: 4, show: 'dots', time: 45, close: 1 }];
function cutFor(S, t, rnd) { // grąžina plokštumą {n, d}
  const R = n => Math.floor(rnd() * n), pick = a => a[R(a.length)], U = (a, b) => a + (b - a) * rnd(), sg = () => pick([1, -1]);
  const range = n => { const v = S.V.map(p => dot(p, n)); return [Math.min(...v), Math.max(...v)]; }, at = (n, f) => { n = nrm(n); const [a, b] = range(n); return { n, d: a + (b - a) * f }; };
  const k = S.kind;
  if (k === 'profilis') return R(2) ? at([0, 1, 0], U(.3, .7)) : at(pick([[1, 0, 0], [0, 0, 1]]), U(.2, .8));
  if (t === 0) return at(k === 'cilindras' || k === 'kugis' || k === 'piramide' || k === 'prizme' ? [0, 0, 1] : pick([[1, 0, 0], [0, 1, 0], [0, 0, 1]]), U(.25, .75));
  if (k === 'cilindras') return t === 1 ? at([1, 0, 0], pick([.5, U(.2, .35)])) : t === 2 ? (a => ({ n: [Math.sin(a), 0, Math.cos(a)], c: [.5, .5, .6] }))(U(.3, .6)) : (a => ({ n: [Math.sin(a), 0, Math.cos(a)], c: [.5, .5, U(.45, .75)] }))(U(.95, 1.15));
  if (k === 'kugis') { const sl = Math.atan(.5 / 1.3); // šoninės tiesės nuolydis
    if (t === 1) return at([1, 0, 0], .5);
    if (t === 2) return { n: nrm([Math.sin(U(.25, .5)), 0, Math.cos(U(.25, .5))]), c: [.5, .5, U(.35, .6)] };
    return pick([() => at([1, 0, 0], U(.62, .8)), () => ({ n: [Math.cos(sl), 0, Math.sin(sl)], c: [.5 + U(.1, .3), .5, .3] })])(); }
  if (k === 'tetraedras') { const V = S.V, i = R(4), j = (i + 1 + R(3)) % 4, o = [0, 1, 2, 3].filter(q => q !== i && q !== j);
    if (t === 1) return at(sub(V[i], S.c), U(.6, .85));
    if (t === 2) { const n = nrm(sub(add(V[i], V[j]), add(V[o[0]], V[o[1]]))); return at(n, R(2) ? .5 : U(.3, .45)); }
    return at([sg() * U(.2, 1), sg() * U(.2, 1), sg() * U(.2, 1)], U(.3, .7)); }
  if (k === 'piramide') { if (t === 1) return pick([() => at([1, 0, 0], .5), () => at([1, 1, 0], .5), () => at([1, 0, 0], U(.25, .4))])();
    if (t === 2) return at([U(.3, .8) * sg(), 0, 1], U(.3, .6)); return at([sg() * U(.3, 1), sg() * U(.3, 1), U(.6, 1)], U(.35, .65)); }
  if (k === 'prizme') { if (t === 1) return pick([() => at([0, 1, 0], U(.3, .7)), () => at([1, 0, 0], .5)])();
    if (t === 2) return at([0, U(.3, .9), 1], U(.3, .7)); return at([sg() * U(.3, 1), sg() * U(.3, 1), U(.5, 1)], U(.35, .65)); }
  // kubas, gretasienis
  if (t === 1) return pick([() => at([1, sg(), 0], R(2) ? .5 : U(.3, .45)), () => at([0, 1, sg() * pick([.5, 1, 2])], .5), () => at([1, 0, sg()], U(.3, .5))])();
  if (t === 2) return pick([() => at([sg(), sg(), sg()], U(.12, .3)), () => at([sg() * pick([1, 2]), sg(), sg() * pick([1, 2, 3])], U(.1, .25)), () => at([U(.2, .5), 1, 1], .5)])();
  return pick([() => at([sg(), sg(), sg()], pick([.5, U(.38, .45)])), () => at([sg() * pick([1, 2]), sg() * pick([1, 2]), sg() * pick([1, 3])], U(.4, .6))])();
}
function gen(L, T, rnd) {
  const R = n => Math.floor(rnd() * n), pick = a => a[R(a.length)], shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lv = LV[L];
  for (let g = 0; g < 400; g++) {
    const kind = pick(lv.S), S = SOLIDS[kind](), t = Math.min(3, lv.tier[0] + (T >= 5 || R(2) ? lv.tier[1] - lv.tier[0] : 0));
    let pl = cutFor(S, t, rnd); if (pl.d == null) pl = { n: pl.n, d: dot(pl.n, pl.c) };
    const sec = section(S, pl.n, pl.d); if (!sec) continue;
    const ds = desc(sec.parts), m = moments(sec.parts);
    if (m.A < .12 || ambiguous(sec.parts) || (S.curved && ds.corners === 1)) continue;
    // klaidingi variantai iš katalogo
    const fam = S.kind === 'profilis' ? FAM.prof : S.curved ? FAM.curv : FAM.poly, opts = [sec.parts], dsl = [ds];
    for (let q = 0; opts.length < lv.nOpt && q < 300; q++) {
      const c = catShape(pick(fam), rnd), dc = desc(c);
      if (lv.close && q < 200 && dc.corners !== ds.corners && R(3)) continue; // aukštesniuose lygiuose — panašesni variantai
      if (dsl.some(x => same(x, dc))) continue; opts.push(c); dsl.push(dc); }
    if (opts.length < lv.nOpt) continue;
    const o = shuf(opts.slice());
    return { kind, S, plane: pl, sec, opts: o, ok: o.indexOf(sec.parts), show: lv.show };
  }
  throw new Error('pjuvis: nepavyko sugeneruoti');
}
/* ---------- piešimas ---------- */
const AZ = 32 * Math.PI / 180, EL = 24 * Math.PI / 180, DV = [Math.cos(EL) * Math.cos(AZ), Math.cos(EL) * Math.sin(AZ), Math.sin(EL)];
const RV = [-Math.sin(AZ), Math.cos(AZ), 0], UV = cross(DV, RV);
const PJ = v => [dot(v, RV), -dot(v, UV)], pp = pts => pts.map(p => PJ(p).map(c => c.toFixed(3)).join(',')).join(' ');
function solidSvg(q) {
  const S = q.S, { n, d } = q.plane; let back = '', front = '', fill = '';
  if (S.kind === 'profilis') { // nekumpus: dažom sienas nuo tolimiausios
    const P = S.prof, Ly = S.Ly, F = [P.map(p => [p[0], 0, p[1]]), P.map(p => [p[0], Ly, p[1]])];
    P.forEach((a, i) => { const b = P[(i + 1) % P.length]; F.push([[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], Ly, b[1]], [a[0], Ly, a[1]]]); });
    F.map(f => ({ f, z: dot(mul(f.reduce(add, [0, 0, 0]), 1 / f.length), DV) })).sort((a, b) => a.z - b.z).forEach(({ f }) => { fill += `<polygon points="${pp(f)}" class="pj-face"/>`; });
  } else {
    const vis = S.faces.map(f => dot(f.n, DV) > 1e-9);
    S.faces.forEach((f, i) => { if (vis[i]) fill += `<polygon points="${pp(f.f.map(j => S.V[j]))}" class="pj-face pj-nf"/>`; });
    for (const e of S.E) { const sharp = !S.curved || e.fs.some(i => S.faces[i].f.length > 4) || (S.kind === 'kugis' && false);
      const v = e.fs.map(i => vis[i]), sil = v[0] !== v[1];
      if (!sharp && !sil) continue; const l = `<line x1="${PJ(S.V[e.a])[0]}" y1="${PJ(S.V[e.a])[1]}" x2="${PJ(S.V[e.b])[0]}" y2="${PJ(S.V[e.b])[1]}"`;
      if (v.some(x => x)) front += l + ' class="pj-e"/>'; else back += l + ' class="pj-e pj-h"/>'; }
  }
  // plokštuma: didesnis už kūną stačiakampis
  const big = box(1, 1, 1); big.V = big.V.map(p => p.map((x, i) => x * 1.9 - .45 + (i === 2 ? .1 : 0)));
  const bs = section(big, n, d), plane = bs ? `<polygon points="${pp(bs.p3[0])}" class="pj-pl"/>` : '';
  const secP = q.sec.p3.map(p => `<polygon points="${pp(p)}" class="pj-s ${q.show}"/>`).join('');
  const dots = q.show === 'dots' ? q.sec.p3[0].filter((p, i, a) => i % Math.max(1, Math.floor(a.length / 3)) === 0).slice(0, 3).map(p => `<circle cx="${PJ(p)[0]}" cy="${PJ(p)[1]}" r=".04" class="pj-dot"/>`).join('') : '';
  const all = (bs ? bs.p3[0] : []).concat(S.V).map(PJ), x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1]));
  return `<svg viewBox="${x0 - .05} ${y0 - .05} ${x1 - x0 + .1} ${y1 - y0 + .1}" aria-hidden="true">${back}${fill}${plane}${q.show !== 'dots' ? secP : ''}${front}${dots}</svg>`;
}
function shapeSvg(parts) { // normalizuota: pagrindinė ašis horizontali
  const m = moments(parts), c = Math.cos(-m.ang), s = Math.sin(-m.ang), P = parts.map(p => p.map(([x, y]) => [(x - m.cx) * c - (y - m.cy) * s, (x - m.cx) * s + (y - m.cy) * c]));
  const all = P.flat(), x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])), w = Math.max(x1 - x0, y1 - y0);
  return `<svg viewBox="${x0 - w * .08} ${y0 - w * .08} ${x1 - x0 + w * .16} ${y1 - y0 + w * .16}" aria-hidden="true">${P.map(p => `<polygon points="${p.map(q => q.map(v => v.toFixed(4)).join(',')).join(' ')}" class="pj-o-s" stroke-width="${w * .025}"/>`).join('')}</svg>`;
}
const NAMES = { kubas: 'kubą', gretasienis: 'stačiakampį gretasienį', prizme: 'trikampę prizmę', piramide: 'keturkampę piramidę', tetraedras: 'taisyklingąjį tetraedrą', cilindras: 'cilindrą', kugis: 'kūgį' };

IQ.register({
  id: 'pjuvis', name: 'Pjūvis', cat: 'erdve',
  desc: 'Kokią figūrą gausi perpjovęs kūną plokštuma?',
  skill: 'Erdvinė vaizduotė',
  rules: '<p>Kūnas (kubas, gretasienis, prizmė, piramidė, tetraedras, cilindras, kūgis ar L, T, U formos sija) perpjautas plokštuma. Pasirink, kokios <b>tikrosios formos</b> yra pjūvis — taip, kaip jį matytum žiūrėdamas tiesiai į pjovimo plokštumą (svarbūs ir kampai, ir kraštinių santykiai; dydis ir posūkis nesvarbūs).</p>' +
    '<p>Žemesniuose lygiuose pjūvis nuspalvintas, aukštesniuose — rodoma tik jo riba arba tik plokštuma ir keli jos taškai ant kūno briaunų.</p>' +
    '<p>Spausk atsakymą arba 1–4. Užduotyje 6 klausimai, galima suklysti kartą; 5–6 lygiai — laiko limitas.</p>',
  unit: 'tšk.',
  icon: '<path d="M8 14l12-6 12 6v14l-12 6-12-6z"/><path d="M4 22l18-10 14 8-18 10z" fill="currentColor" opacity=".35"/>',
  brain: { r: ['parietal', 'occipital'], a: 'gv', a2: 'gf',
    about: 'Pjūvių įsivaizdavimas — erdvinės vaizduotės užduotis, kurią naudoja braižyba, medicininiai vaizdai (tomografija) ir inžinerija. Reikia mintyse „perpjauti“ kūną ir įvertinti tikrąją pjūvio formą, nepaisant perspektyvos iškraipymo. Tokios užduotys siejamos su momeninės skilties erdviniu apdorojimu; praktika gerina būtent šį įgūdį.',
    tip: 'Suskaičiuok, kiek kūno sienų kerta plokštuma, — tiek kraštinių turės pjūvis. Lygiagrečias sienas plokštuma kerta lygiagrečiomis atkarpomis.' },
  gen, _h: { section, moments, desc, same, SOLIDS, PJ, DV, RV, UV },
  start(root, api) {
    const { h } = IQ;
    IQ.css('pjuvis', `
      .pj-wrap{width:min(560px,100%);display:flex;flex-direction:column;align-items:center;gap:8px}
      .pj-q{font-weight:600;text-align:center;font-size:15px;line-height:1.3}
      .pj-main{width:min(280px,78vw);height:min(200px,30vh);display:grid;place-items:center}.pj-main svg{width:100%;height:100%}
      .pj-face{fill:color-mix(in srgb,var(--p2l) 16%,var(--card));stroke:var(--ink);stroke-width:.012;stroke-linejoin:round}
      .pj-nf{stroke:color-mix(in srgb,var(--p2l) 16%,var(--card));stroke-width:.006}.pj-e{stroke:var(--ink);stroke-width:.018;stroke-linecap:round}.pj-h{stroke-dasharray:.04 .035;opacity:.6}
      .pj-pl{fill:color-mix(in srgb,var(--accent2) 30%,transparent);stroke:var(--accent2);stroke-width:.012;stroke-dasharray:.05 .03}
      .pj-s{stroke:var(--accent);stroke-width:.03;stroke-linejoin:round}.pj-s.fill{fill:color-mix(in srgb,var(--accent) 55%,transparent)}.pj-s.line{fill:none;stroke-dasharray:.06 .03}
      .pj-dot{fill:var(--accent);stroke:var(--card);stroke-width:.012}
      .pj-opts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;width:100%;touch-action:manipulation}
      .pj-opts.n3{grid-template-columns:repeat(3,minmax(0,1fr))}
      @media(max-width:560px){.pj-opts{grid-template-columns:repeat(2,minmax(0,1fr))}.pj-opts.n3{grid-template-columns:repeat(3,minmax(0,1fr))}}
      .pj-o{position:relative;height:min(112px,17vh);min-height:68px;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:12px 10px 8px;color:var(--ink)}
      .pj-o svg{width:100%;height:100%;display:block}.pj-o-s{fill:color-mix(in srgb,var(--accent) 40%,var(--card));stroke:var(--ink);stroke-linejoin:round}
      .pj-o b{position:absolute;left:7px;top:3px;font-size:12px;color:var(--muted)}
      .pj-o.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card))}
      .pj-o.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
      .pj-bar{height:6px;width:100%;background:var(--card2);border-radius:9px;overflow:hidden}.pj-bar i{display:block;height:100%;background:var(--brand)}
      .pj-dots{display:flex;gap:6px}.pj-dots i{width:12px;height:12px;border-radius:50%;background:var(--card2);border:1px solid var(--line)}
      .pj-dots i.g{background:var(--good)}.pj-dots i.b{background:var(--bad)}`);
    const L = api.level, lv = LV[L], N = 6, TIME = lv.time ? (lv.time - api.task) * 1000 : 0, hist = [];
    let qi = 0, good = 0, bad = 0, score = 0, q, busy = false, t0 = 0;
    const qEl = h('div', { class: 'pj-q' }), main = h('div', { class: 'pj-main' }), opts = h('div', { class: 'pj-opts' }), bar = h('div', { class: 'pj-bar' }, h('i')), dots = h('div', { class: 'pj-dots' });
    root.append(h('div', { class: 'pj-wrap' }, qEl, main, opts, TIME ? bar : null, dots));
    function next() {
      if (bad > 1) return api.lose(`Teisingai ${good} iš ${qi}. Leidžiama suklysti tik kartą.`, score);
      if (qi >= N) return api.win(`Teisingai ${good} iš ${N}.`, score);
      q = gen(L, api.task, Math.random); busy = false; t0 = Date.now();
      qEl.textContent = `Kokia pjūvio forma, perpjovus ${q.kind === 'profilis' ? q.S.pn + ' formos siją' : NAMES[q.kind]}?`;
      main.innerHTML = solidSvg(q);
      opts.className = 'pj-opts' + (q.opts.length === 3 ? ' n3' : ''); opts.innerHTML = '';
      q.opts.forEach((o, i) => { const b = h('button', { class: 'pj-o', 'data-opt': i, 'aria-label': 'Variantas ' + (i + 1), onclick: () => answer(i) }, h('b', null, String(i + 1)));
        b.insertAdjacentHTML('beforeend', shapeSvg(o)); opts.append(b); });
      dots.innerHTML = ''; for (let i = 0; i < N; i++) dots.append(h('i', { class: i < qi ? (hist[i] ? 'g' : 'b') : '' }));
      api.status(`Klausimas ${qi + 1}/${N} · klaidų ${bad}/1`);
    }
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
