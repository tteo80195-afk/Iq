/* Sinonimai ir antonimai — žodžių reikšmės, priešingybės, kategorijos ir kontekstas. */
(function () {
'use strict';
/* Sinonimų grupės: „lygis lauko_žymė kalbos_dalis: žodis|žodis“. Lauko žymė saugo nuo beveik sinonimiškų klaidingų variantų:
   klaidingi variantai visada imami iš kitų reikšmės laukų. */
const SYN_SRC = `
1 dydis a: didelis|stambus
1 dydis a: mažas|nedidelis
1 greitis a: greitas|spartus|žaibiškas
1 greitis a: lėtas|neskubus
1 grozis a: gražus|dailus
1 protas a: protingas|išmintingas
1 protas a: kvailas|neprotingas
1 nuotaika a: linksmas|smagus
1 nuotaika a: liūdnas|nusiminęs
1 drasa a: drąsus|narsus
1 jega a: stiprus|tvirtas
1 jega a: silpnas|bejėgis
1 garsas a: tylus|negarsus
1 turtas a: turtingas|pasiturintis
1 turtas a: neturtingas|skurdus
1 alkis a: alkanas|išalkęs
1 nuovargis a: pavargęs|išvargęs
1 pyktis a: piktas|įširdęs
1 elgesys a: mandagus|išauklėtas
1 darbas a: darbštus|stropus
1 vertinimas a: puikus|nuostabus
1 vertinimas a: baisus|siaubingas
1 neiprasta a: keistas|neįprastas
1 aiskumas a: aiškus|suprantamas
1 ilgis a: trumpas|neilgas
1 malonumas a: mielas|malonus
1 svarba a: svarbus|reikšmingas
1 temperatura a: karštas|kaitrus
2 sudetingumas a: sunkus|sudėtingas
2 sudetingumas a: lengvas|paprastas
2 sviesa a: šviesus|skaistus
2 nuobodumas a: nuobodus|monotoniškas
2 dosnumas a: dosnus|duosnus
2 dosnumas a: šykštus|skūpus
2 protas a: sumanus|gudrus
2 zymumas a: garsus|žymus
2 pazinimas a: svetimas|nepažįstamas
2 kokybe a: menkas|prastas
2 aiskumas a: neaiškus|miglotas
2 plotis a: platus|erdvus
2 plotis a: siauras|ankštas
2 pilnumas a: pilnas|sklidinas
2 vikrumas a: vikrus|mitrus
2 smalsumas a: smalsus|žingeidus
2 atsargumas a: atsargus|apdairus
3 kiekis a: gausus|apstus
3 tikslumas a: tikslus|preciziškas
3 jega a: kietas|standus
3 vikrumas a: nerangus|gremėzdiškas
3 atsargumas a: neatsargus|nerūpestingas
3 protas a: akylas|įžvalgus
1 draugyste n: draugas|bičiulis
1 draugyste n: priešas|nedraugas
1 darbas n: darbas|triūsas
1 poilsis n: poilsis|atokvėpis
1 gamta n: miškas|giria
1 baime n: baimė|išgąstis
1 tiesa n: tiesa|teisybė
1 tiesa n: melas|netiesa
1 klaida n: klaida|apsirikimas
1 pagalba n: pagalba|parama
1 sekme n: sėkmė|pasisekimas
1 sekme n: nesėkmė|nepasisekimas
1 laikas n: pradžia|startas
1 laikas n: pabaiga|galas
1 kalba n: kalba|šneka
1 mintis n: mintis|idėja
1 tikslas n: tikslas|siekis
1 proga n: galimybė|proga
1 pavojus n: pavojus|grėsmė
1 zinia n: žinia|naujiena
1 vaikas n: vaikas|mažylis
2 kova n: kova|grumtynės
2 gincas n: ginčas|barnis
2 garbe n: šlovė|garbė
2 pyktis n: pyktis|įniršis
2 uzuojauta n: užuojauta|gailestis
2 ryztas n: ryžtas|pasiryžimas
2 abejone n: abejonė|dvejonė
2 kliutis n: kliūtis|trukdis
2 turtas n: turtas|lobis
2 reikalas n: reikalas|dalykas
3 garbe n: gėda|sarmata
1 kalbeti v: kalbėti|šnekėti
1 kalbeti v: tylėti|nekalbėti
1 ziureti v: žiūrėti|stebėti
1 judeti v: eiti|žingsniuoti
1 judeti v: bėgti|lėkti
1 juokas v: juoktis|kvatoti
1 verksmas v: verkti|raudoti
1 baigti v: baigti|užbaigti
1 mastyti v: galvoti|mąstyti
1 zinoti v: žinoti|išmanyti
1 pagalba v: padėti|pagelbėti
1 pirkti v: pirkti|įsigyti
1 atmintis v: prisiminti|atsiminti
1 atmintis v: pamiršti|užmiršti
1 garsas v: šaukti|rėkti
1 garsas v: šnibždėti|kuždėti
1 valgyti v: valgyti|maitintis
1 miegas v: pabusti|nubusti
1 dingti v: dingti|pranykti
1 rasti v: rasti|aptikti
1 gaminti v: gaminti|ruošti
1 taisyti v: taisyti|remontuoti
1 drausti v: uždrausti|neleisti
2 pritarti v: sutikti|pritarti
2 pritarti v: atsisakyti|nesutikti
2 baime v: bijoti|baimintis
2 nuotaika v: džiaugtis|džiūgauti
2 griauti v: griauti|ardyti
2 mokslas v: mokytis|studijuoti
2 sustoti v: sustoti|stabtelėti
2 vertinimas v: barti|peikti
2 zavetis v: žavėtis|grožėtis
2 rupintis v: rūpintis|globoti
2 kliutis v: trukdyti|kliudyti
2 judeti v: išeiti|pasitraukti
3 kalbeti v: pasakoti|porinti
3 nuotaika v: liūdėti|sielvartauti
3 mokslas v: mokyti|šviesti
3 vertinimas v: girti|liaupsinti
1 greitis d: greitai|sparčiai
1 daznumas d: dažnai|neretai
1 daznumas d: visada|visuomet
1 daznumas d: niekada|niekuomet`;
/* Antonimų poros: „lygis kalbos_dalis lauko_žymė: a-b c-d“. */
const ANT_SRC = `
1 a dydis: didelis-mažas
1 a storis: storas-plonas
1 a aukstis: aukštas-žemas
1 a ilgis: ilgas-trumpas
1 a plotis: platus-siauras
1 a gylis: gilus-seklus
1 a greitis: greitas-lėtas
1 a grozis: gražus-bjaurus
1 a protas: protingas-kvailas
1 a nuotaika: linksmas-liūdnas
1 a drasa: drąsus-bailus
1 a jega: stiprus-silpnas kietas-minkštas
1 a turtas: turtingas-neturtingas
1 a kaina: pigus-brangus
1 a amzius: naujas-senas jaunas-senas
1 a temperatura: karštas-šaltas šiltas-šaltas
1 a sviesa: šviesus-tamsus
1 a sudetingumas: sunkus-lengvas
1 a pilnumas: pilnas-tuščias
1 a dregme: sausas-šlapias
1 a svara: švarus-purvinas
1 a garsas: tylus-garsus
1 a alkis: alkanas-sotus
1 a skonis: saldus-kartus
2 a darbas: darbštus-tingus
2 a dosnumas: dosnus-šykštus
2 a elgesys: mandagus-grubus
2 a atstumas: artimas-tolimas
2 a sveikata: sveikas-sergantis
2 a forma: tiesus-kreivas
2 a astrumas: aštrus-bukas
2 a nuobodumas: nuobodus-įdomus
2 a neiprasta: keistas-įprastas
2 a uzimtumas: laisvas-užimtas
2 a tankis: tankus-retas
2 a aiskumas: aiškus-miglotas
3 a kiekis: gausus-menkas
3 a tikslumas: tikslus-apytikslis
3 a vikrumas: vikrus-nerangus
3 a smalsumas: smalsus-abejingas
3 a kuklumas: kuklus-pasipūtęs
3 a svarba: svarbus-menkavertis
1 n tiesa: tiesa-melas
1 n draugyste: draugas-priešas
1 n laikas: pradžia-pabaiga
1 n sekme: sėkmė-nesėkmė
1 n para: diena-naktis rytas-vakaras
1 n metai: vasara-žiema
1 n karas: karas-taika
1 n jausmai: meilė-neapykanta
1 n vieta: viršus-apačia
2 n jausmai: džiaugsmas-liūdesys
2 n garbe: šlovė-gėda
2 n drasa: drąsa-baimė
1 v juokas: juoktis-verkti
1 v pirkti: pirkti-parduoti
1 v atidaryti: atidaryti-uždaryti
1 v atmintis: prisiminti-pamiršti
1 v rasti: rasti-pamesti
1 v baigti: pradėti-baigti
1 v judeti: įeiti-išeiti
1 v duoti: duoti-imti
1 v laimeti: laimėti-pralaimėti
1 v gyvybe: gimti-mirti
2 v judeti: kilti-leistis
2 v statyti: statyti-griauti
2 v pritarti: sutikti-atsisakyti
2 v vertinimas: girti-barti
2 v taupyti: taupyti-švaistyti
1 d daznumas: dažnai-retai visada-niekada
1 d laikas: anksti-vėlai
1 d atstumas: toli-arti
1 d kiekis: daug-mažai
1 d garsas: garsiai-tyliai
2 d kartu: kartu-atskirai`;
/* Kategorijos klausimui „kuris netinka“: grupė/kategorija: žodžiai (kategorijos nesikerta). */
const CAT_SRC = `
augalai/medžiai: ąžuolas beržas klevas liepa pušis eglė uosis drebulė
augalai/gėlės: rožė tulpė ramunė lelija bijūnas rugiagėlė aguona
augalai/daržovės: morka burokas kopūstas svogūnas ridikas bulvė salieras
augalai/vaisiai: obuolys kriaušė slyva vyšnia persikas abrikosas
gyvūnai/paukščiai: gandras varna kregždė gegutė pelėda zylė genys lakštingala
gyvūnai/žuvys: lydeka karpis ešerys lašiša šamas kuoja unguris
gyvūnai/žinduoliai: lapė vilkas kiškis briedis šernas barsukas ežys voverė
daiktai/baldai: stalas kėdė spinta lova sofa komoda lentyna
daiktai/įrankiai: plaktukas pjūklas kirvis replės atsuktuvas grąžtas
daiktai/instrumentai: smuikas gitara fleita būgnas pianinas trimitas kanklės
daiktai/drabužiai: marškiniai kelnės sijonas švarkas megztinis suknelė paltas
daiktai/transportas: autobusas traukinys lėktuvas laivas dviratis tramvajus
kita/orai: lietus sniegas vėjas rūkas kruša šlapdriba
kita/kūnas: ranka koja galva petys pėda alkūnė
kita/profesijos: mokytojas gydytojas kepėjas vairuotojas siuvėjas stalius`;
/* Kontekstas: sakinys su [paryškintu] žodžiu; pirmas variantas teisingas, kiti — kitos reikšmės ar netinkantys. */
const CTX = [
  ['Tai [garsus] rašytojas, jo knygas skaito visas pasaulis.', 'žymus', 'triukšmingas', 'aukštas', 'linksmas'],
  ['Iš kiemo sklido [garsus] juokas.', 'skardus', 'žymus', 'rūpestingas', 'kietas'],
  ['Šis lagaminas labai [sunkus], vos pakeliu.', 'svarus', 'sudėtingas', 'aštrus', 'ankstyvas'],
  ['Tai buvo [sunkus] uždavinys, sprendėme visą valandą.', 'sudėtingas', 'svarus', 'plonas', 'sausas'],
  ['Mama paruošė [aštrų] padažą.', 'pikantišką', 'smailų', 'šaltą', 'ilgą'],
  ['Jis [plonu] balsu uždainavo.', 'aukštu', 'liesu', 'siauru', 'trumpu'],
  ['Laikrodis [eina] tiksliai.', 'veikia', 'žingsniuoja', 'keliauja', 'sustoja'],
  ['Kainos parduotuvėse [krenta].', 'mažėja', 'auga', 'skraido', 'bėga'],
  ['Atostogų metu laikas greitai [bėga].', 'teka', 'šokinėja', 'stovi', 'krenta'],
  ['Ar gali [pakelti] šią dėžę?', 'kilstelėti', 'ištverti', 'nuleisti', 'pamesti'],
  ['Tokio skausmo neįmanoma [pakelti].', 'ištverti', 'kilstelėti', 'nuleisti', 'pamesti'],
  ['Jis – mūsų būrelio [galva].', 'vadovas', 'protas', 'kepurė', 'svečias'],
  ['Pagaliau radome [kelią] iš keblios padėties.', 'išeitį', 'gatvę', 'taką', 'tiltą'],
  ['Senamiestis – miesto [širdis].', 'centras', 'jausmas', 'pakraštys', 'organas'],
  ['Ši obelis [neša] daug vaisių.', 'duoda', 'gabena', 'slepia', 'valgo'],
  ['Ji – labai [šilto] būdo žmogus.', 'nuoširdaus', 'karšto', 'drungno', 'šalto'],
  ['Jis [ėjo] direktoriaus pareigas penkerius metus.', 'atliko', 'žingsniavo', 'keliavo', 'paliko'],
  ['Stiklinė [pilna] pieno.', 'sklidina', 'tuščia', 'stora', 'sota']];
const SYN = SYN_SRC.trim().split('\n').map(l => { const m = l.match(/^(\d) (\S+) (\w): (.+)$/); return { t: +m[1], f: m[2], p: m[3], w: m[4].split('|') }; });
const ANT = []; ANT_SRC.trim().split('\n').forEach(l => { const m = l.match(/^(\d) (\w) (\S+): (.+)$/); m[4].split(' ').forEach(p => ANT.push({ t: +m[1], p: m[2], f: m[3], a: p.split('-') })); });
const CATS = CAT_SRC.trim().split('\n').map(l => { const [k, ws] = l.split(': '); return { g: k.split('/')[0], n: k.split('/')[1], w: ws.split(' ') }; });
const CL = new Map(); SYN.forEach((c, i) => c.w.forEach(w => CL.set(w, i))); // žodis -> sinonimų grupė
const syn = w => CL.has(w) ? SYN[CL.get(w)].w.filter(x => x !== w) : [];
const fam = w => [w, ...syn(w)];
function antSet(w) { const s = new Set(); for (const x of fam(w)) for (const { a } of ANT) { const o = a[0] === x ? a[1] : a[1] === x ? a[0] : null; if (o) fam(o).forEach(y => s.add(y)); } return s; }
const INFO = new Map(); // žodis -> {p: kalbos dalis, f: laukų aibė}
const note = (w, p, f) => { if (!INFO.has(w)) INFO.set(w, { p, f: new Set() }); INFO.get(w).f.add(f); };
SYN.forEach(c => c.w.forEach(w => note(w, c.p, c.f))); ANT.forEach(x => x.a.forEach(w => note(w, x.p, x.f)));
const POS = w => INFO.get(w).p, fields = w => INFO.get(w).f;
const ALL = [...INFO.keys()], tierOf = w => Math.min(...SYN.filter(c => c.w.includes(w)).map(c => c.t).concat(ANT.filter(x => x.a.includes(w)).map(x => x.t)));
const near = (x, ws) => ws.some(w => [...fields(x)].some(f => fields(w).has(f)));
const LV = [
  { tier: 1, types: 'S', nOpt: 3, trap: 0, time: 0, N: 8, err: 2 },
  { tier: 1, types: 'SA', nOpt: 4, trap: 0, time: 0, N: 8, err: 2 },
  { tier: 2, types: 'SAO', nOpt: 4, trap: 1, time: 0, N: 8, err: 2 },
  { tier: 2, types: 'SAOC', nOpt: 4, trap: 1, time: 20, N: 8, err: 2, close: 0 },
  { tier: 3, types: 'SAOC', nOpt: 4, trap: 1, time: 15, N: 8, err: 2, close: 1 },
  { tier: 3, types: 'SAOCC', nOpt: 4, trap: 1, time: 10, N: 8, err: 1, close: 1 }];
function gen(L, T, rnd, avoid) {
  const R = n => Math.floor(rnd() * n), pick = a => a[R(a.length)], shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lv = LV[L], type = pick(lv.types.split('')), hard = L >= 4 || T >= 7 ? lv.tier : 1;
  // klaidingi variantai: ta pati kalbos dalis, kiti reikšmės laukai, ne sinonimai ir ne antonimai (išskyrus sąmoningus „spąstus“)
  const fill = (w, good, trapW) => {
    const bad = new Set([...fam(w), ...antSet(w), ...fam(good), ...antSet(good)]), ws = [];
    if (trapW && lv.trap && R(2)) ws.push(trapW);
    for (const x of shuf(ALL.filter(x => POS(x) === POS(w) && tierOf(x) <= Math.max(2, lv.tier)))) { if (ws.length >= lv.nOpt - 1) break;
      if (bad.has(x) || ws.includes(x) || near(x, [w, good, ...ws]) || ws.some(y => antSet(y).has(x))) continue; ws.push(x); }
    return ws.length >= lv.nOpt - 1 ? ws : null;
  };
  const tOK = t => t <= lv.tier && (L < 3 || t >= Math.min(hard, 2) || R(3) === 0);
  for (let g = 0; g < 300; g++) {
    if (type === 'S') { const c = pick(SYN.filter(c => tOK(c.t))), w = pick(c.w); if (avoid && avoid.has(w)) continue; const good = pick(syn(w));
      const wr = fill(w, good, [...antSet(w)].sort(() => rnd() - .5)[0]); if (!wr) continue;
      const o = shuf([good, ...wr]); return { type, w, opts: o, ok: o.indexOf(good) }; }
    if (type === 'A') { const p = pick(ANT.filter(a => tOK(a.t))), k = R(2), w = p.a[k], good = p.a[1 - k]; if (avoid && avoid.has(w)) continue;
      const wr = fill(w, good, syn(w).length ? pick(syn(w)) : null); if (!wr) continue;
      const o = shuf([good, ...wr]); return { type, w, opts: o, ok: o.indexOf(good) }; }
    if (type === 'O') { const A = pick(CATS), B = pick(CATS.filter(c => c !== A && (lv.close ? c.g === A.g : c.g !== A.g))), three = shuf(A.w.slice()).slice(0, 3), odd = pick(B.w);
      if (avoid && avoid.has(odd)) continue; const o = shuf([...three, odd]); return { type, w: odd, cat: A.n, odd: B.n, opts: o, ok: o.indexOf(odd) }; }
    const it = pick(CTX); if (avoid && avoid.has(it[0]) && g < 250) continue; const o = shuf(it.slice(1)); return { type: 'C', s: it[0], w: it[0], opts: o, ok: o.indexOf(it[1]) };
  }
  return gen(L, T, rnd);
}
const pairs = () => SYN.reduce((s, c) => s + c.w.length * (c.w.length - 1) / 2, 0) + ANT.length;

IQ.register({
  id: 'sinonimai', name: 'Sinonimai ir antonimai', cat: 'zodziai',
  desc: 'Rask artimos ir priešingos reikšmės žodžius, netinkantį žodį ir reikšmę sakinyje.',
  skill: 'Žodynas',
  rules: '<p>Klausimų rūšys:</p><ul><li><b>Sinonimas</b> — žodis, reiškiantis tą patį (pvz., <i>greitas — spartus</i>).</li><li><b>Antonimas</b> — priešingos reikšmės žodis (<i>greitas — lėtas</i>).</li>' +
    '<li><b>Kuris netinka?</b> — trys žodžiai priklauso vienai grupei (pvz., medžiai), vienas — ne.</li><li><b>Reikšmė sakinyje</b> — kuris žodis geriausiai pakeistų paryškintą žodį, išlaikydamas sakinio prasmę.</li></ul>' +
    '<p>Spausk atsakymą arba 1–4. Užduotyje 8 klausimai; 1–5 lygiuose galima suklysti du kartus, 6 lygyje — tik kartą. Aukštesniuose lygiuose retesni žodžiai, klastingesni variantai (pvz., antonimas tarp sinonimų) ir laiko limitas klausimui.</p>',
  unit: 'tšk.',
  icon: '<path d="M6 12h12M6 18h9"/><path d="M22 22h12M25 28h9"/><path d="M20 8l4 4-4 4M20 24l-4 4 4 4"/>',
  brain: { r: ['temporal', 'pfc'], a: 'gc', a2: 'glr',
    about: 'Žodžių reikšmių žinojimas yra vadinamojo kristalizuoto intelekto (įgytų žinių) dalis; žodyno užduotys yra beveik kiekviename gebėjimų teste. Reikšmės saugomos ir randamos padedant smilkininės skilties kalbos sritims, o tinkamos reikšmės pasirinkimas pagal kontekstą — kaktinei skilčiai. Žodynas plečiasi skaitant; žaidimas padeda jį pasitikrinti ir pakartoti.',
    tip: 'Prieš žiūrėdamas į variantus, pats sugalvok atsakymą. Antonimų klausime saugokis sinonimo, o sinonimų klausime — priešingos reikšmės žodžio.' },
  gen, _h: { SYN, ANT, CATS, CTX, syn, antSet, POS, fields, pairs, fam },
  start(root, api) {
    const { h } = IQ;
    IQ.css('sinonimai', `
      .sn-wrap{width:min(520px,100%);display:flex;flex-direction:column;align-items:center;gap:12px}
      .sn-k{font-size:14px;color:var(--muted);text-align:center}
      .sn-q{font-size:clamp(20px,6vw,28px);font-weight:700;text-align:center;line-height:1.25;min-height:70px;display:grid;place-items:center}
      .sn-q.s{font-size:clamp(17px,4.6vw,21px);font-weight:500}.sn-q mark{background:color-mix(in srgb,var(--accent2) 45%,transparent);color:var(--ink);padding:0 4px;border-radius:6px;font-weight:700}
      .sn-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:100%;touch-action:manipulation}
      .sn-o{min-height:60px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-size:18px;font-weight:600;padding:8px;position:relative}
      .sn-o b{position:absolute;left:8px;top:4px;font-size:12px;color:var(--muted);font-weight:500}
      .sn-o.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card))}.sn-o.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
      .sn-bar{height:6px;width:100%;background:var(--card2);border-radius:9px;overflow:hidden}.sn-bar i{display:block;height:100%;background:var(--brand)}
      .sn-dots{display:flex;gap:6px}.sn-dots i{width:12px;height:12px;border-radius:50%;background:var(--card2);border:1px solid var(--line)}.sn-dots i.g{background:var(--good)}.sn-dots i.b{background:var(--bad)}`);
    const L = api.level, lv = LV[L], TIME = lv.time ? (lv.time - Math.floor(api.task / 3)) * 1000 : 0, hist = [], seen = new Set();
    let qi = 0, good = 0, bad = 0, score = 0, q, busy = false, t0 = 0;
    const kEl = h('div', { class: 'sn-k' }), qEl = h('div', { class: 'sn-q' }), opts = h('div', { class: 'sn-opts' }), bar = h('div', { class: 'sn-bar' }, h('i')), dots = h('div', { class: 'sn-dots' });
    root.append(h('div', { class: 'sn-wrap' }, kEl, qEl, opts, TIME ? bar : null, dots));
    const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    function next() {
      if (bad > lv.err) return api.lose(`Teisingai ${good} iš ${qi}. Leidžiama klaidų: ${lv.err}.`, score);
      if (qi >= lv.N) return api.win(`Teisingai ${good} iš ${lv.N}.`, score);
      q = gen(L, api.task, Math.random, seen); seen.add(q.w); busy = false; t0 = Date.now();
      kEl.textContent = { S: 'Kuris žodis reiškia tą patį?', A: 'Kuris žodis priešingos reikšmės?', O: 'Kuris žodis netinka prie kitų?', C: 'Kuris žodis geriausiai pakeistų paryškintą?' }[q.type];
      qEl.className = 'sn-q' + (q.type === 'C' ? ' s' : '');
      qEl.innerHTML = '<span>' + (q.type === 'C' ? esc(q.s).replace(/\[(.+?)\]/, '<mark>$1</mark>') : esc(q.w)) + '</span>';
      if (q.type === 'O') qEl.textContent = 'Trys žodžiai — iš vienos grupės';
      opts.innerHTML = '';
      q.opts.forEach((o, i) => opts.append(h('button', { class: 'sn-o', 'data-opt': i, onclick: () => answer(i) }, h('b', null, String(i + 1)), o)));
      dots.innerHTML = ''; for (let i = 0; i < lv.N; i++) dots.append(h('i', { class: i < qi ? (hist[i] ? 'g' : 'b') : '' }));
      api.status(`Klausimas ${qi + 1}/${lv.N} · klaidų ${bad}/${lv.err}`);
    }
    function answer(i) {
      if (busy || api.ended) return; busy = true;
      const ok = i === q.ok, bs = opts.children;
      if (i >= 0) bs[i].classList.add(ok ? 'ok' : 'bad'); bs[q.ok].classList.add('ok');
      if (q.type === 'O') api.toast(`Netinka: ${q.opts[q.ok]} (kiti — ${q.cat})`, 1800);
      hist.push(ok); qi++;
      if (ok) { good++; score += 100 + (TIME ? Math.max(0, Math.round((TIME - (Date.now() - t0)) / 500)) : 0); } else bad++;
      api.after(ok ? 450 : 1400, next);
    }
    if (TIME) api.every(100, () => { if (busy || api.ended) return; const left = TIME - (Date.now() - t0); bar.firstChild.style.width = Math.max(0, left / TIME * 100) + '%'; if (left <= 0) { api.toast('Laikas baigėsi'); answer(-1); } });
    api.key(e => { const n = +e.key; if (n >= 1 && n <= q.opts.length) answer(n - 1); });
    root._t = { ok: () => q.ok, q: () => q, expire: () => { t0 = -1e12; } };
    next();
  }
});
})();
