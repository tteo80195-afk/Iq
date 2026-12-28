// EQ puslapis: emocinis lavinimas. Šeši skirtingos mechanikos pratimai.
(function () {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';

  /* ---------- 1. Veidai ---------- */
  const EMO = {
    dziaugsmas: { n: 'Džiaugsmas', p: { bi: 0, bo: 0, eye: .8, curve: 1, open: .25 }, why: 'lūpų kampučiai pakelti, akys kiek primerktos.' },
    liudesys: { n: 'Liūdesys', p: { bi: 1, bo: -.4, eye: .7, curve: -.8 }, why: 'vidiniai antakių galai pakelti, lūpų kampučiai nuleisti.' },
    pyktis: { n: 'Pyktis', p: { bi: -1, bo: .5, eye: .85, curve: -.35 }, why: 'antakiai suraukti ir nuleisti ties nosimi, lūpos įtemptos.' },
    nuostaba: { n: 'Nuostaba', p: { bi: 1, bo: 1, eye: 1.55, curve: 0, open: 1 }, why: 'antakiai aukštai iškelti, akys ir burna apvaliai atvertos.' },
    baime: { n: 'Baimė', p: { bi: 1.2, bo: .1, eye: 1.45, curve: -.35, open: .4, wide: 1 }, why: 'akys plačios, antakiai pakelti ir suartėję, burna ištempta į šonus.' },
    bjaurejimasis: { n: 'Pasibjaurėjimas', p: { bi: -.5, bo: -.1, eye: .55, curve: -.25, nose: 1, asym: 1 }, why: 'suraukta nosis, viršutinė lūpa vienoje pusėje pakelta.' },
    ramybe: { n: 'Ramybė (neutralu)', p: { bi: 0, bo: 0, eye: 1, curve: 0 }, why: 'nėra ryškių įtampos ženklų.' }
  };
  // v – atsitiktiniai veido bruožai, kad piešiniai nesikartotų
  const variant = x => ({ rx: 84 + x.rnd(9), ry: 88 + x.rnd(7), hair: x.rnd(5), sp: 28 + x.rnd(9), ew: 10 + x.rnd(5), nl: x.rnd(9) - 4, mw: x.rnd(9) - 4, gl: x.rnd(4) === 0 ? 1 : 0 });
  // nupiešta 92×92 spindulio veidui ir keičiama kartu su juo; visos linijos lieka kontūro viduje
  const HAIR = ['', 'M52 32Q100 6 148 32', 'M48 40Q70 16 100 30Q130 14 152 40', 'M80 20q7 9 0 18M100 18q7 10 0 20M120 20q7 9 0 18', 'M24 74Q26 20 100 18Q174 20 176 74'];
  function face(key, k, f) {
    f = f || { rx: 92, ry: 92, hair: 0, sp: 32, ew: 12, nl: 0, mw: 0, gl: 0 };
    const e = EMO[key].p, v = (name, base) => base + ((e[name] == null ? base : e[name]) - base) * k;
    const bi = v('bi', 0), bo = v('bo', 0), eye = v('eye', 1), curve = v('curve', 0), open = v('open', 0), nose = v('nose', 0), asym = v('asym', 0), wide = v('wide', 0);
    const ly = 66, mh = 142 + f.nl / 2, half = 34 + f.mw + wide * 8 - (open > .7 ? 12 : 0), x1 = 100 - half, x2 = 100 + half, y1 = mh - curve * 9, y2 = y1 - asym * 11;
    const top = mh + curve * 24 - open * 20, bot = mh + curve * 24 + open * 30;
    const brow = (xo, xi) => `M${xo} ${ly - bo * 10}Q${(xo + xi) / 2} ${ly - (bo + bi) * 5 - 6} ${xi} ${ly - bi * 12}`;
    return `<svg class="eq-face" viewBox="0 0 200 200" role="img" aria-label="nupieštas veidas" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="100" cy="100" rx="${f.rx}" ry="${f.ry}" stroke-width="3"/>${f.hair ? `<path transform="translate(100 100) scale(${(f.rx / 92).toFixed(3)} ${(f.ry / 92).toFixed(3)}) translate(-100 -100)" d="${HAIR[f.hair]}" stroke-width="3"/>` : ''}
      ${f.gl ? `<g stroke-width="2"><ellipse cx="${100 - f.sp}" cy="88" rx="${f.ew + 6}" ry="16"/><ellipse cx="${100 + f.sp}" cy="88" rx="${f.ew + 6}" ry="16"/><path d="M${106 - f.sp + f.ew} 86h${2 * f.sp - 2 * f.ew - 12}"/></g>` : ''}
      <path d="${brow(48, 84)}"/><path d="${brow(152, 116)}"/>
      <ellipse cx="${100 - f.sp}" cy="88" rx="${f.ew}" ry="${(8 * eye).toFixed(1)}" stroke-width="3"/><ellipse cx="${100 + f.sp}" cy="88" rx="${f.ew}" ry="${(8 * eye).toFixed(1)}" stroke-width="3"/>
      <circle cx="${100 - f.sp}" cy="88" r="${Math.min(4.5, 6 * eye).toFixed(1)}" fill="currentColor" stroke="none"/><circle cx="${100 + f.sp}" cy="88" r="${Math.min(4.5, 6 * eye).toFixed(1)}" fill="currentColor" stroke="none"/>
      <path d="M100 96L${95 + f.nl / 3} ${116 + f.nl}L105 ${116 + f.nl}" stroke-width="3"/>
      ${nose > .1 ? `<g stroke-width="3" opacity="${Math.min(1, nose + .2)}"><path d="M84 104l10 6M116 104l-10 6M85 112l8 3M115 112l-8 3"/></g>` : ''}
      <path d="M${x1} ${y1}Q100 ${top} ${x2} ${y2}${open > .08 ? `Q100 ${bot} ${x1} ${y1}z` : ''}"/>
    </svg>`;
  }
  async function runFaces(x) {
    const L = x.level, keys = L === 1 ? ['dziaugsmas', 'liudesys', 'pyktis', 'nuostaba'] : L === 2 ? ['dziaugsmas', 'liudesys', 'pyktis', 'nuostaba', 'baime', 'bjaurejimasis'] : Object.keys(EMO);
    const k = [1, 1, 1, .7, .5, .4][L - 1], total = 8; let score = 0;
    let seq = []; while (seq.length < total) seq = seq.concat(x.shuffle(keys)); seq = seq.slice(0, total);
    for (let i = 0; i < total; i++) {
      const key = seq[i], f = x.fresh('v' + L, () => variant(x), v => key + Object.values(v).join()), holder = x.el('div', { html: face(key, k, f) + '<p class="sr-q">Kokią emociją vaizduoja šis piešinys?</p>' });
      const p = x.ask(holder, keys.map(q => EMO[q].n), { correct: keys.indexOf(key), grid: true, head: `Veidas ${i + 1} iš ${total}`, why: 'Šiame piešinyje ' + EMO[key].why });
      if (L === 6) x.after(2500, () => { const s = holder.querySelector('svg'); if (s && holder.isConnected && !x.box.querySelector('.sr-fb')) s.style.visibility = 'hidden'; });
      if ((await p) === keys.indexOf(key)) score++;
    }
    x.done({ score, total, label: `Teisingai ${score} iš ${total}`, note: 'Tai supaprastinti piešiniai. Tikri žmonės tą pačią emociją rodo labai skirtingai, todėl gyvenime geriau paklausti.' });
  }

  /* ---------- 2. Tikslus įvardijimas ---------- */
  const WORDS = {
    'Džiaugsmas': ['palengvėjimas', 'pasididžiavimas', 'dėkingumas', 'susijaudinimas', 'pasitenkinimas', 'viltis', 'susižavėjimas', 'linksmumas', 'įkvėpimas', 'smagumas', 'laukimas', 'švelnus džiaugsmas'],
    'Liūdesys': ['nusivylimas', 'vienišumas', 'ilgesys', 'bejėgiškumas', 'gailestis', 'nuovargis nuo visko', 'netekties skausmas', 'apmaudas', 'tuštuma', 'nusiminimas', 'atstūmimo skausmas', 'graudulys'],
    'Pyktis': ['susierzinimas', 'nuoskauda', 'neteisybės jausmas', 'pavydas', 'nekantrumas', 'įniršis', 'pasipiktinimas', 'kartėlis', 'pasibjaurėjimas', 'priešiškumas', 'suirzimas dėl smulkmenų', 'įtūžis'],
    'Baimė': ['nerimas', 'įtampa', 'nesaugumas', 'sumišimas', 'išgąstis', 'abejonė', 'jaudulys prieš įvykį', 'pasimetimas', 'atsargumas', 'siaubas', 'bloga nuojauta', 'baimė suklysti'],
    'Gėda': ['nepatogumas', 'kaltė', 'drovumas', 'sumenkinimo jausmas', 'apgailestavimas', 'susigėdimas dėl klaidos', 'suglumimas', 'nevisavertiškumas', 'pažeminimas', 'savęs kaltinimas', 'nejaukumas tarp žmonių', 'gailėjimasis dėl žodžių'],
    'Ramybė': ['atsipalaidavimas', 'saugumas', 'susikaupimas', 'susitaikymas su padėtimi', 'švelnumas', 'smalsumas', 'pasitikėjimas', 'aiškumas', 'lengvas nuovargis', 'jaukumas', 'kantrybė', 'pusiausvyra']
  };
  const BODY = ['spaudžia krūtinę', 'gumulas gerklėje', 'sunkumas pilve', 'įtempti pečiai', 'sukąsti dantys', 'greitai plaka širdis', 'šilta krūtinė', 'lengvumas', 'nieko ypatingo'];
  const NEED = ['pagarba', 'poilsis', 'saugumas', 'artumas', 'aiškumas', 'laisvė rinktis', 'pripažinimas', 'teisingumas'];
  async function runLabel(x) {
    const L = x.level;
    const rounds = L >= 5 ? 2 : 1; const named = [];
    let trigger = '', body = '', need = '', power = 0, action = '';
    for (let r = 0; r < rounds; r++) {
      const groups = Object.keys(WORDS);
      const g = groups[await x.ask(r ? 'Ar yra dar vienas, <b>kitas</b> jausmas tuo pat metu? Pasirink jo šeimą.' : 'Pagalvok, kaip jautiesi dabar (arba kaip jauteisi sunkesnę šios dienos akimirką). Kuri šeima arčiausiai?', groups, { grid: true, head: '1 žingsnis: šeima' })];
      const words = WORDS[g];
      const w = words[await x.ask(`${g}: koks žodis tiksliausias?`, words, { grid: true, head: '2 žingsnis: tikslesnis žodis' })];
      named.push(w);
    }
    if (L >= 3) body = BODY[await x.ask('Kur ir kaip tai jauti kūne?', BODY, { grid: true, head: 'Kūno signalas' })];
    // 1 lygyje čia nebūtų ko pildyti, todėl žingsnis rodomas tik nuo 2 lygio
    if (L >= 2) await new Promise(res => {
      x.clear(); x.p(L >= 4 ? 'Užbaik aprašą savais žodžiais. Tekstas niekur nesiunčiamas ir neišsaugomas.' : 'Pažymėk, koks stiprus šis jausmas, ir spausk „Užbaigti“.', 'sr-head');
      const fields = [];
      const field = (label, type) => { const i = type === 'range' ? x.el('input', { type: 'range', min: '1', max: '10', value: '5', 'aria-label': label }) : x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': label }); const out = x.el('b', null, type === 'range' ? ' 5 iš 10' : ''); if (type === 'range') i.oninput = () => out.textContent = ' ' + i.value + ' iš 10'; x.add(x.el('label', { class: 'f' }, label, out, i)); fields.push(i); return i; };
      const pw = L >= 2 ? field('Stiprumas:', 'range') : null;
      const tr = L >= 4 ? field('Tai atsirado, kai…') : null;
      const nd = L >= 4 ? field('Man čia svarbu… (pvz., ' + NEED.slice(0, 3).join(', ') + ')') : null;
      const ac = L >= 6 ? field('Vienas mažas žingsnis, kurį galiu padaryti:') : null;
      const msg = x.p('', 'note');
      const ok = x.btn('Užbaigti', () => { const typed = fields.filter(f => f.type === 'text'), filled = typed.map(f => f.value.trim()).filter(Boolean); if (typed.length && x.unsure(filled.length ? filled : '', msg)) return; power = pw ? +pw.value : 0; trigger = tr ? tr.value.trim() : ''; need = nd ? nd.value.trim() : ''; action = ac ? ac.value.trim() : ''; res(); });
      x.row(ok);
      x.auto(() => { const empty = fields.find(f => f.type === 'text' && !f.value); return empty ? { fill: empty, value: 'bandymas' } : ok; });
    });
    const s = 'Jaučiu: ' + named.map(w => '„' + w + '“').join(' ir ') + (power ? `, stiprumas ${power} iš 10` : '') + (body ? `; kūne – ${body}` : '') + (trigger ? `; atsirado, kai ${trigger}` : '') + (need ? `; man svarbu: ${need}` : '') + (action ? `; kitas žingsnis: ${action}` : '') + '.';
    x.done({ label: 'Įvardyta: ' + named.join(' + '), note: '<span>' + x.esc(s) + '</span><br>Čia nėra teisingo atsakymo – svarbu tikslumas tau pačiam.' });
  }

  /* ---------- 3. Perkainojimas ---------- */
  const F = 'Faktas', A = 'Aiškinimas', R = 'Naudingesnis požiūris', SU = 'Slopinimas', RU = 'Malimas ratu', PK = 'Perkainojimas', TN = 'Viskas arba nieko', MS = 'Minčių skaitymas', KT = 'Katastrofizavimas', AS = 'Kaltės prisiėmimas';
  // trejetai: faktas | aiškinimas | naudingesnis požiūris
  const CASES = `
Draugas neatsakė į žinutę nuo ryto.|Jam manęs nebereikia.|Gal jis užsiėmęs; vakare parašysiu dar kartą.
Vadovas perkėlė susitikimą į rytoj.|Mano tema jam nesvarbi.|Turiu dieną pasiruošti geriau.
Kaimynas praėjo nepasisveikinęs.|Jis ant manęs pyksta.|Gal nepastebėjo – kitą kartą pasisveikinsiu pirmas.
Už testą gavau 6 iš 10.|Esu negabus.|Matau keturis klausimus, kuriuos verta išsiaiškinti.
Autobusas vėluoja dvylika minučių.|Visa diena sugadinta.|Turiu kelias minutes paskambinti artimiesiems.
Kolegė pataisė mano skaičiavimą.|Ji nori parodyti, kad nieko neišmanau.|Gerai, kad klaida rasta dabar.
Negavau kvietimo į gimtadienį.|Niekas manęs nemėgsta.|Gal šventė tik šeimai; pasveikinsiu atskirai.
Parduotuvės darbuotoja atsakė trumpai.|Jai aš nepatikau.|Galbūt jai buvo sunki pamaina.
Lietus prasidėjo per išvyką.|Man niekada nesiseka.|Galime pakeisti planą: per lietų tinka muziejus.
Vaikas nevalgė pietų.|Aš visiškai nemoku gaminti.|Gal nebuvo alkanas; paklausiu, kas nepatiko.
Telefonas išsikrovė kelyje.|Viskas griūva vienu metu.|Kitą kartą pasiimsiu įkroviklį.
Viršininkas paprašė pataisyti ataskaitą.|Jis mano, kad dirbu blogai.|Pataisymai parodo, ko iš tikrųjų reikia.
Draugė atšaukė susitikimą.|Ji ieško priežasties manęs vengti.|Pasiūlysiu kitą dieną ir paklausiu, ar viskas gerai.
Per susirinkimą niekas nekomentavo mano minties.|Mano mintis buvo kvaila.|Galiu paklausti dviejų kolegų nuomonės.
Sporto klube pakėliau mažiau nei praėjusį kartą.|Visos pastangos veltui.|Vienas silpnesnis kartas nepakeičia savaičių darbo.
Sąsiuvinyje dukra parašė su klaidomis.|Ji nieko neišmoks.|Matau, kurias dvi taisykles pakartoti.
Banko sąskaitoje liko mažiau, nei tikėjausi.|Niekada nesusitvarkysiu su pinigais.|Šį mėnesį užsirašysiu išlaidas.
Pašnekovas pokalbio metu žiūrėjo į telefoną.|Aš nuobodus žmogus.|Galiu paklausti, ar jam dabar patogu kalbėti.
Mano nuotrauka surinko mažai reakcijų.|Žmonėms neįdomu, kaip gyvenu.|Gal įkėliau netinkamu metu; kitą kartą pabandysiu vakare.
Gydytojas paprašė pakartoti tyrimą.|Tikrai rado kažką baisaus.|Pakartojimai dažnai tikslina rezultatą; paklausiu, kodėl.
Kepamas pyragas sukrito.|Man viskas krenta iš rankų.|Kitą kartą neatidarysiu orkaitės per anksti.
Egzaminuotojas suraukė antakius.|Atsakiau visiškai blogai.|Gal jis susikaupęs; tęsiu atsakymą.
Komandos treneris mane pakeitė antrame kėlinyje.|Jis manimi nusivylė.|Galbūt taupė jėgas; paklausiu po rungtynių.
Siunta neatėjo pažadėtą dieną.|Mane apgavo.|Patikrinsiu siuntos būseną ir parašysiu pardavėjui.
Mama paklausė, ar pavalgiau.|Ji laiko mane vaiku.|Gal taip ji rodo rūpestį.
Pamiršau kolegos vardą.|Jis pamanys, kad man žmonės nerūpi.|Atsiprašysiu ir paklausiu dar kartą.
Mano pasiūlymą atidėjo kitam ketvirčiui.|Pasiūlymas palaidotas visam laikui.|Turiu laiko jį sustiprinti skaičiais.
Grupės pokalbyje po mano žinutės stojo tyla.|Visi mane smerkia.|Gal žmonės darbe; atsakys vėliau.
Šuo nuplėšė gėles balkone.|Namuose niekada nebus tvarkos.|Perkelsiu vazonus aukščiau.
Darbo pokalbyje paklausė apie pertrauką karjeroje.|Jie jau nusprendė manęs nepriimti.|Galiu ramiai paaiškinti, ką tuo metu dariau.
Partneris grįžo vėliau, nei sakė.|Jam namai nesvarbūs.|Paklausiu, kas nutiko, prieš darydamas išvadas.
Mokytoja paskambino dėl sūnaus.|Nutiko kažkas siaubingo.|Išklausysiu ir tik tada spręsiu.
Kursų užduotis pareikalavo dvigubai daugiau laiko.|Šis dalykas ne man.|Pirmą kartą visada lėčiau; kitą planuosiu daugiau laiko.
Vairuojant kažkas signalizavo.|Aš siaubingai vairuoju.|Patikrinsiu veidrodėlius ir važiuosiu toliau ramiai.
Bičiulis nepaminėjo mano naujos šukuosenos.|Ji atrodo baisiai.|Gal ji tiesiog nepastebėjo – tokie dalykai dažnai praslysta pro akis.
Projekto terminą sutrumpino savaite.|Neįmanoma, viskas žlugs.|Susirašysiu, kas būtina, o ką galima atidėti.
Kaimynė paprašė nutildyti muziką.|Ji manęs nekenčia.|Sumažinsiu garsą ir paklausiu, kada jai trukdo labiausiai.
Draugai susitiko be manęs.|Esu jiems nereikalingas.|Galiu pats pakviesti juos kitą savaitę.
Klientas paprašė nuolaidos.|Jis mano, kad mano darbas nieko vertas.|Derėtis įprasta; paaiškinsiu, kas įeina į kainą.
Varžybose likau priešpaskutinis.|Man nėra ko ten daryti.|Užsirašysiu, kas pavyko ir ką treniruoti.`.trim().split('\n');
  const HARDCASES = `
Vadovas pasakė: „Ši dalis silpna“.|Vadovas mano, kad aš silpnas darbuotojas.|Pastaba skirta daliai, kurią galiu perrašyti.
Draugas pasakė, kad šiandien nenori kalbėtis.|Draugystė baigta.|Jis paprašė laiko; paklausiu po poros dienų.
Per tris savaites gavau du atsisakymus dėl darbo.|Manęs niekur nepriims.|Peržiūrėsiu savo gyvenimo aprašymą ir paprašysiu nuomonės.
Kolega susirinkime sakė: „Mes tai jau bandėme“.|Jis specialiai mane menkina.|Paklausiu, kas tada nepavyko.
Vaikas pasakė: „Tu nieko nesupranti“.|Vadinasi, praradau su juo ryšį.|Jam dabar sunku; grįšiu prie pokalbio vakare.
Partnerė atsiduso, kai paklausiau apie savaitgalį.|Jai su manimi nuobodu.|Gal ji pavargusi; paklausiu, ko norėtų.
Gydytoja skubėjo ir pertraukė mane.|Jai mano sveikata nerūpi.|Užsirašysiu klausimus ir paprašysiu minutės jiems.
Mano darbą įvertino „patenkinamai“.|Esu vidutinybė visame kame.|Įvertinimas skirtas šiam darbui; paklausiu kriterijų.
Bendradarbis nepadėkojo už pagalbą.|Mane tik išnaudoja.|Kitą kartą aiškiai pasakysiu, kiek galiu padėti.
Pašnekovas nesijuokė iš mano pokšto.|Įžeidžiau jį.|Paklausiu, ar viskas gerai.
Sąskaitą už šildymą gavau didesnę nei pernai.|Neišgyvensime šios žiemos.|Palyginsiu suvartojimą ir kainą.
Seniai nematytas pažįstamas manęs neatpažino.|Niekas manęs net neįsimena.|Žmonės pamiršta veidus; prisistatysiu.
Komandoje užduotį davė naujokui, ne man.|Manimi nebepasitiki.|Gal jį moko; pasiteirausiu dėl savo užduočių.
Mokytojas grąžino rašinį su daugybe raudonų žymų.|Rašyti nemoku.|Žymos rodo konkrečiai, ką taisyti.
Draugė pasidalijo gera žinia apie paaukštinimą.|Mano gyvenimas stovi vietoje.|Galiu džiaugtis už ją ir atskirai pagalvoti apie savo tikslus.
Svečiai išėjo anksčiau.|Vakaras buvo nevykęs.|Gal rytoj jiems anksti keltis.
Kambariokas nesuplovė indų.|Jis manęs visiškai negerbia.|Aptarsime aiškią tvarką.
Per pamoką vienas mokinys žiovavo.|Mano pamoka niekam tikusi.|Gal jis neišsimiegojo; vienas žiovulys – ne visos klasės įvertinimas.
Užsakovas tris dienas tyli po pasiūlymo.|Jis rado geresnį ir iš manęs juokiasi.|Penktadienį mandagiai pasiteirausiu.
Įstrigau kamštyje prieš skrydį.|Viskas, kelionė žuvusi.|Paskambinsiu ir sužinosiu, kiek dar turiu laiko.
Šeimos nariai aptarė planą be manęs.|Mano nuomonė šeimoje nieko nereiškia.|Pasakysiu, kad noriu dalyvauti.
Instruktorius pakartojo tą pačią pastabą trečią kartą.|Manęs neįmanoma išmokyti.|Paprašysiu parodyti kitaip.
Pardavimai šį mėnesį krito dešimtadaliu.|Verslas pasmerktas.|Patikrinsiu, ar tai sezonas, ar pokytis.
Vyresnysis brolis pasiūlė pagalbą.|Jis mano, kad pats nesusitvarkau.|Gal jis tiesiog nori prisidėti.
Kaimynas pastatė tvorą.|Jis nenori manęs matyti.|Priežasčių gali būti daug; galiu paklausti.
Per vaizdo skambutį man neveikė mikrofonas.|Visi mane laiko nevykėliu.|Gal niekas to nesureikšmino; parašysiu į pokalbį, kad neveikia mikrofonas.
Draugas pavėluoja trečią kartą.|Jis tyčiojasi iš mano laiko.|Pasakysiu, kaip dėl to jaučiuosi, ir susitarsime.
Atlyginimo šiemet nepakėlė.|Esu niekam nereikalingas.|Paklausiu, ką reikėtų pasiekti, ir apsvarstysiu galimybes.
Naujoje grupėje sunkiai įsiterpiu į pokalbį.|Manęs čia nenori.|Pradėsiu nuo vieno žmogaus ir vieno klausimo.
Augalas nuvyto, nors laisčiau.|Aš sugadinu viską, ką liečiu.|Patikrinsiu šviesą ir drenažą.`.trim().split('\n');
  const L_PK = `
Gal ji buvo pavargusi ir tonas nesusijęs su manimi.
Ši klaida parodo, ko man reikia pasimokyti.
Kaip į tai žiūrėčiau po metų?
Ką apie tai pasakytų ramus stebėtojas iš šalies?
Galbūt jis turėjo priežastį, kurios nematau.
Nemalonu, bet dabar žinau, ko jis tikisi.
Vienas nesėkmingas vakaras nėra visa draugystė.
Ką čia vis dėlto galiu pakeisti, o ko ne?
Draugui sakyčiau: tai pataisoma.
Gal jos tylėjimas reiškia, kad ji galvoja.
Atsisakymas skaudina, bet jis apie šią vietą, ne apie visą mane.
Turiu mažai duomenų, kad daryčiau išvadą.
Šis sunkumas rodo, kad man tai svarbu.
Jis galėjo tiesiog nepastebėti žinutės.
Gal tai proga paprašyti aiškesnių nurodymų.
Kitame darbe toks pat priekaištas man padėjo.
Kas čia yra tikra problema, o kas tik mano spėjimas?
Ji kritikavo tekstą, o ne mane.
Nepavykęs bandymas irgi suteikė informacijos.
Gal jam pačiam dabar sunku.
Po savaitės tai greičiausiai atrodys mažiau.
Yra bent du kiti paaiškinimai.
Šį kartą nepasisekė; kitą kartą pasiruošiu kitaip.
Ką galėtų reikšti tas pats įvykis kitą dieną?
Ko iš to galiu pasimokyti, net jei buvo neteisinga?
Jis pasakė šiurkščiai, bet pastaboje yra naudos.
Gal jų kvietimas mane pasieks vėliau – paklausiu.
Nežinau, ką ji galvoja; galiu tik paklausti.
Vėlavimas erzina, bet dabar turiu laiko paskaityti.
Tai viena diena iš daugelio.`.trim().split('\n');
  const L_SU = `
„Nieko nejaučiu, nieko nejaučiu“ – ir šypsausi pro sukąstus dantis.
Stumiu tą mintį šalin ir apsimetu, kad jos nėra.
Nuryju ašaras ir apsimetu, kad viskas puiku.
Sakau „man nesvarbu“, nors viduje verda.
Juokiuosi kartu su visais, kad niekas nepamatytų, jog užgavo.
Įsijungiu televizorių garsiau, kad tik nieko nejausčiau.
Liepiu sau susiimti ir nutaisau akmeninį veidą.
Kai klausia, kas yra, atsakau „nieko“, nors norėčiau verkti.
Laikausi ramiai iš paskutiniųjų, o rankos dreba.
Uždraudžiu sau pykti, nes „suaugę žmonės nepyksta“.
Stengiuosi ištrinti prisiminimą iš galvos.
Greitai keičiu temą, kai tik pradeda graudinti.
Apsimetu užsiėmęs, kad niekas neklaustų apie savijautą.
Įtempiu visą kūną, kad balsas nesudrebėtų.
Sakau sau „nedrįsk liūdėti“.
Nuolat šypsausi svečiams, nors noriu, kad išeitų.
Nutyliu nuoskaudą ir elgiuosi lyg nieko nebūtų.
Kartoju „viskas gerai“ tol, kol pats pavargstu.
Spaudžiu kumščius po stalu ir linksiu.
Neleidžiu sau apie tai net užsiminti.
Vos pajutęs nerimą puolu tvarkytis, kad jo nejausčiau.
Sulaikau kvėpavimą, kad neišsiveržtų atodūsis.
Atsakau mandagiai, nors veidas dega.
Prisiverčiu galvoti apie ką nors kita, bet vis sugrįžtu.
Elgiuosi linksmai, kad niekam nekiltų klausimų.
Paslepiu jaudulį po abejinga mina.
Liepiu sau nebijoti ir dėl to įsitempiu dar labiau.
Nuvalau akis ir sakau, kad kažkas įkrito.
Užgniaužiu džiaugsmą, kad kiti nepavydėtų.
Nieko nerodau, nors viduje viskas suspausta.`.trim().split('\n');
  const L_RU = `
Trečią valandą kartoju galvoje: „Kodėl aš taip pasakiau?“
Vėl ir vėl persuku ginčą ir kuriu naujus atsakymus, bet nieko nedarau.
Guliu lovoje ir iš naujo peržiūriu visas šios dienos klaidas.
Kelintą kartą skaitau tą patį laišką, ieškodamas užuominų.
Visą kelią namo svarstau, ką jis turėjo omenyje.
Klausiu savęs „kodėl man taip visada?“ ir atsakymo neieškau.
Savaitę galvoju apie vieną pastabą ir nieko neklausiu.
Mintis sukasi: „o jeigu, o jeigu, o jeigu…“
Skambinu trečiam draugui papasakoti to paties, bet niekas nesikeičia.
Prausdamasis duše ginčijuosi su žmogumi, kurio ten nėra.
Vis grįžtu prie to, kaip turėjau pasielgti prieš metus.
Analizuoju kiekvieną jos žinutės skyrybos ženklą.
Sėdžiu ir svarstau, ką apie mane galvoja, ir negaliu sustoti.
Kartoju sau „kaip galėjai?“ iki išsekimo.
Vietoj darbo valandą narpliuoju vakarykštį pokalbį.
Naktį pabundu ir tęsiu tą patį svarstymą.
Iš naujo skaičiuoju, kiek kartų jis neatsiliepė, ir ką tai reiškia.
Sudarinėju mintyse vis baisesnes įvykių eigas.
Galvoju apie nesėkmę tol, kol nebeatsimenu, nuo ko pradėjau.
Peržiūriu senas nuotraukas ir vis klausiu, kur suklydau.
Repetuoju pasiteisinimą, kurio niekas neprašė.
Vis iš naujo lyginu save su buvusiu bendraklasiu.
Laukdamas atsakymo mintyse parašau dešimt blogų variantų.
Jau mėnesį grįžtu prie to, ką per šventę pasakė teta.
Svarstau, ar turėjau tylėti, ir rytoj svarstysiu vėl.
Galva ūžia nuo „kodėl“, o jokio „ką daryti“ nėra.
Mintyse vis teisinuosi vadovui, kuris seniai pamiršo.
Pusę dienos galvoju, kaip atrodžiau, kai suklupau.
Vis tikrinu telefoną ir spėlioju, kodėl tyli.
Persuku tą pačią sceną, lyg ji galėtų baigtis kitaip.`.trim().split('\n');
  const L_TN = `
Jei ne dešimtukas, vadinasi, visiškai nepavyko.
Arba sportuoju kasdien, arba iš viso neverta.
Vieną kartą pavėlavau – esu visiškai nepatikimas.
Šventė nebuvo tobula, vadinasi, buvo nesėkmė.
Suvalgiau saldainį – visa sveikesnė savaitė sugadinta.
Jeigu ji man ne geriausia draugė, ji man niekas.
Arba padarau be klaidų, arba geriau nepradėti.
Pamečiau vieną mintį – visas pranešimas buvo blogas.
Jei negaliu skirti valandos, penkios minutės nieko neduos.
Kas ne su manimi, tas prieš mane.
Vienas priekaištas – vadinasi, visas mano darbas nieko vertas.
Praleidau treniruotę, tai visa programa nuėjo veltui.
Jei vaikas negauna puikių pažymių, mokslai ne jam.
Arba jis visada atsiliepia, arba jam visai nerūpiu.
Kambarys nėra idealiai švarus – namuose visiška netvarka.
Antra vieta yra tas pats, kas paskutinė.
Jei nepatinku visiems, nepatinku niekam.
Sugadinau vieną patiekalą – gaminti nemoku visai.
Arba kalbu nepriekaištingai, arba tyliu.
Šiandien pykau – vadinasi, kantrybės neturiu nė kiek.
Arba diena eina tiksliai pagal planą, arba ji niekam tikusi.
Nesupratau vienos pastraipos – vadinasi, visai nesuprantu šio dalyko.
Vienas pamirštas vardadienis – ir visa draugystė nieko verta.
Arba uždirbu daug, arba esu nevykėlis.
Viena dėmė ant marškinių – atrodau kaip apsileidėlis.
Jei reikia pagalbos, vadinasi, visai nesugebu.
Jei negaliu būti pasiekiamas visada, vadinasi, esu joks draugas.
Arba viskas pagal taisykles, arba chaosas.
Pirmas bandymas nepavyko, tad talento neturiu.
Jei ne šis butas, tai bet koks kitas – visiškai blogas.`.trim().split('\n');
  const L_MS = `
Ji tikrai galvoja, kad esu nuobodus.
Jis nusišypsojo – juokiasi iš mano drabužių.
Ji trumpai atsakė, nes mano, kad trukdau.
Vadovas nežiūrėjo į mane – nusprendė, kad netinku.
Jie visi mato, kaip man nesmagu.
Jis tyli, nes manimi nusivylė.
Pardavėjas mano, kad neturiu pinigų.
Ji nepakvietė šokti, nes jai aš bjaurus.
Jie šnabždasi apie mane.
Mokytoja mane laiko tinginiu.
Kaimynai tikrai mano, kad esame triukšminga šeima.
Jis pagalvojo, kad klausimas buvo kvailas.
Ji sutiko tik iš gailesčio.
Treneris mato, kad iš manęs nieko nebus.
Gydytojas mano, kad išsigalvoju.
Kolegos žino, kad nesusitvarkau, tik nesako.
Jis nepaspaudė „patinka“, nes pavydi.
Ji pažiūrėjo į laikrodį – norėjo, kad baigčiau.
Uošvė galvoja, kad nemoku tvarkyti namų.
Jie nusprendė, kad aš per senas šiam darbui.
Draugas mano, kad jį apleidau.
Klientė tikrai įsižeidė, nors nieko nesakė.
Kursiokai mane laiko keistuoliu.
Ji mano, kad pavydžiu.
Jis perskaitė ir neatsakė, nes jam gaila laiko tokiam kaip aš.
Visi autobuse pastebėjo dėmę ir smerkia.
Naujas viršininkas jau susidarė apie mane blogą nuomonę.
Jis atsisėdo toliau, nes aš jam nemalonus.
Ji nusijuokė, nes mano akcentas juokingas.
Jie mane pakvietė tik iš mandagumo.`.trim().split('\n');
  const L_KT = `
Suklydau ataskaitoje – dabar mane atleis ir neturėsiu iš ko gyventi.
Jei susijaudinsiu per pristatymą, karjera baigta.
Skauda galvą – tikriausiai kažkas labai rimto, viskas baigta.
Jei nepavyks interviu, niekada nerasiu darbo.
Vaikas gavo dvejetą – jis niekur neįstos ir liks be ateities.
Pavėlavau sumokėti sąskaitą – tuoj atims butą.
Draugas supyko – liksiu visiškai vienas.
Automobilis keistai užurzgė – variklis žuvo ir liksiu be nieko.
Jei paraudonuosiu, to niekas niekada nepamirš.
Neatsiliepia telefonu – tikrai nutiko nelaimė.
Neišlaikysiu vairavimo egzamino ir niekada nevairuosiu.
Jei šis projektas vėluos, įmonė bankrutuos ir visi liks be darbo.
Išsiunčiau laišką su klaida – reputacija sugriauta visam laikui.
Prastai miegojau – rytoj viską sugadinsiu.
Jei atsisakysiu, daugiau niekas niekada nieko nepasiūlys.
Lietus per vestuves – visa šventė žlugs.
Paskola brangsta – netrukus gyvensime gatvėje.
Vienas neigiamas atsiliepimas – klientų nebebus.
Pamiršau dokumentą – kelionė atšaukta, pinigai dingo.
Jei suklupsiu scenoje, mirsiu iš gėdos.
Vaikas verkia darželyje – liks traumuotas visam gyvenimui.
Praleidau paskaitą – jau nebepasivysiu ir mane išmes.
Šuo nevalgė pusryčių – tikriausiai miršta.
Jei pasakysiu nuomonę, visi nuo manęs nusisuks.
Gavau pastabą – netrukus būsiu pirmas atleidžiamųjų sąraše.
Kompiuteris užstrigo – praradau viską, ką kūriau metus.
Ji paprašė pasikalbėti – vadinasi, skyrybos, ir liksiu be namų ir šeimos.
Suklydau pirmame klausime – egzamino tikrai neišlaikysiu.
Susirgau prieš atostogas – poilsio nebus visus metus.
Jei nespėsiu šiandien, viskas sugrius.`.trim().split('\n');
  const L_AS = `
Komanda pralaimėjo tik dėl manęs.
Vaikas gavo pastabą – tai vien mano kaltė.
Draugas liūdnas – turbūt aš kažką padariau.
Vakarėlis buvo vangus, nes aš nemoku palaikyti pokalbio.
Tėvai susipyko – tai mano kaltė.
Augintinis susirgo, nes aš blogas šeimininkas.
Projektas vėluoja vien todėl, kad esu lėtas.
Jis išėjo iš darbo, nes aš kartą su juo nesutikau.
Svečiui skaudėjo pilvą – tikrai nuo mano sriubos.
Sesuo skiriasi – tai mano kaltė, kad to nesustabdžiau.
Autobusas vėlavo ir pavėlavome visi – reikėjo man tai numatyti.
Kolegė apsiverkė – aš tikriausiai ją įskaudinau.
Grupė negavo finansavimo dėl vienos mano skaidrės.
Vaikas neturi draugų, nes aš jį per mažai lavinau.
Kaimynui nepavyko verslas – gal dėl to, kad nepatariau.
Išvykoje lijo, o idėja buvo mano – sugadinau visiems savaitgalį.
Mama pasijuto vieniša vien todėl, kad vieną vakarą neskambinau.
Treneris nervingas – matyt, dėl to, kaip bėgau aš.
Klientas pasirinko kitą įmonę tik dėl mano balso tono.
Šeima nuobodžiauja – vadinasi, aš blogai organizuoju.
Jis pamiršo raktus, nes aš jam nepriminiau.`.trim().split('\n');
  const part = (list, i) => list.map(l => l.split('|')[i]);
  const quote = list => list.map(t => '„' + t + '“');
  // lygis: [kategorija, kiek imti, bankas]
  const SETS = [
    { cats: [F, A], mix: [[F, 4, part(CASES, 0)], [A, 4, part(CASES, 1)]] },
    { cats: [F, A, R], mix: [[F, 3, part(CASES, 0)], [A, 3, part(CASES, 1)], [R, 2, part(CASES, 2)]] },
    { cats: [PK, SU, RU], mix: [[PK, 3, quote(L_PK)], [SU, 2, L_SU], [RU, 3, L_RU]] },
    { cats: [TN, MS, KT], mix: [[TN, 3, quote(L_TN)], [MS, 3, quote(L_MS)], [KT, 2, quote(L_KT)]] },
    { cats: [TN, MS, KT, AS], mix: [[TN, 2, quote(L_TN)], [MS, 2, quote(L_MS)], [KT, 2, quote(L_KT)], [AS, 2, quote(L_AS)]] },
    { cats: [F, A, R], write: true, mix: [[F, 3, part(HARDCASES, 0)], [A, 3, part(HARDCASES, 1)], [R, 2, part(HARDCASES, 2)]] }
  ];
  const CAT = {
    [F]: 'Faktas – tai, ką galėtų užfiksuoti kamera.', [A]: 'Aiškinimas – tai, ką apie įvykį manai ar spėji.',
    [R]: 'Naudingesnis požiūris – kitas tikėtinas paaiškinimas, kuris neneigia faktų ir padeda veikti.',
    [SU]: 'Slopinimas – jausmo slėpimas ar stūmimas šalin.', [RU]: 'Malimas ratu – ta pati mintis sukasi, o sprendimo nėra.',
    [PK]: 'Perkainojimas – į tą patį įvykį pažiūrima kitaip.', [TN]: 'Viskas arba nieko – vertinimas be vidurio: visiška sėkmė arba visiška nesėkmė.',
    [MS]: 'Minčių skaitymas – spėjimas, ką galvoja kitas, lyg tai būtų žinoma.', [KT]: 'Katastrofizavimas – spėjama, kad ateityje bus blogiausia.',
    [AS]: 'Kaltės prisiėmimas – sau priskiriama kaltė už tai, kas priklauso ne tik nuo tavęs.'
  };
  async function runReappraise(x) {
    const s = SETS[x.level - 1]; let score = 0;
    const items = x.shuffle(s.mix.flatMap(([cat, n, bank], k) => x.draw('k' + x.level + '-' + k, bank, n).map(t => [t, cat])));
    for (let i = 0; i < items.length; i++) {
      const [text, cat] = items[i];
      const p = await x.ask(`<span class="eq-thought">${x.esc(text)}</span>`, s.cats, { correct: s.cats.indexOf(cat), head: `Kortelė ${i + 1} iš ${items.length}: kam priskirtum?` + (s.cats.includes(R) ? ' Aiškinimas – spėjimas, priimtas kaip tiesa; naudingesnis požiūris – kita tikėtina galimybė ar žingsnis.' : ''), why: CAT[cat] });
      if (p === s.cats.indexOf(cat)) score++;
    }
    let own = false;
    if (s.write) {
      await new Promise(res => {
        x.clear(); x.p('Dabar savo pavyzdys. Parašyk vieną nemalonią mintį ir bent vieną kitą galimą paaiškinimą. Tekstas neišsaugomas.', 'sr-head');
        const a = x.el('input', { type: 'text' }), b = x.el('input', { type: 'text' });
        x.add(x.el('label', { class: 'f' }, 'Mintis', a), x.el('label', { class: 'f' }, 'Kaip dar galima į tai pažiūrėti?', b));
        const msg = x.p('', 'note');
        const ok = x.btn('Baigti', () => { if (x.unsure([a.value, b.value], msg)) return; own = !!b.value.trim(); res(); }); x.row(ok);
        x.auto(() => !a.value ? { fill: a, value: 'mintis' } : !b.value ? { fill: b, value: 'kitas požiūris' } : ok);
      });
    }
    x.done({ score, total: items.length, label: `Teisingai priskirta ${score} iš ${items.length}`, note: own ? 'Savo perkainojimą užsirašyk – kitą kartą jį bus lengviau rasti.' : 'Perkainojimas nereiškia „galvok pozityviai“: naujas paaiškinimas turi būti tikėtinas.' });
  }

  /* ---------- 4. Dėmesingas kvėpavimas ---------- */
  async function rate(x, q) {
    return new Promise(res => {
      x.clear(); x.p(q, 'sr-q');
      const r = x.el('input', { type: 'range', min: '0', max: '10', value: '5', 'aria-label': q }); const out = x.el('div', { class: 'sr-stage' }, '5');
      r.oninput = () => out.textContent = r.value;
      x.add(out, r, x.el('p', { class: 'note' }, '0 – visai ramu, 10 – labai įtempta.'));
      const ok = x.btn('Toliau', () => res(+r.value)); x.row(ok); x.auto(() => ok);
    });
  }
  async function runBreath(x) {
    const L = x.level, [inh, exh, total] = [[4, 4, 60], [4, 5, 90], [4, 6, 120], [4, 6, 180], [5, 7, 240], [5, 7, 300]][L - 1];
    const cycles = Math.floor(total / (inh + exh));
    const before = await rate(x, 'Kokia įtampa dabar?');
    x.clear();
    x.p(`${x.form(cycles, 'kvėpavimas', 'kvėpavimai', 'kvėpavimų')}: įkvėpk ${inh} s, iškvėpk ${exh} s. Kiekvieną kartą <b>iškvėpdamas</b> paspausk mygtuką. Kvėpuok be pastangų; jei svaigsta galva – sustok ir kvėpuok įprastai.`);
    const circle = x.el('div', { class: 'eq-circle' + (L === 6 ? ' plain' : '') }), word = x.el('b', null, 'Pasiruošk');
    x.add(x.el('div', { class: 'eq-breath' }, circle, word));
    const info = x.p('', 'sr-head');
    let phase = '', tapped = false, hits = 0, stop = false, quit; const quitting = new Promise(res => { quit = res; });
    const tap = x.btn('Iškvėpiau', () => { if (phase === 'out' && !tapped) { tapped = true; hits++; tap.classList.add('alt'); } }, 'iq-match');
    const end = x.btn('Baigti anksčiau', () => { stop = true; quit(); }, 'alt');
    x.row(tap); x.row(end);
    end.scrollIntoView({ block: 'nearest' });
    x.auto(() => phase === 'out' && !tapped ? tap : null);
    await x.wait(1500);
    let c = 0;
    for (; c < cycles && !stop; c++) {
      info.textContent = L >= 5 ? 'Skaičiuok kvėpavimus mintyse.' : `${c + 1} iš ${cycles}`;
      phase = 'in'; word.textContent = 'Įkvėpk'; circle.style.transition = `transform ${inh / x.speed}s linear`; circle.style.transform = 'scale(1)'; await Promise.race([x.wait(inh * 1000), quitting]); if (stop) break;
      tapped = false; tap.classList.remove('alt'); phase = 'out'; word.textContent = 'Iškvėpk'; circle.style.transition = `transform ${exh / x.speed}s linear`; circle.style.transform = 'scale(.45)'; await Promise.race([x.wait(exh * 1000), quitting]);
    }
    phase = '';
    const after = await rate(x, 'O dabar kokia įtampa?');
    x.done({ score: hits, total: Math.max(c, 1), label: `Įtampa prieš: ${before}, po: ${after}`, note: `Pažymėti iškvėpimai: ${hits} iš ${c}. Jei įtampa nepakito ar padidėjo – tai irgi naudinga žinoti; šis būdas tinka ne visiems.` });
  }

  /* ---------- 5. Išraiškingas rašymas ---------- */
  const PROMPTS = [
    [
      "Parašyk apie šiandienos įvykį, kuris labiausiai įstrigo: kas nutiko ir ką jautei.",
      "Aprašyk akimirką, kai šiandien pajutai stipresnį jausmą.",
      "Kas šiandien tave nustebino ir kaip į tai sureagavai?",
      "Parašyk apie pokalbį, kurį šiandien prisimeni geriausiai.",
      "Kas šiandien pareikalavo daugiausia jėgų?",
      "Aprašyk šios dienos smulkmeną, už kurią esi dėkingas ar dėkinga.",
      "Kokia buvo tavo ryto nuotaika ir kas ją pakeitė?",
      "Parašyk apie šiandienos sprendimą ir kaip jauteisi jį priimdamas.",
      "Kas šiandien erzino, ir kas už to susierzinimo galėjo slypėti?",
      "Aprašyk vietą, kurioje šiandien jauteisi ramiausiai.",
      "Ko šiandien norėjosi, bet neįvyko?",
      "Jei šiandienai reikėtų pavadinimo, koks jis būtų ir kodėl?"
    ],
    [
      "Aprašyk dalyką, kuris pastaruoju metu neduoda ramybės: ką apie jį galvoji ir jauti.",
      "Parašyk apie rūpestį, kurį vis atidedi aptarti.",
      "Kas šią savaitę labiausiai kelia įtampą?",
      "Aprašyk sprendimą, dėl kurio dvejoji: kas traukia į vieną ir į kitą pusę.",
      "Parašyk apie darbą ar mokslus: kas juose dabar sunkiausia.",
      "Kurie santykiai su kitu žmogumi tau dabar kelia nerimą ir kodėl?",
      "Aprašyk baimę, kuri sugrįžta, ir kada ji pasirodo.",
      "Parašyk, ko pastaruoju metu pritrūksta: laiko, poilsio, aiškumo?",
      "Kas atrodo neteisinga, ir ką dėl to jauti?",
      "Aprašyk rūpestį taip, lyg pasakotum jį patikimam draugui.",
      "Pagalvok apie dabartinį rūpestį: ką jame gali pakeisti, o ko ne?",
      "Kaip didžiausias dabartinis rūpestis veikia tavo miegą, nuotaiką ar santykius?"
    ],
    [
      "Parašyk apie situaciją, po kurios liko nepasakytų žodžių.",
      "Parašyk laišką, kurio nesiųsi, žmogui, ant kurio pyksti.",
      "Parašyk padėką, kurios niekada neištarei.",
      "Prisimink nelengvą pokalbį: ką norėtum pasakyti sau prieš jį?",
      "Aprašyk ginčą: ką pasakei, ką nutylėjai ir kodėl.",
      "Parašyk atsiprašymą, kuriam dar neatėjo laikas.",
      "Ko norėtum paklausti žmogaus, su kuriuo nebebendrauji?",
      "Aprašyk atvejį, kai sutikai, nors norėjai atsisakyti.",
      "Ką pasakytum, jei žinotum, kad būsi tikrai išklausytas ar išklausyta?",
      "Parašyk apie nuoskaudą: kas tiksliai užgavo.",
      "Prisimink sunkią akimirką: kokio žodžio iš kito žmogaus tada labiausiai reikėjo?",
      "Aprašyk, kaip vienas nelengvas pokalbis galėtų vykti šiandien."
    ],
    [
      "Grįžk prie vieno rūpesčio: kas jame tau svarbiausia ir kodėl?",
      "Kuri tavo vertybė šiuo metu, atrodo, pažeista ar apleista?",
      "Parašyk apie pasirinkimą, kuris parodė, kas tau brangu.",
      "Aprašyk, kas pastaruoju metu suteikė tau prasmės jausmą.",
      "Ką norėtum prisiminti apie šį laikotarpį po dešimties metų?",
      "Kokio gyvenimo dalies norėtum skirti daugiau dėmesio ir kas trukdo?",
      "Parašyk, kuo didžiuojiesi, nors niekas to nematė.",
      "Aprašyk, ką apie save sužinojai iš vieno rūpesčio.",
      "Kas tau padeda, kai sunku, ir ką tai sako apie tavo poreikius?",
      "Parašyk apie žmogų, kurio pavyzdys tau svarbus, ir kodėl.",
      "Pagalvok apie dabartinį sunkumą: ką jame saugai ar gini?",
      "Jei galėtum pakeisti vieną dalyką, koks jis būtų ir ko tam reikėtų?"
    ],
    [
      "Aprašyk sunkų įvykį, jei jauti, kad jau gali apie jį rašyti: kas pasikeitė po jo?",
      "Parašyk apie netektį ar pabaigą: ką ji atėmė ir kas liko.",
      "Aprašyk pokytį, kurio nesirinkai, ir kaip prie jo taikeisi.",
      "Kokį sunkų laikotarpį jau perėjai ir kas tau tada padėjo?",
      "Parašyk apie nesėkmę, kuri vėliau atrodė kitaip.",
      "Prisimink sunkų įvykį: ką tada supratai apie žmones aplink save?",
      "Prisimink sunkų įvykį: kas iš jo tebėra neišspręsta?",
      "Parašyk, ką norėtum pasakyti anuometiniam sau.",
      "Kaip pasikeitė tavo prioritetai po sunkaus įvykio?",
      "Aprašyk akimirką, kai pajutai, kad pamažu darosi lengviau.",
      "Prisimink sunkią patirtį: ko iš jos nenorėtum pasiimti toliau?",
      "Prisimink sunkų laikotarpį: kokia pagalba tau tada būtų praversusi?"
    ],
    [
      "Parašyk tą pačią istoriją iš dviejų požiūrio taškų: kaip ją patyrei ir kaip ją matytų geranoriškas stebėtojas.",
      "Aprašyk nesutarimą savo akimis, o paskui – kito žmogaus akimis.",
      "Parašyk apie savo klaidą kaip kaltintojas, o tada kaip teisingas draugas.",
      "Aprašyk sprendimą taip, kaip jį vertinai tada ir kaip vertini dabar.",
      "Parašyk istoriją kaip faktų sąrašą, o paskui – su jausmais: kuo skiriasi?",
      "Kaip tą patį įvykį papasakotų vaikas, kuris viską matė?",
      "Aprašyk rūpestį dabartinio savęs ir savęs po penkerių metų akimis.",
      "Parašyk, ką tikriausiai jautė kitas žmogus – ir pasižymėk, kas čia tik spėjimas.",
      "Aprašyk konfliktą taip, kad abi pusės atrodytų turinčios priežasčių.",
      "Parašyk apie nesėkmę kaip apie pamoką, neneigdamas skausmo.",
      "Aprašyk tą pačią dieną kaip sunkiausią ir kaip pamokančią.",
      "Pasirink vieną savo istoriją: kaip ją norėtum pasakoti kada nors vėliau?"
    ]
  ];
  async function runWriting(x) {
    const L = x.level, mins = [3, 5, 8, 10, 15, 20][L - 1];
    const before = await rate(x, 'Kokia įtampa dabar?');
    let words = 0;
    await new Promise(res => {
      x.clear(); x.p(x.draw('temos' + L, PROMPTS[L - 1], 1)[0], 'sr-q');
      x.p(`${mins} min. rašyk be sustojimo, nesirūpink klaidomis. <b>Tekstas niekur nesiunčiamas ir neišsaugomas</b> – uždarius jis dingsta. Jei pasidaro per sunku, sustok.`, 'note');
      const ta = x.el('textarea', { 'aria-label': 'Tavo tekstas' }), cnt = x.el('p', { class: 'note' }, 'Žodžių: 0');
      const count = () => { words = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; cnt.textContent = 'Žodžių: ' + words; };
      ta.oninput = count;
      let ended = false; const finish = () => { if (ended) return; ended = true; count(); ta.value = ''; t.stop(); res(); };
      const t = x.countdown(mins * 60, finish, 'Liko');
      x.add(ta, cnt);
      const msg = x.p('', 'note');
      const end = x.btn('Baigiau', () => { if (x.unsure(ta.value, msg)) return; finish(); }); x.row(end);
      x.auto(() => ta.value ? end : { fill: ta, value: 'Šiandien jaučiuosi įvairiai ir bandau tai užrašyti' });
    });
    const after = await rate(x, 'O dabar kokia įtampa?');
    x.done({ label: `${x.form(words, 'žodis', 'žodžiai', 'žodžių')}; įtampa prieš ${before}, po ${after}`, note: 'Tekstas ištrintas. Iškart po rašymo kartais jaučiamasi liūdniau – tai gali praeiti, bet jei sunkumas laikosi, pasikalbėk su žmogumi ar paskambink į pagalbos liniją.' });
  }

  /* ---------- 6. Atjauta sau ---------- */
  // [situacija, jausmas, bendrumas, žingsnis] – tinkami sakiniai; netinkami imami iš bendrų sąrašų
  const MILD = `
Pavėlavai į susitikimą.|Man dabar gėda ir apmaudu.|Pavėluoti pasitaiko kiekvienam.|Atsiprašysiu ir kitą kartą išeisiu anksčiau.
Vakarienė svečiams nepavyko.|Jaučiu nusivylimą – labai stengiausi.|Naujas patiekalas ne visada pavyksta, taip būna visiems.|Pasijuoksiu, užsakysime ką nors, o receptą išbandysiu dar kartą.
Pamiršai pažįstamo vardą.|Man nepatogu.|Vardai daugeliui išsprūsta.|Atsiprašysiu, paklausiu dar kartą ir užsirašysiu.
Sudaužei mėgstamą puodelį.|Man gaila, jis buvo brangus prisiminimais.|Daiktai dūžta kiekvienuose namuose.|Surinksiu šukes atsargiai ir leisiu sau paliūdėti.
Išsiuntei laišką be priedo.|Susinervinau.|Šitaip nutinka labai daug kam.|Išsiųsiu dar kartą su trumpu atsiprašymu.
Praleidai treniruotę.|Jaučiu apmaudą.|Planai daugeliui kartais sugriūva.|Rytoj nueisiu nors pasivaikščioti.
Supainiojai susitikimo laiką.|Esu sutrikęs ar sutrikusi.|Laikus supainioja daug žmonių.|Parašysiu, atsiprašysiu ir pasiūlysiu naują laiką.
Prisvilo pietūs.|Pikta, kad sugaišau.|Prie viryklės užsimiršta daugelis.|Padarysiu paprastą užkandį ir kitą kartą nusistatysiu laikmatį.
Parašei žinutėje klaidą ir pastebėjai per vėlai.|Šiek tiek gėda.|Klaidų žinutėse pasitaiko visiems.|Jei reikia, pataisysiu viena eilute ir paleisiu.
Nespėjai į autobusą.|Susierzinau.|Ne aš vienas ar viena šiandien į jį nespėjau.|Paskambinsiu, kad vėluosiu, ir sulauksiu kito.
Pamiršai nupirkti, ko prašė namiškiai.|Apmaudu, kad juos nuvyliau.|Ką nors iš sąrašo pamiršta kiekvienas.|Pasakysiu tiesiai ir užsuksiu vėliau arba rytoj.
Per pamoką ar kursus atsakei neteisingai.|Kaista veidas.|Klausdami ir klysdami mokosi visi.|Pasižymėsiu teisingą atsakymą.
Netyčia įsiterpei, kai kitas kalbėjo.|Jaučiuosi nemaloniai.|Pokalbyje taip nutinka daugeliui.|Pasakysiu „atsiprašau, tęsk“ ir išklausysiu.
Augalas namie nudžiūvo.|Man liūdna.|Augalus prižiūrėti ne visiems pavyksta iš karto.|Pasidomėsiu, ko jam reikėjo, prieš sodindamas kitą.
Išpylei kavą ant dokumentų.|Susinervinau.|Išlieti gėrimą gali kiekvienas.|Nusausinsiu, o svarbiausią lapą atspausdinsiu iš naujo.
Praleidai draugo gimtadienį.|Man gėda ir gaila.|Datas pamiršta daug žmonių.|Paskambinsiu šiandien ir nuoširdžiai pasveikinsiu.
Užmigai nepadaręs ar nepadariusi žadėto darbo.|Ryte apėmė nerimas.|Nuovargis nugali daugelį.|Parašysiu, kada tiksliai atliksiu, ir pradėsiu nuo mažos dalies.
Automobilį pastatei ne vietoje ir gavai baudą.|Pikta ant savęs.|Ženklų nepastebi daug vairuotojų.|Sumokėsiu ir kitą kartą apsidairysiu.
Žaidžiant su vaiku trūko kantrybė.|Man apmaudu, kad pakėliau balsą.|Tėvams ir globėjams taip nutinka.|Atsiprašysiu vaiko ir padarysime pertraukėlę.
Neprisiminei slaptažodžio ir užrakinai paskyrą.|Erzina.|Slaptažodžius pamiršta visi.|Atkursiu jį ir įsidiegsiu patikimą slaptažodžių tvarkyklę.
Pristatyme buvo rašybos klaida ekrane.|Nesmagu.|Skaidrėse klaidų praslysta daug kam.|Pataisysiu failą, o klausytojams nieko dramatiško nereikia.
Atsakei šiurkščiau, nei norėjai.|Jaučiu kaltę.|Pavargus aštresnis tonas išsprūsta daugeliui.|Atsiprašysiu už toną ir pasakysiu, ko norėjau.
Nepavyko sutaisyti daikto pačiam ar pačiai.|Jaučiuosi bejėgis ar bejėgė.|Ne viską moka kiekvienas.|Paprašysiu pagalbos arba pakviesiu meistrą.
Vėl atidėjai nemalonų skambutį.|Įtampa ir truputis gėdos.|Atidėlioja labai daug žmonių.|Užsirašysiu pirmą sakinį ir paskambinsiu iki pietų.`.trim().split('\n').map(l => l.split('|'));
  const HARD_SITS = `
Per pristatymą užmiršai, ką norėjai pasakyti.|Širdis daužosi, man nepatogu.|Daug kalbėtojų kartais pameta mintį.|Kitą kartą pasidėsiu trumpą planą ant lapo.
Sukėlei konfliktą su artimu žmogumi.|Man skaudu ir jaučiu kaltę.|Artimi žmonės kartais susipyksta, tai žmogiška.|Nurimsiu, atsiprašysiu už savo dalį ir išklausysiu.
Nepavyko egzaminas, kuriam ilgai ruošeisi.|Jaučiu nusivylimą ir nuovargį.|Daug žmonių išlaiko ne iš pirmo karto.|Pailsėsiu, tada peržiūrėsiu, kur pritrūko, ir bandysiu vėl.
Vėl sulaužei sau duotą pažadą anksčiau eiti miegoti.|Susierzinau ant savęs.|Keisti įpročius sunku daugumai.|Sumažinsiu žingsnį: šiandien tik penkiolika minučių anksčiau.
Gavai atsisakymą po darbo pokalbio.|Man liūdna, labai tikėjausi.|Atsisakymų gauna beveik visi ieškantys darbo.|Paprašysiu atsiliepimo ir išsiųsiu dar vieną paraišką, kai atsigausiu.
Darbe padarei klaidą, kuri kainavo pinigų.|Išsigandau ir man gėda.|Profesionalai irgi klysta.|Tuoj pasakysiu atsakingam žmogui ir pasiūlysiu, kaip taisyti.
Pamiršai svarbią artimajam datą, ir jis įsiskaudino.|Gaila, kad jį įskaudinau.|Net mylintys žmonės kartais pamiršta.|Atsiprašysiu be pasiteisinimų ir surasiu laiko kartu.
Projektas, kurį vedei, žlugo.|Jaučiu tuštumą ir apmaudą.|Nemaža dalis sumanymų nepavyksta.|Užsirašysiu tris pamokas ir pasikalbėsiu su komanda.
Supratai, kad ilgai neskyrei dėmesio senam draugui.|Jaučiu ilgesį ir kaltę.|Ryšiai susilpnėja daugeliui, kai gyvenimas užgriūva.|Parašysiu trumpą žinutę šiandien.
Netekai kantrybės su senu tėvu ar sena mama.|Man skaudu dėl savo tono.|Artimuosius slaugantys ir jiems padedantys žmonės dažnai pavargsta.|Atsiprašysiu ir pagalvosiu, kas galėtų padėti man.
Nepavyko mesti žalingo įpročio.|Nusivyliau savimi.|Daugeliui prireikia ne vieno bandymo.|Aptarsiu su gydytoju ar specialistu, kokia pagalba yra.
Viešai pasakei nesąmonę ir žmonės nusijuokė.|Gėda, norisi dingti.|Kiekvienas yra kada nors taip apsijuokęs.|Šyptelėsiu, pasitaisysiu ir kalbėsiu toliau.
Nespėjai užbaigti darbo iki termino.|Jaučiu spaudimą ir kaltę.|Terminus praleidžia daug žmonių.|Iš anksto pranešiu, kas padaryta ir kada bus likusi dalis.
Vaikas pasakė, kad niekada jo neišklausai.|Man skaudu tai girdėti.|Tėvams tokių žodžių tenka išgirsti dažnai.|Paklausiu, kada jam geriausia pasikalbėti, ir išjungsiu telefoną.
Išleidai daugiau, nei galėjai.|Jaučiu nerimą.|Su pinigais suklysta daug kas.|Surašysiu išlaidas ir, jei reikia, kreipsiuosi konsultacijos.
Neišdrįsai užstoti kolegos.|Gėda, kad tylėjau.|Sustingti tokią akimirką žmogiška.|Šiandien pasakysiu kolegai, kad mačiau ir palaikau.
Tave atstūmė žmogus, kuris tau patiko.|Skauda ir liūdna.|Atstūmimą patiria beveik kiekvienas.|Leisiu sau paliūdėti ir susitiksiu su draugais.
Sportuodamas susižeidei per savo skubėjimą.|Pikta ir apmaudu.|Traumų pasitaiko daug kam.|Laikysiuosi gydytojo nurodymų ir grįšiu pamažu.
Po ilgos pertraukos darbas ar mokslai sekasi sunkiai.|Jaučiuosi pasimetęs ar pasimetusi.|Įsivažiuoti po pertraukos sunku daugeliui.|Susiplanuosiu mažas dalis ir paklausiu, ko nežinau.
Draugas patikėjo paslaptį, o tu netyčia ją išdavei.|Labai gėda ir baisu, kad jį praradau.|Net patikimi žmonės kartais prasitaria.|Pasakysiu jam tiesą ir atsiprašysiu.
Turėjai viskuo pasirūpinti, bet susirgai ir nuvylei kitus.|Man apmaudu ir neramu.|Ligos sutrikdo visų planus.|Paprašysiu, kad kas nors pavaduotų, ir ilsėsiuosi.
Kritika tavo kūrybai pasirodė labai skaudi.|Jaučiu nuoskaudą.|Kritika skaudina beveik visus kuriančius.|Palauksiu dieną, tada pasiimsiu vieną naudingą pastabą.
Ilgai rengtas sumanymas sulaukė abejingumo.|Jaučiu nusivylimą.|Daug gerų sumanymų iš pradžių lieka nepastebėti.|Paklausiu dviejų žmonių, ko trūksta, ir nuspręsiu, ar tęsti.
Per šventę pasakei dalyką, kuris įskaudino giminaitį.|Gaila ir nesmagu.|Žodžiai išsprūsta daugeliui.|Paskambinsiu ir atsiprašysiu atskirai.
Tris savaites atidėliojai svarbų dokumentą, ir dabar skubi.|Panika ir pyktis ant savęs.|Su nemaloniais popieriais delsia daugelis.|Išskaidysiu į tris žingsnius ir pradėsiu nuo pirmo.
Pralaimėjai rungtynes dėl savo klaidos.|Gėda prieš komandą.|Lemiamų klaidų daro ir geriausi žaidėjai.|Pripažinsiu, padėkosiu komandai ir per treniruotę tą vietą pakartosiu.
Pastebėjai, kad kelias dienas buvai irzlus su visais.|Jaučiu nuovargį ir kaltę.|Pervargus taip būna daugeliui.|Skirsiu vakarą poilsiui ir pasakysiu artimiesiems, kas vyksta.
Tavęs nepriėmė į norimą programą ar mokyklą.|Man labai liūdna.|Konkursuose daug gerų kandidatų lieka už borto.|Pasidomėsiu kitais keliais ir kitų metų reikalavimais.
Verslo ar darbo pokalbyje sutrikai ir nieko neatsakei.|Kaista veidas, pykstu ant savęs.|Netikėtas klausimas sutrikdo daugelį.|Atsiųsiu atsakymą raštu tą pačią dieną.
Nepamatei, kad artimam žmogui buvo sunku.|Širdį spaudžia kaltė.|Kitų vidinės būsenos dažnai nematyti.|Dabar paklausiu, kaip jis, ir išklausysiu.
Sugadinai skolintą daiktą.|Man nepatogu ir gėda.|Nelaimių su skolintais daiktais pasitaiko.|Pasakysiu savininkui ir pasiūlysiu atlyginti.
Neišlaikei vairavimo egzamino trečią kartą.|Nusivylimas ir gėda.|Daug kam prireikia kelių bandymų.|Paimsiu kelias pamokas būtent toms vietoms.
Atsisakei pagalbos ir dabar nebepajėgi.|Jaučiuosi perkrautas ar perkrauta.|Prašyti pagalbos sunku daugeliui.|Pasakysiu vienam žmogui, ko konkrečiai man reikia.
Gavai prastą metinį įvertinimą.|Skaudu ir neramu.|Prastesnių metų turi daugelis.|Paprašysiu pavyzdžių ir susitarsiu dėl vieno tikslo.
Vėl susipykai dėl tos pačios temos.|Nuovargis ir bejėgiškumas.|Pasikartojantys ginčai būdingi daugeliui porų ir šeimų.|Pasiūlysiu aptarti ramiu metu arba kartu kreiptis pagalbos.
Supratai, kad ilgai klydai gindamas savo nuomonę.|Nesmagu pripažinti.|Klysti, net kai esi tikras, yra žmogiška.|Pasakysiu, kad persigalvojau, ir padėkosiu už argumentus.`.trim().split('\n').map(l => l.split('|'));
  const BAD = [
   [
    "Aš visada viską sugadinu.",
    "Esu tiesiog niekam tikęs.",
    "Tik kvailys taip galėjo.",
    "Man niekada niekas nepavyksta.",
    "Kaip aš savęs nekenčiu.",
    "Aš beviltiškas atvejis.",
    "Su manimi kažkas negerai.",
    "Nieko geresnio iš manęs ir nesitikėk."
   ],
   [
    "Nieko tokio, nė kiek nerūpi.",
    "Nieko nejaučiu ir nejausiu.",
    "Viskas puiku, nėra ko kalbėti.",
    "Man visai nesvarbu.",
    "Tegul, man tas pats.",
    "Nėra čia dėl ko jaustis.",
    "Apsimesiu, kad nieko nebuvo.",
    "Stiprūs žmonės dėl to nesuka galvos."
   ],
   [
    "Tik man taip nutinka.",
    "Visi kiti su tuo susitvarko lengvai.",
    "Normalūs žmonės tokių klaidų nedaro.",
    "Aš vienintelis toks nevykęs.",
    "Kitiems viskas sekasi, o man ne.",
    "Niekas kitas taip nesusimautų.",
    "Visi aplink gyvena be klaidų.",
    "Tokio dalyko dar niekam nėra buvę."
   ],
   [
    "Kalti visi, tik ne aš.",
    "Kiti dar blogesni už mane.",
    "Tai pasaulis prieš mane.",
    "Jie patys prisiprašė.",
    "Sistema kalta, man nėra ko mokytis.",
    "Žmonės per jautrūs, tai jų bėda.",
    "Jei ne kiti, nieko nebūtų nutikę.",
    "Visi taip daro ir dar blogiau."
   ],
   [
    "Taip man ir reikia, graušiu save visą vakarą.",
    "Nubausiu save – jokio poilsio.",
    "Kartosiu sau, koks esu blogas, kol įsiminsiu.",
    "Dirbsiu visą naktį, kad užsitarnaučiau atleidimą.",
    "Atimsiu iš savęs viską, kas malonu.",
    "Lyginsiu save su geriausiais, kol bus gėda.",
    "Neleisiu sau apie nieką kita galvoti.",
    "Visiems papasakosiu, koks aš netikęs."
   ],
   [
    "Daugiau niekada tuo neužsiimsiu.",
    "Mesiu viską.",
    "Nuo šiol tokių progų vengsiu.",
    "Neverta nė bandyti taisyti.",
    "Dingsiu ir niekam neatsakinėsiu.",
    "Tegul tvarkosi kas nori, aš pasitraukiu.",
    "Lauksiu, kol viskas savaime pasimirš.",
    "Atsisakysiu visų panašių planų."
   ]
  ];
  async function runCompassion(x) {
    const L = x.level, n = L <= 2 ? 2 : 3; let score = 0, total = 0;
    const bank = L <= 2 ? MILD : L <= 4 ? HARD_SITS : MILD.concat(HARD_SITS);
    const sits = x.draw('sit' + L, bank, n).map(t => [t[0], [t[1], BAD[0], BAD[1]], [t[2], BAD[2], BAD[3]], [t[3], BAD[4], BAD[5]]]
      .map((g, k) => k ? [g[0], x.sample(g[1], 1)[0], x.sample(g[2], 1)[0]] : g));
    const heads = ['1. Pastebiu, kas vyksta', '2. Ne aš vienas', '3. Gerumas ir kitas žingsnis'];
    for (let i = 0; i < n; i++) {
      await new Promise(res => {
        x.clear(); x.p(`Situacija ${i + 1} iš ${n}`, 'sr-head'); x.p(x.esc(sits[i][0]), 'sr-q');
        x.p('Sudėk atsakymą sau taip, kaip atsakytum geram draugui: po vieną sakinį iš kiekvienos dalies.', 'note');
        const chosen = [null, null, null]; const groups = [];
        for (let g = 0; g < 3; g++) {
          const good = sits[i][g + 1][0]; const opts = x.shuffle(sits[i][g + 1]);
          x.add(x.el('h3', null, heads[g]));
          const btns = opts.map(o => { const b = x.el('button', { type: 'button', class: 'sr-opt', 'aria-pressed': 'false' }, o); b.onclick = () => { chosen[g] = o; btns.forEach(z => { z.classList.toggle('sel', z === b); z.setAttribute('aria-pressed', String(z === b)); }); }; return b; });
          x.add(x.el('div', { class: 'sr-opts' }, btns)); groups.push({ good, opts, btns });
        }
        const msg = x.p('', 'note');
        const check = x.btn('Tikrinti', () => {
          if (chosen.includes(null)) { msg.textContent = 'Pasirink po vieną sakinį kiekvienoje dalyje.'; return; }
          let ok = 0; groups.forEach((g, k) => { total++; if (chosen[k] === g.good) { ok++; score++; } g.btns.forEach((b, j) => { b.disabled = true; b.classList.remove('sel'); if (g.opts[j] === g.good) b.classList.add('ok'); else if (g.opts[j] === chosen[k]) b.classList.add('no'); }); });
          check.remove(); msg.remove();
          x.p(`<b>${ok} iš 3.</b> Atjauta sau – tai pripažinti jausmą (neperdėti ir neneigti), prisiminti, kad klysta visi, ir pasirinkti palaikantį, bet atsakingą žingsnį.`, 'sr-fb');
          const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx);
        });
        x.row(check);
        x.auto(() => { const g = groups.findIndex((q, k) => chosen[k] !== q.good); return g >= 0 ? groups[g].btns[groups[g].opts.indexOf(groups[g].good)] : check; });
      });
    }
    if (L === 6) {
      await new Promise(res => {
        x.clear(); x.p('O dabar parašyk 2–3 sakinius sau apie tikrą savo situaciją. Tekstas neišsaugomas.', 'sr-q');
        const ta = x.el('textarea', { 'aria-label': 'Mano atsakymas sau' }); x.add(ta);
        const msg = x.p('', 'note');
        const ok = x.btn('Baigti', () => { if (x.unsure(ta.value, msg)) return; ta.value = ''; res(); }); x.row(ok); x.auto(() => ta.value ? ok : { fill: ta, value: 'Man sunku, ir tai suprantama.' });
      });
    }
    x.done({ score, total, label: `Atjaučiančių pasirinkimų: ${score} iš ${total}`, note: 'Rinkis sakinį, kurį pasakytum geram draugui. Jei sunku, lik šiame lygyje ir pabandyk dar kartą.' });
  }

  const S = {
    frat: { ref: 'Frattaroli (2006), Psychological Bulletin', url: PM(17073523), title: 'Experimental disclosure and its moderators: a meta-analysis', says: '146 atsitiktinių imčių tyrimai: rašymas ar pasakojimas apie asmeniškus išgyvenimus veiksmingas, bet vidutinis efektas labai mažas (r = 0,075).' },
    webb: { ref: 'Webb, Miles, Sheeran (2012), Psychological Bulletin', url: PM(22582737), title: 'Dealing with feeling: a meta-analysis of the effectiveness of strategies derived from the process model of emotion regulation', says: '306 palyginimai: požiūrio keitimas turėjo mažą–vidutinį poveikį (d = 0,36), išraiškos slopinimas – mažą, o mėginimas negalvoti ar nejausti nepadėjo.' }
  };

  window.SR.page({
    id: 'eq',
    warnings: [window.SR_HELP],
    intro: 'Šeši būdai mokytis pastebėti, įvardyti ir valdyti emocijas: nuo veido išraiškų iki švelnesnio kalbėjimo su savimi.',
    honest: '<b>Sąžiningai.</b> „Emocinis intelektas“ matuojamas įvairiais ir tarpusavyje nesutampančiais būdais. Čia <b>nėra testo ir nebus jokio „tavo EQ“ skaičiaus</b>, ir puslapis nežada jo pakelti. Lavini konkrečius įgūdžius; rezultatai rodo tik tai, kaip sekėsi pratimas.',
    howto: '<h2>Kaip naudotis</h2><ol><li>Pradėk nuo to, ko dabar reikia: įtampai – kvėpavimas, savikritikai – atjauta sau, painiavai – įvardijimas.</li><li>Po pratimo pastebėk, kaip jautiesi. Jei kuris nors būdas blogina savijautą – jo nenaudok.</li><li>Žymėk 14 dienų planą.</li></ol><p>Susiję žaidimai: <a href="index.html#emocijos">emocijų atpažinimas</a>, <a href="index.html#situacijos">situacijos</a>.</p>',
    methods: [
      {
        id: 'veidai', title: 'Emocijų atpažinimas iš veido', sub: 'Pastebėti antakius, akis, burną – ir prisiminti, kad tai tik užuomina.', evidence: 'l',
        evidenceWhy: 'Viename nedideliame tyrime po kompiuterinės treniruotės dalis atpažinimo rodiklių pagerėjo, bet tiesiogiai lyginant grupes reikšmingai skyrėsi tik neutralių veidų atpažinimo greitis. Ar tai padeda bendrauti – netirta, o ryšys tarp veido ir emocijos nėra vienareikšmis.',
        what: '<p>Veido išraiška – vienas iš signalų, ką žmogus gali jausti. Šiame pratime mokaisi atkreipti dėmesį į tris sritis: <b>antakius, akis ir burną</b>.</p><p>Svarbu: mokslininkų apžvalga rodo, kad <b>vien iš veido emocijos patikimai nustatyti negalima</b>. Žmonės šypsosi ne tik iš džiaugsmo, raukiasi ne tik iš pykčio, o raiška skiriasi tarp kultūrų ir situacijų. Todėl gerai atpažinta išraiška – spėjimas, kurį verta patikrinti klausimu.</p>',
        steps: ['Pirmiausia pažiūrėk į antakius: pakelti, suraukti ar įprasti?', 'Tada akys: plačios, primerktos?', 'Burna: kampučiai aukštyn ar žemyn, atverta ar įtempta?', 'Įvardyk spėjimą ir tai, kas jį paneigtų.', 'Gyvenime pridėk kontekstą: kas ką tik nutiko, koks balsas, poza.', 'Paklausk: „Atrodai susirūpinęs – ar aš teisingai matau?“'],
        games: [['emocijos', 'Emocijos'], ['zvilgsnis', 'Žvilgsnis'], ['veidai', 'Veidai ir vardai']],
        plan: ['1 lygis. Įvardyk požymį, pagal kurį sprendei.', '2 lygis.', 'Stebėk filmą be garso 5 min. ir spėk jausmus, paskui įjunk garsą.', '3 lygis.', 'Trijų žmonių šiandien paklausk „kaip jautiesi?“ prieš spėdamas.', '3 lygis antrą kartą.', 'Poilsis arba žaidimas „Žvilgsnis“.', '4 lygis: silpnesnės išraiškos.', 'Žaidimas „Emocijos“.', '5 lygis.', 'Pastebėk vieną atvejį, kai tavo spėjimas apie žmogaus jausmą buvo klaidingas.', '5 lygis antrą kartą.', '6 lygis.', 'Pakartok 3 lygį ir palygink su 4 diena.'],
        measure: '<p>Teisingų atsakymų skaičius iš 8 tame pačiame lygyje. Gyvenime naudingesnis matas: kiek kartų paklausei ir kiek kartų tavo spėjimas sutapo su atsakymu.</p>',
        mistakes: ['Manai, kad iš veido „matai tiesą“ (pvz., melą). Taip nėra.', 'Ignoruoji situaciją ir balsą.', 'Priskiri žmogui emociją ir nebeklausai, ką jis pats sako.'],
        limits: '<p>Nupiešti veidai yra perdėtai aiškūs. Tai netinka autizmo ar kitoms diagnozėms vertinti ir nėra gydymas.</p>',
        sources: [
          { ref: 'Schoeneman Patel ir kt. (2022), Frontiers in Psychiatry', url: PM(36424990), title: 'Social cognition training improves recognition of distinct facial emotions and decreases misattribution errors in healthy individuals', says: '55 suaugusieji, atsitiktinės imtys, 10,5 val. per 2–3 savaites: treniruotės grupės tikslumas atpažįstant piktus ir neutralius veidus pagerėjo, kontrolinės – ne; tiesiogiai lyginant grupes, reikšmingas skirtumas nurodytas tik neutralių veidų atpažinimo greičiui.' },
          { ref: 'Barrett ir kt. (2019), Psychological Science in the Public Interest', url: PM(31313636), title: 'Emotional Expressions Reconsidered: Challenges to Inferring Emotion From Human Facial Movements', says: 'Didelė apžvalga: veido judesiai su emocijomis siejasi dažniau nei atsitiktinai, bet labai skiriasi tarp žmonių, situacijų ir kultūrų, tad vienareikšmiškai „perskaityti“ jų negalima.' }
        ],
        ex: { goal: 'Aštuoni nupiešti veidai. Kokia emocija? Šiam pratimui reikia matyti piešinį; su ekrano skaitytuvu jo atlikti nepavyks.', levels: ['4 emocijos, ryškios.', '6 emocijos.', '7 (su neutralia).', 'silpnesnės išraiškos.', 'dar silpnesnės.', 'silpnos ir matomos tik 2,5 sekundės.'], run: runFaces }
      },
      {
        id: 'ivardijimas', title: 'Tikslus emocijos įvardijimas', sub: 'Ne „blogai“, o „nusivylęs“ ar „įsitempęs“.', evidence: 'l',
        evidenceWhy: 'Laboratoriniai tyrimai rodo, kad įvardijant kinta smegenų ir kūno reakcijos, bet savo jausmą žmonės ne visada įvertina kaip silpnesnį.',
        what: '<p>Kai neaiškų „man kažkaip negerai“ pavadini tiksliu žodžiu, lengviau suprasti, kas vyksta ir ko reikia. „Susierzinęs“ ir „įžeistas“ reikalauja skirtingų veiksmų.</p><p>Pratime eini nuo plačios šeimos prie tikslaus žodžio, o aukštesniuose lygiuose pridedi stiprumą, kūno signalą, priežastį, poreikį ir mažą žingsnį.</p>',
        steps: ['Sustok trims įkvėpimams.', 'Paklausk savęs: kokia jausmo šeima – džiaugsmas, liūdesys, pyktis, baimė, gėda, ramybė?', 'Pasirink tikslesnį žodį. Jei joks netinka – rask savo.', 'Įvertink stiprumą nuo 1 iki 10.', 'Atskirk jausmą nuo minties: „jaučiu, kad jis neteisus“ – tai mintis, o jausmas gali būti pyktis.', 'Įvardyk, kas tau čia svarbu.'],
        games: [['sinonimai', 'Sinonimai ir antonimai'], ['situacijos', 'Situacijos']],
        plan: ['1 lygis vakare.', '2 lygis: pridėk stiprumą.', 'Tris kartus per dieną įvardyk jausmą vienu žodžiu.', '3 lygis: kur kūne?', 'Užsirašyk 5 naujus jausmų žodžius.', '4 lygis: priežastis ir poreikis.', 'Pokalbyje pasakyk „jaučiu…“ sakinį.', '4 lygis.', 'Palygink: kaip skiriasi rytas ir vakaras?', '5 lygis: du jausmai iš karto.', 'Pastebėk, kada „pyktis“ slepia kitą jausmą.', '5 lygis.', '6 lygis: mažas žingsnis.', 'Peržiūrėk savo žodžius: ar jų daugiau nei 1 dieną?'],
        measure: '<p>Skaičiuok, kiek <b>skirtingų</b> jausmų žodžių pavartojai per savaitę, ir ar lengviau rasti tikslų žodį. Stiprumo skaičius – tik tavo paties orientyras.</p>',
        mistakes: ['Įvardiji mintį („jaučiuosi ignoruojamas“) ir sustoji – paieškok jausmo po ja.', 'Ieškai „teisingo“ žodžio per ilgai.', 'Įvardijimą paverti ilgu savęs narpliojimu.'],
        limits: '<p>Įvardijimas neišsprendžia pačios problemos ir nepakeičia pagalbos, kai jausmai užvaldo.</p>',
        sources: [
          { ref: 'Lieberman ir kt. (2007), Psychological Science', url: PM(17576282), title: 'Putting feelings into words: affect labeling disrupts amygdala activity in response to affective stimuli', says: 'fMRT tyrimas: jausmo įvardijimas, lyginant su kitu vaizdo apdorojimu, mažino migdolinio kūno atsaką į neigiamus vaizdus.' },
          { ref: 'Kircanski, Lieberman, Craske (2012), Psychological Science', url: PM(22902568), title: 'Feelings into words: contributions of language to exposure therapy', says: 'Vorų bijantys žmonės, kurie per ekspoziciją įvardijo jausmus, po savaitės turėjo silpnesnį odos laidumo atsaką, bet savo baimę vertino panašiai kaip kitos grupės.' }
        ],
        ex: { goal: 'Eik nuo jausmų šeimos iki tikslaus žodžio.', levels: ['šeima ir žodis.', '+ stiprumas.', '+ kūno signalas.', '+ priežastis ir poreikis.', 'du jausmai tuo pat metu.', 'du jausmai ir mažas žingsnis.'], run: runLabel }
      },
      {
        id: 'perkainojimas', title: 'Situacijos perkainojimas', sub: 'Atskirti faktą nuo aiškinimo ir rasti kitą tikėtiną paaiškinimą.', evidence: 'v',
        evidenceWhy: 'Didelė metaanalizė rodo mažą–vidutinį poveikį emocijoms, priklausantį nuo sąlygų.',
        what: '<p>Jausmą dažnai sukelia ne pats įvykis, o tai, kaip jį suprantame. „Draugas neatsakė“ – faktas; „jam manęs nereikia“ – aiškinimas.</p><p>Perkainojimas – tai kito, <b>tikėtino</b> paaiškinimo ar naudingesnio požiūrio paieška. Tai ne apsimetimas, kad viskas gerai, ir ne neteisybės toleravimas.</p>',
        steps: ['Užrašyk tik faktus, kaip juos nufilmuotų kamera.', 'Atskirai užrašyk, ką pats pridėjai (ketinimus, ateities spėjimus, „visada“, „niekada“).', 'Sugalvok bent 2 kitus paaiškinimus.', 'Paklausk: ką pasakyčiau draugui tokioje padėtyje?', 'Pasirink paaiškinimą, kuris tikėtinas ir padeda veikti.', 'Jei problema tikra – po perkainojimo veik, ne tik ramink save.'],
        games: [['situacijos', 'Situacijos'], ['kitoks', 'Kuris kitoks']],
        plan: ['1 lygis: faktas ar aiškinimas.', '2 lygis.', 'Vakare vienai dienos situacijai atskirk faktą nuo aiškinimo.', '3 lygis: perkainojimas, slopinimas, malimas ratu.', 'Pastebėk savo „malimą ratu“ ir nutrauk veiksmu (pasivaikščiok).', '4 lygis: mąstymo spąstai.', 'Vienai minčiai sugalvok 3 paaiškinimus.', '4 lygis.', '5 lygis.', 'Po nemalonaus laiško palauk 10 min. ir perskaityk dar kartą.', '5 lygis.', '6 lygis su savo pavyzdžiu.', 'Peržiūrėk užrašus: kurie spąstai dažniausi?', 'Pakartok 4 lygį ir palygink.'],
        measure: '<p>Prieš ir po perkainojimo įvertink jausmo stiprumą (0–10). Stebėk per 2 savaites, ar lengviau rasti antrą paaiškinimą.</p>',
        mistakes: ['Perkainojimą painioji su „tiesiog galvok teigiamai“.', 'Bandai, kai emocijos liejasi per kraštus – pirma nurimk.', 'Per daug kaltini save dėl kito žmogaus elgesio.'],
        limits: '<p>Netinka pateisinti smurtą ar žalą. Kai padėtis pavojinga, reikia ne kitaip galvoti, o saugotis ir ieškoti pagalbos.</p>',
        sources: [
          S.webb,
          { ref: 'Gross, John (2003), Journal of Personality and Social Psychology', url: PM(12916575), title: 'Individual differences in two emotion regulation processes: implications for affect, relationships, and well-being', says: 'Penki tyrimai: žmonės, linkę perkainoti, patiria daugiau teigiamų ir mažiau neigiamų emocijų, o linkę slopinti – priešingai. Tai ryšiai, ne priežasties įrodymas.' }
        ],
        ex: { goal: 'Aštuonios kortelės: priskirk kiekvieną mintį tinkamai grupei. Kortelės imamos iš didelio banko, todėl kartojant jos keičiasi.', levels: ['faktas ar aiškinimas.', 'faktas, aiškinimas, naudingesnis požiūris.', 'perkainojimas, slopinimas ar malimas ratu.', 'treji mąstymo spąstai.', 'ketveri mąstymo spąstai.', 'sunkesni atvejai ir savo pavyzdys.'], run: runReappraise }
      },
      {
        id: 'kvepavimas', title: 'Dėmesingas lėtas kvėpavimas', sub: 'Sekti ritmą ir grįžti, kai mintys nuklysta.', evidence: 'v',
        evidenceWhy: 'Metaanalizės rodo mažą–vidutinį streso ir nerimo sumažėjimą; tyrimų kokybė nevienoda, o sąmoningumo meditacija nebuvo pranašesnė už kitus aktyvius gydymo būdus.',
        what: '<p>Kelias minutes kvėpuoji lėčiau, ilgesniu iškvėpimu, ir sekdamas pažymi kiekvieną iškvėpimą. Kai mintys nuklysta – tai normalu; pastebėjai ir grįžai, tai ir yra pratimas.</p><p>Gali išbandyti prieš sunkų pokalbį ar egzaminą; ar toks trumpas pratimas tada padeda, cituojami tyrimai netikrino.</p><p><b>Saugumas:</b> kvėpuok be pastangų, sėdėdamas. Nedaryk vairuodamas ar vandenyje. Jei svaigsta galva, dilgčioja ar kyla panika – sustok. Jei turi kvėpavimo ar širdies ligų, pasitark su gydytoju.</p>',
        steps: ['Atsisėsk patogiai, pečius nuleisk.', 'Įkvėpk pro nosį ramiai, ne iki galo.', 'Iškvėpk ilgiau, nei įkvėpei.', 'Iškvėpdamas pažymėk mygtuku arba skaičiuok.', 'Nuklydus mintims – be priekaištų grįžk.', 'Baigęs pabūk minutę ir pastebėk kūną.'],
        plan: ['1 lygis (1 min.).', '1 lygis du kartus.', '2 lygis.', '2 lygis prieš miegą.', '3 lygis (2 min.).', '3 lygis.', '3 iškvėpimai prieš atsakant į erzinančią žinutę.', '4 lygis (3 min.).', '4 lygis.', '5 lygis (4 min.).', 'Pasivaikščiok ir 2 min. kvėpuok ritmu be ekrano.', '5 lygis.', '6 lygis (5 min.) be apskritimo.', 'Palygink įtampos skaičius nuo 1 dienos.'],
        measure: '<p>Įtampa 0–10 prieš ir po. Žymėk ir tai, ar pats prisiminei panaudoti kvėpavimą įtemptu metu.</p>',
        mistakes: ['Per giliai ir per greitai kvėpuoji – svaigsta galva.', 'Sieki „ištuštinti galvą“ ir pyksti ant savęs.', 'Naudoji tik tada, kai jau labai blogai, nepasitreniravęs ramiu metu.'],
        limits: '<p>Negydo nerimo sutrikimų ar depresijos ir nepakeičia gydytojo paskirto gydymo.</p>',
        sources: [
          { ref: 'Fincham ir kt. (2023), Scientific Reports', url: PM(36624160), title: 'Effect of breathwork on stress and mental health: a meta-analysis of randomised-controlled trials', says: '12 tyrimų (785 suaugusieji): kvėpavimo pratimai siejami su mažesniu stresu (g = −0,35). Autoriai įspėja dėl vidutinės šališkumo rizikos ir perdėtų lūkesčių.' },
          { ref: 'Goyal ir kt. (2014), JAMA Internal Medicine', url: PM(24395196), title: 'Meditation programs for psychological stress and well-being: a systematic review and meta-analysis', says: '47 meditacijos programų tyrimai su pacientais: sąmoningumo meditacija šiek tiek mažino nerimą, depresiją ir skausmą; nerasta, kad jos būtų geresnės už kitus aktyvius gydymo būdus.' }
        ],
        ex: { goal: 'Kvėpuok pagal apskritimą ir pažymėk iškvėpimus. Prieš ir po įvertinsi įtampą.', levels: ['1 min., 4 + 4 s.', '1,5 min., 4 + 5 s.', '2 min., 4 + 6 s.', '3 min., 4 + 6 s.', '4 min., 5 + 7 s, skaičiuok pats.', '5 min., be apskritimo.'], run: runBreath }
      },
      {
        id: 'rasymas', title: 'Išraiškingas rašymas', sub: 'Kelios minutės nevaržomo rašymo apie tai, kas rūpi.', evidence: 'l',
        evidenceWhy: 'Daug tyrimų, bet vidutinis poveikis labai mažas ir labai priklauso nuo žmogaus bei sąlygų.',
        what: '<p>Rašai apie asmeniškai svarbų išgyvenimą – faktus, jausmus, mintis – be redagavimo ir tik sau. Manoma, kad žodžiais sutvarkyta patirtis tampa aiškesnė.</p><p>Svetainė teksto <b>nesaugo ir niekur nesiunčia</b>. Jei nori pasilikti, rašyk ant popieriaus.</p>',
        steps: ['Rask ramią vietą, kur niekas neskaitys per petį.', 'Nusistatyk laiką (pradžiai 3–5 min.).', 'Rašyk be sustojimo; rašyba nesvarbi.', 'Rašyk ne tik kas nutiko, bet ir ką jautei bei ką tai reiškia.', 'Baigęs padaryk ką nors įžeminančio: atsigerk vandens, pasirąžyk.', 'Jei po kelių kartų darosi sunkiau – sustok ir kreipkis pagalbos.'],
        plan: ['1 lygis (3 min.).', 'Poilsis – tik pastebėk savijautą.', '1 lygis.', '2 lygis (5 min.).', 'Poilsis.', '2 lygis.', 'Peržvalga: ar rašymas padeda? Jei ne – pasirink kitą būdą.', '3 lygis (8 min.).', 'Poilsis.', '3 lygis.', '4 lygis (10 min.).', 'Poilsis.', '4 arba 5 lygis.', 'Parašyk, ką supratai per šias dvi savaites.'],
        measure: '<p>Įtampa prieš ir po (0–10) ir savijauta po savaitės. Žodžių skaičius – ne kokybės matas.</p>',
        mistakes: ['Rašai tik įvykių sąrašą be jausmų ir minčių.', 'Kasdien „perkasi“ tą patį ir grimzti.', 'Imiesi didžiausios traumos vienas, be pagalbos.'],
        limits: '<p>Tai ne psichoterapija. Esant sunkiai traumai, kylant minčių apie savižudybę ar ištikus ūmiai krizei, rašyk ne vienas – kreipkis pagalbos.</p>',
        sources: [
          S.frat,
          { ref: 'Pennebaker (2018), Perspectives on Psychological Science', url: PM(28992443), title: 'Expressive Writing in Psychological Science', says: 'Metodo autorius trumpai apžvelgia, kaip nuo 1986 m. plėtojosi išraiškingo rašymo tyrimai (tai autoriaus atsiminimas, ne naujas įrodymas).' }
        ],
        ex: { goal: 'Rašyk su laikmačiu; prieš ir po įvertinsi įtampą. Tekstas neišsaugomas.', levels: ['3 min.: dienos įvykis.', '5 min.: rūpestis.', '8 min.: nepasakyti žodžiai.', '10 min.: kas svarbiausia.', '15 min.: kas pasikeitė.', '20 min.: du požiūriai.'], run: runWriting }
      },
      {
        id: 'atjauta', title: 'Atjauta sau', sub: 'Kalbėti su savimi taip, kaip su draugu.', evidence: 'l',
        evidenceWhy: 'Atjauta sau stipriai susijusi su gera savijauta, o 8 savaičių programa padėjo nedideliame tyrime. Trumpų internetinių pratimų poveikis čia netikrintas.',
        what: '<p>Atjauta sau turi tris dalis: <b>pastebėti</b>, kad skauda (neperdėti ir neneigti); prisiminti, kad klysti <b>žmogiška</b>; atsakyti sau <b>geranoriškai</b> ir atsakingai.</p><p>Tai nėra savigaila ar atsakomybės vengimas: į atsakymą įeina ir konkretus žingsnis.</p>',
        steps: ['Pastebėk savikritikos balsą ir pacituok jį.', 'Įsivaizduok, kad tai pasakė draugas apie save. Ką atsakytum?', 'Pasakyk jausmą: „man dabar apmaudu“.', 'Primink: „taip nutinka daugeliui“.', 'Pasirink vieną mažą, pataisantį žingsnį.', 'Uždėk ranką ant krūtinės ar tiesiog lėtai iškvėpk, jei tai padeda.'],
        plan: ['1 lygis.', 'Užrašyk dažniausią savikritikos frazę.', '2 lygis.', 'Perrašyk ją draugo balsu.', '3 lygis.', 'Po mažos klaidos pasakyk sau tris dalis.', '3 lygis antrą kartą.', '4 lygis.', 'Padėk kitam žmogui po jo klaidos tais pačiais trimis žingsniais.', '5 lygis.', 'Pastebėk, ar atjauta padėjo veikti, ar tapo pasiteisinimu.', '5 lygis.', '6 lygis su savo situacija.', 'Palygink savo dabartinę frazę su 2 dienos.'],
        measure: '<p>Stebėk, kiek laiko „įstringi“ savikritikoje po klaidos ir ar po to imiesi žingsnio.</p>',
        mistakes: ['Atjautą painioji su „nieko tokio“.', 'Kartoji gražias frazes, kuriomis netiki – rink savo žodžius.', 'Praleidi atsakomybės žingsnį.'],
        limits: '<p>Negydo depresijos ar valgymo sutrikimų. Jei savikritika nuolatinė ir žiauri, verta kalbėtis su psichologu.</p>',
        sources: [
          { ref: 'Neff, Germer (2013), Journal of Clinical Psychology', url: PM(23070875), title: 'A pilot study and randomized controlled trial of the mindful self-compassion program', says: 'Nedidelis atsitiktinių imčių tyrimas (25 ir 27 žmonės, daugiausia moterys): po 8 savaičių programos atjauta sau ir dalis gerovės rodiklių pagerėjo labiau nei laukimo grupėje (laimės ir socialinio ryšio skirtumo nerasta). Po metų tirti tik programos dalyviai (atsakė 15 iš 24) – pagerėjimas laikėsi.' },
          { ref: 'Zessin, Dickhäuser, Garbade (2015), Applied Psychology: Health and Well-Being', url: PM(26311196), title: 'The Relationship Between Self-Compassion and Well-Being: A Meta-Analysis', says: '79 imtys (16 416 žmonių): atjauta sau susijusi su gerove (r = 0,47); tai daugiausia koreliaciniai duomenys, dalis tyrimų rodo priežastinį poveikį.' }
        ],
        ex: { goal: 'Sudėk atsakymą sau iš trijų dalių.', levels: ['2 lengvos situacijos.', '2 lengvos situacijos.', '3 sunkesnės situacijos.', '3 sunkesnės situacijos.', '3 mišrios situacijos.', '3 mišrios ir savo tekstas.'], run: runCompassion }
      }
    ]
  });
})();
