// MQ puslapis: moralinis sprendimas. Dilemos be „teisingo atsakymo“, be politinės agitacijos.
(function () {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';
  const ER = id => 'https://eric.ed.gov/?id=' + id;
  const SEP = id => 'https://plato.stanford.edu/entries/' + id + '/';
  const words = s => s.trim().split(/\s+/).filter(Boolean).length;
  const next = (x, label) => new Promise(res => { const b = x.btn(label || 'Toliau', res); x.row(b); x.auto(() => b); });
  function write(x, head, q, o) {
    o = o || {};
    return new Promise(res => {
      x.clear(); if (head) x.p(head, 'sr-head'); x.p(q, 'sr-q'); if (o.help) x.p(o.help, 'note');
      const t = x.el('textarea', { rows: '3', 'aria-label': o.label || 'Atsakymas' }); x.add(t);
      const msg = x.p('', 'note');
      const ok = x.btn('Toliau', () => { if (words(t.value) < (o.min || 4)) { msg.textContent = `Parašyk bent ${o.min || 4} žodžius.`; return; } res(t.value.trim()); }); x.row(ok);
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
    { t: 'Radai, kad bendroje šeimos planšetėje paauglys sūnus ar dukra paliko atidarytą susirašinėjimą.', o: ['Neskaityti', 'Perskaityti'], c: [[0, 'Privatumas'], [1, 'Tėvų atsakomybė už saugumą'], [0, 'Pasitikėjimas'], [1, 'Jei yra pavojus, sužinosiu laiku'], [0, 'Verčiau paklausti tiesiai'], [1, 'Vaikas dar nepilnametis']], tw: 'Ekrane matai žinutę su akivaizdžiu nepažįstamo suaugusiojo kvietimu susitikti.' }
  ];
  async function runDilemma(x) {
    const L = x.level, count = L >= 5 ? 2 : 1, set = x.sample(DIL, count), notes = [];
    for (const d of set) {
      const k = [3, 4, 5, 6, 6, 6][L - 1];
      // bent po vieną svarstymą abiem pusėms
      let cons = [d.c.find(c => c[0] === 0), d.c.find(c => c[0] === 1)];
      cons = x.shuffle(cons.concat(x.sample(d.c.filter(c => !cons.includes(c)), k - 2)));
      if (L === 6) { const own = await write(x, 'Tavo svarstymas', `${x.esc(d.t)}<br><br>Kas čia dar svarbu, ko gali nebūti sąraše?`, { min: 3 }); const side = await x.ask('Už kurį sprendimą kalba tavo svarstymas?', d.o, { grid: true }); cons.push([side, x.esc(own)]); }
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
      if (other) x.p(`Stipriausias svarstymas prieš tavo sprendimą: <b>${other[0][1]}</b>. Ką jam atsakytum?`);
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
    ['Tėvai turi teisę tikrinti paauglio telefoną.', 'Slaptas tikrinimas griauna pasitikėjimą, o be jo paauglys apie pavojų gali ir nepapasakoti.', 'Jums vis tiek, kas nutiks vaikams.', 'Telefonai brangsta.']
  ];
  async function runCounter(x) {
    const L = x.level, set = x.sample(CL, L === 1 ? 4 : L <= 3 ? 2 : 1); let score = 0; const out = [];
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
    { t: 'Šventinės savaitės budėjimai – 12 pamainų. Kiek teks kiekvienam?', unit: 'pam.', total: 12, step: 1, good: 'mažiau', roles: [['Turi mažų vaikų', 'šventės šeimai'], ['Gyvena vienas', 'sako, kad jam vis tiek'], ['Naujokas', 'nedrįsta prieštarauti'], ['Ilgametis darbuotojas', 'budėjo praėjusiais metais']] }
  ];
  async function runVeil(x) {
    const L = x.level, n = [2, 3, 4, 4, 4, 4][L - 1];
    const set = x.sample(VEIL, L === 5 ? 2 : 1), notes = [];
    for (const v of set) {
      const roles = v.roles.slice(0, n), total = v.total;
      const share = () => new Promise(res => {
        x.clear(); x.p(v.t, 'sr-q'); x.p('<b>Kol kas nežinai, kuris būsi.</b>' + (n < 4 ? ` Šiame lygyje dalyvauja ${n}.` : ''), 'note');
        const sum = x.el('p', { class: 'note', role: 'status' });
        const ins = roles.map(r => { const i = x.el('input', { type: 'number', min: '0', max: String(total), step: String(v.step), inputmode: 'numeric', 'aria-label': r[0] }); x.add(x.el('label', { class: 'f' }, r[0] + (L >= 4 ? ' – ' + r[1] : ''), i)); return i; });
        const draw = () => { const s = ins.reduce((a, i) => a + (+i.value || 0), 0); sum.textContent = `Paskirstyta ${s} iš ${total} ${v.unit}`; return s; };
        ins.forEach(i => i.oninput = draw); draw(); x.add(sum);
        const ok = x.btn('Patvirtinti', () => { if (ins.some(i => i.value === '' || +i.value < 0) || draw() !== total) { sum.textContent += ' – suma turi būti lygiai ' + total + '.'; return; } res(ins.map(i => +i.value)); }); x.row(ok);
        x.auto(() => { const j = ins.findIndex(i => i.value === ''); if (j < 0) return ok; const base = Math.floor(total / n); return { fill: ins[j], value: String(j === n - 1 ? total - base * (n - 1) : base) }; });
      });
      let parts = await share();
      const me = x.rnd(n);
      const again = await x.ask(`Burtai: tau teko – <b>${roles[me][0]}</b> (${roles[me][1]}).<br>Tau tenka ${parts[me]} ${v.unit}${v.unit === '€' ? '.' : ''} Ar dalybos vis dar atrodo teisingos?`, ['Taip, palikčiau', 'Ne, keisčiau'], { grid: true, head: 'Šydas nukrenta' });
      if (again === 1) { x.clear(); x.p('Perskirstyk taip, kad sutiktum būti <b>bet kuriuo</b> iš jų.', 'sr-q'); await next(x); parts = await share(); }
      const worst = v.good === 'mažiau' ? parts.indexOf(Math.max(...parts)) : parts.indexOf(Math.min(...parts));
      notes.push(`Daugiausia sunkumų tenka: ${roles[worst][0]} (${parts[worst]} ${v.unit}). ${again === 1 ? 'Sužinojęs vaidmenį keitei.' : 'Sužinojęs vaidmenį nekeitei.'}`);
    }
    if (L === 6) notes.push('Mano principas: ' + x.esc(await write(x, 'Principas', 'Suformuluok taisyklę, pagal kurią dalijai – tokią, kurią priimtų visi.', { min: 5 })));
    x.done({ label: 'Paskirstyta', note: notes.join('<br>') });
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
    ['pasakė netiesą, kad nenuliūdintų', 'Gydytojo pacientas', 'Tavo partneris']
  ];
  const SCALE = ['1 – visai nepriimtina', '2', '3', '4', '5 – visai priimtina'];
  async function runSwap(x) {
    const L = x.level, n = [2, 3, 4, 5, 6, 8][L - 1], set = x.sample(SW, n);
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
    x.done({ label: `Vienodai įvertinta: ${same} iš ${n} porų`, note: diffs.length ? `Skirtumų: ${diffs.length}, iš jų pats laikai pagrįstais ${justified}. Skirtumas nebūtinai klaida – svarbu, ar gali jį paaiškinti.` : 'Visas poras įvertinai vienodai. Ar kurioje nors skirtumas visgi būtų pateisinamas?' });
  }

  /* ---------- 5. Stebėtojo laiptai ---------- */
  const STEPS = ['1. Pastebėti', '2. Suprasti, ar reikia pagalbos', '3. Prisiimti atsakomybę', '4. Žinoti, kaip padėti', '5. Nuspręsti ir veikti'];
  const SC = [
    { t: 'Stotelėje senyvas žmogus staiga susmunka ant žemės. Aplink stovi keli žmonės ir žiūri.', clue: 'Žmogus guli ir nereaguoja', wait: 'Gal tiesiog ilsisi', help: 'Skambinti 112 ir garsiai paprašyti konkretaus žmogaus padėti', risky: 'Kelti ir vesti jį namo' },
    { t: 'Kieme girdi, kaip mažas vaikas verkia ir šaukia „mama“. Suaugusiųjų šalia nematyti.', clue: 'Vaikas vienas ir sutrikęs', wait: 'Vaikai dažnai verkia', help: 'Ramiai prieiti matomoje vietoje, paklausti, kas nutiko, ir, jei tėvų nėra, skambinti 112', risky: 'Pasiimti vaiką pas save namo' },
    { t: 'Klasės ar darbo grupės pokalbyje keli žmonės ima tyčiotis iš vieno nario nuotraukos.', clue: 'Vienas žmogus pašiepiamas, o jis tyli', wait: 'Tai tik juokeliai, ne mano reikalas', help: 'Parašyti jam palaikymo žinutę, nepritarti ir pranešti atsakingam žmogui', risky: 'Atsakyti įžeidimais tyčiotojams' },
    { t: 'Autobuse nepažįstamasis atkakliai kalbina keleivę, o ji sukasi į langą ir traukiasi.', clue: 'Ji akivaizdžiai nenori bendrauti', wait: 'Gal jie pažįstami', help: 'Prieiti prie jos, paklausti, ar viskas gerai, arba atsisėsti šalia; pavojui kilus – vairuotojas ir 112', risky: 'Pastumti tą vyrą' },
    { t: 'Kolega pastaruoju metu atsiriboja, o šiandien pasakė: „Nebematau prasmės.“', clue: 'Žodžiai apie beprasmybę ir pasikeitęs elgesys', wait: 'Kiekvienas kartais taip pasako', help: 'Pasikalbėti vienu du, tiesiai paklausti, ar jis galvoja apie savęs žalojimą, ir padėti rasti pagalbą (112, emocinės paramos linijos)', risky: 'Pažadėti niekam nesakyti, kad ir kas būtų' },
    { t: 'Kaimynų bute vėl garsus riksmas, dūžiai ir vaiko verksmas. Kiti kaimynai sako: „Jiems taip visada.“', clue: 'Dūžiai ir vaiko verksmas kartojasi', wait: 'Šeimos reikalai – jų reikalai', help: 'Skambinti 112 ir pasakyti, ką girdi', risky: 'Vienam eiti daužyti durų ir aiškintis' }
  ];
  async function runBystander(x) {
    const s = SC[x.level - 1]; let score = 0;
    const who = ['Kas nors kitas tikriausiai jau pasirūpino', 'Aš galiu būti tas, kuris pradės', 'Čia reikia specialisto, tad manęs nereikia'];
    const q = async (i, text, opts, good, why) => {
      const o = x.shuffle(opts);
      const p = await x.ask(`<span class="note">${s.t}</span><br><b>${text}</b>`, o, { correct: o.indexOf(good), head: STEPS[i], why });
      if (p === o.indexOf(good)) score++;
    };
    await q(0, 'Į ką čia verta atkreipti dėmesį?', [s.clue, 'Koks šiandien oras', 'Kiek dabar valandų'], s.clue, 'Pirmas žingsnis – nepraeiti pro šalį nepastebėjus.');
    await q(1, 'Kaip tai aiškinsi?', ['Gali būti, kad reikia pagalbos – pasitikrinsiu', s.wait], 'Gali būti, kad reikia pagalbos – pasitikrinsiu', 'Kai neaišku, geriau paklausti nei praleisti bėdą.');
    await q(2, 'Kieno tai reikalas?', who, who[1], 'Kai stebėtojų daug, kiekvienas linkęs laukti kito.');
    await q(3, 'Koks saugus veiksmas?', [s.help, s.risky, 'Nufilmuoti ir įkelti į internetą'], s.help, 'Pirmiausia – savo ir kitų saugumas. Pagalba gali būti ir netiesioginė.');
    const mine = await write(x, STEPS[4], 'Kokius tikslius žodžius pasakytum pirmiausia?', { min: 3 });
    x.done({ score, total: 4, label: `Laipteliai: ${score} iš 4`, note: 'Tavo pirmi žodžiai: „' + x.esc(mine) + '“. Jei gresia pavojus gyvybei – 112.' });
  }

  /* ---------- 6. Atstumas: aš ir draugas ---------- */
  const SIT = [
    'Artimas žmogus pamiršo tavo gimtadienį.', 'Kolega susirinkime pristatė bendrą darbą kaip savo.', 'Draugas trečią kartą atšaukė susitikimą paskutinę minutę.',
    'Kambariokas vėl paliko neplautus indus, nors buvo sutarta.', 'Brolis pasiskolino daiktą ir grąžino sugadintą.', 'Šeimoje nesutariate, kur praleisti šventes.'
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
    const L = x.level; let sit = x.sample(SIT, 1)[0];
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
        id: 'priesinga', title: 'Stipriausias priešingas argumentas', sub: 'Sąžiningai apginti tai, su kuo nesutinki.', evidence: 'v',
        evidenceWhy: 'Eksperimentai rodo, kad raginimas apsvarstyti priešingybę mažina šališką vertinimą; ilgalaikis treniruotės poveikis mažiau aiškus.',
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
        id: 'sydas', title: 'Nežinojimo šydas', sub: 'Dalyti taip, lyg nežinotum, kas būsi.', evidence: 'v',
        evidenceWhy: 'Eksperimentai rodo, kad toks mąstymas keičia sprendimus; ar tai „geriau“, priklauso nuo vertybių.',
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
        ex: { goal: 'Pereik penkis laiptelius.', levels: ['aiški bėda stotelėje.', 'verkiantis vaikas.', 'patyčios pokalbyje.', 'priekabiavimas autobuse.', 'kolegos žodžiai.', 'triukšmas pas kaimynus.'], run: runBystander }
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
