/* Vaizdas iš kitos pusės — kubelių statinio vaizdai iš priekio, šono, galo ir viršaus. */
(function () {
'use strict';
/* Statinys — aukščių žemėlapis hm[x][y]. Priekis — +x pusė (paveikslėlyje kairėje apačioje), dešinė — +y pusė. */
const SIDES = { f: 'priekio', r: 'dešinės', b: 'galo', l: 'kairės', t: 'viršaus' };
function view(hm, s) { // šoninis vaizdas — stulpelių aukščiai iš kairės į dešinę (kaip mato žiūrovas); viršus — pėdsakas
  const W = hm.length, D = hm[0].length, mx = (f, n) => Array.from({ length: n }, (_, i) => Math.max(...f(i)));
  if (s === 'f') return mx(c => hm.map(r => r[c]), D);
  if (s === 'b') return mx(c => hm.map(r => r[D - 1 - c]), D);
  if (s === 'r') return mx(c => hm[W - 1 - c], W);
  if (s === 'l') return mx(c => hm[c], W);
  return hm.map(r => r.map(v => v > 0 ? 1 : 0)); // eilutė x (viršuje — galas), stulpelis y
}
const vkey = v => JSON.stringify(v);
// stačiakampė projekcija (dešinioji sistema), žiūrima iš priekio-dešinės ir iš viršaus: azimutas 38°, aukštis 48°
const AZ = 38 * Math.PI / 180, EL = 48 * Math.PI / 180, DV = [Math.cos(EL) * Math.cos(AZ), Math.cos(EL) * Math.sin(AZ), Math.sin(EL)];
const RV = [-Math.sin(AZ), Math.cos(AZ), 0], UV = [-Math.sin(EL) * Math.cos(AZ), -Math.sin(EL) * Math.sin(AZ), Math.cos(EL)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const P = v => [dot(v, RV), -dot(v, UV)];
function faces(hm) { // piešimo tvarka: grindys, tada kubeliai nuo tolimiausio
  const W = hm.length, D = hm[0].length, out = [];
  for (let x = 0; x < W; x++) for (let y = 0; y < D; y++) if (!hm[x][y]) out.push({ k: 'g', c: [x, y], p: [[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0]] });
  const cubes = []; for (let x = 0; x < W; x++) for (let y = 0; y < D; y++) for (let z = 0; z < hm[x][y]; z++) cubes.push([x, y, z]);
  cubes.sort((a, b) => dot(a, DV) - dot(b, DV));
  const has = (x, y, z) => x >= 0 && y >= 0 && x < W && y < D && z < hm[x][y];
  for (const [x, y, z] of cubes) {
    if (!has(x + 1, y, z)) out.push({ k: 'x', c: [x, y], z, p: [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]] });
    if (!has(x, y + 1, z)) out.push({ k: 'y', c: [x, y], z, p: [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] });
    if (z === hm[x][y] - 1) out.push({ k: 't', c: [x, y], p: [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] });
  }
  return out;
}
/* Įskaitomumas: kiekvieno stulpelio viršus ir kiekvienas tuščias grindų langelis turi būti gerai matomi (rastrinis z-buferis). */
function readable(hm, all_) {
  const F = faces(hm), S = 12, pts = F.map(f => f.p.map(v => P(v).map(c => c * S)));
  const all = pts.flat(), x0 = Math.min(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1]));
  const Wd = Math.ceil(Math.max(...all.map(p => p[0])) - x0) + 1, Hd = Math.ceil(Math.max(...all.map(p => p[1])) - y0) + 1, buf = new Int32Array(Wd * Hd).fill(-1), tot = new Array(F.length).fill(0);
  pts.forEach((q, id) => { const xs = q.map(p => p[0] - x0), ys = q.map(p => p[1] - y0);
    for (let py = Math.floor(Math.min(...ys)); py <= Math.max(...ys); py++) for (let px = Math.floor(Math.min(...xs)); px <= Math.max(...xs); px++) {
      let pos = 0, neg = 0; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, c = (xs[j] - xs[i]) * (py + .5 - ys[i]) - (ys[j] - ys[i]) * (px + .5 - xs[i]); if (c > 1e-9) pos++; else if (c < -1e-9) neg++; }
      if (pos && neg) continue; buf[py * Wd + px] = id; tot[id]++; } });
  const vis = new Array(F.length).fill(0); for (const id of buf) if (id >= 0) vis[id]++;
  const bad = F.filter((f, i) => f.k !== 'x' && f.k !== 'y' && vis[i] < tot[i] * (f.k === 't' ? .4 : .35));
  return all_ ? bad : !bad.length;
}
const LV = [
  { W: 3, D: 3, H: 2, empty: [1, 2], sides: 'fr', types: 'V', nOpt: 3, time: 0 },
  { W: 3, D: 3, H: 3, empty: [1, 3], sides: 'frt', types: 'V', nOpt: 4, time: 0 },
  { W: 3, D: 4, H: 3, empty: [2, 3], sides: 'frblt', types: 'V', nOpt: 4, time: 0, close: 1 },
  { W: 4, D: 4, H: 3, empty: [2, 4], sides: 'frbl', types: 'VVP', nOpt: 4, time: 0, close: 1 },
  { W: 4, D: 4, H: 4, empty: [3, 5], sides: 'frbl', types: 'VPS', nOpt: 4, time: 60, close: 1 },
  { W: 4, D: 5, H: 4, empty: [3, 6], sides: 'frbl', types: 'PSS', nOpt: 4, time: 45, close: 1 }];
