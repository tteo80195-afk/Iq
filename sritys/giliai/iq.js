// IQ: ilgas būdų turinys (suskleidžiami skyriai)
window.SR_DEEP = window.SR_DEEP || {};
(function (D) {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';

  D['iq.desningumai'] = {
    veikimas: `<p>Matricos užduotyje niekas nepasako taisyklės – ją reikia pačiam iškelti ir patikrinti. Tai susideda iš kelių mažų žingsnių, kuriuos verta atskirti, nes klysta dažniausiai ne „visas mąstymas“, o vienas konkretus žingsnis.</p>
<ol><li><b>Išskaidymas į požymius.</b> Paveikslėlį reikia paversti sąrašu: figūra, kiekis, užpildymas, dydis, padėtis. Kol matai tik „kažkokį vaizdą“, taisyklės nerasi.</li>
<li><b>Palyginimas.</b> Gretimus langelius lygini po vieną požymį: kas vienoda, kas skiriasi.</li>
<li><b>Hipotezė.</b> Iš pirmos eilutės spėji taisyklę, pavyzdžiui „figūra ta pati, kiekis didėja po vieną“.</li>
<li><b>Tikrinimas.</b> Antroje eilutėje ir stulpeliuose žiūri, ar spėjimas galioja. Jei ne – meti jį, o ne „pritempi“.</li>
<li><b>Pritaikymas.</b> Trečioje eilutėje pagal taisyklę susikuri trūkstamą langelį ir tik tada ieškai jo tarp variantų.</li></ol>
<p>Sunkumą didina keli dalykai: kiek požymių kinta iš karto, ar taisyklė eina eilute, stulpeliu ar įstrižai, ir ar reikia ne tik atpažinti pasikartojimą, bet ir ką nors apskaičiuoti (6 lygyje trečio stulpelio kiekis yra pirmųjų dviejų suma). Kuo daugiau dalykų vienu metu reikia laikyti galvoje, tuo naudingiau dirbti po vieną požymį ir tarpines išvadas pasakyti žodžiais.</p>
<p>Tyrimų literatūroje induktyvus samprotavimas dažnai skaidomas į dar smulkesnes operacijas: rasti panašumus, rasti skirtumus ir juos sujungti – tiek tarp daiktų savybių, tiek tarp daiktų santykių. Tokį modelį (Klauer) savo tyrime taikė Pásztor su kolegomis.</p>
<p>Praktiškai tai reiškia, kad pratime verta stebėti ne tik balą, bet ir <b>klaidos rūšį</b>: ar nepastebėjai požymio, ar supainiojai eilutę su stulpeliu, ar radai taisyklę, bet išsirinkai ne tą variantą. Kiekvienai klaidai reikia kitokio vaisto.</p>
<h3>Klaidų rūšys ir ką su jomis daryti</h3>
<table><tr><th>Kas atsitiko</th><th>Ką daryti kitą kartą</th></tr>
<tr><td>Nepastebėjai, kad kinta užpildymas</td><td>Prieš spręsdamas garsiai išvardyk visus požymius, net nekintančius</td></tr>
<tr><td>Taisyklė tiko pirmai eilutei, bet ne antrai</td><td>Nelaikyk pirmo spėjimo atsakymu, kol jo nepatikrinai kitur</td></tr>
<tr><td>Taisyklę radai, bet pasirinkai ne tą variantą</td><td>Trūkstamą langelį apibūdink žodžiais prieš žiūrėdamas į variantus</td></tr>
<tr><td>Spėjai iš nuojautos</td><td>Pasakyk bent vieną priežastį; jei jos nėra – tai spėjimas</td></tr></table>`,
    tyrimai: `<h3>Ar samprotavimo taisyklių galima išmokti?</h3>
<p>Nisbettas su kolegomis 1987 m. žurnale „Science“ apžvelgė tyrimus ir padarė išvadą, priešingą tuomet vyravusiai nuomonei: net trumpas formalus taisyklių mokymas gali padėti jas dažniau taikyti vertinant kasdienius įvykius. Tai trumpa apžvalga; čia skaityta tik jos santrauka, todėl poveikio dydžio ir trukmės nenurodome.</p>
<h3>Induktyvaus samprotavimo mokymas mokykloje</h3>
<p>Pásztor ir kolegų (2022) tyrimas atvertas visas. <b>Su kuo:</b> penktokai, vidutiniškai 11 metų; analizėje 122 vaikai, iš jų 67 mokėsi su internetiniu žaidimu, 55 sudarė kontrolinę grupę. <b>Kiek truko:</b> penkias savaites. <b>Kas rasta:</b> treniruotų vaikų rezultatai pagerėjo penkiuose iš šešių matuotų procesų; didžiausias poveikis – santykių skyrimo (0,53) ir atpažinimo (0,42), mažesnis – apibendrinimo ir skyrimo (apie 0,3), mažiausias – sistemų kūrimo (0,20), o būtent šio proceso užduotys yra matricos. Kryžminio klasifikavimo gebėjimas reikšmingai nepagerėjo.</p>
<p><b>Ribos:</b> grupes sudarė ištisos klasės iš skirtingų mokyklų, ne atsitiktinai suskirstyti vaikai; kontrolinė grupė kai kur irgi pagerėjo; matuota tais pačiais samprotavimo procesais paremtu testu (jo užduotys paveikslėlinės, o treniruočių turinys matematinis). Ar tai padėjo mokytis kitų dalykų, šis tyrimas netikrino.</p>
<h3>Praktikos poveikis testams</h3>
<p>Hausknechto ir kolegų (2007) metaanalizė apėmė 50 tyrimų ir 134 436 dalyvius: pakartotinai laikant gebėjimų testą rezultatas vidutiniškai pagerėja 0,26 standartinio nuokrypio. Daugiau – kai prieš tai buvo instruktuojama ir kai forma ta pati. Tai svarbiausia priežastis atsargiai vertinti savo augantį balą: dalis augimo yra susipažinimas su užduotimi.</p>
<h3>Kas nepersikelia</h3>
<p>Nė vienas iš čia cituojamų darbų neparodė, kad suaugusiam žmogui matricų sprendimas pakelia bendrą intelektą ar padeda darbe. Ši svetainė to ir neteigia.</p>`,
    pavyzdys: `<p>Tarkime, pirmoje eilutėje: vienas tuščias apskritimas, du tušti kvadratai, trys tušti trikampiai. Antroje: vienas tuščias kvadratas, du tušti trikampiai, trys tušti apskritimai. Trečioje: vienas tuščias trikampis, du tušti apskritimai ir klaustukas.</p>
<ol><li><b>Požymiai:</b> figūra, kiekis, užpildymas.</li>
<li><b>Užpildymas:</b> visur tuščios – šis požymis nekinta, jį atidedu.</li>
<li><b>Kiekis:</b> pirmoje eilutėje 1, 2, 3; antroje 1, 2, 3. Hipotezė: kiekis priklauso nuo stulpelio. Trečioje eilutėje jau yra 1 ir 2, taigi trūksta 3.</li>
<li><b>Figūra:</b> pirmoje eilutėje apskritimas, kvadratas, trikampis – visos skirtingos. Antroje taip pat. Hipotezė: kiekvienoje eilutėje po vieną kiekvienos figūros. Trečioje jau yra trikampis ir apskritimas, taigi trūksta kvadrato.</li>
<li><b>Patikra stulpeliu:</b> trečiame stulpelyje viršuje trikampiai, viduryje apskritimai – apačioje belieka kvadratai. Sutampa.</li>
<li><b>Atsakymas žodžiais:</b> „trys tušti kvadratai“. Tik dabar žiūriu į variantus.</li></ol>
<p>Atkreipk dėmesį į spąstus tarp variantų: paprastai būna „du tušti kvadratai“ (teisinga figūra, neteisingas kiekis) ir „trys tušti apskritimai“ (teisingas kiekis, neteisinga figūra). Kas tikrina tik vieną požymį, pakliūva būtent ant jų.</p>
<h3>Antras pavyzdys: suma</h3>
<p>6 lygyje trečio stulpelio kiekis gali būti pirmųjų dviejų suma. Pirma eilutė: 1 rombas, 2 rombai ir 3 rombai; antra: 2, 1 ir 3; trečia: 1, 3 ir klaustukas. Jei taikytum ankstesnį įprotį „kiekiai 1, 2, 3 nesikartoja“, lauktum 2 ir suklystum. Patikra: pirmoje eilutėje 1 + 2 = 3, antroje 2 + 1 = 3, trečioje 1 + 3 = 4. Pamoka: taisyklė, tikusi ankstesniame lygyje, yra tik spėjimas, kol jos nepatikrinai šioje lentelėje.</p>
<h3>Pabandyk pats</h3>
<p><b>1.</b> Eilutėse: ○ ○○ ○○○; □ □□ □□□; △ △△ ?. <b>2.</b> Kiekvienoje eilutėje ir stulpelyje po vieną tuščią, pusiau nuspalvintą ir pilną figūrą; trečioje eilutėje jau yra pilna ir tuščia – kokia trūkstama? <b>3.</b> Trečias stulpelis – pirmųjų dviejų suma; eilutėje 2 ir 2.</p>
<p><i>Atsakymai:</i> 1 – trys trikampiai (kiekis pagal stulpelį, figūra pagal eilutę). 2 – pusiau nuspalvinta (kiekvieno užpildymo eilutėje po vieną). 3 – keturios figūros. Jei klydai, pažiūrėk, kuriame iš penkių žingsnių: skaidymo, palyginimo, spėjimo, tikrinimo ar pritaikymo.</p>
<h3>Viena dešimties minučių treniruotė</h3>
<ol><li>Minutę peržiūrėk vakarykštę klaidą ir pasakyk, koks žingsnis tada nepavyko.</li><li>Keturias minutes spręsk vieną lygį neskubėdamas; prie kiekvienos užduoties taisyklę ištark visu sakiniu.</li><li>Dvi minutes skirk vienai klaidingai užduočiai: kuris variantas tave suviliojo ir kuo jis skyrėsi nuo teisingo.</li><li>Paskutines tris minutes nupiešk savo 3×3 lentelę pagal tą pačią taisyklę – sukurti sunkiau nei atpažinti.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Pavyzdys: „pirmadienis, 3 lygis, 4 iš 5; klaida – nepatikrinau stulpelių“. Po savaitės peržiūrėk ne balus, o klaidų rūšis: jei kartojasi ta pati, rinkis pratimą jai, o ne tiesiog daugiau užduočių.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Aukštyn – kai dvi treniruotės iš eilės beveik be klaidų ir gali paaiškinti kiekvieną sprendimą. Žemyn – kai pradedi spėlioti. Jei jau tris savaites nebeįdomu, imk kitą būdą: nauda iš nuobodaus spaudinėjimo abejotina.</p>`,
    amziai: [
      `<p>Pradėk ne nuo ekrano: sagos, kaladėlės ar šaukštai leidžia taisyklę sudėlioti rankomis. Paprašyk vaiko ne tik parodyti atsakymą, bet ir pasakyti „kodėl“. Pratime pakanka 1–2 lygio ir kelių minučių. Jei vaikas spėlioja, grįžk prie vieno požymio. (Cituotas mokyklinis tyrimas buvo su penktokais; apie mažesnius vaikus jis nieko nesako.)</p>
<p>Trys žaidimai be ekrano: sudėk karoliukų eilę su pasikartojimu ir leisk pratęsti; sukeisk vieną daiktą ir paklausk, kas netinka; apsikeiskite vaidmenimis – tegu vaikas sugalvoja taisyklę, o tu spėji ir kartais tyčia suklysti.</p>`,
      `<p>Rinkis lygį, kuriame išsprendi maždaug keturias užduotis iš penkių. Po klaidos vienu sakiniu užrašyk, ko nepastebėjai. Perkelk tą patį būdą į darbą: kai kartojasi gedimas ar klaida ataskaitoje, surašyk atvejus į lentelę ir tikrink po vieną požymį.</p>
<p>Savaitės eksperimentas: pasirink vieną pasikartojančią smulkmeną (pavyzdžiui, kada pavargsti), tris dienas žymėk kelis požymius ir tik tada kelk hipotezę. Patikrink ją ketvirtą dieną, užuot ieškojęs patvirtinimų tarp jau užrašytų.</p>`,
      `<p>Skubėti nėra kur – laiko ribos šiame pratime nėra. Jei smulkūs paveikslėliai vargina akis, padidink naršyklės mastelį. Įdomiau, kai sprendžiama dviese ir taisyklė aptariama balsu. Staiga atsiradęs sunkumas atlikti anksčiau lengvas kasdienes užduotis yra priežastis kreiptis į gydytoją, o ne daugiau treniruotis.</p>
<p>Jei patinka kryžiažodžiai ar sudoku, matricos bus artima veikla su kitokiu galvosūkiu. Spręsk rytą ar kai jautiesi žvalus, o nesėkmę vertink kaip informaciją apie užduotį, ne apie save.</p>`
    ],
    uzduotys: [
      'Rask, pagal kokią taisyklę sudėlioti produktai parduotuvės lentynoje, ir patikrink ją kitoje lentynoje.',
      'Autobusų tvarkaraštyje rask dėsnį: kas kiek minučių, kuriomis valandomis tankiau.',
      'Peržiūrėk savaitės išlaidas: kokiomis dienomis išleidi daugiausia ir kas tas dienas sieja?',
      'Kai kas nors namie sugenda ne pirmą kartą, surašyk, kas vyko prieš tai kiekvieną kartą.',
      'Sugalvok rūšiavimo taisyklę kojinėms ar knygoms ir leisk kitam ją atspėti iš trijų pavyzdžių.',
      'Išgirdęs apibendrinimą („jie visada taip“), paklausk savęs: iš kiek atvejų ir ar buvo priešingų?',
      'Žaisk „kas toliau“: trys skaičiai, spalvos ar garsai – o kitas turi pratęsti ir paaiškinti.',
      'Skaitydamas naują instrukciją rask, kas kartojasi visuose žingsniuose, ir užrašyk kaip vieną taisyklę.'
    ],
    netinka: [
      'Jei tikslas – „pakelti IQ“: tam šis pratimas neturi pagrindo.',
      'Jei reikia pasiruošti konkrečiam darbo ar studijų testui: geriau susipažink su to testo forma ir nesitikėk bendro poveikio; laikykis testo rengėjų taisyklių.',
      'Jei matricos tik erzina ir po jų lieka jausmas, kad esi „negabus“ – rinkis kitą būdą.',
      'Jei dėl regos sunku skirti smulkius užpildymo skirtumus.'
    ],
    duk: [
      ['Kodėl mano rezultatas šoktelėjo po kelių dienų?', '<p>Dažniausiai todėl, kad supratai, kokių taisyklių būna. Tai tikras išmokimas, bet siauras: nauja, kitaip sudaryta užduotis gali sektis kaip anksčiau.</p>'],
      ['Ar galima spėti?', '<p>Galima, bet iš šešių variantų atsitiktinai pataikysi maždaug kas šeštą kartą, o nieko neišmoksi. Jei nežinai, pasakyk bent vieną požymį, kurį tikrai nustatei, ir atmesk netinkančius variantus.</p>'],
      ['Kada kelti lygį?', '<p>Kai du kartus iš eilės išsprendi bent keturias iš penkių ir gali paaiškinti kodėl. Šis slenkstis – praktinis patarimas, ne tyrimų nustatytas.</p>'],
      ['Ar tai tas pats kaip IQ testas?', '<p>Ne. Matricų tipo užduotys intelekto testuose naudojamos, bet testas yra standartizuotas, atliekamas nustatytomis sąlygomis ir lyginamas su normomis. Čia nieko iš to nėra.</p>'],
      ['Ar verta mokytis taisyklių mintinai?', '<p>Verta žinoti, kokių jų būna (pasikartojimas, didėjimas, „kiekviena po kartą“, sudėtis), bet kiekvieną kartą jas tikrinti iš naujo. Mintinai išmokta taisyklė, taikoma be patikros, klaidina.</p>'],
      ['Kaip suprasti „efekto dydį 0,38“?', '<p>Tai skirtumas, išreikštas standartiniais nuokrypiais. 0,2 paprastai laikoma mažu, 0,5 – vidutiniu. Jis aprašo grupių vidurkius, ne tai, kiek pagerės konkretus žmogus.</p>'],
      ['Ar sekos („kas toliau?“) lavina tą patį?', '<p>Artimą įgūdį – iškelti ir patikrinti taisyklę. Tačiau gebėjimas spręsti skaičių sekas nebūtinai reiškia, kad geriau seksis matricos, todėl žymėk juos atskirai.</p>']
    ],
    atversta: { [PM(35997415)]: 'visas tekstas (PMC)' }
  };

  D['iq.sukimas'] = {
    veikimas: `<p>Uždavinys paprastas: ar antroji figūra – ta pati, tik pasukta, ar jos veidrodinis atvaizdas? Sunkumas atsiranda dėl to, kad atsakyti vien „iš akies“ nepavyksta: abiejų figūrų dalys tos pačios, skiriasi tik jų tarpusavio išsidėstymas.</p>
<p>Spręsti galima bent dviem keliais, ir verta žinoti, kurį naudoji.</p>
<ul><li><b>Sukti visą figūrą.</b> Įsivaizduoji, kaip ji pamažu sukasi, kol ilgiausia dalis atsidurs kaip pavyzdyje, ir tada lygini. Kuo didesnis kampas ir sudėtingesnė figūra, tuo daugiau reikia išlaikyti mintyse.</li>
<li><b>Tikrinti santykį.</b> Pasirenki atskaitos dalį (pvz., ilgą kotą) ir pastebi, kurioje jo pusėje išsikišimas, einant nuo pagrindo į galą. Pasukimas šios pusės nekeičia, o atspindys ją apverčia. Šis būdas greitesnis, bet reikalauja tiksliai pasirinkti atskaitą.</li></ul>
<p>Lygiai sunkėja trimis kryptimis: daugiau kvadratėlių, neįprastesni kampai (30°, 45° ar bet koks), o 6 lygyje dar ir laiko riba. Veidrodinių ir pasuktų atvejų kiekviename kartojime būna po lygiai, todėl vien spėliojant išeina apie pusę.</p>
<p>Pradžioje padeda fizinė atrama: iškirpta popierinė figūra, kurią gali pasukti ant stalo ir pamatyti, kad veidrodinės niekaip nepriderinsi jos neapvertęs. Paskui atramą palaipsniui atimi.</p>
<p>Verta atskirti du tikslus: išmokti šį pratimą ir geriau tvarkytis su erdve gyvenime. Antram tikslui naudinga įvairovė – brėžiniai, konstravimas, žemėlapiai, lankstymas – o ne vien vienos rūšies figūros.</p>
<h3>Trys žingsniai, kai figūra „nesisuka“</h3>
<ol><li><b>Supaprastink.</b> Vietoj visos figūros sek tik dvi dalis: kotą ir vieną išsikišimą.</li>
<li><b>Sutvarkyk kryptį.</b> Mintyse pastatyk abi figūras kotu į viršų – tada belieka vienas palyginimas „kairė ar dešinė“.</li>
<li><b>Patikrink antrą detalę.</b> Jei figūroje yra du išsikišimai, antrasis patvirtina arba paneigia pirmą išvadą.</li></ol>
<p>Suk į tą pusę, kur kelias trumpesnis: vietoj 270° pagal laikrodį – 90° prieš. Pastebėk, kad pats pasukimo kampas atsakymo nekeičia, keičia tik tai, kiek sunku jį atlikti mintyse.</p>`,
    tyrimai: `<h3>Didžioji metaanalizė</h3>
<p>Uttalas ir kolegos (2013) apibendrino 217 erdvinių įgūdžių treniravimo tyrimų. Atmetus išskirtis, vidutinis poveikis buvo 0,47 standartinio nuokrypio. Į šį vidurkį įeina ir tyrimai be kontrolinės grupės; vien su kontroline grupe – apie 0,4. Poveikis neišnyko, kai testuota ne iš karto, ir pasireiškė netreniruotose erdvinėse užduotyse. Treniruotės buvo labai įvairios – nuo specialių pratimų iki kursų ir žaidimų, dalyviai – įvairaus amžiaus.</p>
<p>Autoriai iš to daro prielaidą, kad erdvinis ugdymas galėtų padidinti dalyvavimą matematikos, gamtos mokslų ir inžinerijos srityse. Tai jų siūlymas politikai, o ne šio tyrimo išmatuotas rezultatas.</p>
<h3>Trijų savaičių kasdienė praktika</h3>
<p>Wrightas ir kolegos (2008): 31 suaugęs dalyvis 21 dieną kasdien treniravosi arba mintinio sukimo, arba mintinio popieriaus lankstymo užduotimi. Pagerėjo ne tik su matytomis figūromis, bet ir su naujomis, taip pat kitoje, netreniruotoje erdvinėje užduotyje – labiau nei žodinių analogijų užduotyje. Tai rodo, kad išmokstamas veikimo būdas, o ne vien konkretūs paveikslėliai. Tyrimas nedidelis; čia skaityta tik santrauka.</p>
<h3>Kas nepersikelia</h3>
<p>Poveikis rodytas <b>erdvinėse</b> užduotyse. Iš šių darbų negalima sakyti, kad pagerės skaitymas, atmintis ar sprendimai darbe. Taip pat šio puslapio pratimas netirtas atskirai: tyrimuose treniruotės paprastai buvo ilgesnės ir įvairesnės nei kelios minutės naršyklėje.</p>
<h3>Kaip skaityti skaičių 0,47</h3>
<p>Tai standartizuotas skirtumas tarp treniruotų ir kontrolinių grupių: maždaug pusė standartinio nuokrypio, paprastai vadinama vidutiniu poveikiu. Jis yra daugelio skirtingų programų vidurkis – tarp jų ir ilgų kursų. Konkreti programa gali duoti daugiau arba beveik nieko, o trumpam naršyklės pratimui šio skaičiaus priskirti negalima.</p>`,
    pavyzdys: `<p>Figūra panaši į raidę L su papildomu kvadratėliu: keturių kvadratėlių stulpelis, iš jo apačios vienas kvadratėlis kyšo į dešinę, o iš antro nuo viršaus – vienas į kairę.</p>
<ol><li><b>Atskaita:</b> ilgas keturių kvadratėlių kotas. „Pagrindu“ laikau galą, prie kurio yra pėda (dešinėn kyšantis kvadratėlis).</li>
<li><b>Santykis:</b> einant nuo pagrindo aukštyn, pėda – dešinėje, antrasis išsikišimas – kairėje, arčiau viršaus.</li>
<li><b>Lyginama figūra</b> pasukta: kotas guli horizontaliai, pagrindas – kairėje pusėje.</li>
<li><b>Mintyse atsistoju</b> ant pagrindo ir „einu“ į galą, t. y. į dešinę. Tada mano dešinė yra ekrano apačia, o kairė – viršus.</li>
<li>Jei pėda kyšo žemyn (mano dešinėje), o antrasis išsikišimas aukštyn (kairėje) – tai <b>ta pati</b> figūra, pasukta 90°. Jei atvirkščiai – <b>veidrodinė</b>.</li></ol>
<p>Patikrink save popieriumi: nupiešk figūrą languotame lape, pasuk lapą – ji liks ta pati. Kad gautum veidrodinę, lapą reikėtų apversti ir žiūrėti prieš šviesą.</p>
<h3>Antras pavyzdys: įstrižas kampas</h3>
<p>Figūra pasukta 45°. Įstrižai sunku pasakyti, kur „kairė“. Sprendimas: rask kotą, įsivaizduok, kad juo eini nuo galo su pėda į kitą galą, ir atsakyk, į kurią tavo ranką kyšo pėda. Šis klausimas nepriklauso nuo kampo, todėl 45°, 137° ar 300° sprendžiami vienodai. Patikrink antrą išsikišimą – jis turi būti priešingoje pusėje, kaip pavyzdyje. Jei abu išsikišimai susikeitė vietomis, prieš tave veidrodinė figūra.</p>
<h3>Pabandyk pats</h3>
<p>Imk languotą lapą ir nupiešk tris langelius stulpeliu bei vieną į dešinę nuo apačios (raidė L). <b>1.</b> Kaip ji atrodys pasukta 90° pagal laikrodį? <b>2.</b> O 180°? <b>3.</b> Nupiešk veidrodinę ir pabandyk pasukimais gauti pradinę.</p>
<p><i>Atsakymai:</i> 1 – kotas guli horizontaliai, pėda buvusiame apatiniame gale dabar kairėje ir nukreipta žemyn. 2 – stulpelis vėl stačias, pėda viršuje ir rodo į kairę. 3 – nepavyks: veidrodinė L primena raidę J, ir jokiu pasukimu lape ji netampa L. Pasitikrink pasukdamas patį lapą.</p>
<h3>Viena dešimties minučių treniruotė</h3>
<ol><li>Minutę apšilk su popierine figūra: pasuk ir apversk, pasakyk, kas pasikeitė.</li><li>Penkias minutes spręsk vieną lygį; prieš spausdamas įvardyk atskaitos dalį.</li><li>Dvi minutes: klaidingą figūrą nupiešk languotame lape ir pasuk lapą.</li><li>Dvi minutes erdvinės veiklos be ekrano – dėlionė, lankstinys ar kambario planas iš atminties.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Teisingi iš 8, vidutinis laikas ir pasirinktas būdas („visa figūra“ ar „santykis“). Po dviejų savaičių palygink to paties lygio skaičius, pasiektus tuo pačiu paros metu.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Aukštyn – kai bent 7 iš 8 du kartus iš eilės. Jei tikslumas krinta iki 4–5, tai beveik spėjimas: grįžk lygiu žemiau. Kai pratimas tapo automatiškas, pereik prie sudėtingesnės tikros veiklos.</p>`,
    amziai: [
      `<p>Geriausia pradėti daiktais: dėlionės, kaladėlės, lankstymas, „surask tą pačią detalę“. Ekrane – tik 1 lygis, be laiko ribos, ir tik kol įdomu. Klausk: „Kaip pasukei?“ – tegu parodo ranka. Šis patarimas neparemtas atskiru tyrimu šiai amžiaus grupei.</p>
<p>Gera pradžia – „veidrodžio“ žaidimas: vienas rodo pozą, kitas pakartoja kaip veidrodyje, paskui – ne kaip veidrodyje. Vaikas kūnu pajunta skirtumą, kurį ekrane sunku paaiškinti žodžiais.</p>`,
      `<p>Derink pratimą su tikra veikla: rink baldą pagal brėžinį neskubėdamas griebtis vaizdo instrukcijos, planuok, kaip sutilps daiktai automobilyje, prieš eidamas nupiešk maršrutą iš atminties. Treniruokis trumpai, bet kelias dienas per savaitę.</p>
<p>Jei darbe ar pomėgiuose reikia erdvės – siuvimas, staliaus darbai, vairavimas su priekaba, – treniruokis būtent ten: prieš veiksmą pasakyk, kas kur atsidurs, o po veiksmo patikrink.</p>`,
      `<p>Rinkis lėtus lygius ir nesivaikyk 6 lygio laiko ribos. Naudingas derinys – pratimas ir pasivaikščiojimas nauju maršrutu su žemėlapiu. Jei pradėjai klysti pažįstamose vietose ar sunkiai randi kelią namo, tai gydytojo, o ne pratimų reikalas.</p>
<p>Didžiausia nauda čia tikriausiai ta, kad lieka malonus galvosūkis. Jei vaizdas ekrane smulkus, pasuk telefoną horizontaliai dar prieš pradėdamas, o ne sprendimo metu.</p>`
    ],
    uzduotys: [
      'Prieš statydamas daiktus į spintą nuspręsk mintyse, kaip juos pasukti, kad tilptų, tik tada dėk.',
      'Žemėlapyje pažiūrėk maršrutą, užversk ir pasakyk posūkius „kairėn / dešinėn“ iš savo, einančio, pozicijos.',
      'Išardyk kartoninę dėžutę į išklotinę, bet prieš tai nupiešk, kaip ji atrodys.',
      'Sulankstyk popierių ir iškirpk skylutę; prieš išlankstydamas nupiešk, kur atsiras skylutės.',
      'Nupiešk savo virtuvės planą, o paskui – vaizdą nuo lango pusės.',
      'Žaisk „ką matai iš mano vietos“: apibūdink stalą taip, kaip jį mato sėdintis priešais.',
      'Surink ką nors pagal brėžinį be nuotraukos.',
      'Pabandyk parašytą ant stiklo žodį įsivaizduoti iš kitos pusės ir patikrink.',
      'Kai kas nors klausia kelio, pabandyk jį paaiškinti iš priešinga kryptimi einančiojo pozicijos.',
      'Prieš atidarydamas sudėtingą pakuotę spėk, kurioje vietoje bus klijuota siūlė.'
    ],
    netinka: [
      'Kai nori bendro „smegenų stiprinimo“ – šio pratimo poveikis siejamas su erdvinėmis užduotimis.',
      'Jei sukimasis ekrane kelia galvos svaigimą ar pykinimą – sustok.',
      'Jei skubi ir spėlioji: su dviem variantais mokymosi beveik nebus.',
      'Kaip regos ar orientacijos sutrikimo patikra – tam reikia specialisto.',
      'Sprendžiant, ar žmogus „tinka“ kokiai profesijai – pratimas nėra atrankos testas ir neturi normų.'
    ],
    duk: [
      ['Vienos figūros man lengvos, kitos – neįmanomos. Kodėl?', '<p>Skiriasi atskaitos aiškumas. Kai figūra turi ilgą kotą, kryptį nustatyti lengva; kai ji „kompaktiška“, pirma skirk kelias sekundes pasirinkti, nuo ko skaičiuosi.</p>'],
      ['Ar galima pakreipti galvą?', '<p>Pradžioje – taip, kad suprastum principą. Vėliau stenkis nejudėti: tikslas – tai padaryti mintyse.</p>'],
      ['Kas geriau – tikslumas ar greitis?', '<p>Pirma tikslumas. Greitį verta matuoti tik tada, kai klaidų liko mažai. Pratimas rodo abu.</p>'],
      ['Ar vyrai ir moterys treniruojasi skirtingai?', '<p>Uttalo metaanalizėje vyrų ir moterų rezultatai dėl treniruočių pagerėjo vienodai.</p>'],
      ['Ar padeda pirštais „sukti“ ore?', '<p>Daug kam padeda pradžioje, nes judesys palaiko vaizdą. Pratimui tai netrukdo; vėliau pamėgink be rankų. Tai praktinis patarimas, atskiro šaltinio čia necituojame.</p>'],
      ['Kodėl 8 sekundės 6 lygyje?', '<p>Laiko riba verčia rasti greitesnį būdą – santykį, o ne lėtą visos figūros sukimą. Ji pasirinkta šio puslapio kūrėjų, o ne perimta iš tyrimo. Jei riba kelia įtampą, lik 5 lygyje.</p>'],
      ['Ar žaidimai su kaladėlėmis ekrane duoda tą patį?', '<p>Uttalo metaanalizėje buvo ir žaidimais paremtų treniruočių, tačiau iš jos santraukos negalima pasakyti, kiek duoda konkretus žaidimas. Todėl geriausia derinti kelias veiklas.</p>']
    ]
  };

  D['iq.salygos'] = {
    veikimas: `<p>Sąlyginis teiginys „jei P, tai Q“ pasako vieną dalyką: neįmanoma, kad P būtų, o Q nebūtų. Jis <b>nieko nesako</b> apie tai, kas būna, kai P nėra, ir negarantuoja, kad Q visada reiškia P.</p>
<table><tr><th>Žinau</th><th>Ką galiu daryti išvadą?</th></tr>
<tr><td>P yra</td><td>Q yra (teisinga išvada)</td></tr>
<tr><td>Q nėra</td><td>P nėra (teisinga išvada)</td></tr>
<tr><td>P nėra</td><td>apie Q – nieko</td></tr>
<tr><td>Q yra</td><td>apie P – nieko</td></tr></table>
<p>Kortelių užduotyje todėl reikia tikrinti P (ar kitoje pusėje tikrai Q) ir „ne Q“ (ar kitoje pusėje nėra P). Traukia versti Q – nes ji „susijusi su taisykle“ ir gali ją patvirtinti. Bet patvirtinimas nieko neįrodo: tūkstantis patvirtinančių atvejų neatsveria vieno pažeidimo.</p>
<p>Kalboje ta pati logika slepiasi už skirtingų žodžių:</p>
<ul><li>„tik tada, kai“, „tik jei“ – po šių žodžių eina <b>būtina</b> sąlyga;</li>
<li>„pakanka“ – po šio žodžio paprastai eina <b>pakankama</b> sąlyga;</li>
<li>„nebent“ – išimtis: „neįleis, nebent turi bilietą“ = jei įleido, turėjo bilietą;</li>
<li>„tada ir tik tada“ – abi kryptys iš karto.</li></ul>
<p>Patikimiausias įprotis – prieš sprendžiant pasakyti <b>vienintelį pažeidimą</b> paprastais žodžiais. Kai jis aiškus, kortelės išsirenka beveik savaime. Todėl pratime po kiekvieno atsakymo rodomas paaiškinimas: skaityk jį net tada, kai pataikei.</p>
<h3>Kaip sąlyga atrodo kasdien</h3>
<table><tr><th>Sakinys</th><th>Perrašytas</th></tr>
<tr><td>„Nuolaida tik nariams“</td><td>Jei gavo nuolaidą, tai narys</td></tr>
<tr><td>„Be bilieto neįleidžiame“</td><td>Jei įleido, tai turi bilietą</td></tr>
<tr><td>„Kas vėluoja, praleidžia įžangą“</td><td>Jei vėluoja, tai praleidžia įžangą</td></tr>
<tr><td>„Pakanka vieno parašo“</td><td>Jei yra parašas, tai dokumentas galioja</td></tr></table>
<p>Dešinės pusės sakinius lengva patikrinti: kiekvienam paklausk, koks vienas atvejis jį sulaužytų. Atkreipk dėmesį, kad „tik nariams“ nežada nuolaidos kiekvienam nariui – tai dažnas nesusipratimo šaltinis.</p>`,
    tyrimai: `<h3>Koks mokymas padeda</h3>
<p>Klaueris, Meiseris ir Naumeris (2000) dviem eksperimentais palygino keturias treniruotes: formalių išvedimo taisyklių demonstravimą, teisingumo lentelių aiškinimą, mokymą su prasmingu turiniu ir kontrolinę (induktyvią) užduotį. Abu mokymai, paremti <b>reikšme</b> (lentelės ir turinys), veikė geriau už kontrolę ir už grynai formalias taisykles; formalios taisyklės nuo kontrolės reikšmingai nesiskyrė. Antrasis eksperimentas tai pakartojo su kita medžiaga. Čia skaityta santrauka, todėl dalyvių skaičiaus ir poveikio dydžio nenurodome.</p>
<h3>Ar išmokta persikelia į kitą užduotį?</h3>
<p>Klaczynskis, Gelfandas ir Reese (1989) trimis eksperimentais tyrė Wasono atrankos užduotį. Paaiškinimai padėjo spręsti kitas užduotis (pirmame eksperimente – tik kai pradiniai uždaviniai buvo abstraktūs), vien garsus svarstymas – ne. Geriausiai persikėlė į to paties tipo uždavinius; iš abstrakčių uždavinių perkėlimas buvo didesnis nei iš teminių. Jie taip pat stebėjo žinomą „teminį efektą“: su gyvenimišku turiniu sąlygas spręsti lengviau.</p>
<h3>Kas nepersikelia</h3>
<p>Abu darbai – laboratoriniai, su trumpa treniruote. Ar žmogus po mėnesio geriau skaitys sutartį ar atpažins klaidingą argumentą diskusijoje, jie netikrino. Todėl įrodymų stiprumą vertiname kaip silpną.</p>
<h3>Ką iš to pritaikyti</h3>
<p>Abu cituojami darbai rodo tą pačią kryptį: padeda paaiškinimai ir supratimas, <b>kodėl</b> atsakymas toks. Todėl po kiekvienos taisyklės šiame puslapyje rodomas paaiškinimas. Kiek tokio poveikio duoda būtent šis pratimas, niekas netyrė.</p>`,
    pavyzdys: `<p>Taisyklė: „Jei automobilis stovi kieme naktį, jis turi leidimą.“ Matai keturias korteles: „Stovi kieme naktį“, „Nestovi naktį“, „Su leidimu“, „Be leidimo“. Kiekvienos kitoje pusėje – trūkstama informacija apie tą patį automobilį.</p>
<ol><li><b>Perrašau:</b> jei P (stovi naktį), tai Q (turi leidimą).</li>
<li><b>Pažeidimas:</b> stovi naktį <i>ir</i> neturi leidimo.</li>
<li>„Stovi naktį“: gali paaiškėti, kad be leidimo – <b>verčiu</b>.</li>
<li>„Nestovi naktį“: kad ir kas būtų kitoje pusėje, pažeidimo nebus – neverčiu.</li>
<li>„Su leidimu“: ar stovėjo, ar ne – taisyklė nesulaužyta – neverčiu.</li>
<li>„Be leidimo“: gali paaiškėti, kad stovėjo naktį – <b>verčiu</b>.</li></ol>
<p>Dabar ta pati taisyklė kitaip: „Automobilis gali stovėti kieme naktį tik tada, kai turi leidimą.“ Logika identiška. O štai „Jei automobilis turi leidimą, jis stovi naktį kieme“ – jau kita taisyklė, ir tikrinti reikėtų priešingas korteles. Palygink šiuos tris sakinius garsiai: kuris ką draudžia?</p>
<h3>Antras pavyzdys: neiginys</h3>
<p>„Jei vienoje pusėje raidė K, tai kitoje NĖRA trikampio.“ Kortelės: K, M, Trikampis, Kvadratas. Pažeidimas: K kartu su trikampiu. Todėl versti reikia „K“ ir „Trikampis“. Kas taiko įprotį „pirma ir ketvirta“, apverčia kvadratą ir suklysta: kvadratas pažeidimo sudaryti negali. Taisyklė „versk P ir ne-Q“ tebegalioja, tik čia „ne-Q“ yra „ne (ne trikampis)“, t. y. trikampis.</p>
<h3>Pabandyk pats</h3>
<p>Kiekvienam sakiniui pasakyk vienintelį pažeidimą. <b>1.</b> „Jei šviečia raudona, stovime.“ <b>2.</b> „Į salę įeiname tik be lauko batų.“ <b>3.</b> „Niekas negauna rakto, nebent pasirašo.“ <b>4.</b> „Pakanka paspausti mygtuką, kad užsidegtų lempa.“</p>
<p><i>Atsakymai:</i> 1 – šviečia raudona ir einame. 2 – kas nors salėje su lauko batais. 3 – gavo raktą ir nepasirašė. 4 – mygtukas paspaustas, o lempa nedega. Atkreipk dėmesį: ketvirtame sakinyje degant lempai nespaustas mygtukas taisyklės nelaužo – gal yra antras jungiklis.</p>
<h3>Viena dešimties minučių treniruotė</h3>
<ol><li>Dvi minutes: iš atminties užrašyk vakarykštę sunkiausią taisyklę ir jos pažeidimą.</li><li>Keturias minutes spręsk korteles; prieš žymėdamas pasakyk pažeidimą.</li><li>Dvi minutes: vieną klaidą perrašyk į gyvenimišką pavyzdį su ta pačia sandara.</li><li>Dvi minutes: rask tikrą sakinį su „tik“, „nebent“ ar „pakanka“ ir nustatyk jo kryptį.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Kiek taisyklių visiškai teisingai ir kokią kortelę be reikalo apvertei ar praleidai. Dažniausiai pasitaikanti klaida parodo, kurią logikos vietą dar painioji.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Aukštyn – kai 4 iš 4 ir paaiškinimas nenustebino. Jei klysti tik neiginiuose, lik 4 lygyje ir prie kiekvienos kortelės garsiai sakyk „tai yra“ arba „tai nėra“. Kai 6 lygis sekasi kelias dienas, pakanka retkarčiais grįžti.</p>`,
    amziai: [
      `<p>Naudok vaiko pasaulio taisykles: „Jei eini į lauką, apsiauni batus“. Klausk: „Kada taisyklė sulaužyta?“ ir leisk suvaidinti. Korteles galima pasidaryti iš popieriaus. Nesitikėk, kad vaikas iškart spręs abstrakčius variantus – tai sunku ir daugeliui suaugusiųjų. Praktinis patarimas, be atskiro šaltinio.</p>
<p>Smagu žaisti „pagauk taisyklės laužytoją“: nupiešk keturias korteles su gyvūnais ir maistu, sugalvok taisyklę „jei katė, tai geria pieną“ ir leisk vaikui parodyti, ką reikia patikrinti. Jei sunku, pirma parodyk patį pažeidimo paveikslėlį.</p>`,
      `<p>Skaitydamas sutartį, akcijos sąlygas ar darbo instrukciją išsirašyk vieną „jei“ sakinį ir pasakyk, kas jį pažeistų. Ginče pastebėk, kada iš „jei A, tai B“ tyliai daroma išvada „B, vadinasi A“.</p>
<p>Darbe tai praverčia tikrinant procesus: užuot peržiūrėjęs visus įrašus, patikrink tik tuos, kurie galėtų pažeisti taisyklę, pavyzdžiui, visas išmokėtas sumas (ar jos patvirtintos) ir visus nepatvirtintus prašymus (ar už juos nesumokėta).</p>`,
      `<p>Pratimas tinka lėtam apmąstymui. Gyvenime naudingiausia vieta – skambučiai ir žinutės su sąlygomis („jei esate mūsų klientas, patvirtinkite duomenis“): tokia logika nieko neįrodo apie siuntėją. Kilus abejonei – neatsakyk ir pasitikrink oficialiu numeriu.</p>
<p>Mąstymo apšilimui tinka viena taisyklė per dieną iš skrajutės ar kvito: perrašyk ją su „jei“ ir pasakyk, kas ją sulaužytų. Tai ramus pratimas be laikmačio, kurį galima daryti ir su bičiuliu.</p>`
    ],
    uzduotys: [
      'Iš vienos reklamos išsirašyk sąlygą ir nustatyk kryptį: kas iš ko išplaukia?',
      'Rask namų taisyklę su „nebent“ ir perrašyk ją su „jei“.',
      'Kai kas nors sako „visi sėkmingi žmonės anksti keliasi“, paklausk: ar kas anksti keliasi, tas sėkmingas?',
      'Prieš tikrindamas savo spėjimą sugalvok, kas jį paneigtų, ir ieškok būtent to.',
      'Susikurk taisyklę šaldytuvui ar įrankių dėžei ir patikrink tik tai, kas gali ją pažeisti.',
      'Instrukcijoje atskirk, kas būtina, o kas pakankama („būtina įjungti į tinklą“ – o ar to pakanka?).',
      'Žaisk „atspėk mano taisyklę“: kitas rodo daiktus, tu sakai, tinka ar ne; spėjantis turi mėginti ir „netinkančius“.',
      'Vieną savo įsitikinimą suformuluok su „jei“ ir užrašyk, koks faktas priverstų jį keisti.',
      'Perskaitęs skelbimą „grąžiname pinigus, jei nepatiks“ surašyk, ką jis žada ir ko nežada.',
      'Ginčui pasibaigus užsirašyk, kurio teiginio niekas nepatikrino.'
    ],
    netinka: [
      'Kai teiginys nėra griežta taisyklė („paprastai“, „dažnai“) – tada reikia tikimybių, o ne kortelių logikos.',
      'Vertinant žmones: „jei taip elgiasi, tai toks ir yra“ nėra taisyklė.',
      'Teisiniams sprendimams: įstatymų ir sutarčių aiškinimui yra savos taisyklės – kreipkis į specialistą.',
      'Jei nori greito bendro „loginio mąstymo“ pagerėjimo – įrodymų tam nedaug.'
    ],
    duk: [
      ['Kodėl gyvenimiškas variantas lengvesnis už raides ir skaičius?', '<p>Su pažįstamu turiniu matai, kas yra pažeidimas („geria alų, nors per jaunas“). Tyrimuose tai vadinama teminiu efektu. Gudrybė abstraktiems variantams – pirma susigalvoti gyvenimišką atitikmenį su ta pačia sandara.</p>'],
      ['Ar „jei“ kasdienėje kalboje nereiškia „tik jei“?', '<p>Dažnai reiškia: „Jei suvalgysi sriubą, gausi desertą“ paprastai suprantama kaip abipusė. Logikoje to iš žodžio „jei“ neišvesi, todėl svarbiuose dalykuose verta pasitikslinti.</p>'],
      ['Ką daryti, jei nuolat klystu 5–6 lygyje?', '<p>Kiekvieną sakinį pirma perrašyk į „Jei…, tai…“ raštu. Tik perrašęs rinkis korteles.</p>'],
      ['Ar tai tas pats kaip atpažinti melą ar manipuliaciją?', '<p>Ne. Logika pasako, ar išvada plaukia iš prielaidų, bet ne tai, ar prielaidos teisingos. Teisinga forma gali remtis klaidingu teiginiu.</p>'],
      ['Ar reikia mokėti formaliosios logikos ženklus?', '<p>Šiam pratimui ne. Klauerio ir kolegų eksperimentuose grynai formalių išvedimų mokymas nuo kontrolinio reikšmingai nesiskyrė; padėjo reikšmės aiškinimas.</p>'],
      ['Kodėl 6 lygyje viena taisyklė reikalauja visų keturių kortelių?', '<p>„Tada ir tik tada“ reiškia dvi taisykles iš karto: jei P, tai Q, ir jei Q, tai P. Kiekviena kortelė gali pažeisti bent vieną iš jų.</p>'],
      ['Kaip šį įgūdį perkelti į diskusijas?', '<p>Išgirdęs „jei pakelsime kainas, pirkėjų sumažės“, pirma atskirk, kas teigiama: viena kryptis. Iš sumažėjusio pirkėjų skaičiaus dar neišplaukia, kad kainos kilo. Paskui klausk, ar pats teiginys pagrįstas – logika to nepatikrins.</p>'],
      ['Ar verta spręsti greitai?', '<p>Ne. Skubant šią klaidą padaryti ypač lengva: akis pirma pagauna kortelę, paminėtą taisyklėje. Skirk kelias sekundes pažeidimui įvardyti, ir tik tada žymėk. Greitis, jei ateis, ateis savaime.</p>']
    ]
  };

  D['iq.natgal'] = {
    veikimas: `<p>n-atgal pratimas verčia vienu metu daryti kelis dalykus: matyti naują padėtį, prisiminti, kas buvo prieš <i>n</i> žingsnių, palyginti, nuspręsti, ar spausti, ir tuoj pat atnaujinti atmintyje laikomą seką – seniausią įrašą išmesti, naują pridėti.</p>
<p>Kai n = 1, reikia prisiminti tik paskutinį langelį. Kai n = 2 ar 3, atmintyje sukasi kelios padėtys, o „pažįstamumo“ jausmas ima klaidinti: langelis neseniai degė, bet ne prieš tiek žingsnių, kiek reikia. Tai dažniausia klaidingų paspaudimų priežastis.</p>
<p>Rezultatą sudaro du skaičiai. <b>Pataikymai</b> – kiek sutapimų pastebėjai iš 6. <b>Klaidingi paspaudimai</b> – kiek kartų spaudei be reikalo. Atsargus žmogus turi mažai klaidų, bet praleidžia sutapimus; drąsus – atvirkščiai. Todėl vertink abu, ne vieną.</p>
<p>Žmonės susikuria gudrybių: kartoja padėčių numerius kaip trumpą eilutę, įsivaizduoja kelią tarp langelių, grupuoja po tris. Gudrybės greitai pakelia rezultatą – bet būtent todėl jis mažai ką pasako apie atmintį apskritai: išmokai šią užduotį, o ne „išplėtei talpą“.</p>
<p>Tempas irgi svarbus: trumpesnis intervalas (2,2–2,5 s) palieka mažiau laiko kartoti mintyse. 6 lygis – n = 3 ir greitas tempas – daugeliui yra labai sunkus, ir tai normalu.</p>
<p>Pratimas nėra testas: 20 bandymų per mažai, kad vieno karto rezultatas ką nors reikštų. Žiūrėk į kelių kartojimų vidurkį.</p>
<h3>Ką daryti, kai pasimeti</h3>
<p>Pametus seką daugelis mėgina ją atsekti atgal ir praleidžia dar kelis žingsnius. Geriau paleisti: praleisk du tris langelius, iš naujo susidaryk porą ar trejetą ir tęsk. Vienas praleistas sutapimas rezultatą keičia mažiau nei ilgas sąstingis.</p>
<h3>Kaip skaityti rezultatą</h3>
<table><tr><th>Vaizdas</th><th>Ką gali reikšti</th></tr>
<tr><td>Daug pataikymų, daug klaidingų</td><td>Spaudi pagal pažįstamumą – palauk, kol tikrai palyginsi</td></tr>
<tr><td>Mažai pataikymų, nėra klaidingų</td><td>Per daug atsargus arba pameti seką</td></tr>
<tr><td>Daug pataikymų, mažai klaidingų</td><td>Lygis įveiktas, gali kelti</td></tr></table>`,
    tyrimai: `<p>Tai bene labiausiai ginčytas treniravimo būdas, todėl verta pamatyti abi puses.</p>
<h3>Optimistiškesnė išvada</h3>
<p>Au ir kolegos (2015) sujungė 20 tyrimų su sveikais 18–50 metų žmonėmis ir rado mažą, bet reikšmingą teigiamą n-atgal treniruotės poveikį takiajam intelektui (naujų problemų sprendimui). Skaityta santrauka.</p>
<h3>Atsargesnės išvados</h3>
<p>Soveri ir kolegos (2017) įtraukė 33 atsitiktinių imčių tyrimus ir 203 poveikio įverčius. Netreniruotose n-atgal užduotyse poveikis buvo vidutinis, o kitose darbinės atminties, takiojo intelekto ir kognityvinės kontrolės užduotyse – <b>labai mažas</b>. Amžius ir treniruotės apimtis to nepakeitė.</p>
<p>Melby-Lervåg, Redickas ir Hulme (2016) – atvertas visas tekstas – nagrinėjo visas darbinės atminties treniruotes: 87 publikacijas, 145 palyginimus. Panašių atminties užduočių rezultatai pagerėdavo trumpam (žodinių – po kelių mėnesių nebe), o intelektui, skaitymui ir aritmetikai, lyginant su kontrolinėmis grupėmis, kurios irgi kažką darė, įtikinamo poveikio nerasta. Kiek kas pagerino darbinę atmintį, nesusiję su tuo, kiek pagerėjo tolimieji rodikliai. Autorių manymu, dalį ankstesnių teigiamų rezultatų galėjo lemti maži tyrimai, pasyvios kontrolinės grupės ir publikavimo šališkumas.</p>
<h3>Ką tai reiškia tau</h3>
<p>Išmoksi šią užduotį ir panašias. Nesitikėk, kad tai pakeis, kaip sekasi mokytis ar dirbti.</p>
<h3>Du terminai, be kurių sunku skaityti šiuos darbus</h3>
<p><b>Artimas perkėlimas</b> – pagerėja užduotis, panaši į treniruotą (kita atminties užduotis). <b>Tolimas perkėlimas</b> – pagerėja tai, kas nepanašu: samprotavimas, skaitymas, aritmetika. Reklamoje dažniausiai žadamas tolimas, o tyrimuose patikimiau randamas tik artimas.</p>
<p><b>Aktyvi kontrolinė grupė</b> daro kitą, panašiai įtraukiančią veiklą; pasyvi – nieko. Palyginus su pasyvia, į „poveikį“ patenka ir lūkesčiai bei motyvacija, todėl atidžiau žiūrima į palyginimus su aktyvia.</p>`,
    pavyzdys: `<p>2-atgal, padėtys sunumeruotos 1–9. Seka: <b>5, 2, 5, 7, 7, 7, 3, 7</b>.</p>
<table><tr><th>Žingsnis</th><th>Padėtis</th><th>Prieš 2 žingsnius</th><th>Spausti?</th></tr>
<tr><td>1</td><td>5</td><td>–</td><td>ne (dar nėra su kuo lyginti)</td></tr>
<tr><td>2</td><td>2</td><td>–</td><td>ne</td></tr>
<tr><td>3</td><td>5</td><td>5</td><td><b>taip</b></td></tr>
<tr><td>4</td><td>7</td><td>2</td><td>ne</td></tr>
<tr><td>5</td><td>7</td><td>5</td><td>ne (nors ką tik degė!)</td></tr>
<tr><td>6</td><td>7</td><td>7</td><td><b>taip</b></td></tr>
<tr><td>7</td><td>3</td><td>7</td><td>ne</td></tr>
<tr><td>8</td><td>7</td><td>7</td><td><b>taip</b></td></tr></table>
<p>5 žingsnis – tipiški spąstai: ta pati padėtis kaip ką tik, bet prieš du žingsnius buvo kita. Jei spaudi „nes matyta“, lavini įprotį, priešingą užduočiai.</p>
<p>Gudrybė: mintyse laikyk porą skaičių ir ją stumk – „5-2“, „2-5“, „5-7“, „7-7“… Naują skaičių lygini su pirmu poroje.</p>
<h3>Kaip suskaičiuojamas rezultatas</h3>
<p>Tarkime, 2-atgal serijoje yra 20 bandymų, kuriuose galima spręsti, iš jų 6 sutapimai. Paspaudei 7 kartus: 5 teisingai ir 2 be reikalo. Pataikymai – 5 iš 6. Klaidingi – 2. Teisingų sprendimų: 5 pataikymai ir 12 teisingų nepaspaudimų (14 nesutapimų minus 2 klaidingi), iš viso 17 iš 20. Skaičius atrodo aukštas, nes daug taškų duoda vien nespaudimas: visai nespaudęs surinktum 14 iš 20. Todėl vertink pataikymus ir klaidas atskirai.</p>
<h3>Pabandyk pats popieriuje</h3>
<p>Seka raidėmis: <b>K, M, K, R, K, R, R, M</b>. <b>1.</b> Kuriuose žingsniuose spaustum 2-atgal? <b>2.</b> O 1-atgal? <b>3.</b> 3-atgal?</p>
<p><i>Atsakymai:</i> 2-atgal – 3 žingsnyje (K po dviejų), 5 (K) ir 6 (R). 1-atgal – tik 7 žingsnyje (R po R). 3-atgal – ieškome, kur raidė sutampa su buvusia prieš tris: 6 žingsnyje R lyginama su 3 (K) – ne; 8 žingsnyje M su 5 (K) – ne; 7 žingsnyje R su 4 (R) – taip. Taigi vienas. Ta pati seka, o atsakymai visai kiti – todėl svarbu nepamiršti, koks n.</p>
<h3>Viena dešimties minučių treniruotė</h3>
<ol><li>Pusę minutės nusiteik: nutildyk pranešimus ir nuspręsk, kokį n treniruosi.</li><li>Dvi serijos po minutę su trumpa pertrauka; antrojoje sąmoningai mažink klaidingus paspaudimus.</li><li>Viena serija lygiu aukščiau – tik pažiūrėti, koks jausmas, rezultato nevertink.</li><li>Likusį laiką skirk kitam būdui iš šio puslapio, pavyzdžiui, prisiminimo praktikai.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Lygis, pataikymai, klaidingi paspaudimai ir strategija, kurią naudojai. Kai strategija pasikeičia, rezultato šuolis rodo ją, o ne „didesnę atmintį“.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Aukštyn – kai pataikai bent 5 iš 6 su ne daugiau kaip 2 klaidomis. Šis slenkstis praktinis. Jei pratimas erzina ar vargina, mesk jį: pagal cituojamas apžvalgas, daug neprarasi.</p>`,
    amziai: [
      `<p>Geriau rinktis žaidimus, kuriuose atmintis natūrali: „eilutė į parduotuvę“, kortelių poros, judesių sekos. Jei vaikas nori n-atgal, pakanka 1 lygio ir vieno karto. Jei dėmesio sunkumai trukdo mokytis, kreipkis į specialistą – šis pratimas jų negydo. Praktinis patarimas.</p>
<p>Vietoj ekrano – „plojimai atgal“: suaugusysis vardija gyvūnus, vaikas suploja, kai gyvūnas pasikartoja. Vėliau – „pasikartojo per vieną“. Trys minutės – ir pakanka.</p>`,
      `<p>Traktuok kaip sportinį iššūkį: patinka – daryk, erzina – mesk be sąžinės graužimo. Jei tikslas – geriau įsiminti darbo dalykus, daugiau duos prisiminimo praktika ir užrašai.</p>
<p>Jei nori patikrinti, ar kas persikelia, prieš pradėdamas užsirašyk vieną kasdienį dalyką (kiek kartų per dieną grįžti to, ką pamiršai) ir po dviejų savaičių palygink. Nesitikėk skirtumo ir nenusivilk, jei jo nebus.</p>`,
      `<p>Pradėk nuo 1 lygio su lėtesniu tempu; tikslas – ramiai susikaupti, o ne įrodyti sau. Atsiradę ryškūs atminties pokyčiai kasdienybėje (pamirštami ką tik įvykę dalykai, pasimetama pažįstamoje aplinkoje) – priežastis apsilankyti pas gydytoją, ne treniruotis atkakliau.</p>
<p>Geriausias laikas – kai niekas netrukdo: išjunk televizorių ir pranešimus. Jei klausa ar rega silpnesnė, tai gali lemti rezultatą labiau nei atmintis.</p>`
    ],
    uzduotys: [
      'Išgirdęs telefono numerį pakartok jį atbulai – ir iškart užsirašyk, jei jo reikia.',
      'Gamindamas laikyk galvoje trijų žingsnių seką, o paskui pasitikrink receptą.',
      'Susitikime bandyk prisiminti paskutinius tris aptartus punktus – ir juos užsirašyk.',
      'Sąmoningai išjunk pranešimus 20 minučių: mažiau trikdžių – paprastas būdas palengvinti darbą.',
      'Sudėtingą užduotį išskaidyk raštu, kad nereikėtų visko laikyti galvoje.',
      'Pokalbyje pakartok pašnekovo mintį prieš atsakydamas.',
      'Skaičiuodamas pirkinių sumą mintinai, palygink su kvitu.',
      'Po žaidimo su kortomis pabandyk atkurti paskutines kelias iškritusias.',
      'Žaidime ar virtuvėje sąmoningai pastebėk, kada norisi remtis „atrodo, jau buvo“, ir pasitikrink.'
    ],
    netinka: [
      'Kaip dėmesio ar atminties sutrikimų gydymas ar patikra.',
      'Kai esi labai pavargęs ir klaidos ima pykdyti – geriau pailsėk.',
      'Jei tikiesi, kad pakels intelektą ar pažymius: naujausios iš cituojamų apžvalgų to nepatvirtina.',
      'Jei mirksintys kvadratai sukelia galvos skausmą.',
      'Kaip „patikra“ prieš vairavimą ar kitą budrumo reikalaujantį darbą – pratimas to neparodo.'
    ],
    duk: [
      ['Kiek laiko treniruotis?', '<p>Tyrimuose treniruotės paprastai trunka kelias savaites, bet net ilgesnė apimtis Soveri apžvalgoje poveikio kitoms užduotims nepadidino. Kelių minučių kelis kartus per savaitę smalsumui visiškai pakanka.</p>'],
      ['Man staiga ėmė sektis daug geriau. Ar pagerėjo atmintis?', '<p>Greičiausiai radai strategiją. Pabandyk tą patį su kita medžiaga (pvz., raidėmis mintyse) – pamatysi, kiek persikėlė.</p>'],
      ['Kodėl apžvalgos nesutaria?', '<p>Skiriasi, kokius tyrimus įtraukia ir su kuo lygina. Kai kontrolinė grupė nieko nedaro, poveikis atrodo didesnis; kai ji daro kitą užduotį – mažesnis ar nulinis.</p>'],
      ['Ar geriau klausytis raidžių ir kartu žiūrėti į langelius (dvigubas n-atgal)?', '<p>Soveri apžvalgoje viengubos ir dvigubos užduoties poveikis reikšmingai nesiskyrė. Šiame puslapyje naudojama vienguba.</p>'],
      ['Ar verta mokėti už „smegenų treniravimo“ programas?', '<p>Remiantis čia cituojamomis apžvalgomis, pažadams apie tolimą poveikį pagrindo mažai. Prieš mokėdamas paklausk, su kuo lyginta ir kas išmatuota.</p>'],
      ['Ar miegas ir nuovargis keičia rezultatą?', '<p>Kasdienė patirtis sako, kad taip, todėl lygink panašiu paros metu atliktus bandymus. Konkretaus šaltinio šiam pratimui čia nepateikiame.</p>'],
      ['Kuo šis pratimas skiriasi nuo skaitmenų kartojimo?', '<p>Kartodamas skaičius laikai visą seką ir ją atiduodi. n-atgal verčia nuolat mesti seną ir pridėti naują, o dar spręsti, ar sutampa. Todėl sekasi nevienodai, ir vieno rezultato kitu pakeisti negalima.</p>'],
      ['Ar rezultatą galima lyginti su draugo?', '<p>Geriau ne. Skiriasi ekranas, patirtis su tokia užduotimi, strategija ir nuovargis, o normų šis puslapis neturi. Prasmingiau lyginti savo rezultatus tame pačiame lygyje ir nepamiršti, kad augimas rodo šios užduoties išmokimą.</p>'],
      ['Ar galima pratintis padėtis kartoti balsu?', '<p>Galima – tai viena iš strategijų. Tik žinok, kad tada treniruoji ir pasakymo ritmą. Jei nori sunkesnio varianto, pabandyk tylomis.</p>']
    ],
    atversta: { [PM(27474138)]: 'visas tekstas (PMC)' }
  };

  D['iq.prisiminimas'] = {
    veikimas: `<p>Įprasta mokytis skaitant dar kartą. Jausmas malonus: tekstas atrodo vis labiau pažįstamas. Tačiau pažįstamumas nėra tas pats, kas gebėjimas prisiminti, kai teksto prieš akis nebėra.</p>
<p>Prisiminimo praktika daro atvirkščiai: užverti šaltinį ir <b>pats ištrauki</b> informaciją – surašai, papasakoji, atsakai į klausimą. Tai sunkiau ir nemaloniau, nes iškart matai spragas. Būtent tos spragos ir parodo, ko mokytis toliau.</p>
<p>Ciklas toks: perskaityk → užversk → atgamink → patikrink → pakartok tai, ko trūko → vėl atgamink. Paskutinis žingsnis svarbus: vien pažiūrėjus į praleistą žodį lieka tas pats pažįstamumas.</p>
<p>Pratime tai matyti: po pirmo atgaminimo parodomi praleisti žodžiai, paskui atgamini dar kartą. 5 ir 6 lygiuose įterptas trumpas trukdis (sudėtis), kad negalėtum tiesiog laikyti paskutinių žodžių galvoje.</p>
<p>Žodžiams įsiminti padeda ryšiai: susiek juos į keistą istoriją, įsivaizduok vienoje scenoje, sugrupuok (gyvūnai, namų daiktai). Abstrakčius žodžius (4 lygis) įsivaizduoti sunkiau – pabandyk kiekvienam sugalvoti konkretų atvejį.</p>
<p>Tikslaus rezultato nesureikšmink: rašymo greitis, žodžių pažįstamumas ir nuovargis keičia rezultatą. Svarbiau, ar po poros dienų prisimeni daugiau, kai mokeisi tikrindamasis, nei kai tik skaitei.</p>
<h3>Trys atgaminimo būdai nuo lengviausio</h3>
<ol><li><b>Atpažinimas</b> – renkiesi iš variantų. Lengviausia, mažiausiai pastangų.</li>
<li><b>Atgaminimas su užuomina</b> – matai klausimą ar pirmą raidę.</li>
<li><b>Laisvas atgaminimas</b> – tuščias lapas. Sunkiausia, bet parodo tikrąsias spragas.</li></ol>
<p>Jei tuščias lapas lieka tuščias, pereik vienu laipteliu žemyn, o prie skaitymo negrįžk. Šiame pratime naudojamas laisvas atgaminimas.</p>
<p>Grįžtamasis ryšys – patikrinimas po atgaminimo – apsaugo, kad neįsimintum klaidos. Žymėk ne tik tai, ko trūko, bet ir tai, ką prirašei be reikalo.</p>
<h3>Kaip kurti klausimus iš teksto</h3>
<p>Antraštę paversk klausimu („Kvėpavimo sistema“ → „Kokiu keliu oras patenka į plaučius?“). Kiekvienai pastraipai – vienas „kas“, vienas „kodėl“. Sąrašui – klausimas su skaičiumi („Kokios trys priežastys?“), kad žinotum, ar ką praleidai.</p>`,
    tyrimai: `<h3>Klasikinis eksperimentas</h3>
<p>Roedigeris ir Karpicke (2006) davė studentams mokytis prozos ištraukas. Vieni jas dar kartą skaitė, kiti tiek pat kartų atliko laisvo atgaminimo testą <b>be grįžtamojo ryšio</b>. Galutinis patikrinimas – po 5 minučių, 2 dienų arba savaitės. Po 5 minučių laimėjo pakartotinis skaitymas. Po 2 dienų ir savaitės tikrinęsi prisiminė <b>gerokai daugiau</b>, nors skaičiusieji labiau tikėjo, kad prisimins. Skaityta santrauka.</p>
<h3>Plačioji apžvalga</h3>
<p>Dunlosky ir kolegos (2013) įvertino dešimt mokymosi būdų pagal tai, ar nauda pasikartoja su įvairaus amžiaus mokiniais, skirtinga medžiaga, skirtingais patikrinimais ir tikromis pamokomis. Aukščiausią įvertinimą gavo <b>savęs tikrinimas</b> ir <b>paskirstytas mokymasis</b>. Vidutinį – klausimas „kodėl?“, aiškinimasis sau ir skirtingų tipų uždavinių maišymas.</p>
<h3>Ribos</h3>
<p>Tai mokymosi būdas, ne „atminties stiprinimas“: geriau prisimeni tai, ką tikrinaisi, o ne apskritai viską. Žodžių sąrašo atgaminimas šiame puslapyje yra mokomoji iliustracija – pats savaime jis niekur nepersikelia, persikelia tik įprotis taip mokytis, jei jį taikai.</p>
<h3>Kodėl jausmas apgauna</h3>
<p>Roedigerio ir Karpicke eksperimente pakartotinai skaitę studentai labiau tikėjo, kad prisimins, nors po savaitės prisiminė mažiau. Todėl sprendimą, kaip mokytis, verta remti ne savijauta, o patikrinimu po kelių dienų.</p>`,
    pavyzdys: `<p>Šeši žodžiai: <b>tiltas, medus, varpas, ežys, skėtis, virvė</b>.</p>
<ol><li><b>Ryšiai:</b> ant <i>tilto</i> <i>ežys</i> laiko <i>skėtį</i>, iš kurio varva <i>medus</i>; prie <i>virvės</i> pririštas <i>varpas</i> skamba. Scena keista – tai ir gerai.</li>
<li><b>Užverčiu</b> ir surašau: tiltas, ežys, skėtis, medus, varpas. Penki iš šešių.</li>
<li><b>Tikrinu:</b> trūko „virvė“. Ji scenoje buvo tik „kažkas, ant ko kabo varpas“ – silpnas ryšys.</li>
<li><b>Taisau ryšį:</b> ežys tempia virvę, ir varpas suskamba.</li>
<li><b>Atgaminu dar kartą</b> visus, ne tik praleistą.</li>
<li><b>Rytoj</b> ant lapelio surašau iš atminties prieš pasižiūrėdamas.</li></ol>
<p>Tas pats su knygos skyriumi: perskaitai, užverti ir penkiais sakiniais papasakoji; tada atsiverti ir pasižymi, ką praleidai ar iškraipei.</p>
<h3>Antras pavyzdys: instrukcija darbe</h3>
<p>Reikia įsiminti penkis skambučio priėmimo žingsnius. Perskaitai kartą, užverti, surašai: pasisveikinimas, vardas, problema, sprendimas. Trūksta vieno. Atsiverti – tai „pakartok, ką supratai“. Surašai visus penkis iš naujo nuo pradžios. Po valandos pasakai juos garsiai kolegai, rytoj rytą – vėl, prieš atsiversdamas lapą. Jei tas pats žingsnis iškrenta antrą kartą, susiek jį su ankstesniu: „sprendimą pasakęs, pasitikrinu, ar žmogus suprato taip pat“.</p>
<h3>Pabandyk pats</h3>
<p>Perskaityk vieną kartą: „Švyturys pastatytas ant uolos, jo lempą kas vakarą uždega sargas, o rūke skamba varpas.“ Užversk. <b>1.</b> Ant ko pastatytas švyturys? <b>2.</b> Kas uždega lempą? <b>3.</b> Kada skamba varpas?</p>
<p><i>Atsakymai:</i> ant uolos; sargas; rūke. Dabar svarbiausia dalis: užsirašyk tris klausimus ir rytoj atsakyk į juos neperskaitęs sakinio. Jei „sargas“ virto „jūreiviu“, pažymėk klaidą – tokius pakeitimus lengva praleisti, todėl juos verta žymėti.</p>
<h3>Viena dešimties minučių treniruotė</h3>
<ol><li>Dvi minutes atgamink tai, ko mokeisi vakar, dar nieko neatsivertęs.</li><li>Trys minutės naujai medžiagai: skaityk ir sugalvok klausimus.</li><li>Trys minutės: užversk ir atsakyk raštu.</li><li>Dvi minutės: patikrink, pataisyk ir dar kartą atsakyk į tai, kur klydai.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Dvi eilutės: kiek klausimų atsakei iš atminties po paros ir po savaitės. Tai vienintelis skaičius, kuris parodo, ar lieka; atsakymai iškart po skaitymo jo nepakeičia.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Kai tema po savaitės atgaminama beveik visa, pereik prie naujos, o senąją patikrink po mėnesio. Jei kas kartą lieka mažiau nei pusė, medžiagos porcija per didelė arba ji dar nesuprasta.</p>`,
    amziai: [
      `<p>Po pasakos ar pamokos paklausk: „Kas buvo pirma? O paskui?“ Tegu vaikas moko tave. Klaidos – ne bėda, svarbu pažiūrėti teisingą atsakymą ir po kurio laiko paklausti vėl. Nedaryk iš to egzamino. Tyrimas, kurį čia aprašome, buvo su studentais, todėl vaikui tai – praktinis patarimas (Dunlosky apžvalga nurodo, kad savęs tikrinimo nauda matyta įvairaus amžiaus mokiniams).</p>
<p>Vakare pasižaiskite „žurnalistą“: vaikas atsako į tris klausimus apie dieną, o paskui pats klausia tavęs. Girk už bandymą prisiminti, ne tik už teisingą atsakymą.</p>`,
      `<p>Po susitikimo užsirašyk iš atminties tris sprendimus ir tik tada žiūrėk užrašus. Mokydamasis kalbos ar kurso, daugiau laiko skirk klausimams nei skaitymui.</p>
<p>Ruošdamasis pristatymui, nekartok skaidrių akimis: užverk ir pasakyk kalbą balsu, tada patikrink, kurią mintį praleidai. Du tokie bandymai skirtingomis dienomis atskleidžia daugiau nei penki peržiūrėjimai.</p>`,
      `<p>Naudinga kasdienėms smulkmenoms: prieš atsiversdamas kalendorių pabandyk pasakyti, kas suplanuota; papasakok artimajam vakarykštį filmą. Tai nepakeičia užrašų ir priminimų – vaistų ir susitikimų nepalik vien atminčiai.</p>
<p>Smagus būdas – pasakoti anūkams ar bičiuliams tai, ką neseniai skaitei, o paskui atsiversti ir pasitikslinti. Pamiršus – ne gėda pasižiūrėti; tikslas yra bandyti, o ne nesuklysti.</p>`
    ],
    uzduotys: [
      'Perskaitęs straipsnį užversk ir pasakyk tris pagrindines mintis.',
      'Prieš eidamas į parduotuvę surašyk sąrašą iš atminties, paskui palygink su tikruoju.',
      'Susipažinęs su žmogumi, pokalbio pabaigoje ištark jo vardą, o vakare prisimink dar kartą.',
      'Mokydamasis pasidaryk klausimų lapą: kairėje klausimas, dešinėje – užlenktas atsakymas.',
      'Vakare atgamink, ką valgei ir su kuo kalbėjai.',
      'Papasakok kam nors, ką šiandien išmokai, neatsiversdamas šaltinio.',
      'Prieš naują pamoką surašyk, ką prisimeni iš praėjusios.',
      'Nupiešk iš atminties schemą (maršrutą, procesą), tada palygink su originalu ir pataisyk kita spalva.',
      'Po filmo ar laidos prieš pokalbį mintyse atkurk tris scenas iš eilės.',
      'Išmok atmintinai vieną svarbų telefono numerį ir tikrink jį kas kelias dienas.'
    ],
    netinka: [
      'Kai medžiagos dar visai nesupratai – pirma išsiaiškink, paskui tikrinkis.',
      'Saugumui svarbiai informacijai (vaistų dozės, alergijos) – laikyk raštu, ne atmintyje.',
      'Jei atgaminimas kelia didelį nerimą – pradėk nuo lengvos užuominos, ne tuščio lapo.',
      'Kaip atminties sutrikimų patikra.',
      'Kai lygini save su kitais: pratimas neturi normų, o rezultatas priklauso nuo rašymo greičio ir žodžių pažįstamumo.'
    ],
    duk: [
      ['Kam tikrintis, jei dar nieko neprisimenu?', '<p>Bandymas atgaminti ir po jo matytas atsakymas vis tiek gali būti naudingas – tik nepalik klaidos nepatikrintos.</p>'],
      ['Ar testas be atsakymų veikia?', '<p>Roedigerio eksperimente grįžtamojo ryšio nebuvo, o nauda po savaitės vis tiek buvo. Vis dėlto praktikoje pasitikrinti verta, kad neįsimintum klaidos.</p>'],
      ['Kodėl po skaitymo jaučiuosi žinąs, o per egzaminą – tuščia?', '<p>Skaitydamas atpažįsti, o egzamine reikia atgaminti. Treniruok tai, ko bus reikalaujama.</p>'],
      ['Kiek kartų atgaminti?', '<p>Vieno dydžio visiems nėra. Praktiškai: kol kartą atgamini viską, tada grįžti po pertraukos. Tai patarimas, o ne tyrimų nustatytas skaičius.</p>'],
      ['Ar tinka mokantis suprasti, o ne kalti?', '<p>Taip, jei klausimai reikalauja paaiškinti: „kodėl“, „kuo skiriasi“, „pateik pavyzdį“. Jei klausi tik datų, mokysiesi tik datų.</p>'],
      ['Ką daryti su klaidingai prisimintu žodžiu?', '<p>Pratimas jo neįskaito. Mokydamasis tikros medžiagos tokią klaidą užsirašyk ir šalia – teisingą atsakymą; po pertraukos tikrink būtent šią vietą.</p>'],
      ['Ką daryti, jei medžiagos labai daug?', '<p>Skaidyk į dalis, kurias gali atgaminti per kelias minutes, ir kiekvienai pasidaryk kelis klausimus. Pirma tikrinkis tai, be ko neapsieisi. Perskaityti viską, o nieko nepasitikrinti – patogiausias, bet silpniausias pasirinkimas.</p>'],
      ['Ar tinka mokytis grupėje?', '<p>Taip: vienas klausia, kitas atsako be užrašų, paskui abu pasitikrina šaltinyje. Svarbu, kad atsakantis turėtų laiko pagalvoti ir kad klausytojas neskubėtų pasakyti už jį.</p>'],
      ['Ar pratimo rezultatas rodo, kokia mano atmintis?', '<p>Ne. Jis rodo, kiek šių žodžių šiandien atgaminai tokiomis sąlygomis. Nuotaika, miegas, triukšmas ir pasirinkta strategija keičia skaičių, o palyginimo normų čia nėra.</p>']
    ]
  };

  D['iq.kartojimas'] = {
    veikimas: `<p>Tą pačią valandą gali praleisti vienu prisėdimu arba padalyti į kelis trumpus kartus per savaitę. Antruoju atveju kiekvieną kartą dalį jau būsi primiršęs, ir teks ją sunkiau ištraukti – šis pastangų reikalaujantis atgaminimas ir yra paskirstyto kartojimo esmė.</p>
<p><b>Leitnerio dėžutės</b> paverčia tai paprasta taisykle:</p>
<ol><li>Visos naujos kortelės – I dėžutėje; ją kartoji dažniausiai.</li>
<li>Atsakei teisingai – kortelė keliauja į II, kartosi rečiau.</li>
<li>Atsakei klaidingai – grįžta į I.</li></ol>
<p>Taip laikas tenka tam, ko dar nemoki. Pratime viskas suspausta į vieną seansą: nežinota kortelė sugrįžta greičiau, žinota – vėliau, o du kartus iš eilės atsakyta laikoma „išmokta“. Tai tik mechanizmo pavyzdys. <b>Tikrasis tarpas turi būti dienos</b>, todėl grįžk prie kaladės rytoj ir po kelių dienų.</p>
<p>Kortelė veikia geriausiai, kai joje vienas aiškus klausimas ir trumpas atsakymas. „Papasakok apie Prancūzijos revoliuciją“ – ne kortelė, o rašinys; „Kuriais metais paimta Bastilija?“ – kortelė. 6 lygis apverčia kryptį (iš atsakymo į klausimą): tai parodo, kad mokėti „Latvija → Ryga“ dar nereiškia tvirtai mokėti „Ryga → Latvija“.</p>
<p>Sąžiningumas sau: spausk „Žinojau“ tik tada, kai atsakymą pasakei <b>prieš</b> atversdamas.</p>
<h3>Gera ir bloga kortelė</h3>
<table><tr><th>Bloga</th><th>Geresnė</th></tr>
<tr><td>„Fotosintezė“ – pusė puslapio teksto</td><td>„Kokias dujas augalas paima fotosintezės metu?“ – „Anglies dioksidą“</td></tr>
<tr><td>„Išvardyk visas ES šalis“</td><td>Po kortelę kiekvienai šaliai ar regionui</td></tr>
<tr><td>„Ar Ryga yra Latvijos sostinė?“ (taip/ne)</td><td>„Latvijos sostinė?“</td></tr></table>
<p>Klausimas su atsakymu „taip“ moko spėti. Ilgas atsakymas verčia vertinti save atlaidžiai: „maždaug žinojau“. Trumpos kortelės leidžia sąžiningai pasakyti taip arba ne.</p>
<h3>Kiek naujų kortelių?</h3>
<p>Kiekviena nauja kortelė sugrįš dar ne kartą. Dešimt naujų per dieną po mėnesio – keli šimtai kortelių apyvartoje. Todėl geriau mažiau ir reguliariai.</p>`,
    tyrimai: `<h3>Kiek paskirstyti?</h3>
<p>Cepeda ir kolegos (2006) peržiūrėjo 184 straipsnius su 317 eksperimentų ir 839 įverčiais apie žodinės medžiagos atgaminimą. Paskirstytas mokymasis davė geresnį galutinį rezultatą, o geriausias tarpas tarp kartojimų <b>priklausė nuo to, po kiek laiko reikės prisiminti</b>: kuo ilgiau reikia išlaikyti, tuo ilgesni tarpai naudingi. Vienos visiems tinkančios tvarkos nėra. Skaityta santrauka.</p>
<h3>Ar tai verta mokiniui?</h3>
<p>Dunlosky ir kolegų (2013) apžvalgoje paskirstytas mokymasis – vienas iš dviejų aukščiausiai įvertintų būdų (kitas – savęs tikrinimas). Leitnerio dėžutės abu sujungia.</p>
<h3>Kas dėl intelekto?</h3>
<p>Ritchie ir Tucker-Drobo (2018) metaanalizė (42 duomenų rinkiniai, per 600 000 dalyvių) rado, kad papildomi <b>mokslo metai</b> siejami su maždaug 1–5 IQ balais aukštesniais rezultatais, ir poveikis išlieka. Tai apie tikrą mokymąsi mokykloje ar universitete – <b>ne apie korteles</b> ir ne apie šį puslapį. Cituojame todėl, kad parodytume, kur įrodymai stipriausi.</p>
<h3>Ribos</h3>
<p>Kortelės gerai moko faktų ir porų. Norint suprasti ryšius, spręsti uždavinius ar rašyti, reikia kitokios praktikos.</p>
<h3>Ko sintezė nesako</h3>
<p>Cepedos darbas apie žodinės medžiagos atgaminimą: žodžių porų, faktų, sąrašų. Jis nenustato, kokie tarpai geriausi judėjimo įgūdžiams ar sudėtingam supratimui, ir nevertina konkrečiai Leitnerio dėžučių – tai tik patogus būdas tarpus įgyvendinti.</p>`,
    pavyzdys: `<p>Trys kortelės: <b>A</b> Estija, <b>B</b> Latvija, <b>C</b> Moldova.</p>
<table><tr><th>Diena</th><th>Kas kartojama</th><th>Rezultatas</th></tr>
<tr><td>1</td><td>A, B, C (I dėžutė)</td><td>A žinojau → II; B žinojau → II; C nežinojau → I</td></tr>
<tr><td>2</td><td>C</td><td>žinojau → II</td></tr>
<tr><td>4</td><td>A, B, C (II dėžutė)</td><td>A, B → III; C pamiršau → I</td></tr>
<tr><td>5</td><td>C</td><td>→ II</td></tr>
<tr><td>8</td><td>C</td><td>→ III</td></tr>
<tr><td>15</td><td>visos (kontrolė)</td><td>kas pamiršta – grįžta į I</td></tr></table>
<p>Kartojant visas tris korteles kasdien, per 15 dienų susidarytų 45 kartojimai, o čia prireikė 12, ir daugiausia dėmesio teko sunkiausiai kortelei. Konkrečios dienos – tik pavyzdys: jei egzaminas po trijų dienų, tarpai bus trumpesni, jei kalbos mokaisi metams – ilgesni.</p>
<h3>Antras pavyzdys: kolegų vardai naujame darbe</h3>
<p>Pirmą dieną susipažįsti su šešiais žmonėmis. Kiekvienam – kortelė: kairėje „aukštas, buhalterija, žali akiniai“, dešinėje vardas. Vakare pereini visas: du atspėji, keturi grįžta į I dėžutę. Rytą pakartoji keturis, po dviejų dienų visus šešis. Po savaitės lieka vienas, kurį painioji su kitu – jam pridedi skiriamąjį požymį. Po dviejų savaičių kortelių nebereikia, nes vardus vartoji kasdien: tikras naudojimas perima kartojimo darbą.</p>
<h3>Pabandyk pats suplanuoti</h3>
<p>Po 10 dienų reikia mokėti 30 naujų žodžių. Kaip paskirstyti? <b>Vienas galimas planas:</b> 1–3 dienomis po 10 naujų ir kasdien visi I dėžutės; 4, 6 ir 8 dieną – II dėžutė; 9 dieną – viskas, kas dar I; 10 dieną ryte – greitas pasitikrinimas. Paskutinę dieną naujų žodžių nepridedama. Jei iki egzamino liktų pusė metų, tarpai būtų savaitės ir mėnesiai – tai atitinka Cepedos sintezės kryptį, nors konkrečios dienos yra tik pavyzdys.</p>
<h3>Viena dešimties minučių treniruotė</h3>
<ol><li>Penkias minutes – I dėžutė: viskas, kas vakar nepavyko.</li><li>Tris minutes – II ar III dėžutė, jei šiandien jos eilė.</li><li>Vieną minutę – pataisyk blogas korteles: per ilgas suskaidyk, dviprasmes perrašyk.</li><li>Vieną minutę – pridėk kelias naujas, tik jei eilė maža.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Kiek kortelių šiandien žinojai iš pirmo karto ir kiek liko I dėžutėje. Jei I dėžutė kelias dienas auga, naujų nedėk.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Kai kaladė visa III dėžutėje, ilgink tarpus arba atidėk ją mėnesiui. Jei kortelės netinka tikslui (reikia suprasti, o ne įsiminti), rinkis uždavinius ar aiškinimą kitam žmogui.</p>`,
    amziai: [
      `<p>Kelios kortelės, trumpai, linksmai; dėžutės tikros – vaikui smagu kortelę „paaukštinti“. Dauginimo lentelė, raidės, užsienio žodžiai tinka. Sustok, kol dar nenusibodo. Praktinis patarimas.</p>
<p>Leisk vaikui pačiam pasidaryti korteles ir nupiešti paveikslėlį – tai jau mokymasis. Kai kortelė pasiekia paskutinę dėžutę, tegu ją „išleidžia atostogų“, bet po kelių savaičių pakvieskite atgal.</p>`,
      `<p>Susidėk kalendoriuje priminimus arba naudok kortelių programėlę. Rinkis tai, ko tikrai reikės: terminus, kalbos žodžius, kolegų vardus. Daugiau nei kelios naujos kortelės per dieną greitai virsta nepakeliama eile.</p>
<p>Darbe kortelėmis verta paversti tai, ko kaskart ieškai iš naujo: klavišų kombinacijas, procedūros numerius, dažnus terminus. Jei informacija keičiasi, kortelėje nurodyk datą ir pasitikrink šaltinį.</p>`,
      `<p>Puikiai tinka asmeniškai svarbiai informacijai: artimųjų gimtadieniai, augalų pavadinimai, kalba prieš kelionę. Didelis šriftas ir ramus tempas. Vaistams naudok savaitinę vaistų dėžutę ir priminimus, o ne atmintį.</p>
<p>Įdomios kaladės – paukščiai, senos vietovardžių formos, mėgstami kompozitoriai – palaiko norą grįžti. Geriau penkios minutės kasdien nei valanda kartą per mėnesį, jei toks ritmas malonus.</p>`
    ],
    uzduotys: [
      'Pasidaryk 5 korteles iš šios savaitės darbo ar mokslo.',
      'Rytoj pakartok šiandienos korteles prieš atsiversdamas naujas.',
      'Susiek kartojimą su įpročiu: po rytinės kavos – penkios kortelės.',
      'Naują kaimyno ar kolegos vardą pakartok po valandos, rytoj ir po savaitės.',
      'Po kurso paskaitos priminimuose pažymėk 1, 3 ir 10 dieną.',
      'Receptą ar maršrutą išmok dalimis per kelias dienas.',
      'Kartą per savaitę peržiūrėk III dėžutę ir pamirštas grąžink į pradžią.',
      'Išmesk korteles, kurių nebereikia: kaladė turi būti gyva.'
    ],
    netinka: [
      'Medžiagai, kurios nesupranti – kortelės išmokys žodžių be prasmės.',
      'Kai egzaminas rytoj: tarpams nebėra laiko, geriau tikrintis uždaviniais ir išsimiegoti.',
      'Įgūdžiams, kuriems reikia atlikimo (vairavimas, grojimas), vien kortelių nepakanka.',
      'Jei kaladė tampa kasdiene našta – sumažink ją.',
      'Jei korteles nusikopijuoji nepatikrinęs – kartodamas klaidą ją tik įtvirtinsi.'
    ],
    duk: [
      ['Kiek dėžučių reikia?', '<p>Pradžiai trijų pakanka. Daugiau dėžučių leidžia tiksliau reguliuoti tarpus, bet prideda rūpesčio.</p>'],
      ['Praleidau savaitę – viską pradėti iš naujo?', '<p>Ne. Kartok, ką turi, ir leisk taisyklei dirbti: pamirštos kortelės pačios grįš į pirmą dėžutę.</p>'],
      ['Ar geriau kortelės telefone, ar popierinės?', '<p>Cituojami šaltiniai to nelygina. Rinkis tas, kurias iš tikrųjų atsiversi.</p>'],
      ['Kodėl pratime yra „naujos“ ir „ankstesnis rinkinys“?', '<p>Paskirstytam kartojimui reikia grįžti prie tų pačių dalykų, o bankas leidžia kitą kartą imti naujų. Jei nori išmokti – rinkis ankstesnį rinkinį, jei tik išbandyti mechanizmą – naujas.</p>'],
      ['Ar galima mokytis ir atvirkštine kryptimi?', '<p>Verta abiem kryptimis, jei abiejų reikės: atpažinti užsienio žodį ir jį pasakyti yra skirtingi dalykai. Tam skirtas 6 lygis.</p>'],
      ['Ar verta kartoti tai, ką jau puikiai moku?', '<p>Retkarčiais – taip, nes ir tvirtai išmokti dalykai blėsta, bet tarpai gali būti labai ilgi. Daugiausia laiko skirk tam, kas dar braška.</p>'],
      ['Kortelė vis grįžta į pradžią. Ką daryti?', '<p>Dažniausiai kalta pati kortelė: ji per ilga, per panaši į kitą arba neturi prasmės. Suskaidyk ją, pridėk pavyzdį, paveikslėlį ar skiriamąjį požymį. Painiojamas poras verta mokytis kartu ir pasakyti, kuo jos skiriasi.</p>'],
      ['Kada geriausia kartoti?', '<p>Tada, kai tikrai tai darysi: autobuse, po pietų, prieš miegą. Pastovi vieta dienotvarkėje svarbiau už „idealią“ valandą. Konkretaus geriausio paros meto šiame puslapyje neteigiame.</p>'],
      ['Ar galima naudoti svetimą kortelių kaladę?', '<p>Galima, bet pirmiausia peržiūrėk, ar jos teisingos ir ar supranti kiekvieną. Pačiam kurti lėčiau, tačiau kurdamas jau mokaisi.</p>'],
      ['Ką daryti prieš egzaminą, jei liko viena diena?', '<p>Nebepridėk naujų kortelių, pereik tas, kurias painioji, spręsk senų egzaminų uždavinius, jei jų turi, ir skirk laiko miegui. Paskirstyto kartojimo nauda kaupiama iš anksto – per vieną vakarą jos nesurinksi.</p>']
    ]
  };
})(window.SR_DEEP);
