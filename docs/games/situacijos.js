/* Socialinės situacijos — jausmai, ketinimai, klaidingi įsitikinimai, baltas melas, ironija, netaktas. */
(function () {
  const TYPE = {
    jaus: 'Jausmai', ket: 'Ketinimai', klaid: 'Klaidingas įsitikinimas', melas: 'Baltas melas', iron: 'Ironija',
    netakt: 'Netaktas', uzuom: 'Užuomina', antr: 'Antrojo lygio įsitikinimas', misr: 'Mišrūs jausmai',
    blef: 'Dvigubas blefas', apg: 'Apgaulė ar klaida', nesus: 'Nesusipratimas', isp: 'Įspūdžio kūrimas', pasl: 'Paslėpti jausmai', kontr: 'Ar buvo netaktas?'
  };
  /* [tipas, istorija, klausimas, [teisingas, klaidingas, klaidingas, klaidingas], paaiškinimas] */
  const S = [
    /* ---------- IQ 90 ---------- */
    [
      ['jaus', 'Gabijai per gimtadienį tėvai padovanojo šuniuką, apie kurį ji svajojo visus metus.', 'Kaip jaučiasi Gabija?',
        ['Labai džiaugiasi', 'Pyksta ant tėvų', 'Bijo šuniuko', 'Jai nuobodu'], 'Ji gavo tai, apie ką ilgai svajojo, todėl labai džiaugiasi.'],
      ['jaus', 'Lukas visą popietę statė smėlio pilį paplūdimyje, bet atėjusi didelė banga ją nuplovė.', 'Kaip jaučiasi Lukas?',
        ['Nusiminęs', 'Labai laimingas', 'Išdidus', 'Palengvėjęs'], 'Ilgai dirbo, o darbas akimirksniu sugriuvo – natūralu nusiminti.'],
      ['ket', 'Tomas, skubėdamas į autobusą, netyčia užkliudė Ievos kuprinę, ir ši nukrito ant žemės. Tomas sustojo, pakėlė kuprinę ir atsiprašė.', 'Ar Tomas norėjo numesti Ievos kuprinę?',
        ['Ne, tai nutiko netyčia', 'Taip, jis norėjo Ievą supykdyti', 'Taip, jis norėjo pajuokauti', 'Taip, jam nepatinka Ieva'], 'Jis skubėjo ir kuprinę užkliudė netyčia, o atsiprašymas rodo, kad nenorėjo pakenkti.'],
      ['jaus', 'Eglė naktį išgirdo keistą bildesį palėpėje ir užsitraukė antklodę ant galvos.', 'Ką greičiausiai jaučia Eglė?',
        ['Baimę', 'Džiaugsmą', 'Pyktį', 'Nuobodulį'], 'Nežinomas garsas naktį ir slėpimasis po antklode rodo baimę.'],
      ['jaus', 'Mantas parašė kontrolinį darbą geriausiai klasėje, ir mokytoja jį pagyrė prie visų.', 'Kaip greičiausiai jaučiasi Mantas?',
        ['Džiaugiasi ir didžiuojasi', 'Liūdi', 'Pyksta ant mokytojos', 'Jam baisu'], 'Geras rezultatas ir pagyrimas paprastai sukelia džiaugsmą ir pasididžiavimą.'],
      ['jaus', 'Paulius ilgai laukė eilėje prie atrakciono, bet kai pagaliau atėjo jo eilė, atrakcioną uždarė remontui.', 'Kaip jaučiasi Paulius?',
        ['Nusivylęs', 'Dėkingas', 'Palengvėjęs', 'Labai linksmas'], 'Jis ilgai laukė, bet negavo to, ko tikėjosi – tai nusivylimas.'],
      ['ket', 'Rasa mato, kad jos kaimynė senutė laiptais neša sunkius pirkinių maišus. Rasa prieina ir klausia: „Gal padėti?“', 'Ko nori Rasa?',
        ['Padėti kaimynei', 'Pasiimti pirkinius sau', 'Pasijuokti iš kaimynės', 'Kad kaimynė greičiau praeitų'], 'Rasa pastebėjo, kad kaimynei sunku, ir pasisiūlė padėti.'],
      ['ket', 'Darius per pertrauką sėdi vienas. Aistė prieina, atsisėda šalia ir pasiūlo jam pusę savo obuolio.', 'Kodėl Aistė taip pasielgė?',
        ['Norėjo būti draugiška', 'Norėjo užimti Dariaus vietą', 'Jai nepatiko obuolys', 'Norėjo, kad Darius išeitų'], 'Prisėsti šalia vieno sėdinčio žmogaus ir pasidalyti – draugiškumo ženklas.'],
      ['jaus', 'Močiutė iškepė pyragą ir laukė anūkų. Anūkai paskambino ir pasakė, kad šiandien atvažiuoti negalės.', 'Kaip jaučiasi močiutė?',
        ['Liūdi, nes labai laukė anūkų', 'Džiaugiasi, kad liks daugiau pyrago', 'Bijo anūkų', 'Pyksta ant pyrago'], 'Ji ruošėsi ir laukė, todėl atšauktas susitikimas jai liūdnas.'],
      ['jaus', 'Vytas pirmą kartą eina į naują mokyklą. Jis ten nieko nepažįsta, o ryte beveik nevalgė pusryčių.', 'Ką greičiausiai jaučia Vytas?',
        ['Jaudinasi', 'Pyksta', 'Jam nuobodu', 'Didžiuojasi'], 'Nauja vieta ir nepažįstami žmonės dažnai kelia jaudulį – net apetitas dingsta.'],
      ['jaus', 'Milda žaidė kieme su šunimi ir netyčia sudaužė kaimyno gėlių vazoną. Ji nuėjo pas kaimyną papasakoti, kas nutiko.', 'Ką greičiausiai jaučia Milda, eidama pas kaimyną?',
        ['Kaltę ir nerimą', 'Džiaugsmą', 'Pasididžiavimą', 'Pyktį ant kaimyno'], 'Ji sugadino svetimą daiktą ir nežino, kaip kaimynas sureaguos – todėl jaučia kaltę ir nerimą.'],
      ['jaus', 'Karolis su tėčiu žaidė stalo žaidimą. Tėtis laimėjo, o Karolis sugriebė kauliuką ir sviedė jį ant grindų.', 'Kaip jaučiasi Karolis?',
        ['Pyksta, kad pralaimėjo', 'Džiaugiasi tėčio pergale', 'Bijo kauliuko', 'Jam linksma'], 'Mėtymas daiktais po pralaimėjimo rodo pyktį ir nusivylimą.'],
      ['ket', 'Austėja gatvėje rado piniginę su dokumentais ir nunešė ją į policiją.', 'Kodėl Austėja nunešė piniginę į policiją?',
        ['Norėjo, kad piniginė grįžtų savininkui', 'Norėjo pasilikti pinigus', 'Norėjo, kad ją nubaustų', 'Pati buvo pametusi piniginę'], 'Policija gali surasti savininką pagal dokumentus – Austėja norėjo grąžinti radinį.']
    ],
    /* ---------- IQ 100 ---------- */
    [
      ['klaid', 'Jonas įsidėjo saldainį į mėlyną dėžutę ir išėjo į kiemą. Kol jo nebuvo, sesuo Ona perkėlė saldainį į raudoną dėžutę.', 'Kur Jonas ieškos saldainio, kai grįš?',
        ['Mėlynoje dėžutėje', 'Raudonoje dėžutėje', 'Kieme', 'Iš karto abiejose dėžutėse'], 'Jonas nematė, kad saldainis perkeltas, todėl mano, kad jis vis dar mėlynoje dėžutėje.'],
      ['klaid', 'Ieva atnešė į klasę saldainių dėžutę. Ją atidarius paaiškėjo, kad viduje – pieštukai. Ieva dėžutę uždarė. Tada į klasę įėjo Tomas, kuris nieko nematė.', 'Kas, Tomo manymu, yra dėžutėje?',
        ['Saldainiai', 'Pieštukai', 'Nieko', 'Žaislai'], 'Tomas mato tik saldainių dėžutę ir nežino, kas viduje, todėl manys, kad ten saldainiai.'],
      ['melas', 'Teta padovanojo Lukui megztinį, kuris jam visai nepatinka. Lukas nusišypsojo ir pasakė: „Ačiū, labai gražus!“', 'Kodėl Lukas taip pasakė?',
        ['Nenorėjo įskaudinti tetos', 'Megztinis jam iš tikrųjų labai patinka', 'Norėjo, kad teta megztinį pasiimtų atgal', 'Norėjo tetą supykdyti'], 'Tai baltas melas: Lukas pasakė netiesą, kad nenuliūdintų tetos, kuri stengėsi.'],
      ['iron', 'Lauke pila kaip iš kibiro. Eglė įeina visa šlapia ir sako: „Na, puikus oras pasivaikščiojimui!“', 'Ką Eglė iš tikrųjų nori pasakyti?',
        ['Kad oras labai blogas', 'Kad nori dar pasivaikščioti', 'Kad lietus jai labai patinka', 'Kad rytoj bus gražu'], 'Ji sako priešingai, nei galvoja – tai ironija.'],
      ['ket', 'Per futbolo treniruotę kamuolys atšoko ir pataikė Mantui į nugarą. Mantas atsisuko ir pamatė netoliese stovintį Paulių.', 'Ar Mantas gali būti tikras, kad Paulius į jį spyrė tyčia?',
        ['Ne, kamuolys galėjo atšokti atsitiktinai', 'Taip, nes Paulius stovėjo netoliese', 'Taip, kamuoliai patys neskraido', 'Taip, per treniruotes visi taip daro'], 'Vien tai, kad kažkas stovi šalia, neįrodo blogo ketinimo – kamuolys atšoko.'],
      ['klaid', 'Rasa paliko dviratį prie parduotuvės durų. Kol ji apsipirkinėjo, brolis, ėjęs pro šalį, perstatė dviratį už kampo, kad netrukdytų praeiviams. Rasa to nematė.', 'Kur Rasa pirmiausia ieškos dviračio?',
        ['Prie parduotuvės durų', 'Už kampo', 'Namuose', 'Pas brolį'], 'Rasa nežino, kad dviratis perstatytas, todėl pirmiausia eis ten, kur jį paliko.'],
      ['apg', 'Darius ruošia seseriai gimtadienio staigmeną savo kambaryje. Kai sesuo nori užeiti, jis sako: „Neik, čia baisi netvarka!“, nors kambarys tvarkingas.', 'Kodėl Darius taip pasakė?',
        ['Kad sesuo per anksti nepamatytų staigmenos', 'Nes kambaryje tikrai netvarka', 'Nes jis pyksta ant sesers', 'Kad sesuo sutvarkytų kambarį'], 'Darius pasakė netiesą su geru tikslu – kad išsaugotų staigmeną.'],
      ['klaid', 'Aistė mano, kad jos katinas pabėgo, ir labai jaudinasi. Iš tikrųjų katinas miega spintoje, bet Aistė to dar nežino.', 'Kaip šiuo metu jaučiasi Aistė?',
        ['Nerimauja', 'Ramiai džiaugiasi, nes katinas namie', 'Pyksta ant katino', 'Jai visai nerūpi'], 'Jausmus lemia tai, ką žmogus mano, o ne tai, kaip yra iš tikrųjų.'],
      ['uzuom', 'Vakarienės metu tėtis sako: „Sriuba atrodo labai skaniai, tik kažkaip neturiu šaukšto…“', 'Ko nori tėtis?',
        ['Kad kas nors paduotų jam šaukštą', 'Kad jam išpiltų sriubą', 'Kad visi nustotų valgyti', 'Pasiskųsti, kad sriuba neskani'], 'Tėtis tiesiai neprašo, bet užuomina aiški – jam reikia šaukšto.'],
      ['melas', 'Penkiametis Jokūbas nupiešė piešinį ir parodė mamai. Sunku suprasti, kas jame nupiešta. Mama sako: „Oho, kokios gražios spalvos!“', 'Kodėl mama pagyrė būtent spalvas?',
        ['Norėjo padrąsinti ir pagyrė tai, kas pavyko', 'Ji nesupranta vaikų piešinių', 'Norėjo, kad Jokūbas daugiau nepieštų', 'Ji nemato, kas nupiešta, be akinių'], 'Mama rado, ką nuoširdžiai pagirti, kad vaikas norėtų piešti toliau.'],
      ['iron', 'Tomas tris kartus iš eilės paslydo ant ledo. Draugas nusijuokė: „Tu tikras dailiojo čiuožimo čempionas!“', 'Ką draugas turi omenyje?',
        ['Juokauja, kad Tomui čiuožti nesiseka', 'Tikrai mano, kad Tomas – čempionas', 'Kviečia Tomą į varžybas', 'Mano, kad ledas per storas'], 'Tai draugiška ironija: pasakyta priešingai tam, kas matyti.'],
      ['ket', 'Ona mato, kad draugė Gabija verkia. Ona atneša jai stiklinę vandens ir tyliai atsisėda šalia.', 'Ką Ona nori parodyti?',
        ['Kad ja rūpinasi ir yra šalia', 'Kad nori, jog Gabija išeitų', 'Kad jai nuobodu', 'Kad Gabija per mažai geria vandens'], 'Kartais palaikymas – tai ne žodžiai, o buvimas šalia.'],
      ['klaid', 'Paulius padėjo sumuštinį ant stalo ir nuėjo nusiplauti rankų. Tuo metu šuo nutempė sumuštinį po sofa.', 'Kur Paulius pirmiausia ieškos sumuštinio?',
        ['Ant stalo', 'Po sofa', 'Šuns dubenyje', 'Šaldytuve'], 'Paulius nematė, ką padarė šuo, todėl ieškos ten, kur sumuštinį paliko.']
    ],
    /* ---------- IQ 110 ---------- */
    [
      ['netakt', 'Rūta neseniai persikėlė į naują butą ir pati išsirinko užuolaidas. Atėjusi į svečius kaimynė Lina pasakė: „Kokios baisios užuolaidos! Tikiuosi, greitai pakeisi.“ Lina nežinojo, kad užuolaidas rinkosi Rūta.', 'Ar kas nors pasakė tai, ko neturėjo sakyti?',
        ['Taip, Lina – ji sukritikavo Rūtos pasirinkimą', 'Ne, Lina tik nuoširdžiai pasakė savo nuomonę', 'Taip, Rūta – ji turėjo iš anksto perspėti Liną', 'Taip, Lina – ji neturėjo ateiti be kvietimo'], 'Lina nenorėjo įžeisti, bet nežinodama įskaudino Rūtą – tai netaktas.'],
      ['uzuom', 'Simonas su draugu grįžta iš treniruotės. Eidamas pro kioską draugas atsidūsta: „Uf, kaip išalkau, o piniginę palikau namie…“', 'Ką draugas norėjo pasakyti?',
        ['Kad Simonas gal nupirktų jam užkandį', 'Kad jie turėtų greičiau eiti namo valgyti', 'Kad treniruotė buvo per sunki ir jis pavargo', 'Kad kioske maistas per brangus ir nesveikas'], 'Tiesiogiai neprašė, bet užuomina aiški: jis alkanas ir neturi pinigų.'],
      ['melas', 'Draugas padovanojo Lukui stalo žaidimą. Lukas lygiai tokį jau turi, bet sako: „Ačiū! Būtinai sužaisim kartu.“', 'Kodėl Lukas nepasakė, kad tokį žaidimą jau turi?',
        ['Nenorėjo nuliūdinti draugo', 'Pamiršo, kad turi tokį žaidimą', 'Nori žaidimą parduoti', 'Nori, kad draugas jį pasiimtų atgal'], 'Lukas pasirinko draugo jausmus, o ne tikslią informaciją – tai baltas melas.'],
      ['iron', 'Mantas pavėlavo į susitikimą visą valandą. Draugė Aistė pažvelgė į laikrodį ir tarė: „Matau, labai skubėjai.“', 'Ką Aistė iš tikrųjų jaučia?',
        ['Ji nepatenkinta, kad Mantas vėlavo', 'Ji džiaugiasi, kad Mantas skubėjo', 'Ji giria Mantą už greitį', 'Jai visai nesvarbu'], 'Pavėlavus valandą „labai skubėjai“ reiškia priešingai – tai priekaištas ironiškai.'],
      ['misr', 'Gabijos geriausiai draugei pasiūlė svajonių darbą kitame mieste, ir ji netrukus išvažiuoja.', 'Ką greičiausiai jaučia Gabija?',
        ['Ir džiaugiasi dėl draugės, ir liūdi', 'Tik pyktį, kad draugė ją palieka vieną', 'Tik džiaugsmą, nes draugei taip pasisekė', 'Pavydą, nes pati tokio darbo negavo'], 'Vienu metu galima jausti dvi priešingas emocijas: džiaugsmą dėl kito ir liūdesį dėl savęs.'],
      ['ket', 'Anūkė paduoda močiutei tuščią žaislinį puodelį ir sako: „Atsargiai, karšta arbata!“ Močiutė pučia į puodelį ir apsimeta, kad geria.', 'Kodėl močiutė pučia į tuščią puodelį?',
        ['Ji įsitraukia į anūkės žaidimą', 'Ji mano, kad puodelyje tikrai karšta arbata', 'Ji nori puodelį išvalyti', 'Ji nori, kad anūkė nustotų žaisti'], 'Močiutė žino, kad puodelis tuščias, bet apsimeta – taip žaidžia kartu su anūke.'],
      ['netakt', 'Per vakarėlį Karolis sako Austėjai: „Matei tą vyruką su geltonu kaklaraiščiu? Įdomu, kas jį čia pakvietė.“ Austėja atsako: „Tai mano tėtis.“', 'Kaip greičiausiai jaučiasi Karolis, išgirdęs atsakymą?',
        ['Jam nepatogu ir gėda', 'Jis didžiuojasi savo pastebėjimu', 'Jis labai džiaugiasi', 'Jam nuobodu'], 'Karolis netyčia pasišaipė iš Austėjos tėčio – tokia klaida sukelia gėdą.'],
      ['pasl', 'Per varžybas Darius užėmė antrąją vietą. Jis šypsodamasis pasveikino nugalėtoją, bet namo ėjo tylus, nuleidęs galvą.', 'Kaip iš tikrųjų jaučiasi Darius?',
        ['Nusivylęs, nors prie kitų to neparodė', 'Visiškai laimingas', 'Pyksta ir nori keršyti nugalėtojui', 'Jam rezultatas visai nerūpi'], 'Prie kitų jis elgėsi garbingai, bet vėliau parodė tikrus jausmus – nusivylimą.'],
      ['melas', 'Kolega paklausė Ievos, ar jai patiko jo pristatymas. Pristatymas buvo nuobodokas, bet kolega labai jaudinosi ir stengėsi. Ieva atsakė: „Matėsi, kiek įdėjai darbo – ypač patiko pabaiga.“', 'Kodėl Ieva taip atsakė?',
        ['Norėjo būti maloni ir pagirti tai, kas tikrai pavyko', 'Pristatymas jai atrodė tobulas', 'Norėjo, kad kolega daugiau nerengtų pristatymų', 'Ji visai neklausė pristatymo'], 'Ieva nemelavo visiškai – ji pasirinko nuoširdžiai pagirti stipriąsias puses.'],
      ['klaid', 'Paulius paskolino draugui knygą. Draugas ją netyčia sulijo, nupirko lygiai tokią pačią naują ir grąžino Pauliui nieko nesakęs.', 'Ką greičiausiai pagalvos Paulius, gavęs knygą?',
        ['Kad draugas labai tausojo jo knygą', 'Kad draugas knygą sulijo', 'Kad draugas knygą pametė', 'Kad draugas jam padovanojo dvi knygas'], 'Paulius nežino, kas nutiko, ir mato tvarkingą knygą – todėl manys, kad draugas ją saugojo.'],
      ['iron', 'Rasa pirmą kartą iškepė pyragą. Jis išėjo gerokai prisvilęs. Brolis paragavo ir šyptelėjęs pasakė: „Na, bent jau tikrai gerai iškeptas!“', 'Ką brolis norėjo pasakyti?',
        ['Švelniai pajuokavo, kad pyragas prisvilo', 'Kad pyragas per žalias', 'Kad tai skaniausias jo ragautas pyragas', 'Kad pats nori išmokti kepti'], 'Šypsena ir perdėtas pagyrimas rodo draugišką ironiją dėl prisvilusio pyrago.'],
      ['uzuom', 'Eglė paklausė Vyto, ar jis važiuos su visais į šeštadienio išvyką. Vytas, vengdamas žiūrėti į akis, atsakė: „Hmm, šeštadienį… Pažiūrėsiu, gal turėsiu reikalų.“', 'Ką greičiausiai reiškia Vyto atsakymas?',
        ['Jis nelabai nori, bet vengia pasakyti tiesiai', 'Jis labai nori, tik dar tikrina savo kalendorių', 'Jis jau tikrai žino, kad šeštadienį dirbs', 'Jis nesuprato, apie kokią išvyką klausiama'], 'Neaiškus atsakymas ir vengimas žiūrėti į akis dažnai reiškia mandagų atsisakymą.'],
      ['jaus', 'Per pamoką Aistė garsiai ir užtikrintai atsakė į mokytojos klausimą, bet paaiškėjo, kad mokytoja klausė visai ko kito. Keli mokiniai nusijuokė.', 'Ką greičiausiai jaučia Aistė?',
        ['Gėdą', 'Pasididžiavimą', 'Palengvėjimą', 'Džiaugsmą'], 'Suklysti prie visų ir išgirsti juoką – tipiška gėdos situacija.']
    ],
    /* ---------- IQ 120 ---------- */
    [
      ['antr', 'Jonas ir Ona parke mato ledų furgoną prie fontano. Jonas išeina namo pasiimti pinigų. Tuo metu pardavėjas pasako Onai, kad netrukus persikels prie stadiono. Pakeliui pardavėjas sutinka Joną ir jam taip pat pasako, kad bus prie stadiono. Ona apie šį jų pokalbį nežino.', 'Kur, Onos manymu, Jonas eis pirkti ledų?',
        ['Prie fontano', 'Prie stadiono', 'Namo', 'Ona mano, kad Jonas ledų nebepirks'], 'Ona nežino, kad Jonas sutiko pardavėją, todėl mano, kad Jonas tebegalvoja apie fontaną. Tai antrojo lygio įsitikinimas: ką vienas mano apie kito mintis.'],
      ['netakt', 'Dalia neseniai nusikirpo trumpus plaukus. Darbe kolegė Simona, nepastebėjusi Dalios naujos šukuosenos, prie jos sako kitai kolegei: „Man atrodo, trumpi plaukai moterims visai netinka.“', 'Ar kas nors pasakė tai, ko neturėjo sakyti?',
        ['Taip, Simona – Dalia ką tik nusikirpo trumpai ir galėjo įsižeisti', 'Ne, Simona tik pasakė savo nuomonę, ir tai niekam negalėjo užkliūti', 'Taip, Dalia – ji neturėjo kirptis', 'Taip, kita kolega – ji turėjo nutylėti'], 'Simona nepastebėjo pokyčio ir nenorėjo įžeisti, bet jos žodžiai galėjo įskaudinti Dalią.'],
      ['kontr', 'Tomas parduotuvėje paklausė: „Ar turite šios striukės didesnio dydžio?“ Pardavėja atsakė: „Deja, paskutinę išpardavėme vakar, bet kitą savaitę gausime naujų.“', 'Ar kas nors pasakė ką nors netinkamo?',
        ['Ne, abu kalbėjo mandagiai ir įprastai', 'Taip, pardavėja – ji įžeidė Tomą', 'Taip, Tomas – jis neturėjo klausti', 'Taip, pardavėja – ji turėjo nuslėpti, kad striukių nėra'], 'Ne kiekvienoje situacijoje yra netaktas. Čia abu kalbėjo mandagiai.'],
      ['isp', 'Prieš egzaminą Lukas klasėje garsiai sako: „Aš visai nesimokiau, tikriausiai gausiu dvejetą.“ Iš tikrųjų jis mokėsi visą savaitę.', 'Kodėl Lukas galėjo taip sakyti?',
        ['Kad nereikėtų gėdytis, jei nepasiseks', 'Kad draugai jam padėtų per egzaminą', 'Kad mokytoja išgirstų ir atidėtų egzaminą', 'Kad kiti mokiniai mažiau mokytųsi'], 'Žmonės kartais iš anksto sumenkina save, kad nesėkmė atrodytų mažiau skaudi, o sėkmė – įspūdingesnė.'],
      ['iron', 'Paulius, komandos vartininkas, praleido jau trečią įvartį iš eilės. Treneris ramiai pasako: „Paulius šiandien labai dosnus.“', 'Ką treneris turi omenyje?',
        ['Kad Paulius praleidžia per daug įvarčių', 'Kad Paulius noriai dalijasi kamuoliu su komanda', 'Kad Paulius šiandien ypač gerai atremia smūgius', 'Kad Paulius po rungtynių vaišins komandą'], 'Treneris ironizuoja: vartininkas „dovanoja“ įvarčius priešininkams.'],
      ['antr', 'Ieva paslėpė broliui skirtą dovaną spintoje. Brolis netyčia ją pamatė, bet apsimetė, kad nieko nežino. Ieva nepastebėjo, kad brolis matė dovaną.', 'Ką Ieva mano apie brolį?',
        ['Kad brolis nieko nežino apie dovaną', 'Kad brolis rado dovaną, bet apsimeta', 'Kad brolis įtaria, jog dovana yra spintoje', 'Kad brolis jau žino, kokia bus dovana'], 'Ieva nematė, kad brolis rado dovaną, todėl mano, kad staigmena išliko.'],
      ['jaus', 'Koncerte jaunas pianistas suklydo ir trumpam sustojo. Žiūrovė Gintarė paraudo ir nusuko akis, nors pati nieko nepadarė.', 'Kodėl Gintarė paraudo?',
        ['Jai buvo gėda už pianistą', 'Ji bijojo, kad ir jai teks groti scenoje', 'Ji supyko, kad pianistas sugadino koncertą', 'Jai salėje pasidarė karšta ir tvanku'], 'Žmonės gali jausti gėdą už kitą – tai empatijos ženklas.'],
      ['netakt', 'Matas išdalijo draugams kvietimus į savo gimtadienį. Nepastebėjęs, kad šalia stovi nepakviestas Benis, jis garsiai sako: „Nepamirškit – šeštadienį bus smagiausias vakarėlis!“', 'Ar kas nors pasakė tai, ko neturėjo sakyti?',
        ['Taip, Matas – šalia stovėjo nepakviestas Benis', 'Ne, Matas tik priminė draugams apie šventę', 'Taip, Benis – jis neturėjo klausytis svetimų pokalbių', 'Taip, draugai – jie turėjo atsisakyti kvietimo'], 'Matas nenorėjo įskaudinti, bet nepagalvojo, kad šalia yra nepakviestas žmogus.'],
      ['apg', 'Tomas paklausė Linos, kaip nueiti į stotį. Lina parodė į kairę, nors stotis buvo dešinėje: ji pati supainiojo gatves. Tomas pavėlavo į traukinį.', 'Ar Lina melavo?',
        ['Ne – ji pati klaidingai manė, kad stotis kairėje', 'Taip – ji sąmoningai parodė ne tą kryptį', 'Taip – juk ji pasakė tai, kas netiesa', 'Taip – ji tyčia nuslėpė, kad nežino kelio'], 'Melas – tai sąmoningai sakoma netiesa. Lina tikėjo tuo, ką sakė, todėl ji suklydo, o ne melavo.'],
      ['uzuom', 'Vadovė sako Mariui: „Būtų puiku, jei ataskaita rytoj ryte jau gulėtų ant mano stalo.“', 'Ką vadovė iš tikrųjų sako?',
        ['Ji prašo, kad Marius parengtų ataskaitą iki ryto', 'Ji tiesiog svajoja', 'Ji leidžia Mariui pačiam spręsti, ar rengti ataskaitą', 'Ji giria Marių už ataskaitą'], 'Mandagi forma („būtų puiku“) čia reiškia aiškų prašymą su terminu.'],
      ['misr', 'Gabija buvo įsitikinusi, kad draugė Eglė pamiršo jos gimtadienį, nes ši visą dieną neparašė. Vakare Eglė su kitais draugais surengė Gabijai staigmeną.', 'Ką greičiausiai pajus Gabija, pamačiusi staigmeną?',
        ['Nuostabą, džiaugsmą ir palengvėjimą', 'Nuoskaudą, nes Eglė visą dieną nerašė', 'Baimę, nes nemėgsta būti dėmesio centre', 'Abejingumą, nes jau buvo nusivylusi'], 'Ji ruošėsi nusivylimui, o gavo staigmeną – todėl jaučia nuostabą, džiaugsmą ir palengvėjimą.'],
      ['netakt', 'Algis grįžo po kelių mėnesių gerokai sulysęs, nes sunkiai sirgo. Kaimynas, nieko nežinodamas apie ligą, sušuko: „Oho, kaip puikiai atrodai! Kokią dietą laikei?“', 'Kodėl kaimyno žodžiai buvo nevykę?',
        ['Algis sulyso dėl ligos – klausimas apie dietą skaudus', 'Kaimynas per garsiai sušuko gatvėje', 'Algiui nepatinka bet kokie komplimentai', 'Kaimynas iš pavydo norėjo Algį įžeisti'], 'Kaimynas norėjo pagirti, bet nežinojo svarbios aplinkybės – tai netaktas, o ne piktavališkumas.'],
      ['ket', 'Vytas laimėjo piešinių konkursą, o jo geriausias draugas, kuris irgi dalyvavo, liko be prizo ir labai nusiminė.', 'Kaip greičiausiai elgsis jautrus Vytas šalia draugo?',
        ['Džiaugsis santūriai ir paguos draugą', 'Garsiai girsis savo pergale', 'Pasakys draugui, kad šis turėjo labiau stengtis', 'Visai nekalbės su draugu'], 'Jautrus žmogus atsižvelgia į kito jausmus: nesigiria, o palaiko.'],
      ['uzuom', 'Užsakovė rašo dizaineriui: „Ačiū už variantus! Juose tikrai yra gerų minčių. Gal galėtume dar pagalvoti apie visai kitokią kryptį?“', 'Ką užsakovė iš tikrųjų nori pasakyti?',
        ['Pateikti variantai jai netinka, ir ji prašo kitokių', 'Variantai jai labai patiko, ji pasirinks vieną iš jų', 'Ji nori nutraukti bendradarbiavimą', 'Ji nori sumokėti daugiau'], 'Mandagi padėka ir prašymas „kitokios krypties“ – švelnus būdas pasakyti, kad variantai netinka.'],
      ['ket', 'Restorane padavėjas, nešdamas padėklą, išpylė sultis ant Gedimino marškinių. Gediminas nusijuokė: „Nieko tokio, vis tiek ketinau šiandien skalbti.“', 'Kodėl Gediminas taip pasakė?',
        ['Norėjo sumažinti padavėjo gėdą ir įtampą', 'Jis labai džiaugėsi, kad marškiniai sušlapo', 'Norėjo įžeisti padavėją', 'Jis nepastebėjo, kad sušlapo'], 'Juokelis padeda kitam išsaugoti orumą, kai šis suklysta.'],
      ['jaus', 'Per susirinkimą Tadas pasiūlė idėją, bet niekas į ją nesureagavo. Po dešimties minučių Jolanta pasakė beveik tą pačią idėją, ir vadovas ją labai pagyrė. Tadas sukando dantis, bet nieko nesakė.', 'Ką greičiausiai jaučia Tadas?',
        ['Nuoskaudą, kad už jo idėją pagyrė kitą', 'Džiaugsmą, kad jo idėja vis dėlto patiko', 'Gėdą, kad pats neišdrįso kalbėti garsiau', 'Abejingumą – svarbu, kad idėja bus įgyvendinta'], 'Sukąsti dantys ir tylėjimas rodo slopinamą nuoskaudą ir pyktį.']
    ],
    /* ---------- IQ 135 ---------- */
    [
      ['blef', 'Lukas ir Ieva žaidžia: vienas paslepia žiedą kumštyje, o kitas spėja, kurioje rankoje. Lukas žino, kad Ieva niekada juo nepasitiki ir visada spėja priešingai, nei jis sako. Paslėpęs žiedą kairėje rankoje, Lukas sako: „Žiedas – kairėje.“', 'Kodėl Lukas pasakė tiesą?',
        ['Žinojo, kad Ieva nepatikės ir rinksis dešinę', 'Norėjo, kad Ieva bent kartą laimėtų', 'Tikėjosi, kad Ieva patikės ir rinksis kairę', 'Pamiršo, kad žaidime reikia apgaudinėti'], 'Tai dvigubas blefas: tiesa pasakoma tam, kad kitas, laukdamas apgaulės, jos nepatikėtų.'],
      ['netakt', 'Prieš savaitę Inga papasakojo kolegoms, kad jos senas šuo nugaišo. Kolega Rokas tuo metu atostogavo. Grįžęs jis linksmai pasiūlė Ingai: „Atsivesk savo šuniuką į mūsų šeštadienio iškylą su šunimis!“', 'Kodėl ši situacija nemaloni?',
        ['Rokas nežinojo apie netektį ir netyčia ją priminė', 'Rokas žinojo, bet norėjo Ingą pralinksminti', 'Inga nemėgsta, kai kolegos kviečia į iškylas', 'Rokas norėjo pasigirti savo šunimi'], 'Rokas buvo geranoriškas, bet neturėjo svarbios informacijos – todėl jo žodžiai, nors ir netyčia, įskaudino.'],
      ['kontr', 'Per susirinkimą Jonas pasakė: „Manau, mūsų reklamos plakatas per blankus – reikėtų ryškesnių spalvų.“ Plakatą sukūrė pats Jonas, ir visi tai žinojo.', 'Ar kas nors pasakė tai, ko neturėjo sakyti?',
        ['Ne – Jonas kritikavo savo paties darbą', 'Taip – Jonas įžeidė plakato autorių', 'Taip – per susirinkimą nedera kritikuoti', 'Taip – Jonas sumenkino visos komandos darbą'], 'Kritikuoti savo paties darbą nėra netaktas – niekas nebuvo įskaudintas.'],
      ['misr', 'Agnė labai nenorėjo eiti į ilgą ir nuobodų susirinkimą. Ryte gavo žinią, kad jis atšauktas, nes vadovas susirgo.', 'Ką greičiausiai jaučia Agnė?',
        ['Palengvėjimą, sumišusį su kalte', 'Tik nuoširdų džiaugsmą, kad gali pailsėti', 'Tik liūdesį ir nerimą dėl vadovo', 'Pyktį, kad pasiruošimas nuėjo veltui'], 'Ji džiaugiasi, kad susirinkimo nebus, bet nesmagu, kad priežastis – kito liga.'],
      ['iron', 'Simas visą vakarą aiškino draugams, kad jis niekada nevėluoja. Kitą dieną į kiną jis atėjo praėjus pusvalandžiui nuo seanso pradžios. Draugė Rūta pasitiko jį žodžiais: „O, štai ir mūsų punktualumo čempionas.“', 'Kodėl Rūta taip pasakė?',
        ['Švelniai pašiepė Simą, primindama jo žodžius', 'Nuoširdžiai pagyrė, kad Simas vis dėlto atėjo', 'Norėjo jį nuraminti, kad vėlavimas nesvarbus', 'Supyko ir norėjo jį pažeminti prie visų'], 'Ironija sustiprėja, kai primena ankstesnius žmogaus žodžius, prieštaraujančius jo elgesiui.'],
      ['antr', 'Ieva ruošia staigmeną Linai. Lina apie staigmeną sužinojo atsitiktinai, bet Ieva to nežino ir mano, kad Lina nieko neįtaria. Tomas žino ir tai, kad Lina sužinojo, ir tai, ką galvoja Ieva.', 'Ką Tomas mano apie Ievą?',
        ['Kad Ieva klaidingai mano, jog Lina nieko nežino', 'Kad Ieva žino, jog Lina sužinojo', 'Kad Ieva žino tiesą, bet apsimeta', 'Kad Ieva mano, jog Lina pati ruošia staigmeną'], 'Tomas žino tiesą ir žino Ievos klaidingą įsitikinimą – tai mąstymas apie kito klaidingą mintį.'],
      ['uzuom', 'Darius svečiuojasi pas draugus. Jau vėlu, šeimininkai vis pažvelgia į laikrodį ir žiovauja. Šeimininkė sako: „Rytoj mums anksti keltis…“', 'Ką šeimininkė nori pasakyti?',
        ['Mandagiai užsimena, kad laikas eiti namo', 'Kviečia svečius pasilikti ir nakvoti', 'Tiesiog pasakoja apie rytojaus planus', 'Skundžiasi, kad rytoj laukia sunki diena'], 'Žiovulys, žvilgsniai į laikrodį ir užuomina apie ankstyvą rytą – mandagus ženklas baigti viešnagę.'],
      ['nesus', 'Mokytoja sako: „Rytoj atsineškite „Gintarą“.“ Klasė mokosi iš vadovėlio, pavadinto „Gintaras“. Naujoji mokinė Elena to nežinojo ir ryte atsinešė gintaro gabalėlį.', 'Kodėl Elena atsinešė gintaro gabalėlį?',
        ['Ji nežinojo, kad taip vadinasi vadovėlis', 'Ji norėjo parodyti klasei savo kolekciją', 'Ji tyčia pajuokavo, kad prajuokintų klasę', 'Ji pamiršo vadovėlį ir norėjo tai nuslėpti'], 'Nesusipratimas kilo dėl skirtingų žinių: kiti žinojo vadovėlio pavadinimą, Elena – ne.'],
      ['ket', 'Pardavėjas sako pirkėjui: „Šis telefonas – paskutinis sandėlyje, o rytoj jo kaina pakils.“ Tą patį jis sakė ir prieš savaitę kitam pirkėjui.', 'Ko greičiausiai siekia pardavėjas?',
        ['Paskubinti pirkėją, kad šis negalvotų', 'Sąžiningai įspėti, kad rytoj bus brangiau', 'Padėti pirkėjui sutaupyti pinigų', 'Atkalbėti pirkėją nuo per brangaus pirkinio'], 'Kartojamas „paskutinis vienetas“ – spaudimo taktika, o ne tikra informacija.'],
      ['nesus', 'Inesa parašė draugei: „Gal susitinkam rytoj?“ Draugė atsakė tik: „Ok.“ Inesa nusiminė, manydama, kad draugė pyksta. Iš tikrųjų draugė tuo metu skubėjo į autobusą ir rašė trumpai.', 'Kodėl Inesa nusiminė?',
        ['Trumpą atsakymą ji klaidingai palaikė pykčiu', 'Draugė iš tikrųjų pyko ir parodė tai trumpai', 'Draugė atsisakė susitikti, ir Inesa tai suprato', 'Inesa pati pyko ant draugės dėl kitų dalykų'], 'Rašytinėje žinutėje nesimato veido ir balso, todėl trumpumas lengvai palaikomas šaltumu.'],
      ['netakt', 'Algirdas labai tikėjosi tapti skyriaus vadovu, bet paaukštinimą gavo kitas. Tą pačią dieną naujoji darbuotoja, nieko apie tai nežinodama, prie Algirdo paklausė: „Tai jau girdėjote, kas gavo vadovo vietą? Sako, buvo net keli kandidatai!“', 'Kuris teiginys geriausiai apibūdina situaciją?',
        ['Naujoji darbuotoja netyčia palietė skaudžią temą', 'Naujoji darbuotoja tyčia norėjo Algirdą pažeminti', 'Algirdas pats turėjo pasakyti, kad nelaimėjo', 'Niekas nepasakė nieko, kas galėtų būti jautru'], 'Ji nežinojo, kad Algirdas buvo kandidatas, todėl jos klausimas – netaktas, o ne pašaipa.'],
      ['pasl', 'Močiutė, visą gyvenimą auginusi daržoves, paragavo anūko parduotuvėje pirktų pomidorų ir, akimirką patylėjusi, tarė: „Na, labai… įdomaus skonio.“', 'Ką močiutė greičiausiai galvoja?',
        ['Kad pomidorai neskanūs, bet sako tai švelniai', 'Kad pomidorai skanūs, tik neįprasto skonio', 'Kad norėtų išbandyti naują pomidorų veislę', 'Kad anūkas permokėjo už pomidorus'], 'Pauzė ir neutralus žodis „įdomaus“ vietoj „skanaus“ – mandagus būdas išreikšti nepasitenkinimą.'],
      ['apg', 'Paulius žino, kad sesuo Agnė dažnai atidaro jo stalčių ir suvalgo jo šokoladą. Jis įdeda į stalčių raštelį „Šokoladas – spintoje“, o šokoladą paslepia po lova.', 'Ko Paulius tikisi?',
        ['Kad Agnė ieškos spintoje ir nieko neras', 'Kad Agnė pirmiausia pažiūrės po lova', 'Kad Agnė supras apgaulę ir paliks šokoladą', 'Kad Agnė perskaitys raštelį ir jam paskambins'], 'Paulius sąmoningai sukūrė Agnei klaidingą įsitikinimą – tai apgaulė.'],
      ['pasl', 'Per draugo gimtadienį Ignas visą vakarą tylėjo ir anksti išėjo. Draugas pagalvojo, kad Ignas įsižeidė. Kitą dieną paaiškėjo, kad Ignui tą vakarą labai skaudėjo dantį, bet jis nenorėjo gadinti šventės skųsdamasis.', 'Kodėl Ignas nieko nesakė apie dantį?',
        ['Nenorėjo aptemdyti draugo šventės', 'Norėjo, kad draugas vėliau jaustųsi kaltas', 'Jam buvo nuobodu, o dantis – tik pasiteisinimas', 'Jis gėdijosi, kad bijo odontologo'], 'Ignas slėpė skausmą iš rūpesčio kitu, bet dėl to draugas klaidingai suprato jo elgesį.'],
      ['iron', 'Domas jau trečią kartą per mėnesį pamiršo grąžinti iš kaimyno pasiskolintą grąžtą. Išgirdęs, kad Domas ketina pirkti naują grąžtą, kaimynas nusijuokė: „Nepirk – manasis jau beveik tavo.“', 'Ką kaimynas norėjo pasakyti?',
        ['Draugiškai priekaištauja dėl negrąžinto grąžto', 'Nuoširdžiai siūlo grąžtą pasilikti visam laikui', 'Nori Domui grąžtą parduoti už gerą kainą', 'Pyksta ir daugiau nebeskolins Domui įrankių'], 'Juokaudamas kaimynas primena, kad grąžtas vis „užsibūna“ pas Domą.'],
      ['pasl', 'Sauliaus komanda pralaimėjo finalą. Žurnalistas paklausė: „Ar galima sakyti, kad sezonas nepavyko?“ Saulius ramiai nusišypsojo: „Na, sidabras irgi blizga.“', 'Ką Saulius norėjo pasakyti?',
        ['Kad antroji vieta – irgi vertingas pasiekimas', 'Kad sezonas nepavyko, bet jis to nepripažins', 'Kad jam nerūpi rezultatai, svarbu tik žaidimas', 'Kad žurnalisto klausimas jį labai įžeidė'], 'Vaizdingai Saulius atmeta „nesėkmės“ vertinimą: sidabro medalis – irgi laimėjimas.'],
      ['pasl', 'Tėtis paklausė paauglio sūnaus, kaip sekėsi vakarėlyje. Sūnus atsakė trumpai: „Normaliai.“ Vėliau mama pastebėjo, kad sūnus visą vakarą šypsosi, rašydamas kažkam žinutes.', 'Kas greičiausiai paaiškina sūnaus elgesį?',
        ['Vakaras buvo įsimintinas, bet jis nenori pasakoti', 'Vakarėlis buvo nuobodus, todėl nėra ką pasakoti', 'Jis supyko ant tėčio ir su juo nekalba', 'Jis labai pavargo ir neturėjo jėgų kalbėti'], 'Trumpas atsakymas ne visada reiškia, kad nieko nebuvo – paaugliai dažnai saugo savo privatumą.']
    ],
    /* ---------- IQ 150 ---------- */
    [
      ['netakt', 'Per vestuves pamergė Laura sakė kalbą: „Kai Tomas pirmą kartą atsivedė Rūtą, visi pagalvojome – ši ilgai neužsibus, kaip ir visos ankstesnės! O štai kaip išėjo.“ Salėje stojo tyla.', 'Kodėl svečiai nutilo?',
        ['Laura norėjo pajuokauti, bet sumenkino Rūtą', 'Svečiai susijaudino ir nutilo iš susižavėjimo', 'Laura kalbėjo per ilgai, ir svečiai pavargo', 'Svečiai nesuprato, kad tai buvo juokelis'], 'Laura norėjo pasakyti „kaip gerai, kad viskas taip baigėsi“, bet nepagalvojo, kaip jos žodžiai skambės jaunajai.'],
      ['blef', 'Per šachmatų turnyrą Gintaras atsisėdo prie lentos ir taip, kad girdėtų varžovas, pasakė treneriui: „Šiandien žaisiu atsargiai, gynybiškai.“ Varžovas žino, kad Gintaras mėgsta klaidinti, o Gintaras žino, kad varžovas tai žino. Gintaras iš tikrųjų ketina žaisti gynybiškai.', 'Kodėl Gintaras garsiai pasakė savo tikrąjį planą?',
        ['Tikėjosi, kad varžovas palaikys tai apgaule', 'Norėjo, kad varžovas patikėtų ir ruoštųsi gynybai', 'Neatsargiai išsiplepėjo, nepagalvojęs apie varžovą', 'Norėjo, kad treneris jį sustabdytų ir patartų'], 'Dvigubas blefas: kai žinai, kad tavimi nepasitiki, tiesa tampa geriausia apgaule.'],
      ['iron', 'Karolina pristatė projektą, kurį ruošė tris mėnesius. Vadovas, kuris paprastai negaili pagyrimų, trumpai tarė: „Na, tikrai ambicinga.“ ir iš karto perėjo prie kito klausimo.', 'Kaip greičiausiai vadovas vertina projektą?',
        ['Santūriai, su abejonėmis – tai atsargi kritika', 'Labai palankiai – „ambicinga“ yra komplimentas', 'Neutraliai – jis tiesiog skubėjo prie kito klausimo', 'Labai neigiamai – jis nori projektą uždaryti'], 'Kai dosnus pagyrimams žmogus pasako tik vieną neutralų žodį ir greitai keičia temą, tai dažnai reiškia abejones.'],
      ['pasl', 'Jurgis ilgai pavydėjo kaimynui naujo automobilio. Kai kaimyno automobilis sugedo prieš pat atostogas, Jurgis užjaučiančiai linksėjo, bet grįžęs namo neiškentė nenusišypsojęs.', 'Ką greičiausiai jautė Jurgis?',
        ['Slaptą piktdžiugą, nors išoriškai užjautė', 'Nuoširdžią užuojautą, o šypsena – iš nervų', 'Palengvėjimą, kad sugedo ne jo automobilis', 'Kaltę, kad anksčiau pavydėjo kaimynui'], 'Piktdžiuga – džiaugsmas dėl kito nesėkmės; ją dažnai lydi pavydas ir ji slepiama po mandagumu.'],
      ['netakt', 'Viktorija žino, kad jos draugė Ugnė prieš savaitę išsiskyrė su vaikinu ir dar labai liūdi. Susitikusi su Ugne ir bendrais pažįstamais, Viktorija visą vakarą entuziastingai pasakojo apie sesers sužadėtuves ir kartojo: „Kaip gera būti įsimylėjusiai!“', 'Kuris teiginys geriausiai apibūdina Viktorijos elgesį?',
        ['Ji nenorėjo blogo, bet galėjo būti jautresnė', 'Ji sąmoningai norėjo įskaudinti Ugnę', 'Ji norėjo Ugnę pralinksminti ir elgėsi tinkamai', 'Ji nežinojo, kad Ugnė neseniai išsiskyrė'], 'Viktorija žinojo apie Ugnės skausmą, bet nepagalvojo, kaip jos džiaugsmas skambės šalia – tai jautrumo stoka, o ne piktumas.'],
      ['antr', 'Aistė padėjo raktus ant spintelės ir išėjo į kiemą. Mantas perkėlė raktus į stalčių. Aistė pro langą matė, ką padarė Mantas, bet Mantas nepastebėjo, kad ji matė.', 'Kur, Manto manymu, Aistė ieškos raktų?',
        ['Ant spintelės', 'Stalčiuje', 'Kieme', 'Mantas mano, kad Aistė ieškos visur iš eilės'], 'Mantas nežino, kad Aistė viską matė, todėl mano, kad ji ieškos ten, kur paliko. Iš tikrųjų ji ieškos stalčiuje.'],
      ['netakt', 'Ema papasakojo Vaidai, kad Rimas jai pasipiršo, bet paprašė kol kas niekam nesakyti, nes jie dar nepranešė Rimo tėvams. Vaida, klaidingai manydama, kad Rimo mama jau žino, susitikusi ją parduotuvėje pasveikino su sūnaus sužadėtuvėmis. Rimo mama labai nustebo.', 'Kas geriausiai paaiškina, kas nutiko?',
        ['Vaida klaidingai manė, kad mama jau žino', 'Vaida tyčia išdavė Emos paslaptį', 'Rimo mama tik apsimetė, kad nieko nežino', 'Ema pati paprašė Vaidos pranešti naujieną'], 'Vaidos klaida kilo iš klaidingo įsitikinimo apie tai, ką žino kitas žmogus.'],
      ['netakt', 'Mokytoja išdalijo kontrolinius. Gavęs dešimtuką, Martynas garsiai atsiduso: „Ech, vėl tik dešimt…“ Šalia sėdintis draugas, gavęs penketą, nuleido akis.', 'Kas geriausiai apibūdina Martyno elgesį?',
        ['Norėjo pajuokauti, bet tai nuskambėjo kaip pasigyrimas', 'Jis nuoširdžiai nusivylė, nes tikėjosi daugiau', 'Jis tyčia norėjo pažeminti šalia sėdintį draugą', 'Jis norėjo parodyti, kad pažymiai nesvarbu'], 'Pasiguodimas „tik dešimt“ šalia gavusio penketą nuskamba kaip pasigyrimas – tai netaktas.'],
      ['pasl', 'Rūta paklausė vyro: „Juk prisimeni, kokia šiandien diena?“ Vyras akimirką sustingo, žvilgtelėjo į kalendorių ant sienos ir skubiai atsakė: „Žinoma! Tiesiog… staigmena bus vakare.“ Po minutės jis „trumpam“ išėjo į parduotuvę.', 'Kas greičiausiai vyksta?',
        ['Vyras pamiršo šią dieną ir skuba pirkti dovaną', 'Vyras seniai paruošė staigmeną ir eina jos atsiimti', 'Vyras įsižeidė dėl klausimo ir išėjo atvėsti', 'Vyras prisiminė, kad namie baigėsi duona'], 'Sustingimas, skubus atsakymas ir staigus išėjimas – ženklai, kad jis pamiršo ir dabar taiso padėtį.'],
      ['isp', 'Darbo pokalbyje kandidato paklausė apie jo silpnybes. Jis atsakė: „Kartais per daug atsiduodu darbui ir pamirštu pailsėti.“', 'Kodėl kandidatas greičiausiai pasirinko tokį atsakymą?',
        ['Norėjo silpnybę paversti privalumu', 'Nuoširdžiai prisipažino didžiausią savo trūkumą', 'Norėjo parodyti, kad jam reikia daugiau atostogų', 'Nesuprato, ką reiškia žodis „silpnybė“'], 'Tai įspūdžio kūrimas: „silpnybė“, kuri iš tikrųjų pabrėžia darbštumą.'],
      ['pasl', 'Simona kolegei Daliai sako: „Nesuprantu, kaip žmonės gali dirbti toje baisioje įmonėje „Saulėja“.“ Simona nežino, kad Dalios vyras ten yra vadovas. Dalia ramiai atsako: „Kiekvienas renkasi savo kelią.“', 'Kodėl Dalia atsakė taip santūriai?',
        ['Simona nežinojo apie vyrą, o Dalia vengė nepatogumo', 'Dalia iš esmės sutinka su Simonos nuomone', 'Dalia įsižeidė ir nori, kad Simona tai pajustų', 'Dalia neišgirdo, ką tiksliai pasakė Simona'], 'Dalia supranta, kad tai netaktas iš nežinojimo, ir švelniai užbaigia temą, saugodama abiejų orumą.'],
      ['apg', 'Liepa paskolino seseriai savo mėgstamą suknelę. Sesuo ją grąžino su vos matoma dėme, kurią prieš tai bandė išvalyti, ir entuziastingai pasakė: „Ačiū! Suknelė buvo nuostabi – visi klausė, kur pirkai!“', 'Kodėl sesuo taip entuziastingai gyrė suknelę?',
        ['Tikėjosi atitraukti Liepos dėmesį nuo dėmės', 'Nuoširdžiai džiaugėsi ir apie dėmę nepagalvojo', 'Nežinojo, kad ant suknelės liko dėmė', 'Norėjo ją pasiskolinti dar kartą'], 'Ji žinojo apie dėmę (bandė ją išvalyti), todėl gausus pagyrimas greičiausiai skirtas atitraukti dėmesį.'],
      ['antr', 'Agnė žino, kad Mantas mano, jog ji pamiršo jo gimtadienį. Iš tikrųjų ji su draugais vakarui ruošia jam staigmeną. Ryte Mantas šaltu balsu jai pasakė: „Na, gražios dienos.“ Agnė nusišypsojo.', 'Kodėl Agnė nusišypsojo, nors Mantas buvo šaltas?',
        ['Ji supranta, kodėl jis įsižeidęs, ir žino apie staigmeną', 'Jai nerūpi, kad Mantas įsižeidė', 'Ji mano, kad Mantas tiesiog blogai išsimiegojo', 'Ji tikrai pamiršo gimtadienį ir nesuprato užuominos'], 'Agnė supranta Manto klaidingą įsitikinimą ir jo jausmus, bet žino tiesą – todėl šypsosi.']
    ]
  ];
  const NQ = 6, NEED = 5;

  IQ.register({
    id: 'situacijos',
    name: 'Socialinės situacijos',
    cat: 'emocijos',
    desc: 'Trumpos kasdienės istorijos: ką jaučia, galvoja ir iš tikrųjų nori pasakyti žmonės.',
    skill: 'Proto teorija',
    rules: '<p>Perskaityk trumpą istoriją ir pasirink geriausią atsakymą iš keturių (spausk mygtuką arba 1–4 klaviatūroje). Po atsakymo parodomas paaiškinimas.</p>' +
      '<p>Užduotyje 6 istorijos, reikia bent 5 teisingų atsakymų. Kylant lygiams klausimai sunkėja: nuo paprastų jausmų ir ketinimų iki klaidingų įsitikinimų, balto melo, ironijos, netakto, dvigubo blefo ir antrojo lygio įsitikinimų („ką Jonas mano, kad galvoja Ona“).</p>' +
      '<p>Kartais teisingas atsakymas – kad niekas nepasakė nieko netinkamo. Rinkis atsakymą, kuris geriausiai tinka visai istorijai, o ne vienam jos sakiniui.</p>',
    fmt: v => v + '/' + NQ,
    icon: '<path d="M5 9h18a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-9l-5 4v-4H5a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z"/><path d="M28 16h7a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-1v4l-5-4h-4"/><circle cx="10" cy="16" r="1.3" fill="currentColor"/><circle cx="14" cy="16" r="1.3" fill="currentColor"/><circle cx="18" cy="16" r="1.3" fill="currentColor"/>',
    brain: {
      r: ['limbic', 'pfc'], a: 'gei',
      about: 'Žaidimas lavina proto teoriją – gebėjimą suprasti, ką kitas žmogus jaučia, žino, mano ir ko iš tikrųjų siekia, net kai jis sako ne viską arba sako priešingai (ironija, baltas melas). Tokie samprotavimai siejami su vidurine prefrontalinės žievės dalimi ir smilkininės-momeninės skilčių sandūra, o emocijų supratimas – su limbine sistema (migdoliniu kūnu). Užduotys panašios į psichologų naudojamas „keistų istorijų“ ir netakto atpažinimo užduotis. Užduotys nupieštos ir supaprastintos; ar tai padeda kasdieniame bendravime, čia neįrodyta.',
      tip: 'Prieš atsakydamas paklausk savęs: ką kiekvienas veikėjas ŽINO, o ko ne? Netaktas dažniausiai kyla iš nežinojimo, o ironiją išduoda prieštaravimas tarp žodžių ir situacijos.'
    },
    start(root, api) {
      const { h } = IQ;
      IQ.css('situacijos', `
        .si-wrap{width:min(640px,96vw);display:flex;flex-direction:column;gap:12px;align-items:stretch}
        .si-story{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--c,var(--brand));border-radius:14px;padding:14px 16px;font-size:17px;line-height:1.55}
        .si-q{font-weight:700;font-size:17px;margin:0}
        .si-opts{display:grid;gap:8px;touch-action:manipulation}
        .si-o{min-height:48px;border:2px solid var(--line);background:var(--card);border-radius:12px;padding:10px 12px;text-align:left;display:flex;gap:10px;align-items:flex-start;font-size:16px;line-height:1.35}
        .si-o i{font-style:normal;color:var(--muted);font-weight:700;min-width:1em}
        .si-o.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card))}
        .si-o.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
        .si-ex{min-height:1.5em}
        .si-ex b.g{color:var(--good)} .si-ex b.r{color:var(--bad)}
        .si-tag{display:inline-block;font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--card2);color:var(--muted);margin-left:6px}`);
      const L = api.level, pool = S[L];
      // fiksuota tvarka lygiui: kiekviena užduotis paima kitą 6 istorijų „langą“
      const rr = IQ.seeded(IQ.hashStr('situacijos:' + L));
      const order = pool.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const items = Array.from({ length: NQ }, (_, k) => pool[order[(api.task * NQ + k) % order.length]]);
      // nedidelis sunkėjimas lygio viduje: 6–10 užduotyse viena istorija iš kito lygio
      if (api.task >= 5 && L < 5) { const nx = S[L + 1]; items[NQ - 1] = nx[Math.floor(IQ.seeded(api.seed)() * nx.length)]; }
      root._items = items; root._pool = S;

      let qi = 0, good = 0, cur = null, answered = false;
      const head = h('p', { class: 'note', style: { margin: 0 } });
      const story = h('div', { class: 'si-story' });
      const qEl = h('p', { class: 'si-q' });
      const opts = h('div', { class: 'si-opts' });
      const ex = h('div', { class: 'si-ex', 'aria-live': 'polite' });
      const nextB = h('button', { class: 'btn', onclick: next, style: { display: 'none', alignSelf: 'center' } }, 'Toliau');
      root.append(h('div', { class: 'si-wrap' }, head, story, qEl, opts, ex, nextB));
      const st = () => api.status(`Istorija ${Math.min(qi + 1, NQ)}/${NQ} · Teisingai: ${good} · Tikslas: ${NEED}/${NQ}`);
      function ask() {
        const it = items[qi];
        cur = { it, opts: IQ.shuffle(it[3].map((t, i) => ({ t, ok: i === 0 }))) };
        answered = false; ex.textContent = ''; nextB.style.display = 'none';
        head.textContent = `Istorija ${qi + 1} iš ${NQ}`;
        story.textContent = it[1]; qEl.textContent = it[2];
        opts.innerHTML = '';
        cur.opts.forEach((o, i) => opts.append(h('button', { class: 'si-o', onclick: () => answer(i) }, h('i', null, String(i + 1)), h('span', null, o.t))));
        st();
      }
      function answer(i) {
        if (answered || api.ended) return;
        answered = true;
        const btns = opts.querySelectorAll('.si-o'), ri = cur.opts.findIndex(o => o.ok), ok = i === ri;
        if (ok) good++;
        btns[ri].classList.add('ok'); if (!ok) btns[i].classList.add('bad');
        ex.innerHTML = ''; ex.append(ok ? h('b', { class: 'g' }, 'Teisingai! ') : h('b', { class: 'r' }, 'Neteisingai. '), cur.it[4], h('span', { class: 'si-tag' }, TYPE[cur.it[0]]));
        qi++; st();
        nextB.textContent = qi >= NQ ? 'Baigti' : 'Toliau'; nextB.style.display = ''; nextB.focus();
      }
      function next() {
        if (!answered || api.ended) return;
        if (qi >= NQ) { const t = `Teisingai ${good} iš ${NQ} (reikėjo ${NEED}).`; return good >= NEED ? api.win(t, good) : api.lose(t, good); }
        ask(); window.scrollTo({ top: Math.max(0, root.getBoundingClientRect().top + window.scrollY - 80) });
      }
      api.key(e => {
        if (api.ended) return;
        if (answered) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } return; }
        const k = +e.key; if (k >= 1 && k <= 4) answer(k - 1);
      });
      ask();
    }
  });
})();
