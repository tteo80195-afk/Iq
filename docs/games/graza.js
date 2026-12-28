/* Grąža — sumokėk tiksliai arba atiduok grąžą eurų monetomis ir banknotais, naudodamas kuo mažiau vienetų. Mokomieji pinigai, ne tikri. */
(function () {
  const D = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]; // centais
  const eur = c => { const e = Math.floor(c / 100), ct = c % 100; return e + ',' + String(ct).padStart(2, '0') + ' €'; };
  const dn = c => c < 100 ? c + ' ct' : c / 100 + ' €';
  // mažiausias vienetų skaičius su ribotu kiekiu (cnt[i] = Infinity – neribota); grąžina sudėtį arba null
  function best(amount, cnt) {
    const INF = 1e9, dp = new Array(amount + 1).fill(INF), ch = []; dp[0] = 0;
    D.forEach((d, i) => {
      const k = Math.min(cnt[i], Math.floor(amount / d));
      // ribota kuprinė: kiekis skaidomas dvejetainiai (1, 2, 4, …), kiekviena dalis – 0/1 daiktas; ėmimai saugomi atskirai kiekvienai daliai
      for (let m = 1, left = k; left > 0; m *= 2) { const t = Math.min(m, left); left -= t; const w = d * t, take = new Uint8Array(amount + 1);
        for (let a = amount; a >= w; a--) if (dp[a - w] + t < dp[a]) { dp[a] = dp[a - w] + t; take[a] = 1; }
        ch.push({ i, t, w, take }); }
    });
    if (dp[amount] >= INF) return null;
    const use = D.map(() => 0); let a = amount;
    for (let c = ch.length - 1; c >= 0; c--) if (ch[c].take[a]) { use[ch[c].i] += ch[c].t; a -= ch[c].w; }
    return { n: dp[amount], use };
  }
  // „godus“ būdas: visada didžiausias tinkamas turimas vienetas
  function greedy(amount, cnt) {
    const use = D.map(() => 0); let a = amount;
    for (let i = D.length - 1; i >= 0; i--) { const k = Math.min(cnt[i], Math.floor(a / D[i])); use[i] = k; a -= k * D[i]; }
    return a ? null : { n: use.reduce((x, y) => x + y, 0), use };
  }
  // lygių lentelė: sumos ribos (ct), režimai, ar rodoma grąžos suma, kasos ribojimas, spąstų (kai godus būdas neoptimalus) min., optimalių reikia, laikas (s)
  const P = {
    max: [200, 1000, 5000, 10000, 10000, 10000], min: [5, 50, 100, 500, 500, 1000],
    modes: [['pay'], ['pay', 'change'], ['change'], ['change', 'pay'], ['change'], ['change', 'pay']],
    showChange: [1, 1, 0, 0, 0, 0], till: [0, 0, 1, 2, 2, 3], traps: [0, 0, 0, 1, 2, 3],
    optNeed: [3, 4, 4, 4, 4, 5], time: [0, 0, 0, 150, 120, 100], rounds: 5
  };
  function tillFor(L, r) {
    const lv = P.till[L];
    if (!lv) return D.map(() => Infinity);
    // ribota kasa: kai kurių vienetų mažai arba nėra
    return D.map((d, i) => { const x = r(); if (lv >= 2 && x < (lv === 3 ? .3 : .2)) return 0; return lv === 1 ? 3 + Math.floor(r() * 6) : 1 + Math.floor(r() * (lv === 3 ? 3 : 4)); });
  }
  function round(L, r, wantTrap) {
    for (let t = 0; t < 4000; t++) {
      const till = tillFor(L, r), mode = P.modes[L][Math.floor(r() * P.modes[L].length)];
      let amount = P.min[L] + Math.floor(r() * (P.max[L] - P.min[L] + 1)), price = null, paid = null;
      if (mode === 'change') { // pirkėjas moka apvalia suma ar banknotu, grąža = sumokėta − kaina
        price = amount; const up = [100, 200, 500, 1000, 2000, 5000, 10000].filter(n => n > price);
        if (price % 100) up.unshift(Math.ceil(price / 100) * 100);
        paid = up[Math.floor(r() * Math.min(2, up.length))]; amount = paid - price;
        if (!up.length || amount < 1) continue;
      }
      const b = best(amount, till); if (!b) continue;
      const g = greedy(amount, till), trap = !g || g.n > b.n;
      if (wantTrap && !trap) continue;
      return { mode, amount, price, paid, till, min: b.n, opt: b.use, trap };
    }
    return null;
  }
  function gen(L, task, r) {
    const rounds = [];
    for (let i = 0; i < P.rounds; i++) { let x = null; while (!x) x = round(L, r, i < P.traps[L]); rounds.push(x); }
    for (let i = rounds.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rounds[i], rounds[j]] = [rounds[j], rounds[i]]; }
    return { rounds, optNeed: P.optNeed[L], time: P.time[L] ? Math.round(P.time[L] * (1 - .01 * task)) : 0, show: !!P.showChange[L] };
  }
  // piešiniai
  const COIN = { 1: ['#b87333', 'ct'], 2: ['#b87333', 'ct'], 5: ['#b87333', 'ct'], 10: ['#d4a017', 'ct'], 20: ['#d4a017', 'ct'], 50: ['#d4a017', 'ct'] };
  const NOTE = { 500: '#8a8f98', 1000: '#d9534f', 2000: '#3b7dd8', 5000: '#e8862a' };
  function art(d) {
    if (d >= 500) return `<svg viewBox="0 0 64 36" class="gz-n"><rect x="1" y="1" width="62" height="34" rx="4" fill="${NOTE[d]}"/><rect x="5" y="5" width="54" height="26" rx="2" fill="none" stroke="#fff" stroke-opacity=".6"/><text x="32" y="25" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${d / 100}</text></svg>`;
    if (d >= 100) { const [o, i] = d === 100 ? ['#d4a017', '#c0c4cc'] : ['#c0c4cc', '#d4a017'];
      return `<svg viewBox="0 0 40 40" class="gz-c"><circle cx="20" cy="20" r="${d === 200 ? 19 : 17.5}" fill="${o}"/><circle cx="20" cy="20" r="12" fill="${i}"/><text x="20" y="25.5" text-anchor="middle" font-size="14" font-weight="800" fill="#222">${d / 100}€</text></svg>`; }
    const rr = { 1: 12.5, 2: 14, 5: 15.5, 10: 14.5, 20: 16, 50: 18 }[d];
    return `<svg viewBox="0 0 40 40" class="gz-c"><circle cx="20" cy="20" r="${rr}" fill="${COIN[d][0]}"/><circle cx="20" cy="20" r="${rr - 2.5}" fill="none" stroke="#fff" stroke-opacity=".45"/><text x="20" y="${d < 10 ? 25 : 24.5}" text-anchor="middle" font-size="${d < 10 ? 13 : 12}" font-weight="800" fill="#222">${d}</text></svg>`;
  }

  IQ.register({
    id: 'graza', name: 'Grąža', cat: 'skaiciai',
    desc: 'Sumokėk tiksliai arba atiduok grąžą eurais – kuo mažiau monetų ir banknotų.',
    skill: 'Praktinis skaičiavimas',
    rules: '<p><b>Sumokėk</b> nurodytą sumą arba <b>atiduok grąžą</b> pirkėjui, spausdamas monetas ir banknotus kasoje (apačioje). Suma turi būti <b>tiksli</b>, o vienetų – <b>kuo mažiau</b>. Paspaudus vienetą padėkle, jis grąžinamas į kasą. Tada spausk „Atiduoti“.</p>' +
      '<p>Nuo 3 lygio grąžos sumą reikia apskaičiuoti pačiam (kaina ir pirkėjo duoti pinigai). Nuo 3 lygio kasoje ribotas kiekis (skaičius ant vieneto), kai kurių gali nebūti – tada „didžiausias pirmiausia“ ne visada geriausias, bet tiksli suma visada įmanoma. Nuo 4 lygio yra laiko riba.</p>' +
      '<p>Užduotyje 5 pirkėjai: visos sumos turi būti tikslios, o mažiausiu vienetų skaičiumi – bent tiek, kiek nurodo tikslas. Pinigai mokomieji – jokių tikrų pinigų ar statymų.</p><p>Klaviatūra: Backspace – grąžinti paskutinį, Enter – atiduoti.</p>',
    icon: '<circle cx="14" cy="24" r="9"/><circle cx="14" cy="24" r="5"/><rect x="20" y="8" width="17" height="11" rx="2"/><path d="M24 13.5h9"/>',
    unit: 'ms', fmt: v => Math.round(v / 1000) + ' s', lowerBetter: true,
    brain: { r: ['parietal', 'pfc'], a: 'gq', a2: 'plan',
      about: 'Grąžos skaičiavimas jungia mintinę atimtį („kiek trūksta iki 10 €“) ir planavimą – kaip sudaryti sumą iš turimų vienetų. Momeninė skiltis skaičiuoja, o kaktinė planuoja ir tikrina, ypač kai įprastas „imu didžiausią“ būdas nepasiteisina dėl trūkstamų monetų.',
      tip: 'Grąžą skaičiuok „pirmyn“: nuo kainos iki apvalios sumos (3,47 → 3,50 → 4 → 10). Kai trūksta kokios monetos, pagalvok apie porą: 60 ct = 50 + 10 arba 20 + 20 + 20.' },
    gen, best, greedy, D, P,
    start(root, api) {
      const { h } = IQ;
      IQ.css('graza', `
        .gz-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;width:min(100%,460px)}
        .gz-top{display:flex;justify-content:space-between;width:100%;font-size:15px;color:var(--muted)}
        .gz-q{width:100%;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 12px;text-align:center;font-size:17px;min-height:62px;display:flex;flex-direction:column;justify-content:center}
        .gz-q b{font-size:22px}
        .gz-tray{width:100%;min-height:62px;background:color-mix(in srgb,var(--good) 10%,var(--card));border:2px dashed var(--line);border-radius:14px;padding:5px;display:flex;flex-wrap:wrap;gap:3px;align-items:center;align-content:center}
        .gz-tray button{border:0;background:none;padding:0;width:40px;height:40px;display:grid;place-items:center;touch-action:manipulation}
        .gz-tray button.nt{width:58px}
        .gz-sum{display:flex;justify-content:space-between;width:100%;font-size:16px;font-weight:600}
        .gz-till{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:100%}
        .gz-d{position:relative;min-height:52px;border:2px solid var(--line);border-radius:12px;background:var(--card);display:grid;place-items:center;padding:2px;touch-action:manipulation}
        .gz-d:disabled{opacity:.3}
        .gz-d i{position:absolute;right:2px;top:1px;font-style:normal;font-size:12px;font-weight:700;color:var(--muted)}
        .gz-c{width:40px;height:40px}.gz-n{width:60px;height:34px}
        .gz-tray .gz-c{width:36px;height:36px}.gz-tray .gz-n{width:54px;height:30px}
        .gz-row{display:flex;gap:10px;width:100%;align-items:center}.gz-row .btn{min-height:50px;min-width:130px;font-size:18px}
        .gz-msg{flex:1;font-size:15px;min-height:1.3em}.gz-msg.ok{color:var(--good)}.gz-msg.no{color:var(--bad)}`);
      const L = api.level, T = gen(L, api.task, Math.random), RS = T.rounds;
      const cnt = h('span'), tm = h('span'), q = h('div', { class: 'gz-q' }), tray = h('div', { class: 'gz-tray', 'aria-label': 'Padėklas' });
      const sum = h('span'), pcs = h('span'), till = h('div', { class: 'gz-till' }), msg = h('span', { class: 'gz-msg' });
      const okB = h('button', { class: 'btn gz-ok', onclick: () => submit() }, 'Atiduoti');
      root.append(h('div', { class: 'gz-wrap' }, h('div', { class: 'gz-top' }, cnt, tm), q, tray, h('div', { class: 'gz-sum' }, sum, pcs), till, h('div', { class: 'gz-row' }, msg, okB)));
      let i = -1, sel = [], left = [], phase = 'run', exact = 0, opt = 0, post = 1600; const t0 = performance.now();
      const btns = D.map((d, k) => { const b = h('button', { class: 'gz-d', 'data-v': d, 'aria-label': dn(d), html: art(d) + '<i></i>', onclick: () => add(k) }); till.append(b); return b; });
      function next() {
        i++; if (i >= RS.length) return done();
        const R0 = RS[i]; sel = []; left = R0.till.slice(); phase = 'run'; msg.textContent = ''; msg.className = 'gz-msg';
        cnt.textContent = `Pirkėjas ${i + 1}/${RS.length} · optimaliai ${opt}`;
        q.innerHTML = R0.mode === 'pay' ? `<span>Sumokėk tiksliai</span><b>${eur(R0.amount)}</b>`
          : `<span>Kaina <b>${eur(R0.price)}</b>, pirkėjas duoda <b>${eur(R0.paid)}</b></span><span>${T.show ? `Atiduok grąžą: <b>${eur(R0.amount)}</b>` : 'Kiek grąžos? Atiduok ją.'}</span>`;
        render();
      }
      function render() {
        const R0 = RS[i], s = sel.reduce((a, k) => a + D[k], 0);
        tray.innerHTML = ''; sel.forEach((k, j) => tray.append(h('button', { class: D[k] >= 500 ? 'nt' : '', 'aria-label': 'Grąžinti ' + dn(D[k]), html: art(D[k]), onclick: () => rem(j) })));
        sum.textContent = `Padėkle: ${eur(s)}`; pcs.textContent = `Vienetų: ${sel.length}`;
        btns.forEach((b, k) => { const n = left[k]; b.disabled = phase !== 'run' || n <= 0; b.querySelector('i').textContent = n === Infinity ? '' : '×' + n; });
        okB.disabled = phase !== 'run' || !sel.length;
        void R0;
      }
      function add(k) { if (phase !== 'run' || left[k] <= 0) return; left[k]--; sel.push(k); render(); }
      function rem(j) { if (phase !== 'run') return; const k = sel.splice(j, 1)[0]; left[k]++; render(); }
      function submit() {
        if (phase !== 'run' || !sel.length) return;
        phase = 'fb'; const R0 = RS[i], s = sel.reduce((a, k) => a + D[k], 0), ok = s === R0.amount, isOpt = ok && sel.length === R0.min;
        if (ok) exact++; if (isOpt) opt++;
        const optTxt = D.map((d, k) => R0.opt[k] ? (R0.opt[k] > 1 ? R0.opt[k] + '×' : '') + dn(d) : '').filter(Boolean).reverse().join(' + ');
        msg.className = 'gz-msg ' + (isOpt ? 'ok' : 'no');
        msg.textContent = !ok ? `Netiksliai: reikėjo ${eur(R0.amount)}, atiduota ${eur(s)}.` : isOpt ? `Tiksliai ir optimaliai (${R0.min} vnt.)!` : `Tiksliai, bet galima ${R0.min} vnt.: ${optTxt}`;
        render(); api.after(ok && isOpt ? post * .5 : post * 1.6, next);
      }
      function done() {
        if (phase === 'done') return; phase = 'done'; render();
        const ms = Math.round(performance.now() - t0), pass = exact === RS.length && opt >= T.optNeed && (!T.time || ms <= T.time * 1000);
        const txt = `Tikslių sumų ${exact}/${RS.length}, optimalių ${opt} (tikslas: visos tikslios, optimalių ≥ ${T.optNeed}${T.time ? `, per ${T.time} s` : ''}). Laikas ${Math.round(ms / 1000)} s.`;
        pass ? api.win(txt, ms) : api.lose(txt);
      }
      if (T.time) api.every(500, () => { if (phase === 'done') return; const s = Math.max(0, Math.ceil(T.time - (performance.now() - t0) / 1000)); tm.textContent = `Liko ${s} s`; if (s <= 0) { phase = 'fb'; done(); } });
      else tm.textContent = `Tikslas: optimalių ≥ ${T.optNeed}`;
      api.key(e => { if (e.key === 'Backspace' && sel.length) { e.preventDefault(); rem(sel.length - 1); } else if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      api.status(`5 pirkėjai · tikslas: visos sumos tikslios, optimalių ≥ ${T.optNeed}${T.time ? ` · ${T.time} s` : ''}`);
      root._t = { area: '.gz-wrap', phase: () => phase, sol: () => phase === 'run' ? RS[i].opt.flatMap((n, k) => Array(n).fill(D[k])) : null, fast: () => { post = 40; } };
      next();
    }
  });
})();
