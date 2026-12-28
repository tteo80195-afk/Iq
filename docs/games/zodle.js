/* Žodlė — lietuviška „Wordle“ versija. */
IQ.register({
  id: 'zodle',
  name: 'Žodlė',
  cat: 'zodziai',
  desc: 'Atspėk paslėptą lietuvišką žodį pagal spalvotas užuominas.',
  skill: 'Dedukcija ir žodynas',
  rules: '<p>Atspėk paslėptą žodį (daiktavardį vardininku). Įvesk bet kokį tinkamo ilgio lietuviškų raidžių derinį ir spausk Enter — žodynas netikrinamas (žaidimo žodžių sąrašas nedidelis), bet spėti tikrais žodžiais naudingiau.</p>' +
    '<p>Po spėjimo langeliai nusidažo: <b style="color:var(--good)">žalia</b> — raidė savo vietoje, <b style="color:#c99700">geltona</b> — raidė žodyje yra, bet kitoje vietoje, pilka — tokios raidės (ar tiek jų) žodyje nėra. Pasikartojančios raidės vertinamos tiksliai: geltonai pažymima tiek kartų, kiek jų dar liko žodyje. Ekrano klaviatūra rodo raidžių būseną.</p>' +
    '<p>1–4 lygiai — 5 raidžių žodžiai, 5–6 lygiai — 6 raidžių. Nuo 4 lygio galioja „sunkus režimas“: atspėtas žalias raides privalai palikti vietoje, o geltonas — panaudoti. Klaviatūra: raidės, ĄČĘĖĮŠŲŪ — 1–8, Ž — „=“, Backspace, Enter. Rezultatas — panaudotų spėjimų skaičius (mažiau — geriau).</p>',
  fmt: v => v + ' spėj.',
  lowerBetter: true,
  icon: '<rect x="4" y="15" width="9" height="10" rx="1.5" fill="currentColor"/><rect x="15.5" y="15" width="9" height="10" rx="1.5"/><rect x="27" y="15" width="9" height="10" rx="1.5" fill="currentColor" opacity=".5"/>',
  start(root, api) {
    const { h } = IQ;
    const A5 = 'KNYGA MEDIS ŠALIS NAMAS DIENA RYTAS SAULĖ VĖJAS PIEVA GATVĖ KLASĖ DURYS SIENA DUONA SŪRIS ŽUVIS SLYVA MORKA BULVĖ MEDUS RUDUO ŽIEMA METAI MĖNUO KARVĖ VIŠTA ANTIS ŽĄSIS MEŠKA VARNA GULBĖ VARLĖ BANGA AKMUO PUŠIS LAPAS TULPĖ LEDAS UGNIS DAINA TĖTIS SESUO ŠEIMA VYRAS ŽMONA GALVA AUSIS NOSIS BURNA RANKA KAINA KALBA ŽODIS RAIDĖ LENTA TAKAS VIETA SODAS PILIS KARAS TAIKA LEMPA ŽVAKĖ MEILĖ LAIMĖ TIESA BUTAS KORTA TĖVAS SŪNUS DUKRA BATAI KINAS VONIA DALIS GRUPĖ IDĖJA AŠARA PONAS PONIA EURAS FORMA TAURĖ VYNAS DUBUO VIRVĖ ADATA KELIS PETYS NAGAS KAKTA RŪKAS AUDRA VĖTRA TAMSA ŠOKIS ROGĖS DAŽAI KUBAS DŪMAI TVORA RATAS BAIMĖ MELAS GARBĖ SCENA DEŠRA VAGIS SKYLĖ KAUKĖ VINIS NORAS ŠONAS GALAS KARYS TAUTA SIELA KŪNAS DUOBĖ MĮSLĖ PREKĖ RINKA'.split(' ');
    const B5 = 'GENYS UODAS VORAS LYNAS KALVA GIRIA UOSIS ŠALNA LUBOS ŠUKOS DUJOS ŽINIA PADAS VARPA SĖKLA KRUŠA SROVĖ VILNA LINAS LŪŠIS KUOSA PEMPĖ GERVĖ ŠILAS KŪDRA DIRVA GYLIS BALAS IETIS KULKA MARTI VYTIS LAUMĖ VARIS MOLIS NAFTA SKOLA BAUDA KALTĖ NAUDA BŪRYS MINIA DYDIS LITAS ČEKIS VADAS ŠARKA SENIS GALIA DUŠAS SPYNA RŪSYS PELKĖ ŽYGIS KARTA'.split(' ');
    const W6 = 'KALNAS LAUKAS EŽERAS KAIMAS TILTAS SUOLAS STALAS LANGAS STOGAS PEILIS ŠAKUTĖ LĖKŠTĖ PUODAS ARBATA PIENAS VYŠNIA BRAŠKĖ CUKRUS DRUSKA SRIUBA BLYNAS TORTAS GRYBAS VASARA MINUTĖ LAIKAS ARKLYS KIAULĖ GAIDYS ŽIURKĖ VILKAS KIŠKIS ZUIKIS ELNIAS STIRNA ŠERNAS BEBRAS VOVERĖ ERELIS PELĖDA GYVATĖ LYDEKA KARPIS SMĖLIS SLĖNIS DYKUMA BERŽAS KLEVAS ŠAKNIS ŽIEDAS RAMUNĖ LELIJA DANGUS LIETUS ŠALTIS ŽAIBAS ŠVIESA SPALVA GARSAS BALSAS MUZIKA DOVANA ŠVENTĖ VAIKAS BROLIS ŽMOGUS DANTIS KAKLAS ŠIRDIS PILVAS NUGARA KAULAS VEIDAS ALKŪNĖ DARBAS POETAS KALVIS BANKAS TURGUS PAŠTAS PASAKA KREIDA PAMOKA MINTIS PROTAS SAPNAS KELIAS KAMPAS AIKŠTĖ PARKAS DARŽAS VARTAI KIEMAS KLĖTIS PIRTIS HIMNAS HERBAS LAIVAS VALTIS IRKLAS MAŠINA VAIRAS STOTIS SPINTA MAIŠAS KEPURĖ PALTAS KELNĖS DIRŽAS MUILAS ŠLUOTA KIRVIS ŠIENAS RUGIAI AVIŽOS MILTAI SKONIS KVAPAS PYKTIS VILTIS LAUŽAS ŽAIZDA RAKTAS TAŠKAS BOKSAS SLIDĖS CIRKAS FILMAS AUKSAS ALAVAS ŠVINAS ANGLIS LAIDAS ŽINIOS RAGANA KAUKAS DIEVAS MIRTIS AMŽIUS ĄSOTIS SULTYS KELMAS GRŪDAS DAIGAS PLŪGAS PALĖPĖ SODYBA KAVINĖ UOSTAS ĮLANKA MARIOS GIMINĖ VARDAS ŠIAURĖ PIETŪS ŽARIJA MALKOS KLIJAI SIŪLAS ŠILKAS KAILIS UODEGA SNAPAS LIZDAS ŽIRNIS SPURGA VAFLIS PRIZAS JUOKAS PLANAS KABLYS ŽIOGAS KURMIS ŠEŠKAS KIAUNĖ LIŪTAS TIGRAS ZEBRAS ŽIRAFA VĖŽLYS RYKLYS RUONIS PAPŪGA GEGUTĖ GARNYS AVINAS VERŠIS BULIUS JAUTIS ŽIRGAS ASILAS MOTINA ANŪKAS ŽENTAS TURTAS MONETA CENTAS KARDAS LANKAS STRĖLĖ SKYDAS ŠALMAS SARGAS SVORIS PLOTIS DALGIS JUOSTA TVARKA KOJINĖ NAKTIS UPELIS KULNAS'.split(' ');
    IQ.css('zodle', `
      .zd-wrap{width:min(560px,98vw);display:flex;flex-direction:column;gap:12px;align-items:center}
      .zd-grid{display:grid;gap:5px}
      .zd-row{display:grid;gap:5px}
      .zd-c{width:clamp(38px,12vw,56px);aspect-ratio:1;border:2px solid var(--line);border-radius:8px;display:grid;place-items:center;font-size:clamp(20px,6vw,28px);font-weight:800;background:var(--card)}
      .zd-c.fill{border-color:var(--muted)}
      .zd-c.g,.zd-k.g{background:var(--good);border-color:var(--good);color:#fff}
      .zd-c.y,.zd-k.y{background:#c99700;border-color:#c99700;color:#fff}
      .zd-c.x{background:var(--muted);border-color:var(--muted);color:var(--bg)}
      .zd-k.x{background:var(--card2);color:var(--muted);opacity:.6}
      .zd-row.shake{animation:zdsh .35s}
      @keyframes zdsh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
      .zd-kb{display:flex;flex-direction:column;gap:6px;width:min(560px,98vw);touch-action:manipulation;user-select:none}
      .zd-r{display:flex;gap:4px;justify-content:center}
      .zd-k{flex:0 1 50px;min-width:0;height:48px;border-radius:9px;border:1px solid var(--line);background:var(--card);font-weight:700;font-size:17px;padding:0}
      .zd-k.wide{flex:0 1 74px;font-size:13px}
      .zd-msg{min-height:1.5em;font-weight:600;text-align:center}`);
    const L = api.level, T = api.task;
    const LV = [
      { n: 5, rare: 0, tries: T < 5 ? 8 : 7, hard: 0 },
      { n: 5, rare: 0, tries: T < 5 ? 7 : 6, hard: 0 },
      { n: 5, rare: .25 + .03 * T, tries: 6, hard: 0 },
      { n: 5, rare: .45 + .03 * T, tries: 6, hard: 1 },
      { n: 6, rare: 0, tries: 6, hard: 0 },
      { n: 6, rare: 0, tries: T < 5 ? 6 : 5, hard: 1 }][L];
    const ANS = LV.n === 6 ? IQ.pick(W6) : IQ.pick(Math.random() < LV.rare ? B5 : A5);
    const ans = [...ANS], N = LV.n;
    root._ans = ANS; root._lists = { A5, B5, W6 };
    function score(g) { // teisingas pasikartojančių raidžių vertinimas
      const res = Array(N).fill('x'), left = {};
      ans.forEach((c, i) => { if (g[i] !== c) left[c] = (left[c] || 0) + 1; });
      g.forEach((c, i) => { if (c === ans[i]) res[i] = 'g'; });
      g.forEach((c, i) => { if (res[i] !== 'g' && left[c] > 0) { res[i] = 'y'; left[c]--; } });
      return res;
    }
    root._score = (g, a) => { const s = ans.splice(0, N, ...[...a]); const r = score([...g]); ans.splice(0, N, ...s); return r.join(''); };
    const ROWS = [['Ą', 'Č', 'Ę', 'Ė', 'Į', 'Š', 'Ų', 'Ū', 'Ž'], ['E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'], ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'], ['ENTER', 'Z', 'C', 'V', 'B', 'N', 'M', '⌫']];
    const ALPHA = ROWS.flat().filter(k => k.length === 1 && k !== '⌫');
    const PHYS = { '1': 'Ą', '2': 'Č', '3': 'Ę', '4': 'Ė', '5': 'Į', '6': 'Š', '7': 'Ų', '8': 'Ū', '=': 'Ž' };
    const rows = [], keyst = {};
    let cur = [], done = false;
    const grid = h('div', { class: 'zd-grid' });
    for (let r = 0; r < LV.tries; r++) {
      const row = h('div', { class: 'zd-row', style: { gridTemplateColumns: `repeat(${N},auto)` } });
      for (let i = 0; i < N; i++) row.append(h('div', { class: 'zd-c' }));
      grid.append(row);
    }
    const msg = h('div', { class: 'zd-msg', 'aria-live': 'polite' }, `${N} raidžių žodis · ${LV.tries} spėjimai${LV.hard ? ' · sunkus režimas' : ''}`);
    const kb = h('div', { class: 'zd-kb' });
    ROWS.forEach(r => kb.append(h('div', { class: 'zd-r' }, r.map(k => h('button', { class: 'zd-k' + (k.length > 1 ? ' wide' : ''), 'data-k': k, 'aria-label': k === '⌫' ? 'Trinti' : k, onclick: () => press(k) }, k)))));
    root.append(h('div', { class: 'zd-wrap' }, grid, msg, kb));
    function status() { api.status(`Spėjimas ${Math.min(rows.length + 1, LV.tries)}/${LV.tries} · ${N} raidės${LV.hard ? ' · sunkus režimas' : ''}`); }
    function drawCur() {
      const row = grid.children[rows.length]; if (!row) return;
      [...row.children].forEach((c, i) => { c.textContent = cur[i] || ''; c.classList.toggle('fill', !!cur[i]); });
    }
    function hardOK(g) {
      for (const { g: pg, r } of rows) {
        for (let i = 0; i < N; i++) if (r[i] === 'g' && g[i] !== pg[i]) return `${i + 1}-oje vietoje turi būti ${pg[i]}.`;
        const need = {}; pg.forEach((c, i) => { if (r[i] !== 'x') need[c] = (need[c] || 0) + 1; });
        for (const c in need) if (g.filter(x => x === c).length < need[c]) return `Spėjime turi būti raidė ${c}.`;
      }
      return null;
    }
    function shake(t) { msg.textContent = t; const row = grid.children[rows.length]; row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); }
    function submit() {
      if (cur.length < N) return shake(`Reikia ${N} raidžių.`);
      if (LV.hard) { const e = hardOK(cur); if (e) return shake('Sunkus režimas: ' + e); }
      const r = score(cur), row = grid.children[rows.length];
      [...row.children].forEach((c, i) => c.classList.add(r[i]));
      const pr = { g: 3, y: 2, x: 1 };
      cur.forEach((c, i) => { if (!keyst[c] || pr[r[i]] > pr[keyst[c]]) keyst[c] = r[i]; });
      kb.querySelectorAll('.zd-k').forEach(b => { const s = keyst[b.dataset.k]; b.classList.remove('g', 'y', 'x'); if (s) b.classList.add(s); });
      rows.push({ g: cur, r }); cur = [];
      if (r.every(x => x === 'g')) { done = true; msg.textContent = 'Atspėjai!'; return api.after(500, () => api.win(`Atspėjai žodį ${ANS} per ${rows.length} ${rows.length === 1 ? 'spėjimą' : 'spėjimus'}.`, rows.length)); }
      if (rows.length >= LV.tries) { done = true; msg.textContent = 'Žodis buvo: ' + ANS; return api.after(700, () => api.lose(`Žodis buvo: ${ANS}.`)); }
      msg.textContent = ''; status();
    }
    function press(k) {
      if (done || api.ended) return;
      if (k === 'ENTER') return submit();
      if (k === '⌫') { cur.pop(); return drawCur(); }
      if (cur.length < N && ALPHA.includes(k)) { cur.push(k); drawCur(); }
    }
    api.key(e => {
      if (api.ended) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') { e.preventDefault(); return press('ENTER'); }
      if (e.key === 'Backspace') { e.preventDefault(); return press('⌫'); }
      const k = PHYS[e.key] || (e.key.length === 1 ? e.key.toLocaleUpperCase('lt') : '');
      if (ALPHA.includes(k)) { e.preventDefault(); press(k); }
    });
    status();
  }
});
