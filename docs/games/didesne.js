/* Didesnė ar mažesnė — viena 52 kortų kaladė, kortos negrąžinamos: skaičiuok, kas liko, ir rinkis tikimybiškai geriausią atsakymą. */
(function(){
'use strict';
const C = IQ.cards;

const E = (() => {
  const counts = (deck, r) => { let hi = 0, lo = 0, eq = 0; for (const c of deck) { if (c.r > r) hi++; else if (c.r < r) lo++; else eq++; } return { hi, lo, eq, n: deck.length }; };
  const best = k => { const m = Math.max(k.hi, k.lo, k.eq); return ['H', 'L', 'E'].filter(g => (g === 'H' ? k.hi : g === 'L' ? k.lo : k.eq) === m); };
  // dalininkas parenka rodomą kortą: q tikimybe — „sunkią“ (aukštesnių ir žemesnių skirtumas dmin..dmax),
  // trap tikimybe — tokią, kur atsakymas pagal pilną kaladę būtų klaidingas (reikia skaičiuoti išėjusias)
  function pickShown(deck, p, rnd) {
    let idx = deck.length - 1;
    if (rnd() < p.q) {
      const c = [], tr = [];
      deck.forEach((card, i) => {
        const rest = deck.filter((_, j) => j !== i), k = counts(rest, card.r), df = Math.abs(k.hi - k.lo);
        if (df >= p.dmin && df <= p.dmax && k.hi + k.lo > 0) { c.push(i); const nv = card.r < 8 ? 1 : card.r > 8 ? -1 : 0; if (nv !== Math.sign(k.hi - k.lo)) tr.push(i); }
      });
      const pool = tr.length && rnd() < p.trap ? tr : c;
      if (pool.length) idx = pool[Math.floor(rnd() * pool.length)];
    }
    return deck.splice(idx, 1)[0];
  }
  return { counts, best, pickShown };
})();

/* lygiai: raundai, sunkių kortų dalis q, skirtumo ribos, spąstų dalis, pagalba (tikimybės / likusių kortų lentelė), reikalingas optimalių sprendimų % */
const LV = [
  { R: 15, q: .5, dmin: 1, dmax: 10, trap: .3, prob: 1, grid: 1, acc: 70 },
  { R: 15, q: .6, dmin: 1, dmax: 8, trap: .4, prob: 1, grid: 1, acc: 75 },
  { R: 20, q: .7, dmin: 1, dmax: 8, trap: .5, prob: 0, grid: 1, acc: 80 },
  { R: 20, q: .8, dmin: 1, dmax: 6, trap: .5, prob: 0, grid: 0, acc: 85 },
  { R: 20, q: .9, dmin: 1, dmax: 6, trap: .5, prob: 0, grid: 0, acc: 90 },
  { R: 22, q: 1, dmin: 1, dmax: 5, trap: .5, prob: 0, grid: 0, acc: 95 }];
function cfgFor(level, task) {
  const b = LV[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  return Object.assign({}, b, { q: Math.min(1, b.q + 0.08 * f) });
}
const GN = { H: 'Didesnė', L: 'Mažesnė', E: 'Lygi' };

IQ.register({
  id: 'didesne',
  name: 'Didesnė ar mažesnė',
  cat: 'kortu',
  desc: 'Spėk, ar kita korta bus didesnė ar mažesnė — skaičiuok, kas liko kaladėje.',
  skill: 'Tikimybės ir kortų skaičiavimas',
  rules: `<p>Naudojama viena 52 kortų kaladė, kortos atgal negrąžinamos. Kiekviename raunde parodoma korta, o tu spėji, ar <b>kita ištraukta</b> korta bus <b>didesnė</b>, <b>mažesnė</b> ar <b>lygi</b> (tokios pat vertės). Kortų eilė: 2 &lt; 3 &lt; … &lt; 10 &lt; J &lt; Q &lt; K &lt; A, rūšis nesvarbi. Abi raundo kortos (rodyta ir ištraukta) iškeliauja iš kaladės.</p>
  <p>Dalininkas dažnai rodo „gudrias“ kortas — tokias, kurioms geriausias atsakymas priklauso nuo to, kokios kortos jau išėjo. Todėl vertinama ne sėkmė, o <b>sprendimo kokybė</b>: ar pasirinkai atsakymą, kurio tikimybė (pagal likusias kortas) didžiausia. Po kiekvieno spėjimo parodoma, kiek kortų buvo didesnių, mažesnių ir lygių.</p>
  <p><b>Lygiai</b> (raundai · reikalinga optimalių sprendimų dalis): 1 lygis — 15 · 70 % (rodomos tikimybės ir likusių kortų lentelė); 2 lygis — 15 · 75 % (tikimybės ir lentelė); 3 lygis — 20 · 80 % (tik lentelė); 4 lygis — 20 · 85 %; 5 lygis — 20 · 90 %; 6 lygis — 22 · 95 % (be jokios pagalbos — viską skaičiuok mintyse). Kuo aukštesnis lygis, tuo daugiau gudrių kortų.</p>
  <p>Valdymas: mygtukai arba klaviatūra — ↑ didesnė, ↓ mažesnė, = lygi, Enter — toliau.</p>`,
  unit: '%',
  icon: '<rect x="7" y="9" width="15" height="22" rx="3"/><path d="M29 8l5 6h-10zM29 32l5-6h-10z" fill="currentColor"/>',
  _eng: E, _cfg: cfgFor,
  start(root, api) {
    const { h } = IQ;
    IQ.css('didesne', `
      .hl-wrap{width:100%;max-width:640px;display:flex;flex-direction:column;gap:10px;align-items:center}
      .hl-felt{display:flex;gap:clamp(14px,6vw,40px);justify-content:center;align-items:center;padding:16px 10px;--cw:clamp(64px,22vw,96px)}
      .hl-felt .lb{font-size:13px;text-align:center;margin-top:4px;opacity:.9}
      .hl-info{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;font-size:14px}
      .hl-info b{font-size:16px}
      .hl-btns .btn{min-width:96px;font-size:17px}
      .hl-ex{margin:0;text-align:center;min-height:3em;max-width:560px;font-weight:500}
      .hl-ex b.ok{color:var(--good)}.hl-ex b.bad{color:var(--bad)}
      .hl-prob{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 8px;align-items:center;width:min(100%,420px);font-size:14px}
      .hl-bar{height:12px;border-radius:6px;background:var(--card2);overflow:hidden}
      .hl-bar i{display:block;height:100%;background:var(--brand)}
      .hl-grid{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:3px;width:min(100%,520px);font-size:12px;text-align:center}
      .hl-grid div{background:var(--card2);border-radius:6px;padding:3px 0;line-height:1.2}
      .hl-grid div b{display:block;font-size:14px}
      .hl-grid div.z{opacity:.35}
      .hl-grid div.cur{outline:2px solid var(--accent2)}`);
    const cfg = cfgFor(api.level, api.task);
    const deck = C.shuffle(C.deck(2));
    let round = 0, opt = 0, right = 0, shown = null, nextC = null, phase = 'guess';
    const wrap = h('div', { class: 'hl-wrap' });
    const info = h('div', { class: 'hl-info' });
    const felt = h('div', { class: 'felt hl-felt' });
    const ex = h('p', { class: 'hl-ex' });
    const bH = h('button', { class: 'btn', onclick: () => guess('H') }, '▲ Didesnė');
    const bE = h('button', { class: 'btn alt', onclick: () => guess('E') }, '= Lygi');
    const bL = h('button', { class: 'btn', onclick: () => guess('L') }, '▼ Mažesnė');
    const bN = h('button', { class: 'btn acc', onclick: () => nextRound() }, 'Toliau');
    const prob = h('div', { class: 'hl-prob' }), grid = h('div', { class: 'hl-grid' });
    wrap.append(info, felt, h('div', { class: 'row hl-btns' }, bH, bE, bL, bN), ex);
    if (cfg.prob) wrap.append(prob);
    if (cfg.grid) wrap.append(grid);
    root.append(wrap);
    const pc = (a, n) => n ? Math.round(a / n * 100) : 0;
    function render() {
      info.innerHTML = '';
      info.append(h('span', null, 'Raundas ', h('b', null, Math.min(round, cfg.R) + '/' + cfg.R)), h('span', null, 'Optimalūs ', h('b', null, opt + '/' + (round - (phase === 'guess' ? 1 : 0)))),
        h('span', null, 'Atspėta ', h('b', null, String(right))), h('span', null, 'Kaladėje ', h('b', null, String(deck.length))), h('span', { class: 'note' }, 'tikslas ≥ ' + cfg.acc + '%'));
      felt.innerHTML = '';
      felt.append(h('div', null, C.el(shown), h('div', { class: 'lb' }, 'Rodoma')), h('div', null, nextC ? C.el(nextC) : C.el(null, { up: false }), h('div', { class: 'lb' }, nextC ? 'Ištraukta' : 'Kita korta')));
      bH.style.display = bE.style.display = bL.style.display = phase === 'guess' ? '' : 'none';
      bN.style.display = phase === 'shown' ? '' : 'none';
      wrap.dataset.turn = phase === 'guess' ? 'g' : phase === 'shown' ? 'n' : '';
      if (cfg.prob) {
        const k = E.counts(deck.concat(nextC ? [nextC] : []), shown.r);
        prob.innerHTML = '';
        for (const [lab, v] of [['Didesnė', k.hi], ['Lygi', k.eq], ['Mažesnė', k.lo]])
          prob.append(h('span', null, lab), h('span', { class: 'hl-bar' }, h('i', { style: { width: pc(v, k.n) + '%' } })), h('span', null, v + '/' + k.n + ' · ' + pc(v, k.n) + '%'));
      }
      if (cfg.grid) {
        grid.innerHTML = '';
        const rest = deck.concat(nextC && phase === 'shown' ? [] : nextC ? [nextC] : []);
        for (let r = 2; r <= 14; r++) { const n = rest.filter(c => c.r === r).length; grid.append(h('div', { class: (n ? '' : 'z') + (r === shown.r ? ' cur' : '') }, C.RANKS[r], h('b', null, String(n)))); }
      }
      api.status('Raundas ' + Math.min(round, cfg.R) + '/' + cfg.R + ' · optimalūs ' + opt);
    }
    function nextRound() {
      if (api.ended) return;
      if (round >= cfg.R) return finish();
      round++; nextC = null; phase = 'guess';
      shown = E.pickShown(deck, cfg, Math.random);
      if (round === 1) ex.textContent = 'Tikslas: bent ' + cfg.acc + '% optimalių sprendimų per ' + cfg.R + ' raundų.';
      render();
    }
    function guess(g) {
      if (phase !== 'guess' || api.ended) return;
      const k = E.counts(deck, shown.r), bs = E.best(k);
      nextC = deck.pop();
      const isOpt = bs.includes(g), hit = g === 'H' ? nextC.r > shown.r : g === 'L' ? nextC.r < shown.r : nextC.r === shown.r;
      if (isOpt) opt++; if (hit) right++;
      phase = 'shown';
      ex.innerHTML = '';
      ex.append(h('b', { class: isOpt ? 'ok' : 'bad' }, isOpt ? '✓ Optimalu. ' : '✗ Neoptimalu. '),
        'Liko ' + k.n + ' kort.: didesnių ' + k.hi + ' (' + pc(k.hi, k.n) + '%), mažesnių ' + k.lo + ' (' + pc(k.lo, k.n) + '%), lygių ' + k.eq + ' (' + pc(k.eq, k.n) + '%). ',
        'Geriausia: ' + bs.map(x => GN[x]).join(' arba ') + '. ', h('br'), 'Ištraukta ' + C.name(nextC) + ' — ' + (hit ? 'atspėjai.' : 'neatspėjai.'));
      render();
      if (round >= cfg.R) { bN.textContent = 'Rezultatas'; }
    }
    function finish() {
      phase = 'over'; render();
      const p = pc(opt, cfg.R), txt = 'Optimalių sprendimų: ' + opt + '/' + cfg.R + ' (' + p + '%), reikėjo ' + cfg.acc + '%. Atspėta: ' + right + '.';
      if (p >= cfg.acc) api.win(txt, p); else api.lose(txt);
    }
    api.key(e => {
      if (e.key === 'ArrowUp') { e.preventDefault(); guess('H'); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); guess('L'); }
      else if (e.key === '=' || e.key === 'e') guess('E');
      else if ((e.key === 'Enter' || e.key === ' ') && phase === 'shown') { e.preventDefault(); nextRound(); }
    });
    nextRound();
  }
});
})();
