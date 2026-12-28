/* Mau-Mau — dėk tos pačios rūšies arba vertės kortą; 7, 8, valetas ir tūzas turi ypatingas galias. */
(function(){
'use strict';
const C = IQ.cards;

/* ---------- variklis ---------- */
const E = (() => {
  const special = c => c.r === 7 || c.r === 8 || c.r === 11 || c.r === 14;
  function deal(n, lo, rnd) {
    const d = C.shuffle(C.deck(lo), rnd || Math.random);
    const st = { n, hands: [], draw: d, disc: [], wish: -1, pen: 0, turn: 0, drew: null, over: false, winner: -1, stuck: 0, lack: [], mau: [], log: null };
    for (let p = 0; p < n; p++) { st.hands.push(d.splice(0, 5)); st.lack.push([0, 0, 0, 0]); st.mau.push(false); }
    // pirma atversta korta neturi būti ypatinga
    let i = d.findIndex(c => !special(c)); st.disc.push(d.splice(i, 1)[0]);
    return st;
  }
  const top = st => st.disc[st.disc.length - 1];
  const nxt = (st, p) => (p + 1) % st.n;
  function fits(st, c) {
    const t = top(st);
    if (st.pen > 0) return c.r === 7;
    if (c.r === 11) return t.r !== 11;
    if (st.wish >= 0) return c.s === st.wish;
    return c.s === t.s || c.r === t.r;
  }
  function legal(st) {
    if (st.over) return [];
    const h = st.hands[st.turn], out = [];
    if (st.drew) { if (fits(st, st.drew)) out.push({ t: 'play', c: st.drew }); out.push({ t: 'pass' }); return out; }
    for (const c of h) if (fits(st, c)) out.push({ t: 'play', c });
    out.push({ t: 'draw' });
    return out;
  }
  function refill(st) {
    if (st.draw.length || st.disc.length < 2) return;
    const t = st.disc.pop(); st.draw = C.shuffle(st.disc); st.disc = [t];
  }
  function take(st, p, k) { let got = 0; for (let i = 0; i < k; i++) { refill(st); if (!st.draw.length) break; st.hands[p].push(st.draw.pop()); got++; } if (got) st.mau[p] = false; if (k > 1) st.lack[p] = [0, 0, 0, 0]; return got; }
  // m: {t:'play', c, wish} | {t:'draw'} | {t:'pass'}
  function apply(st, m) {
    const p = st.turn, h = st.hands[p];
    st.log = { p, t: m.t };
    if (m.t === 'play') {
      const i = h.findIndex(x => x.id === m.c.id); if (i < 0) throw new Error('nėra rankoje');
      h.splice(i, 1); st.disc.push(m.c); st.drew = null; st.stuck = 0;
      st.wish = m.c.r === 11 ? (m.wish != null ? m.wish : m.c.s) : -1;
      st.log.c = m.c; st.log.wish = st.wish;
      if (h.length === 1) st.mau[p] = true;
      if (!h.length) { st.over = true; st.winner = p; return st; }
      if (m.c.r === 7) { st.pen += 2; st.turn = nxt(st, p); }
      else if (m.c.r === 8) { st.turn = nxt(st, nxt(st, p)); st.log.skip = nxt(st, p); }
      else if (m.c.r === 14) st.turn = p;
      else st.turn = nxt(st, p);
      return st;
    }
    if (m.t === 'draw') {
      if (st.pen > 0) {
        const k = st.pen; st.pen = 0; const got = take(st, p, k); st.log.n = got;
        st.turn = nxt(st, p); st.stuck = got ? 0 : st.stuck + 1;
      } else {
        const t = top(st); st.lack[p][st.wish >= 0 ? st.wish : t.s] = 1;
        const got = take(st, p, 1); st.log.n = got;
        if (!got) { st.stuck++; st.turn = nxt(st, p); }
        else { st.stuck = 0; st.drew = h[h.length - 1]; if (!fits(st, st.drew)) { st.drew = null; st.turn = nxt(st, p); st.log.auto = true; } }
      }
      if (st.stuck >= st.n * 2) { st.over = true; let b = 0; for (let q = 1; q < st.n; q++) if (st.hands[q].length < st.hands[b].length) b = q; st.winner = b; st.blocked = true; }
      return st;
    }
    st.drew = null; st.turn = nxt(st, p); return st;
  }

  /* ---------- kompiuteris ---------- */
  function bestSuit(h, st, cfg, p) {
    const sc = [0, 0, 0, 0];
    for (const c of h) if (c.r !== 11) sc[c.s] += 1 + (c.r === 14 ? 0.3 : 0);
    if (cfg.track) { const q = nxt(st, p); for (let s = 0; s < 4; s++) if (st.lack[q][s]) sc[s] += 0.6; }
    let b = 0; for (let s = 1; s < 4; s++) if (sc[s] > sc[b]) b = s;
    return b;
  }
  function unseen(st, p) { // kiek kiekvienos rūšies kortų dar gali būti pas kitus ar kaladėje
    const u = [0, 0, 0, 0], lo = st.lo || 7;
    for (let s = 0; s < 4; s++) u[s] = 15 - lo;
    for (const c of st.hands[p]) u[c.s]--;
    for (const c of st.disc) u[c.s]--;
    return u;
  }
  function ai(st, cfg) {
    const ms = legal(st), p = st.turn, h = st.hands[p];
    const plays = ms.filter(m => m.t === 'play');
    if (!plays.length) return ms.find(m => m.t === 'draw') || ms.find(m => m.t === 'pass');
    if (cfg.rand && Math.random() < cfg.rand) { const m = plays[Math.floor(Math.random() * plays.length)]; return Object.assign({}, m, { wish: Math.floor(Math.random() * 4) }); }
    const q = nxt(st, p), qn = st.hands[q].length, u = cfg.count ? unseen(st, p) : null;
    let best = null, bs = -1e9;
    for (const m of plays) {
      const c = m.c, rest = h.filter(x => x.id !== c.id);
      let s = 0;
      if (!rest.length) s += 1000;
      if (c.r === 11) s -= cfg.smart ? 6 : 3;
      if (c.r === 7) s += st.pen > 0 ? 5 : (cfg.smart ? (qn <= 2 ? 4 : -2) : 1);
      if (c.r === 8) s += cfg.smart ? (qn <= 2 ? 4 : 0.5) : 0.5;
      if (c.r === 14) s += rest.some(x => x.s === c.s || x.r === 14 || x.r === 11) ? 2.5 : -3;
      if (cfg.smart) {
        const wishS = c.r === 11 ? bestSuit(rest, st, cfg, p) : c.s;
        s += 0.8 * rest.filter(x => x.s === wishS || (c.r !== 11 && x.r === c.r)).length;
        if (cfg.track && st.lack[q][wishS]) s += 2.5;
        if (u) s -= 0.25 * Math.max(0, u[wishS]);
      }
      if (s > bs) { bs = s; best = m; }
    }
    const wish = best.c.r === 11 ? bestSuit(h.filter(x => x.id !== best.c.id), st, cfg, p) : undefined;
    return Object.assign({}, best, { wish });
  }
  return { special, deal, top, legal, apply, fits, ai };
})();

/* lygiai: kompiuterių skaičius, kaladė, atsitiktinumas, gudrumas, priešininkų stebėjimas, kortų skaičiavimas */
const LV = [
  { n: 2, lo: 7, rand: 1, rand9: 0.7 },
  { n: 2, lo: 7, rand: 0.3, rand9: 0.12 },
  { n: 3, lo: 7, rand: 0.12, rand9: 0.04, smart: 1 },
  { n: 3, lo: 7, rand: 0.03, rand9: 0, smart: 1, track: 1 },
  { n: 4, lo: 6, rand: 0, rand9: 0, smart: 1, track: 1 },
  { n: 4, lo: 6, rand: 0, rand9: 0, smart: 1, track: 1, count: 1 }];
function cfgFor(level, task) {
  const b = LV[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  return Object.assign({}, b, { rand: b.rand + (b.rand9 - b.rand) * f });
}

IQ.register({
  id: 'maumau',
  name: 'Mau-Mau',
  cat: 'kortu',
  desc: 'Dėk tos pačios rūšies ar vertės kortą ir pirmas atsikratyk visų kortų.',
  skill: 'Planavimas ir dėmesys',
  rules: `<p>Kiekvienas gauna po 5 kortas, viena korta atverčiama. Savo ėjimu padėk kortą, kurios <b>rūšis arba vertė</b> sutampa su viršutine korta. Jei negali ar nenori — trauk vieną kortą; jei ji tinka, gali ją iškart padėti, kitaip ėjimas pereina kitam. Laimi tas, kuris <b>pirmas atsikrato visų kortų</b>. Kai lieka viena korta, automatiškai pasakoma „Mau!“, o padėjus paskutinę — „Mau-Mau!“.</p>
  <p><b>Ypatingos kortos:</b></p>
  <ul><li><b>7</b> — kitas žaidėjas traukia 2 kortas ir praleidžia ėjimą, nebent pats padeda septynetuką (bet kurios rūšies): tada bauda didėja (+2, +4, +6…) ir pereina toliau.</li>
  <li><b>8</b> — kitas žaidėjas praleidžia ėjimą.</li>
  <li><b>Valetas (J)</b> — galima dėti ant bet kurios kortos, išskyrus kitą valetą; padėjęs pasirenki rūšį, kurią turės dėti kitas žaidėjas.</li>
  <li><b>Tūzas (A)</b> — eini dar kartą (dėk tinkamą kortą arba trauk).</li></ul>
  <p>Pirmoji atversta korta niekada nebūna ypatinga. Kai kaladė baigiasi, išmestos kortos (išskyrus viršutinę) sumaišomos. Jei kortų traukti nebėra ir niekas negali ėjimo padaryti, laimi turintis mažiausiai kortų.</p>
  <p><b>Lygiai:</b> 1 lygis — 1 kompiuteris, žaidžia atsitiktinai (32 kortos, nuo septynetukų); 2 lygis — 1 kompiuteris, paprasta strategija; 3 lygis — 2 kompiuteriai; 4 lygis — 2 kompiuteriai, kurie įsimena, kokių rūšių tau trūksta; 5 lygis — 3 kompiuteriai (36 kortos, nuo šešetukų); 6 lygis — 3 kompiuteriai, kurie dar ir skaičiuoja išėjusias kortas. Užduotis įveikta, jei kortų atsikratai pirmas.</p>
  <p>Valdymas: spausk tinkamą kortą (paryškintos); „Traukti“ — paimti kortą, „Praleisti“ — baigti ėjimą po traukimo. Klaviatūra: T — traukti, P — praleisti.</p>`,
  unit: 'kort.',
  icon: '<rect x="5" y="10" width="15" height="21" rx="3" transform="rotate(-8 12 20)"/><rect x="20" y="9" width="15" height="21" rx="3" transform="rotate(8 27 20)"/><path d="M11 20h3M27 17v6M24 20h6"/>',
  _eng: E, _cfg: cfgFor,
  start(root, api) {
    const { h } = IQ;
    IQ.css('maumau', `
      .mm-wrap{width:100%;max-width:820px;display:flex;flex-direction:column;gap:10px;align-items:center}
      .mm-opps{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;width:100%}
      .mm-opp{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px 10px;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:96px;--cw:22px;position:relative}
      .mm-opp.turn{outline:3px solid var(--accent2)}
      .mm-opp .nm{font-weight:600;font-size:14px}.mm-opp .rl{font-size:12px;color:var(--muted)}
      .mm-backs{display:flex;min-height:31px}.mm-backs .crd+.crd{margin-left:-14px}
      .mm-mau{position:absolute;top:-10px;right:-6px;background:var(--accent);color:#fff;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:800}
      .mm-felt{display:flex;gap:clamp(16px,6vw,40px);justify-content:center;align-items:center;padding:14px 10px}
      .mm-pile{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;position:relative}
      .mm-badge{font-weight:800;font-size:15px;background:#fdfcf8;color:#1b1f2a;border-radius:10px;padding:2px 10px}
      .mm-badge.red{color:#c8231a}
      .mm-badge.pen{background:var(--accent);color:#fff}
      .mm-msg{margin:0;font-weight:600;text-align:center;min-height:1.6em}
      .mm-hand{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;padding-top:8px}
      .mm-hrow{display:flex;justify-content:center}
      .mm-hand .crd{transition:transform .12s}
      .mm-suits{display:flex;gap:8px;justify-content:center}
      .mm-suits button{font-size:30px;width:60px;height:60px;border-radius:14px;border:2px solid var(--line);background:#fdfcf8;color:#1b1f2a}
      .mm-suits button.red{color:#c8231a}`);
    const cfg = cfgFor(api.level, api.task), N = cfg.n;
    const NAMES = N === 2 ? ['Tu', 'Kompiuteris'] : ['Tu', 'Kompiuteris 1', 'Kompiuteris 2', 'Kompiuteris 3'].slice(0, N);
    const st = E.deal(N, cfg.lo); st.lo = cfg.lo;
    let busy = false, picking = null;
    const wrap = h('div', { class: 'mm-wrap' });
    const opps = h('div', { class: 'mm-opps' });
    const drawP = h('div', { class: 'mm-pile' }), discP = h('div', { class: 'mm-pile' });
    const felt = h('div', { class: 'felt mm-felt' }, drawP, discP);
    const msg = h('p', { class: 'mm-msg' });
    const hand = h('div', { class: 'mm-hand' });
    const bDraw = h('button', { class: 'btn', onclick: () => human({ t: 'draw' }) }, 'Traukti');
    const bPass = h('button', { class: 'btn alt', onclick: () => human({ t: 'pass' }) }, 'Praleisti');
    const suits = h('div', { class: 'mm-suits' });
    const pick = h('div', { class: 'panel', style: { display: 'none', textAlign: 'center' } }, h('p', { style: { margin: '0 0 8px' } }, 'Kokios rūšies kortos nori?'), suits);
    for (const s of [0, 1, 2, 3]) suits.append(h('button', { class: C.isRed({ s }) ? 'red' : '', 'aria-label': C.SUIT_LT[s], onclick: () => chooseSuit(s) }, C.SUITS[s]));
    wrap.append(opps, felt, msg, pick, hand, h('div', { class: 'row' }, bDraw, bPass));
    root.append(wrap);
    let cw = 50;
    function sizes() { const W = Math.min(root.clientWidth || 360, 820); cw = Math.round(Math.max(42, Math.min(66, W * 0.13))); wrap.style.setProperty('--cw', cw + 'px'); return W; }
    const sortH = cs => cs.slice().sort((a, b) => (a.s - b.s) || (a.r - b.r));
    const say = t => { msg.textContent = t; };
    function render() {
      const W = sizes(), my = st.turn === 0 && !busy && !st.over && !picking;
      const legal = my ? E.legal(st) : [];
      opps.innerHTML = '';
      for (let p = 1; p < N; p++) {
        const n = st.hands[p].length, backs = h('div', { class: 'mm-backs' });
        for (let i = 0; i < Math.min(n, 9); i++) backs.append(C.el(null, { up: false }));
        opps.append(h('div', { class: 'mm-opp' + (st.turn === p && !st.over ? ' turn' : '') }, h('span', { class: 'nm' }, NAMES[p]), backs, h('span', { class: 'rl' }, n + ' kort.'),
          ...(st.mau[p] && n === 1 ? [h('span', { class: 'mm-mau' }, 'Mau!')] : [])));
      }
      drawP.innerHTML = '';
      const back = st.draw.length ? C.el(null, { up: false, onclick: () => human({ t: 'draw' }) }) : C.slot('∅');
      drawP.append(back, h('span', null, 'Kaladė: ' + st.draw.length));
      discP.innerHTML = '';
      const t = E.top(st);
      discP.append(C.el(t), st.pen ? h('span', { class: 'mm-badge pen' }, 'Bauda +' + st.pen) : st.wish >= 0 ? h('span', { class: 'mm-badge' + (C.isRed({ s: st.wish }) ? ' red' : '') }, 'Norima: ' + C.SUITS[st.wish]) : h('span', null, 'Išmesta: ' + st.disc.length));
      hand.innerHTML = '';
      const cards = sortH(st.hands[0]), n = cards.length;
      const rows = n > 1 && (W - cw) / (n - 1) < cw * 0.36 ? [cards.slice(0, Math.ceil(n / 2)), cards.slice(Math.ceil(n / 2))] : [cards];
      for (const rc of rows) {
        const row = h('div', { class: 'mm-hrow' });
        const vis = rc.length > 1 ? Math.min(cw * 1.08, (W - 8 - cw) / (rc.length - 1)) : cw;
        rc.forEach((c, i) => {
          const ok = legal.some(m => m.c && m.c.id === c.id);
          let cls = my ? (ok ? '' : 'dim') : '';
          if (st.drew && st.drew.id === c.id && st.turn === 0) cls += ' hint';
          const e = C.el(c, { onclick: () => clickCard(c), cls });
          if (i) e.style.marginLeft = (vis - cw) + 'px';
          row.append(e);
        });
        hand.append(row);
      }
      bDraw.disabled = !(my && legal.some(m => m.t === 'draw'));
      bDraw.textContent = st.pen ? 'Traukti ' + st.pen : 'Traukti';
      bPass.disabled = !(my && legal.some(m => m.t === 'pass'));
      pick.style.display = picking ? '' : 'none';
      wrap.dataset.turn = my ? '1' : picking ? 'j' : '';
      api.status(st.over ? 'Žaidimas baigtas' : (st.turn === 0 ? 'Tavo ėjimas' : NAMES[st.turn] + ' galvoja') + ' · tavo kortų: ' + n);
    }
    function describe(st0p, lg) {
      const who = lg.p === 0 ? 'Tu' : NAMES[lg.p];
      if (lg.t === 'play') {
        let t = (lg.p === 0 ? 'Padėjai ' : who + ' padėjo ') + C.label(lg.c);
        if (lg.c.r === 11) t += ' ir nori ' + C.SUITS[lg.wish];
        if (lg.c.r === 7) t += ' — bauda +' + st.pen;
        if (lg.c.r === 8 && !st.over) t += ' — ' + (lg.skip === 0 ? 'tu praleidi ėjimą' : NAMES[lg.skip] + ' praleidžia');
        if (lg.c.r === 14 && !st.over) t += ' — ' + (lg.p === 0 ? 'eini dar kartą' : 'eina dar kartą');
        if (st.mau[lg.p] && st.hands[lg.p].length === 1) t += '. Mau!';
        return t + '.';
      }
      if (lg.t === 'draw') return (lg.p === 0 ? 'Paėmei ' : who + ' paėmė ') + (lg.n || 0) + ' kort.' + (lg.auto ? ' Netinka — ėjimas pereina.' : '');
      return lg.p === 0 ? 'Praleidai.' : who + ' praleido.';
    }
    function step(m) {
      E.apply(st, m); say(describe(0, st.log));
      next();
    }
    function next() {
      if (api.ended) return;
      render();
      if (st.over) return finish();
      if (st.turn === 0) {
        if (st.drew) say('Ištraukei ' + C.label(st.drew) + ' — ji tinka: padėk ją arba spausk „Praleisti“.');
        else if (st.pen) say(msg.textContent + ' Padėk 7 arba trauk ' + st.pen + ' kort.');
        return;
      }
      busy = true; render();
      api.after(st.drew ? 450 : 650, () => { if (api.ended || !root.isConnected) return; busy = false; step(E.ai(st, cfg)); });
    }
    function clickCard(c) {
      if (busy || picking || st.over || api.ended || st.turn !== 0) return;
      const m = E.legal(st).find(x => x.c && x.c.id === c.id);
      if (!m) { api.toast(st.pen ? 'Galima dėti tik septynetuką arba traukti.' : st.drew ? 'Dabar gali padėti tik ištrauktą kortą.' : c.r === 11 ? 'Valeto ant valeto dėti negalima.' : st.wish >= 0 ? 'Reikia ' + C.SUIT_LT[st.wish] + ' kortos.' : 'Netinka nei rūšis, nei vertė.'); return; }
      if (c.r === 11 && st.hands[0].length > 1) { picking = m; render(); return; }
      step(m);
    }
    function chooseSuit(s) { if (!picking) return; const m = Object.assign({}, picking, { wish: s }); picking = null; step(m); }
    function human(m) {
      if (busy || picking || st.over || api.ended || st.turn !== 0) return;
      const ok = E.legal(st).find(x => x.t === m.t); if (ok) step(ok);
    }
    function finish() {
      render();
      const left = st.hands.reduce((a, x, p) => a + (p ? x.length : 0), 0);
      if (st.winner === 0) api.win((st.blocked ? 'Kortų nebeliko — tavo mažiausiai. ' : 'Mau-Mau! ') + 'Priešininkams liko ' + left + ' kort.', left);
      else api.lose((st.blocked ? 'Žaidimas užstrigo — mažiausiai kortų turi ' : 'Mau-Mau! Pirmas kortų atsikratė ') + NAMES[st.winner] + '. Tau liko ' + st.hands[0].length + ' kort.');
    }
    api.key(e => { const k = e.key.toLowerCase(); if (k === 't') human({ t: 'draw' }); else if (k === 'p') human({ t: 'pass' }); });
    const onR = () => { if (root.isConnected) render(); };
    window.addEventListener('resize', onR);
    say('Atversta ' + C.label(E.top(st)) + '. Pradedi tu.');
    next();
    return () => window.removeEventListener('resize', onR);
  }
});
})();
