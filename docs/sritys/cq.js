// CQ puslapis: kūrybiškumas. Šeši skirtingos mechanikos pratimai.
(function () {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';
  const ER = id => 'https://eric.ed.gov/?id=' + id;
  const low = s => s.trim().toLowerCase().replace(/[.!?,;]+$/g, '');

  // Idėjų sąrašas: įvedimas + mygtukas; grąžina Promise su idėjų masyvu.
  function ideas(x, o) {
    return new Promise(res => {
      const list = o.list || [], start = list.length;
      x.clear(); if (o.head) x.p(o.head, 'sr-head'); x.p(o.q, 'sr-q'); if (o.help) x.p(o.help, 'note');
      const inp = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Nauja idėja' });
      const ul = x.el('ol'), msg = x.el('p', { class: 'note', role: 'status' }, 'Idėjų: ' + list.length);
      const draw = () => { ul.textContent = ''; list.forEach(t => ul.append(x.el('li', null, t))); msg.textContent = 'Idėjų: ' + list.length; };
      let timer = null, over = false;
      const finish = () => { if (over) return; over = true; if (timer) timer.stop(); res(list); };
      const add = x.btn('Pridėti', () => { const v = inp.value.trim(); if (!v) return; if (list.some(t => low(t) === low(v))) { msg.textContent = 'Tokia jau yra.'; inp.value = ''; return; } list.push(v); inp.value = ''; draw(); inp.focus(); });
      inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add.onclick(); } };
      if (o.sec) timer = x.countdown(o.sec, finish, 'Liko');
      const end = x.btn('Baigti', finish, 'alt');
      x.add(inp); x.row(add, end); x.add(msg, ul); draw();
      let n = 0;
      x.auto(() => inp.value ? add : list.length < start + 3 ? { fill: inp, value: 'idėja ' + list.length + ' ' + (n++) } : end);
    });
  }
  // Pažymėti iš sąrašo (grupavimui ar geriausiems atrinkti)
  function mark(x, title, items, btnLabel, max) {
    return new Promise(res => {
      x.clear(); x.p(title, 'sr-q');
      const boxes = items.map(t => { const c = x.el('input', { type: 'checkbox' }); if (max) c.onchange = () => { if (boxes.filter(b => b.checked).length > max) c.checked = false; }; x.add(x.el('label', { class: 'cq-check' }, c, x.el('span', null, t))); return c; });
      const ok = x.btn(btnLabel, () => res(items.filter((t, i) => boxes[i].checked))); x.row(ok); x.auto(() => ok);
    });
  }

  /* ---------- 1. Alternatyvūs panaudojimai ---------- */
  const THINGS = ['plyta', 'laikraštis', 'sąvaržėlė', 'plastikinis butelis', 'kojinė', 'kartoninė dėžė', 'šakutė', 'sena padanga', 'šaukštas', 'skėtis'];
  async function runUses(x) {
    const L = x.level, sec = [60, 90, 90, 90, 120, 120][L - 1];
    const things = x.sample(THINGS, L === 6 ? 2 : 1), thing = things.join(' ir ');
    const ban = L >= 5 ? ' <b>Draudžiama:</b> įprastas daikto naudojimas ir „tiesiog išmesti“.' : '';
    const list = await ideas(x, { sec, q: L === 6 ? `Ką galima padaryti, kai po ranka yra: <b>${x.esc(thing)}</b>?` : `Kaip kitaip galima panaudoti daiktą: <b>${x.esc(thing)}</b>?`, help: (L >= 3 ? 'Stenkis sugalvoti ir neįprastų, bet įmanomų dalykų.' : 'Rašyk viską, kas šauna į galvą – dabar nevertink.') + ban });
    let note = 'Daugiau idėjų – ne visada geresnių. Kitą kartą pamėgink pakeisti daikto dydį, medžiagą ar vietą.';
    let extra = '';
    if (L >= 4 && list.length) {
      const cats = ['statyba ir remontas', 'žaidimas ar menas', 'namų ūkis', 'sodas ar gyvūnai', 'mokymas ar matavimas', 'apsauga ar signalas', 'kita'];
      const used = await mark(x, 'Kokių skirtingų rūšių idėjų turi? Pažymėk.', cats, 'Toliau');
      extra = `; rūšių: ${used.length}`;
    }
    if (L >= 3 && list.length) { const best = await mark(x, 'Dabar įvertink: pažymėk iki 2 originaliausių ir naudingiausių.', list, 'Baigti', 2); if (best.length) note = 'Tavo atrinktos: ' + x.esc(best.join('; ')) + '.'; }
    x.done({ label: `Idėjų: ${list.length} per ${sec} s${extra}`, note });
  }

  /* ---------- 2. Asociacijų tiltai ---------- */
  const TRIADS = [
    [['medus', 'korys', 'dūzgia'], 'bitė'], [['bėgiai', 'stotis', 'vagonas'], 'traukinys'], [['puslapis', 'viršelis', 'biblioteka'], 'knyga'],
    [['šaknys', 'lapai', 'kamienas'], 'medis'], [['bangos', 'druska', 'paplūdimys'], 'jūra'], [['snaigė', 'rogės', 'šaltis'], 'žiema'],
    [['raktas', 'slenkstis', 'rankena'], 'durys'], [['pienas', 'ragai', 'pieva'], 'karvė'], [['rodyklė', 'valanda', 'tiksi'], 'laikrodis'],
    [['sparnai', 'pilotas', 'oro uostas'], 'lėktuvas'], [['stygos', 'koncertas', 'akordas'], 'gitara'], [['miltai', 'mielės', 'krosnis'], 'duona']
  ];
  const DECOY = ['debesis', 'batas', 'lempa', 'tiltas', 'akmuo', 'veidrodis', 'sniegas', 'kėdė'];
  const PAIRS = [['kava', 'vandenynas'], ['pieštukas', 'mėnulis'], ['katė', 'muzika'], ['batas', 'matematika'], ['lietus', 'biblioteka'], ['obuolys', 'kompiuteris'], ['kalnas', 'šaukštas'], ['dviratis', 'sapnas'], ['veidrodis', 'sodas']];
  async function runBridge(x) {
    const L = x.level;
    if (L <= 3) {
      const n = L === 3 ? 5 : 4, set = x.sample(TRIADS, n); let score = 0;
      for (let i = 0; i < n; i++) {
        const [w, a] = set[i], q = `Kas sieja: <b>${w.map(x.esc).join(' · ')}</b>?`;
        if (L === 1) { const opts = x.shuffle([a].concat(x.sample(DECOY, 3))); if (await x.ask(q, opts, { grid: true, correct: opts.indexOf(a), head: `${i + 1} iš ${n}` }) === opts.indexOf(a)) score++; }
        else await new Promise(res => {
          x.clear(); x.p(`${i + 1} iš ${n}`, 'sr-head'); x.p(q, 'sr-q'); if (L === 2) x.p(`Prasideda raide „${a[0].toUpperCase()}“.`, 'note');
          const inp = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Siejantis žodis' }); x.add(inp);
          const check = x.btn('Tikrinti', () => {
            const v = low(inp.value); if (!v) return; const ok = v === a; if (ok) score++; inp.disabled = true; check.remove();
            x.p(ok ? '<b>Taip.</b>' : `Sumanytas žodis: <b>${a}</b>. Jei tavo žodis irgi sieja visus tris – ir tai gera asociacija.`, 'sr-fb');
            const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx);
          });
          inp.onkeydown = e => { if (e.key === 'Enter' && !inp.disabled) check.onclick(); };
          x.row(check); x.auto(() => inp.value ? check : { fill: inp, value: a });
        });
      }
      x.done({ score, total: n, label: `Rasta: ${score} iš ${n}` });
    } else {
      const k = L - 2, pairs = x.sample(PAIRS, 3), chains = [];
      for (let i = 0; i < 3; i++) {
        const [a, b] = pairs[i];
        await new Promise(res => {
          x.clear(); x.p(`Tiltas ${i + 1} iš 3`, 'sr-head'); x.p(`Sujunk <b>${a}</b> → <b>${b}</b> per ${k} tarpinius žodžius. Kiekvienas turi sietis su gretimais.`, 'sr-q');
          const ins = Array.from({ length: k }, (_, j) => { const inp = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': (j + 1) + ' tarpinis žodis' }); x.add(x.el('label', { class: 'f' }, (j + 1) + ' tarpinis žodis', inp)); return inp; });
          const msg = x.p('', 'note');
          const ok = x.btn('Sujungti', () => {
            const vs = ins.map(z => low(z.value));
            if (vs.some(v => !v || /\s/.test(v))) { msg.textContent = 'Kiekviename laukelyje – vienas žodis.'; return; }
            if (new Set(vs.concat(a, b)).size < k + 2) { msg.textContent = 'Žodžiai neturi kartotis.'; return; }
            chains.push([a].concat(vs, b).join(' → ')); res();
          });
          x.row(ok); x.auto(() => { const j = ins.findIndex(z => !z.value); return j < 0 ? ok : { fill: ins[j], value: 'žodis' + j }; });
        });
      }
      x.done({ label: `Nutiesti 3 tiltai po ${k} žodžius`, note: chains.map(x.esc).join('<br>') + '<br>Perskaityk garsiai: ar kiekvienas žingsnis suprantamas kitam žmogui?' });
    }
  }

  /* ---------- 3. Rašymas su apribojimais ---------- */
  const toks = s => s.trim().split(/\s+/).map(w => w.replace(/[^\p{L}-]/gu, '')).filter(Boolean);
  const has = (s, w) => toks(s).some(t => t.toLowerCase() === w);
  const GIVE = ['medis', 'lempa', 'katė', 'vanduo', 'debesis', 'laiškas', 'obuolys', 'tiltas'];
  const TASKS = [
    () => ({ q: 'Parašyk sakinį lygiai iš 5 žodžių.', rules: [['lygiai 5 žodžiai', s => toks(s).length === 5]], sample: 'Katė tyliai miega ant palangės' }),
    () => ({ q: 'Šešių žodžių istorija, kuri baigiasi klausimu.', rules: [['lygiai 6 žodžiai', s => toks(s).length === 6], ['baigiasi „?“', s => /\?\s*$/.test(s)]], sample: 'Kas paliko raktus ant mano stalo?' }),
    () => ({ q: 'Sakinys (bent 4 žodžiai), kurio visi žodžiai prasideda ta pačia raide.', rules: [['bent 4 žodžiai', s => toks(s).length >= 4], ['visi ta pačia raide', s => { const t = toks(s); return t.length > 0 && t.every(w => w[0].toLowerCase() === t[0][0].toLowerCase()); }]], sample: 'Senas sodininkas sodina saldžias slyvas' }),
    x => { const g = x.sample(GIVE, 3); return { q: `Trumpa istorija, kurioje yra žodžiai: <b>${g.join(', ')}</b> (būtent tokios formos).`, rules: g.map(w => ['yra „' + w + '“', s => has(s, w)]).concat([['bent 8 žodžiai', s => toks(s).length >= 8]]), sample: 'Ten buvo ' + g.join(' ir ') + ' bei dar kažkas' }; },
    () => ({ q: 'Sakinys, kuriame kiekvienas žodis ilgesnis už ankstesnį (bent 5 žodžiai).', rules: [['bent 5 žodžiai', s => toks(s).length >= 5], ['kiekvienas ilgesnis', s => toks(s).every((w, i, a) => !i || w.length > a[i - 1].length)]], sample: 'O aš vis gerai dainuoju' }),
    x => { const g = x.sample(GIVE, 2); return { q: `Lygiai 8 žodžiai, tarp jų – <b>${g.join('</b> ir <b>')}</b>, be raidės „r“.`, rules: [['lygiai 8 žodžiai', s => toks(s).length === 8], ...g.map(w => ['yra „' + w + '“', s => has(s, w)]), ['nėra raidės „r“', s => !/r/i.test(s)]], sample: g.join(' ') + ' ten buvo ilgai visai vienas naktį' }; }
  ];
  async function runConstraint(x) {
    const L = x.level, out = [];
    for (let i = 0; i < 3; i++) {
      const t = TASKS[L - 1](x);
      await new Promise(res => {
        x.clear(); x.p(`${i + 1} iš 3`, 'sr-head'); x.p(t.q, 'sr-q');
        const inp = x.el('textarea', { rows: '3', 'aria-label': 'Tekstas' }); x.add(inp);
        const lis = t.rules.map(r => x.el('li', null, '✗ ' + r[0])); x.add(x.el('ul', { class: 'cq-rules' }, lis));
        const ok = x.btn('Priimti', () => { out.push(inp.value.trim()); res(); }); ok.disabled = true;
        const skip = x.btn('Praleisti', res, 'alt');
        inp.oninput = () => { let all = true; t.rules.forEach((r, j) => { const v = inp.value.trim() !== '' && r[1](inp.value); all = all && v; lis[j].textContent = (v ? '✓ ' : '✗ ') + r[0]; }); ok.disabled = !all; };
        x.row(ok, skip);
        x.auto(() => !ok.disabled ? ok : { fill: inp, value: t.sample });
      });
    }
    x.done({ score: out.length, total: 3, label: `Įvykdyta: ${out.length} iš 3`, note: out.map(x.esc).join('<br>') });
  }

  /* ---------- 4. Inkubacija: idėjos, pertrauka, vėl idėjos ---------- */
  const PROBLEMS = ['Kaip padaryti, kad laukti eilėje būtų maloniau?', 'Kaip paskatinti kaimynus susipažinti?', 'Kaip nepamiršti laistyti augalų?', 'Kaip sumažinti maisto švaistymą namuose?', 'Kaip rytus padaryti ramesnius?', 'Kaip biblioteką padaryti patrauklią paaugliams?', 'Kaip patogiau susitvarkyti mažą kambarį?', 'Kaip švęsti gimtadienį be pirktų dovanų?'];
  function dots(x, sec) {
    return new Promise(res => {
      x.clear(); x.p('Pertrauka: ramiai bakstelėk taškus. Apie uždavinį tyčia negalvok.', 'sr-q');
      let n = 0, over = false; const out = x.el('p', { class: 'note' }, 'Taškų: 0');
      const stage = x.el('div', { class: 'cq-stage' }); const dot = x.el('button', { type: 'button', class: 'cq-dot', 'aria-label': 'Taškas' });
      const move = () => { dot.style.left = x.rnd(80) + '%'; dot.style.top = x.rnd(70) + '%'; };
      dot.onclick = () => { n++; out.textContent = 'Taškų: ' + n; move(); };
      const finish = () => { if (over) return; over = true; t.stop(); res(); };
      const t = x.countdown(sec, finish, 'Pertrauka');
      stage.append(dot); move(); x.add(stage, out);
      const skip = x.btn('Grįžti dabar', finish, 'alt'); x.row(skip);
      x.auto(() => n < 2 ? dot : skip);
    });
  }
  async function runIncubate(x) {
    const L = x.level, prep = [40, 60, 60, 90, 90, 120][L - 1], rest = [30, 45, 60, 90, 120, 180][L - 1];
    const q = x.sample(PROBLEMS, 1)[0];
    const list = await ideas(x, { sec: prep, head: '1 dalis: pradžia', q: x.esc(q) });
    const before = list.length;
    await dots(x, rest);
    await ideas(x, { sec: prep, head: '2 dalis: grįžimas prie to paties', q: x.esc(q), help: 'Ankstesnės idėjos liko sąraše. Kas naujo šauna dabar?', list });
    x.done({ label: `Idėjų iki pertraukos: ${before}, po jos: ${list.length - before}`, note: 'Vienas bandymas nieko neįrodo: po pertraukos gali būti ir mažiau idėjų. Stebėk kelis kartus.' });
  }

  /* ---------- 5. SCAMPER ---------- */
  const SC = [
    ['S', 'Pakeisk (Substitute)', 'Kokią dalį ar medžiagą galima pakeisti kita?'],
    ['C', 'Sujunk (Combine)', 'Su kuo jį sujungti, kad darytų du dalykus?'],
    ['A', 'Pritaikyk (Adapt)', 'Ką panašaus iš kitos srities galima perimti?'],
    ['M', 'Padidink ar sumažink (Modify)', 'Kas būtų, jei dydį, formą ar greitį pakeistum dešimt kartų?'],
    ['P', 'Panaudok kitaip (Put to another use)', 'Kam dar jis galėtų tikti ir kas juo naudotųsi?'],
    ['E', 'Pašalink (Eliminate)', 'Be kurios dalies jis vis dar veiktų?'],
    ['R', 'Apversk (Reverse)', 'O jeigu eiliškumą ar kryptį apsuktum?']
  ];
  const OBJ = ['kuprinė', 'žadintuvas', 'parko suoliukas', 'pirkinių vežimėlis', 'pieštukinė', 'pietų dėžutė', 'autobusų stotelė', 'kambarinis vazonas'];
  async function runScamper(x) {
    const L = x.level, n = [3, 4, 5, 7, 7, 7][L - 1], per = L >= 5 ? 2 : 1;
    const obj = x.sample(OBJ, 1)[0], cards = SC.slice(0).filter((c, i) => i < n), all = [];
    for (let i = 0; i < cards.length; i++) {
      const [letter, name, q] = cards[i];
      await new Promise(res => {
        x.clear(); x.p(`Kortelė ${i + 1} iš ${n} · daiktas: <b>${obj}</b>`, 'sr-head');
        x.add(x.el('div', { class: 'cq-card' }, x.el('b', null, letter), x.el('span', null, name))); x.p(q, 'sr-q');
        const ins = Array.from({ length: per }, (_, j) => { const t = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Idėja ' + (j + 1) }); x.add(t); return t; });
        const ok = x.btn('Toliau', () => { if (ins.some(t => !t.value.trim())) return; ins.forEach(t => all.push(letter + ': ' + t.value.trim())); res(); });
        const skip = x.btn('Praleisti kortelę', res, 'alt'); x.row(ok, skip);
        x.auto(() => { const e = ins.find(t => !t.value); return e ? { fill: e, value: 'idėja' + i } : ok; });
      });
    }
    let note = all.map(x.esc).join('<br>');
    if (L === 6 && all.length) { const best = await mark(x, 'Pažymėk vieną idėją, kurią tikrai verta išbandyti.', all, 'Baigti', 1); note = (best.length ? '<b>Išbandysiu:</b> ' + x.esc(best[0]) + '<br>' : '') + note; }
    x.done({ score: all.length, total: n * per, label: `Idėjų: ${all.length} iš ${n * per}`, note });
  }

  /* ---------- 6. Analogijos: ta pati sandara, kitas paviršius ---------- */
  const AN = [
    { p: 'Daug silpnų srautų iš skirtingų pusių vietoj vieno stipraus', base: 'Kariuomenės vadas padalija kariuomenę į dalinius ir puola tvirtovę keliais siaurais keliais, nes vienu keliu visi netilptų.', deep: 'Gydytoja nukreipia kelis silpnus spindulius iš skirtingų kampų, kad stiprūs jie būtų tik ten, kur susikerta.', surf: 'Vadas įsako kareiviams sutvirtinti savo tvirtovės vartus.', other: 'Virėjas pagardina sriubą druska pabaigoje.' },
    { p: 'Lėčiausia grandis riboja visą sistemą', base: 'Greitkelyje viena juosta uždaryta, ir visa kolona juda tokiu greičiu, kokį leidžia siauroji vieta.', deep: 'Virtuvėje yra viena orkaitė: kiek virėjų bepridėtum, pyragų iškepa tiek, kiek į ją telpa.', surf: 'Vairuotojas greitkelyje sustoja užsipilti degalų.', other: 'Sodininkas pavasarį pasėja morkas.' },
    { p: 'Grįžtamasis ryšys palaiko pusiausvyrą', base: 'Termostatas įjungia šildymą, kai per šalta, ir išjungia, kai pakankamai šilta.', deep: 'Parduotuvė užsako daugiau duonos, kai jos lieka mažai, ir mažiau, kai lieka nupirktos.', surf: 'Žmogus žiemą įsigyja naują šildytuvą.', other: 'Mokinys nusipiešia žemėlapį.' },
    { p: 'Atsarga sušvelnina svyravimus', base: 'Vandens bokštas prisipildo naktį, o rytą, kai visi prausiasi, atiduoda sukauptą vandenį.', deep: 'Šeima kas mėnesį atideda pinigų, kad netikėtas remontas nesugriautų biudžeto.', surf: 'Santechnikas pakeičia varvantį čiaupą.', other: 'Choras repetuoja antradieniais.' },
    { p: 'Bendras išteklius išsenka, kai kiekvienas ima daugiau sau', base: 'Kiekvienas kaimo ūkininkas į bendrą ganyklą išleidžia dar vieną karvę, ir žolės nebelieka niekam.', deep: 'Biuro virtuvėje kiekvienas paima „tik truputį“ bendros kavos, o niekas nenuperka – kavos nebėra.', surf: 'Ūkininkas parduoda karvę turguje.', other: 'Muzikantas suderina smuiką.' },
    { p: 'Išskaidyta rizika', base: 'Prekeivis siunčia prekes keliais laivais: nuskendus vienam, lieka kiti.', deep: 'Nuotraukos laikomos telefone, kompiuteryje ir atskirame diske.', surf: 'Prekeivis nudažo savo laivą.', other: 'Bėgikas nusiperka naujus batelius.' },
    { p: 'Daug bandymų ir atranka', base: 'Gamtoje atsiranda daug įvairių palikuonių, o geriau prisitaikę palieka daugiau savo.', deep: 'Kepėja iškepa dešimt mažų bandelių pagal skirtingus receptus ir toliau kepa tas, kurios pasisekė.', surf: 'Biologas nufotografuoja drugelį.', other: 'Keleivis nusiperka bilietą.' },
    { p: 'Pašalinti kliūtį, o ne stumti stipriau', base: 'Upė teka silpnai ne dėl vandens trūkumo: ištraukus nuvirtusį medį, srovė atsigauna.', deep: 'Mokinys pradeda mokytis daugiau ne po raginimų, o kai telefonas iškeliauja į kitą kambarį.', surf: 'Žvejys upėje užmeta didesnį tinklą.', other: 'Siuvėjas atsimatuoja audinį.' }
  ];
  async function runAnalogy(x) {
    const L = x.level, n = [3, 3, 4, 4, 5, 4][L - 1], set = x.sample(AN, n); let score = 0, total = 0;
    for (let i = 0; i < n; i++) {
      const a = set[i];
      const opts = L === 1 ? [a.deep, a.other] : L === 2 ? [a.deep, a.surf] : [a.deep, a.surf, a.other];
      const s = x.shuffle(opts);
      const pick = await x.ask(`<span class="note">Pavyzdys:</span><br>${x.esc(a.base)}<br><b>Kuri situacija veikia tuo pačiu principu?</b>`, s.map(x.esc), { correct: s.indexOf(a.deep), head: `${i + 1} iš ${n}`, why: L <= 3 ? 'Principas: ' + a.p.toLowerCase() + '.' : 'Žiūrėk į ryšius tarp dalių, ne į bendrus žodžius.' });
      total++; if (pick === s.indexOf(a.deep)) score++;
      if (L === 4 || L === 5) {
        const ps = x.shuffle([a.p].concat(x.sample(AN.filter(z => z !== a), 2).map(z => z.p)));
        const pp = await x.ask(`Koks principas sieja šias dvi situacijas?<br><span class="note">${x.esc(a.base)}<br>${x.esc(a.deep)}</span>`, ps, { correct: ps.indexOf(a.p), head: `${i + 1} iš ${n} · principas` });
        total++; if (pp === ps.indexOf(a.p)) score++;
      }
    }
    let note = 'Spręsdamas savo problemą klausk: kur dar veikia tokia pati sandara?';
    if (L === 6) {
      const pr = x.sample(set, 1)[0];
      note = await new Promise(res => {
        x.clear(); x.p('Sugalvok savo pavyzdį', 'sr-head'); x.p(`Principas: <b>${pr.p}</b>. Aprašyk situaciją iš savo gyvenimo, kur jis veikia.`, 'sr-q');
        const t = x.el('textarea', { rows: '3', 'aria-label': 'Mano pavyzdys' }); x.add(t);
        const ok = x.btn('Įrašyti', () => { if (t.value.trim().split(/\s+/).length < 4) return; res('Tavo pavyzdys: ' + x.esc(t.value.trim())); }); x.row(ok);
        x.auto(() => t.value ? ok : { fill: t, value: 'mano namuose taip atsitinka kiekvieną savaitę' });
      });
    }
    x.done({ score, total, label: `Teisingai: ${score} iš ${total}`, note });
  }

  const S = {
    stevenson: { ref: 'Stevenson ir kt. (2014), Frontiers in Human Neuroscience', url: PM(25400565), title: 'Training creative cognition: adolescence as a flexible period for improving creativity', says: '132 paaugliai ir suaugusieji, 8 trumpos treniruotės per 2 savaites: idėjų sklandumas ir originalumas pagerėjo, bet visose trijose grupėse – ir tose, kurios treniravosi kitokiomis užduotimis.' },
    sio: { ref: 'Sio, Ormerod (2009), Psychological Bulletin', url: PM(19210055), title: 'Does incubation enhance problem solving? A meta-analytic review', says: 'Metaanalizė: pertrauka padeda, labiausiai idėjų kūrimo užduotyse; nauda didesnė po ilgesnio pasiruošimo ir mažesnė, kai pertrauką užpildo sunki užduotis.' },
    opp: { ref: 'Oppezzo, Schwartz (2014), Journal of Experimental Psychology: LMC', url: PM(24749966), title: 'Give your ideas some legs: the positive effect of walking on creative thinking', says: 'Keturi eksperimentai: einant sugalvota daugiau kūrybiškų panaudojimų nei sėdint; vieno teisingo atsakymo užduotyse tokios naudos daugumai nebuvo.' }
  };

  window.SR.page({
    id: 'cq',
    intro: 'Šeši būdai kurti: daug idėjų, netikėti ryšiai, apribojimai, pertraukos, klausimų kortelės ir analogijos.',
    honest: '<b>Sąžiningai.</b> „CQ“ (kūrybiškumo koeficientas) <b>nėra toks pripažintas matas kaip IQ</b> – čia tai tik srities pavadinimas. Kūrybiškumo testų yra, bet šie pratimai nėra testai ir jokio „tavo CQ“ balo nerodo. Daugiau idėjų pratime dar nereiškia kūrybiškesnio gyvenimo.',
    howto: '<h2>Kaip naudotis</h2><ol><li>Idėjų kūrimą atskirk nuo vertinimo: pirma rašyk, paskui rinkis.</li><li>Geriausią idėją išbandyk tikrovėje – bent mažu mastu.</li><li>Įstrigus – trumpa pertrauka ar pasivaikščiojimas.</li></ol>',
    methods: [
      {
        id: 'panaudojimai', title: 'Daug panaudojimų', sub: 'Kiek skirtingų paskirčių turi paprastas daiktas?', evidence: 'l',
        evidenceWhy: 'Viename tyrime šios užduoties rezultatai pagerėjo ir tiems, kurie treniravosi atlikdami kitas užduotis, tad neaišku, ar padeda būtent ši treniruotė ir ar tai persikelia į tikrą kūrybą.',
        what: '<p>Klasikinė divergentinio (įvairiakrypčio) mąstymo užduotis: per ribotą laiką sugalvoti kuo daugiau daikto panaudojimų. Vertinamas ne tik kiekis, bet ir <b>rūšių įvairovė</b> bei originalumas.</p>',
        steps: ['Pirmą minutę rašyk viską, nevertink.', 'Kai užstringi, keisk savybę: dydį, medžiagą, vietą, naudotoją.', 'Galvok apie kitas žmonių grupes: vaikus, sodininkus, menininkus.', 'Tik pabaigoje atsirink geriausias.', 'Vieną išbandyk ar nupiešk.'],
        plan: ['1 lygis.', '1 lygis su nauju daiktu.', '2 lygis.', '2 lygis; pabandyk keisti daikto dydį.', '3 lygis.', 'Rask 5 panaudojimus daiktui virtuvėje.', 'Poilsis.', '4 lygis.', '4 lygis; siek naujų rūšių.', '5 lygis.', '5 lygis.', '6 lygis.', 'Išbandyk vieną idėją tikrovėje.', '1 lygis: palygink su 1 diena.'],
        measure: '<p>Idėjų skaičius per tą patį laiką, skirtingų rūšių skaičius ir kiek idėjų pats laikai originaliomis.</p>',
        mistakes: ['Cenzūruoji idėją, dar jos neužrašęs.', 'Rašai to paties panaudojimo variantus.', 'Džiaugiesi vien skaičiumi ir nė vienos neišbandai.'],
        limits: '<p>Užduotis matuoja tik vieną kūrybos dalį. Gerai atlikti ją – dar ne sukurti vertingą dalyką.</p>',
        sources: [S.stevenson, { ref: 'Harrington (1975), Journal of Personality', url: PM(1185489), title: 'Effects of explicit instructions to "be creative" on the psychological meaning of divergent thinking test scores', says: 'Aiškiai paprašius sugalvoti <i>kūrybiškas</i> paskirtis (ne vien daug), kūrybiškų atsakymų skaičius stipriau siejosi su savo kūrybiškumo vertinimu.' }],
        ex: { goal: 'Sugalvok kuo daugiau panaudojimų, paskui atsirink.', levels: ['60 s, vienas daiktas.', '90 s.', '90 s ir geriausių atranka.', '+ rūšių skaičiavimas.', '120 s, įprasta paskirtis draudžiama.', '120 s, du daiktai kartu.'], run: runUses }
      },
      {
        id: 'asociacijos', title: 'Asociacijų tiltai', sub: 'Rasti, kas sieja tolimus žodžius.', evidence: 'l',
        evidenceWhy: 'Tyrimai rodo ryšį tarp tolimų asociacijų ir kūrybiškesnių idėjų, bet ne tai, kad toks pratimas kūrybiškumą padidina.',
        what: '<p>Kūrybingos idėjos dažnai gimsta sujungus tai, kas atrodo nesusiję. Pirmuose lygiuose ieškai vieno žodžio, siejančio tris; vėliau pats tiesi tiltą tarp dviejų tolimų žodžių.</p>',
        steps: ['Kiekvienam žodžiui mintyse surask po kelias reikšmes.', 'Ieškok ne tik „kas tai“, bet ir „kur būna“, „iš ko“, „ką daro“.', 'Tiesdamas tiltą venk pirmos pasitaikiusios asociacijos.', 'Perskaityk grandinę: ar kiekvienas žingsnis pagrįstas?', 'Pabandyk antrą, visai kitą kelią.'],
        plan: ['1 lygis.', '1 lygis.', '2 lygis.', '2 lygis; atsakymą pagrįsk garsiai.', '3 lygis.', 'Pasivaikščiodamas sujunk du matytus daiktus.', 'Poilsis.', '4 lygis.', '4 lygis, du skirtingi keliai.', '5 lygis.', '5 lygis.', '6 lygis.', 'Žaisk tiltus su draugu.', 'Sugalvok savo trejetą draugui.'],
        measure: '<p>Rastų žodžių dalis (1–3 lygiai); tiltuose – ar žingsnius supranta kitas žmogus ir kiek skirtingų kelių randi.</p>',
        mistakes: ['Užstringi ties viena pirmojo žodžio reikšme.', 'Tiltas peršoka per daug ir ryšys nesuprantamas.', 'Trejetų atsakymą laikai vieninteliu galimu.'],
        limits: '<p>Trejetai turi sumanytą atsakymą, todėl tai labiau sutelktas nei laisvas mąstymas. Kompiuteris tiltų kokybės nevertina.</p>',
        sources: [
          { ref: 'Beaty ir kt. (2014), Memory & Cognition', url: PM(24898118), title: 'The roles of associative and executive processes in creative cognition', says: 'Du tyrimai: kuo tolimesnės pagal prasmę žmogaus asociacijos, tuo kūrybiškesnės jo idėjos; svarbūs ir vykdomieji gebėjimai. Tai ryšys, ne treniruotės poveikis.' },
          { ref: 'Olson ir kt. (2021), PNAS', url: PM(34140408), title: 'Naming unrelated words predicts creativity', says: '8914 dalyvių: prašant vardyti kuo skirtingesnius žodžius, jų prasminis nuotolis siejosi su kitais kūrybiškumo matais.' }
        ],
        ex: { goal: 'Rask siejantį žodį arba nutiesk tiltą.', levels: ['trejetai, 4 pasirinkimai.', 'trejetai, rašai su pirmąja raide.', '5 trejetai be užuominų.', 'tiltai per 2 žodžius.', 'tiltai per 3 žodžius.', 'tiltai per 4 žodžius.'], run: runBridge }
      },
      {
        id: 'apribojimai', title: 'Rašymas su apribojimais', sub: 'Taisyklės, kurios priverčia ieškoti kito kelio.', evidence: 'l',
        evidenceWhy: 'Tyrimų rezultatai prieštaringi: vieni apribojimai padeda, kiti trukdo.',
        what: '<p>Visiška laisvė dažnai veda prie pirmos įprastos minties. Taisyklė („visi žodžiai ta pačia raide“) priverčia peržiūrėti daugiau variantų.</p><p>Puslapis tikrina tik formalias taisykles – prasmę ir grožį vertini pats.</p>',
        steps: ['Perskaityk visas taisykles.', 'Surašyk tinkamus žodžius į sąrašą.', 'Sudėk juos į prasmingą sakinį.', 'Perrašyk, kad būtų įdomiau.', 'Perskaityk garsiai.'],
        games: [['zodis', 'Žodžio spėjimas'], ['anag', 'Anagramos']],
        plan: ['1 lygis.', '1 lygis: tris kartus apie tą patį.', '2 lygis.', 'SMS be jungtuko „ir“.', '3 lygis.', '3 lygis su kita raide.', 'Poilsis.', '4 lygis.', 'Trijų sakinių laiškas su viena savo taisykle.', '5 lygis.', '5 lygis.', '6 lygis.', 'Sugalvok taisyklę draugui.', 'Parašyk 50 žodžių istoriją.'],
        measure: '<p>Įvykdytų užduočių skaičius ir ar rezultatas prasmingas; išsisaugok mėgstamiausius.</p>',
        mistakes: ['Laikaisi taisyklės, bet sakinys beprasmis.', 'Taisyklių tiek, kad nebenori nieko daryti.', 'Netaisai pirmo juodraščio.'],
        limits: '<p>Griežtesni apribojimai gali sumažinti sėkmingai sukurtų idėjų skaičių.</p>',
        sources: [
          { ref: 'George (2024), ERIC EJ1444257', url: ER('EJ1444257'), title: 'Limited Imagination: Effects of Constraints and Individual Differences in Working Memory Capacity on Idea Generation', says: 'Su griežtesniu apribojimu sakinį pavyko sukurti rečiau, bet sukurtieji vertinti kaip kūrybiškesni.', read: 'santrauka (ERIC)' },
          { ref: 'Medeiros (2025), ERIC EJ1498100', url: ER('EJ1498100'), title: 'You See a Wall, I See Blue Skies: A Perception-Based Model of Constraints and Creativity', says: 'Teorinė apžvalga: empiriniai duomenys apie apribojimų ir kūrybos ryšį nėra vienareikšmiai; svarbu, kaip žmogus apribojimą suvokia.', read: 'santrauka (ERIC)' }
        ],
        ex: { goal: 'Parašyk tekstą, atitinkantį taisykles (jos tikrinamos rašant).', levels: ['5 žodžiai.', '6 žodžių klausimas.', 'visi žodžiai ta pačia raide.', '3 privalomi žodžiai.', 'vis ilgesni žodžiai.', '8 žodžiai, du privalomi, be „r“.'], run: runConstraint }
      },
      {
        id: 'inkubacija', title: 'Inkubacijos pertrauka', sub: 'Padirbėti, atsitraukti, grįžti.', evidence: 'v',
        evidenceWhy: 'Metaanalizė rodo teigiamą pertraukos poveikį, tačiau jis priklauso nuo užduoties ir pertraukos turinio.',
        what: '<p>Inkubacija – atsitraukimas nuo neišspręsto klausimo. Pratime pirma kuri idėjas, paskui užsiimi lengva veikla (bakstini taškus) ir grįžti.</p><p>Gyvenime tam tinka pasivaikščiojimas, indų plovimas ar miegas – su sąlyga, kad prieš tai tikrai padirbėjai.</p>',
        steps: ['Aiškiai suformuluok klausimą.', 'Intensyviai dirbk bent kelias minutes.', 'Pereik prie lengvos, kitokios veiklos.', 'Turėk kur užsirašyti netikėtą mintį.', 'Grįžk ir pratęsk.'],
        plan: ['1 lygis.', '2 lygis.', 'Tikras klausimas: 10 min. darbo, 10 min. pasivaikščiojimo.', '3 lygis.', 'Vakare apgalvok klausimą, ryte užrašyk mintis.', '4 lygis.', 'Poilsis.', '4 lygis.', '5 lygis.', 'Ilgesnis pasivaikščiojimas su klausimu kišenėje.', '5 lygis.', '6 lygis.', 'Palygink: ta pati užduotis be pertraukos.', 'Susidaryk savo „įstrigau“ taisyklę.'],
        measure: '<p>Idėjų skaičius iki pertraukos ir po jos – per kelis bandymus. Sąžiningam palyginimui kartais daryk be pertraukos.</p>',
        mistakes: ['Atsitrauki dar nepradėjęs galvoti.', 'Pertrauką užpildai sudėtinga veikla ar naujienų srautu.', 'Lauki įkvėpimo savaitėmis ir nebegrįžti.'],
        limits: '<p>Pertrauka neatstoja žinių: jei trūksta informacijos, pirma ją susirask.</p>',
        sources: [S.sio,
          { ref: 'Ritter, Dijksterhuis (2014), Frontiers in Human Neuroscience', url: PM(24782742), title: 'Creativity – the unconscious foundations of the incubation period', says: 'Apžvalga apie pertrauką, minčių klajojimą ir miegą; autoriai mano, kad per pertrauką vyksta ir nesąmoningas apdorojimas (tai dar diskutuojama).' },
          S.opp],
        ex: { goal: 'Idėjos → lengva pertrauka → vėl idėjos.', levels: ['40 s ir 30 s pertrauka.', '60 s ir 45 s.', '60 s ir 1 min.', '90 s ir 1,5 min.', '90 s ir 2 min.', '2 min. ir 3 min.'], run: runIncubate }
      },
      {
        id: 'scamper', title: 'SCAMPER kortelės', sub: 'Septyni klausimai seną daiktą paversti nauju.', evidence: 'l',
        evidenceWhy: 'Populiarus metodas, bet cituojamas kontroliuotas tyrimas poveikio nerado, o teigiami duomenys – tik dėstytojo stebėjimas.',
        what: '<p>SCAMPER – septynių veiksmų akronimas: pakeisti, sujungti, pritaikyti, modifikuoti, panaudoti kitaip, pašalinti, apversti. Kortelė po kortelės klausimai neleidžia sustoti ties pirma mintimi.</p>',
        steps: ['Aprašyk daiktą ar procesą, kurį tobulini.', 'Peržiūrėk korteles iš eilės.', 'Kiekvienai parašyk bent vieną idėją, net keistą.', 'Atrink vieną vertą išbandyti.', 'Pasitikrink: ar ji tenkina tikrą žmogaus poreikį?'],
        plan: ['1 lygis.', '2 lygis.', '3 lygis.', 'SCAMPER savo rytiniam ritualui.', '4 lygis.', 'Parodyk idėją žmogui ir išklausyk.', 'Poilsis.', '4 lygis.', '5 lygis.', 'Pritaikyk kortelę darbo užduočiai.', '5 lygis.', '6 lygis.', 'Pasidaryk maketą iš popieriaus.', 'Peržiūrėk, kurios kortelės tau duoda daugiausia.'],
        measure: '<p>Užpildytų kortelių dalis ir kiek idėjų išbandei.</p>',
        mistakes: ['Praleidi nepatogias korteles (dažnai „Pašalink“).', 'Vertini idėją vos užrašęs.', 'Tobulini daiktą, nors niekam to nereikia.'],
        limits: '<p>Kortelės duoda variantų, bet neparodo, kuris geras.</p>',
        sources: [
          { ref: 'Mijares-Colmenares ir kt. (1993), Psychological Reports', url: PM(8332693), title: 'Effects of trait anxiety and the scamper technique on creative thinking of intellectually gifted students', says: '52 gabūs mokiniai: SCAMPER reikšmingo figūrinio kūrybiškumo pagerėjimo nedavė.' },
          { ref: 'Radziszewski (2017), ERIC EJ1157137', url: ER('EJ1157137'), title: 'SCAMPER and Creative Problem Solving in Political Science: Insights from Classroom Observation', says: 'Dėstytojo stebėjimas per seminarą: kortelės padėjo studentams kurti naujas idėjas; tai ne kontroliuotas eksperimentas.', read: 'santrauka (ERIC)' }
        ],
        ex: { goal: 'Pereik korteles su vienu daiktu.', levels: ['3 kortelės.', '4 kortelės.', '5 kortelės.', 'visos 7.', '7 kortelės po 2 idėjas.', 'po 2 idėjas ir atranka.'], run: runScamper }
      },
      {
        id: 'analogijos', title: 'Analogijos', sub: 'Ta pati sandara visai kitoje srityje.', evidence: 'l',
        evidenceWhy: 'Atvejų lyginimas gerina mokymąsi (metaanalizė); poveikio kūrybai cituojami šaltiniai netyrė.',
        what: '<p>Daug sprendimų perkeliama iš kitų sričių. Sunkumas tas, kad akį patraukia <b>paviršius</b> (tie patys žodžiai), o ne <b>ryšiai</b> tarp dalių. Pratime ieškai situacijos su ta pačia sandara.</p>',
        steps: ['Savo problemą aprašyk be srities žodžių: kas ką riboja, kas nuo ko priklauso.', 'Paklausk: kur dar taip būna?', 'Palygink du pavyzdžius ir užrašyk, kas bendra.', 'Perkelk sprendimą ir patikrink, kuo situacijos skiriasi.', 'Išbandyk mažu mastu.'],
        plan: ['1 lygis.', '2 lygis.', '3 lygis.', 'Rask analogiją savo darbo kliūčiai.', '3 lygis.', '4 lygis.', 'Poilsis.', '4 lygis.', 'Paaiškink principą vaikui pavyzdžiu.', '5 lygis.', '5 lygis.', '6 lygis.', 'Sugalvok 2 pavyzdžius vienam principui.', 'Peržiūrėk, kurį principą jau pritaikei.'],
        measure: '<p>Teisingai atpažintų porų dalis ir kiek kartų gyvenime pats radai tinkamą analogiją.</p>',
        mistakes: ['Renkiesi pagal tuos pačius žodžius.', 'Nepatikrini, kuo situacijos skiriasi.', 'Vieną mėgstamą analogiją taikai viskam.'],
        limits: '<p>Analogija – idėjų šaltinis, ne įrodymas, kad sprendimas veiks.</p>',
        sources: [
          { ref: 'Alfieri ir kt. (2013), ERIC EJ1000186', url: ER('EJ1000186'), title: 'Learning through Case Comparisons: A Meta-Analytic Review', says: '57 eksperimentų metaanalizė: atvejų lyginimas davė geresnių mokymosi rezultatų nei kiti būdai (d = 0,50).', read: 'santrauka (ERIC)' },
          { ref: 'Hoyos ir kt. (2020), Cognitive Science', url: PM(32918371), title: 'Analogical Comparison Promotes Theory-of-Mind Development', says: 'Su vaikais: pagalba lyginant panašios sandaros situacijas pagerino jų supratimą, ką kitas žmogus mano.' }
        ],
        ex: { goal: 'Rask situaciją, veikiančią tuo pačiu principu.', levels: ['2 variantai, lengva.', '2 variantai su paviršiaus spąstais.', '3 variantai.', '+ įvardyk principą.', '5 situacijos su principais.', '+ tavo pavyzdys.'], run: runAnalogy }
      }
    ]
  });
})();
