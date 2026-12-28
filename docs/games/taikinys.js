/* Skaičių taikinys — iš šešių skaičių sudaryk tikslinį skaičių. */
IQ.register({
  id: 'taikinys',
  name: 'Skaičių taikinys',
  cat: 'skaiciai',
  desc: 'Iš šešių skaičių veiksmais + − × ÷ sudaryk tikslinį skaičių.',
  skill: 'Skaičiavimo planavimas',
  rules: '<p>Turi šešis skaičius ir tikslą (101–999). Spausk skaičių, veiksmą ir kitą skaičių — jie pavirs rezultatu. Kiekvieną skaičių gali naudoti tik kartą, nebūtina naudoti visų. Leidžiami tik teigiami sveiki tarpiniai rezultatai (dalyba tik be liekanos).</p>' +
    '<p>Pataikius tiksliai, užduotis baigiama iškart. Kitaip spausk „Pateikti“ — vertinamas arčiausiai tikslo esantis skaičius ant lentos. Baigiantis laikui pateikiama automatiškai. Žemesniuose lygiuose užtenka priartėti (leistinas nuokrypis rodomas prieš pradedant), aukštesniuose reikia tiksliai. Po to parodomas kompiuterio rastas sprendimas.</p>' +
    '<p>Klaviatūra: 1–6 renkasi skaičių pagal vietą, + − * / — veiksmą, Backspace — atšaukti, Esc — iš pradžių, Enter — pateikti.</p>',
  fmt: v => v === 0 ? 'tiksliai' : '±' + v,
  lowerBetter: true,
  icon: '<circle cx="20" cy="20" r="14"/><circle cx="20" cy="20" r="8"/><circle cx="20" cy="20" r="2.5" fill="currentColor"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('taikinys', `
      .tk-wrap{width:min(420px,94vw);display:flex;flex-direction:column;gap:12px;align-items:center}
      .tk-tg{font-size:clamp(44px,14vw,64px);font-weight:800;letter-spacing:.04em;padding:4px 22px;border-radius:16px;background:var(--brand);color:#fff;line-height:1.2}
      .tk-bar{height:8px;width:100%;background:var(--card2);border-radius:9px;overflow:hidden}
      .tk-bar i{display:block;height:100%;background:var(--accent);border-radius:9px}
      .tk-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:100%;touch-action:manipulation;user-select:none}
      .tk-t{min-height:64px;border-radius:14px;border:2px solid var(--line);background:var(--card);font-size:clamp(24px,7vw,32px);font-weight:800;padding:0}
      .tk-t.sel{border-color:var(--brand);background:var(--brand2)}
      .tk-t.gone{visibility:hidden}
      .tk-t.win{border-color:var(--good);background:color-mix(in srgb,var(--good) 22%,var(--card))}
      .tk-ops{display:flex;gap:10px;justify-content:center;touch-action:manipulation}
      .tk-ops button{width:58px;height:54px;border-radius:14px;border:2px solid var(--line);background:var(--card2);font-size:26px;font-weight:800;padding:0}
      .tk-ops button.sel{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 22%,var(--card))}
      .tk-msg{min-height:1.6em;text-align:center;font-weight:600}
      .tk-sol{color:var(--good);font-weight:700}`);
    const L = api.level, T = api.task;
    const R = (a, b) => a + IQ.rand(b - a + 1);
    // lygių parametrai
    const LV = [
      { big: [2], max: 300, k: T < 3 ? [2] : [3], tol: 10, time: 150 },
      { big: [2], max: 500, k: [3], tol: 5, time: 150 },
      { big: [1], max: 700, k: T < 5 ? [3] : [4], tol: 2, time: 150 },
      { big: [1], max: 999, k: [4], tol: 0, time: 150 },
      { big: [0, 1, 1, 2], max: 999, k: [5], tol: 0, time: 150 },
      { big: [0, 1], max: 999, k: [6], tol: 0, time: 120 }][L];
    const TIME = (LV.time - 3 * T) * 1000;
    // sprendėjas: dinaminis programavimas per poaibius; kiekvienai reikšmei — mažiausias naudojamų skaičių kiekis
    function solve(nums) {
      const M = 1 << nums.length, maps = new Array(M), best = new Map();
      const pc = m => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
      const order = []; for (let m = 1; m < M; m++) order.push(m); order.sort((a, b) => pc(a) - pc(b));
      for (const m of order) {
        const mp = new Map();
        if (pc(m) === 1) { const v = nums[31 - Math.clz32(m)]; mp.set(v, { v, op: null }); }
        else for (let a = (m - 1) & m; a > 0; a = (a - 1) & m) {
          const b = m ^ a; if (a < b) continue;
          for (const [x, ex] of maps[a]) for (const [y, ey] of maps[b]) {
            const [p, q, ep, eq] = x >= y ? [x, y, ex, ey] : [y, x, ey, ex];
            const add = (v, op) => { if (!mp.has(v)) mp.set(v, { v, op, l: ep, r: eq }); };
            add(p + q, '+');
            if (q !== 1) add(p * q, '×');
            if (p !== q) add(p - q, '−');
            if (q !== 1 && p % q === 0) add(p / q, '÷');
          }
        }
        maps[m] = mp;
        const k = pc(m);
        for (const [v, ex] of mp) if (!best.has(v)) best.set(v, { k, ex });
      }
      return best;
    }
    function show(x) {
      if (!x.op) return { s: String(x.v), op: null };
      const a = show(x.l), b = show(x.r), low = o => o === '+' || o === '−';
      let sa = a.s, sb = b.s;
      if ((x.op === '×' || x.op === '÷') && low(a.op)) sa = '(' + sa + ')';
      if ((x.op === '−' && low(b.op)) || (x.op === '×' && low(b.op)) || (x.op === '÷' && b.op)) sb = '(' + sb + ')';
      return { s: sa + ' ' + x.op + ' ' + sb, op: x.op };
    }
    function gen() {
      for (let tries = 0; tries < 50; tries++) {
        const nb = IQ.pick(LV.big);
        const bigs = IQ.shuffle([25, 50, 75, 100]).slice(0, nb);
        const pool = IQ.shuffle([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10]);
        const nums = bigs.concat(pool.slice(0, 6 - nb)).sort((a, b) => b - a);
        const best = solve(nums);
        const cands = [];
        for (let v = 101; v <= LV.max; v++) { const b = best.get(v); if (b && LV.k.includes(b.k)) cands.push(v); }
        if (cands.length < 3) continue;
        const target = IQ.pick(cands), b = best.get(target);
        return { nums, target, k: b.k, sol: show(b.ex).s };
      }
      return null;
    }
    function genAny() { // atsarginis variantas: bet kuris pasiekiamas tikslas
      const nums = [100, 75, 8, 6, 3, 2], best = solve(nums);
      const c = []; for (let v = 101; v <= 999; v++) if (best.has(v)) c.push(v);
      const target = IQ.pick(c); return { nums, target, k: best.get(target).k, sol: show(best.get(target).ex).s };
    }
    root._gen = gen; root._solve = solve; root._show = show;

    const P = gen() || genAny();
    let tiles = P.nums.slice(), sel = -1, op = null, hist = [], t0 = 0, running = false, done = false;
    const tgEl = h('div', { class: 'tk-tg', 'aria-label': 'Tikslas' }, String(P.target));
    const bar = h('div', { class: 'tk-bar' }, h('i', { style: { width: '100%' } }));
    const tileBox = h('div', { class: 'tk-tiles' });
    const opBox = h('div', { class: 'tk-ops' }, ['+', '−', '×', '÷'].map(o => h('button', { 'aria-label': o, onclick: () => setOp(o) }, o)));
    const msg = h('div', { class: 'tk-msg', 'aria-live': 'polite' }, '');
    const undoB = h('button', { class: 'btn alt', onclick: undo }, 'Atšaukti');
    const resetB = h('button', { class: 'btn alt', onclick: reset }, 'Iš pradžių');
    const subB = h('button', { class: 'btn', onclick: submit }, 'Pateikti');
    const game = h('div', { class: 'tk-wrap' }, tgEl, bar, tileBox, opBox, msg, h('div', { class: 'row' }, undoB, resetB, subB));
    const goal = LV.tol ? `pasiek tikslą ne toliau kaip ±${LV.tol}` : 'pasiek tikslą tiksliai';
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', maxWidth: '420px' } },
      h('p', { style: { margin: '0 0 6px' } }, h('b', null, 'Tikslas: '), `${goal} per ${TIME / 1000} s.`),
      h('p', { class: 'note', style: { margin: '0 0 12px' } }, `Skaičiai ir tikslas paaiškės paspaudus „Pradėti“. Sprendimas egzistuoja.`),
      h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 30px' }, onclick: begin }, 'Pradėti'));
    root.append(intro);
    api.status(`Tikslas: ${goal} · ${TIME / 1000} s`);

    function begin() {
      if (running || api.ended) return;
      intro.remove(); root.append(game); running = true; t0 = Date.now();
      msg.textContent = 'Pasirink skaičių.'; draw(); api.every(200, tick);
    }
    const closest = () => tiles.filter(x => x != null).reduce((b, x) => Math.abs(x - P.target) < Math.abs(b - P.target) ? x : b, Infinity);
    function tick() {
      if (!running) return;
      const left = Math.max(0, TIME - (Date.now() - t0));
      bar.firstChild.style.width = (left / TIME * 100) + '%';
      const c = closest();
      api.status(`Liko ${Math.ceil(left / 1000)} s · arčiausiai: ${c} (${c === P.target ? 'tiksliai' : '±' + Math.abs(c - P.target)})`);
      if (left <= 0) submit();
    }
    function draw() {
      tileBox.innerHTML = '';
      tiles.forEach((t, i) => tileBox.append(h('button', { class: 'tk-t' + (t == null ? ' gone' : '') + (i === sel ? ' sel' : '') + (done && t === P.target ? ' win' : ''), onclick: () => tap(i), 'aria-label': t == null ? 'tuščia' : String(t) }, t == null ? '' : String(t))));
      [...opBox.children].forEach(b => b.classList.toggle('sel', b.textContent === op));
      undoB.disabled = !hist.length || done;
      tick();
    }
    function calc(p, q, o) {
      if (o === '+') return p + q;
      if (o === '×') return p * q;
      if (o === '−') return p - q > 0 ? p - q : null;
      return q && p % q === 0 ? p / q : null;
    }
    function tap(i) {
      if (!running || done || tiles[i] == null) return;
      if (sel === -1 || i === sel) { sel = i === sel ? -1 : i; op = null; msg.textContent = sel === -1 ? 'Pasirink skaičių.' : 'Pasirink veiksmą.'; return draw(); }
      if (!op) { sel = i; msg.textContent = 'Pasirink veiksmą.'; return draw(); }
      const r = calc(tiles[sel], tiles[i], op);
      if (r == null) { msg.textContent = op === '−' ? 'Rezultatas turi būti teigiamas.' : 'Dalyba turi būti be liekanos.'; return; }
      hist.push(tiles.slice());
      tiles = tiles.slice(); tiles[i] = r; tiles[sel] = null; sel = i; op = null;
      msg.textContent = 'Pasirink veiksmą arba kitą skaičių.';
      draw();
      if (r === P.target) submit();
    }
    function setOp(o) {
      if (!running || done) return;
      if (sel === -1) { msg.textContent = 'Pirma pasirink skaičių.'; return; }
      op = op === o ? null : o; msg.textContent = op ? 'Pasirink antrą skaičių.' : 'Pasirink veiksmą.'; draw();
    }
    function undo() { if (!running || done || !hist.length) return; tiles = hist.pop(); sel = -1; op = null; msg.textContent = 'Atšaukta.'; draw(); }
    function reset() { if (!running || done) return; tiles = P.nums.slice(); hist = []; sel = -1; op = null; msg.textContent = 'Skaičiai atkurti.'; draw(); }
    function submit() {
      if (!running || done) return;
      done = true; running = false; sel = -1; op = null;
      const c = closest(), d = Math.abs(c - P.target), ok = d <= LV.tol;
      draw();
      msg.innerHTML = '';
      msg.append(d === 0 ? 'Pataikei tiksliai! ' : `Tavo skaičius ${c} (±${d}). `, 'Kompiuterio sprendimas: ', h('span', { class: 'tk-sol' }, P.sol + ' = ' + P.target));
      const text = (d === 0 ? `Pataikei tiksliai į ${P.target}!` : `Arčiausiai: ${c}, nuokrypis ${d} (leistina ${LV.tol}).`) + ' Sprendimas: ' + P.sol + ' = ' + P.target;
      api.after(d === 0 ? 600 : 1200, () => ok ? api.win(text, d) : api.lose(text, d));
    }
    api.key(e => {
      if (api.ended) return;
      if (!running) { if (e.key === 'Enter' && intro.isConnected) { e.preventDefault(); begin(); } return; }
      const k = e.key;
      if (k.length === 1 && '123456'.includes(k)) tap(+k - 1);
      else if (k === '+') setOp('+');
      else if (k === '-') setOp('−');
      else if (k === '*' || k === 'x' || k === 'X') setOp('×');
      else if (k === '/' || k === ':') { e.preventDefault(); setOp('÷'); }
      else if (k === 'Backspace') { e.preventDefault(); undo(); }
      else if (k === 'Escape') reset();
      else if (k === 'Enter') { e.preventDefault(); submit(); }
    });
  }
});
