/* Kito akimis — požiūrio perėmimas: kas kairėje/dešinėje, kaip kitas mato kortelę, ką mato ir ką mano kitas. */
(function () {
  const PEOPLE = [
    { n: 'Jonas', g: 'Jono', a: 'Joną', d: 'jam', c: '#1d4ed8' }, { n: 'Ona', g: 'Onos', a: 'Oną', d: 'jai', c: '#e0603f' },
    { n: 'Petras', g: 'Petro', a: 'Petrą', d: 'jam', c: '#2f9e74' }, { n: 'Rūta', g: 'Rūtos', a: 'Rūtą', d: 'jai', c: '#8c5bd6' }];
  // vieta žmogaus atžvilgiu: „Jono kairėje“, „už Jono nugaros“…
  const RELP = (r, p) => ({ 0: `priešais ${p.a}`, 90: `${p.g} dešinėje`, 180: `už ${p.g} nugaros`, 270: `${p.g} kairėje`,
    45: `įstrižai priekyje, ${p.g} dešinėje`, 315: `įstrižai priekyje, ${p.g} kairėje`, 135: `įstrižai už nugaros, ${p.g} dešinėje`, 225: `įstrižai už nugaros, ${p.g} kairėje` })[r];
  const ME = { 0: 'priešais mane', 90: 'mano dešinėje', 180: 'už mano nugaros', 270: 'mano kairėje', 45: 'įstrižai priekyje, mano dešinėje', 315: 'įstrižai priekyje, mano kairėje', 135: 'įstrižai už nugaros, mano dešinėje', 225: 'įstrižai už nugaros, mano kairėje' };
  const DIRW = ['aukštyn', 'aukštyn ir į dešinę', 'į dešinę', 'žemyn ir į dešinę', 'žemyn', 'žemyn ir į kairę', 'į kairę', 'aukštyn ir į kairę'];
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const ROTT = q => ['nepasukta', 'pasukta 90° pagal laikrodžio rodyklę', 'apversta 180°', 'pasukta 90° prieš laikrodžio rodyklę'][q];
  const FAR = [['švyturys', 'švyturį'], ['bokštas', 'bokštą'], ['malūnas', 'malūną'], ['kalnas', 'kalną'], ['tiltas', 'tiltą']];
  const REL = { 0: 'priekyje', 45: 'priekyje dešinėje', 90: 'dešinėje', 135: 'už nugaros dešinėje', 180: 'už nugaros', 225: 'už nugaros kairėje', 270: 'kairėje', 315: 'priekyje kairėje' };
  const RELQ = (r, p) => ({ 0: `Kas yra priešais ${p.a}?`, 90: `Kas yra ${p.g} dešinėje?`, 180: `Kas yra už ${p.g} nugaros?`, 270: `Kas yra ${p.g} kairėje?`,
    45: `Kas yra į priekį ir į dešinę nuo ${p.g}?`, 315: `Kas yra į priekį ir į kairę nuo ${p.g}?`, 135: `Kas yra atgal ir į dešinę nuo ${p.g}?`, 225: `Kas yra atgal ir į kairę nuo ${p.g}?` })[r];
  const OBJ = {
    medis: '<circle r="13" fill="#3f9d4a"/><circle cx="-4" cy="-3" r="5" fill="#2f7d3a"/><circle cx="5" cy="3" r="4" fill="#58b862"/>',
    namas: '<rect x="-13" y="-11" width="26" height="22" fill="#c8553d" rx="1"/><path d="M-13 0H13M-13 -11L0 0L-13 11M13 -11L0 0L13 11" stroke="#8f3424" stroke-width="1.6" fill="none"/>',
    mašina: '<rect x="-8" y="-13" width="16" height="26" rx="5" fill="#3b82f6"/><rect x="-6" y="-8" width="12" height="5" rx="1.5" fill="#cfe3ff"/><rect x="-6" y="5" width="12" height="4" rx="1.5" fill="#cfe3ff"/>',
    kamuolys: '<circle r="9" fill="#f97316"/><path d="M-9 0Q0 -5 9 0M0 -9Q-5 0 0 9" stroke="#7c2d12" stroke-width="1.4" fill="none"/>',
    gėlė: '<g fill="#ec4899"><circle cx="0" cy="-7" r="5"/><circle cx="6.7" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.7" cy="-2.2" r="5"/></g><circle r="3.5" fill="#facc15"/>',
    suolas: '<rect x="-14" y="-6" width="28" height="12" rx="2" fill="#a16207"/><path d="M-14 -2H14M-14 2H14" stroke="#713f12" stroke-width="1.2"/>',
    tvenkinys: '<ellipse rx="15" ry="10" fill="#60a5fa"/><path d="M-7 -2q3 -2 6 0M1 3q3 -2 6 0" stroke="#e0f2fe" stroke-width="1.3" fill="none"/>',
    akmuo: '<path d="M-11 4L-7 -8L4 -10L12 -1L8 9L-5 10Z" fill="#9ca3af"/><path d="M-3 -4L4 -2" stroke="#6b7280" stroke-width="1.3"/>',
    palapinė: '<rect x="-12" y="-12" width="24" height="24" fill="#f59e0b"/><path d="M-12 -12L12 12M12 -12L-12 12" stroke="#b45309" stroke-width="1.6"/>',
    dėžė: '<rect x="-10" y="-10" width="20" height="20" fill="#d6b48a"/><path d="M0 -10V10M-10 0H10" stroke="#8b6b45" stroke-width="2.5"/>'
  };
  const ON = Object.keys(OBJ);
  const rad = d => d * Math.PI / 180, norm = a => ((a % 360) + 360) % 360;
  const fwd = a => [Math.sin(rad(a)), -Math.cos(rad(a))];
  const bearing = (p, q) => norm(Math.atan2(q[0] - p[0], -(q[1] - p[1])) * 180 / Math.PI);
  const adiff = (a, b) => { const d = norm(a - b); return d > 180 ? 360 - d : d; };

  /* ---------- geometrija: matomumas ---------- */
  function segDist(p, q, a, b) { // atstumas tarp atkarpų pq ir ab
    const cross = (o, u, v) => (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]);
    const d1 = cross(a, b, p), d2 = cross(a, b, q), d3 = cross(p, q, a), d4 = cross(p, q, b);
    if (d1 * d2 < 0 && d3 * d4 < 0) return 0;
    const pd = (x, u, v) => { const L = (v[0] - u[0]) ** 2 + (v[1] - u[1]) ** 2; let t = L ? ((x[0] - u[0]) * (v[0] - u[0]) + (x[1] - u[1]) * (v[1] - u[1])) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x[0] - u[0] - t * (v[0] - u[0]), x[1] - u[1] - t * (v[1] - u[1])); };
    return Math.min(pd(p, a, b), pd(q, a, b), pd(a, p, q), pd(b, p, q));
  }
  function blocked(p, q, walls) { // 1 – užstoja, 0 – neužstoja, null – neaišku (per arti krašto)
    let res = 0;
    for (const [a, b] of walls) {
      const d = segDist(p, q, a, b);
      if (d === 0) { // kertasi: ar ne per arti sienos galų?
        const ea = segDist(a, a, p, q), eb = segDist(b, b, p, q);
        if (ea < 14 || eb < 14) return null; res = 1;
      } else if (d < 14) return null;
    }
    return res;
  }
  // 1 – mato, 0 – nemato, null – neaišku. Regėjimo laukas ±60°, bet daiktai dedami tik iki 45° arba nuo 80°.
  function sees(P, X, walls) {
    const r = adiff(bearing(P.p, X), P.f);
    if (r > 45 && r < 80) return null;
    if (r >= 80) return 0;
    const b = blocked(P.p, X, walls); if (b === null) return null;
    return b ? 0 : 1;
  }

  /* ---------- kortelės raštas ---------- */
  // langeliai {x,y,k} centruoti (−1..1), y žemyn; k – spalva (0 pagrindinė, 1 išskirtinė)
  function viewOf(cells, f) { const F = fwd(f), R = [Math.cos(rad(f)), Math.sin(rad(f))]; return cells.map(c => ({ x: Math.round(c.x * R[0] + c.y * R[1]), y: Math.round(-(c.x * F[0] + c.y * F[1])), k: c.k })); }
  function worldOf(view, f) { const F = fwd(f), R = [Math.cos(rad(f)), Math.sin(rad(f))]; return view.map(c => ({ x: Math.round(c.x * R[0] - c.y * F[0]), y: Math.round(c.x * R[1] - c.y * F[1]), k: c.k })); }
  const mirror = cells => cells.map(c => ({ x: -c.x, y: c.y, k: c.k }));
  const rot = (cells, q) => { let o = cells; for (let i = 0; i < q; i++) o = o.map(c => ({ x: -c.y, y: c.x, k: c.k })); return o; };
  const key = cells => cells.map(c => c.x + ',' + c.y + ',' + c.k).sort().join(';');
  function pattern() {
    for (;;) {
      const all = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) all.push({ x, y, k: 0 });
      const cells = IQ.shuffle(all).slice(0, 4 + IQ.rand(2));
      cells[0].k = 1;
      const ks = new Set(); for (let m = 0; m < 2; m++) for (let q = 0; q < 4; q++) ks.add(key(rot(m ? mirror(cells) : cells, q)));
      if (ks.size === 8) return cells;
    }
  }
  function patSVG(cells, s) {
    s = s || 1;
    return `<g transform="scale(${s})"><rect x="-33" y="-33" width="66" height="66" rx="6" fill="#fffdf6" stroke="#b9ad92" stroke-width="2"/>` +
      cells.map(c => `<rect x="${c.x * 20 - 9}" y="${c.y * 20 - 9}" width="18" height="18" rx="3" fill="${c.k ? '#f59e0b' : '#1d3ec7'}"/>`).join('') + '</g>';
  }

  /* ---------- piešimas ---------- */
  function person(P, sc) {
    const [x, y] = P.p, a = P.f, k = sc || 1.25, F = fwd(a), fem = P.who.d === 'jai';
    const lx = x - F[0] * 31 * k, ly = y - F[1] * 31 * k + 4;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a}) scale(${k})">` +
      `<path d="M0 -34L-7.5 -23L7.5 -23Z" fill="${P.who.c}"/>` +
      `<ellipse cx="-13" cy="-4" rx="4" ry="7" fill="${P.who.c}" stroke="#0004" stroke-width=".8"/><ellipse cx="13" cy="-4" rx="4" ry="7" fill="${P.who.c}" stroke="#0004" stroke-width=".8"/>` +
      `<ellipse cx="0" cy="2" rx="17" ry="7.5" fill="${P.who.c}" stroke="#0004" stroke-width=".8"/>` +
      (fem ? `<ellipse cx="0" cy="11" rx="3.6" ry="5" fill="#5a3825"/>` : '') +
      `<circle cx="-9" cy="-1" r="2.6" fill="#e9b48f"/><circle cx="9" cy="-1" r="2.6" fill="#e9b48f"/>` +
      `<ellipse cx="0" cy="-9.5" rx="3" ry="3.4" fill="#e9b48f"/><circle r="9" fill="${fem ? '#5a3825' : '#3b2a20'}"/><path d="M-5 -4Q0 -7 5 -4" stroke="#fff3" stroke-width="1.5" fill="none"/></g>` +
      `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" class="zv-nm" fill="${P.who.c}">${P.who.n}</text>`;
  }
  const objSVG = (o, x, y, sc) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc || 1.15})">${OBJ[o]}</g>` + `<text x="${x.toFixed(1)}" y="${(y + 28).toFixed(1)}" text-anchor="middle" class="zv-lb">${o}</text>`;
  const scene = (inner, h, front) => `<svg viewBox="0 0 300 ${h || 300}" class="zv-sc" role="img" aria-label="${front ? 'Vaizdas iš priekio' : 'Scenos vaizdas iš viršaus'}"><rect x="1" y="1" width="298" height="${(h || 300) - 2}" rx="12" class="zv-bg"/>` +
    (front ? '' : `<text x="292" y="18" text-anchor="end" class="zv-n">vaizdas iš viršaus</text>`) + `${inner}</svg>`;
  const wallSVG = walls => walls.map(([a, b]) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" class="zv-w"/>`).join('');
  function cone(P, half) {
    const [x, y] = P.p, L = 420, a1 = fwd(P.f - half), a2 = fwd(P.f + half);
    return `<clipPath id="zvclip"><rect x="2" y="2" width="296" height="296" rx="11"/></clipPath><path clip-path="url(#zvclip)" d="M${x} ${y}L${x + a1[0] * L} ${y + a1[1] * L}A${L} ${L} 0 0 1 ${x + a2[0] * L} ${y + a2[1] * L}Z" fill="${P.who.c}" opacity=".12"/>`;
  }

  /* ---------- užduočių generatoriai ---------- */
  const R = (a, b) => a + Math.random() * (b - a);
  const pickPeople = n => IQ.shuffle(PEOPLE.slice()).slice(0, n);
  function optsFrom(right, pool, n) { const o = [right]; for (const x of IQ.shuffle(pool.slice())) if (o.length < n && !o.includes(x)) o.push(x); return IQ.shuffle(o); }

  // T1/T2: daiktai aplink žmogų
  function qAround(o) {
    const who = pickPeople(1)[0], f = IQ.pick(o.faces), dirs = o.eight ? [0, 45, 90, 135, 180, 225, 270, 315] : [0, 90, 180, 270];
    const objs = IQ.shuffle(ON.slice()).slice(0, dirs.length);
    const P = { who, p: [150, 150], f };
    const at = dirs.map((d, i) => ({ o: objs[i], b: norm(f + d), rel: d }));
    const ask = IQ.pick(o.ask || dirs);
    const right = at.find(t => t.rel === ask).o;
    // klaidinantys: veidrodinė pusė ir „mano“ (žiūrovo) pusė
    const mirrorRel = norm(360 - ask), viewerRel = norm(at.find(t => t.rel === ask).b);
    const pref = [at.find(t => t.rel === mirrorRel), at.find(t => norm(t.b) === norm(ask))].filter(Boolean).map(t => t.o).filter(x => x !== right);
    const options = [right]; for (const x of pref) if (!options.includes(x) && options.length < o.n) options.push(x);
    for (const x of IQ.shuffle(objs.slice())) if (options.length < o.n && !options.includes(x)) options.push(x);
    const inner = at.map(t => { const v = fwd(t.b), r = o.eight ? 105 : 95; return objSVG(t.o, 150 + v[0] * r, 150 + v[1] * r - 6, 1.3); }).join('') + person(P, 1.6);
    void viewerRel;
    return { q: RELQ(ask, who), svg: scene(inner), opts: IQ.shuffle(options), right, kind: 'obj', geo: { f, ask, at },
      ex: `${who.n} žiūri ${DIRW[f / 45]} (paveikslėlyje). ${cap(RELP(ask, who))} yra ${right}.` };
  }

  // T3: kortelė ant stalo — kaip ją mato kitas
  const SIDE = { 0: [150, 238], 90: [62, 150], 180: [150, 62], 270: [238, 150] }; // stovi toje pusėje, žiūri į stalą (f – žiūrėjimo kryptis)
  function tableScene(people, cells, showPat) {
    let inner = `<rect x="95" y="95" width="110" height="110" rx="10" class="zv-tb"/>`;
    inner += showPat ? `<g transform="translate(150 150)">${patSVG(cells, 1.1)}</g>` : `<g transform="translate(150 150)"><rect x="-33" y="-33" width="66" height="66" rx="6" fill="#fffdf6" stroke="#b9ad92" stroke-width="2"/><text y="12" text-anchor="middle" font-size="34" font-weight="800" fill="#b9ad92">?</text></g>`;
    for (const P of people) inner += person(P);
    return scene(inner);
  }
  function patOpts(right, n, withMirror) {
    const base = right, pool = [];
    for (let q = 1; q < 4; q++) pool.push(rot(base, q));
    const mir = [mirror(base), rot(mirror(base), 2), rot(mirror(base), 1), rot(mirror(base), 3)];
    const o = [base];
    if (withMirror) { o.push(IQ.pick(mir.slice(0, 2))); }
    for (const x of IQ.shuffle(pool)) if (o.length < n) o.push(x);
    for (const x of IQ.shuffle(mir)) if (o.length < n && !o.some(y => key(y) === key(x))) o.push(x);
    return IQ.shuffle(o);
  }
  const YOU = { n: 'Tu', g: 'tavo', a: 'tave', c: '#6b7280' };
  function qCard(o) {
    const cells = pattern(); // taip mato „tu“ (stovi pietuose, žiūri į šiaurę)
    const who = pickPeople(1)[0], side = IQ.pick(o.sides); // side: kryptis, į kurią žiūri žmogus
    const P = { who, p: SIDE[side], f: side };
    const me = { who: YOU, p: SIDE[0], f: 0 };
    const right = viewOf(cells, side);
    const opts = patOpts(right, o.n, o.mirror);
    const wh = { 0: 'iš tos pačios pusės kaip tu', 90: 'tavo kairėje', 180: 'priešais tave', 270: 'tavo dešinėje' }[side];
    const q = [0, 1, 2, 3].find(q => key(rot(cells, q)) === key(right));
    return { q: `Kaip kortelę ant stalo mato ${who.n}?`, svg: tableScene([me, P], cells, true), opts, right, kind: 'pat', geo: { cells, f: side },
      ex: `${who.n} sėdi ${wh}, todėl ${who.d} kortelė atrodo ${ROTT(q)}. Patikrink pagal geltoną langelį: tai, kas arčiau žmogaus, jam atrodo apačioje.` };
  }
  // T3b: Jonas mato taip — kaip mato Ona?
  function qCard2(o) {
    const cells = pattern();
    const [A, B] = pickPeople(2);
    const sides = IQ.shuffle([0, 90, 180, 270]).slice(0, 2);
    const PA = { who: A, p: SIDE[sides[0]], f: sides[0] }, PB = { who: B, p: SIDE[sides[1]], f: sides[1] };
    const viewA = viewOf(cells, sides[0]), right = viewOf(cells, sides[1]);
    const opts = patOpts(right, o.n, true);
    const q = [0, 1, 2, 3].find(q => key(rot(viewA, q)) === key(right));
    const where = { 90: `${A.g} kairėje`, 180: `priešais ${A.a}`, 270: `${A.g} dešinėje` }[norm(sides[1] - sides[0])];
    return { q: `${A.n} kortelę mato taip, kaip parodyta mažame paveikslėlyje. Kaip ją mato ${B.n}?`, svg: tableScene([PA, PB], cells, false), side: `<svg viewBox="-40 -40 80 80" class="zv-pat">${patSVG(viewA)}</svg>`, sideLab: `Taip mato ${A.n}:`, opts, right, kind: 'pat', geo: { cells, fA: sides[0], f: sides[1], viewA },
      ex: `${B.n} sėdi ${where}, todėl ${B.d} vaizdas, palyginti su ${A.g}, ${ROTT(q).replace('pasukta', 'pasuktas').replace('apversta', 'apverstas')}. Veidrodinio vaizdo čia nebūna – kortelė guli ant stalo.` };
  }
  // T4: piešinys ant lango — Ona už stiklo
  function qGlass(o) {
    const cells = pattern(), who = pickPeople(1)[0];
    const right = mirror(cells);
    const opts = patOpts(right, o.n, false);
    if (!opts.some(x => key(x) === key(cells))) opts[opts.findIndex(x => key(x) !== key(right))] = cells;
    const inner = `<g><circle cx="150" cy="92" r="30" fill="#e9b48f"/><path d="M120 92Q121 56 150 56Q179 56 180 92Q172 72 150 71Q128 72 120 92Z" fill="#4a2f20"/>` +
      `<circle cx="139" cy="92" r="3.3" fill="#222"/><circle cx="161" cy="92" r="3.3" fill="#222"/><path d="M141 106Q150 112 159 106" stroke="#7a3b2a" stroke-width="2.5" fill="none"/>` +
      `<path d="M84 230Q88 130 150 126Q212 130 216 230Z" fill="${who.c}"/></g>` +
      `<rect x="56" y="36" width="188" height="196" rx="4" fill="#9fd3ff" opacity=".5"/><rect x="56" y="36" width="188" height="196" rx="4" fill="none" stroke="#8b6b45" stroke-width="8"/>` +
      `<path d="M76 58L104 48M78 76L124 58" stroke="#fff" stroke-width="3" opacity=".6"/>` +
      `<g transform="translate(150 180)" opacity=".95">${patSVG(cells, 1.05)}</g><text x="150" y="256" text-anchor="middle" class="zv-lb">${who.n} stovi lauke, už lango, ir žiūri į tave</text>`;
    return { q: `Ant lango stiklo nupieštas raštas (taip jį matai tu). Kaip jį mato ${who.n} iš kitos lango pusės?`, svg: scene(inner, 270, true), opts, right, kind: 'pat', geo: { cells, glass: 1 },
      ex: `Per stiklą iš kitos pusės piešinys matomas veidrodiškai: kairė ir dešinė susikeičia, o viršus lieka viršuje.` };
  }
  // T5: ką mato žmogus (sienos užstoja)
  function rndWall() { const c = [R(70, 230), R(70, 230)], a = R(0, 180), L = R(55, 100), v = fwd(a); return [[c[0] - v[0] * L / 2, c[1] - v[1] * L / 2], [c[0] + v[0] * L / 2, c[1] + v[1] * L / 2]]; }
  function farFrom(p, list, d) { return list.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= d); }
  function placeObjs(n, avoid, walls) {
    const out = [];
    for (let t = 0; t < 400 && out.length < n; t++) {
      const p = [R(28, 272), R(28, 255)];
      if (!farFrom(p, avoid, 48) || !farFrom(p, out, 52)) continue;
      if (walls.some(([a, b]) => segDist(p, p, a, b) < 22)) continue;
      out.push(p);
    }
    return out.length === n ? out : null;
  }
  function qSee(o) {
    for (let tries = 0; tries < 5000; tries++) {
      const who = pickPeople(1)[0];
      const P = { who, p: [R(60, 240), R(60, 240)], f: IQ.rand(8) * 45 };
      const walls = Array.from({ length: o.walls }, rndWall);
      if (walls.some(([a, b]) => segDist(P.p, P.p, a, b) < 30)) continue;
      const pos = placeObjs(4, [P.p], walls); if (!pos) continue;
      const v = pos.map(x => sees(P, x, walls));
      if (v.includes(null)) continue;
      const target = o.not ? 0 : 1, cnt = v.filter(x => x === target).length;
      if (cnt !== 1) continue;
      // bent vienas daiktas turi būti priekyje, bet užstotas sienos (kad siena būtų svarbi)
      if (!pos.some((x, i) => v[i] === 0 && adiff(bearing(P.p, x), P.f) <= 45)) continue;
      const names = IQ.shuffle(ON.slice()).slice(0, 4);
      const right = names[v.indexOf(target)];
      const inner = (o.cone ? cone(P, 60) : '') + wallSVG(walls) + pos.map((x, i) => objSVG(names[i], x[0], x[1])).join('') + person(P);
      return { q: o.not ? `Kurio daikto ${who.n} NEMATO?` : `Kurį daiktą mato ${who.n}?`, svg: scene(inner), opts: IQ.shuffle(names.slice()), right, kind: 'obj',
        ex: `${who.n} mato tik tai, kas priekyje (iki 60° į šonus) ir neužstota sienos. ` + names.map((n, i) => `${i ? n : cap(n)} – ${v[i] ? 'matomas' : (adiff(bearing(P.p, pos[i]), P.f) > 45 ? 'šone ar už nugaros' : 'užstotas sienos')}`).join(', ') + '.',
        geo: { P, walls, pos, v } };
    }
    return null;
  }
  // T6a: Ona sako, kur toli esantis daiktas jos atžvilgiu — kur jis Jonui?
  function qFrame(o) {
    const [A, B] = pickPeople(2), step = o.eight ? 45 : 90;
    const fA = IQ.rand(360 / step) * step, fB = IQ.rand(360 / step) * step;
    if (fA === fB && Math.random() < .7) return qFrame(o);
    const relA = IQ.pick(o.eight ? [0, 45, 90, 135, 180, 225, 270, 315] : [0, 90, 180, 270].filter(r => r !== 0 || Math.random() < .3));
    const world = norm(fA + relA), relB = norm(world - fB);
    const far = IQ.pick(FAR);
    const PA = { who: A, p: [105, 150], f: fA }, PB = { who: B, p: [195, 150], f: fB };
    const pool = (o.eight ? [0, 45, 90, 135, 180, 225, 270, 315] : [0, 90, 180, 270]).map(r => REL[r]);
    const right = REL[relB];
    const opts = [right];
    for (const r of [REL[relA], REL[norm(360 - relB)], REL[norm(relB + 180)]]) if (!opts.includes(r) && opts.length < o.n) opts.push(r);
    for (const r of IQ.shuffle(pool)) if (opts.length < o.n && !opts.includes(r)) opts.push(r);
    const inner = person(PA) + person(PB);
    return { q: `${A.n} sako: „${cap(far[0])} yra toli ${ME[relA]}.“ Kur ${far[0]} yra ${B.g} atžvilgiu?`, svg: scene(inner, 230),
      opts: IQ.shuffle(opts), right, kind: 'txt',
      ex: `${A.n} žiūri ${DIRW[fA / 45]}, tad ${far[0]} paveikslėlyje yra ${DIRW[world / 45]} nuo jų. ${B.n} žiūri ${DIRW[fB / 45]}, todėl ${far[0]} yra ${RELP(relB, B)}.`,
      geo: { fA, fB, relA, relB } };
  }
  // T6b: antrojo lygio – ką, Jono manymu, mato Ona? (Jonas žino tik apie tai, ką mato pats)
  function qBelief(o) {
    for (let tries = 0; tries < 20000; tries++) {
      const [A, B] = pickPeople(2);
      const PA = { who: A, p: [R(50, 250), R(50, 250)], f: IQ.rand(8) * 45 }, PB = { who: B, p: [R(50, 250), R(50, 250)], f: IQ.rand(8) * 45 };
      if (Math.hypot(PA.p[0] - PB.p[0], PA.p[1] - PB.p[1]) < 70) continue;
      const walls = Array.from({ length: o.walls }, rndWall);
      if (walls.some(([a, b]) => segDist(PA.p, PA.p, a, b) < 30 || segDist(PB.p, PB.p, a, b) < 30)) continue;
      if (sees(PA, PB.p, walls) !== 1) continue; // A mato B ir žino, kur ji žiūri
      const pos = placeObjs(4, [PA.p, PB.p], walls); if (!pos) continue;
      const vA = pos.map(x => sees(PA, x, walls)), vB = pos.map(x => sees(PB, x, walls));
      if (vA.includes(null) || vB.includes(null)) continue;
      const cat = pos.map((_, i) => vA[i] * 2 + vB[i]); // 3: abu, 1: tik B, 2: tik A, 0: niekas
      if ([0, 1, 2, 3].some(c => cat.filter(x => x === c).length !== 1)) continue;
      const names = IQ.shuffle(ON.slice()).slice(0, 4);
      const variant = Math.random() < .6 ? 3 : 1;
      const right = names[cat.indexOf(variant)];
      const inner = wallSVG(walls) + pos.map((x, i) => objSVG(names[i], x[0], x[1])).join('') + person(PA) + person(PB);
      const desc = c => ({ 3: 'mato abu', 1: `mato tik ${B.n}`, 2: `mato tik ${A.n}`, 0: 'nemato niekas' })[c];
      return { q: variant === 3 ? `${A.n} mato ${B.a}. Kurį daiktą, ${A.g} manymu, mato ${B.n}?` : `Kurį daiktą mato ${B.n}, bet ${A.n} apie jį nežino?`, svg: scene(inner), opts: IQ.shuffle(names.slice()), right, kind: 'obj',
        ex: `${A.n} žino tik apie daiktus, kuriuos mato pats. ` + names.map((n, i) => `${i ? n : cap(n)}: ${desc(cat[i])}`).join('; ') + '.',
        geo: { PA, PB, walls, pos, cat, variant } };
    }
    return null;
  }

  /* ---------- lygiai ---------- */
  // tipai: around, card, card2, glass, see, frame, belief
  const LV = [
    { n: 3, need: 7, time: 0, mix: t => [['around', 1, { faces: t < 5 ? [0, 180] : [0, 90, 180, 270], n: 3, ask: t < 3 ? [90, 270] : [0, 90, 180, 270] }]] },
    { n: 4, need: 7, time: 0, mix: t => [['around', .65, { faces: [0, 90, 180, 270], n: 4 }], ['card', .35, { sides: [180], n: 4 }]] },
    { n: 4, need: 7, time: 0, mix: t => [['around', .5, { faces: [0, 90, 180, 270], eight: true, n: 4, ask: t < 5 ? [90, 270, 0, 180, 45, 315] : null }], ['card', .5, { sides: [90, 180, 270], n: 4 }]] },
    { n: 6, need: 6, time: 0, mix: t => [['around', .3, { faces: [45, 135, 225, 315, 90, 270], eight: true, n: 4 }], ['card', .25, { sides: [90, 180, 270], n: 6, mirror: true }], ['glass', .15, { n: 4 }], ['see', .3, { walls: 1, cone: true }]] },
    { n: 4, need: 6, time: [35, 25], mix: t => [['see', .3, { walls: 2, not: Math.random() < .4 }], ['frame', .35, { n: 4 }], ['card2', .35, { n: 6 }]] },
    { n: 4, need: 6, time: [25, 15], mix: t => [['belief', .45, { walls: 2 }], ['frame', .3, { n: 4, eight: true }], ['card2', .25, { n: 6 }]] }
  ];
  const GEN = { around: qAround, card: qCard, card2: qCard2, glass: qGlass, see: qSee, frame: qFrame, belief: qBelief };
  const NQ = 8;

  IQ.register({
    id: 'zvilgsnis',
    name: 'Kito akimis',
    cat: 'emocijos',
    desc: 'Pažiūrėk į pasaulį kito žmogaus akimis: kas jo kairėje, ką jis mato ir ką mano.',
    skill: 'Požiūrio perėmimas',
    rules: '<p>Paveikslėlyje scena matoma <b>iš viršaus</b>, kaip žemėlapyje. Žmogaus nosis ir spalvotas trikampis rodo, kur jis žiūri (moterų plaukai surišti į kuodelį pakaušyje). Atsakyk, kaip viskas atrodo <b>jo</b> akimis, ne tavo.</p>' +
      '<ul><li><b>Kairė ir dešinė:</b> jei žmogus žiūri žemyn (į tave), jo kairė yra tavo dešinėje.</li>' +
      '<li><b>Kortelė ant stalo:</b> tai, kas arčiau žmogaus, jam atrodo apačioje. Ant stalo vaizdas tik pasisuka, o žiūrint per stiklą iš kitos pusės – tampa veidrodinis.</li>' +
      '<li><b>Ką mato žmogus:</b> jis mato daiktus priekyje (iki 60° į kiekvieną šoną), jei jų neužstoja siena (pilka linija). Daiktų šone ar už nugaros nemato.</li>' +
      '<li><b>Ką mano kitas (6 lygis):</b> žmogus žino tik apie tuos daiktus, kuriuos mato pats.</li>' +
      '<li><b>Toli esantys daiktai</b> (bokštas, kalnas) abiem žmonėms yra ta pačia kryptimi žemėlapyje.</li></ul>' +
      '<p>Užduotyje 8 klausimai. Spausk atsakymą arba skaičių klaviatūroje; Enter – toliau. 5–6 lygiuose kiekvienam klausimui skiriamas laikas.</p>',
    fmt: v => v + '/' + NQ,
    icon: '<path d="M4 24q16-13 32 0q-16 13-32 0z"/><circle cx="20" cy="24" r="4.5" fill="currentColor"/><path d="M9 11a15 15 0 0 1 22 0"/><path d="M31 11l-5-1M31 11l1-5"/>',
    brain: {
      r: ['limbic', 'parietal'], a: 'gei',
      about: 'Žaidimas lavina požiūrio perėmimą: gebėjimą mintyse „atsistoti“ kito žmogaus vietoje ir suprasti, ką jis mato (kairė–dešinė, kaip atrodo daiktas iš kitos pusės) ir ką jis žino ar mano. Toks mąstymas siejamas su smilkininės ir momeninės skilčių sandūra (TPJ) bei vidurine kaktinės skilties dalimi – „socialinių smegenų“ tinklu, kuris veikia kartu su limbine sistema. Aukščiausiuose lygiuose reikia samprotauti apie kito žmogaus žinias (proto teorija). Kasdien tai padeda aiškiau nurodyti kelią, suprasti nesusipratimus ir geriau numatyti, ką žino ar ko nežino pašnekovas.',
      tip: 'Mintyse „įlįsk“ į žmogaus kūną: pasuk galvą ta pačia kryptimi kaip jis ir tik tada sakyk, kas kairėje ar dešinėje. Kortelei – rask geltoną langelį ir paklausk, ar jis arti, ar toli to žmogaus.'
    },
    start(root, api) {
      const { h } = IQ;
      IQ.css('zvilgsnis', `
        .zv-wrap{width:min(600px,96vw);display:flex;flex-direction:column;gap:10px;align-items:center}
        .zv-top{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;width:100%}
        .zv-sc{width:min(400px,92vw);height:auto;display:block}
        .zv-bg{fill:var(--card);stroke:var(--line);stroke-width:2}
        .zv-tb{fill:#c79a6b;stroke:#8b6b45;stroke-width:3}
        .zv-w{stroke:var(--muted);stroke-width:7;stroke-linecap:round}
        .zv-lb{font-size:11px;fill:var(--ink);font-weight:500}
        .zv-nm{font-size:12px;font-weight:700;paint-order:stroke;stroke:var(--card);stroke-width:3px}
        .zv-n{font-size:11px;fill:var(--muted)}
        .zv-side{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:14px;font-weight:600}
        .zv-pat{width:min(110px,28vw);height:auto}
        .zv-q{font-weight:600;text-align:center;max-width:560px;font-size:17px;margin:0}
        .zv-opts{display:grid;gap:8px;width:100%;touch-action:manipulation;grid-template-columns:repeat(auto-fit,minmax(min(130px,42vw),1fr))}
        .zv-opts.pat{grid-template-columns:repeat(auto-fit,minmax(min(96px,28vw),1fr));max-width:460px}
        .zv-o{min-height:48px;border:2px solid var(--line);background:var(--card);border-radius:12px;font-weight:600;padding:6px 10px;display:flex;gap:8px;align-items:center;justify-content:center}
        .zv-o i{font-style:normal;color:var(--muted);font-size:12px;font-weight:500}
        .zv-o svg{width:28px;height:28px;flex:none}
        .zv-opts.pat .zv-o{flex-direction:column;padding:6px}
        .zv-opts.pat .zv-o svg{width:100%;height:auto;max-width:90px}
        .zv-o.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card))}
        .zv-o.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
        .zv-ex{text-align:center;max-width:560px;min-height:1.5em}
        .zv-ex b.g{color:var(--good)} .zv-ex b.r{color:var(--bad)}
        .zv-tm{height:6px;width:min(400px,92vw);background:var(--card2);border-radius:9px;overflow:hidden}
        .zv-tm i{display:block;height:100%;background:var(--accent2);border-radius:9px;transition:width .25s linear}`);
      const L = api.level, T = api.task, C = LV[L];
      const TL = C.time ? Math.round(C.time[0] + (C.time[1] - C.time[0]) * T / 9) : 0;
      function makeQ() {
        const mix = C.mix(T); let r = Math.random() * mix.reduce((a, m) => a + m[1], 0);
        let m = mix[0]; for (const x of mix) { r -= x[1]; if (r <= 0) { m = x; break; } }
        const o = Object.assign({ n: C.n }, m[2]);
        if (!o.ask) delete o.ask;
        for (;;) { const q = GEN[m[0]](o); if (q) { q.type = m[0]; return q; } }
      }
      root._q = makeQ; root._gen = { GEN, LV, sees, viewOf, worldOf, key, mirror, rot, bearing, adiff, REL };

      let qi = 0, good = 0, cur = null, answered = false, tStart = 0;
      const head = h('p', { class: 'note', style: { margin: 0 } });
      const qEl = h('p', { class: 'zv-q' });
      const top = h('div', { class: 'zv-top' });
      const tm = h('div', { class: 'zv-tm', style: { display: TL ? '' : 'none' } }, h('i'));
      const opts = h('div', { class: 'zv-opts' });
      const ex = h('div', { class: 'zv-ex', 'aria-live': 'polite' });
      const nextB = h('button', { class: 'btn', onclick: next, style: { display: 'none' } }, 'Toliau');
      root.append(h('div', { class: 'zv-wrap' }, head, qEl, top, tm, opts, ex, nextB));
      const st = () => api.status(`Klausimas ${Math.min(qi + 1, NQ)}/${NQ} · Teisingai: ${good} · Tikslas: ${C.need}/${NQ}` + (TL ? ` · ${TL} s klausimui` : ''));
      const optSVG = (o, kind) => kind === 'obj' ? `<svg viewBox="-16 -16 32 32">${OBJ[o]}</svg>` : kind === 'pat' ? `<svg viewBox="-40 -40 80 80">${patSVG(o)}</svg>` : '';
      function ask() {
        cur = makeQ(); answered = false; ex.textContent = ''; nextB.style.display = 'none';
        head.textContent = `Klausimas ${qi + 1}/${NQ}`;
        qEl.textContent = cur.q;
        top.innerHTML = cur.svg;
        if (cur.side) top.append(h('div', { class: 'zv-side' }, cur.sideLab, h('div', { html: cur.side })));
        opts.innerHTML = ''; opts.className = 'zv-opts' + (cur.kind === 'pat' ? ' pat' : '');
        cur.opts.forEach((o, i) => opts.append(h('button', { class: 'zv-o', 'aria-label': cur.kind === 'pat' ? 'Variantas ' + (i + 1) : o, onclick: () => answer(i) },
          h('i', null, String(i + 1)), cur.kind === 'pat' ? h('span', { html: optSVG(o, 'pat') }) : null, cur.kind === 'obj' ? h('span', { html: optSVG(o, 'obj') }) : null, cur.kind === 'pat' ? null : cur.kind === 'txt' ? cap(o) : o)));
        tStart = Date.now(); tick();
        st();
      }
      const isRight = o => cur.kind === 'pat' ? key(o) === key(cur.right) : o === cur.right;
      function answer(i) {
        if (answered || api.ended) return;
        answered = true;
        const btns = opts.querySelectorAll('.zv-o'), ri = cur.opts.findIndex(isRight);
        const ok = i === ri; if (ok) good++;
        btns[ri].classList.add('ok'); if (i >= 0 && !ok) btns[i].classList.add('bad');
        ex.innerHTML = ''; ex.append(ok ? h('b', { class: 'g' }, 'Teisingai! ') : h('b', { class: 'r' }, i < 0 ? 'Laikas baigėsi. ' : 'Neteisingai. '), cur.ex);
        qi++; st();
        nextB.textContent = qi >= NQ ? 'Baigti' : 'Toliau'; nextB.style.display = ''; nextB.focus();
      }
      function tick() {
        if (!TL) return;
        const left = TL - (Date.now() - tStart) / 1000;
        tm.firstChild.style.width = Math.max(0, left / TL * 100) + '%';
        if (left <= 0 && !answered) answer(-1);
      }
      if (TL) api.every(250, tick);
      function next() {
        if (!answered || api.ended) return;
        if (qi >= NQ) { const t = `Teisingai ${good} iš ${NQ} (reikėjo ${C.need}).`; return good >= C.need ? api.win(t, good) : api.lose(t, good); }
        ask();
      }
      api.key(e => {
        if (api.ended) return;
        if (answered) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } return; }
        const k = +e.key; if (k >= 1 && k <= cur.opts.length) answer(k - 1);
      });
      ask();
    }
  });
})();
