/* 21 (Akis) — prieš krupjė, taškai be pinigų; vertinamas bazinės strategijos laikymasis. */
(function(){
'use strict';
const C = IQ.cards;

/* ---------- taisyklės ir bazinė strategija (kelios malkos, krupjė stoja ties minkštais 17, dvigubinti galima po skėlimo) ---------- */
const E = (() => {
  const cv = c => c.r === 14 ? 11 : Math.min(10, c.r);
  function value(cs) {
    let t = 0, a = 0; for (const c of cs) { t += cv(c); if (c.r === 14) a++; }
    while (t > 21 && a) { t -= 10; a--; }
    return { t, soft: a > 0 };
  }
  const isBJ = cs => cs.length === 2 && value(cs).t === 21;
  const hilo = c => c.r <= 6 ? 1 : c.r <= 9 ? 0 : -1;
  // grąžina 'H' imti, 'S' stoti, 'D' dvigubinti, 'P' skelti
  function basic(cs, upc, canD, canP) {
    const u = cv(upc), v = value(cs);
    const inR = (a, b) => u >= a && u <= b;
    if (canP && cs.length === 2 && cv(cs[0]) === cv(cs[1])) {
      const p = cv(cs[0]);
      const sp = p === 11 || p === 8 || (p === 9 && (inR(2, 6) || u === 8 || u === 9)) || (p === 7 && inR(2, 7)) ||
        (p === 6 && inR(2, 6)) || (p === 4 && inR(5, 6)) || ((p === 3 || p === 2) && inR(2, 7));
      if (sp) return 'P';
    }
    const D = ok => ok ? (canD ? 'D' : 'H') : null;
    if (v.soft) {
      const t = v.t;
      if (t >= 19) return 'S';
      if (t === 18) return inR(3, 6) ? (canD ? 'D' : 'S') : (u === 2 || u === 7 || u === 8) ? 'S' : 'H';
      if (t === 17) return D(inR(3, 6)) || 'H';
      if (t >= 15) return D(inR(4, 6)) || 'H';
      return D(inR(5, 6)) || 'H';
    }
    const t = v.t;
    if (t >= 17) return 'S';
    if (t >= 13) return inR(2, 6) ? 'S' : 'H';
    if (t === 12) return inR(4, 6) ? 'S' : 'H';
    if (t === 11) return D(u <= 10) || 'H';
    if (t === 10) return D(u <= 9) || 'H';
    if (t === 9) return D(inR(3, 6)) || 'H';
    return 'H';
  }
  function why(cs, upc) {
    const v = value(cs), u = upc.r === 14 ? 'tūzą' : cv(upc);
    if (cs.length === 2 && cv(cs[0]) === cv(cs[1])) return 'pora ' + C.RANKS[cs[0].r] + '-' + C.RANKS[cs[1].r] + ' prieš ' + u;
    return (v.soft ? 'minkšta ' : 'kieta ') + v.t + ' prieš ' + u;
  }
  function shoe(decks, rnd) { return C.shuffle(C.deck(2, decks), rnd || Math.random); }
  function dealerPlay(cs, draw) { while (value(cs).t < 17) cs.push(draw()); return cs; }
  return { cv, value, isBJ, hilo, basic, why, shoe, dealerPlay };
})();

const ACT = { H: 'Imti', S: 'Stoti', D: 'Dvigubinti', P: 'Skelti' };
/* lygiai: malkų skaičius, dalių skaičius, reikalingas tikslumas, skaičiaus rodymas, lentelė, skaičiaus klausimas pabaigoje (leistina paklaida) */
const LV = [
  { decks: 1, hands: 8, acc: 60, count: 1, table: 1, ask: -1, expl: 1 },
  { decks: 2, hands: 10, acc: 70, count: 1, table: 1, ask: -1, expl: 1 },
  { decks: 4, hands: 10, acc: 80, count: 1, table: 0, ask: -1, expl: 1 },
  { decks: 6, hands: 12, acc: 85, count: 0, table: 0, ask: -1, expl: 1 },
  { decks: 6, hands: 12, acc: 90, count: 0, table: 0, ask: 2, expl: 1 },
  { decks: 8, hands: 15, acc: 95, count: 0, table: 0, ask: 1, expl: 0 }];

IQ.register({
  id: 'akis',
  name: '21 (Akis)',
  cat: 'kortu',
  desc: 'Surink arčiau 21 nei krupjė ir išmok bazinę strategiją — laimi tikslumas, ne sėkmė.',
  skill: 'Tikimybės ir sprendimai',
  rules: `<p>Žaidi prieš krupjė iš malkų kaladės (1–8 malkos pagal lygį). Kortų vertės: 2–10 — pagal skaičių, J, Q, K — po 10, tūzas — 11 arba 1. Tikslas — surinkti daugiau nei krupjė, bet ne daugiau kaip 21. Pradžioje gauni 2 kortas, krupjė — 2 (viena užversta). „Akis“ (tūzas + 10 vertės korta iš pirmų dviejų) laimi 1,5 karto.</p>
  <p><b>Veiksmai:</b> <b>Imti</b> (I) — dar viena korta; <b>Stoti</b> (S) — baigti; <b>Dvigubinti</b> (D) — tik su 2 kortomis: statymas dvigubinamas, gauni lygiai vieną kortą; <b>Skelti</b> (P) — dvi vienodos vertės kortos padalijamos į dvi rankas (skelti galima vieną kartą; po skėlimo dvigubinti galima; suskeltiems tūzams duodama tik po vieną kortą). Krupjė ima kortas, kol surenka 17 ar daugiau (ties minkštais 17 stoja). Jei krupjė atversta korta — tūzas ar dešimtukas, jis iškart patikrina, ar neturi „akies“.</p>
  <p><b>Taškai, ne pinigai:</b> pradedi turėdamas 100 taškų, kiekvienoje dalyje statoma po 10. Tačiau užduotis vertinama ne pagal sėkmę, o pagal tai, kaip dažnai tavo sprendimas sutampa su <b>bazine strategija</b> (matematiškai geriausiu sprendimu, žinant tik savo kortas ir krupjė atverstą kortą). Po kiekvieno sprendimo parodoma, ar jis buvo teisingas.</p>
  <p><b>Lygiai</b> (dalys · reikalingas tikslumas): 1 lygis — 8 · 60 % (1 malka, rodoma strategijos lentelė ir Hi-Lo skaičius); 2 lygis — 10 · 70 % (lentelė, skaičius); 3 lygis — 10 · 80 % (tik skaičius); 4 lygis — 12 · 85 %; 5 lygis — 12 · 90 % ir pabaigoje turi pasakyti Hi-Lo einamąjį skaičių ±2; 6 lygis — 15 · 95 %, skaičius ±1, o po sprendimų rodoma tik ✓ arba ✗.</p>
  <p><b>Hi-Lo skaičiavimas:</b> kiekviena matoma korta 2–6 prideda +1, 7–9 — 0, 10–A atima 1. Sumaišius kaladę skaičius vėl 0.</p>
  <p>Klaviatūra: I — imti, S — stoti, D — dvigubinti, P — skelti, Enter — kita dalis.</p>`,
  unit: '%',
  icon: '<rect x="6" y="8" width="16" height="23" rx="3" transform="rotate(-10 14 20)"/><rect x="17" y="8" width="16" height="23" rx="3" transform="rotate(8 25 20)"/><text x="25" y="25" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor" stroke="none">21</text>',
  _eng: E, _lv: LV,
  start(root, api) {
    const { h } = IQ;
    IQ.css('akis', `
      .ak-wrap{width:100%;max-width:760px;display:flex;flex-direction:column;gap:10px;align-items:center}
      .ak-felt{display:flex;flex-direction:column;gap:12px;align-items:center;padding:12px 8px}
      .ak-row{display:flex;flex-direction:column;align-items:center;gap:4px}
      .ak-row .lb{font-size:14px;font-weight:600}
      .ak-cards{display:flex;justify-content:center;min-height:calc(var(--cw)*1.4)}
      .ak-cards .crd+.crd{margin-left:calc(var(--cw)*-.45)}
      .ak-hands{display:flex;gap:18px;justify-content:center;flex-wrap:wrap}
      .ak-hand{display:flex;flex-direction:column;align-items:center;gap:4px;border-radius:12px;padding:6px}
      .ak-hand.on{outline:3px solid var(--accent2)}
      .ak-tot{font-weight:800;font-size:15px}
      .ak-res{font-size:13px;font-weight:700;color:var(--accent2)}
      .ak-fb{margin:0;font-weight:600;text-align:center;min-height:2.8em;max-width:560px}
      .ak-fb.ok{color:var(--good)}.ak-fb.bad{color:var(--bad)}
      .ak-info{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;font-size:14px}
      .ak-info b{font-size:16px}
      .ak-tbl{border-collapse:collapse;font-size:clamp(10px,3vw,13px);margin:0 auto}
      .ak-tbl td,.ak-tbl th{padding:2px clamp(1px,.6vw,5px);text-align:center;border:1px solid var(--line);font-weight:600}
      .ak-tbl .H{background:color-mix(in srgb,var(--card) 70%,#fff)}
      .ak-tbl .S{background:color-mix(in srgb,var(--bad) 30%,var(--card))}
      .ak-tbl .D{background:color-mix(in srgb,var(--good) 32%,var(--card))}
      .ak-tbl .P{background:color-mix(in srgb,var(--accent2) 40%,var(--card))}
      .ak-tw{max-width:100%;overflow-x:auto}`);
    const cfg = LV[api.level];
    const wrap = h('div', { class: 'ak-wrap' });
    let cw = 54;
    function sizes() { const W = Math.min(root.clientWidth || 360, 760); cw = Math.round(Math.max(44, Math.min(70, W * 0.14))); wrap.style.setProperty('--cw', cw + 'px'); }
    let shoe = E.shoe(cfg.decks), cut = Math.floor(shoe.length * 0.25), rc = 0;
    let pts = 100, handNo = 0, dec = 0, good = 0, phase = 'idle', dealer = [], hands = [], cur = 0, hole = true, fbTxt = '', fbCls = '', split = false;
    const draw = (seen = true) => {
      if (!shoe.length) { shoe = E.shoe(cfg.decks); rc = 0; }
      const c = shoe.pop(); if (seen) rc += E.hilo(c); return c;
    };
    const dRow = h('div', { class: 'ak-row' }), pRow = h('div', { class: 'ak-hands' });
    const felt = h('div', { class: 'felt ak-felt' }, dRow, pRow);
    const fb = h('p', { class: 'ak-fb' });
    const btn = {};
    for (const k of ['H', 'S', 'D', 'P']) btn[k] = h('button', { class: 'btn' + (k === 'S' ? ' acc' : ''), onclick: () => decide(k) }, ACT[k]);
    const bNext = h('button', { class: 'btn', onclick: () => nextHand() }, 'Kita dalis');
    const bTbl = h('button', { class: 'btn alt', onclick: () => { tbl.style.display = tbl.style.display === 'none' ? '' : 'none'; } }, 'Strategijos lentelė');
    const info = h('div', { class: 'ak-info' });
    const tbl = h('div', { class: 'panel ak-tw', style: { display: 'none' } });
    const ask = h('div', { class: 'panel', style: { display: 'none', textAlign: 'center' } });
    wrap.append(info, felt, fb, h('div', { class: 'row' }, btn.H, btn.S, btn.D, btn.P, bNext), ...(cfg.table ? [bTbl] : []), tbl, ask);
    root.append(wrap);
    if (cfg.table) buildTable();

    function buildTable() {
      const ups = [2, 3, 4, 5, 6, 7, 8, 9, 10, 14], mk = r => ({ r, s: 0 });
      const L = { H: 'I', S: 'S', D: 'D', P: 'Sk' };
      const row = (lab, cs) => h('tr', null, h('th', null, lab), ...ups.map(u => { const a = E.basic(cs, mk(u), true, true); const ds = a === 'D' && E.value(cs).soft && E.value(cs).t === 18; return h('td', { class: a }, ds ? 'Ds' : L[a]); }));
      const t = h('table', { class: 'ak-tbl' }, h('tr', null, h('th', null, 'Tu / K'), ...ups.map(u => h('th', null, u === 14 ? 'A' : u))));
      t.append(h('tr', null, h('th', { colspan: 11 }, 'Kietos sumos')));
      for (let s = 8; s <= 17; s++) t.append(row(s <= 8 ? '≤8' : s === 17 ? '17+' : String(s), s <= 8 ? [mk(5), mk(3)] : s <= 11 ? [mk(s - 4 > 9 ? 2 : s - 4), mk(s - (s - 4 > 9 ? 2 : s - 4))] : [mk(10), mk(s - 10)]));
      t.append(h('tr', null, h('th', { colspan: 11 }, 'Minkštos sumos (su tūzu)')));
      for (let k = 2; k <= 9; k++) t.append(row('A+' + k, [mk(14), mk(k)]));
      t.append(h('tr', null, h('th', { colspan: 11 }, 'Poros')));
      for (const k of [14, 10, 9, 8, 7, 6, 5, 4, 3, 2]) t.append(row((k === 14 ? 'A' : k) + '-' + (k === 14 ? 'A' : k), [mk(k), mk(k)]));
      tbl.append(t, h('p', { class: 'note' }, 'Eilutės — tavo kortos, stulpeliai — krupjė atversta korta (K). I — imti, S — stoti, D — dvigubinti (jei negalima — imti), Ds — dvigubinti (jei negalima — stoti), Sk — skelti.'));
    }
    const pct = () => dec ? Math.round(good / dec * 100) : 100;
    function render() {
      sizes();
      dRow.innerHTML = '';
      const dc = h('div', { class: 'ak-cards' });
      dealer.forEach((c, i) => dc.append(C.el(c, { up: !(i === 1 && hole) })));
      const dv = hole ? (dealer.length ? E.cv(dealer[0]) : '') : E.value(dealer).t;
      dRow.append(h('span', { class: 'lb' }, 'Krupjė' + (dealer.length ? ' · ' + (hole ? 'rodo ' + dv : dv) : '')), dc);
      pRow.innerHTML = '';
      hands.forEach((hd, i) => {
        const cs = h('div', { class: 'ak-cards' }); hd.cards.forEach(c => cs.append(C.el(c)));
        const v = E.value(hd.cards);
        pRow.append(h('div', { class: 'ak-hand' + (phase === 'play' && i === cur && hands.length > 1 ? ' on' : '') },
          h('span', { class: 'ak-tot' }, (v.soft && v.t < 21 ? 'minkšta ' : '') + v.t + (hd.bet > 10 ? ' · ×2' : '')), cs, hd.res ? h('span', { class: 'ak-res' }, hd.res) : null));
      });
      fb.textContent = fbTxt; fb.className = 'ak-fb ' + fbCls;
      const av = avail();
      for (const k in btn) { btn[k].disabled = !av[k]; btn[k].style.display = phase === 'play' ? '' : 'none'; }
      bNext.style.display = phase === 'done' && handNo < cfg.hands ? '' : 'none';
      if (phase === 'done' && handNo >= cfg.hands) bNext.style.display = 'none';
      info.innerHTML = '';
      info.append(h('span', null, 'Dalis ', h('b', null, Math.max(1, handNo) + '/' + cfg.hands)), h('span', null, 'Taškai ', h('b', null, String(pts))),
        h('span', null, 'Tikslumas ', h('b', null, dec ? pct() + '%' : '—'), ' (' + good + '/' + dec + ', reikia ' + cfg.acc + '%)'),
        ...(cfg.count ? [h('span', null, 'Hi-Lo ', h('b', null, (rc > 0 ? '+' : '') + rc))] : []));
      wrap.dataset.turn = phase === 'play' ? '1' : phase === 'done' && handNo < cfg.hands ? 'n' : phase === 'ask' ? 'a' : '';
      api.status('Dalis ' + Math.max(1, handNo) + '/' + cfg.hands + ' · ' + pts + ' tšk. · tikslumas ' + (dec ? pct() + '%' : '—'));
    }
    function avail() {
      if (phase !== 'play') return {};
      const hd = hands[cur], two = hd.cards.length === 2;
      return { H: true, S: true, D: two && !hd.aces, P: two && !split && E.cv(hd.cards[0]) === E.cv(hd.cards[1]) };
    }
    function nextHand() {
      if (phase === 'play' || phase === 'ask' || api.ended || handNo >= cfg.hands) return;
      if (shoe.length < cut) { shoe = E.shoe(cfg.decks); rc = 0; api.toast('Kaladė sumaišyta — Hi-Lo skaičius vėl 0'); }
      handNo++; split = false; hole = true; cur = 0;
      const p1 = draw(), d1 = draw(), p2 = draw(), d2 = draw(false);
      dealer = [d1, d2]; hands = [{ cards: [p1, p2], bet: 10 }];
      fbTxt = ''; fbCls = '';
      const pBJ = E.isBJ(hands[0].cards);
      if (E.cv(d1) >= 10 && E.isBJ(dealer)) { reveal(); hands[0].res = pBJ ? 'Lygiosios' : 'Krupjė akis'; if (!pBJ) pts -= 10; fbTxt = 'Krupjė turi akį' + (pBJ ? ', bet ir tu — lygiosios.' : '.') + ' Sprendimų nebuvo.'; return endHand(); }
      if (pBJ) { reveal(); hands[0].res = 'Akis! +15'; pts += 15; fbTxt = 'Akis! Sprendimų nereikia.'; return endHand(); }
      phase = 'play'; render();
    }
    function reveal() { if (hole) { hole = false; rc += E.hilo(dealer[1]); } }
    function decide(k) {
      if (phase !== 'play' || api.ended) return;
      const av = avail(); if (!av[k]) return;
      const hd = hands[cur], rec = E.basic(hd.cards, dealer[0], av.D, av.P);
      dec++; const ok = rec === k; if (ok) good++;
      if (cfg.expl) { fbTxt = ok ? '✓ Teisingai: ' + ACT[k] + ' (' + E.why(hd.cards, dealer[0]) + ').' : '✗ Bazinė strategija: ' + ACT[rec] + ' (' + E.why(hd.cards, dealer[0]) + '), o tu pasirinkai „' + ACT[k] + '“.'; }
      else fbTxt = ok ? '✓' : '✗';
      fbCls = ok ? 'ok' : 'bad';
      if (k === 'H') { hd.cards.push(draw()); if (E.value(hd.cards).t >= 21) return advance(); }
      else if (k === 'S') return advance();
      else if (k === 'D') { hd.bet = 20; hd.cards.push(draw()); return advance(); }
      else if (k === 'P') {
        split = true; const a = hd.cards[0].r === 14;
        hands = [{ cards: [hd.cards[0], draw()], bet: 10, aces: a }, { cards: [hd.cards[1], draw()], bet: 10, aces: a }];
        if (a) { cur = 1; return advance(); }
        if (E.value(hands[0].cards).t === 21) return advance();
      }
      render();
    }
    function advance() {
      if (cur < hands.length - 1) { cur++; if (E.value(hands[cur].cards).t === 21) return advance(); render(); return; }
      reveal();
      if (hands.some(hd => E.value(hd.cards).t <= 21)) E.dealerPlay(dealer, draw);
      const dv = E.value(dealer).t;
      for (const hd of hands) {
        const v = E.value(hd.cards).t;
        if (v > 21) { pts -= hd.bet; hd.res = 'Perdegė −' + hd.bet; }
        else if (dv > 21 || v > dv) { pts += hd.bet; hd.res = 'Laimėjai +' + hd.bet; }
        else if (v < dv) { pts -= hd.bet; hd.res = 'Pralaimėjai −' + hd.bet; }
        else hd.res = 'Lygiosios';
      }
      endHand();
    }
    function endHand() {
      phase = 'done'; render();
      if (handNo >= cfg.hands) api.after(900, finish);
    }
    function finish() {
      if (api.ended) return;
      const ok = pct() >= cfg.acc, txt = 'Tikslumas ' + pct() + '% (' + good + '/' + dec + '), reikėjo ' + cfg.acc + '%. Taškai: ' + pts + '.';
      if (cfg.ask < 0) return ok ? api.win(txt, pct()) : api.lose(txt);
      phase = 'ask'; render();
      let g = 0; const out = h('b', { style: { fontSize: '28px', minWidth: '3em', display: 'inline-block' } }, '0');
      const set = d => { g += d; out.textContent = (g > 0 ? '+' : '') + g; };
      ask.style.display = '';
      ask.append(h('p', null, 'Paskutinis klausimas: koks dabar Hi-Lo einamasis skaičius? (leistina paklaida ±' + cfg.ask + ')'),
        h('div', { class: 'row' }, h('button', { class: 'btn alt', onclick: () => set(-1) }, '−'), out, h('button', { class: 'btn alt', onclick: () => set(1) }, '+'),
          h('button', { class: 'btn', onclick: () => { if (api.ended) return; const cOk = Math.abs(g - rc) <= cfg.ask; phase = 'over'; render();
            const t2 = txt + ' Hi-Lo: atsakei ' + g + ', buvo ' + rc + '.';
            if (ok && cOk) api.win(t2, pct()); else api.lose(t2 + (cOk ? '' : ' Skaičius per daug nutolęs.')); } }, 'Patvirtinti')));
    }
    api.key(e => {
      const k = e.key.toLowerCase();
      if (k === 'enter' || k === ' ') { if (phase === 'done') { e.preventDefault(); nextHand(); } return; }
      const m = { i: 'H', h: 'H', s: 'S', d: 'D', p: 'P', k: 'P' }[k];
      if (m) decide(m);
    });
    const onR = () => { if (root.isConnected) render(); };
    window.addEventListener('resize', onR);
    fbTxt = 'Tikslas: bazinės strategijos tikslumas ≥ ' + cfg.acc + '% per ' + cfg.hands + ' dalių' + (cfg.ask >= 0 ? ' ir Hi-Lo skaičius pabaigoje ±' + cfg.ask : '') + '.';
    phase = 'done'; handNo = 0; render(); bNext.textContent = 'Pradėti';
    bNext.addEventListener('click', () => { bNext.textContent = 'Kita dalis'; });
    return () => window.removeEventListener('resize', onR);
  }
});
})();
