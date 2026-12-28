/* Kuris kitoks? — vaikų „kas netinka“ su pieštais paveikslėliais.
   Kiekvienas klausimas tikrinamas: lygiai vienas paveikslėlis išsiskiria pagal kurią nors savybę (kategorija, spalva, dydis,
   kiekis, forma, skaičiaus savybės) arba pažeidžia formos ir spalvos porų taisyklę. */
(function () {
  const O = '#3d2b1f', SW = 'stroke="' + O + '" stroke-width="3" stroke-linejoin="round"';
  const COL = { r: ['#e53935', 'raudonos'], b: ['#1e88e5', 'mėlynos'], g: ['#43a047', 'žalios'], y: ['#fdd835', 'geltonos'], p: ['#8e24aa', 'violetinės'] };
  const CK = Object.keys(COL);
  const starPts = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5, q = i % 2 ? r : R; return (cx + q * Math.sin(a)).toFixed(1) + ',' + (cy - q * Math.cos(a)).toFixed(1); }).join(' ');
  // Kategorijų paveikslėliai: [pavadinimas, kategorija, pagrindinė spalva, SVG]
  const K = {
    obuolys: ['obuolys', 'f', 'r', `<path d="M50 30C30 17 11 32 16 56C20 80 38 91 50 84C62 91 80 80 84 56C89 32 70 17 50 30Z" fill="#e53935" ${SW}/><path d="M50 30Q50 18 57 9" stroke="${O}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M55 21Q67 7 80 14Q69 27 55 21Z" fill="#43a047" ${SW}/>`],
    kriause: ['kriaušė', 'f', 'g', `<path d="M50 16C38 16 35 30 37 38C20 48 14 66 22 80C30 94 70 94 78 80C86 66 80 48 63 38C65 30 62 16 50 16Z" fill="#9ccc65" ${SW}/><path d="M50 16Q50 8 55 3" stroke="${O}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M53 12Q64 2 76 8Q65 18 53 12Z" fill="#43a047" ${SW}/>`],
    bananas: ['bananas', 'f', 'y', `<path d="M16 26C14 64 50 90 88 68L84 58C54 72 30 56 28 24Z" fill="#fdd835" ${SW}/><path d="M16 26L22 18L28 24Z" fill="#6d4c41" ${SW}/>`],
    vysnios: ['vyšnios', 'f', 'r', `<path d="M34 64Q40 30 58 14M66 62Q64 34 58 14" stroke="#6d4c41" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M58 14Q74 8 82 20Q68 26 58 14Z" fill="#43a047" ${SW}/><circle cx="32" cy="72" r="15" fill="#c62828" ${SW}/><circle cx="68" cy="70" r="15" fill="#e53935" ${SW}/>`],
    braske: ['braškė', 'f', 'r', `<path d="M50 92C22 72 14 46 24 34C34 24 66 24 76 34C86 46 78 72 50 92Z" fill="#e53935" ${SW}/><path d="M28 30L38 18L46 28L50 14L56 28L64 18L72 30Z" fill="#43a047" ${SW}/>` + [[36, 46], [52, 44], [66, 48], [42, 60], [58, 62], [50, 76]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="3" fill="#ffee58"/>`).join('')],
    vynuoges: ['vynuogės', 'f', 'p', [[38, 30], [62, 30], [50, 46], [26, 46], [74, 46], [38, 62], [62, 62], [50, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y + 6}" r="12" fill="#8e24aa" ${SW}/>`).join('') + `<path d="M50 22V8" stroke="#6d4c41" stroke-width="4" stroke-linecap="round"/>`],
    citrina: ['citrina', 'f', 'y', `<path d="M8 52L14 50C18 34 34 26 52 26C70 26 84 36 86 50L92 52L86 56C82 68 68 78 50 78C32 78 18 68 14 56Z" fill="#ffee58" ${SW}/><path d="M30 44Q38 38 46 38" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>`],
    auto: ['automobilis', 'v', 'b', `<path d="M8 66V52L20 48L32 32H66L80 48L92 52V66Z" fill="#1e88e5" ${SW}/><path d="M36 36H50V48H26ZM56 36H64L74 48H56Z" fill="#bbdefb" ${SW}/><circle cx="28" cy="68" r="10" fill="#37474f" ${SW}/><circle cx="72" cy="68" r="10" fill="#37474f" ${SW}/>`],
    autobusas: ['autobusas', 'v', 'y', `<rect x="6" y="24" width="88" height="46" rx="8" fill="#fbc02d" ${SW}/><path d="M14 32H30V46H14ZM36 32H52V46H36ZM58 32H74V46H58ZM80 32H88V58H80Z" fill="#bbdefb" ${SW}/><circle cx="26" cy="72" r="9" fill="#37474f" ${SW}/><circle cx="72" cy="72" r="9" fill="#37474f" ${SW}/>`],
    traukinys: ['traukinys', 'v', 'g', `<path d="M8 70V40H44V24H66V70Z" fill="#43a047" ${SW}/><path d="M50 30H60V44H50Z" fill="#bbdefb" ${SW}/><path d="M66 46H90V70H66Z" fill="#e53935" ${SW}/><path d="M18 40V24H30V40" fill="#37474f" ${SW}/><circle cx="22" cy="74" r="9" fill="#37474f" ${SW}/><circle cx="48" cy="74" r="9" fill="#37474f" ${SW}/><circle cx="78" cy="74" r="8" fill="#37474f" ${SW}/>`],
    lektuvas: ['lėktuvas', 'v', 'b', `<path d="M6 52C6 43 14 39 24 39H72L84 18H94L90 42C93 48 91 61 80 61H22C12 61 6 58 6 52Z" fill="#90caf9" ${SW}/><path d="M36 53H62L42 86H30Z" fill="#1e88e5" ${SW}/><path d="M40 45H56L46 28H36Z" fill="#1e88e5" ${SW}/><path d="M6 50H16" stroke="${O}" stroke-width="3"/>` + [30, 42, 54, 66].map(x => `<circle cx="${x}" cy="48" r="3.2" fill="#fff" stroke="${O}" stroke-width="1.5"/>`).join('')],
    laivas: ['laivas', 'v', 'r', `<path d="M10 64H90L78 82H22Z" fill="#8d6e63" ${SW}/><path d="M50 64V10" stroke="${O}" stroke-width="4"/><path d="M53 12L84 56H53Z" fill="#fff" ${SW}/><path d="M47 18L22 56H47Z" fill="#e53935" ${SW}/>`],
    kate: ['katė', 'a', 'o', `<path d="M20 42L18 12L42 30ZM80 42L82 12L58 30Z" fill="#fb8c00" ${SW}/><circle cx="50" cy="56" r="34" fill="#fb8c00" ${SW}/><circle cx="38" cy="50" r="5" fill="${O}"/><circle cx="62" cy="50" r="5" fill="${O}"/><path d="M46 62H54L50 67Z" fill="#ec407a" ${SW}/><path d="M50 67Q44 74 38 70M50 67Q56 74 62 70M14 58H32M14 66H32M68 58H86M68 66H86" stroke="${O}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`],
    suo: ['šuo', 'a', 'w', `<circle cx="50" cy="54" r="32" fill="#a1887f" ${SW}/><path d="M24 28C10 30 8 56 18 66C26 62 28 44 30 34ZM76 28C90 30 92 56 82 66C74 62 72 44 70 34Z" fill="#6d4c41" ${SW}/><circle cx="39" cy="48" r="5" fill="${O}"/><circle cx="61" cy="48" r="5" fill="${O}"/><ellipse cx="50" cy="62" rx="8" ry="6" fill="${O}"/><path d="M44 72Q50 78 56 72L54 84Q50 88 46 84Z" fill="#ec407a" ${SW}/>`],
    zuvis: ['žuvis', 'a', 'b', `<path d="M72 50L93 31L93 69Z" fill="#1e88e5" ${SW}/><path d="M10 50C24 24 60 22 76 50C60 78 24 76 10 50Z" fill="#42a5f5" ${SW}/><circle cx="25" cy="46" r="6" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="26" cy="46" r="3" fill="${O}"/>`],
    antis: ['antis', 'a', 'y', `<path d="M14 58C14 44 30 44 46 48C50 40 52 30 62 24C74 18 86 28 84 40C82 48 76 50 70 52C80 60 78 84 50 86C26 86 14 74 14 58Z" fill="#fdd835" ${SW}/><path d="M82 34L96 38L82 44Z" fill="#fb8c00" ${SW}/><circle cx="72" cy="34" r="4" fill="${O}"/><path d="M30 62Q44 72 56 60" stroke="${O}" stroke-width="2.5" fill="none"/>`],
    pele: ['pelė', 'a', 'e', `<path d="M14 66C4 70 4 84 16 86" fill="none" stroke="#ec7fa6" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="44" cy="62" rx="30" ry="20" fill="#9ea7b3" ${SW}/><circle cx="62" cy="36" r="11" fill="#f7a8c4" ${SW}/><path d="M56 46C68 36 88 50 90 60C82 66 62 70 56 62Z" fill="#9ea7b3" ${SW}/><circle cx="90" cy="60" r="4" fill="#ec4f86"/><circle cx="74" cy="52" r="3.6" fill="${O}"/>`],
    kepure: ['kepurė', 'c', 'r', `<path d="M18 72C18 40 32 26 50 26C68 26 82 40 82 72Z" fill="#e53935" ${SW}/><rect x="12" y="66" width="76" height="16" rx="6" fill="#fff" ${SW}/><circle cx="50" cy="20" r="10" fill="#fff" ${SW}/>`],
    batas: ['batas', 'c', 'w', `<path d="M28 12H54V56L82 64C92 67 92 82 84 82H22Z" fill="#8d6e63" ${SW}/><path d="M20 82H88V90H20Z" fill="#4e342e" ${SW}/><path d="M28 24H54" stroke="${O}" stroke-width="3"/>`],
    marskineliai: ['marškinėliai', 'c', 'g', `<path d="M36 14L14 26L6 46L22 52L26 44V88H74V44L78 52L94 46L86 26L64 14C60 22 40 22 36 14Z" fill="#43a047" ${SW}/>`],
    kojine: ['kojinė', 'c', 'b', `<path d="M34 8H66V58L80 68C92 78 84 96 70 92L34 72Z" fill="#1e88e5" ${SW}/><path d="M34 8H66V20H34Z" fill="#fff" ${SW}/><path d="M34 40H66" stroke="#fff" stroke-width="5"/>`]
  };
  const CATS = { f: ['vaisiai', ['obuolys', 'kriause', 'bananas', 'vysnios', 'braske', 'vynuoges', 'citrina']], v: ['transporto priemonės', ['auto', 'autobusas', 'traukinys', 'lektuvas', 'laivas']], a: ['gyvūnai', ['kate', 'suo', 'zuvis', 'antis', 'pele']], c: ['drabužiai', ['kepure', 'batas', 'marskineliai', 'kojine']] };
  // Spalvinami paveikslėliai ir formos
  const SHAPES = {
    apskritimas: ['apskritimas', 'apskritimai', c => `<circle cx="50" cy="50" r="40" fill="${c}" ${SW}/>`],
    kvadratas: ['kvadratas', 'kvadratai', c => `<rect x="12" y="12" width="76" height="76" rx="6" fill="${c}" ${SW}/>`],
    trikampis: ['trikampis', 'trikampiai', c => `<path d="M50 8L94 88H6Z" fill="${c}" ${SW}/>`],
    zvaigzde: ['žvaigždė', 'žvaigždės', c => `<polygon points="${starPts(50, 54, 46, 20)}" fill="${c}" ${SW}/>`],
    sirdis: ['širdelė', 'širdelės', c => `<path d="M50 88C20 66 6 50 8 32C10 16 30 8 50 26C70 8 90 16 92 32C94 50 80 66 50 88Z" fill="${c}" ${SW}/>`],
    balionas: ['balionas', 'balionai', c => `<path d="M50 72Q44 84 54 98" stroke="${O}" stroke-width="2.5" fill="none"/><path d="M50 6C30 6 18 22 20 40C22 58 40 70 50 72C60 70 78 58 80 40C82 22 70 6 50 6Z" fill="${c}" ${SW}/><ellipse cx="38" cy="28" rx="6" ry="10" fill="#fff" opacity=".4"/>`]
  };
  const MASC = ['apskritimas', 'kvadratas', 'trikampis'];
  const DOTPOS = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[30, 22], [70, 22], [30, 50], [70, 50], [30, 78], [70, 78]], 7: [[30, 22], [70, 22], [30, 50], [50, 50], [70, 50], [30, 78], [70, 78]], 8: [[22, 22], [50, 22], [78, 22], [36, 50], [64, 50], [22, 78], [50, 78], [78, 78]], 9: [[22, 22], [50, 22], [78, 22], [22, 50], [50, 50], [78, 50], [22, 78], [50, 78], [78, 78]] };

  function svgOf(it) {
    let s;
    if (it.t === 'pic') s = K[it.kind][3];
    else if (it.t === 'num') s = `<text x="50" y="68" text-anchor="middle" font-size="${it.num >= 100 ? 40 : 52}" font-weight="800" fill="currentColor" font-family="Rubik,system-ui,sans-serif">${it.num}</text>`;
    else if (it.t === 'dots') s = DOTPOS[it.count].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${it.count > 6 ? 9 : 11}" fill="${COL[it.color][0]}" ${SW}/>`).join('');
    else { s = SHAPES[it.shape][2](COL[it.color][0]); if (it.size === 's') s = `<g transform="translate(25 25) scale(.5)">${s}</g>`; }
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
  }

  /* ---------- tikrinimas ---------- */
  function props(it) {
    const p = { t: it.t };
    if (it.t === 'pic') { p.cat = K[it.kind][1]; p.color = K[it.kind][2]; p.kind = it.kind; }
    if (it.t === 'obj') { p.color = it.color; p.shape = it.shape; p.size = it.size; }
    if (it.t === 'dots') { p.color = it.color; p.count = it.count; p.cpar = it.count % 2; }
    if (it.t === 'num') {
      const n = it.num; p.par = n % 2; p.len = String(n).length; p.ones = n % 10; p.tens = Math.floor(n / 10) % 10;
      for (let d = 3; d <= 10; d++) p['m' + d] = n % d === 0;
    }
    return p;
  }
  // Kurie elementai „išsiskiria“ (pagal vieną savybę arba porų taisyklę)
  function oddOnes(items) {
    const P = items.map(props), n = items.length, keys = Object.keys(P[0]), res = new Set();
    for (const k of keys) for (let i = 0; i < n; i++) {
      const others = P.filter((_, j) => j !== i).map(p => p[k]);
      if (others.every(v => v === others[0]) && P[i][k] !== others[0]) res.add(i);
    }
    // porų taisyklė: be i savybė A vienareikšmiškai nusako B ir atvirkščiai, kiekvienoje grupėje >= 2
    for (const a of keys) for (const b of keys) {
      if (a >= b) continue;
      for (let i = 0; i < n; i++) {
        const rest = P.filter((_, j) => j !== i), map = new Map(), inv = new Map(), cnt = new Map();
        let ok = true;
        for (const p of rest) {
          if (map.has(p[a]) && map.get(p[a]) !== p[b]) ok = false;
          if (inv.has(p[b]) && inv.get(p[b]) !== p[a]) ok = false;
          map.set(p[a], p[b]); inv.set(p[b], p[a]); cnt.set(p[a], (cnt.get(p[a]) || 0) + 1);
        }
        if (!ok || map.size < 2 || [...cnt.values()].some(c => c < 2)) continue;
        if (map.has(P[i][a]) && map.get(P[i][a]) === P[i][b]) continue; // i taisyklę atitinka
        if (!map.has(P[i][a]) && !inv.has(P[i][b])) continue; // visai nauja pora — ne pažeidimas
        res.add(i);
      }
    }
    return [...res];
  }

  /* ---------- generavimas ---------- */
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const two = a => { const s = shuffle(a.slice()); return [s[0], s[1]]; };
  // n reikšmių, kiekviena pasikartoja bent 2 kartus (arba visos skirtingos, jei leidžiama)
  function spread(n, vals) { const k = Math.min(vals.length, Math.max(2, Math.floor(n / 2))); const vs = shuffle(vals.slice()).slice(0, 2 + rnd(k - 1)); const out = []; for (let i = 0; i < n; i++) out.push(vs[i % vs.length]); return shuffle(out); }
  const SHN = k => SHAPES[k][0], SHP = k => SHAPES[k][1];
  const RULES = [
    { n: [3, 4], rules: ['cat'] },
    { n: [4, 5], rules: ['color', 'size'] },
    { n: [4, 5], rules: ['count', 'shape'] },
    { n: [5, 6], rules: ['size2', 'count2', 'shape2', 'pair'] },
    { n: [5, 5], rules: ['par', 'par', 'm5', 'pair'] },
    { n: [6, 6], rules: ['par', 'mk', 'mk', 'pair'] }];
  function make(L, T, rule, opt) {
    const cfg = RULES[L], n = T < 5 ? cfg.n[0] : cfg.n[1], vary = T >= 5;
    const items = []; let odd = n - 1, why = '';
    if (rule === 'cat') {
      const [A, B] = two(Object.keys(CATS));
      shuffle(CATS[A][1].slice()).slice(0, n - 1).forEach(k => items.push({ t: 'pic', kind: k }));
      const ok = pick(CATS[B][1]); items.push({ t: 'pic', kind: ok });
      why = `Visi kiti — ${CATS[A][0]}, o ${K[ok][0]} — ne.`;
    } else if (rule === 'color') {
      const [X, Y] = two(CK), shapes = vary ? spread(n, ['balionas', 'zvaigzde', 'sirdis', 'apskritimas']) : Array(n).fill(pick(['balionas', 'zvaigzde', 'sirdis']));
      for (let i = 0; i < n; i++) items.push({ t: 'obj', shape: shapes[i], color: i < n - 1 ? X : Y, size: 'b' });
      why = `Visi kiti paveikslėliai ${COL[X][1]} spalvos, o šis — ${COL[Y][1]}.`;
    } else if (rule === 'size' || rule === 'size2') {
      const sh = pick(['balionas', 'zvaigzde', 'sirdis', 'apskritimas', 'kvadratas']);
      const cols = vary || rule === 'size2' ? spread(n, CK) : Array(n).fill(pick(CK));
      const shapes = rule === 'size2' ? spread(n, Object.keys(SHAPES)) : Array(n).fill(sh);
      const big = Math.random() < 0.5 || L < 2;
      for (let i = 0; i < n; i++) items.push({ t: 'obj', shape: shapes[i], color: cols[i], size: (i < n - 1) === big ? 'b' : 's' });
      why = big ? 'Visi kiti paveikslėliai dideli, o šis — mažas.' : 'Visi kiti paveikslėliai maži, o šis — didelis.';
    } else if (rule === 'count' || rule === 'count2') {
      const hard = vary || rule === 'count2';
      const c = hard ? 2 + rnd(6) : 1 + rnd(4);
      let d; do d = c + pick(hard ? [-1, 1] : [-2, 2, 3]); while (d < 1 || d > 9);
      const cols = hard ? spread(n, CK) : Array(n).fill(pick(CK));
      for (let i = 0; i < n; i++) items.push({ t: 'dots', count: i < n - 1 ? c : d, color: cols[i] });
      why = `Visur po ${c}, o čia — ${d}.`;
    } else if (rule === 'shape' || rule === 'shape2') {
      const [A, B] = two(['apskritimas', 'kvadratas', 'trikampis', 'zvaigzde', 'sirdis']);
      const cols = vary || rule === 'shape2' ? spread(n, CK) : Array(n).fill(pick(CK));
      for (let i = 0; i < n; i++) items.push({ t: 'obj', shape: i < n - 1 ? A : B, color: cols[i], size: 'b' });
      why = `Visi kiti — ${SHP(A)}, o šis — ${SHN(B)}.`;
    } else if (rule === 'pair') {
      const [A, B] = two(MASC), [X, Y] = two(CK);
      const na = Math.ceil((n - 1) / 2), nb = n - 1 - na;
      for (let i = 0; i < na; i++) items.push({ t: 'obj', shape: A, color: X, size: 'b' });
      for (let i = 0; i < nb; i++) items.push({ t: 'obj', shape: B, color: Y, size: 'b' });
      const flip = nb >= 2 && Math.random() < 0.5;
      items.push(flip ? { t: 'obj', shape: B, color: X, size: 'b' } : { t: 'obj', shape: A, color: Y, size: 'b' });
      why = flip ? `${SHP(B)[0].toUpperCase() + SHP(B).slice(1)} — ${COL[Y][1]} spalvos, ${SHP(A)} — ${COL[X][1]}, o šis ${SHN(B)} — ${COL[X][1]} spalvos.`
        : `${SHP(A)[0].toUpperCase() + SHP(A).slice(1)} — ${COL[X][1]} spalvos, ${SHP(B)} — ${COL[Y][1]}, o šis ${SHN(A)} — ${COL[Y][1]} spalvos.`;
    } else { // skaičių savybės
      const lo = 10, hi = L === 4 && T < 5 ? 50 : 99;
      let test, txt, bad;
      if (rule === 'par') {
        const even = opt.even;
        test = x => (x % 2 === 0) === even;
        txt = `Visi kiti skaičiai ${even ? 'lyginiai' : 'nelyginiai'}, o `; bad = even ? 'nelyginis' : 'lyginis';
      } else {
        const d = rule === 'm5' ? 5 : opt.d;
        test = x => x % d === 0; txt = `Visi kiti skaičiai dalijasi iš ${d}, o `; bad = 'ne';
      }
      const nums = new Set(); let guard = 0;
      const lo2 = rule === 'par' ? lo : 10, hi2 = rule === 'par' ? (L === 5 && T >= 5 ? 999 : hi) : 99;
      const lo3 = rule === 'par' && L === 5 && T >= 5 ? 100 : lo2;
      while (nums.size < n - 1 && guard++ < 1000) { const x = lo3 + rnd(hi2 - lo3 + 1); if (test(x)) nums.add(x); }
      let y; do y = lo3 + rnd(hi2 - lo3 + 1); while (test(y) || nums.has(y));
      [...nums].forEach(x => items.push({ t: 'num', num: x })); items.push({ t: 'num', num: y });
      why = txt + `${y} — ${bad}.`;
      if (nums.size < n - 1) return null;
    }
    // sumaišome ir patikriname vienareikšmiškumą
    const ord = shuffle(items.map((_, i) => i));
    const out = ord.map(i => items[i]); odd = ord.indexOf(items.length - 1);
    const o = oddOnes(out);
    if (o.length !== 1 || o[0] !== odd) return null;
    return { items: out, odd, why, rule };
  }
  function gen(L, T) {
    for (let a = 0; a < 20; a++) {
      let rule = pick(RULES[L].rules);
      if (rule === 'pair' && L === 3 && T < 5) rule = pick(['size2', 'count2', 'shape2']);
      const opt = { even: Math.random() < 0.5, d: pick([3, 4, 6, 7, 8, 9]) };
      for (let k = 0; k < 300; k++) { const q = make(L, T, rule, opt); if (q) return q; }
    }
    throw new Error('vkitoks: nepavyko sugeneruoti');
  }
  const QN = 6, NEED = [4, 4, 5, 5, 5, 5];
  function round(L, T) {
    const out = [], seen = new Set();
    for (let g = 0; out.length < QN && g < 200; g++) { const q = gen(L, T), key = q.items.map(x => JSON.stringify(props(x))).sort().join('|'); if (!seen.has(key)) { seen.add(key); out.push(q); } }
    return out;
  }

  IQ.register({
    id: 'vkitoks',
    name: 'Kuris kitoks?',
    cat: 'vaikai',
    kids: true,
    desc: 'Rask paveikslėlį, kuris netinka prie kitų.',
    skill: 'Loginis mąstymas',
    rules: `<p>Visi paveikslėliai, išskyrus vieną, turi kažką bendro. Paspausk tą <b>vieną kitokį</b>. Po atsakymo parodoma, kodėl jis kitoks.</p>
    <p>Užduotyje 6 klausimai; 5–6 m. reikia bent 4 teisingų, vyresniems — bent 5. Laiko ribos nėra. Klaviatūra: skaičiai 1–6.</p>
    <ul><li><b>5 m.:</b> 3–4 paveikslėliai, skiriasi grupė (vaisiai, transportas, gyvūnai, drabužiai).</li>
    <li><b>6 m.:</b> spalva arba dydis.</li>
    <li><b>7 m.:</b> kiekis (kiek taškelių) arba forma; vėliau spalvos maišosi ir trukdo.</li>
    <li><b>8 m.:</b> 5–6 paveikslėliai, kelios savybės iš karto; vėliau — porų taisyklė (pvz., visi apskritimai raudoni, visi kvadratai mėlyni, išskyrus vieną).</li>
    <li><b>9 m.:</b> lyginiai ir nelyginiai skaičiai, dalumas iš 5, porų taisyklė.</li>
    <li><b>10 m.:</b> 6 skaičiai: lyginis / nelyginis (iki triženklių), dalumas iš 3, 4, 6, 7, 8, 9 (daugybos lentelė), porų taisyklė.</li></ul>
    <p>Kiekvienas klausimas automatiškai patikrintas: lygiai vienas paveikslėlis išsiskiria.</p>`,
    brain: {
      r: ['pfc', 'occipital'], a: 'gf',
      about: 'Ieškodamas, kuris paveikslėlis netinka, vaikas lygina daiktus pagal kelias savybes (grupę, spalvą, dydį, kiekį, formą, skaičiaus savybes) ir atranda bendrą taisyklę. Taisyklės paieška ir jos tikrinimas siejami su kaktine skiltimi, o greitas formų ir spalvų atpažinimas — su pakaušine (regos) skiltimi. Tai tas pats mąstymo būdas, kurį matuoja vaikų intelekto testų „kas netinka“ ir matricų užduotys, o vyresniųjų lygiuose jis susijungia su matematika (lyginiai skaičiai, dalumas). Kasdienybėje tai padeda rūšiuoti, klasifikuoti, pastebėti dėsningumus ir paaiškinti savo sprendimą.',
      tip: 'Po kiekvieno atsakymo paprašykite vaiko pasakyti taisyklę savais žodžiais: „visi kiti yra…, o šis…“. Taip įtvirtinamas ne spėjimas, o samprotavimas.'
    },
    fmt: v => v + ' teis.',
    icon: '<circle cx="11" cy="13" r="6"/><circle cx="29" cy="13" r="6"/><circle cx="11" cy="29" r="6"/><path d="M23 35l6-12 6 12z" fill="currentColor"/>',
    _round: round, _odd: oddOnes, _props: props, _svg: svgOf, _K: K, _S: SHAPES,
    start(root, api) {
      const { h } = IQ;
      IQ.css('vkitoks', `
      .vk{display:flex;flex-direction:column;align-items:center;gap:12px;width:min(100%,620px)}
      .vk-dots{display:flex;gap:8px}
      .vk-dot{width:18px;height:18px;border-radius:50%;background:var(--card2);border:2px solid var(--line)}
      .vk-dot.cur{border-color:#ff8a00;box-shadow:0 0 0 3px color-mix(in srgb,#ff8a00 30%,transparent)}
      .vk-dot.ok{background:var(--good);border-color:var(--good)} .vk-dot.no{background:var(--bad);border-color:var(--bad)}
      .vk-q{font-size:clamp(20px,5vw,26px);font-weight:800;text-align:center;margin:0}
      .vk-g{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;touch-action:manipulation}
      .vk-c{width:var(--w);aspect-ratio:1;border-radius:24px;border:4px solid var(--line);background:var(--card);box-shadow:0 5px 0 var(--line);padding:0;color:var(--ink);touch-action:manipulation;position:relative;display:grid;place-items:center}
      .vk-c svg{width:calc(var(--w) * .8 - 8px);height:calc(var(--w) * .8 - 8px);display:block}
      .vk-c:active{transform:translateY(3px);box-shadow:0 2px 0 var(--line)}
      .vk-c.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 22%,var(--card));animation:vk-pop .4s}
      .vk-c.no{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 16%,var(--card));animation:vk-sh .35s}
      .vk-c.dim{opacity:.55}
      .vk-fb{min-height:1.5em;font-size:clamp(20px,5vw,26px);font-weight:800;text-align:center}
      .vk-fb.g{color:var(--good)} .vk-fb.r{color:var(--bad)}
      .vk-why{min-height:3em;text-align:center;font-size:18px;max-width:30em;margin:0}
      .vk-next{min-height:64px;min-width:200px;font-size:22px;border-radius:20px;background:#ff8a00;color:#1f1300}
      @keyframes vk-pop{50%{transform:scale(1.08)}}
      @keyframes vk-sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}`);
      const L = api.level, T = api.task, need = NEED[L];
      const qs = round(L, T);
      let qi = 0, right = 0, locked = false, cur, cards = [];
      const dots = h('div', { class: 'vk-dots' }, qs.map(() => h('span', { class: 'vk-dot' })));
      const q = h('p', { class: 'vk-q' }, 'Kuris kitoks?');
      const grid = h('div', { class: 'vk-g' });
      const fb = h('div', { class: 'vk-fb', role: 'status' }, ' ');
      const why = h('p', { class: 'vk-why' }, ' ');
      const next = h('button', { class: 'btn vk-next', style: { visibility: 'hidden' }, onclick: () => go() }, 'Toliau →');
      root.append(h('div', { class: 'vk' }, dots, q, grid, fb, why, next));
      const stat = () => api.status(`Klausimas ${Math.min(qi + 1, QN)} iš ${QN} · Teisingai: ${right}`);
      function show() {
        cur = qs[qi]; locked = false;
        [...dots.children].forEach((d, i) => d.classList.toggle('cur', i === qi));
        const n = cur.items.length, cols = n === 4 ? 2 : 3;
        grid.style.maxWidth = `calc(${cols} * var(--w) + ${cols * 12}px)`;
        grid.style.setProperty('--w', n === 4 ? 'min(38vw,150px)' : n === 3 ? 'min(28vw,150px)' : 'min(27vw,130px)');
        grid.innerHTML = ''; cards = [];
        cur.items.forEach((it, i) => {
          const b = h('button', { class: 'vk-c', 'aria-label': 'Paveikslėlis ' + (i + 1) + (it.t === 'pic' ? ': ' + K[it.kind][0] : it.t === 'num' ? ': ' + it.num : ''), onclick: () => answer(i) });
          b.innerHTML = svgOf(it); cards.push(b); grid.append(b);
        });
        fb.textContent = ' '; fb.className = 'vk-fb'; why.textContent = ' '; next.style.visibility = 'hidden';
        stat();
      }
      function answer(i) {
        if (locked || api.ended) return;
        locked = true;
        const good = i === cur.odd;
        if (good) right++;
        dots.children[qi].classList.add(good ? 'ok' : 'no');
        cards[cur.odd].classList.add('ok');
        if (!good) cards[i].classList.add('no');
        cards.forEach((c, k) => { if (k !== cur.odd && k !== i) c.classList.add('dim'); });
        fb.className = 'vk-fb ' + (good ? 'g' : 'r');
        fb.textContent = good ? IQ.pick(['Šaunuolis!', 'Puiku!', 'Teisingai!', 'Labai gerai!']) : 'Beveik! Kitoks yra pažymėtas žaliai.';
        why.textContent = cur.why;
        qi++; stat();
        next.textContent = qi < QN ? 'Toliau →' : 'Baigti';
        next.style.visibility = 'visible'; next.focus();
      }
      function go() {
        if (!locked || api.ended) return;
        if (qi < QN) return show();
        [...dots.children].forEach(d => d.classList.remove('cur'));
        next.style.visibility = 'hidden';
        if (right >= need) api.win(`Teisingai ${right} iš ${QN}. ${right === QN ? 'Viskas teisingai — puiku!' : 'Gerai pasistengei!'}`, right);
        else api.lose(`Teisingai ${right} iš ${QN}, reikėjo bent ${need}. Pabandyk dar kartą — tau pavyks!`, right);
      }
      api.key(e => {
        if (e.target.closest && e.target.closest('input,select,textarea')) return;
        if (!locked && /^[1-6]$/.test(e.key) && +e.key <= cur.items.length) { e.preventDefault(); answer(+e.key - 1); }
        else if (locked && (e.key === 'Enter' || e.key === ' ') && document.activeElement !== next) { e.preventDefault(); go(); }
      });
      show();
    }
  });
})();
