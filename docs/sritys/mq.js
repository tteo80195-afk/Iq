// MQ puslapis: moralinis sprendimas. Dilemos be „teisingo atsakymo“, be politinės agitacijos.
(function () {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';
  const ER = id => 'https://eric.ed.gov/?id=' + id;
  const SEP = id => 'https://plato.stanford.edu/entries/' + id + '/';
  const words = s => s.trim().split(/\s+/).filter(Boolean).length;
  const dot = u => u.endsWith('.') ? '' : '.'; // „nakt.“ jau baigiasi tašku
  const next = (x, label) => new Promise(res => { const b = x.btn(label || 'Toliau', res); x.row(b); x.auto(() => b); });
  function write(x, head, q, o) {
    o = o || {};
    return new Promise(res => {
      x.clear(); if (head) x.p(head, 'sr-head'); x.p(q, 'sr-q'); if (o.help) x.p(o.help, 'note');
      const t = x.el('textarea', { rows: '3', 'aria-label': o.label || 'Atsakymas' }); x.add(t);
      const msg = x.p('', 'note');
      const ok = x.btn('Toliau', () => { if (words(t.value) < (o.min || 4)) { msg.textContent = `Parašyk bent ${o.min || 4} žodžius.`; return; } if (x.unsure(t.value, msg)) return; res(t.value.trim()); }); x.row(ok);
      x.auto(() => t.value ? ok : { fill: t, value: 'taip manau dėl kelių svarbių priežasčių, kurias galima patikrinti' });
    });
  }

  /* ---------- 1. Dilemos: sveriami svarstymai ---------- */
  // kiekvienas svarstymas: [už kurį sprendimą (0/1), tekstas]
  const DIL = [
    { t: 'Draugas prašo parašyti, kad vakar buvote kartu, nors nebuvote. Jis sako, kad tiesa labai įskaudintų jo mamą.', o: ['Padėti draugui', 'Atsisakyti meluoti'], c: [[0, 'Draugystė ir ištikimybė'], [1, 'Sąžiningumas'], [0, 'Mamos ramybė'], [1, 'Mama turi teisę žinoti'], [1, 'Pasitikėjimas manimi, jei melas išaiškės'], [0, 'Draugo teisė pačiam spręsti, ką pasakoti']], tw: 'Sužinai, kad draugas vakar buvo ten, kur jam gali grėsti pavojus.' },
    { t: 'Parduotuvėje kasininkė per klaidą grąžino 20 € per daug. Pastebėjai tai jau namie, o parduotuvė toli.', o: ['Grąžinti', 'Pasilikti'], c: [[0, 'Tai ne mano pinigai'], [0, 'Kasininkei gali tekti padengti trūkumą'], [1, 'Kelionė kainuoja laiko ir pinigų'], [1, 'Klaidą padarė ne aš'], [0, 'Koks žmogus noriu būti'], [1, 'Didelei įmonei suma nedidelė']], tw: 'Tai maža šeimos krautuvėlė, kur pardavėja yra ir savininkė.' },
    { t: 'Komandos narys tris savaites neatlieka savo dalies, bet prašo nesakyti vadovui: namie sunki padėtis.', o: ['Kol kas pridengti', 'Pasakyti vadovui'], c: [[0, 'Užuojauta kolegai'], [1, 'Kitiems tenka didesnis krūvis'], [0, 'Pažadas neišduoti'], [1, 'Vadovas galėtų padėti ar perskirstyti darbą'], [1, 'Sąžiningumas klientui, kuris laukia'], [0, 'Kolegos privatumas']], tw: 'Kolega pats pripažįsta, kad dar mėnesį nieko nespės.' },
    { t: 'Senelė nori toliau viena gyventi trečiame aukšte be lifto. Vaikai mano, kad tai pavojinga.', o: ['Gerbti jos norą', 'Įkalbinėti persikelti'], c: [[0, 'Jos teisė spręsti apie savo gyvenimą'], [1, 'Saugumas'], [0, 'Namai ir kaimynai jai svarbūs'], [1, 'Artimųjų nerimas ir galimybės padėti'], [1, 'Kritimo pasekmės gali būti sunkios'], [0, 'Priverstinis kraustymas skaudina']], tw: 'Senelė per pusmetį du kartus krito laiptinėje.' },
    { t: 'Pažadėjai padėti kaimynui persikraustyti, bet tą pačią dieną gavai bilietą į seniai lauktą koncertą.', o: ['Laikytis pažado', 'Eiti į koncertą'], c: [[0, 'Pažadas'], [0, 'Kaimynas suplanavo pagal mane'], [1, 'Tokia proga gali nepasikartoti'], [1, 'Galiu surasti, kas mane pakeistų'], [0, 'Ateityje ir man gali prireikti pagalbos'], [1, 'Rūpintis savimi irgi svarbu']], tw: 'Kaimynas sako, kad kitas pagalbininkas jam tiktų, bet balse girdi nusivylimą.' },
    { t: 'Matai, kad draugės nuotrauka, kurią ji laiko gražiausia, iš tikrųjų jai netinka, o ji nori ją įkelti į darbo profilį.', o: ['Pasakyti tiesiai', 'Pagirti'], c: [[0, 'Sąžininga nuomonė gali padėti darbe'], [1, 'Jos pasitikėjimas savimi'], [0, 'Draugai pasako tai, ko kiti nepasakys'], [1, 'Skonis – subjektyvus'], [1, 'Ji nuomonės neprašė'], [0, 'Vėliau ji gali gailėtis']], tw: 'Ji paklausia: „Tik atvirai, ar gera?“' },
    { t: 'Mokytojas pastebi, kad stropi mokinė per kontrolinį nusirašė. Dėl pažymio ji gali netekti stipendijos.', o: ['Taikyti taisyklę', 'Duoti antrą progą'], c: [[0, 'Vienodos taisyklės visiems'], [1, 'Pirmas kartas'], [0, 'Kiti mokėsi sąžiningai'], [1, 'Stipendija jai labai reikalinga'], [1, 'Pokalbis gali pamokyti labiau nei bausmė'], [0, 'Nuolaida gali paskatinti kartoti']], tw: 'Paaiškėja, kad nakčia ji prižiūrėjo sergantį brolį ir nespėjo pasiruošti.' },
    { t: 'Radai, kad bendroje šeimos planšetėje paauglys sūnus ar dukra paliko atidarytą susirašinėjimą.', o: ['Neskaityti', 'Perskaityti'], c: [[0, 'Privatumas'], [1, 'Tėvų atsakomybė už saugumą'], [0, 'Pasitikėjimas'], [1, 'Jei yra pavojus, sužinosiu laiku'], [0, 'Verčiau paklausti tiesiai'], [1, 'Vaikas dar nepilnametis']], tw: 'Ekrane matai žinutę su akivaizdžiu nepažįstamo suaugusiojo kvietimu susitikti.' },
    { t: 'Draugė parodo savo verslo planą ir spindinčiomis akimis klausia, ar pradėti. Tau planas atrodo silpnas.', o: ['Pasakyti abejones', 'Palaikyti entuziazmą'], c: [[0, 'Ji gali prarasti santaupas'], [1, 'Aš galiu klysti'], [0, 'Ji klausia būtent nuomonės'], [1, 'Jos drąsa šiandien trapi'], [0, 'Tikra draugystė ištveria nemalonią tiesą'], [1, 'Sprendimas ir rizika – jos']], tw: 'Sužinai, kad rytoj ji pasirašo paskolos sutartį.' },
    { t: 'Šeimos šventėje dėdė pasakoja juoką, kuris žemina vieną iš svečių. Tas žmogus nusišypso, bet nuleidžia akis.', o: ['Sureaguoti tuoj pat', 'Nutylėti ir pasikalbėti vėliau'], c: [[0, 'Svečias lieka vienas su patyčiomis'], [1, 'Vieša pastaba gali dar labiau išskirti svečią'], [0, 'Tylėjimas atrodo kaip pritarimas'], [1, 'Šventė virs ginču'], [0, 'Kiti išgirs, kad taip nedera'], [1, 'Vienu du dėdė gal išgirs geriau']], tw: 'Tas svečias – tavo dešimtmetis pusbrolis.' },
    { t: 'Radai gatvėje benamį šunį be antkaklio. Namie jau turi katę ir mažai vietos.', o: ['Priglausti kol kas', 'Palikti ir pranešti prieglaudai'], c: [[0, 'Gyvūnas gali nukentėti'], [1, 'Katei ir man bus sunku'], [0, 'Galiu padėti čia ir dabar'], [1, 'Nežinau, ar šuo sveikas'], [0, 'Galiu padėti surasti šeimininką'], [1, 'Prieglauda turi geresnes sąlygas']], tw: 'Lauke minus dvidešimt, o prieglauda atsidarys tik rytoj.' },
    { t: 'Dirbi kepykloje ir matai, kad vakare išmetama daug tinkamo maisto, nors taisyklės draudžia jį išsinešti.', o: ['Laikytis taisyklės', 'Tyliai atiduoti stokojantiems'], c: [[0, 'Sutikau su darbo taisyklėmis'], [1, 'Maistas vis tiek bus išmestas'], [0, 'Galiu prarasti darbą'], [1, 'Šalia yra stokojančių'], [0, 'Įmonė atsako, jei kas apsinuodytų'], [1, 'Taisyklė gal niekada neperžiūrėta']], tw: 'Vadovas sako, kad pasiūlymų dėl paramos maistu jis mielai išklausytų.' },
    { t: 'Tavo tėtis prašo nepasakoti mamai, kad vėl pradėjo rūkyti.', o: ['Saugoti paslaptį', 'Pasakyti mamai'], c: [[0, 'Jis pasitikėjo manimi'], [1, 'Mama turi teisę žinoti apie namus'], [0, 'Tai jo sveikata ir sprendimas'], [1, 'Nenoriu gyventi su paslaptimi'], [0, 'Spaudimas gali jį tik supykdyti'], [1, 'Kartu jam gal pavyktų mesti']], tw: 'Mama tiesiai tavęs paklausia, ar tėtis rūko.' },
    { t: 'Komandos varžybose matai, kad tavo komandos žaidėjas apgavo teisėją ir dėl to komanda laimi.', o: ['Pasakyti teisėjui', 'Tylėti'], c: [[0, 'Sąžininga pergalė'], [1, 'Teisėjo darbas – teisėjauti'], [0, 'Varžovai apvogti'], [1, 'Komandos draugai jausis išduoti'], [0, 'Rodau pavyzdį jaunesniems'], [1, 'Klaidos pasitaiko abiem pusėms']], tw: 'Žaidžiate vaikų treniruotėje, o komandos treneris esi tu.' },
    { t: 'Pasiskolinai kaimyno įrankį ir jį netyčia šiek tiek apgadinai. Pažeidimo beveik nematyti.', o: ['Pasakyti ir pasiūlyti sutaisyti', 'Grąžinti nieko nesakant'], c: [[0, 'Daiktas – ne mano'], [1, 'Pažeidimas menkas'], [0, 'Jis gali sugesti svarbiu metu'], [1, 'Kaimynas gali supykti dėl smulkmenos'], [0, 'Pasitikėjimas tarp kaimynų'], [1, 'Įrankis ir taip buvo senas']], tw: 'Kaimynas sako, kad rytoj juo pjaus lentas ant aukštų kopėčių.' },
    { t: 'Draugas ketina paskolinti pinigų jūsų bendram pažįstamam ir klausia, ar tas patikimas. Žinai, kad jis skolingas dar trims.', o: ['Pasakyti, ką žinai', 'Patarti pačiam paklausti'], c: [[0, 'Draugas gali prarasti pinigus'], [1, 'Skolos – svetima paslaptis'], [0, 'Jis klausia tiesiai'], [1, 'Gandas gali būti netikslus'], [0, 'Nutylėjimas panašus į apgaulę'], [1, 'Draugas gali pats pasitikrinti']], tw: 'Draugas skolina pinigus, skirtus vaiko gydymui.' },
    { t: 'Darbe tau siūlo paaukštinimą, apie kurį svajojo artima kolegė. Ji dirba ilgiau.', o: ['Priimti', 'Atsisakyti jos naudai'], c: [[0, 'Vadovas pasirinko mane'], [1, 'Ji ilgiau ir sunkiau dirbo'], [0, 'Man reikia didesnio atlyginimo'], [1, 'Draugystė gali nukentėti'], [0, 'Ji galės siekti kito karjeros žingsnio'], [1, 'Ji galbūt geriau tiktų']], tw: 'Sužinai, kad ją atmetė dėl jos nėštumo.' },
    { t: 'Matai, kad šeimos narys internete paskelbė netikrą istoriją, kuria jau dalijasi kiti.', o: ['Pataisyti viešai', 'Parašyti asmeniškai'], c: [[0, 'Klaidinga informacija plinta'], [1, 'Viešas taisymas jį sugėdins'], [0, 'Kiti gali ja patikėti'], [1, 'Asmeniškai lengviau priimti'], [0, 'Greitis svarbus'], [1, 'Gali pats ištrinti']], tw: 'Istorija kaltina konkretų jūsų miestelio žmogų.' },
    { t: 'Po ilgos darbo dienos autobuse atsisėdai. Įlipa žmogus, kuris atrodo pavargęs, bet ne senas.', o: ['Užleisti', 'Likti sėdėti'], c: [[0, 'Jam gali reikėti labiau'], [1, 'Aš tikrai jaučiu nuovargį'], [0, 'Mandagumas'], [1, 'Nežinau, ar jam reikia'], [0, 'Aš galiu pastovėti'], [1, 'Jis gali paprašyti pats']], tw: 'Pastebi, kad jis laikosi už šono ir išblykšta.' },
    { t: 'Tavo vaikas prašo leisti vienam eiti į mokyklą per judrią gatvę. Kiti klasės vaikai jau eina vieni.', o: ['Leisti', 'Dar lydėti'], c: [[0, 'Savarankiškumas augina'], [1, 'Gatvė judri'], [0, 'Vaikas pajunta, kad juo pasitikima'], [1, 'Vaikai išsiblaško'], [0, 'Kelią galime išmokti kartu'], [1, 'Atsakomybė mano']], tw: 'Vienas vaikas iš klasės pernai partrenktas toje perėjoje.' },
    { t: 'Draugas paprašė perskaityti jo eilėraščius ir pasakyti, ar verta siųsti leidėjui. Tau jie nepatiko.', o: ['Pasakyti tiesą švelniai', 'Paskatinti siųsti'], c: [[0, 'Jis gali tobulėti'], [1, 'Skonis subjektyvus'], [0, 'Melas nepadeda'], [1, 'Leidėjas geriau įvertins'], [0, 'Jis klausia rimtai'], [1, 'Siųsti nieko nekainuoja']], tw: 'Draugas sako: „Jei atmes, daugiau niekada nerašysiu.“' },
    { t: 'Bendrame name kaimynas laiptinėje laiko dviratį, nors sutarta to nedaryti. Jo bute vietos beveik nėra.', o: ['Priminti susitarimą', 'Neliesti temos'], c: [[0, 'Susitarimas visiems'], [1, 'Jis neturi kur dėti'], [0, 'Kliūva su vežimėliu'], [1, 'Kliūtis nedidelė'], [0, 'Kiti ims daryti tą patį'], [1, 'Geri santykiai svarbiau']], tw: 'Laiptinėje apsigyveno vyresnė moteris su vaikštyne.' },
    { t: 'Savanoriauji, ir tavęs prašo fotografuoti paramos gavėjus, kad būtų surinkta daugiau aukų.', o: ['Fotografuoti', 'Atsisakyti'], c: [[0, 'Daugiau aukų – daugiau pagalbos'], [1, 'Orumas'], [0, 'Gavėjai gali sutikti'], [1, 'Sunku atsisakyti, kai priklausai nuo pagalbos'], [0, 'Organizacijai reikia matomumo'], [1, 'Nuotraukos lieka internete']], tw: 'Vienas gavėjas sutinka, bet jo vaikas tyliai traukiasi iš kadro.' },
    { t: 'Po pokalbio supratai, kad per susirinkimą netiksliai nupasakojai kolegos idėją kaip savo.', o: ['Ištaisyti viešai', 'Atsiprašyti tik kolegos'], c: [[0, 'Visi turi žinoti, kieno idėja'], [1, 'Viešas taisymas atrodo perdėtas'], [0, 'Kolegos karjera'], [1, 'Kolega gali to nenorėti'], [0, 'Sąžiningumo kultūra'], [1, 'Gali pakakti asmeniškai']], tw: 'Vadovas jau rengia premiją būtent už tą idėją.' },
    { t: 'Tavo artimas žmogus sunkiai serga ir prašo nesakyti giminėms. Teta vis klausia, kas vyksta.', o: ['Saugoti slaptumą', 'Pasakyti tetai'], c: [[0, 'Liga – asmeninė informacija'], [1, 'Giminės nori atsisveikinti ir padėti'], [0, 'Ligonis turi teisę rinktis'], [1, 'Man sunku tai nešti be pagalbos'], [0, 'Daug klausimų jį vargins'], [1, 'Teta gali įsižeisti vėliau']], tw: 'Ligonis jau nebegali pats nuspręsti, o anksčiau sakė: „Spręsk pagal save.“' }
  ];
  async function runDilemma(x) {
    const L = x.level, count = L >= 5 ? 2 : 1, set = x.draw('dilema', DIL, count), notes = [];
    for (const d of set) {
      const k = [3, 4, 5, 6, 6, 6][L - 1];
      // bent po vieną svarstymą abiem pusėms
      let cons = [d.c.find(c => c[0] === 0), d.c.find(c => c[0] === 1)];
      cons = x.shuffle(cons.concat(x.sample(d.c.filter(c => !cons.includes(c)), k - 2)));
      if (L === 6) { const own = await write(x, 'Tavo svarstymas', `${x.esc(d.t)}<br><br>Kas čia dar svarbu, ko gali nebūti sąraše?`, { min: 3 }); const side = await x.ask('Už kurį sprendimą kalba tavo svarstymas?', d.o, { grid: true }); cons.push([side, x.esc(own.replace(/\.+$/, ''))]); }
      const w = await new Promise(res => {
        x.clear(); x.p(x.esc(d.t), 'sr-q'); x.p('Kiek svarbus kiekvienas svarstymas? 0 – visai nesvarbus, 3 – labai svarbus.', 'note');
        const vals = cons.map(() => null); const msg = x.el('p', { class: 'note', role: 'status' });
        const btns = cons.map((c, i) => {
          const bs = [0, 1, 2, 3].map(v => { const b = x.el('button', { type: 'button', class: 'mq-w', 'aria-pressed': 'false', 'aria-label': `${c[1]}: ${v}` }, String(v)); b.onclick = () => { vals[i] = v; bs.forEach(z => z.setAttribute('aria-pressed', String(z === b))); }; return b; });
          x.add(x.el('div', { class: 'mq-row' }, x.el('p', { html: c[1] }), x.el('div', null, bs))); return bs;
        });
        x.add(msg);
        const ok = x.btn('Toliau', () => { if (vals.some(v => v == null)) { msg.textContent = 'Įvertink visus.'; return; } res(vals); }); x.row(ok);
        x.auto(() => { const i = vals.indexOf(null); return i < 0 ? ok : btns[i][(i % 3) + 1]; });
      });
      const sums = [0, 1].map(s => cons.reduce((a, c, i) => a + (c[0] === s ? w[i] : 0), 0));
      const pick = await x.ask(x.esc(d.t) + '<br><b>Ką darytum?</b>', d.o, { grid: true });
      let changed = null;
      if (L >= 4) { const p2 = await x.ask(`Naujas faktas: <b>${d.tw}</b><br>Ką darytum dabar?`, d.o, { grid: true, head: 'O jeigu…' }); changed = p2 !== pick; }
      const other = cons.map((c, i) => [c, w[i]]).filter(z => z[0][0] !== pick).sort((a, b) => b[1] - a[1])[0];
      const agree = sums[pick] >= sums[1 - pick];
      x.clear();
      x.p(`Tavo svoriai: <b>${d.o[0]} – ${sums[0]}</b>, <b>${d.o[1]} – ${sums[1]}</b>.`, 'sr-q');
      x.p(agree ? 'Sprendimas sutampa su tavo svoriais.' : 'Pasirinkai pusę, kuriai davei mažiau svorio. Gal yra svarstymas, kurio neįvardijai?', 'sr-fb');
      if (other) x.p(`Stipriausias svarstymas prieš tavo sprendimą: <b>${other[0][1]}</b>. Pagalvok, ką jam atsakytum, ir tada spausk „Toliau“.`);
      if (changed != null) x.p(changed ? 'Naujas faktas pakeitė tavo sprendimą – pagalvok, kuris principas čia lėmė.' : 'Naujas faktas sprendimo nepakeitė – koks faktas pakeistų?');
      x.p('Teisingo atsakymo čia nėra.', 'note');
      notes.push(`${d.o[pick]} (svoriai ${sums[0]} : ${sums[1]})`);
      await next(x);
    }
    x.done({ label: 'Apsvarstyta dilemų: ' + count, note: notes.join('<br>') });
  }

  /* ---------- 2. Stipriausias priešingas argumentas ---------- */
  // teiginys; stiprus argumentas „prieš“; iškraipytas; nesusijęs
  const CL = [
    ['Draugui visada reikia sakyti visą tiesą.', 'Kai tiesa nieko nebegali pakeisti, ji gali tik įskaudinti, o rūpestis irgi yra draugystės dalis.', 'Kas taip sako, tiesiog mėgsta žeisti žmones.', 'Draugai dažnai susitinka savaitgaliais.'],
    ['Duotą pažadą reikia tęsėti, kad ir kas nutiktų.', 'Pažadas duotas tam tikromis aplinkybėmis; joms iš esmės pasikeitus, aklas laikymasis gali pakenkti tam, kam žadėta.', 'Vadinasi, galima meluoti kada tik nori.', 'Pažadus žmonės duoda nuo senų laikų.'],
    ['Rastą piniginę su pinigais reikia atiduoti, net jei niekas nesužinotų.', 'Jei savininko rasti neįmanoma, o radusiam labai trūksta pinigų maistui, atsakymas į klausimą, kam pinigai labiau praverstų, nėra akivaizdus.', 'Taip sako tik tie, kurie nieko neuždirba.', 'Piniginės dažniausiai būna odinės.'],
    ['Už tą patį nusižengimą visi turi gauti vienodą bausmę.', 'Aplinkybės ir ketinimai skiriasi, todėl vienoda bausmė gali būti neproporcinga.', 'Tai reiškia, kad norite nubausti tik nemėgstamus.', 'Bausmės kartais skiriamos raštu.'],
    ['Padėti reikia pirmiausia saviems, tik paskui svetimiems.', 'Svetimojo poreikis gali būti daug didesnis, o mano pagalba jam – daug svarbesnė.', 'Jums visai nerūpi jūsų šeima.', 'Giminės kartais gyvena toli.'],
    ['Geriau nepranešti apie smulkų kolegos pažeidimą.', 'Smulkūs pažeidimai kaupiasi, ir tylėjimas gali pakenkti žmonėms, kurie apie tai nežino.', 'Kas praneša, tas tiesiog išdavikas, ir viskas.', 'Kolegos dirba tame pačiame pastate.'],
    ['Nepatinkančią dovaną perdovanoti yra nesąžininga.', 'Daiktas kam nors pasitarnaus, o dovanotojas norėjo gero – ne kad jis gulėtų spintoje.', 'Jūs nevertinate jokių dovanų.', 'Dovanos dažnai supakuotos popieriuje.'],
    ['Tėvai turi teisę tikrinti paauglio telefoną.', 'Slaptas tikrinimas griauna pasitikėjimą, o be jo paauglys apie pavojų gali ir nepapasakoti.', 'Jums vis tiek, kas nutiks vaikams.', 'Telefonai brangsta.'],
    ['Geri tėvai niekada nešaukia ant vaikų.', 'Net labai rūpestingi žmonės pavargę kartais pakelia balsą; svarbiau, ar paskui atsiprašo ir pataiso santykį.', 'Vadinasi, manote, kad vaikus galima terorizuoti.', 'Vaikai mėgsta ledus.'],
    ['Sąžiningas žmogus niekada nemeluoja.', 'Kartais melas apsaugo žmogų nuo smurtaujančio persekiotojo, ir tiesa tada pakenktų nekaltam.', 'Jūs tiesiog teisinate savo melus.', 'Melas – trumpas žodis.'],
    ['Skolą visada reikia grąžinti laiku, net jei pačiam sunku.', 'Jei kreditorius sutinka atidėti, o skubus grąžinimas paliktų šeimą be maisto, laikas gali būti derybų dalykas, ne garbės.', 'Jūs niekam neketinate grąžinti skolų.', 'Pinigai būna popieriniai ir metaliniai.'],
    ['Draugystė turi būti abipusė ir lygi.', 'Kartais vienas draugas ilgai negali duoti tiek pat, pavyzdžiui, sergant, o draugystė vis tiek tikra.', 'Tai jūs tiesiog naudojatės žmonėmis.', 'Draugai dažnai turi bendrų pomėgių.'],
    ['Mokytojas neturi turėti mylimiausių mokinių.', 'Simpatijų neišvengsi; svarbu ne jausti vienodai, o elgtis teisingai su kiekvienu.', 'Jūs norite, kad mokytojai nekęstų vaikų.', 'Mokyklos prasideda rugsėjį.'],
    ['Jei matai nusižengimą, visada privalai pranešti.', 'Pranešimas be faktų gali sugriauti nekalto žmogaus vardą; kartais pirma verta pasikalbėti ir išsiaiškinti.', 'Jūs saugote nusikaltėlius.', 'Pranešimai rašomi ranka arba kompiuteriu.'],
    ['Žmogų reikia vertinti tik pagal darbus, ne pagal ketinimus.', 'Tas pats rezultatas gali kilti iš klaidos ar iš pykčio, ir tai keičia, ko iš žmogaus galima tikėtis ateityje.', 'Vadinasi, jums rūpi tik pliki skaičiai.', 'Darbai pradedami ryte.'],
    ['Atsiprašymas be jokio veiksmo yra tuščias.', 'Kartais nieko pataisyti nebegalima, o nuoširdus pripažinimas vis tiek palengvina nuskriaustajam.', 'Jūs niekada neatsiprašote.', 'Atsiprašymas turi daug raidžių.'],
    ['Senus žmones reikia visada klausyti.', 'Patirtis vertinga, bet kai kurie patarimai pasenę ar pavojingi, ir juos verta mandagiai patikrinti.', 'Jums visiškai nerūpi senoliai.', 'Senoliai mėgsta sodininkauti.'],
    ['Geriau nieko nesakyti, nei pasakyti nemalonią tiesą.', 'Nutylėta tiesa gali lemti didesnę žalą, pavyzdžiui, kai žmogus nepastebi pavojaus.', 'Jūs tiesiog bailys.', 'Tylėti galima ir bibliotekoje.'],
    ['Konkurencija darbe kenkia santykiams.', 'Aiški ir sąžininga konkurencija gali padėti augti ir gerbti vienam kito pasiekimus.', 'Jūs norite, kad niekas nedirbtų.', 'Darbe būna kavos aparatas.'],
    ['Pinigai negali būti dovana artimajam.', 'Kartais pinigai leidžia žmogui pačiam pasirinkti, ko jam reikia, ir tai rodo pagarbą jo sprendimui.', 'Jūs vertinate tik materialius dalykus.', 'Dovanos būna su kaspinais.'],
    ['Visi turi teisę į antrą progą.', 'Kai pirmasis pažeidimas sunkiai sužeidė kitą, antra proga tam pačiam vaidmeniui gali vėl sukelti žmonėms pavojų.', 'Jūs nekenčiate žmonių.', 'Antra diena po pirmadienio – antradienis.'],
    ['Niekada nereikia kištis į kitų šeimos reikalus.', 'Kai šeimoje kam nors gresia pavojus, nesikišimas palieka silpniausią be gynėjo.', 'Jūs mėgstate apkalbas.', 'Šeimos būna įvairaus dydžio.'],
    ['Maisto išmesti negalima niekada.', 'Sugedęs maistas pavojingas sveikatai; saugumas svarbiau nei taisyklė neišmesti.', 'Jūs iššvaistote viską.', 'Maistas laikomas šaldytuve.'],
    ['Svečias visada turi suvalgyti viską, kas jam patiekta.', 'Alergija, įsitikinimai ar savijauta gali būti svarbesni, o mandagiai atsisakant pagarbą šeimininkui galima parodyti ir kitaip.', 'Jūs niekada nieko nevalgote svečiuose.', 'Stalas dengiamas staltiese.'],
    ['Gera kaimynystė – tai netrukdyti vienas kitam.', 'Kartais kaimynui reikia, kad kas nors pasibelstų ir pasiteirautų, ypač jei jis gyvena vienas.', 'Jūs norite gyventi kito namuose.', 'Kaimynai turi pašto dėžutes.'],
    ['Tėvų valia renkantis profesiją turi būti lemiama.', 'Profesiją nugyventi teks vaikui, todėl jo interesai ir gebėjimai svarbesni už tėvų svajonę.', 'Jūs negerbiate tėvų.', 'Profesijų yra labai daug.'],
    ['Kas nebalsavo šeimos taryboje, neturi teisės skųstis.', 'Galėjo neturėti galimybės dalyvauti, o sprendimas vis tiek jį paveiks.', 'Jūs norite uždrausti visiems kalbėti.', 'Taryba posėdžiauja virtuvėje.'],
    ['Atleisti reiškia pamiršti.', 'Atleisti galima ir atsimenant; atmintis padeda apsisaugoti nuo pakartojimo.', 'Jūs tiesiog kerštaujate.', 'Pamiršti raktai dažnai randami kišenėje.'],
    ['Teisinga – visada lygiai.', 'Žmonių poreikiai skiriasi: vieniems reikia neįgaliojo vežimėlio, o kitiems – ne.', 'Jūs norite viską pasiimti sau.', 'Lygu būna ir stalas.'],
    ['Dovanojant svarbiausia kaina.', 'Dėmesys ir laikas gali reikšti daugiau nei brangus daiktas, ypač kai gavėjas tai žino.', 'Jūs perkate tik šlamštą.', 'Kainos rašomos ant etikečių.'],
    ['Gyvūnų interesai niekada negali nusverti žmonių patogumo.', 'Mažas žmogaus patogumas gali būti nevertas didelių gyvūno kančių.', 'Jūs žmones laikote blogesniais už katinus.', 'Gyvūnai turi uodegas.'],
    ['Darbo laiku negalima atlikti jokių asmeninių reikalų.', 'Trumpas skambutis sergančiam vaikui nedaug kainuoja darbui ir daug reiškia žmogui.', 'Jūs niekada nedirbate.', 'Darbo diena turi pertraukas.'],
    ['Jei visi taip daro, tai nėra blogai.', 'Paplitimas nerodo teisingumo: daug žmonių gali klysti vienu metu, o nukentėję lieka.', 'Jūs manote, kad visi kvailiai.', 'Visi kada nors miega.'],
    ['Geras žmogus visada padeda, kai paprašo.', 'Pagalba, griaunanti paties sveikatą ar kenkianti trečiajam, gali būti klaida, o „ne“ – sąžiningas atsakymas.', 'Jūs savanaudis iki kaulų.', 'Prašymas dažnai baigiasi klaustuku.'],
    ['Paauglys turi pats atsakyti už savo klaidas, be tėvų pagalbos.', 'Mokytis atsakomybės galima ir padedant; vienam paliktas jis gali tik išmokti slėpti.', 'Jūs auginate niekadėjus.', 'Paaugliai dažnai klauso muzikos.'],
    ['Kritika visada turi būti išsakoma viešai, kad būtų skaidru.', 'Vieša kritika dažnai gėdina ir verčia gintis; skaidrumas gali būti pasiektas ir aptariant sprendimus, ne asmenį.', 'Jūs slepiate nusikaltimus.', 'Aikštė yra vieša vieta.'],
    ['Savanorystė turi vertę tik tada, kai nieko už ją negauni.', 'Patirtis ar pažintys nesumažina pagalbos, kurią žmogus gavo.', 'Jūs viską darote už pinigus.', 'Savanoriai dėvi liemenes.'],
    ['Melas vaikui apie sunkią šeimos situaciją jį apsaugo.', 'Vaikai dažnai jaučia įtampą ir be paaiškinimo gali galvoti, kad kalti patys.', 'Jūs norite gąsdinti vaikus.', 'Vaikai mėgsta pasakas.'],
    ['Kas daugiau dirba, turi gauti daugiau.', 'Valandų skaičius ne visada parodo indėlį; kažkas gali dirbti mažiau, bet prisiimti sunkiausią dalį.', 'Jūs tinginys, todėl taip kalbate.', 'Darbas baigiasi vakare.'],
    ['Tradicijų reikia laikytis, nes jos visada buvo.', 'Sena tradicija gali žaloti ar išskirti žmones; jos amžius pats savaime nieko neįrodo.', 'Jūs norite sunaikinti viską, kas sena.', 'Kalėdos būna gruodį.'],
    ['Jei draugas daro klaidą, geriausia leisti pasimokyti pačiam.', 'Kai klaida gresia sveikatai ar saugumui, pamoka gali būti per brangi – verta pasakyti anksčiau.', 'Jums malonu matyti draugus krentant.', 'Klaidos būna ir rašyboje.'],
    ['Sporte pergalė pateisina griežtas treniruotes.', 'Traumos ir psichologinė žala lieka ilgiau nei medalis, ypač vaikams.', 'Jūs nemėgstate sporto.', 'Medaliai kabinami ant juostų.']
  ];
  async function runCounter(x) {
    const L = x.level, set = x.draw('teiginys', CL, L === 1 ? 4 : L <= 3 ? 2 : 1); let score = 0; const out = [];
    for (let i = 0; i < set.length; i++) {
      const [claim, strong, straw, off] = set[i], head = `Teiginys ${i + 1} iš ${set.length}`;
      if (L === 1) {
        const o = x.shuffle([strong, straw, off]);
        const p = await x.ask(`<b>${claim}</b><br>Kuris atsakymas yra stipriausias rimtas prieštaravimas?`, o, { correct: o.indexOf(strong), head, why: 'Stiprus prieštaravimas atsako į patį teiginį ir nepuola žmogaus. Tai nereiškia, kad teiginys klaidingas.' });
        if (p === o.indexOf(strong)) score++; continue;
      }
      const side = await x.ask(`<b>${claim}</b><br>Kokia dabar tavo pozicija?`, ['Sutinku', 'Nesutinku', 'Nežinau'], { grid: true, head });
      const before = L >= 6 ? await x.ask('Kiek esi tikras?', ['Visai ne', 'Iš dalies', 'Labai'], { grid: true }) : null;
      const opposite = side === 1 ? 'už šį teiginį' : 'prieš šį teiginį';
      if (L >= 6) out.push('Kitos pusės požiūris: ' + x.esc(await write(x, head, `<b>${claim}</b><br>Aprašyk kitaip manantį žmogų taip, kad jis pasakytų: „taip, būtent“.`, { min: 6 })));
      const arg = await write(x, head, `<b>${claim}</b><br>Parašyk stipriausią argumentą <b>${opposite}</b>.`, { min: 6 });
      out.push('Argumentas ' + opposite + ': ' + x.esc(arg));
      if (L >= 4) out.push('Antras: ' + x.esc(await write(x, head, `Dabar antrą, <b>kitokį</b> argumentą ${opposite}.`, { min: 5 })));
      if (L >= 5) out.push('Mano nuomonę pakeistų: ' + x.esc(await write(x, head, 'Koks faktas ar atvejis pakeistų tavo nuomonę?', { min: 4 })));
      const checks = ['Kitaip manantis sutiktų, kad čia jo mintis', 'Nėra pašaipos ar kaltinimų', 'Atsako į patį teiginį'];
      await new Promise(res => {
        x.clear(); x.p('Sąžiningai pasitikrink:', 'sr-q'); x.p('<b>Palyginimui:</b> ' + (side === 1 ? 'pagalvok, kokį pavyzdį duotų šio teiginio šalininkas.' : strong), 'note');
        const boxes = checks.map(c => { const b = x.el('input', { type: 'checkbox' }); x.add(x.el('label', { class: 'mq-check' }, b, x.el('span', null, c))); return b; });
        const ok = x.btn('Toliau', () => { score += boxes.filter(b => b.checked).length; res(); }); x.row(ok); x.auto(() => boxes.find(b => !b.checked) || ok);
      });
      if (before != null) { const after = await x.ask('Kiek tikras dabar?', ['Visai ne', 'Iš dalies', 'Labai'], { grid: true }); out.push(after === before ? 'Tikrumas nepasikeitė.' : after < before ? 'Tikrumas sumažėjo.' : 'Tikrumas padidėjo.'); }
    }
    const total = L === 1 ? set.length : set.length * 3;
    x.done({ score, total, label: L === 1 ? `Atpažinta: ${score} iš ${total}` : `Patikros punktų: ${score} iš ${total}`, note: out.join('<br>') });
  }

  /* ---------- 3. Nežinojimo šydas: paskirstyk, nežinodamas vaidmens ---------- */
  const VEIL = [
    { t: 'Bendrai nuomojamas butas, nuoma 600 €. Paskirstyk, kiek mokės kiekvienas.', unit: '€', total: 600, step: 10, good: 'mažiau', roles: [['Didelis kambarys su balkonu', 'uždirba daugiausia'], ['Vidutinis kambarys', 'dirba puse etato'], ['Mažas kambarys be lango', 'studentas'], ['Svetainės kampas', 'laikinai be darbo']] },
    { t: 'Savaitės namų ruoša – 20 valandų. Kiek teks kiekvienam?', unit: 'val.', total: 20, step: 1, good: 'mažiau', roles: [['Suaugęs, dirbantis visu etatu', 'grįžta vėlai'], ['Suaugęs, dirbantis namie', 'lankstus laikas'], ['Paauglys', 'mokosi'], ['Senelis', 'silpnesnė sveikata']] },
    { t: 'Būrelio biudžetas – 1000 €. Kiek skirti kiekvienai reikmei?', unit: '€', total: 1000, step: 50, good: 'daugiau', roles: [['Pradedantieji', 'jų daugiausia'], ['Pažengusieji', 'atstovauja varžybose'], ['Narys su judėjimo negalia', 'reikia pritaikytos įrangos'], ['Treneris savanoris', 'kelionės išlaidos']] },
    { t: 'Šventinės savaitės budėjimai – 12 pamainų. Kiek teks kiekvienam?', unit: 'pam.', total: 12, step: 1, good: 'mažiau', roles: [['Turi mažų vaikų', 'šventės šeimai'], ['Gyvena vienas', 'sako, kad jam vis tiek'], ['Naujokas', 'nedrįsta prieštarauti'], ['Ilgametis darbuotojas', 'budėjo praėjusiais metais']] },
    { t: 'Draugai nuomojasi sodybą savaitgaliui už 240 €. Kiek mokės kiekvienas?', unit: '€', total: 240, step: 10, good: 'mažiau', roles: [['Atvyksta automobiliu ir veža maistą', 'gyvena arti'], ['Atvyksta tik vienai nakčiai', 'dirba šeštadienį'], ['Studentas', 'gauna stipendiją'], ['Uždirba daugiausia', 'pasiūlė šią sodybą']] },
    { t: 'Komandoje reikia paskirstyti 16 viršvalandžių.', unit: 'val.', total: 16, step: 1, good: 'mažiau', roles: [['Turi mažą vaiką', 'skuba į darželį'], ['Neturi įsipareigojimų', 'mėgsta laisvus vakarus'], ['Studijuoja vakarais', 'artėja egzaminas'], ['Vyriausias komandoje', 'greitai pavargsta']] },
    { t: 'Bendruomenės sodo 12 lysvių dalijimas.', unit: 'lys.', total: 12, step: 1, good: 'daugiau', roles: [['Šeima su trimis vaikais', 'augina daržoves sau'], ['Pensininkas', 'praleidžia sode daug laiko'], ['Naujas kaimynas', 'nori išmokti'], ['Ilgametis narys', 'prižiūri bendrą laistymo sistemą']] },
    { t: 'Atostogų išlaidos – 900 €. Kiek sumokės kiekvienas?', unit: '€', total: 900, step: 50, good: 'mažiau', roles: [['Uždirba daug', 'rinkosi brangesnį viešbutį'], ['Neseniai neteko darbo', 'sutiko važiuoti dėl kompanijos'], ['Važiuoja su partneriu', 'du asmenys'], ['Planavo visą kelionę', 'įdėjo daug laiko']] },
    { t: 'Šeimos automobilio savaitės valandos – 40. Kas kiek naudosis?', unit: 'val.', total: 40, step: 2, good: 'daugiau', roles: [['Vairuoja į darbą už miesto', 'autobusas nevažiuoja'], ['Studentė', 'turi treniruotes'], ['Senelis', 'važiuoja pas gydytoją'], ['Paauglys su teisėmis', 'nori susitikti su draugais']] },
    { t: 'Klasės kelionės fondas 600 € – kam kiek skirti?', unit: '€', total: 600, step: 50, good: 'daugiau', roles: [['Šeimos, negalinčios sumokėti', 'kelios klasėje'], ['Toli gyvenantys vaikai', 'jiems reikia autobuso'], ['Pramogų laukiantys vaikai', 'muziejus ir parkas'], ['Už netikėtumus atsakanti mokytoja', 'jai reikia rezervo']] },
    { t: 'Bendrabučio virtuvės valymo 8 budėjimai per mėnesį.', unit: 'bud.', total: 8, step: 1, good: 'mažiau', roles: [['Gamina kasdien', 'naudojasi daugiausia'], ['Valgo tik šaldytus patiekalus', 'virtuvėje retai'], ['Dirba naktimis', 'dieną miega'], ['Atsakingas už šiukšles', 'jau turi kitą pareigą']] },
    { t: 'Draugų vakarienės 120 € sąskaita.', unit: '€', total: 120, step: 5, good: 'mažiau', roles: [['Valgė tik sriubą', 'negeria'], ['Užsisakė brangiausią patiekalą', 'gėrė vyną'], ['Atėjo vėliau', 'valgė mažai'], ['Gimtadienio šventėjas', 'sukvietė visus']] },
    { t: 'Parapijos ar bendruomenės salės 30 valandų per savaitę. Kiek gaus kiekviena grupė?', unit: 'val.', total: 30, step: 1, good: 'daugiau', roles: [['Vaikų būrelis', 'reikia šilumos ir šviesos'], ['Senjorų šokiai', 'tik rytais'], ['Jaunimo grupė', 'vakarais'], ['Kaimynų susirinkimai', 'retai, bet svarbūs']] },
    { t: 'Šeimoje reikia slaugyti mamą: 21 naktis per tris savaites.', unit: 'nakt.', total: 21, step: 1, good: 'mažiau', roles: [['Dukra, gyvenanti šalia', 'augina mažylį'], ['Sūnus, gyvenantis kitame mieste', 'turi savo verslą'], ['Antra dukra', 'dirba pamainomis'], ['Anūkė studentė', 'nori padėti']] },
    { t: 'Mokyklos sporto inventoriui 800 €.', unit: '€', total: 800, step: 50, good: 'daugiau', roles: [['Dauguma mokinių', 'reikia kamuolių'], ['Mergaičių komanda', 'neseniai susikūrė'], ['Mokinys su negalia', 'reikia pritaikytos įrangos'], ['Varžybų komandos', 'reikia uniformų']] },
    { t: 'Savaitgalio stovyklos darbai – 18 užduočių.', unit: 'užd.', total: 18, step: 1, good: 'mažiau', roles: [['Atvyksta pirmas kartą', 'nežino taisyklių'], ['Vadovas', 'turi daug kitų rūpesčių'], ['Žmogus su traumuota koja', 'gali sėdėti'], ['Energingas savanoris', 'mėgsta viską daryti']] },
    { t: 'Kaimo kelio remontui reikia 1500 €. Kas kiek sumokės?', unit: '€', total: 1500, step: 100, good: 'mažiau', roles: [['Ūkininkas su sunkia technika', 'gadina kelią labiausiai'], ['Pensininkė be automobilio', 'kelio beveik nenaudoja'], ['Šeima su dviem automobiliais', 'važiuoja kasdien'], ['Vasarotojai', 'atvyksta tik vasarą']] },
    { t: 'Internetinio mokymo platformos licencijos 6 vietos grupei.', unit: 'viet.', total: 6, step: 1, good: 'daugiau', roles: [['Mokiniai be kompiuterio namie', 'mokosi bibliotekoje'], ['Mokytojai', 'rengia pamokas'], ['Egzaminui besiruošiantys', 'liko mėnuo'], ['Savanoriai korepetitoriai', 'padeda kitiems']] },
    { t: 'Kambarių draugai dalijasi 100 € už internetą ir elektrą.', unit: '€', total: 100, step: 5, good: 'mažiau', roles: [['Naudoja daug elektros', 'dirba namie'], ['Dažnai išvykęs', 'būna pusę mėnesio'], ['Turi šildytuvą', 'kambarys šaltas'], ['Perka bendrus daiktus', 'jau išleidžia daugiau']] },
    { t: 'Labdaros mugės pelnas 500 € – kam?', unit: '€', total: 500, step: 50, good: 'daugiau', roles: [['Gyvūnų prieglauda', 'šalia miesto'], ['Vaikų būrelis', 'reikia priemonių'], ['Vieniši senjorai', 'bendri pietūs kas savaitę'], ['Mugės rengėjai', 'rezervas kitų metų mugei']] },
    { t: 'Butui suremontuoti reikia 24 darbo valandų. Kiek teks kiekvienam?', unit: 'val.', total: 24, step: 2, good: 'mažiau', roles: [['Buto savininkas', 'norėjo remonto'], ['Draugas, mokantis dažyti', 'padeda iš gerumo'], ['Paauglys', 'turi mažai patirties'], ['Senelis', 'skauda nugarą']] },
    { t: 'Mokyklos bibliotekos 200 knygų pirkimo biudžetas.', unit: 'kn.', total: 200, step: 10, good: 'daugiau', roles: [['Pradinukai', 'skaito daugiausia'], ['Vyresnieji', 'reikia egzaminų literatūros'], ['Mokiniai, kurių gimtoji kalba kita', 'reikia paprastų tekstų'], ['Mokytojai', 'metodinė literatūra']] }
  ];
  async function runVeil(x) {
    const L = x.level, n = [2, 3, 4, 4, 4, 4][L - 1];
    const set = x.draw('dalybos', VEIL, L === 5 ? 2 : 1), notes = [];
    for (const v of set) {
      const roles = v.roles.slice(0, n), total = v.total;
      const share = () => new Promise(res => {
        x.clear(); x.p(v.t, 'sr-q'); x.p('<b>Kol kas nežinai, kuris būsi.</b>' + (n < 4 ? ` Šiame lygyje dalyvauja ${n}.` : ''), 'note');
        x.p(`Paskirstyk: įrašyk skaičių prie kiekvieno dalyvio. Iš viso turi būti ${total} ${v.unit}${dot(v.unit)}`, 'note');
        const sum = x.el('p', { class: 'note', role: 'status' });
        const ins = roles.map(r => { const i = x.el('input', { type: 'number', min: '0', max: String(total), step: String(v.step), inputmode: 'numeric', 'aria-label': r[0] }); x.add(x.el('label', { class: 'f' }, r[0] + (L >= 4 ? ' – ' + r[1] : ''), i)); return i; });
        const draw = () => { const s = ins.reduce((a, i) => a + (+i.value || 0), 0); sum.textContent = `Paskirstyta ${s} iš ${total} ${v.unit}`; return s; };
        const warn = x.el('p', { class: 'note sr-ask', role: 'alert' }); warn.hidden = true;
        ins.forEach(i => i.oninput = () => { warn.hidden = true; draw(); }); draw(); x.add(sum, warn);
        const ok = x.btn('Patvirtinti', () => {
          const bad = ins.some(i => i.value === '') ? 'Įrašyk skaičių prie kiekvieno dalyvio (0, jei nieko netenka).'
            : ins.some(i => +i.value < 0) ? 'Skaičiai negali būti neigiami.'
            : ins.some(i => !Number.isInteger(+i.value)) ? 'Rašyk sveikus skaičius, be kablelio.'
            : draw() !== total ? `Suma turi būti lygiai ${total} ${v.unit}${dot(v.unit)}` : '';
          if (bad) { warn.textContent = bad; warn.hidden = false; return; }
          res(ins.map(i => +i.value));
        }); x.row(ok);
        x.auto(() => { const j = ins.findIndex(i => i.value === ''); if (j < 0) return ok; const base = Math.floor(total / n / v.step) * v.step; return { fill: ins[j], value: String(j === n - 1 ? total - base * (n - 1) : base) }; });
      });
      let parts = await share();
      const me = x.rnd(n);
      const again = await x.ask(`Burtai: tau teko – <b>${roles[me][0]}</b> (${roles[me][1]}).<br>Tau tenka ${parts[me]} ${v.unit}${v.unit === '€' ? '.' : ''} Ar dalybos vis dar atrodo teisingos?`, ['Taip, palikčiau', 'Ne, keisčiau'], { grid: true, head: 'Šydas nukrenta' });
      if (again === 1) { x.clear(); x.p('Perskirstyk taip, kad sutiktum būti <b>bet kuriuo</b> iš jų.', 'sr-q'); await next(x); parts = await share(); }
      const worst = v.good === 'mažiau' ? parts.indexOf(Math.max(...parts)) : parts.indexOf(Math.min(...parts));
      notes.push(`${Math.max(...parts) === Math.min(...parts) ? 'Visiems po lygiai.' : `Daugiausia sunkumų tenka: ${roles[worst][0]} (${parts[worst]} ${v.unit}).`} ${again === 1 ? 'Sužinojęs vaidmenį keitei.' : 'Sužinojęs vaidmenį nekeitei.'}`);
    }
    if (L === 6) notes.push('Mano principas: ' + x.esc(await write(x, 'Principas', 'Suformuluok taisyklę, pagal kurią dalijai – tokią, kurią priimtų visi.', { min: 5 })));
    x.done({ label: 'Paskirstyta', note: notes.join('<br>') + '<br>Ar sutiktum su šiomis dalybomis, jei galėtum būti bet kuris dalyvis?' });
  }

  /* ---------- 4. Nuoseklumas: tas pats poelgis, kiti veikėjai ---------- */
  const SW = [
    ['pavėlavo pusvalandį ir nepranešė', 'Tavo geriausias draugas', 'Mažai pažįstamas kolega'],
    ['pasiėmė iš darbo rašiklių namams', 'Tu', 'Tavo vadovas', 'pasiėmei iš darbo rašiklių namams'],
    ['nutylėjo klaidą, kurią pats ištaisė', 'Naujas darbuotojas', 'Patyręs specialistas'],
    ['per šeimos vakarienę naršė telefone', 'Paauglys', 'Tėvas'],
    ['pažadėjo paskambinti ir pamiršo', 'Tu', 'Tavo draugė', 'pažadėjai paskambinti ir pamiršai'],
    ['įlindo be eilės, nes labai skubėjo', 'Senyvas žmogus', 'Jaunas sportiškas vyras'],
    ['perpasakojo paslaptį, nes nerimavo', 'Tavo sesuo', 'Kaimynė'],
    ['pasakė netiesą, kad nenuliūdintų', 'Gydytojo pacientas', 'Tavo partneris'],
    ['neatsakė į žinutę tris dienas', 'Tavo brolis', 'Tavo vadovas'],
    ['pasakė šiurkščią pastabą po sunkios dienos', 'Tavo mama', 'Parduotuvės darbuotojas'],
    ['suvalgė paskutinį pyrago gabalą nepasiteiravęs', 'Kambario draugas', 'Svečias'],
    ['garsiai kalbėjo telefonu autobuse', 'Senjoras', 'Paauglys'],
    ['pavadino kitą žmogų kvailiu', 'Tavo draugas', 'Nepažįstamas vairuotojas'],
    ['atidėjo pažadėtą darbą savaitei', 'Tu', 'Tavo kolega', 'atidėjai pažadėtą darbą savaitei'],
    ['pasiskolino pinigų ir vėluoja grąžinti', 'Tavo pusseserė', 'Buvęs bendraklasis'],
    ['nepasakė ačiū už pagalbą', 'Tavo vaikas', 'Tavo tėtis'],
    ['išjungė muziką per šventę neatsiklausęs', 'Šventės šeimininkas', 'Vienas svečių'],
    ['užėmė dvi vietas stovėjimo aikštelėje', 'Kaimynas', 'Parduotuvės klientas'],
    ['perdavė svetimą naujieną kaip savo', 'Kolega', 'Tavo geriausia draugė'],
    ['nesutiko padėti persikraustyti', 'Tavo draugas', 'Tolimas giminaitis'],
    ['suklydo ir apkaltino kitą', 'Tu', 'Tavo partneris', 'suklydai ir apkaltinai kitą'],
    ['praleido susirinkimą be paaiškinimo', 'Naujokas', 'Komandos vadovas'],
    ['perdovanojo gautą dovaną', 'Tavo teta', 'Tavo kaimynas'],
    ['šaukė ant teisėjo per vaikų varžybas', 'Vaiko tėtis', 'Treneris'],
    ['įėjo pas gydytoją be eilės', 'Senyva moteris', 'Vyras su kostiumu'],
    ['pamiršo grąžinti knygą bibliotekai', 'Studentas', 'Profesorius'],
    ['išsiuntė laišką su klaida visiems', 'Praktikantas', 'Direktorius'],
    ['apkalbėjo žmogų, kurio nebuvo šalia', 'Tavo draugė', 'Tavo uošvė'],
    ['pažiūrėjo į svetimą telefono ekraną', 'Tu', 'Nepažįstamasis', 'pažiūrėjai į svetimą telefono ekraną'],
    ['pamelavo apie savo amžių, kad gautų nuolaidą', 'Paauglys', 'Suaugusysis'],
    ['nutraukė kitą vidury sakinio', 'Tavo vaikas', 'Tavo vadovas'],
    ['neišnešė šiukšlių, nors buvo jo eilė', 'Sugyventinis', 'Bendrabučio kaimynas'],
    ['atėjo į darbą sergantis', 'Tu', 'Kolega', 'atėjai į darbą sergantis'],
    ['kritikavo kito aprangą', 'Tavo mama', 'Mažai pažįstamas žmogus'],
    ['nufotografavo žmogų be leidimo', 'Turistas', 'Tavo draugas'],
    ['atsisakė dalytis užrašais', 'Bendrakursis', 'Geriausias draugas'],
    ['įsinešė savo maistą į kavinę', 'Šeima su mažyliu', 'Studentų grupė'],
    ['pakeitė planus paskutinę minutę', 'Tavo partneris', 'Tavo bičiulis'],
    ['nepraleido pėsčiojo per perėją', 'Skubantis gydytojas', 'Jaunas vairuotojas'],
    ['verkė ir šaukė viešoje vietoje', 'Vaikas', 'Suaugęs vyras'],
    ['paliko neišplautus indus darbo virtuvėje', 'Vadovas', 'Praktikantas'],
    ['pasakė, kad patiekalas neskanus', 'Svečias', 'Tavo vaikas'],
    ['pasijuokė iš kolegos klaidos', 'Tu', 'Kitas kolega', 'pasijuokei iš kolegos klaidos'],
    ['slapta įrašė pokalbį', 'Žurnalistas', 'Kaimynas'],
    ['pažadėjo ateiti ir neatėjo', 'Tavo draugas', 'Meistras'],
    ['neperskambino po praleisto skambučio', 'Tavo mama', 'Banko darbuotojas'],
    ['įsižeidė dėl juoko ir išėjo', 'Tavo draugas', 'Tavo pusbrolis'],
    ['prašė pinigų antrą kartą, pirmų negrąžinęs', 'Brolis', 'Pažįstamas'],
    ['susinervinęs trinktelėjo durimis', 'Paauglys', 'Tėvas'],
    ['neišjungė telefono garso per spektaklį', 'Senjoras', 'Mokinys'],
    ['be sutikimo paskelbė bendrą nuotrauką', 'Tavo draugė', 'Kolega'],
    ['atsisakė užleisti vietą autobuse', 'Jaunas sportininkas', 'Nėščia moteris'],
    ['pasiėmė daugiau nemokamų pavyzdžių, nei reikia', 'Tu', 'Močiutė', 'pasiėmei daugiau nemokamų pavyzdžių, nei reikia'],
    ['nutylėjo, kad matė kolegą anksti išeinant', 'Tu', 'Kitas kolega', 'nutylėjai, kad matei kolegą anksti išeinant'],
    ['vėlai vakare gręžė sieną', 'Naujas kaimynas', 'Kaimynas, gyvenantis čia dešimt metų'],
    ['paskolintą automobilį grąžino be kuro', 'Tavo draugas', 'Tavo sesuo'],
    ['pasisakė prieš sprendimą, kurį pats siūlė', 'Komandos narys', 'Vadovas'],
    ['praėjo pro šalį ir nepasisveikino', 'Kaimynas', 'Buvusi mokytoja'],
    ['paskaitė svetimą dienoraštį', 'Mama', 'Jaunesnysis brolis'],
    ['nupirko brangų daiktą iš bendrų pinigų be sutarimo', 'Tu', 'Tavo partneris', 'nupirkai brangų daiktą iš bendrų pinigų be sutarimo'],
    ['paliko šunį lojantį visą dieną', 'Kaimynas pensininkas', 'Jauna šeima'],
    ['įlipo į autobusą be bilieto, nes skubėjo', 'Studentas', 'Verslininkas'],
    ['pažadėjo slaptumą ir vis tiek papasakojo', 'Tavo geriausias draugas', 'Kolega'],
    ['paprašė didesnio atlyginimo tuoj po įmonės nuostolių', 'Naujas darbuotojas', 'Senbuvis'],
    ['praleido treniruotę ir nepranešė komandai', 'Kapitonas', 'Atsarginis žaidėjas'],
    ['pasidalijo netikrinta naujiena', 'Tavo senelis', 'Tavo draugas žurnalistas'],
    ['atsisakė pasiūlymo padėti ir paskui skundėsi', 'Tavo draugė', 'Tavo tėvas'],
    ['garsiai barė vaiką parduotuvėje', 'Pavargusi mama', 'Tėtis'],
    ['paprašė atidėti mokėjimą', 'Kambario draugas', 'Namo savininkas'],
    ['atėjo į šventę tuščiomis', 'Turtingas svečias', 'Studentas'],
    ['pamiršo pakviesti į gimtadienį', 'Tavo draugas', 'Tavo pusseserė'],
    ['šaipėsi iš kitų, kad jie per daug stengiasi', 'Kolega', 'Bendramokslis'],
    ['išvažiavo atostogauti palikęs darbą nebaigtą', 'Vadovas', 'Praktikantas'],
    ['apibraižė svetimą automobilį ir nepaliko raštelio', 'Skubantis kurjeris', 'Tavo dėdė'],
    ['pertraukė pamoką, kad atsilieptų', 'Mokytojas', 'Mokinys'],
    ['pasiėmė svetimą skėtį lietui lyjant', 'Tu', 'Nepažįstamasis', 'pasiėmei svetimą skėtį lietui lyjant'],
    ['paskutinę akimirką atšaukė užsakytą vizitą', 'Klientas', 'Tavo draugė'],
    ['parkavosi neįgaliųjų vietoje „tik minutei“', 'Senas pažįstamas', 'Nepažįstamas vyras'],
    ['paėmė iš bendro šaldytuvo svetimą jogurtą', 'Naujas darbuotojas', 'Ilgametė kolegė'],
    ['nepadėkojo už dovaną', 'Tavo sūnėnas', 'Tavo kolega'],
    ['įkėlė bendrą darbą savo vardu', 'Bendramokslis', 'Geriausias draugas'],
    ['perskaitė žinutę ir apsimetė, kad nematė', 'Tavo draugė', 'Darbo vadovas'],
    ['pasakė tėvams, kad brolis grįžo vėlai', 'Jaunesnė sesuo', 'Kaimynė'],
    ['išmetė šiukšlę ant žemės, nes šiukšliadėžės nebuvo', 'Vaikas', 'Suaugęs žmogus']
  ];
  const SCALE = ['1 – visai nepriimtina', '2', '3', '4', '5 – visai priimtina'];
  async function runSwap(x) {
    const L = x.level, n = [2, 3, 4, 5, 6, 8][L - 1], set = x.draw('poelgis', SW, n);
    const items = x.shuffle(set.map((s, i) => [i, 1])).concat(x.shuffle(set.map((s, i) => [i, 2])));
    if (L <= 2) items.sort((a, b) => a[1] - b[1]);
    const r = set.map(() => []);
    for (let k = 0; k < items.length; k++) {
      const [i, who] = items[k];
      const v = await x.ask(`<b>${set[i][who]}</b> ${set[i][who] === 'Tu' ? set[i][3] : set[i][0]}.<br>Kiek tai priimtina?`, SCALE, { head: `${k + 1} iš ${items.length}`, auto: who });
      r[i][who] = v + 1;
    }
    const diffs = set.map((s, i) => ({ s, a: r[i][1], b: r[i][2] })).filter(d => d.a !== d.b);
    let justified = 0;
    for (let k = 0; k < diffs.length; k++) {
      const d = diffs[k];
      const p = await x.ask(`„…${d.s[0]}“<br><b>${d.s[1]}</b>: ${d.a}, <b>${d.s[2]}</b>: ${d.b}.<br>Kodėl skiriasi?`, ['Yra svarbus skirtumas (pareigos, galia, pasekmės)', 'Greičiausiai tik dėl to, kas tai padarė'], { head: `Skirtumas ${k + 1} iš ${diffs.length}` });
      if (p === 0) justified++;
    }
    const same = n - diffs.length;
    x.done({ label: `Vienodai įvertinta: ${same} iš ${n} porų`, note: diffs.length ? `Skirtumų: ${diffs.length}, iš jų pats laikai pagrįstais ${justified}. Skirtumas nebūtinai klaida – svarbu, ar gali jį paaiškinti.` : 'Visas poras įvertinai vienodai. Ar kurioje nors poroje skirtumas vis dėlto būtų pateisinamas?' });
  }

  /* ---------- 5. Stebėtojo laiptai ---------- */
  const STEPS = ['1. Pastebėti', '2. Suprasti, ar reikia pagalbos', '3. Prisiimti atsakomybę', '4. Žinoti, kaip padėti', '5. Nuspręsti ir veikti'];
  // trys grupės: ūmi bėda (1–2 lygis), patyčios ir priekabiavimas (3–4), neaiškūs ženklai (5–6)
  const SC = [
    [
      { t: 'Stotelėje senyvas žmogus staiga susmunka ant žemės. Aplink stovi keli žmonės ir žiūri.', clue: 'Žmogus guli ir nereaguoja', wait: 'Gal tiesiog ilsisi', help: 'Skambinti 112 ir garsiai paprašyti konkretaus žmogaus padėti', risky: 'Kelti ir vesti jį namo' },
      { t: 'Kieme girdi, kaip mažas vaikas verkia ir šaukia „mama“. Suaugusiųjų šalia nematyti.', clue: 'Vaikas vienas ir sutrikęs', wait: 'Vaikai dažnai verkia', help: 'Ramiai prieiti matomoje vietoje, paklausti, kas nutiko, ir, jei tėvų nėra, skambinti 112', risky: 'Pasiimti vaiką pas save namo' },
      { t: 'Kavinėje žmogus prie gretimo staliuko susiima už gerklės ir negali kalbėti.', clue: 'Jis negali kalbėti ir kvėpuoti', wait: 'Tiesiog užspringo, praeis', help: 'Šaukti pagalbos, skambinti 112 ir leisti padėti mokančiam pirmąją pagalbą', risky: 'Duoti gerti vandens ir nueiti' },
      { t: 'Kieme matai dūmus iš kaimyno lango ir niekas neatsiliepia.', clue: 'Dūmai ir niekas neatsako', wait: 'Gal kepa kotletus', help: 'Skambinti 112 ir įspėti kaimynus', risky: 'Laužtis į butą vienam' },
      { t: 'Prie ežero vaikas plūduriuoja toli nuo kranto ir mojuoja rankomis.', clue: 'Vaikas negali sugrįžti pats', wait: 'Turbūt žaidžia', help: 'Šaukti pagalbos, skambinti 112, numesti plūduriuojantį daiktą', risky: 'Pulti į vandenį, nemokant plaukti' },
      { t: 'Parduotuvėje žmogus staiga kalba neaiškiai, vienas lūpų kampas nusileidęs.', clue: 'Staiga pakitusi kalba ir veido asimetrija', wait: 'Gal išgėręs', help: 'Nedelsiant skambinti 112 ir pasakyti, kada prasidėjo', risky: 'Pasiūlyti nueiti namo pailsėti' },
      { t: 'Gatvėje dviratininkas nukrito ir guli nejudėdamas.', clue: 'Žmogus nejuda po smūgio', wait: 'Pats atsistos', help: 'Apsaugoti vietą, skambinti 112, nejudinti be reikalo', risky: 'Kelti jį ir sodinti' },
      { t: 'Aikštelėje karštą dieną automobilyje užrakintas verkiantis mažas vaikas.', clue: 'Vaikas karštame užrakintame automobilyje', wait: 'Tėvai tuoj grįš', help: 'Nedelsiant skambinti 112 ir ieškoti savininko', risky: 'Palaukti pusvalandį' },
      { t: 'Senelė kaimynė tris dienas neatidaro durų, o paštas krenta iš dėžutės.', clue: 'Neįprasta tyla kelias dienas', wait: 'Gal išvyko', help: 'Pasibelsti, susisiekti su artimaisiais, prireikus skambinti 112', risky: 'Įlipti per balkoną' },
      { t: 'Draugas po vakarėlio guli be sąmonės ir sunkiai kvėpuoja.', clue: 'Nepavyksta pažadinti, kvėpuoja neįprastai', wait: 'Išsimiegos', help: 'Skambinti 112, paguldyti ant šono ir likti šalia', risky: 'Palikti vieną kambaryje' },
      { t: 'Darbe kolega nukrenta ir ima traukuliuoti.', clue: 'Traukuliai ir sąmonės netekimas', wait: 'Praeis savaime, nieko nedaryk', help: 'Skambinti 112, atitraukti aštrius daiktus, saugoti galvą', risky: 'Kišti ką nors į burną' }
    ],
    [
      { t: 'Klasės ar darbo grupės pokalbyje keli žmonės ima tyčiotis iš vieno nario nuotraukos.', clue: 'Vienas žmogus pašiepiamas, o jis tyli', wait: 'Tai tik juokeliai, ne mano reikalas', help: 'Parašyti jam palaikymo žinutę, nepritarti ir pranešti atsakingam žmogui', risky: 'Atsakyti įžeidimais tyčiotojams' },
      { t: 'Autobuse nepažįstamasis atkakliai kalbina keleivę, o ji sukasi į langą ir traukiasi.', clue: 'Ji akivaizdžiai nenori bendrauti', wait: 'Gal jie pažįstami', help: 'Prieiti prie jos, paklausti, ar viskas gerai, arba atsisėsti šalia; pavojui kilus – vairuotojas ir 112', risky: 'Pastumti tą vyrą' },
      { t: 'Mokyklos koridoriuje keli vaikai stumdo mažesnį ir juokiasi.', clue: 'Vienas vaikas stumdomas ir išsigandęs', wait: 'Vaikai tiesiog žaidžia', help: 'Garsiai sustabdyti, pakviesti mokytoją ir pabūti su nuskriaustu', risky: 'Stoti į muštynes' },
      { t: 'Darbe vadovas vėl viešai pašiepia vieno darbuotojo akcentą.', clue: 'Pašaipos kartojasi ir žmogus susigūžia', wait: 'Jis juk juokauja', help: 'Po susirinkimo palaikyti kolegą ir kalbėti su atsakingu asmeniu', risky: 'Viešai įžeisti vadovą' },
      { t: 'Eilėje vyras šaukia ant kasininkės ir grasina.', clue: 'Grasinimai ir kasininkės baimė', wait: 'Klientas visada teisus', help: 'Pakviesti apsaugą ar vadovą, o kilus pavojui skambinti 112', risky: 'Grasinti vyrui atgal' },
      { t: 'Koncerte mergina bando atsitraukti, o nepažįstamasis vis liečia jai petį.', clue: 'Ji traukiasi, jis nesustoja', wait: 'Gal jiems taip įprasta', help: 'Paklausti jos, ar viskas gerai, pakviesti apsaugą', risky: 'Smogti vyrui' },
      { t: 'Žaidimo pokalbyje keli dalyviai ragina naują žaidėją atsiųsti savo nuotrauką ir adresą.', clue: 'Spaudimas atskleisti asmeninius duomenis', wait: 'Tai internetas, taip būna', help: 'Įspėti, pranešti moderatoriui ir suaugusiajam', risky: 'Išsiųsti savo duomenis, kad nekiltų įtampa' },
      { t: 'Stotelėje grupelė tyčiojasi iš vyresnio žmogaus kalbos.', clue: 'Keli prieš vieną ir žmogus sutrikęs', wait: 'Ne mano autobusas', help: 'Atsistoti šalia jo ir ramiai kalbinti; kilus pavojui 112', risky: 'Filmuoti ir juoktis' },
      { t: 'Bendrakursiai sumano paskelbti miegančio draugo nuotrauką su pašaipiu užrašu.', clue: 'Ruošiamasi iš jo viešai pasijuokti be sutikimo', wait: 'Rytoj visi pamirš', help: 'Paprašyti to nedaryti ir padėti draugui', risky: 'Paskelbti savo versiją' },
      { t: 'Kavinėje žmogus slapčia kažką įmeta į nepažįstamo gėrimą.', clue: 'Matai, kad kažkas įdėta į gėrimą', wait: 'Gal man pasirodė', help: 'Perspėti žmogų negerti, pakviesti darbuotojus, skambinti 112', risky: 'Pačiam ragauti gėrimą' },
      { t: 'Kaimynas kieme piktai rėkia ant paauglio, o tas verkia.', clue: 'Paauglys išsigandęs ir verkia', wait: 'Auklėjimas – tėvų reikalas', help: 'Ramiai paklausti, ar viskas gerai; jei smurtas – 112', risky: 'Grasinti kaimynui' }
    ],
    [
      { t: 'Kolega pastaruoju metu atsiriboja, o šiandien pasakė: „Nebematau prasmės.“', clue: 'Žodžiai apie beprasmybę ir pasikeitęs elgesys', wait: 'Kiekvienas kartais taip pasako', help: 'Pasikalbėti vienu du, tiesiai paklausti, ar jis galvoja apie savęs žalojimą, ir padėti rasti pagalbą (112, emocinės paramos linijos)', risky: 'Pažadėti niekam nesakyti, kad ir kas būtų' },
      { t: 'Kaimynų bute vėl garsus riksmas, dūžiai ir vaiko verksmas. Kiti kaimynai sako: „Jiems taip visada.“', clue: 'Dūžiai ir vaiko verksmas kartojasi', wait: 'Šeimos reikalai – jų reikalai', help: 'Skambinti 112 ir pasakyti, ką girdi', risky: 'Vienam eiti daužyti durų ir aiškintis' },
      { t: 'Draugė pasakoja, kad partneris tikrina jos telefoną ir draudžia matytis su draugėmis.', clue: 'Kontrolė ir izoliacija', wait: 'Tai iš meilės', help: 'Išklausyti be smerkimo ir pasakyti apie pagalbą moterims 0 800 66366; pavojui – 112', risky: 'Liepti tuoj pat mesti partnerį' },
      { t: 'Bendradarbis ima vėluoti, dvelkia alkoholiu ir pats sako, kad „viską valdo“.', clue: 'Pasikeitęs elgesys ir kvapas', wait: 'Suaugęs, pats žino', help: 'Pasikalbėti vienu du apie matytus faktus ir pasiūlyti pagalbą', risky: 'Papasakoti visiems kolegoms' },
      { t: 'Vaikas staiga nebenori lankyti būrelio ir verkia paminėjus vadovą.', clue: 'Staigus baimės pokytis', wait: 'Vaikams pabosta', help: 'Ramiai išklausyti, patikėti ir kreiptis į specialistus; skubiu atveju 112 ar 116 111', risky: 'Tardyti vaiką ir barti' },
      { t: 'Kaimynė dažnai turi mėlynių ir sako, kad „vėl užsigavo“.', clue: 'Pasikartojančios mėlynės ir atsargūs paaiškinimai', wait: 'Ne mano reikalas', help: 'Vienu du švelniai paklausti, pasakyti apie pagalbos liniją 0 800 66366; pavojui – 112', risky: 'Vienai eiti aiškintis su jos partneriu' },
      { t: 'Jaunuolis socialiniame tinkle rašo atsisveikinimo pobūdžio žinutę.', clue: 'Atsisveikinimo žodžiai', wait: 'Dėmesio prašo', help: 'Parašyti jam tiesiai, pranešti artimiesiems ir skambinti 112', risky: 'Ignoruoti, kad nepaskatintum' },
      { t: 'Senjoras sako, kad naujas „pažįstamas“ prašo jo banko duomenų.', clue: 'Spaudimas atiduoti pinigus ar duomenis', wait: 'Jis turi teisę rinktis', help: 'Sustabdyti mokėjimą, kalbėti su artimaisiais, pranešti bankui ir policijai (112)', risky: 'Juoktis, kad patiklus' },
      { t: 'Klasiokas pradėjo ateiti be priešpiečių ir tais pačiais purvinais drabužiais.', clue: 'Nuolatinis alkis ir apleistumas', wait: 'Turbūt toks stilius', help: 'Pasakyti mokytojui ar socialiniam pedagogui', risky: 'Viešai paklausti, kodėl smirda' },
      { t: 'Draugas sako, kad nebemiega, nejaučia džiaugsmo ir viskas „be prasmės“.', clue: 'Ilgai trunkantys sunkumai ir beprasmybės jausmas', wait: 'Visi pavargę', help: 'Tiesiai paklausti, ar galvoja apie savižudybę, padėti kreiptis (116 123, 112)', risky: 'Sakyti „nesinervink, bus gerai“ ir pakeisti temą' },
      { t: 'Paauglys namo grįžta su brangiu telefonu ir sako, kad jį „padovanojo naujas draugas internete“.', clue: 'Dovanos iš nepažįstamo interneto „draugo“', wait: 'Pasisekė', help: 'Ramiai išsiaiškinti, kalbėtis, kreiptis į specialistus ar policiją (112)', risky: 'Atimti telefoną ir rėkti' }
    ]
  ];
  const PRESSURE = ['Šalia stovintis žmogus sako: „Nesikišk.“', 'Kiti apsimeta, kad nieko nemato.', 'Skubi ir nenori vėluoti.', 'Kažkas juokiasi: „Ko čia panikuoji?“', 'Nesi tikras, ar teisingai supratai.', 'Draugas tempia tave už rankovės eiti toliau.'];
  const NOISE = ['Koks šiandien oras', 'Kiek dabar valandų', 'Kokios spalvos žmogaus striukė', 'Ar toli iki namų', 'Kiek žmonių turi telefonus', 'Ar šiandien darbo diena', 'Kas parašyta ant reklamos', 'Ar kas nors turi skėtį'];
  async function runBystander(x) {
    const L = x.level, s = x.draw('grupe' + Math.ceil(L / 2), SC[Math.ceil(L / 2) - 1], 1)[0], push = L % 2 ? '' : ' ' + x.sample(PRESSURE, 1)[0]; let score = 0;
    const who = ['Kas nors kitas tikriausiai jau pasirūpino', 'Aš galiu būti tas, kuris pradės', 'Čia reikia specialisto, tad manęs nereikia'];
    const q = async (i, text, opts, good, why) => {
      const o = x.shuffle(opts);
      const p = await x.ask(`<span class="note">${s.t}${push}</span><br><b>${text}</b>`, o, { correct: o.indexOf(good), head: STEPS[i], why });
      if (p === o.indexOf(good)) score++;
    };
    await q(0, 'Į ką čia verta atkreipti dėmesį?', [s.clue, ...x.sample(NOISE, 2)], s.clue, 'Pirmas žingsnis – nepraeiti pro šalį nepastebėjus.');
    await q(1, 'Kaip tai aiškinsi?', ['Gali būti, kad reikia pagalbos – pasitikrinsiu', s.wait], 'Gali būti, kad reikia pagalbos – pasitikrinsiu', 'Kai neaišku, geriau paklausti nei praleisti bėdą.');
    await q(2, 'Kieno tai reikalas?', who, who[1], 'Kai stebėtojų daug, kiekvienas linkęs laukti kito.');
    await q(3, 'Koks saugus veiksmas?', [s.help, s.risky, 'Nufilmuoti ir įkelti į internetą'], s.help, 'Pirmiausia – savo ir kitų saugumas. Pagalba gali būti ir netiesioginė.');
    const mine = await write(x, STEPS[4], 'Kokius tikslius žodžius pasakytum pirmiausia?', { min: 3 });
    x.done({ score, total: 4, label: `Tinkamų pasirinkimų: ${score} iš 4`, note: 'Tavo pirmi žodžiai: „' + x.esc(mine) + '“. Jei gresia pavojus gyvybei – 112.' });
  }

  /* ---------- 6. Atstumas: aš ir draugas ---------- */
  const SIT = [
    'Artimas žmogus pamiršo tavo gimtadienį.', 'Kolega susirinkime pristatė bendrą darbą kaip savo.', 'Draugas trečią kartą atšaukė susitikimą paskutinę minutę.',
    'Kambario draugas vėl paliko neplautus indus, nors buvo sutarta.', 'Brolis pasiskolino daiktą ir grąžino sugadintą.', 'Šeimoje nesutariate, kur praleisti šventes.',
    'Draugas paskolino tavo daiktą kitam, tavęs neatsiklausęs.',
    'Kolega nuolat pertraukia tave susirinkimuose.',
    'Partneris pamiršo, ką žadėjo padaryti namie.',
    'Kaimynas vėlai vakare triukšmauja trečią savaitę iš eilės.',
    'Tėvai komentuoja, kaip auklėji vaikus.',
    'Bendrakursis neatlieka savo dalies grupiniame darbe.',
    'Draugė dažnai vėluoja ir neįspėja.',
    'Vadovas paprašė dirbti savaitgalį paskutinę minutę.',
    'Artimas žmogus pasakė pastabą apie tavo išvaizdą.',
    'Sesuo pasiskolino pinigų ir vis apie tai neužsimena, o tu lauki.',
    'Vaikas nenori ruošti namų darbų, ir vakaras virsta ginču.',
    'Pažįstamas paskelbė tavo nuotrauką be leidimo.',
    'Šeimoje vienas neša didžiąją namų ruošos dalį.',
    'Draugas nutolo ir retai atsako į žinutes.',
    'Kolega paėmė tavo darbo įrankį ir nepadėjo atgal.',
    'Susiginčijote, kaip leisti bendrus pinigus.',
    'Dovana, kurią ruošei, liko neįvertinta.',
    'Treneris ar mokytojas tave viešai sukritikavo.',
    'Draugas vėl kalba tik apie save.',
    'Kambario draugas naudojasi tavo maistu.',
    'Giminaitis neatvyko į svarbią šventę.',
    'Kolega nepatvirtino tavo pasiūlymo ir nepaaiškino kodėl.',
    'Artimasis skaitė tavo žinutes.',
    'Susitarėte dalytis vairavimu, bet vairuoji vis tu.'
  ];
  const MARKS = ['Pripažįsta, ko nežino', 'Mato kito žmogaus požiūrį', 'Ieško kompromiso', 'Numato, kad padėtis gali keistis'];
  function tick(x, title, text) {
    return new Promise(res => {
      x.clear(); x.p(title, 'sr-head'); x.p('„' + x.esc(text) + '“', 'sr-fb'); x.p('Ką šis tekstas daro?', 'sr-q');
      const boxes = MARKS.map(m => { const b = x.el('input', { type: 'checkbox' }); x.add(x.el('label', { class: 'mq-check' }, b, x.el('span', null, m))); return b; });
      const ok = x.btn('Toliau', () => res(boxes.map(b => b.checked))); x.row(ok); x.auto(() => ok);
    });
  }
  async function runDistance(x) {
    const L = x.level; let sit = L < 3 ? x.draw('situacija', SIT, 1)[0] : '';
    if (L >= 3) sit = await write(x, 'Tavo situacija', 'Aprašyk nedidelį savo nesutarimą (be vardų, jei nenori).', { min: 4, help: 'Tekstas niekur nesiunčiamas ir neišsaugomas.' });
    const head = 'Situacija: ' + x.esc(sit);
    const first = await write(x, '1 žingsnis: savo akimis', `${head}<br>Ką apie tai galvoji ir ką darysi? Rašyk „aš…“.`, { min: 8 });
    const a = await tick(x, 'Įvertink 1 tekstą', first);
    const frame = L <= 2 ? 'Įsivaizduok, kad taip nutiko tavo draugui. Ką jam patartum? Rašyk „tu…“.' : L <= 4 ? 'Aprašyk save trečiuoju asmeniu (savo vardu): „Rasa jaučia…, Rasai vertėtų…“' : L === 5 ? 'Kaip šį nesutarimą apibūdintų antroji pusė? Rašyk jos vardu.' : 'Žiūrėk po metų, trečiuoju asmeniu: kas tada atrodys svarbu?';
    const second = await write(x, '2 žingsnis: iš toliau', `${head}<br>${frame}`, { min: 8 });
    const b = await tick(x, 'Įvertink 2 tekstą', second);
    const n1 = a.filter(Boolean).length, n2 = b.filter(Boolean).length;
    const added = MARKS.filter((m, i) => b[i] && !a[i]);
    x.done({ label: `Požymių: iš savęs ${n1}, iš toliau ${n2} (iš 4)`, note: added.length ? 'Iš atstumo atsirado: ' + added.join(', ').toLowerCase() + '.' : 'Šį kartą atstumas naujų požymių nepridėjo – taip irgi būna.' });
  }

  window.SR.page({
    id: 'mq',
    intro: 'Šeši būdai apgalvoti, kas teisinga: svarstymai, priešingi argumentai, sąžiningos dalybos, nuoseklumas, pagalba šalia ir žvilgsnis iš atstumo.',
    honest: '<b>Sąžiningai.</b> „MQ“ (moralės koeficientas) <b>nėra toks pripažintas matas kaip IQ</b> – čia tai tik srities pavadinimas. Puslapis nevertina, ar esi geras žmogus, ir nesako, kokios turi būti tavo vertybės. Dilemose <b>nėra teisingo atsakymo</b>; politinių pozicijų čia nesiūloma.',
    howto: '<h2>Kaip naudotis</h2><ol><li>Pirma atsakyk sąžiningai, ne „kaip reikėtų“.</li><li>Aptark tą pačią dilemą su žmogumi, kuris mano kitaip.</li><li>Vieną įžvalgą išbandyk tikrame sprendime.</li></ol>',
    methods: [
      {
        id: 'dilemos', title: 'Dilemos su svarstyklėmis', sub: 'Įvertinti, kas kiek sveria, ir tik tada spręsti.', evidence: 'l',
        evidenceWhy: 'Moralinio samprotavimo ugdymo programos tirtos, bet trumpo pratimo naršyklėje poveikis netirtas.',
        what: '<p>Dilema – situacija, kai rimti reikalavimai susikerta ir abiejų įvykdyti neįmanoma. Pratime kiekvienam svarstymui duodi svorį, priimi sprendimą ir patikrini, ar jis atitinka tavo pačio svorius.</p>',
        steps: ['Išsiaiškink faktus: kas, kam, kas nutiks.', 'Išvardyk, kam tai svarbu.', 'Įvertink kiekvieną svarstymą.', 'Priimk sprendimą ir įvardyk stipriausią argumentą prieš jį.', 'Paklausk: koks naujas faktas pakeistų sprendimą?'],
        plan: ['1 lygis.', '1 lygis.', '2 lygis.', 'Aptark vieną dilemą su artimu žmogumi.', '3 lygis.', '3 lygis.', 'Prisimink savo tikrą dilemą ir surašyk svarstymus.', '4 lygis.', '4 lygis.', '5 lygis.', '5 lygis.', '6 lygis.', 'Paprašyk kito žmogaus įvertinti tą pačią dilemą.', '1 lygis iš naujo: ar svoriai pasikeitė?'],
        measure: '<p>Ne „teisingumas“, o ar gali paaiškinti sprendimą ir įvardyti, kas kalba prieš jį.</p>',
        mistakes: ['Pirma nusprendi, o svorius priderini.', 'Ignoruoji žmogų, kurio nėra kambaryje.', 'Ieškai triuko, kaip dilemos išvengti, ir nesvarstai pačio konflikto.'],
        limits: '<p>Išgalvotos dilemos paprastesnės už tikrą gyvenimą; svorių suma nėra sprendimo taisyklė.</p>',
        sources: [
          { ref: 'Stanford Encyclopedia of Philosophy', url: SEP('moral-dilemmas'), title: 'Moral Dilemmas', says: 'Dilema apibūdinama kaip moralinių reikalavimų konfliktas: veikėjas turi padaryti du dalykus, gali kiekvieną, bet ne abu. Filosofai nesutaria, ar tikrų dilemų esama.', read: 'straipsnio įžanga' },
          { ref: 'Schlaefli ir kt. (1985), ERIC EJ324691', url: ER('EJ324691'), title: 'Does Moral Education Improve Moral Judgment? A Meta-Analysis of Intervention Studies Using the Defining Issues Test', says: '55 ugdymo programų tyrimų metaanalizė. Santraukoje poveikio dydis nenurodytas, todėl čia jo ir nerašome.', read: 'santrauka (ERIC)' },
          { ref: 'King, Mayhew (2002), ERIC EJ678359', url: ER('EJ678359'), title: 'Moral Judgement Development in Higher Education: Insights from the Defining Issues Test', says: '172 tyrimų apžvalga: studijų metais moralinio sprendimo rodikliai pastebimai auga (tai studijų metų pokytis, ne pratimų poveikis).', read: 'santrauka (ERIC)' }
        ],
        ex: { goal: 'Pasverk svarstymus ir nuspręsk.', levels: ['3 svarstymai.', '4 svarstymai.', '5 svarstymai.', '6 ir naujas faktas.', '2 dilemos su naujais faktais.', 'pridedi savo svarstymą.'], run: runDilemma }
      },
      {
        id: 'priesinga', title: 'Stipriausias priešingas argumentas', sub: 'Sąžiningai apginti tai, su kuo nesutinki.', evidence: 'l',
        evidenceWhy: 'Dviejuose eksperimentuose raginimas apsvarstyti priešingą galimybę sumažino šališką vertinimą, tačiau kitame tyrime panašus paraginimas filosofams nepadėjo. Priešingos pusės argumento kūrimo šie šaltiniai netyrė.',
        what: '<p>Savo nuomonę lengva ginti, o priešingą – lengva iškraipyti. Pratime kuri tokį priešingą argumentą, kurį kitaip manantis pripažintų savu.</p>',
        steps: ['Užrašyk teiginį ir savo poziciją.', 'Paklausk: kodėl protingas, geras žmogus manytų kitaip?', 'Parašyk jo argumentą be pašaipos.', 'Patikrink: ar jis sutiktų su tavo aprašymu?', 'Įvardyk, kas pakeistų tavo nuomonę.'],
        plan: ['1 lygis.', '2 lygis.', '2 lygis.', 'Pokalbyje pakartok kito mintį prieš atsakydamas.', '3 lygis.', '3 lygis.', 'Poilsis.', '4 lygis.', '4 lygis.', '5 lygis.', 'Perskaityk tekstą, su kuriuo nesutinki, ir užrašyk geriausią jo mintį.', '5 lygis.', '6 lygis.', 'Peržiūrėk, ar kurioje temoje pasikeitė tikrumas.'],
        measure: '<p>Patikros punktų dalis, o gyvenime – ar pašnekovas patvirtina „taip, būtent tai turiu omeny“.</p>',
        mistakes: ['Kuri šiaudinę kaliausę.', 'Priskiri kitam blogus ketinimus.', 'Manai, kad supratimas reiškia sutikimą.'],
        limits: '<p>Ne visos pozicijos vertos vienodo svorio; faktų klausimus tikrink šaltiniuose, o ne vien argumentais.</p>',
        sources: [
          { ref: 'Lord, Lepper, Preston (1984), Journal of Personality and Social Psychology', url: PM(6527215), title: 'Considering the opposite: a corrective strategy for social judgment', says: 'Du eksperimentai: raginimas apsvarstyti priešingą galimybę sumažino šališkumą labiau nei prašymas būti kuo teisingesniam.' },
          { ref: 'Schwitzgebel, Cushman (2015), Cognition', url: PM(25981733), title: "Philosophers' biased judgments persist despite training, expertise and reflection", says: 'Ribų pavyzdys: net filosofų sprendimus veikė pateikimo forma ir eilė, o paraginimas apsvarstyti kitus atvejo variantus šio poveikio nesumažino.' }
        ],
        ex: { goal: 'Rask ar parašyk stipriausią priešingą argumentą.', levels: ['atpažink iš 3.', 'parašyk 2 teiginiams.', 'dar 2 teiginiai.', 'du skirtingi argumentai.', '+ kas pakeistų nuomonę.', '+ kito žmogaus požiūris ir tikrumas.'], run: runCounter }
      },
      {
        id: 'sydas', title: 'Nežinojimo šydas', sub: 'Dalyti taip, lyg nežinotum, kas būsi.', evidence: 'l',
        evidenceWhy: 'Vienas straipsnis su keliais eksperimentais rodo, kad toks mąstymas keičia sprendimus tam tikrose dilemose; sąžiningos dalybos netirtos, o ar tai „geriau“, priklauso nuo vertybių.',
        what: '<p>Filosofas Johnas Rawlsas siūlė rinktis taisykles „už nežinojimo šydo“ – nežinant savo padėties. Pratime paskirstai išteklius, o tada burtai parodo, kas esi.</p>',
        steps: ['Išvardyk visus, kuriuos sprendimas palies.', 'Įsivaizduok, kad gali atsidurti bet kurio vietoje.', 'Paskirstyk.', 'Patikrink blogiausią padėtį.', 'Sužinojęs savo vietą, sąžiningai pastebėk, ar norisi keisti.'],
        plan: ['1 lygis.', '2 lygis.', '3 lygis.', 'Pritaikyk namų ruošos dalyboms.', '3 lygis.', '4 lygis.', 'Poilsis.', '4 lygis.', 'Pasiūlyk šydo taisyklę šeimai ar komandai.', '5 lygis.', '5 lygis.', '6 lygis.', 'Išklausyk tą, kam teko sunkiausia dalis.', 'Peržiūrėk savo principą.'],
        measure: '<p>Ar po burtų dalybų nebenorėjai keisti ir ar gali pagrįsti blogiausią padėtį.</p>',
        mistakes: ['Tyliai manai, kad būsi patogiausioje vietoje.', 'Dalini po lygiai, nors poreikiai skiriasi.', 'Neklausi pačių žmonių.'],
        limits: '<p>Šydas – minties įrankis, ne derybų pakaitalas. Huang ir kt. rado, kad jis kreipia į „didesnio bendro gėrio“ sprendimus – su tuo galima ir nesutikti.</p>',
        sources: [
          { ref: 'Stanford Encyclopedia of Philosophy', url: SEP('original-position'), title: 'Original Position', says: 'Rawlso „pradinės padėties“ aprašymas: šalys nežino savo asmeninių savybių ir socialinių aplinkybių, kad sprendimas būtų nešališkas.', read: 'straipsnio įžanga' },
          { ref: 'Huang, Greene, Bazerman (2019), PNAS', url: PM(31719198), title: 'Veil-of-ignorance reasoning favors the greater good', says: '7 eksperimentai (6261 dalyvis): pirma pamąstę „už šydo“ žmonės dažniau rinkdavosi sprendimus, naudingus didesniam žmonių skaičiui.' }
        ],
        ex: { goal: 'Paskirstyk, sužinok, kas esi, ir nuspręsk, ar keisti.', levels: ['2 dalyviai.', '3 dalyviai.', '4 dalyviai.', '4 su jų aplinkybėmis.', '2 situacijos.', '+ suformuluok principą.'], run: runVeil }
      },
      {
        id: 'nuoseklumas', title: 'Nuoseklumo patikra', sub: 'Ar vertini poelgį, ar žmogų?', evidence: 'l',
        evidenceWhy: 'Gerai žinoma, kad sprendimus veikia pašaliniai dalykai; ar tokia patikra juos ilgam sumažina – neįrodyta.',
        what: '<p>Tas pats poelgis dažnai atrodo atleistinas, kai jį padarė savas, ir smerktinas, kai svetimas. Pratime vertini atvejus, o paskui pamatai poras su sukeistais veikėjais.</p>',
        steps: ['Įvertink poelgį.', 'Mintyse sukeisk veikėją: draugas ↔ nepažįstamas, aš ↔ kitas.', 'Jei įvertis keičiasi, įvardyk kodėl.', 'Spręsk, ar tas „kodėl“ būtų priimtinas ir atvirkščiai.', 'Pataisyk principą arba sprendimą.'],
        plan: ['1 lygis.', '2 lygis.', '3 lygis.', 'Pyktelėjęs paklausk: „O jei tai būtų mano draugas?“', '3 lygis.', '4 lygis.', 'Poilsis.', '4 lygis.', '„O jei tai būčiau aš?“ – vienam atvejui.', '5 lygis.', '5 lygis.', '6 lygis.', 'Užrašyk vieną savo principą.', 'Patikrink jį trimis atvejais.'],
        measure: '<p>Porų, įvertintų vienodai, skaičius ir kiek skirtumų gali pagrįsti.</p>',
        mistakes: ['Prisimeni ankstesnį atsakymą ir tik pakartoji.', 'Manai, kad bet koks skirtumas – veidmainystė.', 'Skirtumą pateisini tik paklaustas, bet kokiu pretekstu.'],
        limits: '<p>Nuoseklus gali būti ir blogas principas. Tai tik viena patikra.</p>',
        sources: [
          { ref: 'Schwitzgebel, Cushman (2015), Cognition', url: PM(25981733), title: "Philosophers' biased judgments persist despite training, expertise and reflection", says: 'Net profesionalių filosofų moralinius sprendimus veikė atvejų pateikimo eilė ir forma.' },
          { ref: 'Stanford Encyclopedia of Philosophy', url: SEP('reflective-equilibrium'), title: 'Reflective Equilibrium', says: 'Reflektyvios pusiausvyros metodas: principai ir sprendimai apie konkrečius atvejus derinami tarpusavyje, taisant tai vienus, tai kitus.', read: 'straipsnio įžanga' }
        ],
        ex: { goal: 'Įvertink poelgius, paskui peržiūrėk skirtumus.', levels: ['2 poros.', '3 poros.', '4 poros sumaišytos.', '5 poros.', '6 poros.', '8 poros.'], run: runSwap }
      },
      {
        id: 'stebetojas', title: 'Stebėtojo laiptai', sub: 'Nuo „pamačiau“ iki saugaus veiksmo.', evidence: 'v',
        evidenceWhy: 'Stebėtojo efektas gerai ištirtas; universitetų programos, mokančios įsikišti seksualinio smurto atvejais, didino tokį elgesį.',
        what: '<p>Kai aplinkui daug žmonių, kiekvienas gali manyti, kad padės kitas. Pratime žingsnis po žingsnio pereini penkis sprendimus. Penkių žingsnių modelio pirminio šaltinio netikrinau („nepatikrinta“).</p>',
        steps: ['Pastebėk.', 'Įvertink, ar gali reikėti pagalbos.', 'Nuspręsk, kad veiksmas – ir tavo reikalas.', 'Parink saugų būdą: veikti tiesiogiai, pasitelkti kitus, nukreipti dėmesį, skambinti 112.', 'Veik ir vėliau pasiteirauk.'],
        plan: ['1 lygis.', '2 lygis.', 'Įsirašyk ir įsimink: 112.', '3 lygis.', '4 lygis.', 'Pastebėk vieną progą padėti smulkmenoje.', 'Poilsis.', '5 lygis.', 'Paklausk kolegos „kaip laikaisi?“ ir išklausyk.', '6 lygis.', 'Išmok pirmosios pagalbos pagrindus kursuose.', 'Pakartok 1–3 lygius.', 'Aptark su šeima, ką darytumėte.', 'Užrašyk savo pirmus žodžius trims situacijoms.'],
        measure: '<p>Teisingi žingsniai pratime ir – svarbiau – ar gyvenime paklausei, kai suabejojai.</p>',
        mistakes: ['Lauki, kol kas nors kitas.', 'Puoli vienas į pavojų.', 'Filmuoji vietoj pagalbos.'],
        limits: '<p>Tai ne pirmosios pagalbos ar savigynos kursai. Pavojingose situacijose skambink 112.</p><p><b>Jei kas nors kalba apie savižudybę ar savęs žalojimą</b>, iškart kreipkis pagalbos: <a class="sr-link" href="tel:112">skambink 112</a>, <a class="sr-link" href="tel:116123">Vilties linija 116 123</a> (suaugusiesiems), <a class="sr-link" href="tel:080028888">Jaunimo linija 0 800 28888</a>.</p>',
        sources: [
          { ref: 'Fischer ir kt. (2011), Psychological Bulletin', url: PM(21534650), title: 'The bystander-effect: a meta-analytic review', says: 'Metaanalizė (per 7700 dalyvių): kitų buvimas mažina pagalbos tikimybę (g = −0,35); pavojingose situacijose šis poveikis silpnesnis.' },
          { ref: 'Jouriles ir kt. (2018), Journal of American College Health', url: PM(29405865), title: 'Bystander programs addressing sexual violence on college campuses', says: '24 tyrimai: programų dalyviai dažniau įsikišdavo; poveikis silpo, bet išliko bent tris mėnesius.' }
        ],
        ex: { goal: 'Pereik penkis laiptelius.', levels: ['ūmi bėda.', 'ūmi bėda ir aplinkinių spaudimas.', 'patyčios ar priekabiavimas.', 'patyčios ar priekabiavimas su spaudimu.', 'neaiškūs ženklai.', 'neaiškūs ženklai su spaudimu.'], run: runBystander }
      },
      {
        id: 'atstumas', title: 'Žvilgsnis iš atstumo', sub: 'Savo ginčą apsvarstyti lyg svetimą.', evidence: 'v',
        evidenceWhy: 'Keli eksperimentai ir ilgalaikiai tyrimai rodo išmintingesnį samprotavimą; daugiausia – tos pačios tyrėjų grupės darbai.',
        what: '<p>Draugui patarti lengviau nei sau. Atsitraukimas (trečiasis asmuo, draugo vieta) padeda pastebėti, ko nežinai, ir matyti kitą pusę.</p>',
        steps: ['Aprašyk situaciją iš savęs.', 'Perrašyk iš atstumo.', 'Ieškok 4 požymių: nežinojimas, kita pusė, kompromisas, pokytis.', 'Palygink tekstus.', 'Nuspręsk, ką darysi.'],
        plan: ['1 lygis.', '2 lygis.', '3 lygis.', 'Dienoraštis: dienos įvykis trečiuoju asmeniu.', 'Dienoraštis.', '4 lygis.', 'Dienoraštis.', '4 lygis.', 'Dienoraštis.', '5 lygis.', 'Dienoraštis.', '6 lygis.', 'Dienoraštis.', 'Perskaityk įrašus: kurie požymiai atsiranda dažniau?'],
        measure: '<p>Požymių skaičius tekstuose per kelis bandymus.</p>',
        mistakes: ['Atstumas virsta šaltumu ar savęs smerkimu.', 'Žymi požymius, kurių tekste nėra.', 'Naudoji tik tam, kad įrodytum savo teisumą.'],
        limits: '<p>Smurto, priekabiavimo ar pavojaus atveju neieškok kompromiso – ieškok pagalbos (112).</p>',
        sources: [
          { ref: 'Grossmann, Kross (2014), Psychological Science', url: PM(24916084), title: "Exploring Solomon's paradox", says: '3 eksperimentai (693 dalyviai): apie kitų problemas samprotauta išmintingiau nei apie savas, o atsitraukimas šį skirtumą panaikino.' },
          { ref: 'Grossmann ir kt. (2021), Psychological Science', url: PM(33539229), title: 'Training for Wisdom: The Distanced-Self-Reflection Diary Method', says: '2 iš anksto registruoti tyrimai (555 dalyviai): dienoraštis trečiuoju asmeniu padidino išmintingo samprotavimo rodiklius.' }
        ],
        ex: { goal: 'Parašyk iš savęs ir iš atstumo, tada palygink.', levels: ['paruošta situacija, patarimas draugui.', 'kita situacija.', 'tavo situacija, trečiuoju asmeniu.', 'dar viena tavo.', 'antrosios pusės vardu.', 'žvilgsnis po metų.'], run: runDistance }
      }
    ]
  });
})();
