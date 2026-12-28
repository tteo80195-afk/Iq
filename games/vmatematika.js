/* Matematikos nuotykis — mokyklinė matematika pagal amžių (priešmokyklinis – 4 klasė). */
(function () {
  const R = (a, b, r) => a + Math.floor((r || Math.random)() * (b - a + 1));
  // Skaitvardžio ir daiktavardžio derinimas: 1, 21… — vienaskaita; 2–9, 22… — daugiskaita; 10–20, 30… — kilmininkas
  const W = {
    obuolys: ['obuolys', 'obuoliai', 'obuolį', 'obuolius', 'obuolių'],
    saldainis: ['saldainis', 'saldainiai', 'saldainį', 'saldainius', 'saldainių'],
    pieštukas: ['pieštukas', 'pieštukai', 'pieštuką', 'pieštukus', 'pieštukų'],
    puslapis: ['puslapis', 'puslapiai', 'puslapį', 'puslapius', 'puslapių'],
    mergaitė: ['mergaitė', 'mergaitės', 'mergaitę', 'mergaites', 'mergaičių'],
    berniukas: ['berniukas', 'berniukai', 'berniuką', 'berniukus', 'berniukų'],
    lipdukas: ['lipdukas', 'lipdukai', 'lipduką', 'lipdukus', 'lipdukų'],
    riešutas: ['riešutas', 'riešutai', 'riešutą', 'riešutus', 'riešutų'],
    euras: ['euras', 'eurai', 'eurą', 'eurus', 'eurų'],
    keleivis: ['keleivis', 'keleiviai', 'keleivį', 'keleivius', 'keleivių'],
    kriaušė: ['kriaušė', 'kriaušės', 'kriaušę', 'kriaušes', 'kriaušių'],
    vaikas: ['vaikas', 'vaikai', 'vaiką', 'vaikus', 'vaikų'],
    sąsiuvinis: ['sąsiuvinis', 'sąsiuviniai', 'sąsiuvinį', 'sąsiuvinius', 'sąsiuvinių']
  };
  const form = (n, w, acc) => { const f = W[w], t = n % 100; if (n % 10 === 0 || (t >= 11 && t <= 19)) return f[4]; return n % 10 === 1 ? f[acc ? 2 : 0] : f[acc ? 3 : 1]; };
  const nom = (n, w) => n + ' ' + form(n, w, false), acc = (n, w) => n + ' ' + form(n, w, true);
  const NAMES = ['Tomas', 'Ona', 'Jonas', 'Eglė', 'Lukas', 'Gabija', 'Matas', 'Austėja', 'Rokas', 'Kotryna'];
  const FEM = new Set(['Ona', 'Eglė', 'Gabija', 'Austėja', 'Kotryna']);
  const FR = { 2: '½', 3: '⅓', 4: '¼', 5: '⅕', 10: '⅒' };

  /* ---------- klausimų generatoriai ----------
     Klausimas: {p: užduoties tekstas, e: išraiška ('?' — atsakymo vieta), a: atsakymas, f: tikrinimo formulė,
                 k: 'num' | 'cmp' | 'ch' (pasirinkimas), pic/n1/n2 — paveikslėliams} */
  function q5(T, r) { // priešmokyklinis: skaičiavimas, palyginimas, +1/−1
    const max = T < 5 ? 5 : T < 8 ? 8 : 10, pic = R(0, 3, r);
    const kind = ['count', 'cmp', 'plus', 'minus'][R(0, 3, r)];
    const PN = ['obuolių', 'žvaigždžių', 'žuvų', 'balionų'];
    if (kind === 'cmp') {
      let a = R(1, max, r), b; do b = R(1, max, r); while (b === a || Math.abs(a - b) > (T < 5 ? 4 : 3) || (T < 5 && Math.abs(a - b) < 2));
      const more = T < 5 || r() < 0.5;
      return { k: 'cmp', p: `Kur ${more ? 'daugiau' : 'mažiau'} ${PN[pic]}?`, pic, n1: a, n2: b, a: (more ? a > b : a < b) ? 0 : 1, f: `${more ? 'a>b' : 'a<b'}` };
    }
    if (kind === 'count') { const a = R(T < 5 ? 2 : 4, max, r); return { k: 'ch', p: `Kiek ${PN[pic]}?`, pic, n1: a, e: '?', a, f: String(a) }; }
    if (kind === 'plus') { const a = R(1, max - 1, r); return { k: 'ch', p: 'Pridėk dar vieną. Kiek bus?', pic, n1: a, plus: 1, e: `${a} + 1 = ?`, a: a + 1, f: `${a}+1` }; }
    const a = R(2, max, r); return { k: 'ch', p: 'Vieną paėmė. Kiek liko?', pic, n1: a, minus: 1, e: `${a} − 1 = ?`, a: a - 1, f: `${a}-1` };
  }
  function q6(T, r) { // sudėtis ir atimtis iki 10
    const max = T < 4 ? 5 : 10, dots = T < 7;
    if (r() < 0.5) { const a = R(1, max - 1, r), b = R(1, max - a, r); return { k: 'num', p: 'Sudėk', e: `${a} + ${b} = ?`, a: a + b, f: `${a}+${b}`, dots: dots && [a, b, '+'] }; }
    const a = R(2, max, r), b = R(1, a - 1, r); return { k: 'num', p: 'Atimk', e: `${a} − ${b} = ?`, a: a - b, f: `${a}-${b}`, dots: dots && [a, b, '−'] };
  }
  function q7(T, r) { // 1 klasė: iki 20, trūkstamas skaičius
    const cross = T >= 5, t = R(0, 2, r);
    let a, b;
    if (r() < 0.5) { // sudėtis
      if (cross) { a = R(3, 9, r); b = R(11 - a, 9, r); } else if (r() < 0.5) { a = R(1, 9, r); b = R(1, 10 - a, r); } else { a = R(11, 18, r); b = R(1, 19 - a, r); }
      const c = a + b;
      if (t === 0) return { k: 'num', p: 'Sudėk', e: `${a} + ${b} = ?`, a: c, f: `${a}+${b}` };
      if (t === 1) return { k: 'num', p: 'Kokio skaičiaus trūksta?', e: `? + ${b} = ${c}`, a, f: `${c}-${b}`, eq: `x+${b}===${c}` };
      return { k: 'num', p: 'Kokio skaičiaus trūksta?', e: `${a} + ? = ${c}`, a: b, f: `${c}-${a}`, eq: `${a}+x===${c}` };
    }
    // atimtis: c = a − b
    if (cross) { b = R(3, 9, r); a = R(11, b + 9, r); } else if (r() < 0.5) { a = R(2, 10, r); b = R(1, a - 1, r); } else { a = R(12, 19, r); b = R(1, a - 11, r); }
    const c = a - b;
    if (t === 0) return { k: 'num', p: 'Atimk', e: `${a} − ${b} = ?`, a: c, f: `${a}-${b}` };
    if (t === 1) return { k: 'num', p: 'Kokio skaičiaus trūksta?', e: `${a} − ? = ${c}`, a: b, f: `${a}-${c}`, eq: `${a}-x===${c}` };
    return { k: 'num', p: 'Kokio skaičiaus trūksta?', e: `? − ${b} = ${c}`, a, f: `${c}+${b}`, eq: `x-${b}===${c}` };
  }
  function pickName(r, not) { let n; do n = NAMES[R(0, NAMES.length - 1, r)]; while (n === not); return n; }
  function q8(T, r) { // 2 klasė: iki 100, tekstiniai uždaviniai
    const carry = T >= 5;
    const pair = (sum) => { // dviženkliai be/su perėjimu per dešimtį
      for (;;) {
        const a = R(11, 89, r), b = R(r() < 0.35 ? 2 : 11, 89, r);
        if (sum) { if (a + b > 100) continue; if (carry !== ((a % 10) + (b % 10) >= 10)) continue; return [a, b]; }
        if (b >= a) continue; if (carry !== ((a % 10) < (b % 10))) continue; return [a, b];
      }
    };
    const w = r() < 0.35 ? R(0, 4, r) : -1;
    if (w === 0) { const [a, b] = pair(true), n = pickName(r), it = ['obuolys', 'lipdukas', 'riešutas'][R(0, 2, r)]; return { k: 'num', p: `${n} turėjo ${acc(a, it)}. Draugas ${FEM.has(n) ? 'jai' : 'jam'} davė dar ${b}. Kiek ${W[it][4]} dabar turi ${n}?`, e: '?', a: a + b, f: `${a}+${b}`, word: 1 }; }
    if (w === 1) { const [a, b] = pair(false), n = pickName(r), it = ['obuolys', 'kriaušė', 'riešutas'][R(0, 2, r)]; return { k: 'num', p: `Krepšelyje buvo ${nom(a, it)}. ${n} paėmė ${b}. Kiek ${W[it][4]} liko krepšelyje?`, e: '?', a: a - b, f: `${a}-${b}`, word: 1 }; }
    if (w === 2) { let a, b; do { a = R(8, 16, r); b = R(8, 16, r); } while (carry !== ((a % 10) + (b % 10) >= 10)); return { k: 'num', p: `Klasėje yra ${nom(a, 'mergaitė')} ir ${nom(b, 'berniukas')}. Kiek iš viso vaikų yra klasėje?`, e: '?', a: a + b, f: `${a}+${b}`, word: 1 }; }
    if (w === 3) { const [a, b] = pair(false), n = pickName(r); return { k: 'num', p: `Knygoje yra ${nom(a, 'puslapis')}. ${n} jau perskaitė ${acc(b, 'puslapis')}. Kiek puslapių liko perskaityti?`, e: '?', a: a - b, f: `${a}-${b}`, word: 1 }; }
    if (w === 4) { const [a, b] = pair(false), n1 = pickName(r), n2 = pickName(r, n1); return { k: 'num', p: `${n1} turi ${acc(a, 'saldainis')}, o ${n2} — ${b}. Kiek saldainių daugiau turi ${n1}?`, e: '?', a: a - b, f: `${a}-${b}`, word: 1 }; }
    if (T >= 7 && r() < 0.3) { const [a, b] = pair(true); return { k: 'num', p: 'Kokio skaičiaus trūksta?', e: `? + ${b} = ${a + b}`, a, f: `${a + b}-${b}`, eq: `x+${b}===${a + b}` }; }
    if (r() < 0.5) { const [a, b] = pair(true); return { k: 'num', p: 'Sudėk', e: `${a} + ${b} = ?`, a: a + b, f: `${a}+${b}` }; }
    const [a, b] = pair(false); return { k: 'num', p: 'Atimk', e: `${a} − ${b} = ?`, a: a - b, f: `${a}-${b}` };
  }
  function q9(T, r) { // 3 klasė: daugybos lentelė ir dalyba
    const tabs = T < 5 ? [2, 3, 4, 5, 10] : [2, 3, 4, 5, 6, 7, 8, 9];
    const a = tabs[R(0, tabs.length - 1, r)], b = R(2, T < 5 ? 10 : 9, r), c = a * b;
    const w = r() < 0.25 ? R(0, 2, r) : -1;
    if (w === 0) return { k: 'num', p: `Vienoje dėžutėje yra ${nom(a, 'pieštukas')}. Kiek pieštukų yra ${b} dėžutėse?`, e: '?', a: c, f: `${a}*${b}`, word: 1 };
    if (w === 1) return { k: 'num', p: `${acc(c, 'saldainis')} po lygiai pasidalijo ${nom(b, 'vaikas')}. Kiek saldainių gavo kiekvienas vaikas?`, e: '?', a, f: `${c}/${b}`, word: 1 };
    if (w === 2) return { k: 'num', p: `Vienas sąsiuvinis kainuoja ${acc(a, 'euras')}. Kiek eurų kainuoja ${nom(b, 'sąsiuvinis')}?`, e: '?', a: c, f: `${a}*${b}`, word: 1 };
    const t = R(0, T >= 7 ? 2 : 1, r);
    if (t === 0) return r() < 0.5 ? { k: 'num', p: 'Padaugink', e: `${a} · ${b} = ?`, a: c, f: `${a}*${b}` } : { k: 'num', p: 'Padaugink', e: `${b} · ${a} = ?`, a: c, f: `${b}*${a}` };
    if (t === 1) return { k: 'num', p: 'Padalyk', e: `${c} : ${a} = ?`, a: b, f: `${c}/${a}` };
    return { k: 'num', p: 'Kokio skaičiaus trūksta?', e: `? · ${a} = ${c}`, a: b, f: `${c}/${a}`, eq: `x*${a}===${c}` };
  }
  function q10(T, r) { // 4 klasė: daugiaženkliai, daugyba ir dalyba iš vienaženklio, trupmenos
    const big = T >= 5, t = R(0, 5, r);
    if (t === 0) { const a = big ? R(1000, 7999, r) : R(100, 699, r), b = big ? R(100, 9999 - a, r) : R(100, 999 - a, r); return { k: 'num', p: 'Sudėk', e: `${a} + ${b} = ?`, a: a + b, f: `${a}+${b}` }; }
    if (t === 1) { const a = big ? R(1200, 9999, r) : R(200, 999, r), b = R(big ? 100 : 20, a - 10, r); return { k: 'num', p: 'Atimk', e: `${a} − ${b} = ?`, a: a - b, f: `${a}-${b}` }; }
    if (t === 2) { const a = big ? R(102, 999, r) : R(12, 99, r), b = R(2, 9, r); return { k: 'num', p: 'Padaugink', e: `${a} · ${b} = ?`, a: a * b, f: `${a}*${b}` }; }
    if (t === 3) { const b = R(2, 9, r), c = big ? R(21, 199, r) : R(11, 40, r), a = b * c; return { k: 'num', p: 'Padalyk', e: `${a} : ${b} = ?`, a: c, f: `${a}/${b}` }; }
    const dens = big ? [2, 3, 4, 5, 10] : [2, 4];
    const d = dens[R(0, dens.length - 1, r)], m = R(2, big ? 30 : 12, r), n = d * m;
    if (t === 4) return { k: 'num', p: 'Rask skaičiaus dalį', e: `${FR[d]} skaičiaus ${n} = ?`, a: m, f: `${n}/${d}` };
    if (r() < 0.5) { const nm = pickName(r), pages = d * R(10, 40, r); return { k: 'num', p: `Knygoje yra ${nom(pages, 'puslapis')}. ${nm} perskaitė ${FR[d]} knygos. Kiek puslapių perskaitė ${nm}?`, e: '?', a: pages / d, f: `${pages}/${d}`, word: 1 }; }
    if (r() < 0.5) { const a = R(120, 950, r), b = R(25, a - 20, r); return { k: 'num', p: `Parduotuvėje buvo ${nom(a, 'obuolys')}. Per dieną pardavė ${b}. Kiek obuolių liko?`, e: '?', a: a - b, f: `${a}-${b}`, word: 1 }; }
    const a = R(18, 60, r), b = R(3, 9, r); return { k: 'num', p: `Viename autobuse telpa ${nom(a, 'keleivis')}. Kiek keleivių telpa ${b} autobusuose?`, e: '?', a: a * b, f: `${a}*${b}`, word: 1 };
  }
  const GEN = [q5, q6, q7, q8, q9, q10];
  const QN = [6, 6, 6, 8, 8, 8], NEED = [4, 4, 5, 6, 6, 6];
  function round(L, T, r) {
    r = r || Math.random;
    const out = [], seen = new Set();
    let guard = 0;
    while (out.length < QN[L] && guard++ < 500) {
      const q = GEN[L](T, r), key = q.p + q.e + (q.n1 || '') + (q.n2 || '');
      if (seen.has(key)) continue;
      if (q.word && out.filter(x => x.word).length >= Math.ceil(QN[L] / 3)) continue;
      seen.add(key); out.push(q);
    }
    for (const q of out) if (q.k === 'ch') { // trys skaičiai pasirinkimui
      const o = new Set([q.a]);
      while (o.size < 3) { const v = q.a + [-2, -1, 1, 2][R(0, 3, r)]; if (v >= 1 && v <= 11) o.add(v); }
      q.opts = [...o].sort((x, y) => x - y);
    }
    return out;
  }

  const O = '#3d2b1f';
  const starPts = (cx, cy, Ra, ri) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5, q = i % 2 ? ri : Ra; return (cx + q * Math.sin(a)).toFixed(1) + ',' + (cy - q * Math.cos(a)).toFixed(1); }).join(' ');
  const PICS = [
    `<path d="M50 30C30 17 11 32 16 56C20 80 38 91 50 84C62 91 80 80 84 56C89 32 70 17 50 30Z" fill="#e53935" stroke="${O}" stroke-width="3"/><path d="M50 30Q50 18 57 9" stroke="${O}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M55 21Q67 7 80 14Q69 27 55 21Z" fill="#43a047" stroke="${O}" stroke-width="2.5"/><ellipse cx="33" cy="47" rx="6" ry="10" fill="#fff" opacity=".45"/>`,
    `<polygon points="${starPts(50, 54, 44, 19)}" fill="#fdd835" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`,
    `<path d="M72 50L93 31L93 69Z" fill="#1e88e5" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M10 50C24 24 60 22 76 50C60 78 24 76 10 50Z" fill="#42a5f5" stroke="${O}" stroke-width="3"/><circle cx="25" cy="46" r="6" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="26" cy="46" r="3" fill="${O}"/>`,
    `<path d="M50 70Q46 82 54 96" stroke="${O}" stroke-width="2.5" fill="none"/><path d="M50 8C30 8 20 24 22 40C24 56 40 68 50 70C60 68 76 56 78 40C80 24 70 8 50 8Z" fill="#ab47bc" stroke="${O}" stroke-width="3"/><path d="M45 70L55 70L52 76L48 76Z" fill="#8e24aa" stroke="${O}" stroke-width="2"/><ellipse cx="38" cy="30" rx="6" ry="10" fill="#fff" opacity=".4"/>`];
  const pic = (k, cls) => `<svg viewBox="0 0 100 100" class="${cls || ''}" aria-hidden="true">${PICS[k]}</svg>`;

  IQ.register({
    id: 'vmatematika',
    name: 'Matematikos nuotykis',
    cat: 'vaikai',
    kids: true,
    desc: 'Skaičiuok, lygink, sudėk, atimk, daugink ir dalyk — pagal savo amžių.',
    skill: 'Skaičiavimas',
    rules: `<p>Atsakyk į klausimus. Skaičių surink dideliais mygtukais (arba klaviatūra) ir spausk <b>✓</b>. 5 metų vaikai renkasi vieną iš trijų skaičių arba spaudžia grupę, kurioje daugiau (mažiau) daiktų.</p>
    <p>Užduotyje 6 klausimai (8–10 m. — 8). Užduotis įveikta, kai teisingai atsakoma į daugumą: 5–6 m. — bent 4 iš 6, 7 m. — 5 iš 6, 8–10 m. — 6 iš 8. Laiko ribos nėra.</p>
    <ul><li><b>5 m.:</b> skaičiavimas iki 5–10, kur daugiau / mažiau, vienu daugiau ir vienu mažiau (su paveikslėliais).</li>
    <li><b>6 m.:</b> sudėtis ir atimtis iki 5, vėliau iki 10 (iš pradžių su taškeliais).</li>
    <li><b>7 m. (1 kl.):</b> iki 20, trūkstamas skaičius (? + 3 = 8); vėlesnėse užduotyse — su perėjimu per dešimtį.</li>
    <li><b>8 m. (2 kl.):</b> sudėtis ir atimtis iki 100 (vėliau su perėjimu per dešimtį), trumpi tekstiniai uždaviniai.</li>
    <li><b>9 m. (3 kl.):</b> daugybos lentelė (pradžioje 2, 3, 4, 5, 10) ir dalyba, uždaviniai.</li>
    <li><b>10 m. (4 kl.):</b> daugiaženklių sudėtis ir atimtis, daugyba ir dalyba iš vienaženklio, skaičiaus dalis (½, ¼, vėliau ⅓, ⅕, ⅒).</li></ul>`,
    brain: {
      r: ['parietal', 'pfc'], a: 'gq',
      about: 'Žaidimas lavina skaičiaus jausmą ir mokyklinius aritmetikos įgūdžius — nuo daiktų skaičiavimo ir palyginimo iki daugybos lentelės bei skaičiaus dalies. Kiekio suvokimas ir skaičiavimas siejami su momenine skiltimi (ypač intraparietaline vagele), o tarpinių rezultatų laikymas galvoje ir tekstinių uždavinių supratimas — su kaktine skiltimi. Užduotys atitinka tai, ko vaikai mokosi priešmokyklinėje grupėje ir 1–4 klasėse, todėl žaidimas tinka kaip trumpas kasdienis pakartojimas. Gerai įtvirtinti pagrindai atlaisvina dėmesį sudėtingesniems uždaviniams ir mažina matematikos baimę.',
      tip: 'Prie tekstinių uždavinių paprašykite vaiko savais žodžiais pasakyti, kas žinoma ir ko klausiama, — dažniausiai klaidos kyla ne iš skaičiavimo, o iš skubėjimo.'
    },
    fmt: v => v + ' teis.',
    icon: '<rect x="5" y="5" width="30" height="30" rx="6"/><path d="M11 14h8M15 10v8M23 14h7M11 26h8M23 23h7M23 29h7"/>',
    _round: round, _form: form,
    start(root, api) {
      const { h } = IQ;
      IQ.css('vmatematika', `
      .vm{display:flex;flex-direction:column;align-items:center;gap:12px;width:min(100%,600px)}
      .vm-dots{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
      .vm-dot{width:18px;height:18px;border-radius:50%;background:var(--card2);border:2px solid var(--line)}
      .vm-dot.cur{border-color:#ff8a00;box-shadow:0 0 0 3px color-mix(in srgb,#ff8a00 30%,transparent)}
      .vm-dot.ok{background:var(--good);border-color:var(--good)}
      .vm-dot.no{background:var(--bad);border-color:var(--bad)}
      .vm-p{font-size:clamp(19px,4.8vw,25px);font-weight:700;text-align:center;margin:0;max-width:34em;line-height:1.35}
      .vm-e{font-size:clamp(34px,9vw,56px);font-weight:800;display:flex;align-items:center;gap:.25em;flex-wrap:wrap;justify-content:center;font-variant-numeric:tabular-nums}
      .vm-e .bx{min-width:1.6em;height:1.25em;line-height:1;padding:0 .15em;border:4px dashed #ff8a00;border-radius:14px;display:inline-grid;place-items:center;color:var(--p2l)}
      .vm-e .bx.ok{border-style:solid;border-color:var(--good);color:var(--good)}
      .vm-e .bx.no{border-style:solid;border-color:var(--bad);color:var(--bad)}
      .vm-pics{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;max-width:520px}
      .vm-pics svg{width:min(13vw,56px);height:min(13vw,56px)}
      .vm-pics svg.off{opacity:.3}
      .vm-pics .plus{outline:4px dashed #ff8a00;border-radius:14px}
      .vm-pics .x{position:relative;display:inline-block;line-height:0}
      .vm-pics .x::after{content:'';position:absolute;inset:0;background:linear-gradient(45deg,transparent 45%,var(--bad) 45%,var(--bad) 55%,transparent 55%)}
      .vm-row{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}
      .vm-grp{min-width:min(42vw,240px);min-height:120px;border-radius:22px;border:4px solid var(--line);background:var(--card);padding:10px;box-shadow:0 5px 0 var(--line);touch-action:manipulation}
      .vm-grp .vm-pics svg{width:min(9vw,40px);height:min(9vw,40px)}
      .vm-ch{width:88px;height:88px;border-radius:24px;border:4px solid var(--line);background:var(--card);font-size:44px;font-weight:800;color:var(--ink);box-shadow:0 5px 0 var(--line);touch-action:manipulation}
      .vm-ch:nth-child(1){border-color:#ff8a00}.vm-ch:nth-child(2){border-color:#1e88e5}.vm-ch:nth-child(3){border-color:#43a047}
      .vm-ok{background:color-mix(in srgb,var(--good) 28%,var(--card))!important;border-color:var(--good)!important}
      .vm-no{background:color-mix(in srgb,var(--bad) 22%,var(--card))!important;border-color:var(--bad)!important}
      .vm-pad{display:grid;grid-template-columns:repeat(3,min(26vw,84px));gap:10px}
      .vm-pad button{height:66px;border-radius:20px;border:3px solid var(--line);background:var(--card);font-size:32px;font-weight:800;color:var(--ink);box-shadow:0 4px 0 var(--line);touch-action:manipulation;padding:0}
      .vm-pad button:active,.vm-ch:active,.vm-grp:active{transform:translateY(3px);box-shadow:0 1px 0 var(--line)}
      .vm-pad .go{background:#ff8a00;border-color:#ff8a00;color:#1f1300}
      .vm-fb{min-height:1.6em;font-size:clamp(20px,5vw,26px);font-weight:800;text-align:center}
      .vm-fb.g{color:var(--good)} .vm-fb.r{color:var(--bad)}
      .vm-dd{display:flex;gap:16px;align-items:center;flex-wrap:wrap;justify-content:center;font-size:32px;font-weight:800}
      .vm-dd span{display:flex;flex-wrap:wrap;gap:5px;max-width:150px;justify-content:center}
      .vm-dd i{width:24px;height:24px;border-radius:50%;display:block}
      .vm-dd i.o{opacity:.25;outline:3px solid var(--bad);outline-offset:-3px}`);
      const L = api.level, T = api.task, Q = QN[L], need = NEED[L];
      const qs = round(L, T);
      let qi = 0, right = 0, typed = '', locked = false;
      const auto = L <= 2;
      const dots = h('div', { class: 'vm-dots' }, qs.map(() => h('span', { class: 'vm-dot' })));
      const box = h('div', { class: 'vm' });
      root.append(h('div', { class: 'vm' }, dots, box));
      const ok = () => IQ.pick(['Šaunuolis!', 'Puiku!', 'Teisingai!', 'Labai gerai!', 'Nuostabu!']);
      let fb, ansBox, cur;
      const stat = () => api.status(`Klausimas ${Math.min(qi + 1, Q)} iš ${Q} · Teisingai: ${right}`);
      function picsRow(n, k, extra) {
        const row = h('div', { class: 'vm-pics' });
        let s = '';
        for (let i = 0; i < n; i++) s += (extra === 'minus' && i === n - 1) ? `<span class="x">${pic(k, 'off')}</span>` : pic(k);
        if (extra === 'plus') s += pic(k, 'plus');
        row.innerHTML = s; return row;
      }
      function exprEl(e) {
        const el = h('div', { class: 'vm-e', 'aria-live': 'polite' });
        e.split(' ').forEach(tk => { if (tk === '?') { ansBox = h('span', { class: 'bx' }, ' '); el.append(ansBox); } else el.append(h('span', null, tk)); });
        return el;
      }
      function show() {
        cur = qs[qi]; typed = ''; locked = false; ansBox = null;
        [...dots.children].forEach((d, i) => d.classList.toggle('cur', i === qi));
        box.innerHTML = '';
        box.append(h('p', { class: 'vm-p' }, cur.p));
        if (cur.k === 'cmp') {
          const g = (n, i) => { const b = h('button', { class: 'vm-grp', 'aria-label': 'Grupė ' + (i + 1), onclick: () => answer(i, b) }); b.append(picsRow(n, cur.pic)); return b; };
          box.append(h('div', { class: 'vm-row' }, g(cur.n1, 0), g(cur.n2, 1)));
        } else if (cur.k === 'ch') {
          box.append(picsRow(cur.n1, cur.pic, cur.plus ? 'plus' : cur.minus ? 'minus' : null));
          if (cur.e !== '?') box.append(exprEl(cur.e));
          box.append(h('div', { class: 'vm-row' }, cur.opts.map(v => { const b = h('button', { class: 'vm-ch', onclick: () => answer(v, b) }, String(v)); return b; })));
        } else {
          if (cur.dots) {
            const [a, b, op] = cur.dots, C1 = '#ff8a00', C2 = '#1e88e5';
            const grp = (n, c, off) => h('span', null, [...Array(n)].map((_, i) => h('i', { class: off && i >= n - off ? 'o' : '', style: { background: c } })));
            box.append(op === '+' ? h('div', { class: 'vm-dd' }, grp(a, C1), '+', grp(b, C2)) : h('div', { class: 'vm-dd' }, grp(a, C1, b)));
          }
          box.append(exprEl(cur.e));
          const pad = h('div', { class: 'vm-pad' });
          [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].forEach(v => pad.append(h('button', { class: v === '✓' ? 'go' : '', 'aria-label': v === '⌫' ? 'Ištrinti' : v === '✓' ? 'Tikrinti' : String(v), onclick: () => press(v) }, String(v))));
          fb = h('div', { class: 'vm-fb', role: 'status' }, ' ');
          box.append(fb, pad);
        }
        if (cur.k !== 'num') { fb = h('div', { class: 'vm-fb', role: 'status' }, ' '); box.append(fb); }
        stat();
      }
      function press(v) {
        if (locked || api.ended) return;
        if (v === '⌫') typed = typed.slice(0, -1);
        else if (v === '✓') { if (typed) answer(+typed); return; }
        else if (typed.length < 5) typed = (typed === '0' ? '' : typed) + v;
        ansBox.textContent = typed || ' ';
        if (auto && typed.length >= String(cur.a).length) answer(+typed);
      }
      function answer(v, btn) {
        if (locked || api.ended) return;
        locked = true;
        const good = v === cur.a;
        if (good) right++;
        dots.children[qi].classList.add(good ? 'ok' : 'no');
        if (ansBox) { ansBox.textContent = cur.a; ansBox.classList.add(good ? 'ok' : 'no'); }
        if (btn) btn.classList.add(good ? 'vm-ok' : 'vm-no');
        if (!good && cur.k === 'cmp') box.querySelectorAll('.vm-grp')[cur.a].classList.add('vm-ok');
        if (!good && cur.k === 'ch') box.querySelectorAll('.vm-ch').forEach(b => { if (+b.textContent === cur.a) b.classList.add('vm-ok'); });
        fb.className = 'vm-fb ' + (good ? 'g' : 'r');
        fb.textContent = good ? ok() : (cur.k === 'cmp' ? 'Beveik! Pažiūrėk dar kartą.' : `Beveik! Teisingai: ${cur.a}`);
        qi++; stat();
        api.after(good ? 900 : 2000, () => {
          if (qi < Q) return show();
          [...dots.children].forEach(d => d.classList.remove('cur'));
          if (right >= need) api.win(`Teisingai ${right} iš ${Q}. ${right === Q ? 'Viskas teisingai — puiku!' : 'Gerai pasistengei!'}`, right);
          else api.lose(`Teisingai ${right} iš ${Q}, reikėjo bent ${need}. Pabandyk dar kartą — tau pavyks!`, right);
        });
      }
      api.key(e => {
        if (e.target.closest && e.target.closest('input,select,textarea')) return;
        if (!cur || locked) return;
        if (cur.k === 'num') {
          if (/^[0-9]$/.test(e.key)) { e.preventDefault(); press(+e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); press('⌫'); }
          else if (e.key === 'Enter') { e.preventDefault(); press('✓'); }
        } else if (cur.k === 'ch' && /^[0-9]$/.test(e.key) && cur.opts.includes(+e.key)) {
          const b = [...box.querySelectorAll('.vm-ch')].find(x => +x.textContent === +e.key); answer(+e.key, b);
        } else if (cur.k === 'cmp' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          const i = e.key === 'ArrowLeft' ? 0 : 1; answer(i, box.querySelectorAll('.vm-grp')[i]);
        }
      });
      show();
    }
  });
})();
