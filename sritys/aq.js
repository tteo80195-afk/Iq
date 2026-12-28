// AQ puslapis: atkaklumas ir sunkumų įveika. Šeši skirtingos mechanikos pratimai.
(function () {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';

  /* ---------- 1. Jeigu–tai: signalo ir atsako pratimas ---------- */
  const PLANS = `
grįžęs namo atsisėsiu ant sofos|apsiausiu sportinius batelius
ranka sieks telefono dirbant|apversiu jį ir tęsiu dar 5 minutes
norėsiu atidėti sunkią užduotį|padarysiu tik pirmą 2 minučių žingsnį
kažkas sukritikuos mano darbą|paklausiu, ką konkrečiai keisti
vakare užsinorėsiu „dar vienos serijos“|išjungsiu ekraną ir pasiimsiu knygą
praleisiu vieną treniruotę|rytoj padarysiu trumpą, bet padarysiu
pajusiu, kad pykstu|tris kartus lėtai iškvėpsiu
įstrigsiu ties uždaviniu 10 minučių|užrašysiu, ko tiksliai nežinau
suskambės rytinis žadintuvas|iškart atitrauksiu užuolaidas
baigsiu pietus darbe|išeisiu dešimčiai minučių į lauką
atidarysiu nešiojamąjį kompiuterį ryte|pirmiausia parašysiu dienos užduotį
užsinorėsiu saldumyno vien iš nuobodulio|išgersiu stiklinę vandens ir palauksiu
susirinkime nedrįsiu paklausti|užsirašysiu klausimą ir užduosiu jį pirmas
pamatysiu neplautą puodelį|išplausiu jį iš karto
gausiu nemalonų laišką|atsakymą rašysiu tik po pusvalandžio
atsigulsiu su telefonu rankoje|padėsiu jį kitame kambaryje
pradėsiu galvoti „vis tiek nepavyks“|pasakysiu sau „pabandysiu vieną žingsnį“
grįšiu iš darbo pervargęs|dvidešimt minučių pagulėsiu be ekrano
lis, kai ketinau pasivaikščioti|pasimankštinsiu namie prie atviro lango
draugas pakvies į vakarėlį prieš egzaminą|pasiūlysiu susitikti po egzamino
baigsiu vieną darbo dalį|pažymėsiu ją sąraše
nesuprasiu pastraipos vadovėlyje|perskaitysiu ją balsu ir rasiu neaiškų žodį
sugalvosiu pirkti neplanuotą daiktą|įsirašysiu jį į sąrašą ir grįšiu rytoj
kas nors pertrauks mane dirbant|pasižymėsiu, kur sustojau
suklysiu grodamas|pakartosiu tik tą taktą lėtai
pavėluosiu atsikelti|padarysiu trumpąją rytinės rutinos versiją
pajusiu nuobodulį mokydamasis|pakeisiu būdą: užsiversiu knygą ir papasakosiu
vaikas išlies sultis|įkvėpsiu ir paduosiu šluostę
eidamas miegoti vis suksiu galvoje tą patį rūpestį|užsirašysiu jį ant lapelio rytdienai
sėsiu vakarieniauti|telefoną paliksiu prieškambaryje
man pasiūlys papildomą darbą|pasakysiu, kad atsakysiu rytoj
pamatysiu laiptus šalia lifto|lipsiu bent du aukštus
baigsis kalbų pamokėlė programėlėje|pasakysiu garsiai tris naujus žodžius
pirmadienį įsijungsiu darbo paštą|pirma išrinksiu tris svarbiausius laiškus
kolega paprašys pagalbos, kai skubu|pasiūlysiu konkretų vėlesnį laiką
pajusiu įtampą pečiuose|atsistosiu ir minutę pasirąžysiu
nepavyks receptas|užrašysiu, ką kitą kartą keisti
gausiu prastą įvertinimą|peržiūrėsiu dvi didžiausias klaidas
norėsiu viską mesti vakare|nuspręsiu tik ryte
pasiimsiu pinigus iš bankomato|dalį iškart atidėsiu taupymui
išgirsiu save sakant „neturiu laiko“|paklausiu savęs, kam jį skyriau šiandien
ateis šeštadienio rytas|paskambinsiu artimajam
rankos sieks naujienų srauto lovoje|atsikelsiu ir nusiprausiu
prieš pokalbį telefonu suspaus pilvą|užsirašysiu pirmą sakinį
baigsiu treniruotę|įrašysiu ją į kalendorių
pamatysiu, kad stalas užverstas|sutvarkysiu penkis daiktus
atsidarysiu ilgą dokumentą|perskaitysiu pirmą puslapį ir užsirašysiu klausimą
pritrūks motyvacijos bėgti|apsiausiu batus ir nueisiu iki kampo`.split('\n').filter(Boolean).map(l => l.split('|'));
  const OTHER = `
suskambės durų skambutis
pradės snigti
draugas atsiųs nuotrauką
pamatysiu reklamą
baigsis kava
pro langą pralėks paukštis
kaimynas įsijungs gręžtuvą
atvažiuos šiukšliavežė
ims loti kieme šuo
užges lauko žibintas
paštininkas atneš laikraštį
radijas paleis seną dainą
pakvips kepama duona
nukris nuo medžio lapas
autobusas pavažiuos pro šalį
parašys bankas apie naują paslaugą
katė užšoks ant palangės
virtuvėje supypsės orkaitė
už sienos kas nors nusijuoks
dangumi praskris lėktuvas
išsikraus pelės baterija
nusvirs gėlės žiedas
kolega atsineš naują puodelį
lifte pakvips kvepalais
televizorius praneš orų prognozę
prie namo sustos kurjeris
pasirodys vaivorykštė
suskambės bažnyčios varpai
monitoriuje atsiras atnaujinimo langas
kieme vaikai žais kamuoliu
šaldytuvas ims ūžti
pūstelės vėjas pro orlaidę
kažkas praeis su skėčiu
ekrane iššoks nuolaidų pasiūlymas
nuskambės svetimas telefonas
saulė užlįs už debesies
ant stalo suvirpės šaukštelis
parduotuvė atsiųs lojalumo žinutę
už lango sužydės alyvos
laiptinėje trinktels durys`.split('\n').filter(Boolean);
  async function runIfThen(x) {
    const L = x.level, n = [1, 2, 3, 3, 4, 4][L - 1], trials = [6, 8, 9, 12, 12, 14][L - 1], irrelevant = L >= 4;
    const plans = x.draw('planai' + L, PLANS, n);
    await new Promise(res => {
      x.clear(); x.p('Įsimink šiuos planus:', 'sr-q');
      x.add(x.el('ul', null, plans.map(p => x.el('li', { html: `<b>Jei</b> ${x.esc(p[0])}, <b>tai</b> ${x.esc(p[1])}.` }))));
      if (L === 6) x.p('Šiame lygyje atsakyk per 5 sekundes.', 'note');
      const own = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Mano planas', placeholder: 'Jei…, tai…', value: x.get('own') || '' });
      x.add(x.el('label', { class: 'f' }, 'Savo planas (nebūtina, išliks šioje naršyklėje)', own));
      const msg = x.p('', 'note');
      const go = x.btn('Pradėti treniruotę', () => { if (own.value.trim() && x.unsure(own.value, msg)) return; x.set('own', own.value.trim()); res(); }); x.row(go); x.auto(() => go);
    });
    const spare = x.sample(PLANS.filter(p => !plans.includes(p)), Math.max(0, 3 - n));
    const opts = x.shuffle(plans.concat(spare).map(p => p[1])); if (irrelevant) opts.push('Planas netaikomas');
    let cues = []; while (cues.length < trials) cues = cues.concat(x.shuffle(plans));
    cues = cues.slice(0, irrelevant ? trials - 4 : trials).map(p => [p[0], p[1]]);
    if (irrelevant) x.draw('pasaliniai' + L, OTHER, 4).forEach(c => cues.push([c, 'Planas netaikomas']));
    cues = x.shuffle(cues);
    let score = 0; const times = [];
    for (let i = 0; i < cues.length; i++) {
      const [cue, answer] = cues[i]; const t0 = Date.now(); let late = false, timer = null;
      const p = x.ask(`Jei <b>${x.esc(cue)}</b>, tai…`, opts, { head: `Signalas ${i + 1} iš ${cues.length}` + (L === 6 ? ' · 5 s' : ''), auto: opts.indexOf(answer) });
      if (L === 6) timer = x.after(5000, () => { late = true; });
      const pick = await p; if (timer) x.cancel(timer);
      times.push((Date.now() - t0) / 1000);
      if (opts[pick] === answer && !late) score++;
      else await new Promise(res => {
        x.clear();
        x.p(late && opts[pick] === answer ? '<b>Teisingai, bet per lėtai</b> (riba 5 s).' : '<b>Ne.</b> ' + (answer === 'Planas netaikomas' ? 'Šiam signalui plano nebuvo – teisingas atsakymas „Planas netaikomas“.' : `Planas buvo: „Jei ${x.esc(cue)}, tai ${x.esc(answer)}“.`), 'sr-fb');
        const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx);
      });
    }
    x.done({ score, total: cues.length, label: `Teisingai ir laiku: ${score} iš ${cues.length}`, note: `Vidutinis atsako laikas: ${(times.reduce((a, b) => a + b, 0) / times.length).toFixed(1).replace('.', ',')} s. Tikslas – kad signalas pats primintų veiksmą.` });
  }

  /* ---------- 2. WOOP: keturių žingsnių vedlys ---------- */
  function text(x, title, help, check, sample) {
    return new Promise(res => {
      x.clear(); x.p(title, 'sr-q'); x.p(help, 'note');
      const t = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': title }); const msg = x.p('', 'note'); x.box.insertBefore(t, msg);
      const ok = x.btn('Toliau', () => { const e = check(t.value.trim()); if (e) { msg.textContent = e; return; } if (x.unsure(t.value, msg)) return; res(t.value.trim()); }); x.row(ok);
      x.auto(() => t.value ? ok : { fill: t, value: sample });
    });
  }
  const words = n => v => v.split(/\s+/).filter(Boolean).length >= n ? '' : `Parašyk bent ${n} žodžius.`;
  async function runWoop(x) {
    const L = x.level;
    const prev = x.get('last');
    if (prev) await x.ask(`Ankstesnis planas: <br><b>${x.esc(prev.plan)}</b><br>Ar jis suveikė?`, ['Taip', 'Iš dalies', 'Ne / nebuvo progos'], { head: 'Prieš pradedant' });
    const horizon = L >= 2 ? ['šiandien', 'šią savaitę', 'šį mėnesį'][await x.ask('Kokiam laikui noras?', ['Šiandien', 'Šią savaitę', 'Šį mėnesį'], { grid: true, head: 'Pasiruošimas' })] : 'artimiausiu metu';
    const wish = await text(x, 'W – noras (angl. Wish)', `Ko nori ${horizon}? Tikroviškas, bet ne per lengvas tikslas.`, words(2), 'tris kartus pasimankštinti');
    const outcome = await text(x, 'O – geriausias rezultatas (Outcome)', 'Kas bus geriausia, jei pavyks? Kaip jausiesi?', words(2), 'jausiuosi žvalesnis');
    if (L >= 5) {
      await new Promise(res => { x.clear(); x.p('Užmerk akis ir 30 sekundžių įsivaizduok tą rezultatą kuo ryškiau.', 'sr-q'); const t = x.countdown(30, res); const s = x.btn('Praleisti', () => { t.stop(); res(); }, 'alt'); x.row(s); x.auto(() => s); });
    }
    const obstacles = [], plans = [];
    for (let k = 0; k < (L === 6 ? 2 : 1); k++) {
      const ob = await text(x, k ? 'Antra kliūtis' : 'O – vidinė kliūtis (Obstacle)', 'Kas <b>tavyje</b> labiausiai trukdys: įprotis, mintis, jausmas, nuovargis?', words(L >= 3 ? 3 : 2), k ? 'vakarinis telefono naršymas' : 'vakare jaučiu nuovargį');
      if (L >= 3) await x.ask(`„${x.esc(ob)}“ – ar tai tavo mintis, jausmas ar įprotis (ne kiti žmonės ar oras)?`, ['Taip, tai vidinė kliūtis', 'Išorinė, bet galiu pasiruošti'], { head: 'Patikra' });
      const plan = await text(x, 'P – planas (Plan)', `Tavo kliūtis: „${x.esc(ob)}“.<br>Parašyk: „Jei [kliūtis], tai [veiksmas].“`, v => L >= 4 ? (/^jei(gu)?(?![\p{L}]).+(?<![\p{L}])tai(?![\p{L}])/iu.test(v) ? '' : 'Pradėk „Jei“ ir įrašyk „tai“.') : words(3)(v), 'Jei vakare jausiu nuovargį, tai mankštinsiuosi 5 minutes');
      obstacles.push(ob); plans.push(plan);
    }
    x.set('last', { plan: plans.join(' ') });
    x.done({ label: x.forced ? 'Planas užrašytas, bet dar neaiškus' : 'Planas paruoštas', note: `<span><b>Noras:</b> ${x.esc(wish)}<br><b>Rezultatas:</b> ${x.esc(outcome)}<br><b>Kliūtis:</b> ${x.esc(obstacles.join('; '))}<br><b>Planas:</b> ${x.esc(plans.join(' '))}</span><br>Planas išsaugotas tik šioje naršyklėje – kitą kartą paklausiu, ar suveikė.` });
  }

  /* ---------- 3. Augimo nuostata: frazės perrašymas ---------- */
  const FIX = `
Man matematika neina.|Šito dar nemoku – pabandysiu kitą būdą ir paklausiu, kur stringu.|Aš matematikos genijus!|Vieni tam gimę, o aš ne.
Nemoku kalbėti viešai.|Dar nedrąsu; repetuosiu trumpą įžangą ir paprašysiu pastabų.|Viskas bus tobula, nereikia ruoštis.|Toks mano charakteris.
Vėl klaida – esu negabus.|Dar nepavyko; pažiūrėsiu, kurioje vietoje suklydau.|Klaidos visai nesvarbios.|Protingi žmonės neklysta.
Niekada neišmoksiu kalbos.|Kol kas moku mažai; kasdien po 10 minučių kartosiu žodžius.|Kalbą išmoksiu per savaitę vien noru.|Po tam tikro amžiaus jau nebeverta.
Kitiems sekasi lengvai, o man ne.|Dar nežinau, kiek jie įdėjo; pasiklausiu, kaip mokėsi.|Aš už juos geresnis.|Vadinasi, man neduota.
Šitas darbas man per sunkus.|Kol kas sunkus; suskaidysiu ir paprašysiu pagalbos su pirma dalimi.|Nieko nėra sunkaus, tik tinginiai skundžiasi.|Geriau net nepradėti.
Aš ne techniškas žmogus.|Šios programos dar nepažįstu; išbandysiu vieną funkciją.|Technika man paklūsta savaime.|Toks gimiau.
Po šito atsiliepimo nebeverta stengtis.|Dar yra ką taisyti; pradėsiu nuo vienos pastabos.|Jie tiesiog nieko neišmano.|Jie teisūs – esu beviltiškas.
Nemoku gaminti.|Dar nemoku; šią savaitę išvirsiu vieną paprastą sriubą.|Esu gimęs virėjas.|Virtuvė ne man.
Piešti man niekada neišeis.|Kol kas piešiu nedrąsiai; kasdien nupaišysiu vieną daiktą.|Po rytojaus būsiu dailininkas.|Talento neturiu, ir viskas.
Vairuoti aš turbūt neišmoksiu.|Statyti automobilį dar nesiseka; paprašysiu instruktoriaus parodyti lėčiau.|Vairuoju puikiai, kiti kalti.|Kai kam tiesiog neduota.
Mano atmintis beviltiška.|Vardų dar neįsimenu; pakartosiu juos balsu susipažindamas.|Mano atmintis tobula.|Su amžiumi nieko nepakeisi.
Aš visada viską sugadinu.|Šįkart dar nepavyko; užsirašysiu, ką kitą kartą patikrinsiu.|Niekada nieko nesugadinu.|Man tiesiog nesiseka gyvenime.
Sportas ne mano sritis.|Dar neturiu ištvermės; pradėsiu nuo trumpų pasivaikščiojimų.|Rytoj nubėgsiu maratoną.|Mano kūnas tam netinka.
Nesugebu susikaupti.|Kol kas išsiblaškau; išbandysiu penkiolika minučių be telefono.|Galiu dirbti bet kokiame triukšme.|Tokia jau mano galva.
Šitos formulės man nesuprantamos.|Dar nesuprantu; išspręsiu lengvesnį pavyzdį ir grįšiu.|Formulės man nė motais.|Matematikai gimsta kitokie.
Nemoku tvarkyti pinigų.|Kol kas neseku išlaidų; vieną savaitę jas užsirašysiu.|Pinigai patys susitvarkys.|Taupyti gali tik kiti.
Man per vėlu keisti profesiją.|Dar nežinau, ko reikia; paklausiu žmogaus, kuris persikvalifikavo.|Bet kurią profesiją įvaldysiu per mėnesį.|Traukinys seniai nuvažiavo.
Nemoku pasakyti „ne“.|Dar sunku atsisakyti; pasiruošiu vieną frazę ir ją išbandysiu.|Nuo šiol viskam sakysiu „ne“.|Visada būsiu toks, kuriuo naudojasi.
Groti instrumentu man neduota.|Kūrinys dar neskamba; pakartosiu sunkų taktą lėtu tempu.|Grosiu scenoje jau kitą savaitę.|Muzikantais gimstama.
Aš prastas organizatorius.|Kol kas pamirštu smulkmenas; susidarysiu kontrolinį sąrašą.|Viską laikau galvoje be klaidų.|Tvarka ne mano prigimtis.
Rašyti sklandžiai nemoku.|Tekstas dar stringa; parašysiu juodraštį ir rytoj pataisysiu.|Kiekvienas mano sakinys šedevras.|Rašytoju reikia gimti.
Su tuo vadovu susikalbėti neįmanoma.|Dar neradom bendro tono; prieš pokalbį užsirašysiu vieną aiškų klausimą.|Jis mane netrukus dievins.|Jis toks, ir nieko nepadarysi.
Egzaminų neišlaikau.|Šio dar neišlaikiau; spręsiu praėjusių metų užduotis.|Išlaikysiu nesimokęs.|Man egzaminai prakeikti.
Aš drovus, todėl draugų neturėsiu.|Kol kas nedrąsu; šią savaitę pasisveikinsiu su vienu nauju žmogumi.|Visi iškart mane pamils.|Drovūs lieka vieni.
Nesuprantu šito telefono.|Nustatymų dar neperpratau; paprašysiu anūkės parodyti ir pats pakartosiu.|Telefonus išmanau geriausiai.|Senam šuniui naujų triukų neišmokysi.
Mano sodas vis tiek nudžiūsta.|Dar nežinau priežasties; patikrinsiu dirvą ir laistymo laiką.|Augalai prie manęs veši savaime.|Neturiu „žalios rankos“.
Ši programavimo klaida neįveikiama.|Klaidos dar neradau; spausdinsiu tarpinius rezultatus po vieną.|Kodas pats pasitaisys.|Aš ne programuotojo tipo.
Nemoku ilsėtis.|Kol kas ilsiuosi su telefonu; išbandysiu pusvalandį be jo.|Poilsio man nereikia.|Toks mano likimas – lėkti.
Vaikai manęs neklauso ir neklausys.|Dar neradau tinkamo būdo; duosiu vieną aiškų prašymą ir išklausysiu.|Nuo šiandien jie klausys vieno žvilgsnio.|Esu niekam tikęs tėvas.
Angliškai niekada neprakalbėsiu.|Dar kalbu lėtai; kas vakarą garsiai papasakosiu savo dieną.|Po filmo prabilsiu laisvai.|Kalbos man nelimpa.
Mano pristatymas buvo katastrofa.|Dar yra ką gerinti; paklausiu kolegos, kuri dalis buvo neaiški.|Pristatymas buvo nepriekaištingas.|Daugiau niekada nekalbėsiu prie žmonių.
Neturiu valios.|Įprotis dar trapus; pasidėsiu priminimą matomoje vietoje ir pradėsiu nuo mažo.|Mano valia geležinė.|Valią arba turi, arba ne.
Siūti man per sudėtinga.|Siūlė dar kreiva; pasimokysiu ant nereikalingos medžiagos.|Pasiūsiu vestuvinę suknelę iš pirmo karto.|Mano rankos ne toms smulkmenoms.
Nepritampu naujame kolektyve.|Dar nepažįstu žmonių; pakviesiu vieną kolegą pietų.|Jau visi mane laiko geriausiu draugu.|Niekur niekada nepritapsiu.
Negaliu išmokti šachmatų.|Kombinacijų dar nematau; spręsiu po du uždavinius per dieną.|Po savaitės nugalėsiu meistrą.|Šachmatai tik protingiems.
Remontas ne mano jėgoms.|Plytelių dar nesu klijavęs; pasižiūrėsiu pamoką ir išbandysiu kampą.|Išklijuosiu visą namą per vakarą.|Tam reikia „auksinių rankų“.
Nesugebu anksti keltis.|Kol kas sunku; gultis eisiu penkiolika minučių anksčiau.|Rytoj kelsiuosi penktą ir būsiu žvalus.|Aš pelėda, ir tiek.
Man nesiseka darbo pokalbiuose.|Atsakymai dar padriki; repetuosiu tris dažnus klausimus.|Mane priims iškart be klausimų.|Darbdaviams aš niekada netiksiu.
Skaityti storas knygas neįstengiu.|Dėmesys dar trumpas; skaitysiu po dešimt puslapių.|Perskaitysiu tris tomus per naktį.|Aš ne skaitytojas.
Šito žaidimo taisyklių niekaip neperprantu.|Dar painioju ėjimus; sužaisiu bandomąją partiją ir klausiu.|Taisyklės man aiškios be skaitymo.|Žaidimai ne mano protui.
Negaliu nustoti atidėlioti.|Dar atidėlioju; įsijungsiu laikmatį penkioms minutėms ir pradėsiu.|Nuo rytojaus nieko nebeatidėsiu.|Aš tinginys iš prigimties.
Fotografuoti nemoku.|Kadrai dar neryškūs; pasimokysiu vieno dalyko – šviesos.|Mano nuotraukos vertos parodos.|Meninės akies neturiu.
Su komandos programa nesusitvarkau.|Funkcijų dar nežinau; kasdien išmėginsiu po vieną.|Viską moku geriau už kūrėjus.|Naujovės ne man.
Sunkius pokalbius visada sugadinu.|Dar sunku išlikti ramiam; pasiruošiu pirmą sakinį ir pauzę.|Kiekvieną ginčą laimėsiu.|Kalbėtis aš nemoku ir nemokėsiu.
Nėra prasmės taupyti, kai uždirbu mažai.|Kol kas suma maža; atidėsiu nors nedidelę dalį ir seksiu.|Greitai praturtėsiu.|Tokiems kaip aš pinigai nesilaiko.
Nemoku prašyti pagalbos.|Dar nejauku; paprašysiu vienos konkrečios smulkmenos.|Man niekada nereikia pagalbos.|Prašo tik silpni.
Po nesėkmės nebeprisiverčiu.|Šiandien dar sunku; rytoj sugrįšiu prie lengviausios dalies.|Nesėkmės manęs visai neliečia.|Vadinasi, neverta.
Nemoku įsiklausyti, kai kiti kalba.|Dar pertraukiu; palauksiu, kol pašnekovas baigs sakinį.|Aš puikiausias klausytojas.|Toks jau mano būdas.
Orientuotis be navigacijos man neįmanoma.|Kelio dar neįsimenu; kartą pereisiu jį žiūrėdamas į gatvių pavadinimus.|Aš niekur nepasiklystu.|Krypties jausmo arba yra, arba nėra.
Siuvimo mašina man per gudri.|Siūlo dar neįveriu; pakartosiu pagal instrukciją lėtai.|Mašina pati viską padarys.|Technika prieš mane nusiteikusi.
Negaliu įsiminti formulių.|Dar maišau jas; užrašysiu ant kortelių ir pasitikrinsiu rytoj.|Įsimenu viską iš pirmo žvilgsnio.|Mano galva skylėta.
Su popieriais niekada nesusitvarkau.|Kol kas jie krūvoje; šiandien sutvarkysiu vieną aplanką.|Biurokratija man juokų darbas.|Aš tam netinkamas.
Šokti nemoku ir nėra ko bandyti.|Ritmo dar nepagaunu; pakartosiu pagrindinį žingsnį be muzikos.|Šoksiu geriau už mokytoją.|Medinis gimiau.
Negaliu pripažinti klaidos kitiems.|Dar nejauku; pasakysiu vienu sakiniu, ką padarysiu kitaip.|Aš klaidų nedarau.|Pripažinti klaidą – gėda.
Matavimai ir brėžiniai ne man.|Mastelio dar nesuprantu; perbraižysiu vieną sieną ir pasitikrinsiu.|Brėžiu iš akies be klaidų.|Inžinieriaus gyslelės neturiu.
Mokytis sulaukus šešiasdešimties per sunku.|Dar sekasi lėtai; kartosiu dažniau ir po mažiau.|Išmoksiu greičiau už visus jaunus.|Mano amžiuje jau viskas.
Šio uždavinio aš neįveiksiu.|Dar neradau kelio; nusibraižysiu brėžinį ir pabandysiu mažesnį atvejį.|Įveiksiu jį nė neskaitęs.|Sunkūs uždaviniai ne man.
Negaliu įprasti gerti pakankamai vandens.|Kol kas pamirštu; pasistatysiu stiklinę ant darbo stalo.|Nuo šiol gersiu tiksliai pagal laikrodį.|Įpročių pakeisti neįmanoma.
Kiti tėvai viską spėja, o aš ne.|Dar nesuderinau dienos; surašysiu, ką galiu perleisti kitiems.|Aš spėju daugiau už visus.|Esu prastesnis už juos.
Į mano anketą niekas neatsako.|Atsakymų dar nėra; pataisysiu aprašymą ir paprašysiu jį peržiūrėti.|Rytoj sulauksiu šimto pasiūlymų.|Manęs niekam nereikia.
Plaukti suaugęs neišmoksiu.|Dar nesilaikau ant vandens; užsirašysiu pas trenerį į pradinę grupę.|Perplauksiu ežerą jau šiandien.|Vaikystėje neišmokau – viskas.
Megzti man nervų neužtenka.|Akys dar krenta; numegsiu trumpą juostelę ir tik tada šaliką.|Megztinį baigsiu per vakarą.|Tam reikia kitokio būdo žmogaus.
Kalbėti telefonu su įstaigomis bijau.|Dar neramu; užsirašysiu klausimus ir paskambinsiu rytą.|Skambučiai man vieni juokai.|Aš tokių dalykų negaliu.
Negaliu išlaikyti tvarkos.|Sistema dar neveikia; kas vakarą padėsiu į vietą penkis daiktus.|Namai blizgės amžinai.|Netvarka – mano prigimtis.
Šis kursas man per greitas.|Tempo dar nespėju; peržiūrėsiu įrašą ir paklausiu vieno neaiškaus dalyko.|Galiu praleisti pusę paskaitų.|Aš tiesiog per lėtas žmogus.`.split('\n').filter(Boolean).map(l => l.split('|'));
  async function runGrowth(x) {
    const L = x.level, n = [3, 4, 6, 4, 5, 6][L - 1], typed = L >= 4;
    const items = x.draw('frazes' + L, FIX, n); let score = 0;
    for (let i = 0; i < n; i++) {
      const [fixed, good, hype, fatal] = items[i];
      if (!typed) {
        const opts = x.shuffle([good, hype, fatal]);
        const pick = await x.ask(`Kaip perrašytum: <b>„${x.esc(fixed)}“</b>?`, opts, { correct: opts.indexOf(good), head: `Frazė ${i + 1} iš ${n}`, why: 'Gera frazė pripažįsta, kad sunku, ir nurodo konkretų kitą veiksmą – be tuščių pažadų.' });
        if (pick === opts.indexOf(good)) score++;
      } else {
        await new Promise(res => {
          x.clear(); x.p(`Frazė ${i + 1} iš ${n}`, 'sr-head'); x.p(`Perrašyk savais žodžiais: <b>„${x.esc(fixed)}“</b>`, 'sr-q');
          const t = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Perrašyta frazė' }); x.add(t);
          x.add(x.el('ul', { class: 'note' }, x.el('li', null, 'yra „dar“ arba „kol kas“'), x.el('li', null, 'yra veiksmas (…siu, …šiu)'), x.el('li', null, 'nėra „niekada“ ir „visada“')));
          const msg = x.p('', 'note');
          const check = x.btn('Tikrinti', () => {
            if (x.unsure(t.value, msg)) return;
            const v = t.value.trim().toLowerCase();
            const c = [[/(?<![\p{L}])dar(?![\p{L}])|kol kas/u.test(v), '„dar“ / „kol kas“'], [/[\p{L}](siu|šiu|sim|šim)(?![\p{L}])/u.test(v), 'konkretus veiksmas'], [!/niekada|visada/.test(v), 'be „niekada“ / „visada“']];
            const ok = c.every(z => z[0]); if (ok) score++; t.disabled = true; check.remove();
            x.add(x.el('ul', { class: 'sr-fb' }, c.map(z => x.el('li', null, (z[0] ? '✓ ' : '✗ ') + z[1]))));
            x.p('<b>Pavyzdys:</b> ' + x.esc(good), 'note');
            const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx);
          });
          x.row(check); x.auto(() => t.value ? check : { fill: t, value: 'Šito dar nemoku, rytoj pabandysiu kitaip' });
        });
      }
    }
    x.done({ score, total: n, label: `Tinkamų perrašymų: ${score} iš ${n}`, note: 'Frazė pati nieko nepakeičia – svarbu po jos padaryti tą veiksmą.' });
  }

  /* ---------- 4. Tikslo skaidymas ir stebėjimas ---------- */
  // eilutė: tikslas|žingsnis|žingsnis…
  const GOALS = `
Išmokti 20 naujų žodžių|Susirašyti 20 žodžių|Pasidaryti korteles|Pirmą kartą pereiti korteles|Kitą dieną pasitikrinti|Pakartoti tik neišmoktus
Paruošti vakarienę svečiams|Nuspręsti, ką gaminti|Surašyti pirkinius|Nupirkti produktus|Paruošti ir supjaustyti|Pagaminti|Patiekti į stalą
Išsiųsti darbo paraišką|Rasti skelbimą|Perskaityti reikalavimus|Pritaikyti gyvenimo aprašymą|Parašyti lydraštį|Patikrinti klaidas|Išsiųsti
Nudažyti kambarį|Išmatuoti sienas|Nupirkti dažų|Uždengti baldus ir grindis|Nugruntuoti sienas|Nudažyti sienas|Nuimti uždangalus
Sutvarkyti telefono nuotraukas|Surinkti visas į vieną vietą|Padaryti atsarginę kopiją|Ištrinti dublikatus|Suskirstyti pagal metus|Atsirinkti geriausias
Pasiruošti egzaminui|Sužinoti temas ir datą|Padalyti temas į dienas|Mokytis pagal planą|Spręsti bandomąjį testą|Pakartoti silpnas vietas|Išsimiegoti ir laikyti
Suorganizuoti išvyką prie ežero|Sutarti datą su draugais|Išsirinkti vietą|Pasirūpinti transportu|Susidaryti daiktų sąrašą|Susikrauti daiktus
Pasodinti prieskonius ant palangės|Išsirinkti, ką auginti|Įsigyti vazonų ir žemių|Pripilti žemių|Pasėti sėklas|Palaistyti ir pastatyti šviesoje
Sutvarkyti drabužių spintą|Išimti visus drabužius|Išvalyti lentynas|Atrinkti nenešiojamus|Sudėti likusius pagal rūšį|Atiduoti atrinktus
Parašyti referatą|Pasirinkti temą|Surasti šaltinių|Sudaryti planą|Parašyti juodraštį|Pataisyti ir sutvarkyti šaltinių sąrašą|Įteikti
Surengti vaiko gimtadienį|Sutarti datą ir vietą|Sudaryti svečių sąrašą|Išsiųsti kvietimus|Nupirkti vaišių|Papuošti kambarį|Pasitikti svečius
Įsirengti darbo kampą namie|Išsirinkti vietą|Išmatuoti ją|Įsigyti stalą ir kėdę|Pastatyti baldus|Sureguliuoti apšvietimą
Iškepti pyragą|Susirasti receptą|Patikrinti, ko trūksta|Įkaitinti orkaitę|Užmaišyti tešlą|Kepti|Atvėsinti ir pjaustyti
Pakeisti gyvenamosios vietos adresą įstaigose|Surašyti, kam pranešti|Pasiruošti dokumentus|Užpildyti prašymus|Pateikti juos|Patikrinti, ar pakeista
Sutaisyti pradurtą dviračio padangą|Nuimti ratą|Išimti kamerą|Rasti skylę|Užklijuoti lopą|Sudėti ir pripūsti
Perskaityti knygą klubui|Gauti knygą|Padalyti puslapius į dienas|Skaityti pagal planą|Pasižymėti įdomias vietas|Pasiruošti du klausimus
Sukurti šeimos albumą|Surinkti nuotraukas|Atrinkti geriausias|Sudėlioti pagal laiką|Parašyti prierašus|Atspausdinti
Susitvarkyti elektroninį paštą|Ištrinti reklamas|Atsisakyti nereikalingų prenumeratų|Sukurti kelis aplankus|Perkelti svarbius laiškus|Atsakyti į laukiančius
Pasiruošti žygiui|Pasirinkti maršrutą|Patikrinti orų prognozę|Susidėti vandens ir užkandžių|Apsiauti patogią avalynę|Pranešti artimiesiems, kur eini
Išmokti vieną dainą gitara|Rasti akordus|Išmokti kiekvieną akordą|Lėtai keisti akordus|Sujungti su ritmu|Sugroti visą dainą
Padėti senelei susitvarkyti vaistų dėžutę su vaistininke|Surinkti visus vaistus|Surašyti jų pavadinimus|Nusinešti sąrašą vaistininkei|Sudėti pagal jos patarimus|Nustatyti priminimą
Parduoti nebereikalingą daiktą|Nuvalyti daiktą|Nufotografuoti|Sužinoti panašių kainas|Parašyti skelbimą|Sutarti su pirkėju
Paruošti pristatymą darbe|Išsiaiškinti, kas klausys|Užrašyti pagrindinę mintį|Sudėlioti skaidrių planą|Padaryti skaidres|Surepetuoti balsu
Suplanuoti savaitės pietus|Peržiūrėti, kas yra šaldytuve|Išsirinkti penkis patiekalus|Surašyti trūkstamus produktus|Apsipirkti|Paruošti dalį iš anksto`.split('\n').filter(Boolean).map(l => { const a = l.split('|'); return [a[0], a.slice(1)]; });
  const JUNK = `
Peržiūrėti socialinius tinklus
Palaukti įkvėpimo
Visiems papasakoti, kad beveik padaryta
Nusipirkti naują telefoną
Pažiūrėti dar vieną serialo seriją
Pergalvoti visą gyvenimo tikslą
Perstatyti darbo stalą trečią kartą
Išsirinkti gražiausią sąsiuvinio viršelį
Skaityti komentarus po straipsniu
Atidėti iki kito pirmadienio
Dar kartą pasitikrinti paštą
Sugalvoti, kodėl tai neįmanoma
Pažiūrėti, ką veikia pažįstami
Užsisakyti motyvuojantį plakatą
Savaitę rinktis tobulą programėlę
Išplauti visus langus vietoj to
Pasiskųsti, kad nėra laiko
Perrašyti planą kitomis spalvomis
Pažaisti „tik vieną“ žaidimą
Laukti, kol atsiras ūpas
Lyginti save su kitais
Ieškoti naujausių nuolaidų
Nusipirkti naują telefono dėklą
Įsivaizduoti, kaip visi girs
Apmąstyti, ką veiksi po metų
Perskaityti visas sporto naujienas
Persiųsti draugui juokingą vaizdelį
Parašyti ilgą pažadą sau
Pasverti, ar verta apskritai pradėti
Susikurti dar vieną sąrašų sąrašą`.split('\n').filter(Boolean);
  async function runSteps(x) {
    const L = x.level;
    if (L === 6) return ownGoal(x);
    const picks = x.draw('tikslai' + L, GOALS, L >= 3 ? 2 : 1); let score = 0, total = 0;
    for (const [goal, steps0] of picks) {
      const steps = L === 1 ? steps0.slice(0, 4) : L === 2 ? steps0.slice(0, 5) : steps0;
      const junk = x.draw('pasalinis' + L, JUNK, L >= 5 ? 3 : L >= 4 ? 2 : 0);
      await new Promise(res => {
        x.clear(); x.p('Tikslas: ' + x.esc(goal), 'sr-q'); x.p('Bakstelėk žingsnius iš eilės, nuo pirmo. Kas nepadeda tikslui – neimk. Tikrinamas vienas įprastas eiliškumas – savo gyvenime kai kuriuos žingsnius gali sukeisti.', 'note');
        const done = x.el('ol'); let at = 0, errors = 0; const bar = x.el('div', { class: 'aq-bar', 'aria-hidden': 'true' }, x.el('i'));
        const msg = x.el('p', { class: 'note', role: 'status' }, '0 iš ' + steps.length);
        const btns = x.shuffle(steps.concat(junk)).map(s => { const b = x.el('button', { type: 'button', class: 'sr-opt' }, s); b.onclick = () => {
          if (s === steps[at]) { at++; done.append(x.el('li', null, s)); b.remove(); bar.firstChild.style.width = (100 * at / steps.length) + '%'; msg.textContent = at + ' iš ' + steps.length; if (at === steps.length) finish(); }
          else { errors++; b.classList.add('no'); msg.textContent = 'Dar ne šis. Pagalvok, ką reikia padaryti prieš tai. ' + at + ' iš ' + steps.length; x.after(600, () => b.classList.remove('no')); }
        }; return { s, b }; });
        const list = x.el('div', { class: 'sr-opts' }, btns.map(z => z.b));
        x.add(bar, msg, done, list);
        x.auto(() => at < steps.length ? btns.find(z => z.s === steps[at]).b : null);
        const finish = () => { const ok = Math.max(0, steps.length - errors); score += ok; total += steps.length; list.remove(); x.p(`Klaidingų bandymų: ${errors}. Tai, kad juostoje matai pažangą, ir yra stebėjimas.`, 'sr-fb'); const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx); };
      });
    }
    x.done({ score, total, label: `Be klaidų sudėta: ${score} iš ${total} žingsnių` });
  }
  async function ownGoal(x) {
    let data = x.get('own');
    if (!data) {
      data = await new Promise(res => {
        x.clear(); x.p('Savo tikslas ir 4 maži žingsniai (išliks šioje naršyklėje).', 'sr-q');
        const g = x.el('input', { type: 'text', 'aria-label': 'Tikslas' }); x.add(x.el('label', { class: 'f' }, 'Tikslas', g));
        const ss = [1, 2, 3, 4].map(k => { const i = x.el('input', { type: 'text', 'aria-label': k + ' žingsnis' }); x.add(x.el('label', { class: 'f' }, k + ' žingsnis', i)); return i; });
        const msg = x.p('', 'note');
        const ok = x.btn('Išsaugoti', () => { if (!g.value.trim() || ss.some(s => !s.value.trim())) { msg.textContent = 'Užpildyk visus laukus.'; return; } if (x.unsure([g.value].concat(ss.map(s => s.value)), msg)) return; res({ g: g.value.trim(), s: ss.map(s => ({ t: s.value.trim(), d: false })) }); }); x.row(ok);
        x.auto(() => { const e = [g].concat(ss).find(i => !i.value); return e ? { fill: e, value: 'žingsnis' } : ok; });
      });
      x.set('own', data);
    }
    await new Promise(res => {
      x.clear(); x.p('Tikslas: ' + x.esc(data.g), 'sr-q'); x.p('Pažymėk, kas jau padaryta.', 'note');
      const boxes = data.s.map(s => { const c = x.el('input', { type: 'checkbox' }); c.checked = s.d; c.onchange = () => { s.d = c.checked; x.set('own', data); }; x.add(x.el('label', { class: 'aq-check' }, c, x.el('span', null, s.t))); return c; });
      const fresh = x.btn('Naujas tikslas', () => { x.set('own', null); data = null; res(); }, 'alt'); const ok = x.btn('Išsaugoti pažangą', res); x.row(fresh, ok);
      x.auto(() => boxes.find(c => !c.checked) || ok);
    });
    const d = data ? data.s.filter(s => s.d).length : 0;
    x.done({ score: d, total: 4, label: data ? `Padaryta ${d} iš 4 žingsnių` : 'Tikslas ištrintas', note: 'Grįžk rytoj ir pažymėk kitą žingsnį.' });
  }

  /* ---------- 5. Pirma pabandyk: uždavinys prieš paaiškinimą ---------- */
  // kiekvienas lygis – uždavinių šeima: skaičiai ir aplinkybės kaskart kiti (r(n) grąžina 0…n−1)
  const pick = (r, a) => a[r(a.length)];
  const snailDay = (h, up, down) => Math.ceil((h - up) / (up - down)) + 1;
  const squareCount = (a, b) => Array.from({ length: Math.min(a, b) }, (_, i) => (a - i) * (b - i)).reduce((s, v) => s + v, 0);
  const PUZZLES = [
    r => { const n = 5 + r(12), m = 8 + r(13); const [where, who, verb, noun] = pick(r, [['Kambaryje', 'žmonių', 'pasisveikina rankos paspaudimu', 'paspaudimų'], ['Vakarėlyje', 'svečių', 'susidaužia taurėmis', 'susidaužimų'], ['Stovykloje', 'vaikų', 'nusifotografuoja dviese', 'nuotraukų'], ['Klube', 'narių', 'sužaidžia vieną partiją', 'partijų']]);
      return { nums: [n, m], q: `${where} susirinko ${who}: ${n}. Kiekvienas su kiekvienu vieną kartą ${verb}. Kiek iš viso ${noun}?`, a: n * (n - 1) / 2, m: `Kiekvienas iš ${n} turi porų: ${n - 1}. Sudauginus ${n} × ${n - 1} = ${n * (n - 1)}, bet kiekviena pora suskaičiuota du kartus: ${n * (n - 1)} : 2 = ${n * (n - 1) / 2}.`, q2: `Turnyre komandų yra ${m}, kiekviena su kiekviena žaidžia po kartą. Kiek rungtynių?`, a2: m * (m - 1) / 2 }; },
    r => { const k = 2 + r(19), d = 50 + 10 * r(16), e = 1 + r(9), f = 6 + 2 * r(10);
      const [one, two, two2, one2] = pick(r, [['Raketė ir kamuoliukas', 'kamuoliukas', 'raketė', 'kamuoliuką'], ['Sąsiuvinis ir trintukas', 'trintukas', 'sąsiuvinis', 'trintuką'], ['Puodelis ir lėkštutė', 'lėkštutė', 'puodelis', 'lėkštutę'], ['Skėtis ir maišelis', 'maišelis', 'skėtis', 'maišelį']]);
      return { nums: [k, d, e, f], q: `${one} kartu kainuoja ${d + 2 * k} ct. Vienas daiktas (${two2}) brangesnis už kitą (${one2}) ${d} ct. Kiek centų kainuoja ${two}?`, a: k, m: `Jei pigesnis daiktas kainuoja x, brangesnis x + ${d}. Kartu 2x + ${d} = ${d + 2 * k}, taigi x = ${k} ct. Pirmas „akivaizdus“ atsakymas ${2 * k} ct netinka.`, q2: `Knyga ir skirtukas kartu kainuoja ${f + 2 * e} €. Knyga brangesnė už skirtuką ${f} €. Kiek eurų kainuoja skirtukas?`, a2: e }; },
    r => { const d = 15 + r(36), h = 8 + r(25); const [what, where] = pick(r, [['Vandens lelijos', 'tvenkinio'], ['Ančiuplūdės', 'kūdros'], ['Dumbliai', 'baseino']]);
      return { nums: [d, h], q: `${what} kasdien uždengia dvigubai daugiau ${where}. Visą uždengia per ${d} d. Kelintą dieną uždengta pusė?`, a: d - 1, m: `Galvok nuo galo: jei ${d}-${d % 10 === 3 && d % 100 !== 13 ? 'ią' : 'ą'} dieną pilna, dieną anksčiau buvo perpus mažiau. Atsakymas: ${d - 1}.`, q2: `Bakterijų skaičius kas valandą padvigubėja; indas tampa pilnas po ${h} val. Po kiek valandų buvo užpildytas ketvirtis indo?`, a2: h - 2 }; },
    r => { const make = () => { const up = 3 + r(4), down = 1 + r(up - 1), h = up + (up - down) * (3 + r(7)) - r(up - down); return { h, up, down }; }; const s = make(), t = make();
      return { nums: [s.h, s.up, s.down, t.h, t.up, t.down], q: `Sraigė ${s.h} m gylio šulinyje dieną pakyla ${s.up} m, naktį nuslysta ${s.down} m. Kurią dieną ji išlips?`, a: snailDay(s.h, s.up, s.down), m: `Per parą ji pakyla ${s.up - s.down} m, bet paskutinę dieną nebenuslysta. Reikia sužinoti, po kelių parų iki viršaus liks ne daugiau kaip ${s.up} m: po ${snailDay(s.h, s.up, s.down) - 1}. Kitą dieną ji išlipa – tai ${snailDay(s.h, s.up, s.down)}-a diena.`, q2: `Šulinio gylis ${t.h} m: dieną sraigė pakyla ${t.up} m, naktį nuslysta ${t.down} m. Kurią dieną ji išlips?`, a2: snailDay(t.h, t.up, t.down) }; },
    r => { const step = pick(r, [2, 4, 5, 8, 10, 20]), gaps = 6 + r(20), parts = 4 + r(9), min = 2 + r(7); const [line, post] = pick(r, [['tvoros atkarpoje stulpai statomi', 'stulpų'], ['alėjoje medžiai sodinami', 'medžių'], ['kelio ruože žibintai statomi', 'žibintų'], ['takelyje suoliukai statomi', 'suoliukų']]);
      return { nums: [step, gaps, parts, min], q: `${step * gaps} m ilgio ${line} kas ${step} m, abiejuose galuose taip pat. Kiek ${post}?`, a: gaps + 1, m: `Tarpų ${step * gaps} : ${step} = ${gaps}, o daiktų visada vienu daugiau nei tarpų: ${gaps + 1}.`, q2: `Rąstą reikia supjaustyti į tiek dalių: ${parts}. Vienas pjūvis trunka ${min} min. Kiek minučių užtruks?`, a2: (parts - 1) * min }; },
    r => { const a = 3 + r(5), b = a + r(8), c = 4 + r(4), d = c + r(4);
      return { nums: [a, b, c, d], q: `Kiek iš viso kvadratų (visų dydžių) yra ${a}×${b} langelių lentoje?`, a: squareCount(a, b), m: `Skaičiuok pagal dydį: kvadratų, kurių kraštinė k, telpa (${a} − k + 1) × (${b} − k + 1). Iš eilės: ${Array.from({ length: a }, (_, i) => (a - i) * (b - i)).join(' + ')} = ${squareCount(a, b)}.`, q2: `O ${c}×${d} lentoje?`, a2: squareCount(c, d) }; }
  ];
  function number(x, q, onTry) {
    const inp = x.el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'Atsakymas' });
    x.add(x.el('label', { class: 'f' }, 'Tavo atsakymas (skaičius)', inp));
    const warn = x.p('', 'note');
    const b = x.btn('Bandyti', () => { const v = inp.value.trim(); if (!/^\d{1,9}$/.test(v)) { warn.textContent = v === '' ? 'Pirma parašyk skaičių.' : 'Įrašyk sveikąjį skaičių be ženklų, pvz., 12.'; return; } warn.textContent = ''; onTry(+v, inp, b); }); x.row(b);
    return { inp, b };
  }
  async function runTryFirst(x) {
    const p = x.fresh('uzdavinys' + x.level, () => PUZZLES[x.level - 1](x.rnd), z => z.q); let tries = 0;
    await new Promise(res => {
      x.clear(); x.p('1 dalis: pabandyk pats, paaiškinimo dar nėra.', 'sr-head'); x.p(x.esc(p.q), 'sr-q');
      const msg = x.el('p', { class: 'sr-fb', role: 'status' }, 'Nebijok klysti – bandyk kelis būdus.');
      const show = x.btn('Rodyti metodą', () => { res(); }, 'alt'); show.disabled = true;
      const f = number(x, p.q, (v, inp) => { tries++; show.disabled = false; msg.textContent = v === p.a ? 'Teisingai! Palygink savo būdą su metodu.' : 'Dar ne. Pabandyk kitaip: pvz., išspręsk mažesnį atvejį.'; inp.value = ''; if (v === p.a) f.b.disabled = true; });
      x.add(msg); x.row(show);
      x.auto(() => !show.disabled ? show : f.inp.value ? f.b : { fill: f.inp, value: String(p.a + 1) });
    });
    await new Promise(res => { x.clear(); x.p('2 dalis: metodas', 'sr-head'); x.p(x.esc(p.m), 'sr-fb'); const nx = x.btn('Pritaikyti naujam uždaviniui', res); x.row(nx); x.auto(() => nx); });
    let right = false;
    await new Promise(res => {
      x.clear(); x.p('3 dalis: naujas uždavinys', 'sr-head'); x.p(x.esc(p.q2), 'sr-q');
      const f = number(x, p.q2, (v, inp, b) => { right = v === p.a2; inp.disabled = true; b.remove(); x.p(right ? '<b>Teisingai.</b>' : `<b>Ne.</b> Atsakymas: ${p.a2}. Taikyk tą patį būdą: ${x.esc(p.m)}`, 'sr-fb'); const nx = x.btn('Baigti', res); x.row(nx); x.auto(() => nx); });
      x.auto(() => f.inp.value ? f.b : { fill: f.inp, value: String(p.a2) });
    });
    x.done({ score: right ? 1 : 0, total: 1, label: `Bandymų prieš paaiškinimą: ${tries}; naujas uždavinys ${right ? 'išspręstas' : 'neišspręstas'}` });
  }

  /* ---------- 6. Įtampos perkainojimas: skaičiavimas laikui ---------- */
  async function runPressure(x) {
    const L = x.level, n = [6, 8, 10, 10, 12, 12][L - 1], sec = [15, 12, 10, 8, 7, 6][L - 1];
    const scale = q => new Promise(res => { x.clear(); x.p(q, 'sr-q'); const out = x.el('div', { class: 'sr-stage' }, '5'); const r = x.el('input', { type: 'range', min: '0', max: '10', value: '5', 'aria-label': q }); r.oninput = () => out.textContent = r.value; x.add(out, r); const ok = x.btn('Toliau', () => res(+r.value)); x.row(ok); x.auto(() => ok); });
    const before = await scale('Tuoj skaičiuosi su laiko riba. Kokia įtampa dabar? (0–10)');
    await x.ask('Širdis plaka greičiau? Tai kūnas ruošiasi veikti. Pasirink, ką sau pasakysi:', ['„Aš nekantrauju ir esu pasiruošęs.“', '„Ši energija man padės susikaupti.“', '„Įtampa – ženklas, kad man svarbu.“'], { head: 'Perkainojimas prieš užduotį' });
    let score = 0, last = '';
    for (let i = 0; i < n; i++) {
      let a, b, res, sym;
      if (L <= 2) { a = 11 + x.rnd(60); b = 4 + x.rnd(30); sym = '+'; res = a + b; }
      else if (L <= 4) { if (x.rnd(2)) { a = 40 + x.rnd(60); b = 12 + x.rnd(27); sym = '−'; res = a - b; } else { a = 3 + x.rnd(7); b = 6 + x.rnd(9); sym = '×'; res = a * b; } }
      else { if (x.rnd(2)) { a = 13 + x.rnd(17); b = 3 + x.rnd(7); sym = '×'; res = a * b; } else { a = 100 + x.rnd(400); b = 37 + x.rnd(60); sym = '−'; res = a - b; } }
      const set = new Set([res]); while (set.size < 4) set.add(res + (x.rnd(2) ? 1 : -1) * [1, 2, 10, 3, 11][x.rnd(5)]);
      const opts = x.shuffle([...set]);
      let late = false;
      const p = x.ask(`<span class="aq-sum">${a} ${sym} ${b} = ?</span>`, opts.map(String), { grid: true, head: `${i + 1} iš ${n} · ${sec} s`, auto: opts.indexOf(res) });
      if (last) x.p(last, 'note');
      const bar = x.el('div', { class: 'aq-bar' }, x.el('i', { style: 'width:100%' })); x.add(bar);
      // tas pats laikas ir skaičiumi
      let rest = sec; const left = x.el('div', { class: 'sr-clock', role: 'timer' }, `Liko ${rest} s`); x.add(left);
      const tick = x.every(1000, () => { rest = Math.max(0, rest - 1); left.textContent = `Liko ${rest} s`; if (!rest) x.cancel(tick); });
      const timer = x.after(sec * 1000, () => { late = true; bar.firstChild.style.width = '0'; left.textContent = 'Liko 0 s'; x.p('Laikas! Pasirink vis tiek ir judėk toliau.', 'note'); });
      requestAnimationFrame(() => { bar.firstChild.style.transition = `width ${sec / x.speed}s linear`; bar.firstChild.style.width = '0'; });
      const pick = await p; x.cancel(timer); x.cancel(tick);
      const right = opts[pick] === res;
      if (right && !late) score++;
      last = 'Ankstesnis: ' + (right ? (late ? 'teisingai, bet po laiko.' : '✓ teisingai.') : `✗ ne, ${a} ${sym} ${b} = ${res}.`);
    }
    const after = await scale('Kokia įtampa dabar?');
    x.done({ score, total: n, label: `Teisingai ir laiku: ${score} iš ${n}. Įtampa prieš ${before}, po ${after}`, note: last.replace('Ankstesnis', 'Paskutinis') + ' Jei sunku, lik šiame lygyje ir pabandyk dar kartą.' });
  }

  const S = {
    harkin: { ref: 'Harkin ir kt. (2016), Psychological Bulletin', url: PM(26479070), title: 'Does monitoring goal progress promote goal attainment? A meta-analysis of the experimental evidence', says: '138 tyrimai (19 951 dalyvis): skatinimas stebėti pažangą didino tikslo pasiekimą (d = 0,40), labiau – kai rezultatai užrašomi ar pasakomi kitiems.' },
    joyce: { ref: 'Joyce ir kt. (2018), BMJ Open', url: PM(29903782), title: 'Road to resilience: a systematic review and meta-analysis of resilience training programmes and interventions', says: '11 atsitiktinių imčių tyrimų: kognityvine elgesio terapija ir sąmoningumu pagrįstos atsparumo programos vidutiniškai pagerino psichologinio atsparumo rodiklius (0,44). Tai struktūruotos programos, ne trumpi pratimai ir ne įtampos perkainojimas.' }
  };

  window.SR.page({
    id: 'aq',
    warnings: [window.SR_HELP],
    intro: 'Šeši būdai nepasiduoti: numatyti kliūtis, kalbėtis su savimi naudingai, matyti pažangą ir mokytis iš nesėkmių.',
    honest: '<b>Sąžiningai.</b> „AQ“ (angl. <i>adversity quotient</i>) <b>nėra toks pripažintas matas kaip IQ</b> – čia tai tik srities pavadinimas. Jokio „tavo AQ“ balo nebus. Atkaklumas nereiškia kentėti bet kokia kaina: kartais išmintingiausia sustoti ar paprašyti pagalbos.',
    howto: '<h2>Kaip naudotis</h2><ol><li>Išsirink vieną tikrą tikslą dviem savaitėms.</li><li>Sudaryk WOOP planą ir stebėk žingsnius.</li><li>Kitus pratimus naudok kaip treniruotę įtampai ir nesėkmėms.</li></ol><p>Atkaklumą treniruoja ir ilgi galvosūkiai: <a href="index.html#sokobanas">Sokoban</a>, <a href="index.html#hanojus">Hanojaus bokštai</a>.</p>',
    methods: [
      {
        id: 'jeigu-tai', title: 'Jeigu–tai planai', sub: 'Iš anksto nuspręsti, ką daryti susidūrus su kliūtimi.', evidence: 'v',
        evidenceWhy: 'Metaanalizės rodo, kad „jei–tai“ planai padėjo psichikos sveikatos sunkumų turintiems žmonėms; derinant su mintiniu kontrastavimu poveikis mažas–vidutinis ir galbūt pervertintas dėl publikavimo šališkumo.',
        what: '<p>Gerų ketinimų dažnai neužtenka, nes lemiamu momentu neprisimename, ką ketinome. „Jei–tai“ planas susieja <b>konkretų signalą</b> su <b>konkrečiu veiksmu</b>: „Jei grįžęs atsisėsiu ant sofos, tai iškart persiausiu batelius.“</p><p>Pratime įsimeni planus ir treniruojiesi greitai atsakyti į signalą.</p>',
        steps: ['Įvardyk vieną tikslą.', 'Rask dažniausią akimirką, kai jis sugriūva.', 'Signalą apibrėžk taip, kad atpažintum (kur, kada, kas).', 'Veiksmas – mažas ir įmanomas tą pačią akimirką.', 'Perskaityk planą garsiai ir įsivaizduok situaciją.', 'Po savaitės pataisyk, kas nesuveikė.'],
        plan: ['1 lygis. Sugalvok vieną savo planą.', 'Panaudok jį bent kartą.', '2 lygis.', 'Pažymėk, ar planas suveikė.', '3 lygis.', 'Pataisyk signalą, jei jo nepastebi.', 'Savaitės peržiūra.', '4 lygis.', 'Pridėk antrą savo planą.', '5 lygis.', 'Išbandyk planą sunkią dieną.', '5 lygis.', '6 lygis su laiko riba.', 'Palik 1–2 veikiančius planus, kitus išmesk.'],
        measure: '<p>Skaičiuok, kiek kartų atsirado signalas ir kiek kartų atlikai suplanuotą veiksmą.</p>',
        mistakes: ['Signalas miglotas („kai būsiu pavargęs“).', 'Per daug planų iš karto.', 'Veiksmas per didelis („tai nubėgsiu 10 km“).'],
        limits: '<p>Nepadeda, jei tikslas tau nerūpi ar trūksta įgūdžių bei išteklių.</p>',
        sources: [
          { ref: 'Toli, Webb, Hardy (2016), British Journal of Clinical Psychology', url: PM(25965276), title: 'Does forming implementation intentions help people with mental health problems to achieve goals?', says: '29 eksperimentai su psichikos sveikatos sunkumų turinčiais žmonėmis: „jei–tai“ planai turėjo didelį poveikį tikslų siekimui.' },
          { ref: 'Wang, Wang, Gai (2021), Frontiers in Psychology', url: PM(34054628), title: 'A Meta-Analysis of the Effects of Mental Contrasting With Implementation Intentions on Goal Attainment', says: '21 tyrimas: planai kartu su mintiniu kontrastavimu turėjo mažą–vidutinį poveikį (g = 0,336); dėl publikavimo šališkumo tikrasis gali būti mažesnis.' }
        ],
        ex: { goal: 'Įsimink planus, tada greitai rink veiksmą kiekvienam signalui.', levels: ['1 planas.', '2 planai.', '3 planai.', '3 planai ir pašaliniai signalai.', '4 planai.', '4 planai, 5 s atsakui.'], run: runIfThen }
      },
      {
        id: 'woop', title: 'WOOP: noras ir kliūtis', sub: 'Svajonę sugretinti su tuo, kas trukdys.', evidence: 'v',
        evidenceWhy: 'Metaanalizėje – mažas–vidutinis poveikis tikslų siekimui.',
        what: '<p>WOOP – keturi žingsniai: noras (Wish), geriausias rezultatas (Outcome), vidinė kliūtis (Obstacle) ir planas (Plan). Moksliškai tai vadinama mintiniu kontrastavimu su įgyvendinimo ketinimais.</p><p>Vien svajoti apie sėkmę neužtenka: svarbu greta pamatyti, kas <b>tavyje</b> stabdys, ir nuspręsti, ką tada darysi.</p>',
        steps: ['Rink tikslą, kuris priklauso nuo tavęs.', 'Įsivaizduok geriausią rezultatą.', 'Sąžiningai įvardyk svarbiausią vidinę kliūtį.', 'Įsivaizduok ją.', 'Suformuluok „Jei [kliūtis], tai [veiksmas]“.', 'Kartok trumpai kasdien tam pačiam tikslui.'],
        plan: ['1 lygis: dienos noras.', 'Įvertink, ar planas suveikė.', '2 lygis: savaitės noras.', 'Pakartok su tuo pačiu tikslu.', '3 lygis: vidinė kliūtis.', 'Pastebėk kliūtį realiu metu.', '4 lygis: tikslus „jei–tai“.', 'Pataisyk planą.', '5 lygis: vaizduotė.', 'Trumpas WOOP be ekrano.', '5 lygis.', '6 lygis: dvi kliūtys.', 'WOOP kitam gyvenimo tikslui.', 'Peržiūrėk, kas pasikeitė per 14 dienų.'],
        measure: '<p>Ar suveikė ankstesnis planas (pratimas paklausia) ir kiek suplanuotų veiksmų atlikai per savaitę.</p>',
        mistakes: ['Kliūtimi įvardiji kitus žmones ar orą.', 'Noras nerealus ar ne tavo.', 'Praleidi vaizduotės žingsnį ir tik užpildai laukus.'],
        limits: '<p>Netinka tikslams, kurių beveik neįmanoma pasiekti: tada geriau tikslą keisti.</p>',
        sources: [
          { ref: 'Wang, Wang, Gai (2021), Frontiers in Psychology', url: PM(34054628), title: 'A Meta-Analysis of the Effects of Mental Contrasting With Implementation Intentions on Goal Attainment', says: '24 efektai iš 21 tyrimo (15 907 dalyviai): g = 0,336; poveikis stipresnis, kai mokė žmogus, silpnesnis – pildant raštu.' },
          S.harkin
        ],
        ex: { goal: 'Keturių žingsnių vedlys tavo tikram tikslui.', levels: ['4 žingsniai.', '+ noro laikotarpis.', '+ vidinės kliūties patikra.', '+ tiksli „Jei…, tai…“ forma.', '+ 30 s vaizduotė.', 'dvi kliūtys ir du planai.'], run: runWoop }
      },
      {
        id: 'augimas', title: 'Augimo nuostatos frazės', sub: '„Nemoku“ pakeisti į „dar nemoku – štai ką bandysiu“.', evidence: 'l',
        evidenceWhy: 'Didelės metaanalizės rodo silpną poveikį pasiekimams; kai kurioms grupėms (pvz., silpniau besimokantiems) nauda didesnė.',
        what: '<p>Augimo nuostata – įsitikinimas, kad gebėjimus galima lavinti pastangomis, gerais būdais ir pagalba. Tai <b>ne</b> tikėjimas, kad „galiu viską“.</p><p>Pratime perrašai beviltiškas frazes taip, kad liktų sąžiningumas ir atsirastų veiksmas.</p>',
        steps: ['Pagauk frazę su „niekada“, „visada“, „toks jau esu“.', 'Pridėk „dar“ ar „kol kas“.', 'Įvardyk kitą būdą (ne tik „daugiau stengtis“).', 'Pasirink, ko paklausti ar paprašyti.', 'Padaryk tą veiksmą ir pažymėk rezultatą.'],
        plan: ['1 lygis.', 'Užrašyk 3 savo frazes.', '2 lygis.', 'Vieną perrašyk ir atlik veiksmą.', '3 lygis.', 'Paklausk žmogaus, kaip jis išmoko tai, ko tu nemoki.', 'Savaitės apžvalga.', '4 lygis: rašyk pats.', 'Pagirk kitą už būdą, ne už „talentą“.', '5 lygis.', 'Pabandyk naują strategiją įstrigusioje veikloje.', '5 lygis.', '6 lygis.', 'Palygink savo frazes su tomis, kurias užrašei 2 dieną.'],
        measure: '<p>Skaičiuok atvejus, kai po „nemoku“ sekė konkretus bandymas. Frazės be veiksmo neskaičiuok.</p>',
        mistakes: ['Giri tik pastangas, nors būdas neveikia.', 'Kaltini save, kad turi „fiksuotą“ nuostatą.', 'Tiki, kad nuostata pakeis aplinkybes.'],
        limits: '<p>Nuostata nepakeičia gero mokymo, laiko ir išteklių. Plačiai reklamuojamas didelis poveikis tyrimais nepasitvirtina.</p>',
        sources: [
          { ref: 'Sisk ir kt. (2018), Psychological Science', url: PM(29505339), title: 'To What Extent and Under Which Circumstances Are Growth Mind-Sets Important to Academic Achievement? Two Meta-Analyses', says: 'Dvi metaanalizės (per 365 000 ir per 57 000 dalyvių): nuostatos ryšys su pasiekimais ir intervencijų poveikis apskritai silpni; daugiau naudos galėjo gauti rizikos grupės.' },
          { ref: 'Yeager ir kt. (2019), Nature', url: PM(31391586), title: 'A national experiment reveals where a growth mindset improves achievement', says: 'Nacionalinės imties eksperimentas JAV: trumpa (iki 1 val.) internetinė intervencija pagerino silpniau besimokančių vidurinės mokyklos mokinių pažymius, ypač kai bendraamžių normos tam pritarė.' }
        ],
        ex: { goal: 'Perrašyk „užstrigusias“ frazes.', levels: ['3 frazės, pasirinkimas.', '4 frazės.', '6 frazės.', '4 frazės – rašyk pats.', '5 frazės – rašyk pats.', '6 frazės – rašyk pats.'], run: runGrowth }
      },
      {
        id: 'zingsniai', title: 'Tikslo skaidymas ir stebėjimas', sub: 'Didelį darbą padalyti į žingsnius ir matyti pažangą.', evidence: 'v',
        evidenceWhy: 'Konkrečių tikslų ir pažangos stebėjimo nauda gerai pagrįsta; skaidymo į žingsnius poveikio cituojami šaltiniai atskirai neįvertina.',
        what: '<p>„Sutvarkyti butą“ baugina; „išnešti senus žurnalus“ – įmanoma. Konkretus, pakankamai ambicingas tikslas su grįžtamuoju ryšiu padeda labiau nei „pasistengsiu“.</p><p>Stebėjimas (varnelės, juosta, užrašai) leidžia pastebėti, kad judi, ir laiku pataisyti planą.</p>',
        steps: ['Aprašyk tikslą taip, kad būtų aišku, kada pasiekta.', 'Surašyk žingsnius; pirmas – iki 10 minučių.', 'Patikrink priklausomybes: kas turi būti anksčiau.', 'Išmesk tai, kas tik atrodo kaip darbas.', 'Žymėk padarytus žingsnius matomoje vietoje.', 'Kartą per savaitę peržiūrėk ir pakeisk.'],
        games: [['hanojus', 'Hanojaus bokštai'], ['sokobanas', 'Sokoban']],
        plan: ['1 lygis.', '2 lygis.', '6 lygis: įrašyk savo tikslą.', 'Atlik 1 žingsnį.', '3 lygis.', 'Atlik 2 žingsnį.', 'Parodyk savo pažangą žmogui.', '4 lygis.', 'Atlik 3 žingsnį.', 'Pakoreguok likusius žingsnius.', '5 lygis.', 'Atlik 4 žingsnį.', 'Naujas tikslas su 4 žingsniais.', 'Peržiūrėk, kas padėjo nesustoti.'],
        measure: '<p>Padarytų žingsnių dalis ir dienos, kai pažymėjai pažangą.</p>',
        mistakes: ['Žingsniai per dideli.', 'Planavimas vietoj darymo.', 'Praleidus vieną dieną – visko metimas.'],
        limits: '<p>Kai tikslas neaiškus ar kūrybinis, griežtas skaidymas gali trukdyti – tada kelk mokymosi tikslą („išbandyti 3 būdus“).</p>',
        sources: [
          { ref: 'Locke, Latham (2002), American Psychologist', url: PM(12237980), title: 'Building a practically useful theory of goal setting and task motivation: A 35-year odyssey', says: '35 metų tikslų kėlimo tyrimų apibendrinimas: pagrindiniai dėsningumai, mechanizmai, sąlygos ir teorijos ribos.' },
          S.harkin
        ],
        ex: { goal: 'Sudėk žingsnius eilės tvarka ir stebėk juostą.', levels: ['4 žingsniai.', '5 žingsniai.', 'du tikslai.', 'su 2 pašaliniais.', 'su 3 pašaliniais.', 'tavo tikslas ir varnelės.'], run: runSteps }
      },
      {
        id: 'bandymai', title: 'Pirma pabandyk, paskui mokykis', sub: 'Nesėkmingi bandymai paruošia suprasti sprendimą.', evidence: 'v',
        evidenceWhy: 'Kontroliuoti mokymosi tyrimai (daugiausia matematikos) rodo geresnį supratimą ir perkėlimą; tai ne atkaklumo testas.',
        what: '<p>„Produktyvi nesėkmė“: pirma pats bandai išspręsti uždavinį, kurio metodo dar nežinai, ir tik tada gauni paaiškinimą. Bandydamas pamatai, kas uždavinyje svarbu.</p><p>Svarbu, kad po bandymų <b>būtų</b> paaiškinimas ir naujas uždavinys – vien strigti nenaudinga.</p>',
        steps: ['Perskaityk sąlygą ir pagalvok, ką žinai.', 'Išbandyk bent 2 skirtingus būdus (piešinys, mažesnis atvejis).', 'Užrašyk, kur strigai.', 'Tada skaityk metodą ir palygink su savo bandymu.', 'Iškart pritaikyk naujam uždaviniui.', 'Po kelių dienų pakartok.'],
        games: [['kodas', 'Slaptas kodas'], ['magiskas', 'Magiškas kvadratas'], ['d24', '24']],
        plan: ['1 lygis.', '2 lygis.', 'Poilsis; papasakok kam nors 1 lygio metodą.', '3 lygis.', '4 lygis.', 'Darbe ar moksle: 10 min. bandyk prieš klausdamas.', 'Pakartok 1–2 lygio naujus uždavinius.', '5 lygis.', 'Sugalvok savo panašų uždavinį.', '6 lygis.', 'Žaidimas „24“: 10 min.', 'Grįžk prie anksčiau neišspręsto galvosūkio.', 'Pakartok 3 lygį iš atminties.', 'Užrašyk, kurios strategijos padėjo.'],
        measure: '<p>Kiek skirtingų būdų išbandei ir ar išsprendei naują uždavinį po paaiškinimo.</p>',
        mistakes: ['Iškart spaudi „Rodyti metodą“.', 'Strigęs kartoji tą patį būdą.', 'Praleidi palyginimą su savo bandymu.'],
        limits: '<p>Netinka pavojingoms veikloms (elektra, chemija, technika) – ten pirmiausia instrukcija.</p>',
        sources: [
          { ref: 'Kapur (2014), Cognitive Science', url: PM(24628487), title: 'Productive failure in learning math', says: 'Du atsitiktinių imčių tyrimai: pirma sprendę, o paskui mokęsi mokiniai geriau suprato sąvokas ir perkėlė žinias į naujus uždavinius; procedūrines žinias abi grupės įgijo panašiai.' },
          { ref: 'Kapur (2023), npj Science of Learning', url: PM(37188689), title: 'Prior math achievement and inventive production predict learning from productive failure', says: 'Du kvazieksperimentiniai tyrimai Singapūro mokyklose: su išmokimu stipriau siejosi tai, kiek įvairių sprendimų sugalvojo mokinių grupė (po tris mokinius), nei ankstesni matematikos pasiekimai.' }
        ],
        ex: { goal: 'Uždavinys → tavo bandymai → metodas → naujas uždavinys.', levels: ['poros (paspaudimai).', 'dviejų daiktų kaina.', 'dvigubėjimas.', 'sraigė šulinyje.', 'stulpai ir tarpai.', 'kvadratai lentoje.'], run: runTryFirst }
      },
      {
        id: 'itampa', title: 'Įtampos perkainojimas', sub: 'Sujaudinimą laikyti pasiruošimu, ne priešu.', evidence: 'v',
        evidenceWhy: 'Metaanalizė rodo nedidelį, bet reikšmingą užduočių atlikimo pagerėjimą.',
        what: '<p>Prieš egzaminą ar pasirodymą širdis plaka greičiau. Užuot liepus sau „nurimk“, galima tai įvardyti kaip energiją: „aš nekantrauju ir esu pasiruošęs“.</p><p>Pratime skaičiuoji su laiko riba po tokios frazės ir stebi, kaip keičiasi įtampa. Palyginimas su įprasta savijauta – tik tavo paties stebėjimas, ne eksperimentas.</p>',
        steps: ['Pastebėk kūno ženklus.', 'Įvardyk juos neutraliai: „širdis greita, delnai drėgni“.', 'Pasakyk perkainojančią frazę garsiai.', 'Nukreipk dėmesį į pirmą užduoties žingsnį.', 'Po užduoties užrašyk, kaip sekėsi.'],
        plan: ['1 lygis.', 'Prieš mažą iššūkį pasakyk frazę.', '2 lygis.', 'Užrašyk kūno ženklus prieš pokalbį.', '3 lygis.', 'Frazė prieš susirinkimą.', 'Poilsis.', '4 lygis.', 'Trumpas viešas pasisakymas draugams.', '4 lygis.', '5 lygis.', 'Palygink dieną su fraze ir be.', '6 lygis.', 'Apžvelk: kurie žodžiai tau tinka?'],
        measure: '<p>Teisingų atsakymų skaičius ir įtampa prieš/po. Gyvenime – kaip sekėsi atlikti užduotį, ne kaip stipriai jaudinaisi.</p>',
        mistakes: ['Verti save jaustis ramiai ir pyksti, kad nepavyksta.', 'Naudoji frazę vietoj pasiruošimo.', 'Nuolatinį alinantį stresą laikai „energija“ ir nesiilsi.'],
        limits: '<p>Netinka panikos priepuoliams, perdegimui ar ilgalaikiam distresui – tada reikia pagalbos, ne perkainojimo.</p>',
        sources: [
          { ref: 'Bosshard, Gomez (2024), Scientific Reports', url: PM(38575696), title: 'Effectiveness of stress arousal reappraisal and stress-is-enhancing mindset interventions on task performance outcomes', says: 'Atsitiktinių imčių tyrimų metaanalizė (44 efektai): nedidelis atlikimo pagerėjimas (d = 0,23); autoriai rašo, kad tai ne „sidabrinė kulka“.' },
          { ref: 'Brooks (2014), Journal of Experimental Psychology: General', url: PM(24364682), title: 'Get excited: reappraising pre-performance anxiety as excitement', says: 'Keli tyrimai (dainavimas, viešas kalbėjimas, matematika): sau sakę „aš nekantrauju“ (angl. „I am excited“) pasirodė geriau nei mėginę nurimti.' },
          S.joyce
        ],
        ex: { goal: 'Pasirink frazę ir skaičiuok su laiko riba.', levels: ['6 sudėties veiksmai, 15 s.', '8 sudėties veiksmai, 12 s.', '10 veiksmų, 10 s.', '10 veiksmų, 8 s.', '12 sunkesnių, 7 s.', '12 sunkesnių, 6 s.'], run: runPressure }
      }
    ]
  });
})();
