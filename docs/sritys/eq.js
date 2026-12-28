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
  function face(key, k) {
    const e = EMO[key].p, v = (name, base) => base + ((e[name] == null ? base : e[name]) - base) * k;
    const bi = v('bi', 0), bo = v('bo', 0), eye = v('eye', 1), curve = v('curve', 0), open = v('open', 0), nose = v('nose', 0), asym = v('asym', 0), wide = v('wide', 0);
    const ly = 66, mh = 142, half = 34 + wide * 8 - (open > .7 ? 12 : 0), x1 = 100 - half, x2 = 100 + half, y1 = mh - curve * 9, y2 = y1 - asym * 11;
    const top = mh + curve * 24 - open * 20, bot = mh + curve * 24 + open * 30;
    const brow = (xo, xi) => `M${xo} ${ly - bo * 10}Q${(xo + xi) / 2} ${ly - (bo + bi) * 5 - 6} ${xi} ${ly - bi * 12}`;
    return `<svg class="eq-face" viewBox="0 0 200 200" role="img" aria-label="nupieštas veidas" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="100" cy="100" r="92" stroke-width="3"/>
      <path d="${brow(48, 84)}"/><path d="${brow(152, 116)}"/>
      <ellipse cx="68" cy="88" rx="12" ry="${(8 * eye).toFixed(1)}" stroke-width="3"/><ellipse cx="132" cy="88" rx="12" ry="${(8 * eye).toFixed(1)}" stroke-width="3"/>
      <circle cx="68" cy="88" r="${Math.min(4.5, 6 * eye).toFixed(1)}" fill="currentColor" stroke="none"/><circle cx="132" cy="88" r="${Math.min(4.5, 6 * eye).toFixed(1)}" fill="currentColor" stroke="none"/>
      <path d="M100 96L95 116L105 116" stroke-width="3"/>
      ${nose > .1 ? `<g stroke-width="3" opacity="${Math.min(1, nose + .2)}"><path d="M84 104l10 6M116 104l-10 6M85 112l8 3M115 112l-8 3"/></g>` : ''}
      <path d="M${x1} ${y1}Q100 ${top} ${x2} ${y2}${open > .08 ? `Q100 ${bot} ${x1} ${y1}z` : ''}"/>
    </svg>`;
  }
  async function runFaces(x) {
    const L = x.level, keys = L === 1 ? ['dziaugsmas', 'liudesys', 'pyktis', 'nuostaba'] : L === 2 ? ['dziaugsmas', 'liudesys', 'pyktis', 'nuostaba', 'baime', 'bjaurejimasis'] : Object.keys(EMO);
    const k = [1, 1, 1, .7, .5, .4][L - 1], total = 8; let score = 0;
    let seq = []; while (seq.length < total) seq = seq.concat(x.shuffle(keys)); seq = seq.slice(0, total);
    for (let i = 0; i < total; i++) {
      const key = seq[i], holder = x.el('div', { html: face(key, k) + '<p class="sr-q">Kokią emociją vaizduoja šis piešinys?</p>' });
      const p = x.ask(holder, keys.map(q => EMO[q].n), { correct: keys.indexOf(key), grid: true, head: `Veidas ${i + 1} iš ${total}`, why: 'Šiame piešinyje ' + EMO[key].why });
      if (L === 6) x.after(2500, () => { const s = holder.querySelector('svg'); if (s && holder.isConnected && !x.box.querySelector('.sr-fb')) s.style.visibility = 'hidden'; });
      if ((await p) === keys.indexOf(key)) score++;
    }
    x.done({ score, total, label: `Teisingai ${score} iš ${total}`, note: 'Tai supaprastinti piešiniai. Tikri žmonės tą pačią emociją rodo labai skirtingai, todėl gyvenime geriau paklausti.' });
  }

  /* ---------- 2. Tikslus įvardijimas ---------- */
  const WORDS = {
    'Džiaugsmas': ['palengvėjimas', 'pasididžiavimas', 'dėkingumas', 'susijaudinimas', 'pasitenkinimas', 'viltis'],
    'Liūdesys': ['nusivylimas', 'vienišumas', 'ilgesys', 'bejėgiškumas', 'gailestis', 'nuovargis nuo visko'],
    'Pyktis': ['susierzinimas', 'nuoskauda', 'neteisybės jausmas', 'pavydas', 'nekantrumas', 'įniršis'],
    'Baimė': ['nerimas', 'įtampa', 'nesaugumas', 'sumišimas', 'išgąstis', 'abejonė'],
    'Gėda': ['nepatogumas', 'kaltė', 'drovumas', 'sumenkinimo jausmas', 'apgailestavimas', 'susigėdimas dėl klaidos'],
    'Ramybė': ['atsipalaidavimas', 'saugumas', 'susikaupimas', 'sutikimas su padėtimi', 'švelnumas', 'smalsumas']
  };
  const BODY = ['spaudžia krūtinę', 'gumulas gerklėje', 'sunkumas pilve', 'įtempti pečiai', 'sukąsti dantys', 'greitai plaka širdis', 'šilta krūtinė', 'lengvumas', 'nieko ypatingo'];
  const NEED = ['pagarba', 'poilsis', 'saugumas', 'artumas', 'aiškumas', 'laisvė rinktis', 'pripažinimas', 'teisingumas'];
  async function runLabel(x) {
    const L = x.level;
    const rounds = L >= 5 ? 2 : 1; const named = [];
    let trigger = '', body = '', need = '', power = 0, action = '';
    for (let r = 0; r < rounds; r++) {
      const groups = Object.keys(WORDS);
      const g = groups[await x.ask(r ? 'Ar yra dar vienas, <b>kitas</b> jausmas tuo pat metu? Rink jo šeimą.' : 'Pagalvok, kaip jautiesi dabar (arba kaip jauteisi sunkesnę šios dienos akimirką). Kuri šeima arčiausiai?', groups, { grid: true, head: '1 žingsnis: šeima' })];
      const words = WORDS[g];
      const w = words[await x.ask(`${g}: koks žodis tiksliausias?`, words, { grid: true, head: '2 žingsnis: tikslesnis žodis' })];
      named.push(w);
    }
    if (L >= 3) body = BODY[await x.ask('Kur ir kaip tai jauti kūne?', BODY, { grid: true, head: 'Kūno signalas' })];
    await new Promise(res => {
      x.clear(); x.p('Užbaik aprašą savais žodžiais. Tekstas niekur nesiunčiamas ir neišsaugomas.', 'sr-head');
      const fields = [];
      const field = (label, type) => { const i = type === 'range' ? x.el('input', { type: 'range', min: '1', max: '10', value: '5', 'aria-label': label }) : x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': label }); const out = x.el('b', null, type === 'range' ? ' 5 iš 10' : ''); if (type === 'range') i.oninput = () => out.textContent = ' ' + i.value + ' iš 10'; x.add(x.el('label', { class: 'f' }, label, out, i)); fields.push(i); return i; };
      const pw = L >= 2 ? field('Stiprumas:', 'range') : null;
      const tr = L >= 4 ? field('Tai atsirado, kai…') : null;
      const nd = L >= 4 ? field('Man čia svarbu… (pvz., ' + NEED.slice(0, 3).join(', ') + ')') : null;
      const ac = L >= 6 ? field('Vienas mažas žingsnis, kurį galiu padaryti:') : null;
      const ok = x.btn('Užbaigti', () => { power = pw ? +pw.value : 0; trigger = tr ? tr.value.trim() : ''; need = nd ? nd.value.trim() : ''; action = ac ? ac.value.trim() : ''; res(); });
      x.row(ok);
      x.auto(() => { const empty = fields.find(f => f.type === 'text' && !f.value); return empty ? { fill: empty, value: 'bandymas' } : ok; });
    });
    const s = 'Jaučiu: ' + named.map(w => '„' + w + '“').join(' ir ') + (power ? `, stiprumas ${power} iš 10` : '') + (body ? `; kūne – ${body}` : '') + (trigger ? `; atsirado, kai ${trigger}` : '') + (need ? `; man svarbu: ${need}` : '') + (action ? `; kitas žingsnis: ${action}` : '') + '.';
    x.done({ label: 'Įvardyta: ' + named.join(' + '), note: '<span>' + x.esc(s) + '</span><br>Čia nėra teisingo atsakymo – svarbu tikslumas tau pačiam.' });
  }

  /* ---------- 3. Perkainojimas ---------- */
  const F = 'Faktas', A = 'Aiškinimas', R = 'Naudingesnis požiūris', SU = 'Slopinimas', RU = 'Malimas ratu', PK = 'Perkainojimas', TN = 'Viskas arba nieko', MS = 'Minčių skaitymas', KT = 'Katastrofizavimas', AS = 'Kaltės prisiėmimas';
  const SETS = [
    { cats: [F, A], items: [['Draugas neatsakė į žinutę nuo ryto.', F], ['Jam manęs nebereikia.', A], ['Vadovas perkėlė susitikimą į rytoj.', F], ['Mano darbu nepatenkinti.', A], ['Kaimynas praėjo nepasisveikinęs.', F], ['Jis ant manęs pyksta.', A], ['Už testą gavau 6 iš 10.', F], ['Esu negabus.', A]] },
    { cats: [F, A, R], items: [['Autobusas vėluoja 12 minučių.', F], ['Visa diena sugadinta.', A], ['Turiu 12 minučių – paskambinsiu mamai.', R], ['Kolegė pataisė mano skaičiavimą.', F], ['Ji nori parodyti, kad aš nieko neišmanau.', A], ['Gerai, kad klaida rasta dabar, o ne vėliau.', R], ['Pakvietimo į gimtadienį negavau.', F], ['Gal šventė tik šeimai; galiu pasveikinti atskirai.', R]] },
    { cats: [PK, SU, RU], items: [['„Gal ji buvo pavargusi ir tonas nesusijęs su manimi.“', PK], ['„Nieko nejaučiu, nieko nejaučiu“ – ir šypsausi sukandęs dantis.', SU], ['Trečią valandą kartoju galvoje: „Kodėl aš taip pasakiau?“', RU], ['„Ši klaida parodo, ko man reikia pasimokyti.“', PK], ['Priverčiu save apie tai negalvoti, bet mintis grįžta.', SU], ['Vėl ir vėl persuku mintyse ginčą ir sugalvoju naujus atsakymus, bet nieko nedarau.', RU], ['„Kaip į tai žiūrėčiau po metų?“', PK], ['Nuryju ašaras ir apsimetu, kad viskas puiku.', SU]] },
    { cats: [TN, MS, KT], items: [['„Jei ne dešimtukas, vadinasi, visiškai nepavyko.“', TN], ['„Ji tikrai galvoja, kad esu nuobodus.“', MS], ['„Suklydau ataskaitoje – dabar mane atleis ir neturėsiu iš ko gyventi.“', KT], ['„Arba sportuoju kasdien, arba iš viso neverta.“', TN], ['„Jis nusišypsojo – juokiasi iš mano drabužių.“', MS], ['„Jei susijaudinsiu per pristatymą, karjera baigta.“', KT], ['„Vieną kartą pavėlavau – esu visiškai nepatikimas.“', TN], ['„Jie visi mato, kaip man nesmagu.“', MS]] },
    { cats: [TN, MS, KT, AS], items: [['„Komanda pralaimėjo tik dėl manęs.“', AS], ['„Vaikas gavo pastabą – esu blogas tėvas.“', AS], ['„Skauda galvą – tikriausiai kažkas labai rimto, viskas baigta.“', KT], ['„Ji trumpai atsakė, nes mano, kad trukdau.“', MS], ['„Šventė nebuvo tobula, vadinasi, buvo nesėkmė.“', TN], ['„Draugas liūdnas – turbūt aš kažką padariau.“', AS], ['„Jei nepavyks interviu, niekada nerasiu darbo.“', KT], ['„Vadovas nežiūrėjo į mane – nusprendė, kad netinku.“', MS]] },
    { cats: [F, A, R], write: true, items: [['Susirinkime, kai dėsčiau pasiūlymą, mane nutraukė kitas žmogus.', F], ['Čia niekam neįdomu, ką sakau.', A], ['Galiu po susitikimo išsiųsti mintį raštu.', R], ['Sąskaitoje liko mažiau, nei tikėjausi.', F], ['Niekada nesusitvarkysiu su pinigais.', A], ['Šį mėnesį užsirašysiu išlaidas ir pamatysiu, kur nuteka.', R], ['Paauglys užtrenkė duris.', F], ['Jis manęs negerbia.', A], ['Jam dabar sunku; pakalbėsiu, kai nurims.', R]] }
  ];
  async function runReappraise(x) {
    const s = SETS[x.level - 1], items = x.shuffle(s.items).slice(0, 8); let score = 0;
    for (let i = 0; i < items.length; i++) {
      const [text, cat] = items[i];
      const p = await x.ask(`<span class="eq-thought">${x.esc(text)}</span>`, s.cats, { correct: s.cats.indexOf(cat), head: `Kortelė ${i + 1} iš ${items.length}: kam priskirtum?`, why: 'Tai – „' + cat + '“.' });
      if (p === s.cats.indexOf(cat)) score++;
    }
    let own = false;
    if (s.write) {
      await new Promise(res => {
        x.clear(); x.p('Dabar savo pavyzdys. Parašyk vieną nemalonią mintį ir bent vieną kitą galimą paaiškinimą. Tekstas neišsaugomas.', 'sr-head');
        const a = x.el('input', { type: 'text', 'aria-label': 'Nemaloni mintis' }), b = x.el('input', { type: 'text', 'aria-label': 'Kitas paaiškinimas' });
        x.add(x.el('label', { class: 'f' }, 'Mintis', a), x.el('label', { class: 'f' }, 'Kaip dar galima į tai pažiūrėti?', b));
        const ok = x.btn('Baigti', () => { own = !!b.value.trim(); res(); }); x.row(ok);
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
    let phase = '', tapped = false, hits = 0, stop = false;
    const tap = x.btn('Iškvėpiau', () => { if (phase === 'out' && !tapped) { tapped = true; hits++; tap.classList.add('alt'); } }, 'iq-match');
    const end = x.btn('Baigti anksčiau', () => { stop = true; }, 'alt');
    x.row(tap); x.row(end);
    x.auto(() => phase === 'out' && !tapped ? tap : null);
    await x.wait(1500);
    let c = 0;
    for (; c < cycles && !stop; c++) {
      info.textContent = L >= 5 ? 'Skaičiuok kvėpavimus mintyse.' : `${c + 1} iš ${cycles}`;
      phase = 'in'; word.textContent = 'Įkvėpk'; circle.style.transition = `transform ${inh / x.speed}s linear`; circle.style.transform = 'scale(1)'; await x.wait(inh * 1000);
      tapped = false; tap.classList.remove('alt'); phase = 'out'; word.textContent = 'Iškvėpk'; circle.style.transition = `transform ${exh / x.speed}s linear`; circle.style.transform = 'scale(.45)'; await x.wait(exh * 1000);
    }
    phase = '';
    const after = await rate(x, 'O dabar kokia įtampa?');
    x.done({ score: hits, total: Math.max(c, 1), label: `Įtampa prieš: ${before}, po: ${after}`, note: `Pažymėti iškvėpimai: ${hits} iš ${c}. Jei įtampa nepakito ar padidėjo – tai irgi naudinga žinoti; šis būdas tinka ne visiems.` });
  }

  /* ---------- 5. Išraiškingas rašymas ---------- */
  const PROMPTS = [
    'Parašyk apie šiandienos įvykį, kuris labiausiai įstrigo: kas nutiko ir ką jautei.',
    'Aprašyk dalyką, kuris pastaruoju metu neduoda ramybės: ką apie jį galvoji ir jauti.',
    'Parašyk apie situaciją, po kurios liko nepasakytų žodžių.',
    'Grįžk prie vieno rūpesčio: kas jame tau svarbiausia ir kodėl?',
    'Aprašyk sunkų įvykį, apie kurį jauti, kad jau gali rašyti: kas pasikeitė po jo?',
    'Parašyk tą pačią istoriją iš dviejų požiūrio taškų: kaip ją patyrei ir kaip ją matytų geranoriškas stebėtojas.'
  ];
  async function runWriting(x) {
    const L = x.level, mins = [3, 5, 8, 10, 15, 20][L - 1];
    const before = await rate(x, 'Kokia įtampa dabar?');
    let words = 0;
    await new Promise(res => {
      x.clear(); x.p(PROMPTS[L - 1], 'sr-q');
      x.p(`${mins} min. rašyk be sustojimo, nesirūpink klaidomis. <b>Tekstas niekur nesiunčiamas ir neišsaugomas</b> – uždarius jis dingsta. Jei pasidaro per sunku, sustok.`, 'note');
      const ta = x.el('textarea', { 'aria-label': 'Tavo tekstas' }), cnt = x.el('p', { class: 'note' }, 'Žodžių: 0');
      const count = () => { words = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; cnt.textContent = 'Žodžių: ' + words; };
      ta.oninput = count;
      let ended = false; const finish = () => { if (ended) return; ended = true; count(); ta.value = ''; t.stop(); res(); };
      const t = x.countdown(mins * 60, finish, 'Liko');
      x.add(ta, cnt);
      const end = x.btn('Baigiau', finish); x.row(end);
      x.auto(() => ta.value ? end : { fill: ta, value: 'Šiandien jaučiuosi įvairiai ir bandau tai užrašyti' });
    });
    const after = await rate(x, 'O dabar kokia įtampa?');
    x.done({ label: `${x.form(words, 'žodis', 'žodžiai', 'žodžių')}; įtampa prieš ${before}, po ${after}`, note: 'Tekstas ištrintas. Iškart po rašymo kartais jaučiamasi liūdniau – tai gali praeiti, bet jei sunkumas laikosi, pasikalbėk su žmogumi ar paskambink pagalbos linija.' });
  }

  /* ---------- 6. Atjauta sau ---------- */
  const SITS = [
    ['Pavėlavai į svarbų susitikimą.', ['Man dabar gėda ir apmaudu.', 'Aš visada viską sugadinu.', 'Nieko tokio, nė kiek nerūpi.'], ['Pavėluoti pasitaiko kiekvienam.', 'Tik man taip nutinka.', 'Kiti dar blogesni už mane.'], ['Atsiprašysiu ir kitą kartą išeisiu anksčiau.', 'Taip man ir reikia.', 'Daugiau į susitikimus neisiu.']],
    ['Vakarienė svečiams nepavyko.', ['Jaučiu nusivylimą – labai stengiausi.', 'Esu visiškas nevykėlis virtuvėje.', 'Viskas puiku, nėra ko kalbėti.'], ['Naujas patiekalas ne visada pavyksta – taip būna visiems.', 'Normalūs žmonės tokių klaidų nedaro.', 'Svečiai patys išrankūs.'], ['Pasijuoksiu, užsakysime picą, o receptą išbandysiu dar kartą.', 'Niekada daugiau nieko nekviesiu.', 'Visą vakarą save graušiu.']],
    ['Per pristatymą užmiršai, ką norėjai pasakyti.', ['Širdis daužosi, man nepatogu.', 'Visi dabar žino, kad esu niekam tikęs.', 'Apsimesiu, kad nieko nejaučiu.'], ['Daug kalbėtojų kartais pameta mintį.', 'Tik silpni žmonės jaudinasi.', 'Auditorija kalta, nes spoksojo.'], ['Kitą kartą pasidėsiu trumpą planą ant lapo.', 'Daugiau niekada nekalbėsiu viešai.', 'Nubausiu save – šį savaitgalį jokio poilsio.']],
    ['Sukėlei konfliktą su artimu žmogumi.', ['Man skaudu ir jaučiu kaltę.', 'Esu blogas žmogus, taškas.', 'Man visai nerūpi, tegul.'], ['Artimi žmonės kartais susipyksta – tai žmogiška.', 'Normaliose šeimose niekas nesipyksta.', 'Visi žmonės tik ir laukia progos įžeisti.'], ['Nurimsiu, atsiprašysiu už savo dalį ir išklausysiu.', 'Kaltinsiu save tol, kol jis pastebės.', 'Lauksiu, kol jis pirmas atsiprašys, kad ir metus.']],
    ['Nepavyko egzaminas, kuriam ilgai ruošeisi.', ['Jaučiu nusivylimą ir nuovargį.', 'Tiek darbo veltui, aš kvailas.', 'Man šis egzaminas niekada ir nerūpėjo.'], ['Daug žmonių išlaiko ne iš pirmo karto.', 'Visi kiti išlaikė lengvai, tik aš ne.', 'Egzaminai – nesąmonė, sistema kalta.'], ['Pailsėsiu, tada peržiūrėsiu, kur pritrūko, ir bandysiu vėl.', 'Mokysiuosi naktimis be poilsio, kol užsitarnausiu teisę ilsėtis.', 'Mesiu viską.']],
    ['Vėl sulaužei sau duotą pažadą (pvz., anksčiau eiti miegoti).', ['Susierzinau ant savęs.', 'Neturiu jokios valios.', 'Pažadai nieko nereiškia.'], ['Keisti įpročius sunku daugumai.', 'Kiti tai padaro be jokių pastangų.', 'Niekas iš tiesų nesikeičia.'], ['Sumažinsiu žingsnį: šiandien tik 15 minučių anksčiau.', 'Jei nepavyko, galiu šiąnakt iš viso nemiegoti.', 'Rytoj pažadėsiu sau dar daugiau.']]
  ];
  async function runCompassion(x) {
    const L = x.level, n = L <= 2 ? 2 : 3; let score = 0, total = 0;
    const sits = x.sample(SITS.slice(0, Math.max(3, L)), n);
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
        const ok = x.btn('Baigti', () => { ta.value = ''; res(); }); x.row(ok); x.auto(() => ta.value ? ok : { fill: ta, value: 'Man sunku, ir tai suprantama.' });
      });
    }
    x.done({ score, total, label: `Atjaučiančių pasirinkimų: ${score} iš ${total}` });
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
        evidenceWhy: 'Nedideli tyrimai rodo, kad kompiuterinės užduotys pagerina išraiškų atpažinimą testuose. Ar tai pagerina bendravimą – neaišku, o pats ryšys tarp veido ir emocijos nėra vienareikšmis.',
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
        ex: { goal: 'Aštuoni nupiešti veidai. Kokia emocija?', levels: ['4 emocijos, ryškios.', '6 emocijos.', '7 (su neutralia).', 'silpnesnės išraiškos.', 'dar silpnesnės.', 'silpnos ir matomos tik 2,5 sekundės.'], run: runFaces }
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
        mistakes: ['Perkainojimą painioji su „tiesiog galvok teigiamai“.', 'Bandai, kai emocijos liejasi per kraštus – pirma nurimk.', 'Per daug kaltini save dėl kito žmogaus elgesį.'],
        limits: '<p>Netinka pateisinti smurtą ar žalą. Kai padėtis pavojinga, reikia ne kitaip galvoti, o saugotis ir ieškoti pagalbos.</p>',
        sources: [
          S.webb,
          { ref: 'Gross, John (2003), Journal of Personality and Social Psychology', url: PM(12916575), title: 'Individual differences in two emotion regulation processes: implications for affect, relationships, and well-being', says: 'Penki tyrimai: žmonės, linkę perkainoti, patiria daugiau teigiamų ir mažiau neigiamų emocijų, o linkę slopinti – priešingai. Tai ryšiai, ne priežasties įrodymas.' }
        ],
        ex: { goal: 'Aštuonios kortelės: priskirk kiekvieną mintį tinkamai grupei.', levels: ['faktas ar aiškinimas.', 'faktas, aiškinimas, naudingesnis požiūris.', 'perkainojimas, slopinimas ar malimas ratu.', 'treji mąstymo spąstai.', 'ketveri mąstymo spąstai.', 'sunkesni atvejai ir savo pavyzdys.'], run: runReappraise }
      },
      {
        id: 'kvepavimas', title: 'Dėmesingas lėtas kvėpavimas', sub: 'Sekti ritmą ir grįžti, kai mintys nuklysta.', evidence: 'v',
        evidenceWhy: 'Metaanalizės rodo mažą–vidutinį streso ir nerimo sumažėjimą; tyrimų kokybė nevienoda, o sąmoningumo meditacija nebuvo pranašesnė už kitus aktyvius gydymo būdus.',
        what: '<p>Kelias minutes kvėpuoji lėčiau, ilgesniu iškvėpimu, ir sekdamas pažymi kiekvieną iškvėpimą. Kai mintys nuklysta – tai normalu; pastebėjai ir grįžai, tai ir yra pratimas.</p><p>Gali išbandyti prieš sunkų pokalbį ar egzaminą; ar toks trumpas pratimas tada padeda, cituojami tyrimai netikrino.</p><p><b>Saugumas:</b> kvėpuok be pastangų, sėdėdamas. Nedaryk vairuodamas ar vandenyje. Jei svaigsta galva, dilgčioja ar kyla panika – sustok. Turint kvėpavimo ar širdies ligų, pasitark su gydytoju.</p>',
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
        limits: '<p>Tai ne psichoterapija. Esant sunkiai traumai, minčių apie savižudybę ar ūmiai krizei, rašyk ne vienas – kreipkis pagalbos.</p>',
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
          { ref: 'Neff, Germer (2013), Journal of Clinical Psychology', url: PM(23070875), title: 'A pilot study and randomized controlled trial of the mindful self-compassion program', says: 'Nedidelis atsitiktinių imčių tyrimas (25 ir 27 žmonės, daugiausia moterys): po 8 savaičių programos atjauta sau ir gerovė padidėjo labiau nei laukimo grupėje; pokytis išliko po metų.' },
          { ref: 'Zessin, Dickhäuser, Garbade (2015), Applied Psychology: Health and Well-Being', url: PM(26311196), title: 'The Relationship Between Self-Compassion and Well-Being: A Meta-Analysis', says: '79 imtys (16 416 žmonių): atjauta sau susijusi su gerove (r = 0,47); tai daugiausia koreliaciniai duomenys, dalis tyrimų rodo priežastinį poveikį.' }
        ],
        ex: { goal: 'Sudėk atsakymą sau iš trijų dalių.', levels: ['2 situacijos.', '2 situacijos.', '3 situacijos.', '3, sunkesnės.', '3 iš didesnio rinkinio.', '3 ir savo tekstas.'], run: runCompassion }
      }
    ]
  });
})();
