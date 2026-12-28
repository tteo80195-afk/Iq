# Proto treniruoklis — plėtros planas

Tikslas: aiškios zonos pradžioje, nauji žodžių galvosūkiai, žmogus prieš žmogų, pokeris su tikimybių skydeliu,
kasdienė smegenų treniruotė ir protų dvikovos. Telefonas pirmiausia. Esami 81 žaidimas ir rekordai turi likti veikiantys.
Sąžiningumas: niekur nežadama, kad žaidimai didina IQ ar gydo; lygiai 1–6 – tik sunkumo skalė.

Kiekvieno etapo pabaigoje: `node test.js` visiems žaidimams + etapo testai → commit → push → svetainė atnaujinama tik jei testai praeina.

## Apžvalga: aiški pradžia telefone (šaka `claude/aiski-pradzia`)

Savininko pastaba: 390×800 ekrane pradinis puslapis buvo 36 ekranų, su dviem paieškomis, dviem „šiandien“ planais ir visu žaidimų sąrašu. Patikrinta versija lieka šakoje `claude/7-puslapiai`; `main` neliestas.

| 390×800 | Prieš | Po |
|---|---|---|
| Pradinio puslapio ilgis | 36,4 ekrano | 3,2 ekrano (360×640 – 4,0) |
| Paieškos laukai pradiniame | 2 | 1 (randa ir 42 būdus, ir žaidimus) |
| „Šiandien“ planai | 2 | 1 („Pradėk šiandien“: būdas ir vienas trumpas žaidimas) |
| Būdų puslapiai, kur „Pradėti“ matomas pirmame ekrane | `eq`, `aq`, `pq` – ne | visi 42 (ir 360×640) |

Pradinis puslapis (kairėje – prieš, dešinėje – po):

![Pradinis puslapis prieš ir po](vaizdai/pradzia.jpg)

Būdo puslapis su pagalbos bloku:

![Būdo puslapis prieš ir po](vaizdai/budas-eq.jpg)

- [x] Pradinis: „Pradėk šiandien“, 7 sritys, keliai į visus žaidimus, galvosūkius, žaidimus dviese, kortas, treniruotę, dvikovas, vaikų skyrių ir apžvalgą
- [x] Visų žaidimų sąrašas atskirame puslapyje `#zaidimai` (meniu „Žaidimai“)
- [x] Vienas dienos planas ir viena paieška
- [x] EQ ir AQ: 112 ir 116 123 matomi, kiti numeriai išskleidžiami. PQ: „Sustok, jei skauda…“, 112, „pirma pasitark su gydytoju“ ir „vaikams – tik su suaugusiuoju“ matomi visada, visos saugos taisyklės išskleidžiamos
- [x] Senos nuorodos (`#kakuro`, `#kortu`, `#pvp`, `#galvosukiai`) ir seni įrašai (`iq-v1`, `iq-sritys-v1`, `iq-savaite-v1`) veikia
- [x] Atskiras tikrintojas kaip naujas lankytojas (390×800 ir 360×640, šviesi ir tamsi tema) – rasta ir pataisyta: žaidimų sąrašo filtrai atrodė neveikiantys; sena paieška gadino filtrus; pradiniame ir paieškoje nebuvo pagalbos numerių; po pratimo nebuvo kelio į 2 žingsnį, kortelė nerodė „atlikta“; pirmu dienos žaidimu pasitaikydavo pokeris; „←“ iš žaidimo visada vedė į sąrašą; „1 dienų serija“, „per 6 dalių“; apžvalga skelbė „stipriausią sritį“ iš beveik nieko; po dvikovos „Baigti“ puslapis likdavo apačioje; meniu žodžiai 360 px sulipdavo

Testai: naujas `tests/aiski.js` (įtrauktas į `tests/visi.sh`). Esamas testas pakeistas vienoje vietoje: `tests/sritys-pradzia.js` tikrino, kad šiandienos būdas rodomas atskira savaitės eilute, o dabar jis yra „Pradėk šiandien“ kortelėje; testas tikrina, kad ji viena ir joje vienas būdas. Daugiau testų nekeista.

- 15:44 UTC: savininko patikra – `tests/lygiai.js` nepraėjo, nes perdarant pradinį dingo vidutinio sunkumo lygio eilutė (naujoje šakoje šio testo nebuvau paleidęs). Eilutė grąžinta prie patirties ir serijos, testas nekeistas. `tests/aiski.js` dabar per 366 dienas tikrina, kad dienos pasiūlyme nebūtų kortų žaidimo (pirmame šakos įraše jis galėjo pasitaikyti; nuo antro įrašo parenkama tik iš 8 trumpų).

- 16:35 UTC: pilnas `sh tests/visi.sh` šioje šakoje (kodas adb7caa) – VISI BLOKAI PRAĖJO.

Sprendimai (savininkas gali pakeisti):
- „Žaisti“ skiltyje palikti senieji zonų blokai; todėl pradinis yra 3,2, o ne 2 ekranų.
- Šiandienos žaidimas parenkamas tik iš 8 trumpų (`schulte`, `stroop`, `seka`, `kitoks`, `sekos`, `flanker`, `taskeliai`, `matrica`).
- „Apie 10 min.“ – apytikslis skaičius, su žmonėmis nematuotas.

## 0. Pagrindas
- [x] PLANAS.md (šis failas)
- [x] Branduolys: maršrutai `#galvosukiai`, `#pvp`, `#kortu`, `#treniruote`, `#dvikovos`; meniu nuorodos
- [x] Pradžios puslapyje trys aiškios zonos: **Galvosūkiai**, **Žmogus prieš žmogų**, **Kortos** (+ nuorodos į treniruotę ir dvikovas)
- [x] Žaidimų režimas „2 žaidėjai šiame įrenginyje“ branduolyje (`api.pvp`), be įtakos rekordams ir XP

