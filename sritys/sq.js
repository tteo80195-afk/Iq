// SQ puslapis: socialiniai įgūdžiai. Šeši skirtingos mechanikos pratimai.
(function () {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';

  /* ---------- 1. Aktyvus klausymasis: šakotas pokalbis ---------- */
  // kiekvienas žingsnis: [ką sako draugas, geras atsakymas, patarimas/savo istorija, nuvertinimas]
  const TALKS = [
    { who: 'Rūta', turns: [
      ['Šiandien darbe vėl viską perkėlė man. Jau nebežinau…', 'Panašu, kad krūvis tiesiog neįmanomas. Kas šiandien buvo sunkiausia?', 'Tiesiog pasakyk vadovui „ne“.', 'Visiems dabar daug darbo.'],
      ['Sunkiausia, kad niekas nė nepaklausė, ar spėsiu.', 'Tau skaudu, kad nebuvo paklausta, lyg tavo laikas nesvarbus?', 'Man irgi taip buvo, klausyk, kaip aš išsisukau…', 'Na, čia smulkmena.'],
      ['Taip… ir vakare neturiu jėgų net su vaikais pabūti.', 'Ir tai turbūt skaudžiausia – kad nelieka jėgų tiems, kas tau brangiausi.', 'Reikėtų anksčiau eiti miegoti.', 'Vaikai supras, neimk į galvą.'],
      ['Nežinau, ką daryti.', 'Ar norėtum kartu pagalvoti, ar dabar svarbiau tiesiog išsikalbėti?', 'Išeik iš darbo, ir viskas.', 'Kaip nors susitvarkys.'] ] },
    { who: 'Tomas', turns: [
      ['Neišlaikiau vairavimo egzamino. Trečią kartą.', 'Trečias kartas – suprantu, kaip apmaudu. Kas nutiko šįkart?', 'Daugiau praktikuokis, ir išlaikysi.', 'Nieko tokio, daug kas neišlaiko.'],
      ['Aikštelėje viskas gerai, o mieste pasimetu.', 'Vadinasi, sunkiausia tampa, kai aplink daug visko vienu metu?', 'Paimk kitą instruktorių.', 'Aš išlaikiau iš pirmo karto.'],
      ['Turbūt aš tiesiog ne vairuotojas.', 'Po trijų bandymų taip atrodyti gali. Ką tau reiškia gauti teises?', 'Nesąmonė, nekalbėk taip.', 'Na, ne visi turi vairuoti.'],
      ['Norėčiau pats nuvežti mamą pas gydytojus.', 'Tai labai svarbi priežastis. Kas padėtų prieš kitą kartą?', 'Geriau iškviesk mamai taksi.', 'Gerai, gerai. Klausyk, ar matei vakar rungtynes?'] ] },
    { who: 'Kaimynė Ona', turns: [
      ['Anūkai žadėjo atvažiuoti, bet vėl atšaukė.', 'Jūs tikriausiai labai laukėte. Ką buvote suplanavusi?', 'Paskambinkite ir pasakykite, kad taip negalima.', 'Jaunimas visada užsiėmęs.'],
      ['Iškepiau pyragą, lovas paklojau…', 'Tiek pasiruošimo… Turbūt namai dabar atrodo ypač tylūs?', 'Užšaldykite pyragą, nesuges.', 'Na, bus kitas kartas.'],
      ['Taip, tyla didelė. Anksčiau čia būdavo pilna.', 'Pasiilgstate to šurmulio. Kokį laiką prisimenate šilčiausiai?', 'Įsigykite katiną.', 'Visiems senatvėje taip.'],
      ['Vasaras, kai jie būdavo maži ir bėgiodavo sode.', 'Kokios gražios vasaros. Gal norėtumėte jiems parašyti, kad prisimenate?', 'Dabar jie jau dideli, nieko nepadarysi.', 'Oi, man jau reikia bėgti.'] ] },
    { who: 'Kolega Marius', turns: [
      ['Susirinkime mane nutraukė, kai tik pradėjau.', 'Matau, kad tai įstrigo. Ką norėjai pasakyti?', 'Kitą kartą kalbėk garsiau.', 'Aš nieko nepastebėjau.'],
      ['Turėjau sprendimą, o dabar jis bus pristatytas kaip kito.', 'Tau svarbu, kad tavo indėlis būtų matomas. Ar teisingai suprantu?', 'Parašyk visiems laišką su priekaištais.', 'Idėjos visada bendros.'],
      ['Taip, bet nenoriu, kad atrodytų, jog skundžiuosi.', 'Norisi ir apginti save, ir nesugadinti santykių – nelengva.', 'Tai tylėk ir kentėk.', 'Per daug galvoji.'],
      ['Gal pasikalbėsiu su juo asmeniškai.', 'Panašu, kad tai ramus būdas. Ką norėtum, kad jis suprastų?', 'Ne, eik tiesiai pas vadovą.', 'Na, kaip nori.'] ] },
    { who: 'Sesė Ieva', turns: [
      ['Nežinau, ar priimti tą darbą kitame mieste.', 'Didelis sprendimas. Kas tave traukia, o kas stabdo?', 'Priimk, tokia proga!', 'Kaip nuspręsi, taip bus gerai.'],
      ['Atlyginimas geras, bet palikčiau draugus.', 'Vienoje pusėje – galimybė, kitoje – žmonės, su kuriais jauti ryšį.', 'Draugų susirasi naujų.', 'Aš tai neičiau.'],
      ['Ir mama liks viena.', 'Panašu, kad rūpestis dėl mamos sveria daug. Ar kalbėjaisi su ja?', 'Mama suaugusi, susitvarkys.', 'Nedramatizuok.'],
      ['Ne, bijau, kad ji atkalbės.', 'Bijai, kad jos baimė taps tavo sprendimu?', 'Tada nesakyk, kol nepasirašei.', 'Tai gal ir neverta važiuoti.'] ] },
    { who: 'Draugas Paulius', turns: [
      ['Pastaruoju metu niekas nebedžiugina.', 'Ačiū, kad pasakei. Nuo kada maždaug taip jautiesi?', 'Pradėk sportuoti, padeda.', 'Visiems žiemą taip būna.'],
      ['Gal porą mėnesių. Net į žvejybą nebenoriu.', 'Du mėnesiai – ilgas laikas, ir net mėgstami dalykai nebetraukia. Kaip miegi?', 'Aš tai žinau puikų papildą.', 'Susiimk, tau viskas gerai.'],
      ['Blogai. Kartais atrodo, kad nėra prasmės.', 'Kai sakai „nėra prasmės“ – ar būna minčių apie savižudybę? Klausiu, nes man rūpi.', 'Nekalbėk nesąmonių.', 'Rytoj bus geriau.'],
      ['Ne, iki to ne… bet sunku.', 'Gerai, kad pasakei. Paieškokime kartu pagalbos – šeimos gydytojo ar linijos 116 123. Gerai?', 'Na, tai viskas gerai tada.', 'Laikykis, aš turiu eiti.'] ] }
  ];
  async function runListen(x) {
    const t = TALKS[x.level - 1]; let score = 0, trust = 2;
    for (let i = 0; i < t.turns.length; i++) {
      const [say, good, advice, dis] = t.turns[i];
      const opts = x.shuffle([good, advice, dis]), correct = opts.indexOf(good);
      const q = x.el('div', null, x.el('p', { class: 'sq-bubble' }, x.el('b', null, t.who + ': '), say), x.el('p', { class: 'note' }, 'Atvirumas: ' + '●'.repeat(trust) + '○'.repeat(6 - trust)));
      const pick = await x.ask(q, opts, { correct, head: `Replika ${i + 1} iš ${t.turns.length}`, why: k => opts[k] === good ? 'Atspindėjai jausmą ar paklausei – žmogus gali tęsti.' : opts[k] === advice ? 'Per greitas patarimas ar tavo istorija nukreipia dėmesį nuo kalbančiojo.' : 'Nuvertinimas ar temos keitimas dažniausiai pokalbį uždaro.' });
      if (pick === correct) { score++; trust = Math.min(6, trust + 1); } else trust = Math.max(0, trust - 1);
    }
    x.done({ score, total: t.turns.length, label: `Klausymosi atsakymų: ${score} iš ${t.turns.length}`, note: x.level === 6 ? 'Apie savižudybę paklausti tiesiai yra gerai. Jei kyla pavojus – 112; emocinė parama – 116 123.' : 'Tikrame pokalbyje nėra vieno teisingo sakinio – svarbu, kad kitas jaustųsi išgirstas.' });
  }

  /* ---------- 2. Tęstiniai klausimai: tikrinamas parašytas klausimas ---------- */
  const SAID = [
    ['Vakar pagaliau pradėjau lankyti šokius.', 'Kaip jauteisi per pirmą šokių pamoką?'],
    ['Savaitgalį perdažiau virtuvę.', 'Kokią spalvą pasirinkai virtuvei ir kuo ji tau patinka?'],
    ['Mano šuo suvalgė pusę batų dėžės.', 'Ką šuo veikė, kai radai tą dėžę, ir kaip jauteisi?'],
    ['Perskaičiau knygą, kuri man apvertė požiūrį.', 'Kas toje knygoje tau pasirodė svarbiausia?'],
    ['Nuo pirmadienio keičiu darbą.', 'Kas naujame darbe tau atrodo įdomiausia?'],
    ['Visą vasarą auginau pomidorus balkone.', 'Kaip tau sekėsi su pomidorais ir kas patiko labiausiai?'],
    ['Buvau kalnuose ir pirmą kartą pamačiau ledyną.', 'Ką jautei, kai pamatei ledyną pirmą kartą?'],
    ['Sūnus išvažiavo mokytis į kitą miestą.', 'Kaip jautiesi, kai sūnus mokosi kitame mieste?']
  ];
  const OPENW = /^(o\s+)?(kaip|ką|kas|kodėl|kur|kada|koks|kokia|kokį|kokią|kokie|kokios|kokias|kokiu|kuo|kiek|kuris|kuri|kurį|kurią|kam|papasakok|iš kur|nuo ko|su kuo|apie ką)(?![\p{L}])/iu;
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
    const items = x.sample(SAID, n);
    let score = 0, total = 0;
    for (let i = 0; i < items.length; i++) {
      const [said, model] = items[i];
      await new Promise(res => {
        x.clear(); x.p(`Teiginys ${i + 1} iš ${n}`, 'sr-head'); x.p('<b>Pašnekovas:</b> ' + x.esc(said), 'sq-bubble');
        const inp = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Tavo tęstinis klausimas', placeholder: 'Tavo klausimas…' });
        x.add(x.el('label', { class: 'f' }, 'Parašyk tęstinį klausimą', inp));
        x.add(x.el('ul', { class: 'note' }, rules.map(r => x.el('li', null, CHECKS[r][0]))));
        const check = x.btn('Tikrinti', () => {
          if (!inp.value.trim()) return;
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
  const PEOPLE = [
    { name: 'Aistė', topic: 'gimtadienio planai', dims: [['Nori daug žmonių', 2], ['Nori netikėtumo', 1], ['Nori išvykos į gamtą', 9]], qs: [['Kaip norėtum praleisti tą dieną?', 'Norėčiau kur nors prie ežero, ramiai.'], ['Kiek žmonių norėtum matyti?', 'Du tris artimiausius, ne daugiau.'], ['Kaip jautiesi dėl staigmenų?', 'Nemėgstu – noriu žinoti, kas bus.'], ['Kokia tavo mėgstama spalva?', 'Žalia.']], ask: 3 },
    { name: 'Deividas', topic: 'kaip jį palaikyti po blogos dienos', dims: [['Nori patarimų', 1], ['Nori pabūti vienas', 8], ['Nori išsikalbėti iškart', 2]], qs: [['Kas tau padeda po sunkios dienos?', 'Pusvalandis tylos, paskui jau galiu kalbėti.'], ['Ar nori, kad siūlyčiau sprendimus?', 'Tik jei pats paklausiu.'], ['Kada geriausia paklausti, kas nutiko?', 'Po vakarienės, ne ant slenksčio.'], ['Kur šiandien pietavai?', 'Valgykloje.']], ask: 3 },
    { name: 'Senelis Jonas', topic: 'savaitgalio pagalba', dims: [['Nori, kad darbus padarytum už jį', 2], ['Nori dirbti kartu', 9], ['Svarbiausia – pabendrauti', 8]], qs: [['Ką norėtum nuveikti šeštadienį?', 'Sodą apgenėti, tik kartu – dar pats galiu.'], ['Kuo galiu būti naudingiausias?', 'Palaikyk kopėčias ir papasakok, kas naujo.'], ['Gal aš vienas viską padarysiu, o tu pailsėsi?', 'Ne, aš ne ligonis.'], ['Koks vakar buvo oras?', 'Lijo.'], ['Kiek metų tavo obelims?', 'Gal dvidešimt.']], ask: 3 },
    { name: 'Kolegė Lina', topic: 'kaip jai teikti grįžtamąjį ryšį', dims: [['Nori viešo pagyrimo', 2], ['Nori konkrečių pastabų', 9], ['Nori pastabų raštu', 7], ['Nori jų iškart', 3]], qs: [['Kaip tau patogiausia gauti pastabas?', 'Raštu, kad galėčiau apgalvoti.'], ['Kas tau naudingiausia atsiliepimuose?', 'Konkretūs pavyzdžiai, ne „šaunuolė“.'], ['Kaip jautiesi, kai giria prie visų?', 'Nejaukiai.'], ['Kada geriausias metas?', 'Kitą dieną, ne tuoj po pristatymo.'], ['Ar mėgsti kavą?', 'Taip.'], ['Kur sėdėsi naujame biure?', 'Prie lango.']], ask: 3 },
    { name: 'Paauglys Kajus', topic: 'atostogos', dims: [['Nori aktyvių užsiėmimų', 8], ['Nori laiko su tėvais', 5], ['Nori pasikviesti draugą', 9], ['Nori muziejų', 1]], qs: [['Kas per atostogas būtų smagiausia?', 'Baidarės ir kad Lukas važiuotų kartu.'], ['Kiek laiko norėtum praleisti su mumis?', 'Vakarus – gerai, bet ne visą dieną.'], ['Ko tikrai nenorėtum?', 'Tempimosi po muziejus.'], ['Kaip sekasi matematika?', 'Normaliai.'], ['Kokį telefoną turi draugas?', 'Nežinau.'], ['Ar išsivalei kambarį?', '…']], ask: 2 },
    { name: 'Nauja kaimynė Vaida', topic: 'kaip bendrauti', dims: [['Nori dažnų vizitų', 2], ['Mielai padėtų kaimynams', 8], ['Nori būti pakviesta į kiemo šventę', 7], ['Patinka netikėti užsukimai', 1]], qs: [['Kaip jums patogiausia susisiekti?', 'Žinute; be įspėjimo neužsukite.'], ['Ar įdomios kiemo šventės?', 'Taip, kartą kitą per metus – su malonumu.'], ['Gal prireiktų pagalbos ar galėtumėte padėti?', 'Galiu palaistyti gėles, kai išvyksite.'], ['Kaip dažnai mėgstate sulaukti svečių?', 'Retai, dirbu iš namų.'], ['Kiek kainavo butas?', 'Nenorėčiau sakyti.'], ['Kokį automobilį turite?', 'Mažą.']], ask: 2 }
  ];
  async function runAskDontGuess(x) {
    const p = PEOPLE[x.level - 1];
    const guess = title => new Promise(res => {
      x.clear(); x.p(title, 'sr-head'); x.p(`${x.esc(p.name)}: ${x.esc(p.topic)}. Kiek tinka kiekvienas teiginys? (0 – visai ne, 10 – labai)`, 'sr-q');
      const rs = p.dims.map(([d]) => { const out = x.el('b', null, ' 5'); const r = x.el('input', { type: 'range', min: '0', max: '10', value: '5', 'aria-label': d }); r.oninput = () => out.textContent = ' ' + r.value; x.add(x.el('label', { class: 'f' }, d + ':', out, r)); return r; });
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
    const second = await guess('2 spėjimas – po klausimų');
    const err = g => g.reduce((s, v, i) => s + Math.abs(v - p.dims[i][1]), 0) / p.dims.length;
    const score = second.filter((v, i) => Math.abs(v - p.dims[i][1]) <= 2).length;
    const f = v => v.toFixed(1).replace('.', ',');
    x.done({ score, total: p.dims.length, label: `Vidutinė paklaida: prieš ${f(err(first))}, po ${f(err(second))}`, note: `Tikslūs atsakymai: ${p.dims.map(([d, v]) => x.esc(d) + ' – ' + v).join('; ')}. Pataikyta (±2): ${score} iš ${p.dims.length}.` });
  }

  /* ---------- 4. „Aš“ teiginiai: dėlioti dalis ---------- */
  const IST = [
    ['Draugas trečią kartą pavėlavo.', 'Suprantu, kad kamščių nenuspėsi', 'Kai laukiu pusvalandį be žinios,', 'aš susierzinu,', 'nes man svarbu galėti planuoti vakarą.', 'Ar galėtum parašyti, jei vėluosi?'],
    ['Sugyventinis palieka indus kriauklėje.', 'Suprantu, kad grįžti pavargęs', 'Kai vakare randu pilną kriauklę,', 'jaučiuosi nusivylęs,', 'nes man svarbu, kad darbus dalytumėmės.', 'Gal susitarkime, kas plauna kuriomis dienomis?'],
    ['Kolega pertraukia per susirinkimus.', 'Suprantu, kad tema tau įdomi', 'Kai nutraukiama mano mintis,', 'aš suglumstu,', 'nes noriu ją pasakyti iki galo.', 'Ar gali palaukti, kol baigsiu?'],
    ['Mama skambina darbo metu.', 'Suprantu, kad nori pasikalbėti', 'Kai skambutis užklumpa per susitikimą,', 'įsitempiu,', 'nes negaliu tau skirti dėmesio.', 'Gal pasiskambinkime po šeštos?'],
    ['Paauglė negrįžo sutartu laiku.', 'Suprantu, kad su draugais smagu', 'Kai sutarta valanda praeina ir nėra žinios,', 'aš labai sunerimstu,', 'nes man svarbu, kad būtum saugi.', 'Ar parašysi, jei užtruksi?'],
    ['Kaimynas vėlai vakare leidžia garsią muziką.', 'Suprantu, kad norisi atsipalaiduoti', 'Kai po dešimtos girdžiu bosą,', 'pykstu,', 'nes man reikia išsimiegoti.', 'Ar galėtumėte po dešimtos pritildyti?']
  ];
  const BAD = ['Tu visada taip darai,', 'tau visiškai nerūpi,', 'normalūs žmonės taip nesielgia,', 'ir privalai tai pakeisti.', 'kitaip pamatysi.', 'nes esi egoistas.'];
  async function runIStatements(x) {
    const L = x.level; const withUnderstand = L >= 4; const items = x.sample(IST, 3); let score = 0, total = 0;
    for (let i = 0; i < 3; i++) {
      const [sit, und, fact, feel, why, ask] = items[i];
      const good = withUnderstand ? [und + '. ', fact, feel, why, ask] : [fact, feel, why, ask];
      const bad = x.sample(BAD, [0, 1, 2, 2, 3, 4][L - 1]);
      await new Promise(res => {
        x.clear(); x.p(`Situacija ${i + 1} iš 3`, 'sr-head'); x.p(x.esc(sit), 'sr-q');
        x.p(`Bakstelėk dalis tokia tvarka, kokia sakytum: ${withUnderstand ? 'kito pusės supratimas → ' : ''}faktas → jausmas → kodėl svarbu → prašymas. Netinkamų dalių neimk.`, 'note');
        const picked = []; const out = x.el('p', { class: 'sq-bubble' }, '…');
        const draw = () => out.textContent = picked.length ? picked.map(p => p.t).join(' ') : '…';
        const btns = x.shuffle(good.concat(bad)).map(t => { const b = x.el('button', { type: 'button', class: 'sr-opt' }, t.trim()); const item = { t: t.trim(), raw: t, b }; b.onclick = () => { picked.push(item); b.disabled = true; draw(); }; return item; });
        x.add(out, x.el('div', { class: 'sr-opts' }, btns.map(z => z.b)));
        const undo = x.btn('Atšaukti', () => { const p = picked.pop(); if (p) { p.b.disabled = false; draw(); } }, 'alt');
        const check = x.btn('Tikrinti', () => {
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
    x.done({ score, total, label: `Dalių savo vietoje: ${score} iš ${total}` });
  }

  /* ---------- 5. Atsakas į gerą naujieną: 2×2 ---------- */
  const Q = ['Aktyviai ir palaikančiai', 'Pasyviai ir palaikančiai', 'Aktyviai ir menkinančiai', 'Pasyviai ir menkinančiai'];
  const NEWS = [
    ['Gavau paaukštinimą!', ['Oho! Sveikinu! Kaip sužinojai? Kas labiausiai džiugina?', 'Šaunu.', 'O viršvalandžių neprisidės? Ar tikrai susitvarkysi?', 'Aha. Žinai, mano mašina vėl sugedo.']],
    ['Mano piešinį priėmė į parodą.', ['Tavo piešinį! Kurį? Noriu pamatyti. Kada atidarymas?', 'Gerai tau.', 'Į tas parodas turbūt visus priima.', 'Ką šiandien valgysim?']],
    ['Nubėgau dešimt kilometrų be sustojimo!', ['Dešimt! Kaip jauteisi finiše? Kiek laiko tam ruošeisi?', 'Puiku.', 'Atsargiai, keliai to nemėgsta.', 'O aš šiandien taip neišsimiegojau…']],
    ['Vaikas pirmą kartą pats perskaitė knygelę.', ['Kaip smagu! Kokią knygelę? Kaip jis atrodė perskaitęs?', 'Oi, gražu.', 'Mūsiškis skaitė dar anksčiau.', 'Aha. Ar matei mano raktus?']],
    ['Išlaikiau egzaminą!', ['Valio! Kuris klausimas buvo sunkiausias? Reikia atšvęsti!', 'Sveikinu.', 'Na, teorija lengva, pamatysi praktikoje.', 'Gerai. Išnešk šiukšles.']],
    ['Sutaupiau kelionei į Italiją.', ['Pagaliau! Į kurį miestą pirmiausia? Ko labiausiai lauki?', 'Šaunu, važiuok.', 'Italijoje dabar viskas brangu, neužteks.', 'O aš galvoju apie naują telefoną.']]
  ];
  async function runNews(x) {
    const L = x.level, n = [4, 6, 8, 8, 10, 10][L - 1];
    const pool = []; NEWS.forEach(([news, rs]) => rs.forEach((r, k) => pool.push({ news, r, k })));
    const items = x.sample(pool, n); let score = 0;
    for (let i = 0; i < n; i++) {
      const it = items[i];
      const q = x.el('div', null, x.el('p', { class: 'sq-bubble' }, x.el('b', null, 'Naujiena: '), it.news), L < 5 ? null : x.el('p', { class: 'note' }, 'Įsivaizduok šį atsakymą ramiu balsu, be šypsenos ženklų.'), x.el('p', { class: 'sr-q' }, '„' + it.r + '“'));
      const pick = await x.ask(q, Q, { correct: it.k, grid: true, head: `Atsakas ${i + 1} iš ${n}`, why: ['Susidomi, klausia, džiaugiasi kartu.', 'Palaiko, bet trumpai ir be susidomėjimo.', 'Įsitraukia, bet ieško trūkumų.', 'Praleidžia naujieną pro ausis.'][it.k] });
      if (pick === it.k) score++;
    }
    if (L === 6) {
      await new Promise(res => {
        x.clear(); x.p('Draugas sako: „Mane pakvietė vesti mokymus!“ Parašyk aktyvų ir palaikantį atsakymą su bent vienu klausimu.', 'sr-q');
        const t = x.el('input', { type: 'text', 'aria-label': 'Tavo atsakymas' }); x.add(t); const msg = x.p('', 'note');
        const ok = x.btn('Tikrinti', () => { if (!t.value.includes('?')) { msg.textContent = 'Pridėk klausimą (su klaustuku).'; return; } res(); }); x.row(ok);
        x.auto(() => t.value ? ok : { fill: t, value: 'Puiku! Apie ką bus mokymai?' });
      });
    }
    x.done({ score, total: n, label: `Atpažinta ${score} iš ${n}`, note: 'Kitą kartą išgirdęs gerą naujieną, užduok bent du klausimus prieš pasakodamas apie save.' });
  }

  /* ---------- 6. Pirmas žingsnis pokalbyje: prognozė, repeticija, užduotis ---------- */
  const SCENES = [
    ['Kaimynas laiptinėje, kurį matai kasdien.', ['Labas rytas! Atrodo, šiandien pagaliau šilčiau?', 'Kiek uždirbate?', 'Jūs visada taip triukšmaujate.'], ['O kaip jums šitas kiemo remontas?', 'Aš tai turiu daug problemų, papasakosiu.', '…'], ['Geros dienos!', '(nusisukti nieko nesakius)', 'Tai duokit savo numerį. Dabar.'], 'Šiandien pasisveikink su kaimynu ir pridėk vieną sakinį.'],
    ['Kolega virtuvėlėje, su kuriuo beveik nekalbi.', ['Kaip kvepia! Ką šiandien atsinešei?', 'Girdėjau, tavęs niekas nemėgsta.', 'Atsitrauk, man reikia virdulio.'], ['Pats gamini? Koks mėgstamiausias patiekalas?', 'Aš tai nemėgstu gaminti. Viskas.', 'Man nuobodu.'], ['Skanaus, buvo smagu pakalbėti.', '(išeiti vidury jo sakinio)', 'Rytoj irgi čia būk 12.00.'], 'Šiandien užduok kolegai vieną klausimą ne apie darbą.'],
    ['Žmogus šalia tavęs kursuose ar treniruotėje.', ['Pirmą kartą čia? Aš dar tik pratinuosi.', 'Jums turbūt labai sunkiai sekasi.', 'Kodėl taip keistai atrodai?'], ['Kas paskatino ateiti?', 'Aš tai seniai viską moku.', '…'], ['Iki kito karto!', '(tylėdamas nueiti)', 'Eisim kartu namo, ar ne?'], 'Prisistatyk vardu vienam žmogui, kurį matai reguliariai.'],
    ['Eilė kavinėje, šalia stovintis žmogus žiūri į meniu.', ['Gal jau bandėte – kas čia skaniausia?', 'Greičiau rinkitės.', 'Iš kur tokie batai, už kiek?'], ['O, verta pabandyti. Dažnai čia užsukate?', 'Aš tai geriu tik namie, čia apgaulė.', '…'], ['Ačiū už patarimą, gero vakaro!', '(sekti iš paskos)', 'Tai sėdam prie vieno stalo, neklausiu.'], 'Pasakyk ką nors draugiško pardavėjui ar kasininkei.'],
    ['Renginyje stovi vienas žmogus.', ['Sveiki, aš irgi nieko čia nepažįstu. Aš Rasa.', 'Atrodote apgailėtinai vienas.', 'Ar galiu pasiskolinti pinigų?'], ['Kas jus čia atviliojo?', 'Šitas renginys – laiko švaistymas, ar ne?', 'Aš, aš, aš – klausykit, kas man nutiko.'], ['Buvo malonu, gal dar pasimatysim.', '(dingti be žodžio)', 'Duokit telefoną, patikrinsiu, kas jūs.'], 'Užkalbink vieną žmogų, kuris stovi vienas.'],
    ['Bendrakeleivis traukinyje pakėlė akis nuo knygos.', ['Atrodo įdomi knyga – ar rekomenduotumėte?', 'Kodėl skaitot tokią storą?', '(atsisėsti labai arti)'], ['Kas jus joje labiausiai traukia?', 'Aš knygų neskaitau, kam jos.', 'O kur gyvenate tiksliai?'], ['Netrukdysiu, gero skaitymo!', '(kalbėti toliau, nors jis vėl skaito)', 'Važiuoju su jumis iki galo.'], 'Jei žmogus atviras pokalbiui – pasikalbėk 2 minutes su nepažįstamuoju; jei ne – pagarbiai baik.']
  ];
  async function runApproach(x) {
    const s = SCENES[x.level - 1]; let score = 0;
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
      const pick = await x.ask(`${x.esc(s[0])} <br>Ką pasakytum?`, opts, { correct: opts.indexOf(good), head: names[k], why: 'Šiltas, su situacija susijęs ir nespaudžiantis sakinys palieka kitam laisvę atsakyti ar ne.' });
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
          { ref: 'Itzchakov ir kt. (2024), Journal of Personality and Social Psychology', url: PM(37917499), title: 'Listening to understand: The role of high-quality listening on speakers’ attitude depolarization during disagreements', says: 'Keturi eksperimentai: nesutariant, gerai klausomas kalbėtojas mažiau gynėsi, o jo nuomonė tapo ne tokia kraštutinė.' },
          { ref: 'Gilligan ir kt. (2021), Cochrane Database of Systematic Reviews', url: PM(33559127), title: 'Interventions for improving medical students’ interpersonal communication in medical consultations', says: '76 tyrimai su medicinos studentais: bendravimo mokymai dažniausiai davė teigiamą, bet paprastai nedidelį poveikį; įrodymų kokybė – nuo vidutinės iki labai žemos.' }
        ],
        ex: { goal: 'Šakotas pokalbis: rink atsakymą ir stebėk, kaip kinta atvirumas.', levels: ['krūvis darbe.', 'neišlaikytas egzaminas.', 'vienišumas.', 'nuoskauda susirinkime.', 'sunkus sprendimas.', 'labai bloga savijauta.'], run: runListen }
      },
      {
        id: 'klausimai', title: 'Tęstiniai klausimai', sub: 'Klausti apie tai, ką žmogus ką tik pasakė.', evidence: 'v',
        evidenceWhy: 'Gyvų pokalbių tyrimai: daugiau klausiantys, ypač tęstinių klausimų, labiau patinka pašnekovams. Autoriai 2025 m. paskelbė smulkių skaičių pataisą; išvados nesikeitė.',
        what: '<p>Tęstinis klausimas remiasi ką tik išgirstu dalyku: „Pradėjau šokti“ → „Kaip sekėsi pirmą kartą?“ Jis parodo, kad klausei ir kad tau įdomu.</p><p>Žmonės dažnai nenuspėja, kad klausimai didina simpatiją, ir vietoj to pasakoja apie save.</p>',
        steps: ['Išgirsk vieną konkretų žodį ar faktą.', 'Paklausk apie jį atviru klausimu (kaip, ką, kas).', 'Atsakymo klausykis – kitas klausimas kyla iš jo.', 'Po dviejų trijų klausimų pridėk trumpą savo dalį, kad nebūtų tardymas.', 'Jei atsakoma trumpai – nespausk.'],
        plan: ['1 lygis.', '2 lygis.', 'Šiandien užduok 3 tęstinius klausimus vienam žmogui.', '3 lygis.', 'Pokalbyje nepasakok apie save, kol neuždavei 2 klausimų.', '4 lygis: apie jausmą ar prasmę.', 'Vakare prisimink 3 dalykus, kuriuos sužinojai.', '4 lygis.', '5 lygis.', 'Paklausk vyresnio žmogaus apie jo vaikystę.', '5 lygis.', '6 lygis.', 'Susirinkime vietoj nuomonės pirma užduok klausimą.', 'Pakartok 2 lygį ir palygink, kiek lengviau sugalvojasi.'],
        measure: '<p>Skaičiuok tęstinius klausimus viename pokalbyje ir tai, ar pašnekovas ėmė pasakoti daugiau.</p>',
        mistakes: ['Klausimų virtinė be jokios reakcijos – tardymas.', 'Uždari „ar“ klausimai, į kuriuos atsakoma „taip“.', 'Klausimas, kuriame paslėptas patarimas („o ar negalvojai…?“).'],
        limits: '<p>Simpatija pokalbyje dar nėra draugystė. Pratimas tikrina tik formą, ne šilumą.</p>',
        sources: [
          { ref: 'Huang ir kt. (2017), Journal of Personality and Social Psychology', url: PM(28447835), title: 'It doesn’t hurt to ask: Question-asking increases liking', says: 'Trys gyvų pokalbių tyrimai ir greitųjų pasimatymų duomenys: daugiau (ypač tęstinių) klausimų uždavę žmonės labiau patiko.' },
          { ref: 'Huang ir kt. (2025), pataisa (Correction), Journal of Personality and Social Psychology', url: PM(40111841), title: 'Correction to “It doesn’t hurt to ask”', says: 'Nepriklausomas auditas rado smulkių rezultatų pateikimo klaidų; visos hipotezių išvados patvirtintos.' }
        ],
        ex: { goal: 'Parašyk tęstinį klausimą – patikrinsime jo formą.', levels: ['atviras klausimas.', 'susietas su pasakytu žodžiu.', 'apie pašnekovą, ne apie save.', 'apie jausmą ar prasmę.', '+ be „kodėl“; 4 teiginiai.', 'visos taisyklės, 5 teiginiai.'], run: runQuestions }
      },
      {
        id: 'paklausk', title: 'Paklausk, o ne spėk', sub: 'Kitą suprasti padeda jo atsakymai, ne spėliojimas.', evidence: 'v',
        evidenceWhy: 'Serija eksperimentų rodo: vien „įsivaizduok save jo vietoje“ tikslumo nepadidino, o gauti informaciją iš paties žmogaus – padidino.',
        what: '<p>Dažnai patariama „pabūti kito kailyje“. Tyrimai rodo, kad tai nebūtinai padeda atspėti, ką žmogus galvoja ar ko nori – spėjame pagal save.</p><p>Patikimiau yra <b>paklausti</b>. Pratime spėji prieš ir po klausimų ir matai, kiek pasikeičia paklaida.</p>',
        steps: ['Užsirašyk, ką manai, kad žmogus nori.', 'Sugalvok klausimus, kurie galėtų tavo spėjimą paneigti.', 'Klausk atvirai ir neįkyriai.', 'Pakartok, ką supratai, ir leisk pataisyti.', 'Elkis pagal atsakymą, ne pagal pirmą spėjimą.'],
        plan: ['1 lygis.', '2 lygis.', 'Prieš darydamas ką nors „dėl kito“, paklausk, ar jis to nori.', '3 lygis.', 'Spėk, ko artimas nori vakarienei, tada paklausk.', '4 lygis.', 'Užsirašyk vieną klaidingą spėjimą apie žmogų.', '5 lygis: tik 2 klausimai.', 'Paklausk kolegos, kaip jam patogiau gauti pastabas.', '5 lygis.', '6 lygis.', 'Paklausk draugo, ko jam reikia, kai sunku.', 'Pakartok 1 lygį.', 'Peržiūrėk: kur dar gyveni pagal neperklaustą spėjimą?'],
        measure: '<p>Paklaida prieš ir po klausimų (rodoma po pratimo). Gyvenime – kiek kartų atsakymas tave nustebino.</p>',
        mistakes: ['Klausi klausimų, kurie nieko nesako apie temą.', 'Užduodi klausimą su įdėtu atsakymu („tu juk nori vakarėlio?“).', 'Po atsakymo vis tiek darai savaip.'],
        limits: '<p>Ne visi nori ar geba tiksliai pasakyti; kartais reikia laiko ir pasitikėjimo.</p>',
        sources: [
          { ref: 'Eyal, Steffel, Epley (2018), Journal of Personality and Social Psychology', url: PM(29620401), title: 'Perspective mistaking: Accurately understanding the mind of another requires getting perspective, not taking perspective', says: '25 eksperimentai: nurodymas įsijausti į kito padėtį nuosekliai nedidino tikslumo; pokalbis, kuriame sužinoma kito nuomonė, – padidino.' },
          { ref: 'Kumar, Epley (2018), Psychological Science', url: PM(29949445), title: 'Undervaluing Gratitude: Expressers Misunderstand the Consequences of Showing Appreciation', says: 'Pavyzdys, kaip klystame spėdami: rašę padėkos laiškus nuvertino, kaip maloniai pasijus gavėjai, ir pervertino jų nejaukumą.' }
        ],
        ex: { goal: 'Spėk, užduok ribotą skaičių klausimų, spėk dar kartą.', levels: ['gimtadienis (3 klausimai).', 'palaikymas po blogos dienos.', 'pagalba seneliui.', '4 dalykai apie grįžtamąjį ryšį.', 'paauglio atostogos (tik 2 klausimai).', 'nauja kaimynė (tik 2 klausimai).'], run: runAskDontGuess }
      },
      {
        id: 'as-teiginiai', title: '„Aš“ teiginiai konflikte', sub: 'Faktas, jausmas, kas svarbu, prašymas – be „tu visada“.', evidence: 'l',
        evidenceWhy: 'Tyrime žmonės tokias pradžias vertino kaip mažiau sukeliančias gynybą, bet tai vertinimai apie įsivaizduojamas situacijas, ne stebėti tikri konfliktai.',
        what: '<p>Vietoj „tu niekada neišplauni indų“ sakai: „Kai randu pilną kriauklę, nusiviliu, nes man svarbu dalytis darbais. Gal susitarkime…?“ Kaltinimas virsta informacija ir prašymu.</p><p>Dar geriau – pirma pripažinti kito pusę: „Suprantu, kad grįžti pavargęs.“</p>',
        steps: ['Nurimk prieš kalbėdamas.', 'Apibūdink konkretų faktą (kada, kas), be „visada“ ir „niekada“.', 'Įvardyk savo jausmą.', 'Pasakyk, kas tau svarbu.', 'Pateik konkretų, įvykdomą prašymą.', 'Išklausyk atsakymą ir derėkis.'],
        plan: ['1 lygis.', '2 lygis.', 'Užrašyk vieną savo priekaištą „aš“ teiginiu.', '3 lygis.', 'Pasakyk smulkų prašymą keturiomis dalimis.', '4 lygis: su kito pusės supratimu.', 'Pastebėk savo „visada/niekada“.', '4 lygis.', '5 lygis.', 'Padėką suformuluok tomis pačiomis dalimis.', '5 lygis.', '6 lygis.', 'Vieną rimtesnį pokalbį pasiruošk raštu.', 'Įvertink, ar pokalbiai tapo ramesni.'],
        measure: '<p>Skaičiuok, kiek nesutarimų baigėsi konkrečiu susitarimu, o ne tik išsiliejimu.</p>',
        mistakes: ['„Aš jaučiu, kad tu egoistas“ – tai vis dar kaltinimas.', 'Prašymas neaiškus („būk geresnis“).', 'Sakoma sarkastišku balsu.'],
        limits: '<p>Netinka, kai yra smurtas ar baimė dėl saugumo – tada reikia pagalbos ir atstumo, ne geresnės frazės (Pagalbos moterims linija 0 800 66366, 112).</p>',
        sources: [
          { ref: 'Rogers, Howieson, Neame (2018), PeerJ', url: PM(29796350), title: 'I understand you feel that way, but I feel this way: the benefits of I-language and communicating perspective during conflict', says: 'Vertinant įsivaizduojamus konflikto pradžios sakinius, „aš“ kalba ir abiejų pusių požiūrio įvardijimas mažino numanomą priešiškumą.' },
          { ref: 'ElBarazi ir kt. (2024), Journal of Education and Health Promotion', url: PM(39268439), title: 'Efficiency of assertiveness training on the stress, anxiety, and depression levels of college students', says: '100 studentų, atsitiktinės imtys, 8 grupiniai užsiėmimai: tvirtumas padidėjo (d = 0,38), stresas ir nerimas sumažėjo. Programa platesnė nei vien „aš“ teiginiai.' },
          { ref: 'Chen ir kt. (2023), Nurse Education Today', url: PM(37121073), title: 'Assertive communication training for nurses to speak up in cases of medical errors', says: '11 tyrimų apžvalga: tvirto bendravimo mokymai pagerino slaugytojų ir slaugos studentų elgesį pranešant apie klaidas (SMD 0,58); pasitikėjimo savimi rezultatai buvo labai nevienodi.' }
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
        ex: { goal: 'Atpažink, kokio tipo atsakas į naujieną.', levels: ['4 atsakai.', '6 atsakai.', '8 atsakai.', '8 atsakai.', '10, be šypsenos ženklų.', '10 ir savo atsakymas.'], run: runNews }
      },
      {
        id: 'uzkalbink', title: 'Pirmas žingsnis pokalbyje', sub: 'Spėjimas, repeticija ir tikra maža užduotis.', evidence: 'v',
        evidenceWhy: 'Lauko ir laboratoriniai tyrimai rodo, kad pokalbiai su nepažįstamaisiais būna malonesni, nei tikimasi. Ar repeticija ekrane sumažina baimę – netikrinta.',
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
        ex: { goal: 'Spėk nejaukumą, parepetuok pokalbį ir gauk tikrą užduotį.', levels: ['kaimynas.', 'kolega.', 'kursų dalyvis.', 'eilė kavinėje.', 'renginys.', 'bendrakeleivis.'], run: runApproach }
      }
    ]
  });
})();
