// PQ puslapis: kūnas, judesys ir miegas. Jokių dietų, kalorijų, svorio tikslų ar ekstremalaus krūvio.
(function () {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';
  // trumpoji dalis matoma visada, visos taisyklės – išskleidžiamos, kad pratimas liktų pirmame telefono ekrane
  const SAFETY = '<b>Sustok</b>, jei skauda, spaudžia krūtinę, svaigsta galva ar trūksta oro – <a class="sr-link" href="tel:112">skambink 112</a>. Sergi, turi traumą ar laukiesi – pirma pasitark su gydytoju. Vaikams – tik su suaugusiuoju.'
    + '<details class="sr-helpmore"><summary>Visos saugos taisyklės</summary>Jei sergi širdies ar kraujagyslių liga, turi aukštą kraujospūdį, traumą, laukiesi, neseniai buvai operuotas ar ilgai nejudėjai – prieš pradėdamas pasitark su gydytoju. <b>Sustok</b>, jei skauda, spaudžia krūtinę, svaigsta galva ar labai trūksta oro; ištikus stipriems simptomams – <a class="sr-link" href="tel:112">skambink 112</a>. Nesimankštink vairuodamas ar eidamas per gatvę žiūrėdamas į ekraną.<br><b>Vaikams:</b> mankštintis tik prižiūrint suaugusiajam, be svorių ir be varžymosi. <b>Senjorams</b> ir jau griuvusiems: pradėti nuo 1 lygio, laikytis tvirtos atramos, geriausia – kai kas nors yra šalia.</details>';
  // saugos eilutė pačiame pratime, prieš pirmą judesį
  const safe = (x, html) => x.p('<b>Saugumas:</b> ' + html, 'sr-fb pq-safe');
  const sum = a => a.reduce((s, v) => s + v, 0);
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');

  /* ---------- užuominų ir veiklų bankai ---------- */
  const WALKTIPS = `
Eidamas atleisk pečius ir leisk rankoms laisvai svyruoti.
Žiūrėk kelis metrus į priekį, ne po kojomis.
Pabandyk pajusti, kaip pėda rieda nuo kulno ant pirštų.
Įsivaizduok, kad viršugalvį kas švelniai traukia aukštyn.
Patikrink, ar nesukandai dantų.
Suskaičiuok, per kiek žingsnių ramiai iškvepi.
Lauke rask tris skirtingus žalius atspalvius.
Lauke pasiklausyk ir atskirk du skirtingus garsus.
Eik taip, tarsi niekur neskubėtum, bet ryžtingai.
Alkūnes sulenk, jei norisi eiti žvaliau.
Kas minutę įsivertink: ar dar galiu ištarti visą sakinį?
Žingsnį trumpink, jei pradeda skaudėti blauzdas.
Namie eidamas vietoje, laikykis toliau nuo kilimėlių kraštų.
Prieš pradėdamas pasidėk vandens ten, kur grįši.
Stebėk, ar abi kojos žengia vienodai.
Pabandyk ramiai kvėpuoti per nosį, kol tai patogu.
Sugalvok vieną dalyką, už kurį šiandien esi dėkingas.
Lauke pakelk akis į medžių viršūnes, kai kelias lygus.
Atkreipk dėmesį, kaip juda liemuo, kai žengi.
Įsivaizduok maršrutą iki mėgstamos vietos.
Jei eini su kuo nors, patikrinkite tempą pokalbiu.
Pastebėk, ar kvėpavimas pats prisiderina prie ritmo.
Rankas laikyk laisvas, telefoną – kišenėje.
Sulėtink ties durimis, laiptais ir nelygiu paviršiumi.
Po pirmos minutės paklausk savęs, ar batai niekur nespaudžia.
Stenkis statyti pėdas tyliai.
Galvok apie vieną klausimą, kurį norėtum apsvarstyti.
Jei svaigsta galva, iškart sustok ir įsikibk.
Eidamas lauke, rinkis šviesią ir pažįstamą vietą.
Pabaigoje palygink savijautą su ta, kuri buvo pradžioje.`.split('\n').filter(Boolean);
  const BALTIPS = `
Žiūrėk į vieną nejudantį tašką akių aukštyje.
Kvėpuok ramiai, nesulaikyk kvapo.
Švelniai įtempk pilvą.
Kelių iki galo netiesk, palik minkštus.
Pėdą jausk trimis taškais: kulnu ir dviem pagalvėlėmis.
Pečius leisk žemyn.
Jei svyri, pirma pasinaudok pirštais ir tik paskui visa ranka.
Smakras lygiagretus grindims.
Jei kojinės slysta, o grindys saugios, stovėk basas.
Prieš keldamas koją perkelk svorį ant kitos.
Ranką laikyk prie pat atramos, kad nereikėtų siekti.
Skaičiuok iškvėpimus, ne sekundes.
Nekalbėk, kol laikai pozą.
Pasitrauk nuo aštrių baldų kampų.
Jei šiandien sekasi prasčiau, tai įprasta – neskubėk.
Įsivaizduok, kad pėda įsišaknija grindyse.
Atpalaiduok rankų pirštus.
Liemenį laikyk tiesų, nepalinkdamas į šoną.
Pradėk tada, kai jauti, kad stovi tvirtai.
Įsitikink, kad po kojomis nėra laidų ar žaislų.
Įjunk šviesą: tamsoje pusiausvyra prastesnė.
Žvilgsniu nebėgiok po kambarį.
Lengvai įtempk sėdmenis.
Jei pavargo pėda, papurtyk ją prieš antrą pusę.
Stovėk šonu į atramą, kad ją būtų lengva pasiekti.
Nejudink galvos į šalis.
Svorį jausk pėdos viduryje, ne ant krašto.
Po bandymo atsisėsk, jei jauti nuovargį.
Žandikaulį laikyk laisvą.
Mintyse ramiai pasakyk „stoviu“.`.split('\n').filter(Boolean);
  const EVENING = `
Šįvakar pritemdyk ryškiausią lubų šviesą valanda anksčiau.
Paruošk rytojaus drabužius prieš vakarienę, ne prieš pat miegą.
Telefono įkroviklį perkelk toliau nuo lovos.
Vakare užrašyk tris rytojaus darbus ir užversk sąsiuvinį.
Prieš miegą paskaityk kelis popierinės knygos puslapius.
Išvėdink miegamąjį prieš guldamasis.
Susitark su namiškiais dėl ramios paskutinės valandos.
Po pietų rinkis arbatą be kofeino.
Ryte atitrauk užuolaidas, vos atsikėlęs.
Rytą kelias minutes pabūk dienos šviesoje.
Nustatyk priminimą ne keltis, o pradėti ruoštis miegui.
Naktį laikrodį pasuk taip, kad nematytum skaičių.
Jei neužmiegi ir erzina, atsikelk ir ramiai pabūk prislopintoje šviesoje.
Lovoje neperžiūrinėk darbo laiškų.
Vakarienę valgyk ne pačiu paskutiniu momentu.
Suplanuok, kada išjungsi televizorių, ir laikykis to šį vakarą.
Įrašyk dienoraštyje, kas vakar trukdė užmigti.
Jei triukšminga, išbandyk ausų kištukus, jei tau tai saugu.
Miegamajame patikrink, ar ne per šilta.
Savaitgalį kelkis ne daugiau kaip valanda vėliau nei darbo dieną.
Vietoj naujienų prieš miegą pasiklausyk ramaus įrašo su išjungimo laikmačiu.
Skalbinius ir popierius nuo lovos perkelk kitur.
Vakare trumpai pasimankštink švelniai, ne intensyviai.
Susikurk trijų žingsnių ritualą ir kartok jį savaitę.
Neramias mintis užrašyk ant lapelio ir palik kitame kambaryje.
Pasitikrink, ar pagalvė patogi ir nespaudžia kaklo.
Šiltas dušas vakare gali būti malonus ritualo pradžios ženklas.
Alkoholio nelaikyk miego priemone.
Jei miegi dieną, tegul pogulis būna trumpas ir ne per vėlai popiet.
Pastebėk, kurį vakarą užmigai lengviausiai ir kas tada buvo kitaip.`.split('\n').filter(Boolean);
  const RELAXTIPS = `
Šiandien du kartus patikrink, ar pečiai nepakelti link ausų.
Prie kompiuterio pastebėk, ar nesukandai dantų.
Laikydamas telefoną, atleisk nykštį.
Stovėdamas eilėje atpalaiduok pilvą.
Vairuodamas tik pastebėk suspaustas rankas ir švelniai atleisk, nenuleisdamas akių nuo kelio.
Prieš sunkų skambutį lėtai iškvėpk ir nuleisk pečius.
Skaitydamas pastebėk surauktą kaktą.
Plaudamas rankas skirk kelias sekundes plaštakoms atleisti.
Kiekvieną kartą atsisėdęs patikrink blauzdas.
Vakare pastebėk, kur kūne liko daugiausia įtampos.
Po susirinkimo pasukiok riešus.
Rašydamas rašiklį laikyk lengviau.
Sėdėdamas patikrink, ar nesusuki kojų į mazgą.
Išgirdęs telefono garsą, pastebėk, kas įsitempia.
Gamindamas nuleisk alkūnes ir pečius.
Važiuodamas autobusu rankeną spausk tik tiek, kiek reikia saugumui.
Atsikėlęs ryte pasirąžyk neskubėdamas.
Laukdamas, kol užvirs vanduo, tris kartus ramiai iškvėpk.
Prie ekrano kartais pažvelk į tolį ir atleisk akis.
Pastebėk, ar nesulaikai kvapo, kai susikaupi.
Eidamas patikrink, ar rankos juda laisvai.
Prieš miegą leisk liežuviui ramiai gulėti burnoje.
Išgirdęs nemalonią žinią, pirmiausia atleisk žandikaulį.
Sunkų krepšį perimk į abi rankas.
Kai skubi, pastebėk, ar žingsnis netampa kietas.
Atidaręs duris, sustok sekundei ir iškvėpk.
Per pietus valgyk neįtempdamas pečių.
Užsidėjęs ausines, patikrink kaklo padėtį.
Sėsdamasis leisk atlošui paimti svorį.
Dienos pabaigoje įvertink įtampą nuo 0 iki 10 ir užsirašyk.`.split('\n').filter(Boolean);
  const BREAKIDEAS = `
Atsistok ir lėtai pasirąžyk rankomis į viršų.
Nueik atsinešti stiklinės vandens.
Paeik koridoriumi ir grįžk.
Pažiūrėk pro langą į tolimiausią matomą daiktą.
Kelis kartus pakilk ant pirštų galų, laikydamasis stalo.
Pasukiok pečius pirmyn ir atgal.
Atsistok ir atsisėsk kelis kartus be rankų, jei tai lengva.
Išvėdink kambarį ir pabūk prie lango.
Palaistyk augalą.
Telefono pokalbį atlik stovėdamas ar vaikščiodamas.
Palipk kelias pakopas, laikydamasis turėklo.
Lėtai pasuk galvą į vieną ir į kitą pusę, be staigių judesių.
Ištiesk pirštus ir pasukiok riešus.
Paeik iki kolegos, užuot rašęs žinutę.
Sutvarkyk vieną lentyną stovėdamas.
Atsistok ir perkelk svorį nuo vienos kojos ant kitos.
Atlik kelis atsispaudimus nuo sienos.
Išnešk šiukšles.
Atsistojęs švelniai suglausk mentes ir atleisk.
Paeik vietoje vieną minutę.
Nueik iki pašto dėžutės ar durų.
Pasistiebk ir nusileisk, tada pakelk kojų pirštus.
Atsistojęs padaryk kelis lėtus liemens posūkius.
Paruošk arbatos ir palauk jos stovėdamas.
Pakabink ar sulankstyk vieną drabužį.
Išeik trumpam į balkoną ar kiemą.
Pamojuok rankomis, tarsi purtytum vandenį.
Apeik stalą kelis ratus abiem kryptimis.
Atsistojęs atsiremk delnais į stalą ir švelniai ištiesk nugarą.
Pažymėk kalendoriuje kitą pertrauką ir nueik iki virtuvės.
Pakeisk darbo vietą ir kelias minutes skaityk stovėdamas.
Paeik lauke, jei oras leidžia.
Padaryk kelis žingsnius kulnais, laikydamasis atramos.
Atsistok ir lėtai iškėlęs rankas tris kartus iškvėpk.
Nunešk puodelį į virtuvę ir jį išplauk.
Pasisveikink su kuo nors gyvai.`.split('\n').filter(Boolean);

  /* ---------- 1. Ėjimas pagal ritmą ---------- */
  const WALK = [[[1, 90]], [[2, 100]], [[3, 100]], [[1, 90], [2, 105], [1, 90]], [[1, 95], [3, 110], [1, 95]], [[1, 115], [1, 90], [1, 115], [1, 90], [1, 115], [1, 90], [1, 115], [1, 90]]];
  function click(ac) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.04); }
  async function runWalk(x) {
    const phases = WALK[x.level - 1]; let ac = null, sound = false;
    await new Promise(res => {
      x.clear(); x.p('Žingsniuok į taktą: vienas mirktelėjimas – vienas žingsnis. Galima ir vietoje.', 'sr-q'); safe(x, 'lygus, apšviestas kelias arba žingsniavimas vietoje. Skauda krūtinę, trūksta oro ar svaigsta galva – sustok. Vaikai – su suaugusiuoju, senjorai – savo tempu, prireikus su atrama.'); x.p('Šio karto užuomina: ' + x.draw('ejimas' + x.level, WALKTIPS, 1)[0], 'note');
      x.add(x.el('ul', null, phases.map(p => x.el('li', null, `${p[0]} min. po ${x.form(p[1], 'žingsnį', 'žingsnius', 'žingsnių')} per minutę`))));
      const chk = x.el('input', { type: 'checkbox' }); x.add(x.el('label', { class: 'pq-check' }, chk, x.el('span', null, 'Su garsu')));
      const go = x.btn('Eiti', () => { sound = chk.checked; if (sound) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); x.onStop(() => ac.close()); } catch (e) { ac = null; } } res(); }); x.row(go); x.auto(() => go);
    });
    let walked = 0, stopped = false;
    for (let i = 0; i < phases.length && !stopped; i++) {
      const [min, bpm] = phases[i];
      await new Promise(res => {
        x.clear(); x.p(`Atkarpa ${i + 1} iš ${phases.length}: ${x.form(bpm, 'žingsnis', 'žingsniai', 'žingsnių')} per minutę`, 'sr-head');
        const dot = x.el('div', { class: 'pq-beat', 'aria-hidden': 'true' }); x.add(dot);
        let left = false, over = false;
        const beat = x.every(60000 / bpm, () => { left = !left; dot.textContent = left ? 'Kairė' : 'Dešinė'; dot.classList.toggle('on', left); if (ac) click(ac); });
        const finish = () => { if (over) return; over = true; x.cancel(beat); t.stop(); walked += min * 60 - t.left; res(); };
        const t = x.countdown(min * 60, finish, 'Liko');
        const end = x.btn('Baigti anksčiau', () => { stopped = true; finish(); }, 'alt'); x.row(end); x.auto(() => end);
      });
    }
    const talk = ['Galėjau dainuoti – lengva', 'Galėjau kalbėti, bet ne dainuoti – vidutiniškai', 'Vos ištariau kelis žodžius – sunku'];
    const r = await x.ask('Kalbėjimo testas: kaip jauteisi?', talk, { head: 'Pabaiga' });
    x.done({ label: `Eita ${mmss(walked)}; pojūtis: ${talk[r].split(' – ')[1]}`, note: r === 2 ? 'Per sunku – rinkis žemesnį lygį ar lėtesnį tempą.' : 'Vidutinis intensyvumas dažniausiai jaučiasi taip: kalbėti gali, dainuoti – sunku.' });
  }

  /* ---------- 2. Jėgos pratimai: serijos ir poilsis ---------- */
  // judesiai pagal grupes; kaskart imamas kitas (judesiai tyčia kartojasi per kelis kartus)
  const LEGS = [['Stojimasis nuo kėdės', 'Sėdėk ant tvirtos, neslystančios kėdės. Atsistok ir lėtai atsisėsk. Jei reikia, padėk sau rankomis.'], ['Pasistiebimai', 'Laikydamasis atramos pakilk ant pirštų galų ir lėtai nusileisk.'], ['Kojos kėlimas į šoną', 'Laikykis atramos. Tiesią koją kelk į šoną neaukštai ir lėtai nuleisk; liemens nelenk. Kartojimai – kiekvienai kojai.'], ['Kojos kėlimas atgal', 'Laikykis atramos. Tiesią koją kelk truputį atgal, nesiriesdamas per juosmenį. Kartojimai – kiekvienai kojai.'], ['Mažas pritūpimas', 'Laikykis tvirtos atramos. Truputį sulenk kelius, tarsi sėstumeisi, ir atsitiesk. Nesileisk giliau, nei patogu.'], ['Kelio tiesimas sėdint', 'Sėdėk tiesiai. Lėtai ištiesk vieną koją, palaikyk ir nuleisk. Kartojimai – kiekvienai kojai.']];
  const ARMS = [['Atsispaudimai nuo sienos', 'Delnai ant sienos pečių aukštyje, kūnas tiesus. Lenk alkūnes artėdamas prie sienos ir atsistumk.'], ['Menčių suglaudimas', 'Stovėk ar sėdėk tiesiai. Švelniai suglausk mentes, palaikyk sekundę ir atleisk.'], ['Delnų spaudimas', 'Delnus suglausk prieš krūtinę ir lengvai spausk vieną į kitą kelias sekundes, ramiai kvėpuodamas.'], ['Rankų kėlimas su buteliukais', 'Paimk po mažą vandens buteliuką. Kelk rankas į šonus iki pečių aukščio arba žemiau ir lėtai nuleisk.']];
  const TRUNK = [['Tiltelis gulint', 'Gulėk ant nugaros sulenkęs kelius. Kelk dubenį, palaikyk sekundę ir nuleisk.'], ['Žygiavimas sėdint', 'Sėdėk tiesiai ant kėdės krašto, neatsiremk. Pakaitomis kelk kelius, liemuo ramus.'], ['Kelių kėlimas stovint', 'Laikykis atramos. Pakaitomis kelk kelį iki patogaus aukščio.'], ['Pilvo įtempimas sėdint', 'Sėdėk tiesiai. Iškvėpdamas lengvai įtrauk ir įtempk pilvą, palaikyk kelias sekundes, kvėpuok toliau.']];
  const STR = [[1, 6, 3], [2, 6, 3], [2, 8, 3], [2, 10, 4], [3, 10, 4], [3, 12, 4]];
  async function runStrength(x) {
    const [sets, reps, k] = STR[x.level - 1], rest = 45; let done = 0; const total = sets * k;
    const rot = x.get('rot') || 0; x.set('rot', rot + 1);
    const moves = [LEGS[rot % LEGS.length], ARMS[rot % ARMS.length], TRUNK[rot % TRUNK.length], LEGS[(rot + 3) % LEGS.length]].slice(0, k);
    await new Promise(res => {
      x.clear(); x.p('Šiandienos judesiai: ' + moves.map(m => m[0]).join(', ') + '.', 'sr-q');
      safe(x, 'judesys neturi skaudėti – jei skauda, praleisk jį. Kėdė tvirta, neslystanti, geriausia prie sienos. Vaikai – be svorių ir prižiūrimi, senjorai – su atrama šalia.');
      const ok = x.btn('Supratau, pradedu', res); x.row(ok); x.auto(() => ok);
    });
    for (let s = 0; s < sets; s++) for (let i = 0; i < k; i++) {
      await new Promise(res => {
        x.clear(); x.p(`Serija ${s + 1} iš ${sets} · pratimas ${i + 1} iš ${k}`, 'sr-head'); x.p(`<b>${moves[i][0]}</b> × ${reps}`, 'sr-q'); x.p(moves[i][1]); x.p('Kvėpuok, nesulaikyk kvapo. Judėk lėtai.', 'note');
        const ok = x.btn('Atlikau', () => { done++; res(); }), skip = x.btn('Praleisti', res, 'alt'); x.row(ok, skip); x.auto(() => ok);
      });
      if (s === sets - 1 && i === k - 1) break;
      await new Promise(res => {
        x.clear(); x.p('Poilsis', 'sr-q'); let over = false; const finish = () => { if (over) return; over = true; t.stop(); res(); };
        const t = x.countdown(rest, finish, 'Liko'); const skip = x.btn('Pasiruošęs', finish, 'alt'); x.row(skip); x.auto(() => skip);
      });
    }
    const feel = ['Lengva', 'Vidutiniškai', 'Sunku'];
    const r = await x.ask('Kaip buvo?', feel, { grid: true, head: 'Pabaiga', auto: 1 });
    x.done({ score: done, total, label: `Atlikta pratimų: ${done} iš ${total}; ${feel[r].toLowerCase()}`, note: ['Jei taip bus kelis kartus iš eilės, bandyk kitą lygį.', 'Geras krūvis – lik šiame lygyje savaitę ar dvi.', 'Kitą kartą rinkis žemesnį lygį.'][r] + ' Tarp jėgos treniruočių palik bent vieną poilsio dieną.' });
  }

  /* ---------- 3. Pusiausvyra: laikyk ir matuok ---------- */
  const POSES = [
    ['Pėdos kartu', 'Stovėk suglaudęs pėdas.', 10], ['Pusiau viena prieš kitą', 'Vienos pėdos kulnas prie kitos nykščio šono.', 15], ['Viena pėda prieš kitą', 'Priekinės pėdos kulnas liečia galinės pirštus.', 20],
    ['Ant vienos kojos', 'Pakelk vieną pėdą nuo žemės.', 20], ['Ant vienos kojos ilgiau', 'Pakelk vieną pėdą; žiūrėk į tašką priešais.', 30], ['Viena prieš kitą užsimerkus', 'Kaip 3 lygyje, bet užmerk akis. Ranką laikyk prie pat atramos.', 20]
  ];
  function hold(x, label, target) {
    return new Promise(res => {
      x.clear(); x.p(label, 'sr-q'); x.p(`Tikslas ${target} s. Paspausk ir laikyk mygtuką; atleisk, kai prireikia atramos ar pajudini pėdą.`, 'note');
      const out = x.el('div', { class: 'sr-clock' }, '0 s'); const b = x.el('button', { type: 'button', class: 'pq-hold' }, 'Laikyti');
      const warn = x.el('p', { class: 'note', role: 'status' });
      let t0 = 0, tick = null, over = false;
      const secs = () => Math.min(target, (Date.now() - t0) / 1000 * x.speed);
      const down = e => { if (e) e.preventDefault(); if (t0 || over) return; t0 = Date.now(); b.classList.add('on'); tick = x.every(200, () => { out.textContent = Math.floor(secs()) + ' s'; if (secs() >= target) up(); }); };
      const up = () => {
        if (!t0 || over) return;
        // trumpas bakstelėjimas neįrašomas kaip 0 s
        if (secs() < 1) { x.cancel(tick); t0 = 0; b.classList.remove('on'); out.textContent = '0 s'; warn.textContent = 'Laikyk mygtuką nuspaustą, kol išlaikai pozą.'; return; }
        warn.textContent = ''; over = true; x.cancel(tick); const v = Math.round(secs()); out.textContent = v + ' s'; b.disabled = true; b.classList.remove('on'); const nx = x.btn('Toliau', () => res(v)); x.row(nx); x.auto(() => nx); };
      b.onpointerdown = e => { down(e); try { b.setPointerCapture(e.pointerId); } catch (_) { /* testo įvykiai */ } };
      b.onpointerup = up; b.onpointercancel = up; b.oncontextmenu = e => e.preventDefault();
      b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); };
      b.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') up(); };
      x.add(out, b, warn); x.auto(() => over ? null : { hold: b, ms: 300 });
    });
  }
  async function runBalance(x) {
    const [name, how, target] = POSES[x.level - 1];
    await new Promise(res => { x.clear(); x.p(`<b>${name}.</b> ${how}`, 'sr-q'); safe(x, 'stovėk prie sienos, stalviršio ar kito tvirto daikto, ant neslidžių grindų, kad bet kada galėtum įsikibti. Vaikus prižiūri suaugęs. Senjorams ir jau griuvusiems – tik su atrama po ranka, geriausia, kai kas nors šalia.' + (x.level === 6 ? ' <b>Užsimerkus nedaryk be šalia stovinčio žmogaus.</b>' : '')); x.p('Šio karto užuomina: ' + x.draw('pusiausvyra' + x.level, BALTIPS, 1)[0], 'note'); const ok = x.btn('Atrama šalia', res); x.row(ok); x.auto(() => ok); });
    const res = [];
    const sides = name === 'Pėdos kartu' ? ['Pirmas bandymas', 'Antras bandymas'] : ['Pirma pusė (kairė koja priekyje ar atraminė)', 'Antra pusė (dešinė)'];
    for (const side of sides) res.push(await hold(x, side, target));
    const best = x.get('best' + x.level) || 0, now = sum(res); if (now > best) x.set('best' + x.level, now);
    x.done({ score: now, total: target * 2, label: `Išlaikyta: ${res[0]} s ir ${res[1]} s (tikslas po ${target} s)`, note: best ? `Ankstesnė geriausia suma šiame lygyje: ${best} s.` : 'Pirmas matavimas šiame lygyje – palygink po savaitės.' });
  }

  /* ---------- 4. Miego skaičiuoklė ir dienoraštis ---------- */
  const min = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const diff = (from, to) => (min(to) - min(from) + 1440) % 1440;
  const hm = m => `${Math.floor(m / 60)} val. ${Math.round(m % 60)} min.`;
  const clock = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  // ribos: minutės – sveiki skaičiai 0–600; neįtikėtiną naktį perklausiame (antrą kartą priimame)
  function nightIssue(v) {
    if (v.length < 2) return null;
    const bed = diff(v[0], v[1]);
    if (v.length > 2 && +v[2] + +v[3] > bed) return { error: `Užmigimo ir pabudimų minučių suma didesnė už laiką lovoje (${hm(bed)}). Patikrink laikus ir minutes.` };
    if (bed > 16 * 60 || bed < 2 * 60) return { ask: `Išeina ${hm(bed)} lovoje – neįprasta. Patikrink, ar nesukeisti laikai; jei viskas teisingai, spausk dar kartą.` };
    return null;
  }
  function form(x, title, fields, check) {
    return new Promise(res => {
      x.clear(); x.p(title, 'sr-q');
      const ins = fields.map(f => { const i = x.el('input', { type: f.type, 'aria-label': f.label, min: f.type === 'number' ? '0' : null, max: f.type === 'number' ? '600' : null, inputmode: f.type === 'number' ? 'numeric' : null }); x.add(x.el('label', { class: 'f' }, f.label, i)); return i; });
      const msg = x.p('', 'note'); msg.setAttribute('role', 'alert'); let asked = '';
      const ok = x.btn('Skaičiuoti', () => {
        const v = ins.map(i => i.value);
        if (v.some((s, k) => s === '' && fields[k].type === 'time') || v.some((s, k) => s === '' && !ins[k].validity.badInput)) { msg.textContent = 'Užpildyk visus laukus.'; return; }
        if (v.some((s, k) => fields[k].type === 'number' && !/^\d{1,3}$/.test(s) || fields[k].type === 'number' && +s > 600)) { msg.textContent = 'Minutės turi būti sveikas skaičius nuo 0 iki 600 (ne neigiamas).'; return; }
        const issue = check && check(v);
        if (issue && issue.error) { msg.textContent = issue.error; return; }
        if (issue && issue.ask && asked !== v.join()) { asked = v.join(); msg.textContent = issue.ask; msg.classList.add('sr-ask'); return; }
        res(v);
      }); x.row(ok);
      x.auto(() => { const j = ins.findIndex(i => i.value === ''); return j < 0 ? ok : { fill: ins[j], value: fields[j].sample }; });
    });
  }
  const show = (x, html) => new Promise(res => { x.clear(); x.p(html, 'sr-fb'); const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx); });
  const NIGHT = [{ type: 'time', label: 'Atsiguliau', sample: '23:00' }, { type: 'time', label: 'Atsikėliau', sample: '07:00' }, { type: 'number', label: 'Per kiek minučių užmigau', sample: '20' }, { type: 'number', label: 'Kiek minučių pabudęs naktį', sample: '10' }];
  const night = v => { const bed = diff(v[0], v[1]), sleep = Math.max(0, bed - (+v[2]) - (+v[3])); return { bed, sleep, eff: bed ? Math.round(100 * sleep / bed) : 0, wake: v[1] }; };
  async function runSleep(x) {
    const L = x.level;
    let label = '', note = 'NHLBI (JAV) rašo, kad suaugusieji, miegantys mažiau nei 7 val., gali turėti daugiau sveikatos sutrikimų už miegančius bent 7 val.';
    if (L === 1) {
      const v = await form(x, 'Praėjusi naktis', NIGHT.slice(0, 2), nightIssue); label = 'Lovoje: ' + hm(diff(v[0], v[1]));
    } else if (L <= 3) {
      const n = night(await form(x, 'Praėjusi naktis (apytiksliai)', NIGHT, nightIssue));
      label = L === 2 ? 'Miego: apie ' + hm(n.sleep) : `Miego apie ${hm(n.sleep)} iš ${hm(n.bed)} lovoje (${n.eff} %)`;
    } else if (L === 4) {
      const wakes = [];
      for (const name of ['Užvakar', 'Vakar', 'Šiandien']) { const v = await form(x, name + ': kada atsikėlei?', [{ type: 'time', label: 'Atsikėlimo laikas', sample: '07:15' }]); wakes.push(min(v[0])); }
      // skirtumas skaičiuojamas paros rate: 23:50 ir 00:10 skiriasi 20 min., ne 23 val. 40 min.
      const sorted = wakes.slice().sort((a, b) => a - b);
      const spread = 1440 - Math.max(...sorted.map((t, i) => i ? t - sorted[i - 1] : t + 1440 - sorted[sorted.length - 1]));
      label = 'Atsikėlimo laikų skirtumas: ' + hm(spread); note = spread > 60 ? 'Daugiau nei valandos skirtumas. Pabandyk savaitę keltis panašiu metu, taip pat ir savaitgalį.' : 'Keliesi gana pastoviai – tai padeda išlaikyti reguliarų ritmą.';
    } else if (L === 5) {
      const v = await form(x, 'Suplanuok vakarą (skaičiuota suaugusiajam; vaikams ir paaugliams miego reikia daugiau)', [{ type: 'time', label: 'Kada reikia keltis', sample: '07:00' }, { type: 'number', label: 'Per kiek minučių paprastai užmiegi', sample: '20' }]);
      const bed = min(v[0]) - 7.5 * 60 - (+v[1]);
      await show(x, `Kad miegotum apie 7,5 val.:<br><b>${clock(bed - 60)}</b> – pritemdyk šviesą, baik darbus;<br><b>${clock(bed)}</b> – į lovą;<br><b>${v[0]}</b> – kelkis.`);
      label = 'Planas: į lovą ' + clock(bed) + ', keltis ' + v[0];
    } else {
      const list = x.get('diary') || [];
      const n = night(await form(x, `Dienoraštis: įrašyta naktų ${list.length}. Pridėk praėjusią.`, NIGHT, nightIssue));
      list.push(n); while (list.length > 14) list.shift(); x.set('diary', list);
      const avg = sum(list.map(z => z.sleep)) / list.length, wakes = list.map(z => min(z.wake));
      label = `Naktų: ${list.length}; vidutiniškai miego ${hm(avg)}`;
      note = `Vidutinė miego dalis lovoje: ${Math.round(sum(list.map(z => z.eff)) / list.length)} %. Atsikėlimo skirtumas: ${hm(Math.max(...wakes) - Math.min(...wakes))} Pildyk bent 7 naktis. ` + note;
    }
    x.done({ label, note: '<b>Vakaro idėja:</b> ' + x.draw('vakaras' + L, EVENING, 1)[0] + '<br>' + note + ' Jei savaitėmis sunku užmigti, knarki su kvėpavimo pauzėmis ar dieną nenugalimai traukia į miegą – kreipkis į gydytoją.' });
  }

  /* ---------- 5. Raumenų įtempimas ir atleidimas ---------- */
  const PARTS = [['Plaštakos', 'Sugniaužk kumščius.', 'hands'], ['Rankos', 'Sulenk alkūnes, įtempk žastus.', 'arms'], ['Pečiai', 'Pakelk pečius link ausų.', 'shoulders'], ['Veidas', 'Švelniai surauk veidą.', 'face'], ['Pilvas', 'Įtempk pilvą.', 'belly'], ['Šlaunys', 'Spausk kelius vieną prie kito.', 'thighs'], ['Blauzdos', 'Patrauk pėdų pirštus į save.', 'calves'], ['Pėdos', 'Švelniai suriesk kojų pirštus.', 'feet']];
  const SHAPES = { face: ['<circle cx="60" cy="24" r="17"/>'], shoulders: ['<rect x="32" y="44" width="56" height="16" rx="8"/>'], belly: ['<rect x="42" y="63" width="36" height="52" rx="10"/>'], arms: ['<rect x="18" y="52" width="12" height="56" rx="6"/>', '<rect x="90" y="52" width="12" height="56" rx="6"/>'], hands: ['<circle cx="24" cy="120" r="9"/>', '<circle cx="96" cy="120" r="9"/>'], thighs: ['<rect x="42" y="119" width="15" height="54" rx="7"/>', '<rect x="63" y="119" width="15" height="54" rx="7"/>'], calves: ['<rect x="43" y="177" width="13" height="48" rx="6"/>', '<rect x="64" y="177" width="13" height="48" rx="6"/>'], feet: ['<rect x="34" y="228" width="22" height="11" rx="5"/>', '<rect x="64" y="228" width="22" height="11" rx="5"/>'] };
  function body(x, part) {
    const s = Object.keys(SHAPES).map(k => SHAPES[k].map(sh => sh.replace('/>', ` class="${k === part ? 'on' : ''}"/>`)).join('')).join('');
    return x.el('div', { class: 'pq-body', html: `<svg viewBox="0 0 120 245" role="img" aria-label="Kūno schema">${s}</svg>` });
  }
  function phase(x, title, text, part, sec) {
    return new Promise(res => {
      x.clear(); x.p(title, 'sr-q'); x.p(text); x.add(body(x, part)); let over = false; const finish = () => { if (over) return; over = true; t.stop(); res(); };
      const t = x.countdown(sec, finish, ''); const skip = x.btn('Toliau', finish, 'alt'); x.row(skip); x.auto(() => skip);
    });
  }
  function scale(x, q, warn) {
    return new Promise(res => { x.clear(); x.p(q, 'sr-q'); if (warn) safe(x, warn); const out = x.el('div', { class: 'sr-clock' }, '5'); const r = x.el('input', { type: 'range', min: '0', max: '10', value: '5', 'aria-label': q }); r.oninput = () => out.textContent = r.value; x.add(out, r); const ok = x.btn('Toliau', () => res(+r.value)); x.row(ok); x.auto(() => ok); });
  }
  async function runRelax(x) {
    const L = x.level, idx = [[0, 2], [0, 1, 2, 3], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7]][L - 1];
    const before = await scale(x, 'Kiek įsitempęs jautiesi dabar? (0–10)', L < 6 ? 'Įtempk švelniai, be skausmo, nesulaikyk kvapo; skaudamą vietą praleisk. Turint aukštą kraujospūdį ar širdies ligą – labai švelniai arba rinkis 6 lygį (be įtempimo). Vaikams – trumpai ir be jėgos.' : 'šiame lygyje nieko įtempti nereikia. Jei svaigsta galva ar darosi neramu – atsimerk ir sustok.');
    for (const i of idx) {
      const [name, how, key] = PARTS[i];
      if (L < 6) await phase(x, name + ': įtempk', how + ' Vidutiniškai, ne iš visų jėgų. Jei skauda ar yra trauma – praleisk.', key, 5);
      await phase(x, name + ': atleisk', L < 6 ? 'Paleisk ir pajusk skirtumą.' : 'Neįtempk – tik nukreipk dėmesį ir leisk atsipalaiduoti.', key, L < 3 ? 10 : 15);
    }
    const after = await scale(x, 'O dabar? (0–10)');
    x.done({ label: `Įtampa prieš ${before}, po ${after}`, note: (after < before ? 'Įtampa sumažėjo. Įsimink pojūtį – vėliau jį pavyks susikurti greičiau.' : 'Šį kartą nesumažėjo – taip būna. Pabandyk ramesnėje vietoje.') + '<br><b>Dienai:</b> ' + x.draw('itampa' + L, RELAXTIPS, 1)[0] });
  }

  /* ---------- 6. Sėdėjimo pertraukų dienotvarkė ---------- */
  const DAY = 16, LIMIT = [4, 3, 2, 2, 2, 1], BUSY = [0, 0, 0, 3, 4, 3];
  const slot = i => clock(9 * 60 + i * 30);
  function longest(breaks) { let s = 0, m = 0; for (let i = 0; i < DAY; i++) { s = breaks.has(i) ? 0 : s + 1; m = Math.max(m, s); } return m; }
  function greedy(busy, lim) { const b = new Set(); let s = 0; for (let i = 0; i < DAY; i++) { if (!busy.has(i) && (s + 1 > lim || (busy.has(i + 1) && s + 2 > lim))) { b.add(i); s = 0; } else s++; } return b; }
  async function runBreaks(x) {
    const L = x.level, lim = LIMIT[L - 1];
    let busy = new Set(); while (busy.size < BUSY[L - 1]) { const i = 1 + x.rnd(DAY - 2); if (![i - 1, i, i + 1].some(j => busy.has(j))) busy.add(i); }
    const sol = greedy(busy, lim), budget = sol.size + 2; let tries = 0;
    await new Promise(res => {
      x.clear(); safe(x, 'atsistok neskubėdamas; jei svaigsta galva – įsikibk ir palauk. Vaikams ir senjorams pertrauka – lengvas pajudėjimas, ne mankšta iki nuovargio.');
      x.p(`Darbo diena 9:00–17:00. Pažymėk pertraukas taip, kad iš eilės nesėdėtum ilgiau nei <b>${lim * 30} min.</b> Daugiausia pertraukų: ${budget}.`, 'sr-q');
      if (busy.size) x.p('Susitikimų metu (pažymėta „užimta“) atsistoti negali.', 'note');
      const mine = new Set(); const msg = x.el('p', { class: 'note', role: 'status' }, 'Pertraukų: 0');
      const cells = Array.from({ length: DAY }, (_, i) => { const b = x.el('button', { type: 'button', class: 'pq-slot', 'aria-pressed': 'false' }, slot(i), x.el('span', null, busy.has(i) ? 'užimta' : 'sėdžiu')); if (busy.has(i)) b.disabled = true; b.onclick = () => { mine.has(i) ? mine.delete(i) : mine.add(i); b.setAttribute('aria-pressed', String(mine.has(i))); b.lastChild.textContent = mine.has(i) ? 'stojuosi' : 'sėdžiu'; msg.textContent = 'Pertraukų: ' + mine.size; }; return b; });
      x.add(x.el('div', { class: 'pq-day' }, cells), msg);
      const ok = x.btn('Tikrinti', () => {
        tries++; const m = longest(mine) * 30;
        if (mine.size > budget) { msg.textContent = `Per daug pertraukų (${mine.size}); leidžiama ${budget}.`; return; }
        if (m > lim * 30) { msg.textContent = `Ilgiausias sėdėjimas ${m} min. – per ilgai.`; return; }
        ok.remove(); cells.forEach(c => c.disabled = true); msg.textContent = `Tinka: ilgiausiai sėdi ${m} min.`; const nx = x.btn('Padaryti pertrauką dabar', res); x.row(nx); x.auto(() => nx);
      }); x.row(ok);
      x.auto(() => { const i = [...sol].find(j => !mine.has(j)); return i == null ? ok : cells[i]; });
    });
    await phase(x, 'Pertrauka dabar', x.draw('pertrauka' + L, BREAKIDEAS, 3).join(' '), 'thighs', 120);
    x.done({ score: tries === 1 ? 1 : 0, total: 1, label: `Dienotvarkė: pertrauka bent kas ${lim * 30} min.; bandymų ${tries}`, note: 'Nusistatyk priminimą telefone tiems laikams, kuriuos pasirinkai.' });
  }

  const S = {
    who: { ref: 'PSO (WHO), faktų lapas', url: 'https://www.who.int/news-room/fact-sheets/detail/physical-activity', title: 'Physical activity', says: 'Suaugusiesiems – bent 150 min. vidutinio intensyvumo veiklos per savaitę; bet koks judėjimas geriau nei joks; verta mažinti sėdėjimą, o raumenų stiprinimas naudingas visiems.', read: 'puslapis' },
    bull: { ref: 'Bull ir kt. (2020), British Journal of Sports Medicine', url: PM(33239350), title: 'World Health Organization 2020 guidelines on physical activity and sedentary behaviour', says: 'PSO gairės: 150–300 min. vidutinio arba 75–150 min. didelio intensyvumo aerobinės veiklos per savaitę, reguliarus raumenų stiprinimas, mažiau sėdėjimo.' }
  };

  window.SR.page({
    id: 'pq',
    warnings: [SAFETY],
    intro: 'Šeši būdai pasirūpinti kūnu: ėjimas, jėga, pusiausvyra, miegas, atsipalaidavimas ir sėdėjimo pertraukos.',
    honest: '<b>Sąžiningai.</b> „PQ“ (kūno koeficientas) <b>nėra toks pripažintas matas kaip IQ</b> – čia tai tik srities pavadinimas. Šis puslapis nematuoja sveikatos ir nieko negydo. Jame tyčia nėra dietų, kalorijų, svorio tikslų ar sekinančių krūvių.',
    howto: '<h2>Kaip naudotis</h2><ol><li>Pradėk nuo 1 lygio, net jei atrodo per lengva.</li><li>Rinkis du būdus ir daryk juos dvi savaites.</li><li>Kitus pridėk vėliau – po truputį.</li></ol>',
    methods: [
      {
        id: 'ejimas', title: 'Ėjimas pagal ritmą', sub: 'Eiti žvaliai: apie 100 žingsnių per minutę.', evidence: 'l',
        evidenceWhy: 'PSO rekomenduoja vidutinio intensyvumo judėjimą, o 100 žingsnių per minutę – apytikslis jo orientyras suaugusiesiems. Ėjimo poveikio metaanalizių čia necituojame, todėl žyma žema.',
        what: '<p>Ėjimas – prieinamiausias aerobinis judėjimas. Tyrimuose apie <b>100 žingsnių per minutę</b> daugumai suaugusiųjų atitinka vidutinį intensyvumą, tačiau žmonės skiriasi, todėl klausyk savijautos (kalbėjimo testas).</p>',
        steps: ['Apsiauk patogius batus.', 'Kelias minutes eik ramiai.', 'Įjunk ritmą ir derink žingsnį.', 'Rankos laisvai juda, žvilgsnis pirmyn.', 'Pabaigoje sulėtink.'],
        plan: ['1 lygis.', '2 lygis.', '2 lygis.', 'Poilsis ar ramus pasivaikščiojimas.', '3 lygis.', '3 lygis lauke.', 'Ilgesnis neskubus pasivaikščiojimas.', '4 lygis.', '4 lygis.', 'Poilsis.', '5 lygis.', '5 lygis.', '6 lygis (jei jautiesi gerai).', '10 min. žvaliai be ekrano; palygink savijautą.'],
        measure: '<p>Žvalaus ėjimo minutės per savaitę ir ar tas pats tempas jaučiasi lengviau.</p>',
        mistakes: ['Per greitai nuo pirmos dienos.', 'Žiūri į telefoną eidamas.', 'Praleidęs vieną dieną viską meti.'],
        limits: '<p>Vien ėjimas neatstoja jėgos ir pusiausvyros pratimų.</p>',
        sources: [{ ref: 'Tudor-Locke ir kt. (2018), British Journal of Sports Medicine', url: PM(29858465), title: 'How fast is fast enough? Walking cadence (steps/min) as a practical estimate of intensity in adults', says: 'Apžvalga: ≥100 žingsnių per minutę – nuosekliai pasitvirtinantis apytikslis vidutinio intensyvumo slenkstis suaugusiesiems, nors individualūs skirtumai dideli.' }, S.who, S.bull],
        ex: { goal: 'Eik į taktą ir įvertink savijautą.', levels: ['1 min., 90 per min.', '2 min., 100.', '3 min., 100.', '4 min.: 90 → 105 → 90.', '5 min.: 95 → 110 → 95.', '8 min. intervalai 115 ir 90.'], run: runWalk }
      },
      {
        id: 'jega', title: 'Jėgos pratimai namuose', sub: 'Paprasti judesiai namuose, kaskart kiek kitokie.', evidence: 'l',
        evidenceWhy: 'PSO rekomenduoja raumenų stiprinimą, o stebėjimo tyrimai sieja jį su mažesne ligų ir mirties rizika. Tai ryšys, ne priežasties įrodymas, o tokių lengvų namų pratimų poveikio cituojami šaltiniai netyrė.',
        what: '<p>Raumenų stiprinimas padeda kasdienybėje: atsistoti, panešti, lipti. Čia – 14 paprastų judesių kojoms, rankoms ir liemeniui; kaskart parenkami trys ar keturi, todėl po kelių kartų išbandai visus.</p>',
        steps: ['Lengvai apšilk: paeik, pasuk pečius.', 'Judėk lėtai ir kontroliuojamai.', 'Iškvėpk įtempimo metu.', 'Tarp serijų pailsėk.', 'Didink krūvį tik kai dabartinis lengvas.'],
        plan: ['1 lygis.', 'Poilsis.', '1 lygis.', 'Poilsis.', '2 lygis.', 'Ėjimas.', 'Poilsis.', '2 lygis.', 'Poilsis.', '3 lygis.', 'Poilsis.', '3 ar 4 lygis pagal savijautą.', 'Poilsis.', 'Pakartok 1 dienos lygį ir palygink, kaip jautiesi.'],
        measure: '<p>Atliktų serijų dalis ir savijauta (lengva / vidutiniškai / sunku). Galima skaičiuoti, kiek kartų atsistoji nuo kėdės be rankų.</p>',
        mistakes: ['Sulaikai kvėpavimą.', 'Kėdė slysta ar su ratukais.', 'Treniruojiesi per skausmą ar kasdien be poilsio.'],
        limits: '<p>Šie lengvi pratimai tinka pradžiai; stipresniems reikės didesnio pasipriešinimo ir, geriausia, specialisto patarimo.</p>',
        sources: [{ ref: 'Momma ir kt. (2022), British Journal of Sports Medicine', url: PM(35228201), title: 'Muscle-strengthening activities are associated with lower risk and mortality in major non-communicable diseases', says: '16 perspektyvinių tyrimų: raumenų stiprinimas siejosi su 10–17 % mažesne mirties ir kelių lėtinių ligų rizika; daugiausia naudos – apie 30–60 min. per savaitę. Tai ryšys, ne įrodyta priežastis.' }, S.who],
        ex: { goal: 'Atlik serijas su poilsio laikmačiu.', levels: ['1 serija, 3 pratimai × 6.', '2 serijos × 6.', '2 serijos × 8.', '2 serijos, 4 pratimai × 10.', '3 serijos × 10.', '3 serijos × 12.'], run: runStrength }
      },
      {
        id: 'pusiausvyra', title: 'Pusiausvyra', sub: 'Stovėsenos, kurios pamažu sunkėja.', evidence: 'v',
        evidenceWhy: 'Cochrane apžvalga rodo, kad pratimai mažina vyresnių žmonių griuvimus, o viena metaanalizė – kad treniruotė gerina jaunų suaugusiųjų pusiausvyrą. Tai skirtingi rezultatai skirtingoms grupėms, todėl aukščiausio įvertinimo neskiriame.',
        what: '<p>Pusiausvyra lavinama stovint vis siauresne atrama. Matuok, kiek sekundžių išlaikai, abiem pusėms.</p><p><b>Visada šalia turėk tvirtą atramą.</b> Jei esi vyresnis ar jau griuvai, pradėk su specialistu.</p>',
        steps: ['Atsistok prie stalviršio ar sienos.', 'Žiūrėk į nejudantį tašką.', 'Kvėpuok ramiai.', 'Įsikibk vos pajutęs, kad griūni.', 'Daryk abiem pusėms.'],
        games: [['reakcija', 'Reakcijos treniruotė']],
        plan: ['1 lygis.', '2 lygis.', '2 lygis.', '3 lygis.', '3 lygis.', 'Poilsis.', 'Palygink su 2 diena.', '4 lygis.', '4 lygis; valydamasis dantis pastovėk ant vienos kojos prie kriauklės.', '5 lygis.', '5 lygis.', 'Poilsis.', '6 lygis, tik jei 3 lygis lengvas.', 'Pakartok 3 lygį ir palygink.'],
        measure: '<p>Išlaikytos sekundės tame pačiame lygyje – kairei ir dešinei.</p>',
        mistakes: ['Nėra atramos šalia.', 'Treniruojiesi ant kilimėlio, kuris slysta.', 'Iškart užsimerki.'],
        limits: '<p>Laikant telefoną ir spaudžiant mygtuką matavimas apytikslis. Galvos svaigimą ar staigiai suprastėjusią pusiausvyrą turi įvertinti gydytojas.</p>',
        sources: [
          { ref: 'Sherrington ir kt. (2019), Cochrane Database of Systematic Reviews', url: PM(30703272), title: 'Exercise for preventing falls in older people living in the community', says: 'Cochrane apžvalga (iš viso 108 tyrimai, 60+ m.): 59 tyrimų (12 981 dalyvio) duomenimis, pratimai sumažino griuvimų dažnį 23 % (didelio patikimumo įrodymai).' },
          { ref: 'Lesinski ir kt. (2015), Sports Medicine', url: PM(25430598), title: 'Dose-response relationships of balance training in healthy young adults', says: '25 tyrimų metaanalizė: pusiausvyros treniruotė veiksmingai gerino jaunų sveikų suaugusiųjų pusiausvyrą stovint ramiai ir atliekant planuotus judesius.' }
        ],
        ex: { goal: 'Laikyk mygtuką tol, kol išlaikai pozą.', levels: ['pėdos kartu, 10 s.', 'pusiau viena prieš kitą, 15 s.', 'viena prieš kitą, 20 s.', 'ant vienos kojos, 20 s.', 'ant vienos kojos, 30 s.', 'viena prieš kitą užsimerkus, 20 s.'], run: runBalance }
      },
      {
        id: 'miegas', title: 'Miego įpročiai', sub: 'Suskaičiuoti, pastebėti ir suplanuoti miegą.', evidence: 'l',
        evidenceWhy: 'Miego trukmė svarbi sveikatai, bet ar skaičiavimas ir planavimas pagerina miegą, cituojami šaltiniai netyrė. Atskirų „miego higienos“ patarimų poveikis bendrai populiacijai mažai patikrintas.',
        what: '<p>Šis pratimas padeda pamatyti tikrus skaičius: kiek laiko praleidi lovoje, kiek miegi ir ar keliesi panašiu metu.</p><p>Tai <b>ne nemigos gydymas</b>.</p>',
        steps: ['Ryte įrašyk apytikslius laikus (nežiūrėk į laikrodį naktį).', 'Pildyk bent savaitę.', 'Pasirink pastovų kėlimosi laiką.', 'Vakare pritemdyk šviesą ir atidėk ekranus.', 'Kofeino turinčius gėrimus gerk pirmoje dienos pusėje.', 'Jei problema tęsiasi – gydytojas.'],
        plan: ['1 lygis.', '2 lygis.', '3 lygis.', '6 lygis: pradėk dienoraštį.', '6 lygis (dienoraštis).', '4 lygis.', '6 lygis.', '5 lygis: vakaro planas.', '6 lygis; laikykis plano.', '6 lygis.', 'Be ekrano 30 min. prieš miegą; 6 lygis.', '6 lygis.', '4 lygis: palygink su 6 diena.', '6 lygis: peržiūrėk vidurkius.'],
        measure: '<p>Vidutinė miego trukmė, kėlimosi laikų skirtumas ir savijauta ryte.</p>',
        mistakes: ['Vejiesi tikslius skaičius ir dėl to nerimauji.', 'Savaitgalį keliesi keliomis valandomis vėliau.', 'Lovoje sprendi darbo reikalus.'],
        limits: '<p>Skaičiai – tavo apytikslis vertinimas, ne matavimas. Dirbant pamainomis ar auginant kūdikį reikia kitokio plano.</p>',
        sources: [
          { ref: 'NHLBI (JAV nacionalinis širdies, plaučių ir kraujo institutas)', url: 'https://www.nhlbi.nih.gov/health/sleep/how-much-sleep', title: 'How Much Sleep Is Enough?', says: 'Suaugusieji, miegantys mažiau nei 7 val., gali turėti daugiau sveikatos sutrikimų nei miegantys 7 val. ar daugiau.', read: 'puslapis' },
          { ref: 'Irish ir kt. (2015), Sleep Medicine Reviews', url: PM(25454674), title: 'The role of sleep hygiene in promoting public health: A review of empirical evidence', says: 'Apžvalga: atskiri patarimai siejasi su miegu, bet tiesioginis jų poveikis bendrai populiacijai dar menkai patikrintas.' }
        ],
        ex: { goal: 'Įrašyk laikus ir pamatyk skaičius.', levels: ['laikas lovoje.', 'miego trukmė.', 'miego dalis lovoje.', '3 rytų pastovumas.', 'vakaro planas.', 'miego dienoraštis.'], run: runSleep }
      },
      {
        id: 'atpalaidavimas', title: 'Raumenų atpalaidavimas', sub: 'Įtempti, paleisti ir pajusti skirtumą.', evidence: 'v',
        evidenceWhy: 'Atsitiktinių imčių tyrimų (daugiausia su pacientais) metaanalizės rodo geresnį subjektyvų miegą ir mažesnį nerimą, tačiau tyrimai labai nevienodi.',
        what: '<p>Progresinė raumenų relaksacija: iš eilės lengvai įtempi raumenų grupę, paskui atleidi. Taip išmoksti pastebėti įtampą ir ją paleisti.</p>',
        steps: ['Atsisėsk ar atsigulk patogiai.', 'Įtempk vidutiniškai apie 5 sekundes.', 'Atleisk ir 10–15 sekundžių stebėk pojūtį.', 'Kvėpuok ramiai, nesulaikyk kvapo.', 'Traumuotas vietas praleisk.'],
        plan: ['1 lygis.', '1 lygis.', '2 lygis.', '2 lygis prieš miegą.', '3 lygis.', '3 lygis.', 'Darbe – tik pečiai ir plaštakos.', '4 lygis.', '4 lygis.', '5 lygis.', '5 lygis.', '6 lygis.', '6 lygis prieš miegą.', 'Palygink įtampos įverčius.'],
        measure: '<p>Įtampa prieš ir po (0–10) ir ar lengviau pastebi įtampą dieną.</p>',
        mistakes: ['Įtempi iš visų jėgų.', 'Skubi per atleidimo fazę.', 'Darai tai vairuodamas.'],
        limits: '<p>Nepakeičia nerimo ar nemigos gydymo.</p>',
        sources: [
          { ref: 'Li ir kt. (2026), Frontiers in Public Health', url: PM(42625730), title: 'The effects of progressive muscle relaxation on sleep quality in adults', says: '14 tyrimų (957 dalyviai): pagerėjo subjektyvi miego kokybė; tyrimų rezultatai labai nevienodi, o 55 m. ir vyresniems reikšmingo poveikio nerasta.' },
          { ref: 'Donato ir kt. (2026), Journal of Psychosomatic Research', url: PM(41633054), title: 'Progressive muscle relaxation technique improves sleep quality and mental health', says: '31 tyrimas (2277 pacientai): geresnis miegas ir mažesnis nerimas; didelis nevienodumas tarp tyrimų.' }
        ],
        ex: { goal: 'Sek kūno schemą: įtempk ir atleisk.', levels: ['2 sritys.', '4 sritys.', '5 sritys.', '6 sritys.', 'visos 8.', '8 sritys be įtempimo.'], run: runRelax }
      },
      {
        id: 'pertraukos', title: 'Sėdėjimo pertraukos', sub: 'Suplanuoti, kada atsistosi.', evidence: 'v',
        evidenceWhy: 'Trumpalaikiai eksperimentai rodo geresnius po valgio gliukozės rodiklius, o mikropertraukos – mažesnį nuovargį; ilgalaikis poveikis mažiau aiškus.',
        what: '<p>Ilgą sėdėjimą verta pertraukti: trumpuose bandymuose ėjimo pertraukos pagerino gliukozės rodiklius po valgio (dalyviai daugiausia turėjo antsvorio). Pratime sudėlioji pertraukas darbo dienoje, įvertinęs susitikimus, ir iškart vieną padarai.</p>',
        steps: ['Pastebėk ilgiausius sėdėjimo ruožus.', 'Prikabink pertrauką prie įpročio (skambutis, vanduo).', 'Atsistok 2–5 minutėms ir paeik.', 'Nusistatyk priminimą.', 'Po savaitės pažiūrėk, kurios pertraukos prigijo.'],
        plan: ['1 lygis.', 'Laikykis to plano darbe.', '2 lygis.', 'Į skambučius atsiliepk stovėdamas.', '3 lygis.', '3 lygis ir laikykis.', 'Aktyvi laisva diena.', '4 lygis.', 'Po pietų – trumpas ėjimas.', '4 lygis.', '5 lygis.', '5 lygis ir laikykis.', '6 lygis.', 'Pasirink ritmą, kurį gali išlaikyti.'],
        measure: '<p>Kiek suplanuotų pertraukų per dieną iš tikrųjų padarei.</p>',
        mistakes: ['Planuoji per tankiai ir viską meti.', 'Pertrauką praleidi prie telefono sėdėdamas.', 'Manai, kad pertraukos atstoja visą judėjimą.'],
        limits: '<p>Jei stovėti ar vaikščioti sunku, judink rankas, pėdas ir pečius sėdėdamas; pasitark su specialistu.</p>',
        sources: [
          { ref: 'Buffey ir kt. (2022), Sports Medicine', url: PM(35147898), title: 'The Acute Effects of Interrupting Prolonged Sitting Time in Adults with Standing and Light-Intensity Walking', says: '7 vienos dienos eksperimentai: trumpos ėjimo pertraukos sumažino gliukozę ir insuliną po valgio labiau nei stovėjimo; poveikio kraujospūdžiui nebuvo.' },
          { ref: 'Albulescu ir kt. (2022), PLOS ONE', url: PM(36044424), title: '"Give me a break!" A systematic review and meta-analysis on the efficacy of micro-breaks', says: 'Mikropertraukos šiek tiek padidino žvalumą ir sumažino nuovargį; bendro darbo našumo reikšmingai nepakeitė.' }
        ],
        ex: { goal: 'Sudėliok pertraukas ir padaryk vieną.', levels: ['ne ilgiau nei 2 val.', 'ne ilgiau nei 1,5 val.', 'ne ilgiau nei 1 val.', '1 val. ir 3 susitikimai.', '1 val. ir 4 susitikimai.', '30 min. ir susitikimai.'], run: runBreaks }
      }
    ]
  });
})();
