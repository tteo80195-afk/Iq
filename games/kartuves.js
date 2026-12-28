/* Kartuvės — lietuviškas žodžių spėjimas. */
IQ.register({
  id: 'kartuves',
  name: 'Kartuvės',
  cat: 'zodziai',
  desc: 'Atspėk lietuvišką žodį raidė po raidės, kol nepakorė žmogeliuko.',
  skill: 'Žodynas ir logika',
  rules: '<p>Atspėk paslėptą daiktavardį. Spausk raides ekrano klaviatūroje arba fizinėje klaviatūroje. Raidės su diakritiniais ženklais (Ą, Č, Ę, Ė, Į, Š, Ų, Ū, Ž) yra atskiros raidės: A nėra tas pats kas Ą. Lietuviškoje klaviatūroje jas rinksi įprastai; kitoje gali naudoti klavišus 1–8 (Ą Č Ę Ė Į Š Ų Ū) ir „=“ (Ž).</p>' +
    '<p>Kiekviena klaida prideda dalį piešinio. Kai piešinys baigtas — pralaimėjai. Žodžio tema rodoma kaip užuomina (IQ 150 lygyje — ne).</p>' +
    '<p>Aukštesniuose lygiuose — ilgesni ir retesni žodžiai bei mažiau leistinų klaidų (piešinys pradedamas jau iš dalies nupieštas).</p>',
  fmt: v => v + ' ' + (v % 10 === 1 && v % 100 !== 11 ? 'klaida' : v % 10 >= 2 && (v % 100 < 10 || v % 100 > 20) ? 'klaidos' : 'klaidų'),
  lowerBetter: true,
  icon: '<path d="M6 35h16M11 35V5h15v6"/><circle cx="26" cy="15" r="4"/><path d="M26 19v8M26 22l-4 3M26 22l4 3M26 27l-3 5M26 27l3 5"/>',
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
    IQ.css('kartuves', `
      .kv-wrap{width:min(600px,96vw);display:flex;flex-direction:column;gap:12px;align-items:center}
      .kv-pic{width:min(190px,48vw);aspect-ratio:1}
      .kv-pic svg{width:100%;height:100%}
      .kv-pic .p{stroke:var(--ink);stroke-width:4;stroke-linecap:round;fill:none;transition:opacity .3s}
      .kv-pic .p.off{opacity:.07}
      .kv-word{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}
      .kv-l{width:clamp(24px,7vw,40px);height:clamp(34px,9vw,48px);border-bottom:3px solid var(--ink);display:grid;place-items:center;font-size:clamp(20px,6vw,30px);font-weight:800}
      .kv-l.miss{color:var(--bad)}
      .kv-kb{display:flex;flex-direction:column;gap:6px;width:min(560px,98vw);touch-action:manipulation;user-select:none}
      .kv-r{display:flex;gap:4px;justify-content:center}
      .kv-k{flex:0 1 52px;min-width:0;height:46px;border-radius:9px;border:1px solid var(--line);background:var(--card);font-weight:700;font-size:18px;padding:0}
      .kv-k.ok{background:var(--good);color:#fff;border-color:var(--good)}
      .kv-k.no{background:var(--card2);color:var(--muted);opacity:.55}
      .kv-hint{font-weight:600}`);
    const L = api.level, T = api.task;
    // lygiai: žodžio ilgis, retumo pakopos, leidžiamos klaidos, ar rodoma tema
    const LV = [
      { len: [5, 7], tiers: [0], lives: 7, topic: 1 },
      { len: [5, 8], tiers: [0, 1], lives: 7, topic: 1 },
      { len: [6, 9], tiers: [0, 1], lives: 6, topic: 1 },
      { len: [7, 10], tiers: [1, 2], lives: 6, topic: 1 },
      { len: [8, 12], tiers: [1, 2], lives: 5, topic: 1 },
      { len: [9, 16], tiers: [2], lives: 5, topic: 0 }][L];
    const pool = [];
    for (const [t, tiers] of Object.entries(W)) tiers.forEach((s, ti) => { if (LV.tiers.includes(ti)) s.split(' ').forEach(w => { const n = [...w].length; if (n >= LV.len[0] && n <= LV.len[1]) pool.push({ w, t }); }); });
    // nedidelis augimas: pirmos užduotys — trumpesni lygio žodžiai, vėlesnės — ilgesni
    pool.sort((a, b) => [...a.w].length - [...b.w].length);
    const span = Math.max(12, Math.round(pool.length * .5)), from = Math.round((pool.length - span) * T / 9);
    const P = pool[from + IQ.rand(Math.min(span, pool.length - from))];
    root._pool = pool; root._word = P;
    const word = [...P.w];
    const ROWS = [['Ą', 'Č', 'Ę', 'Ė', 'Į', 'Š', 'Ų', 'Ū', 'Ž'], ['E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'], ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'], ['Z', 'C', 'V', 'B', 'N', 'M']];
    const ALPHA = ROWS.flat();
    const PHYS = { '1': 'Ą', '2': 'Č', '3': 'Ę', '4': 'Ė', '5': 'Į', '6': 'Š', '7': 'Ų', '8': 'Ū', '=': 'Ž' };
    const pre = 7 - LV.lives;
    let miss = 0, done = false;
    const used = new Set();
    const PARTS = ['M10 92H70', 'M25 92V8', 'M25 8H68M25 26L43 8', 'M68 8V20', 'M68 31m-11 0a11 11 0 1 0 22 0a11 11 0 1 0 -22 0', 'M68 42V66M68 50L55 60M68 50L81 60', 'M68 66L57 84M68 66L79 84'];
    const pic = h('div', { class: 'kv-pic', html: `<svg viewBox="0 0 100 100" aria-hidden="true">${PARTS.map((d, i) => `<path class="p${i < pre ? '' : ' off'}" d="${d}"/>`).join('')}</svg>` });
    const wEl = h('div', { class: 'kv-word', 'aria-live': 'polite' });
    const hint = h('div', { class: 'kv-hint' }, LV.topic ? 'Tema: ' + P.t : 'Tema nerodoma');
    const info = h('div', { class: 'note' });
    const kb = h('div', { class: 'kv-kb' });
    ROWS.forEach(r => kb.append(h('div', { class: 'kv-r' }, r.map(ch => h('button', { class: 'kv-k', 'data-k': ch, onclick: () => guess(ch), 'aria-label': ch }, ch)))));
    root.append(h('div', { class: 'kv-wrap' }, pic, hint, wEl, info, kb));
    function draw(reveal) {
      wEl.innerHTML = '';
      word.forEach(ch => wEl.append(h('span', { class: 'kv-l' + (reveal && !used.has(ch) ? ' miss' : '') }, used.has(ch) || reveal ? ch : '')));
      [...pic.querySelectorAll('.p')].forEach((p, i) => p.classList.toggle('off', i >= pre + miss));
      const left = LV.lives - miss;
      const n = word.length, pl = n % 10 === 1 && n % 100 !== 11 ? 'raidė' : n % 10 >= 2 && (n % 100 < 10 || n % 100 > 20) ? 'raidės' : 'raidžių';
      info.textContent = `Žodyje ${n} ${pl} · dar galima suklysti ${left} k.`;
      api.status(`${word.length} raidžių žodis · Klaidų: ${miss}/${LV.lives}`);
    }
    function guess(ch) {
      if (done || api.ended || used.has(ch)) return;
      used.add(ch);
      const b = kb.querySelector(`[data-k="${ch}"]`), hit = word.includes(ch);
      b.classList.add(hit ? 'ok' : 'no'); b.disabled = true;
      if (!hit) miss++;
      draw();
      if (word.every(c => used.has(c))) { done = true; api.after(400, () => api.win(`Atspėjai: ${P.w}.`, miss)); }
      else if (miss >= LV.lives) { done = true; draw(true); api.after(700, () => api.lose(`Žodis buvo: ${P.w}.`)); }
    }
    api.key(e => {
      if (api.ended) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      let k = e.key.length === 1 ? e.key.toLocaleUpperCase('lt') : '';
      if (PHYS[e.key]) k = PHYS[e.key];
      if (ALPHA.includes(k)) { e.preventDefault(); guess(k); }
    });
    draw();
  }
});
