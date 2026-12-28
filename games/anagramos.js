/* Anagramos — sudėliok lietuvišką žodį iš sumaišytų raidžių. */
IQ.register({
  id: 'anagramos',
  name: 'Anagramos',
  cat: 'zodziai',
  desc: 'Per 2 minutes sudėliok kuo daugiau žodžių iš sumaišytų raidžių.',
  skill: 'Žodžių atpažinimas',
  rules: '<p>Iš sumaišytų raidžių sudėliok lietuvišką daiktavardį. Spausk raides iš eilės (arba rink jas klaviatūra; ĄČĘĖĮŠŲŪ — klavišai 1–8, Ž — „=“, jei neturi lietuviškos klaviatūros). Paspaudus sudėtą raidę, ji grįžta atgal; Backspace grąžina paskutinę.</p>' +
    '<p>„Maišyti“ (tarpas) sumaišo likusias raides, „Užuomina“ įstato kitą teisingą raidę (3 užuominos per užduotį), „Kitas“ praleidžia žodį. Tinka ir kitas žodis iš tų pačių raidžių, jei jis yra žaidimo žodyne.</p>' +
    '<p>Užduotis trunka 2 minutes; tikslas — išspręsti nurodytą žodžių skaičių. Aukštesniuose lygiuose žodžiai ilgesni (nuo 4 iki 10 raidžių) ir retesni, tema nebenurodoma.</p>',
  unit: 'žodž.',
  icon: '<rect x="4" y="14" width="9" height="12" rx="2"/><rect x="15.5" y="14" width="9" height="12" rx="2"/><rect x="27" y="14" width="9" height="12" rx="2"/><path d="M8 9c4-4 20-4 24 0M32 31c-4 4-20 4-24 0"/>',
  start(root, api) {
    const { h } = IQ;
    const W = {
      'Gyvūnai': ['KATĖ OŽKA AVIS PELĖ LAPĖ EŽYS KARVĖ VILKAS MEŠKA KIŠKIS ZUIKIS ARKLYS KIAULĖ VIŠTA ANTIS ŽĄSIS GAIDYS VOVERĖ ŽUVIS BITĖ MUSĖ VORAS VARLĖ ŽIRAFA ZEBRAS LIŪTAS TIGRAS DRAMBLYS',
        'BRIEDIS ELNIAS STIRNA ŠERNAS BEBRAS LŪŠIS BARSUKAS KURMIS ASILAS TRIUŠIS VĖŽLYS DELFINAS BANGINIS KROKODILAS BEŽDŽIONĖ UODAS ŽIOGAS DRUGELIS SKRUZDĖLĖ BORUŽĖ GYVATĖ ŽIURKĖ KUMELĖ AVINAS ĖRIUKAS VERŠIS',
        'KUPRANUGARIS ŠEŠKAS KIAUNĖ ŪDRA RUONIS RYKLYS STUMBRAS ŠIKŠNOSPARNIS RAGANOSIS BEGEMOTAS LEOPARDAS KENGŪRA JAUTIS BULIUS'],
      'Paukščiai': ['VARNA GULBĖ GANDRAS PELĖDA BALANDIS PAPŪGA GEGUTĖ ŽVIRBLIS',
        'GENYS ERELIS KREGŽDĖ ŠARKA GERVĖ PINGVINAS STRUTIS VYTURYS ZYLĖ KALAKUTAS',
        'LAKŠTINGALA PEMPĖ KUOSA GARNYS STRAZDAS SAKALAS VANAGAS DAGILIS'],
      'Maistas': ['DUONA SŪRIS PIENAS MĖSA MEDUS SRIUBA KOŠĖ BLYNAS PYRAGAS TORTAS SALDAINIS ŠOKOLADAS ARBATA KAVA SULTYS SVIESTAS CUKRUS DRUSKA',
        'SAUSAINIS KIAUŠINIS DEŠRA KUGELIS CEPELINAS BANDELĖ JOGURTAS MAKARONAI VARŠKĖ GRIETINĖ KEFYRAS SPURGA VAFLIS ALUS',
        'RIESTAINIS ŠALTIBARŠČIAI KIBINAS ŠAKOTIS VĖDARAI SKILANDIS BALANDĖLIAI KASTINYS GIRA'],
      'Vaisiai ir daržovės': ['OBUOLYS KRIAUŠĖ SLYVA VYŠNIA BRAŠKĖ CITRINA BANANAS ARBŪZAS AGURKAS POMIDORAS MORKA BULVĖ KOPŪSTAS SVOGŪNAS UOGA',
        'AVIETĖ MĖLYNĖ APELSINAS ČESNAKAS BUROKĖLIS RIDIKAS MOLIŪGAS ŽIRNIS PUPA RIEŠUTAS SERBENTAS AGRASTAS PERSIKAS VYNUOGĖ',
        'SPANGUOLĖ BRUKNĖ ŽEMUOGĖ ŠPINATAS SALOTOS PETRAŽOLĖ KRIENAS CUKINIJA BAKLAŽANAS ANANASAS'],
      'Namai': ['STALAS KĖDĖ LOVA SPINTA LANGAS DURYS SIENA STOGAS LEMPA KILIMAS PAGALVĖ PEILIS PUODAS ŠAUKŠTAS ŠAKUTĖ LĖKŠTĖ RAKTAS ŽVAKĖ VIRTUVĖ KAMBARYS DĖŽĖ',
        'LENTYNA KAMINAS VEIDRODIS LAIKRODIS ANTKLODĖ KEPTUVĖ PUODELIS SPYNA TELEFONAS VONIA ŠLUOTA KIBIRAS UŽUOLAIDA KOMODA FOTELIS SOFA',
        'ŠALDYTUVAS TELEVIZORIUS KOMPIUTERIS ORKAITĖ PALANGĖ SLENKSTIS PALĖPĖ RŪSYS LAIPTAI'],
      'Gamta': ['SAULĖ MĖNULIS ŽVAIGŽDĖ DANGUS DEBESIS LIETUS SNIEGAS VĖJAS MIŠKAS MEDIS PIEVA EŽERAS JŪRA KALNAS SALA AKMUO UGNIS LEDAS ŽEMĖ ORAS',
        'BANGA SMĖLIS RŪKAS PELKĖ SLĖNIS DYKUMA ŠALTINIS PERKŪNAS ŽAIBAS AUDRA VĖTRA ŠALNA RASA KALVA KRANTAS UPELIS UOLA KOPA PŪGA',
        'VAIVORYKŠTĖ KRIOKLYS UGNIKALNIS PUSIASALIS ŽEMYNAS VANDENYNAS LEDYNAS PRIEBLANDA SAULĖLYDIS SAULĖTEKIS'],
      'Augalai': ['ĄŽUOLAS BERŽAS PUŠIS EGLĖ KLEVAS LIEPA ROŽĖ TULPĖ RAMUNĖ ŽOLĖ GĖLĖ ŠAKA',
        'UOSIS GLUOSNIS KAŠTONAS LELIJA DOBILAS PIENĖ ALKSNIS PAPARTIS DILGĖLĖ ŽIBUOKLĖ LAZDYNAS GILĖ',
        'SAULĖGRĄŽA RUGIAGĖLĖ ŠERMUKŠNIS KADAGYS PUTINAS ŠALAVIJAS KIAULPIENĖ PAKALNUTĖ'],
      'Profesijos': ['MOKYTOJAS GYDYTOJAS VAIRUOTOJAS VIRĖJAS POLICININKAS PILOTAS ŪKININKAS DAILININKAS AKTORIUS',
        'KIRPĖJAS GAISRININKAS PARDAVĖJAS STATYBININKAS RAŠYTOJAS MUZIKANTAS TEISĖJAS ADVOKATAS SLAUGYTOJA ŽVEJYS JŪREIVIS PAŠTININKAS KALVIS POETAS',
        'INŽINIERIUS PROGRAMUOTOJAS ARCHITEKTAS ŽURNALISTAS BIBLIOTEKININKAS VETERINARAS ELEKTRIKAS BUHALTERIS ODONTOLOGAS ASTRONAUTAS MEDŽIOTOJAS'],
      'Transportas': ['AUTOBUSAS TRAUKINYS LĖKTUVAS LAIVAS VALTIS DVIRATIS MAŠINA',
        'AUTOMOBILIS TROLEIBUSAS MOTOCIKLAS TRAKTORIUS SUNKVEŽIMIS TRAMVAJUS RAKETA KELTAS JACHTA ROGĖS VEŽIMAS PASPIRTUKAS BURĖ',
        'SRAIGTASPARNIS LOKOMOTYVAS EKSKAVATORIUS KATAMARANAS MIKROAUTOBUSAS DIRIŽABLIS'],
      'Kūnas': ['GALVA AKIS AUSIS NOSIS BURNA DANTIS RANKA KOJA PIRŠTAS PILVAS NUGARA ŠIRDIS VEIDAS PLAUKAI',
        'LIEŽUVIS KAKLAS PETYS NAGAS KELIS PĖDA KAULAS KAKTA SMAKRAS ALKŪNĖ ANTAKIS KULNAS SKRANDIS',
        'SKRUOSTAS BLAKSTIENA PLAUČIAI KEPENYS SMEGENYS INKSTAS RIEŠAS KRŪTINĖ ŠLAUNIS STUBURAS DILBIS'],
      'Mokykla': ['KNYGA PIEŠTUKAS SĄSIUVINIS KUPRINĖ LENTA KLASĖ PAMOKA MOKINYS RAIDĖ',
        'TUŠINUKAS LINIUOTĖ TRINTUKAS KREIDA PERTRAUKA VADOVĖLIS ŽODYNAS EGZAMINAS PAŽYMYS ATOSTOGOS ABĖCĖLĖ SKAIČIUS',
        'ŽEMĖLAPIS GAUBLYS DIENYNAS SKAIČIUOTUVAS MIKROSKOPAS ENCIKLOPEDIJA PENALAS LABORATORIJA'],
      'Sportas': ['FUTBOLAS KREPŠINIS TENISAS KAMUOLYS VARTAI MEDALIS SLIDĖS PLAUKIMAS BĖGIMAS',
        'TINKLINIS ŠACHMATAI KREPŠYS TAURĖ ČEMPIONAS TRENERIS STADIONAS PAČIŪŽOS RANKINIS BOKSAS IMTYNĖS',
        'DVIRATININKAS OLIMPIADA BADMINTONAS MARATONAS GIMNASTIKA ALPINIZMAS BIATLONAS'],
      'Drabužiai': ['KEPURĖ ŠALIKAS PALTAS STRIUKĖ SUKNELĖ SIJONAS KELNĖS BATAI KOJINĖS MARŠKINIAI',
        'PIRŠTINĖS DIRŽAS MEGZTINIS LIETPALTIS PIŽAMA KOSTIUMAS KASPINAS ŠORTAI SAGA',
        'LIEMENĖ APYRANKĖ KAKLARAIŠTIS ŠLEPETĖS SANDALAI KOMBINEZONAS'],
      'Šeima': ['MAMA TĖTIS SESUO BROLIS SENELIS MOČIUTĖ VAIKAS ŠEIMA',
        'DĖDĖ TETA SŪNUS DUKRA ANŪKAS KŪDIKIS',
        'PUSBROLIS PUSSESERĖ PROSENELIS GIMINAITIS'],
    };
    IQ.css('anagramos', `
      .an-wrap{width:min(600px,96vw);display:flex;flex-direction:column;gap:14px;align-items:center}
      .an-bar{height:8px;width:100%;background:var(--card2);border-radius:9px;overflow:hidden}
      .an-bar i{display:block;height:100%;background:var(--brand);border-radius:9px}
      .an-row{display:flex;gap:4px;justify-content:center;flex-wrap:nowrap;touch-action:manipulation;user-select:none}
      .an-s,.an-t{width:clamp(24px,7.8vw,50px);height:clamp(40px,11vw,56px);border-radius:10px;font-size:clamp(18px,5.6vw,28px);font-weight:800;padding:0;display:grid;place-items:center}
      .an-s{border:2px dashed var(--line);background:var(--card)}
      .an-s.f{border-style:solid;border-color:var(--brand)}
      .an-s.lk{background:var(--brand2);border-color:var(--brand)}
      .an-row.ok .an-s{border-color:var(--good);background:color-mix(in srgb,var(--good) 20%,var(--card))}
      .an-row.bad .an-s{border-color:var(--bad)}
      .an-t{border:1.5px solid var(--line);background:var(--card2)}
      .an-t.used{visibility:hidden}
      .an-msg{min-height:1.5em;font-weight:600;text-align:center}`);
    const L = api.level, T = api.task, TIME = 120000;
    const LV = [
      { len: [4, 4], tiers: [0, 1], need: 4, topic: 1 },
      { len: [5, 5], tiers: [0, 1], need: 4, topic: 1 },
      { len: [6, 6], tiers: [0, 1], need: 4, topic: 1 },
      { len: [7, 7], tiers: [0, 1, 2], need: 3, topic: 0 },
      { len: [8, 8], tiers: [0, 1, 2], need: 3, topic: 0 },
      { len: [9, 10], tiers: [1, 2], need: 3, topic: 0 }][L];
    const NEED = LV.need + (T >= 5 ? 1 : 0);
    const ALL = new Set(), pool = [];
    for (const [t, tiers] of Object.entries(W)) tiers.forEach((s, ti) => s.split(' ').forEach(w => { ALL.add(w); const n = [...w].length; if (LV.tiers.includes(ti) && n >= LV.len[0] && n <= LV.len[1]) pool.push({ w, t }); }));
    const sortKey = w => [...w].sort().join('');
    root._pool = pool; root._all = ALL;
    const PHYS = { '1': 'Ą', '2': 'Č', '3': 'Ę', '4': 'Ė', '5': 'Į', '6': 'Š', '7': 'Ų', '8': 'Ū', '=': 'Ž' };
    const order = IQ.shuffle(pool.slice());
    let wi = 0, cur, tiles, slots, hints = 3, solved = 0, running = false, t0 = 0, lock = false;
    function scramble(w) {
      const k = sortKey(w), letters = [...w];
      for (let i = 0; i < 50; i++) { const s = IQ.shuffle(letters.slice()).join(''); if (!(ALL.has(s) && sortKey(s) === k) && s !== w) return [...s]; }
      return letters.reverse();
    }
    root._scramble = scramble; root._cur = () => cur;
    const bar = h('div', { class: 'an-bar' }, h('i', { style: { width: '100%' } }));
    const topic = h('div', { class: 'note' });
    const slotRow = h('div', { class: 'an-row', 'aria-live': 'polite' });
    const tileRow = h('div', { class: 'an-row' });
    const msg = h('div', { class: 'an-msg' });
    const hintB = h('button', { class: 'btn alt', onclick: hint }, 'Užuomina (3)');
    const game = h('div', { class: 'an-wrap' }, bar, topic, slotRow, tileRow, msg,
      h('div', { class: 'row' }, h('button', { class: 'btn alt', onclick: shuffleLeft }, 'Maišyti'), hintB, h('button', { class: 'btn alt', onclick: skip }, 'Kitas')));
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', maxWidth: '440px' } },
      h('p', { style: { margin: '0 0 6px' } }, h('b', null, 'Tikslas: '), `sudėliok ${NEED} žodžius per 2 minutes.`),
      h('p', { class: 'note', style: { margin: '0 0 12px' } }, `Žodžiai iš ${LV.len[0] === LV.len[1] ? LV.len[0] : LV.len[0] + '–' + LV.len[1]} raidžių${LV.topic ? ', rodoma tema' : ''}.`),
      h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 30px' }, onclick: begin }, 'Pradėti'));
    root.append(intro);
    api.status(`Tikslas: ${NEED} žodžiai per 2 min.`);
    function begin() { if (running || api.ended) return; intro.remove(); root.append(game); running = true; t0 = Date.now(); next(); api.every(200, tick); }
    function tick() {
      if (!running) return;
      const left = Math.max(0, TIME - (Date.now() - t0));
      bar.firstChild.style.width = (left / TIME * 100) + '%';
      api.status(`Liko ${Math.ceil(left / 1000)} s · Sudėliota: ${solved}/${NEED}`);
      if (left <= 0) finish();
    }
    function next() {
      cur = order[wi++ % order.length]; lock = false;
      tiles = scramble(cur.w).map(ch => ({ ch, used: false }));
      slots = tiles.map(() => null); // {ti, lk}
      topic.textContent = LV.topic ? 'Tema: ' + cur.t : `Žodis iš ${tiles.length} raidžių`;
      msg.textContent = ''; draw();
    }
    function draw() {
      slotRow.innerHTML = ''; slotRow.className = 'an-row'; tileRow.innerHTML = '';
      slots.forEach((s, i) => slotRow.append(h('button', { class: 'an-s' + (s ? ' f' : '') + (s && s.lk ? ' lk' : ''), onclick: () => unplace(i), 'aria-label': s ? tiles[s.ti].ch : 'tuščia' }, s ? tiles[s.ti].ch : '')));
      tiles.forEach((t, i) => tileRow.append(h('button', { class: 'an-t' + (t.used ? ' used' : ''), onclick: () => place(i), 'aria-label': t.ch }, t.ch)));
      hintB.textContent = `Užuomina (${hints})`; hintB.disabled = !hints;
    }
    function place(i) {
      if (!running || lock || tiles[i].used) return;
      const s = slots.indexOf(null); if (s < 0) return;
      slots[s] = { ti: i }; tiles[i].used = true; draw(); check();
    }
    function unplace(i) {
      if (!running || lock || !slots[i] || slots[i].lk) return;
      tiles[slots[i].ti].used = false; slots[i] = null; msg.textContent = ''; draw();
    }
    function check() {
      if (slots.includes(null)) return;
      const w = slots.map(s => tiles[s.ti].ch).join('');
      if (w === cur.w || ALL.has(w)) {
        solved++; lock = true; draw(); slotRow.classList.add('ok');
        msg.textContent = w === cur.w ? 'Teisingai!' : `Teisingai! (tiko ir ${cur.w})`;
        if (solved >= NEED) { api.after(500, finish); return; }
        api.after(650, () => { if (running) next(); });
      } else { slotRow.classList.add('bad'); msg.textContent = 'Tokio žodžio žodyne nėra — pakeisk raides.'; }
    }
    function shuffleLeft() {
      if (!running || lock) return;
      const free = tiles.filter(t => !t.used), sh = IQ.shuffle(free.map(t => t.ch));
      free.forEach((t, i) => t.ch = sh[i]); draw();
    }
    function hint() {
      if (!running || lock || !hints) return;
      const target = [...cur.w];
      let i = slots.findIndex((s, k) => !s || tiles[s.ti].ch !== target[k]);
      if (i < 0) return;
      for (let k = i; k < slots.length; k++) if (slots[k] && !slots[k].lk) { tiles[slots[k].ti].used = false; slots[k] = null; }
      const ti = tiles.findIndex(t => !t.used && t.ch === target[i]);
      if (ti < 0) return;
      hints--; slots[i] = { ti, lk: 1 }; tiles[ti].used = true; msg.textContent = ''; draw(); check();
    }
    function skip() {
      if (!running || lock) return;
      lock = true; msg.textContent = 'Žodis buvo: ' + cur.w;
      api.after(1100, () => { if (running) next(); });
    }
    function finish() {
      if (!running) return;
      running = false; lock = true;
      const text = `Sudėliota žodžių: ${solved} (tikslas ${NEED}).`;
      if (solved >= NEED) api.win(text, solved); else api.lose(text + (cur ? ' Paskutinis žodis: ' + cur.w + '.' : ''), solved);
    }
    api.key(e => {
      if (api.ended) return;
      if (!running) { if (e.key === 'Enter' && intro.isConnected) { e.preventDefault(); begin(); } return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') { e.preventDefault(); for (let k = slots.length - 1; k >= 0; k--) if (slots[k] && !slots[k].lk) { unplace(k); break; } return; }
      if (e.key === ' ') { e.preventDefault(); if (root.contains(document.activeElement)) document.activeElement.blur(); shuffleLeft(); return; }
      const k = PHYS[e.key] || (e.key.length === 1 ? e.key.toLocaleUpperCase('lt') : '');
      const i = tiles.findIndex(t => !t.used && t.ch === k);
      if (i >= 0) { e.preventDefault(); place(i); }
    });
  }
});