## A. Zonos
### Galvosūkiai
- [x] Kryžiažodis (`kryziazodis`): lietuviškas žodynas su apibrėžimais, generatorius, 6 lygiai × 10 užduočių
- [x] Žodžių paieška / išbraukymai (`zodziupaieska`): teminiai žodžių sąrašai, 8 kryptys aukštesniuose lygiuose
- [x] Žodyno tikrinimas: rašyba, ilgiai, dublikatai, apibrėžimai neatskleidžia atsakymo
### Žmogus prieš žmogų (PvP)
- [x] Režimas „2 žaidėjai“: šachmatai, šaškės, barikada, reversi, keturi iš eilės, penki iš eilės, super kryžiukai, mankala, taškai ir langeliai, hex, nimas
- [x] Testai: legalūs ėjimai abiem žaidėjams, partija baigiasi, rezultatas be XP/rekordų
### Kortos
- [x] Pokeris (Texas Hold'em) prieš kompiuterius – tik mokomieji taškai, jokių pinigų
- [x] Išjungiamas tikimybių skydelis: laimėjimo tikimybė (equity), „outs“ – kiek kortų padeda, pot odds, ką verta daryti ir kodėl
- [x] Po partijos – klaidų apžvalga (sprendimai, prieštaraujantys tikimybėms)
- [x] Tikimybės: tikslus perrinkimas (turn/river) ir Monte Karlo (preflop/flop); testai su žinomomis reikšmėmis (pvz. AA prieš KK ≈ 81–82 %)
- [x] Durniaus tikimybių skydelis: likusios kortos ir koziriai, tikimybė, kad priešininkas gali mušti, patarimas; klaidos po partijos

## B. Smegenų treniruotė visiems
- [x] 5 sritys: atmintis, erdvinis mąstymas, skaičiavimas, logika, dėmesys ir greitis
- [x] Kiekvienai – trumpa kasdienė treniruotė (~3 min), prisitaikantis sunkumas (laiptelių metodas)
- [x] Pažangos grafikas pagal sritį ir dieną; sąžiningas paaiškinimas, ką tai rodo ir ko ne

## C. Protų dvikovos
- [x] Abu gauna tą patį uždavinį, laimi pirmas teisingai atsakęs; bent po vieną dvikovą kiekvienai iš 5 sričių
- [x] Lygio išlyginimas (vaikas prieš suaugusįjį): kiekvienam žaidėjui atskiras lygis, pradžios pranašumas ir taškų tikslas
- [x] 1 etapas: viename telefone (ekranas padalytas pusiau, viršutinė pusė apversta) ir prieš kompiuterį
- [x] 2 etapas: dviem įrenginiais su kambario kodu per artefaktų `room` galimybę
  - Apribojimas (sąžiningai): veikia tik prisijungusiems „Claude“ naudotojams, su kuriais artefaktu pasidalinta kvietimu;
    lankytojai per viešą nuorodą prisijungti negali – jiems rodomas aiškus pranešimas ir siūlomas vieno telefono režimas.

## Išleidimų žurnalas
- 2026-12-21 (6): telefono juostos pataisos (pavadinimas ir būsena visi, patarimas tik kartą) – visas `sh tests/visi.sh` praėjo, svetainė atnaujinta, `dist/` perrinktas.
- 2026-12-21 (5): 110 žaidimų (26 nauji), 18 dvikovų tipų, kortų ženklai ≥ 12 px, lietimo plotai ≥ 28 px – visas `sh tests/visi.sh` praėjo, svetainė atnaujinta, `dist/` perrinktas (viešai netalpintas).
- 2026-12-21 (4): savarankiška versija `dist/` su WebRTC dvikova ir šachmatais, šaškėmis, barikada dviem telefonais (patikrinta dviem naršyklės kontekstais); Claude svetainėje atnaujinti dvikovų ir PvP failai (tinklo režimas ten nerodomas) – visi testai praėjo. `dist/` viešai netalpinta.
- 2026-12-21 (3): vieta žaidimui telefone (viena juosta ≤ 56 px + lapas iš apačios; šachmatai, pokeris, kryžiažodis telpa 390×800 ir 360×640) – visi testai praėjo, svetainė atnaujinta.
- 2026-12-21 (2): kryžiažodis, žodžių paieška, 2 žaidėjų režimas 11 žaidimų, protų dvikovos; deklaruota `room` galimybė – visi testai praėjo (`sh tests/visi.sh`), svetainė atnaujinta.
- 2026-12-21 (1): zonos, pokeris su tikimybių skydeliu, durniaus skydelis, smegenų treniruotė – visi testai praėjo (`sh tests/visi.sh`), svetainė atnaujinta.

## Testai ir išleidimas
- [x] `node test.js` – visi žaidimai be JS klaidų
- [x] Etapų testai (žodynas, PvP, tikimybės, treniruotė, dvikovos) ir ekrano nuotraukos 360 px / tamsus režimas
- [x] Esamų rekordų (localStorage `iq-v1`) suderinamumo testas
- [x] Commit + push po kiekvieno etapo; svetainė atnaujinama tik po sėkmingų testų

## Liko / žinomi apribojimai
- Dvikova dviem įrenginiais išbandyta tik su imituotu kambariu (`tests/dvikovos-net.js`); tikrame „room“ kanale dar nepatikrinta – reikia dviejų pakviestų prisijungusių naudotojų.
- Viešos nuorodos lankytojai dviem įrenginiais žaisti negali (platformos apribojimas) – jiems siūlomas vieno telefono režimas.
- Lygių sunkumas ir handicap'o laikai įvertinti simuliacijomis, ne su žmonėmis.

# Antra iteracija (valandinės patikros prašymai)

## D. Vieta žaidimui telefone
- [x] Žaidžiant telefone viršus ≤ 110 px: viena eilutė (atgal, pavadinimas, būsena, meniu mygtukas); svetainės antraštė paslepiama
- [x] Lygis, užduotys 1–10, režimas, taisyklės, „Iš naujo“ – lape iš apačios (bottom sheet)
- [x] Šachmatų lenta, pokerio stalas (su veiksmų mygtukais) ir kryžiažodis su klaviatūra telpa be slinkimo 390×800 ir 360×640
- [x] Testas `tests/telpa.js` (viršaus aukštis visiems žaidimams + trijų žaidimų tilpimas) įtrauktas į `tests/visi.sh`

## E. Dvikova dviem telefonais visiems (savarankiška versija)
- [x] `dist/` – savarankiška statinė versija (bet kuriam statiniam talpinimui), surenkama `build-dist.sh`
- [x] Tiesioginis WebRTC ryšys be serverio ir paskyrų: pasiūlymas ir atsakymas perduodami nuoroda arba QR (QR kuriamas vietoje)
- [x] Dvikovos per WebRTC (tas pats protokolas kaip „room“)
- [x] Testas su dviem atskirais naršyklės kontekstais
- [x] Sąžiningai aprašyta, kuriuose tinkluose be tarpinio (TURN) serverio gali neveikti
- [x] Viešai nieko netalpinama – sprendžia savininkas

## F. PvP per tą patį ryšį
- [x] Šachmatai, šaškės, barikada – kiekvienas savo telefone (ėjimai siunčiami tiesioginiu ryšiu)
- [x] Testai: pilna partija per du kontekstus, atsijungimo ir prisijungimo atvejai

## G. Užbaigimas (valandinė patikra Nr. 2)
- [x] Tinklo režimu ryšio juosta sumažinta: šachmatų, šaškių ir barikados lentos telpa be slinkimo 390×800 ir 360×640 (`tests/p2p-puse-telpa.js`, kviečiamas iš `tests/telpa.js`)
- [x] Šeimininkas renkasi pusę arba „Atsitiktinai“; svečias gauna priešingą (žinutė perduodama net jei ateina anksčiau, nei svečias pasiruošęs)
- [x] `dist/README.md`: savininko patikros sąrašas dviem tikriems telefonams (iPhone Safari ir Android Chrome)
- Talpinimo vietą renkasi savininkas; `dist/` viešai netalpinta.

# Trečia iteracija: klaidos, aukštesni reikalavimai, 84 → 110 žaidimų

## Klaidos
- [x] Kortų kampų ženklai ≥ 12 px visuose kortų žaidimuose (buvo 7,7–10,8 px), kontrastas ≥ 4,5
- [x] Kryžiažodžio klavišai ir krypties mygtukas, Nimo degtukai – lietimo plotas ≥ 28 px
- [x] Testas `tests/liecimas.js` (visi žaidimai, 360×640): mygtukai ≥ 28 px, kortų ženklai ≥ 12 px
- [x] Nauja kategorija „Erdvinis mąstymas“ (rotacija, labirintas perkelti iš „Žodžių“)

## Nauji žaidimai (partijomis; po kiekvienos – testai, commit, push)
Kiekvienam: 6 lygiai × 10 užduočių, taisyklės, tilpimo testas (360×640 ir 390×800), išsprendžiamumo testas.
- [x] A. Atmintis +6: vietos, veidai, istorija, trukdziai, marsrutas, pirkiniai
- [x] B. Erdvinis mąstymas +4: isklotine, pjuvis, kitapuse, tangramas; Žodžiai +2: grandine, sinonimai
- [x] C. Klausa +2: garsokryptis, akordai; Judesys +2: sekimas, takelis
- [x] D. Dėmesys +3: paieska, pokyciai, perjungimas; Skaičiai +3: skaiciutiese, trupmenos, graza
- [x] E. PvP +4: go (9×9), nardai (be statymų), kinsaskes (kiniškos šaškės), vilkas (vilkas ir avys)
- [x] F. Protų dvikovos: užduočių tipų +30 % ir bent 3 tipai kiekvienai iš 5 sričių; per 20 raundų iš eilės užduotys nesikartoja

## Kuo skiriasi nauji žaidimai (po vieną sakinį)
- **vietos (Kur kas buvo?)** – atkuri ne raštą ar seką, o konkrečių daiktų vietas kambaryje; vertinama pagal atstumą nuo tikrosios vietos.
- **veidai (Veidai ir vardai)** – susieji sugeneruotus (ne tikrų žmonių) veidus su vardais ir profesijomis, teste reikia atskirti naujus labai panašius veidus.
- **istorija (Istorijos detalės)** – skaitai rišlų lietuvišką tekstą ir atsakai, kas, ką, kada, kiek ir kokia tvarka; aukštuose lygiuose – po trukdžio.
- **trukdziai (Poros su trukdžiais)** – išmoksti du porų sąrašus su tais pačiais pirmaisiais žodžiais (A–B, A–C) ir neturi jų supainioti.
- **marsrutas (Maršrutas)** – pakartoji kelią gatvių tinkle žingsnis po žingsnio; IQ 150 lygyje žemėlapis pasuktas ar apverstas, orientuojiesi pagal orientyrus.
- **pirkiniai (Pirkinių sąrašas)** – prekes atsimeni laisvai, rinkdamasis iš lentynos su prasme artimais masalais; nuo IQ 135 svarbi ir tvarka.
- **isklotine (Kubo išklotinė)** – mintyse sulanksti plokščią išklotinę į kubą ir seki, kur atsiduria kiekviena siena ir kaip pasisuka jos piešinys.
- **pjuvis (Pjūvis)** – užuot sukus figūrą, įsivaizduoji, kokia tikrosios formos figūra lieka perpjovus kūną plokštuma.
- **kitapuse (Vaizdas iš kitos pusės)** – kubelių statinį „apeini“ mintyse ir randi projekciją iš priekio, šono, galo ar viršaus, arba atkuri statinį iš trijų vaizdų.
- **tangramas (Tangramas)** – laisvas dėliojimas: 7 dalis tempi, suki po 45° ir apverti, kol jos tiksliai užpildo siluetą.
- **grandine (Žodžių grandinė)** – keiti žodį po vieną raidę per tikrus žodžius iki tikslinio, planuodamas kelią žodyne.
- **sinonimai (Sinonimai ir antonimai)** – tikrinamos reikšmės: sinonimai, antonimai, netinkantis žodis ir žodžio reikšmė sakinyje.
- **garsokryptis (Garso kryptis)** – erdvinė klausa: su ausinėmis nustatai, iš kurios pusės sklido garsas, o aukštesniuose lygiuose – iš kur į kur jis judėjo.
- **akordai (Akordai ir intervalai)** – atpažįsti vienu metu skambančių garsų santykius (mažoras, minoras, intervalai, septakordai), ne vieno tono aukštį ar melodiją.
- **sekimas (Sekimas)** – nepertraukiamai seki judantį taikinį pirštu 20–30 s; vertinamas laikas ant taikinio, ne pavieniai paspaudimai.
- **takelis (Takelis)** – vedi tašką vingiuotu tuneliu neliesdamas sienų (vairavimo dėsnis); tunelis kaskart naujas ir visada pravažiuojamas.
- **paieska (Vizualinė paieška)** – taikinys skiriasi tik požymių deriniu, atsakai „yra / nėra“ (pusėje bandymų jo nėra) ir pamatai savo paieškos nuolydį ms/objektą.
- **pokyciai (Pokyčių aklumas)** – dvi scenos versijos mirksi su tuščiu kadru tarp jų, o tu randi vienintelį pasikeitusį objektą.
- **perjungimas (Užduočių perjungimas)** – tą patį skaičių vertini pagal užuominos taisyklę, o žaidimas matuoja perjungimo kainą milisekundėmis.
- **skaiciutiese (Skaičių tiesė)** – skaičiaus neskaičiuoji, o padedi žymeklį ant tiesės, kurioje pažymėti tik galai; vertinama klaida procentais.
- **trupmenos (Trupmenos)** – lygini, suprastini, rikiuoji trupmenas, mišriuosius skaičius, dešimtaines ir procentus; kiekvienas klausimas turi vieną teisingą atsakymą.
- **graza (Grąža)** – sumą sudedi mažiausiu eurų monetų ir banknotų skaičiumi iš ribotos kasos, kur „didžiausias pirmiausia“ kartais neveikia.
- **Protų dvikovos:** 18 užduočių tipų (buvo 8): Skaičiavimas 4 (mintinis, trūkstamas skaičius, kuris didžiausias, kiek kainuos), Atmintis 4 (skaičių seka, langelių raštas, kurio nebuvo, kur buvo), Erdvinis 3 (pasukta figūra, veidrodis, kubo išklotinė), Logika 3 (kas toliau, kuris netinka, matrica), Dėmesys 4 (suskaičiuok, spalvų spąstai, kryptis, rask kitokį); per 20 raundų iš eilės uždavinys nesikartoja (patikrinta 48 800 raundų).
- **go (Go 9×9)** – vienintelis žaidimas, kuriame laimima apsupant plotą: kertamos grupės be kvėpavimų, pabaigoje žaidėjai pažymi negyvas grupes ir skaičiuojamas plotas.
- **nardai (Nardai)** – stalo žaidimas su kauliukais, kur kiekvienas ėjimas – rizikos ir tikimybių vertinimas (lenktynės, kirtimas, baras, išvedimas); be dvigubinimo kauliuko ir be statymų.
- **kinsaskes (Kiniškos šaškės)** – nieko nekertama: laimi tas, kas geriau naudojasi visų figūrėlių „laiptais“ šuolių grandinėms žvaigždės lentoje.
- **vilkas (Vilkas ir avys)** – nelygių jėgų žaidimas (4 avys prieš 1 vilką su skirtingomis taisyklėmis), išspręstas iki galo; galima rinktis pusę.

## Juostos pataisos (patikra)
- [x] Patarimas „Lygis, užduotys ir taisyklės – mygtuke ☰“ rodomas tik vieną kartą per visą naudojimą ir juostos viduje (neuždengia klausimo ar lentos)
- [x] Telefono juosta: pavadinimas visas pirmoje eilutėje, būsena – antroje mažoje (iki 2 eilučių), juosta ≤ 56 px; `tests/telpa.js` tikrina visus 110 žaidimų prieš ir po pradžios

# Ketvirta iteracija: 7 lavinimo puslapiai (šaka `claude/7-puslapiai`, pradėta 2026-12-28)

Tikslas: 7 atskiri puslapiai, kiekviename 6 skirtingi treniravimo būdai (iš viso 42). Terminas: 2026-12-28 13:45 UTC.
Į `main` suliejama tik tada, kai savininkas (per savo pokalbį) parašo, kad patikrino.

Taisyklės kiekvienam būdui: kas tai ir kodėl; žingsniai; interaktyvus pratimas su 6 lygiais; 14 dienų planas;
pažangos matavimas; dažnos klaidos; įrodymų stiprumas; ≥ 2 atverti tikri šaltiniai su nuoroda ir data; ko nepatikrinta – „nepatikrinta“.
Niekur nežadama, kad svetainė pakels IQ ar EQ arba gydys. SQ, AQ, CQ, PQ, MQ nėra tokie pripažinti matai kaip IQ.

## 42 būdai

| Puslapis | Nr. | Būdas (id) | Pratimo mechanika |
|---|---|---|---|
| IQ loginis mąstymas (`iq.html`) | 1 | Induktyvus samprotavimas (`desningumai`) | matricos dėsnis: rinktis trūkstamą langelį |
| | 2 | Mintinis sukimas (`sukimas`) | pasukta ar veidrodinė figūra |
| | 3 | Sąlyginė logika (`salygos`) | pažymėti korteles, kurias būtina apversti |
| | 4 | Darbinė atmintis n-atgal (`natgal`) | srautas: spausti, kai sutampa |
| | 5 | Prisiminimo praktika (`prisiminimas`) | laisvas atgaminimas rašant |
| | 6 | Paskirstytas kartojimas (`kartojimas`) | kortelės Leitnerio dėžutėse |
| EQ emocinis (`eq.html`) | 1 | Emocijų atpažinimas (`veidai`) | veido išraiška → emocija |
| | 2 | Tikslus įvardijimas (`ivardijimas`) | trijų žingsnių susiaurinimas ir sakinys |
| | 3 | Perkainojimas (`perkainojimas`) | minčių rūšiavimas į grupes |
| | 4 | Dėmesingas kvėpavimas (`kvepavimas`) | kvėpavimo ritmas ir iškvėpimų skaičiavimas |
| | 5 | Išraiškingas rašymas (`rasymas`) | rašymas su laikmačiu |
| | 6 | Atjauta sau (`atjauta`) | atsakymo sudėjimas iš trijų dalių |
| SQ socialinis (`sq.html`) | 1 | Aktyvus klausymasis (`klausymas`) | šakotas pokalbis |
| | 2 | Tęstiniai klausimai (`klausimai`) | rašyti klausimą, tikrina taisyklės |
| | 3 | Paklausk, o ne spėk (`paklausk`) | riboti klausimai ir spėjimo slankikliai |
| | 4 | „Aš“ teiginiai (`as-teiginiai`) | dėlioti dalis į eilę |
| | 5 | Atsakas į gerą naujieną (`naujienos`) | 2×2 lentelė |
| | 6 | Pirmas žingsnis pokalbyje (`uzkalbink`) | prognozė, pokalbio grandinė, užduotis |
| AQ atkaklumas (`aq.html`) | 1 | Jeigu–tai planai (`jeigu-tai`) | signalo ir atsako reakcijos pratimas |
| | 2 | WOOP (`woop`) | keturių žingsnių vedlys |
| | 3 | Augimo nuostata (`augimas`) | frazės perrašymas |
| | 4 | Skaidymas ir stebėjimas (`zingsniai`) | tikslo medis ir varnelės |
| | 5 | Pirma pabandyk (`bandymai`) | galvosūkis prieš paaiškinimą |
| | 6 | Įtampos perkainojimas (`itampa`) | skaičiavimas laikui su įsivertinimu |
| CQ kūrybiškumas (`cq.html`) | 1 | Alternatyvūs panaudojimai (`panaudojimai`) | idėjų sąrašas laikui |
| | 2 | Tolimos asociacijos (`asociacijos`) | jungiantis žodis |
| | 3 | Kūryba su apribojimais (`apribojimai`) | rašymas su gyvu tikrinimu |
| | 4 | Inkubacija (`inkubacija`) | dvi fazės su pertrauka |
| | 5 | SCAMPER (`scamper`) | septynių klausimų kortos |
| | 6 | Analogijos (`analogijos`) | struktūros porų jungimas |
| PQ kūnas (`pq.html`) | 1 | Ėjimas (`ejimas`) | ritmo metronomas |
| | 2 | Jėgos pratimai (`jega`) | serijos ir poilsis |
| | 3 | Pusiausvyra (`pusiausvyra`) | laikyti ir matuoti |
| | 4 | Miego ritmas (`miegas`) | laikų įvedimas ir skaičiavimas |
| | 5 | Raumenų atpalaidavimas (`atpalaidavimas`) | įtempk ir atleisk pagal kūno schemą |
| | 6 | Sėdėjimo pertraukos (`pertraukos`) | dienos laiko juosta |
| MQ moralinis sprendimas (`mq.html`) | 1 | Dilemos svarstymas (`dilemos`) | argumentų svorių vertinimas |
| | 2 | Priešingos pusės stiprinimas (`priesinga`) | stipriausio prieštaravimo paieška |
| | 3 | Nežinojimo šydas (`sydas`) | išteklių dalijimas nežinant vaidmens |
| | 4 | Nuoseklumo patikra (`nuoseklumas`) | veikėjų sukeitimas |
| | 5 | Stebėtojo laiptai (`stebetojas`) | penkių pakopų sprendimas |
| | 6 | Žvilgsnis iš šalies (`atstumas`) | „aš“ ir „draugas“ palyginimas |

## Etapai
- [x] Karkasas (`sritys/`), 7 kortelės pradžios puslapyje, `build-dist.sh`, testas `tests/sritys.js`
- [x] IQ puslapis (6/6) – visi 6 lygiai pereinami teste
- [x] EQ puslapis (6/6), pagalbos numeriai patikrinti oficialiuose puslapiuose
- [x] SQ puslapis (6/6)
- [x] AQ puslapis (6/6)
- [x] CQ puslapis (6/6)
- [x] PQ puslapis (6/6)
- [x] MQ puslapis (6/6)
- [x] Visas `sh tests/visi.sh` (seni 110 žaidimų ir rekordai)

## Žurnalas ir sprendimai
- 07:48 UTC – darbas perimtas. Šaka `claude/7-puslapiai` nuo `main` (3a61d63).
- 07:55 UTC – sprendimas: puslapiai `iq.html` … `mq.html` šaknyje, bendri failai `sritys/`; nauja pažanga saugoma atskirai (`iq-sritys-v1`), `iq-v1` neliečiamas.
- 07:55 UTC – sprendimas: šaltiniai tikrinami per PubMed santraukas (ir oficialius puslapius); puslapyje nurodoma, kas buvo atverta (santrauka ar puslapis), ne visas straipsnis.
- 08:00 UTC – karkasas ir IQ puslapis paruošti; `node tests/sritys.js iq` praėjo (6 būdai × 6 lygiai). Rasta sena klaida: telefone meniu nuoroda „Apžvalga“ buvo už ekrano – meniu dabar lūžta į dvi eilutes.
- 08:08 UTC – EQ puslapis paruoštas; testas praėjo (6×6). Pagalbos numeriai patikrinti 112.lt, viltieslinija.lt, jaunimolinija.lt, vaikulinija.lt, pagalbosmoterimslinija.lt. Vaikų linijos darbo valandų puslapyje nerasta – jų nenurodau.
- 08:12 UTC – SQ puslapis paruoštas; testas praėjo (6×6). Huang ir kt. 2017 straipsniui 2025 m. paskelbta pataisa – nurodyta. Pridėtas tests/sritys-logika.js (rado, kad \b neatpažįsta lietuviškų raidžių – pataisyta).
- 08:15 UTC – AQ puslapis paruoštas; testas praėjo (6×6), uždavinių atsakymai perskaičiuoti atskirai. Prieš įkeliant pataisytas Kapur 2023 aprašymas (buvo parašytas neatsiverčius santraukos).
- 08:21 UTC – CQ puslapis paruoštas; testas praėjo (6×6). Kai kurie CQ šaltiniai yra iš ERIC (skaitytos santraukos), ne iš PubMed; ten, kur įrodymai silpni ar prieštaringi, taip ir parašyta (pvz., SCAMPER tyrimas su gabiais mokiniais poveikio nerado).
- 08:38 UTC – PQ puslapis paruoštas; testas praėjo (6×6). Turinio testas rado begalinį ciklą „Sėdėjimo pertraukų“ susitikimų parinkime – pataisyta prieš įkeliant. Miego valandų skaičius cituojamas tik iš NHLBI puslapio (konsensuso santraukoje jo nėra). Jokių dietų, kalorijų, svorio tikslų.
- 08:42 UTC – MQ puslapis paruoštas; testas praėjo (6×6). Dilemos be teisingo atsakymo ir be politikos; prie „stebėtojo“ būdo pridėti pagalbos numeriai; penkių žingsnių modelio pirminis šaltinis pažymėtas „nepatikrinta“. Kelių iš atminties spėtų PubMed numerių patikra parodė, kad jie veda į kitus straipsnius – į puslapį pateko tik atsiversti.
- 08:45 UTC – nepriklausoma faktų patikra (95 šaltinių įrašai pagal santraukas): pataisyti 22 teiginiai, trys įrodymų įverčiai sumažinti.
- 09:00 UTC – nepriklausoma lietuvių kalbos peržiūra: pritaikyta 148 pataisų.

## Užduotis Nr. 1 (09:00 UTC): gilinimas

Kiekvienam iš 42 būdų ~1500 žodžių (7 suskleidžiami skyriai, pratimas viršuje), atviri pilni tekstai, pratimų bankai ≥ 3× ir be pasikartojimų per 10 kartų (tikrina testas), nauji teiginiai – atskiram tikrintojui. Po vieną puslapį.

- [x] Gilinimas: IQ
- [x] Gilinimas: EQ
- [x] Gilinimas: SQ
- [x] Gilinimas: AQ
- [x] Gilinimas: CQ
- [x] Gilinimas: PQ
- [x] Gilinimas: MQ
- 09:09 UTC – 09:09 UTC: IQ gilinimas – 6 būdai po 1615–1887 žodžius (skaičiuota visas būdo puslapis); pilnai skaityti 2 šaltiniai; bankai: sąlygos 5–6 → 49 situacijos ir generatoriai, žodžiai 52 → 354, kortelės 52 → 423 + atvirkštinės; matricos ir figūros 10 kartų iš eilės nesikartoja. Pataisyta: „Pagal amžių“ ir „Klausimai“ buvo rodomi kaip [object…].
- 09:22 UTC – 09:22 UTC: visas tests/visi.sh praėjo (exit 0, 110 žaidimų). EQ gilinimas – 6 būdai po 1501–1520 žodžių; pilnai skaityti 5 šaltiniai; bankai: veidai generuojami su skirtingais bruožais, perkainojimo kortelės 48 → 431 teiginys, atjautos situacijos 6 → 60, rašymo temos 6 → 72, jausmų žodžiai 36 → 72.
- 09:37 UTC – SQ išplėstas (1504–1528 žodžiai būdui). Bankai: po 10 pokalbių lygiui, 60 teiginių, 32 konfliktai, 30 naujienų (120 atsakų), 60 užkalbinimo scenų, „Paklausk“ situacijos generuojamos iš 14 temų. Atversti pilni tekstai: PMID 29796350, 39268439; kitų – santraukos. IQ ir EQ tikrintojo pataisos pritaikytos (cc1173b).
- 09:45 UTC – AQ išplėstas (≥1500 žodžių būdui). Bankai: 48 planai, 40 pašalinių signalų, 67 frazės, 26 tikslai, 30 tariamų žingsnių; uždaviniai generuojami (6 šeimos, tikrinami perrenkant). Atversti pilni tekstai: PMID 34054628, 31391586, 37188689, 38575696, 29903782; kitų – santraukos.
- 09:46 UTC – AQ: „Pirma pabandyk“ tekstas papildytas iki 1500 žodžių ribos (ankstesnis commit išsiųstas su 1498).
- 09:55 UTC – CQ išplėstas (≥1500 žodžių būdui). Bankai: 91+ daiktas, 79 žodžių trejetai, 40+40 tiltų žodžių, 90+ privalomų žodžių, temos, 60 inkubacijos klausimų, 41 SCAMPER daiktas, 52 analogijos ir 52 pašaliniai variantai. Atversti pilni tekstai: PMID 25400565, 34140408, 24782742; ERIC ir kiti – santraukos.
- 10:03 UTC – Patikra Nr. 1 ištaisyta: (1) nuorodos į žaidimus 14 būdų puslapių buvo matomos kaip tekstas (el() suplokštindavo tik vieną lygį); CQ rodė į neegzistuojančius zodis ir anag – dabar zodle ir anagramos; (2) telefone „Pradėti“ buvo 1,5–2 ekranai žemiau – dabar „Į pratimą“ pirmame ekrane, skyrių mygtukai suskleistame „Turinyje“, pratimas iškart po įspėjimo, pagalbos blokas sutankintas (112 matomas). Testai papildyti abiem dalykais. 1500 žodžių testas skaičiuoja visą būdo puslapį (su antraštėmis, šaltiniais ir įspėjimais).
- 10:06 UTC – PQ: ilgas turinys (1501–1581 žodžių būdui), 14 judesių ir užuominų bankai. Judesiai jėgos pratime sąmoningai kartojasi (sukasi eile). Atversti pilni tekstai: 29858465, 33239350, 35228201, 25454674, 42625730, 35147898, 36044424. Atskiro tikrintojo patikra – dar po MQ. Testai: sritys-logika, sritys.js pq praėjo.
- 10:09 UTC – SQ/AQ/CQ atskiro tikrintojo patikra: pataisytos visos 59 rastos tikros klaidos (faktai pertikrinti pilnuose tekstuose: Olson r = 0,13, Yeager 33→36 % žvalgomoji analizė, Kapur ribos, „aš“ pavyzdžio citata; kalba, bankų dviprasmybės, saugos frazės) ir dauguma sprendimo klausimų; pridėtos „visas tekstas“ žymos AQ ir SQ šaltiniams. Testai: sritys-logika, sritys.js sq aq cq praėjo.
- 10:19 UTC – MQ: ilgas turinys (1508–1524 žodžių būdui) ir didesni bankai (26 dilemos, 42 teiginiai, 22 dalybos, 84 poelgių poros, 33 pagalbos scenarijai, 30 ginčų); stebėtojo lygiai dabar trys temų grupės su spaudimu lyginiuose lygiuose. Atversti pilni tekstai: 31719198 (PMC); kiti MQ šaltiniai – santraukos. Testai: sritys-logika, sritys.js mq praėjo. Atskiro tikrintojo patikra PQ ir MQ – vykdoma.
- 10:32 UTC – PQ ir MQ atskiro tikrintojo patikra: pataisytos visos 77 rastos klaidos (faktų patikslinimai: PSO senjorams, NHLBI >9 val., aklinimo sakinys; 112 bandomųjų skambučių nekviesti; MQ dalybų vaidmenys – žmonės, ne daiktai; kalba) ir dalis sprendimo klausimų. Testai: sritys-logika, sritys.js pq mq praėjo.
- 11:00 UTC – Pilnas `sh tests/visi.sh` praėjo (EXIT 0, 110 žaidimų) su 018eacb kopija; vėlesnius PQ/MQ teksto taisymus (f790785) patikrino sritys-logika ir sritys.js.

## Užduotis Nr. 3 (10:45 UTC): naujoko akimis
- [x] Naujoko perėjimas: atskiras tikrintojas 360×640 pereina 42 pratimus, svarbiausios vietos pataisytos (testas tests/sritys-naujokas.js)
- [x] Teksto pratimai nebegiria už beprasmį tekstą (testas tests/sritys-tekstas.js)
- [x] Pradžioje „Mano savaitė“ ir paieška per 42 būdus (testas tests/sritys-pradzia.js)

Sprendimai:
- Beprasmis tekstas: pirmą kartą švelniai perklausiama, antrą kartą tas pats tekstas priimamas (žmogus neblokuojamas), o rezultatas pasako, kad toks bandymas nieko nerodo. Atpažinimas paprastas (tuščia, raidžių kratinys, kartojimasis), todėl kai kurį kratinį praleis.
- „Mano savaitė“: kiekvienai sričiai parenkamas seniausiai ar dar niekada bandytas būdas; planas 7 dienas nesikeičia ir saugomas atskirai (iq-savaite-v1). iq-sritys-v1 tik skaitomas, iq-v1 neliečiamas.
- Pradžioje patamsinta „Žmogus prieš žmogų“ kortelės spalva: baltas tekstas turėjo tik 3,1 kontrastą.

Naujoko perėjimo radiniai (visi 42 pratimai pereiti iki rezultato):
- Pataisyta: po „Toliau“ naujas ekranas likdavo virš matomos srities; „Enter“ mesdavo JS klaidą (cq); eq#ivardijimas 1 lygio tuščias žingsnis; po atsakymo paaiškinimas ir „Toliau“ už ekrano; teisingas atsakymas nepasakomas žodžiais; tylūs ar tuštumą už klaidą skaičiuojantys mygtukai; pusiausvyros bakstelėjimas įrašydavo 0 s; neaiškūs rezultatai ir užrašai (K/D, „pašalinis klausimas“ ir kt.).
- Palikta: sq#uzkalbink kaimynas neatsako tarp replikų (reikėtų naujo turinio); aq#itampa antraštėje nerodomas mažėjantis laikas (rodo juosta); telefono klaviatūra netikrinta tikrame įrenginyje.
- 11:24 UTC – Užduotis Nr. 3 baigta: sritys.js (7 puslapiai, 6 lygiai), sritys-logika, sritys-tekstas, sritys-pradzia ir sritys-naujokas praėjo; docs/ perrinkta.

## Užduotis Nr. 4 (11:55 UTC): vientisumas
- [x] Ribinės įvestys: miego laikai ir minutės, dalybos, skaičių laukai (tests/sritys-ribos.js)
- [x] Įrodymų žymos peržiūrėtos vienodais kriterijais (atskiras tikrintojas); kriterijai parašyti puslapiuose
- [x] PQ saugos eilutė kiekviename pratime
- [x] Viskas atliekama klaviatūra, matomas fokusas (tests/sritys-klaviatura.js)
- [x] aq#itampa laikas ir skaičiumi
- [x] docs/NEPATIKRINTA.md (šaltinis – NEPATIKRINTA.md šaknyje, kopijuoja build-dist.sh)

Sprendimai:
- Nuleista 10 žymų: tikrintojas siūlė 9, o „pusiausvyra“ (paskutinė „stiprūs“, ribinė) nuleista pagal taisyklę „abejojant – žemesnė“. Dabar: 0 stiprių, 20 vidutinių, 22 silpnos. Tikrintojo siūlytų naujų šaltinių, kurie kai kurias žymas grąžintų į „stiprūs“, nepridėjau: patys jų neskaitėme.
- Pastaba savininkui: senoji dalis vadina lygius „IQ 90–150“ ir rodo „treniruočių IQ lygį“; tai neišmatuota skalė. Nekeičiau.
- 12:06 UTC – Užduoties Nr. 4 pakeitimai įrašyti; testai paleisti.
- 12:18 UTC – Ant galutinio kodo (594a87f) praėjo sritys-logika, sritys (7 puslapiai, 6 lygiai, 142 nuorodos), tekstas, pradžia, naujokas, ribos, klaviatūra (42) ir test-compat. Pilnas tests/visi.sh dar vyksta.
- 12:47 UTC – Pilnas tests/visi.sh (kopija prieš 594a87f): 110 žaidimų ir visi blokai praėjo, išskyrus du: naujoko testą (3; tos klaidos pataisytos 594a87f ir testas praėjo) ir p2p-dist (leido tik vieną .md dist kopijoje; testas pritaikytas NEPATIKRINTA.md ir praėjo). Pastaba: visi.sh baigiasi EXIT 0 net nepavykus blokui, todėl skaityti kiekvieno bloko eilutę.
- 12:54 UTC – Patikros kas pusvalandį (iki 13:45). Ratas 1: nauja tests/sritys-ekranai.js (pratimų vidiniai ekranai, abi temos) – pirmas ėjimas 2397 ekranų be klaidų; antro apsilankymo dalis dar tikrinama. tests/visi.sh dabar baigiasi klaida ir išvardija nepavykusius blokus (visas rinkinys su juo dar nepaleistas).
- 12:56 UTC – Ratas 1 baigtas: patikra pagauna tyčia įterptas klaidas (5 iš 5); su antru apsilankymu 3609 ekranai be klaidų. Paleistas pilnas rinkinys su nauju visi.sh.

## Užduotis Nr. 5 (patikra Nr. 3, c6dd3ca): be naujų funkcijų

- [x] tests/visi.sh blokų rezultatai įrašyti (žr. žemiau)
- [x] eq#veidai: plaukų linijos nebekerta veido kontūro (buvo 2 iš 4 variantų; dabar mažiausias tarpas 4,2 vnt.)
- [x] docs/ perrinkta, NEPATIKRINTA.md atnaujintas, commit ir push iki 13:40 UTC

- 13:02 UTC – Po veidų pataisymo praėjo sritys.js eq (6 lygiai), ekranai eq (683), klaviatūra eq, sritys-logika.

Pilnas tests/visi.sh (kopija 12:57 UTC, prieš veidų pataisymą), tarpinė būsena 13:20 UTC – baigti blokai, nesėkmių nematyti; demskai2-ui ir tolesni dar vyksta:
  - test-compat: ok     suderinamumas: seni rekordai išlieka ir rodomi
  - dvikovos2-gen: VISI TESTAI PRAĖJO
  - dvikovos2-telpa: VISI TESTAI PRAĖJO
  - pokeris-vertinimas: eval tests: 61 checks, 0 failed; random compared 200000
  - pokeris-tikimybes: equity tests: 25 checks, 0 failed
  - durnius-tikimybes: durnius prob tests: 3268 checks, 0 failed; brute-force cases 2561 max err 1.1e-16 no-peek swaps 352
  - treniruote-gen: VISKAS GERAI: 16 tipai × 5 juostos × 1000 užduočių
  - treniruote-stair: VISI LAIPTELIŲ TESTAI PRAĖJO
  - zodziai-dict: Žodynas be klaidų
  - zodziai-gen: Visi kryžiažodžiai teisingi
  - zodziai-ws: Visos žodžių paieškos teisingos
  - dvikovos-gen: VISI TESTAI PRAĖJO
  - dvikovos-split: VISI TESTAI PRAĖJO
  - dvikovos-cpu: VISI TESTAI PRAĖJO
  - dvikovos-nonet: VISI TESTAI PRAĖJO
  - dvikovos-net: VISI TESTAI PRAĖJO
  - pvp: VISI PVP TESTAI PRAĖJO
  - pvp: OK   JS klaidų nėra
  - pvp: OK   JS klaidų nėra
  - p2p-qr: VISI TESTAI PRAĖJO
  - p2p-dist: VISI TESTAI PRAĖJO
  - p2p-dvikova: VISI TESTAI PRAĖJO
  - p2p-pvp-zaisti: VISI TESTAI PRAĖJO
  - atmintis2-spr: ATMINTIS2 GENERATORIŲ TESTAI PRAĖJO
  - atmintis2-ui: ATMINTIS2 SĄSAJOS TESTAI PRAĖJO
  - erdve2-spr: ERDVE2 GENERATORIŲ TESTAI PRAĖJO
  - erdve2-ui: ERDVE2 SĄSAJOS TESTAI PRAĖJO
  - pojuciai2-spr: POJUCIAI2 GENERATORIŲ TESTAI PRAĖJO
  - pojuciai2-ui: POJUCIAI2 SĄSAJOS TESTAI PRAĖJO
  - demskai2-spr: DEMSKAI2 GENERATORIŲ TESTAI PRAĖJO

## Savininko prašymu: lygiai „IQ 90–150“ pervadinti į 1–6 (13:21–13:26 UTC)

- [x] Lygių pavadinimai, žaidimų taisyklės, pradžios puslapis, apžvalga, README – numeriai 1–6
- [x] Seni rezultatai (iq-v1) nepakitę: saugomi pagal lygio eilės numerį; tests/lygiai.js ir test-compat.js praėjo
- [x] Apžvalgos „treniruočių IQ lygis“ → vidutinis lygis iš 6 (skaičiuojamas iš tų pačių duomenų)
- [x] Sena klaida: apžvalgos rekordų lentelė 360 px slinko visą puslapį į šoną – dabar slenka tik lentelė
- Paantraštė „Genijus“ 6 lygyje palikta (savininko sprendimui). Kodo komentaruose „IQ 90“ liko – naudotojas jų nemato.
- [x] Ant pervadinto kodo (9c77b44) praėjo telpa, liecimas, test.js (110 žaidimų), sritys-pradzia – 13:33 UTC

Pilno tests/visi.sh (kopija 12:57 UTC, kodas prieš veidų pataisymą ir lygių pervadinimą) rezultatai 13:38 UTC, tęsinys po demskai2-spr:
  - demskai2-ui: DEMSKAI2 SĄSAJOS TESTAI PRAĖJO
  - pvp2-spr: PVP2 TAISYKLIŲ TESTAI PRAĖJO
  - pvp2-ui: PVP2 SĄSAJOS TESTAI PRAĖJO
  - 7 sričių puslapiai: TURINIO PATIKROS PRAĖJO
  - 7 sričių puslapiai: SRIČIŲ TESTAI PRAĖJO (iq, eq, sq, aq, cq, pq, mq; lygiai 123456; 142 vidinių nuorodų)
  - teksto įvestys: TEKSTO TESTAI PRAĖJO
  - pradžios puslapis: PRADŽIOS TESTAI PRAĖJO
  - naujoko kelias: NAUJOKO TESTAI PRAĖJO
  - ribinės įvestys: RIBŲ TESTAI PRAĖJO
  - klaviatūra: KLAVIATŪROS TESTAI PRAĖJO (42 pratimų, 1 lygis)
  - pratimų ekranai: EKRANŲ TESTAI PRAĖJO (3600 ekranų)
  - telpa: TILPIMO TESTAI PRAĖJO
  - liecimas: LIETIMO IR KORTŲ TESTAI PRAĖJO
  - visi žaidimai (test.js): ant naujo kodo (9c77b44) praėjo 13:33 UTC; ant šios kopijos – žr. toliau
  - visi žaidimai (test.js): Registruota žaidimų: 110, klaidų nėra
  - GALUTINAI 13:39 UTC: VISI BLOKAI PRAĖJO (EXIT 0). Kopija be veidų pataisymo, lygių pervadinimo ir aprašymo pakeitimo; jie patikrinti atskirai (žr. aukščiau).
- [x] Patikra Nr. 4: index.html claude:search aprašymas be „IQ 90–150“ ir „IQ testo ataskaitos“ (d13c15f); test-compat po pakeitimo praėjo
- 13:43 UTC – Savininko prašymu 6 lygio paantraštė „Genijus“ → „Meistras“; tests/lygiai.js ir test-compat.js praėjo (kitų testų šiam pakeitimui neleista leisti).

## Savininko prašymu: pilnu tempu (po 14:07 UTC), tik tikrinimas ir taisymas

- [x] Senoji dalis: pašalinti nepagrįsti poveikio teiginiai ir išgalvoti palyginimai su „dauguma žmonių“; pridėta aiški pastaba (apžvalgoje ir prie kiekvieno žaidimo); smegenų sritys nebepateikiamos kaip išmatuotos; gramatika po lygių pervadinimo; apžvalgos „+0.3999999999999999“ klaida. tests/lygiai.js (110) ir test-compat praėjo
- Palikta savininko sprendimui: ar apskritai rodyti smegenų žemėlapį ir lygių komentarus (brain.js, brain-games.js), liko žodis „išskirtinis“ 6 lygio komentaruose
- [x] Kalbos korektūra: visi 7 puslapiai (trys atskiri korektoriai; node --check, sritys-logika ir sritys testai praėjo)
- [x] mq#sydas „21 nakt..“ (taip pat pq#miegas ir įvesto teksto santraukos mq, cq) – pataisyta; 5491 ekranas be „..“ (tikrinta mq, cq, pq)
- [x] Faktų patikra AQ, CQ, PQ, MQ (šaltiniai atsiversti iš naujo, PMC – visu tekstu): 1 klaida (Kapur 2023: tirtos mokinių grupės, ne pavieniai mokiniai), pridėtos 4 nutylėtos ribos, 2 žymos nuleistos (pq ėjimas, mq šydas: dabar 0 stiprių, 18 vidutinių, 24 silpnos). Pagalbos numeriai atitinka oficialius puslapius (neskambinta)
- [x] Faktų patikra IQ, EQ, SQ: 7 klaidos (Neff 2013, Huang 2017, Itzchakov 2024, Uttal 2013, ElBarazi 2024, Rogers 2018, Pásztor 2022) ir 4 smulkmenos pataisytos; sq „Tęstiniai klausimai“ žyma nuleista (dabar 0 stiprių, 17 vidutinių, 25 silpnos). Daugumoje šaltinių tikrintos tik su teiginiais susijusios vietos; 9 tyrimams prieinama tik santrauka
- [x] Atsakymų raktų patikra: trys atskiri sprendėjai be raktų gavo 1784 unikalius klausimus (sq, eq, aq, mq, cq, iq); 4 neišspręsti, nes piešiniai į rinkinį nepateko. Su raktu nesutapo tik „Na, pagaliau.“ (2 klausimai) ir „dantis/dantys“; 108 „tiltai“ vieno atsakymo neturi. Pataisyta: 13 dviprasmių reakcijų, 14 perkainojimo kortelių ir apibrėžimai, springimo ir savižudybės situacijos, sugadinta „Draugo“ situacija, 2 analogijų dubliai, kalbos vietos; priimami asociacijų sinonimai. Veidai: 41 iš 42 atsitiktinių piešinių atpažinta neskaičius rakto
- [x] Klaidų medžioklės radiniai: dviejų skirtukų / „atgal“ rezultatų dingimas, dvigubas paspaudimas, „Iškvėpiau“ ir „Sutampa“ už ekrano, „Baigti anksčiau“ delsa, sugadinta saugykla, „#%“; testas tests/sritys-klaidos.js
- [x] Prieinamumas: įvertinimas, klausimas ir laikmačio pabaiga pranešami ekrano skaitytuvui; skaitmenų lentų ir kortų langeliai turi vardus; CSS šrifto dydžiai rem (veikia naršyklės nustatymas); fokuso rėmelio ir laukų kontrastas; ✓/✗ šalia spalvos; siauras ekranas ir didelis tekstas. Su tikru ekrano skaitytuvu netikrinta
- [x] WebKit (WebKitGTK, ne tikras iPhone) ir Firefox: 42 pratimai ir 110 žaidimų be JS klaidų ir šoninio slinkimo; pataisyta: 16 px įvesties laukai (kad iPhone nepriartintų), kortelės žodis siaurame ekrane. Playwright WebKit/Firefox nediegta (naudotos sistemos naršyklės). Tikras iPhone, lietimas ir garsas – netikrinta (NEPATIKRINTA.md)
- [x] 320 px plotis ir naršyklės šriftas 24/32 px (7 sričių puslapiai, visi būdai): 0 išlindimų, 0 JS klaidų

- 15:49 UTC: pilnas `sh tests/visi.sh` po visų šios dienos patikrų (kodas 3f36c42) – VISI BLOKAI PRAĖJO.
