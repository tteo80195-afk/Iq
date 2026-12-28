/* Istorijos detalės — perskaityk trumpą istoriją ir atsakyk į klausimus apie jos detales. */
(function () {
  const NAMES = {
    m: ['Jonas', 'Tomas', 'Mantas', 'Lukas', 'Paulius', 'Darius', 'Andrius', 'Marius', 'Rokas', 'Matas', 'Domas', 'Karolis', 'Vytautas', 'Saulius', 'Linas', 'Justas', 'Ignas', 'Povilas'],
    f: ['Rūta', 'Eglė', 'Ieva', 'Greta', 'Austėja', 'Gabija', 'Lina', 'Asta', 'Rasa', 'Indrė', 'Milda', 'Agnė', 'Kotryna', 'Ugnė', 'Vaida', 'Dalia', 'Aistė', 'Laura']
  };
  const SHARED = {
    DA: ['pirmadienį', 'antradienį', 'trečiadienį', 'ketvirtadienį', 'penktadienį', 'šeštadienį', 'sekmadienį'],
    DG: ['pirmadienio|pirmadienį', 'antradienio|antradienį', 'trečiadienio|trečiadienį', 'ketvirtadienio|ketvirtadienį', 'penktadienio|penktadienį', 'šeštadienio|šeštadienį', 'sekmadienio|sekmadienį'],
    HR: ['septintą', 'aštuntą', 'devintą', 'dešimtą'], HV: ['šeštą', 'septintą', 'aštuntą', 'devintą']
  };
  /* Istorijos. g — veikėjų A, B, C lytis (m, f arba * — atsitiktinė). Žymės tekste: {A} vardas (tik vardininku), {A?jis:ji} pagal lytį,
     {#k} skaičius su daiktavardžiu (formos: vns., dgs., dgs. kilm.), {$k} pasirinkimas iš sąrašo (dalis 0 — tekstui, 1 — atsakymui, 2 — papildoma).
     Klausimai: [klausimas, 'A' | '#k' | '$k' | '$k:2' | [teisingas, klaidingi...]]. ev — įvykiai chronologine tvarka. */
  const S = [[ // 1 — trumpos (3–4 sakiniai)
    { g: 'f', t: '{A} {$d} rytą nuėjo į turgų. Ji nupirko {#a} {$v} ir didelį kopūstą. Grįždama namo ji sutiko kaimyną, kuris vedžiojo šunį.',
      n: { a: [2, 9, 'kilogramą', 'kilogramus', 'kilogramų'] }, o: { d: 'DG', v: ['obuolių', 'kriaušių', 'bulvių', 'morkų'] },
      q: [['Kas nuėjo į turgų?', 'A'], ['Kurią dieną {A} ėjo į turgų?', '$d'], ['Kiek kilogramų nupirko {A}?', '#a'], ['Ko {A} nupirko kelis kilogramus?', '$v'],
        ['Ką {A} dar nupirko?', ['didelį kopūstą', 'duonos kepalą', 'medaus stiklainį', 'dešimt kiaušinių']], ['Ką vedžiojo kaimynas?', ['šunį', 'vaiką', 'dviratį', 'ožką']]] },
    { g: 'mf', t: '{A} {$d} vakarą iškepė {#p}. Prie stalo atsisėdo ir jo sesuo {B}. Blynus jie valgė su {$u} uogiene ir gėrė arbatą. Po vakarienės {A} išplovė indus.',
      n: { p: [6, 15, 'blyną', 'blynus', 'blynų'] }, o: { d: 'DG', u: ['braškių', 'aviečių', 'vyšnių', 'mėlynių'] },
      q: [['Kas iškepė blynus?', 'A'], ['Kas dar valgė blynus?', 'B'], ['Kiek blynų buvo iškepta?', '#p'], ['Su kokia uogiene jie valgė blynus?', '$u'],
        ['Ką jie gėrė?', ['arbatą', 'kavą', 'pieną', 'sultis']], ['Kurią dieną buvo iškepti blynai?', '$d']],
      ev: ['{A} iškepė blynus', 'Jie valgė blynus su uogiene', '{A} išplovė indus'] },
    { g: 'f', t: '{A} gatvėje rado {$c} piniginę. Joje buvo {#e} ir autobuso bilietas. {A} nunešė piniginę į policijos skyrių. Po dviejų dienų jai paskambino dėkingas savininkas.',
      n: { e: [5, 30, 'euras', 'eurai', 'eurų'] }, o: { c: ['rudą|ruda', 'juodą|juoda', 'raudoną|raudona', 'žalią|žalia'] },
      q: [['Kas rado piniginę?', 'A'], ['Kokios spalvos buvo piniginė?', '$c'], ['Kiek eurų buvo piniginėje?', '#e'], ['Kas dar buvo piniginėje?', ['autobuso bilietas', 'raktas', 'nuotrauka', 'banko kortelė']],
        ['Kur {A} nunešė piniginę?', ['į policijos skyrių', 'į parduotuvę', 'į paštą', 'į mokyklą']], ['Po kiek laiko paskambino savininkas?', ['po dviejų dienų', 'po vienos dienos', 'po trijų dienų', 'po savaitės']]],
      ev: ['{A} rado piniginę', '{A} nunešė piniginę į policiją', 'Paskambino savininkas'] },
    { g: 'mf', t: '{A} kiekvieną rytą vedžioja šunį, vardu {$n}. Šiandien jie apėjo {#r} aplink parko ežerą. Prie fontano juos pasitiko kaimynė {B} ir davė šuniui skanėstą.',
      n: { r: [2, 6, 'ratą', 'ratus', 'ratų'] }, o: { n: ['Reksas', 'Margis', 'Bimas', 'Rudis'] },
      q: [['Kaip vardu šuo?', '$n'], ['Kiek ratų aplink ežerą jie apėjo?', '#r'], ['Kas davė šuniui skanėstą?', 'B'], ['Kur juos pasitiko kaimynė?', ['prie fontano', 'prie suoliuko', 'prie vartų', 'prie kavinės']],
        ['Kada {A} vedžioja šunį?', ['kiekvieną rytą', 'kiekvieną vakarą', 'per pietus', 'tik savaitgaliais']]] },
    { g: 'fm', t: '{A} per gimtadienį gavo {#g}. Labiausiai ji džiaugėsi {$d}, kurį padovanojo brolis {B}. Vakare visi valgė {$t} tortą.',
      n: { g: [3, 9, 'dovaną', 'dovanas', 'dovanų'] }, o: { d: ['dviračiu|dviratis', 'laikrodžiu|laikrodis', 'fotoaparatu|fotoaparatas', 'teleskopu|teleskopas'], t: ['šokoladinį|šokoladinis', 'braškinį|braškinis', 'medaus|medaus', 'varškės|varškės'] },
      q: [['Kas šventė gimtadienį?', 'A'], ['Kiek dovanų gavo {A}?', '#g'], ['Kokia dovana labiausiai patiko?', '$d'], ['Kas padovanojo šią dovaną?', 'B'], ['Koks buvo tortas?', '$t']] },
    { g: 'mm', t: '{A} {$d} po pietų pirmą kartą nuėjo į baseiną. Jis nuplaukė {#m} ir labai pavargo. Treneris {B} pasakė, kad kitą kartą jie mokysis nardyti.',
      n: { m: [2, 8, 'baseino ilgį', 'baseino ilgius', 'baseino ilgių'] }, o: { d: 'DA' },
      q: [['Kur nuėjo {A}?', ['į baseiną', 'į sporto salę', 'į teatrą', 'į biblioteką']], ['Kiek baseino ilgių nuplaukė {A}?', '#m'], ['Kaip vardu treneris?', 'B'],
        ['Ko jie mokysis kitą kartą?', ['nardyti', 'plaukti nugara', 'šokti nuo bokšto', 'plaukti peteliške']], ['Kaip jautėsi {A} po plaukimo?', ['labai pavargo', 'buvo alkanas', 'sušalo', 'supyko']], ['Kurią dieną tai buvo?', '$d']] },
    { g: 'ff', t: '{A} ir jos draugė {B} sodino gėles. {A} pasodino {#t}, o {B} — {#n}. Paskui jos abi palaistė lysves.',
      n: { t: [3, 12, 'tulpę', 'tulpes', 'tulpių'], n: [3, 12, 'narcizą', 'narcizus', 'narcizų'] },
      q: [['Kas pasodino tulpes?', 'A'], ['Kas pasodino narcizus?', 'B'], ['Kiek tulpių buvo pasodinta?', '#t'], ['Kiek narcizų buvo pasodinta?', '#n'],
        ['Ką jos padarė paskui?', ['palaistė lysves', 'išravėjo piktžoles', 'nupjovė žolę', 'nuėjo maudytis']]] },
    { g: 'm', t: '{A} {$d} nuvažiavo pas senelius į kaimą. Senelis parodė jam {#v}, kurie išsirito vakar. Močiutė iškepė {$p} pyragą, ir jie valgė jį sode.',
      n: { v: [3, 12, 'viščiuką', 'viščiukus', 'viščiukų'] }, o: { d: 'DA', p: ['obuolių', 'slyvų', 'varškės', 'vyšnių'] },
      q: [['Pas ką nuvažiavo {A}?', ['pas senelius', 'pas dėdę', 'pas draugą', 'pas tetą']], ['Kiek viščiukų parodė senelis?', '#v'], ['Kada išsirito viščiukai?', ['vakar', 'šiandien', 'prieš savaitę', 'užvakar']],
        ['Kokį pyragą iškepė močiutė?', '$p'], ['Kur jie valgė pyragą?', ['sode', 'virtuvėje', 'prie upės', 'verandoje']], ['Kurią dieną {A} nuvažiavo į kaimą?', '$d']] },
    { g: 'fm', t: '{A} {$v} valandą laukė autobuso. Autobusas vėlavo {#m}. Stotelėje ji sutiko klasės draugą {$x}, ir jie kalbėjo apie {$t}.',
      n: { m: [5, 25, 'minutę', 'minutes', 'minučių'] }, o: { v: 'HR', x: ['Tomą|Tomas', 'Luką|Lukas', 'Domą|Domas', 'Matą|Matas'], t: ['kontrolinį darbą', 'futbolo rungtynes', 'naują filmą', 'klasės ekskursiją'] },
      q: [['Kelintą valandą {A} laukė autobuso?', '$v'], ['Kiek minučių vėlavo autobusas?', '#m'], ['Kas laukė autobuso kartu su ja?', '$x'], ['Apie ką jie kalbėjo?', '$t'], ['Kas laukė autobuso?', 'A']] },
    { g: 'm', t: '{A} {$w} rytą nusprendė sutvarkyti savo kambarį. Jis išnešė {#m} su šiukšlėmis. Po lova jis rado seniai pamestą {$d}. Po valandos kambarys spindėjo švara.',
      n: { m: [2, 5, 'maišą', 'maišus', 'maišų'] }, o: { w: 'DG', d: ['kamuolį', 'laikrodį', 'sąsiuvinį', 'raktą'] },
      q: [['Ką tvarkė {A}?', ['savo kambarį', 'virtuvę', 'garažą', 'balkoną']], ['Kiek maišų su šiukšlėmis išnešė {A}?', '#m'], ['Ką {A} rado po lova?', '$d'],
        ['Per kiek laiko kambarys buvo sutvarkytas?', ['per valandą', 'per pusvalandį', 'per dvi valandas', 'per dieną']], ['Kurią dieną {A} tvarkėsi?', '$w']] },
    { g: 'f', t: '{A} pradėjo skaityti knygą apie {$k}. Knygoje yra {#s}. Per pirmą vakarą ji perskaitė {#p}. Labiausiai jai patiko skyrius apie {$k:2}.',
      n: { s: [120, 380, 'puslapis', 'puslapiai', 'puslapių'], p: [15, 45, 'puslapį', 'puslapius', 'puslapių'] },
      o: { k: ['jūrų gyvūnus|jūrų gyvūnus|banginius', 'senovės Egiptą|senovės Egiptą|piramides', 'kosmosą|kosmosą|Marsą', 'ugnikalnius|ugnikalnius|Islandiją'] },
      q: [['Apie ką buvo knyga?', '$k'], ['Kiek puslapių yra knygoje?', '#s'], ['Kiek puslapių {A} perskaitė pirmą vakarą?', '#p'], ['Apie ką buvo labiausiai patikęs skyrius?', '$k:2']] },
    { g: 'mf', t: '{A} ir {B} išėjo į žygį. Jie nuėjo {#k} ir pasistatė palapinę {$e}. Vakare {B} išvirė sriubos, o {A} kūreno laužą. Naktį jie girdėjo, kaip ūbauja pelėda.',
      n: { k: [6, 18, 'kilometrą', 'kilometrus', 'kilometrų'] }, o: { e: ['prie ežero', 'prie upės', 'miško aikštelėje', 'ant kalvos'] },
      q: [['Kiek kilometrų jie nuėjo?', '#k'], ['Kur jie pasistatė palapinę?', '$e'], ['Kas išvirė sriubos?', 'B'], ['Kas kūreno laužą?', 'A'], ['Ką jie girdėjo naktį?', ['pelėdą', 'vilką', 'lietų', 'griaustinį']]],
      ev: ['Jie pasistatė palapinę', '{B} išvirė sriubos', 'Jie girdėjo pelėdą'] }
  ], [ // 2 — vidutinės (5–6 sakiniai)
    { g: 'fm', t: '{A} ir jos draugas {B} {$d} vakarą nuėjo į kiną. Bilietai kainavo po {#e}. Jie pasirinko {$f} filmą apie {$f:2}. Filmas truko {#t}. {B} nusipirko didelį spragėsių kibirą, o {A} — {$g} gėrimą. Grįždami namo jie sutarė kitą kartą eiti į teatrą.',
      n: { e: [5, 9, 'eurą', 'eurus', 'eurų'], t: [85, 130, 'minutę', 'minutes', 'minučių'] },
      o: { d: 'DG', f: ['animacinį|animacinis|pingvinus', 'nuotykių|nuotykių|piratus', 'fantastinį|fantastinis|robotus', 'detektyvinį|detektyvinis|dingusį paveikslą'], g: ['citrinų', 'apelsinų', 'obuolių', 'mėtų'] },
      q: [['Kurią dieną jie nuėjo į kiną?', '$d'], ['Kiek eurų kainavo vienas bilietas?', '#e'], ['Apie ką buvo filmas?', '$f:2'], ['Kiek minučių truko filmas?', '#t'],
        ['Kas nusipirko spragėsių?', 'B'], ['Kokį gėrimą nusipirko {A}?', '$g'], ['Kur jie sutarė eiti kitą kartą?', ['į teatrą', 'į koncertą', 'į muziejų', 'į cirką']]] },
    { g: 'mm', t: '{A} {$d} rytą pastebėjo, kad dviračio padanga nuleista. Jis nuvažiavo į dirbtuves, kurios buvo už {#k} nuo namų. Meistras {B} pakeitė padangos kamerą ir paprašė {#e}. Dar jis patarė dažniau pripūsti padangas. Grįždamas namo {A} nusipirko {$l}.',
      n: { k: [2, 6, 'kilometro', 'kilometrų', 'kilometrų'], e: [8, 25, 'euro', 'eurų', 'eurų'] }, o: { d: 'DG', l: ['ledų', 'bandelę', 'sulčių', 'vandens'] },
      q: [['Kas nutiko dviračiui?', ['nuleista padanga', 'nutrūko grandinė', 'sulūžo vairas', 'dingo skambutis']], ['Kurią dieną tai buvo?', '$d'], ['Kiek kilometrų nuo namų buvo dirbtuvės?', '#k'],
        ['Kaip vardu meistras?', 'B'], ['Kiek eurų paprašė meistras?', '#e'], ['Ką {A} nusipirko grįždamas namo?', '$l'], ['Ką patarė meistras?', ['dažniau pripūsti padangas', 'pirkti naują dviratį', 'važiuoti lėčiau', 'tepti grandinę']]],
      ev: ['{A} pastebėjo nuleistą padangą', '{B} pakeitė kamerą', '{A} nusipirko {$l}'] },
    { g: 'fm', t: '{A} ir jos mama {$d} kepė sausainius močiutės gimtadieniui. Jos sumaišė {#m} ir {#k}. Į tešlą {A} dar įbėrė {$p}. Iš viso jos iškepė {#s}. Kelis sausainius iškart suvalgė jaunesnysis brolis {B}. Likusius jos sudėjo į {$x} dėžutę.',
      n: { m: [2, 4, 'stiklinę miltų', 'stiklines miltų', 'stiklinių miltų'], k: [2, 4, 'kiaušinį', 'kiaušinius', 'kiaušinių'], s: [18, 40, 'sausainį', 'sausainius', 'sausainių'] },
      o: { d: 'DA', p: ['razinų', 'riešutų', 'šokolado gabalėlių', 'cinamono'], x: ['raudoną|raudonoje', 'mėlyną|mėlynoje', 'žalią|žalioje', 'auksinę|auksinėje'] },
      q: [['Kam buvo kepami sausainiai?', ['močiutės gimtadieniui', 'klasės šventei', 'kaimynams', 'mokytojai']], ['Kiek stiklinių miltų jos sumaišė?', '#m'], ['Kiek kiaušinių jos sudėjo į tešlą?', '#k'],
        ['Ką {A} įbėrė į tešlą?', '$p'], ['Kiek sausainių jos iškepė?', '#s'], ['Kas suvalgė kelis sausainius?', 'B'], ['Kokioje dėžutėje buvo sudėti sausainiai?', '$x']],
      ev: ['Jos sumaišė miltus ir kiaušinius', '{A} įbėrė {$p}', '{B} suvalgė kelis sausainius', 'Sausainiai sudėti į dėžutę'] },
    { g: 'mf', t: '{A} internetu užsisakė {$i}. Siunta keliavo {#d}. Kai kurjerė {B} ją atnešė, {A} nebuvo namie. Todėl siuntą paėmė kaimynas. Vakare {A} atsiėmė siuntą ir padovanojo kaimynui plytelę {$s} šokolado. Naująjį pirkinį jis išbandė tą patį vakarą.',
      n: { d: [2, 9, 'dieną', 'dienas', 'dienų'] }, o: { i: ['stalo žaidimą', 'kuprinę', 'žibintuvėlį', 'ausines'], s: ['juodojo', 'pieniško', 'baltojo', 'riešutinio'] },
      q: [['Ką užsisakė {A}?', '$i'], ['Kiek dienų keliavo siunta?', '#d'], ['Kaip vardu kurjerė?', 'B'], ['Kas paėmė siuntą?', ['kaimynas', 'mama', 'sesuo', 'sargas']],
        ['Kokio šokolado plytelę gavo kaimynas?', '$s'], ['Kada {A} išbandė pirkinį?', ['tą patį vakarą', 'kitą rytą', 'po savaitės', 'savaitgalį']]],
      ev: ['{A} užsisakė {$i}', 'Kurjerė atnešė siuntą', '{A} atsiėmė siuntą iš kaimyno', '{A} išbandė pirkinį'] },
    { g: 'fm', t: '{A} {$d} {$v} valandą turėjo vizitą pas odontologą. Laukiamajame ji laukė {#m} ir skaitė žurnalą apie {$z}. Gydytojas {B} rado vieną nedidelę skylutę ir ją užtaisė. Po vizito {A} dvi valandas negalėjo valgyti. Užtat vakare ji suvalgė didelę lėkštę {$s} sriubos.',
      n: { m: [10, 40, 'minutę', 'minutes', 'minučių'] }, o: { d: 'DA', v: 'HR', z: ['keliones', 'sodininkystę', 'automobilius', 'sveiką mitybą'], s: ['burokėlių', 'žirnių', 'grybų', 'pomidorų'] },
      q: [['Pas kokį gydytoją ėjo {A}?', ['pas odontologą', 'pas akių gydytoją', 'pas šeimos gydytoją', 'pas chirurgą']], ['Kurią dieną buvo vizitas?', '$d'], ['Kelintą valandą buvo vizitas?', '$v'],
        ['Kiek minučių {A} laukė?', '#m'], ['Apie ką buvo žurnalas?', '$z'], ['Kaip vardu gydytojas?', 'B'], ['Kiek valandų {A} negalėjo valgyti?', ['dvi', 'vieną', 'tris', 'keturias']], ['Kokios sriubos {A} suvalgė vakare?', '$s']],
      ev: ['{A} laukė laukiamajame', 'Gydytojas užtaisė skylutę', '{A} suvalgė lėkštę sriubos'] },
    { g: 'mm', t: '{A} {$d} žaidė futbolo rungtynėse už savo mokyklos komandą. Po pirmojo kėlinio jie atsiliko dviem įvarčiais. Antrajame kėlinyje {A} įmušė du įvarčius, o vartininkas {B} atrėmė baudinį. Rungtynės baigėsi lygiosiomis 2:2. Jas stebėjo apie {#z}. Po rungtynių treneris nupirko visai komandai {$p}.',
      n: { z: [40, 200, 'žmogus', 'žmonės', 'žmonių'] }, o: { d: 'DA', p: ['picos', 'ledų', 'limonado', 'kibinų'] },
      q: [['Kurią dieną vyko rungtynės?', '$d'], ['Kiek įvarčių įmušė {A}?', ['du', 'vieną', 'tris', 'nė vieno']], ['Kas atrėmė baudinį?', 'B'], ['Kuo baigėsi rungtynės?', ['lygiosiomis', 'pergale', 'pralaimėjimu', 'buvo nutrauktos']],
        ['Kiek maždaug žiūrovų stebėjo rungtynes?', '#z'], ['Ką treneris nupirko komandai?', '$p'], ['Kaip sekėsi po pirmojo kėlinio?', ['atsiliko dviem įvarčiais', 'pirmavo vienu įvarčiu', 'buvo lygiosios', 'atsiliko vienu įvarčiu']]],
      ev: ['Komanda atsiliko dviem įvarčiais', '{A} įmušė du įvarčius', 'Treneris nupirko {$p}'] },
    { g: 'fm', t: '{A} persikraustė į naują butą. Jame yra {#k} ir didelis balkonas. Daiktus pernešti padėjo jos brolis {B} su draugu. Pirmiausia jie pernešė {#d}, o paskui laiptais užnešė {$s} — tai buvo sunkiausia. Vakare visi valgė picą ant balkono ir žiūrėjo į saulėlydį.',
      n: { k: [2, 4, 'kambarys', 'kambariai', 'kambarių'], d: [14, 30, 'dėžę', 'dėžes', 'dėžių'] }, o: { s: ['šaldytuvą', 'skalbimo mašiną', 'spintą', 'pianiną'] },
      q: [['Kiek kambarių yra naujame bute?', '#k'], ['Kas padėjo pernešti daiktus?', 'B'], ['Kiek dėžių jie pernešė?', '#d'], ['Ką buvo sunkiausia užnešti?', '$s'],
        ['Ką jie valgė vakare?', ['picą', 'cepelinus', 'blynus', 'sriubą']], ['Kur jie vakarieniavo?', ['ant balkono', 'virtuvėje', 'kieme', 'kavinėje']]],
      ev: ['Jie pernešė dėžes', 'Jie užnešė {$s}', 'Visi valgė picą ant balkono'] },
    { g: 'm', t: '{A} {$d} anksti rytą išplaukė valtimi į ežerą žvejoti. Per pirmą valandą jis pagavo {#z}. Paskui ilgai nekibo, todėl {A} pakeitė masalą į {$m}. Netrukus užkibo didelis {$l}, sveriantis beveik {#k}. Į krantą {A} grįžo tik per pietus, o močiutė iš laimikio išvirė žuvienės.',
      n: { z: [2, 7, 'kuoją', 'kuojas', 'kuojų'], k: [2, 4, 'kilogramą', 'kilogramus', 'kilogramų'] }, o: { d: 'DA', m: ['sliekus', 'duoną', 'kukurūzus', 'muses'], l: ['karšis', 'ešerys', 'karpis', 'lynas'] },
      q: [['Kur {A} žvejojo?', ['ežere', 'upėje', 'tvenkinyje', 'jūroje']], ['Kurią dieną jis žvejojo?', '$d'], ['Kiek kuojų jis pagavo per pirmą valandą?', '#z'], ['Į kokį masalą jis pakeitė?', '$m'],
        ['Kokia didelė žuvis užkibo?', '$l'], ['Kiek kilogramų beveik svėrė didžioji žuvis?', '#k'], ['Ką išvirė močiutė?', ['žuvienės', 'sriubos', 'košės', 'kompoto']]],
      ev: ['{A} pagavo kuojų', '{A} pakeitė masalą', 'Užkibo didelis {$l}', 'Močiutė išvirė žuvienės'] },
    { g: 'fm', t: '{A} {$d} nuėjo į biblioteką grąžinti {#k}. Ten kaip tik vyko susitikimas su vaikų rašytoju. Rašytojas {B} skaitė ištraukas iš naujos knygos apie {$t}. {A} nusipirko šią knygą ir gavo rašytojo autografą. Namo ji parsinešė dar {#n} iš bibliotekos.',
      n: { k: [2, 6, 'knygą', 'knygas', 'knygų'], n: [2, 5, 'knygą', 'knygas', 'knygų'] }, o: { d: 'DA', t: ['drąsų katiną', 'kalbantį medį', 'dingusį laivą', 'mažą drakoną'] },
      q: [['Kiek knygų {A} grąžino?', '#k'], ['Kaip vardu rašytojas?', 'B'], ['Apie ką buvo nauja knyga?', '$t'], ['Ką {A} gavo iš rašytojo?', ['autografą', 'dovaną', 'nuotrauką', 'plakatą']],
        ['Kiek knygų ji pasiskolino?', '#n'], ['Kurią dieną ji buvo bibliotekoje?', '$d']],
      ev: ['{A} grąžino knygas', 'Rašytojas skaitė ištraukas', '{A} gavo autografą'] },
    { g: 'mf', t: '{A} ir {B} {$d} išvažiavo prie jūros. Kelionė truko {#v}. Pakeliui jie sustojo {$m} ir išgėrė kavos. Prie jūros pūtė stiprus vėjas, todėl {B} apsivilko {$s} megztinį. Paplūdimyje {A} rado gintaro gabalėlį. Vakare jie valgė kibinus ir grįžo namo jau sutemus.',
      n: { v: [3, 5, 'valandą', 'valandas', 'valandų'] }, o: { d: 'DA', m: ['degalinėje', 'pakelės kavinėje', 'mažame miestelyje', 'poilsio aikštelėje'], s: ['žalią', 'geltoną', 'pilką', 'raudoną'] },
      q: [['Kur jie važiavo?', ['prie jūros', 'į kalnus', 'prie ežero', 'į sostinę']], ['Kiek valandų truko kelionė?', '#v'], ['Kur jie sustojo pakeliui?', '$m'], ['Kokios spalvos megztinį apsivilko {B}?', '$s'],
        ['Kas rado gintaro gabalėlį?', 'A'], ['Ką jie valgė vakare?', ['kibinus', 'cepelinus', 'žuvį', 'blynus']], ['Kodėl {B} apsivilko megztinį?', ['pūtė stiprus vėjas', 'pradėjo lyti', 'sutemo', 'sušlapo drabužiai']]],
      ev: ['Jie sustojo išgerti kavos', '{B} apsivilko megztinį', 'Jie valgė kibinus'] },
    { g: 'ff', t: '{A} jau {#m} mokosi groti {$i}. {$d} vakarą vyko mokyklos koncertas, kuriame ji pirmą kartą grojo prieš žiūrovus. Salėje sėdėjo apie {#z}. Prieš pasirodymą {A} labai jaudinosi, bet mokytoja {B} ją padrąsino. Po koncerto tėtis jai padovanojo {$g} puokštę.',
      n: { m: [2, 6, 'metus', 'metus', 'metų'], z: [50, 150, 'žmogus', 'žmonės', 'žmonių'] }, o: { i: ['smuiku', 'fortepijonu', 'gitara', 'fleita'], d: 'DG', g: ['rožių', 'tulpių', 'ramunių', 'bijūnų'] },
      q: [['Kuo groja {A}?', '$i'], ['Kiek metų {A} mokosi groti?', '#m'], ['Kurią dieną vyko koncertas?', '$d'], ['Kiek maždaug žmonių sėdėjo salėje?', '#z'], ['Kaip vardu mokytoja?', 'B'],
        ['Kokių gėlių puokštę gavo {A}?', '$g'], ['Kas padovanojo gėlių?', ['tėtis', 'mama', 'mokytoja', 'sesuo']]],
      ev: ['{A} jaudinosi prieš pasirodymą', 'Mokytoja ją padrąsino', 'Tėtis padovanojo gėlių'] },
    { g: '*', t: '{A} {$d} padėjo seneliui sukrauti malkas. Jie sukrovė {#e} prie daržinės. Darbą pertraukė lietus, todėl jie {#m} gėrė arbatą verandoje. Senelis papasakojo, kaip jaunystėje pats pasistatė {$p}. Už pagalbą {A} gavo {$a}.',
      n: { e: [3, 7, 'eilę malkų', 'eiles malkų', 'eilių malkų'], m: [20, 45, 'minutę', 'minutes', 'minučių'] }, o: { d: 'DA', p: ['pirtį', 'daržinę', 'tvartą', 'namą'], a: ['medaus stiklainį', 'krepšį obuolių', 'seną kišeninį laikrodį', 'savadarbį suolelį'] },
      q: [['Kam padėjo {A}?', ['seneliui', 'tėčiui', 'kaimynui', 'dėdei']], ['Kiek eilių malkų jie sukrovė?', '#e'], ['Kas pertraukė darbą?', ['lietus', 'vėjas', 'tamsa', 'svečiai']], ['Kiek minučių jie gėrė arbatą?', '#m'],
        ['Ką senelis pasistatė jaunystėje?', '$p'], ['Ką {A} gavo už pagalbą?', '$a'], ['Kurią dieną {A} dirbo pas senelį?', '$d']],
      ev: ['Jie krovė malkas', 'Lietus pertraukė darbą', 'Senelis papasakojo apie jaunystę'] }
  ], [ // 3 — ilgos (6–8 sakiniai)
    { g: 'fm', t: '{A} su tėvais {$d} nuvyko į zoologijos sodą. Bilietas suaugusiam kainavo {#e}, o vaikui — perpus mažiau. Pirmiausia jie aplankė {$g}, kurias kaip tik šėrė. Paskui jie stebėjo, kaip prižiūrėtojas {B} maudo dramblį. Terariume {A} suskaičiavo {#s}. Per pietus kavinėje prie tvenkinio jie valgė {$v}. Išeidama {A} nusipirko pliušinį {$z}.',
      n: { e: [8, 14, 'eurą', 'eurus', 'eurų'], s: [4, 11, 'gyvatę', 'gyvates', 'gyvačių'] }, o: { d: 'DA', g: ['žirafas', 'beždžiones', 'kengūras', 'lamas'], v: ['blynus', 'sriubą', 'dešrainius', 'cepelinus'], z: ['pingviną', 'tigrą', 'meškiuką', 'liūtą'] },
      q: [['Kurią dieną jie lankėsi zoologijos sode?', '$d'], ['Kiek eurų kainavo bilietas suaugusiam?', '#e'], ['Kuriuos gyvūnus jie aplankė pirmiausia?', '$g'], ['Kas maudė dramblį?', 'B'],
        ['Kiek gyvačių suskaičiavo {A}?', '#s'], ['Ką jie valgė per pietus?', '$v'], ['Kokį pliušinį žaislą nusipirko {A}?', '$z'], ['Kur buvo kavinė?', ['prie tvenkinio', 'prie išėjimo', 'prie terariumo', 'prie dramblių aptvaro']]],
      ev: ['Jie aplankė {$g}', 'Prižiūrėtojas maudė dramblį', '{A} suskaičiavo gyvates', 'Jie pietavo kavinėje', '{A} nusipirko pliušinį žaislą'] },
    { g: '*f', t: '{$d} mokykloje vyko gaisro pratybos. Pamokos metu suskambo signalas, ir mokytoja {B} liepė visiems ramiai išeiti į kiemą. {A} tuo metu rašė {$k} kontrolinį. Iš pastato visi išėjo per {#m}. Kieme ugniagesiai parodė, kaip naudotis gesintuvu. Į klasę mokiniai grįžo po {#p}, ir kontrolinis buvo atidėtas iki {$r}.',
      n: { m: [2, 6, 'minutę', 'minutes', 'minučių'], p: [15, 40, 'minutės', 'minučių', 'minučių'] }, o: { d: 'DA', k: ['matematikos', 'anglų kalbos', 'istorijos', 'gamtos'], r: ['rytojaus|iki rytojaus', 'penktadienio|iki penktadienio', 'kitos savaitės|iki kitos savaitės', 'pirmadienio|iki pirmadienio'] },
      q: [['Kurią dieną vyko pratybos?', '$d'], ['Kokio dalyko kontrolinį rašė {A}?', '$k'], ['Kas liepė išeiti į kiemą?', 'B'], ['Per kiek minučių visi išėjo iš pastato?', '#m'],
        ['Ką parodė ugniagesiai?', ['kaip naudotis gesintuvu', 'kaip tvarstyti žaizdas', 'kaip kviesti pagalbą', 'savo automobilį']], ['Po kiek minučių mokiniai grįžo į klasę?', '#p'], ['Iki kada atidėtas kontrolinis?', '$r']],
      ev: ['Suskambo signalas', 'Visi išėjo į kiemą', 'Ugniagesiai parodė gesintuvą', 'Mokiniai grįžo į klasę'] },
    { g: 'fm', t: 'Pavasarį {A} kieme įsirengė nedidelį daržą. Į pirmą lysvę ji pasėjo {$s}, o į antrą pasodino {#p}. Kaimynas {B} patarė daržą mulčiuoti šienu, kad dirva neišdžiūtų. Birželį užėjo karščiai, ir {A} laistė daržą kiekvieną vakarą. Rugpjūtį ji nuskynė {#k}. Dalį derliaus ji padovanojo kaimynui, o iš likusių pomidorų išvirė padažo.',
      n: { p: [6, 14, 'pomidoro daigą', 'pomidorų daigus', 'pomidorų daigų'], k: [5, 15, 'kilogramą pomidorų', 'kilogramus pomidorų', 'kilogramų pomidorų'] }, o: { s: ['morkas', 'ridikėlius', 'burokėlius', 'salotas'] },
      q: [['Ką {A} pasėjo pirmoje lysvėje?', '$s'], ['Kiek pomidorų daigų ji pasodino?', '#p'], ['Kas patarė mulčiuoti daržą?', 'B'], ['Kuo patarta mulčiuoti daržą?', ['šienu', 'pjuvenomis', 'akmenukais', 'žieve']],
        ['Kada užėjo karščiai?', ['birželį', 'liepą', 'gegužę', 'rugpjūtį']], ['Kiek kilogramų pomidorų nuskynė {A}?', '#k'], ['Ką ji išvirė iš pomidorų?', ['padažo', 'sriubos', 'uogienės', 'sulčių']], ['Kada {A} laistė daržą?', ['kiekvieną vakarą', 'kiekvieną rytą', 'kas antrą dieną', 'per pietus']]],
      ev: ['{A} pasėjo {$s}', 'Kaimynas patarė mulčiuoti', 'Užėjo karščiai', '{A} nuskynė pomidorus'] },
    { g: '*f', t: '{A} {$d} rytą traukiniu važiavo į svečius. Traukinys išvyko {$t} valandą, o kelionė truko {#h}. Šalia sėdėjo senyva moteris, kuri mezgė {$m} šaliką. Ji pavaišino {A?jį:ją} {$o}. Pusiaukelėje traukinys {#s} stovėjo stotyje, nes buvo taisomi bėgiai. {A?Atvykusį jį:Atvykusią ją} pasitiko pusseserė {B} su savo šuniuku. Iki jos namų jie ėjo pėsčiomis apie {#k}.',
      n: { h: [2, 4, 'valandą', 'valandas', 'valandų'], s: [10, 25, 'minutę', 'minutes', 'minučių'], k: [1, 3, 'kilometrą', 'kilometrus', 'kilometrų'] },
      o: { d: 'DG', t: 'HR', m: ['raudoną', 'žalią', 'mėlyną', 'dryžuotą'], o: ['obuoliu', 'saldainiu', 'sausainiu', 'riestainiu'] },
      q: [['Kurią dieną vyko kelionė?', '$d'], ['Kelintą valandą išvyko traukinys?', '$t'], ['Kiek valandų truko kelionė?', '#h'], ['Kokį šaliką mezgė moteris?', '$m'], ['Kuo moteris {A?jį:ją} pavaišino?', '$o'],
        ['Kiek minučių traukinys stovėjo stotyje?', '#s'], ['Kodėl traukinys stovėjo?', ['buvo taisomi bėgiai', 'sugedo lokomotyvas', 'laukė kito traukinio', 'įlipo daug keleivių']], ['Kas {A?jį:ją} pasitiko?', 'B'], ['Kiek kilometrų jie ėjo pėsčiomis?', '#k']],
      ev: ['Traukinys išvyko', 'Moteris {A?jį:ją} pavaišino {$o}', 'Traukinys stovėjo stotyje', 'Pusseserė {A?jį:ją} pasitiko'] },
    { g: 'fm', t: '{A} {$d} šventė gimtadienį ir pakvietė {#s}. Ji iškepė du pyragus: {$p} ir obuolių. Pirmasis atėjo kaimynas {B}, kuris atnešė didelį {$g}. Vėliausiai atėjo jos klasės draugė, nes pasiklydo ieškodama namo. Visi kartu žaidė {$w} ir daug juokėsi. Gimtadienio torte degė {#c}. Vakarėlis baigėsi tik {$v} valandą vakaro.',
      n: { s: [6, 14, 'svečią', 'svečius', 'svečių'], c: [8, 15, 'žvakutė', 'žvakutės', 'žvakučių'] },
      o: { d: 'DA', p: ['šokoladinį', 'vyšnių', 'morkų', 'varškės'], g: ['stalo žaidimą', 'gėlių vazoną', 'balioną', 'arbūzą'], w: ['šarades', 'slėpynes', 'stalo tenisą', 'badmintoną'], v: ['aštuntą', 'devintą', 'dešimtą', 'vienuoliktą'] },
      q: [['Kiek svečių pakvietė {A}?', '#s'], ['Kokį pyragą, be obuolių, iškepė {A}?', '$p'], ['Kas atėjo pirmasis?', 'B'], ['Ką atnešė pirmasis svečias?', '$g'], ['Kodėl vėlavo klasės draugė?', ['pasiklydo', 'vėlavo autobusas', 'pamiršo dovaną', 'sirgo']],
        ['Ką visi kartu žaidė?', '$w'], ['Kiek žvakučių degė torte?', '#c'], ['Kelintą valandą baigėsi vakarėlis?', '$v']],
      ev: ['Atėjo kaimynas {B}', 'Atėjo klasės draugė', 'Visi žaidė {$w}', 'Vakarėlis baigėsi'] },
    { g: 'mm', t: '{A} ir jo dėdė {B} {$d} spaudė obuolių sultis. Jie prisirinko {#k}. Obuolius pirmiausia nuplovė, paskui supjaustė ir sumalė. Iš vieno maišo išeidavo apie {#l}. Sultis jie supylė į {$i} ir pasterizavo. Darbą trumpam pertraukė dėdės katinas, įšokęs į obuolių dėžę. Vakare {A} parsivežė namo {#b}, ir mama apsidžiaugė, kad jų užteks visai žiemai.',
      n: { k: [3, 8, 'maišą obuolių', 'maišus obuolių', 'maišų obuolių'], l: [6, 12, 'litras sulčių', 'litrai sulčių', 'litrų sulčių'], b: [4, 10, 'indą sulčių', 'indus sulčių', 'indų sulčių'] },
      o: { d: 'DA', i: ['stiklainius', 'butelius', 'kanistrus', 'dėžutes su čiaupu'] },
      q: [['Kaip vardu dėdė?', 'B'], ['Kurią dieną jie spaudė sultis?', '$d'], ['Kiek maišų obuolių jie prisirinko?', '#k'], ['Kiek litrų sulčių išeidavo iš vieno maišo?', '#l'], ['Į ką jie supylė sultis?', '$i'],
        ['Kas pertraukė darbą?', ['katinas', 'šuo', 'kaimynas', 'lietus']], ['Kiek indų sulčių {A} parsivežė namo?', '#b'], ['Kodėl apsidžiaugė mama?', ['sulčių užteks visai žiemai', 'sultys buvo saldžios', 'obuoliai buvo dideli', 'atvažiavo dėdė']]],
      ev: ['Jie nuplovė obuolius', 'Jie sumalė obuolius', 'Jie supylė sultis į {$i}', '{A} parsivežė sultis namo'] },
    { g: '*f', t: '{A} {$d} su klase važiavo į ekskursiją į {$m}. Autobusu važiavo {#v}. Gidė {B} pasakojo, kad muziejus įkurtas prieš {#y}. Labiausiai {A?jam:jai} patiko salė su {$m:2}. Per pertrauką visi valgė sumuštinius muziejaus kieme. Grįžtant autobusas užstrigo kamštyje ir vėlavo {#k}. Kitą dieną mokytoja paprašė parašyti rašinį apie ekskursiją.',
      n: { v: [18, 28, 'mokinys', 'mokiniai', 'mokinių'], y: [40, 120, 'metus', 'metus', 'metų'], k: [10, 40, 'minutę', 'minutes', 'minučių'] },
      o: { d: 'DA', m: ['gamtos muziejų|gamtos|dinozaurų griaučiais', 'technikos muziejų|technikos|senais automobiliais', 'pilies muziejų|pilies|riterių šarvais', 'laikrodžių muziejų|laikrodžių|seniausiais laikrodžiais'] },
      q: [['Į kokį muziejų važiavo klasė?', '$m'], ['Kiek mokinių važiavo autobusu?', '#v'], ['Kaip vardu gidė?', 'B'], ['Prieš kiek metų įkurtas muziejus?', '#y'], ['Su kuo buvo labiausiai patikusi salė?', '$m:2'],
        ['Kur mokiniai valgė sumuštinius?', ['muziejaus kieme', 'autobuse', 'kavinėje', 'parke']], ['Kiek minučių vėlavo autobusas grįžtant?', '#k'], ['Ką paprašė parašyti mokytoja?', ['rašinį apie ekskursiją', 'laišką gidei', 'eilėraštį', 'padėką vairuotojui']]],
      ev: ['Gidė pasakojo apie muziejų', 'Mokiniai valgė sumuštinius', 'Autobusas užstrigo kamštyje', 'Mokytoja paprašė parašyti rašinį'] },
    { g: 'mf', t: '{$d} naktį taip prisnigo, kad {A} ryte negalėjo atidaryti vartelių. Jis kasė sniegą beveik {#v}. Kaimynė {B} atnešė jam karštos {$a}. Paskui jos vaikai nulipdė sniego senį, o vietoj nosies įsmeigė {$n}. Autobusai tą rytą vėlavo, todėl į darbą {A} atvyko tik {$t} valandą. Viršininkas nesupyko, nes ir pats vėlavo. Vakare termometras rodė {#c}.',
      n: { v: [2, 3, 'valandą', 'valandas', 'valandų'], c: [5, 22, 'laipsnį šalčio', 'laipsnius šalčio', 'laipsnių šalčio'] },
      o: { d: 'DG', a: ['arbatos', 'kakavos', 'kavos', 'sriubos'], n: ['morką', 'kankorėžį', 'raudoną pipirą', 'šakelę'], t: ['devintą', 'dešimtą', 'vienuoliktą', 'dvyliktą'] },
      q: [['Kodėl {A} negalėjo atidaryti vartelių?', ['prisnigo daug sniego', 'užšalo spyna', 'pamiršo raktą', 'sulūžo vyriai']], ['Kiek valandų {A} kasė sniegą?', '#v'], ['Ko karšto atnešė kaimynė?', '$a'], ['Kaip vardu kaimynė?', 'B'],
        ['Ką vaikai įsmeigė vietoj nosies?', '$n'], ['Kelintą valandą {A} atvyko į darbą?', '$t'], ['Kodėl viršininkas nesupyko?', ['pats vėlavo', 'buvo atostogose', 'sirgo', 'dirbo iš namų']], ['Kiek laipsnių šalčio rodė termometras vakare?', '#c']],
      ev: ['{A} kasė sniegą', 'Kaimynė atnešė karštos {$a}', 'Vaikai nulipdė sniego senį', '{A} atvyko į darbą'] },
    { g: 'fm', t: 'Šuo, vardu {$n}, {$d} vakarą pabėgo iš kiemo, nes {A} paliko atvirus vartelius. {A} ir jos brolis {B} ieškojo jo beveik {#v}. Jie išklijavo {#s} su šuns nuotrauka. Kitą rytą paskambino moteris, kuri šunį rado {$p}. Šuo buvo sveikas, tik labai alkanas ir purvinas. Grįžęs namo {$n} suėdė dvigubą porciją ir užmigo. Nuo tada {A} visada patikrina, ar varteliai uždaryti.',
      n: { v: [2, 4, 'valandą', 'valandas', 'valandų'], s: [5, 20, 'skelbimą', 'skelbimus', 'skelbimų'] },
      o: { n: ['Reksas', 'Pūkas', 'Bimas', 'Kaštonas'], d: 'DG', p: ['prie parduotuvės', 'prie mokyklos', 'prie bažnyčios', 'prie geležinkelio stoties'] },
      q: [['Kaip vardu šuo?', '$n'], ['Kurią dieną pabėgo šuo?', '$d'], ['Kodėl šuo pabėgo?', ['varteliai buvo atviri', 'išgąsdino perkūnija', 'vijosi katę', 'nutrūko pavadėlis']], ['Kas padėjo ieškoti šuns?', 'B'],
        ['Kiek valandų jie ieškojo šuns?', '#v'], ['Kiek skelbimų jie išklijavo?', '#s'], ['Kur buvo rastas šuo?', '$p'], ['Koks buvo šuo, kai jį rado?', ['alkanas ir purvinas', 'sužeistas', 'šlapias ir sušalęs', 'labai piktas']]],
      ev: ['Šuo pabėgo iš kiemo', 'Jie išklijavo skelbimus', 'Paskambino moteris', 'Šuo suėdė dvigubą porciją'] },
    { g: 'mf', t: '{A} nusprendė perdažyti virtuvę {$c} spalva. Parduotuvėje jis nupirko {#l} ir du volelius. Namie jis uždengė baldus plėvele ir apklijavo kampus juostele. Dažyti padėjo draugė {B}, kuri dirba dailininke. Prireikė dviejų sluoksnių, todėl darbas užtruko {#d}. Likusius dažus {A} atidavė kaimynui, kuris dažė {$t}. Dabar virtuvė atrodo šviesesnė ir erdvesnė.',
      n: { l: [4, 10, 'litrą dažų', 'litrus dažų', 'litrų dažų'], d: [2, 4, 'dieną', 'dienas', 'dienų'] }, o: { c: ['šviesiai žalia', 'gelsva', 'melsva', 'smėlio'], t: ['tvorą', 'pavėsinę', 'šuns būdą', 'suoliuką'] },
      q: [['Kokia spalva buvo dažyta virtuvė?', '$c'], ['Kiek litrų dažų nupirko {A}?', '#l'], ['Kas padėjo dažyti?', 'B'], ['Kuo dirba {B}?', ['dailininke', 'mokytoja', 'gydytoja', 'architekte']],
        ['Kiek dienų užtruko darbas?', '#d'], ['Kodėl darbas užtruko?', ['prireikė dviejų sluoksnių', 'pritrūko dažų', 'sugedo volelis', 'nuolat lijo']], ['Ką dažė kaimynas?', '$t']],
      ev: ['{A} nupirko dažų', '{A} uždengė baldus plėvele', 'Jie dažė virtuvę', '{A} atidavė likusius dažus kaimynui'] },
    { g: 'ff', t: '{A} {$d} dalyvavo miesto bėgime. Ji bėgo {$k} distanciją. Bėgime dalyvavo {#z}, o startas buvo {$v} valandą. Penktame kilometre {A} atsigėrė vandens ir suvalgė pusę banano. Paskutinį kilometrą ją palaikė draugė {B}, kuri stovėjo prie finišo su plakatu. Finišavusi ji gavo medalį ir {$c} marškinėlius. Kitais metais {A} nori įveikti ilgesnę distanciją.',
      n: { z: [300, 900, 'bėgikas', 'bėgikai', 'bėgikų'] }, o: { d: 'DA', k: ['dešimties kilometrų|10', 'penkiolikos kilometrų|15', 'dvidešimt vieno kilometro|21', 'aštuonių kilometrų|8'], v: 'HR', c: ['geltonus', 'žalius', 'oranžinius', 'baltus'] },
      q: [['Kurią dieną vyko bėgimas?', '$d'], ['Kokio ilgio distanciją bėgo {A} (km)?', '$k'], ['Kiek bėgikų dalyvavo?', '#z'], ['Kelintą valandą buvo startas?', '$v'], ['Ką {A} suvalgė penktame kilometre?', ['pusę banano', 'obuolį', 'šokolado batonėlį', 'saują razinų']],
        ['Kas ją palaikė paskutinį kilometrą?', 'B'], ['Kokius marškinėlius gavo {A}?', '$c'], ['Ką {A} nori padaryti kitais metais?', ['įveikti ilgesnę distanciją', 'bėgti trumpesnę distanciją', 'dalyvauti dviračių lenktynėse', 'būti teisėja']]],
      ev: ['Prasidėjo bėgimas', '{A} atsigėrė vandens', 'Draugė ją palaikė', '{A} gavo medalį'] },
    { g: 'mm', t: '{$d} kieme vyko kaimynų talka. Į ją susirinko {#z}. {A} atnešė kastuvą ir grėblį, o kaimynas {B} — {$i}. Pirmiausia visi surinko šiukšles ir sugrėbė lapus. Paskui jie pasodino {#m} prie žaidimų aikštelės, o {A} nudažė suoliukus {$c} spalva. Darbą baigus, kaimynė iš trečio aukšto visiems išvirė {$s} sriubos. Nuspręsta tokią talką rengti kiekvieną pavasarį.',
      n: { z: [9, 25, 'žmogus', 'žmonės', 'žmonių'], m: [3, 9, 'liepą', 'liepas', 'liepų'] }, o: { d: 'DA', i: ['karutį', 'kopėčias', 'pjūklą', 'žoliapjovę'], c: ['žalia', 'mėlyna', 'ruda', 'geltona'], s: ['grybų', 'žirnių', 'pupelių', 'daržovių'] },
      q: [['Kurią dieną vyko talka?', '$d'], ['Kiek žmonių susirinko?', '#z'], ['Ką atnešė {B}?', '$i'], ['Ką nudažė {A}?', ['suoliukus', 'tvorą', 'supynes', 'šiukšliadėžes']],
        ['Kiek liepų buvo pasodinta?', '#m'], ['Kokia spalva {A} nudažė suoliukus?', '$c'], ['Kokios sriubos išvirė kaimynė?', '$s'], ['Kada nuspręsta rengti talką?', ['kiekvieną pavasarį', 'kiekvieną rudenį', 'kas mėnesį', 'kitais metais']]],
      ev: ['Visi surinko šiukšles', 'Jie pasodino liepas', 'Kaimynė išvirė sriubos'] }
  ]];
  // lygių lentelė
  const P = { bucket: [0, 0, 1, 1, 2, 2], nq: [3, 4, 4, 5, 5, 6], k: [3, 3, 4, 4, 4, 4], speed: [11, 13, 14, 16, 17, 19], inter: [0, 0, 0, 0, 6, 8], order: [0, 0, 1, 1, 1, 1] };
  const shuf = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const form = (n, f) => n % 10 === 0 || (n % 100 >= 10 && n % 100 <= 20) ? f[2] : n % 10 === 1 ? f[0] : f[1];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function build(st, r, L) {
    const used = new Set(), names = {}, nums = {}, ch = {};
    [...st.g].forEach((g, i) => { const gg = g === '*' ? (r() < .5 ? 'm' : 'f') : g; const pool = NAMES[gg].filter(x => !used.has(x)); const nm = pool[Math.floor(r() * pool.length)]; used.add(nm); names['ABC'[i]] = { n: nm, g: gg }; });
    const list = k => typeof st.o[k] === 'string' ? SHARED[st.o[k]] : st.o[k];
    const part = (s, p) => { const a = s.split('|'); return a[Math.min(p, a.length - 1)]; };
    for (const k in st.n || {}) { const [a, b] = st.n[k]; nums[k] = a + Math.floor(r() * (b - a + 1)); }
    for (const k in st.o || {}) ch[k] = Math.floor(r() * list(k).length);
    const fill = s => s.replace(/\{([ABC])\?([^:}]*):([^}]*)\}/g, (_, x, m, f) => names[x].g === 'm' ? m : f).replace(/\{([ABC])\}/g, (_, x) => names[x].n)
      .replace(/\{#(\w+)\}/g, (_, k) => nums[k] + ' ' + form(nums[k], st.n[k].slice(2))).replace(/\{\$(\w+)(?::(\d))?\}/g, (_, k, p) => part(list(k)[ch[k]], +(p || 0)));
    const text = fill(st.t).replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase()), k = P.k[L];
    const mk = (q, spec) => {
      let ans, wrong;
      if (Array.isArray(spec)) { ans = fill(spec[0]); wrong = shuf(spec.slice(1).map(fill), r); }
      else if (/^[ABC]$/.test(spec)) { const me = names[spec]; ans = me.n; wrong = Object.values(names).filter(x => x !== me).map(x => x.n).concat(shuf(NAMES[me.g].filter(x => !used.has(x)), r)); }
      else if (spec[0] === '#') { const v = nums[spec.slice(1)], step = v <= 12 ? 1 : v <= 30 ? 2 : v <= 100 ? 5 : 10 * Math.ceil(v / 150);
        ans = String(v); wrong = shuf([-3, -2, -1, 1, 2, 3].map(d => v + d * step).filter(x => x > 0), r).map(String); }
      else { const [kk, p] = spec.slice(1).split(':'), it = list(kk), pp = p == null ? 1 : +p; ans = part(it[ch[kk]], pp); wrong = shuf(it.filter((_, i) => i !== ch[kk]).map(x => part(x, pp)), r); }
      const opts = [...new Set([ans, ...wrong.filter(w => w !== ans)])].slice(0, k);
      return { q: fill(q), ans, opts: shuf(opts, r) };
    };
    let qs = shuf(st.q.slice(), r).slice(0, P.nq[L] - (st.ev && P.order[L] ? 1 : 0)).map(([q, s]) => mk(q, s));
    if (st.ev && P.order[L]) {
      const ev = st.ev.map(e => cap(fill(e))), t = Math.floor(r() * (ev.length >= 4 ? 3 : 2));
      if (t === 0) qs.push({ q: 'Kas įvyko anksčiausiai?', ans: ev[0], opts: shuf([ev[0], ...shuf(ev.slice(1), r)].slice(0, k), r) });
      else if (t === 1) qs.push({ q: 'Kas įvyko vėliausiai?', ans: ev[ev.length - 1], opts: shuf([ev[ev.length - 1], ...shuf(ev.slice(0, -1), r)].slice(0, k), r) });
      else { const i = Math.floor(r() * (ev.length - 1)), raw = fill(st.ev[i]), lead = /^\{/.test(st.ev[i]) ? raw : raw.charAt(0).toLowerCase() + raw.slice(1);
        qs.push({ q: `Kas įvyko iš karto po to, kai ${lead}?`, ans: ev[i + 1], opts: shuf([ev[i + 1], ...shuf(ev.filter((_, j) => j !== i && j !== i + 1), r)].slice(0, k), r) }); }
      qs = shuf(qs, r);
    }
    return { text, qs };
  }
  function gen(L, task, r, si) {
    const B = S[P.bucket[L]], st = B[si == null ? Math.floor(r() * B.length) : si], { text, qs } = build(st, r, L);
    const read = Math.round((4 + text.length / P.speed[L]) * (1 - 0.02 * task));
    const inter = Array.from({ length: P.inter[L] }, () => { const a = 12 + Math.floor(r() * 78), b = 3 + Math.floor(r() * 7), s = a + b;
      return { q: `${a} + ${b} = ?`, ans: String(s), opts: shuf([s, s + 1 + Math.floor(r() * 2), s - 1 - Math.floor(r() * 2)].map(String), r) }; });
    return { text, qs, read, inter, need: qs.length - 1 };
  }

  IQ.register({
    id: 'istorija', name: 'Istorijos detalės', cat: 'atmintis',
    desc: 'Perskaityk trumpą kasdienę istoriją ir atsakyk, kas, ką, kada ir kiek joje darė.',
    skill: 'Epizodinė atmintis',
    rules: '<p>Parodoma trumpa istorija. Perskaityk ją per nurodytą laiką (jei baigei anksčiau, spausk „Perskaičiau“). Tada istorija paslepiama ir užduodami klausimai apie jos detales: kas ką darė, kiek ko buvo, kurią dieną ar valandą, kokia tvarka vyko įvykiai. Kiekvieną kartą vardai, skaičiai ir kai kurios detalės parenkami iš naujo, todėl tą pačią istoriją verta skaityti atidžiai.</p>' +
      '<p>Užduotį įveiki suklydęs ne daugiau kaip vieną kartą. Lygiai: 1 lygis — trumpa istorija (3–4 sakiniai), 3 klausimai po 3 variantus; 2 lygis — 4 klausimai; 3 lygis — vidutinė istorija (5–6 sakiniai), 4 variantai ir klausimas apie įvykių tvarką; 4 lygis — 5 klausimai; 5 lygis — ilga istorija (6–7 sakiniai), o prieš klausimus — 6 trumpi sudėties pavyzdžiai (trukdis); 6 lygis — 6 klausimai ir 8 pavyzdžiai. Skaitymo laikas trumpėja.</p>' +
      '<p>Klaviatūra: 1–4 pasirenka atsakymą, Enter — „Perskaičiau“.</p>',
    unit: '%',
    icon: '<path d="M8 6h18l6 6v22H8z"/><path d="M12 15h14M12 20h16M12 25h10"/>',
    brain: { r: ['hippo', 'temporal', 'pfc'], a: 'glr',
      about: 'Prisiminti, kas, kur ir kada nutiko, padeda epizodinė atmintis. Skaitydamas sakinį suprasti padeda smilkininės skilties kalbos sritys, o įvykių seką ir detales į atmintį įrašo hipokampas. Kaktinė skiltis padeda sąmoningai atrinkti, ką įsiminti, o po trukdžio (skaičiavimo) — vėl surasti tai, kas buvo įsiminta.',
      tip: 'Skaitydamas įsivaizduok sceną kaip filmą ir užduok sau klausimus: kas? kur? kada? kiek? Skaičius susiek su vaizdu („7 minutes vėlavo — kaip 7 nykštukai stotelėje“).' },
    gen, S, build,
    start(root, api) {
      const { h } = IQ;
      IQ.css('istorija', `
        .is-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;width:min(100%,560px)}
        .is-text{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;font-size:clamp(14.5px,4.2vw,18px);line-height:1.5;margin:0;hyphens:manual}
        .is-time{height:6px;width:100%;background:var(--card2);border-radius:4px;overflow:hidden}.is-time i{display:block;height:100%;background:var(--brand);width:100%;transition:width 1s linear}
        .is-q{font-weight:700;font-size:18px;text-align:center;margin:4px 0 2px;min-height:2.4em;display:flex;align-items:center;justify-content:center}
        .is-opts{display:grid;gap:8px;width:100%;touch-action:manipulation}
        .is-opts .btn{min-height:48px;font-size:16px;line-height:1.2;padding:6px 10px}
        .is-opts .btn.ok{background:var(--good);color:#fff}.is-opts .btn.no{background:var(--bad);color:#fff}
        .is-note{color:var(--muted);font-size:14px;text-align:center;margin:0}`);
      const L = api.level, T = gen(L, api.task, Math.random);
      const bar = h('i'), timeEl = h('div', { class: 'is-time' }, bar);
      const txt = h('p', { class: 'is-text' }, T.text), note = h('p', { class: 'is-note' });
      const q = h('div', { class: 'is-q' }), opts = h('div', { class: 'is-opts' });
      const readB = h('button', { class: 'btn is-read', onclick: () => endRead() }, 'Perskaičiau');
      const wrap = h('div', { class: 'is-wrap' }, timeEl, txt, readB, note);
      let phase = 'intro', list = [], qi = 0, right = 0, lock = false, left = T.read;
      function startRead() {
        phase = 'read'; note.textContent = `Liko ${left} s`;
        api.after(30, () => { bar.style.transition = `width ${T.read}s linear`; bar.style.width = '0%'; });
        api.every(1000, () => { if (phase !== 'read') return; left--; note.textContent = `Liko ${left} s`; if (left <= 0) endRead(); });
        api.status(`Skaityk · ${T.read} s`);
      }
      function endRead() {
        if (phase !== 'read') return;
        wrap.innerHTML = ''; wrap.append(note, q, opts);
        if (T.inter.length) { phase = 'inter'; list = T.inter; note.textContent = 'Trukdis: išspręsk pavyzdžius, klausimai bus po jų.'; }
        else { phase = 'q'; list = T.qs; note.textContent = ''; }
        qi = 0; ask();
      }
      function ask() {
        lock = false;
        if (qi >= list.length) {
          if (phase === 'inter') { phase = 'q'; list = T.qs; qi = 0; note.textContent = 'Dabar — klausimai apie istoriją.'; }
          else return done();
        }
        const it = list[qi];
        q.textContent = it.q; opts.innerHTML = '';
        it.opts.forEach((o, k) => opts.append(h('button', { class: 'btn alt', 'data-k': k, onclick: () => answer(k) }, o)));
        api.status(phase === 'inter' ? `Trukdis ${qi + 1}/${list.length}` : `Klausimas ${qi + 1}/${list.length} · Teisingai: ${right} · Tikslas: ${T.need}`);
      }
      function answer(k) {
        if (lock || (phase !== 'q' && phase !== 'inter')) return;
        lock = true;
        const it = list[qi], good = it.opts[k] === it.ans, bs = opts.querySelectorAll('.btn');
        bs[k].classList.add(good ? 'ok' : 'no');
        if (!good) bs[it.opts.indexOf(it.ans)].classList.add('ok');
        if (phase === 'q' && good) right++;
        api.after(good ? 400 : 1200, () => { qi++; ask(); });
      }
      function done() {
        phase = 'done';
        const n = T.qs.length, pct = Math.round(100 * right / n), t = `Teisingai ${right} iš ${n} (tikslas ${T.need}).`;
        wrap.innerHTML = ''; wrap.append(h('p', { class: 'is-note' }, 'Istorija:'), h('p', { class: 'is-text' }, T.text));
        right >= T.need ? api.win(t, pct) : api.lose(t, pct);
      }
      api.key(e => {
        if (phase === 'read' && e.key === 'Enter') { e.preventDefault(); endRead(); }
        if ((phase === 'q' || phase === 'inter') && /^[1-4]$/.test(e.key) && +e.key <= list[qi].opts.length) answer(+e.key - 1);
      });
      const sel = i => `.is-opts [data-k="${i}"]`;
      root._t = {
        area: '.is-wrap',
        skip: () => endRead(),
        good: () => (phase === 'q' || phase === 'inter') && !lock ? [sel(list[qi].opts.indexOf(list[qi].ans))] : [],
        bad: () => (phase === 'q' || phase === 'inter') && !lock ? [sel(phase === 'inter' ? list[qi].opts.indexOf(list[qi].ans) : (list[qi].opts.indexOf(list[qi].ans) + 1) % list[qi].opts.length)] : []
      };
      const go = h('button', { class: 'btn', onclick: () => { intro.remove(); root.append(wrap); startRead(); } }, 'Pradėti');
      const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
        h('p', null, `Turėsi ${T.read} s perskaityti istoriją. Paskui — ${T.qs.length} klausimai apie jos detales.${T.inter.length ? ` Prieš klausimus — ${T.inter.length} sudėties pavyzdžiai.` : ''}`),
        h('p', null, h('b', null, `Tikslas: teisingai atsakyti bent į ${T.need} iš ${T.qs.length} klausimų.`)), go);
      root.append(intro);
      api.status(`Klausimų: ${T.qs.length} · Tikslas: ${T.need}`);
    }
  });
})();
