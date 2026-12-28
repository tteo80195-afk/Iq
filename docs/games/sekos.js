/* Skaičių sekos — IQ testų stiliaus sekų tęsimas. */
IQ.register({
  id: 'sekos',
  name: 'Skaičių sekos',
  cat: 'skaiciai',
  desc: 'Atrask dėsningumą ir pratęsk skaičių seką.',
  skill: 'Indukcinis mąstymas',
  rules: '<p>Kiekvienoje užduotyje — 8 sekos. Rask, kuris skaičius turi būti vietoje „?“. Žemesniuose lygiuose renkiesi iš 4 atsakymų (spausk arba klavišai 1–4), aukščiausiuose (5 lygis, 6 lygis) atsakymą įvedi pats (skaičių klavišai, Enter).</p>' +
    '<p>Po kiekvieno atsakymo parodoma taisyklė. „Toliau“ arba Enter — kita seka. Užduotis įveikta, jei teisingai atsakai bent į 6 iš 8.</p>' +
    '<p>Pasitaikančios taisyklės: pastovus skirtumas ar daugiklis, pakaitomis kintantys veiksmai, kvadratai ir kubai, dvi susipynusios sekos, augantys skirtumai, Fibonačio tipo sumos, pirminiai skaičiai ir kt.</p>',
  fmt: v => v + '/8',
  icon: '<text x="20" y="25" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor" stroke="none">2 4 8 ?</text><path d="M6 31h28"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('sekos', `
      .sk-wrap{width:min(560px,96vw);display:flex;flex-direction:column;gap:14px;align-items:center}
      .sk-seq{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
      .sk-t{min-width:52px;padding:10px 8px;border-radius:12px;background:var(--card);border:1px solid var(--line);font-size:clamp(18px,5vw,26px);font-weight:700;text-align:center}
      .sk-t.q{background:var(--brand2);border-color:var(--brand);color:var(--p2l)}
      .sk-t.ok{background:color-mix(in srgb,var(--good) 20%,var(--card));border-color:var(--good)}
      .sk-t.bad{background:color-mix(in srgb,var(--bad) 18%,var(--card));border-color:var(--bad)}
      .sk-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:min(360px,92vw);touch-action:manipulation}
      .sk-opts button{min-height:56px;font-size:22px;font-weight:700;border:1.5px solid var(--line);background:var(--card);border-radius:12px}
      .sk-opts button.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 20%,var(--card))}
      .sk-opts button.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 18%,var(--card))}
      .sk-in{font-size:28px;font-weight:700;text-align:center;min-height:52px;width:min(240px,80vw);border:2px solid var(--line);border-radius:12px;background:var(--card);padding:6px}
      .sk-pad{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;width:min(360px,94vw);touch-action:manipulation}
      .sk-pad button{min-height:48px;font-size:20px;font-weight:700;border:1px solid var(--line);background:var(--card);border-radius:10px}
      .sk-pad .ok{background:var(--brand);color:#fff;border:0}
      .sk-ex{max-width:520px;text-align:center}
      .sk-ex b.g{color:var(--good)} .sk-ex b.r{color:var(--bad)}`);
    const L = api.level, T = api.task, N = 8, NEED = 6;
    const R = (a, b) => a + IQ.rand(b - a + 1);
    const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173];
    const sgn = c => c < 0 ? '− ' + (-c) : '+ ' + c;
    // kiekvienas tipas grąžina {s: n+1 narių (paskutinis — atsakymas), r: taisyklė}
    function run(n, a, f) { const s = [a]; for (let i = 1; i <= n; i++) s.push(f(s[i - 1], i, s)); return s; }
    const TY = {
      arith: (n, big) => { const d = big ? R(4, 13) : R(2, 5), a = big ? R(5, 40) : R(1, 12); return { s: run(n, a, x => x + d), r: `Kiekvienas narys ${d} didesnis už ankstesnį (+${d}).` }; },
      down: (n, big) => { const d = big ? R(4, 12) : R(2, 5), a = d * (n + 1) + R(big ? 5 : 1, big ? 40 : 12); return { s: run(n, a, x => x - d), r: `Kiekvienas narys ${d} mažesnis už ankstesnį (−${d}).` }; },
      geo: (n, r) => { const a = R(1, r === 2 ? 4 : 2); return { s: run(n, a, x => x * r), r: `Kiekvienas narys ${r} kartus didesnis už ankstesnį (×${r}).` }; },
      half: n => { const r = IQ.pick([2, 2, 3]), a = Math.pow(r, n) * R(1, r === 2 ? 3 : 1); return { s: run(n, a, x => x / r), r: `Kiekvienas narys dalijamas iš ${r} (÷${r}).` }; },
      alt: (n, big) => { const a = big ? R(5, 12) : R(3, 6), b = big ? R(2, a - 2) : R(1, a - 2); return { s: run(n, R(1, 15), (x, i) => i % 2 ? x + a : x - b), r: `Pakaitomis pridedama ${a} ir atimama ${b}.` }; },
      sq: (n, c) => { const k = R(1, 5), cc = c > 0 ? '+' + c : '−' + -c; return { s: run(n, (k * k) + c, (x, i) => (k + i) * (k + i) + c), r: c ? `Kvadratai ${c > 0 ? 'plius' : 'minus'} ${Math.abs(c)}: ${k}²${cc}, ${k + 1}²${cc}, ${k + 2}²${cc}, …` : `Iš eilės einančių skaičių kvadratai: ${k}², ${k + 1}², ${k + 2}², …` }; },
      inter: (n, hard) => {
        const a = R(1, 10), d = R(2, 6), b = R(hard ? 30 : 10, hard ? 60 : 30), e = hard ? -R(2, 5) : R(1, 6);
        const s = []; for (let i = 0; i <= n; i++) s.push(i % 2 ? b + e * ((i - 1) / 2) : a + d * (i / 2));
        return { s, r: `Dvi susipynusios sekos: nelyginėse vietose ${a}, ${a + d}, ${a + 2 * d}… (+${d}), lyginėse ${b}, ${b + e}, ${b + 2 * e}… (${e > 0 ? '+' + e : '−' + -e}).` };
      },
      d2: n => { const d = R(1, 4), k = R(1, 3); return { s: run(n, R(1, 10), (x, i) => x + d + k * (i - 1)), r: `Skirtumai kas kartą padidėja ${k}: +${d}, +${d + k}, +${d + 2 * k}, …` }; },
      fib: (n, big) => { const a = R(1, big ? 6 : 3), b = R(a, big ? 9 : 5); const s = [a, b]; while (s.length <= n) s.push(s[s.length - 1] + s[s.length - 2]); return { s, r: 'Kiekvienas narys lygus dviejų ankstesnių sumai.' }; },
      muladd: (n, hard) => { const m = hard ? IQ.pick([2, 3]) : 2, c = hard ? IQ.pick([-1, 1, 2, -2, 3]) : IQ.pick([1, 2, -1]), a = R(m === 3 ? 1 : 2, m === 3 ? 3 : 5);
        return { s: run(n, a, x => x * m + c), r: `Kiekvienas narys = ankstesnis × ${m} ${sgn(c)}.` }; },
      dgeo: n => { const d = R(1, 3); return { s: run(n, R(1, 10), (x, i) => x + d * Math.pow(2, i - 1)), r: `Skirtumai kas kartą padvigubėja: +${d}, +${2 * d}, +${4 * d}, …` }; },
      altmul: n => { const m = IQ.pick([2, 3]), c = R(1, 5); return { s: run(n, R(1, 4), (x, i) => i % 2 ? x * m : x + c), r: `Pakaitomis dauginama iš ${m} ir pridedama ${c}.` }; },
      cube: n => { const k = R(1, 3); return { s: run(n, k * k * k, (x, i) => Math.pow(k + i, 3)), r: `Iš eilės einančių skaičių kubai: ${k}³, ${k + 1}³, ${k + 2}³, …` }; },
      prime: n => { const k = R(0, 9); return { s: PR.slice(k, k + n + 1), r: 'Iš eilės einantys pirminiai skaičiai (dalijasi tik iš 1 ir savęs).' }; },
      nn1: n => { const k = R(1, 4); return { s: run(n, k * (k + 1), (x, i) => (k + i) * (k + i + 1)), r: `n·(n+1): ${k}·${k + 1}, ${k + 1}·${k + 2}, ${k + 2}·${k + 3}, …` }; },
      trib: n => { const s = [R(1, 2), R(1, 3), R(2, 4)]; while (s.length <= n) s.push(s[s.length - 1] + s[s.length - 2] + s[s.length - 3]); return { s, r: 'Kiekvienas narys lygus trijų ankstesnių sumai.' }; },
      mulinc: n => { const m = R(1, 2); return { s: run(n, R(1, 3), (x, i) => x * (m + i)), r: `Daugiklis kas kartą didėja vienetu: ×${m + 1}, ×${m + 2}, ×${m + 3}, …` }; },
      interg: n => { const a = R(1, 3), b = R(20, 50), e = R(2, 9); const s = []; for (let i = 0; i <= n; i++) s.push(i % 2 ? b - e * ((i - 1) / 2) : a * Math.pow(2, i / 2));
        return { s, r: `Dvi susipynusios sekos: nelyginėse vietose ${a}, ${2 * a}, ${4 * a}… (×2), lyginėse ${b}, ${b - e}, ${b - 2 * e}… (−${e}).` }; },
      cyc3: n => { const a = R(1, 6), b = IQ.pick([2, 3]), c = R(1, 7); return { s: run(n, R(1, 8), (x, i) => [x + a, x * b, x - c][(i - 1) % 3]), r: `Kartojasi trys veiksmai: +${a}, ×${b}, −${c}.` }; },
      dprime: n => { const k = R(0, 3); return { s: run(n, R(1, 20), (x, i) => x + PR[k + i - 1]), r: `Skirtumai — iš eilės einantys pirminiai skaičiai: +${PR[k]}, +${PR[k + 1]}, +${PR[k + 2]}, …` }; },
      d3: n => { const d = R(1, 3), e = R(1, 3), k = R(1, 2); return { s: run(n, R(1, 9), (x, i) => x + d + e * (i - 1) + k * (i - 1) * (i - 2) / 2), r: `Skirtumai: +${d}, +${d + e}, +${d + 2 * e + k}, +${d + 3 * e + 3 * k}… — antrieji skirtumai (${e}, ${e + k}, ${e + 2 * k}…) kas kartą didėja ${k}.` }; },
      dsq: n => { const k = R(1, 3); return { s: run(n, R(1, 10), (x, i) => x + (k + i - 1) * (k + i - 1)), r: `Skirtumai yra kvadratai: +${k * k}, +${(k + 1) ** 2}, +${(k + 2) ** 2}, …` }; },
      pell: n => { const s = [R(1, 2), R(2, 4)]; while (s.length <= n) s.push(2 * s[s.length - 1] + s[s.length - 2]); return { s, r: 'Kiekvienas narys = 2 × ankstesnis + dar ankstesnis.' }; },
      sqalt: n => { const k = R(2, 4); const s = []; for (let i = 0; i <= n; i++) s.push(i % 2 ? (k + (i - 1) / 2) ** 3 : (k + i / 2) ** 2); return { s, r: `Pakaitomis kvadratas ir kubas: ${k}², ${k}³, ${k + 1}², ${k + 1}³, …` }; }
    };
    // lygių tipų rinkiniai: [tipas, parametras, rodomų narių skaičius]
    const POOLS = [
      [['arith', 0, 5], ['down', 0, 5], ['geo', 2, 5], ['alt', 0, 6]],
      [['arith', 1, 5], ['down', 1, 5], ['geo', 3, 5], ['alt', 1, 6], ['sq', 0, 5], ['inter', 0, 7]],
      [['d2', 0, 5], ['fib', 0, 5], ['muladd', 0, 5], ['inter', 1, 7], ['sq', 1, 5], ['half', 0, 5]],
      [['dgeo', 0, 5], ['altmul', 0, 6], ['muladd', 1, 5], ['sq', -1, 5], ['fib', 1, 5], ['d2', 0, 5]],
      [['cube', 0, 5], ['prime', 0, 6], ['nn1', 0, 5], ['trib', 0, 6], ['mulinc', 0, 5], ['interg', 0, 7]],
      [['cyc3', 0, 7], ['dprime', 0, 6], ['d3', 0, 6], ['dsq', 0, 6], ['pell', 0, 5], ['sqalt', 0, 6]]
    ];
    function poly(a) { // pratęsimas skirtumų metodu, jei kuri nors skirtumų eilė pastovi (≥3 vienodi)
      let d = a.slice(), lasts = [];
      while (d.length >= 3) {
        lasts.push(d[d.length - 1]);
        if (d.every(x => x === d[0])) return lasts.reduce((s, v) => s + v, 0);
        d = d.slice(1).map((x, i) => x - d[i]);
      }
      return null;
    }
    function ratio(a) { if (a.some(x => x === 0)) return null; const r = a[1] / a[0]; return a.every((x, i) => !i || x / a[i - 1] === r) ? a[a.length - 1] * r : null; }
    function makeQ(prev) {
      let pool = POOLS[L].slice();
      if (T < 4 && L > 0) pool = pool.concat(POOLS[L - 1].slice(0, 2)); // pradžioje lygio — šiek tiek lengvesnių
      for (let tries = 0; tries < 200; tries++) {
        const [ty, p, n0] = IQ.pick(pool);
        if (ty === prev && tries < 50) continue;
        const n = Math.max(n0, 5) - (T >= 6 && n0 > 5 && ty !== 'd3' && ty !== 'cyc3' ? 1 : 0);
        const g = TY[ty](n, p), s = g.s, shown = s.slice(0, n), ans = s[n];
        if (s.some(x => !Number.isInteger(x) || x < 0) || ans > 5000) continue;
        if (new Set(shown).size < 3) continue;
        const pp = poly(shown), rr = ratio(shown);
        if ((pp !== null && pp !== ans) || (rr !== null && rr !== ans)) continue; // dviprasmiška
        return { ty, shown, ans, rule: g.r, opts: options(shown, ans) };
      }
      return makeQ(null);
    }
    function options(shown, ans) {
      const n = shown.length, last = shown[n - 1], dl = last - shown[n - 2];
      const c = [last + dl, ans + 1, ans - 1, ans + 2, ans - 2, ans + Math.abs(dl), ans - Math.abs(dl), ans + 10, ans - 10, Math.round(ans * 1.5), ans * 2];
      const out = new Set();
      for (const x of c) { if (x !== ans && x >= 0 && out.size < 3 && Math.random() < .8) out.add(x); }
      for (let k = 3; out.size < 3; k++) if (ans + k !== ans) out.add(ans + k);
      return IQ.shuffle([ans, ...out]);
    }
    root._makeQ = makeQ;

    const INPUT = L >= 4;
    let qi = 0, good = 0, q = null, answered = false, inp = '', prevTy = null;
    const head = h('p', { class: 'note', style: { margin: 0 } });
    const seqEl = h('div', { class: 'sk-seq', 'aria-live': 'polite' });
    const area = h('div', { class: 'sk-wrap' });
    const ex = h('div', { class: 'sk-ex' });
    const nextBtn = h('button', { class: 'btn', onclick: next, style: { display: 'none' } }, 'Toliau');
    root.append(h('div', { class: 'sk-wrap' }, head, seqEl, area, ex, nextBtn));
    function status() { api.status(`Seka ${Math.min(qi + 1, N)}/${N} · Teisingai: ${good} · Tikslas: ${NEED}/${N}`); }
    function drawSeq(state) {
      seqEl.innerHTML = '';
      q.shown.forEach(x => seqEl.append(h('span', { class: 'sk-t' }, String(x))));
      seqEl.append(h('span', { class: 'sk-t q ' + (state || '') }, state ? String(q.ans) : '?'));
    }
    function ask() {
      q = makeQ(prevTy); prevTy = q.ty; answered = false; inp = '';
      head.textContent = `Seka ${qi + 1} iš ${N}. Kuris skaičius tinka vietoje „?“`;
      drawSeq(); ex.innerHTML = ''; nextBtn.style.display = 'none'; area.innerHTML = '';
      if (!INPUT) {
        area.append(h('div', { class: 'sk-opts' }, q.opts.map((o, i) => h('button', { 'data-v': o, onclick: () => answer(o), 'aria-label': `${i + 1}: ${o}` }, String(o)))));
      } else {
        const inEl = h('div', { class: 'sk-in' }, ' ');
        const pad = h('div', { class: 'sk-pad' });
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫', 'OK'].forEach(k => pad.append(h('button', { class: k === 'OK' ? 'ok' : '', onclick: () => key(k) }, k)));
        area.append(inEl, pad);
      }
      status();
    }
    function key(k) {
      if (answered) return;
      if (k === '⌫') inp = inp.slice(0, -1);
      else if (k === 'OK') { if (inp) answer(+inp); return; }
      else if (inp.length < 5) inp += k;
      area.querySelector('.sk-in').textContent = inp || ' ';
    }
    function answer(v) {
      if (answered || api.ended) return;
      answered = true;
      const ok = v === q.ans; if (ok) good++;
      drawSeq(ok ? 'ok' : 'bad');
      area.querySelectorAll('.sk-opts button').forEach(b => { b.disabled = true; if (+b.dataset.v === q.ans) b.classList.add('ok'); else if (+b.dataset.v === v) b.classList.add('bad'); });
      ex.innerHTML = '';
      ex.append(h('p', null, ok ? h('b', { class: 'g' }, 'Teisingai! ') : h('b', { class: 'r' }, `Neteisingai (${v}). Atsakymas: ${q.ans}. `), q.rule));
      qi++; status();
      nextBtn.textContent = qi >= N ? 'Baigti' : 'Toliau'; nextBtn.style.display = '';
      nextBtn.focus();
    }
    function next() {
      if (!answered || api.ended) return;
      if (qi >= N) {
        const t = `Teisingai ${good} iš ${N} (reikėjo ${NEED}).`;
        return good >= NEED ? api.win(t, good) : api.lose(t, good);
      }
      ask();
    }
    api.key(e => {
      if (api.ended) return;
      if (answered) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } return; }
      if (!INPUT) { const i = '1234'.indexOf(e.key); if (i >= 0 && q) answer(q.opts[i]); }
      else if (/^[0-9]$/.test(e.key)) key(e.key);
      else if (e.key === 'Backspace') { e.preventDefault(); key('⌫'); }
      else if (e.key === 'Enter') key('OK');
    });
    ask();
  }
});
