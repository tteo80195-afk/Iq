// EQ: ilgas būdų turinys (suskleidžiami skyriai)
window.SR_DEEP = window.SR_DEEP || {};
(function (D) {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';

  D['eq.veidai'] = {
    veikimas: `<p>Pratimas moko ne „skaityti mintis“, o sistemingai apžiūrėti veidą. Žmonės dažnai pastebi tik vieną ryškią detalę – dažniausiai burną – ir iš jos sprendžia apie viską. Čia prašoma pereiti tris sritis iš eilės: antakius, akis, burną, ir tik tada vardyti.</p>
<table><tr><th>Ką matai</th><th>Ką tai gali reikšti piešinyje</th><th>Kas dar taip atrodo gyvenime</th></tr>
<tr><td>Suraukti antakiai</td><td>pyktis</td><td>susikaupimas, ryški šviesa, galvos skausmas</td></tr>
<tr><td>Pakelti antakiai, atverta burna</td><td>nuostaba ar baimė</td><td>klausimas, pabrėžimas kalbant</td></tr>
<tr><td>Pakelti lūpų kampučiai</td><td>džiaugsmas</td><td>mandagumas, nepatogumas, atsiprašymas</td></tr>
<tr><td>Nuleisti kampučiai</td><td>liūdesys</td><td>nuovargis, mąstymas</td></tr></table>
<p>Trečias stulpelis – svarbiausia šio puslapio mintis: ta pati veido „konfigūracija“ gali reikšti skirtingus dalykus. Todėl po piešinio atsakymo gyvenime eina dar du žingsniai: kontekstas (kas ką tik nutiko) ir klausimas žmogui.</p>
<p>Lygiai sunkėja trimis būdais: daugiau galimų emocijų, silpnesnė išraiška ir – 6 lygyje – trumpas rodymo laikas. Kiekvienas veidas nupieštas su šiek tiek kitokiais bruožais (forma, akių tarpas, plaukai, akiniai), kad mokytumeisi pastebėti išraišką, o ne įsiminti konkretų piešinį.</p>
<h3>Kontekstas: tas pats veidas, kita reikšmė</h3>
<p>Įsivaizduok vieną ir tą patį veidą su suraukta kakta trijose vietose: prie egzamino lapo, saulėtame paplūdimyje ir per ginčą. Pirmu atveju spėtum susikaupimą, antru – akinančią šviesą, trečiu – pyktį. Niekas veide nepasikeitė, pasikeitė aplinka. Todėl gyvenime verta klausti dviejų dalykų: kas čia vyksta ir kas šiam žmogui įprasta. Vieni natūraliai atrodo rimti, kiti šypsosi net kalbėdami apie nemalonius dalykus.</p>`,
    tyrimai: `<h3>Ar atpažinimą galima patreniruoti?</h3>
<p>Schoeneman Patel ir kolegos (2022) – atvertas visas tekstas. <b>Su kuo:</b> sveiki 18–30 metų suaugusieji; analizėje 55 žmonės, atsitiktinai suskirstyti: 28 gavo socialinio pažinimo treniruotę, 27 žaidė kontrolinius žaidimus. <b>Kiek:</b> 10,5 valandos per 2–3 savaites. <b>Kas rasta:</b> treniruotės grupėje po treniruotės tiksliau atpažįstami pikti ir neutralūs veidai, greičiau – liūdni, neutralūs ir išsigandę; sumažėjo tam tikrų klaidų (piktas veidas palaikytas neutraliu).</p>
<p><b>Ribos, kurias autoriai ir duomenys rodo:</b> tiesiogiai lyginant grupes reikšmingas skirtumas – tik neutralių veidų atpažinimo greičio; tikslumui grupės ir laiko sąveikos nerasta, o greičiui ji išliko reikšminga (nors labai maža) ir atsižvelgus į amžių, lytį, išsilavinimą bei IQ; imtis maža (bandomasis tyrimas); skirstyta ne visai atsitiktinai (pirmieji 20 dalyvių paskirti į treniruotę, kiti 20 – į kontrolę, toliau poromis pakaitomis). Ar pagerėjo bendravimas, netirta.</p>
<h3>Ar iš veido galima sužinoti emociją?</h3>
<p>Barrett ir kolegų (2019) apžvalga (atvertas tekstas): žmonės kartais šypsosi džiaugdamiesi ar raukiasi pykdami – dažniau, nei būtų atsitiktinai, – tačiau emocijų raiška labai skiriasi tarp kultūrų, situacijų ir net toje pačioje situacijoje; tie patys veido judesiai reiškia skirtingus dalykus, pavyzdžiui, suraukta mina dažnai perduoda ne emociją. Autoriai ragina tyrinėti veidus tikrame kontekste.</p>
<h3>Ką tai reiškia</h3>
<p>Gerėjantis rezultatas čia rodo, kad geriau skiri šiuos piešinius. Iš to negalima spręsti, kad geriau suprasi konkretų žmogų.</p>`,
    pavyzdys: `<p>Piešinyje: antakių vidiniai galai pakelti, akys šiek tiek primerktos, burnos kampučiai nuleisti.</p>
<ol><li><b>Antakiai:</b> vidiniai galai aukštyn – ne pyktis (tada jie žemyn) ir ne nuostaba (tada pakelti visi).</li>
<li><b>Akys:</b> ne plačios – baimę atmetu.</li>
<li><b>Burna:</b> kampučiai žemyn – džiaugsmą atmetu.</li>
<li><b>Spėjimas:</b> liūdesys.</li>
<li><b>Kas paneigtų gyvenime:</b> žmogus sako, kad tiesiog neišsimiegojo; arba ką tik lupo svogūną.</li>
<li><b>Klausimas:</b> „Atrodai prislėgtas – ar teisingai matau?“</li></ol>
<h3>Pabandyk pats</h3>
<p><b>1.</b> Antakiai nuleisti ties nosimi, lūpos įtemptos. <b>2.</b> Antakiai aukštai, akys apvalios, burna atverta. <b>3.</b> Nosis suraukta, viršutinė lūpa vienoje pusėje pakelta.</p>
<p><i>Atsakymai pagal šio puslapio piešinius:</i> 1 – pyktis, 2 – nuostaba, 3 – pasibjaurėjimas. Gyvenime kiekvienam sugalvok bent po vieną kitą paaiškinimą.</p>
<h3>Viena dešimties minučių treniruotė</h3>
<ol><li>Vieną seriją spręsk ramiai, prieš atsakydamas pasakyk požymį.</li><li>Pažiūrėk, kurias dvi emocijas painioji.</li><li>Stebėk penkias minutes filmą be garso: spėk jausmą, paskui įjunk garsą ir patikrink.</li><li>Šiandien vienam žmogui užduok atvirą klausimą apie savijautą.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Teisingus atsakymus iš 8 ir painiojamą porą („baimė / nuostaba“). Atskirai – kiek kartų gyvenime tavo spėjimą patvirtino ar paneigė pats žmogus.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Kelk, kai du kartus iš eilės 7–8 iš 8. Jei pradedi įtarinėti žmones „iš veido“, sustok ir grįžk prie klausimo.</p>
<h3>Kai stringa</h3>
<table><tr><th>Kliuvinys</th><th>Ką pabandyti</th></tr><tr><td>Atsakai iš pirmo žvilgsnio ir klysti</td><td>Prieš spausdamas mintyse pasakyk du požymius</td></tr><tr><td>Silpnos išraiškos atrodo vienodos</td><td>Žiūrėk antakius atskirai, uždengęs apačią ranka</td></tr><tr><td>Nuobodu</td><td>Imk aukštesnį lygį arba pereik prie filmo be garso</td></tr><tr><td>Gyvenime imi spėlioti apie visus</td><td>Prisimink: spėjimas be klausimo nieko nepatikrina</td></tr></table>
<h3>Peržiūra po dviejų savaičių</h3>
<p>Pakartok 3 lygį ir palygink su pirmais bandymais. Tada atsakyk į du klausimus, kurių skaičius neparodo: ar dažniau paklausiau žmogaus, kaip jis jaučiasi? ar buvo atvejų, kai mano spėjimas buvo klaidingas ir aš tai priėmiau? Jei į abu „taip“, pratimas davė daugiau nei balai. Jei atsirado įprotis manyti, kad „matau kiaurai“, padaryk pertrauką.</p>`,
    amziai: [
      `<p>Žaiskite „parodyk ir atspėk“: vienas vaidina jausmą veidu ir kūnu, kitas spėja ir klausia „kas nutiko?“. Knygelėje sustokite ties paveikslėliu ir paklauskite, iš ko matyti, kaip jaučiasi veikėjas. Svarbu pridėti: „o gal ir kitaip – paklauskime“. Tai praktinis patarimas; cituotas tyrimas buvo tik su suaugusiaisiais.</p>`,
      `<p>Darbe ir namuose naudingiau ne spėti greičiau, o patikrinti: „Ar aš teisingai matau, kad tau neramu?“ Vaizdo skambučiuose išraiškos matyti prasčiau – paklausk balsu.</p>`,
      `<p>Jei smulkios detalės blankios, padidink mastelį. Su anūkais galima žiūrėti senas nuotraukas ir svarstyti, ką žmonės tada galėjo jausti – ir kodėl to tikrai nežinome. Jei pastaruoju metu ryškiai sunkiau atpažinti pažįstamus veidus, pasitikrink pas gydytoją.</p>`
    ],
    uzduotys: [
      'Kavinėje ar autobuse (nespoksodamas) pastebėk vieną išraišką ir sugalvok tris galimas priežastis.',
      'Žiūrėdamas serialą sustabdyk kadrą ir spėk jausmą, paskui pažiūrėk, kas buvo iš tikrųjų.',
      'Vakare prisimink vieną pokalbį: ką matei veide ir ką žmogus pasakė žodžiais?',
      'Paklausk artimojo, kaip atrodo jo veidas, kai jis susikaupęs – ir palygink su savo spėjimais.',
      'Pažiūrėk į savo veidą veidrodyje galvodamas apie smagų ir apie nemalonų dalyką: kas pasikeitė?',
      'Susitikime, prieš darydamas išvadą „jam nepatinka“, paklausk, ar yra abejonių.',
      'Artimam žmogui pasakyk, kaip nori, kad su tavimi elgtųsi, kai atrodai nusiminęs.'
    ],
    netinka: [
      'Melui ar ketinimams atpažinti – tam šis pratimas ir veido stebėjimas netinka.',
      'Darbuotojų, mokinių ar pažįstamų vertinimui pagal veidą.',
      'Kaip autizmo, depresijos ar kitų būklių patikra.',
      'Jei tai stiprina įprotį nuolat tikrinti kitų veidus iš nerimo, verčiau kalbėtis su specialistu.'
    ],
    duk: [
      ['Kodėl gyvenime sunkiau nei pratime?', '<p>Piešiniai perdėti ir tylūs. Gyvi veidai keičiasi greitai, žmonės slepia ar sušvelnina jausmus, o prasmė priklauso nuo situacijos.</p>'],
      ['Ar yra „universalios“ emocijų išraiškos?', '<p>Barrett apžvalgos išvada: tam tikrų dėsningumų yra, bet jie per silpni ir per įvairūs, kad iš vien veido būtų galima patikimai pasakyti, ką žmogus jaučia.</p>'],
      ['Aš vis painioju baimę ir nuostabą.', '<p>Šiuose piešiniuose baimės burna ištempta į šonus, o antakiai suartėję; nuostabos – burna apvali. Gyvenime jas skirti dar sunkiau.</p>'],
      ['Ar padeda žiūrėti ilgiau?', '<p>Pratime ilgiau žiūrėti galima iki 5 lygio. 6 lygis riboja laiką tik tam, kad išmoktum pirmiausia aprėpti svarbiausias sritis.</p>'],
      ['Ar verta mokytis mikroišraiškų?', '<p>Šio puslapio šaltiniai to netyrė, todėl nieko neteigiame ir tam pratimo neturime.</p>'],
      ['Ką daryti, jei žmogus sako, kad viskas gerai, o atrodo kitaip?', '<p>Pasakyk, ką pastebėjai, be išvados („matau, kad tyli“), pasiūlyk pokalbį vėliau ir gerbk atsisakymą.</p>'],
      ['Ar pratimas tinka mokytis prieš darbą su klientais?', '<p>Kaip apšilimas dėmesiui – taip, bet darbui su žmonėmis daugiau duoda klausymasis, klausimai ir grįžtamasis ryšys iš kolegų. Šio puslapio šaltiniai profesinio poveikio netyrė, todėl jo nežadame.</p>'],
      ['Kodėl piešiniai, o ne nuotraukos?', '<p>Piešiniuose galima tiksliai keisti vieną požymį ir išraiškos stiprumą, o tikrų žmonių nuotraukų naudojimas reikalautų jų sutikimo. Kaina – piešiniai gerokai paprastesni už gyvus veidus.</p>']
    ],
    atversta: { [PM(36424990)]: 'visas tekstas (PMC)', [PM(31313636)]: 'visas tekstas (PMC)' }
  };

  D['eq.ivardijimas'] = {
    veikimas: `<p>„Man blogai“ – per platus pavadinimas, kad ką nors su juo padarytum. Kai tą patį pavadini „nusivylęs“ arba „įsitempęs“, atsiranda užuomina, ko reikia: nusivylusiam gali reikėti apgailėti ir perplanuoti, įsitempusiam – poilsio ar aiškumo.</p>
<p>Pratimas veda laiptais:</p>
<ol><li><b>Šeima</b> – grubus pasirinkimas, kad būtų nuo ko pradėti.</li>
<li><b>Tikslus žodis</b> – dvylika variantų šeimoje; jei nė vienas netinka, sugalvok savo.</li>
<li><b>Stiprumas</b> – padeda atskirti „šiek tiek erzina“ nuo „sunku tverti“.</li>
<li><b>Kūnas</b> – kur jaučiama; signalas dažnai ateina anksčiau už žodį.</li>
<li><b>Priežastis ir svarba</b> – kas sukėlė ir kas man čia brangu.</li>
<li><b>Mažas žingsnis</b> – ką galima padaryti (kartais – nieko, tik pabūti).</li></ol>
<p>Dažna painiava – minties pavadinimas jausmu. „Jaučiu, kad mane ignoruoja“ yra išvada apie kitus; po ja gali slypėti nuoskauda, nerimas ar vienišumas. Patikra paprasta: jei vietoj „jaučiu“ galima įrašyti „manau“, tai mintis.</p>
<p>Kartais jausmai du iš karto: džiaugiesi draugo sėkme ir kartu pavydi. Tai normalu, ir 5–6 lygiai tam skirti. Įvardyti abu nereiškia rinktis vieną „teisingą“.</p>
<h3>Kai žodžio nėra</h3>
<p>Kartais joks sąrašo žodis netinka. Tada padeda trys klausimai. Ar malonu, ar nemalonu? Ar energijos daug, ar mažai? Ką norisi daryti – artintis, trauktis, pulti, sustingti? Iš atsakymų susidėlioja apytikslis aprašas („nemalonu, daug energijos, norisi trauktis“ – panašu į nerimą). Toks aprašas jau naudingas, o žodis dažnai atsiranda vėliau.</p><h3>Stiprumo skalė</h3>
<p>1–3: jausmas pastebimas, bet netrukdo. 4–6: užima dalį dėmesio; verta įvardyti ir nuspręsti, ką daryti. 7–8: sunku galvoti apie ką kita; pirma nusiramink. 9–10: nebesuvaldai ar bijai dėl savo saugumo – ieškok pagalbos iškart. Skalė yra tik tavo orientyras, ne matavimas, ir skirtingų žmonių skaičiai tarpusavyje nelyginami.</p>`,
    tyrimai: `<h3>Smegenų vaizdinimas</h3>
<p>Liebermano ir kolegų (2007) fMRT tyrime jausmo įvardijimas, lyginant su kitu to paties vaizdo apdorojimu, mažino migdolinio kūno ir kitų limbinės sistemos sričių atsaką į nemalonius vaizdus ir didino aktyvumą dešinėje priekaktinės žievės srityje. Tai laboratorinis matavimas; iš jo negalima pasakyti, kiek lengviau žmogui pasidarė. Skaityta santrauka.</p>
<h3>Bijantys vorų</h3>
<p>Kircanski, Lieberman, Craske (2012) – atvertas visas tekstas. <b>Su kuo:</b> 88 žmonės (amžiaus vidurkis 20,5, daugiausia moterys), labai bijantys vorų; keturios grupės: ekspozicija su jausmų įvardijimu, su perkainojimu, su dėmesio nukreipimu arba be nieko. <b>Kas rasta:</b> po savaitės įvardijusiųjų odos laidumo (kūno sujaudinimo) rodiklis sumažėjo labiau nei kitų grupių; artėti prie voro jiems sekėsi šiek tiek geriau tik lyginant su dėmesio nukreipimu ir tik ribiniu reikšmingumu; <b>pačių nurodomos baimės skirtumo nebuvo</b>.</p>
<p><b>Ribos:</b> specifinė baimė, trumpa dviejų dienų procedūra, įrangą jungę ir elgesį vertinę asmenys žinojo grupę, imtis jauna. Iš to neišplaukia, kad įvardijimas palengvina bet kokį sunkumą.</p>`,
    pavyzdys: `<p>Situacija: susirinkime tavo pasiūlymą apibendrino kolega, lyg pats būtų jį sugalvojęs.</p>
<ol><li><b>Pirma reakcija:</b> „man blogai“.</li>
<li><b>Šeima:</b> pyktis.</li>
<li><b>Žodis:</b> neteisybės jausmas (tiksliau nei „įniršis“).</li>
<li><b>Stiprumas:</b> 6 iš 10.</li>
<li><b>Kūne:</b> įtempti pečiai, kaista veidas.</li>
<li><b>Atsirado, kai:</b> išgirdau savo mintį svetimu balsu.</li>
<li><b>Man svarbu:</b> pripažinimas.</li>
<li><b>Žingsnis:</b> po susitikimo ramiai pasakyti kolegai: „Šią mintį siūliau pirmadienį – kitą kartą paminėkime kartu.“</li></ol>
<p>Palygink su „jaučiu, kad jis vagis“ – tai kaltinimas, iš kurio lengviau kyla ginčas nei sprendimas.</p>
<h3>Pabandyk pats</h3>
<p>Atskirk jausmą nuo minties: „Jaučiu, kad manęs niekas negirdi“; „Jaučiu nerimą“; „Jaučiu, kad tai neteisinga“. <i>Atsakymai:</i> antrasis – jausmas; pirmasis ir trečiasis – mintys, po kurių verta paieškoti jausmo (pvz., vienišumas, pasipiktinimas).</p>
<h3>Viena dešimties minučių treniruotė</h3>
<ol><li>Minutę lėtai iškvėpk.</li><li>Pereik pratimą 3 ar 4 lygiu apie vieną šios dienos akimirką.</li><li>Užsirašyk vieną naują žodį, kurio paprastai nevartoji.</li><li>Nuspręsk, ar šiam jausmui reikia veiksmo, pokalbio ar tik laiko.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Žodį, stiprumą ir aplinkybę vienoje eilutėje. Po dviejų savaičių pamatysi, ar kartojasi tos pačios situacijos – tai dažnai naudingiau už patį įvardijimą.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Kelk, kai žodis randamas lengvai. Jei po įvardijimo imi ilgai narplioti ir darosi sunkiau, baik ir užsiimk kokia nors fizine veikla: pasivaikščiok, atsigerk.</p>
<h3>Antras pavyzdys: du jausmai</h3>
<p>Vaikas išvyksta studijuoti. Pirmas žodis – „liūdna“. 5 lygis prašo dar vieno: pasididžiavimas. Kūne – gumulas gerklėje ir kartu šiluma krūtinėje. Svarbu: artumas. Žingsnis: sutarti, kada skambinsite, ir pasakyti vaikui ne tik „pasiilgsiu“, bet ir „džiaugiuosi už tave“. Jei būtum likęs prie „liūdna“, antros žinutės galėjai ir nepasakyti.</p>
<h3>Kai stringa</h3>
<table><tr><th>Kliuvinys</th><th>Ką pabandyti</th></tr><tr><td>Visada renkiesi tą patį žodį</td><td>Perskaityk visą šeimos sąrašą ir sąmoningai palygink du artimiausius</td></tr><tr><td>Jausmų šeima neaiški</td><td>Pradėk nuo kūno: kur ir koks pojūtis</td></tr><tr><td>Išeina tik mintys apie kitus</td><td>Paklausk: „o ką tada jaučiu aš?“</td></tr><tr><td>Pasidaro tik sunkiau</td><td>Sutrumpink: vienas žodis ir pertrauka; ieškok pašnekovo</td></tr></table>
<h3>Peržiūra po dviejų savaičių</h3>
<p>Peržiūrėk užrašytus žodžius. Kiek jų skirtingų? Kokios situacijos kartojasi? Kuriais atvejais žodis padėjo ką nors padaryti – paprašyti, atsisakyti, pailsėti? Vieną pasikartojančią situaciją pasirink ir suplanuok, ką darysi kitą kartą. Jei pastebi, kad beveik visi įrašai – tas pats sunkus jausmas, tai verta aptarti su specialistu.</p>`,
    amziai: [
      `<p>Pradėkite nuo keturių penkių žodžių ir paveikslėlių; suaugęs pirmas pavadina savo jausmą („aš pavargau ir susierzinau“). Neklauskite „kodėl tu toks?“, o siūlykite: „gal tu nusivylei?“ ir leiskite pataisyti. Praktinis patarimas, netirtas šio puslapio šaltiniuose.</p>`,
      `<p>Prieš sunkų pokalbį įvardyk sau jausmą ir poreikį – bus lengviau kalbėti „aš“ sakiniais. Darbe pakanka vieno tikslaus žodžio, nereikia pasakoti visko.</p>`,
      `<p>Jei jausmų aptarinėti nebuvo įprasta, pradėk raštu, sau. Po netekčių jausmai keičiasi bangomis, ir tai nėra nesėkmė. Jei liūdesys ar abejingumas tęsiasi savaitėmis ir nebesinori nieko, kreipkis į šeimos gydytoją.</p>`
    ],
    uzduotys: [
      'Per pietus paklausk savęs: koks žodis tiksliausiai apibūdina šį rytą?',
      'Vietoj „viskas gerai“ kartą atsakyk tikslesniu žodžiu žmogui, kuriuo pasitiki.',
      'Skaitydamas knygą pastebėk, kokius jausmų žodžius vartoja autorius, ir pasiskolink vieną.',
      'Kai kūnas įsitempia, prieš reaguodamas pasakyk mintyse, ką jauti.',
      'Sudaryk savo dešimties dažniausių jausmų sąrašą ir prie kiekvieno – kas paprastai padeda.',
      'Po filmo aptarkite, ką veikėjas jautė ir ko jam reikėjo.',
      'Vakare įvardyk ir vieną malonų jausmą – ne tik nemalonius.'
    ],
    netinka: [
      'Kai jausmas toks stiprus, kad negali galvoti – pirma saugumas ir nusiraminimas.',
      'Jei įvardijimas virsta valandų narpliojimu.',
      'Vietoj pagalbos, kai kyla minčių susižaloti – skambink 112 ar į emocinės paramos liniją.',
      'Primetant žodį kitam žmogui („tu tiesiog pavydi“).',
      'Kai žodžio ieškojimas virsta ilgu savęs narstymu ir savijauta nuo to tik blogėja – sustok ir užsiimk kuo nors kitu, o jei tai kartojasi, pasikalbėk su specialistu.'
    ],
    duk: [
      ['O jeigu nieko nejaučiu?', '<p>Gali užrašyti „tuštuma“ arba „nežinau“ ir pradėti nuo kūno: ar įtempta, ar sunku, ar šilta? Jei nejautra tęsiasi ilgai, pasitark su specialistu.</p>'],
      ['Ar reikia tikslaus žodžio, jei svarbiausia – veikti?', '<p>Kartais pakanka apytikslio. Tikslumas praverčia, kai nuo jausmo priklauso, ką daryti: poilsis, pokalbis ar ribos.</p>'],
      ['Ar įvardijimas panaikina jausmą?', '<p>Nebūtinai. Vorų bijančiųjų tyrime kūno reakcija sumažėjo, bet pati nurodoma baimė – ne labiau nei kitose grupėse.</p>'],
      ['Ar galima tai daryti balsu?', '<p>Galima, raštu ar mintyse. Šio puslapio šaltiniai šių būdų tarpusavyje nelygina.</p>'],
      ['Kodėl dvylika žodžių, o ne šimtas?', '<p>Kad būtų iš ko rinktis neužstringant. Savo žodis visada geresnis už sąraše esantį.</p>'],
      ['Kada geriausia tai daryti?', '<p>Kai jausmas dar šviežias, bet ne viršūnėje. Vakare, žvelgiant atgal, irgi tinka – tada lengviau pastebėti, kas kartojasi.</p>'],
      ['Ar reikia pasakoti kitiems?', '<p>Ne. Įvardyti galima tik sau. Jei pasakoji, rinkis žmogų, kuris išklauso, ir pasakyk, ko nori: patarimo ar tiesiog būti išgirstas.</p>'],
      ['Ar galima mokytis iš kitų žmonių žodžių?', '<p>Taip. Klausydamasis, kaip draugas apibūdina savo savijautą, pastebėk žodį, kurio pats nevartotum, ir pagalvok, kada jis tiktų tau. Tik neprimesk savo žodžio atgal: tegu kitas žmogus pasako, ar „nusivylęs“ jam tinka.</p>'],
      ['Ką reiškia, kai jausmai prieštarauja vienas kitam?', '<p>Nieko blogo. Galima ilgėtis namų ir nenorėti grįžti. Užrašyk abu ir paklausk, kas kiekviename svarbu – dažnai sprendimas atsiranda ten, kur abu poreikiai gali būti išgirsti.</p>']
    ],
    atversta: { [PM(22902568)]: 'visas tekstas (PMC)' }
  };

  D['eq.perkainojimas'] = {
    veikimas: `<p>Įvykis, aiškinimas, jausmas – trys skirtingi dalykai, nors patiriami kaip vienas. „Neatsakė į žinutę“ → „aš jam nerūpiu“ → skaudu. Pakeitus vidurinę grandį, jausmas dažnai keičiasi.</p>
<p>Puslapyje skiriamos kelios sąvokos:</p>
<table><tr><th>Būdas</th><th>Ką darai</th><th>Pavyzdys</th></tr>
<tr><td>Perkainojimas</td><td>ieškai kito tikėtino paaiškinimo ar žiūros kampo</td><td>„gal jis vairuoja“</td></tr>
<tr><td>Slopinimas</td><td>slepi ar draudi sau jausti</td><td>„nedrįsk liūdėti“</td></tr>
<tr><td>Malimas ratu</td><td>kartoji tą patį be naujos informacijos ir veiksmo</td><td>„kodėl aš taip pasakiau?“ trečią valandą</td></tr></table>
<p>Kitos kortelės – tipiniai mąstymo spąstai: <b>viskas arba nieko</b> (tarp tobulumo ir žlugimo nėra nieko), <b>minčių skaitymas</b> (žinau, ką jie galvoja), <b>katastrofizavimas</b> (mažas įvykis → blogiausia baigtis), <b>kaltės prisiėmimas</b> (viskas dėl manęs).</p>
<p>Geras perkainojimas turi tris požymius: jis <b>tikėtinas</b> (pats juo bent iš dalies patiki), <b>neneigia faktų</b> ir <b>padeda veikti</b>. „Viskas nuostabu“ šių sąlygų paprastai netenkina. Jei problema tikra, perkainojimas skirtas tam, kad galėtum ją spręsti ramesne galva, o ne tam, kad jos nebematytum.</p>
<h3>Penki klausimai, kai galva tuščia</h3>
<ol><li>Ką matytų kamera, be mano komentarų?</li><li>Kokie dar du paaiškinimai galimi?</li><li>Kokių faktų man trūksta ir kaip juos sužinoti?</li><li>Kaip į tai žiūrėsiu po savaitės ir po metų?</li><li>Kas čia mano valioje?</li></ol>
<p>Nebūtina atsakyti į visus. Dažnai pakanka trečio: vietoj spėjimo atsiranda klausimas, kurį galima tiesiog užduoti.</p>`,
    tyrimai: `<h3>Didžioji emocijų reguliavimo metaanalizė</h3>
<p>Webb, Miles ir Sheeran (2012): 306 eksperimentiniai palyginimai. Vidutiniai poveikiai emocijų rodikliams (savijautos, elgesio, kūno): <b>mąstymo keitimas</b> – mažas–vidutinis (d = 0,36); <b>požiūrio perėmimas iš šalies</b> – 0,45; įvykio perkainojimas – 0,36, savo reakcijos perkainojimas – 0,23. <b>Dėmesio nukreipimas</b> apskritai – nulis, nors atitraukimas (distrakcija) veikė (0,27), o susitelkimas į jausmą kėlė priešingą efektą (−0,26). <b>Išraiškos slopinimas</b> veikė (0,32), bet mėginimas <b>nejausti</b> (−0,04) ar <b>negalvoti</b> (−0,12) – ne. Poveikis priklausė nuo emocijos, pakartojimo dažnio ir tyrimo sandaros. Skaityta santrauka.</p>
<h3>Įpročiai ir savijauta</h3>
<p>Grosso ir Johno (2003) penki tyrimai: linkusieji perkainoti dažniau patiria teigiamus jausmus, rečiau neigiamus ir geriau sutaria su žmonėmis; linkusieji slopinti – priešingai. Tai ryšiai, ne priežasties įrodymas: gali būti, kad geriau besijaučiančiam lengviau perkainoti.</p>
<h3>Ko tai nereiškia</h3>
<p>Tyrimuose dažniausiai matuota trumpalaikė reakcija į laboratorinę situaciją. Šio puslapio kortelės moko atpažinti, o ne pačios atlieka perkainojimą už tave.</p>
<h3>Kaip skaityti šiuos skaičius</h3>
<p>d = 0,36 reiškia, kad vidutiniškai perkainojant emocijų rodikliai buvo šiek tiek geresni nei kontrolinėmis sąlygomis – mažiau nei puse standartinio nuokrypio. Tai daugelio skirtingų emocijų ir situacijų vidurkis. Konkrečią dieną vienam žmogui tas pats būdas gali labai padėti, kitam – visai ne.</p>`,
    pavyzdys: `<p>Vakare gavai laišką: „Reikia pasikalbėti apie tavo ataskaitą.“</p>
<ol><li><b>Faktai:</b> gautas vieno sakinio laiškas; prašoma pokalbio apie ataskaitą.</li>
<li><b>Ką pridėjau:</b> „ji bloga“, „mane atleis“ (minčių skaitymas ir katastrofizavimas). Jausmas – nerimas 8 iš 10.</li>
<li><b>Kiti paaiškinimai:</b> nori patikslinti vieną skaičių; rengia tavo ataskaitą platesnei auditorijai; turi pastabų, kurias paprasčiau pasakyti gyvai.</li>
<li><b>Draugui sakyčiau:</b> „Iš vieno sakinio nieko nežinai. Pasiruošk klausimams.“</li>
<li><b>Naudingiausias požiūris:</b> „Gal bus pastabų; galiu atsinešti duomenis ir paklausti, ko tikimasi.“</li>
<li><b>Veiksmas:</b> peržiūrėti skaičius, o ne perskaityti laišką dešimtą kartą. Nerimas – 5.</li></ol>
<h3>Pabandyk pats</h3>
<p>Kuris perkainojimas tikėtinas? Faktas: draugas neatėjo ir neperspėjo. a) „Jis mane niekina“; b) „Jam tikriausiai nutiko kažkas gero“; c) „Galėjo supainioti dieną ar išsikrauti telefonas – paskambinsiu.“ <i>Atsakymas:</i> c – tikėtinas ir veda į veiksmą; a – minčių skaitymas; b – nepagrįsta.</p>
<h3>Viena dešimties minučių treniruotė</h3>
<ol><li>Vieną kortelių seriją savo lygiu.</li><li>Viena tikra šios dienos situacija: faktas, aiškinimas, du kiti paaiškinimai.</li><li>Stiprumas prieš ir po.</li><li>Vienas veiksmas arba sąmoningas sprendimas nieko nedaryti.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Kokie spąstai pasitaikė. Po dviejų savaičių dažniausias iš jų bus tavo „įprastas maršrutas“, kurį verta atpažinti anksti.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Kelk, kai beveik nesuklysti. Kai jausmas per stiprus galvoti, pirma nusiramink kvėpavimu ar pasivaikščiojimu, o prie minties grįžk vėliau.</p>
<h3>Antras pavyzdys: kaltės prisiėmimas</h3>
<p>„Šeimos šventė buvo įtempta, nes aš blogai ją suorganizavau.“ Faktai: du giminaičiai susiginčijo dėl senos temos; maistas buvo laiku. Kas dar prisidėjo: jų pačių nesutarimas, nuovargis, karštis. Mano dalis: galėjau susodinti toliau vienas nuo kito. Perkainojimas: „Už ginčą atsakingi ginčijęsi; kitą kartą pagalvosiu apie vietas.“ Atsakomybė nedingo – ji tapo tokio dydžio, koks yra iš tikrųjų.</p>
<h3>Kai stringa</h3>
<table><tr><th>Kliuvinys</th><th>Ką pabandyti</th></tr><tr><td>Visi paaiškinimai atrodo netikri</td><td>Ieškok ne malonaus, o galimo; įtrauk „gal iš dalies“</td></tr><tr><td>Galvoje tik blogiausias variantas</td><td>Užrašyk blogiausią, geriausią ir labiausiai tikėtiną</td></tr><tr><td>Perkainoji, o jausmas nesikeičia</td><td>Gal problema tikra – pereik prie veiksmo ar pagalbos prašymo</td></tr><tr><td>Vis grįžti prie to paties</td><td>Skirk tam dešimt minučių dienoje, o kitu metu atidėk</td></tr></table>
<h3>Peržiūra po dviejų savaičių</h3>
<p>Suskaičiuok, kurie spąstai užrašuose pasitaikė dažniausiai, ir sugalvok jiems vieną savo atsaką („kokie faktai?“, „o kas dar galėjo prisidėti?“). Palygink, per kiek laiko pradžioje ir dabar randi antrą paaiškinimą. Jei nerandi jokio skirtumo, tai irgi atsakymas: galbūt tau labiau tinka veikti per kūną ar pokalbį.</p>`,
    amziai: [
      `<p>Naudokite piešinį su minčių debesėliu: kas nutiko, ką veikėjas pagalvojo, kaip pasijuto – ir ką dar galėjo pagalvoti. Vaiko jausmo neginčykite („nėra ko pykti“), o kartu paieškokite kito paaiškinimo, kai jis aprimęs. Praktinis patarimas.</p>`,
      `<p>Darbe prieš atsakydamas į erzinantį laišką užrašyk du geranoriškus paaiškinimus. Konflikte pabandyk situaciją aprašyti trečio žmogaus akimis – metaanalizėje požiūrio perėmimas buvo vienas veiksmingiausių būdų.</p>`,
      `<p>Sveikatos ar artimųjų rūpesčiai dažnai yra tikri – čia perkainojimas neturi jų menkinti. Klausk: „ką galiu padaryti šiandien, o ko ne“ ir pasikalbėk su žmogumi, o ne tik su savo mintimis.</p>`
    ],
    uzduotys: [
      'Spūstyje ar eilėje sugalvok, kuo šis laikas gali būti naudingas.',
      'Gavęs trumpą žinutę, prieš atsakydamas pasakyk du galimus jos tonus.',
      'Vakare iš vienos dienos nesėkmės išrašyk tik faktus.',
      'Pastebėk žodžius „visada“, „niekada“, „visi“ ir patikslink juos skaičiumi.',
      'Kai kaltini save, nupiešk „atsakomybės pyragą“: kas dar prisidėjo?',
      'Paklausk draugo, kaip jis matytų tavo situaciją.',
      'Malant ratu nustatyk penkias minutes, užrašyk vieną veiksmą ir jį atlik.',
      'Po nemalonaus įvykio paklausk: „Kaip tai atrodys po mėnesio?“'
    ],
    netinka: [
      'Kai susiduri su smurtu, patyčiomis ar išnaudojimu – reikia saugotis ir ieškoti pagalbos, ne keisti požiūrį.',
      'Netekties ūmiu metu – skausmas nėra mąstymo klaida.',
      'Jei perkainojimas virsta savęs įtikinėjimu, kad nieko nereikia daryti.',
      'Esant ilgalaikei depresijai ar nerimo sutrikimui vien kortelių nepakanka.',
      'Kai situaciją iš tikrųjų reikia keisti, o ne matyti gražiau: smurtas, patyčios ar pavojus reikalauja veiksmų ir pagalbos, ne naujo aiškinimo.'
    ],
    duk: [
      ['Ar tai ne saviapgaulė?', '<p>Ne, jei renkiesi tikėtiną paaiškinimą ir pripažįsti, ko nežinai. Saviapgaulė – kai atmeti faktus.</p>'],
      ['Kodėl man nepavyksta patikėti nauju paaiškinimu?', '<p>Gal jis per gražus. Rinkis ne geriausią, o bent kiek galimą: „gal ne viskas taip blogai“.</p>'],
      ['Ar slopinimas visada blogai?', '<p>Metaanalizėje išraiškos sulaikymas turėjo tam tikrą poveikį, o mėginimas nejausti ar negalvoti – ne. Susivaldyti susirinkime normalu; nuolat drausti sau jausti – kas kita.</p>'],
      ['Kuo skiriasi apmąstymas nuo malimo ratu?', '<p>Apmąstymas atveda prie naujos minties ar veiksmo. Malimas suka tą patį klausimą be atsakymo.</p>'],
      ['Ar atitraukti dėmesį – blogai?', '<p>Trumpam atsitraukti gali padėti (metaanalizėje distrakcija veikė), tik nepalik tikros problemos neišspręstos.</p>'],
      ['Ar galima perkainoti už kitą žmogų?', '<p>Geriau ne. Sakymas „nedaryk iš to tragedijos“ dažniausiai žeidžia. Pirma išklausyk, ir tik paprašytas pasiūlyk kitą kampą.</p>'],
      ['Kiek paaiškinimų reikia sugalvoti?', '<p>Du trys paprastai pakanka. Jei sugalvoji dvidešimt ir vis abejoji, tai jau malimas ratu – laikas veiksmui ar pertraukai.</p>'],
      ['Ar perkainojimas tinka, kai pykstu teisėtai?', '<p>Pykti dėl tikros skriaudos pagrįsta. Perkainoti čia galima ne tai, ar skriauda buvo, o ką ji reiškia apie tave ir ką gali padaryti: pasakyti, fiksuoti faktus, kreiptis į atsakingą žmogų. Jausmas lieka kaip kuras veiksmui, o ne kaip nesibaigiantis ginčas galvoje.</p>'],
      ['Kaip praktikuotis, kai nieko blogo nenutinka?', '<p>Imk smulkmenas: užimtą liniją, pasibaigusią kavą, atšauktą pamoką. Ramiai išmoktą įgūdį lengviau prisiminti tada, kai tikrai svarbu.</p>']
    ]
  };

  D['eq.kvepavimas'] = {
    veikimas: `<p>Pratimas jungia du dalykus. Pirmas – <b>lėtesnis ritmas su ilgesniu iškvėpimu</b>: nuo 4 + 4 sekundžių (apie 7–8 kvėpavimai per minutę) iki 5 + 7 (5 per minutę). Antras – <b>dėmesio grąžinimas</b>: kiekvieną iškvėpimą pažymi, o kai pastebi, kad mintys nuklydo, grįžti prie ritmo.</p>
<p>Nuklydimas nėra klaida. Pratimas ir susideda iš „nuklydau – pastebėjau – grįžau“. Kas tikisi tuščios galvos, greitai nusivilia.</p>
<table><tr><th>Lygis</th><th>Ritmas</th><th>Trukmė</th><th>Kas sunkiau</th></tr>
<tr><td>1–2</td><td>4 + 4, 4 + 5</td><td>1–1,5 min.</td><td>priprasti prie ritmo</td></tr>
<tr><td>3–4</td><td>4 + 6</td><td>2–3 min.</td><td>ilgiau išlaikyti dėmesį</td></tr>
<tr><td>5–6</td><td>5 + 7</td><td>4–5 min.</td><td>mažiau užuominų ekrane</td></tr></table>
<p>Kvėpuok švelniai, ne giliai: per gilus kvėpavimas gali sukelti svaigulį ir dilgčiojimą. Jei ritmas per lėtas ir trūksta oro, grįžk į žemesnį lygį arba kvėpuok savo ritmu. Įtampą prieš ir po vertini tam, kad matytum, ar šis būdas tinka būtent tau – kai kuriems dėmesys į kvėpavimą nerimą sustiprina.</p>
<h3>Laikysena ir aplinka</h3>
<p>Sėdėk taip, kad nereikėtų palaikyti kūno pastangomis: pėdos ant grindų, nugara atremta, rankos ant kelių. Atlaisvink ankštą diržą. Ekraną pasidėk taip, kad nereikėtų lenkti kaklo. Triukšmas netrukdo pratimui – jis tiesiog dar vienas dalykas, į kurį nuklysta dėmesys ir iš kurio grįžti.</p><h3>Ką daryti su mintimis</h3>
<p>Neginčyk ir nevyk jų. Pastebėk vienu žodžiu – „planuoju“, „prisimenu“, „nerimauju“ – ir grįžk prie iškvėpimo. Jei ta pati mintis lenda vis iš naujo, po pratimo ją užsirašyk: gal tai reikalas, kuriam reikia veiksmo, o ne ramybės. Jei mintys tamsios ar bauginančios, sustok ir pakalbėk su žmogumi.</p><h3>Kaip žinoti, ar tau tai tinka</h3>
<p>Po kelių kartų peržiūrėk įrašus. Ženklai, kad tinka: įtampa po pratimo dažniau mažesnė, prisimeni iškvėpti ir be ekrano, nėra nemalonių pojūčių. Ženklai, kad netinka: svaigulys, dusulio jausmas, augantis nerimas ar susierzinimas. Tuomet tai ne tavo nesėkmė – yra kitų būdų.</p>`,
    tyrimai: `<h3>Kvėpavimo pratimų metaanalizė</h3>
<p>Fincham ir kolegos (2023) – atvertas visas tekstas. <b>Kas apžvelgta:</b> atsitiktinių imčių tyrimai, kuriuose kvėpavimo praktika lyginta su kontrole. <b>Stresas:</b> 12 tyrimų, 785 suaugusieji, g = −0,35 (mažas–vidutinis sumažėjimas). <b>Nerimas</b> (20 tyrimų): g = −0,32; <b>depresijos požymiai</b> (18): g = −0,40.</p>
<p><b>Ribos, kurias nurodo patys autoriai:</b> vidutinė šališkumo rizika, mažai tyrimų pogrupiuose, matuota pačių dalyvių nurodoma būsena, rezultatai tarp tyrimų skyrėsi. Autoriai įspėja, kad susidomėjimas gali lenkti įrodymus, ir ragina atidžiai vertinti, ar tam tikriems žmonėms praktika nepablogina simptomų.</p>
<h3>Meditacijos programos</h3>
<p>Goyal ir kolegos (2014) – atvertas tekstas – apžvelgė 47 tyrimus su pacientais. Sąmoningumo meditacijos programos nedaug arba vidutiniškai mažino nerimą, depresijos požymius ir skausmą; nerasta, kad jos būtų geresnės už kitus aktyvius gydymo būdus (pvz., fizinį krūvį). Svarbu: tai kelių savaičių programos su mokytoju, <b>ne kelių minučių pratimas ekrane</b>.</p>
<h3>Ko nežinome</h3>
<p>Ar būtent šio ilgio ir ritmo pratimas padeda prieš egzaminą ar ginčą, cituojami darbai netikrino.</p>
<h3>Kodėl „aktyvi“ kontrolė svarbi</h3>
<p>Jei kvėpavimą lygini su laukimu, į skirtumą patenka ir lūkesčiai, poilsis, dėmesys. Goyal apžvalgoje nerimas, depresijos požymiai ir skausmas sumažėjo labiau net lyginant su kita veikla, skiriančia tiek pat laiko ir dėmesio, tačiau pranašumo prieš kitus veiksmingus gydymo būdus (pvz., fizinį krūvį) nerasta. Todėl protinga sakyti taip: tai vienas iš pigių ir paprastų būdų nusiraminti, ne ypatingas.</p>`,
    pavyzdys: `<p>3 lygis: 4 s įkvėpimas, 6 s iškvėpimas, 2 minutės – 12 kvėpavimų.</p>
<ol><li>Prieš pradžią įtampa – 6 iš 10.</li>
<li>Atsisėdu, pečius nuleidžiu, įkvepiu pro nosį iki patogaus lygio.</li>
<li>Iškvėpdamas lėtai, tarsi pro šiaudelį, spaudžiu „Iškvėpiau“.</li>
<li>Ties penktu kvėpavimu pagaunu, kad planuoju vakarienę. Nebarsiu savęs – grįžtu prie iškvėpimo.</li>
<li>Ties devintu ima truputį trūkti oro: kitą įkvėpimą darau įprastą ir tęsiu.</li>
<li>Po – įtampa 4. Pažymėta 11 iškvėpimų iš 12.</li></ol>
<p>Jei po pratimo įtampa būtų likusi 6 ar pakilusi iki 7 – tai irgi rezultatas: galbūt šiandien geriau tiktų pasivaikščiojimas.</p>
<h3>Viena dešimties minučių praktika</h3>
<ol><li>Minutė įprasto kvėpavimo, tik stebint.</li><li>Pratimas 2 ar 3 lygiu.</li><li>Trys minutės ramybės be ekrano.</li><li>Vienas sakinys: kas pasikeitė kūne.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Įtampą prieš ir po, paros metą ir ar buvo nemalonių pojūčių. Kelių savaičių įrašai parodys daugiau nei vienas kartas.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Kelk tik kai ritmas patogus. Jei du kartus iš eilės savijauta blogėja, ilgėjantis ritmas netinka – rinkis judėjimą ar įvardijimą.</p>
<h3>Antras pavyzdys: prieš pokalbį</h3>
<p>Po dešimties minučių laukia nemalonus pokalbis. Pilno 5 lygio nereikia: atsisėdu, padarau šešis kvėpavimus 4 + 6 (apie minutę), pastebiu įtemptą žandikaulį ir jį atpalaiduoju. Tada užsirašau vieną sakinį, kurį noriu pasakyti. Kvėpavimas problemos neišsprendžia, jis tik duoda pauzę prieš kalbant. Ar tai padeda tau, parodys tik tavo paties bandymai.</p>
<h3>Kai stringa</h3>
<table><tr><th>Kliuvinys</th><th>Ką pabandyti</th></tr><tr><td>Neišlaikai ilgo iškvėpimo</td><td>Grįžk į 1–2 lygį; ilgėjimas neturi būti kova</td></tr><tr><td>Snaudulys</td><td>Sėdėk tiesiau, daryk dieną, sutrumpink</td></tr><tr><td>Susierzinimas, kad mintys bėga</td><td>Skaičiuok kiekvieną sugrįžimą kaip pavykusį žingsnį</td></tr><tr><td>Pamiršti praktikuoti</td><td>Susiek su jau esančiu įpročiu, pvz., po dantų valymo</td></tr></table>
<h3>Peržiūra po dviejų savaičių</h3>
<p>Surašyk visus įtampos skaičius prieš ir po. Dažnai matyti, kad vienomis dienomis skirtumas yra, kitomis ne – pažiūrėk, kuo jos skyrėsi. Nenuvertink paprasto rezultato „prisiminiau kvėpuoti prieš atsakydamas“. Jei skirtumo nėra nė karto, ramiai rinkis kitą būdą: tyrimų vidurkis nereiškia, kad padės kiekvienam.</p>`,
    amziai: [
      `<p>Trumpiau ir žaismingiau: pūsti burbulus, „atšaldyti sriubą“, stebėti, kaip ant pilvo kyla žaislas. Minutės pakanka. Nespauskite ir nenaudokite kaip bausmės. Mažiems vaikams ilgi sulaikymai netinka. Praktinis patarimas.</p>`,
      `<p>Susiek su įpročiu: trys lėti iškvėpimai prieš skambutį, atsidarius duris ar prieš atsakant į laišką. Ramiu metu pasitreniravus, įtemptu lengviau prisiminti.</p>`,
      `<p>Sėdėk su atrama. Jei sergi plaučių ar širdies ligomis, ritmą ir trukmę aptark su gydytoju; dusulys, krūtinės skausmas ar alpimas – ne pratimo, o skubios pagalbos (112) klausimas.</p>`
    ],
    uzduotys: [
      'Laukdamas, kol užvirs vanduo, padaryk penkis lėtus iškvėpimus.',
      'Prieš atidarydamas sunkų laišką iškvėpk tris kartus.',
      'Eidamas skaičiuok žingsnius: įkvėpimas – keturi, iškvėpimas – šeši (jei patogu).',
      'Prieš miegą išjunk ekraną ir dvi minutes sek iškvėpimą.',
      'Po ginčo pirma nusiramink, tada kalbėk.',
      'Susitikime pastebėk, kada sulaikai kvėpavimą.',
      'Susitark su artimuoju dėl ženklo „padarom pertraukėlę“.',
      'Laukdamas transporto pastebėk penkis iškvėpimus, nieko nekeisdamas.',
      'Po ilgo sėdėjimo atsistok, pasirąžyk ir tris kartus lėtai iškvėpk.'
    ],
    netinka: [
      'Vairuojant, vandenyje, lipant į aukštį ar dirbant su įrankiais.',
      'Jei dėmesys į kvėpavimą kelia paniką ar primena sunkius išgyvenimus.',
      'Vietoj medicinos pagalbos, kai dūsti ar skauda krūtinę.',
      'Kaip vienintelis būdas sunkiam nerimui ar depresijai.'
    ],
    duk: [
      ['Pro nosį ar pro burną?', '<p>Kaip patogiau. Daugeliui lėtą iškvėpimą lengviau valdyti pro suglaustas lūpas. Šio skirtumo čia cituojami šaltiniai nevertina.</p>'],
      ['Kodėl svaigsta galva?', '<p>Dažniausiai kvėpuoji per giliai ar per greitai. Sustok, kvėpuok įprastai, kitą kartą imk mažiau oro.</p>'],
      ['Ar užtenka vienos minutės?', '<p>Trumpa praktika gali praversti kaip pauzė, bet tyrimuose dažniausiai vertintos ilgesnės, kartojamos programos.</p>'],
      ['Ar reikia sulaikyti kvėpavimą?', '<p>Šiame pratime ne. Intensyvūs metodai su sulaikymais čia netaikomi.</p>'],
      ['Ar tai meditacija?', '<p>Dėmesio grąžinimas panašus į sąmoningumo pratimus, bet tai tik mažas jų fragmentas, ne programa.</p>'],
      ['Ar geriau rytą ar vakarą?', '<p>Ten, kur tikrai darysi. Kai kam vakare padeda nusiteikti miegui, kitam rytas ramesnis. Cituojami darbai šio klausimo neišsprendžia.</p>'],
      ['Ar galima daryti gulint?', '<p>Galima, jei nesvarbu, kad užsnūsi. Dėmesio pratimui sėdėti paprastai lengviau.</p>'],
      ['Ką daryti, jei ritmas erzina?', '<p>Liaukis skaičiuoti ir tik stebėk natūralų kvėpavimą, arba eik pasivaikščioti. Priverstinis ritmas neturi virsti dar viena užduotimi, kurią reikia „atlikti gerai“.</p>'],
      ['Ar skaičiuoti sekundes pačiam?', '<p>Iki 4 lygio gali sekti apskritimą ir žodį. 5 lygyje siūloma skaičiuoti mintyse, 6 – apsieiti be apskritimo, kad ritmą išsineštum į gyvenimą be ekrano. Jei skaičiavimas įtempia, likusį laiką tiesiog stebėk iškvėpimą.</p>'],
      ['Ar reikia įtampos skalės kiekvieną kartą?', '<p>Pratime ji yra, nes be jos sunku pastebėti, kad būdas tau netinka. Kasdienybėje užtenka trumpai paklausti savęs, ar pečiai nusileido.</p>'],
      ['Ar padeda muzika ar garso įrašai?', '<p>Gali padėti nusiteikti, bet tada dėmesys dalijasi. Pabandyk abiem būdais ir palygink įtampos skaičius. Šiame pratime garso nėra, todėl jį galima daryti tyliai darbe, bibliotekoje ar autobuse, kai nereikia vairuoti. Jei klausai įrašo su vedančiuoju balsu, rinkis ramų ir neskubų.</p>']
    ],
    atversta: { [PM(36624160)]: 'visas tekstas (PMC)', [PM(24395196)]: 'visas tekstas (PMC)' }
  };

  D['eq.rasymas'] = {
    veikimas: `<p>Išraiškingas rašymas – ne dienoraštis „kas šiandien nutiko“ ir ne rašinys kitiems. Rašai apie tai, kas asmeniškai svarbu: įvykį, ką jautei, ką apie jį galvoji dabar, kaip tai susiję su kitais dalykais tavo gyvenime.</p>
<p>Viena iš idėjų, kodėl tai galėtų padėti: padrikas mintis paversdamas sakiniais turi nuspręsti, kas po ko ėjo ir kas su kuo susiję. Kita – leidi sau pasakyti tai, ką paprastai sulaikai. Tai aiškinimai, kurių šis puslapis neįrodo.</p>
<p>Lygiai skiriasi trukme (3–20 minučių) ir tema: nuo dienos įvykio iki sunkesnių dalykų ir dviejų požiūrių. Temos imamos iš banko, todėl grįžęs gausi kitą. Sunkiausias temas rinkis tik tada, kai jauti, kad gali prie jų prisiliesti ir sustoti.</p>
<p>Du saugikliai. Pirmas – <b>pabaiga</b>: paskutinę minutę parašyk, ką darysi toliau, ir nusiplauk rankas, pasirąžyk, išeik į balkoną. Antras – <b>stebėjimas</b>: jei po kelių kartų tema tik aštrėja, ją rašyti vienam neverta.</p>
<p>Svetainė teksto nesaugo. Jei rašai popieriuje, pagalvok, kur jį laikysi ar kaip sunaikinsi.</p>
<h3>Jei sunku pradėti</h3>
<p>Pradėk sakiniu „Nežinau, nuo ko pradėti, bet…“. Arba aprašyk vieną akimirką: kur buvai, ką matei, ką išgirdai. Paskui klausk savęs raštu: ką tada jaučiau? ką jaučiu dabar? kas man čia svarbiausia? ko iki šiol nepasakiau? Jei užstringi, kartok paskutinį žodį, kol ateis kitas – svarbu nestabdyti rankos.</p><h3>Kuo tai skiriasi nuo malimo ratu</h3>
<p>Malant ratu tas pats sakinys grįžta be pokyčio. Rašant naudingai per kelias minutes atsiranda ko nors naujo: kita detalė, kito žmogaus kampas, klausimas, sprendimas. Baigęs paklausk: ar supratau ką nors, ko pradžioje nežinojau? Jei kelis kartus iš eilės atsakymas „ne“, pakeisk temą, būdą arba pašnekovą.</p>`,
    tyrimai: `<h3>Vidurkis iš 146 tyrimų</h3>
<p>Frattaroli (2006) sujungė 146 atsitiktinių imčių tyrimus, kuriuose žmonės rašė ar pasakojo apie asmeniškai svarbius dalykus. Bendras poveikis teigiamas ir statistiškai reikšmingas, bet <b>labai mažas</b> (r = 0,075). Autorė nustatė ir veiksnių, nuo kurių poveikis priklauso; santraukoje jie neišvardyti, todėl jų čia neteigiame. Skaityta santrauka.</p>
<h3>Kaip metodas atsirado</h3>
<p>Pennebaker (2018) pasakoja, kaip nuo 1986 m. plėtojosi šie tyrimai. Tai paties metodo autoriaus atsiminimas, naudingas kontekstui, bet ne naujas įrodymas.</p>
<h3>Kaip suprasti r = 0,075</h3>
<p>Tai reiškia, kad vidutinis skirtumas tarp rašiusių ir nerašiusių menkas. Vieniems gali padėti aiškiai, kitiems visai ne, o kai kam iškart po rašymo būna liūdniau. Todėl protinga išbandyti kelis kartus, stebėti savijautą ir nesitikėti gydymo.</p>
<h3>Ko nežinome</h3>
<p>Kokia tema, trukmė ar dažnis geriausi konkrečiam žmogui – iš čia cituojamų santraukų pasakyti negalima. Todėl lygių trukmės – šio puslapio pasirinkimas.</p>
<h3>Ką reiškia „atsitiktinių imčių“</h3>
<p>Dalyviai burtais skiriami rašyti apie asmeniškai svarbius dalykus arba atlikti neutralią užduotį, todėl skirtumus galima sieti su pačiu rašymu, o ne su tuo, kas rašyti pasirinko. Tai stipri sandara, ir būtent todėl mažas vidutinis poveikis yra svarbi žinia: metodas nėra stebuklingas.</p>`,
    pavyzdys: `<p>Tema: „Parašyk apie situaciją, po kurios liko nepasakytų žodžių.“ Aštuonios minutės. Ištrauka, kaip gali atrodyti:</p>
<p><i>„Per šventę brolis pasakė, kad aš niekada neatvažiuoju. Nutylėjau ir nusijuokiau. Viduje užvirė: aš buvau tris kartus, kai mamai reikėjo. Pyktis, bet po juo – skaudu, kad to niekas neskaičiuoja. Gal jis pats pavargęs, nes gyvena arčiau. Norėčiau pasakyti: man rūpi, tik kelias ilgas. Ir paklausti, ko jam reikėtų.“</i></p>
<p>Kas čia veikia: yra faktai („tris kartus“), jausmai (pyktis, skausmas), kito žmogaus galimas požiūris ir pabaigoje – tai, ką galima padaryti. Palygink su „brolis vėl pradėjo, jis visada toks, nekenčiu švenčių“ – tik kaltinimas, be judėjimo į priekį.</p>
<h3>Viena sesija</h3>
<ol><li>Įvertink įtampą.</li><li>Rašyk pasirinktą lygį be taisymų.</li><li>Paskutinėse eilutėse – kas man aišku ir ką darysiu.</li><li>Trys minutės judesio ar tylos.</li><li>Įvertink įtampą dar kartą.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Tik du skaičius ir vieną žodį apie temą – ne patį tekstą. Po savaitės paklausk savęs, ar rūpestis sumažėjo, liko toks pat ar išaugo.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Ilgesnį lygį rinkis tik jei trumpo nepakako ir savijauta gera. Jei po trijų keturių kartų nieko naujo nerandi arba darosi sunkiau – pereik prie atjautos sau ar pokalbio su žmogumi.</p>
<h3>Antras pavyzdys: rūpestis dėl darbo</h3>
<p><i>„Trečia savaitė, kai vakare nebegaliu atsijungti. Galvoju, kad nespėju, ir pykstu, kad užduotys krenta paskutinę minutę. Iš tikrųjų bijau pasakyti, kad per daug. Kodėl? Nes manau, kad atrodysiu silpnas. Bet Rasa praeitą mėnesį pasakė, ir nieko nenutiko. Rytoj paprašysiu dvidešimties minučių susidėlioti, kas pirmiausia.“</i></p>
<p>Tekstas pradėtas nuoskauda, o baigtas konkrečiu veiksmu. Taip nutinka ne visada, ir to nereikia forsuoti.</p>
<h3>Kai stringa</h3>
<table><tr><th>Kliuvinys</th><th>Ką pabandyti</th></tr><tr><td>Tuščias lapas</td><td>Pradėk „Šiandien galvoje sukasi…“ ir netrink</td></tr><tr><td>Rašai tik faktus</td><td>Po kiekvienos pastraipos pridėk „ir aš jaučiau…“</td></tr><tr><td>Grimzti</td><td>Sustok, įsižemink: penki matomi daiktai, atsistok</td></tr><tr><td>Baisu, kad kas perskaitys</td><td>Rašyk čia (neišsaugoma) arba suplėšyk lapą</td></tr></table>
<h3>Peržiūra po dviejų savaičių</h3>
<p>Neskaityk savo tekstų vertindamas stilių – jų čia ir nėra. Paklausk: ar rūpestis, apie kurį rašiau, dabar užima mažiau, tiek pat ar daugiau vietos? Ar ką nors padariau dėl jo? Ar miegu taip pat? Jei daugiau vietos ir blogiau, baik šį būdą ir pasikalbėk su žmogumi; tai nereiškia, kad per mažai stengeisi.</p>`,
    amziai: [
      `<p>Vaikams vietoj rašymo dažnai tinka piešinys ar „istorija apie žaislą, kuriam taip nutiko“. Neskaitykite be leidimo ir netaisykite klaidų. Jei piešiniuose ar tekstuose matyti smurtas ar mintys apie mirtį, kreipkitės į specialistą. Praktinis patarimas; šio amžiaus tyrimų čia necituojame.</p>`,
      `<p>Skirk laiką, po kurio nereikės iškart būti susikaupusiam. Vakarais rašant apie darbą kai kam sunkiau užmigti – tada rašyk anksčiau.</p>`,
      `<p>Galima diktuoti telefonui ar rašyti ranka, kaip patogiau. Gyvenimo istorijos ir prisiminimai gali būti gera tema; jei nori, dalį vėliau perrašyk anūkams – bet tai jau kitas tekstas, ne išraiškingas rašymas.</p>`
    ],
    uzduotys: [
      'Prieš sunkų pokalbį penkias minutes parašyk, ko iš tikrųjų nori.',
      'Parašyk laišką, kurio nesiųsi, ir rytoj nuspręsk, ar ką nors iš jo pasakyti.',
      'Kai mintys neduoda užmigti, užrašyk rytojaus darbus ir vieną rūpestį.',
      'Po svarbaus įvykio aprašyk, kas pasikeitė ir kas liko.',
      'Kartą per savaitę parašyk apie tai, kas sekėsi.',
      'Iš parašyto išsirink vieną veiksmą ir įtrauk į kalendorių.',
      'Popierinį lapą po rašymo suplėšyk, jei taip ramiau.'
    ],
    netinka: [
      'Ūmios krizės ar minčių apie savižudybę metu – kreipkis pagalbos (112, emocinės paramos linijos).',
      'Gilinantis į sunkią traumą be specialisto.',
      'Jei rašymas virsta kasdieniu tos pačios nuoskaudos kartojimu.',
      'Jei tekstą gali perskaityti žmogus, nuo kurio tau nesaugu.',
      'Kai esi labai pavargęs ir prieš pat miegą, jei pastebėjai, kad po to neužmiegi.',
      'Kai parašyto teksto negali saugiai laikyti ir bijai, kad jį perskaitys kiti, – tada geriau nerašyti to, kas pakenktų, arba lapą iškart sunaikinti.'
    ],
    duk: [
      ['Ar svarbi rašyba?', '<p>Ne. Taisymas stabdo mintį.</p>'],
      ['Kodėl po rašymo liūdniau?', '<p>Prisilietei prie nemalonaus dalyko. Dažnai tai praeina; jei laikosi ar stiprėja – sustok ir pasikalbėk su žmogumi.</p>'],
      ['Ar rašyti kasdien?', '<p>Nebūtina. Šio puslapio plane daromos pertraukos, o jei savijauta negerėja – verčiau keisti būdą.</p>'],
      ['Ar galima rašyti apie gerus dalykus?', '<p>Galima; tai tik kitas pratimas. Čia cituojamas poveikis susijęs su asmeniškai reikšmingų išgyvenimų atskleidimu apskritai.</p>'],
      ['Ar svetainė mato mano tekstą?', '<p>Ne: jis neišsaugomas ir niekur nesiunčiamas, paspaudus „Baigiau“ laukas išvalomas. Saugumo dėlei vis tiek nerašyk bendrame kompiuteryje, kai šalia kiti.</p>'],
      ['Ar galiu rašyti ne lietuviškai ar maišyti kalbas?', '<p>Taip, rašyk ta kalba, kuria lengviausia pasakyti tiksliai.</p>'],
      ['Ką daryti, jei apsiverkiau?', '<p>Tai normali reakcija. Sustok, kai norisi, nusiplauk veidą, atsigerk. Jei ašaros nesiliauja ar apima neviltis, paskambink artimajam ar emocinės paramos linijai.</p>'],
      ['Kiek žodžių reikia parašyti?', '<p>Normos nėra. Trys sakiniai, pasakyti tiksliai, gali būti vertingesni už puslapį skubraus teksto. Pratimas skaičiuoja žodžius tik tam, kad matytum, jog rašei, o ne spoksojai į lapą. Nesivaikyk skaičiaus ir nelygink sesijų pagal ilgį.</p>'],
      ['Ar galima grįžti prie tos pačios temos?', '<p>Galima, jei kas kartą atsiranda kas nors naujo. Jei trečią kartą rašai tuos pačius sakinius, temai reikia pašnekovo ar veiksmo.</p>'],
      ['Ar rašymą galima daryti kartu su kitu žmogumi?', '<p>Galima sėdėti šalia ir rašyti kiekvienam savo, iš anksto susitarus, kad tekstų niekas neskaito ir neklausinėja, nebent pats pasiūlo.</p>']
    ]
  };

  D['eq.atjauta'] = {
    veikimas: `<p>Po klaidos vidinis balsas dažnai kalba taip, kaip niekada nekalbėtume su draugu. Atjautos sau pratimas tą balsą keičia ne į pagyras, o į teisingą ir geranorišką.</p>
<p>Trys dalys, kurios pratime atskirtos:</p>
<ol><li><b>Pastebiu</b> – „man skaudu“ vietoj „aš niekam tikęs“ ar „man nerūpi“. Neperdėti ir neneigti.</li>
<li><b>Ne aš vienas</b> – klysti ir patirti sunkumų yra žmogiška; tai mažina jausmą, kad su manimi kažkas išskirtinai negerai.</li>
<li><b>Gerumas ir žingsnis</b> – ką padarysiu, kad pasitaisytų ar kad pasirūpinčiau savimi.</li></ol>
<p>Kiekvienoje dalyje netinkami variantai yra dviejų rūšių: savęs plakimas („visada viską sugadinu“, „nubausiu save“) ir pabėgimas („nė kiek nerūpi“, „kalti visi, tik ne aš“, „mesiu viską“). Atjauta yra tarp jų: atsakomybė lieka, tik be smurto prieš save.</p>
<p>Pratime pasirinkti lengva – sunkiau pasakyti tai sau tikroje akimirkoje, kai karšta. Todėl verta iš anksto turėti savo frazę, kuria tiki, ir ją išbandyti po mažų klaidų. 6 lygyje parašai tai apie tikrą savo situaciją.</p>
<h3>Kodėl ne tiesiog „viskas gerai“</h3>
<p>Raminimas, kuris neigia faktus, dažnai veikia trumpai: pats žinai, kad pavėlavai ar suklydai. Atjautos sakinys fakto neneigia, jis keičia santykį su juo: „taip, tai nutiko; taip, nemalonu; aš vis tiek vertas pagarbaus tono; štai ką darysiu“. Todėl po jo lengviau prisipažinti ir taisyti, o ne slėptis.</p><h3>Trys atsakymai į tą pačią klaidą</h3>
<table><tr><th>Savęs plakimas</th><th>Pabėgimas</th><th>Atjauta</th></tr>
<tr><td>„Aš niekam tikęs“</td><td>„Man nusispjaut“</td><td>„Man apmaudu“</td></tr>
<tr><td>„Tik man taip nutinka“</td><td>„Kalti jie“</td><td>„Klysta visi“</td></tr>
<tr><td>„Nubausiu save“</td><td>„Daugiau nebandysiu“</td><td>„Pataisysiu taip“</td></tr></table>`,
    tyrimai: `<h3>Aštuonių savaičių programa</h3>
<p>Neff ir Germer (2013): po bandomojo tyrimo atliktas nedidelis atsitiktinių imčių tyrimas – 25 žmonės programoje ir 27 laukimo sąraše, dauguma moterys, apie 50 metų. Po programos atjauta sau, sąmoningumas ir dalis gerovės rodiklių (pasitenkinimas gyvenimu, depresijos, nerimo, streso požymiai) pagerėjo labiau nei laukiančiųjų; laimės ir socialinio ryšio skirtumo nerasta. Po pusmečio ir metų pagerėjimas laikėsi, bet tirti tik programos dalyviai (po metų – 15 iš 24), palyginimo grupės nebebuvo. <b>Ribos:</b> maža imtis, savanoriai, kontrolinė grupė nieko nedarė, tad dalį poveikio galėjo lemti lūkesčiai ir bendrystė; dauguma dalyvių jau anksčiau buvo meditavę.</p>
<h3>Ryšys su gerove</h3>
<p>Zessin, Dickhäuser ir Garbade (2015): 79 imtys, 16 416 žmonių. Atjauta sau ir gerovė susijusios gana stipriai (r = 0,47), stipriausiai – su psichologine gerove, silpniau – su teigiamais jausmais. Dauguma duomenų – koreliaciniai; dalis tyrimų rodo ir priežastinį poveikį.</p>
<h3>Ko nežinome</h3>
<p>Šios svetainės kelių minučių pratimas nėra ta programa. Ar jis pats ką nors keičia, netirta. Todėl įrodymus vertiname kaip silpnus.</p>
<h3>Kaip skaityti r = 0,47</h3>
<p>Tai ryšio stiprumas nuo 0 (nėra) iki 1 (visiškas). 0,47 psichologijoje laikoma gana dideliu ryšiu, bet ryšys nepasako, kas ką lemia: gal atjauta gerina savijautą, gal gerai besijaučiantys lengviau sau atleidžia, o gal abu dalykus lemia kažkas trečia.</p>`,
    pavyzdys: `<p>Situacija: pamiršai paimti vaiką iš būrelio laiku.</p>
<ol><li><b>Kritiko balsas:</b> „Esi siaubinga mama (siaubingas tėtis). Normalūs žmonės taip nedaro.“</li>
<li><b>Ką sakytum draugui:</b> „Tu labai išsigandai. Taip nutiko vieną kartą po sunkios dienos.“</li>
<li><b>Pastebiu:</b> „Man gėda ir buvo baisu.“</li>
<li><b>Ne aš vienas:</b> „Daugeliui tėvų yra buvę panašiai.“</li>
<li><b>Žingsnis:</b> „Atsiprašysiu vaiko, paklausiu, kaip jis jautėsi, ir telefone nustatysiu priminimą.“</li></ol>
<p>Atkreipk dėmesį: trečias atsakymas neatleidžia nuo pareigos – priminimas ir atsiprašymas lieka. Skiriasi tik tai, kad jėgos eina taisymui, o ne savęs baudimui.</p>
<h3>Pabandyk pats</h3>
<p>Kuris sakinys atjaučiantis? a) „Nieko tokio, visi vėluoja, nesvarbu“; b) „Vėl susimovei“; c) „Nemalonu, kad pavėlavau; pasitaiko, kitą kartą išeisiu dešimčia minučių anksčiau.“ <i>Atsakymas:</i> c – jausmas, žmogiškumas ir žingsnis.</p>
<h3>Viena dešimties minučių treniruotė</h3>
<ol><li>Prisimink nedidelę šios savaitės klaidą (ne didžiausią).</li><li>Užrašyk kritiko frazę.</li><li>Perrašyk ją draugo balsu trimis sakiniais.</li><li>Pereik pratimą savo lygiu.</li><li>Atlik pasirinktą žingsnį, jei jis mažas.</li></ol>
<h3>Ką užsirašyti</h3>
<p>Savo frazę, kuria patikėjai, ir kiek laiko po klaidos dar „graužeisi“. Po dviejų savaičių palygink.</p>
<h3>Kada keisti lygį ar būdą</h3>
<p>Aukštesni lygiai duoda sunkesnes situacijas. Jei švelnūs žodžiai erzina, pradėk nuo neutralaus tono („taip nutiko; ką toliau?“) arba rinkis perkainojimą.</p>
<h3>Antras pavyzdys: sena gėda</h3>
<p>Prieš daug metų per susirinkimą apsiverkei ir iki šiol krūpčioji. Pastebiu: „vis dar gėda“. Ne aš vienas: „žmonės neatlaiko spaudimo, ypač pavargę“. Gerumas: „tada turėjau mažiau patirties ir paramos; šiandien, jei matyčiau taip verkiantį kolegą, paduočiau vandens, o ne teisčiau“. Žingsnis: kai prisiminimas grįš, pasakyti tą patį trumpai ir grįžti prie to, ką dariau.</p>
<h3>Kai stringa</h3>
<table><tr><th>Kliuvinys</th><th>Ką pabandyti</th></tr><tr><td>Žodžiai tušti, netiki jais</td><td>Naudok neutralesnius: „taip nutiko, darom toliau“</td></tr><tr><td>„Kitiems atleisčiau, sau ne“</td><td>Įvardyk, kokią taisyklę taikai tik sau, ir paklausk, iš kur ji</td></tr><tr><td>Pamiršti tai akimirkoje</td><td>Laikyk vieną sakinį telefono fone</td></tr><tr><td>Atjauta virsta atidėliojimu</td><td>Nepraleisk trečios dalies: konkretus žingsnis su laiku</td></tr></table>
<h3>Peržiūra po dviejų savaičių</h3>
<p>Prisimink dvi klaidas: vieną iš pirmos savaitės, kitą iš antros. Kiek laiko graužeisi, ar ką nors pataisei, ar kam nors apie tai pasakei? Ieškok ne tobulo ramumo, o trumpesnio kelio nuo „susimoviau“ iki „štai ką darau“. Jei kritikas išliko toks pat žiaurus, verta psichologo pagalbos – tai ne tavo valios trūkumas.</p>`,
    amziai: [
      `<p>Klausk: „Ką pasakytum draugui, jei jam taip nutiktų?“ ir „O sau tą patį gali?“. Parodyk pavyzdį balsu, kai pats suklysti. Pagyrimas už bandymą taisyti svarbesnis už nuraminimą „nieko tokio“. Praktinis patarimas.</p>`,
      `<p>Po darbo klaidos pirmiausia padaryk tai, kas skubu, paskui trimis sakiniais atsakyk sau. Komandos vadovui: tas pats tonas su kitais mažina baimę pranešti apie klaidas – tai pastebėjimas iš praktikos, čia netirtas.</p>`,
      `<p>Dažnai graužia seni dalykai. Atjauta nereikalauja jų pamiršti: galima pripažinti, kad tada žinojai mažiau nei dabar. Jei kaltė ar beprasmybė slegia nuolat, kreipkis į gydytoją ar psichologą.</p>`
    ],
    uzduotys: [
      'Po mažos klaidos (išpylei, pamiršai) pasakyk sau tris dalis mintyse.',
      'Užsirašyk vieną frazę, kurią sakytum draugui, ir laikyk telefone.',
      'Pastebėk, kada sakai sau „visada“ ar „niekada“.',
      'Padėk kitam po klaidos tais pačiais trimis žingsniais.',
      'Vakare įvardyk vieną dalyką, kurį šiandien padarei pakankamai gerai.',
      'Kai kritikas garsus, paklausk: „Ar tai padeda man pasitaisyti?“',
      'Suplanuok mažą poilsį ne kaip atlygį, o kaip priežiūrą.',
      'Prisimink, kas tave kada nors geranoriškai palaikė, ir pasiskolink jo žodžius.',
      'Po nesėkmės prieš spręsdamas, ką daryti, pavalgyk ir atsigerk – pirma pasirūpink kūnu.'
    ],
    netinka: [
      'Vietoj atsakomybės, kai nuskriaudei kitą – pirmiausia atitaisyk žalą.',
      'Jei švelnumas sau kelia stiprią įtampą ar ašaras, kurių nesuvaldai – geriau su specialistu.',
      'Kaip depresijos ar valgymo sutrikimų gydymas.',
      'Kai patiri smurtą ar žeminimą – reikia pagalbos, ne geresnio tono sau.',
      'Kai atjauta sau painiojama su atsakomybės vengimu: pripažinti, kad sunku, ir vis tiek ištaisyti padarytą žalą – du dalykai, kurie dera vienas su kitu.'
    ],
    duk: [
      ['Ar be griežtumo sau nesutingsiu?', '<p>Trečia dalis – konkretus žingsnis – tam ir yra. Atjauta be veiksmo būtų tik pusė pratimo.</p>'],
      ['Frazės skamba dirbtinai. Ką daryti?', '<p>Rašyk savo žodžiais ir trumpai. „Sunku. Būna. Darom taip.“ irgi tinka.</p>'],
      ['Kuo tai skiriasi nuo savigarbos?', '<p>Savigarba dažnai remiasi tuo, kaip sekasi. Atjauta sau praverčia būtent tada, kai nesiseka.</p>'],
      ['Ar galima pratintis sėkmės dieną?', '<p>Taip, ramiu metu lengviau išmokti frazes, kurių reikės sunkią akimirką.</p>'],
      ['Kodėl netinkami variantai tokie akivaizdūs?', '<p>Ekrane – taip. Tikslas ne atspėti, o pastebėti, kaip dažnai sau sakome būtent juos.</p>'],
      ['Ar atjauta sau – tai savanaudiškumas?', '<p>Ne. Ji nereikalauja statyti savęs aukščiau kitų, tik taikyti sau tą patį padorumą, kurį taikytum kitam.</p>'],
      ['Ką daryti, jei kritikas turi tiesos?', '<p>Paimk turinį, atmesk toną. „Pavėlavai trečią kartą“ – faktas, su kuriuo verta dirbti; „esi beviltiškas“ – ne informacija.</p>'],
      ['Ar reikia uždėti ranką ant krūtinės?', '<p>Tik jei tau tai ramina. Kai kam gestas padeda, kitam atrodo keistai – pratimas veikia ir be jo.</p>'],
      ['Kaip elgtis, kai šalia žmogus, kuris save plaka?', '<p>Neginčyk iš karto („na ką tu“). Pirma pripažink: „matau, kad tau labai apmaudu“. Paskui primink, kad taip nutinka, ir paklausk, kuo galėtum padėti. Tie patys trys žingsniai, tik ištarti kitam. Jei girdi kalbant apie beviltiškumą ar norą nebegyventi, nepalik vieno ir padėk kreiptis pagalbos.</p>'],
      ['Ar vaikystėje išmoktą griežtą balsą įmanoma pakeisti?', '<p>Pažadėti negalime. Aštuonių savaičių programos tyrime atjauta sau padidėjo, bet tai buvo savanorių grupė su mokytoju. Giliai įsišaknijusiam savęs niekinimui verta specialisto pagalbos.</p>']
    ]
  };
})(window.SR_DEEP);
