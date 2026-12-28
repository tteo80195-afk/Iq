/* Trūkstami ženklai — įrašyk veiksmų ženklus, kad lygybė būtų teisinga. */
IQ.register({
  id: 'zenklai',
  name: 'Trūkstami ženklai',
  cat: 'skaiciai',
  desc: 'Įrašyk trūkstamus + − × ÷, kad lygybė taptų teisinga.',
  skill: 'Veiksmų tvarka',
  rules: '<p>Lygybėje vietoje „?“ trūksta veiksmų ženklų. Parink juos taip, kad lygybė būtų teisinga. Galioja įprasta veiksmų tvarka: pirma skliaustai, tada × ir ÷, tada + ir − (iš kairės į dešinę). Tinka bet kuris teisingas variantas.</p>' +
    '<p>Spausk langelį „?“ (arba jis parenkamas automatiškai) ir ženklo mygtuką. Kai visi ženklai įrašyti, lygybė patikrinama. Klaviatūra: + − * / įrašo ženklą, ← → keičia langelį, Backspace trina.</p>' +
    '<p>Vienoje užduotyje — 6 lygybės ir laiko limitas; reikia išspręsti bent 5. „Praleisti“ parodo sprendimą, bet lygybė neįskaitoma. Aukštesniuose lygiuose daugiau ženklų, didesni skaičiai, skliaustai ir dažniausiai tik vienas teisingas variantas.</p>',
  fmt: v => (v / 1000).toFixed(1) + ' s',
  lowerBetter: true,
  icon: '<rect x="4" y="13" width="9" height="14" rx="2"/><path d="M17 20h6M20 17v6"/><rect x="27" y="13" width="9" height="14" rx="2"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('zenklai', `
      .zn-wrap{width:min(560px,96vw);display:flex;flex-direction:column;gap:14px;align-items:center}
      .zn-eq{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px;font-size:clamp(20px,6vw,36px);font-weight:800;min-height:64px}
      .zn-n{padding:0 2px}
      .zn-s{width:clamp(34px,9.5vw,52px);height:clamp(44px,12vw,56px);border-radius:12px;border:2px dashed var(--line);background:var(--card);font-size:inherit;font-weight:800;padding:0;color:var(--p2l)}
      .zn-s.cur{border:2px solid var(--brand);background:var(--brand2)}
      .zn-s.f{border-style:solid}
      .zn-eq.ok .zn-s{border-color:var(--good);color:var(--good)}
      .zn-eq.bad .zn-s.f{border-color:var(--bad)}
      .zn-ops{display:flex;gap:10px;touch-action:manipulation}
      .zn-ops button{width:64px;height:58px;border-radius:14px;border:2px solid var(--line);background:var(--card2);font-size:30px;font-weight:800;padding:0}
      .zn-msg{min-height:1.6em;font-weight:600;text-align:center}
      .zn-bar{height:8px;width:100%;background:var(--card2);border-radius:9px;overflow:hidden}
      .zn-bar i{display:block;height:100%;background:var(--brand);border-radius:9px}
      .zn-dots{display:flex;gap:6px}
      .zn-dots i{width:14px;height:14px;border-radius:50%;background:var(--card2);border:1.5px solid var(--line)}
      .zn-dots i.ok{background:var(--good);border-color:var(--good)} .zn-dots i.no{background:var(--bad);border-color:var(--bad)}`);
    const L = api.level, T = api.task, N = 6, NEED = 5;
    const R = (a, b) => a + IQ.rand(b - a + 1);
    const OPS = ['+', '−', '×', '÷'];
    // lygių parametrai: ženklų skaičius, skaičių intervalas, generavimo ženklai, skliaustai, max sprendimų, laikas
    const LV = [
      { k: 2, lo: 1, hi: 9, gen: ['+', '−'], br: 0, maxSol: 9, time: 150 },
      { k: 2, lo: 2, hi: 9, gen: OPS, br: 0, maxSol: 9, time: 130, needMul: 1 },
      { k: 3, lo: 2, hi: 9, gen: OPS, br: 0, maxSol: 3, time: 150, needMul: 1 },
      { k: 3, lo: 2, hi: 12, gen: OPS, br: 0, maxSol: 2, time: 150, needMul: 1 },
      { k: 4, lo: 2, hi: 12, gen: OPS, br: 0, maxSol: 1, time: 180, needMul: 1 },
      { k: 4, lo: 2, hi: 12, gen: OPS, br: 1, maxSol: 1, time: 180, needMul: 1 }][L];
    const TIME = (LV.time - 3 * T) * 1000;
    const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
    const F = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; };
    function op2(x, y, o) {
      if (o === '+') return F(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
      if (o === '−') return F(x[0] * y[1] - y[0] * x[1], x[1] * y[1]);
      if (o === '×') return F(x[0] * y[0], x[1] * y[1]);
      return y[0] ? F(x[0] * y[1], x[1] * y[0]) : null;
    }
    // įvertina lygybės kairę pusę: nums, ops, br = [i, j] (skliaustai apie skaičius i..j) arba null
    // grąžina [skaitiklis, vardiklis] ir ar visi tarpiniai rezultatai sveiki
    function evalExpr(nums, ops, br) {
      let allInt = true;
      const chk = r => { if (r && r[1] !== 1) allInt = false; return r; };
      function seq(ns, os) { // be skliaustų: pirma × ÷, tada + − (iš kairės į dešinę)
        const a = [ns[0]], o2 = [];
        for (let k = 0; k < os.length; k++) {
          if (os[k] === '×' || os[k] === '÷') { const r = chk(op2(a[a.length - 1], ns[k + 1], os[k])); if (!r) return null; a[a.length - 1] = r; }
          else { a.push(ns[k + 1]); o2.push(os[k]); }
        }
        let v = a[0];
        for (let k = 0; k < o2.length; k++) v = chk(op2(v, a[k + 1], o2[k]));
        return v;
      }
      let ns = nums.map(x => [x, 1]), os = ops;
      if (br) {
        const [i, j] = br, inner = seq(ns.slice(i, j + 1), ops.slice(i, j));
        if (!inner) return null;
        ns = ns.slice(0, i).concat([inner], ns.slice(j + 1)); os = ops.slice(0, i).concat(ops.slice(j));
      }
      const v = seq(ns, os);
      return v && { v, allInt };
    }
    function allCombos(k) { let r = [[]]; for (let i = 0; i < k; i++) r = r.flatMap(c => OPS.map(o => c.concat(o))); return r; }
    const COMBOS = allCombos(LV.k);
    function solutions(nums, br, target) {
      return COMBOS.filter(ops => { const r = evalExpr(nums, ops, br); return r && r.v[1] === 1 && r.v[0] === target; });
    }
    function gen() {
      let fallback = null;
      for (let tries = 0; tries < 3000; tries++) {
        const nums = Array.from({ length: LV.k + 1 }, () => R(LV.lo, LV.hi));
        const ops = Array.from({ length: LV.k }, () => IQ.pick(LV.gen));
        if (LV.needMul && !ops.some(o => o === '×' || o === '÷')) continue;
        let br = null;
        if (LV.br) { const len = R(2, 3), i = R(0, LV.k + 1 - len); br = [i, i + len - 1]; }
        const r = evalExpr(nums, ops, br);
        if (!r || !r.allInt || r.v[0] < 0 || r.v[0] > (L < 2 ? 99 : 300)) continue;
        if (br) { const inn = evalExpr(nums.slice(br[0], br[1] + 1), ops.slice(br[0], br[1]), null); if (!inn || inn.v[0] <= 0) continue;
          const r2 = evalExpr(nums, ops, null); if (r2 && r2.v[1] === 1 && r2.v[0] === r.v[0]) continue; } // skliaustai turi turėti prasmę
        const sols = solutions(nums, br, r.v[0]);
        const q = { nums, ops, br, target: r.v[0], nsol: sols.length };
        if (sols.length <= LV.maxSol) return q;
        if (!fallback || sols.length < fallback.nsol) fallback = q;
      }
      return fallback;
    }
    root._gen = gen; root._eval = evalExpr; root._solutions = solutions;

    let qi = 0, solved = 0, q = null, cur = 0, fill = [], running = false, t0 = 0, lock = false;
    const results = [];
    const bar = h('div', { class: 'zn-bar' }, h('i', { style: { width: '100%' } }));
    const dots = h('div', { class: 'zn-dots' });
    const eq = h('div', { class: 'zn-eq', 'aria-live': 'polite' });
    const opBox = h('div', { class: 'zn-ops' }, OPS.map(o => h('button', { 'aria-label': o, onclick: () => put(o) }, o)));
    const msg = h('div', { class: 'zn-msg' });
    const skipB = h('button', { class: 'btn alt', onclick: skip }, 'Praleisti');
    const clrB = h('button', { class: 'btn alt', onclick: () => { if (running && !lock) { fill = fill.map(() => null); cur = 0; draw(); } } }, 'Išvalyti');
    const game = h('div', { class: 'zn-wrap' }, bar, dots, eq, opBox, msg, h('div', { class: 'row' }, clrB, skipB));
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', maxWidth: '440px' } },
      h('p', { style: { margin: '0 0 6px' } }, h('b', null, 'Tikslas: '), `išspręsk bent ${NEED} iš ${N} lygybių per ${TIME / 1000} s.`),
      h('p', { class: 'note', style: { margin: '0 0 12px' } }, `Kiekvienoje lygybėje — ${LV.k} trūkstami ženklai${LV.br ? ', yra skliaustai' : ''}.`),
      h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 30px' }, onclick: begin }, 'Pradėti'));
    root.append(intro);
    api.status(`Tikslas: ${NEED}/${N} per ${TIME / 1000} s`);

    function begin() {
      if (running || api.ended) return;
      intro.remove(); root.append(game); running = true; t0 = Date.now(); next(); api.every(200, tick);
    }
    function tick() {
      if (!running) return;
      const left = Math.max(0, TIME - (Date.now() - t0));
      bar.firstChild.style.width = (left / TIME * 100) + '%';
      api.status(`Lygybė ${Math.min(qi + 1, N)}/${N} · Išspręsta: ${solved} · Liko ${Math.ceil(left / 1000)} s`);
      if (left <= 0) finish(true);
    }
    function next() {
      if (qi >= N) return finish(false);
      q = gen(); fill = Array(LV.k).fill(null); cur = 0; lock = false; msg.textContent = 'Įrašyk ženklus.'; draw();
    }
    function draw() {
      eq.innerHTML = ''; eq.className = 'zn-eq';
      q.nums.forEach((n, i) => {
        if (q.br && q.br[0] === i) eq.append(h('span', { class: 'zn-n' }, '('));
        eq.append(h('span', { class: 'zn-n' }, String(n)));
        if (q.br && q.br[1] === i) eq.append(h('span', { class: 'zn-n' }, ')'));
        if (i < LV.k) eq.append(h('button', { class: 'zn-s' + (i === cur ? ' cur' : '') + (fill[i] ? ' f' : ''), onclick: () => { if (!lock) { cur = i; draw(); } }, 'aria-label': `Ženklas ${i + 1}` }, fill[i] || '?'));
      });
      eq.append(h('span', { class: 'zn-n' }, '= ' + q.target));
      dots.innerHTML = ''; for (let i = 0; i < N; i++) dots.append(h('i', { class: results[i] === true ? 'ok' : results[i] === false ? 'no' : '' }));
    }
    const show = ops => { let s = ''; q.nums.forEach((n, i) => { if (q.br && q.br[0] === i) s += '('; s += n; if (q.br && q.br[1] === i) s += ')'; if (i < ops.length) s += ' ' + ops[i] + ' '; }); return s + ' = ' + q.target; };
    function put(o) {
      if (!running || lock) return;
      fill[cur] = o;
      const nx = fill.findIndex((f, i) => !f && i > cur), any = fill.indexOf(null);
      cur = nx >= 0 ? nx : any >= 0 ? any : cur;
      draw();
      if (fill.every(Boolean)) check();
    }
    function check() {
      const r = evalExpr(q.nums, fill, q.br);
      if (r && r.v[1] === 1 && r.v[0] === q.target) {
        solved++; results[qi] = true; lock = true; eq.classList.add('ok'); msg.textContent = 'Teisingai!';
        qi++; api.after(650, next);
      } else {
        eq.classList.add('bad');
        const v = !r ? 'dalyba iš nulio' : r.v[1] === 1 ? String(r.v[0]) : r.v[0] + '/' + r.v[1];
        msg.textContent = `Neteisingai: kairė pusė lygi ${v}. Pakeisk ženklus.`;
      }
    }
    function skip() {
      if (!running || lock) return;
      results[qi] = false; lock = true;
      msg.textContent = 'Sprendimas: ' + show(q.ops);
      fill = q.ops.slice(); draw(); qi++;
      api.after(1800, next);
    }
    function finish(timeout) {
      if (!running) return;
      running = false; lock = true;
      const ms = Math.min(TIME, Date.now() - t0);
      const text = (timeout ? 'Laikas baigėsi. ' : '') + `Išspręsta ${solved} iš ${N} (reikėjo ${NEED}).`;
      if (solved >= NEED) api.win(text + ` Laikas: ${(ms / 1000).toFixed(1)} s.`, ms); else api.lose(text);
    }
    api.key(e => {
      if (api.ended) return;
      if (!running) { if (e.key === 'Enter' && intro.isConnected) { e.preventDefault(); begin(); } return; }
      const k = e.key;
      if (k === '+') put('+');
      else if (k === '-') put('−');
      else if (k === '*' || k === 'x' || k === 'X') put('×');
      else if (k === '/' || k === ':') { e.preventDefault(); put('÷'); }
      else if (k === 'ArrowLeft' && !lock) { cur = Math.max(0, cur - 1); draw(); }
      else if (k === 'ArrowRight' && !lock) { cur = Math.min(LV.k - 1, cur + 1); draw(); }
      else if (k === 'Backspace' && !lock) { e.preventDefault(); if (!fill[cur] && cur > 0) cur--; fill[cur] = null; draw(); }
    });
  }
});
