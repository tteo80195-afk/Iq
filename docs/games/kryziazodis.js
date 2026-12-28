/* Kryžiažodis — laisvos formos lietuviškas kryžiažodis, generuojamas iš žodyno su apibrėžimais. */
(function () {
  'use strict';
  /* Žodynas: ŽODIS|apibrėžimas. Skyriai: #c – dažni, #m – vidutiniai, #r – retesni žodžiai.
     Apibrėžimuose nevartojamas pats žodis ir jo šaknis (tikrinama testais). */
  const DICT = `
#c
NAMAS|Pastatas, kuriame gyvena šeima
MEDIS|Augalas su kamienu, šakomis ir lapais
KNYGA|Įrištų puslapių rinkinys skaityti
SAULĖ|Žvaigždė, aplink kurią sukasi Žemė
MĖNULIS|Natūralus Žemės palydovas
ŽVAIGŽDĖ|Naktį danguje mirgantis šviesos taškas
UPĖ|Savo vaga tekantis vandens telkinys
EŽERAS|Gamtinis stovinčio gėlo vandens telkinys
JŪRA|Didelis sūraus vandens plotas, pvz., Baltijos
MIŠKAS|Didelis medžiais apaugęs plotas
KALNAS|Aukšta žemės iškiluma su viršūne
PIEVA|Žolėmis apaugęs plotas, kuriame šienaujama
LAUKAS|Ariamos žemės plotas
KELIAS|Juosta, kuria važiuojama iš vienos vietos į kitą
GATVĖ|Miesto kelias tarp namų eilių
MIESTAS|Didelė gyvenvietė su daugybe gatvių
KAIMAS|Nedidelė gyvenvietė, kurioje ūkininkaujama
ŠALIS|Valstybė ar kraštas
DIENA|Laikas nuo ryto iki vakaro
NAKTIS|Tamsus paros metas
RYTAS|Paros metas po aušros
VAKARAS|Paros metas tarp dienos ir nakties
ŽIEMA|Šalčiausias metų laikas
VASARA|Šilčiausias metų laikas
RUDUO|Metų laikas, kai krenta lapai
PAVASARIS|Metų laikas, kai grįžta paukščiai ir tirpsta sniegas
SAVAITĖ|Septynios dienos iš eilės
MĖNUO|Dvyliktoji metų dalis
METAI|Dvylika mėnesių
VALANDA|Šešiasdešimt minučių
MINUTĖ|Šešiasdešimt sekundžių
LAIKRODIS|Prietaisas valandoms ir minutėms rodyti
STALAS|Baldas su plokščiu viršumi ant kojų
KĖDĖ|Baldas vienam žmogui sėdėti, su atlošu
LOVA|Baldas, kuriame miegama
SPINTA|Baldas drabužiams laikyti
LANGAS|Įstiklinta anga sienoje šviesai patekti
DURYS|Varstoma anga įeiti į patalpą
SIENA|Vertikali pastato ar kambario pertvara
STOGAS|Viršutinė pastato dalis, sauganti nuo lietaus
GRINDYS|Patalpos danga, kuria vaikštoma
LUBOS|Viršutinė kambario plokštuma
KAMBARYS|Atskira buto ar namo patalpa
VIRTUVĖ|Patalpa, kurioje gaminamas maistas
VONIA|Didelis indas maudytis
DUONA|Kepinys iš miltų, vandens ir mielių
PIENAS|Baltas karvės duodamas gėrimas
SŪRIS|Kietas maisto produktas, gaminamas iš pieno
SVIESTAS|Riebalai, sumušti iš grietinėlės
MĖSA|Gyvūno raumenys kaip maistas
ŽUVIS|Vandens gyvūnas su žiaunomis ir pelekais
KIAUŠINIS|Paukščio padėtas, lukštu dengtas gemalas
OBUOLYS|Dažniausias Lietuvos sodų vaisius
KRIAUŠĖ|Sodų vaisius, siaurėjantis į viršų
SLYVA|Mėlynas ar geltonas kaulavaisis
VYŠNIA|Mažas raudonas rūgštokas kaulavaisis
BRAŠKĖ|Raudona uoga su sėklytėmis paviršiuje
AVIETĖ|Raudona uoga, auganti ant dygaus krūmo
MĖLYNĖ|Miško uoga, nudažanti liežuvį
BULVĖ|Gumbas, vadinamas antrąja duona
MORKA|Oranžinė šakniavaisė daržovė
SVOGŪNAS|Aštri daržovė, nuo kurios ašaroja akys
AGURKAS|Žalia daržovė, kurią rauginame ar marinuojame
POMIDORAS|Raudona sultinga daržovė, kečupo pagrindas
KOPŪSTAS|Gūžinė daržovė, kurią rauginame
CUKRUS|Saldi kristalinė medžiaga
DRUSKA|Balti kristalai maistui sūdyti
MEDUS|Bičių gaminamas saldus produktas
ARBATA|Gėrimas iš užplikytų lapelių
KAVA|Gėrimas iš skrudintų pupelių
SRIUBA|Skystas patiekalas, valgomas šaukštu
VANDUO|Skystis, kurio formulė H2O
UGNIS|Liepsna ir karštis, kai kas nors dega
ORAS|Dujos, kuriomis kvėpuojame
DEBESIS|Vandens lašelių sankaupa danguje
LIETUS|Iš debesų krentantys vandens lašai
SNIEGAS|Baltas žiemos kritulys
VĖJAS|Oro judėjimas
ŽAIBAS|Elektros iškrova per perkūniją
DANGUS|Mėlynas skliautas virš galvos
ŽEMĖ|Trečioji planeta nuo Saulės
AKMUO|Kietas uolienos gabalas
SMĖLIS|Smulkūs grūdeliai paplūdimyje
MOLIS|Plastiška žemė, iš kurios lipdomi puodai
AUKSAS|Brangus geltonas metalas
SIDABRAS|Brangus baltas metalas
GELEŽIS|Metalas, iš kurio lydomas plienas
KATĖ|Naminis gyvūnas, kuris murkia ir gaudo peles
ŠUO|Žmogaus draugas, kuris loja
ARKLYS|Gyvulys, kuriuo jojama
KARVĖ|Gyvulys, duodantis pieno
KIAULĖ|Gyvulys, kuris kriuksi
AVIS|Gyvulys, duodantis vilnos
OŽKA|Gyvulys su barzdele, kuris mekena
VIŠTA|Naminis paukštis, kuris kudakuoja
GAIDYS|Paukštis, kuris rytais gieda
ANTIS|Vandens paukštis, kuris kvaksi
ŽĄSIS|Naminis paukštis, kuris gagena
VILKAS|Pilkas plėšrūnas, kuris kaukia
LAPĖ|Rudas gudrus miško žvėris
KIŠKIS|Ilgaausis žvėrelis
MEŠKA|Didelis žvėris, žiemą miegantis guolyje
ELNIAS|Žvėris su šakotais ragais
ŠERNAS|Laukinė kiaulė
VOVERĖ|Žvėrelis kuplia uodega, kaupiantis riešutus
EŽYS|Dygliuotas žvėrelis
PELĖ|Mažas graužikas, kurį gaudo katė
VARLĖ|Šokinėjantis balų gyventojas, kuris kurkia
GYVATĖ|Ilgas roplys be kojų
PAUKŠTIS|Gyvūnas su plunksnomis ir sparnais
GANDRAS|Baltas ilgakojis paukštis, Lietuvos nacionalinis paukštis
GEGUTĖ|Paukštis, dedantis kiaušinius į svetimus lizdus
VARNA|Pilkai juodas triukšmingas paukštis
ŽVIRBLIS|Mažas rudas paukštelis, dažnas miestuose
GENYS|Paukštis, kalantis medžių kamienus
PELĖDA|Naktinis paukštis didelėmis akimis
BITĖ|Vabzdys, nešantis medų
SKRUZDĖLĖ|Darbštus vabzdys, gyvenantis didelėje kolonijoje
DRUGELIS|Vabzdys spalvotais sparnais
MUSĖ|Įkyrus zvimbiantis vabzdys
UODAS|Vabzdys, kurio patelė siurbia kraują
VORAS|Aštuonkojis, audžiantis tinklą
RANKA|Kūno dalis nuo peties iki pirštų
KOJA|Kūno dalis, kuria vaikštome
GALVA|Kūno dalis, kurioje yra smegenys
AKIS|Regėjimo organas
AUSIS|Klausos organas
NOSIS|Uoslės organas
BURNA|Anga veide valgyti ir kalbėti
DANTIS|Kietas darinys burnoje maistui kramtyti
LIEŽUVIS|Burnos organas, kuriuo jaučiame skonį
PIRŠTAS|Viena iš penkių plaštakos dalių
ŠIRDIS|Organas, varinėjantis kraują
PLAUKAI|Auga ant galvos, juos kerpame ir šukuojame
KAKLAS|Kūno dalis, jungianti galvą su liemeniu
PETYS|Vieta, kur ranka jungiasi prie liemens
KELIS|Kojos sąnarys tarp šlaunies ir blauzdos
NUGARA|Užpakalinė liemens pusė
PILVAS|Priekinė liemens dalis žemiau krūtinės
MOTINA|Gimdytoja, mama
TĖVAS|Vaikų gimdytojas vyras
BROLIS|Tų pačių tėvų sūnus kitam vaikui
SESUO|Tų pačių tėvų duktė kitam vaikui
SENELIS|Tėvo ar motinos tėvas
MOČIUTĖ|Tėvo ar motinos motina
DĖDĖ|Tėvo ar motinos brolis
TETA|Tėvo ar motinos sesuo
SŪNUS|Tėvų vaikas berniukas
DUKTĖ|Tėvų vaikas mergaitė
VAIKAS|Mažas, dar neužaugęs žmogus
DRAUGAS|Artimas, patikimas bičiulis
MOKYKLA|Vieta, kur vaikai sėdi klasėse ir gauna pažymius
KLASĖ|Mokinių grupė arba patalpa pamokoms
PAMOKA|45 minučių užsiėmimas, kurį pradeda skambutis
SĄSIUVINIS|Susegtų lapų knygelė rašyti
PIEŠTUKAS|Medinis rašiklis su grafito šerdimi
KREIDA|Balta lazdelė rašyti ant lentos
LENTA|Plona plati pjauta medienos plokštė
KUPRINĖ|Krepšys, nešiojamas ant nugaros
GYDYTOJAS|Medikas, kuris nustato ligą ir skiria vaistus
VIRĖJAS|Žmogus, gaminantis maistą restorane
ŪKININKAS|Žmogus, dirbantis žemę ir auginantis gyvulius
AUTOBUSAS|Didelė keleivinė transporto priemonė, važiuojanti maršrutu
TRAUKINYS|Bėgiais važiuojančių vagonų sąstatas
LĖKTUVAS|Skraidanti transporto priemonė su sparnais
LAIVAS|Plaukiojanti transporto priemonė
DVIRATIS|Su pedalais minama transporto priemonė
MAŠINA|Automobilis arba mechanizmas
RATAS|Apvali besisukanti detalė
TILTAS|Statinys per upę ar griovą
PARDUOTUVĖ|Vieta, kur perkamos prekės
TURGUS|Vieta lauke, kur ūkininkai prekiauja gėrybėmis
LIGONINĖ|Įstaiga, kurioje gydomi sergantieji
BAŽNYČIA|Krikščionių maldos namai
PILIS|Įtvirtintas valdovo būstas su bokštais
BOKŠTAS|Aukštas siauras statinys
SODAS|Vaismedžių plotas prie namų
DARŽAS|Žemės plotas su lysvėmis prie namų
GĖLĖ|Augalas su gražiais žiedais
ROŽĖ|Kvapni gėlė su dygliais
TULPĖ|Pavasarinė gėlė, išauganti iš svogūnėlio
RAMUNĖ|Lauko gėlė baltais žiedlapiais ir geltonu viduriu
RŪTA|Visžalis augalas, Lietuvos nacionalinė gėlė
ĄŽUOLAS|Galingas medis, auginantis giles
BERŽAS|Medis baltu kamienu
EGLĖ|Spygliuotis, puošiamas per Kalėdas
PUŠIS|Spygliuotis ilgais spygliais, augantis smėlynuose
KLEVAS|Medis plačiais karpytais lapais
LIEPA|Medis, kurio žiedai tinka arbatai; vasaros mėnuo
LAPAS|Žalia augalo dalis; popieriaus lakštas
ŠAKA|Nuo kamieno atsišakojusi medžio dalis
ŠAKNIS|Požeminė augalo dalis
GRYBAS|Miške renkamas baravykas ar voveraitė
RIEŠUTAS|Kietas kevalas su valgomu branduoliu
UOGA|Mažas sultingas vaisius, pvz., avietė
DOVANA|Tai, kas įteikiama per gimtadienį
ŠVENTĖ|Iškilminga diena, pvz., Kalėdos
KALĖDOS|Gruodžio 25-osios šventė
VELYKOS|Pavasario šventė su margučiais
MARGUTIS|Dažytas Velykų kiaušinis
DAINA|Kūrinys su žodžiais ir melodija
MUZIKA|Garsų menas
ŠOKIS|Ritmingi judesiai pagal muziką
ŽAIDIMAS|Pramoga su taisyklėmis
KAMUOLYS|Apvalus daiktas, kurį spardome ar metame
KREPŠINIS|Komandinis sportas, kuriame kamuolys metamas į lanką
FUTBOLAS|Žaidimas, kuriame kamuolys spardomas į vartus
PLAUKIMAS|Sporto šaka baseine
DRABUŽIS|Tai, ką vilkime ant kūno
MARŠKINIAI|Drabužis su apykakle ir sagomis
KELNĖS|Drabužis su dviem klešnėmis
SUKNELĖ|Moteriškas vientisas drabužis
PALTAS|Šiltas viršutinis drabužis
KEPURĖ|Galvos apdangalas
BATAI|Avalynė, avima lauke
PIRŠTINĖ|Rankos apdangalas žiemą
KOJINĖ|Megztas pėdos apdangalas
ŠALIKAS|Ilga juosta, apvyniojama aplink kaklą
SAGA|Smulkus daiktelis drabužiui susegti
KIŠENĖ|Drabužio dalis smulkiems daiktams
LĖKŠTĖ|Plokščias indas, iš kurio valgoma
PUODELIS|Nedidelis indas su ąsele
ŠAUKŠTAS|Valgymo įrankis sriubai
ŠAKUTĖ|Valgymo įrankis su dantukais
PEILIS|Pjaustymo įrankis su ašmenimis
PUODAS|Indas virti
KEPTUVĖ|Plokščias indas blynams ir kiaušinienei
ŠALDYTUVAS|Buitinis prietaisas maistui laikyti vėsoje
TELEFONAS|Prietaisas pokalbiams per atstumą
KOMPIUTERIS|Elektroninė skaičiavimo mašina
LEMPA|Elektrinis šviestuvas
ŽVAKĖ|Vaškinis šviestuvas su dagčiu
RAKTAS|Metalinis daiktelis, įkišamas į spyną
SPYNA|Kabinamas užraktas
VEIDRODIS|Stiklas, kuriame matome savo atvaizdą
ŠUKOS|Įrankis su dantukais plaukams tvarkyti
MUILAS|Plovimo priemonė rankoms
PINIGAI|Tai, kuo mokama už prekes
KAINA|Kiek reikia sumokėti už prekę
LAIŠKAS|Rašytinis pranešimas, siunčiamas paštu
PAŠTAS|Įstaiga, pristatanti siuntinius
VARDAS|Kaip žmogus vadinamas, pvz., Jonas
ŽODIS|Kalbos vienetas iš raidžių
RAIDĖ|Abėcėlės ženklas
KALBA|Bendravimo žodžiais sistema, pvz., lietuvių
SKAIČIUS|Matematinis dydis, pvz., penki
SPALVA|Raudona, žalia ar mėlyna
GARSAS|Tai, ką girdime
ŠVIESA|Priešingybė tamsai
ŠILUMA|Karštis, kurį skleidžia krosnis
ŠALTIS|Žema temperatūra žiemą
LEDAS|Sušalęs vanduo
GARAI|Virš verdančio puodo kylantys debesėliai
DŪMAI|Kyla iš kamino, kai kūrenama
LAUŽAS|Lauke kūrenama ugnis
KROSNIS|Įrenginys, kuriame kūrenama ugnis šildymui
MALKOS|Kapotos medienos pliauskos kūrenimui
KIRVIS|Įrankis medžiui skaldyti
PJŪKLAS|Dantytas įrankis lentoms perpjauti
PLAKTUKAS|Įrankis vinims įkalti
VINIS|Metalinis smaigas, kalamas į lentą
VIRVĖ|Susukta stora gija kam nors surišti
MAIŠAS|Didelis krepšys iš audinio ar popieriaus
DĖŽĖ|Stačiakampė talpa daiktams
KREPŠYS|Rankinė talpa daiktams nešti
LAGAMINAS|Kelionės krepšys su rankena ir ratukais
KELIONĖ|Važiavimas ar ėjimas į tolimą vietą
ATOSTOGOS|Laisvas nuo darbo poilsio laikas
SAPNAS|Vaizdai, kuriuos matome miegodami
MIEGAS|Poilsio būsena užsimerkus naktį
JUOKAS|Garsas, kai kas nors labai linksma
AŠARA|Sūrus lašas iš akies
LAIMĖ|Didelis džiaugsmas, sėkmė
MEILĖ|Stiprus prieraišumo jausmas
BAIMĖ|Jausmas, kai gresia pavojus
PYKTIS|Įniršio jausmas
DRĄSA|Gebėjimas nebijoti pavojaus
TIESA|Tai, kas iš tikrųjų yra; priešingybė melui
MELAS|Sąmoningai pasakyta netiesa
TAIKA|Gyvenimas be karo
KARAS|Ginkluota kova tarp valstybių
KARALIUS|Monarchas, karūnuotas šalies valdovas
PASAKA|Stebuklinga istorija vaikams
DAILĖ|Tapybos, piešimo ir skulptūros menas
PAVEIKSLAS|Nutapytas kūrinys
TEATRAS|Vieta, kur vaidinami spektakliai
KINAS|Filmų rodymo salė
FILMAS|Kino kūrinys
ŽAISLAS|Lėlė, mašinėlė ar meškiukas vaikui
LĖLĖ|Žaislas, vaizduojantis žmogų
ŽEMĖLAPIS|Vietovės brėžinys su miestais ir keliais
KOMPASAS|Prietaisas su rodykle, rodančia šiaurę
SALA|Iš visų pusių vandens apsuptas sausumos plotas
KRANTAS|Sausumos pakraštys prie vandens
BANGA|Vandens kilimas jūroje, kurį sukelia vėjas
UOSTAS|Vieta, kur švartuojasi laivai
PAPLŪDIMYS|Smėlėtas pakrantės ruožas maudytis ir degintis
KOPA|Smėlio kalva pajūryje
PELKĖ|Šlapia, klampi vieta su samanomis
SAMANOS|Žalias minkštas kilimėlis ant akmenų ir medžių
ŽOLĖ|Žali augalai, kuriuos ėda karvės
ŠIENAS|Išdžiovinta nupjauta žolė
GRŪDAS|Javų sėkla, iš kurios malami miltai
MILTAI|Sumalti grūdai
BLYNAS|Plonas keptas tešlos paplotėlis
CEPELINAS|Didelis bulvių kukulis su mėsos įdaru
KOŠĖ|Patiekalas iš virtų kruopų
SALOTOS|Patiekalas iš smulkintų daržovių
TORTAS|Gimtadienio pyragas su kremu
SAUSAINIS|Mažas traškus saldus kepinys
SALDAINIS|Šokoladinis ar karamelinis skanėstas popierėlyje
ŠOKOLADAS|Saldumynas iš kakavos
LEDAI|Šaldytas saldus desertas
SULTYS|Spaustas vaisių gėrimas
ŽMOGUS|Protinga būtybė, Homo sapiens
MERGAITĖ|Vaikas, kuris užaugęs taps moterimi
BERNIUKAS|Vaikas, kuris užaugęs taps vyru
VYRAS|Sutuoktinis, žmonos antroji pusė
ŽMONA|Sutuoktinė
VESTUVĖS|Santuokos šventė
GIMTADIENIS|Šventė su tortu ir žvakutėmis kartą per metus
KAIMYNAS|Žmogus, gyvenantis šalia
SVEČIAS|Žmogus, atėjęs aplankyti
DARBAS|Veikla, už kurią mokamas atlyginimas
POILSIS|Laikas, kai nedirbama ir atsigaunama
LIGA|Sveikatos sutrikimas
VAISTAI|Medikamentai, kuriuos skiria gydytojas
SVEIKATA|Gera kūno ir proto būsena
SPORTAS|Fizinė veikla ir varžybos
KOMANDA|Kartu žaidžiantys žaidėjai
VARTAI|Įėjimas į kiemą; futbolo taikinys
TAŠKAS|Mažas ženklas sakinio gale
KLAUSIMAS|Sakinys, į kurį laukiama atsakymo
ATSAKYMAS|Tai, kas pasakoma į klausimą
ISTORIJA|Mokslas apie praeitį
LAIKAS|Matuojamas valandomis ir minutėmis
VIETA|Erdvės dalis, kurioje kas nors yra
VIRŠUS|Aukščiausia dalis, priešingybė apačiai
APAČIA|Žemiausia dalis
ŠIAURĖ|Pasaulio šalis, kurią rodo kompaso rodyklė
PIETŪS|Pasaulio šalis, priešinga šiaurei; dienos valgis
PASAULIS|Visa Žemė su visomis šalimis
VALSTYBĖ|Šalis su savo vyriausybe ir sienomis
SOSTINĖ|Pagrindinis šalies miestas
VĖLIAVA|Valstybės simbolis – audeklas ant koto
HIMNAS|Iškilminga valstybės giesmė
HERBAS|Valstybės ar miesto skiriamasis ženklas
KNYGYNAS|Parduotuvė, kurioje perkami romanai ir vadovėliai
BIBLIOTEKA|Vieta, kur skolinamasi knygų
MUZIEJUS|Įstaiga, kurioje saugomi ir rodomi eksponatai
STOTIS|Vieta, kur įlipama į traukinį
AIKŠTĖ|Atvira vieta mieste tarp pastatų
PARKAS|Želdiniais apsodinta poilsio vieta mieste
SUOLAS|Ilga sėdynė keliems žmonėms
TVORA|Užtvara aplink kiemą
KIEMAS|Aptverta vieta prie namo
ŠULINYS|Gili duobė vandeniui semti
KAMINAS|Vamzdis dūmams išeiti per stogą
LAIPTAI|Pakopos, kuriomis lipama aukštyn
LIFTAS|Keltuvas tarp aukštų
BALKONAS|Atvira aikštelė namo sienoje virš žemės
ROGĖS|Žiemos transportas, slystantis sniegu
SLIDĖS|Ilgos siauros lentelės čiuožti sniegu
PAČIŪŽOS|Batai su ašmenimis čiuožti ledu
AUDRA|Smarkus vėjas su lietumi ar sniegu
RŪKAS|Tirštas garų debesis prie žemės
RASA|Ryto lašeliai ant žolės
VAIVORYKŠTĖ|Spalvotas lankas danguje po lietaus
RAUDONAS|Kraujo spalvos
ŽALIAS|Žolės spalvos
MĖLYNAS|Giedro dangaus spalvos
GELTONAS|Citrinos spalvos
JUODAS|Anglies spalvos
BALTAS|Sniego spalvos
RUDAS|Šokolado spalvos
PILKAS|Pelenų spalvos
ORANŽINIS|Apelsino spalvos
DIDELIS|Priešingybė mažam
MAŽAS|Priešingybė dideliam
AUKŠTAS|Priešingybė žemam
ŽEMAS|Priešingybė aukštam
ILGAS|Priešingybė trumpam
TRUMPAS|Priešingybė ilgam
SENAS|Priešingybė naujam
NAUJAS|Priešingybė senam
GERAS|Priešingybė blogam
BLOGAS|Priešingybė geram
GRAŽUS|Malonus akiai, dailus
LINKSMAS|Kupinas džiaugsmo, smagus
LIŪDNAS|Nusiminęs, priešingybė linksmam
GREITAS|Sparčiai judantis
LĖTAS|Priešingybė greitam
KARŠTAS|Labai šiltas
ŠALTAS|Priešingybė karštam
SUNKUS|Daug sveriantis; nelengvas
LENGVAS|Mažai sveriantis; nesunkus
STIPRUS|Turintis daug jėgos
SILPNAS|Neturintis jėgos
PROTINGAS|Gudrus, išmintingas
ALKANAS|Norintis valgyti
SOTUS|Pavalgęs iki valios
TUŠČIAS|Nieko neturintis viduje
PILNAS|Pripildytas iki kraštų
SAUSAS|Priešingybė šlapiam
ŠLAPIAS|Permirkęs vandeniu
SALDUS|Cukraus skonio
RŪGŠTUS|Citrinos skonio
SŪRUS|Toks kaip jūros vanduo
TAMSUS|Be šviesos
ŠVARUS|Be purvo
TYLUS|Nekeliantis triukšmo
BĖGTI|Greitai judėti kojomis
EITI|Judėti pėsčiomis
SKRISTI|Judėti oru
PLAUKTI|Judėti vandeniu
VALGYTI|Maitintis
GERTI|Ryti skystį
MIEGOTI|Ilsėtis užsimerkus naktį
SKAITYTI|Suprasti parašytą tekstą
RAŠYTI|Vedžioti raides ant popieriaus
DAINUOTI|Balsu atlikti melodiją
PIEŠTI|Vaizduoti linijomis ant popieriaus
MOKYTIS|Įgyti žinių
DIRBTI|Triūsti, plušėti
KALBĖTI|Sakyti žodžius
MATYTI|Suvokti akimis
JUOKTIS|Kvatoti
VERKTI|Lieti ašaras
KEPTI|Gaminti orkaitėje
PIRKTI|Įsigyti už pinigus
PARDUOTI|Atiduoti už pinigus
GALVOTI|Mąstyti
SVAJOTI|Mintyse kurti trokštamus vaizdus
#m
VĖŽYS|Gyvūnas su žnyplėmis, kuris neva eina atbulas
KRABAS|Jūrų vėžiagyvis, vaikštantis šonu
DELFINAS|Protingas jūrų žinduolis
BANGINIS|Didžiausias jūrų žinduolis
RYKLYS|Plėšri jūrų žuvis aštriais dantimis
LYDEKA|Plėšri gėlavandenė žuvis ilgu snukiu
KARPIS|Kūdrose auginama žuvis, dažna Kūčių stale
SILKĖ|Sūdyta jūrų žuvis, patiekiama per Kūčias
EŠERYS|Dryžuota plėšri ežerų žuvis
UNGURYS|Gyvatę primenanti žuvis
LAŠIŠA|Rausvamėsė žuvis, plaukianti neršti į upes
ŠAMAS|Didžiausia Europos gėlavandenė žuvis su ūsais
STRUTIS|Didžiausias nelakus paukštis
PINGVINAS|Neskraidantis juodai baltas pietų jūrų paukštis
PAPŪGA|Spalvingas paukštis, galintis kartoti žodžius
GULBĖ|Baltas grakštus paukštis ilgu kaklu
GERVĖ|Ilgakojis paukštis, rudenį skrendantis pleištu
GARNYS|Pilkas ilgakojis paukštis, žvejojantis seklumoje
ERELIS|Galingų sparnų plėšrus paukštis, dažnas herbuose
VANAGAS|Plėšrus paukštis, gaudantis smulkius paukščius
KREGŽDĖ|Paukštis šakota uodega, lizdą lipdo po stogu
LAKŠTINGALA|Paukštis, garsėjantis gražiu giedojimu
VIEVERSYS|Pavasarį aukštai giedantis laukų paukštis
VARNĖNAS|Juodas blizgus paukštis, gyvenantis inkiluose
ZYLĖ|Geltonkrūtis paukštelis, žiemą lesantis lašinius
SNIEGENA|Raudonkrūtis žiemos paukštelis
BALANDIS|Miesto aikščių paukštis; ketvirtas mėnuo
LŪŠIS|Laukinė katė su kuokšteliais ant ausų
BEBRAS|Graužikas, statantis užtvankas
ŠEŠKAS|Smulkus plėšrūnas, skleidžiantis nemalonų kvapą
KIAUNĖ|Smulkus plėšrūnas vertingu kailiu, laipiojantis medžiais
BARSUKAS|Urvinis žvėris dryžuotu snukiu
KURMIS|Žvėrelis, kasantis urvus ir supilantis kauburius
ŽIURKĖ|Didelis graužikas ilga plika uodega
STIRNA|Grakštus miško žvėris, mažesnis už elnią
BRIEDIS|Didžiausias Lietuvos miškų žvėris kastuvo formos ragais
STUMBRAS|Didžiulis miško jautis, Europos bizonas
LIŪTAS|Žvėrių karalius
TIGRAS|Dryžuota didžioji katė
DRAMBLYS|Milžinas su straubliu
ŽIRAFA|Ilgiausio kaklo gyvūnas
BEŽDŽIONĖ|Primatas, mėgstantis bananus
ZEBRAS|Dryžuotas Afrikos arklinis gyvūnas
KENGŪRA|Australijos gyvūnas su sterble
KROKODILAS|Didelis upių roplys aštriais dantimis
VĖŽLYS|Lėtas roplys su šarvu
DRIEŽAS|Mažas roplys, galintis numesti uodegą
ŽALTYS|Nenuodinga gyvatė su geltonomis dėmėmis pakaušyje
ANGIS|Vienintelė nuodinga Lietuvos gyvatė
ŽIOGAS|Žalias šokinėjantis vabzdys, čirpiantis žolėje
LAUMŽIRGIS|Vabzdys permatomais sparnais, skraidantis prie vandens
BORUŽĖ|Raudonas vabalėlis su juodais taškeliais
VABALAS|Šešiakojis su kietais antsparniais
KAMANĖ|Didelė gauruota bitė
ŠIRŠĖ|Geltonai juodas geliantis vabzdys
SLIEKAS|Kirmėlė, purenanti dirvą
SRAIGĖ|Lėtas moliuskas su kiautu ant nugaros
DOBILAS|Pievos augalas trilapiais lapais, mėgstamas bičių
RUGIAGĖLĖ|Mėlyna javų lauko gėlė
AGUONA|Raudona gėlė su smulkiomis juodomis sėklomis
SAULĖGRĄŽA|Aukštas augalas, kurio sėklas gliaudome
PIENĖ|Geltona pievų gėlė, virstanti pūkų kamuoliuku
ŽIBUOKLĖ|Mėlyna ankstyvo pavasario miško gėlė
LELIJA|Gėlė dideliais kvapniais piltuvėliais
NENDRĖ|Aukštas augalas, augantis pakrantėse
DILGĖLĖ|Augalas, kurio lapai nudegina odą
GLUOSNIS|Medis lanksčiomis šakomis prie vandens
UOSIS|Kietos medienos medis sparnuotomis sėklomis
ALKSNIS|Drėgnų vietų medis rausvėjančia mediena
DREBULĖ|Medis, kurio lapai virpa nuo menkiausio vėjelio
KAŠTONAS|Medis blizgiais rudais vaisiais dygliuotame gaubte
LAZDYNAS|Krūmas, ant kurio auga riešutai
KADAGYS|Visžalis spygliuotas krūmas mėlynomis uogomis
VYNUOGĖ|Kekėmis auganti uoga, iš kurios daromos razinos
CITRINA|Labai rūgštus geltonas vaisius
APELSINAS|Oranžinis citrusinis vaisius
BANANAS|Geltonas lenktas atogrąžų vaisius
ANANASAS|Atogrąžų vaisius su žaliu kuokštu viršuje
ARBŪZAS|Didelis žalias vaisius raudonu vidumi
MELIONAS|Saldus geltonas moliūginis vaisius
MOLIŪGAS|Didelė oranžinė daržovė, išskaptuojama per Heloviną
ČESNAKAS|Aštrus prieskonis skiltelėmis
RIDIKĖLIS|Mažas raudonas aitrus šakniavaisis
BUROKĖLIS|Raudonas šakniavaisis šaltibarščiams
ŽIRNIS|Žalias rutuliukas ankštyje
PUPA|Stambi ankštinė sėkla
KUKURŪZAS|Augalas su geltonomis burbuolėmis
KVIEČIAI|Javai, iš kurių miltų kepama balta duona
RUGIAI|Javai, iš kurių kepama juoda duona
AVIŽOS|Javai, iš kurių daromi dribsniai košei
MIEŽIAI|Javai, iš kurių daromas salyklas ir kruopos
GRIKIAI|Kruopos, iš kurių verdama ruda košė
LINAI|Augalas mėlynais žiedais, iš kurio audžiama drobė
APYNYS|Vijoklis, kurio spurgai dedami į alų
ŽIRKLĖS|Įrankis popieriui karpyti
ADATA|Plonas smailus įrankis siūti
SIŪLAS|Plona gija adatai
SKĖTIS|Apsauga nuo lietaus
AKINIAI|Lęšiai ant nosies geriau matyti
KALENDORIUS|Dienų ir mėnesių lentelė metams
VOKAS|Popierinis įdėklas laiškui; akies dangtelis
ANTSPAUDAS|Įstaigos ženklas, dedamas dokumente
ŠLUOTA|Įrankis grindims nuvalyti nuo šiukšlių
KIBIRAS|Indas vandeniui nešti su lanku
ĄSOTIS|Indas su snapeliu ir ąsa
DUBUO|Gilus indas sriubai ar salotoms
STIKLINĖ|Indas gerti be ąselės
BUTELIS|Indas su siauru kaklu skysčiams
KAMŠTIS|Daiktas buteliui užkimšti
DANGTIS|Puodo viršus, kurį nukeliame
KILIMAS|Austinis grindų užtiesalas
UŽUOLAIDA|Audinys, kabinamas prie lango
PAGALVĖ|Minkštas maišelis su plunksnomis lovoje
ANTKLODĖ|Šiltas patalas, kuriuo užsidengiama miegant
KRĖSLAS|Minkšta sėdynė su ranktūriais
SOFA|Minkštas baldas keliems sėdėti
LENTYNA|Plokštė ant sienos knygoms dėti
STALČIUS|Ištraukiama baldo dėžė
KOMODA|Žemas baldas su stalčiais
ŽVEJYS|Žmogus, gaudantis žuvis
MEDŽIOTOJAS|Žmogus, sekiojantis žvėris su šautuvu
KALVIS|Amatininkas, dirbantis su priekalu ir kūju
DAILIDĖ|Amatininkas, statantis iš medžio
STALIUS|Amatininkas, gaminantis medinius baldus
SIUVĖJAS|Drabužius pagal užsakymą gaminantis amatininkas
KIRPĖJAS|Plaukų stilistas
PARDAVĖJAS|Prekiautojas, aptarnaujantis pirkėjus
RAŠYTOJAS|Knygų autorius
DAILININKAS|Menininkas, tapantis paveikslus
AKTORIUS|Teatro ar kino vaidintojas
MUZIKANTAS|Grojantis instrumentu žmogus
DAINININKAS|Vokalistas
ŠOKĖJAS|Atlikėjas, judantis pagal muziką scenoje
LAKŪNAS|Lėktuvo pilotas
JŪREIVIS|Laivo įgulos narys
KAPITONAS|Laivo vadas
INŽINIERIUS|Technikos specialistas, projektuojantis įrenginius
ARCHITEKTAS|Pastatų projektuotojas
VETERINARAS|Gyvūnų gydytojas
SLAUGYTOJA|Medikė, prižiūrinti ligonius
TEISĖJAS|Pareigūnas, skelbiantis nuosprendį
ADVOKATAS|Teisininkas, ginantis kaltinamąjį
PAŠTININKAS|Laiškų nešiotojas
PIEMUO|Gyvulių ganytojas
ASTRONAUTAS|Kosmonautas, skrendantis į kosmosą
IŠMINTIS|Gilus supratimas ir patirtis
KANTRYBĖ|Gebėjimas ramiai laukti
GARBĖ|Orumas ir gera reputacija
LAISVĖ|Galimybė rinktis ir veikti savo valia
SĄŽINĖ|Vidinis balsas, sakantis, kas gera ir kas bloga
VILTIS|Lūkestis, kad bus gerai
SVAJONĖ|Didelis troškimas, apie kurį galvojame
PASLAPTIS|Tai, ko niekam neatskleidžiama
MĮSLĖ|Klausimas, kurį reikia įminti
GALVOSŪKIS|Užduotis, kurią reikia išspręsti mąstant
PATARLĖ|Trumpas liaudies posakis su pamokymu
EILĖRAŠTIS|Ritmingas kūrinys su rimais
ROMANAS|Didelės apimties prozos kūrinys
LAIKRAŠTIS|Spausdintas naujienų leidinys
ŽURNALAS|Iliustruotas periodinis leidinys
ŽINIOS|Naujienų laida per televiziją
NAUJIENA|Kas tik ką sužinota
RINKIMAI|Balsavimas, kuriuo išrenkama valdžia
SEIMAS|Lietuvos parlamentas
PREZIDENTAS|Respublikos vadovas
ĮSTATYMAS|Seimo priimtas teisės aktas
MOKESTIS|Privaloma įmoka valstybei
ATLYGINIMAS|Mokestis už darbą
PINIGINĖ|Dėklas banknotams ir kortelėms
BANKAS|Įstaiga, sauganti indėlius ir išduodanti paskolas
EURAS|Lietuvos valiuta nuo 2015 metų
LITAS|Lietuvos valiuta iki 2015 metų
CENTAS|Šimtoji euro dalis
NEMUNAS|Ilgiausia Lietuvos upė
NERIS|Upė, tekanti per Vilnių
KAUNAS|Antras pagal dydį Lietuvos miestas
VILNIUS|Lietuvos sostinė
KLAIPĖDA|Vienintelis Lietuvos jūrų uostamiestis
ŠIAULIAI|Saulės miestas, ketvirtas pagal dydį Lietuvoje
PANEVĖŽYS|Penktas pagal dydį Lietuvos miestas
TRAKAI|Miestas su pilimi ežero saloje
PALANGA|Populiariausias Lietuvos pajūrio kurortas
NERINGA|Savivaldybė su Nidos ir Juodkrantės gyvenvietėmis
BALTIJA|Jūra prie Lietuvos krantų
EUROPA|Žemynas, kuriame yra Lietuva
AZIJA|Didžiausias žemynas
AFRIKA|Žemynas su Sacharos dykuma
AUSTRALIJA|Žemynas, kuriame gyvena kengūros
ANTARKTIDA|Ledinis pietų žemynas
LATVIJA|Šiaurinė Lietuvos kaimynė
LENKIJA|Pietvakarinė Lietuvos kaimynė
ESTIJA|Šiauriausia Baltijos valstybė
VOKIETIJA|Šalis, kurios sostinė Berlynas
PRANCŪZIJA|Šalis su Eifelio bokštu
ITALIJA|Šalis, kurios kontūras primena batą
ISPANIJA|Šalis, kurios sostinė Madridas
ANGLIJA|Šalis, kurios sostinė Londonas
GRAIKIJA|Olimpinių žaidynių gimtinė
ŠVEDIJA|Skandinavijos šalis, kurios sostinė Stokholmas
NORVEGIJA|Fjordų šalis
SUOMIJA|Tūkstančio ežerų šalis
EGIPTAS|Piramidžių šalis prie Nilo
KINIJA|Šalis su Didžiąja siena
JAPONIJA|Tekančios saulės šalis
INDIJA|Šalis prie Gango upės
DYKUMA|Sausas, beveik be lietaus kraštas
ŽEMYNAS|Didelė sausumos dalis, pvz., Europa
UGNIKALNIS|Išsiveržiantis kūgis, pvz., Vezuvijus
KRIOKLYS|Vanduo, krentantis nuo uolos
SLĖNIS|Žemuma tarp kalnų
UOLA|Didelis stačias akmens luitas
OLA|Urvas uoloje
LEDYNAS|Lėtai slenkanti sušalusio vandens masė kalnuose
PUSIASALIS|Į jūrą įsikišusi sausumos dalis, pvz., Krymas
ĮLANKA|Į sausumą įsiterpusi jūros dalis
SĄSIAURIS|Vandens juosta, jungianti dvi jūras
MARIOS|Nuo jūros nerija atskirta lagūna
NERIJA|Siauras smėlio ruožas tarp jūros ir marių
HORIZONTAS|Linija, kur dangus susieina su žeme
PLANETA|Dangaus kūnas, skriejantis aplink žvaigždę
KOMETA|Dangaus kūnas su švytinčia uodega
KOSMOSAS|Visata už Žemės atmosferos
RAKETA|Skrydžių į kosmosą aparatas
MARSAS|Raudonoji planeta
VENERA|Ryškiausia planeta, Vakarinė žvaigždė
JUPITERIS|Didžiausia Saulės sistemos planeta
SATURNAS|Planeta su ryškiais žiedais
MERKURIJUS|Arčiausiai Saulės esanti planeta
NEPTŪNAS|Tolimiausia Saulės sistemos planeta
SMEGENYS|Organas galvoje, kuriuo mąstome
PLAUČIAI|Kvėpavimo organai
KEPENYS|Didžiausia vidaus liauka, valanti kraują
SKRANDIS|Organas, kuriame virškinamas maistas
INKSTAS|Organas, gaminantis šlapimą
KAULAS|Kieta skeleto dalis
RAUMUO|Kūno audinys, kuris susitraukia ir judina
ODA|Kūną dengiantis organas
KRAUJAS|Raudonas skystis, tekantis venomis
BLAKSTIENA|Plaukelis ant voko krašto
ANTAKIS|Plaukų lankas virš vokų
SKRUOSTAS|Veido dalis po akimi
SMAKRAS|Apatinė veido dalis po lūpomis
LŪPA|Burnos kraštas
KAKTA|Veido dalis virš antakių
DELNAS|Vidinė plaštakos pusė
NAGAS|Kietas pirštų galiukų dangalas
ALKŪNĖ|Rankos sąnarys tarp žasto ir dilbio
KULNAS|Užpakalinė pėdos dalis
PĖDA|Apatinė kojos dalis, ant kurios stovime
ŠLAUNIS|Kojos dalis nuo klubo iki kelio
STUBURAS|Slankstelių grandinė nugaroje
GERKLĖ|Kaklo vidus, kuriuo ryjama
GITARA|Styginis instrumentas su šešiomis stygomis
SMUIKAS|Styginis instrumentas, grojamas stryku
BŪGNAS|Mušamasis instrumentas
PIANINAS|Klavišinis instrumentas namams
AKORDEONAS|Instrumentas su dumplėmis ir klavišais
KANKLĖS|Lietuvių liaudies styginis instrumentas
DŪDA|Pučiamasis instrumentas; vamzdis
TRIMITAS|Žalvarinis pučiamasis instrumentas
VARGONAI|Bažnyčios instrumentas su vamzdžiais
ORKESTRAS|Didelis muzikantų kolektyvas
CHORAS|Kartu dainuojančių žmonių kolektyvas
NATA|Muzikinis ženklas garsui žymėti
MELODIJA|Garsų seka, kurią galima niūniuoti
RITMAS|Pasikartojantis taktas muzikoje
TEPTUKAS|Dailininko įrankis su šerelių kuokštu
MOLBERTAS|Dailininko stovas drobei
DROBĖ|Audinys, ant kurio tapoma
SKULPTŪRA|Iškaltas ar nulietas meno kūrinys
STATULA|Skulptūra, vaizduojanti stovinčią figūrą
SPEKTAKLIS|Teatro vaidinimas
SCENA|Pakyla, ant kurios vaidina aktoriai
KONCERTAS|Muzikos atlikimas prieš publiką
TENISAS|Sportas su raketėmis ir tinkleliu
BOKSAS|Kovos sportas su pirštinėmis
IMTYNĖS|Kovos sportas be smūgių
ŠACHMATAI|Stalo žaidimas su karaliumi ir valdove
ŠAŠKĖS|Stalo žaidimas, kuriame kertama peršokant
TAURĖ|Prizas – didelis indas nugalėtojui
MEDALIS|Apdovanojimas už vietą varžybose
REKORDAS|Geriausias kada nors pasiektas rezultatas
TRENERIS|Sportininkų mokytojas
VARŽYBOS|Sportinės rungtynės dėl pergalės
BĖGIMAS|Lengvosios atletikos rungtis
ŠUOLIS|Atsispyrimas ir skrydis ore
ČIUOŽYKLA|Ledo aikštė su pačiūžomis
BASEINAS|Pastatas plaukioti
STADIONAS|Sporto arena su bėgimo takais ir tribūnomis
TINKLAS|Pinti mazgai žuvims gaudyti
TRAMVAJUS|Bėgiais miesto gatvėmis važiuojantis elektrinis vagonas
TROLEIBUSAS|Elektra varomas autobusas su ūsais
SUNKVEŽIMIS|Krovininis automobilis
TRAKTORIUS|Ūkininko mašina žemei arti
MOTOCIKLAS|Dviratė transporto priemonė su varikliu
VALTIS|Nedidelis irklinis laivelis
JACHTA|Burinis pramoginis laivas
BURĖ|Audeklas, gaudantis vėją laivui varyti
INKARAS|Sunkus kablys laivui sulaikyti
IRKLAS|Lazda su mentele valčiai varyti
VAGONAS|Traukinio dalis keleiviams ar kroviniams
BĖGIAI|Plieninės juostos traukiniui važiuoti
SANKRYŽA|Vieta, kur susikerta keliai
ŠVIESOFORAS|Trispalvis eismo reguliatorius
VAIRAS|Rankena kryptiai keisti
VARIKLIS|Mašinos širdis, verčianti degalus judėjimu
BENZINAS|Degalai automobiliams
KELEIVIS|Važiuojantis transportu, bet ne vairuojantis žmogus
BILIETAS|Leidimas važiuoti ar įeiti į koncertą
BARŠČIAI|Burokėlių sriuba
KUGELIS|Tarkuotų bulvių apkepas
VĖDARAI|Žarnos, įdarytos bulvių tarkiais
ŠAKOTIS|Iškilmingas pyragas, keptas ant besisukančio iešmo
KIBINAS|Karaimų pyragėlis su įdaru, Trakų patiekalas
DEŠRA|Mėsos gaminys žarnoje
KUMPIS|Rūkyta kiaulės šlaunis
LAŠINIAI|Sūdyti kiaulės riebalai
VARŠKĖ|Sutrauktas raugintas pienas sūreliams
GRIETINĖ|Rūgštus tirštas pieno produktas
KEFYRAS|Raugintas pieno gėrimas
GIRA|Gaivinantis duonos gėrimas
ACTAS|Rūgštus skystis marinavimui
PIPIRAI|Aštrus prieskonis juodais žirneliais
KRIENAI|Aštrus prieskonis prie šaltienos
KRUOPOS|Lukštenti grūdai košei
MAKARONAI|Itališki miltų gaminiai, pvz., spagečiai
PICA|Itališkas paplotis su sūriu ir pomidorais
UOGIENĖ|Saldi tepama masė iš virtų vaisių
PYRAGAS|Saldus kepinys iš tešlos
BANDELĖ|Mažas apvalus kepinys
SUMUŠTINIS|Duonos riekė su sūriu ar dešra
OMLETAS|Kiaušinių plakinys, keptas keptuvėje
KOTLETAS|Keptas maltos mėsos paplotėlis
TEŠLA|Minkoma miltų ir vandens masė
MIELĖS|Grybeliai, nuo kurių kyla tešla
AUŠRA|Rytinis dangaus švytėjimas prieš saulėtekį
PRIEBLANDA|Pusiau tamsus metas vakare
VIESULAS|Sūkurinis vėjas
KRUŠA|Ledo kruopelių kritulys
LIŪTIS|Trumpas smarkus lietus
PŪGA|Sniego audra su vėju
ATLYDYS|Šiltas oras žiemą, kai tirpsta sniegas
SPEIGAS|Labai didelis šaltis
#r
ARUODAS|Grūdų laikymo dėžė klėtyje
KLĖTIS|Ūkinis pastatas grūdams ir drabužiams laikyti
SVIRNAS|Ūkinis grūdų sandėlis
JAUJA|Pastatas javams džiovinti ir kulti
GRYČIA|Senovinė kaimo troba, gyvenamasis namas
TROBA|Kaimo gyvenamasis namas
PIRTIS|Garinė su įkaitintais akmenimis
VANTA|Šakelių pluoštas, kuriuo plakamasi garinėje
KUBILAS|Didelis medinis indas iš lentelių, pvz., raugui
STATINĖ|Medinė talpa iš lentelių su lankais
VERPSTĖ|Senovinis įrankis siūlams sukti iš pluošto
AUDEKLAS|Staklėmis pagamintas drobės gabalas
STAKLĖS|Įrenginys audiniams austi ar detalėms tekinti
DALGIS|Įrankis žolei pjauti su ilgu kotu
GRĖBLYS|Dantytas įrankis šienui sutraukti į krūvą
AKĖČIOS|Padargas dirvai purenti po arimo
PLŪGAS|Padargas žemei arti
SPRAGILAS|Senovinis įrankis grūdams iškulti
GIRNOS|Akmeninis rankinis malūnas
KRAITIS|Nuotakos atsinešamas turtas
PIRŠLYS|Tarpininkas, suvedantis jaunikį su nuotaka
MARTI|Sūnaus žmona
ŽENTAS|Dukters vyras
UOŠVIS|Žmonos tėvas
ANYTA|Vyro motina
UOŠVĖ|Žmonos motina
SVAINIS|Žmonos brolis
ŽYNYS|Senovės baltų pagonių kunigas, burtininkas
VAIDILUTĖ|Šventosios ugnies saugotoja senovės Lietuvoje
LAUMĖ|Mitologinė būtybė, audžianti ir skalbianti
KAUKAS|Mažas namų dvasiukas, nešantis turtus
AITVARAS|Ugninis slibinas, nešantis šeimininkui turtus
RAGANA|Burtininkė, skraidanti ant šluotos
PERKŪNAS|Baltų griausmavaldis dievas
GABIJA|Šventosios ugnies deivė
SLIBINAS|Daugiagalvis pasakų drakonas
DIDIKAS|Kilmingas, turtingas bajoras
BAJORAS|Privilegijuoto luomo narys LDK
VALSTIETIS|Žemdirbys, kaimo gyventojas
BAUDŽIAVA|Valstiečių priklausomybė nuo dvarininko
DVARAS|Bajoro žemės valda su rūmais
KNYGNEŠYS|Draudžiamos spaudos gabentojas 1864–1904 metais
DARAKTORIUS|Slapto kaimo mokyklėlės mokytojas spaudos draudimo metais
SAVANORIS|Laisva valia tarnaujantis karys
PARTIZANAS|Miško brolis, kovojęs su okupantais
SĄJŪDIS|1988 metais įkurtas Lietuvos atgimimo judėjimas
TRISPALVĖ|Geltona, žalia ir raudona vėliava
VYTIS|Raitelis su kalaviju Lietuvos herbe
KALAVIJAS|Ilgas dviašmenis ginklas
IETIS|Ilgas smailus metamas ginklas
SKYDAS|Apsauga nuo kirčių, laikoma rankoje
ŠALMAS|Kario galvos apsauga
ŠARVAI|Metalinė kario apranga
LANKAS|Ginklas strėlėms šaudyti; lenkta linija
STRĖLĖ|Lanku iššaunamas smailus pagalys; rodyklė
PATRANKA|Sunkus artilerijos pabūklas
TVIRTOVĖ|Gynybinis statinys su storomis sienomis ir bastionais
PILIAKALNIS|Kalva, kur senovėje stovėjo gynybinis medinis statinys
ŽALGIRIS|1410 metų mūšio vieta
METRAŠTIS|Kronika, įvykių aprašymas chronologine tvarka
STATUTAS|LDK teisės kodeksas, išleistas 1529, 1566 ir 1588 metais
RANKRAŠTIS|Neišspausdintas, plunksna parašytas tekstas
PERGAMENTAS|Rašymui paruošta gyvulio oda
PLUNKSNA|Paukščio dangos dalis; rašymo priemonė
RAŠALAS|Mėlynas ar juodas skystis plunksnakočiui
ABĖCĖLĖ|Visos raidės iš eilės
ŽODYNAS|Knyga su kalbos leksika ir reikšmėmis
GRAMATIKA|Kalbos taisyklių mokslas
SAKINYS|Mintį išreiškiantis žodžių junginys
SKIEMUO|Žodžio dalis su vienu balsiu
BALSĖ|Raidė, pvz., A, E ar O
KABLELIS|Skyrybos ženklas sakinio viduje
KLAUSTUKAS|Ženklas „?“
ŠAUKTUKAS|Ženklas „!“
KABUTĖS|Ženklai „ “ citatai išskirti
DAUGYBA|Aritmetikos veiksmas, kurio ženklas ×
DALYBA|Aritmetikos veiksmas, kurio ženklas :
SUDĖTIS|Aritmetikos veiksmas su pliusu
ATIMTIS|Aritmetikos veiksmas su minusu
TRUPMENA|Skaičius su skaitikliu ir vardikliu
PROCENTAS|Šimtoji dalis, žymima %
TRIKAMPIS|Daugiakampis su mažiausiu kraštinių skaičiumi
KVADRATAS|Stačiakampis su lygiomis kraštinėmis
APSKRITIMAS|Kreivė, kurios visi taškai vienodai nutolę nuo centro
SPINDULYS|Atkarpa nuo centro iki apskritimo; šviesos ruožas
KAMPAS|Vieta, kur susieina dvi sienos; matuojamas laipsniais
KŪGIS|Geometrinis kūnas su apvaliu pagrindu ir viršūne
KUBAS|Kūnas su šešiomis kvadratinėmis sienomis
RUTULYS|Apvalus kūnas, kaip kamuolys
PIRAMIDĖ|Egipto faraono kapas; kūnas su trikampėmis sienomis
LYGTIS|Uždavinys su x, kurį reikia rasti
VARDIKLIS|Trupmenos skaičius po brūkšniu
PELĖSIAI|Žalsvas grybelis ant sugedusios duonos
KERPĖ|Grybo ir dumblio sąjunga ant akmenų
PAPARTIS|Augalas, kurio žiedo ieškoma Joninių naktį
ASIUKLIS|Augalas, primenantis eglutę, auga drėgnose vietose
VIKSVA|Pelkių žolė aštriais lapais
MELDAS|Vandens augalas apvaliu stiebu
LŪGNĖ|Vandens lelija geltonais žiedais
PELYNAS|Labai kartus vaistinis augalas
KMYNAS|Prieskonis, dedamas į duoną ir sūrį
KRAPAI|Prieskoninė žolė agurkams rauginti
PETRAŽOLĖ|Žalumynai garbanotais lapeliais sriubai
ČIOBRELIS|Kvapni žolelė arbatai
MĖTA|Gaivi žolelė arbatai
PUTINAS|Krūmas su raudonomis kartokomis uogomis
ŠERMUKŠNIS|Medis oranžinėmis kekėmis, kurias lesa paukščiai
ŽIEVĖ|Medžio kamieno danga
KANKORĖŽIS|Spygliuočio sėklų „gūželė“
SPYGLYS|Adatos formos eglės lapas
GILĖ|Ąžuolo vaisius
SAKAI|Lipnūs spygliuočių syvai
GINTARAS|Sukietėję senovės sakai, „Lietuvos auksas“
TITNAGAS|Kietas akmuo, iš kurio skeliama kibirkštis
GRANITAS|Kieta grūdėta uoliena
MARMURAS|Uoliena skulptūroms
DEIMANTAS|Kiečiausias brangakmenis
RUBINAS|Raudonas brangakmenis
SMARAGDAS|Žalias brangakmenis
PERLAS|Kriauklėje susidaręs brangus rutuliukas
KRIAUKLĖ|Moliusko kiautas
AUDINĖ|Vandens žvėrelis brangiu kailiu
ŪDRA|Upių plėšrūnas, puikiai nardantis
OŽYS|Ožkos patinas
AVINAS|Vilnonio gyvulio patinas
ĖRIUKAS|Avies jauniklis
VERŠIS|Karvės jauniklis
KUMELYS|Arklio jauniklis
PARŠELIS|Kiaulės jauniklis
JAUTIS|Kastruotas bulius, traukiamasis gyvulys
BULIUS|Karvės patinas
KUILYS|Kiaulės patinas
KALAKUTAS|Didelis naminis paukštis, kuris burbuliuoja
KURAPKA|Laukų vištinis paukštis
TETERVINAS|Juodas miškų vištinis paukštis lyrine uodega
KURTINYS|Didžiausias vištinis miškų paukštis
PEMPĖ|Paukštis su kuodu, šaukiantis „gyvi, gyvi“
ŠARKA|Juodai baltas paukštis ilga uodega
KRANKLYS|Didžiausias varninių šeimos paukštis
KUOSA|Juodas varninis paukštis pilka sprando dėme
DAGILIS|Margas paukštelis raudonu veidu
VOLUNGĖ|Ryškiai geltonas paukštis, švilpiantis lyg fleita
APUOKAS|Didžiausia Europos pelėda
ŽEBENKŠTIS|Smulkiausias plėšrusis žinduolis
PUMA|Amerikos kalnų liūtas
LEOPARDAS|Dėmėtoji didžioji katė
GEPARDAS|Greičiausias sausumos žinduolis
RAGAINIS|Masyvus Afrikos storaodis su išauga ant snukio
BEGEMOTAS|Upių milžinas hipopotamas
PANDA|Juodai baltas bambukus ėdantis lokys
KOALA|Eukaliptu mintantis Australijos žvėrelis
FLAMINGAS|Rausvas ilgakojis paukštis
PELIKANAS|Paukštis su didžiuliu maišu po snapu
ALBATROSAS|Jūrų paukštis, kurio sparnų mostas didžiausias
KOLIBRIS|Mažytis paukštelis, galintis skraidyti atbulas
TUKANAS|Atogrąžų paukštis didžiuliu spalvingu snapu
MEDŪZA|Želatininis jūrų gyvūnas su čiuptuvais
KALMARAS|Dešimtkojis jūrų moliuskas
OMARAS|Stambus jūrų vėžiagyvis didelėmis žnyplėmis
KREVETĖ|Mažas jūrų vėžiagyvis
RUONIS|Jūrų žinduolis, gulinėjantis ant uolų
VĖPLYS|Jūrų žinduolis su ilgomis iltimis
NOSTALGIJA|Ilgesys praeities ar gimtinės
ILGESYS|Liūdesys dėl to, ko nėra šalia
PAVYDAS|Jausmas, kai trokštama to, ką turi kitas
GĖDA|Jausmas, kai pasielgei netinkamai ir kiti tai mato
PUIKYBĖ|Išdidumas, aukštinimasis prieš kitus
NUOLANKUMAS|Paklusnumas ir kuklumas
DOSNUMAS|Noras dalintis su kitais
GODUMAS|Nepasotinamas noras turėti daugiau
TINGUMAS|Nenoras dirbti
ATKAKLUMAS|Užsispyrimas siekiant tikslo
SMALSUMAS|Noras sužinoti
NUOVARGIS|Jėgų išsekimas po darbo
ABEJONĖ|Netikrumas, svyravimas tarp taip ir ne
IŠDAVYSTĖ|Pasitikėjimo sulaužymas pereinant į priešo pusę
IŠTIKIMYBĖ|Atsidavimas, nekeičiant draugo ar idėjos
NUOSPRENDIS|Teismo verdiktas
LIUDININKAS|Žmogus, matęs įvykį ir apie jį pasakojantis teisme
ĮRODYMAS|Faktas, patvirtinantis kaltę ar tiesą
SUTARTIS|Dokumentas, kurį pasirašo abi šalys
DERYBOS|Pokalbiai siekiant susitarti
KOMPROMISAS|Susitarimas, kai abi pusės nusileidžia
GINČAS|Nesutarimas, kai kiekvienas laikosi savo nuomonės
AUKA|Nukentėjusysis; tai, ko atsisakoma dėl kitų
PRIESAIKA|Iškilmingas pažadas
PALIKIMAS|Turtas, paveldėtas iš mirusiojo
KILMĖ|Giminės šaknys ir protėviai
PROTĖVIS|Senas giminės pradininkas
PALIKUONIS|Ainis, vaikaitis
GIMINĖ|Visi kraujo ryšiais susiję žmonės
KALTAS|Įrankis medžiui skaptuoti
OBLIUS|Įrankis lentoms lyginti
GRĄŽTAS|Sukamas įrankis skylėms daryti
REPLĖS|Įrankis vielai suspausti ir kirpti
ATSUKTUVAS|Įrankis varžtams
VARŽTAS|Sraigtinis tvirtinimo strypas su veržle
VERŽLĖ|Šešiakampė detalė su sriegiu
ŽNYPLĖS|Įrankis vinims ištraukti; vėžio galūnės
DILDĖ|Įrankis metalui ar nagams šlifuoti
PRIEKALAS|Kalvio geležinis stalas
DUMPLĖS|Kalvio įrankis orui pūsti į žaizdrą
ŽAIZDRAS|Kalvio krosnis metalui kaitinti
PASAGA|Prie arklio kanopos prikaltas lankelis
BALNAS|Raitelio sėdynė ant arklio
KAMANOS|Arklio galvos diržai su žąslais
VEŽIMAS|Arklio traukiamas ratinis transportas
KARIETA|Puošnus dengtas vežimas kilmingiesiems
ŠVYTURYS|Pakrantės bokštas su žiburiu laivams
INKILAS|Lentų namelis paukščiams
AVILYS|Bičių namelis
KORYS|Vaško šešiakampių akučių plokštė
VAŠKAS|Bičių gaminama medžiaga žvakėms
TERMOMETRAS|Prietaisas temperatūrai matuoti
BAROMETRAS|Prietaisas atmosferos slėgiui matuoti
MIKROSKOPAS|Prietaisas mažyčiams objektams didinti
TELESKOPAS|Prietaisas tolimoms žvaigždėms stebėti
SIETYNAS|Kabantis šviestuvas su keliomis lemputėmis
ŽIBINTAS|Nešiojamas ar gatvės šviestuvas
NUOMA|Mokestis už laikiną būsto naudojimą
PASKOLA|Pinigai, kuriuos reikės grąžinti
INDĖLIS|Pinigai, padėti į banką
PALŪKANOS|Mokestis už paskolą
AUKCIONAS|Varžytinės
BIRŽA|Vertybinių popierių prekybos vieta
AKCIJA|Įmonės dalies vertybinis popierius; nuolaida
ATOMAS|Mažiausia cheminio elemento dalelė
MOLEKULĖ|Atomų junginys
DEGUONIS|Dujos, be kurių negalėtume kvėpuoti
VANDENILIS|Lengviausias cheminis elementas
ANGLIS|Juodas kuras, elementas C
AZOTAS|Dujos, sudarančios didžiąją oro dalį
GRAVITACIJA|Visuotinė trauka
MAGNETAS|Daiktas, traukiantis geležį
ENERGIJA|Gebėjimas atlikti darbą fizikoje
GREITIS|Nueito kelio ir laiko santykis
TANKIS|Masės ir tūrio santykis
TŪRIS|Erdvė, kurią užima kūnas
VIRUSAS|Mikroskopinis ligų sukėlėjas
BAKTERIJA|Vienaląstis mikroorganizmas
LĄSTELĖ|Mažiausias gyvo organizmo vienetas
GENAS|Paveldimumo vienetas
EVOLIUCIJA|Rūšių kitimas per daugybę kartų
FOTOSINTEZĖ|Augalų maisto gaminimas iš šviesos
`;

  const ALPHA = 'AĄBCČDEĘĖFGHIĮYJKLMNOPRSŠTUŲŪVZŽ';
  function parse() {
    const out = []; let t = 0;
    for (const raw of DICT.split('\n')) {
      const s = raw.trim(); if (!s) continue;
      if (s[0] === '#') { t = { c: 0, m: 1, r: 2 }[s[1]]; continue; }
      const [w, c] = s.split('|');
      out.push({ w, c, t, n: [...w].length });
    }
    return out;
  }
  const WORDS = parse();

  /* Lygių lentelė: tinklelio dydis, žodžių skaičius, žodyno sluoksnių dalys (dažni/vidutiniai/reti), ilgiai, atidengtos raidės. */
  const LV = [
    { W: 9, H: 9, n: 8, mix: [1, 0, 0], len: [3, 7], rev: 'first' },
    { W: 10, H: 10, n: 10, mix: [.8, .2, 0], len: [3, 8], rev: 'half' },
    { W: 11, H: 11, n: 12, mix: [.55, .45, 0], len: [3, 9], rev: .12 },
    { W: 12, H: 12, n: 13, mix: [.3, .55, .15], len: [3, 10], rev: .06 },
    { W: 13, H: 14, n: 15, mix: [.15, .5, .35], len: [4, 11], rev: 0 },
    { W: 13, H: 16, n: 17, mix: [.05, .4, .55], len: [4, 11], rev: 0 }
  ];
  const HINTS = [8, 6, 5, 4, 3, 2];

  /* ---------- generatorius ---------- */
  function generate(level, task, rnd) {
    const P = LV[level], target = P.n + (task >= 5 ? 1 : 0);
    const byTier = [0, 1, 2].map(t => WORDS.filter(x => x.t === t && x.n >= P.len[0] && x.n <= P.len[1]));
    function pool() {
      const seen = new Set(), out = [];
      let guard = 0;
      while (out.length < 260 && guard++ < 4000) {
        let r = rnd(), t = 0; while (t < 2 && r >= P.mix[t]) { r -= P.mix[t]; t++; }
        if (!byTier[t].length) continue;
        const x = byTier[t][Math.floor(rnd() * byTier[t].length)];
        if (!seen.has(x.w)) { seen.add(x.w); out.push(x); }
      }
      return out;
    }
    let best = null;
    for (let att = 0; att < 50; att++) {
      const g = attempt(P.W, P.H, pool(), target, rnd);
      if (!best || g.words.length > best.words.length || (g.words.length === best.words.length && g.cross > best.cross)) best = g;
      if (best.words.length >= target && att >= 2) break;
    }
    return finish(best, P, rnd);
  }
  function attempt(W, H, cands, target, rnd) {
    const G = Array.from({ length: H }, () => Array(W).fill(null));
    const use = Array.from({ length: H }, () => Array(W).fill(0)); // 1 – horizontalus, 2 – vertikalus
    const words = [], at = {}; let cross = 0;
    const L = c => [...c.w];
    const get = (r, c) => (r < 0 || c < 0 || r >= H || c >= W) ? null : G[r][c];
    function fit(ls, r, c, d) { // d: 0 → , 1 ↓
      const dr = d, dc = 1 - d, n = ls.length;
      if (r < 0 || c < 0 || r + dr * (n - 1) >= H || c + dc * (n - 1) >= W) return -1;
      if (get(r - dr, c - dc) || get(r + dr * n, c + dc * n)) return -1;
      let x = 0;
      for (let i = 0; i < n; i++) {
        const rr = r + dr * i, cc = c + dc * i, g = G[rr][cc];
        if (g) { if (g !== ls[i] || use[rr][cc] & (1 << d)) return -1; x++; }
        else if (get(rr - dc, cc - dr) || get(rr + dc, cc + dr)) return -1;
      }
      return x === n ? -1 : x;
    }
    function put(it, ls, r, c, d) {
      const dr = d, dc = 1 - d;
      ls.forEach((ch, i) => { const rr = r + dr * i, cc = c + dc * i; if (!G[rr][cc]) (at[ch] = at[ch] || []).push([rr, cc]); G[rr][cc] = ch; use[rr][cc] |= 1 << d; });
      words.push({ w: it.w, c: it.c, t: it.t, r, col: c, d, n: ls.length });
    }
    const used = new Set(), stems = new Set(), stem = w => [...w].slice(0, 4).join('');
    // pirmas žodis – ilgesnis, per vidurį
    const first = cands.filter(x => x.n >= 6 && x.n <= 8);
    const f = first.length ? first[Math.floor(rnd() * first.length)] : cands[0];
    const fd = rnd() < .5 || f.n > H ? 0 : 1;
    if (fd === 0) put(f, L(f), Math.floor(H / 2) - 1 + Math.floor(rnd() * 3), Math.floor((W - f.n) * (.3 + rnd() * .4)), 0);
    else put(f, L(f), Math.floor((H - f.n) * (.3 + rnd() * .4)), Math.floor(W / 2) - 1 + Math.floor(rnd() * 3), 1);
    used.add(f.w); stems.add(stem(f.w));
    while (words.length < target) {
      const opts = [];
      for (const it of cands) {
        if (used.has(it.w) || stems.has(stem(it.w))) continue; // vienos šaknies žodžių (pvz., PARDUOTI ir PARDUOTUVĖ) viename kryžiažodyje nėra
        const ls = L(it);
        for (let i = 0; i < ls.length; i++) {
          for (const [r, c] of at[ls[i]] || []) {
            for (let d = 0; d < 2; d++) {
              if (use[r][c] & (1 << d)) continue;
              const sr = r - d * i, sc = c - (1 - d) * i;
              const x = fit(ls, sr, sc, d);
              if (x > 0) opts.push({ it, ls, r: sr, c: sc, d, x, s: x * 5 + ls.length * .2 + rnd() * 2.5 });
            }
          }
        }
      }
      if (!opts.length) break;
      opts.sort((a, b) => b.s - a.s);
      const o = opts[Math.floor(rnd() * Math.min(3, opts.length))];
      put(o.it, o.ls, o.r, o.c, o.d); used.add(o.it.w); stems.add(stem(o.it.w)); cross += o.x;
    }
    return { G, words, cross, W, H };
  }
  function finish(g, P, rnd) {
    // apkarpome tuščius kraštus
    let r0 = g.H, r1 = -1, c0 = g.W, c1 = -1;
    g.G.forEach((row, r) => row.forEach((ch, c) => { if (ch) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); } }));
    const grid = g.G.slice(r0, r1 + 1).map(row => row.slice(c0, c1 + 1));
    const words = g.words.map(w => ({ ...w, r: w.r - r0, col: w.col - c0 }));
    // numeracija
    const H = grid.length, W = grid[0].length, num = Array.from({ length: H }, () => Array(W).fill(0));
    let k = 0;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (words.some(w => w.r === r && w.col === c)) num[r][c] = ++k;
    words.forEach(w => { w.num = num[w.r][w.col]; w.cells = Array.from({ length: w.n }, (_, i) => [w.r + w.d * i, w.col + (1 - w.d) * i]); });
    words.sort((a, b) => a.d - b.d || a.num - b.num);
    // atidengtos raidės
    const given = Array.from({ length: H }, () => Array(W).fill(false));
    if (P.rev === 'first') words.forEach(w => { given[w.r][w.col] = true; });
    else if (P.rev === 'half') words.forEach(w => { if (rnd() < .5) given[w.r][w.col] = true; });
    else if (P.rev > 0) {
      const cells = []; grid.forEach((row, r) => row.forEach((ch, c) => { if (ch) cells.push([r, c]); }));
      const m = Math.max(1, Math.round(cells.length * P.rev));
      for (let i = 0; i < m; i++) { const j = i + Math.floor(rnd() * (cells.length - i)); [cells[i], cells[j]] = [cells[j], cells[i]]; given[cells[i][0]][cells[i][1]] = true; }
    }
    return { grid, words, given, W, H, cross: g.cross };
  }
  /* Patikrinimas: kiekviena ≥2 raidžių atkarpa yra žodis, visi žodžiai skirtingi, tinklelis vientisas. */
  function validate(p) {
    const { grid, words, W, H } = p, at = (r, c) => (r < 0 || c < 0 || r >= H || c >= W) ? null : grid[r][c];
    const key = (r, c, d) => r + ',' + c + ',' + d, wk = new Map(words.map(w => [key(w.r, w.col, w.d), w]));
    let runs = 0;
    for (let d = 0; d < 2; d++) for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (!at(r, c) || at(r - d, c - (1 - d))) continue;
      let n = 0, s = ''; while (at(r + d * n, c + (1 - d) * n)) { s += at(r + d * n, c + (1 - d) * n); n++; }
      if (n < 2) continue;
      runs++;
      const w = wk.get(key(r, c, d));
      if (!w || w.w !== s) return 'atkarpa ' + s + ' nėra žodis';
    }
    if (runs !== words.length) return 'žodžių ir atkarpų skaičius nesutampa';
    if (new Set(words.map(w => w.w)).size !== words.length) return 'pasikartojantis žodis';
    const seen = new Set(), st = [];
    grid.forEach((row, r) => row.forEach((ch, c) => { if (ch && !st.length && !seen.size) { st.push([r, c]); seen.add(r + ',' + c); } }));
    while (st.length) { const [r, c] = st.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (r + a) + ',' + (c + b); if (at(r + a, c + b) && !seen.has(k)) { seen.add(k); st.push([r + a, c + b]); } } }
    let cnt = 0; grid.forEach(row => row.forEach(ch => { if (ch) cnt++; }));
    if (cnt !== seen.size) return 'tinklelis nevientisas';
    for (const w of words) { const others = words.filter(o => o !== w && o.cells.some(([r, c]) => w.cells.some(([a, b]) => a === r && b === c))); if (!others.length) return 'žodis ' + w.w + ' nesikerta'; }
    return null;
  }

  IQ.register({
    id: 'kryziazodis',
    name: 'Kryžiažodis',
    cat: 'zodziai',
    zone: 'galvosukiai',
    desc: 'Lietuviškas kryžiažodis: įrašyk žodžius pagal apibrėžimus.',
    skill: 'Žodynas ir kalba',
    rules: '<p>Įrašyk žodžius pagal apibrėžimus (<b>Horizontaliai</b> – iš kairės į dešinę, <b>Vertikaliai</b> – iš viršaus į apačią). Žodžiai pateikiami pagrindine forma: daiktavardžiai – vardininku, būdvardžiai – vyriškąja gimine, veiksmažodžiai – bendratimi. Susikertantys žodžiai dalijasi raidėmis.</p>' +
      '<p>Paliesk langelį – pažymimas žodis, o jo apibrėžimas rodomas virš klaviatūros. Paliesk tą patį langelį dar kartą – kryptis pasikeičia. Rašyk ekrano klaviatūra arba fizine (lietuviškos raidės tiesiogiai arba skaičių eilėje: 1–8 = ĄČĘĖĮŠŲŪ, „=“ = Ž). Rodyklės – judėti, Backspace – trinti, tarpas – keisti kryptį, Enter – kitas žodis. Apibrėžimą sąraše galima paliesti.</p>' +
      '<p><b>Tikrinti</b> pažymi klaidingas raides (+10 s), <b>Atskleisti raidę</b> įrašo teisingą raidę pasirinktame langelyje (+30 s, ribotas skaičius). Rezultatas – laikas su baudomis. 1 lygyje atidengtos visų žodžių pirmosios raidės, 5–6 lygiuose – nė vienos, o žodžiai retesni ir ilgesni.</p>',
    unit: '', fmt: v => { const s = Math.round(v / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, lowerBetter: true,
    icon: '<rect x="5" y="5" width="10" height="10" rx="1"/><rect x="15" y="5" width="10" height="10" rx="1"/><rect x="25" y="5" width="10" height="10" rx="1"/><rect x="15" y="15" width="10" height="10" rx="1"/><rect x="15" y="25" width="10" height="10" rx="1"/><path d="M7 8h2M17 8h2M17 18h2" stroke-width="1.6"/>',
    brain: {
      r: ['temporal', 'pfc', 'hippo'], a: 'gc', a2: 'glr',
      about: 'Kryžiažodis remiasi sukauptu žodynu ir žiniomis (kristalizuotu intelektu): pagal apibrėžimą reikia ištraukti iš atminties tikslų žodį, o susikertančios raidės leidžia tikrinti spėjimus ir rasti žodį net tada, kai jo iš karto neprisimeni. Lavinamas žodžių radimas (tai, kas vyksta, kai žodis „ant liežuvio galo“), rašyba ir bendrosios žinios. Tai pravers kalbant, rašant ir mokantis.',
      how: 'Žodžių reikšmės ir jų radimas atmintyje siejami su kairiąja smilkinine skiltimi, o pasirinkimas tarp kelių tinkamų variantų ir paieškos valdymas – su kaktinės skilties apatine dalimi. Faktinių žinių paieška remiasi ilgalaike atmintimi, kurią formuojant svarbus hipokampas. Tyrimai rodo, kad dažnai kryžiažodžius sprendžiantys žmonės geriau atlieka žodines užduotis, tačiau neįrodyta, kad vien kryžiažodžiai pagerintų bendrąjį mąstymą.',
      tip: 'Pirmiausia užpildyk žodžius, kuriuos žinai tikrai, – susikirtimai duos raidžių kitiems. Galvok apie galūnę: daiktavardžiai dažnai baigiasi -AS, -IS, -YS, -A, -Ė, veiksmažodžiai – -TI. Jei žodis neateina, pereik prie kito ir grįžk vėliau.',
      similar: ['anagramos', 'zodle', 'kartuves', 'zodziupaieska'],
      tiers: ['Dažnus žodžius randi pagal apibrėžimą, kai pirmosios raidės jau atidengtos. Geras žodyno pagrindas – dabar bandyk be užuominų.',
        'Kryžiažodį be didesnės pagalbos išsprendi su kasdieniu ir šiek tiek specifiniu žodynu – tvirtas kalbos pagrindas.',
        'Susidoroji su vidutinio sunkumo žodynu ir sumaniai naudoji susikirtimus – sprendi ne tik iš atminties, bet ir logiškai.',
        'Didelius kryžiažodžius su retesniais žodžiais (istorija, mitologija, gamta) sprendi be atidengtų raidžių – platus žodynas ir bendrosios žinios.',
        'Retus, ilgus žodžius dideliame tinklelyje randi be jokių atidengtų raidžių – taip sprendžia patyrę kryžiažodžių mėgėjai.']
    },
    WORDS, LV, generate, validate,
    start(root, api) {
      const { h } = IQ;
      IQ.css('kryziazodis', `
        .kz{width:min(1060px,100%);display:grid;gap:14px;align-items:start}
        @media(min-width:900px){.kz{grid-template-columns:minmax(0,1fr) 320px}}
        .kz-main{display:flex;flex-direction:column;align-items:center;gap:10px;min-width:0}
        .kz-grid{display:grid;gap:0;touch-action:manipulation;user-select:none;-webkit-user-select:none}
        .kz-c{width:var(--cs);height:var(--cs);position:relative;display:grid;place-items:center;font-weight:700;font-size:calc(var(--cs)*.56);line-height:1;text-transform:uppercase}
        .kz-c.on{background:var(--card);border:1px solid var(--muted);margin:0 -1px -1px 0;cursor:pointer;color:var(--ink)}
        .kz-c.on.w{background:var(--brand2)}
        .kz-c.on.cur{background:var(--accent2);color:#121826}
        .kz-c.giv{color:var(--muted)}
        .kz-c.cur.giv{color:#5b6478}
        .kz-c.bad{color:var(--bad)}
        .kz-c.cur.bad{color:#b0201a}
        .kz-c.rev{color:var(--brand)}
        .kz-c.cur.rev{color:#1d3ec7}
        .kz-c.sol{color:var(--accent)}
        .kz-c i{position:absolute;left:2px;top:1px;font-size:max(8px,calc(var(--cs)*.27));font-style:normal;font-weight:600;line-height:1;color:var(--muted)}
        .kz-c.cur i{color:#5b6478}
        .kz-dock{position:sticky;bottom:0;z-index:3;background:var(--bg);padding:8px 0 calc(6px + env(safe-area-inset-bottom));width:100%;max-width:560px;display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--line)}
        .kz-clue{display:flex;align-items:center;gap:6px;background:var(--card);border:1px solid var(--line);border-left:5px solid var(--brand);border-radius:12px;padding:4px 4px 4px 10px;min-height:52px}
        .kz-clue div{flex:1;font-size:15.5px;line-height:1.3}
        .kz-clue b{color:var(--brand);margin-right:4px;white-space:nowrap}
        .kz-clue button{flex:none;width:40px;height:44px;border:0;border-radius:10px;background:var(--card2);font-size:20px;font-weight:700;color:var(--ink)}
        .kz-tools{display:grid;grid-template-columns:auto 1fr 1.5fr 1fr;gap:5px}
        .kz-tools .btn{min-height:40px;padding:4px 8px;font-size:14px;line-height:1.15}
        .kz-kb{display:flex;flex-direction:column;gap:5px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
        .kz-kr{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px}
        .kz-k{height:44px;border-radius:8px;border:1px solid var(--line);background:var(--card);font-weight:700;font-size:17px;padding:0;color:var(--ink)}
        .kz-k:active{background:var(--brand2)}
        .kz-k.del{background:var(--card2);font-size:19px}
        @media(max-width:520px){.kz-dock{width:calc(100% + 24px);margin-inline:-12px;padding-inline:3px}.kz-kr{gap:2px}.kz-kb{gap:4px}.kz-k{font-size:16px}.kz-tools .btn:first-child{min-width:44px}}
        @media(max-width:899px) and (max-height:720px){.kz-k{height:38px}.kz-kb{gap:4px}.kz-tools .btn{min-height:36px;padding:2px 6px;font-size:13.5px}.kz-clue{min-height:44px}.kz-clue div{font-size:14.5px}.kz-dock{gap:5px;padding-top:6px}}
        .kz-side{display:grid;gap:12px}
        @media(min-width:600px) and (max-width:899px){.kz-side{grid-template-columns:1fr 1fr}}
        .kz-list{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px}
        .kz-list h3{font-size:16px;margin:0 0 6px}
        .kz-list ol{list-style:none;margin:0;padding:0;display:grid;gap:2px}
        .kz-list li{padding:6px 8px;border-radius:8px;cursor:pointer;font-size:15px;line-height:1.3}
        .kz-list li b{display:inline-block;min-width:1.8em;color:var(--brand)}
        .kz-list li.on{background:var(--brand2)}
        .kz-list li.done{color:var(--muted);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--muted) 60%,transparent)}
        @media(min-width:900px){.kz-side{max-height:calc(100vh - 140px);overflow:auto;position:sticky;top:120px}.kz-dock{position:static;border-top:0}.kz-grid{--cs:var(--csd)!important}}`);
      const L = api.level, T = api.task;
      const seed = (Math.random() * 4294967296) >>> 0;
      const P = generate(L, T, IQ.seeded(seed));
      const { grid, words, given, W, H } = P;
      root._cw = P; root._val = () => val;
      const val = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => given[r][c] ? grid[r][c] : ''));
      const mark = Array.from({ length: H }, () => Array(W).fill('')); // '' | bad | rev | sol
      const wordsAt = (r, c) => words.filter(w => w.cells.some(([a, b]) => a === r && b === c));
      let cur = words[0], pos = [cur.r, cur.col], t0 = Date.now(), pen = 0, hints = HINTS[L], done = false;
      const firstOpen = w => { const i = w.cells.findIndex(([r, c]) => !val[r][c]); return w.cells[i < 0 ? 0 : i]; };
      pos = firstOpen(cur);

      const cs = `min(42px, calc((min(100vw, 600px) - 30px) / ${W}))`, csd = `max(28px, min(42px, calc((100vh - 150px) / ${H})))`;
      const gridEl = h('div', { class: 'kz-grid', style: { gridTemplateColumns: `repeat(${W}, var(--cs))`, '--cs': cs, '--csd': csd }, role: 'grid', 'aria-label': 'Kryžiažodžio tinklelis' });
      const cellEl = [];
      for (let r = 0; r < H; r++) {
        cellEl.push([]);
        for (let c = 0; c < W; c++) {
          const on = !!grid[r][c];
          const e = h('div', { class: 'kz-c' + (on ? ' on' : '') });
          if (on) {
            const n = words.find(w => w.r === r && w.col === c);
            if (n) e.append(h('i', null, String(n.num)));
            e.append(h('span'));
            e.addEventListener('click', () => tap(r, c));
          }
          cellEl[r].push(e); gridEl.append(e);
        }
      }
      const clueTxt = h('div', { 'aria-live': 'polite' });
      const clue = h('div', { class: 'kz-clue' },
        h('button', { 'aria-label': 'Ankstesnis žodis', onclick: () => step(-1) }, '‹'), clueTxt,
        h('button', { 'aria-label': 'Kitas žodis', onclick: () => step(1) }, '›'));
      const hintB = h('button', { class: 'btn alt', onclick: hint }, '');
      let giveArm = 0;
      const giveB = h('button', { class: 'btn alt', onclick: giveUp }, 'Pasiduoti');
      const tools = h('div', { class: 'kz-tools' },
        h('button', { class: 'btn alt', onclick: () => { setDir(cur.d ? 0 : 1); }, 'aria-label': 'Keisti kryptį', title: 'Keisti kryptį' }, '⇄'),
        h('button', { class: 'btn alt', onclick: check }, 'Tikrinti'), hintB, giveB);
      const ROWS = ['AĄBCČDEĘĖFG', 'HIĮYJKLMNOP', 'RSŠTUŲŪVZŽ'];
      const kb = h('div', { class: 'kz-kb' }, ROWS.map((row, i) => h('div', { class: 'kz-kr' },
        [...row].map(k => h('button', { class: 'kz-k', 'aria-label': k, onclick: () => input(k) }, k)),
        i === 2 ? h('button', { class: 'kz-k del', 'aria-label': 'Trinti', onclick: back }, '⌫') : null)));
      const dock = h('div', { class: 'kz-dock' }, clue, tools, kb);
      const lists = [0, 1].map(d => {
        const ol = h('ol');
        words.filter(w => w.d === d).forEach(w => {
          w.li = h('li', { onclick: () => { cur = w; pos = firstOpen(w); draw(); gridEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, h('b', null, w.num + '.'), w.c + ' (' + w.n + ')');
          ol.append(w.li);
        });
        return h('div', { class: 'kz-list' }, h('h3', null, d ? 'Vertikaliai' : 'Horizontaliai'), ol);
      });
      root.append(h('div', { class: 'kz' }, h('div', { class: 'kz-main' }, gridEl, dock), h('div', { class: 'kz-side' }, lists)));
      // Telefone lentelė su klaviatūra turi tilpti į ekraną: langelio dydis ribojamas ir pagal laisvą aukštį.
      function fitPhone() {
        if (!root.isConnected) { window.removeEventListener('resize', fitPhone); return; }
        if (window.innerWidth >= 900) { gridEl.style.setProperty('--cs', cs); return; }
        const top = gridEl.getBoundingClientRect().top + window.scrollY, avail = window.innerHeight - top - dock.offsetHeight - 10;
        const byW = Math.min(42, (Math.min(window.innerWidth, 600) - 30) / W), byH = avail / H;
        gridEl.style.setProperty('--cs', Math.max(16, Math.floor(Math.min(byW, byH))) + 'px');
      }
      window.addEventListener('resize', fitPhone); requestAnimationFrame(fitPhone);

      function draw() {
        const inW = new Set(cur.cells.map(([r, c]) => r + ',' + c));
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
          if (!grid[r][c]) continue;
          const e = cellEl[r][c];
          e.lastChild.textContent = val[r][c];
          e.className = 'kz-c on' + (inW.has(r + ',' + c) ? ' w' : '') + (pos[0] === r && pos[1] === c ? ' cur' : '') +
            (given[r][c] ? ' giv' : '') + (mark[r][c] ? ' ' + mark[r][c] : '');
        }
        clueTxt.innerHTML = '';
        clueTxt.append(h('b', null, cur.num + (cur.d ? '↓' : '→')), cur.c + ' (' + cur.n + ')');
        words.forEach(w => { w.li.classList.toggle('on', w === cur); w.li.classList.toggle('done', w.cells.every(([r, c]) => val[r][c])); });
        hintB.textContent = 'Atskleisti raidę (' + hints + ')'; hintB.disabled = hints <= 0 || done;        requestAnimationFrame(keepVisible);
      }
      // Telefone: aktyvus langelis neturi pasislėpti po prilipusia klaviatūra ar už ekrano viršaus.
      function keepVisible() {
        if (window.innerWidth >= 900 || !dock.isConnected) return;
        const ce = cellEl[pos[0]] && cellEl[pos[0]][pos[1]]; if (!ce) return;
        const cr = ce.getBoundingClientRect(), dr = dock.getBoundingClientRect();
        if (cr.bottom > dr.top - 6) window.scrollBy(0, cr.bottom - dr.top + 14);
        else if (cr.top < 8) window.scrollBy(0, cr.top - 14);
      }
      function elapsed() { return Date.now() - t0 + pen * 1000; }
      function status() {
        if (done) return;
        const s = Math.round(elapsed() / 1000), filled = words.filter(w => w.cells.every(([r, c]) => val[r][c])).length;
        api.status(`Žodžiai: ${filled}/${words.length} · Laikas ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}${pen ? ' (su baudomis)' : ''}`);
      }
      function setDir(d) {
        const ws = wordsAt(pos[0], pos[1]), w = ws.find(x => x.d === d);
        if (w) { cur = w; draw(); }
      }
      function tap(r, c) {
        if (done) return;
        const ws = wordsAt(r, c);
        if (pos[0] === r && pos[1] === c && ws.length > 1) cur = ws.find(w => w !== cur) || cur;
        else if (!ws.includes(cur)) cur = ws.find(w => w.d === cur.d) || ws[0];
        pos = [r, c]; draw();
      }
      function idx() { return cur.cells.findIndex(([r, c]) => r === pos[0] && c === pos[1]); }
      function advance() {
        const i = idx();
        for (let k = i + 1; k < cur.n; k++) { const [r, c] = cur.cells[k]; if (!given[r][c] && mark[r][c] !== 'rev') { pos = [r, c]; return; } }
        if (i + 1 < cur.n) pos = cur.cells[i + 1];
      }
      function input(k) {
        if (done || api.ended) return;
        const [r, c] = pos;
        if (!given[r][c] && mark[r][c] !== 'rev') { val[r][c] = k; mark[r][c] = ''; }
        advance(); draw(); status(); winCheck();
      }
      function back() {
        if (done || api.ended) return;
        const [r, c] = pos, i = idx();
        const free = (rr, cc) => !given[rr][cc] && mark[rr][cc] !== 'rev';
        if (val[r][c] && free(r, c)) { val[r][c] = ''; mark[r][c] = ''; }
        else if (i > 0) { const [a, b] = cur.cells[i - 1]; pos = [a, b]; if (free(a, b)) { val[a][b] = ''; mark[a][b] = ''; } }
        draw(); status();
      }
      function step(k) {
        const i = words.indexOf(cur); cur = words[(i + k + words.length) % words.length]; pos = firstOpen(cur); draw();
      }
      function move(dr, dc) {
        let [r, c] = pos;
        for (let s = 0; s < Math.max(W, H); s++) {
          r += dr; c += dc; if (r < 0 || c < 0 || r >= H || c >= W) return;
          if (grid[r][c]) { const ws = wordsAt(r, c); pos = [r, c]; cur = ws.find(w => w.d === (dr ? 1 : 0)) || ws[0]; draw(); return; }
        }
      }
      function check() {
        if (done) return;
        let bad = 0;
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (grid[r][c] && val[r][c] && val[r][c] !== grid[r][c]) { mark[r][c] = 'bad'; bad++; }
        pen += 10; draw(); status();
        api.toast(bad ? `Klaidingų raidžių: ${bad} (+10 s)` : 'Klaidų nėra (+10 s)');
      }
      function hint() {
        if (done || hints <= 0) return;
        let [r, c] = pos;
        if (val[r][c] === grid[r][c]) { const x = cur.cells.find(([a, b]) => val[a][b] !== grid[a][b]); if (!x) return api.toast('Šis žodis jau teisingas'); [r, c] = x; }
        val[r][c] = grid[r][c]; mark[r][c] = 'rev'; hints--; pen += 30; pos = [r, c];
        draw(); status(); winCheck();
      }
      function giveUp() {
        if (done) return;
        if (!giveArm) { giveArm = 1; giveB.textContent = 'Tikrai? Spausk dar'; api.after(3000, () => { giveArm = 0; if (!done) giveB.textContent = 'Pasiduoti'; }); return; }
        done = true;
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (grid[r][c] && val[r][c] !== grid[r][c]) { val[r][c] = grid[r][c]; mark[r][c] = 'sol'; }
        draw(); api.lose('Atsakymai parodyti oranžine spalva.');
      }
      function winCheck() {
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (grid[r][c] && val[r][c] !== grid[r][c]) {
          if (words.every(w => w.cells.every(([a, b]) => val[a][b]))) api.toast('Visi langeliai užpildyti, bet yra klaidų');
          return;
        }
        done = true; draw();
        const sc = elapsed(), s = Math.round(sc / 1000);
        api.after(300, () => api.win(`Kryžiažodis išspręstas per ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}${pen ? ' (įskaitant ' + pen + ' s baudų)' : ''}.`, sc));
      }
      const PHYS = { '1': 'Ą', '2': 'Č', '3': 'Ę', '4': 'Ė', '5': 'Į', '6': 'Š', '7': 'Ų', '8': 'Ū', '=': 'Ž' };
      api.key(e => {
        if (api.ended || done || e.ctrlKey || e.metaKey || e.altKey) return;
        const tg = e.target && e.target.tagName; if (tg === 'SELECT' || tg === 'INPUT' || tg === 'TEXTAREA') return;
        const k = e.key;
        if (k === 'Backspace' || k === 'Delete') { e.preventDefault(); return back(); }
        if (k === 'ArrowLeft') { e.preventDefault(); return move(0, -1); }
        if (k === 'ArrowRight') { e.preventDefault(); return move(0, 1); }
        if (k === 'ArrowUp') { e.preventDefault(); return move(-1, 0); }
        if (k === 'ArrowDown') { e.preventDefault(); return move(1, 0); }
        if (k === ' ') { e.preventDefault(); return setDir(cur.d ? 0 : 1); }
        if (k === 'Enter' || k === 'Tab') { e.preventDefault(); return step(e.shiftKey ? -1 : 1); }
        const u = PHYS[k] || (k.length === 1 ? k.toLocaleUpperCase('lt') : '');
        if (u && ALPHA.includes(u)) { e.preventDefault(); input(u); }
      });
      api.every(1000, status);
      draw(); status();
    }
  });
})();
