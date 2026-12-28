/* Emocijų atpažinimas — parametriniai SVG veidai (veido raumenų judesiai pagal FACS principą). */
(function () {
  /* ---------- emocijos: veido „veiksmų vienetai“ (0..1, kai kurie −1..1) ----------
     bi – vidiniai antakių galai aukštyn, bo – išoriniai aukštyn, bl – antakiai žemyn ir suvesti,
     ul – viršutinis vokas aukštyn (−: nusvirę), lt – vokų įtempimas, ch – skruostai aukštyn,
     nw – nosies raukšlės, ulr – viršutinė lūpa aukštyn, sm – lūpų kampai aukštyn, dp – kampai žemyn,
     st – lūpos ištemptos į šonus, pr – lūpos suspaustos, o – burna atvira, uni – vienpusė šypsenėlė,
     gx/gy – žvilgsnis, pitch – galva žemyn(+)/aukštyn(−), roll – galvos pakreipimas, blush – paraudimas. */
  const EMO = {
    dz: { n: 'Džiaugsmas', p: { ch: 1, sm: 1, o: .32, lt: .25, bo: .1, ul: -.05, blush: .15 },
      cue: 'lūpų kampučiai pakelti, skruostai pakilę, apatiniai vokai „šypsosi“, prie akių – raukšlelės.' },
    li: { n: 'Liūdesys', p: { bi: 1, bl: .45, ul: -.55, dp: 1, gy: .55, pitch: .35, pr: .15 },
      cue: 'vidiniai antakių galai pakelti (antakiai „namelis“), vokai nusvirę, lūpų kampučiai nuleisti, žvilgsnis žemyn.' },
    py: { n: 'Pyktis', p: { bl: 1, bo: .25, ul: .55, lt: .65, pr: 1, dp: .3 },
      cue: 'antakiai nuleisti ir suraukti (raukšlės tarp jų), žvilgsnis įsmeigtas, lūpos sučiauptos į siaurą liniją.' },
    ba: { n: 'Baimė', p: { bi: 1, bo: .55, bl: .55, ul: 1, st: 1, o: .38, dp: .15 },
      cue: 'antakiai pakelti ir suvesti (tiesūs), akys plačiai atmerktos, lūpos ištemptos į šonus.' },
    nu: { n: 'Nuostaba', p: { bi: .85, bo: 1, ul: .9, o: 1 },
      cue: 'antakiai aukštai ir lanku, akys plačios (matosi baltymas virš rainelės), burna atvira „O“ forma.' },
    ps: { n: 'Pasišlykštėjimas', p: { nw: 1, ulr: 1, bl: .65, lt: .55, ch: .45, dp: .45, gx: .15 },
      cue: 'nosis susiraukusi, viršutinė lūpa pakelta, antakiai nuleisti, akys primerktos.' },
    ne: { n: 'Neutralumas', p: {},
      cue: 'veido raumenys atsipalaidavę, joks bruožas nepakeltas ir nenuleistas.' },
    su: { n: 'Susirūpinimas', p: { bi: .6, bl: .6, ul: .15, pr: .55, dp: .25, st: .25, lt: .1, gx: .25 },
      cue: 'antakiai šiek tiek pakelti ir suraukti, lūpos suspaustos, bet akys neliūdnos ir nenuleistos.' },
    ge: { n: 'Gėda', p: { gy: 1, pitch: .9, roll: 7, blush: 1, ul: -.55, pr: .35, dp: .25, bi: .3, gx: -.4 },
      cue: 'akys ir galva nuleistos, žvilgsnis nusuktas, skruostai paraudę.' },
    pd: { n: 'Pasididžiavimas', p: { pitch: -.85, sm: .5, ul: -.3, ch: .25, gy: .45, roll: -3, bo: .1 },
      cue: 'galva atlošta, lengva šypsena užčiauptomis lūpomis, žvilgsnis „iš aukšto“.' },
    pn: { n: 'Panieka', p: { uni: 1, ul: -.25, lt: .35, pitch: -.25, bl: .15, gx: .25 },
      cue: 'pakeltas tik vienas lūpų kampas (kreiva šypsenėlė), akys primerktos, galva šiek tiek atlošta.' }
  };
  const BASIC = ['dz', 'li', 'py', 'ba', 'nu', 'ps', 'ne'];
  const CONF = { dz: ['pd', 'nu'], li: ['su', 'ge', 'ba'], py: ['ps', 'pn', 'su'], ba: ['nu', 'su', 'li'], nu: ['ba', 'dz'], ps: ['py', 'pn'], ne: ['su', 'li'], su: ['li', 'ba', 'py'], ge: ['li', 'su'], pd: ['dz', 'pn'], pn: ['ps', 'pd', 'py'] };

  /* ---------- išvaizda ---------- */
  const SKIN = ['#f7dcc8', '#f0c4a3', '#e2ad86', '#c68b62', '#9a6544', '#6b432c'];
  const HAIR = ['#231a17', '#4a2f20', '#7a4528', '#c9a063', '#a0a0a5', '#9c3f22', '#1b1b22'];
  const IRIS = ['#5b3a21', '#3a2414', '#4a7cb5', '#5d8a4e', '#8a6a35'];
  const SHIRT = ['#3f6fd8', '#e0603f', '#2f9e74', '#8c5bd6', '#d9a521', '#d04f86', '#4b5563', '#1f8fb3'];
  const STYLES = ['short', 'part', 'long', 'bun', 'curly', 'buzz'];
  function hex(c) { return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }
  function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  function randLook(r) {
    r = r || Math.random; const pk = a => a[Math.floor(r() * a.length)];
    const skin = Math.floor(r() * SKIN.length), style = pk(STYLES);
    let hair = pk(HAIR); if (skin >= 4 && hair === HAIR[3]) hair = HAIR[0];
    return { skin, hair, style, iris: skin >= 3 ? pk([IRIS[0], IRIS[1], IRIS[4]]) : pk(IRIS), shirt: pk(SHIRT),
      W: 54 + r() * 6, chin: 208 + r() * 6, es: 25.5 + r() * 3, ew: 13 + r() * 2, mw: 17.5 + r() * 3.5,
      lip: .8 + r() * .45, brow: .85 + r() * .4, lash: r() < .5 };
  }
  let uid = 0;
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const P = (...a) => a.map(v => typeof v === 'number' ? f1(v) : v).join(' ');

  /* p — veiksmų vienetai, L — išvaizda */
  function face(p, L) {
    const id = 'em' + (++uid);
    const g = k => p[k] || 0;
    const skin = SKIN[L.skin], dark = mix(skin, '#3a1f14', .45), line = mix(skin, '#2a140c', .32);
    const lipC = mix(mix(skin, '#c4505c', .42), '#3a1f14', L.skin >= 4 ? .25 : .08);
    const W = L.W, chin = L.chin, cx0 = 100;
    const dy = g('pitch') * 6; // galvos linkis: bruožai žemyn/aukštyn
    const ul = g('ul'), lt = g('lt'), ch = g('ch'), sm = g('sm'), dp = g('dp'), st = g('st'), pr = g('pr'), o = g('o');
    const bi = g('bi'), bo = g('bo'), bl = g('bl'), nw = g('nw'), ulr = g('ulr'), uni = g('uni');
    const out = [];
    // plaukai už galvos
    const hairBack = {
      long: `<path d="M${P(cx0 - W - 6, 96)}C${P(cx0 - W - 12, 20, cx0 + W + 12, 20, cx0 + W + 6, 96)}L${P(cx0 + W + 12, 214)}Q${P(cx0 + W - 4, 226, cx0 + W - 16, 214)}L${P(cx0 - W + 16, 214)}Q${P(cx0 - W + 4, 226, cx0 - W - 12, 214)}Z" fill="${L.hair}"/>`,
      bun: `<circle cx="100" cy="${f1(16 + dy * .3)}" r="17" fill="${L.hair}"/>`,
      curly: Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.05 + i * .9 / 8); return `<circle cx="${f1(cx0 + Math.cos(a) * (W + 4))}" cy="${f1(100 + Math.sin(a) * 74)}" r="14" fill="${L.hair}"/>`; }).join('')
    }[L.style] || '';
    // pečiai ir kaklas
    out.push(`<path d="M8 240C16 214 56 204 82 201L118 201C144 204 184 214 192 240Z" fill="${L.shirt}"/>`);
    out.push(`<path d="M84 176L84 206Q100 218 116 206L116 176Z" fill="${mix(skin, '#3a1f14', .12)}"/>`);
    out.push(`<path d="M82 201Q100 222 118 201" fill="none" stroke="${mix(L.shirt, '#000000', .25)}" stroke-width="2.5"/>`);
    // galva (pasukama pakreipimui)
    const head = [];
    head.push(hairBack);
    head.push(`<ellipse cx="${f1(cx0 - W + 1)}" cy="${f1(120 + dy * .5)}" rx="8" ry="14" fill="${skin}"/><ellipse cx="${f1(cx0 + W - 1)}" cy="${f1(120 + dy * .5)}" rx="8" ry="14" fill="${skin}"/>`);
    head.push(`<path d="M${P(cx0 - W + 3, 120 + dy * .5)}q-4 -6 -1 -9M${P(cx0 + W - 3, 120 + dy * .5)}q4 -6 1 -9" stroke="${line}" stroke-width="1.4" fill="none" opacity=".5"/>`);
    const chinY = chin + dy * .4;
    head.push(`<path d="M100 34C${P(cx0 + W * .58, 34, cx0 + W, 58, cx0 + W, 104)}C${P(cx0 + W, 140, cx0 + W * .86, chinY - 40, cx0 + W * .62, chinY - 21)}C${P(cx0 + W * .42, chinY - 6, cx0 + 14, chinY, 100, chinY)}C${P(cx0 - 14, chinY, cx0 - W * .42, chinY - 6, cx0 - W * .62, chinY - 21)}C${P(cx0 - W * .86, chinY - 40, cx0 - W, 140, cx0 - W, 104)}C${P(cx0 - W, 58, cx0 - W * .58, 34, 100, 34)}Z" fill="${skin}"/>`);
    // skruostų raudonis
    const blushO = .07 + .12 * sm + .5 * g('blush');
    for (const s of [-1, 1]) head.push(`<ellipse cx="${f1(cx0 + s * (W * .62))}" cy="${f1(143 + dy - ch * 4)}" rx="13" ry="8" fill="#ff5a5a" opacity="${f1(Math.min(.6, blushO) * 100) / 100}"/>`);
    // kaktos raukšlės
    const fw = Math.max(0, Math.max(bi, bo) - .25) * .75;
    if (fw > .02) for (let k = 0; k < 3; k++) head.push(`<path d="M${P(80 + k * 2, 78 - k * 6 + dy)}Q${P(100, 74 - k * 6 + dy - 2, 120 - k * 2, 78 - k * 6 + dy)}" stroke="${line}" stroke-width="1.2" fill="none" opacity="${f1(fw * (1 - k * .25) * 100) / 100}"/>`);
    // plaukai priekyje
    const cap = (fr, fy) => `<path d="M${P(cx0 - W - 2, 106)}C${P(cx0 - W - 8, 2, cx0 + W + 8, 2, cx0 + W + 2, 106)}L${P(cx0 + W - 3, 98)}C${P(cx0 + W - 6, 72, cx0 + 30 * fr, fy - 6, 100, fy)}C${P(cx0 - 30 * fr, fy - 6, cx0 - W + 6, 72, cx0 - W + 3, 98)}Z" fill="${L.hair}"/>`;
    const front = {
      short: cap(1, 62),
      buzz: `<g opacity=".7">${cap(.7, 54)}</g>`,
      part: `<path d="M${P(cx0 - W - 2, 108)}C${P(cx0 - W - 8, 0, cx0 + W + 8, 0, cx0 + W + 2, 108)}L${P(cx0 + W - 3, 98)}C${P(cx0 + W - 8, 64, cx0 + 4, 56, cx0 - 16, 46)}C${P(cx0 - 24, 66, cx0 - W + 6, 70, cx0 - W + 3, 100)}Z" fill="${L.hair}"/>`,
      long: `<path d="M${P(cx0 - W - 3, 150)}L${P(cx0 - W - 3, 100)}C${P(cx0 - W - 8, 2, cx0 + W + 8, 2, cx0 + W + 3, 100)}L${P(cx0 + W + 3, 150)}L${P(cx0 + W - 6, 150)}C${P(cx0 + W - 5, 92, cx0 + W - 20, 54, 100, 46)}C${P(cx0 - W + 20, 54, cx0 - W + 5, 92, cx0 - W + 6, 150)}Z" fill="${L.hair}"/>`,
      bun: cap(.9, 58),
      curly: cap(1.1, 60) + Array.from({ length: 9 }, (_, i) => `<circle cx="${f1(cx0 - 44 + i * 11)}" cy="${f1(44 + Math.abs(i - 4) * 4.5)}" r="10" fill="${L.hair}"/>`).join('')
    };
    head.push(front[L.style]);

    // ---- akys ----
    const browC = mix(L.hair === HAIR[3] ? '#8a6a3a' : L.hair, '#000000', .1);
    for (const s of [-1, 1]) {
      const cx = cx0 + s * L.es, cy = 112 + dy, ew = L.ew;
      const xi = cx - s * ew, xo = cx + s * ew, yi = cy + 1, yo = cy - .5;
      const Hu = Math.max(1.2, 7 + 5.2 * ul - 2.6 * lt - 1.6 * ch);
      const Hl = 4.6 + 2.4 * Math.max(0, ul) - 3.2 * lt - 3.6 * ch;
      const cu = Hu / .75, cl = Hl / .75;
      const up = `M${P(xi, yi)}C${P(xi + s * 6, yi - cu, xo - s * 6, yo - cu, xo, yo)}`;
      const low = `C${P(xo - s * 6, yo + cl, xi + s * 6, yi + cl, xi, yi)}Z`;
      const eyeD = up + low;
      const ix = cx + g('gx') * 3.2, iy = cy + .3 + g('gy') * 3.2 - Math.max(0, -ul) * .8;
      head.push(`<clipPath id="${id}e${s}"><path d="${eyeD}"/></clipPath>`);
      head.push(`<path d="${eyeD}" fill="#fbf8f3"/>`);
      head.push(`<g clip-path="url(#${id}e${s})"><circle cx="${f1(ix)}" cy="${f1(iy)}" r="6.4" fill="${L.iris}"/><circle cx="${f1(ix)}" cy="${f1(iy)}" r="6.4" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1"/><circle cx="${f1(ix)}" cy="${f1(iy)}" r="3" fill="#111"/><circle cx="${f1(ix + 1.8)}" cy="${f1(iy - 2)}" r="1.3" fill="#fff"/></g>`);
      // viršutinio voko raukšlė ir linija
      const crease = Math.max(2.5, 5.5 - ul * 2.5 + lt * 1.5);
      head.push(`<path d="M${P(xi + s * 1, yi - 2)}C${P(xi + s * 6, yi - cu - crease, xo - s * 6, yo - cu - crease, xo + s * 1.5, yo - 2.5)}" stroke="${line}" stroke-width="1" fill="none" opacity=".45"/>`);
      head.push(`<path d="${up}" stroke="#2b1a14" stroke-width="${L.lash ? 2.8 : 2.2}" fill="none" stroke-linecap="round"/>`);
      if (L.lash) head.push(`<path d="M${P(xo, yo)}l${P(s * 3.5, -2.5)}" stroke="#2b1a14" stroke-width="1.8" stroke-linecap="round"/>`);
      head.push(`<path d="M${P(xo, yo)}C${P(xo - s * 6, yo + cl, xi + s * 6, yi + cl, xi, yi)}" stroke="${line}" stroke-width="1" fill="none" opacity=".6"/>`);
      // skruosto/apatinio voko raukšlė ir „varnų kojelės“
      const bag = Math.max(0, ch * .75 + lt * .3);
      if (bag > .03) head.push(`<path d="M${P(xi - s * 0, yi + 4)}Q${P(cx, cy + Hl + 6, xo, yo + 4)}" stroke="${line}" stroke-width="1.1" fill="none" opacity="${f1(Math.min(.7, bag * .8) * 100) / 100}"/>`);
      if (ch > .2) head.push(`<path d="M${P(xo + s * 4, yo - 2)}l${P(s * 5, -2)}M${P(xo + s * 4, yo + 1.5)}l${P(s * 5.5, 1)}M${P(xo + s * 3, yo + 4.5)}l${P(s * 4.5, 3.5)}" stroke="${line}" stroke-width="1" opacity="${f1((ch - .2) * 70) / 100}"/>`);
      // antakis
      const base = cy - 19 - (1 - L.brow) * 2;
      const xin = cx - s * (ew - 1.5) - s * bl * 3.5, xout = cx + s * (ew + 4.5);
      const yin = base + 1.5 - bi * 9.5 + bl * 7.5, yout = base + 1.5 - bo * 8 + bl * 1.2 - bi * 1.5;
      const arch = Math.max(.3, 3.6 + bo * 3.2 - bl * 2.4 - bi * 1.8 + Math.max(0, bi - bo) * -1);
      const t0 = 5 * L.brow, t1 = 2.4 * L.brow;
      const mxx = (xin + xout) / 2 + s * 2, myy = (yin + yout) / 2 - arch * 2;
      head.push(`<path d="M${P(xin, yin - t0 / 2)}Q${P(mxx, myy - (t0 + t1) / 4, xout, yout - t1 / 2)}Q${P(xout + s * 1.5, yout, xout, yout + t1 / 2)}Q${P(mxx, myy + (t0 + t1) / 4, xin, yin + t0 / 2)}Q${P(xin - s * 1.5, yin, xin, yin - t0 / 2)}Z" fill="${browC}"/>`);
    }
    // raukšlės tarp antakių
    if (bl > .25) head.push(`<path d="M${P(96, 94 + dy)}l-1 9M${P(104, 94 + dy)}l1 9" stroke="${line}" stroke-width="1.3" opacity="${f1((bl - .25) * 80) / 100}"/>`);
    // ---- nosis ----
    const nyy = 150 + dy - nw * 2.5, nwid = 9 + nw * 1.5;
    head.push(`<path d="M${P(95, 116 + dy)}C${P(95, 128 + dy, 93, 138 + dy, 92, nyy - 6)}" stroke="${line}" stroke-width="1.2" fill="none" opacity=".35"/>`);
    head.push(`<path d="M${P(100 - nwid - 2, nyy - 3)}C${P(100 - nwid - 4, nyy + 4, 100 - 6, nyy + 5, 100 - 4, nyy + 3)}M${P(100 + nwid + 2, nyy - 3)}C${P(100 + nwid + 4, nyy + 4, 100 + 6, nyy + 5, 100 + 4, nyy + 3)}" stroke="${dark}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
    head.push(`<path d="M${P(96, nyy + 4.5)}Q${P(100, nyy + 6.5, 104, nyy + 4.5)}" stroke="${line}" stroke-width="1.2" fill="none" opacity=".6"/>`);
    const up2 = Math.max(0, -g('pitch'));
    if (up2 > .1) head.push(`<ellipse cx="${f1(100 - 5.5)}" cy="${f1(nyy + 2.5)}" rx="2.6" ry="${f1(.6 + up2 * 1.4)}" fill="${dark}" opacity="${f1(up2 * 80) / 100}"/><ellipse cx="${f1(100 + 5.5)}" cy="${f1(nyy + 2.5)}" rx="2.6" ry="${f1(.6 + up2 * 1.4)}" fill="${dark}" opacity="${f1(up2 * 80) / 100}"/>`);
    if (nw > .15) head.push(`<path d="M${P(93, 122 + dy)}q7 -3 14 0M${P(92, 127 + dy)}q8 -3.5 16 0M${P(94, 132 + dy)}q6 -2 12 0" stroke="${line}" stroke-width="1.1" fill="none" opacity="${f1((nw - .15) * 85) / 100}"/>`);
    // ---- burna ----
    const my = 177 + dy;
    const w = L.mw + sm * 5 + st * 8 - pr * 3 - o * 6 * (1 - st) + uni * 1;
    const cyL = my - sm * 7 + dp * 6 + st * 1.5 - ulr * 1, cyR = cyL;
    const xL = 100 - w, xR = 100 + w + uni * 3.5, yL = cyL, yR = cyR - uni * 5;
    const ui = my + 2 * sm - 5.5 * ulr - 1.2 * dp + 1.5 * st - uni * 1.2;
    const li = Math.max(ui, my + 2 * sm - 1.2 * dp + 26 * o + 9 * sm * Math.min(1, o / .3) + 1.5 * st - .5 * ulr);
    const k1 = .55 + st * .15;
    const upIn = `M${P(xL, yL)}C${P(100 - w * k1, ui, 100 + w * k1, ui, xR, yR)}`;
    const lowInRev = `C${P(100 + w * k1, li, 100 - w * k1, li, xL, yL)}`;
    const ut = 5.6 * L.lip * (1 - .7 * pr) * (1 - .25 * st), lt2 = 8.5 * L.lip * (1 - .6 * pr) * (1 - .3 * st);
    // nosies-lūpų raukšlės
    const nl = Math.min(.75, .04 + .45 * sm + .4 * nw + .2 * ulr + .2 * st);
    head.push(`<path d="M${P(100 - nwid - 3, nyy)}Q${P(xL - 10 + sm * 2, (nyy + yL) / 2 + 2, xL - 4, yL + 6)}" stroke="${line}" stroke-width="1.3" fill="none" opacity="${f1(nl * 100) / 100}"/>`);
    head.push(`<path d="M${P(100 + nwid + 3, nyy)}Q${P(xR + 10 - sm * 2 - uni * 1, (nyy + yR) / 2 + 2, xR + 4, yR + 6)}" stroke="${line}" stroke-width="1.3" fill="none" opacity="${f1(Math.min(.75, nl + uni * .45) * 100) / 100}"/>`);
    if (uni > .2) head.push(`<path d="M${P(xR + 1, yR - 3)}q3 3 0 6" stroke="${line}" stroke-width="1.2" fill="none" opacity="${f1(uni * 70) / 100}"/>`);
    const gap = li - ui;
    if (gap > .8) {
      const mouthD = upIn + lowInRev + 'Z';
      head.push(`<clipPath id="${id}m"><path d="${mouthD}"/></clipPath><path d="${mouthD}" fill="#4b1a22"/>`);
      const teethU = Math.min(7, gap * .55 + 1.5);
      head.push(`<g clip-path="url(#${id}m)"><ellipse cx="100" cy="${f1(li + 4)}" rx="${f1(w * .55)}" ry="${f1(Math.max(2, gap * .35))}" fill="#b64a57"/>` +
        `<path d="M${P(xL, yL - 4)}C${P(100 - w * k1, ui - 4, 100 + w * k1, ui - 4, xR, yR - 4)}L${P(xR, yR + teethU - 1)}C${P(100 + w * k1, ui + teethU, 100 - w * k1, ui + teethU, xL, yL + teethU - 1)}Z" fill="#f6f2ea"/>` +
        (gap > 8 && (st > .4 || ulr > .4) ? `<path d="M${P(xL, li - 4)}C${P(100 - w * k1, li - 4.5, 100 + w * k1, li - 4.5, xR, li - 4)}L${P(xR, li + 6)}L${P(xL, li + 6)}Z" fill="#ece6dc"/>` : '') +
        `<path d="M${P(100, ui)}l0 ${f1(teethU)}" stroke="#d8d0c4" stroke-width=".8"/></g>`);
    }
    // lūpos
    const upOut = `M${P(xL, yL)}C${P(100 - w * .65, ui - ut * .8, 100 - 7, ui - ut * 1.25, 100, ui - ut * .95)}C${P(100 + 7, ui - ut * 1.25, 100 + w * .65, ui - ut * .8 - uni * 2, xR, yR)}`;
    head.push(`<path d="${upOut}${'C' + P(100 + w * k1, ui, 100 - w * k1, ui, xL, yL)}Z" fill="${lipC}"/>`);
    head.push(`<path d="M${P(xL, yL)}C${P(100 - w * k1, li, 100 + w * k1, li, xR, yR)}C${P(100 + w * .5, li + lt2 * 1.35, 100 - w * .5, li + lt2 * 1.35, xL, yL)}Z" fill="${mix(lipC, '#ffffff', .08)}"/>`);
    head.push(`<path d="${upIn}" stroke="${mix(lipC, '#2a0d0d', .45)}" stroke-width="${gap > .8 ? 1 : 1.6}" fill="none" stroke-linecap="round"/>`);
    head.push(`<path d="M${P(96, li + lt2 + 2.5)}Q${P(100, li + lt2 + 3.5, 104, li + lt2 + 2.5)}" stroke="${line}" stroke-width="1" fill="none" opacity="${f1((.25 + pr * .4) * 100) / 100}"/>`);

    const roll = g('roll');
    out.push(`<g transform="rotate(${f1(roll)} 100 190)">${head.join('')}</g>`);
    return `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${out.join('')}</svg>`;
  }
  const params = (e, k) => { const o = {}, p = EMO[e].p; for (const a in p) o[a] = p[a] * k; return o; };
  window.IQ_EMO = { EMO, face, params, randLook };

  /* ---------- lygiai ---------- */
  const ALL = Object.keys(EMO);
  const SUBTLE = ['dz', 'li', 'py', 'ba', 'nu', 'ps', 'su', 'ge'];
  const LV = [
    { emo: ['dz', 'li', 'py', 'nu', 'ne'], k: [1, .9], opts: 3, exp: 0, pair: 0, need: 7 },
    { emo: BASIC, k: [.85, .7], opts: 4, exp: 0, pair: 0, need: 7 },
    { emo: BASIC, k: [.7, .55], opts: 5, exp: 0, pair: 0, need: 7 },
    { emo: SUBTLE, k: [.6, .45], opts: 6, exp: 0, pair: 0, need: 7 },
    { emo: ALL.filter(e => e !== 'ne'), k: [.5, .35], opts: 6, exp: [700, 400], pair: 0, need: 6 },
    { emo: ALL.filter(e => e !== 'ne'), k: [.35, .25], opts: 6, exp: [500, 300], pair: .4, need: 5 }
  ];
  const N = 8;

  IQ.register({
    id: 'emocijos',
    name: 'Emocijų atpažinimas',
    cat: 'emocijos',
    desc: 'Atpažink emociją veide – nuo ryškios iki vos pastebimos.',
    skill: 'Emocijų atpažinimas',
    rules: '<p>Parodomas veidas. Pasirink, kokią emociją jis rodo (spausk mygtuką arba skaičių klaviatūroje). Po atsakymo parodoma, iš kokių požymių emociją galima atpažinti.</p>' +
      '<p>Užduotyje 8 klausimai; tikslas nurodytas viršuje. Kylant lygiams emocija silpnėja (nuo 100 % iki 25 % stiprumo), daugėja variantų, atsiranda sudėtingos emocijos (susirūpinimas, gėda, pasididžiavimas, panieka).</p>' +
      '<p><b>5–6 lygiai:</b> veidas rodomas tik akimirką (0,7–0,3 s) – žiūrėk į „+“ ženklą ekrano centre. <b>6 lygis:</b> kartais reikia rasti du veidus, rodančius tą pačią emociją.</p>' +
      '<p>Patarimas: žiūrėk į tris zonas – antakius, akis (vokus) ir burnos kampučius.</p>',
    fmt: v => v + '/' + N,
    icon: '<circle cx="20" cy="20" r="15"/><path d="M13 24q7 7 14 0"/><path d="M12 14q3-2 6 0M22 14q3-2 6 0"/><circle cx="15" cy="18" r="1.4" fill="currentColor"/><circle cx="25" cy="18" r="1.4" fill="currentColor"/>',
    brain: {
      r: ['limbic', 'temporal'], a: 'gei',
      about: 'Žaidimas lavina gebėjimą iš veido išraiškos greitai ir tiksliai atpažinti emociją, net kai ji silpna ar matoma tik akimirką. Veidų emocijų atpažinimas siejamas su migdoliniu kūnu (limbinė sistema), kuris ypač jautrus baimės ir pykčio signalams, bei su veidus apdorojančiomis smilkininės skilties sritimis (verpstiniu vingiu, viršutine smilkinine vaga). Mokymasis pastebėti tikslius požymius – antakių, vokų ir lūpų kampučių judesius – padeda ir kasdien: geriau suprasti pašnekovo nuotaiką, laiku pastebėti, kad kažkas nusiminęs ar susirūpinęs.',
      tip: 'Pirmiausia pažiūrėk į antakius (pakelti, suraukti ar „namelis“), tada į burnos kampučius; tikra šypsena matyti ir akyse – pakilę skruostai.'
    },
    start(root, api) {
      const { h } = IQ;
      IQ.css('emocijos', `
        .em-wrap{width:min(560px,96vw);display:flex;flex-direction:column;gap:12px;align-items:center}
        .em-face{width:min(260px,64vw);aspect-ratio:200/240;background:var(--card2);border-radius:18px;display:grid;place-items:center;position:relative;overflow:hidden;border:2px solid var(--line)}
        .em-face svg{width:100%;height:100%;display:block}
        .em-face .em-fix{font-size:44px;font-weight:300;color:var(--muted)}
        .em-face .em-mask{position:absolute;inset:0;background:repeating-linear-gradient(45deg,var(--card2) 0 8px,var(--line) 8px 16px)}
        .em-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,44vw),1fr));gap:8px;width:100%;touch-action:manipulation}
        .em-o{min-height:48px;border:2px solid var(--line);background:var(--card);border-radius:12px;font-weight:600;padding:8px 10px;text-align:left;display:flex;gap:8px;align-items:center}
        .em-o i{font-style:normal;color:var(--muted);font-size:13px;font-weight:500}
        .em-o.ok,.em-pf.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card))}
        .em-o.bad,.em-pf.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
        .em-pairs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:min(440px,94vw);touch-action:manipulation}
        .em-pf{border:3px solid var(--line);background:var(--card2);border-radius:14px;padding:0;aspect-ratio:200/240;position:relative;overflow:hidden}
        .em-pf svg{width:100%;height:100%;display:block}
        .em-pf.sel{border-color:var(--brand);box-shadow:0 0 0 3px var(--brand2)}
        .em-pf b{position:absolute;left:6px;top:4px;font-size:13px;color:var(--muted)}
        .em-pf span{position:absolute;left:0;right:0;bottom:0;background:color-mix(in srgb,var(--card) 85%,transparent);font-size:13px;font-weight:600;padding:2px}
        .em-ex{text-align:center;max-width:520px;min-height:1.5em}
        .em-ex b.g{color:var(--good)} .em-ex b.r{color:var(--bad)}`);
      const L = api.level, T = api.task, C = LV[L];
      const k0 = C.k[0] + (C.k[1] - C.k[0]) * T / 9;
      const exp = C.exp ? Math.round(C.exp[0] + (C.exp[1] - C.exp[0]) * T / 9) : 0;
      const kAt = () => Math.max(C.k[1], Math.min(1, k0 + (Math.random() - .5) * .06));

      function makeQ() {
        if (C.pair && Math.random() < C.pair) {
          const e = IQ.pick(C.emo);
          const cands = IQ.shuffle(CONF[e].filter(x => C.emo.includes(x) && x !== e).concat(IQ.shuffle(C.emo.filter(x => x !== e && !CONF[e].includes(x)))));
          const others = [...new Set(cands)].slice(0, 2);
          const items = IQ.shuffle([e, e].concat(others)).map(x => ({ e: x, k: Math.min(1, kAt() + .08), look: randLook() }));
          return { kind: 'pair', e, items };
        }
        const e = IQ.pick(C.emo);
        const conf = CONF[e].filter(x => C.emo.includes(x));
        const opts = [e];
        if (L >= 2) for (const x of IQ.shuffle(conf.slice())) if (opts.length < Math.min(C.opts, 1 + (L >= 4 ? 3 : 2))) opts.push(x);
        for (const x of IQ.shuffle(C.emo.slice())) if (opts.length < C.opts && !opts.includes(x)) opts.push(x);
        return { kind: 'one', e, k: e === 'ne' ? 0 : kAt(), look: randLook(), opts: IQ.shuffle(opts) };
      }
      root._q = makeQ;

      let qi = 0, good = 0, cur = null, answered = false, sel = [];
      const head = h('p', { class: 'note', style: { margin: 0, textAlign: 'center' } });
      const stage = h('div', { class: 'em-wrap' });
      const ex = h('div', { class: 'em-ex', 'aria-live': 'polite' });
      const nextB = h('button', { class: 'btn', onclick: next, style: { display: 'none' } }, 'Toliau');
      root.append(h('div', { class: 'em-wrap' }, head, stage, ex, nextB));
      const st = () => api.status(`Klausimas ${Math.min(qi + 1, N)}/${N} · Teisingai: ${good} · Tikslas: ${C.need}/${N} · Stiprumas ~${Math.round(k0 * 100)} %` + (exp ? ` · ${exp} ms` : ''));

      function ask() {
        cur = makeQ(); answered = false; sel = []; stage.innerHTML = ''; ex.textContent = ''; nextB.style.display = 'none';
        if (cur.kind === 'pair') {
          head.textContent = `Klausimas ${qi + 1}/${N}. Kurie DU veidai rodo tą pačią emociją? Pažymėk du.`;
          const g = h('div', { class: 'em-pairs' });
          cur.items.forEach((it, i) => {
            const b = h('button', { class: 'em-pf', html: face(params(it.e, it.k), it.look), 'aria-label': 'Veidas ' + (i + 1), onclick: () => pickPair(i) });
            b.prepend(h('b', null, String(i + 1))); g.append(b);
          });
          stage.append(g);
        } else {
          head.textContent = `Klausimas ${qi + 1}/${N}. Kokią emociją rodo veidas?`;
          const box = h('div', { class: 'em-face' });
          const svg = face(params(cur.e, cur.k), cur.look);
          cur.svg = svg; cur.box = box;
          const opts = h('div', { class: 'em-opts' });
          cur.opts.forEach((e, i) => opts.append(h('button', { class: 'em-o', onclick: () => answer(i) }, h('i', null, String(i + 1)), EMO[e].n)));
          stage.append(box, opts);
          if (exp) {
            box.innerHTML = '<span class="em-fix">+</span>';
            opts.style.visibility = 'hidden';
            api.after(700, () => { if (cur.box !== box) return; box.innerHTML = svg; api.after(exp, () => { if (cur.box !== box) return; box.append(h('div', { class: 'em-mask' })); opts.style.visibility = ''; }); });
          } else box.innerHTML = svg;
        }
        st();
      }
      function finishQ(ok, text) {
        answered = true; if (ok) good++;
        ex.innerHTML = ''; ex.append(ok ? h('b', { class: 'g' }, 'Teisingai! ') : h('b', { class: 'r' }, 'Neteisingai. '), text);
        qi++; st();
        nextB.textContent = qi >= N ? 'Baigti' : 'Toliau'; nextB.style.display = ''; nextB.focus();
      }
      function answer(i) {
        if (answered || api.ended || cur.kind !== 'one') return;
        const btns = stage.querySelectorAll('.em-o');
        if (cur.box.querySelector('.em-fix') || btns[0].parentNode.style.visibility === 'hidden') return;
        const right = cur.opts.indexOf(cur.e), ok = i === right;
        btns[right].classList.add('ok'); if (!ok) btns[i].classList.add('bad');
        cur.box.innerHTML = cur.svg;
        finishQ(ok, `${EMO[cur.e].n}: ${EMO[cur.e].cue}` + (cur.e !== 'ne' ? ` (stiprumas ${Math.round(cur.k * 100)} %)` : ''));
      }
      function pickPair(i) {
        if (answered || api.ended) return;
        const btns = stage.querySelectorAll('.em-pf');
        if (sel.includes(i)) { sel = sel.filter(x => x !== i); btns[i].classList.remove('sel'); return; }
        sel.push(i); btns[i].classList.add('sel');
        if (sel.length < 2) return;
        const ok = sel.every(j => cur.items[j].e === cur.e);
        cur.items.forEach((it, j) => {
          btns[j].classList.remove('sel');
          if (it.e === cur.e) btns[j].classList.add('ok'); else if (sel.includes(j)) btns[j].classList.add('bad');
          btns[j].append(h('span', null, EMO[it.e].n));
        });
        finishQ(ok, `Tą pačią emociją rodo du veidai – ${EMO[cur.e].n.toLowerCase()}: ${EMO[cur.e].cue}`);
      }
      function next() {
        if (!answered || api.ended) return;
        if (qi >= N) { const t = `Teisingai ${good} iš ${N} (reikėjo ${C.need}).`; return good >= C.need ? api.win(t, good) : api.lose(t, good); }
        ask();
      }
      api.key(e => {
        if (api.ended) return;
        if (answered) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } return; }
        const k = +e.key;
        if (cur.kind === 'one' && k >= 1 && k <= cur.opts.length) answer(k - 1);
        if (cur.kind === 'pair' && k >= 1 && k <= cur.items.length) pickPair(k - 1);
      });
      ask();
    }
  });
})();