function gen(L, T, rnd) {
  const R = n => Math.floor(rnd() * n), pick = a => a[R(a.length)], shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lv = LV[L], type = lv.types[(T + R(3)) % lv.types.length];
  let [W, D] = rnd() < .5 ? [lv.W, lv.D] : [lv.D, lv.W];
  const mk = () => { for (;;) { const hm = Array.from({ length: W }, (_, x) => Array.from({ length: D }, (_, y) => 1 + R(Math.max(1, lv.H - (x + y > W + D - 4 && R(2) ? 1 : 0)))));
    const ne = lv.empty[0] + R(lv.empty[1] - lv.empty[0] + 1); for (let i = 0; i < ne; i++) hm[R(W)][R(D)] = 0;
    if (Math.max(...hm.flat()) < 2 || view(hm, 'f').includes(0) || view(hm, 'r').includes(0)) continue; // be tuščių kraštų
    if (type !== 'P') { // paslėptus viršus taisom žemindami priekyje stovinčius aukštesnius stulpelius
      for (let g = 0; g < 40; g++) { const bad = readable(hm, 1); if (!bad.length) break; const [x, y] = pick(bad).c, lim = hm[x][y];
        const occ = []; for (let a = x; a < W; a++) for (let b = y; b < D; b++) if ((a > x || b > y) && hm[a][b] > lim) occ.push([a, b]);
        if (!occ.length) break; const [a, b] = pick(occ); hm[a][b]--; }
      if (!readable(hm)) continue; }
    if (Math.max(...hm.flat()) < 2 || view(hm, 'f').includes(0) || view(hm, 'r').includes(0)) continue;
    return hm; } };
  const tweak = hm => { const c = hm.map(r => r.slice()); for (let g = 0; g < 50; g++) { const x = R(W), y = R(D), v = c[x][y] + pick([-1, 1]);
    if (v < 0 || v > lv.H || (v === 0 && c.flat().filter(z => z).length < 4)) continue; c[x][y] = v; return c; } return c; };
  const hm = mk();
  if (type === 'S') { // pagal tris vaizdus parink statinį
    const tri = h => vkey(['f', 'r', 't'].map(s => view(h, s))), seen = new Set([tri(hm)]), opts = [hm];
    for (let g = 0; opts.length < lv.nOpt && g < 3000; g++) {
      let c = R(3) ? tweak(hm) : hm.map(r => r.slice()).reverse(); if (R(2)) c = tweak(c);
      if (c.flat().every(v => !v) || seen.has(tri(c)) || !readable(c)) continue; seen.add(tri(c)); opts.push(c); }
    const o = shuf(opts.slice()); return { type, hm, views: ['f', 'r', 't'].map(s => view(hm, s)), opts: o, ok: o.indexOf(hm), W, D };
  }
  const side = pick(lv.sides.split('')), good = view(hm, side), seen = new Set([vkey(good)]), opts = [good];
  const cand = () => { const m = R(5);
    if (m === 4) return side === 't' ? good.map(r => r.map(v => R(4) ? v : 1 - v)) : good.map(v => R(3) ? v : Math.max(1, Math.min(lv.H, v + pick([-1, 1]))));
    if (side === 't') return m === 0 ? good.map(r => r.slice().reverse()) : m === 1 ? good.slice().reverse() : view(tweak(hm), 't');
    if (m === 0) return good.slice().reverse();
    if (m === 1) return view(hm, pick('frbl'.split('').filter(s => s !== side)));
    if (m === 2 && !lv.close) return good.map(v => Math.min(lv.H, v + R(2)));
    return view(tweak(hm), side); };
  for (let g = 0; opts.length < lv.nOpt && g < 3000; g++) { const c = cand(), k = vkey(c);
    if (seen.has(k) || (side !== 't' && c.length !== good.length) || (side === 't' && (c.length !== good.length || c.flat().every(v => !v)))) continue; seen.add(k); opts.push(c); }
  const o = shuf(opts.slice()); return { type, hm, side, opts: o, ok: o.indexOf(good), W, D };
}
/* ---------- piešimas ---------- */
function isoSvg(hm, lab) {
  const F = faces(hm), W = hm.length, D = hm[0].length, Hm = Math.max(2, ...hm.flat());
  const pts = [[0, 0, 0], [W, 0, 0], [0, D, 0], [W, D, 0], [0, 0, Hm], [W, D, Hm], [W, 0, Hm], [0, D, Hm]].map(P);
  let x0 = Math.min(...pts.map(p => p[0])) - .2, x1 = Math.max(...pts.map(p => p[0])) + .2, y0 = Math.min(...pts.map(p => p[1])) - .2, y1 = Math.max(...pts.map(p => p[1])) + (lab ? .9 : .2);
  const fill = { g: 'var(--card2)', t: 'var(--kp-t)', x: 'var(--kp-x)', y: 'var(--kp-y)' };
  let s = F.map(f => `<polygon points="${f.p.map(v => P(v).map(c => c.toFixed(3)).join(',')).join(' ')}" fill="${fill[f.k]}" stroke="${f.k === 'g' ? 'var(--line)' : 'var(--ink)'}" stroke-width="${f.k === 'g' ? .03 : .045}" stroke-linejoin="round"/>`).join('');
  if (lab) { const a = P([W + .6, D / 2, 0]), b = P([W / 2, D + .6, 0]);
    s += `<text x="${a[0]}" y="${a[1] + .35}" font-size=".46" text-anchor="middle" fill="var(--accent)" font-weight="700">▲ PRIEKIS</text><text x="${b[0] + .2}" y="${b[1] + .35}" font-size=".4" text-anchor="middle" fill="var(--muted)">dešinė</text>`; }
  return `<svg viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" aria-hidden="true">${s}</svg>`;
}
function profSvg(v, Hm, cols) { // šoninis vaizdas
  const n = cols || v.length; let s = '';
  v.forEach((hh, c) => { for (let z = 0; z < hh; z++) s += `<rect x="${c}" y="${Hm - 1 - z}" width="1" height="1" fill="var(--kp-v)" stroke="var(--ink)" stroke-width=".05"/>`; });
  return `<svg viewBox="-.2 -.2 ${n + .4} ${Hm + .45}" aria-hidden="true">${s}<line x1="-.2" x2="${n + .2}" y1="${Hm}" y2="${Hm}" stroke="var(--muted)" stroke-width=".1"/></svg>`;
}
function topSvg(m) {
  let s = ''; m.forEach((r, x) => r.forEach((v, y) => { s += `<rect x="${y}" y="${x}" width="1" height="1" fill="${v ? 'var(--kp-v)' : 'none'}" stroke="${v ? 'var(--ink)' : 'var(--line)'}" stroke-width=".05"/>`; }));
  return `<svg viewBox="-.2 -.2 ${m[0].length + .4} ${m.length + .4}" aria-hidden="true">${s}</svg>`;
}
function planSvg(hm) {
  let s = ''; hm.forEach((r, x) => r.forEach((v, y) => { s += `<rect x="${y}" y="${x}" width="1" height="1" fill="${v ? 'var(--card2)' : 'none'}" stroke="var(--ink)" stroke-width=".04"/>` + (v ? `<text x="${y + .5}" y="${x + .7}" font-size=".55" text-anchor="middle" fill="var(--ink)" font-weight="700">${v}</text>` : ''); }));
  return `<svg viewBox="-.3 -.2 ${hm[0].length + .6} ${hm.length + 1.1}" aria-hidden="true">${s}<text x="${hm[0].length / 2}" y="${hm.length + .7}" font-size=".46" text-anchor="middle" fill="var(--accent)" font-weight="700">▼ PRIEKIS</text></svg>`;
}

