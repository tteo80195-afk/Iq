/* Žodžių paieška (išbraukymai) — teminiai žodžiai paslėpti raidžių lentelėje. */
(function () {
  'use strict';
  const THEMES = [
    ['Gyvūnai', 'KATĖ ŠUO ARKLYS KARVĖ KIAULĖ AVIS OŽKA VILKAS LAPĖ KIŠKIS MEŠKA ELNIAS ŠERNAS VOVERĖ EŽYS PELĖ BEBRAS LŪŠIS STIRNA BRIEDIS'],
    ['Paukščiai', 'GANDRAS GEGUTĖ VARNA ŽVIRBLIS GENYS PELĖDA GULBĖ GERVĖ GARNYS ERELIS VANAGAS KREGŽDĖ ZYLĖ SNIEGENA BALANDIS ŠARKA VOLUNGĖ PEMPĖ ANTIS ŽĄSIS'],
    ['Vaisiai ir uogos', 'OBUOLYS KRIAUŠĖ SLYVA VYŠNIA BRAŠKĖ AVIETĖ MĖLYNĖ SPANGUOLĖ BANANAS CITRINA APELSINAS VYNUOGĖ ARBŪZAS MELIONAS ANANASAS KIVIS PERSIKAS ABRIKOSAS GERVUOGĖ SERBENTAS'],
    ['Daržovės', 'BULVĖ MORKA SVOGŪNAS AGURKAS POMIDORAS KOPŪSTAS ČESNAKAS RIDIKĖLIS BUROKĖLIS ŽIRNIS PUPA KUKURŪZAS MOLIŪGAS CUKINIJA PAPRIKA SALOTOS ŠPINATAI PORAS SALIERAS RIDIKAS'],
    ['Lietuvos miestai', 'VILNIUS KAUNAS KLAIPĖDA ŠIAULIAI PANEVĖŽYS ALYTUS MARIJAMPOLĖ UTENA TELŠIAI TAURAGĖ KĖDAINIAI PALANGA TRAKAI BIRŽAI ROKIŠKIS KRETINGA JONAVA ŠILUTĖ NERINGA PLUNGĖ ANYKŠČIAI'],
    ['Lietuvos upės ir ežerai', 'NEMUNAS NERIS VILNIA NEVĖŽIS ŠVENTOJI DUBYSA MINIJA JŪRA DANĖ MERKYS ŠEŠUPĖ VIRVYTĖ MŪŠA LĖVUO ŽEIMENA DRŪKŠIAI PLATELIAI GALVĖ TAURAGNAS ASVEJA'],
    ['Profesijos', 'GYDYTOJAS MOKYTOJAS VIRĖJAS VAIRUOTOJAS ŪKININKAS KALVIS DAILIDĖ SIUVĖJAS KIRPĖJAS PARDAVĖJAS RAŠYTOJAS AKTORIUS LAKŪNAS JŪREIVIS KAPITONAS INŽINIERIUS ARCHITEKTAS VETERINARAS TEISĖJAS ADVOKATAS PAŠTININKAS ŽVEJYS PIEMUO KASININKAS'],
    ['Sportas', 'FUTBOLAS KREPŠINIS TENISAS BOKSAS IMTYNĖS PLAUKIMAS BĖGIMAS ŠUOLIS IRKLAVIMAS TINKLINIS RANKINIS DVIRATIS SLIDĖS ŠACHMATAI GOLFAS DZIUDO KARATĖ BEISBOLAS JOJIMAS FECHTAVIMAS'],
    ['Gamta', 'MIŠKAS UPĖ EŽERAS JŪRA KALNAS PIEVA LAUKAS PELKĖ SLĖNIS KOPA UOLA OLA SALA KRANTAS ŠALTINIS KRIOKLYS GIRIA ĮLANKA DYKUMA LEDYNAS'],
    ['Orai', 'SAULĖ LIETUS SNIEGAS VĖJAS ŽAIBAS GRIAUSTINIS AUDRA RŪKAS RASA ŠALNA KRUŠA DEBESIS VAIVORYKŠTĖ PŪGA ŠALTIS ŠILUMA LIŪTIS SPEIGAS ATLYDYS VIESULAS'],
    ['Virtuvė', 'PUODAS KEPTUVĖ LĖKŠTĖ PUODELIS ŠAUKŠTAS ŠAKUTĖ PEILIS DUBUO ĄSOTIS STIKLINĖ VIRDULYS ORKAITĖ VIRYKLĖ ŠALDYTUVAS TARKA SAMTIS SIETELIS DANGTIS PADĖKLAS'],
    ['Drabužiai', 'MARŠKINIAI KELNĖS SUKNELĖ SIJONAS PALTAS STRIUKĖ KEPURĖ ŠALIKAS PIRŠTINĖS KOJINĖS BATAI MEGZTINIS KOSTIUMAS LIEMENĖ PIŽAMA DIRŽAS CHALATAS ŠORTAI'],
    ['Kūno dalys', 'GALVA RANKA KOJA AKIS AUSIS NOSIS BURNA DANTIS LIEŽUVIS PIRŠTAS KAKLAS PETYS KELIS NUGARA PILVAS ALKŪNĖ KULNAS PĖDA DELNAS KAKTA SMAKRAS'],
    ['Šeima ir giminė', 'MOTINA TĖVAS BROLIS SESUO SENELIS MOČIUTĖ DĖDĖ TETA SŪNUS DUKTĖ ANŪKAS ANŪKĖ VYRAS ŽMONA MARTI ŽENTAS UOŠVIS ANYTA PUSBROLIS PUSSESERĖ'],
    ['Transportas', 'AUTOBUSAS TRAUKINYS LĖKTUVAS LAIVAS DVIRATIS AUTOMOBILIS TROLEIBUSAS TRAMVAJUS MOTOCIKLAS SUNKVEŽIMIS TRAKTORIUS VALTIS JACHTA RAKETA PASPIRTUKAS ROGĖS KELTAS'],
    ['Muzikos instrumentai', 'GITARA SMUIKAS BŪGNAS PIANINAS AKORDEONAS KANKLĖS DŪDA TRIMITAS VARGONAI FLEITA ARFA SAKSOFONAS KLARNETAS VIOLONČELĖ KONTRABOSAS BIRBYNĖ SKUDUČIAI TŪBA ARMONIKA KSILOFONAS'],
    ['Mokykla', 'KLASĖ PAMOKA MOKYTOJAS MOKINYS SĄSIUVINIS VADOVĖLIS PIEŠTUKAS TRINTUKAS LINIUOTĖ KUPRINĖ LENTA KREIDA DIENYNAS PAŽYMYS PERTRAUKA ATOSTOGOS SKAMBUTIS KONTROLINIS PENALAS TUŠINUKAS'],
    ['Namai ir baldai', 'STALAS KĖDĖ LOVA SPINTA LENTYNA KOMODA SOFA KRĖSLAS VEIDRODIS KILIMAS UŽUOLAIDA LEMPA SIETYNAS DURYS LANGAS STOGAS LAIPTAI BALKONAS KAMINAS RŪSYS PALĖPĖ'],
    ['Medžiai ir krūmai', 'ĄŽUOLAS BERŽAS EGLĖ PUŠIS KLEVAS LIEPA UOSIS ALKSNIS GLUOSNIS DREBULĖ KAŠTONAS LAZDYNAS KADAGYS ŠERMUKŠNIS PUTINAS GUOBA SKROBLAS TUOPA MAUMEDIS'],
    ['Gėlės', 'ROŽĖ TULPĖ RAMUNĖ RŪTA AGUONA PIENĖ ŽIBUOKLĖ LELIJA RUGIAGĖLĖ SAULĖGRĄŽA NARCIZAS JURGINAS BIJŪNAS LEVANDA ORCHIDĖJA SNIEGUOLĖ VARPELIS ASTRAS GVAZDIKAS'],
    ['Šalys', 'LIETUVA LATVIJA ESTIJA LENKIJA VOKIETIJA PRANCŪZIJA ITALIJA ISPANIJA ANGLIJA GRAIKIJA ŠVEDIJA NORVEGIJA SUOMIJA EGIPTAS KINIJA JAPONIJA INDIJA KANADA BRAZILIJA AIRIJA ČEKIJA VENGRIJA AUSTRIJA'],
    ['Lietuviški patiekalai', 'CEPELINAI KUGELIS VĖDARAI ŠAKOTIS KIBINAI BARŠČIAI BLYNAI DUONA SŪRIS VARŠKĖ GIRA KOŠĖ SRIUBA DEŠRA KUMPIS LAŠINIAI GRYBAI MEDUS SKILANDIS SPURGOS'],
    ['Spalvos', 'RAUDONA ŽALIA MĖLYNA GELTONA JUODA BALTA RUDA PILKA ORANŽINĖ VIOLETINĖ ROŽINĖ ŽYDRA ALYVINĖ AUKSINĖ SIDABRINĖ ŽALSVA RAUSVA GELSVA MELSVA'],
    ['Kosmosas', 'SAULĖ MĖNULIS ŽVAIGŽDĖ PLANETA KOMETA RAKETA MARSAS VENERA JUPITERIS SATURNAS URANAS NEPTŪNAS MERKURIJUS ŽEMĖ ASTEROIDAS GALAKTIKA ORBITA PALYDOVAS METEORITAS ASTRONAUTAS TELESKOPAS'],
    ['Jūra ir pajūris', 'BANGA KRANTAS UOSTAS LAIVAS INKARAS BURĖ ŠVYTURYS ŽUVIS DELFINAS BANGINIS RYKLYS MEDŪZA KRABAS RUONIS GINTARAS KOPA SMĖLIS KRIAUKLĖ JŪREIVIS POTVYNIS ATOSLŪGIS']
  ].map(([n, w]) => ({ n, w: w.split(' ') }));

  // kryptys: → ↓ ↘ ↗ ← ↑ ↖ ↙
  const DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
  const ARROWS = ['→', '↓', '↘', '↗', '←', '↑', '↖', '↙'];
  /* Lygių lentelė: dydis, kryptys, žodžių skaičius, apgaulingi beveik-žodžiai, sąrašo rodymas. */
  const LV = [
    { N: 8, dirs: 2, n: 6, fake: 0, list: 'full' },
    { N: 9, dirs: 3, n: 7, fake: 0, list: 'full' },
    { N: 10, dirs: 4, n: 9, fake: 0, list: 'full' },
    { N: 11, dirs: 6, n: 10, fake: 1, list: 'full' },
    { N: 12, dirs: 8, n: 12, fake: 3, list: 'full' },
    { N: 13, dirs: 8, n: 13, fake: 5, list: 'mask' }
  ];
  // lietuvių kalbos raidžių dažniai (apytiksliai, %) užpildui
  const FREQ = { I: 14, A: 11.5, S: 8, O: 6, R: 5.5, E: 5.5, T: 5.5, N: 5, U: 4.5, K: 4.5, L: 3.5, M: 3.5, D: 2.7, P: 2.6, V: 2.4, J: 2.3, G: 2, Ė: 1.7, B: 1.5, Y: 1.4, Ų: 1.3, Š: 1.2, Ž: .8, Į: .6, Ą: .6, Ū: .5, C: .5, Č: .4, Z: .3, Ę: .2, F: .2, H: .1 };
  const FL = Object.keys(FREQ), FT = FL.reduce((a, k) => a + FREQ[k], 0);
  const randLetter = rnd => { let x = rnd() * FT; for (const k of FL) { x -= FREQ[k]; if (x < 0) return k; } return 'A'; };

  /* Visi žodžio radiniai bet kuria iš 8 krypčių (palindromai neskaičiuojami dukart). */
  function occurrences(G, w) {
    const N = G.length, L = [...w], out = new Map();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (G[r][c] !== L[0]) continue;
      for (const [dr, dc] of DIRS) {
        const er = r + dr * (L.length - 1), ec = c + dc * (L.length - 1);
        if (er < 0 || ec < 0 || er >= N || ec >= N) continue;
        let ok = true;
        for (let i = 1; i < L.length && ok; i++) if (G[r + dr * i][c + dc * i] !== L[i]) ok = false;
        if (ok) { const k = [r * N + c, er * N + ec].sort((a, b) => a - b).join('-'); out.set(k, { r, c, dr, dc }); }
      }
    }
    return [...out.values()];
  }
  function generate(level, task, rnd, themeIdx) {
    const P = LV[level], N = P.N, cnt = P.n + Math.floor(task / 4);
    const dirs = DIRS.slice(0, P.dirs);
    for (let restart = 0; restart < 80; restart++) {
      const th = THEMES[themeIdx != null ? themeIdx : Math.floor(rnd() * THEMES.length)];
      const pool = th.w.filter(w => { const n = [...w].length; return n >= 3 && n <= N; });
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      // žodžiai, kurie nėra vienas kito dalis (ir atbulai)
      const words = [];
      for (const w of pool) {
        if (words.length >= cnt) break;
        const rw = [...w].reverse().join('');
        if (words.some(x => x.includes(w) || w.includes(x) || x.includes(rw) || rw.includes(x))) continue;
        words.push(w);
      }
      if (words.length < cnt) continue;
      const G = Array.from({ length: N }, () => Array(N).fill(null));
      const fixed = Array.from({ length: N }, () => Array(N).fill(false));
      const place = [];
      function tryPut(w, ds, tries, mustOverlap) {
        const L = [...w];
        let best = null;
        for (let t = 0; t < tries; t++) {
          const [dr, dc] = ds[Math.floor(rnd() * ds.length)];
          const r = Math.floor(rnd() * N), c = Math.floor(rnd() * N);
          const er = r + dr * (L.length - 1), ec = c + dc * (L.length - 1);
          if (er < 0 || ec < 0 || er >= N || ec >= N) continue;
          let ov = 0, ok = true;
          for (let i = 0; i < L.length && ok; i++) { const g = G[r + dr * i][c + dc * i]; if (g) { if (g !== L[i]) ok = false; else ov++; } }
          if (!ok || ov === L.length || (mustOverlap && !ov)) continue;
          const s = ov + rnd() * 1.5;
          if (!best || s > best.s) best = { r, c, dr, dc, s, L };
          if (t > tries / 3 && best) break;
        }
        return best;
      }
      let ok = true;
      const sorted = words.slice().sort((a, b) => [...b].length - [...a].length);
      let di = Math.floor(rnd() * dirs.length);
      for (const w of sorted) {
        // kryptys paeiliui, kad žodžiai būtų įvairiomis kryptimis; jei netelpa – bet kuria leistina
        const b = tryPut(w, [dirs[di++ % dirs.length]], 150, false) || tryPut(w, dirs, 400, false);
        if (!b) { ok = false; break; }
        b.L.forEach((ch, i) => { G[b.r + b.dr * i][b.c + b.dc * i] = ch; fixed[b.r + b.dr * i][b.c + b.dc * i] = true; });
        place.push({ w, r: b.r, c: b.c, dr: b.dr, dc: b.dc, n: b.L.length });
      }
      if (!ok) continue;
      // apgaulingi beveik-žodžiai: vienos raidės skirtumas arba be paskutinės raidės
      const fakes = [];
      for (let f = 0, guard = 0; f < P.fake && guard < 60; guard++) {
        const src = [...words[Math.floor(rnd() * words.length)]];
        let v;
        if (src.length >= 5 && rnd() < .4) v = src.slice(0, -1);
        else { v = src.slice(); const i = 1 + Math.floor(rnd() * (v.length - 1)); let x; do { x = randLetter(rnd); } while (x === v[i]); v[i] = x; }
        const b = tryPut(v.join(''), DIRS, 200, false);
        if (!b) continue;
        b.L.forEach((ch, i) => { if (!G[b.r + b.dr * i][b.c + b.dc * i]) G[b.r + b.dr * i][b.c + b.dc * i] = ch; });
        fakes.push(v.join('')); f++;
      }
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!G[r][c]) G[r][c] = randLetter(rnd);
      // taisome atsitiktinius papildomus radinius, keisdami ne žodžių raides
      let good = false;
      for (let pass = 0; pass < 40; pass++) {
        let extra = null;
        for (const p of place) {
          const occ = occurrences(G, p.w);
          const other = occ.find(o => !(o.r === p.r && o.c === p.c && o.dr === p.dr && o.dc === p.dc) && !(o.r === p.r + p.dr * (p.n - 1) && o.c === p.c + p.dc * (p.n - 1) && o.dr === -p.dr && o.dc === -p.dc));
          if (occ.length !== 1 || other) { extra = { p, o: other || occ[0], n: p.n }; break; }
        }
        if (!extra) { good = true; break; }
        const free = [];
        for (let i = 0; i < extra.n; i++) { const r = extra.o.r + extra.o.dr * i, c = extra.o.c + extra.o.dc * i; if (!fixed[r][c]) free.push([r, c]); }
        if (!free.length) break;
        const [r, c] = free[Math.floor(rnd() * free.length)];
        let x; do { x = randLetter(rnd); } while (x === G[r][c]);
        G[r][c] = x;
      }
      if (!good) continue;
      return { theme: th.n, N, G, words: place, fakes, dirs: P.dirs };
    }
    throw new Error('Nepavyko sugeneruoti');
  }

  IQ.register({
    id: 'zodziupaieska',
    name: 'Žodžių paieška',
    cat: 'zodziai',
    zone: 'galvosukiai',
    desc: 'Raidžių lentelėje surask ir išbraukyk visus paslėptus teminius žodžius.',
    skill: 'Regimoji paieška',
    rules: '<p>Lentelėje paslėpti žodžiai iš vienos temos. Rask juos ir pažymėk: <b>vilk pirštu ar pele</b> nuo pirmos iki paskutinės žodžio raidės arba <b>paliesk pirmą, tada paskutinę raidę</b>. Rastas žodis apibraukiamas ir išbraukiamas sąraše. Klaviatūra: rodyklės – judėti, Enter arba tarpas – pažymėti pradžią ir pabaigą.</p>' +
      '<p>Kryptys priklauso nuo lygio: 1 lygis – tik → ir ↓; 2 lygis – dar ↘; 3 lygis – dar ↗; 4 lygis – ir atbulai ← ↑; 5–6 lygiai – visos 8 kryptys, įskaitant atbulines įstrižaines. Nuo 4 lygio lentelėje yra apgaulingų „beveik žodžių“ (viena raide skiriasi arba trūksta paskutinės raidės). 6 lygyje sąraše matyti tik pirmoji raidė ir ilgis.</p>' +
      '<p>Kiekvienas žodis lentelėje yra lygiai vieną kartą. Rezultatas – laikas.</p>',
    fmt: v => { const s = Math.round(v / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, lowerBetter: true,
    icon: '<rect x="5" y="5" width="30" height="30" rx="4"/><path d="M11 13h18" stroke-width="5" opacity=".35"/><path d="M11 29l16-14" stroke-width="5" opacity=".35"/><circle cx="12" cy="22" r="1.4" fill="currentColor"/><circle cx="20" cy="22" r="1.4" fill="currentColor"/><circle cx="28" cy="22" r="1.4" fill="currentColor"/>',
    brain: {
      r: ['occipital', 'parietal', 'temporal'], a: 'gs', a2: 'gc',
      about: 'Žodžių paieška – regimosios paieškos užduotis: akimis sistemingai peržiūri raidžių lentelę, kol atpažįsti žinomą raidžių seką. Lavinamas regimasis skenavimas, dėmesio nukreipimas ir gebėjimas nepasiduoti trukdžiams (panašioms raidėms ir „beveik žodžiams“), o žodžių atpažinimas remiasi žodynu. Tai praverčia greitai peržvelgiant tekstą, ieškant klaidų ar informacijos lentelėse.',
      how: 'Raidžių formas atpažįsta pakaušinė skiltis (kairiojoje smilkininės ir pakaušinės skilties sandūroje yra vadinamoji žodžio formos sritis), dėmesio judėjimą po lentelę valdo momeninė skiltis ir kaktinės skilties akių judesių laukai, o žodžio reikšmė atpažįstama smilkininėje skiltyje. Tai daugiausia regimojo apdorojimo ir dėmesio greičio užduotis; įprotis jas spręsti nepakeičia kitų gebėjimų.',
      tip: 'Ieškok ne viso žodžio, o retesnės jo raidės (pvz., Ž, Č, Ū, Y) – jų lentelėje mažiau. Peržiūrėk lentelę sistemingai: eilutėmis, paskui stulpeliais, tada įstrižainėmis, ir neužmiršk atbulinių krypčių aukštesniuose lygiuose.',
      similar: ['schulte', 'zvilgsnis', 'kryziazodis', 'anagramos'],
      tiers: ['Randi žodžius, einančius iš kairės į dešinę ir žemyn, – sistemingas peržiūrėjimas jau veikia.',
        'Randi ir įstrižus žodžius mažesnėje lentelėje – akys jau „skenuoja“ keliomis kryptimis.',
        'Atbuliniai žodžiai nebetrukdo – gebi ieškoti ne tik įprasta skaitymo kryptimi. Geras regimosios paieškos lankstumas.',
        'Visos 8 kryptys ir apgaulingi beveik-žodžiai – reikia kantraus ir tikslaus dėmesio. Tvirtas regimasis dėmesys.',
        'Didelėje lentelėje randi žodžius žinodamas tik pirmąją raidę ir ilgį – derini greitą paiešką su žodynu. Išskirtinis rezultatas.']
    },
    THEMES, LV, generate, occurrences,
    start(root, api) {
      const { h } = IQ;
      IQ.css('zodziupaieska', `
        .zp{width:min(980px,100%);display:grid;gap:16px;align-items:start;justify-items:center}
        @media(min-width:860px){.zp{grid-template-columns:auto minmax(240px,1fr);justify-items:stretch}}
        .zp-board{position:relative;touch-action:none;user-select:none;-webkit-user-select:none;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:6px;justify-self:center}
        .zp-grid{display:grid;position:relative}
        .zp-c{width:var(--cs);height:var(--cs);display:grid;place-items:center;font-weight:700;font-size:calc(var(--cs)*.55);line-height:1;position:relative;z-index:1}
        .zp-c.anc{background:var(--accent2);border-radius:50%;color:#121826}
        .zp-c.kf{outline:2px solid var(--brand);outline-offset:-2px;border-radius:6px}
        .zp-svg{position:absolute;inset:6px;pointer-events:none;z-index:0;overflow:visible}
        .zp-svg line{stroke-linecap:round;stroke-width:.78}
        .zp-side{display:flex;flex-direction:column;gap:10px;width:100%;max-width:560px}
        .zp-theme{font-weight:700;font-size:18px}
        .zp-theme span{font-weight:400;color:var(--muted);font-size:14px;margin-left:6px}
        .zp-list{display:flex;flex-wrap:wrap;gap:6px}
        .zp-w{padding:5px 10px;border-radius:999px;background:var(--card);border:1px solid var(--line);font-weight:600;letter-spacing:.04em;font-size:15px}
        .zp-w.f{text-decoration:line-through;text-decoration-thickness:2px;color:var(--muted);background:color-mix(in srgb,var(--wc) 22%,var(--card));border-color:var(--wc)}
        .zp-msg{min-height:1.4em;color:var(--muted);font-size:14px}`);
      const L = api.level;
      const P = generate(L, api.task, IQ.seeded((Math.random() * 4294967296) >>> 0));
      const { N, G, words } = P;
      root._ws = P;
      const COLORS = ['#ff5a3c', '#1d3ec7', '#15925a', '#e8a100', '#9b3fd6', '#d6127e', '#0e9f8e', '#c8231a'];
      const found = new Set();
      const cs = `min(44px, calc((min(100vw, 560px) - 46px) / ${N}))`;
      const grid = h('div', { class: 'zp-grid', style: { gridTemplateColumns: `repeat(${N}, var(--cs))` } });
      const cells = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const e = h('div', { class: 'zp-c' }, G[r][c]); cells.push(e); grid.append(e); }
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'zp-svg'); svg.setAttribute('viewBox', `0 0 ${N} ${N}`); svg.setAttribute('preserveAspectRatio', 'none');
      svg.style.width = `calc(var(--cs) * ${N})`; svg.style.height = `calc(var(--cs) * ${N})`;
      const board = h('div', { class: 'zp-board', style: { '--cs': cs } }, grid);
      board.append(svg);
      const mkLine = (col, op) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('stroke', col); l.setAttribute('stroke-opacity', op); return l; };
      const sel = mkLine('var(--brand)', .35); sel.style.display = 'none'; svg.append(sel);
      const setLine = (l, a, b) => { l.setAttribute('x1', a[1] + .5); l.setAttribute('y1', a[0] + .5); l.setAttribute('x2', b[1] + .5); l.setAttribute('y2', b[0] + .5); };
      const chips = words.map((p, i) => {
        p.i = i; p.col = COLORS[i % COLORS.length];
        const L0 = [...p.w];
        return h('span', { class: 'zp-w', style: { '--wc': p.col } }, LV[L].list === 'mask' ? L0[0] + '•'.repeat(L0.length - 1) : p.w);
      });
      const msg = h('div', { class: 'zp-msg', 'aria-live': 'polite' }, LV[L].list === 'mask' ? 'Sąraše – tik pirmoji raidė ir ilgis.' : '');
      const dirTxt = ARROWS.slice(0, P.dirs).join(' ');
      root.append(h('div', { class: 'zp' }, board,
        h('div', { class: 'zp-side' }, h('div', { class: 'zp-theme' }, P.theme, h('span', null, 'Kryptys: ' + dirTxt)), h('div', { class: 'zp-list' }, chips), msg)));
      const t0 = Date.now(); let done = false;
      function status() {
        if (done) return;
        const s = Math.round((Date.now() - t0) / 1000);
        api.status(`Rasta ${found.size}/${words.length} · Laikas ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
      }
      // atkarpos tikrinimas
      function segment(a, b) {
        const dr = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]);
        const len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        if (!(dr === 0 || dc === 0 || Math.abs(b[0] - a[0]) === Math.abs(b[1] - a[1]))) return null;
        return Array.from({ length: len + 1 }, (_, i) => [a[0] + dr * i, a[1] + dc * i]);
      }
      function check(a, b) {
        const seg = segment(a, b); if (!seg || seg.length < 2) return false;
        const s = seg.map(([r, c]) => G[r][c]).join(''), rs = [...s].reverse().join('');
        const p = words.find(w => !found.has(w.i) && (w.w === s || w.w === rs) &&
          ((w.r === a[0] && w.c === a[1]) || (w.r === b[0] && w.c === b[1])) &&
          seg.length === w.n);
        if (!p) {
          if (words.some(w => found.has(w.i) && (w.w === s || w.w === rs))) msg.textContent = 'Šis žodis jau rastas.';
          else { msg.textContent = LV[L].fake && s.length > 2 ? 'Ne – gal tai apgaulingas beveik-žodis?' : 'Tokio žodžio sąraše nėra.'; }
          return false;
        }
        found.add(p.i);
        const ln = mkLine(p.col, .45); setLine(ln, [p.r, p.c], [p.r + p.dr * (p.n - 1), p.c + p.dc * (p.n - 1)]);
        svg.insertBefore(ln, sel);
        chips[p.i].classList.add('f'); chips[p.i].textContent = p.w;
        msg.textContent = 'Rasta: ' + p.w;
        status();
        if (found.size === words.length) {
          done = true;
          const ms = Date.now() - t0, sec = Math.round(ms / 1000);
          api.after(350, () => api.win(`Rasti visi žodžiai (${words.length}) per ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}.`, ms));
        }
        return true;
      }
      // rodyklės pritraukimas prie 8 krypčių
      function snap(a, r, c) {
        const dr = r - a[0], dc = c - a[1];
        if (!dr && !dc) return a;
        const ang = Math.atan2(dr, dc), o = Math.round(ang / (Math.PI / 4));
        const v = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]][(o + 8) % 8];
        let len = v[0] && v[1] ? Math.round((Math.abs(dr) + Math.abs(dc)) / 2) : Math.max(Math.abs(dr), Math.abs(dc));
        while (len > 0) { const er = a[0] + v[0] * len, ec = a[1] + v[1] * len; if (er >= 0 && ec >= 0 && er < N && ec < N) break; len--; }
        return [a[0] + v[0] * len, a[1] + v[1] * len];
      }
      function cellAt(x, y) {
        const rc = grid.getBoundingClientRect();
        const c = Math.floor((x - rc.left) / (rc.width / N)), r = Math.floor((y - rc.top) / (rc.height / N));
        return [Math.max(0, Math.min(N - 1, r)), Math.max(0, Math.min(N - 1, c))];
      }
      let anchor = null, drag = null;
      function setAnchor(a) {
        cells.forEach(e => e.classList.remove('anc'));
        anchor = a; if (a) cells[a[0] * N + a[1]].classList.add('anc');
      }
      board.addEventListener('pointerdown', e => {
        if (done || api.ended) return;
        e.preventDefault();
        try { board.setPointerCapture(e.pointerId); } catch (_) { }
        const p = cellAt(e.clientX, e.clientY);
        drag = { a: p, b: p, moved: false };
        sel.style.display = ''; setLine(sel, p, p);
      });
      board.addEventListener('pointermove', e => {
        if (!drag) return;
        const p = cellAt(e.clientX, e.clientY), b = snap(drag.a, p[0], p[1]);
        if (b[0] !== drag.a[0] || b[1] !== drag.a[1]) drag.moved = true;
        drag.b = b; setLine(sel, drag.a, b);
      });
      function up() {
        if (!drag) return;
        const d = drag; drag = null; sel.style.display = 'none';
        if (d.moved) { setAnchor(null); check(d.a, d.b); return; }
        // palietimas: pirmas – pradžia, antras – pabaiga
        if (anchor && (anchor[0] !== d.a[0] || anchor[1] !== d.a[1])) {
          const seg = segment(anchor, d.a);
          if (seg) { const a = anchor; setAnchor(null); check(a, d.a); return; }
        }
        if (anchor && anchor[0] === d.a[0] && anchor[1] === d.a[1]) setAnchor(null); else setAnchor(d.a);
      }
      board.addEventListener('pointerup', up);
      board.addEventListener('pointercancel', () => { drag = null; sel.style.display = 'none'; });
      // klaviatūra
      let kc = null;
      api.key(e => {
        if (done || api.ended) return;
        const tg = e.target && e.target.tagName; if (tg === 'SELECT' || tg === 'INPUT') return;
        const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
        if (mv) {
          e.preventDefault();
          if (kc) cells[kc[0] * N + kc[1]].classList.remove('kf');
          kc = kc ? [Math.max(0, Math.min(N - 1, kc[0] + mv[0])), Math.max(0, Math.min(N - 1, kc[1] + mv[1]))] : [0, 0];
          cells[kc[0] * N + kc[1]].classList.add('kf');
          if (anchor) { const b = segment(anchor, kc) ? kc : null; sel.style.display = b ? '' : 'none'; if (b) setLine(sel, anchor, b); }
        } else if ((e.key === 'Enter' || e.key === ' ') && kc) {
          e.preventDefault();
          if (anchor && (anchor[0] !== kc[0] || anchor[1] !== kc[1]) && segment(anchor, kc)) { const a = anchor; setAnchor(null); sel.style.display = 'none'; check(a, kc); }
          else setAnchor(anchor && anchor[0] === kc[0] && anchor[1] === kc[1] ? null : kc);
        }
      });
      api.every(1000, status);
      status();
    }
  });
})();
