// SQ puslapis: socialiniai įgūdžiai. Šeši skirtingos mechanikos pratimai.
(function () {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';

  /* ---------- 1. Aktyvus klausymasis: šakotas pokalbis ---------- */
  // kiekvienas žingsnis: [ką sako draugas, geras atsakymas, patarimas/savo istorija, nuvertinimas]
  // kiekvienam lygiui po 10 pokalbių: [kas, 'sako|geras atsakymas', …]
  const TALKS = [
    [
      ["Rūta", "Šiandien darbe vėl viską perkėlė man. Jau nebežinau…|Panašu, kad krūvis tiesiog neįmanomas. Kas šiandien buvo sunkiausia?", "Sunkiausia, kad niekas nė nepaklausė, ar spėsiu.|Tau skaudu, kad nebuvo paklausta, lyg tavo laikas nesvarbus?", "Taip… ir vakare neturiu jėgų net su vaikais pabūti.|Ir tai turbūt skaudžiausia – kad nelieka jėgų tiems, kas tau brangiausi.", "Nežinau, ką daryti.|Ar norėtum kartu pagalvoti, ar dabar svarbiau tiesiog išsikalbėti?"],
      ["Darius", "Visą savaitę tik skambučiai, jokio darbo nepadarau.|Atrodo, kad diena išsibarsto ir rezultato nematyti. Kas labiausiai trukdo?", "Kiekvienas mano, kad jo klausimas skubus.|Tempia į visas puses vienu metu?", "Grįžtu namo ir dar sėdžiu iki vidurnakčio.|Tai reiškia, kad poilsiui beveik nebelieka laiko. Kaip jautiesi rytais?", "Kaip pervažiuotas. Nežinau, kiek dar ištversiu.|Skamba rimtai. Ko tau šiuo metu labiausiai reikėtų?"],
      ["Giedrė", "Namie amžinai netvarka, o tvarkau tik aš.|Panašu, kad jautiesi su šiuo darbu viena. Kada labiausiai erzina?", "Kai grįžtu, o indai nuo pusryčių tebestovi.|Ir iš karto matai, kad vakaras vėl bus darbas?", "Jiems atrodo, kad viskas pasidaro savaime.|Skaudu, kai tavo pastangų nepastebi.", "Gal ir pati kalta, nes nieko nesakau.|Galvoji, kad būtų verta apie tai pasikalbėti? Kas tave stabdo?"],
      ["Mantas", "Mokslai, darbas, o dar remontas. Galva plyšta.|Trys dideli dalykai vienu metu. Kuris dabar spaudžia labiausiai?", "Turbūt egzaminai, nes jų neperkelsi.|Terminas artėja ir nuo jo niekur nepabėgsi?", "Sėdu mokytis ir galvoju apie plyteles.|Mintys šokinėja, ir nė vienam dalykui nelieka viso dėmesio?", "Būtent. Jaučiu, kad niekur nespėju.|Suprantu. Nori pasidalyti, kaip bandei susidėlioti, ar tiesiog paburbėti?"],
      ["Vida", "Mama vėl skambino tris kartus per pamainą.|Jauti, kad negali nei atsiliepti, nei neatsiliepti?", "Jei neatsiliepiu, ji įsižeidžia.|Ir tada kaltė lydi visą dieną?", "Aš ją myliu, bet pavargau.|Abu dalykai tiesa: meilė ir nuovargis. Kuris šiandien garsesnis?", "Nuovargis. Ir gėda, kad taip sakau.|Ačiū, kad pasakei atvirai. Nuovargis nereiškia, kad myli mažiau. Kas tau padėtų?"],
      ["Saulius", "Automobilis vėl sugedo. Trečią kartą per mėnesį.|Oi, tai jau per daug. Kaip tai sujaukė tavo dienas?", "Negaliu nuvežti dukros į būrelį.|Labiausiai neramu dėl jos, ne dėl mašinos?", "Ji sako, kad nieko tokio, bet matau, kad liūdna.|Tau sunku matyti ją nuvylus?", "Taip. Ir pinigų naujai mašinai nėra.|Spaudžia ir rūpestis, ir pinigai. Ar padėtų kartu pagalvoti apie artimiausias savaites?"],
      ["Eglė", "Keliuosi penktą, grįžtu aštuntą. Ir taip kasdien.|Penkiolika valandų ant kojų. Kas tokiame ritme sunkiausia?", "Kad savaitgaliais tik miegu.|Atrodo, lyg savo gyvenimui neliktų vietos?", "Seniai nemačiau draugių.|Jų pasiilgai?", "Labai. Bet neturiu jėgų net parašyti.|Suprantama. O jei parašytų jos pirmos – ar tai būtų malonu?"],
      ["Rokas", "Naujame darbe nieko nesuprantu.|Pradžia būna pribloškianti. Kas labiausiai painu?", "Visi kalba santrumpomis, o klausti nedrąsu.|Bijai, kad klausimas atrodys kvailas?", "Jau praėjo mėnuo, turėčiau žinoti.|Spaudi save, kad jau turėtum mokėti viską?", "Taip. Vakarais negaliu atsijungti.|Panašu, kad įtampa ateina kartu namo. Kas nors padeda ją nusimesti?"],
      ["Ina", "Slaugau tėtį ir dar dirbu. Nebespėju.|Tai du darbai vienu metu. Kaip laikaisi?", "Naktimis keliuosi po kelis kartus.|Tad net naktį neturi poilsio?", "Sesuo gyvena toli ir tik pataria telefonu.|Skaudu, kad patarimų daug, o pagalbos mažai?", "Kartais supykstu ant jo, o paskui graužiuosi.|Pavargus pyktis suprantamas. Ar yra kas nors, kas galėtų tave pavaduoti bent kelioms valandoms?"],
      ["Tadas", "Komandoje dviese išėjo, o darbų liko tiek pat.|Tad jų dalis nugulė ant jūsų?", "Vadovas sako: „Laikykitės.“|Skamba, lyg to nepakaktų. Ko norėtum iš jo?", "Konkretumo: kas svarbu, o kas palauks.|Aiškumo dėl pirmumo, kad nereikėtų spėlioti?", "Taip. Gal reikia jam tai ir pasakyti.|Atrodo, turi mintį. Kaip norėtum pradėti tą pokalbį?"]
    ],
    [
      ["Tomas", "Neišlaikiau vairavimo egzamino. Trečią kartą.|Trečias kartas – suprantu, kaip apmaudu. Kas nutiko šįkart?", "Aikštelėje viskas gerai, o mieste pasimetu.|Vadinasi, sunkiausia tampa, kai aplink daug visko vienu metu?", "Turbūt aš tiesiog ne vairuotojas.|Po trijų bandymų taip atrodyti gali. Ką tau reiškia gauti teises?", "Norėčiau pats nuvežti mamą pas gydytojus.|Tai labai svarbi priežastis. Kas padėtų prieš kitą kartą?"],
      ["Laura", "Manęs nepriėmė į magistrą.|Labai gaila. Kiek laiko tam ruošeisi?", "Visus metus. Rašiau, skaičiau, taupiau.|Tiek įdėta – suprantama, kad skaudu.", "Kursiokai įstojo, o aš ne.|Lyginiesi su jais ir nuo to dar sunkiau?", "Nebežinau, ar verta bandyti dar.|Dabar sunku matyti pirmyn. Kas tave traukė į tas studijas?"],
      ["Petras", "Mano sumanymą atmetė per penkias minutes.|Penkios minutės po kiek darbo?", "Po dviejų mėnesių vakarų.|Atrodo, kad tavo pastangų net neapžiūrėjo?", "Jie sakė: „Dabar ne laikas.“|Ir neaišku, ar tai „ne“, ar „vėliau“?", "Būtent. Gal nebesiūlysiu nieko.|Suprantu norą atsitraukti. O ką šiame sumanyme brangini labiausiai?"],
      ["Jurga", "Pyragas subliuško prieš pat svečius.|Oi, pačiu netinkamiausiu metu. Kaip jauteisi?", "Norėjosi verkti, nors čia tik pyragas.|Gal ne apie pyragą – labai norėjai, kad viskas pavyktų?", "Anyta gamina tobulai.|Jauti, kad tave lygins?", "Turbūt aš pati save lyginu.|Įdomu tai pastebėti. Ką norėtum, kad svečiai iš to vakaro prisimintų?"],
      ["Arnas", "Pralaimėjom finalą dėl mano klaidos.|Sunku nešti tokią akimirką. Ką jautei po švilpuko?", "Norėjau prasmegti.|Atrodė, kad visi žiūri į tave?", "Komanda nieko nesakė, ir tai dar blogiau.|Tyla skamba kaip kaltinimas?", "Gal ir mečiau komandinį sportą.|Dabar labai skaudu. Kas tave tame sporte laikė iki šiol?"],
      ["Milda", "Gavau atsisakymą iš svajonių darbo.|Labai apmaudu. Kaip sužinojai?", "Trumpu laišku be jokių paaiškinimų.|Ir lieki nežinodama, ko pritrūko?", "Aš taip pasitikėjau po pokalbio.|Tuo skaudžiau, kai viltis buvo didelė.", "Dabar bijau siųsti kitus aprašus.|Baimė dar kartą taip nusivilti? Kas tau padėtų išsiųsti bent vieną?"],
      ["Gytis", "Parduotuvėlę teks uždaryti.|Labai gaila. Kiek laiko ją kūrei?", "Ketverius metus. Ten viskas mano rankomis.|Tai ne tik verslas, o dalis tavęs?", "Žmonės klaus, kas nutiko.|Neramu dėl to, ką reikės jiems aiškinti?", "Jaučiuosi nevykėliu.|Suprantu, kad taip jaučiasi. O ką per tuos metus išmokai, kuo didžiuojiesi?"],
      ["Simona", "Pristatymo metu pamečiau mintį ir sustingau.|Tokios sekundės atrodo ilgos. Kas vyko galvoje?", "Tuštuma. Tik mačiau jų veidus.|Ir atrodė, kad jie tave vertina?", "Po to niekas neužsiminė.|O tu vis dar apie tai galvoji?", "Kitą savaitę vėl reikės kalbėti.|Laukimas neramina. Kas praeityje tau padėjo atsigauti?"],
      ["Lukas", "Gitaros mokausi metus, o vis tiek nesiseka.|Atrodo, lyg pastangos nevirstų rezultatu. Kas sunkiausia?", "Akordų keitimas. Draugas išmoko per mėnesį.|Lyginant darosi dar nemaloniau?", "Gal neturiu klausos.|Ar yra kas nors, kas jau pavyksta geriau nei pradžioje?", "Na, ritmą dabar laikau.|Tai pažanga. Ko norėtum iš grojimo – groti kitiems ar sau?"],
      ["Aušra", "Daržas šiemet visiškai nuvyto.|Kaip gaila, juk tiek dirbai. Kas jam nutiko?", "Karštis, o aš buvau išvykusi.|Ir dabar kaltini save, kad išvažiavai?", "Mama visada sakydavo, kad neturiu kantrybės.|Tie žodžiai dabar sugrįžo?", "Šiek tiek. O norėjau jai parodyti pomidorus.|Tau buvo svarbu pasidalyti su ja. Gal yra kuo pasidalyti ir taip?"]
    ],
    [
      ["Kaimynė Ona", "Anūkai žadėjo atvažiuoti, bet vėl atšaukė.|Jūs tikriausiai labai laukėte. Ką buvote suplanavusi?", "Iškepiau pyragą, lovas paklojau…|Tiek pasiruošimo… Turbūt namai dabar atrodo ypač tylūs?", "Taip, tyla didelė. Anksčiau čia būdavo pilna.|Pasiilgstate to šurmulio. Kokį laiką prisimenate šilčiausiai?", "Vasaras, kai jie būdavo maži ir bėgiodavo sode.|Kokios gražios vasaros. Gal norėtumėte jiems parašyti, kad prisimenate?"],
      ["Andrius", "Persikrausčiau, o mieste nieko nepažįstu.|Nauja vieta be savų. Kada tai jauti stipriausiai?", "Penktadienio vakarais.|Kai kiti kažkur eina, o tu namie?", "Bandžiau nueiti į renginį, bet stovėjau kamputyje.|Reikėjo drąsos vien nueiti. Kaip ten jauteisi?", "Nejaukiai. Visi jau su savo kompanijom.|Atrodė, kad nėra kur įsiterpti? Ko norėtum iš naujų pažinčių?"],
      ["Danutė", "Po išėjimo į pensiją dienos tokios ilgos.|Pasikeitė visas ritmas. Ko labiausiai trūksta?", "Kolegių. Net jų niurzgėjimo.|Trūksta žmonių aplink, su kuriais galima persimesti žodžiu?", "Vyras visą dieną prie televizoriaus.|Kartu, bet vis tiek viena?", "Taip. Nežinojau, kad taip bus.|Netikėta ir liūdna. Ar yra kas nors, ką seniai norėjote pabandyti?"],
      ["Edvinas", "Visi draugai sukūrė šeimas, o aš vienas.|Atrodo, lyg jų gyvenimas nuėjo į priekį be tavęs?", "Susitikti su jais dabar beveik neįmanoma.|Pasiilgsti to, kaip buvo anksčiau?", "Kai susitinkam, kalbos tik apie vaikus.|Ir jauti, kad neturi ką pridėti?", "Kartais galvoju, kad su manim kažkas ne taip.|Skaudu taip galvoti. Vienatvė nereiškia, kad su tavimi kas negerai. Ko tau dabar norėtųsi?"],
      ["Vytautas", "Žmonos nebėra jau metai.|Labai užjaučiu. Kaip jums šie metai?", "Sunkiausia vakarais, kai nėra kam papasakoti dienos.|Trūksta žmogaus, kuriam rūpėtų smulkmenos?", "Vaikai skambina, bet trumpai.|Norėtųsi ilgesnio pokalbio?", "Nenoriu jų apsunkinti.|Rūpinatės jais. Kaip manote, ką jie pasakytų, jei žinotų, kad laukiate?"],
      ["Karolina", "Darbe visi pietauja grupelėmis, o aš prie kompiuterio.|Kiek laiko taip jau yra?", "Nuo pat pradžios, pusmetį.|Pusmetis – ilgai. Ar bandei prisijungti?", "Kartą atsisėdau, bet jie kalbėjo apie savus dalykus.|Pasijutai svetima prie to stalo?", "Taip, ir daugiau nebandžiau.|Suprantama po tokio karto. Ar yra bent vienas žmogus, su kuriuo būtų lengviau?"],
      ["Nojus", "Klasėj niekas su manim nekalba.|Labai nesmagu girdėti. Seniai taip?", "Nuo tada, kai susipykau su Domu.|Ir kiti stojo į jo pusę?", "Atrodo, kad taip. Per pertraukas būnu vienas.|Tos pertraukos turbūt ilgos. Ar kas nors iš suaugusiųjų žino?", "Ne. Nenoriu, kad būtų dar blogiau.|Suprantu, kodėl bijai. Galim kartu pagalvoti, kam galėtum saugiai pasakyti?"],
      ["Rima", "Sergu namie jau trečią savaitę.|Ilgokai. Kaip savijauta ir nuotaika?", "Kūnas taisosi, bet niekas nebeparašo.|Atrodo, lyg pasaulis suktųsi be tavęs?", "Pradžioje klausdavo, dabar tyla.|Ir ta tyla skaudina?", "Truputį. Gal jie mano, kad nenoriu trukdyti.|Gali būti. Ar norėtum, kad kas nors užsuktų ar paskambintų?"],
      ["Algis", "Sūnus išvyko dirbti į užsienį.|Namuose turbūt tapo ramiau nei norėtųsi?", "Ramiau? Tuščia.|Tuštuma. Kada ją jaučiate stipriausiai?", "Šeštadieniais, kai eidavome žvejoti.|Tie rytai buvo jūsų abiejų?", "Taip. Vienas neinu.|Suprantama. Gal yra kas, su kuo būtų malonu nueiti, o sūnui nusiųsti nuotrauką?"],
      ["Liuda", "Naujame name kaimynai nė nepasisveikina.|Nejauku, kai aplink vien svetimi. Seniai persikėlėte?", "Jau pusmetis, o nė vieno vardo nežinau.|Trūksta bent vieno pažįstamo veido laiptinėje?", "Anksčiau su kaimyne kasdien gerdavom arbatą.|Tos arbatos turbūt labai pasiilgstate?", "Labai. Gal ji norėtų, kad paskambinčiau.|Atrodo, patys radote mintį. Kada būtų patogu?"]
    ],
    [
      ["Kolega Marius", "Susirinkime mane nutraukė, kai tik pradėjau.|Matau, kad tai įstrigo. Ką norėjai pasakyti?", "Turėjau sprendimą, o dabar jis bus pristatytas kaip kito.|Tau svarbu, kad tavo indėlis būtų matomas. Ar teisingai suprantu?", "Taip, bet nenoriu, kad atrodytų, jog skundžiuosi.|Norisi ir apginti save, ir nesugadinti santykių – nelengva.", "Gal pasikalbėsiu su juo asmeniškai.|Panašu, kad tai ramus būdas. Ką norėtum, kad jis suprastų?"],
      ["Monika", "Draugė visiems papasakojo, ką jai patikėjau.|Labai nemalonu. Kaip sužinojai?", "Trečias žmogus paklausė, kaip sekasi „su ta problema“.|Ir tą akimirką supratai, kad paslaptis pasklido?", "Aš juk ja pasitikėjau.|Skaudžiausia – sulaužytas pasitikėjimas?", "Nežinau, ar dar norėsiu su ja kalbėti.|Dabar sunku nuspręsti. Ko tau reikėtų išgirsti iš jos?"],
      ["Justas", "Brolis vėl pasiskolino pinigų ir negrąžina.|Jau ne pirmą kartą? Kaip jautiesi?", "Kaip bankomatas.|Atrodo, lyg tavęs prireiktų tik dėl pinigų?", "Tėvai sako: „Juk brolis.“|Ir lieki vienas su savo nepasitenkinimu?", "Noriu pasakyti „ne“, bet bijau barnio.|Suprantu dvejonę. Kas tau būtų priimtina riba?"],
      ["Kristina", "Per šventę teta pakomentavo mano svorį.|Kaip nemalonu, ir dar prie visų?", "Prie viso stalo. Visi nutilo.|Norėjosi išeiti?", "Niekas manęs neužstojo.|Tai turbūt skaudėjo dar labiau nei patys žodžiai.", "Kitais metais turbūt nevažiuosiu.|Suprantama. O gal yra kas, ko norėtum paprašyti iš artimųjų?"],
      ["Benas", "Treneris prie komandos pavadino mane tingiu.|Girdėti tai prie kitų turbūt labai nemalonu?", "Aš praleidau treniruotę, nes mamai reikėjo pagalbos.|O jis to nežino ir padarė išvadą?", "Jis nė nepaklausė.|Labiausiai skaudina, kad nebuvo suteikta proga paaiškinti?", "Gal reikėtų jam pasakyti.|Atrodo, kad norisi. Kada būtų geriausias metas?"],
      ["Gabija", "Vyras pamiršo mūsų metines.|Laukei šios dienos?", "Rezervavau staliuką, o jis susitarė su draugais.|Pasijutai nesvarbi?", "Sako: „Juk tik data.“|Jam data, o tau – ženklas, kad prisimenate vienas kitą?", "Taip. Nenoriu ginčytis, noriu, kad suprastų.|Ką norėtum, kad jis suprastų visų pirma?"],
      ["Povilas", "Vadovė pagyrė visus, išskyrus mane.|Kaip tai nuskambėjo tau?", "Lyg mano darbo nebūtų buvę.|O juk dirbai prie to paties?", "Daugiausia valandų.|Skaudu, kai pastangos lieka nematomos. Ar pasitaikė taip anksčiau?", "Kartą. Šįkart noriu paklausti.|Atrodo, sprendimas bręsta. Kaip suformuluotum klausimą, kad gautum atsakymą?"],
      ["Agnė", "Kambario draugė be leidimo pasiėmė mano suknelę.|Ir dar neperspėjusi? Kas tave labiausiai suerzino?", "Grąžino su dėme.|Tai ir daiktas sugadintas, ir ribos peržengtos?", "Kai pasakiau, ji nusijuokė.|Juokas turbūt įskaudino labiau už dėmę?", "Nenoriu pyktis, bet taip toliau negali būti.|Norisi ir taikos, ir pagarbos. Kokios taisyklės norėtum?"],
      ["Ernestas", "Sesuo mane išbraukė iš tėvų namų remonto sprendimų.|Kaip tai sužinojai?", "Atvažiavau, o sienos jau perdažytos.|Atrodo, kad tavo nuomonė nebuvo reikalinga?", "Tie namai man brangūs.|Ten tavo vaikystė?", "Taip. Bet ir ji ten viena viską daro.|Matai ir jos naštą. Kaip norėtum dalyvauti toliau?"],
      ["Edita", "Kolegė pasijuokė iš mano akcento prie klientų.|Turbūt buvo labai nejauku. Ką tada jautei?", "Išraudau ir nutilau.|Norėjosi, kad niekas nebežiūrėtų?", "Ji paskui pasakė, kad tik juokavo.|Jai juokas, o tau tai liko?", "Liko. Nenoriu, kad kartotųsi.|Tai aiškus noras. Kaip norėtum jai tai pasakyti?"]
    ],
    [
      ["Sesė Ieva", "Nežinau, ar priimti tą darbą kitame mieste.|Didelis sprendimas. Kas tave traukia, o kas stabdo?", "Atlyginimas geras, bet palikčiau draugus.|Vienoje pusėje – galimybė, kitoje – žmonės, su kuriais jauti ryšį.", "Ir mama liks viena.|Panašu, kad rūpestis dėl mamos sveria daug. Ar kalbėjaisi su ja?", "Ne, bijau, kad ji atkalbės.|Bijai, kad jos baimė taps tavo sprendimu?"],
      ["Vilius", "Siūlo pirkti butą su didele paskola.|Rimtas žingsnis. Ko labiausiai dvejoji?", "Nuomoti man ramiau, bet tėvai sako, kad švaistau.|Spaudžia jų nuomonė ir tavo paties ramybės poreikis?", "Trisdešimt metų mokėti – baisu.|Ilgas įsipareigojimas neramina. Kaip įsivaizduoji save po penkerių metų?", "Gal norėčiau daugiau laisvės.|Panašu, kad laisvė tau svarbi. Ką ji tau reiškia kasdien?"],
      ["Neringa", "Galvoju mesti studijas.|Skamba kaip sunkiai brandinta mintis. Kas prie jos privedė?", "Nebematau savęs toje profesijoje.|O ar yra tokia, kurioje save matai?", "Traukia medžio darbai. Visi juoksis.|Bijai aplinkinių reakcijos labiau nei pačio pokyčio?", "Turbūt. Ir pinigų klausimas.|Du skirtingi rūpesčiai. Nuo kurio norėtum pradėti?"],
      ["Aurimas", "Tėvai nori, kad perimčiau ūkį.|O tu pats ko nori?", "Nežinau. Mėgstu kaimą, bet ne tokį gyvenimą be laisvadienių.|Dalis tavęs traukia, dalis – stabdo?", "Tėtis pasens, kas kitas?|Jauti atsakomybę už jį?", "Labai. Bet nenoriu paaukoti visko.|Ar yra tarpinis variantas, kurį galėtum su juo aptarti?"],
      ["Jolita", "Siūlo vadovauti skyriui, o aš dvejoju.|Geras pasiūlymas, bet matau, kad dvejoji. Dėl ko?", "Tektų vertinti buvusius bendraamžius.|Neramu, kad pasikeis santykiai?", "Ir vakarai nebebūtų mano.|Laikas sau tau svarbus?", "Taip, bet augti irgi noriu.|Abu norai tikri. Kas padėtų suprasti, ko nori labiau?"],
      ["Karolis", "Mergina nori gyventi kartu, o aš nesu tikras.|Kas kelia daugiausia abejonių?", "Myliu ją, bet man reikia savo erdvės.|Bijai, kad gyvendamas kartu neteksi savo erdvės?", "Jei pasakysiu, ji pagalvos, kad nemyliu.|Sunku, kai nori atvirumo ir bijai įskaudinti.", "Gal verta pasakyti būtent tai.|Atrodo, jau randi žodžius. Kaip tai pradėtum?"],
      ["Birutė", "Ar parduoti sodybą? Vaikai nebevažiuoja.|Ta sodyba jums turbūt daug reiškia?", "Vyras ją statė savo rankomis.|Parduoti atrodytų kaip atsisveikinti su juo?", "O išlaikyti vis sunkiau.|Spaudžia ir jausmai, ir jėgos. Ką vaikai apie tai sako?", "Neklausiau. Bijau, kad jiems nerūpės.|Suprantama baimė. O jei rūpi – ką tada norėtumėte jiems pasiūlyti?"],
      ["Marija", "Gavau stipendiją pusei metų svetur.|Puiku! Ir vis dėlto girdžiu dvejonę?", "Senelė serga, bijau nespėti.|Rūpi būti šalia jos?", "O ji sako: „Važiuok.“|Jos žodžiai ir tavo širdis traukia skirtingai?", "Nenoriu gailėtis nei vienu, nei kitu atveju.|Nelengva. Kas padėtų išlikti arti, jei išvažiuotum?"],
      ["Deividas", "Draugas siūlo kartu steigti įmonę.|Įdomu. Kas tave jaudina, o kas neramina?", "Idėja gera, bet jis mėgsta viską palikti pusiaukelėj.|Tau rūpi ir reikalas, ir draugystė?", "Jei nepavyks, susipyksim.|Brangini jį labiau nei galimą pelną?", "Turbūt. Bet atsisakyti irgi nesmagu.|Gal yra, ką norėtum susitarti raštu prieš sakydamas „taip“?"],
      ["Arvydas", "Siūlo anksčiau išeiti į pensiją, su išmoka.|Rimtas pasirinkimas. Kas jus traukia, o kas stabdo?", "Pailsėti norisi, bet darbas – visas gyvenimas.|Be darbo sunku įsivaizduoti save?", "Žmona jau planuoja keliones.|O jūsų planai sutampa su jos?", "Nežinau, neaptarėm rimtai.|Gal nuo to pokalbio ir pradėtumėte? Ko norėtumėte jos paklausti?"]
    ],
    [
      ["Draugas Paulius", "Pastaruoju metu niekas nebedžiugina.|Ačiū, kad pasakei. Nuo kada maždaug taip jautiesi?", "Gal porą mėnesių. Net į žvejybą nebenoriu.|Du mėnesiai – ilgas laikas, ir net mėgstami dalykai nebetraukia. Kaip miegi?", "Blogai. Kartais atrodo, kad nėra prasmės.|Kai sakai „nėra prasmės“ – ar būna minčių apie savižudybę? Klausiu, nes man rūpi.", "Ne, iki to ne… bet sunku.|Gerai, kad pasakei. Paieškokime kartu pagalbos – šeimos gydytojo ar linijos 116 123. Gerai?"],
      ["Kolegė Asta", "Nebegaliu keltis rytais.|Skamba labai sunkiai. Kiek laiko taip?", "Nuo rudens. Viskas pilka.|Ilgai nešiesi tą pilkumą. Kas dar pasikeitė?", "Kartais pagalvoju, kad geriau nepabusti.|Labai gerai, kad pasakei. Ar galvoji apie savižudybę?", "Ne, planų neturiu. Tik tokios mintys.|Vis tiek tai rimta, ir nenoriu, kad liktum viena. Paskambinkime kartu į 116 123 arba užrašykim pas gydytoją šiandien."],
      ["Brolis Mindaugas", "Man viskas nebesvarbu.|Girdžiu, kad tau labai sunku. Kas nutiko pastaruoju metu?", "Netekau darbo, paskui išėjo Lina.|Du dideli praradimai vienas po kito. Kaip laikaisi naktimis?", "Nemiegu ir geriu. Geriau, kad manęs nebūtų.|Klausiu tiesiai, nes man rūpi: ar galvoji apie savižudybę?", "Kartais taip.|Ačiū už tiesą. Šiąnakt neliksi vienas; skambinam 112 arba 116 123 kartu, o paskui eisim pas gydytoją."],
      ["Draugė Vaiva", "Atsiprašau, kad nebeatsakinėju. Nebeturiu jėgų.|Nereikia atsiprašyti. Džiaugiuosi, kad parašei. Kas vyksta?", "Verkiu be priežasties ir nieko nevalgau.|Tai vargina ir kūną, ir širdį. Kada prasidėjo?", "Po gimdymo. Bijau, kad esu bloga mama.|Tokie jausmai po gimdymo nėra tavo kaltė ir juos galima gydyti. Ar kyla minčių pakenkti sau ar kūdikiui?", "Ne, tik baisu.|Gerai, kad pasakei. Šiandien kartu paskambinkim šeimos gydytojui, o jei kas pasikeistų – 112."],
      ["Mokinys Kipras", "Nenoriu eiti į mokyklą. Niekada.|Panašu, kad ten labai blogai. Kas vyksta?", "Iš manęs tyčiojasi kasdien.|Labai gaila, kad tai patiri. Tu dėl to nekaltas. Nuo kada?", "Kartais noriu, kad manęs išvis nebūtų.|Ar turi minčių nusižudyti ar susižaloti? Klausiu, nes tu man svarbus.", "Buvo. Vakar.|Gerai, kad pasakei. Dabar pasakysim tėvams ir paskambinsim 116 111; jei bus pavojus – 112."],
      ["Senelis Kazys", "Po operacijos jaučiuosi niekam nereikalingas.|Girdžiu, kaip tai slegia. Kas labiausiai pasikeitė?", "Nieko nebegaliu pats. Tik našta visiems.|Jums sunku priimti pagalbą, kai pats visada padėdavote?", "Gal be manęs visiems būtų lengviau.|Man labai rūpi: ar galvojate apie savižudybę?", "Pagalvoju. Vaistų turiu daug.|Ačiū, kad pasakėte. Vaistus atiduokite man, neliksite vienas, skambinu 112 ir liksiu šalia."],
      ["Kaimynas Aidas", "Geriu kiekvieną vakarą, kitaip neužmiegu.|Atrodo, kad kažkas neduoda ramybės. Kas dedasi?", "Skolos. Nebematau išeities.|Jausmas, kad užspeitė. Ar kas nors apie tai žino?", "Niekas. Kartais galvoju viską užbaigti.|Kai sakai „užbaigti“ – ar kalbi apie savižudybę?", "Taip… bet bijau.|Gerai, kad bijai ir kad pasakei. Likime kartu ir skambinkime 112; vėliau rasime skolų konsultaciją."],
      ["Draugė Lėja", "Negaliu nustoti nerimauti, širdis daužosi.|Matau, kad tau labai neramu. Kas sukasi galvoje?", "Viskas. Kad kažkas baisaus nutiks.|Tas laukimas sekina. Kiek laiko tai tęsiasi?", "Kelis mėnesius. Vengiu išeiti iš namų.|Nerimas ima riboti gyvenimą. Ar būna minčių, kad nebenori gyventi?", "Ne, tik noriu, kad baigtųsi ši baimė.|Suprantu. Tai gydoma; ar padėtų, jei kartu užregistruotume tave pas gydytoją?"],
      ["Sūnėnas Emilis", "Niekam neįdomu, ar aš gyvas.|Man įdomu. Girdžiu, kad jautiesi labai vienas. Kas atsitiko?", "Draugai nusisuko, namie tik barniai.|Iš visų pusių sunku. Kaip ištveri?", "Pjaustau ranką, kad palengvėtų.|Ačiū, kad man patikėjai. Ar būna minčių apie savižudybę?", "Kartais.|Tu nesi blogas, ir tai galima spręsti. Šiandien kartu pasakysim tėvams ir gydytojui; jei taps pavojinga – 112."],
      ["Kolega Ramūnas", "Po avarijos nebegaliu sėsti už vairo ir nemiegu.|Sukrėtimas tebėra šalia. Kas nutinka naktimis?", "Vis matau tą akimirką.|Labai varginantis dalykas. Ar tai trukdo ir dieną?", "Darbe nebesusikaupiu, galvoju: verčiau nebūti.|Turiu paklausti: ar galvoji apie savižudybę?", "Ne, bet nebeištveriu taip.|Gerai, kad pasakei. Tokius išgyvenimus galima gydyti; paskambinkim gydytojui šiandien, o jei pablogės – 116 123 ar 112."]
    ]
  ];
  const ADVICE = ["Tiesiog pasakyk „ne“.", "Aš tavo vietoje viską mesčiau.", "Reikėtų anksčiau eiti miegoti.", "Daugiau sportuok, padės.", "Man irgi taip buvo, klausyk, kaip išsisukau…", "Parašyk skundą ir baigta.", "Susidaryk sąrašą ir nebeliks bėdos.", "Paprasčiausiai nekreipk dėmesio.", "Žinai, ką reikia daryti? Išeiti atostogų.", "Aš tai iškart pasakyčiau viską į akis.", "Nusipirk ką nors gražaus ir praeis.", "Perskaityk vieną knygą, ten viskas parašyta.", "Susirask naują pomėgį.", "Pakalbėk su juo griežčiau.", "Mano pusbrolis padarė kitaip, daryk kaip jis."];
  const DISMISS = ["Na, čia smulkmena.", "Kitiems būna daug blogiau.", "Neimk į galvą.", "Kaip nors susitvarkys.", "Visiems dabar taip.", "Per daug galvoji.", "Nedramatizuok.", "Nieko tokio, praeis.", "Na, kaip nors. O ar matei vakar rungtynes?", "Susiimk, tau viskas gerai.", "Tu visada viską priimi per jautriai.", "Gerai jau, gerai.", "Na, toks gyvenimas.", "Rytoj bus geriau, ir tiek.", "Nekalbėk nesąmonių."];
  async function runListen(x) {
    const d = x.draw('pokalbis' + x.level, TALKS[x.level - 1], 1)[0]; let score = 0, trust = 2;
    const adv = x.shuffle(ADVICE), no = x.shuffle(DISMISS);
    const t = { who: d[0], turns: d.slice(1).map((l, i) => l.split('|').concat(adv[i], no[i])) };
    for (let i = 0; i < t.turns.length; i++) {
      const [say, good, advice, dis] = t.turns[i];
      const opts = x.shuffle([good, advice, dis]), correct = opts.indexOf(good);
      const q = x.el('div', null, x.el('p', { class: 'sq-bubble' }, x.el('b', null, t.who + ': '), say), x.el('p', { class: 'note' }, 'Atvirumas (kuo daugiau pilnų taškų, tuo atviriau kalba): ' + '●'.repeat(trust) + '○'.repeat(6 - trust)));
      const pick = await x.ask(q, opts, { correct, head: `Replika ${i + 1} iš ${t.turns.length}`, why: k => opts[k] === good ? 'Atspindėjai jausmą ar paklausei – žmogus gali tęsti.' : opts[k] === advice ? 'Per greitas patarimas ar tavo istorija nukreipia dėmesį nuo kalbančiojo.' : 'Nuvertinimas ar temos keitimas dažniausiai pokalbį uždaro.' });
      if (pick === correct) { score++; trust = Math.min(6, trust + 1); } else trust = Math.max(0, trust - 1);
    }
    x.done({ score, total: t.turns.length, label: `Gerų klausymosi atsakymų: ${score} iš ${t.turns.length}`, note: x.level === 6 ? 'Apie savižudybę paklausti tiesiai yra gerai. Jei kyla pavojus – 112; emocinė parama – 116 123.' : 'Tikrame pokalbyje nėra vieno teisingo sakinio – svarbu, kad kitas jaustųsi išgirstas.' });
  }

  /* ---------- 2. Tęstiniai klausimai: tikrinamas parašytas klausimas ---------- */
  const SAID = `
Vakar pagaliau pradėjau lankyti šokius.|Kaip jauteisi per pirmą šokių pamoką?
Savaitgalį perdažiau virtuvę.|Kokią spalvą pasirinkai virtuvei ir kuo ji tau patinka?
Mano šuo suvalgė pusę batų dėžės.|Ką šuo veikė, kai radai tą dėžę, ir kaip jauteisi?
Perskaičiau knygą, kuri man apvertė požiūrį.|Kas toje knygoje tau pasirodė svarbiausia?
Nuo pirmadienio keičiu darbą.|Kas naujame darbe tau atrodo įdomiausia?
Visą vasarą auginau pomidorus balkone.|Kaip tau sekėsi su pomidorais ir kas patiko labiausiai?
Buvau kalnuose ir pirmą kartą pamačiau ledyną.|Ką jautei, kai pamatei ledyną pirmą kartą?
Sūnus išvažiavo mokytis į kitą miestą.|Kaip jautiesi, kai sūnus mokosi kitame mieste?
Pradėjau mokytis italų kalbos.|Kas italų kalboje tau labiausiai patinka?
Vakar išsikepiau pirmą naminę duoną.|Kaip jauteisi, kai duona pavyko iškepti?
Užsiregistravau į bėgimo varžybas.|Kas tau svarbiausia šiose varžybose?
Mano sesuo laukiasi kūdikio.|Kaip jauteisi, kai sužinojai apie sesers kūdikį?
Pagaliau išmokau plaukti.|Ką jautei pirmą kartą nuplaukęs be pagalbos?
Persikėliau į naują butą.|Kas naujame bute tau patinka labiausiai?
Savanoriauju gyvūnų prieglaudoje.|Kuo tau svarbus darbas gyvūnų prieglaudoje?
Vakar buvau senelio dirbtuvėse.|Ką senelio dirbtuvėse radai svarbiausio sau?
Įsigijau seną fotoaparatą.|Kas tame fotoaparate tau labiausiai patiko?
Šią savaitę laikiau egzaminą.|Kaip jauteisi išėjęs iš egzamino?
Vėl pradėjau groti pianinu.|Kas paskatino grįžti prie pianino ir kaip jautiesi grodamas?
Buvome prie jūros tris dienas.|Kuri akimirka prie jūros tau atrodo geriausia?
Mokausi siūti drabužius.|Kokį drabužį siūti tau labiausiai patiktų?
Gavau kvietimą dėstyti kursuose.|Kas tau svarbu ruošiantis dėstyti kursuose?
Mano katė atsivedė kačiukų.|Kaip jauteisi pirmą kartą pamatęs kačiukus?
Pradėjau dviračiu važiuoti į darbą.|Kas patinka važiuojant dviračiu į darbą?
Vakar gaminau vakarienę dvylikai žmonių.|Kaip jauteisi gamindamas tiek žmonių vakarienę?
Atradau seną šeimos nuotraukų albumą.|Kuri nuotrauka albume tau pasirodė svarbiausia?
Dalyvavau protmūšyje ir laimėjom.|Koks klausimas protmūšyje tau atrodo įsimintiniausias?
Šiemet pirmą kartą slidinėjau.|Ką jautei pirmą kartą slidinėdamas?
Atsisakiau socialinių tinklų mėnesiui.|Kaip jautiesi be socialinių tinklų?
Pasodinau obelį tėvų kieme.|Kuo tau svarbi ta obelis tėvų kieme?
Vaikas išmoko važiuoti dviračiu.|Kaip atrodė vaiko veidas, kai pavyko važiuoti dviračiu?
Skaitau apie senovės Romą.|Kas apie senovės Romą tau labiausiai patinka?
Pradėjau lankyti keramikos būrelį.|Ką keramikos būrelyje jauti lipdydamas?
Vakar netikėtai sutikau klasės draugą.|Kaip jauteisi sutikęs klasės draugą po tiek laiko?
Įstojau į chorą.|Kas chore tau kol kas patinka labiausiai?
Grįžau iš žygio po pelkę.|Ką pelkės žygyje radai įspūdingiausio, kas patiko?
Mama išmoko naudotis planšete.|Kaip mama jautėsi, kai pavyko naudotis planšete?
Keičiu mitybos įpročius kartu su gydytoju.|Kas keičiant mitybos įpročius tau atrodo sunkiausia?
Parašiau pirmą eilėraštį po daugelio metų.|Kas paskatino parašyti eilėraštį ir ką jautei?
Mano komanda baigė didelį projektą.|Kuo tau svarbus šis komandos projektas?
Nusipirkau pirmą automobilį.|Kaip jautiesi vairuodamas pirmą automobilį?
Lankiausi muziejuje su močiute.|Ką močiutė muziejuje pasakojo, kas tau patiko?
Išbandžiau kalnų dviratį.|Kuri kalnų dviračio trasos dalis labiausiai patiko?
Priėmėme į namus šunį iš prieglaudos.|Kaip šuo jaučiasi namuose pirmosiomis dienomis?
Mokausi vairuoti motociklą.|Kas mokantis vairuoti motociklą tau atrodo sunkiausia?
Ruošiu kalbą draugo vestuvėms.|Ką vestuvių kalboje tau svarbiausia pasakyti?
Pradėjau rašyti dienoraštį.|Kaip jautiesi vakarais, kai rašai dienoraštį?
Išvažiavau viena savaitgaliui į kaimą.|Ką kaime radai, kas tau buvo svarbu?
Vakar kalbėjausi su vadovu dėl atlyginimo.|Kaip jauteisi po pokalbio su vadovu?
Surengiau kiemo šventę.|Kas kiemo šventėje tau patiko labiausiai?
Pradėjau lankyti baseiną rytais.|Kaip jautiesi po rytinio baseino?
Perskaičiau laišką, kurį rašė mano prosenelis.|Ką prosenelio laiške radai svarbiausio?
Nusprendžiau studijuoti psichologiją.|Kas psichologijos studijose tau atrodo patraukliausia?
Sukūriau mažą daržą ant palangės.|Kas auginant daržą ant palangės labiausiai patinka?
Dukra gavo pirmą vaidmenį spektaklyje.|Kaip dukra jautėsi, kai gavo vaidmenį spektaklyje?
Pernakvojom palapinėje miške.|Ką jautei naktį palapinėje miške?
Išmokau keisti dviračio padangą.|Kaip jautiesi dabar, kai moki pakeisti padangą?
Susitaikiau su broliu po ilgo nesutarimo.|Kas susitaikant su broliu tau buvo svarbiausia?
Pradėjau rinkti pašto ženklus.|Koks pašto ženklas tavo rinkinyje tau patinka labiausiai?
Grįžau į darbą po vaiko priežiūros atostogų.|Kaip jautiesi grįžęs į darbą po atostogų?`.split('\n').filter(Boolean).map(l => l.split('|'));
  const OPENW = /^(o\s+)?(kaip|ko|ką|kas|kodėl|kur|kada|koks|kokia|kokį|kokią|kokie|kokios|kokias|kokiu|kuo|kiek|kuris|kuri|kurį|kurią|kam|papasakok|iš kur|nuo ko|su kuo|apie ką)(?![\p{L}])/iu;
  const stemHit = (q, s) => { const words = s.toLowerCase().match(/[\p{L}]{4,}/gu) || []; const ql = q.toLowerCase(); return words.some(w => ql.includes(w.slice(0, Math.max(3, Math.min(w.length - 2, 5))))); };
  const CHECKS = {
    q: ['Baigiasi klaustuku', q => q.trim().endsWith('?')],
    open: ['Atviras (prasideda „kaip“, „ką“, „kas“…, ne „ar“)', q => OPENW.test(q.trim())],
    len: ['Bent 3 žodžiai', q => q.trim().split(/\s+/).length >= 3],
    link: ['Remiasi tuo, kas pasakyta (pakartoja bent vieną žodį)', (q, s) => stemHit(q, s)],
    soft: ['Be „kodėl“, kuris gali skambėti kaip priekaištas', q => !/(?<![\p{L}])kodėl(?![\p{L}])/iu.test(q)],
    feel: ['Klausia apie jausmą ar prasmę (jaut-, patik-, svarb-, atrod-)', q => /jau[tč]|pati[nk]|svarb|atrod|reišk/i.test(q)],
    other: ['Kalba apie pašnekovą, ne apie tave', q => !/(?<![\p{L}])(aš|man|mano)(?![\p{L}])/iu.test(q)]
  };
  async function runQuestions(x) {
    const L = x.level;
    const rules = [['q', 'open'], ['q', 'open', 'len', 'link'], ['q', 'open', 'len', 'link', 'other'], ['q', 'open', 'len', 'link', 'other', 'feel'], ['q', 'open', 'len', 'link', 'other', 'feel', 'soft'], ['q', 'open', 'len', 'link', 'other', 'feel', 'soft']][L - 1];
    const n = [2, 3, 3, 3, 4, 5][L - 1];
    const items = x.draw('teiginiai' + L, SAID, n);
    let score = 0, total = 0;
    for (let i = 0; i < items.length; i++) {
      const [said, model] = items[i];
      await new Promise(res => {
        x.clear(); x.p(`Teiginys ${i + 1} iš ${n}`, 'sr-head'); x.p('<b>Pašnekovas:</b> ' + x.esc(said), 'sq-bubble');
        const inp = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Tavo tęstinis klausimas', placeholder: 'Tavo klausimas…' });
        x.add(x.el('label', { class: 'f' }, 'Parašyk tęstinį klausimą', inp));
        x.add(x.el('ul', { class: 'note' }, rules.map(r => x.el('li', null, CHECKS[r][0]))));
        const msg = x.p('', 'note');
        const check = x.btn('Tikrinti', () => {
          if (x.unsure(inp.value, msg)) return;
          const res2 = rules.map(r => [CHECKS[r][0], CHECKS[r][1](inp.value, said)]); const ok = res2.filter(z => z[1]).length; score += ok; total += rules.length;
          inp.disabled = true; check.remove();
          x.add(x.el('ul', { class: 'sr-fb' }, res2.map(z => x.el('li', null, (z[1] ? '✓ ' : '✗ ') + z[0]))));
          x.p('<b>Pavyzdys:</b> ' + x.esc(model), 'note');
          const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx);
        });
        x.row(check);
        x.auto(() => inp.value ? check : { fill: inp, value: model });
      });
    }
    x.done({ score, total, label: `Įvykdyta taisyklių: ${score} iš ${total}`, note: 'Kompiuteris tikrina tik klausimo formą. Ar klausimas tikrai įdomus pašnekovui, parodys tik jis pats.' });
  }

  /* ---------- 3. Paklausk, o ne spėk ---------- */
  // tema + 4 dalykai: [teiginys, klausimas, atsakymas „labai tinka“, atsakymas „netinka“]
  const TOPICS = [
    ["gimtadienio planai", ["Nori daug žmonių", "Kiek žmonių norėtum matyti?", "Kuo daugiau – kviesk visus!", "Du tris artimiausius, ne daugiau."], ["Nori netikėtumo", "Kaip žiūri į staigmenas?", "Labai mėgstu, nieko man nesakykit.", "Nemėgstu – noriu žinoti, kas bus."], ["Nori išvykos į gamtą", "Kur norėtum praleisti tą dieną?", "Kur nors prie ežero, lauke.", "Namie arba mieste, be jokių kelionių."], ["Nori dovanos daikto", "Kas tave labiausiai pradžiugintų?", "Daiktas, kurį galėčiau laikyti rankose.", "Daiktų nereikia, geriau kartu praleistas laikas."]],
    ["kaip palaikyti po blogos dienos", ["Nori patarimų", "Ar nori, kad siūlyčiau sprendimus?", "Taip, iškart sakyk, ką daryti.", "Tik jei paklausiu."], ["Nori pabūti vienumoje", "Kas tau padeda po sunkios dienos?", "Pusvalandis tylos, paskui jau galiu kalbėti.", "Kad kas nors būtų šalia nuo pirmos minutės."], ["Nori išsikalbėti iškart", "Kada geriausia paklausti, kas nutiko?", "Ant slenksčio, kol nepamiršau.", "Po vakarienės, ne ant slenksčio."], ["Nori apkabinimo", "Kaip man parodyti, kad palaikau?", "Apkabink, to labiausiai reikia.", "Geriau be prisilietimų, užtenka arbatos."]],
    ["savaitgalio pagalba", ["Nori, kad darbus padarytum už jį", "Gal viską padarysiu aš, o tu pailsėsi?", "Būtų puiku, jėgų nebėra.", "Ne, aš ne ligonis."], ["Nori dirbti kartu", "Kaip norėtum pasidalyti darbus?", "Darykim viską dviese.", "Kiekvienas savo kampe, taip greičiau."], ["Svarbiausia – pabendrauti", "Ko labiausiai lauki šį šeštadienį?", "Papasakosi, kas naujo, o darbai palauks.", "Kad darbai būtų baigti iki pietų."], ["Nori pradėti anksti", "Kelintą man atvažiuoti?", "Septintą ryto, nelaukim.", "Ne anksčiau kaip vidurdienį."]],
    ["kaip teikti grįžtamąjį ryšį", ["Nori viešo pagyrimo", "Kaip jautiesi, kai giria prie visų?", "Smagu, tegul visi girdi.", "Nejaukiai."], ["Nori konkrečių pastabų", "Kas tau naudingiausia atsiliepimuose?", "Konkretūs pavyzdžiai, ne „šaunu“.", "Užtenka bendro įspūdžio, smulkmenos vargina."], ["Nori pastabų raštu", "Kaip tau patogiausia gauti pastabas?", "Raštu, kad galėčiau apgalvoti.", "Gyvai, laiškai man atrodo šalti."], ["Nori jų iškart", "Kada geriausias metas pastaboms?", "Iškart, kol viskas šviežia.", "Kitą dieną, ne tuoj po darbo."]],
    ["atostogos", ["Nori aktyvių užsiėmimų", "Kas per atostogas būtų smagiausia?", "Baidarės, dviračiai, kuo daugiau judėti.", "Gulėti su knyga."], ["Nori daug laiko kartu", "Kiek laiko norėtum praleisti su mumis?", "Visą – tam ir atostogos.", "Vakarus gerai, bet ne visą dieną."], ["Nori pasikviesti draugą", "Ką manai apie draugą kartu?", "Labai noriu, be draugo nuobodu.", "Ne, noriu tik šeimos."], ["Nori muziejų", "Kaip žiūri į muziejus ir senamiesčius?", "Įdomu, galiu vaikščioti visą dieną.", "Tempimosi po muziejus tikrai nenorėčiau."]],
    ["kaip bendrauti su nauja kaimyne", ["Nori dažnų vizitų", "Kaip dažnai mėgstate sulaukti svečių?", "Bet kada, durys atviros.", "Retai, dirbu iš namų."], ["Mielai padėtų kaimynams", "Jei prireiktų pagalbos, ar galima kreiptis?", "Žinoma, galiu ir gėles palaistyti.", "Atvirai – neturiu tam laiko."], ["Nori būti pakviesta į kiemo šventę", "Ar įdomios kiemo šventės?", "Labai, kvieskit būtinai.", "Ne, triukšmingų susibūrimų vengiu."], ["Patinka netikėti užsukimai", "Kaip patogiausia su jumis susisiekti?", "Tiesiog pasibelskite.", "Žinute; be įspėjimo neužsukite."]],
    ["vakarienė svečiuose", ["Mėgsta aštrų maistą", "Kiek aštraus maisto mėgsti?", "Kuo aštriau, tuo geriau.", "Visai negaliu, net pipirų."], ["Nori gaminti kartu", "Gal nori padėti virtuvėje?", "Taip, duok man peilį ir daržoves.", "Geriau pasėdėsiu ir paplepėsiu."], ["Nori naujų patiekalų", "Ar mėgsti ragauti ką nors negirdėto?", "Visada, nustebink mane.", "Geriau tai, ką pažįstu."], ["Gali sėdėti iki vėlumos", "Iki kelintos galėsi pasilikti?", "Kiek norėsit, rytoj laisva diena.", "Devintą turiu jau būti namie."]],
    ["bendras projektas darbe", ["Nori aiškaus plano iš anksto", "Kaip tau patogiau pradėti?", "Pirma susirašykim visus žingsnius.", "Pradėkim daryti, planas susiklostys."], ["Nori dirbti savarankiškai", "Kaip nori pasidalyti užduotis?", "Duok man atskirą dalį, ją padarysiu be pagalbos.", "Geriau sėskim ir darykim dviese."], ["Nori dažnų susitikimų", "Kaip dažnai aptarinėkim eigą?", "Kasdien po dešimt minučių.", "Kartą per savaitę pakanka."], ["Nori pristatyti rezultatą", "Kas pristatys darbą?", "Mielai aš, man tai patinka.", "Tik ne aš, kalbėti prie visų nemėgstu."]],
    ["senelės jubiliejus", ["Nori didelės šventės", "Kokios šventės norėtum?", "Visa giminė ir ilgas stalas.", "Tik patys artimiausi, ramiai."], ["Nori prisiminimų ir nuotraukų", "Ar parodyti senas nuotraukas?", "Labai norėčiau, papasakosiu istorijas.", "Nereikia, man nuo jų liūdna."], ["Nori muzikos ir šokių", "O kaip dėl muzikos?", "Armonika ir šokiai iki vakaro.", "Kad būtų tylu ir galėtume kalbėtis."], ["Nori gaminti be pagalbos", "Kas rūpinsis vaišėmis?", "Gaminsiu aš, to niekam neatiduosiu.", "Užsakykit, noriu bent kartą pailsėti."]],
    ["kaip padėti mokytis", ["Nori, kad kas sėdėtų šalia", "Kaip tau geriau mokytis?", "Kai kas nors sėdi kartu.", "Vienam, uždarytomis durimis."], ["Nori būti paklausinėtas", "Ar tave paklausinėti?", "Taip, klausk visko iš eilės.", "Ne, tada sutrinku."], ["Nori trumpų pertraukų", "Kiek laiko gali susikaupti?", "Po dvidešimt minučių reikia atsikvėpti.", "Galiu sėdėti dvi valandas be pertraukos."], ["Nori priminimų", "Ar priminti, kada pradėti?", "Primink, nes lengvai pamirštu.", "Neprimink, tai tik erzina."]],
    ["persikraustymas", ["Nori daiktus pakuoti be pagalbos", "Ar padėti supakuoti?", "Daiktus pakuosiu tik savo rankomis.", "Imk viską, kas po ranka."], ["Reikia automobilio", "Kuo vešim daiktus?", "Be mašinos niekaip, gal turi?", "Transportą jau užsisakiau."], ["Nori viską baigti per dieną", "Per kiek laiko nori persikraustyti?", "Per vieną dieną ir pamiršti.", "Neskubu, vežiokim visą savaitę."], ["Nori pagalbos tvarkantis naujuose namuose", "O po to ar reikės pagalbos?", "Taip, be pagalbos dėžės stovės metus.", "Ne, susidėliosiu pamažu savaip."]],
    ["kaip sveikinti kolegę su jubiliejumi", ["Nori dėmesio per susirinkimą", "Kaip norėtum paminėti tą dieną?", "Su tortu ir visais – būtų smagu.", "Tik be viešumo, prašau."], ["Nori bendros dovanos", "Ar sumesti bendrai dovanai?", "Būtų miela gauti ką nors nuo visų.", "Nieko nepirkit, man nepatogu."], ["Nori daug sveikinimų žinutėmis", "Ar parašyti apie tai bendrame pokalbyje?", "Parašykit, malonu skaityti.", "Geriau nerašykit, nesinori triukšmo."], ["Nori laisvos popietės", "Kas tą dieną būtų maloniausia?", "Išeiti anksčiau ir būti su šeima.", "Įprasta darbo diena su komanda."]],
    ["šuns priežiūra, kol šeimininko nebus", ["Šuniui reikia ilgų pasivaikščiojimų", "Kiek laiko su juo vaikščioti?", "Bent po valandą ryte ir vakare.", "Užtenka kelių minučių kieme."], ["Galima vaišinti skanėstais", "O skanėstų duoti galima?", "Duok, jis jų nusipelno.", "Jokių – skrandis jautrus."], ["Šuo bijo svetimų šunų", "Kaip jis elgiasi sutikęs kitus šunis?", "Labai bijo, apeik iš tolo.", "Draugiškas, leisk pasiuostyti."], ["Šeimininkas nori žinučių kasdien", "Ar siųsti naujienas?", "Kasdien po nuotrauką, kitaip nerimausiu.", "Rašyk tik jei kas nutiktų."]],
    ["laisvas vakaras dviese", ["Nori išeiti iš namų", "Kur norėtum šį vakarą būti?", "Bet kur, tik ne namie.", "Ant sofos po pledu."], ["Nori daug kalbėtis", "Ko labiausiai norisi – pokalbio ar tylos?", "Pasikalbėti, seniai nebuvo progos.", "Pabūti kartu tylint."], ["Nori filmo", "Gal ką nors pažiūrim?", "Taip, net turiu omeny.", "Tik ne ekranai, akys pavargo."], ["Nori anksti gulti", "Iki kada šiandien ištversi?", "Devintą jau snausiu.", "Galiu ir iki vidurnakčio."]]
  ];
  const NAMES = ["Aistė", "Deividas", "Jonas", "Lina", "Kajus", "Vaida", "Monika", "Rokas", "Ieva", "Paulius", "Rūta", "Tomas", "Eglė", "Marius", "Gabija", "Saulius", "Kristina", "Arnas"];
  const IRRELEVANT = `\nKokia tavo mėgstama spalva?|Žalia.
Koks vakar buvo oras?|Lijo.
Kur šiandien pietavai?|Valgykloje.
Koks tavo telefono modelis?|Neatsimenu.
Kokio dydžio batus avi?|Keturiasdešimto.
Ar matei vakar rungtynes?|Ne.
Kiek kainavo tavo striukė?|Jau nebepamenu.
Kokiu autobusu važinėji?|Septintu.
Ar išsivalei dantis?|…
Kelintą šiandien atsikėlei?|Septintą.`.split('\n').filter(Boolean).map(l => l.split('|'));
  function makePerson(x, L) {
    const t = x.draw('tema' + L, TOPICS, 1)[0], k = L >= 4 ? 4 : 3;
    const dims = [], qs = [];
    x.sample(t.slice(1), k).forEach(([label, q, yes, no]) => {
      const high = Math.random() < .5;
      dims.push([label, high ? 7 + x.rnd(4) : x.rnd(4)]); qs.push([q, high ? yes : no]);
    });
    qs.push(...x.sample(IRRELEVANT, [1, 1, 2, 2, 3, 3][L - 1]));
    return { name: x.sample(NAMES, 1)[0], topic: t[0], dims, qs, ask: [3, 3, 3, 3, 3, 2][L - 1] };
  }
  async function runAskDontGuess(x) {
    const p = makePerson(x, x.level);
    const guess = (title, prev) => new Promise(res => {
      x.clear(); x.p(title, 'sr-head'); x.p(`${x.esc(p.name)}: ${x.esc(p.topic)}. Kiek tinka kiekvienas teiginys? (0 – visai ne, 10 – labai)`, 'sr-q');
      const rs = p.dims.map(([d], i) => { if (prev) d += ` (pirmas spėjimas: ${prev[i]})`; const out = x.el('b', null, ' 5'); const r = x.el('input', { type: 'range', min: '0', max: '10', value: '5', 'aria-label': d }); r.oninput = () => out.textContent = ' ' + r.value; x.add(x.el('label', { class: 'f' }, d + ':', out, r)); return r; });
      const ok = x.btn('Spėju', () => res(rs.map(r => +r.value))); x.row(ok); x.auto(() => ok);
    });
    const first = await guess('1 spėjimas – dar nieko nežinai');
    let left = p.ask;
    await new Promise(res => {
      x.clear(); x.p(`Gali užduoti tik ${x.form(left, 'klausimą', 'klausimus', 'klausimų')}. Rinkis naudingiausius.`, 'sr-q');
      const log = x.el('div'); const counter = x.p('', 'sr-head');
      const show = () => counter.textContent = 'Liko klausimų: ' + left;
      const go = x.btn('Spėti iš naujo', res);
      const btns = x.shuffle(p.qs).map(([q, a]) => { const b = x.el('button', { type: 'button', class: 'sr-opt' }, q); b.onclick = () => { if (!left) return; left--; b.disabled = true; log.append(x.el('p', { class: 'sq-bubble' }, x.el('b', null, p.name + ': '), a)); show(); if (!left) btns.forEach(z => z.disabled = true); }; return b; });
      show(); x.add(x.el('div', { class: 'sr-opts' }, btns), log); x.row(go);
      x.auto(() => left ? btns.find(b => !b.disabled) : go);
    });
    const second = await guess('2 spėjimas – po klausimų', first);
    const err = g => g.reduce((s, v, i) => s + Math.abs(v - p.dims[i][1]), 0) / p.dims.length;
    const score = second.filter((v, i) => Math.abs(v - p.dims[i][1]) <= 2).length;
    const f = v => v.toFixed(1).replace('.', ',');
    x.done({ score, total: p.dims.length, label: `Vidutinė paklaida: prieš ${f(err(first))}, po ${f(err(second))}`, note: `Kuo mažesnė paklaida, tuo tiksliau spėjai. Tikslūs atsakymai: ${p.dims.map(([d, v]) => x.esc(d) + ' – ' + v).join('; ')}. Pataikyta (±2): ${score} iš ${p.dims.length}.` });
  }

  /* ---------- 4. „Aš“ teiginiai: dėlioti dalis ---------- */
  const IST = `
Draugas trečią kartą pavėlavo.|Suprantu, kad kamščių nenuspėsi|Kai laukiu pusvalandį be žinios,|aš susierzinu,|nes man svarbu galėti planuoti vakarą.|Ar galėtum parašyti, jei vėluosi?
Sugyventinis palieka indus kriauklėje.|Suprantu, kad grįžti pavargęs|Kai vakare randu pilną kriauklę,|jaučiuosi nusivylęs,|nes man svarbu, kad darbus dalytumėmės.|Gal susitarkime, kas plauna kuriomis dienomis?
Kolega pertraukia per susirinkimus.|Suprantu, kad tema tau įdomi|Kai nutraukiama mano mintis,|aš suglumstu,|nes noriu ją pasakyti iki galo.|Ar gali palaukti, kol baigsiu?
Mama skambina darbo metu.|Suprantu, kad nori pasikalbėti|Kai skambutis užklumpa per susitikimą,|įsitempiu,|nes negaliu tau skirti dėmesio.|Gal pasiskambinkime po šeštos?
Paauglė negrįžo sutartu laiku.|Suprantu, kad su draugais smagu|Kai sutarta valanda praeina ir nėra žinios,|aš labai sunerimstu,|nes man svarbu, kad būtum saugi.|Ar parašysi, jei užtruksi?
Kaimynas vėlai vakare leidžia garsią muziką.|Suprantu, kad norisi atsipalaiduoti|Kai po dešimtos girdžiu bosą,|pykstu,|nes man reikia išsimiegoti.|Ar galėtumėte po dešimtos pritildyti?
Bendradarbis pasiskolina daiktus ir negrąžina.|Suprantu, kad skubėjai|Kai neberandu segiklio ant stalo,|susierzinu,|nes man jo reikia darbui.|Gal grąžintum tą pačią dieną?
Draugė per susitikimą nuolat žiūri į telefoną.|Suprantu, kad tau daug kas rašo|Kai pasakoju, o tu žiūri į ekraną,|pasijuntu neįdomus,|nes man svarbu, kad girdėtum.|Gal pusvalandį padėkime telefonus?
Brolis be klausimo paėmė dviratį.|Suprantu, kad tau reikėjo greitai nuvažiuoti|Kai išeinu ir dviračio nėra,|supykstu,|nes planavau juo važiuoti.|Ar kitą kartą gali pirma paklausti?
Vadovas skiria užduotis penktadienio vakarą.|Suprantu, kad terminai spaudžia|Kai užduotį gaunu penktadienį po penkių,|įsitempiu,|nes savaitgalį noriu pailsėti.|Gal galėtume aptarti darbus ketvirtadienį?
Vyras nepasako, kad grįš vėliau.|Suprantu, kad kartais užtrunki netikėtai|Kai vakarienė atšąla ir žinios nėra,|sunerimstu,|nes man svarbu žinoti, kad viskas gerai.|Ar gali atsiųsti trumpą žinutę?
Žmona perstato mano įrankius.|Suprantu, kad nori tvarkos garaže|Kai nerandu atsuktuvo savo vietoje,|susierzinu,|nes man svarbu greitai rasti.|Gal tvarkykime juos kartu?
Draugas viešai pajuokauja apie mano svorį.|Suprantu, kad norėjai pralinksminti|Kai juokaujama apie mano kūną,|man skaudu,|nes noriu jaustis gerbiamas.|Prašau apie tai nebejuokauti.
Kambario draugas neišneša šiukšlių.|Suprantu, kad turi daug paskaitų|Kai šiukšliadėžė persipildžiusi trečią dieną,|jaučiuosi nepatenkintas,|nes man svarbi švara.|Ar išneštum antradieniais ir penktadieniais?
Sesė dalijasi mano nuotraukomis neatsiklaususi.|Suprantu, kad nuotraukos tau patiko|Kai pamatau save paskelbtą internete,|man nejauku,|nes noriu pats spręsti, kas mane mato.|Ar pirma paklaustum?
Kolegė atideda savo darbo dalį.|Suprantu, kad turi ir kitų darbų|Kai tavo dalis ateina paskutinę dieną,|įsitempiu,|nes nespėju jos patikrinti.|Gal susitartume dėl dienos anksčiau?
Tėtis pataria, kaip auklėti vaikus.|Suprantu, kad tau rūpi anūkai|Kai prie vaiko pataisai mano sprendimą,|jaučiuosi menkinama,|nes man svarbu, kad vaikas matytų mano pasitikėjimą.|Gal pastabas aptarkime dviese?
Partneris pamiršta apie bendrus planus.|Suprantu, kad savaitė buvo sunki|Kai sužinau, kad susitarei su draugais tą patį vakarą,|nusiviliu,|nes man svarbu mūsų laikas.|Gal susirašykime planus į bendrą kalendorių?
Vaikas nesėda prie namų darbų.|Suprantu, kad po mokyklos norisi žaisti|Kai pamokos prasideda vėlai vakare,|nerimauju,|nes man svarbu, kad išsimiegotum.|Gal pradėkime pamokas po užkandžio?
Draugas visada renkasi vietą pats.|Suprantu, kad gerai pažįsti miestą|Kai planas nusprendžiamas be manęs,|pasijuntu nustumtas,|nes norėčiau irgi pasiūlyti.|Gal kitą kartą vietą parinksiu aš?
Treneris šaukia treniruotėje.|Suprantu, kad norite, jog tobulėtume|Kai pastabos išsakomos rėkiant,|įsitempiu,|nes geriau mokausi ramiai.|Gal galėtumėte pasakyti ramesniu balsu?
Kaimynė palieka šiukšles laiptinėje.|Suprantu, kad sunku nešti iš karto|Kai maišas stovi per naktį,|man nemalonu,|nes laiptinė mūsų visų.|Ar galėtumėte išnešti tą pačią dieną?
Kolega komentuoja mano pietus.|Suprantu, kad tau įdomu|Kai kasdien girdžiu pastabas apie maistą,|jaučiuosi nesmagiai,|nes noriu pavalgyti ramiai.|Gal apie tai nekalbėkime?
Draugė atsisako susitikimų paskutinę minutę.|Suprantu, kad planai keičiasi|Kai žinutė ateina jau man išėjus,|nusiviliu,|nes laiką buvau atidėjusi tau.|Gal perspėtum bent prieš porą valandų?
Sugyventinis žiūri televizorių garsiai, kai dirbu.|Suprantu, kad po darbo nori atsipūsti|Kai girdžiu laidą per skambutį,|susierzinu,|nes man reikia susikaupti.|Gal dėtumeisi ausines iki šeštos?
Vadovė mano idėją pristato kaip savo.|Suprantu, kad pristatymas buvo skubus|Kai neišgirstu savo vardo,|jaučiuosi nuvertinta,|nes man svarbu, kad indėlis būtų matomas.|Ar kitame susirinkime galėtumėte tai paminėti?
Draugas pasiskolino pinigų ir tyli.|Suprantu, kad dabar gali būti sunkiau|Kai sutarta data praeina be žinios,|jaučiu nepatogumą,|nes noriu, kad pinigai netaptų tarp mūsų siena.|Gal sutarkime, kada ir kaip grąžinsi?
Anyta ateina be įspėjimo.|Suprantu, kad norite pamatyti anūkus|Kai skambutis į duris netikėtas,|sutrinku,|nes man svarbu pasiruošti.|Gal paskambintumėte prieš išvažiuodami?
Grupės draugas neatsako į darbo žinutes.|Suprantu, kad pranešimų gausu|Kai dvi dienas negaunu atsakymo,|nerimauju,|nes nuo to priklauso mūsų terminas.|Ar galėtum atsakyti bent trumpai per dieną?
Vaikas pertraukia kalbant telefonu.|Suprantu, kad nori kai ką man parodyti|Kai kalbu darbo reikalais ir tu šauki,|man sunku susikaupti,|nes pašnekovas manęs negirdi.|Gal uždėtum ranką man ant peties ir palauktum?
Partneris be aptarimo nusipirko brangų daiktą.|Suprantu, kad labai jo norėjai|Kai sužinau apie pirkinį iš sąskaitos,|sunerimstu,|nes man svarbu kartu planuoti pinigus.|Gal dėl didesnių pirkinių pasitarkime?
Kolega kalba garsiai telefonu bendrame kabinete.|Suprantu, kad klientai skambina dažnai|Kai pokalbis tęsiasi šalia mano stalo,|išsiblaškau,|nes man reikia tylos skaičiavimams.|Gal ilgesnius skambučius perkeltum į posėdžių kambarį?`.split('\n').filter(Boolean).map(l => l.split('|'));
  const BAD = ['Tu visada taip darai,', 'tau visiškai nerūpi,', 'normalūs žmonės taip nesielgia,', 'ir privalai tai pakeisti.', 'kitaip pamatysi.', 'nes esi egoistas.'];
  async function runIStatements(x) {
    const L = x.level; const withUnderstand = L >= 4; const items = x.draw('situacijos' + L, IST, 3); let score = 0, total = 0;
    for (let i = 0; i < 3; i++) {
      const [sit, und, fact, feel, why, ask] = items[i];
      const good = withUnderstand ? [und + '.', fact, feel, why, ask] : [fact, feel, why, ask];
      const bad = x.sample(BAD, [0, 1, 2, 2, 3, 4][L - 1]);
      await new Promise(res => {
        x.clear(); x.p(`Situacija ${i + 1} iš 3`, 'sr-head'); x.p(x.esc(sit), 'sr-q');
        x.p(`Bakstelėk dalis tokia tvarka, kokia sakytum: ${withUnderstand ? 'kito pusės supratimas → ' : ''}faktas → jausmas → kodėl svarbu → prašymas.${bad.length ? ' Netinkamų dalių neimk.' : ''}`, 'note');
        const picked = []; const out = x.el('p', { class: 'sq-bubble' }, '…');
        const draw = () => out.textContent = picked.length ? picked.map(p => p.t).join(' ') : '…';
        const btns = x.shuffle(good.concat(bad)).map(t => { const b = x.el('button', { type: 'button', class: 'sr-opt' }, t.trim()); const item = { t: t.trim(), raw: t, b }; b.onclick = () => { picked.push(item); b.disabled = true; draw(); }; return item; });
        x.add(out, x.el('div', { class: 'sr-opts' }, btns.map(z => z.b)));
        const undo = x.btn('Atšaukti', () => { const p = picked.pop(); if (p) { p.b.disabled = false; draw(); } }, 'alt');
        const warn = x.el('p', { class: 'note', role: 'status' }); x.add(warn);
        const check = x.btn('Tikrinti', () => {
          if (!picked.length) { warn.textContent = 'Pirma sudėk sakinį iš dalių.'; return; }
          warn.textContent = '';
          let ok = 0; good.forEach((g, k) => { if (picked[k] && picked[k].raw === g) ok++; });
          ok = Math.max(0, ok - picked.filter(p => bad.includes(p.raw)).length); score += ok; total += good.length;
          btns.forEach(z => z.b.disabled = true); undo.remove(); check.remove();
          x.p(`<b>${ok} iš ${good.length}.</b> Pavyzdys: „${x.esc(good.map(g => g.trim()).join(' '))}“`, 'sr-fb');
          const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx);
        });
        x.row(undo, check);
        x.auto(() => { const next = good[picked.length]; return next ? btns.find(z => z.raw === next).b : check; });
      });
    }
    x.done({ score, total, label: `Dalių savo vietoje: ${score} iš ${total}`, note: 'Tvarka: faktas, jausmas, kodėl svarbu, prašymas. Jei sunku, pabandyk šį lygį dar kartą.' });
  }

  /* ---------- 5. Atsakas į gerą naujieną: 2×2 ---------- */
  const Q = ['Aktyviai ir palaikančiai', 'Pasyviai ir palaikančiai', 'Aktyviai ir menkinančiai', 'Pasyviai ir menkinančiai'];
  const NEWS = `
Gavau paaukštinimą!|Oho! Sveikinu! Kaip sužinojai? Kas labiausiai džiugina?|Šaunu.|O viršvalandžių neprisidės? Ar tikrai susitvarkysi?|Aha. Žinai, mano mašina vėl sugedo.
Mano piešinį priėmė į parodą.|Tavo piešinį! Kurį? Noriu pamatyti. Kada atidarymas?|O, gerai.|Į tas parodas turbūt visus priima.|Ką šiandien valgysim?
Nubėgau dešimt kilometrų be sustojimo!|Dešimt! Kaip jauteisi finiše? Kiek laiko tam ruošeisi?|Puiku.|Atsargiai, keliai to nemėgsta.|O aš šiandien taip neišsimiegojau…
Vaikas pirmą kartą pats perskaitė knygelę.|Kaip smagu! Kokią knygelę? Kaip jis atrodė perskaitęs?|Oi, gražu.|Tokio amžiaus jau seniai turėjo mokėti.|Aha. Ar matei mano raktus?
Išlaikiau egzaminą!|Valio! Kuris klausimas buvo sunkiausias? Reikia atšvęsti!|Sveikinu.|Na, teorija lengva, pamatysi praktikoje.|Gerai. Išnešk šiukšles.
Sutaupiau kelionei į Italiją.|Pagaliau! Į kurį miestą pirmiausia? Ko labiausiai lauki?|Šaunu, važiuok.|Italijoje dabar viskas brangu, neužteks.|O aš galvoju apie naują telefoną.
Mane pakvietė dėstyti kursuose.|Puiku! Apie ką dėstysi? Kaip jautiesi gavęs kvietimą?|Smagu.|Ar tikrai moki kalbėti prie žmonių?|Rytoj žadėjo lietų.
Pagaliau baigiau remontą.|Įsivaizduoju palengvėjimą! Kuri vieta dabar mėgstamiausia?|Gerai.|Plytelės kampe turbūt kreivos.|Mūsų kaimynas perka naują šunį.
Mano receptą išspausdino žurnale.|Oho, koks receptas? Kada galėsiu paragauti?|Įdomu.|Tie žurnalai spausdina ką papuola.|Ar sumokėjai už internetą?
Sūnus įstojo ten, kur norėjo.|Kaip džiugu! Ką jis pasakė sužinojęs? Kaip jautiesi tu?|Sveikinimai.|O kaip mokėsite už bendrabutį?|Aš tai šiandien skubu.
Pradėjau savo mažą verslą.|Drąsu! Ką gaminsi? Kas buvo smagiausia pradžioje?|Šaunu, sėkmės.|Dauguma verslų žlunga per metus.|Turiu tau parodyti savo nuotraukas.
Pirmą kartą išviriau tobulą sultinį.|Mmm! Kas padarė skirtumą? Kada pakviesi?|Skanu turbūt.|Sultinį bet kas išverda.|Kur mano įkroviklis?
Gavau stipendiją.|Puikiai! Už ką ją skyrė? Kam pirmiausia panaudosi?|Sveikinu.|Tik neišleisk niekams.|Ar žinai, kur mano įkroviklis?
Užauginau pirmą arbūzą.|Tikrai? Kokio dydžio? Ar jau ragavai?|Smagu.|Parduotuvėje pigiau.|Žiūrėk, koks katinas už lango.
Mano komanda laimėjo turnyrą.|Valio! Kuris momentas buvo lemiamas? Kaip šventėte?|Sveikinu komandą.|Varžovai turbūt buvo silpni.|O ką veiksim savaitgalį?
Įsidarbinau!|Nuostabu! Kur? Ko labiausiai lauki pirmą dieną?|Gerai, šaunu.|Žiūrėk, kad neatleistų per bandomąjį.|Man reikia paskambinti.
Išmokau virti kavą kaip kavinėje.|Parodysi? Kas buvo sunkiausia išmokti?|Šaunuolis.|Kava kenkia širdžiai.|Aš tai geriu arbatą.
Gimė mano sesers dukrytė.|Sveikinu visą šeimą! Kaip sesuo jaučiasi? Ar jau matei mažylę?|Sveikinimai.|Na, dabar niekas nemiegos.|Girdėjai, benzinas pabrango?
Manęs paprašė būti liudytoja vestuvėse.|Kokia garbė! Kieno vestuvės? Kaip jautiesi?|Gražu.|Tai bus daug išlaidų ir rūpesčių.|Reikėtų išplauti langus.
Pirmą kartą perplaukiau ežerą.|Įspūdinga! Kiek laiko plaukei? Ką jautei pasiekęs krantą?|Puiku.|Pavojinga, galėjai paskęsti.|O aš šiandien radau dešimt eurų.
Mano straipsnį pagyrė profesorė.|Sveikinu! Ką tiksliai ji pagyrė? Kaip tai nuskambėjo?|Smagu.|Profesoriai visus giria.|Ar pirkai pieno?
Jau mėnesį nerūkau!|Didelis dalykas! Kaip sekėsi sunkiausiomis dienomis? Kuo galiu padėti?|Gerai.|Pamatysim, ar ilgai.|Beje, ar matei, kiek dabar kainuoja kava?
Priglaudėm šuniuką.|Oi! Kuo vardu? Kaip jis jaučiasi namuose?|Mielas.|Šunys graužia baldus, pamatysit.|Turiu eiti.
Suremontavau seną radiją.|Veikia? Kaip radai gedimą? Ką per jį klausysi?|Neblogai.|Dabar telefone viskas yra.|O ką šiandien rodo per televiziją?
Gavau leidimą statyti namą.|Pagaliau! Kada pradėsite? Kuris kambarys labiausiai lauktas?|Sveikinu.|Statybos suės visus pinigus.|Man skauda nugarą.
Atrinko mane į chorą.|Puiku! Koks pirmas kūrinys? Kaip praėjo atranka?|Šaunu.|Choras – daug repeticijų, nespėsi.|Ar matei naują parduotuvę?
Pirmą kartą pasodinau medį.|Kokį medį? Kur jis augs? Kas paskatino?|Gražu.|Greičiausiai neprigis.|Aš rytoj einu pas dantistą.
Mano vaizdo įrašas pravertė mokiniams.|Kaip sužinojai? Ką jie sakė? Turbūt labai malonu?|Gerai.|Jie ir be tavęs būtų išmokę.|Kiek dabar valandų?
Baigiau siūti suknelę.|Parodyk! Kokį audinį rinkaisi? Kur ją apsivilksi?|Gražiai.|Parduotuvėje būtum nusipirkusi geresnę.|Ar gali paduoti druską?
Išėjo mano pirmas eilėraščių rinkinėlis.|Nuostabu! Kuris eilėraštis tau brangiausias? Ar pasirašysi man?|Sveikinu.|Poezijos niekas neskaito.|Pas mus darbe nauja tvarka.`.split('\n').filter(Boolean).map(l => l.split('|'));
  const REPLIES = NEWS.flatMap(([news, ...rs]) => rs.map((r, k) => ({ news, r, k })));
  async function runNews(x) {
    const L = x.level, n = [4, 6, 8, 8, 10, 10][L - 1];
    const items = x.draw('atsakai' + L, REPLIES, n); let score = 0;
    await new Promise(res => {
      x.clear(); x.p('Keturi atsako į gerą naujieną tipai', 'sr-q');
      x.add(x.el('ul', null, ['Susidomi, klausia, džiaugiasi kartu.', 'Palaiko, bet trumpai ir be susidomėjimo.', 'Įsitraukia, bet ieško trūkumų.', 'Praleidžia naujieną pro ausis ar kalba apie save.'].map((t, k) => x.el('li', null, x.el('b', null, Q[k] + ': '), t))));
      const go = x.btn('Pradėti klausimus', res); x.row(go); x.auto(() => go);
    });
    for (let i = 0; i < n; i++) {
      const it = items[i];
      const q = x.el('div', null, x.el('p', { class: 'sq-bubble' }, x.el('b', null, 'Naujiena: '), it.news), L < 5 ? null : x.el('p', { class: 'note' }, 'Toną atmesk: spręsk tik iš to, kas pasakyta ir ko paklausta.'), x.el('p', { class: 'sr-q' }, '„' + it.r + '“'));
      const pick = await x.ask(q, Q, { correct: it.k, grid: true, head: `Atsakas ${i + 1} iš ${n}`, why: ['Susidomi, klausia, džiaugiasi kartu.', 'Palaiko, bet trumpai ir be susidomėjimo.', 'Įsitraukia, bet ieško trūkumų.', 'Praleidžia naujieną pro ausis.'][it.k] });
      if (pick === it.k) score++;
    }
    if (L === 6) {
      await new Promise(res => {
        x.clear(); x.p(`Draugas sako: „${x.esc(x.draw('savas', NEWS, 1)[0][0])}“ Parašyk aktyvų ir palaikantį atsakymą su bent vienu klausimu.`, 'sr-q');
        const t = x.el('input', { type: 'text', 'aria-label': 'Tavo atsakymas' }); x.add(t); const msg = x.p('', 'note');
        const ok = x.btn('Tikrinti', () => { if (!t.value.includes('?')) { msg.textContent = 'Pridėk klausimą (su klaustuku).'; return; } if (x.unsure(t.value, msg)) return; res(); }); x.row(ok);
        x.auto(() => t.value ? ok : { fill: t, value: 'Puiku! Kaip tai nutiko?' });
      });
    }
    x.done({ score, total: n, label: `Atpažinta ${score} iš ${n}`, note: 'Kitą kartą išgirdęs gerą naujieną, užduok bent du klausimus prieš pasakodamas apie save.' });
  }

  /* ---------- 6. Pirmas žingsnis pokalbyje: prognozė, repeticija, užduotis ---------- */
  // lygis|situacija|pradžia|tęsinys|pabaiga|tikra užduotis (po 10 situacijų lygiui)
  const SCENES = `\n1|Kaimynas laiptinėje, kurį matai kasdien.|Labas rytas! Atrodo, šiandien pagaliau šilčiau?|O kaip jums šitas kiemo remontas?|Geros dienos!|Šiandien pasisveikink su kaimynu ir pridėk vieną sakinį.
1|Kaimynė kieme laisto gėles.|Kokios gražios gėlės, laba diena!|Kokios čia veislės, jei ne paslaptis?|Tegu gerai auga. Iki!|Pagirk kaimynui ar kaimynei ką nors konkretaus.
1|Kaimynas prie pašto dėžučių.|Laba diena, ir jums šiandien šūsnis sąskaitų?|Seniai šiame name gyvenate?|Malonu buvo, iki pasimatymo.|Sužinok vieno kaimyno vardą.
1|Kaimynė su šunimi prie lauko durų.|Labas, koks linksmas šuo! Kuo jis vardu?|Kiek jam metų?|Gero pasivaikščiojimo!|Pasisveikink su žmogumi, kurį matai su šunimi.
1|Kaimynas lifte.|Sveiki, liftas šiandien bent jau veikia.|Ar dažnai jis čia stringa?|Iki, geros dienos.|Lifte ar laiptinėje pasakyk vieną draugišką sakinį.
1|Kaimynas nešasi sunkias dėžes.|Laba diena, gal palaikyti duris?|Kraustotės ar gavote siuntą?|Sėkmės su dėžėmis!|Pasiūlyk kam nors mažą pagalbą.
1|Naujas kaimynas prie konteinerių.|Labas, atrodo, esate naujas? Aš iš antro aukšto.|Kaip sekasi įsikurti?|Jei ko reikės, pasibelskite.|Prisistatyk vienam kaimynui.
1|Kaimynė valo sniegą nuo automobilio.|Šiandien tikrai prisnigo, sveiki!|Ar toli tokiu oru važiuoti?|Atsargaus kelio!|Pasakyk kaimynui ką nors apie dienos orą ir palauk atsakymo.
1|Kaimynas su vaikišku vežimėliu laiptų apačioje.|Laba, gal padėti užkelti?|Kiek mažyliui mėnesių?|Geros dienos jums abiem.|Pastebėk, kam reikia durų ar rankos, ir pasiūlyk.
1|Kaimynė sėdi ant suoliuko prie namo.|Laba diena, gera vieta saulei pagauti.|Ar seniai čia toks suoliukas?|Mėgaukitės, iki!|Stabtelėk prie kaimyno vienai minutei.
2|Kolega virtuvėlėje, su kuriuo beveik nekalbi.|Kaip kvepia! Ką šiandien atsinešei?|Pats gamini? Koks mėgstamiausias patiekalas?|Skanaus, buvo smagu pakalbėti.|Šiandien užduok kolegai vieną klausimą ne apie darbą.
2|Naujas kolega ieško puodelio.|Puodeliai viršutinėje spintelėje. Aš iš antro kabineto, o tu?|Kaip sekasi pirmosios dienos?|Jei ko neberasi, užsuk.|Padėk naujam ar mažai pažįstamam žmogui susiorientuoti.
2|Kolegė grįžta po atostogų.|Sveika sugrįžusi! Kaip pailsėjai?|Kas labiausiai įsiminė?|Džiaugiuosi, sėkmės su laiškais.|Paklausk kolegos apie atostogas ar savaitgalį.
2|Kolega laukia prie kavos aparato.|Šitas aparatas šiandien ypač lėtas, ar ne?|Be kavos diena neprasideda?|Gero ryto, iki susirinkimo.|Prie kavos ar arbatos pradėk trumpą pokalbį.
2|Po susirinkimo liekate dviese su kolege.|Įdomi buvo tavo mintis apie terminus.|Kaip kilo ta mintis?|Ačiū, kad paaiškinai.|Pasakyk kolegai, kuri jo mintis buvo naudinga.
2|Kolega ant stalo turi augalą.|Koks vešlus augalas! Kaip jam čia sekasi?|Namie irgi auginate?|Tegul žaliuoja, grįžtu prie darbų.|Paklausk apie daiktą ant kolegos stalo.
2|Kitos komandos žmogus lauke per pertrauką.|Labas, irgi išėjai įkvėpti oro?|O kuo jūsų komanda dabar užsiėmusi?|Gerai pasikalbėjom, iki.|Užkalbink žmogų iš kitos komandos.
2|Kolega neša dviračio šalmą.|Dviračiu atvažiavai? Kaip kelias?|Ar ištisus metus taip važinėji?|Saugaus kelio namo!|Paklausk, kaip kolega atvyksta į darbą.
2|Pietų eilėje priešais stovi kolega.|Kaip manai, sriuba šiandien verta dėmesio?|Kur dar čia netoliese skaniai pavalgoma?|Skanių pietų!|Pasiūlyk kam nors kartu papietauti.
2|Kolegė spausdintuvo kamputyje kovoja su įstrigusiu lapu.|Jis ir man vakar priešinosi. Padėti?|Daug dar liko spausdinti?|Tegul daugiau nebestringa!|Pasiūlyk pagalbą dėl smulkaus nesklandumo.
3|Žmogus šalia tavęs kursuose ar treniruotėje.|Pirmą kartą čia? Aš dar tik pratinuosi.|Kas paskatino ateiti?|Iki kito karto!|Prisistatyk vardu vienam žmogui, kurį matai reguliariai.
3|Kalbų kursų kaimynė suole.|Šitas veiksmažodis mane įveikė. O tave?|Kodėl būtent šios kalbos mokaisi?|Sėkmės su namų darbais!|Kursuose ar būrelyje paklausk, kas žmogų čia atvedė.
3|Šokių pamokoje laukiate poros.|Įspėju: galiu užlipti ant kojos.|Seniai šoki?|Ačiū už šokį!|Pajuokauk apie save ir paklausk kito apie patirtį.
3|Baseino persirengimo vestibiulyje nuolatinis lankytojas.|Šiandien vanduo atrodė šiltesnis, ar man pasirodė?|Dažnai čia plaukiate?|Gerų plaukimų!|Pasakyk vieną sakinį žmogui, kurį matai toje pačioje vietoje.
3|Keramikos būrelyje kaimynas lipdo puodelį.|Kaip gražiai išėjo rankenėlė! Kaip taip padarei?|Ką dar norėtum nulipdyti?|Parodysi išdegtą kitą kartą?|Pagirk konkretų kito darbą.
3|Choro repeticijos pertrauka.|Ta antra dalis nelengva, tiesa?|Ilgai jau čia dainuojate?|Iki kitos repeticijos!|Per pertrauką užkalbink vieną žmogų.
3|Bėgimo klube šalia daro tempimą naujokas.|Labas, pirmas kartas su mumis?|Koks tavo tikslas bėgiojant?|Smagu, kad prisijungei.|Pasveikink naują grupės narį.
3|Savanorių talkoje dirbate greta.|Du maišai jau pilni, neblogai! Aš Gintas, o jūs?|Ar dažnai dalyvaujate talkose?|Gera buvo kartu padirbėti.|Bendrame darbe prisistatyk kaimynui.
3|Bibliotekos skaitytojų klube kėdė šalia.|Kaip jums patiko ši knyga?|Kuri vieta labiausiai įstrigo?|Įdomu buvo išgirsti, ačiū.|Paklausk kito nuomonės apie bendrą temą.
3|Tėvų susirinkime sėdi nepažįstamas tėtis.|Sveiki, mano dukra penktokė. O jūsiškis?|Kaip jūsiškiui sekasi šiemet?|Sėkmės mokslo metais.|Užkalbink vieną kitą tėvą ar globėją.
4|Eilė kavinėje, šalia stovintis žmogus žiūri į meniu.|Gal jau bandėte – kas čia skaniausia?|O, verta pabandyti. Dažnai čia užsukate?|Ačiū už patarimą, gero vakaro!|Pasakyk ką nors draugiško pardavėjui ar kasininkei.
4|Turguje eilėje prie to paties prekystalio.|Šios braškės atrodo puikiai, ar imdavote čia?|Ką iš jų gaminsite?|Skanaus!|Turguje ar parduotuvėje paklausk patarimo.
4|Pašte laukiate savo numerio.|Atrodo, teks palaukti – koks jūsų numeris?|Siunčiate ar atsiimate?|Kad eilė greitai judėtų!|Laukdamas pasakyk vieną draugišką sakinį šalia esančiam.
4|Vaistinėje už tavęs stovi pagyvenęs žmogus.|Prašom eiti pirmiau, man neskubu.|Šiandien slidu, ar lengvai atėjote?|Saugiai grįžkite.|Užleisk vietą ir pasakyk gerą žodį.
4|Kepyklos eilė, kvepia šviežia duona.|Nuo tokio kvapo sunku išsirinkti, ar ne?|Kurią duoną patartumėte?|Ačiū, pabandysiu!|Padėkok pardavėjui konkrečiu sakiniu.
4|Stotelėje vėluoja autobusas.|Gal matėte, ar septintas jau pravažiavo?|Dažnai jis taip vėluoja?|Štai ir atvažiuoja – gero kelio.|Stotelėje mandagiai paklausk informacijos.
4|Parko kavos vagonėlis, eilėje žmogus su knyga.|Atrodo gera knyga – apie ką ji?|Ar rekomenduotumėte?|Gero skaitymo!|Paklausk apie tai, ką žmogus laiko rankose.
4|Statybinių prekių skyriuje žmogus renkasi dažus.|Irgi nesiseka išsirinkti baltą? Jų čia dešimt.|Kurį kambarį dažysite?|Sėkmės remontui!|Pasidalyk smulkiu rūpesčiu su kaimynu eilėje.
4|Muziejaus rūbinėje šalia stovi lankytoja.|Ar verta pradėti nuo antro aukšto?|Kas jums labiausiai patiko?|Ačiū, malonaus vakaro.|Renginyje paklausk kito įspūdžio.
4|Sporto salėje laukiate to paties treniruoklio.|Ar daug dar turite serijų? Neskubu.|Seniai čia lankotės?|Geros treniruotės!|Mandagiai paklausk dėl bendros vietos ar daikto.
5|Renginyje stovi vienas žmogus.|Sveiki, aš irgi nieko čia nepažįstu. Aš Rasa.|Kas jus čia atviliojo?|Buvo malonu, gal dar pasimatysim.|Užkalbink vieną žmogų, kuris stovi vienas.
5|Konferencijos kavos pertrauka, kažkas žiūri programą.|Kurį pranešimą rinksitės toliau?|Kuo jums ta tema įdomi?|Malonu buvo, sėkmės.|Pertraukoje paklausk, ką žmogus renkasi.
5|Draugo gimtadienyje sėdi nepažįstamas svečias.|Labas, iš kur pažįsti jubiliatą?|Kokia smagiausia istorija su juo?|Einu pasisveikinti su kitais, dar pasikalbėsim.|Vakarėlyje paklausk, iš kur žmogus pažįsta šeimininką.
5|Vestuvėse tave pasodino prie nepažįstamų.|Sveiki, atrodo, būsime stalo komanda. Aš Lina.|O jūs iš kurios pusės svečiai?|Buvo smagu sėdėti kartu.|Prie bendro stalo pirmas prisistatyk.
5|Miesto šventėje šalia klausosi koncerto.|Gera grupė! Ar girdėjote juos anksčiau?|Kokia muzika jums dar patinka?|Gero vakaro!|Renginyje pasakyk, kas tau patiko, ir paklausk kito.
5|Parodos atidaryme žmogus ilgai žiūri į vieną paveikslą.|Šitas ir mane sustabdė. Ką jame matote?|Ar dažnai lankotės parodose?|Įdomu buvo, ačiū.|Paklausk nuomonės apie tai, ką abu matote.
5|Kiemo šventėje prie stalo stovi naujas veidas.|Paragaukite pyrago – kaimynės darbas. Jūs iš kurio namo?|Kaip jums čia gyventi?|Užsukite ir į kitą šventę.|Bendruomenės renginyje pavaišink ar pakviesk.
5|Seminare reikia susirasti porą užduočiai.|Gal darom kartu? Aš Domas.|Ką jau žinote apie šią temą?|Ačiū, gerai padirbėjom.|Pirmas pasiūlyk bendrą darbą.
5|Šokių vakare prie sienos stovi žmogus.|Irgi kaupi drąsą? Aš tai jau kokį pusvalandį.|Koks šokis tau arčiausiai?|Jei apsispręsi, ateik šokti su mūsų rateliu.|Pakviesk stovintį nuošaly prisijungti ir priimk „ne“.
5|Mugėje amatininkas tvarko savo dirbinius.|Kokie tikslūs raštai! Kaip juos darote?|Nuo ko viskas prasidėjo?|Sėkmingos prekybos!|Paklausk meistro apie jo darbą.
6|Bendrakeleivis traukinyje pakėlė akis nuo knygos.|Atrodo įdomi knyga – ar rekomenduotumėte?|Kas jus joje labiausiai traukia?|Netrukdysiu, gero skaitymo!|Jei žmogus atviras pokalbiui – pasikalbėk 2 minutes su nepažįstamuoju; jei ne – pagarbiai baik.
6|Kelionėje autobusu šalia žmogus žiūri pro langą į jūrą.|Gražus vaizdas, ar ne? Seniai jūros nemačiau.|Važiuojate ilsėtis ar namo?|Geros kelionės.|Kelionėje pasakyk vieną sakinį ir stebėk, ar žmogus nori tęsti.
6|Oro uoste vėluoja skrydis, šalia sėdi keleivė.|Atrodo, turėsime laiko. Ar toli skrendate?|Kas jūsų ten laukia?|Tikiuosi, greit pakilsime. Gero skrydžio!|Laukimo vietoje mandagiai pradėk trumpą pokalbį.
6|Kavinėje prie gretimo staliuko žmogus piešia.|Atsiprašau, nesusilaikiau – labai gražus eskizas.|Ar piešiate dažnai?|Netrukdysiu, sėkmės piešiant.|Pasakyk nepažįstamam nuoširdų komplimentą apie darbą, ne išvaizdą.
6|Poliklinikos laukiamajame žmogus dairosi.|Gal ieškote kabineto? Jau žinau, kur kas.|Pirmą kartą šiame pastate?|Sveikatos jums.|Padėk susiorientuoti žmogui, kuris atrodo pasimetęs.
6|Parke ant to paties suolo senyvas žmogus lesina balandžius.|Kaip jie jus pažįsta! Dažnai čia ateinate?|Ar nuo seno mėgstate paukščius?|Gražios dienos jums.|Skirk dvi minutes vyresniam žmogui, jei jis to nori.
6|Žygyje prie apžvalgos bokšto sutinki porą keliautojų.|Kaip viršuje – verta lipti?|Iš kur šiandien pradėjote maršrutą?|Gero kelio!|Žygyje ar parke paklausk kelio ar patarimo.
6|Keltu keliantis žmogus stovi greta prie turėklų.|Vėjas šiandien rimtas, ar ne?|Dažnai keliatės į tą pusę?|Gero poilsio!|Trumpam pradėk pokalbį apie tai, kas vyksta aplink.
6|Dviratininkas sustojo taisyti grandinės.|Gal reikia rankos ar įrankio?|Toli dar važiuoti?|Gero kelio!|Pasiūlyk pagalbą ir priimk atsisakymą be nuoskaudos.
6|Turistas miesto aikštėje varto žemėlapį.|Gal padėti ką nors rasti?|Kiek dienų praleisite mieste?|Gero viešėjimo!|Pasiūlyk kryptį žmogui su žemėlapiu.`.split('\n').filter(Boolean).map(l => l.split('|'));
  const RUDE = [
    ["Kiek uždirbate?", "Jūs visada taip triukšmaujate.", "Atsitraukit, trukdot.", "Atrodote apgailėtinai.", "Ar galiu pasiskolinti pinigų?", "Kodėl taip keistai atrodote?", "Jums turbūt labai nesiseka.", "Kiek kainavo tie batai?", "Greičiau, ne visą dieną laukti.", "(atsistoti labai arti ir spoksoti)"],
    ["Aš tai turiu daug problemų, papasakosiu.", "Aš tai seniai viską moku.", "Man nuobodu.", "O kur tiksliai gyvenate?", "Aš, aš, aš – klausykit, kas man nutiko.", "Nesąmonė, viskas yra visai ne taip.", "(tylėti ir žiūrėti į telefoną)", "Parodykit, ką turit telefone.", "Kodėl jūs dar nevedęs?", "Viskas čia laiko švaistymas, ar ne?"],
    ["(nusisukti nieko nepasakius)", "Tai duokit savo numerį. Dabar.", "Einu su jumis iki namų.", "(kalbėti toliau, nors žmogus jau nusisuko)", "Rytoj irgi būkit čia dvyliktą.", "(išeiti vidury jo sakinio)", "Pagaliau baigėm.", "Kodėl taip skubat? Dar nebaigiau.", "Dabar mes draugai, prašom atsakyti į žinutes.", "Sėdam kartu, neklausiu."]
  ];
  async function runApproach(x) {
    const d = x.draw('scena' + x.level, SCENES.filter(l => +l[0] === x.level), 1)[0];
    const s = [d[1], ...[0, 1, 2].map(k => [d[k + 2], ...x.sample(RUDE[k], 2)]), d[5]]; let score = 0;
    const prev = x.get('plan');
    if (prev) {
      const did = await x.ask(`Praėjusį kartą planavai: „${x.esc(prev.task)}“. Ar pavyko?`, ['Atlikau', 'Dar ne'], { grid: true, head: 'Praėjusi užduotis' });
      if (did === 0) {
        const real = await new Promise(res => {
          x.clear(); x.p('Kiek nejauku buvo iš tikrųjų?', 'sr-q'); const out = x.el('div', { class: 'sr-stage' }, '5'); const r = x.el('input', { type: 'range', min: '0', max: '10', value: '5', 'aria-label': 'Tikras nejaukumas' }); r.oninput = () => out.textContent = r.value;
          x.add(out, r); const ok = x.btn('Palyginti', () => res(+r.value)); x.row(ok); x.auto(() => ok);
        });
        x.set('plan', null);
        await x.ask(`Spėjai <b>${prev.pred}</b>, iš tikrųjų – <b>${real}</b>. ${real < prev.pred ? 'Buvo lengviau, nei manei.' : real > prev.pred ? 'Šį kartą buvo sunkiau – ir vis tiek padarei.' : 'Spėjimas sutapo.'}`, ['Tęsti'], { head: 'Palyginimas' });
      }
    }
    const pred = await new Promise(res => {
      x.clear(); x.p(x.esc(s[0]), 'sr-q'); x.p('Prieš repeticiją: kiek nejauku, tavo spėjimu, būtų užkalbinti? (0–10)', 'note');
      const out = x.el('div', { class: 'sr-stage' }, '5'); const r = x.el('input', { type: 'range', min: '0', max: '10', value: '5', 'aria-label': 'Spėjamas nejaukumas' }); r.oninput = () => out.textContent = r.value;
      x.add(out, r); const ok = x.btn('Repetuoti', () => res(+r.value)); x.row(ok); x.auto(() => ok);
    });
    const names = ['Pradžia', 'Tęsinys', 'Pabaiga'];
    for (let k = 0; k < 3; k++) {
      const good = s[k + 1][0], opts = x.shuffle(s[k + 1]);
      const pick = await x.ask(`${x.esc(s[0])} <br>Ką pasakytum?`, opts, { correct: opts.indexOf(good), head: names[k], why: k => (opts[k] === good ? 'Šiltas, su situacija susijęs ir nespaudžiantis sakinys' : 'Jis šiltas, susijęs su situacija ir nespaudžia – toks sakinys') + ' palieka kitam laisvę atsakyti ar ne.' });
      if (pick === opts.indexOf(good)) score++;
    }
    await x.ask(`Tikra užduotis: <b>${x.esc(s[4])}</b><br>Gerbk kito norą: jei žmogus atsako trumpai ar nusisuka – baik.`, ['Išsaugoti užduotį'], { head: 'Gyvenime' });
    x.set('plan', { task: s[4], pred });
    x.done({ score, total: 3, label: `Repeticija: ${score} iš 3. Spėtas nejaukumas: ${pred}`, note: 'Atlikęs užduotį, paleisk pratimą dar kartą ir palygink spėjimą su tikrove.' });
  }

  window.SR.page({
    id: 'sq',
    intro: 'Šeši būdai geriau sutarti su žmonėmis: klausytis, klausti, sužinoti, pasakyti, kas nepatinka, pasidžiaugti ir užkalbinti.',
    honest: '<b>Sąžiningai.</b> „SQ“ nėra pripažintas matas kaip IQ – tai tik šios srities pavadinimas. Čia <b>nėra testo ir nebus jokio „tavo SQ“ balo</b>. Pratimai leidžia parepetuoti; tikras išbandymas – pokalbis su gyvu žmogumi.',
    howto: '<h2>Kaip naudotis</h2><ol><li>Pasirink vieną įgūdį savaitei.</li><li>Parepetuok pratime, tada tą pačią dieną pabandyk su žmogumi.</li><li>Po pokalbio paklausk savęs, ką sužinojai apie kitą.</li></ol><p>Žaidimas dviem: <a href="index.html#dvikovos">protų dvikovos</a>; atsakymų rinkimas situacijose – <a href="index.html#situacijos">„Situacijos“</a>.</p>',
    methods: [
      {
        id: 'klausymas', title: 'Aktyvus klausymasis', sub: 'Atspindėti, paklausti, neskubėti patarti.', evidence: 'v',
        evidenceWhy: 'Eksperimentai rodo, kad geras klausymasis keičia, kaip kalbėtojas jaučiasi ir mąsto. Dauguma tyrimų trumpi ir laboratoriniai; mokymų poveikio tyrimų kokybė nevienoda.',
        what: '<p>Aktyvus klausymasis – kai visą dėmesį skiri kalbančiajam, savais žodžiais atspindi, ką išgirdai („Panašu, kad…“), ir klausi, užuot iškart siūlęs sprendimus.</p><p>Žmogui, kuris jaučiasi išgirstas, lengviau pačiam susivokti ir mažiau reikia gintis.</p>',
        steps: ['Padėk telefoną ekranu žemyn.', 'Leisk baigti mintį; skaičiuok iki dviejų prieš atsakydamas.', 'Atspindėk: „Jei teisingai suprantu, …“.', 'Įvardyk jausmą atsargiai, kaip spėjimą: „panašu, kad apmaudu?“', 'Klausk atvirai.', 'Patarimą siūlyk tik paklaustas arba atsiklausęs.'],
        games: [['situacijos', 'Situacijos']],
        plan: ['1 lygis. Vieną pokalbį šiandien nepertrauk.', '2 lygis.', 'Vakarienės metu 3 kartus atspindėk, ką išgirdai.', '3 lygis.', 'Pokalbyje pasakyk „papasakok daugiau“.', '4 lygis.', 'Pastebėk, kiek kartų norėjai įterpti savo istoriją.', '5 lygis.', 'Paklausk artimo: „ar jauteisi išgirstas?“', '6 lygis: sunkus pokalbis.', 'Vieną nesutarimą pradėk perpasakodamas kito poziciją.', 'Pakartok 3 lygį.', 'Išklausyk žmogų 10 minučių be patarimų.', 'Užsirašyk, kas pasikeitė pokalbiuose.'],
        measure: '<p>Po pokalbio paklausk vieno klausimo: „0–10, kiek jauteisi išgirstas?“ Antras matas: kiek sužinojai, ko nežinojai.</p>',
        mistakes: ['Papūgiškai kartoji žodžius.', 'Klausiesi laukdamas savo eilės.', 'Per anksti sakai „viskas bus gerai“.'],
        limits: '<p>Klausymasis nereiškia sutikti su viskuo ir nėra terapija. Išgirdęs apie pavojų gyvybei – kviesk pagalbą (112).</p>',
        sources: [
          { ref: 'Itzchakov ir kt. (2018), Personality and Social Psychology Bulletin', url: PM(29347879), title: 'The Listener Sets the Tone: High-Quality Listening Increases Attitude Clarity and Behavior-Intention Consequences', says: 'Penki eksperimentai: kokybiškas (atidus, empatiškas, nevertinantis) klausymasis padėjo kalbančiajam aiškiau suprasti savo nuostatą.' },
          { ref: 'Itzchakov ir kt. (2024), Journal of Personality and Social Psychology', url: PM(37917499), title: 'Listening to understand: The role of high-quality listening on speakers’ attitude depolarization during disagreements', says: 'Keturi eksperimentai: nesutariant, gerai klausomas kalbėtojas jautė daugiau ryšio su klausytoju; dviejuose paskutiniuose mažiau gynėsi, o jo nuomonė tapo šiek tiek mažiau kraštutinė.' },
          { ref: 'Gilligan ir kt. (2021), Cochrane Database of Systematic Reviews', url: PM(33559127), title: 'Interventions for improving medical students’ interpersonal communication in medical consultations', says: '76 tyrimai su medicinos studentais: bendravimo mokymai dažniausiai davė teigiamą, bet paprastai nedidelį poveikį; įrodymų kokybė – nuo vidutinės iki labai žemos.' }
        ],
        ex: { goal: 'Šakotas pokalbis: rink atsakymą ir stebėk, kaip kinta atvirumas.', levels: ['darbo ir buities rūpesčiai.', 'nesėkmės.', 'vienišumas.', 'nuoskaudos.', 'sunkūs sprendimai.', 'labai bloga savijauta.'], run: runListen }
      },
      {
        id: 'klausimai', title: 'Tęstiniai klausimai', sub: 'Klausti apie tai, ką žmogus ką tik pasakė.', evidence: 'l',
        evidenceWhy: 'Gyvų pokalbių tyrimai: daugiau klausiantys, ypač tęstinių klausimų, labiau patinka pašnekovams. Autoriai 2025 m. paskelbė nedidelę skaičių pataisą; išvados nesikeitė. Kadangi tai vienas straipsnis, žyma žema.',
        what: '<p>Tęstinis klausimas remiasi ką tik išgirstu dalyku: „Pradėjau šokti“ → „Kaip sekėsi pirmą kartą?“ Jis parodo, kad klausei ir kad tau įdomu.</p><p>Žmonės dažnai nenuspėja, kad klausimai didina simpatiją, ir vietoj to pasakoja apie save.</p>',
        steps: ['Išgirsk vieną konkretų žodį ar faktą.', 'Paklausk apie jį atviru klausimu (kaip, ką, kas).', 'Atsakymo klausykis – kitas klausimas kyla iš jo.', 'Po dviejų trijų klausimų pridėk trumpą savo dalį, kad nebūtų tardymas.', 'Jei atsakoma trumpai – nespausk.'],
        plan: ['1 lygis.', '2 lygis.', 'Šiandien užduok 3 tęstinius klausimus vienam žmogui.', '3 lygis.', 'Pokalbyje nepasakok apie save, kol neuždavei 2 klausimų.', '4 lygis: apie jausmą ar prasmę.', 'Vakare prisimink 3 dalykus, kuriuos sužinojai.', '4 lygis.', '5 lygis.', 'Paklausk vyresnio žmogaus apie jo vaikystę.', '5 lygis.', '6 lygis.', 'Susirinkime vietoj nuomonės pirma užduok klausimą.', 'Pakartok 2 lygį ir palygink, kiek lengviau sugalvojasi.'],
        measure: '<p>Skaičiuok tęstinius klausimus viename pokalbyje ir tai, ar pašnekovas ėmė pasakoti daugiau.</p>',
        mistakes: ['Klausimų virtinė be jokios reakcijos – tardymas.', 'Uždari „ar“ klausimai, į kuriuos atsakoma „taip“.', 'Klausimas, kuriame paslėptas patarimas („o ar negalvojai…?“).'],
        limits: '<p>Simpatija pokalbyje dar nėra draugystė. Pratimas tikrina tik formą, ne šilumą.</p>',
        sources: [
          { ref: 'Huang ir kt. (2017), Journal of Personality and Social Psychology', url: PM(28447835), title: 'It doesn’t hurt to ask: Question-asking increases liking', says: 'Trys gyvų pokalbių tyrimai (vienas jų – greitieji pasimatymai): daugiau (ypač tęstinių) klausimų uždavę žmonės labiau patiko.' },
          { ref: 'Huang ir kt. (2025), pataisa (Correction), Journal of Personality and Social Psychology', url: PM(40111841), title: 'Correction to “It doesn’t hurt to ask”', says: 'Nepriklausomas auditas rado smulkių rezultatų pateikimo klaidų; visos hipotezių išvados patvirtintos.' }
        ],
        ex: { goal: 'Parašyk tęstinį klausimą – patikrinsime jo formą.', levels: ['atviras klausimas.', 'susietas su pasakytu žodžiu.', 'apie pašnekovą, ne apie save.', 'apie jausmą ar prasmę.', '+ be „kodėl“; 4 teiginiai.', 'visos taisyklės, 5 teiginiai.'], run: runQuestions }
      },
      {
        id: 'paklausk', title: 'Paklausk, o ne spėk', sub: 'Kitą suprasti padeda jo atsakymai, ne spėliojimas.', evidence: 'l',
        evidenceWhy: 'Tyrimo paskutinis eksperimentas parodė, kad pasikalbėjus su žmogumi jį suprasti sekasi tiksliau. Ankstesni to paties tyrimo eksperimentai rodo tik tai, kad vien įsivaizduoti save jo vietoje nepakanka.',
        what: '<p>Dažnai patariama „pabūti kito kailyje“. Tyrimai rodo, kad tai nebūtinai padeda atspėti, ką žmogus galvoja ar ko nori – spėjame pagal save.</p><p>Patikimiau yra <b>paklausti</b>. Pratime spėji prieš ir po klausimų ir matai, kiek pasikeičia paklaida.</p>',
        steps: ['Užsirašyk, ką manai, kad žmogus nori.', 'Sugalvok klausimus, kurie galėtų tavo spėjimą paneigti.', 'Klausk atvirai ir neįkyriai.', 'Pakartok, ką supratai, ir leisk pataisyti.', 'Elkis pagal atsakymą, ne pagal pirmą spėjimą.'],
        plan: ['1 lygis.', '2 lygis.', 'Prieš darydamas ką nors „dėl kito“, paklausk, ar jis to nori.', '3 lygis.', 'Spėk, ko artimas nori vakarienei, tada paklausk.', '4 lygis.', 'Užsirašyk vieną klaidingą spėjimą apie žmogų.', '5 lygis: tik 2 klausimai.', 'Paklausk kolegos, kaip jam patogiau gauti pastabas.', '5 lygis.', '6 lygis.', 'Paklausk draugo, ko jam reikia, kai sunku.', 'Pakartok 1 lygį.', 'Peržiūrėk: kur dar gyveni pagal neperklaustą spėjimą?'],
        measure: '<p>Paklaida prieš ir po klausimų (rodoma po pratimo). Gyvenime – kiek kartų atsakymas tave nustebino.</p>',
        mistakes: ['Klausi klausimų, kurie nieko nesako apie temą.', 'Užduodi klausimą su įdėtu atsakymu („tu juk nori vakarėlio?“).', 'Po atsakymo vis tiek darai savaip.'],
        limits: '<p>Ne visi nori ar geba tiksliai pasakyti; kartais reikia laiko ir pasitikėjimo.</p>',
        sources: [
          { ref: 'Eyal, Steffel, Epley (2018), Journal of Personality and Social Psychology', url: PM(29620401), title: 'Perspective mistaking: Accurately understanding the mind of another requires getting perspective, not taking perspective', says: '25 eksperimentai: nurodymas įsijausti į kito padėtį nuosekliai nedidino tikslumo; paskutiniame eksperimente pokalbis, kuriame sužinoma kito nuomonė, tikslumą padidino.' },
          { ref: 'Kumar, Epley (2018), Psychological Science', url: PM(29949445), title: 'Undervaluing Gratitude: Expressers Misunderstand the Consequences of Showing Appreciation', says: 'Pavyzdys, kaip klystame spėdami: rašę padėkos laiškus nuvertino, kaip maloniai pasijus gavėjai, ir pervertino jų nejaukumą.' }
        ],
        ex: { goal: 'Spėk, užduok ribotą skaičių klausimų, spėk dar kartą.', levels: ['3 teiginiai, 1 nenaudingas klausimas.', '3 teiginiai, nauja tema.', '3 teiginiai, 2 nenaudingi klausimai.', '4 teiginiai, 2 nenaudingi.', '4 teiginiai, 3 nenaudingi.', '4 teiginiai, tik 2 klausimai.'], run: runAskDontGuess }
      },
      {
        id: 'as-teiginiai', title: '„Aš“ teiginiai konflikte', sub: 'Faktas, jausmas, kas svarbu, prašymas – be „tu visada“.', evidence: 'l',
        evidenceWhy: 'Tyrime „aš“ kalba ir abiejų pusių požiūrio įvardijimas pradiniame sakinyje vertinti kaip mažiau sukeliantys gynybą. Visa „faktas–jausmas–prašymas“ schema netirta, o vertinimai – apie įsivaizduojamas situacijas, ne stebėtus tikrus konfliktus.',
        what: '<p>Vietoj „tu niekada neišplauni indų“ sakai: „Kai randu pilną kriauklę, nusiviliu, nes man svarbu dalytis darbais. Gal susitarkime…?“ Kaltinimas virsta informacija ir prašymu.</p><p>Dar geriau – pirma pripažinti kito pusę: „Suprantu, kad grįžti pavargęs.“</p>',
        steps: ['Nurimk prieš kalbėdamas.', 'Apibūdink konkretų faktą (kada, kas), be „visada“ ir „niekada“.', 'Įvardyk savo jausmą.', 'Pasakyk, kas tau svarbu.', 'Pateik konkretų, įvykdomą prašymą.', 'Išklausyk atsakymą ir derėkis.'],
        plan: ['1 lygis.', '2 lygis.', 'Užrašyk vieną savo priekaištą „aš“ teiginiu.', '3 lygis.', 'Pasakyk smulkų prašymą keturiomis dalimis.', '4 lygis: su kito pusės supratimu.', 'Pastebėk savo „visada/niekada“.', '4 lygis.', '5 lygis.', 'Padėką suformuluok tomis pačiomis dalimis.', '5 lygis.', '6 lygis.', 'Vieną rimtesnį pokalbį pasiruošk raštu.', 'Įvertink, ar pokalbiai tapo ramesni.'],
        measure: '<p>Skaičiuok, kiek nesutarimų baigėsi konkrečiu susitarimu, o ne tik išsiliejimu.</p>',
        mistakes: ['„Aš jaučiu, kad tu egoistas“ – tai vis dar kaltinimas.', 'Prašymas neaiškus („būk geresnis“).', 'Sakoma sarkastišku balsu.'],
        limits: '<p>Netinka, kai yra smurtas ar baimė dėl saugumo – tada reikia pagalbos ir atstumo, ne geresnės frazės (Pagalbos moterims linija 0 800 66366, 112).</p>',
        sources: [
          { ref: 'Rogers, Howieson, Neame (2018), PeerJ', url: PM(29796350), title: 'I understand you feel that way, but I feel this way: the benefits of I-language and communicating perspective during conflict', says: 'Vertinant įsivaizduojamus konflikto pradžios sakinius, „aš“ kalba ir abiejų pusių požiūrio įvardijimas mažino numanomą priešiškumą.' },
          { ref: 'ElBarazi ir kt. (2024), Journal of Education and Health Promotion', url: PM(39268439), title: 'Efficiency of assertiveness training on the stress, anxiety, and depression levels of college students', says: '100 studentų, atsitiktinės imtys, 8 grupiniai užsiėmimai: tvirtumas padidėjo (d = 0,38), stresas ir nerimas sumažėjo. Programa platesnė nei vien „aš“ teiginiai.' },
          { ref: 'Chen ir kt. (2023), Nurse Education Today', url: PM(37121073), title: 'Assertive communication training for nurses to speak up in cases of medical errors', says: '11 tyrimų apžvalga: tvirto bendravimo mokymai pagerino slaugytojų ir slaugos studentų elgesį pranešant apie klaidas (SMD 0,58); požiūris ir pasitikėjimas pasisakyti po mokymų taip pat pastebimai skyrėsi nuo buvusių prieš juos.' }
        ],
        ex: { goal: 'Sudėk sakinį iš dalių teisinga tvarka.', levels: ['be klaidinančių dalių.', '1 klaidinanti dalis.', '2 klaidinančios dalys.', 'pridėtas kito pusės supratimas.', '3 klaidinančios dalys.', '4 klaidinančios dalys.'], run: runIStatements }
      },
      {
        id: 'naujienos', title: 'Atsakas į gerą naujieną', sub: 'Pasidžiaugti aktyviai, ne tik pasakyti „šaunu“.', evidence: 'l',
        evidenceWhy: 'Tyrimai sieja aktyvų, palaikantį atsaką su geresniais santykiais, bet tai daugiausia koreliacijos; mokymo poveikio čia netikrinau.',
        what: '<p>Santykius kuria ne tik pagalba bėdoje, bet ir tai, kaip reaguojame į gerą žinią. Išskiriami keturi atsakai: aktyvus palaikantis, pasyvus palaikantis, aktyvus menkinantis ir pasyvus menkinantis.</p><p>Tik pirmas (susidomėjimas, klausimai, bendras džiaugsmas) siejamas su didesne nauda.</p>',
        steps: ['Sustok ir atsisuk į žmogų.', 'Pasidžiauk balsu ir veidu.', 'Užduok 2 klausimus: kaip tai nutiko? kas labiausiai džiugina?', 'Rūpesčius ar riziką pasilik vėlesniam laikui (nebent pavojinga).', 'Apie save – tik paskui.'],
        plan: ['1 lygis.', '2 lygis.', 'Šiandien paklausk artimo apie gerą dienos dalyką.', '3 lygis.', 'Į gerą žinią atsakyk 2 klausimais.', '4 lygis.', 'Pastebėk savo dažniausią atsako tipą.', '5 lygis.', 'Vakare kiekvienas šeimoje pasako po gerą naujieną.', '5 lygis.', '6 lygis su savo atsakymu.', 'Grįžk prie draugo naujienos po kelių dienų.', 'Atšvęsk mažą kito laimėjimą.', 'Pakartok 3 lygį.'],
        measure: '<p>Žymėk, kiek gerų naujienų sulaukė bent dviejų tavo klausimų. Stebėk, ar žmonės dažniau dalijasi.</p>',
        mistakes: ['Iškart ieškai trūkumų „iš rūpesčio“.', 'Perimi temą savo istorija.', 'Vaidini džiaugsmą, kurio nėra – geriau nuoširdus klausimas.'],
        limits: '<p>Neišsprendžia santykių problemų. Jei naujiena pavojinga (pvz., rizikingas sandoris), rūpestį išsakyti verta.</p>',
        sources: [
          { ref: 'Gable ir kt. (2004), Journal of Personality and Social Psychology', url: PM(15301629), title: 'What do you do when things go right? The intrapersonal and interpersonal benefits of sharing positive events', says: 'Keturi tyrimai: dalijimasis gerais įvykiais siejamas su geresne savijauta, ypač kai kiti atsako aktyviai ir palaikančiai; tokios poros nurodo geresnius santykius.' },
          { ref: 'Kumar, Epley (2018), Psychological Science', url: PM(29949445), title: 'Undervaluing Gratitude', says: 'Gretima tema: žmonės nuvertina, kiek džiaugsmo suteikia išsakytas įvertinimas.' }
        ],
        ex: { goal: 'Atpažink, kokio tipo atsakas į naujieną.', levels: ['4 atsakai.', '6 atsakai.', '8 atsakai.', '8 atsakai.', '10, be užuominų iš tono.', '10 ir savo atsakymas.'], run: runNews }
      },
      {
        id: 'uzkalbink', title: 'Pirmas žingsnis pokalbyje', sub: 'Spėjimas, repeticija ir tikra maža užduotis.', evidence: 'l',
        evidenceWhy: 'Tyrimai rodo, kad pokalbiai su nepažįstamaisiais būna malonesni, nei tikimasi. Ar šis pratimas padeda drąsiau ar dažniau pradėti pokalbį, cituojami tyrimai netikrino.',
        what: '<p>Daug kas vengia užkalbinti, nes mano, kad kitam bus neįdomu ar nejauku. Tyrimai rodo, kad šios baimės dažnai perdėtos, o po pokalbio kiti mus vertina geriau, nei manome.</p><p>Čia spėji nejaukumą, parepetuoji tris replikas ir gauni mažą užduotį; kitą kartą palygini spėjimą su tikrove.</p>',
        steps: ['Rink saugią, viešą vietą ir žmogų, kuris neatrodo skubantis.', 'Pradėk nuo bendros situacijos.', 'Užduok vieną tęstinį klausimą.', 'Stebėk ženklus: trumpi atsakymai, nusisukimas – laikas baigti.', 'Baik šiltai.', 'Užsirašyk, kaip buvo iš tikrųjų.'],
        plan: ['1 lygis ir pasisveikinimas su kaimynu.', 'Pasisveikink su 3 žmonėmis.', '2 lygis.', 'Klausimas kolegai.', '3 lygis.', 'Prisistatyk vienam žmogui.', '4 lygis.', 'Draugiškas sakinys pardavėjui.', '5 lygis.', 'Pasikalbėk 2 min. su mažai pažįstamu.', '6 lygis.', 'Pakviesk pažįstamą kavos.', 'Parašyk žmogui, su kuriuo seniai nebendravai.', 'Peržiūrėk: kiek kartų buvo lengviau, nei spėjai?'],
        measure: '<p>Spėtas ir tikras nejaukumas (0–10) ir atliktų užduočių skaičius per savaitę.</p>',
        mistakes: ['Lauki tobulos frazės.', 'Po vieno trumpo atsakymo darai išvadą „manęs niekas nenori“.', 'Nepaisai aiškių „nenoriu kalbėti“ ženklų.'],
        limits: '<p>Stiprus, gyvenimą ribojantis socialinis nerimas – ne šio pratimo, o specialisto sritis.</p>',
        sources: [
          { ref: 'Schroeder, Lyons, Epley (2022), Journal of Experimental Psychology: General', url: PM(34618536), title: 'Hello, stranger? Pleasant conversations are preceded by concerns about starting one', says: 'Traukinių keleiviai, paprašyti pakalbinti nepažįstamąjį, patyrė malonesnę kelionę; pokalbių vengiama dėl klaidingo spėjimo, kad kitiems neįdomu.' },
          { ref: 'Boothby ir kt. (2018), Psychological Science', url: PM(30183512), title: 'The Liking Gap in Conversations: Do People Like Us More Than We Think?', says: 'Po pokalbių žmonės sistemingai nuvertindavo, kiek patiko pašnekovui.' },
          { ref: 'Sandstrom, Dunn (2014), Personality and Social Psychology Bulletin', url: PM(24769739), title: 'Social Interactions and Well-Being: The Surprising Power of Weak Ties', says: 'Dienomis, kai daugiau bendrauta su mažiau artimais žmonėmis, dalyviai jautėsi laimingesni ir labiau priklausantys bendruomenei (ryšys, ne priežasties įrodymas).' }
        ],
        ex: { goal: 'Spėk nejaukumą, parepetuok pokalbį ir gauk tikrą užduotį.', levels: ['kaimynai.', 'kolegos.', 'kursų ir būrelių žmonės.', 'eilės ir kasdienės vietos.', 'renginiai.', 'visai nepažįstami žmonės.'], run: runApproach }
      }
    ]
  });
})();