IQ.register({
  id: 'kitapuse', name: 'Vaizdas iš kitos pusės', cat: 'erdve',
  desc: 'Pažiūrėk į kubelių statinį mintyse iš priekio, šono, galo ar viršaus.',
  skill: 'Erdvinė vaizduotė',
  rules: '<p>Parodytas kubelių statinys (kiekvienas stulpelis stovi ant pagrindo langelio). Pažymėta, kur jo <b>priekis</b> ir <b>dešinė</b>. Pasirink, kaip statinys atrodo žiūrint tiesiai iš nurodytos pusės: matosi tik kontūras, kiekvienas stulpelis — tokio aukščio, kaip aukščiausias kubelis toje eilėje.</p>' +
    '<p>Žiūrint <b>iš galo</b> ar <b>iš kairės</b> vaizdas tarsi veidrodinis — kairė ir dešinė susikeičia. Vaizdas <b>iš viršaus</b> piešiamas taip, kad priekis būtų apačioje.</p>' +
    '<p>Aukštesniuose lygiuose statinys duodamas <b>planu</b> (skaičius langelyje — kubelių aukštis) arba atvirkščiai: pagal tris vaizdus (iš priekio, dešinės ir viršaus) reikia rasti statinį.</p>' +
    '<p>Spausk atsakymą arba 1–4. Užduotyje 6 klausimai, galima suklysti kartą; IQ 135–150 — laiko limitas.</p>',
  unit: 'tšk.',
  icon: '<path d="M6 14l10-6 10 6-10 6z"/><path d="M6 14v12l10 6V20M26 14v12l-10 6"/><path d="M30 22h6v12h-6z" fill="currentColor"/>',
  brain: { r: ['parietal', 'occipital'], a: 'gv',
    about: 'Ortogonaliųjų projekcijų (vaizdų iš priekio, šono ir viršaus) skaitymas — braižybos ir inžinerijos pagrindas. Užduotis reikalauja mintyse pakeisti žiūrėjimo tašką, o tai siejama su momeninės skilties erdvinio apdorojimo sritimis. Praktika gerina būtent šį įgūdį; plačiau perkeliamas poveikis nėra įrodytas.',
    tip: 'Kiekvienam vaizdo stulpeliui rask eilę, kurią jis „mato“, ir paimk aukščiausią kubelį joje. Žiūrint iš galo pirmiausia apversk kairę su dešine.' },
  gen, _h: { view, faces, readable, P, DV, RV, UV },
  start(root, api) {
    const { h } = IQ;
    IQ.css('kitapuse', `
      .kp-wrap{--kp-t:color-mix(in srgb,var(--accent2) 55%,var(--card));--kp-x:color-mix(in srgb,var(--p2l) 45%,var(--card));--kp-y:color-mix(in srgb,var(--p2l) 75%,var(--ink) 10%);--kp-v:color-mix(in srgb,var(--brand) 55%,var(--card));
        width:min(560px,100%);display:flex;flex-direction:column;align-items:center;gap:8px}
      .kp-q{font-weight:600;text-align:center;font-size:15px;line-height:1.3}
      .kp-main{width:min(270px,76vw);height:min(190px,29vh);display:grid;place-items:center}
      .kp-main svg{width:100%;height:100%}
      .kp-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;width:100%;height:100%}
      .kp-three div{display:flex;flex-direction:column;align-items:center;font-size:12px;color:var(--muted);min-height:0}.kp-three svg{flex:1;min-height:0}
      .kp-opts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;width:100%;touch-action:manipulation}
      .kp-opts.n3{grid-template-columns:repeat(3,minmax(0,1fr))}
      @media(max-width:560px){.kp-opts{grid-template-columns:repeat(2,minmax(0,1fr))}.kp-opts.n3{grid-template-columns:repeat(3,minmax(0,1fr))}}
      .kp-o{position:relative;height:min(118px,18vh);min-height:70px;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:10px 8px 6px;color:var(--ink)}
      .kp-o svg{width:100%;height:100%;display:block}
      .kp-wrap.S .kp-main{height:min(120px,19vh)}.kp-wrap.S .kp-o{height:min(156px,24vh);padding:6px 2px 2px}
      .kp-o b{position:absolute;left:7px;top:3px;font-size:12px;color:var(--muted)}
      .kp-o.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card))}
      .kp-o.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
      .kp-bar{height:6px;width:100%;background:var(--card2);border-radius:9px;overflow:hidden}.kp-bar i{display:block;height:100%;background:var(--brand)}
      .kp-dots{display:flex;gap:6px}.kp-dots i{width:12px;height:12px;border-radius:50%;background:var(--card2);border:1px solid var(--line)}
      .kp-dots i.g{background:var(--good)}.kp-dots i.b{background:var(--bad)}`);
    const L = api.level, lv = LV[L], N = 6, TIME = lv.time ? (lv.time - api.task) * 1000 : 0, hist = [];
    let qi = 0, good = 0, bad = 0, score = 0, q, busy = false, t0 = 0;
    const qEl = h('div', { class: 'kp-q' }), main = h('div', { class: 'kp-main' }), opts = h('div', { class: 'kp-opts' }), bar = h('div', { class: 'kp-bar' }, h('i')), dots = h('div', { class: 'kp-dots' });
    const wrap = h('div', { class: 'kp-wrap' }, qEl, main, opts, TIME ? bar : null, dots); root.append(wrap);
    function next() {
      if (bad > 1) return api.lose(`Teisingai ${good} iš ${qi}. Leidžiama suklysti tik kartą.`, score);
      if (qi >= N) return api.win(`Teisingai ${good} iš ${N}.`, score);
      q = gen(L, api.task, Math.random); busy = false; t0 = Date.now();
      const Hm = Math.max(...q.hm.flat(), ...(q.type === 'S' ? q.opts.flat(2) : []));
      wrap.classList.toggle('S', q.type === 'S');
      if (q.type === 'S') { qEl.textContent = 'Kuris statinys turi šiuos tris vaizdus? (priekis — kairėje apačioje)';
        main.innerHTML = '<div class="kp-three">' + [['iš priekio', profSvg(q.views[0], Hm)], ['iš dešinės', profSvg(q.views[1], Hm)], ['iš viršaus', topSvg(q.views[2])]].map(([a, b]) => `<div>${a}${b}</div>`).join('') + '</div>'; }
      else { qEl.textContent = `Kaip statinys atrodo iš ${SIDES[q.side]}?`; main.innerHTML = q.type === 'P' ? planSvg(q.hm) : isoSvg(q.hm, 1); }
      opts.className = 'kp-opts' + (q.opts.length === 3 ? ' n3' : ''); opts.innerHTML = '';
      const cols = q.side === 'f' || q.side === 'b' ? q.D : q.W;
      q.opts.forEach((o, i) => { const b = h('button', { class: 'kp-o', 'data-opt': i, 'aria-label': 'Variantas ' + (i + 1), onclick: () => answer(i) }, h('b', null, String(i + 1)));
        b.insertAdjacentHTML('beforeend', q.type === 'S' ? isoSvg(o, 0) : q.side === 't' ? topSvg(o) : profSvg(o, Hm, cols)); opts.append(b); });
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
