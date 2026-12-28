// AQ puslapis: atkaklumas ir sunkumų įveika. Šeši skirtingos mechanikos pratimai.
(function () {
  'use strict';
  const PM = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';

  /* ---------- 1. Jeigu–tai: signalo ir atsako pratimas ---------- */
  const PLANS = [
    ['grįžęs namo atsisėsiu ant sofos', 'apsiausiu sportinius batelius'],
    ['ranka sieks telefono dirbant', 'apversiu jį ir tęsiu dar 5 minutes'],
    ['norėsiu atidėti sunkią užduotį', 'padarysiu tik pirmą 2 minučių žingsnį'],
    ['kažkas sukritikuos mano darbą', 'paklausiu, ką konkrečiai keisti'],
    ['vakare užsinorėsiu „dar vienos serijos“', 'išjungsiu ekraną ir pasiimsiu knygą'],
    ['praleisiu vieną treniruotę', 'rytoj padarysiu trumpą, bet padarysiu'],
    ['pajusiu, kad pykstu', 'tris kartus lėtai iškvėpsiu'],
    ['įstrigsiu ties uždaviniu 10 minučių', 'užrašysiu, ko tiksliai nežinau']
  ];
  const OTHER = ['suskambės durų skambutis', 'pradės lyti', 'draugas atsiųs nuotrauką', 'pamatysiu reklamą', 'baigsis kava'];
  async function runIfThen(x) {
    const L = x.level, n = [1, 2, 3, 3, 4, 4][L - 1], trials = [6, 8, 9, 12, 12, 14][L - 1], irrelevant = L >= 4;
    const plans = x.sample(PLANS, n);
    await new Promise(res => {
      x.clear(); x.p('Įsimink šiuos planus:', 'sr-q');
      x.add(x.el('ul', null, plans.map(p => x.el('li', { html: `<b>Jei</b> ${x.esc(p[0])}, <b>tai</b> ${x.esc(p[1])}.` }))));
      const own = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Mano planas', placeholder: 'Jei…, tai…', value: x.get('own') || '' });
      x.add(x.el('label', { class: 'f' }, 'Savo planas (nebūtina, išliks šioje naršyklėje)', own));
      const go = x.btn('Pradėti treniruotę', () => { x.set('own', own.value.trim()); res(); }); x.row(go); x.auto(() => go);
    });
    const spare = x.sample(PLANS.filter(p => !plans.includes(p)), Math.max(0, 3 - n));
    const opts = x.shuffle(plans.concat(spare).map(p => p[1])); if (irrelevant) opts.push('Planas netaikomas');
    let cues = []; while (cues.length < trials) cues = cues.concat(x.shuffle(plans));
    cues = cues.slice(0, irrelevant ? trials - 4 : trials).map(p => [p[0], p[1]]);
    if (irrelevant) x.sample(OTHER, 4).forEach(c => cues.push([c, 'Planas netaikomas']));
    cues = x.shuffle(cues);
    let score = 0; const times = [];
    for (let i = 0; i < cues.length; i++) {
      const [cue, answer] = cues[i]; const t0 = Date.now(); let late = false, timer = null;
      const p = x.ask(`Jei <b>${x.esc(cue)}</b>, tai…`, opts, { head: `Signalas ${i + 1} iš ${cues.length}` + (L === 6 ? ' · 5 s' : ''), auto: opts.indexOf(answer) });
      if (L === 6) timer = x.after(5000, () => { late = true; });
      const pick = await p; if (timer) x.cancel(timer);
      times.push((Date.now() - t0) / 1000);
      if (opts[pick] === answer && !late) score++;
    }
    x.done({ score, total: cues.length, label: `Teisingai ir laiku: ${score} iš ${cues.length}`, note: `Vidutinis atsako laikas: ${(times.reduce((a, b) => a + b, 0) / times.length).toFixed(1).replace('.', ',')} s. Tikslas – kad signalas pats primintų veiksmą.` });
  }

  /* ---------- 2. WOOP: keturių žingsnių vedlys ---------- */
  function text(x, title, help, check, sample) {
    return new Promise(res => {
      x.clear(); x.p(title, 'sr-q'); x.p(help, 'note');
      const t = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': title }); const msg = x.p('', 'note'); x.box.insertBefore(t, msg);
      const ok = x.btn('Toliau', () => { const e = check(t.value.trim()); if (e) { msg.textContent = e; return; } res(t.value.trim()); }); x.row(ok);
      x.auto(() => t.value ? ok : { fill: t, value: sample });
    });
  }
  const words = n => v => v.split(/\s+/).filter(Boolean).length >= n ? '' : `Parašyk bent ${n} žodžius.`;
  async function runWoop(x) {
    const L = x.level;
    const prev = x.get('last');
    if (prev) await x.ask(`Ankstesnis planas: <br><b>${x.esc(prev.plan)}</b><br>Ar jis suveikė?`, ['Taip', 'Iš dalies', 'Ne / nebuvo progos'], { head: 'Prieš pradedant' });
    const horizon = L >= 2 ? ['šiandien', 'šią savaitę', 'šį mėnesį'][await x.ask('Kokiam laikui noras?', ['Šiandien', 'Šią savaitę', 'Šį mėnesį'], { grid: true, head: 'Pasiruošimas' })] : 'artimiausiu metu';
    const wish = await text(x, 'W – noras (angl. Wish)', `Ko nori ${horizon}? Tikroviškas, bet ne per lengvas tikslas.`, words(2), 'tris kartus pasimankštinti');
    const outcome = await text(x, 'O – geriausias rezultatas (Outcome)', 'Kas bus geriausia, jei pavyks? Kaip jausiesi?', words(2), 'jausiuosi žvalesnis');
    if (L >= 5) {
      await new Promise(res => { x.clear(); x.p('Užmerk akis ir 30 sekundžių įsivaizduok tą rezultatą kuo ryškiau.', 'sr-q'); const t = x.countdown(30, res); const s = x.btn('Praleisti', () => { t.stop(); res(); }, 'alt'); x.row(s); x.auto(() => s); });
    }
    const obstacles = [], plans = [];
    for (let k = 0; k < (L === 6 ? 2 : 1); k++) {
      const ob = await text(x, k ? 'Antra kliūtis' : 'O – vidinė kliūtis (Obstacle)', 'Kas <b>tavyje</b> labiausiai trukdys: įprotis, mintis, jausmas, nuovargis?', words(L >= 3 ? 3 : 2), k ? 'vakarinis telefono naršymas' : 'vakare jaučiu nuovargį');
      if (L >= 3) await x.ask(`„${x.esc(ob)}“ – ar tai tavo mintis, jausmas ar įprotis (ne kiti žmonės ar oras)?`, ['Taip, tai vidinė kliūtis', 'Išorinė, bet galiu pasiruošti'], { head: 'Patikra' });
      const plan = await text(x, 'P – planas (Plan)', 'Parašyk: „Jei [kliūtis], tai [veiksmas].“', v => L >= 4 ? (/^jei(gu)?(?![\p{L}]).+(?<![\p{L}])tai(?![\p{L}])/iu.test(v) ? '' : 'Pradėk „Jei“ ir įrašyk „tai“.') : words(3)(v), 'Jei vakare jausiu nuovargį, tai mankštinsiuosi 5 minutes');
      obstacles.push(ob); plans.push(plan);
    }
    x.set('last', { plan: plans.join(' ') });
    x.done({ label: 'Planas paruoštas', note: `<span><b>Noras:</b> ${x.esc(wish)}<br><b>Rezultatas:</b> ${x.esc(outcome)}<br><b>Kliūtis:</b> ${x.esc(obstacles.join('; '))}<br><b>Planas:</b> ${x.esc(plans.join(' '))}</span><br>Planas išsaugotas tik šioje naršyklėje – kitą kartą paklausiu, ar suveikė.` });
  }

  /* ---------- 3. Augimo nuostata: frazės perrašymas ---------- */
  const FIX = [
    ['Man matematika neina.', 'Šito dar nemoku – pabandysiu kitą būdą ir paklausiu, kur stringu.', 'Aš matematikos genijus!', 'Vieni tam gimę, o aš ne.'],
    ['Nemoku kalbėti viešai.', 'Dar nedrąsu; repetuosiu trumpą įžangą ir paprašysiu pastabų.', 'Viskas bus tobula, nereikia ruoštis.', 'Toks mano charakteris.'],
    ['Vėl klaida – esu negabus.', 'Klaida rodo, ką dar patikrinti kitą kartą.', 'Klaidos visai nesvarbios.', 'Protingi žmonės neklysta.'],
    ['Niekada neišmoksiu kalbos.', 'Kol kas moku mažai; kasdien po 10 minučių kartosiu žodžius.', 'Kalbą išmoksiu per savaitę vien noru.', 'Po tam tikro amžiaus jau nebeverta.'],
    ['Kitiems sekasi lengvai, o man ne.', 'Nežinau, kiek jie įdėjo; pasiklausiu, kaip mokėsi.', 'Aš už juos geresnis.', 'Vadinasi, man neduota.'],
    ['Šitas darbas man per sunkus.', 'Kol kas sunkus; suskaidysiu ir paprašysiu pagalbos su pirma dalimi.', 'Nieko nėra sunkaus, tik tinginiai skundžiasi.', 'Geriau net nepradėti.'],
    ['Aš ne techniškas žmogus.', 'Šios programos dar nepažįstu; išbandysiu vieną funkciją.', 'Technika man paklūsta savaime.', 'Toks gimiau.'],
    ['Po šito atsiliepimo nebeverta stengtis.', 'Atsiliepime yra bent vienas dalykas, kurį galiu pataisyti.', 'Jie tiesiog nieko neišmano.', 'Jie teisūs – esu beviltiškas.']
  ];
  async function runGrowth(x) {
    const L = x.level, n = [3, 4, 6, 4, 5, 6][L - 1], typed = L >= 4;
    const items = x.sample(FIX, n); let score = 0;
    for (let i = 0; i < n; i++) {
      const [fixed, good, hype, fatal] = items[i];
      if (!typed) {
        const opts = x.shuffle([good, hype, fatal]);
        const pick = await x.ask(`Kaip perrašytum: <b>„${x.esc(fixed)}“</b>?`, opts, { correct: opts.indexOf(good), head: `Frazė ${i + 1} iš ${n}`, why: 'Gera frazė pripažįsta, kad sunku, ir nurodo konkretų kitą veiksmą – be tuščių pažadų.' });
        if (pick === opts.indexOf(good)) score++;
      } else {
        await new Promise(res => {
          x.clear(); x.p(`Frazė ${i + 1} iš ${n}`, 'sr-head'); x.p(`Perrašyk savais žodžiais: <b>„${x.esc(fixed)}“</b>`, 'sr-q');
          const t = x.el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Perrašyta frazė' }); x.add(t);
          x.add(x.el('ul', { class: 'note' }, x.el('li', null, 'yra „dar“ arba „kol kas“'), x.el('li', null, 'yra veiksmas (…siu, …šiu)'), x.el('li', null, 'nėra „niekada“ ir „visada“')));
          const check = x.btn('Tikrinti', () => {
            const v = t.value.trim().toLowerCase(); if (!v) return;
            const c = [[/(?<![\p{L}])dar(?![\p{L}])|kol kas/u.test(v), '„dar“ / „kol kas“'], [/[\p{L}](siu|šiu|sim|šim)(?![\p{L}])/u.test(v), 'konkretus veiksmas'], [!/niekada|visada/.test(v), 'be „niekada“ / „visada“']];
            const ok = c.every(z => z[0]); if (ok) score++; t.disabled = true; check.remove();
            x.add(x.el('ul', { class: 'sr-fb' }, c.map(z => x.el('li', null, (z[0] ? '✓ ' : '✗ ') + z[1]))));
            x.p('<b>Pavyzdys:</b> ' + x.esc(good), 'note');
            const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx);
          });
          x.row(check); x.auto(() => t.value ? check : { fill: t, value: 'Šito dar nemoku, rytoj pabandysiu kitaip' });
        });
      }
    }
    x.done({ score, total: n, label: `Tinkamų perrašymų: ${score} iš ${n}`, note: 'Frazė pati nieko nepakeičia – svarbu po jos padaryti tą veiksmą.' });
  }

  /* ---------- 4. Tikslo skaidymas ir stebėjimas ---------- */
  const GOALS = [
    ['Išmokti 20 naujų žodžių', ['Susirašyti 20 žodžių', 'Pasidaryti korteles', 'Pirmą kartą pereiti korteles', 'Kitą dieną pasitikrinti', 'Pakartoti tik neišmoktus']],
    ['Paruošti vakarienę svečiams', ['Nuspręsti, ką gaminti', 'Surašyti pirkinius', 'Nupirkti produktus', 'Paruošti ir supjaustyti', 'Pagaminti', 'Patiekti į stalą']],
    ['Išsiųsti darbo paraišką', ['Rasti skelbimą', 'Perskaityti reikalavimus', 'Pritaikyti gyvenimo aprašymą', 'Parašyti lydraštį', 'Patikrinti klaidas', 'Išsiųsti']],
    ['Nudažyti kambarį', ['Išmatuoti sienas', 'Nupirkti dažų', 'Uždengti baldus ir grindis', 'Nugruntuoti sienas', 'Nudažyti sienas', 'Nuimti uždangalus']],
    ['Sutvarkyti telefono nuotraukas', ['Surinkti visas į vieną vietą', 'Ištrinti dublikatus', 'Suskirstyti pagal metus', 'Atsirinkti geriausias', 'Padaryti atsarginę kopiją']],
    ['Pasiruošti egzaminui', ['Sužinoti temas ir datą', 'Padalyti temas į dienas', 'Mokytis pagal planą', 'Spręsti bandomąjį testą', 'Pakartoti silpnas vietas', 'Išsimiegoti ir laikyti']]
  ];
  const JUNK = ['Peržiūrėti socialinius tinklus', 'Palaukti įkvėpimo', 'Visiems papasakoti, kad beveik padaryta', 'Nusipirkti naują telefoną'];
  async function runSteps(x) {
    const L = x.level;
    if (L === 6) return ownGoal(x);
    const picks = x.sample(GOALS, L >= 3 ? 2 : 1); let score = 0, total = 0;
    for (const [goal, steps0] of picks) {
      const steps = L === 1 ? steps0.slice(0, 4) : L === 2 ? steps0.slice(0, 5) : steps0;
      const junk = x.sample(JUNK, L >= 5 ? 3 : L >= 4 ? 2 : 0);
      await new Promise(res => {
        x.clear(); x.p('Tikslas: ' + x.esc(goal), 'sr-q'); x.p('Bakstelėk žingsnius iš eilės, nuo pirmo. Kas nepadeda tikslui – neimk.', 'note');
        const done = x.el('ol'); let at = 0, errors = 0; const bar = x.el('div', { class: 'aq-bar', 'aria-hidden': 'true' }, x.el('i'));
        const msg = x.el('p', { class: 'note', role: 'status' }, '0 iš ' + steps.length);
        const btns = x.shuffle(steps.concat(junk)).map(s => { const b = x.el('button', { type: 'button', class: 'sr-opt' }, s); b.onclick = () => {
          if (s === steps[at]) { at++; done.append(x.el('li', null, s)); b.remove(); bar.firstChild.style.width = (100 * at / steps.length) + '%'; msg.textContent = at + ' iš ' + steps.length; if (at === steps.length) finish(); }
          else { errors++; b.classList.add('no'); msg.textContent = 'Dar ne šis. ' + at + ' iš ' + steps.length; x.after(600, () => b.classList.remove('no')); }
        }; return { s, b }; });
        const list = x.el('div', { class: 'sr-opts' }, btns.map(z => z.b));
        x.add(bar, msg, done, list);
        x.auto(() => at < steps.length ? btns.find(z => z.s === steps[at]).b : null);
        const finish = () => { const ok = Math.max(0, steps.length - errors); score += ok; total += steps.length; list.remove(); x.p(`Klaidingų bandymų: ${errors}. Tai, kad juostoje matai pažangą, ir yra stebėjimas.`, 'sr-fb'); const nx = x.btn('Toliau', res); x.row(nx); x.auto(() => nx); };
      });
    }
    x.done({ score, total, label: `Be klaidų sudėta: ${score} iš ${total} žingsnių` });
  }
  async function ownGoal(x) {
    let data = x.get('own');
    if (!data) {
      data = await new Promise(res => {
        x.clear(); x.p('Savo tikslas ir 4 maži žingsniai (išliks šioje naršyklėje).', 'sr-q');
        const g = x.el('input', { type: 'text', 'aria-label': 'Tikslas' }); x.add(x.el('label', { class: 'f' }, 'Tikslas', g));
        const ss = [1, 2, 3, 4].map(k => { const i = x.el('input', { type: 'text', 'aria-label': k + ' žingsnis' }); x.add(x.el('label', { class: 'f' }, k + ' žingsnis', i)); return i; });
        const msg = x.p('', 'note');
        const ok = x.btn('Išsaugoti', () => { if (!g.value.trim() || ss.some(s => !s.value.trim())) { msg.textContent = 'Užpildyk visus laukus.'; return; } res({ g: g.value.trim(), s: ss.map(s => ({ t: s.value.trim(), d: false })) }); }); x.row(ok);
        x.auto(() => { const e = [g].concat(ss).find(i => !i.value); return e ? { fill: e, value: 'žingsnis' } : ok; });
      });
      x.set('own', data);
    }
    await new Promise(res => {
      x.clear(); x.p('Tikslas: ' + x.esc(data.g), 'sr-q'); x.p('Pažymėk, kas jau padaryta.', 'note');
      const boxes = data.s.map(s => { const c = x.el('input', { type: 'checkbox' }); c.checked = s.d; c.onchange = () => { s.d = c.checked; x.set('own', data); }; x.add(x.el('label', { class: 'aq-check' }, c, x.el('span', null, s.t))); return c; });
      const fresh = x.btn('Naujas tikslas', () => { x.set('own', null); data = null; res(); }, 'alt'); const ok = x.btn('Išsaugoti pažangą', res); x.row(fresh, ok);
      x.auto(() => boxes.find(c => !c.checked) || ok);
    });
    const d = data ? data.s.filter(s => s.d).length : 0;
    x.done({ score: d, total: 4, label: data ? `Padaryta ${d} iš 4 žingsnių` : 'Tikslas ištrintas', note: 'Grįžk rytoj ir pažymėk kitą žingsnį.' });
  }

  /* ---------- 5. Pirma pabandyk: uždavinys prieš paaiškinimą ---------- */
  const PUZZLES = [
    { q: 'Kambaryje 6 žmonės, kiekvienas su kiekvienu vieną kartą pasisveikina rankos paspaudimu. Kiek paspaudimų?', a: 15, m: 'Kiekvienas iš 6 paspaudžia 5 rankas: 6 × 5 = 30, bet kiekvienas paspaudimas suskaičiuotas du kartus: 30 : 2 = 15.', q2: 'Turnyre 10 komandų, kiekviena su kiekviena žaidžia po kartą. Kiek rungtynių?', a2: 45 },
    { q: 'Raketė ir kamuoliukas kartu kainuoja 1,10 €. Raketė brangesnė už kamuoliuką 1 €. Kiek centų kainuoja kamuoliukas?', a: 5, m: 'Jei kamuoliukas k, raketė k + 100 ct. Kartu 2k + 100 = 110, taigi k = 5 ct. Pirmas „akivaizdus“ atsakymas 10 ct netinka.', q2: 'Knyga ir žymeklis kartu kainuoja 12 €. Knyga brangesnė už žymeklį 10 €. Kiek eurų kainuoja žymeklis?', a2: 1 },
    { q: 'Vandens lelijos kasdien uždengia dvigubai daugiau tvenkinio. Visą uždengia per 30 dienų. Po kelių dienų uždengta pusė?', a: 29, m: 'Galvok nuo galo: jei 30-ą dieną pilna, dieną anksčiau buvo perpus mažiau – 29-ą dieną.', q2: 'Bakterijų skaičius kas valandą padvigubėja; indas pilnas po 12 valandų. Po kelių valandų pilnas ketvirtis?', a2: 10 },
    { q: 'Sraigė 10 m gylio šulinyje dieną pakyla 3 m, naktį nuslysta 2 m. Kurią dieną ji išlips?', a: 8, m: 'Po 7 parų ji 7 m aukštyje. 8-ą dieną pakyla 3 m ir pasiekia 10 m – nebenuslysta.', q2: 'Šulinys 12 m: dieną +4 m, naktį −3 m. Kurią dieną sraigė išlips?', a2: 9 },
    { q: '100 m tvoros atkarpoje stulpai statomi kas 10 m, abiejuose galuose taip pat. Kiek stulpų?', a: 11, m: 'Tarpų 100 : 10 = 10, o stulpų visada vienu daugiau nei tarpų: 11.', q2: 'Rąstą reikia supjaustyti į 6 dalis, vienas pjūvis trunka 4 minutes. Kiek minučių?', a2: 20 },
    { q: 'Kiek iš viso kvadratų (visų dydžių) yra 3×3 langelių lentoje?', a: 14, m: 'Skaičiuok pagal dydį: 1×1 – 9, 2×2 – 4, 3×3 – 1. Iš viso 14.', q2: 'O 5×5 lentoje?', a2: 55 }
  ];
  function number(x, q, onTry) {
    const inp = x.el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'Atsakymas' });
    x.add(x.el('label', { class: 'f' }, 'Tavo atsakymas (skaičius)', inp));
    const b = x.btn('Bandyti', () => { const v = inp.value.trim().replace(',', '.'); if (v === '' || isNaN(+v)) return; onTry(+v, inp, b); }); x.row(b);
    return { inp, b };
  }
  async function runTryFirst(x) {
    const p = PUZZLES[x.level - 1]; let tries = 0;
    await new Promise(res => {
      x.clear(); x.p('1 dalis: pabandyk pats, paaiškinimo dar nėra.', 'sr-head'); x.p(x.esc(p.q), 'sr-q');
      const msg = x.el('p', { class: 'sr-fb', role: 'status' }, 'Nebijok klysti – bandyk kelis būdus.');
      const show = x.btn('Rodyti metodą', () => { res(); }, 'alt'); show.disabled = true;
      const f = number(x, p.q, (v, inp) => { tries++; show.disabled = false; msg.textContent = v === p.a ? 'Teisingai! Palygink savo būdą su metodu.' : 'Dar ne. Pabandyk kitaip: pvz., išspręsk mažesnį atvejį.'; inp.value = ''; if (v === p.a) f.b.disabled = true; });
      x.add(msg); x.row(show);
      x.auto(() => !show.disabled ? show : f.inp.value ? f.b : { fill: f.inp, value: String(p.a + 1) });
    });
    await new Promise(res => { x.clear(); x.p('2 dalis: metodas', 'sr-head'); x.p(x.esc(p.m), 'sr-fb'); const nx = x.btn('Pritaikyti naujam uždaviniui', res); x.row(nx); x.auto(() => nx); });
    let right = false;
    await new Promise(res => {
      x.clear(); x.p('3 dalis: naujas uždavinys', 'sr-head'); x.p(x.esc(p.q2), 'sr-q');
      const f = number(x, p.q2, (v, inp, b) => { right = v === p.a2; inp.disabled = true; b.remove(); x.p(right ? '<b>Teisingai.</b>' : `<b>Ne.</b> Atsakymas: ${p.a2}.`, 'sr-fb'); const nx = x.btn('Baigti', res); x.row(nx); x.auto(() => nx); });
      x.auto(() => f.inp.value ? f.b : { fill: f.inp, value: String(p.a2) });
    });
    x.done({ score: right ? 1 : 0, total: 1, label: `Bandymų prieš paaiškinimą: ${tries}; naujas uždavinys ${right ? 'išspręstas' : 'neišspręstas'}` });
  }

  /* ---------- 6. Įtampos perkainojimas: skaičiavimas laikui ---------- */
  async function runPressure(x) {
    const L = x.level, n = [6, 8, 10, 10, 12, 12][L - 1], sec = [15, 12, 10, 8, 7, 6][L - 1];
    const scale = q => new Promise(res => { x.clear(); x.p(q, 'sr-q'); const out = x.el('div', { class: 'sr-stage' }, '5'); const r = x.el('input', { type: 'range', min: '0', max: '10', value: '5', 'aria-label': q }); r.oninput = () => out.textContent = r.value; x.add(out, r); const ok = x.btn('Toliau', () => res(+r.value)); x.row(ok); x.auto(() => ok); });
    const before = await scale('Tuoj skaičiuosi su laiko riba. Kokia įtampa dabar? (0–10)');
    await x.ask('Širdis plaka greičiau? Tai kūnas ruošiasi veikti. Pasirink, ką sau pasakysi:', ['„Aš susijaudinęs ir pasiruošęs.“', '„Ši energija man padės susikaupti.“', '„Įtampa – ženklas, kad man svarbu.“'], { head: 'Perkainojimas prieš užduotį' });
    let score = 0;
    for (let i = 0; i < n; i++) {
      let a, b, res, sym;
      if (L <= 2) { a = 11 + x.rnd(60); b = 4 + x.rnd(30); sym = '+'; res = a + b; }
      else if (L <= 4) { if (x.rnd(2)) { a = 40 + x.rnd(60); b = 12 + x.rnd(27); sym = '−'; res = a - b; } else { a = 3 + x.rnd(7); b = 6 + x.rnd(9); sym = '×'; res = a * b; } }
      else { if (x.rnd(2)) { a = 13 + x.rnd(17); b = 3 + x.rnd(7); sym = '×'; res = a * b; } else { a = 100 + x.rnd(400); b = 37 + x.rnd(60); sym = '−'; res = a - b; } }
      const set = new Set([res]); while (set.size < 4) set.add(res + (x.rnd(2) ? 1 : -1) * [1, 2, 10, 3, 11][x.rnd(5)]);
      const opts = x.shuffle([...set]);
      let late = false;
      const p = x.ask(`<span class="aq-sum">${a} ${sym} ${b} = ?</span>`, opts.map(String), { grid: true, head: `${i + 1} iš ${n} · ${sec} s`, auto: opts.indexOf(res) });
      const bar = x.el('div', { class: 'aq-bar' }, x.el('i', { style: 'width:100%' })); x.add(bar);
      const timer = x.after(sec * 1000, () => { late = true; bar.firstChild.style.width = '0'; x.p('Laikas! Pasirink vis tiek ir judėk toliau.', 'note'); });
      requestAnimationFrame(() => { bar.firstChild.style.transition = `width ${sec / x.speed}s linear`; bar.firstChild.style.width = '0'; });
      const pick = await p; x.cancel(timer);
      if (opts[pick] === res && !late) score++;
    }
    const after = await scale('Kokia įtampa dabar?');
    x.done({ score, total: n, label: `Teisingai ir laiku: ${score} iš ${n}. Įtampa prieš ${before}, po ${after}` });
  }

  const S = {
    harkin: { ref: 'Harkin ir kt. (2016), Psychological Bulletin', url: PM(26479070), title: 'Does monitoring goal progress promote goal attainment? A meta-analysis of the experimental evidence', says: '138 tyrimai (19 951 dalyvis): skatinimas stebėti pažangą didino tikslo pasiekimą (d = 0,40), labiau – kai rezultatai užrašomi ar pasakomi kitiems.' },
    joyce: { ref: 'Joyce ir kt. (2018), BMJ Open', url: PM(29903782), title: 'Road to resilience: a systematic review and meta-analysis of resilience training programmes and interventions', says: '11 atsitiktinių imčių tyrimų: kognityvine elgesio terapija ir sąmoningumu pagrįstos atsparumo programos vidutiniškai pagerino psichologinio atsparumo rodiklius (0,44). Tai struktūruotos programos, ne trumpi pratimai.' }
  };

  window.SR.page({
    id: 'aq',
    warnings: [window.SR_HELP],
    intro: 'Šeši būdai nepasiduoti: numatyti kliūtis, kalbėtis su savimi naudingai, matyti pažangą ir mokytis iš nesėkmių.',
    honest: '<b>Sąžiningai.</b> „AQ“ (angl. <i>adversity quotient</i>) <b>nėra toks pripažintas matas kaip IQ</b> – čia tai tik srities pavadinimas. Jokio „tavo AQ“ balo nebus. Atkaklumas nereiškia kentėti bet kokia kaina: kartais išmintingiausia sustoti ar paprašyti pagalbos.',
    howto: '<h2>Kaip naudotis</h2><ol><li>Išsirink vieną tikrą tikslą dviem savaitėms.</li><li>Sudaryk WOOP planą ir stebėk žingsnius.</li><li>Kitus pratimus naudok kaip treniruotę įtampai ir nesėkmėms.</li></ol><p>Atkaklumą treniruoja ir ilgi galvosūkiai: <a href="index.html#sokobanas">Sokoban</a>, <a href="index.html#hanojus">Hanojaus bokštai</a>.</p>',
    methods: [
      {
        id: 'jeigu-tai', title: 'Jeigu–tai planai', sub: 'Iš anksto nuspręsti, ką daryti susidūrus su kliūtimi.', evidence: 'v',
        evidenceWhy: 'Metaanalizės rodo, kad „jei–tai“ planai padėjo psichikos sveikatos sunkumų turintiems žmonėms; derinant su mintiniu kontrastavimu poveikis mažas–vidutinis ir galbūt pervertintas dėl publikavimo šališkumo.',
        what: '<p>Gerų ketinimų dažnai neužtenka, nes lemiamu momentu neprisimename, ką ketinome. „Jei–tai“ planas susieja <b>konkretų signalą</b> su <b>konkrečiu veiksmu</b>: „Jei grįžęs atsisėsiu ant sofos, tai iškart persiausiu batelius.“</p><p>Pratime įsimeni planus ir treniruojiesi greitai atsakyti į signalą.</p>',
        steps: ['Įvardyk vieną tikslą.', 'Rask dažniausią akimirką, kai jis sugriūva.', 'Signalą apibrėžk taip, kad atpažintum (kur, kada, kas).', 'Veiksmas – mažas ir įmanomas tą pačią akimirką.', 'Perskaityk planą garsiai ir įsivaizduok situaciją.', 'Po savaitės pataisyk, kas nesuveikė.'],
        plan: ['1 lygis. Sugalvok vieną savo planą.', 'Panaudok jį bent kartą.', '2 lygis.', 'Pažymėk, ar planas suveikė.', '3 lygis.', 'Pataisyk signalą, jei jo nepastebi.', 'Savaitės peržiūra.', '4 lygis.', 'Pridėk antrą savo planą.', '5 lygis.', 'Išbandyk planą sunkią dieną.', '5 lygis.', '6 lygis su laiko riba.', 'Palik 1–2 veikiančius planus, kitus išmesk.'],
        measure: '<p>Skaičiuok, kiek kartų atsirado signalas ir kiek kartų atlikai suplanuotą veiksmą.</p>',
        mistakes: ['Signalas miglotas („kai būsiu pavargęs“).', 'Per daug planų iš karto.', 'Veiksmas per didelis („tai nubėgsiu 10 km“).'],
        limits: '<p>Nepadeda, jei tikslas tau nerūpi ar trūksta įgūdžių bei išteklių.</p>',
        sources: [
          { ref: 'Toli, Webb, Hardy (2016), British Journal of Clinical Psychology', url: PM(25965276), title: 'Does forming implementation intentions help people with mental health problems to achieve goals?', says: '29 eksperimentai su psichikos sveikatos sunkumų turinčiais žmonėmis: „jei–tai“ planai turėjo didelį poveikį tikslų siekimui.' },
          { ref: 'Wang, Wang, Gai (2021), Frontiers in Psychology', url: PM(34054628), title: 'A Meta-Analysis of the Effects of Mental Contrasting With Implementation Intentions on Goal Attainment', says: '21 tyrimas: planai kartu su mintiniu kontrastavimu turėjo mažą–vidutinį poveikį (g = 0,336); dėl publikavimo šališkumo tikrasis gali būti mažesnis.' }
        ],
        ex: { goal: 'Įsimink planus, tada greitai rink veiksmą kiekvienam signalui.', levels: ['1 planas.', '2 planai.', '3 planai.', '3 planai ir pašaliniai signalai.', '4 planai.', '4 planai, 5 s atsakui.'], run: runIfThen }
      },
      {
        id: 'woop', title: 'WOOP: noras ir kliūtis', sub: 'Svajonę sugretinti su tuo, kas trukdys.', evidence: 'v',
        evidenceWhy: 'Metaanalizėje – mažas–vidutinis poveikis tikslų siekimui.',
        what: '<p>WOOP – keturi žingsniai: noras (Wish), geriausias rezultatas (Outcome), vidinė kliūtis (Obstacle) ir planas (Plan). Moksliškai tai vadinama mintiniu kontrastavimu su įgyvendinimo ketinimais.</p><p>Vien svajoti apie sėkmę neužtenka: svarbu greta pamatyti, kas <b>tavyje</b> stabdys, ir nuspręsti, ką tada darysi.</p>',
        steps: ['Rink tikslą, kuris priklauso nuo tavęs.', 'Įsivaizduok geriausią rezultatą.', 'Sąžiningai įvardyk svarbiausią vidinę kliūtį.', 'Įsivaizduok ją.', 'Suformuluok „Jei [kliūtis], tai [veiksmas]“.', 'Kartok trumpai kasdien tam pačiam tikslui.'],
        plan: ['1 lygis: dienos noras.', 'Įvertink, ar planas suveikė.', '2 lygis: savaitės noras.', 'Pakartok su tuo pačiu tikslu.', '3 lygis: vidinė kliūtis.', 'Pastebėk kliūtį realiu metu.', '4 lygis: tikslus „jei–tai“.', 'Pataisyk planą.', '5 lygis: vaizduotė.', 'Trumpas WOOP be ekrano.', '5 lygis.', '6 lygis: dvi kliūtys.', 'WOOP kitam gyvenimo tikslui.', 'Peržiūrėk, kas pasikeitė per 14 dienų.'],
        measure: '<p>Ar suveikė ankstesnis planas (pratimas paklausia) ir kiek suplanuotų veiksmų atlikai per savaitę.</p>',
        mistakes: ['Kliūtimi įvardiji kitus žmones ar orą.', 'Noras nerealus ar ne tavo.', 'Praleidi vaizduotės žingsnį ir tik užpildai laukus.'],
        limits: '<p>Netinka tikslams, kurių beveik neįmanoma pasiekti: tada geriau tikslą keisti.</p>',
        sources: [
          { ref: 'Wang, Wang, Gai (2021), Frontiers in Psychology', url: PM(34054628), title: 'A Meta-Analysis of the Effects of Mental Contrasting With Implementation Intentions on Goal Attainment', says: '24 efektai iš 21 tyrimo (15 907 dalyviai): g = 0,336; poveikis stipresnis, kai mokė žmogus, silpnesnis – pildant raštu.' },
          S.harkin
        ],
        ex: { goal: 'Keturių žingsnių vedlys tavo tikram tikslui.', levels: ['4 žingsniai.', '+ laiko ribos.', '+ vidinės kliūties patikra.', '+ tiksli „Jei…, tai…“ forma.', '+ 30 s vaizduotė.', 'dvi kliūtys ir du planai.'], run: runWoop }
      },
      {
        id: 'augimas', title: 'Augimo nuostatos frazės', sub: '„Nemoku“ pakeisti į „dar nemoku – štai ką bandysiu“.', evidence: 'l',
        evidenceWhy: 'Didelės metaanalizės rodo silpną poveikį pasiekimams; kai kurioms grupėms (pvz., silpniau besimokantiems) nauda didesnė.',
        what: '<p>Augimo nuostata – įsitikinimas, kad gebėjimus galima lavinti pastangomis, gerais būdais ir pagalba. Tai <b>ne</b> tikėjimas, kad „galiu viską“.</p><p>Pratime perrašai beviltiškas frazes taip, kad liktų sąžiningumas ir atsirastų veiksmas.</p>',
        steps: ['Pagauk frazę su „niekada“, „visada“, „toks jau esu“.', 'Pridėk „dar“ ar „kol kas“.', 'Įvardyk kitą būdą (ne tik „daugiau stengtis“).', 'Pasirink, ko paklausti ar paprašyti.', 'Padaryk tą veiksmą ir pažymėk rezultatą.'],
        plan: ['1 lygis.', 'Užrašyk 3 savo frazes.', '2 lygis.', 'Vieną perrašyk ir atlik veiksmą.', '3 lygis.', 'Paklausk žmogaus, kaip jis išmoko tai, ko tu nemoki.', 'Savaitės apžvalga.', '4 lygis: rašyk pats.', 'Pagirk kitą už būdą, ne už „talentą“.', '5 lygis.', 'Pabandyk naują strategiją įstrigusioje veikloje.', '5 lygis.', '6 lygis.', 'Palygink savo frazes su 2 dienos.'],
        measure: '<p>Skaičiuok atvejus, kai po „nemoku“ sekė konkretus bandymas. Frazės be veiksmo neskaičiuok.</p>',
        mistakes: ['Giri tik pastangas, nors būdas neveikia.', 'Kaltini save, kad turi „fiksuotą“ nuostatą.', 'Tiki, kad nuostata pakeis aplinkybes.'],
        limits: '<p>Nuostata nepakeičia gero mokymo, laiko ir išteklių. Plačiai reklamuojamas didelis poveikis tyrimais nepasitvirtina.</p>',
        sources: [
          { ref: 'Sisk ir kt. (2018), Psychological Science', url: PM(29505339), title: 'To What Extent and Under Which Circumstances Are Growth Mind-Sets Important to Academic Achievement? Two Meta-Analyses', says: 'Dvi metaanalizės (per 365 000 ir per 57 000 dalyvių): nuostatos ryšys su pasiekimais ir intervencijų poveikis apskritai silpni; daugiau naudos galėjo gauti rizikos grupės.' },
          { ref: 'Yeager ir kt. (2019), Nature', url: PM(31391586), title: 'A national experiment reveals where a growth mindset improves achievement', says: 'Nacionalinės imties eksperimentas JAV: trumpa (iki 1 val.) internetinė intervencija pagerino silpniau besimokančių vidurinės mokyklos mokinių pažymius, ypač kai bendraamžių normos tam pritarė.' }
        ],
        ex: { goal: 'Perrašyk „užstrigusias“ frazes.', levels: ['3 frazės, pasirinkimas.', '4 frazės.', '6 frazės.', '4 frazės – rašyk pats.', '5 frazės – rašyk pats.', '6 frazės – rašyk pats.'], run: runGrowth }
      },
      {
        id: 'zingsniai', title: 'Tikslo skaidymas ir stebėjimas', sub: 'Didelį darbą padalyti į žingsnius ir matyti pažangą.', evidence: 'v',
        evidenceWhy: 'Konkrečių tikslų ir pažangos stebėjimo nauda gerai pagrįsta; skaidymo į žingsnius poveikio cituojami šaltiniai atskirai neįvertina.',
        what: '<p>„Sutvarkyti butą“ baugina; „išnešti senus žurnalus“ – įmanoma. Konkretus, pakankamai ambicingas tikslas su grįžtamuoju ryšiu padeda labiau nei „pasistengsiu“.</p><p>Stebėjimas (varnelės, juosta, užrašai) leidžia pastebėti, kad judi, ir laiku pataisyti planą.</p>',
        steps: ['Aprašyk tikslą taip, kad būtų aišku, kada pasiekta.', 'Surašyk žingsnius; pirmas – iki 10 minučių.', 'Patikrink priklausomybes: kas turi būti anksčiau.', 'Išmesk tai, kas tik atrodo kaip darbas.', 'Žymėk padarytus žingsnius matomoje vietoje.', 'Kartą per savaitę peržiūrėk ir pakeisk.'],
        games: [['hanojus', 'Hanojaus bokštai'], ['sokobanas', 'Sokoban']],
        plan: ['1 lygis.', '2 lygis.', '6 lygis: įrašyk savo tikslą.', 'Atlik 1 žingsnį.', '3 lygis.', 'Atlik 2 žingsnį.', 'Parodyk savo pažangą žmogui.', '4 lygis.', 'Atlik 3 žingsnį.', 'Pakoreguok likusius žingsnius.', '5 lygis.', 'Atlik 4 žingsnį.', 'Naujas tikslas su 4 žingsniais.', 'Peržiūrėk, kas padėjo nesustoti.'],
        measure: '<p>Padarytų žingsnių dalis ir dienos, kai pažymėjai pažangą.</p>',
        mistakes: ['Žingsniai per dideli.', 'Planavimas vietoj darymo.', 'Praleidus vieną dieną – visko metimas.'],
        limits: '<p>Kai tikslas neaiškus ar kūrybinis, griežtas skaidymas gali trukdyti – tada kelk mokymosi tikslą („išbandyti 3 būdus“).</p>',
        sources: [
          { ref: 'Locke, Latham (2002), American Psychologist', url: PM(12237980), title: 'Building a practically useful theory of goal setting and task motivation: A 35-year odyssey', says: '35 metų tikslų kėlimo tyrimų apibendrinimas: pagrindiniai dėsningumai, mechanizmai, sąlygos ir teorijos ribos.' },
          S.harkin
        ],
        ex: { goal: 'Sudėk žingsnius eilės tvarka ir stebėk juostą.', levels: ['4 žingsniai.', '5 žingsniai.', 'du tikslai.', 'su 2 pašaliniais.', 'su 3 pašaliniais.', 'tavo tikslas ir varnelės.'], run: runSteps }
      },
      {
        id: 'bandymai', title: 'Pirma pabandyk, paskui mokykis', sub: 'Nesėkmingi bandymai paruošia suprasti sprendimą.', evidence: 'v',
        evidenceWhy: 'Kontroliuoti mokymosi tyrimai (daugiausia matematikos) rodo geresnį supratimą ir perkėlimą; tai ne atkaklumo testas.',
        what: '<p>„Produktyvi nesėkmė“: pirma pats bandai išspręsti uždavinį, kurio metodo dar nežinai, ir tik tada gauni paaiškinimą. Bandydamas pamatai, kas uždavinyje svarbu.</p><p>Svarbu, kad po bandymų <b>būtų</b> paaiškinimas ir naujas uždavinys – vien strigti nenaudinga.</p>',
        steps: ['Perskaityk sąlygą ir pagalvok, ką žinai.', 'Išbandyk bent 2 skirtingus būdus (piešinys, mažesnis atvejis).', 'Užrašyk, kur strigai.', 'Tada skaityk metodą ir palygink su savo bandymu.', 'Iškart pritaikyk naujam uždaviniui.', 'Po kelių dienų pakartok.'],
        games: [['kodas', 'Slaptas kodas'], ['magiskas', 'Magiškas kvadratas'], ['d24', '24']],
        plan: ['1 lygis.', '2 lygis.', 'Poilsis; papasakok kam nors 1 lygio metodą.', '3 lygis.', '4 lygis.', 'Darbe ar moksle: 10 min. bandyk prieš klausdamas.', 'Pakartok 1–2 lygio naujus uždavinius.', '5 lygis.', 'Sugalvok savo panašų uždavinį.', '6 lygis.', 'Žaidimas „24“: 10 min.', 'Grįžk prie anksčiau neišspręsto galvosūkio.', 'Pakartok 3 lygį iš atminties.', 'Užrašyk, kurios strategijos padėjo.'],
        measure: '<p>Kiek skirtingų būdų išbandei ir ar išsprendei naują uždavinį po paaiškinimo.</p>',
        mistakes: ['Iškart spaudi „Rodyti metodą“.', 'Strigęs kartoji tą patį būdą.', 'Praleidi palyginimą su savo bandymu.'],
        limits: '<p>Netinka pavojingoms veikloms (elektra, chemija, technika) – ten pirmiausia instrukcija.</p>',
        sources: [
          { ref: 'Kapur (2014), Cognitive Science', url: PM(24628487), title: 'Productive failure in learning math', says: 'Du atsitiktinių imčių tyrimai: pirma sprendę, o paskui mokęsi mokiniai geriau suprato sąvokas ir perkėlė žinias į naujus uždavinius; procedūrines žinias abi grupės įgijo panašiai.' },
          { ref: 'Kapur (2023), npj Science of Learning', url: PM(37188689), title: 'Prior math achievement and inventive production predict learning from productive failure', says: 'Du kvazieksperimentiniai tyrimai Singapūro mokyklose: su išmokimu stipriau siejosi tai, kiek įvairių sprendimų mokinys sugalvojo, nei ankstesni matematikos pasiekimai.' }
        ],
        ex: { goal: 'Uždavinys → tavo bandymai → metodas → naujas uždavinys.', levels: ['rankos paspaudimai.', 'raketė ir kamuoliukas.', 'vandens lelijos.', 'sraigė šulinyje.', 'tvoros stulpai.', 'kvadratai lentoje.'], run: runTryFirst }
      },
      {
        id: 'itampa', title: 'Įtampos perkainojimas', sub: 'Sujaudinimą laikyti pasiruošimu, ne priešu.', evidence: 'v',
        evidenceWhy: 'Metaanalizė rodo nedidelį, bet reikšmingą užduočių atlikimo pagerėjimą.',
        what: '<p>Prieš egzaminą ar pasirodymą širdis plaka greičiau. Užuot liepus sau „nurimk“, galima tai įvardyti kaip energiją: „aš susijaudinęs ir pasiruošęs“.</p><p>Pratime skaičiuoji su laiko riba po tokios frazės ir stebi, kaip keičiasi įtampa. Palyginimas su įprasta savijauta – tik tavo paties stebėjimas, ne eksperimentas.</p>',
        steps: ['Pastebėk kūno ženklus.', 'Įvardyk juos neutraliai: „širdis greita, delnai drėgni“.', 'Pasakyk perkainojančią frazę garsiai.', 'Nukreipk dėmesį į pirmą užduoties žingsnį.', 'Po užduoties užrašyk, kaip sekėsi.'],
        plan: ['1 lygis.', 'Prieš mažą iššūkį pasakyk frazę.', '2 lygis.', 'Užrašyk kūno ženklus prieš pokalbį.', '3 lygis.', 'Frazė prieš susirinkimą.', 'Poilsis.', '4 lygis.', 'Trumpas viešas pasisakymas draugams.', '4 lygis.', '5 lygis.', 'Palygink dieną su fraze ir be.', '6 lygis.', 'Apžvelk: kurie žodžiai tau tinka?'],
        measure: '<p>Teisingų atsakymų skaičius ir įtampa prieš/po. Gyvenime – kaip sekėsi atlikti užduotį, ne kaip stipriai jaudinaisi.</p>',
        mistakes: ['Verti save jaustis ramiai ir pyksti, kad nepavyksta.', 'Naudoji frazę vietoj pasiruošimo.', 'Nuolatinį alinantį stresą laikai „energija“ ir nesiilsi.'],
        limits: '<p>Netinka panikos priepuoliams, perdegimui ar ilgalaikiam distresui – tada reikia pagalbos, ne perkainojimo.</p>',
        sources: [
          { ref: 'Bosshard, Gomez (2024), Scientific Reports', url: PM(38575696), title: 'Effectiveness of stress arousal reappraisal and stress-is-enhancing mindset interventions on task performance outcomes', says: 'Atsitiktinių imčių tyrimų metaanalizė (44 efektai): nedidelis atlikimo pagerėjimas (d = 0,23); autoriai rašo, kad tai ne „sidabrinė kulka“.' },
          { ref: 'Brooks (2014), Journal of Experimental Psychology: General', url: PM(24364682), title: 'Get excited: reappraising pre-performance anxiety as excitement', says: 'Keli tyrimai (dainavimas, viešas kalbėjimas, matematika): sau sakę „aš susijaudinęs“ pasirodė geriau nei mėginę nurimti.' },
          S.joyce
        ],
        ex: { goal: 'Pasirink frazę ir skaičiuok su laiko riba.', levels: ['6 sudėties veiksmai, 15 s.', '8 sudėties veiksmai, 12 s.', '10 veiksmų, 10 s.', '10 veiksmų, 8 s.', '12 sunkesnių, 7 s.', '12 sunkesnių, 6 s.'], run: runPressure }
      }
    ]
  });
})();
