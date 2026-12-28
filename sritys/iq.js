// IQ puslapis: loginis mąstymas. Šeši skirtingos mechanikos pratimai.
(function () {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';
  const SRC = {
    ritchie: { ref: 'Ritchie, Tucker-Drob (2018), Psychological Science', url: PM(29911926), title: 'How Much Does Education Improve Intelligence? A Meta-Analysis', says: 'Metaanalizė (per 600 000 dalyvių): papildomi mokslo metai siejami su maždaug 1–5 IQ balais didesniais rezultatais. Kalbama apie tikrą mokymąsi mokykloje ar universitete, ne apie žaidimus.' },
    dunlosky: { ref: 'Dunlosky ir kt. (2013), Psychological Science in the Public Interest', url: PM(26173288), title: 'Improving Students’ Learning With Effective Learning Techniques', says: 'Apžvelgta 10 mokymosi būdų. Savęs tikrinimas ir paskirstytas mokymasis įvertinti kaip labai naudingi.' },
    nisbett: { ref: 'Nisbett ir kt. (1987), Science', url: PM(3672116), title: 'Teaching reasoning', says: 'Apžvalga: net trumpas formalus samprotavimo taisyklių mokymas gali padėti jas dažniau taikyti kasdieniams įvykiams vertinti.' }
  };

  /* ---------- 1. Induktyvus samprotavimas: matricos ---------- */
  const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'hexagon', 'star'];
  const SNAME = { circle: 'apskritimas', square: 'kvadratas', triangle: 'trikampis', diamond: 'rombas', hexagon: 'šešiakampis', star: 'žvaigždė' };
  const FNAME = ['tuščias', 'pusiau nuspalvintas', 'pilnas'];
  function path(s, cx, cy, r) {
    const P = (n, off, rr) => Array.from({ length: n }, (_, i) => { const a = off + i * 2 * Math.PI / n, q = rr ? (i % 2 ? r * .48 : r * 1.12) : r; return (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); }).join('L');
    if (s === 'circle') return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
    if (s === 'square') return `M${cx - r * .85} ${cy - r * .85}h${r * 1.7}v${r * 1.7}h${-r * 1.7}z`;
    if (s === 'triangle') return 'M' + P(3, -Math.PI / 2) + 'z';
    if (s === 'diamond') return 'M' + P(4, -Math.PI / 2) + 'z';
    if (s === 'hexagon') return 'M' + P(6, 0) + 'z';
    return 'M' + P(10, -Math.PI / 2, true) + 'z';
  }
  const POS = [[], [[40, 40]], [[24, 40], [56, 40]], [[40, 22], [22, 57], [58, 57]], [[23, 23], [57, 23], [23, 57], [57, 57]], [[21, 21], [59, 21], [40, 40], [21, 59], [59, 59]]];
  function cellSvg(c) {
    const r = c.n === 1 ? 24 : c.n === 2 ? 14 : c.n < 5 ? 13 : 11;
    const fill = c.f === 2 ? 'currentColor' : c.f === 1 ? 'url(#hatch)' : 'none';
    return `<svg viewBox="0 0 80 80" role="img" aria-label="${c.n} × ${SNAME[c.s]}, ${FNAME[c.f]}">` + POS[c.n].map(p => `<path d="${path(c.s, p[0], p[1], r)}" fill="${fill}" stroke="currentColor" stroke-width="3"/>`).join('') + '</svg>';
  }
  const HATCH = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="currentColor"/></pattern></defs></svg>';
  const ckey = c => c.s + c.n + c.f;
  function matrix(level, x) {
    const sh = x.shuffle(SHAPES).slice(0, 3), ns = x.shuffle([1, 2, 3]), fs = x.shuffle([0, 1, 2]);
    const triples = x.sample([[1, 1], [1, 2], [2, 1], [2, 2], [1, 3], [3, 1], [2, 3], [3, 2]], 3);
    const off = x.rnd(3), f0 = x.rnd(3);
    const at = (r, c) => {
      const cell = { s: sh[0], n: 1, f: f0 };
      if (level === 1) cell.s = sh[r];
      if (level === 2) { cell.s = sh[r]; cell.n = ns[c]; }
      if (level === 3) { cell.s = sh[(r + c + off) % 3]; cell.n = ns[c]; }
      if (level === 4) { cell.s = sh[(r + c + off) % 3]; cell.n = ns[(2 * r + c) % 3]; }
      if (level === 5) { cell.s = sh[(r + c + off) % 3]; cell.n = ns[(2 * r + c) % 3]; cell.f = fs[c]; }
      if (level === 6) { cell.s = sh[(r + 2 * c + off) % 3]; cell.f = fs[(r + c) % 3]; cell.n = c < 2 ? triples[r][c] : triples[r][0] + triples[r][1]; }
      return cell;
    };
    const rules = [
      'kiekvienoje eilutėje – vis ta pati figūra.',
      'eilutėje figūra ta pati, o stulpelyje – tas pats figūrų skaičius.',
      'kiekvienoje eilutėje ir stulpelyje figūros nesikartoja, o skaičius priklauso nuo stulpelio.',
      'ir figūros, ir jų skaičius eilutėje bei stulpelyje nesikartoja.',
      'figūros ir skaičius nesikartoja, o užpildymas priklauso nuo stulpelio.',
      'trečio stulpelio figūrų skaičius – pirmųjų dviejų suma; figūros ir užpildymas eilutėje nesikartoja.'
    ];
    const ans = at(2, 2);
    const opts = [ans], seen = new Set([ckey(ans)]);
    const vary = () => { const c = Object.assign({}, ans); const k = x.rnd(level >= 5 ? 3 : 2); if (k === 0) c.s = x.shuffle(SHAPES)[0]; else if (k === 1) c.n = 1 + x.rnd(level === 6 ? 5 : 3); else c.f = x.rnd(3); return c; };
    while (opts.length < 6) { const c = vary(); if (!seen.has(ckey(c))) { seen.add(ckey(c)); opts.push(c); } }
    const order = x.shuffle(opts);
    const grid = x.el('div', { class: 'iq-matrix' });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) grid.append(x.el('div', { html: r === 2 && c === 2 ? '<b aria-hidden="true">?</b><span class="vh">trūkstamas langelis</span>' : cellSvg(at(r, c)) }));
    const key = [0, 1, 2].map(r => [0, 1, 2].map(c => ckey(at(r, c))).join()).join(';');
    return { key, grid, options: order.map(cellSvg), correct: order.indexOf(ans), why: 'Taisyklė: ' + rules[level - 1] };
  }
  const mkey = m => m.key;
  async function runMatrix(x) {
    let score = 0; const total = 5;
    for (let i = 0; i < total; i++) {
      const m = x.fresh('m' + x.level, () => matrix(x.level, x), mkey);
      const q = x.el('div', null, x.el('div', { html: HATCH }), m.grid, x.el('p', { class: 'sr-q' }, 'Kuris paveikslėlis tinka vietoj klaustuko?'));
      const pick = await x.ask(q, m.options, { correct: m.correct, why: m.why, head: `Užduotis ${i + 1} iš ${total}`, grid: true });
      if (pick === m.correct) score++;
    }
    x.done({ score, total, label: `Teisingai ${score} iš ${total}` });
  }

  /* ---------- 2. Mintinis sukimas ---------- */
  const rot90 = cells => norm(cells.map(([a, b]) => [-b, a]));
  const mirror = cells => norm(cells.map(([a, b]) => [-a, b]));
  function norm(c) { const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(([a, b]) => [a - mx, b - my]).sort((p, q) => p[0] - q[0] || p[1] - q[1]); }
  const sig = c => c.map(p => p.join(',')).join(';');
  function chiralShape(n, x) {
    for (;;) {
      const cells = [[0, 0]];
      while (cells.length < n) {
        const [a, b] = cells[x.rnd(cells.length)], [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][x.rnd(4)];
        if (!cells.some(p => p[0] === a + dx && p[1] === b + dy)) cells.push([a + dx, b + dy]);
      }
      const base = norm(cells); let r = base, m = mirror(base), chiral = true;
      const rots = new Set(); for (let i = 0; i < 4; i++) { rots.add(sig(r)); r = rot90(r); }
      if (rots.has(sig(m))) chiral = false;
      if (chiral) return base;
    }
  }
  function shapeSvg(cells, angle, label) {
    const cx = cells.reduce((s, p) => s + p[0] + .5, 0) / cells.length, cy = cells.reduce((s, p) => s + p[1] + .5, 0) / cells.length;
    const R = Math.max(...cells.map(([a, b]) => Math.hypot(a + .5 - cx, b + .5 - cy))) + .8;
    return `<svg viewBox="${cx - R} ${cy - R} ${2 * R} ${2 * R}" role="img" aria-label="${label}"><g transform="rotate(${angle} ${cx} ${cy})">` + cells.map(([a, b]) => `<rect x="${a}" y="${b}" width="1.02" height="1.02" fill="currentColor"/>`).join('') + '</g></svg>';
  }
  async function runRotation(x) {
    const L = x.level, size = () => L === 1 ? 4 + x.rnd(2) : [4, 5, 6, 7, 7, 8][L - 1], total = 8; let score = 0;
    const mirrored = x.shuffle([1, 1, 1, 1, 0, 0, 0, 0]);
    const angle = () => L === 1 ? (x.rnd(2) ? 90 : 270) : L <= 3 ? [90, 180, 270][x.rnd(3)] : L === 4 ? 45 * (1 + x.rnd(7)) : L === 5 ? 30 * (1 + x.rnd(11)) : 20 + x.rnd(320);
    const times = [];
    for (let i = 0; i < total; i++) {
      const flip = !!mirrored[i], correct = flip ? 1 : 0;
      const t = x.fresh('s' + L, () => ({ s: chiralShape(size(), x), a: angle() }), t => sig(t.s) + '|' + t.a + '|' + flip), s = t.s;
      const q = x.el('div', { class: 'iq-rot' },
        x.el('figure', { html: shapeSvg(s, 0, 'pradinė figūra') + '<figcaption>Pavyzdys</figcaption>' }),
        x.el('figure', { html: shapeSvg(flip ? mirror(s) : s, t.a, 'lyginama figūra') + '<figcaption>Ar tai ji?</figcaption>' }));
      let timer = null, late = false; const t0 = Date.now();
      const p = x.ask(q, ['Ta pati, tik pasukta', 'Veidrodinė'], { correct, onPick: () => times.push((Date.now() - t0) / 1000), head: `Figūra ${i + 1} iš ${total}` + (L === 6 ? ' · 8 s vienai' : ''), why: flip ? 'Tai veidrodinis atvaizdas – jokiu pasukimu jo nesutapdinsi.' : 'Tai ta pati figūra, tik pasukta.' });
      if (L === 6) timer = x.after(8000 * x.speed, () => { late = true; x.p('<b>Laikas baigėsi</b> – šis atsakymas nebus įskaitytas.', 'note'); });
      const pick = await p; if (timer) x.cancel(timer);
      if (pick === correct && !late) score++;
    }
    x.done({ score, total, label: `Teisingai ${score} iš ${total}`, note: `Vidutinis laikas iki atsakymo: ${(times.reduce((a, b) => a + b, 0) / total).toFixed(1).replace('.', ',')} s.` });
  }

  /* ---------- 3. Sąlyginė logika ---------- */
  // kasdienės situacijos: [sąlyga, išvada, kortelė P, kortelė ne P, kortelė Q, kortelė ne Q]
  const SCEN = `
siunta pažymėta „Trapu“|ji supakuota su pamušalu|Pažymėta „Trapu“|Nepažymėta|Su pamušalu|Be pamušalo
dviratininkas važiuoja tamsoje|jo žibintas įjungtas|Važiuoja tamsoje|Važiuoja dieną|Žibintas įjungtas|Žibintas išjungtas
bandelėje yra riešutų|prie jos padėta geltona etiketė|Su riešutais|Be riešutų|Geltona etiketė|Balta etiketė
žmogus maudosi baseine|jis dėvi kepuraitę|Maudosi baseine|Sėdi tribūnoje|Su kepuraite|Be kepuraitės
automobilis stovi prie mokyklos vartų|jo variklis išjungtas|Stovi prie vartų|Stovi aikštelėje|Variklis išjungtas|Variklis veikia
lankytojas įeina į laboratoriją|jis užsidėjęs akinius|Įeina į laboratoriją|Lieka koridoriuje|Su akiniais|Be akinių
darbuotojas įeina į sandėlį|jis turi leidimą|Įeina į sandėlį|Lieka biure|Turi leidimą|Neturi leidimo
keleivis lipa į lėktuvą|jis turi įlaipinimo kortelę|Lipa į lėktuvą|Lieka terminale|Turi kortelę|Neturi kortelės
šuo vedžiojamas parke|jis su pavadėliu|Vedžiojamas parke|Laksto savo kieme|Su pavadėliu|Be pavadėlio
pirkėjas gauna nuolaidą|jis turi lojalumo kortelę|Gavo nuolaidą|Mokėjo visą kainą|Turi lojalumo kortelę|Neturi kortelės
mokinys išeina iš pamokos anksčiau|jis turi tėvų raštelį|Išėjo anksčiau|Liko iki galo|Turi raštelį|Neturi raštelio
vairuotojas veža vaiką|automobilyje yra vaikiška kėdutė|Veža vaiką|Važiuoja be vaikų|Su kėdute|Be kėdutės
indas dedamas į mikrobangų krosnelę|jis pažymėtas kaip tinkamas šildyti|Dedamas į krosnelę|Dedamas į spintą|Turi ženklą|Neturi ženklo
žmogus dirba ant stogo|jis prisisegęs saugos diržą|Dirba ant stogo|Dirba ant žemės|Prisisegęs|Neprisisegęs
knyga išnešama iš bibliotekos|ji įrašyta į skaitytojo kortelę|Išnešama|Skaitoma vietoje|Įrašyta į kortelę|Neįrašyta
žmogus gauna receptinį vaistą|jis pateikė receptą|Gavo receptinį vaistą|Pirko vitaminų|Pateikė receptą|Recepto nepateikė
valtis išplaukia į ežerą|joje yra gelbėjimosi liemenės|Išplaukė|Liko krante|Liemenės yra|Liemenių nėra
kambaryje dažoma|langas atidarytas|Kambaryje dažoma|Kambaryje ilsimasi|Langas atidarytas|Langas uždarytas
pienas parduodamas parduotuvėje|ant jo nurodytas galiojimo laikas|Parduodamas pienas|Parduodamos vinys|Laikas nurodytas|Laikas nenurodytas
svečias nakvoja viešbutyje|jis užsiregistravęs|Nakvoja|Tik pietauja|Užsiregistravęs|Neužsiregistravęs
paketas sveria daugiau nei dešimt kilogramų|jis siunčiamas per kurjerį|Sunkesnis nei 10 kg|Ne sunkesnis nei 10 kg|Siunčiamas per kurjerį|Siunčiamas paštomatu
krosnis kūrenama|sklendė atidaryta|Krosnis kūrenama|Krosnis šalta|Sklendė atidaryta|Sklendė uždaryta
grybautojas deda grybą į pintinę|jis tą grybą pažįsta|Įdėjo į pintinę|Paliko miške|Pažįsta grybą|Nepažįsta grybo
traukinys sustoja mažoje stotelėje|kas nors iš anksto paspaudė mygtuką|Sustojo|Pravažiavo|Mygtukas paspaustas|Mygtukas nepaspaustas
mokinys naudojasi skaičiuotuvu per kontrolinį|mokytojas tai leido|Naudojasi skaičiuotuvu|Skaičiuoja raštu|Leidimas yra|Leidimo nėra
sportininkas dalyvauja varžybose|jis pasitikrinęs sveikatą|Dalyvauja|Žiūri iš šalies|Pasitikrinęs|Nepasitikrinęs
augalas stovi lauke per šalną|jis uždengtas|Lauke per šalną|Šiltnamyje|Uždengtas|Neuždengtas
failas siunčiamas už įmonės ribų|jis užšifruotas|Siunčiamas išorėn|Lieka viduje|Užšifruotas|Neužšifruotas
žmogus eina į operacinę|jis vilki sterilius drabužius|Eina į operacinę|Eina į registratūrą|Su steriliais drabužiais|Su savais drabužiais
automobilis važiuoja greitkeliu|jam nupirkta vinjetė|Važiuoja greitkeliu|Važiuoja kiemu|Vinjetė yra|Vinjetės nėra
indas su chemikalu stovi dirbtuvėse|ant jo užklijuota etiketė|Indas su chemikalu|Indas su geriamu vandeniu|Su etikete|Be etiketės
lankytojas fotografuoja muziejuje|jis nusipirkęs fotografavimo bilietą|Fotografuoja|Tik apžiūri|Turi foto bilietą|Neturi foto bilieto
dėžė keliama kranu|ji pritvirtinta dviem diržais|Keliama kranu|Nešama rankomis|Du diržai|Vienas diržas
vaikas plaukia giliojoje dalyje|šalia yra suaugęs žmogus|Plaukia giliai|Taškosi seklumoje|Suaugęs šalia|Suaugusio nėra
pranešimas pažymėtas kaip skubus|į jį atsakoma tą pačią dieną|Skubus|Neskubus|Atsakyta šiandien|Atsakyta po savaitės
į namus įleidžiamas meistras|jis parodė pažymėjimą|Įleistas į namus|Liko už durų|Parodė pažymėjimą|Pažymėjimo neparodė
maistas laikomas šaldytuve ilgiau nei parą|jis uždengtas|Laikomas ilgiau nei parą|Suvalgytas iškart|Uždengtas|Neuždengtas
kelionė trunka ilgiau nei šešias valandas|autobuse dirba du vairuotojai|Ilgiau nei 6 val.|Ne ilgiau nei 6 val.|Du vairuotojai|Vienas vairuotojas
žmogus kerta gatvę tamsoje už miesto|jis segi atšvaitą|Kerta gatvę tamsoje užmiestyje|Kerta gatvę dieną|Su atšvaitu|Be atšvaito
įrenginys taisomas|jis atjungtas nuo elektros|Taisomas|Naudojamas|Atjungtas|Įjungtas į lizdą
paskola suteikiama|klientas pateikė pajamų pažymą|Paskola suteikta|Paskolos neprašė|Pažyma pateikta|Pažyma nepateikta
kėdė parduodama kaip nauja|ji turi garantiją|Parduodama kaip nauja|Parduodama kaip naudota|Su garantija|Be garantijos
parke kūrenamas laužas|tai daroma tam skirtoje vietoje|Kūrenamas laužas|Valgomas sumuštinis|Speciali vieta|Paprasta pievelė
komandos narys keičia bendrą dokumentą|jis palieka pastabą|Keitė dokumentą|Tik skaitė|Pastabą paliko|Pastabos nėra
į koncertą įleidžiamas nepilnametis|jis atėjo su suaugusiuoju|Nepilnametis įleistas|Įleistas suaugęs|Su palyda|Be palydos
keleivis lėktuve skambina telefonu|lėktuvas stovi ant žemės|Telefonu skambinama|Skaitoma knyga|Lėktuvas ant žemės|Lėktuvas ore
automobilis stovi nemokamai|jis yra elektrinis|Stovi nemokamai|Sumokėjo už stovėjimą|Elektrinis|Benzininis
seifas atsidaro|įvestas teisingas kodas|Seifas atsidarė|Seifas neatsidarė|Kodas teisingas|Kodas neteisingas
lemputė kambaryje dega|jungiklis įjungtas|Lemputė dega|Lemputė nedega|Jungiklis įjungtas|Jungiklis išjungtas`.trim().split('\n').map(l => { const [p, q, P, nP, Q, nQ] = l.split('|'); return { p, q, cards: [P, nP, Q, nQ] }; });
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const T = (rule, cards, need, why) => ({ rule, cards, need, why });
  const viol = (c, a, b) => `Taisyklę sulaužytų tik toks atvejis: „${c[a]}“ kartu su „${c[b]}“. Todėl tikrinamos būtent šios dvi kortelės.`;
  const FWD = s => T(`Jei ${s.p}, tai ${s.q}.`, s.cards, [0, 3], viol(s.cards, 0, 3));
  const ONLY = (s, x) => T(x.rnd(2) ? `${cap(s.p)} tik tada, kai ${s.q}.` : `Tik jei ${s.q}, gali būti taip, kad ${s.p}.`, s.cards, [0, 3], '„Tik tada“ ir „tik jei“ nurodo būtiną sąlygą. ' + viol(s.cards, 0, 3));
  const HARD = [
    s => T(`Nebūna taip, kad ${s.p}, nebent ${s.q}.`, s.cards, [0, 3], '„Nebent“ nurodo išimtį. ' + viol(s.cards, 0, 3)),
    s => T(`Pakanka žinoti, kad ${s.p}, ir jau aišku: ${s.q}.`, s.cards, [0, 3], '„Pakanka“: iš pirmo seka antras, bet ne atvirkščiai. ' + viol(s.cards, 0, 3)),
    s => T(`„${cap(s.q)}“ yra būtina sąlyga, kad galiotų „${s.p}“.`, s.cards, [0, 3], 'Būtina sąlyga turi būti visada, kai yra tai, ko ji sąlyga. ' + viol(s.cards, 0, 3)),
    s => T(`„${cap(s.p)}“ yra būtina sąlyga, kad galiotų „${s.q}“.`, s.cards, [1, 2], 'Atkreipk dėmesį: čia būtina sąlyga yra kita pusė. ' + viol(s.cards, 2, 1)),
    s => T(`${cap(s.p)} tada ir tik tada, kai ${s.q}.`, s.cards, [0, 1, 2, 3], '„Tada ir tik tada“ veikia į abi puses, todėl kiekviena kortelė gali atskleisti pažeidimą.')
  ];
  // 2 lygis: sugalvotos taisyklės be kasdienės patirties
  const SIGNS = ['žvaigždė', 'mėnulis', 'saulė', 'širdis', 'lapas', 'varnelė', 'rodyklė', 'debesis', 'banga', 'kryžiukas'];
  const THINGS = ['raktas', 'saga', 'moneta', 'akmenukas', 'kriauklė', 'žiedas', 'kamštis', 'sėkla', 'karoliukas', 'sąvaržėlė'];
  const BOX = ['dėžutės', 'voko', 'maišelio', 'stalčiaus', 'indelio'], IN = ['joje', 'jame', 'jame', 'jame', 'jame'];
  const TWO = (x, a) => x.shuffle(a).slice(0, 2);
  function genArbitrary(x) {
    const [a, b] = TWO(x, SIGNS), [c, d] = TWO(x, THINGS), k = x.rnd(BOX.length);
    const cards = ['Ženklas: ' + a, 'Ženklas: ' + b, 'Viduje ' + c, 'Viduje ' + d];
    return T(`Jei ant ${BOX[k]} nupieštas ženklas „${a}“, tai ${IN[k]} yra daiktas „${c}“.`, cards, [0, 3], viol(cards, 0, 3));
  }
  // 3 lygis: abstrakčios kortelės
  const VOW = ['A', 'E', 'I', 'O', 'U'], CON = ['K', 'M', 'R', 'S', 'T', 'D', 'L', 'P'];
  const EVEN = [2, 4, 6, 8], ODD = [3, 5, 7, 9];
  const FIG = ['apskritimas', 'kvadratas', 'trikampis', 'rombas', 'žvaigždė'];
  const COL = ['raudona', 'mėlyna', 'žalia', 'geltona', 'balta', 'juoda'];
  const one = (x, a) => a[x.rnd(a.length)];
  function genAbstract(x) {
    const k = x.rnd(4); let rule, cards;
    if (k === 0) { cards = [one(x, VOW), one(x, CON), String(one(x, EVEN)), String(one(x, ODD))]; rule = 'Jei vienoje kortelės pusėje balsė, tai kitoje – lyginis skaičius.'; }
    else if (k === 1) { const [f, g] = TWO(x, FIG), [c, d] = TWO(x, COL); cards = [cap(f), cap(g), cap(c), cap(d)]; rule = `Jei vienoje pusėje figūra „${f}“, tai kitoje – spalva „${c}“.`; }
    else if (k === 2) { const t = 4 + x.rnd(5), [l, m] = TWO(x, CON); cards = [String(t + 1 + x.rnd(5)), String(1 + x.rnd(t - 1)), l, m]; rule = `Jei vienoje pusėje skaičius, didesnis už ${t}, tai kitoje – raidė ${l}.`; }
    else { const [l, m] = TWO(x, CON), [f, g] = TWO(x, FIG); cards = [l, m, cap(f), cap(g)]; rule = `Jei vienoje pusėje raidė ${l}, tai kitoje – figūra „${f}“.`; }
    return T(rule, cards, [0, 3], viol(cards, 0, 3));
  }
  // 4 lygis: neiginiai
  function genNegation(x) {
    const [l, m] = TWO(x, CON), [f, g] = TWO(x, FIG), k = x.rnd(3);
    if (k === 0) { const cards = [l, m, cap(f), cap(g)]; return T(`Jei vienoje pusėje raidė ${l}, tai kitoje NĖRA figūros „${f}“.`, cards, [0, 2], `Draudžiama pora: ${l} ir „${f}“. Todėl tikrinamos šios dvi kortelės.`); }
    if (k === 1) { const cards = [l, m, cap(f), cap(g)]; return T(`Jei vienoje pusėje raidė, kuri NĖRA ${l}, tai kitoje – figūra „${f}“.`, cards, [1, 3], `Sąlyga tenkinama, kai raidė ne ${l}. Todėl tikrinamos „${m}“ ir „${cap(g)}“.`); }
    const cards = [cap(f), cap(g), l, m]; return T(`Jei figūra NĖRA „${f}“, tai kitoje pusėje NĖRA raidės ${l}.`, cards, [1, 2], `Draudžiama pora: ne „${f}“ (pvz., „${g}“) ir raidė ${l}.`);
  }
  function ruleSet(x) {
    const L = x.level;
    if (L === 1) return x.draw('kasdienes', SCEN, 4).map(FWD);
    if (L === 5) return x.draw('tikjei', SCEN, 4).map(s => ONLY(s, x));
    if (L === 6) { const f = x.shuffle(HARD); return x.draw('misrios', SCEN, 4).map((s, i) => f[i](s)); }
    const gen = [genArbitrary, genAbstract, genNegation][L - 2];
    return Array.from({ length: 4 }, () => x.fresh('r' + L, () => gen(x), t => t.rule + t.cards.join()));
  }
  async function runCards(x) {
    const set = ruleSet(x); let score = 0;
    for (let i = 0; i < set.length; i++) {
      const t = set[i]; const order = x.shuffle([0, 1, 2, 3]); const sel = new Set();
      await new Promise(res => {
        x.clear();
        x.p(`Taisyklė ${i + 1} iš ${set.length}`, 'sr-head');
        x.p(x.esc(t.rule), 'sr-q');
        x.p('Kiekviena kortelė turi dvi puses, matai tik vieną. Pažymėk <b>visas ir tik tas</b> korteles, kurias būtina apversti, kad patikrintum, ar taisyklė nepažeista.', 'note');
        const btns = order.map(k => { const b = x.el('button', { type: 'button', class: 'sr-opt iq-card', 'aria-pressed': 'false' }, t.cards[k]); b.onclick = () => { sel.has(k) ? sel.delete(k) : sel.add(k); b.classList.toggle('sel', sel.has(k)); b.setAttribute('aria-pressed', String(sel.has(k))); }; return b; });
        x.add(x.el('div', { class: 'sr-opts grid' }, btns));
        const warn = x.el('p', { class: 'note', role: 'status' }); x.add(warn);
        const check = x.btn('Tikrinti', () => {
          if (!sel.size) { warn.textContent = 'Pirma pažymėk bent vieną kortelę.'; return; }
          warn.textContent = '';
          const ok = sel.size === t.need.length && t.need.every(k => sel.has(k)); if (ok) score++;
          btns.forEach((b, j) => { b.disabled = true; b.classList.remove('sel'); const k = order[j]; if (t.need.includes(k)) b.classList.add('ok'); else if (sel.has(k)) b.classList.add('no'); });
          check.remove();
          x.p((ok ? '<b>Teisingai.</b> ' : '<b>Ne visai.</b> ') + 'Apversti reikia: ' + t.need.map(k => '„' + x.esc(t.cards[k]) + '“').join(', ') + '. ' + x.esc(t.why), 'sr-fb');
          const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx);
        });
        x.row(check);
        x.auto(() => { const k = t.need.find(n => !sel.has(n)); return k != null ? btns[order.indexOf(k)] : check; });
      });
    }
    x.done({ score, total: set.length, label: `Visiškai teisingai ${score} iš ${set.length}` });
  }

  /* ---------- 4. n-atgal ---------- */
  async function runNback(x) {
    const [n, ms] = [[1, 3000], [1, 2500], [2, 3000], [2, 2500], [3, 3000], [3, 2200]][x.level - 1];
    const len = 20 + n, targets = new Set(x.sample(Array.from({ length: len - n }, (_, i) => i + n), 6));
    const seq = []; for (let i = 0; i < len; i++) { if (targets.has(i)) seq.push(seq[i - n]); else { let v; do v = x.rnd(9); while (i >= n && v === seq[i - n]); seq.push(v); } }
    x.clear();
    x.p(`Spausk <b>„Sutampa“</b>, kai langelis užsidega ten pat, kur degė prieš <b>${n}</b> ${n === 1 ? 'žingsnį' : 'žingsnius'}. Jei nesutampa – nespausk nieko.`);
    const cells = Array.from({ length: 9 }, () => x.el('i'));
    const grid = x.add(x.el('div', { class: 'iq-nb', 'aria-hidden': 'true' }, cells));
    const info = x.p('Pasiruošk…', 'sr-head'); const sr = x.add(x.el('p', { class: 'note iq-nbmsg', 'aria-live': 'off' }, ''));
    let i = -1, pressed = false, hits = 0, fa = 0;
    const match = x.btn('Sutampa', () => { if (i < n || pressed) return; pressed = true; const ok = targets.has(i); ok ? hits++ : fa++; sr.textContent = ok ? 'Pataikyta' : 'Klaidingas paspaudimas'; }, 'iq-match');
    x.row(match);
    match.scrollIntoView({ block: 'nearest' });
    x.auto(() => i >= n && targets.has(i) && !pressed ? match : null);
    await x.wait(1200);
    for (i = 0; i < len; i++) {
      sr.textContent = i > 0 && targets.has(i - 1) && !pressed ? 'Praleidai sutapimą' : ''; pressed = false; info.textContent = `${i + 1} iš ${len}`;
      cells[seq[i]].className = 'on'; x.after(ms * .6, () => cells.forEach(c => c.className = ''));
      await x.wait(ms);
    }
    const scor = len - n, correct = hits + (scor - targets.size - fa);
    x.done({ score: correct, total: scor, label: `Pataikyta ${hits} iš ${targets.size}, klaidingų paspaudimų: ${fa}`, note: `Iš viso teisingų sprendimų: ${correct} iš ${scor} (${n}-atgal). Jei beveik visada pataikai ir klaidų nedaug – bandyk aukštesnį lygį.` });
  }

  /* ---------- 5. Prisiminimo praktika ---------- */
  const CONCRETE = 'obuolys tiltas knyga upė žvakė kėdė debesis raktas arklys langas duona akmuo skėtis laivas medus varpas kopėčios sniegas pirštinė veidrodis bitė kalnas šaukštas laikrodis plunksna būgnas ežys virvė lempa grybas vilkas dviratis agurkas aitvaras alyva angis antklodė apyrankė arbata arbūzas aruodas ąsotis ąžuolas balandis balnas baltiniai bandelė baravykas barškutis batas beržas bokštas bulvė burė dagys dalgis degtukas deimantas delfinas dėžė drambys drugelis dubuo durys ešerys ežeras fleita gaidys garlaivis gegutė gėlė gintaras gitara gluosnis grandinė grėblys gulbė guolis inkaras jautis jūra kaladė kalavijas kamuolys kankorėžis karūna kastuvas katinas katilas kepurė kibiras kirvis kiškis kivis kriaušė krepšys kumpis kupranugaris kurmis lankas lapė lašas lazda ledas lėktuvas lėlė liepa liūtas lokys lova lynas maišas malūnas mašina medis mėnulis meška miltai morka musė muilas namas nendrė obelis oda ožka pagalvė paukštis peilis pelėda pelė perlas pienas pieštukas pilis pintinė plaktukas plyta pomidoras puodas puodelis pušis rąstas ratas riešutas rogės rožė saga sagė saulė segtukas sidabras siena skalbinys skrybėlė slyva smėlis smuikas sraigė stalas stiklinė stogas suktinukas sūris svarstyklės svogūnas šakutė šaldytuvas šarka šeivamedis šepetys kūgis šikšnosparnis šiltnamis šluota šuo šulinys tinklas tošis traktorius traukinys trimitas tulpė uoga uola uodas usnis vabalas vainikas vamzdis varlė varna vartai vazonas vėduoklė vėtrungė verpstė vežimas vinis viryklė vyšnia voras voverė zuikis žąsis žemuogė žibintas žiedas žirklės žirnis žuvėdra žuvis žvaigždė'.split(' ');
  const ABSTRACT = 'laisvė viltis tvarka drąsa kantrybė atmintis teisybė ramybė pažanga įprotis smalsumas pagarba atsakomybė sėkmė abejonė tikslas patirtis pasitikėjimas džiaugsmas išmintis alkis atjauta atlaidumas atsargumas atvirumas auka aistra aiškumas apgaulė apmąstymas aplinkybė apibrėžimas baimė bendrystė beprasmybė būtinybė dėkingumas dėmesys dėsnis dosnumas draugystė drovumas džiugesys elgesys galimybė garbė gėda gerovė grožis iliuzija ironija iššūkis įkvėpimas įsitikinimas įtaka įtampa jausmas kaltė kuklumas kilnumas klaida kryptis kūrybingumas laikas laimė lemtis lygybė liūdesys logika malonė mandagumas meilė melas mintis mokslas motyvas mąstymas nauda nerimas nešališkumas nuojauta nuomonė nuostaba nuovargis nusivylimas orumas paguoda pagunda paklusnumas paprotys paslaptis pastovumas pavydas pareiga pasirinkimas pasiryžimas pastanga pokytis poreikis prasmė priežastis pripažinimas prisiminimas protas pusiausvyra pyktis rūpestis ryžtas sąmoningumas sąžinė sąžiningumas savigarba savitvarda santarvė saugumas solidarumas susikaupimas sutarimas svajonė šlovė taika taisyklė tapatybė tiesa tikėjimas tikimybė tobulėjimas tradicija trukmė tuštybė užsispyrimas užuojauta vaizduotė valia vertybė vienatvė visuma žavesys žinojimas'.split(' ');
  const plain = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  async function runRecall(x) {
    const L = x.level, count = [6, 9, 12, 12, 15, 18][L - 1], secs = [30, 35, 45, 45, 50, 60][L - 1];
    const words = x.draw('zodziai' + L, L === 4 ? ABSTRACT : L === 6 ? CONCRETE.concat(ABSTRACT) : CONCRETE, count);
    x.clear(); x.p(`Įsimink ${x.form(count, 'žodį', 'žodžius', 'žodžių')}. Turi ${secs} s. Nerašyk – tik skaityk ir mėgink susieti.`);
    x.add(x.el('div', { class: 'sr-tags iq-words' }, words.map(w => x.el('span', { class: 'sr-tag' }, w))));
    await new Promise(res => {
      const t = x.countdown(secs, res, 'Liko');
      const skip = x.btn('Jau įsiminiau', () => { t.stop(); res(); }); x.row(skip); x.auto(() => skip);
    });
    if (L >= 5) {
      for (let k = 0; k < 3; k++) {
        const a = 12 + x.rnd(30), b = 3 + x.rnd(15), r = a + b;
        const opts = x.shuffle([r, r + 1 + x.rnd(3), r - 1 - x.rnd(3)]);
        await x.ask(`Trumpas trukdis: <b>${a} + ${b} = ?</b>`, opts.map(String), { auto: opts.indexOf(r), head: `Trukdis ${k + 1} iš 3` });
      }
    }
    let extra = [];
    const recall = (round) => new Promise(res => {
      const got = [];
      x.clear(); x.p(`<b>${round} atgaminimas.</b> Surašyk po vieną visus žodžius, kuriuos prisimeni. Tvarka nesvarbi, galima rašyti ir be lietuviškų ženklų (pvz., „upe“).`);
      const input = x.el('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Prisimintas žodis' });
      const list = x.el('div', { class: 'sr-tags' });
      const addWord = () => { const v = input.value.trim(); if (!v) return; if (!got.some(g => plain(g) === plain(v))) { got.push(v); list.append(x.el('span', { class: 'sr-tag' }, v)); } input.value = ''; input.focus(); };
      const add = x.el('button', { type: 'submit', class: 'btn alt' }, 'Pridėti');
      x.add(x.el('form', { onsubmit: e => { e.preventDefault(); addWord(); } }, input, x.el('div', { class: 'sr-row' }, add)), list);
      const fin = x.btn('Baigiau', () => { addWord(); extra = got.filter(g => !words.some(w => plain(w) === plain(g))); res(words.filter(w => got.some(g => plain(g) === plain(w)))); }); x.row(fin);
      x.auto(() => input.value ? add : got.length < 2 ? { fill: input, value: words[got.length] } : fin);
    });
    const first = await recall('Pirmas');
    await new Promise(res => {
      x.clear(); x.p(`Prisiminei <b>${first.length} iš ${count}</b>.`);
      const missed = words.filter(w => !first.includes(w));
      if (missed.length) { x.p('Šių dar trūko – paskaityk juos kartą, ir bandysime atgaminti visą sąrašą dar kartą:'); x.add(x.el('div', { class: 'sr-tags' }, missed.map(w => x.el('span', { class: 'sr-tag' }, w)))); }
      if (extra.length) x.p('Šių sąraše nebuvo: ' + x.esc(extra.join(', ')) + '.', 'note');
      const nx = x.btn('Atgaminti dar kartą', res); x.row(nx); x.auto(() => nx);
    });
    const second = await recall('Antras');
    x.done({ score: second.length, total: count, label: `Pirmu bandymu ${first.length}, antru ${second.length} iš ${count}`, note: 'Tikrasis išbandymas – po kelių valandų ar rytoj: ant popieriaus surašyk, ką dar prisimeni.' });
  }

  /* ---------- 6. Paskirstytas kartojimas (Leitnerio dėžutės) ---------- */
  const pairs = t => t.split(';').map(p => p.split('='));
  const WORLD = pairs('Lietuva=Vilnius;Latvija=Ryga;Estija=Talinas;Lenkija=Varšuva;Prancūzija=Paryžius;Italija=Roma;Ispanija=Madridas;Portugalija=Lisabona;Vokietija=Berlynas;Austrija=Viena;Čekija=Praha;Vengrija=Budapeštas;Rumunija=Bukareštas;Bulgarija=Sofija;Graikija=Atėnai;Suomija=Helsinkis;Švedija=Stokholmas;Norvegija=Oslas;Danija=Kopenhaga;Airija=Dublinas;Jungtinė Karalystė=Londonas;Belgija=Briuselis;Nyderlandai=Amsterdamas;Šveicarija=Bernas;Ukraina=Kyjivas;Baltarusija=Minskas;Serbija=Belgradas;Kroatija=Zagrebas;Japonija=Tokijas;Kinija=Pekinas;Indija=Naujasis Delis;Pietų Korėja=Seulas;Tailandas=Bankokas;Vietnamas=Hanojus;Indonezija=Džakarta;Filipinai=Manila;Iranas=Teheranas;Irakas=Bagdadas;Sirija=Damaskas;Libanas=Beirutas;Jordanija=Amanas;Saudo Arabija=Rijadas;Turkija=Ankara;Egiptas=Kairas;Marokas=Rabatas;Alžyras=Alžyras (miestas);Tunisas=Tunisas (miestas);Kenija=Nairobis;Etiopija=Adis Abeba;JAV=Vašingtonas;Kanada=Otava;Meksika=Meksikas;Kuba=Havana;Argentina=Buenos Airės;Čilė=Santjagas;Peru=Lima;Kolumbija=Bogota;Venesuela=Karakasas;Australija=Kanbera;Naujoji Zelandija=Velingtonas;Rusija=Maskva;Gruzija=Tbilisis;Armėnija=Jerevanas;Azerbaidžanas=Baku');
  const RARE = pairs('Slovėnija=Liubliana;Slovakija=Bratislava;Šiaurės Makedonija=Skopjė;Albanija=Tirana;Moldova=Kišiniovas;Islandija=Reikjavikas;Juodkalnija=Podgorica;Malta=Valeta;Bosnija ir Hercegovina=Sarajevas;Kipras=Nikosija;Liuksemburgas=Liuksemburgas (miestas);Andora=Andora la Velja;Lichtenšteinas=Vaducas;Kazachstanas=Astana;Uzbekistanas=Taškentas;Turkmėnistanas=Ašchabadas;Tadžikistanas=Dušanbė;Kirgizija=Biškekas;Mongolija=Ulan Batoras;Nepalas=Katmandu;Butanas=Timpu;Bangladešas=Daka;Pakistanas=Islamabadas;Afganistanas=Kabulas;Kambodža=Pnompenis;Laosas=Vientianas;Malaizija=Kvala Lumpūras;Brunėjus=Bandar Seri Begavanas;Rytų Timoras=Dilis;Šiaurės Korėja=Pchenjanas;Omanas=Maskatas;Jemenas=Sana;Kataras=Doha;Kuveitas=El Kuveitas;Bahreinas=Manama;Jungtiniai Arabų Emyratai=Abu Dabis;Libija=Tripolis;Sudanas=Chartumas;Somalis=Mogadišas;Džibutis=Džibutis (miestas);Eritrėja=Asmara;Uganda=Kampala;Ruanda=Kigalis;Zambija=Lusaka;Zimbabvė=Hararė;Mozambikas=Maputu;Angola=Luanda;Namibija=Vindhukas;Botsvana=Gaboronė;Madagaskaras=Antananaryvas;Ghana=Akra;Senegalas=Dakaras;Malis=Bamakas;Nigeris=Niamėjus;Nigerija=Abudža;Čadas=Ndžamena;Kamerūnas=Jaundė;Gabonas=Librevilis;Liberija=Monrovija;Siera Leonė=Fritaunas;Gvinėja=Konakris;Togas=Lomė;Burkina Fasas=Uagadugu;Mauritanija=Nuakšotas;Gambija=Bandžulis;Mauricijus=Port Luisas;Gvatemala=Gvatemala (miestas);Hondūras=Tegusigalpa;Salvadoras=San Salvadoras;Nikaragva=Managva;Kosta Rika=San Chosė;Panama=Panama (miestas);Jamaika=Kingstonas;Haitis=Port o Prensas;Dominikos Respublika=Santo Domingas;Paragvajus=Asunsjonas;Urugvajus=Montevidėjas;Gajana=Džordžtaunas;Surinamas=Paramaribas;Fidžis=Suva;Samoa=Apija');
  const ELEMS = pairs('Vandenilis=H;Helis=He;Litis=Li;Berilis=Be;Boras=B;Anglis=C;Azotas=N;Deguonis=O;Fluoras=F;Neonas=Ne;Natris=Na;Magnis=Mg;Aliuminis=Al;Silicis=Si;Fosforas=P;Siera=S;Chloras=Cl;Argonas=Ar;Kalis=K;Kalcis=Ca;Skandis=Sc;Titanas=Ti;Vanadis=V;Chromas=Cr;Manganas=Mn;Geležis=Fe;Kobaltas=Co;Nikelis=Ni;Varis=Cu;Cinkas=Zn;Galis=Ga;Germanis=Ge;Arsenas=As;Selenas=Se;Bromas=Br;Kriptonas=Kr;Rubidis=Rb;Stroncis=Sr;Itris=Y;Cirkonis=Zr;Niobis=Nb;Molibdenas=Mo;Technecis=Tc;Rutenis=Ru;Rodis=Rh;Paladis=Pd;Sidabras=Ag;Kadmis=Cd;Indis=In;Alavas=Sn;Stibis=Sb;Telūras=Te;Jodas=I;Ksenonas=Xe;Cezis=Cs;Baris=Ba;Lantanas=La;Ceris=Ce;Neodimis=Nd;Samaris=Sm;Europis=Eu;Gadolinis=Gd;Volframas=W;Renis=Re;Osmis=Os;Iridis=Ir;Platina=Pt;Auksas=Au;Gyvsidabris=Hg;Talis=Tl;Švinas=Pb;Bismutas=Bi;Polonis=Po;Radonas=Rn;Francis=Fr;Radis=Ra;Aktinis=Ac;Toris=Th;Uranas=U;Neptūnis=Np;Plutonis=Pu;Americis=Am');
  const ENGL = pairs('obuolys=apple;namas=house;vanduo=water;duona=bread;pienas=milk;knyga=book;langas=window;durys=door;stalas=table;kėdė=chair;lova=bed;virtuvė=kitchen;sodas=garden;miškas=forest;upė=river;ežeras=lake;jūra=sea;kalnas=mountain;dangus=sky;debesis=cloud;lietus=rain;sniegas=snow;vėjas=wind;saulė=sun;mėnulis=moon;žvaigždė=star;ugnis=fire;akmuo=stone;medis=tree;lapas=leaf;šaknis=root;sėkla=seed;gėlė=flower;žolė=grass;šuo=dog;katė=cat;arklys=horse;karvė=cow;kiaulė=pig;avis=sheep;paukštis=bird;žuvis=fish;bitė=bee;voras=spider;lapė=fox;vilkas=wolf;meška=bear;kiškis=hare;pelė=mouse;varlė=frog;galva=head;plaukai=hair;akis=eye;ausis=ear;nosis=nose;burna=mouth;dantis=tooth;ranka=arm;koja=leg;širdis=heart;kraujas=blood;kaulas=bone;motina=mother;tėvas=father;sesuo=sister;brolis=brother;duktė=daughter;sūnus=son;senelis=grandfather;draugas=friend;kaimynas=neighbour;gydytojas=doctor;mokytojas=teacher;virėjas=cook;ūkininkas=farmer;vairuotojas=driver;miestas=town;kaimas=village;gatvė=street;tiltas=bridge;bažnyčia=church;mokykla=school;parduotuvė=shop;stotis=station;oro uostas=airport;kelias=road;laivas=ship;traukinys=train;dviratis=bicycle;raktas=key;pinigai=money;laiškas=letter;peilis=knife;šaukštas=spoon;šakutė=fork;lėkštė=plate;puodelis=cup;druska=salt;cukrus=sugar;mėsa=meat;kiaušinis=egg;sūris=cheese;sviestas=butter;vaisius=fruit;daržovė=vegetable;bulvė=potato;svogūnas=onion;pusryčiai=breakfast;rytas=morning;vakaras=evening;naktis=night;savaitė=week;mėnuo=month;metai=year');
  const TERMS = pairs('Patvirtinimo šališkumas=ieškome to, kas patvirtina jau turimą nuomonę;Inkaro efektas=pirmas išgirstas skaičius traukia vertinimą į save;Prieinamumo euristika=kas lengvai prisimenama, atrodo dažnesnis dalykas;Išgyvenusiųjų klaida=žiūrima tik į tuos, kurie „išliko“;Nugrimzdusių sąnaudų klaida=tęsiama, nes jau daug įdėta;Halo efektas=viena gera savybė verčia palankiai vertinti ir kitas;Žvelgimo atgal šališkumas=įvykus atrodo, kad „taip ir buvo aišku“;Lošėjo klaida=atrodo, kad po daugybės „herbų“ turi iškristi „skaičius“;Altruizmas=nesavanaudiškas rūpinimasis kitais;Ambicija=siekis daug pasiekti;Amnezija=atminties netekimas;Analogija=panašumas tarp skirtingų dalykų;Anomalija=nukrypimas nuo įprastos tvarkos;Antonimas=priešingos reikšmės žodis;Sinonimas=panašios reikšmės žodis;Homonimas=vienodai skambantis, bet kitos reikšmės žodis;Aksioma=teiginys, priimamas be įrodymo;Teorema=teiginys, kuris įrodomas remiantis aksiomomis;Hipotezė=spėjimas, kurį reikia patikrinti;Paradoksas=teiginys, kuris atrodo sau prieštaraujantis;Argumentas=priežastis, kuria pagrindžiama nuomonė;Dilema=pasirinkimas tarp dviejų nelengvų galimybių;Empatija=gebėjimas įsijausti į kito būseną;Apatija=abejingumas viskam;Charizma=patraukianti asmenybės savybė;Diplomatija=mokėjimas sutarti ir derėtis;Diskrecija=mokėjimas neišplepėti;Etika=mokslas apie dorą;Estetika=mokslas apie grožį;Logika=mokslas apie taisyklingą mąstymą;Metafora=perkeltinės reikšmės posakis;Hiperbolė=sąmoningas perdėjimas;Ironija=pasakymas, reiškiantis priešingą dalyką;Sarkazmas=kandi pašaipa;Eufemizmas=sušvelnintas pasakymas;Neologizmas=naujadaras;Archaizmas=pasenęs žodis;Akronimas=žodis iš pirmųjų raidžių;Biografija=gyvenimo aprašymas;Autobiografija=savo paties gyvenimo aprašymas;Monologas=vieno žmogaus kalba;Dialogas=dviejų ar daugiau žmonių pokalbis;Konsensusas=visų pritarimas;Kompromisas=abipusės nuolaidos;Veto=teisė uždrausti sprendimą;Kvorumas=mažiausias dalyvių skaičius sprendimui priimti;Precedentas=ankstesnis atvejis, kuriuo remiamasi;Prioritetas=tai, kas svarbiausia ir daroma pirmiausia;Alternatyva=kita galimybė;Kriterijus=požymis, pagal kurį vertinama;Stereotipas=supaprastintas, visiems taikomas įsivaizdavimas;Prietaras=niekuo nepagrįstas tikėjimas;Intuicija=nuojauta be aiškaus samprotavimo;Refleksija=savo minčių ir veiksmų apmąstymas;Motyvacija=tai, kas skatina veikti;Frustracija=apmaudas, kai nepavyksta pasiekti tikslo;Euforija=labai pakili nuotaika;Nostalgija=ilgesys to, kas praėjo;Skepticizmas=polinkis abejoti ir tikrinti;Optimizmas=lūkestis, kad bus gerai;Pesimizmas=lūkestis, kad bus blogai;Pragmatizmas=dėmesys tam, kas praktiškai veikia;Improvizacija=kūrimas be išankstinio pasiruošimo;Inovacija=naujovė, pradėta taikyti;Tradicija=iš kartos į kartą perduodamas paprotys;Evoliucija=laipsniška raida;Revoliucija=staigus esminis perversmas;Migracija=gyventojų persikėlimas;Infliacija=bendras kainų kilimas;Defliacija=bendras kainų kritimas;Monopolis=vienintelis pardavėjas rinkoje;Biudžetas=pajamų ir išlaidų planas;Dividendai=pelno dalis akcininkams;Hipoteka=turto įkeitimas paskolai gauti;Amnestija=atleidimas nuo bausmės daugeliui žmonių;Alibi=įrodymas, kad buvai kitur;Anonimas=žmogus, neskelbiantis savo vardo;Pseudonimas=slapyvardis;Plagiatas=svetimo darbo pateikimas kaip savo;Recenzija=darbo įvertinimas raštu;Santrauka=trumpas turinio perteikimas');
  const DECKS = [
    { n: 'Sostinės', size: 6, c: WORLD },
    { n: 'Rečiau prisimenamos sostinės', size: 8, c: RARE },
    { n: 'Cheminių elementų simboliai', size: 8, c: ELEMS },
    { n: 'Angliški žodžiai', size: 10, c: ENGL },
    { n: 'Sąvokos ir mąstymo spąstai', size: 8, c: TERMS },
    { n: 'Atvirkštinė kryptis: iš atsakymo į klausimą', size: 12, c: RARE.concat(ELEMS, ENGL).map(c => [c[1], c[0]]) }
  ];
  async function runLeitner(x) {
    const d = DECKS[x.level - 1], last = x.get('last' + x.level);
    let set = null;
    if (last) await new Promise(res => {
      x.clear(); x.p('Ką kartosi?', 'sr-head');
      x.p('Jei grįžai po pertraukos, verta pakartoti ankstesnį rinkinį – būtent tarpai duoda naudą. Jei nori naujo, imk naujas korteles.', 'note');
      const fresh = x.btn('Naujos kortelės', res), again = x.btn('Ankstesnis rinkinys', () => { set = last; res(); }, 'alt');
      x.row(fresh, again); x.auto(() => fresh);
    });
    if (!set) set = x.draw('korteles' + x.level, d.c, d.size);
    x.set('last' + x.level, set);
    const q = x.shuffle(set).map(c => ({ f: c[0], b: c[1], box: 1, tries: 0, firstOk: false }));
    const total = q.length; const all = q.slice(); let tries = 0;
    while (q.length) {
      const card = q.shift();
      await new Promise(res => {
        x.clear();
        const cnt = [1, 2, 3].map(b => all.filter(c => c.box === b).length);
        x.p(`${x.esc(d.n)} · dėžutės: I – ${cnt[0]}, II – ${cnt[1]}, išmokta – ${cnt[2]}`, 'sr-head');
        x.add(x.el('div', { class: 'sr-stage iq-flash' }, card.f));
        x.p('Pasakyk atsakymą mintyse (ar garsiai) ir tik tada atversk.', 'note');
        x.p('„Žinojau“ – kortelė keliauja toliau (I → II → išmokta); „Nežinojau“ – grįžta į I.', 'note');
        const show = x.btn('Rodyti atsakymą', () => {
          show.remove();
          x.add(x.el('p', { class: 'sr-fb sr-q' }, card.b));
          const answer = ok => {
            tries++; if (!card.tries && ok) card.firstOk = true; card.tries++;
            card.box = ok ? card.box + 1 : 1;
            if (card.box < 3) q.splice(Math.min(q.length, ok ? 5 : 2), 0, card);
            res();
          };
          const yes = x.btn('Žinojau', () => answer(true)), no = x.btn('Nežinojau', () => answer(false), 'alt');
          x.row(no, yes); x.auto(() => yes);
        });
        x.row(show); x.auto(() => show);
      });
    }
    const first = all.filter(c => c.firstOk).length;
    x.done({ score: first, total, label: `Iš pirmo karto žinojai ${first} iš ${total}; iš viso bandymų: ${tries}`, note: 'Grįžk prie tos pačios kaladės rytoj ir po kelių dienų – būtent tarpai duoda naudą.' });
  }

  window.SR.page({
    id: 'iq',
    intro: 'Šeši būdai lavinti konkrečius mąstymo įgūdžius: rasti dėsnį, pasukti figūrą mintyse, tikrinti taisykles, laikyti informaciją galvoje ir mokytis taip, kad išliktų.',
    honest: '<b>Sąžiningai.</b> IQ yra pripažintas, standartizuotais testais matuojamas rodiklis, bet <b>šis puslapis jo nematuoja ir nežada jo padidinti</b>. Čia treniruojiesi atlikti konkrečias užduotis; pratimų rezultatas parodo tik tai, kaip sekėsi jas atlikti. Labiausiai tyrimais pagrįstas kelias – ilgalaikis tikras mokymasis.',
    howto: '<h2>Kaip naudotis šiuo puslapiu</h2><ol><li>Pasirink vieną ar du būdus, ne visus šešis iš karto.</li><li>Skaityk „Kas tai“ ir „Žingsnius“, tada atlik pratimą nuo 1 lygio.</li><li>Kai du kartus iš eilės pavyksta beveik be klaidų, kelk lygį.</li><li>Žymėk 14 dienų planą ir po dviejų savaičių palygink, kaip sekasi ta pati užduotis.</li></ol><p>Daugiau užduočių rasi <a href="index.html#galvosukiai">galvosūkių zonoje</a> ir <a href="index.html#treniruote">smegenų treniruotėje</a>.</p>',
    methods: [
      {
        id: 'desningumai', title: 'Induktyvus samprotavimas', sub: 'Iš pavyzdžių atrasti taisyklę ir ją pritaikyti.', evidence: 'l',
        evidenceWhy: 'Vienas tyrimas su penktokais rodo, kad induktyvaus samprotavimo mokymas pagerina panašių užduočių rezultatus. Dalis balų augimo testuose atsiranda vien dėl praktikos su tokio tipo užduotimis.',
        what: '<p>Induktyvus samprotavimas – kai iš kelių atvejų spėji bendrą taisyklę: kas kartojasi, kas keičiasi, pagal kokį dėsnį. Matricų užduotys (3×3 lentelė su trūkstamu langeliu) yra klasikinis tokio mąstymo pavyzdys.</p><p>Kasdien tai praverčia ieškant gedimo priežasties, mokantis naujos programos ar pastebint, kada kartojasi ta pati klaida.</p><p>Svarbiausias įgūdis – ne „pajusti“ atsakymą, o <b>patikrinti po vieną požymį</b>: figūrą, skaičių, užpildymą, padėtį.</p>',
        steps: ['Prieš žiūrėdamas į atsakymų variantus, pasakyk sau, kas kinta pirmoje eilutėje.', 'Patikrink tą patį antroje eilutėje: ar taisyklė ta pati?', 'Tada tikrink stulpelius.', 'Nagrinėk po vieną požymį (forma → kiekis → užpildymas).', 'Susikurk trūkstamo langelio aprašą žodžiais, tada ieškok jo tarp variantų.', 'Suklydęs perskaityk paaiškinimą ir rask, kurio požymio nepastebėjai.'],
        games: [['matrica', 'Matricos'], ['sekos', 'Skaičių sekos'], ['kitoks', 'Kuris kitoks']],
        plan: ['1 lygis, du kartus. Garsiai įvardyk taisyklę.', '2 lygis: atskirai tikrink figūrą ir skaičių.', '2–3 lygis. Užsirašyk, kur dažniausiai klysti.', 'Poilsis arba žaidimas „Skaičių sekos“.', '3 lygis du kartus.', 'Sugalvok savo 3×3 matricą ir duok ją išspręsti kitam.', 'Pakartok 1 savaitės sunkiausią lygį.', '4 lygis: du kintantys požymiai.', '4 lygis be spėjimo – tik kai gali paaiškinti.', 'Daiktų rūšiavimas namie: rask dvi skirtingas rūšiavimo taisykles.', '5 lygis: trys požymiai.', '5 lygis antrą kartą.', '6 lygis: skaičių sudėtis.', 'Pakartok 3 lygį ir palygink su 3 diena: laikas, klaidos.'],
        measure: '<p>Žymėk, kiek iš 5 užduočių išsprendi ir kuriame lygyje. Sąžiningesnis matas – <b>nauja</b> panaši užduotis (pvz., žaidimas „Matricos“), o ne tas pats lygis, prie kurio pripratai.</p>',
        mistakes: ['Renkiesi variantą, kuris „atrodo panašus“ į kaimyną, nepatikrinęs taisyklės.', 'Tikrini tik eilutes ir praleidi stulpelius.', 'Žiūri į visus požymius iš karto ir pasimeti.', 'Iš pagerėjusio rezultato sprendi, kad „pakilo IQ“ – dažnai tai tik pripratimas prie užduoties tipo.'],
        limits: '<p>Nėra įrodyta, kad matricų treniravimas padaro žmogų protingesnį apskritai. Jis išmoko šio tipo užduočių strategijas.</p>',
        sources: [
          SRC.nisbett,
          { ref: 'Pásztor ir kt. (2022), Journal of Intelligence', url: PM(35997415), title: 'Online Assessment and Game-Based Development of Inductive Reasoning', says: 'Penktokams (intervencijos dalyje N = 122) skirtas internetinis induktyvaus samprotavimo žaidimas buvo apskritai veiksmingas (efekto dydis 0,38). Vienas iš šešių procesų reikšmingai nepagerėjo.' },
          { ref: 'Hausknecht ir kt. (2007), Journal of Applied Psychology', url: PM(17371085), title: 'Retesting in selection: a meta-analysis of coaching and practice effects for tests of cognitive ability', says: 'Kartojant kognityvinių gebėjimų testus, rezultatai vidutiniškai pagerėja (efektas 0,26), labiau – su instruktavimu ir identiškomis formomis. Todėl aukštesnis balas po pratybų dar nereiškia didesnio gebėjimo.' }
        ],
        ex: { goal: 'Penkios 3×3 matricos. Rask, kas tinka vietoj klaustuko.', levels: ['vienas požymis (figūra).', 'du požymiai: figūra pagal eilutę, skaičius pagal stulpelį.', 'figūros išdėstytos be pasikartojimų.', 'figūros ir skaičius – be pasikartojimų.', 'trys požymiai, pridėtas užpildymas.', 'skaičių sudėtis ir dar du požymiai.'], run: runMatrix }
      },
      {
        id: 'sukimas', title: 'Mintinis sukimas', sub: 'Figūrą pasukti galvoje ir atskirti nuo veidrodinės.', evidence: 'v',
        evidenceWhy: 'Didelė metaanalizė rodo, kad erdviniai įgūdžiai treniruojami ir pagerėjimas persikelia į kitas erdvines užduotis. Antros tokios apžvalgos čia necituojame, todėl vertiname atsargiai; poveikio visam IQ tai nereiškia.',
        what: '<p>Erdvinis mąstymas – gebėjimas įsivaizduoti, kaip daiktas atrodys pasuktas, apverstas ar perpjautas. Jo reikia skaitant brėžinį, surenkant baldus, orientuojantis žemėlapyje, inžinerijoje ir chirurgijoje.</p><p>Šiame pratime matai figūrą iš kvadratėlių ir jos kopiją: kartais tik pasuktą, kartais veidrodinę. Veidrodinės jokiu pasukimu plokštumoje nesutapdinsi su pavyzdžiu.</p>',
        steps: ['Rask figūroje „žymę“: ilgą kotą, kampą, išsikišimą.', 'Įsimink, į kurią pusę nuo koto žiūri išsikišimas (kairėn ar dešinėn).', 'Mintyse suk visą figūrą, kol kotas atsidurs kaip pavyzdyje.', 'Patikrink išsikišimo pusę.', 'Jei nesiseka, pirma patyrinėk su popierine iškarpa: pasuk tikrą daiktą, paskui bandyk mintyse.', 'Pirma siek tikslumo, greitį didink tik vėliau.'],
        games: [['rotacija', 'Pasukimai'], ['isklotine', 'Kubo išklotinė'], ['kitapuse', 'Vaizdas iš kitos pusės'], ['tangramas', 'Tangramas']],
        plan: ['1 lygis. Po kiekvienos klaidos išsikirpk figūrą iš popieriaus.', '2 lygis.', 'Tangramas: viena figūra.', '2–3 lygis.', '3 lygis du kartus.', 'Nupiešk kambario planą iš atminties, paskui – tarsi įėjęs pro kitas duris.', 'Poilsis arba „Kubo išklotinė“.', '4 lygis: pasukimai po 45°.', '4 lygis antrą kartą.', 'Vaizdas iš kitos pusės: 3 užduotys.', '5 lygis.', '5 lygis: stenkis kiekvieną išspręsti vienu mintiniu pasukimu.', '6 lygis su laiko riba.', 'Pakartok 2 lygį ir palygink laiką bei tikslumą su 2 diena.'],
        measure: '<p>Fiksuok teisingus atsakymus iš 8 ir vidutinį laiką (rodomas po pratimo). Pažanga – tas pats tikslumas per trumpesnį laiką arba didesnis tikslumas aukštesniame lygyje.</p>',
        mistakes: ['Sprendi iš bendro įspūdžio, netikrindamas vienos konkrečios detalės.', 'Suki galvą ar telefoną vietoj figūros mintyse (pradžioje galima, bet vėliau atprask).', 'Skubi ir spėlioji – dviejų variantų atveju spėjimas duoda apie pusę teisingų, tad 4 iš 8 nieko nerodo.'],
        limits: '<p>Geresnis figūrų sukimas nereiškia geresnio skaitymo ar atminties. Tai viena gebėjimų sritis.</p>',
        sources: [
          { ref: 'Uttal ir kt. (2013), Psychological Bulletin', url: PM(22663761), title: 'The malleability of spatial skills: a meta-analysis of training studies', says: '217 tyrimų metaanalizė: vidutinis treniruočių efektas 0,47 (tyrimuose su kontroline grupe – apie 0,4); poveikis buvo stabilus ir persikėlė į netreniruotas erdvines užduotis.' },
          { ref: 'Wright ir kt. (2008), Psychonomic Bulletin & Review', url: PM(18792502), title: 'Training generalized spatial skills', says: '31 dalyvis 21 dieną treniravosi mintinio sukimo ar popieriaus lankstymo užduotimis; pagerėjimas persikėlė į naujas figūras ir į kitą erdvinę užduotį.' }
        ],
        ex: { goal: 'Aštuonios figūros: ar ta pati (pasukta), ar veidrodinė? Šiam pratimui reikia matyti piešinį; su ekrano skaitytuvu jo atlikti nepavyks.', levels: ['4–5 kvadratėliai, pasukimas 90°.', '5 kvadratėliai, iki 180°.', '6 kvadratėliai.', '7 kvadratėliai, pasukimai po 45°.', '7 kvadratėliai, pasukimai po 30°.', '8 kvadratėliai, bet koks kampas, 8 s limitas.'], run: runRotation }
      },
      {
        id: 'salygos', title: 'Sąlyginė logika', sub: '„Jei…, tai…“: ką iš tikrųjų reikia patikrinti?', evidence: 'l',
        evidenceWhy: 'Nedideli laboratoriniai tyrimai rodo, kad paaiškinimai ir reikšme paremtas mokymas padeda panašiose užduotyse. Poveikis kasdieniam mąstymui mažai tirtas.',
        what: '<p>Daug klaidų kyla painiojant „jei A, tai B“ su „jei B, tai A“. Taisyklė „jei lyja, gatvė šlapia“ nereiškia, kad šlapia gatvė įrodo lietų.</p><p>Klasikinė Wasono kortelių užduotis parodo spąstus: dažnas verčia korteles, kurios taisyklę <b>patvirtintų</b>, o reikia tų, kurios galėtų ją <b>paneigti</b>.</p><p>Praverčia skaitant sutartis, instrukcijas, reklamą („Laimėjai, jei…“) ir tikrinant savo spėjimus.</p>',
        steps: ['Perrašyk taisyklę forma „Jei P, tai Q“. „Tik jei Q“ ir „nebent Q“ taip pat reiškia: jei P, tai Q.', 'Įvardyk vienintelį pažeidimą: P yra, o Q nėra.', 'Apie kiekvieną kortelę paklausk: ar už jos gali slėptis toks pažeidimas?', 'Versk kortelę P ir kortelę „ne Q“.', 'Nepainiok: kortelė Q ir kortelė „ne P“ taisyklės pažeisti negali (išskyrus „tada ir tik tada“).', 'Išmėgink tą patį su tikru teiginiu iš naujienų: kas jį paneigtų?'],
        games: [['kodas', 'Slaptas kodas'], ['minos', 'Minų laukas'], ['kenken', 'KenKen']],
        plan: ['1 lygis. Kiekvienai taisyklei įvardyk pažeidimą garsiai.', '2 lygis.', 'Rask namie 3 „jei…, tai…“ taisykles ir užrašyk, kas jas pažeistų.', '3 lygis: abstrakčios kortelės.', '3 lygis antrą kartą.', '4 lygis: neiginiai.', 'Poilsis arba „Minų laukas“.', '4 lygis antrą kartą.', '5 lygis: „tik jei“.', 'Perskaityk vieną reklamos sąlygą ir nustatyk kryptį: kas iš ko išplaukia?', '5 lygis antrą kartą.', '6 lygis.', 'Sugalvok po pavyzdį „būtina“ ir „pakanka“.', '3 lygis dar kartą ir palygink su 4 diena.'],
        measure: '<p>Skaičiuojamos tik visiškai teisingos taisyklės (iš 4). Geras ženklas – teisingai sprendi <b>abstrakčius</b> variantus, ne tik kasdienius.</p>',
        mistakes: ['Verti kortelę, kuri patvirtina taisyklę, o ne galinčią ją paneigti.', '„Tik jei“ skaitai kaip paprastą „jei“.', 'Remiesi kasdienės patirties spėjimu, o ne tuo, kas parašyta taisyklėje.'],
        limits: '<p>Tai nėra visa logika ir ne bendro proto matas. Mechaniškai įsimintas atsakymas „pirma ir paskutinė“ neveikia su neiginiais – reikia suprasti.</p>',
        sources: [
          { ref: 'Klauer, Meiser, Naumer (2000), Quarterly Journal of Experimental Psychology', url: PM(10994233), title: 'Training propositional reasoning', says: 'Du eksperimentai: reikšmės aiškinimu (teisingumo lentelėmis ar konkrečiais kontekstais) paremtas mokymas buvo veiksmingesnis už formalių išvedimų mokymą ir už kontrolinį.' },
          { ref: 'Klaczynski, Gelfand, Reese (1989), Memory & Cognition', url: PM(2927318), title: 'Transfer of conditional reasoning: effects of explanations and initial problem types', says: 'Sprendimų paaiškinimai padėjo perkelti įgūdį į kitas Wasono užduotis, ypač to paties tipo.' },
          SRC.nisbett
        ],
        ex: { goal: 'Keturios taisyklės. Pažymėk korteles, kurias būtina apversti.', levels: ['kasdienės taisyklės.', 'rečiau pasitaikančios sąlygos.', 'abstrakčios raidės ir skaičiai.', 'taisyklės su neiginiais.', '„tik jei“ ir „tik tada, kai“.', '„nebent“, „būtina“, „pakanka“, „tada ir tik tada“.'], run: runCards }
      },
      {
        id: 'natgal', title: 'Darbinė atmintis: n-atgal', sub: 'Atnaujinti, ką laikai galvoje, kai viskas keičiasi.', evidence: 'l',
        evidenceWhy: 'Pati n-atgal užduotis išmokstama gerai, bet perkėlimas į samprotavimą ar intelektą, cituojamų apžvalgų (2015–2017 m.) duomenimis, labai mažas arba jo nėra. Metaanalizių išvados nesutampa.',
        what: '<p>Darbinė atmintis – tai „darbo stalas“, ant kurio laikai ir keiti informaciją: skaičiuodamas mintinai, sekdamas instrukciją, skaitydamas ilgą sakinį.</p><p>n-atgal pratime matai vis kitą pažymėtą langelį ir turi pasakyti, ar jis toje pačioje vietoje kaip buvęs prieš <i>n</i> žingsnių. Todėl reikia nuolat atnaujinti, ką laikai galvoje.</p><p>Šį pratimą verta rinktis, jei <b>patinka pats iššūkis</b>, o ne jei tikiesi aukštesnio IQ ar geresnio susikaupimo.</p>',
        steps: ['Pradėk nuo 1-atgal: lygink su ką tik matytu.', '2-atgal: tyliai kartok dviejų paskutinių vietų porą ir „stumk“ ją pirmyn.', 'Spausk tik tvirtai įsitikinęs – klaidingi paspaudimai irgi skaičiuojami.', 'Pametęs giją nesivyk: praleisk kelis žingsnius ir pradėk porą iš naujo.', 'Treniruokis 5–10 min., ne ilgiau, kol dėmesys šviežias.'],
        games: [['nback', 'N-atgal (ilgesnė versija)'], ['seka', 'Seka'], ['skaitmenys', 'Skaitmenys']],
        plan: ['1 lygis du kartus.', '2 lygis.', '3 lygis (2-atgal). Normalu, kad sunku.', 'Poilsis.', '3 lygis du kartus.', '3 lygis: stenkis mažinti klaidingus paspaudimus.', '4 lygis.', 'Poilsis arba žaidimas „Seka“.', '4 lygis du kartus.', '5 lygis (3-atgal).', '5 lygis.', 'Kasdienis bandymas: įsimink 4 pirkinius ir juos perrikiuok mintyse.', '5–6 lygis.', '3 lygis dar kartą ir palygink su 3 diena.'],
        measure: '<p>Stebėk dvi reikšmes: <b>pataikymus</b> ir <b>klaidingus paspaudimus</b>. Vien daug pataikymų nieko nereiškia, jei spaudi beveik visada.</p>',
        mistakes: ['Spaudi „dėl visa ko“.', 'Treniruojiesi ilgai pavargęs ir manai, kad blogėji.', 'Tikiesi, kad geresnis n-atgal reiškia aukštesnį IQ.'],
        limits: '<p>Negydo dėmesio sutrikimų ir nepakeičia specialisto. Bendro „smegenų pagerėjimo“ tikėtis neverta.</p>',
        sources: [
          { ref: 'Au ir kt. (2015), Psychonomic Bulletin & Review', url: PM(25102926), title: 'Improving fluid intelligence with training on working memory: a meta-analysis', says: '20 n-atgal tyrimų metaanalizė rado mažą, bet reikšmingą teigiamą poveikį takiajam intelektui. Lyginant su aktyvia kontrole poveikis buvo beveik nulinis (g = 0,06), su pasyvia – 0,44.' },
          { ref: 'Melby-Lervåg, Redick, Hulme (2016), Perspectives on Psychological Science', url: PM(27474138), title: 'Working Memory Training Does Not Improve Performance on Measures of Intelligence or Other Measures of “Far Transfer”', says: '87 publikacijų metaanalizė: pagerėja darbinės atminties užduočių rezultatai, bet įtikinamo poveikio intelektui, skaitymui ar aritmetikai, lyginant su aktyvia kontrole, nerasta.' },
          { ref: 'Soveri ir kt. (2017), Psychonomic Bulletin & Review', url: PM(28116702), title: 'Working memory training revisited: A multi-level meta-analysis of n-back training studies', says: '33 kontroliuoti tyrimai: kitose n-atgal užduotyse poveikis vidutinis, o takiajam intelektui ir kitiems gebėjimams – labai mažas.' }
        ],
        ex: { goal: 'Seka 3×3 lentelėje. Spausk „Sutampa“, kai vieta kartojasi po n žingsnių (apie 1 min.). Šiam pratimui reikia matyti piešinį; su ekrano skaitytuvu jo atlikti nepavyks.', levels: ['1-atgal, lėtai.', '1-atgal, greičiau.', '2-atgal, lėtai.', '2-atgal, greičiau.', '3-atgal, lėtai.', '3-atgal, greitai.'], run: runNback }
      },
      {
        id: 'prisiminimas', title: 'Prisiminimo praktika', sub: 'Mokytis tikrinant save, o ne skaitant dar kartą.', evidence: 'v',
        evidenceWhy: 'Eksperimentas ir didelė mokymosi būdų apžvalga rodo, kad savęs tikrinimas padeda ilgiau prisiminti nei pakartotinis skaitymas. Metaanalizių čia necituojame, todėl aukščiausio įvertinimo neskiriame.',
        what: '<p>Kai pats ištrauki informaciją iš atminties (užsimerkęs, užversta knyga), ji išlieka geriau, nei perskaičius dar kartą. Tai vadinama <b>testavimo efektu</b>.</p><p>Spąstai: pakartotinis skaitymas <i>atrodo</i> veiksmingesnis, nes tekstas tampa pažįstamas. Po kelių dienų paaiškėja priešingai.</p><p>Tinka egzaminams, kalboms, vardams, darbo procedūroms.</p>',
        steps: ['Perskaityk trumpą dalį (puslapį, sąrašą).', 'Užversk ir surašyk arba garsiai pasakyk viską, ką prisimeni.', 'Atsiversk ir pažymėk, ko trūko ar kas klaidinga.', 'Perskaityk tik tai, ko trūko.', 'Vėl atgamink viską nuo pradžios.', 'Grįžk po dienos ir po savaitės.', 'Vietoj pabraukimų rašyk sau klausimus paraštėje.'],
        games: [['istorija', 'Istorijos detalės'], ['pirkiniai', 'Pirkinių sąrašas'], ['veidai', 'Veidai ir vardai']],
        plan: ['1 lygis. Po valandos surašyk, ką prisimeni.', '2 lygis. Pasirink tikrą temą mokytis (straipsnį, kalbos žodžius).', 'Savo temą: skaityk 10 min., atgamink 5 min.', 'Atgamink 3 dienos medžiagą be peržiūros.', '3 lygis, susiek žodžius į istoriją.', 'Sukurk 10 klausimų apie savo temą.', 'Atsakyk į juos neatsivertęs.', '4 lygis: abstraktūs žodžiai.', 'Paaiškink temą kitam žmogui iš atminties.', 'Patikrink spragas ir pataisyk užrašus.', '5 lygis su trukdžiu.', 'Visos temos atgaminimas ant tuščio lapo.', '6 lygis.', 'Palygink: ką prisimeni iš 2 dienos? Surašyk be peržiūros.'],
        measure: '<p>Skaičiuok, kiek atgamini <b>po pertraukos</b> (ne iškart). Vienodas testas po 1 ir 7 dienų parodo, ar išlieka.</p>',
        mistakes: ['Pasitikrini per anksti, kai viskas dar „ant liežuvio“.', 'Nepatikrini klaidų – tada gali įtvirtinti neteisingą atsakymą.', 'Mokaisi tik tai, kas jau sekasi.'],
        limits: '<p>Gerina išmoktos medžiagos prisiminimą, o ne „atmintį apskritai“ ar IQ.</p>',
        sources: [
          { ref: 'Roediger, Karpicke (2006), Psychological Science', url: PM(16507066), title: 'Test-enhanced learning: taking memory tests improves long-term retention', says: 'Po 5 min. daugiau prisiminė tie, kurie tekstą skaitė pakartotinai, o po 2 dienų ir savaitės – daug daugiau tie, kurie save tikrino.' },
          SRC.dunlosky
        ],
        ex: { goal: 'Įsimink žodžius, atgamink, peržiūrėk praleistus ir atgamink dar kartą.', levels: ['6 žodžiai.', '9 žodžiai.', '12 žodžių.', '12 abstrakčių žodžių.', '15 žodžių ir trukdis prieš atgaminimą.', '18 mišrių žodžių ir trukdis.'], run: runRecall }
      },
      {
        id: 'kartojimas', title: 'Paskirstytas kartojimas', sub: 'Kartoti su tarpais: dažniau tai, kas nesiseka.', evidence: 'v',
        evidenceWhy: 'Didelė eksperimentų sintezė ir mokymosi būdų apžvalga rodo, kad kartojimas su tarpais padeda įsiminti; antros metaanalizės čia necituojame. Atskiro dažnesnio nesisekančių kortelių kartojimo poveikio šis įvertinimas neapima.',
        what: '<p>Ta pati valanda mokymosi, padalyta į kelias dienas, paprastai duoda daugiau nei vienas ilgas prisėdimas. Kuo ilgiau reikia prisiminti, tuo ilgesni gali būti tarpai.</p><p><b>Leitnerio dėžutės</b> – paprasta sistema: žinomą kortelę perkeli į tolimesnę dėžutę (kartosi rečiau), nežinomą grąžini į pirmą.</p><p>Atskiras dalykas – formalus mokslas: didelė metaanalizė papildomus mokslo metus sieja su aukštesniais intelekto testų rezultatais. Tai ne kortelių ar paskirstyto kartojimo poveikis.</p>',
        steps: ['Pasidaryk korteles: viename šone klausimas, kitame – trumpas atsakymas.', 'Pirmiausia atsakyk pats, tik tada atversk.', 'Vertink sąžiningai: „beveik“ = nežinojau.', 'I dėžutę kartok kasdien, II – kas 2–3 dienas, III – kartą per savaitę.', 'Kasdien pridėk nedaug naujų kortelių (pvz., 5–10).', 'Ilgas korteles skaidyk į kelias trumpas.'],
        games: [['trukdziai', 'Poros su trukdžiais'], ['vietos', 'Kur kas buvo?'], ['zodle', 'Žodlė']],
        plan: ['1 kaladė (sostinės).', '2 kaladė. Pakartok 1.', 'Sukurk 10 savo kortelių (tikra tema).', '3 kaladė. Savo kortelės.', 'Pakartok 2. Savo kortelės, tik I dėžutė.', '4 kaladė.', 'Pakartok 1 ir 3 be pasiruošimo.', '5 kaladė. +5 naujos savo kortelės.', 'Savo kortelės (I ir II dėžutės).', 'Pakartok 4.', '6 kaladė: atvirkštinė kryptis.', 'Savo kortelės, visos dėžutės.', 'Pakartok 5.', 'Galutinis testas: visos kaladės iš eilės, palygink su pirmu kartu.'],
        measure: '<p>Svarbiausias skaičius – kiek kortelių <b>žinojai iš pirmo karto</b> grįžęs po kelių dienų.</p>',
        mistakes: ['Viską iškali vieną vakarą.', 'Atverti kortelę nepamėginęs prisiminti.', 'Per daug naujų kortelių – krūva auga ir meti.'],
        limits: '<p>Kortelės tinka faktams; supratimui reikia dar ir aiškinti, spręsti uždavinius, taikyti.</p>',
        sources: [
          { ref: 'Cepeda ir kt. (2006), Psychological Bulletin', url: PM(16719566), title: 'Distributed practice in verbal recall tasks: A review and quantitative synthesis', says: '317 eksperimentų sintezė: tinkamiausias tarpas tarp kartojimų priklauso nuo to, po kiek laiko reikės prisiminti – kuo ilgiau, tuo ilgesnis tarpas.' },
          SRC.dunlosky, SRC.ritchie
        ],
        ex: { goal: 'Kortelės su trimis dėžutėmis: kartoji, kol visos „išmoktos“. Gali imti naujas arba pakartoti ankstesnį rinkinį.', levels: ['6 sostinės.', '8 rečiau prisimenamos sostinės.', '8 elementų simboliai.', '10 angliškų žodžių.', '8 sąvokos ir mąstymo spąstai.', '12 kortelių atvirkštine kryptimi.'], run: runLeitner }
      }
    ]
  });
})();
