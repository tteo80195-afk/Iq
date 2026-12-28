/* Durnius (podkidnoy) — 36 kortos, koziris iš apatinės kortos, prieš 1 arba 2 kompiuterius. */
(function(){
'use strict';
const C = IQ.cards;

/* ---------- taisyklių variklis (be DOM, testuojamas node) ---------- */
const E = (() => {
  const beats = (a, d, tr) => (d.s === a.s && d.r > a.r) || (d.s === tr && a.s !== tr);
  const val = (c, tr) => c.r - 5 + (c.s === tr ? 10 : 0);
  function nextActive(st, p) { let q = p; do { q = (q + 1) % st.n; } while (st.out.includes(q) && q !== p); return q; }
  function deal(n, rnd) {
    const deck = C.shuffle(C.deck(6), rnd || Math.random);
    const st = { n, hands: [], talon: deck, table: [], discard: [], out: [], known: [], taking: false, ti: 0, passes: 0, bout: 0, over: false, durnius: -1 };
    for (let p = 0; p < n; p++) { st.hands.push(deck.splice(0, 6)); st.known.push([]); }
    st.trumpCard = deck[deck.length - 1]; st.trump = st.trumpCard.s;
    let best = null;
    for (let p = 0; p < n; p++) for (const c of st.hands[p]) if (c.s === st.trump && (!best || c.r < best.c.r)) best = { p, c };
    st.first = best; st.att = best ? best.p : 0;
    st.def = nextActive(st, st.att); st.limit = Math.min(6, st.hands[st.def].length);
    return st;
  }
  function attackers(st) {
    const r = [st.att];
    for (let k = 1; k < st.n; k++) { const q = (st.def + k) % st.n; if (q !== st.att && q !== st.def && !st.out.includes(q)) r.push(q); }
    return r;
  }
  const unbeaten = st => st.table.find(x => !x.d);
  function actor(st) {
    if (!st.taking && unbeaten(st)) return { p: st.def, role: 'def' };
    const at = attackers(st); return { p: at[st.ti % at.length], role: 'att' };
  }
  function canThrow(st, p, c) {
    if (!st.table.length) return p === st.att;
    if (st.table.length >= st.limit) return false;
    return st.table.some(x => x.a.r === c.r || (x.d && x.d.r === c.r));
  }
  function legal(st) {
    if (st.over) return [];
    const a = actor(st), hand = st.hands[a.p], out = [];
    if (a.role === 'def') {
      const u = unbeaten(st);
      for (const c of hand) if (beats(u.a, c, st.trump)) out.push({ t: 'beat', c });
      out.push({ t: 'take' });
    } else {
      for (const c of hand) if (canThrow(st, a.p, c)) out.push({ t: 'play', c });
      if (st.table.length) out.push({ t: 'pass' });
    }
    return out;
  }
  function rm(st, p, c) {
    const h = st.hands[p], i = h.findIndex(x => x.id === c.id);
    if (i < 0) throw new Error('korta ne rankoje');
    h.splice(i, 1);
    const k = st.known[p].indexOf(c.id); if (k >= 0) st.known[p].splice(k, 1);
  }
  function apply(st, m) {
    const a = actor(st);
    if (m.t === 'beat') { rm(st, a.p, m.c); unbeaten(st).d = m.c; st.ti = 0; st.passes = 0; }
    else if (m.t === 'take') { st.taking = true; st.ti = 0; st.passes = 0; }
    else if (m.t === 'play') { rm(st, a.p, m.c); st.table.push({ a: m.c, d: null }); st.passes = 0; }
    else if (m.t === 'pass') { st.passes++; st.ti++; if (st.passes >= attackers(st).length) endBout(st); }
    return st;
  }
  function endBout(st) {
    const at = attackers(st), def = st.def, cards = [];
    for (const x of st.table) { cards.push(x.a); if (x.d) cards.push(x.d); }
    st.lastBout = { took: st.taking, def, n: cards.length };
    if (st.taking) { st.hands[def].push(...cards); st.known[def].push(...cards.map(c => c.id)); }
    else st.discard.push(...cards);
    st.table = [];
    for (const p of at.concat(def)) while (st.hands[p].length < 6 && st.talon.length) {
      const c = st.talon.shift(); st.hands[p].push(c);
      if (c === st.trumpCard) st.known[p].push(c.id);
    }
    for (const p of at.concat(def)) if (!st.out.includes(p) && !st.talon.length && !st.hands[p].length) st.out.push(p);
    const active = []; for (let p = 0; p < st.n; p++) if (!st.out.includes(p)) active.push(p);
    st.bout++; st.taking = false; st.ti = 0; st.passes = 0;
    if (active.length <= 1) { st.over = true; st.durnius = active.length ? active[0] : -1; return; }
    st.att = st.lastBout.took || st.out.includes(def) ? nextActive(st, def) : def;
    st.def = nextActive(st, st.att);
    st.limit = Math.min(6, st.hands[st.def].length);
  }
  function clone(st) {
    return Object.assign({}, st, { hands: st.hands.map(h => h.slice()), talon: st.talon.slice(), table: st.table.map(x => ({ a: x.a, d: x.d })),
      discard: st.discard.slice(), out: st.out.slice(), known: st.known.map(k => k.slice()) });
  }

  /* ---------- kompiuterio žaidimas ---------- */
  // kortos, kurias gali turėti q, žvelgiant p akimis (žinomos paimtos + nematytos)
  function possible(st, p, q) {
    const seen = new Set(st.hands[p].map(c => c.id));
    st.discard.forEach(c => seen.add(c.id)); st.table.forEach(x => { seen.add(x.a.id); if (x.d) seen.add(x.d.id); });
    if (st.talon.length) seen.add(st.trumpCard.id);
    for (let o = 0; o < st.n; o++) if (o !== q) st.known[o].forEach(id => seen.add(id));
    const all = []; for (let o = 0; o < st.n; o++) all.push(...st.hands[o]); all.push(...st.talon);
    // q kortos: žinomos q + bet kuri nematyta (kaladėje ar kitų rankose)
    return all.filter(c => !seen.has(c.id) || st.known[q].includes(c.id));
  }
  const rnd01 = () => Math.random();
  function heurMove(st, cfg) {
    const ms = legal(st), a = actor(st), p = a.p, tr = st.trump, hand = st.hands[p], tl = st.talon.length;
    if (ms.length === 1) return ms[0];
    if (rnd01() < (cfg.rand || 0)) {
      if (a.role === 'def') { const bs = ms.filter(m => m.t === 'beat'); return bs.length && rnd01() < 0.9 ? IQ.pick(bs) : ms[ms.length - 1]; }
      return st.table.length && rnd01() < 0.5 ? ms[ms.length - 1] : IQ.pick(ms.filter(m => m.t === 'play')) || ms[ms.length - 1];
    }
    const V = c => val(c, tr);
    if (a.role === 'def') {
      const u = unbeaten(st);
      const bs = ms.filter(m => m.t === 'beat').sort((x, y) => V(x.c) - V(y.c));
      if (!bs.length) return { t: 'take' };
      let b = bs[0];
      if (cfg.mem) { // nemušk tos pačios vertės korta, kurią vėliau galėtų primesti
        const alt = bs.find(m => V(m.c) <= V(b.c) + 2 && !hand.some(c => c !== m.c && c.r === m.c.r) && m.c.s !== tr);
        if (alt) b = alt;
      }
      if (cfg.keep && b.c.s === tr && u.a.s !== tr && tl >= 8) {
        const atk = st.table.length;
        if (atk === 1 && (b.c.r >= 11 || (tl >= 16 && b.c.r >= 9))) return { t: 'take' };
      }
      if (cfg.keep && tl >= 10 && b.c.s === tr && b.c.r >= 13 && st.table.length <= 2) return { t: 'take' };
      return b;
    }
    // puolimas
    const plays = ms.filter(m => m.t === 'play');
    if (!st.table.length) {
      const q = st.def, poss = cfg.mem ? possible(st, p, q) : null;
      let best = null, bs = 1e9;
      for (const m of plays) {
        const c = m.c; let s = V(c);
        if (cfg.pairs) s -= 1.5 * (hand.filter(x => x.r === c.r && x.s !== tr).length - 1);
        if (poss && !tl && !poss.some(x => beats(c, x, tr))) s -= 8;
        if (poss && tl && !poss.some(x => beats(c, x, tr))) s -= 2;
        if (!tl && c.s === tr && hand.some(x => x.s !== tr)) s += 2;
        if (s < bs) { bs = s; best = m; }
      }
      return best;
    }
    // primetimas (trise: prieš taikinį — žmogų — primetama agresyviau)
    const cand = plays.slice().sort((x, y) => V(x.c) - V(y.c));
    if (cfg.target != null && st.def === cfg.target && st.n - st.out.length === 3) {
      const m = cand.find(m => m.c.s !== tr || tl <= 4 || (st.taking && tl <= 8));
      if (m && (m.c.s !== tr || st.hands[st.def].length <= 4 || st.taking)) return m;
    }
    for (const m of cand) {
      const c = m.c;
      if (st.taking) {
        if (c.s === tr && !(tl === 0 && hand.length === 1)) continue;
        if (tl > 0 && c.r > (cfg.keep ? 10 : 12)) continue;
        return m;
      }
      if (c.s === tr) { if (tl === 0 && (hand.length <= 2 || (cfg.mem && hand.length <= 3))) return m; continue; }
      const lim = !cfg.keep ? 11 : tl >= 10 ? 10 : tl > 0 ? 13 : 14;
      if (c.r <= lim) return m;
    }
    return { t: 'pass' };
  }

  // tikslus galo skaičiavimas, kai liko 2 žaidėjai ir kaladė tuščia (visa informacija žinoma)
  function solve(st, me, budget, ms) {
    const mm = st._memo || (st._memo = {}), memo = mm[me] || new Map(); let nodes = 0; const STOP = {}, dl = Date.now() + (ms || 400);
    const key = s => s.hands.map(h => h.map(c => c.id).sort((a, b) => a - b).join(',')).join('|') + '/' + s.table.map(x => x.a.id + ':' + (x.d ? x.d.id : '-')).join(',') + '/' + s.att + s.def + (s.taking ? 1 : 0) + s.ti + s.passes + s.out.join('');
    function v(s) {
      if (s.over) return s.durnius === me ? -1 : s.durnius < 0 ? 0 : 1;
      if (++nodes > budget || ((nodes & 1023) === 0 && Date.now() > dl)) throw STOP;
      const k = key(s); if (memo.has(k)) return memo.get(k);
      const maxi = actor(s).p === me; let best = maxi ? -2 : 2;
      for (const m of legal(s)) {
        const r = v(apply(clone(s), m));
        if (maxi ? r > best : r < best) best = r;
        if (best === (maxi ? 1 : -1)) break;
      }
      memo.set(k, best); return best;
    }
    try {
      let best = null, bv = -2;
      const ms = legal(st), h = heurMove(st, { keep: 1, pairs: 1 });
      ms.sort((x, y) => (y.t === h.t && (y.c || {}).id === (h.c || {}).id) - (x.t === h.t && (x.c || {}).id === (h.c || {}).id));
      for (const m of ms) { const r = v(apply(clone(st), m)); if (r > bv) { bv = r; best = m; } if (bv === 1) break; }
      return { m: best, v: bv };
    } catch (e) { if (e !== STOP) throw e; return null; }
    finally { mm[me] = memo.size < 300000 ? memo : null; }
  }
  function aiMove(st, cfg) {
    if (cfg.search && !st.talon.length && st.n - st.out.length === 2 && st.hands.reduce((a, h) => a + h.length, 0) + st.table.length * 2 <= 20) {
      const r = solve(st, actor(st).p, cfg.search, 350);
      if (r && r.m) return r.m;
    }
    return heurMove(st, cfg);
  }
  /* ---------- tikimybių skydelis: tik p matoma informacija ---------- */
  // kortos, kurių p nematė ir kurios nėra žinomos kieno nors rankoje (kaladėje arba nežinomos priešininkų kortos)
  function unseen(st, p) {
    const seen = new Set(st.hands[p].map(c => c.id));
    st.discard.forEach(c => seen.add(c.id)); st.table.forEach(x => { seen.add(x.a.id); if (x.d) seen.add(x.d.id); });
    if (st.talon.length) seen.add(st.trumpCard.id);
    for (let o = 0; o < st.n; o++) if (o !== p) st.known[o].forEach(id => seen.add(id));
    const all = []; for (let o = 0; o < st.n; o++) all.push(...st.hands[o]); all.push(...st.talon);
    return all.filter(c => !seen.has(c.id));
  }
  const comb = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
  // tikimybė, kad q turi kortą, mušančią c: žinomos q kortos + (rankos dydis − žinomos) atsitiktinių iš nematytų (hipergeometrinis)
  function beatProb(st, p, q, c) {
    const kn = st.hands[q].filter(x => st.known[q].includes(x.id));
    if (kn.some(x => beats(c, x, st.trump))) return 1;
    const U = unseen(st, p), m = st.hands[q].length - kn.length, b = U.filter(x => beats(c, x, st.trump)).length;
    if (m <= 0 || !b) return 0;
    return 1 - comb(U.length - b, m) / comb(U.length, m);
  }
  return { beats, val, deal, attackers, actor, legal, apply, clone, unbeaten, aiMove, heurMove, solve, possible, nextActive, unseen, beatProb };
})();

/* lygiai: IQ 90 — atsitiktiniai teisingi ėjimai; IQ 100 — mažiausios kortos; IQ 110 — saugo kozirius;
   IQ 120 — poros ir primetimas; IQ 135 — du kompiuteriai, atsimena kortas; IQ 150 — du kompiuteriai + tikslus galo skaičiavimas */
const LV = [
  { n: 2, rand: 1, rand9: 0.75 },
  { n: 2, rand: 0.35, rand9: 0.15 },
  { n: 2, rand: 0.12, rand9: 0.03, keep: 1 },
  { n: 2, rand: 0.03, rand9: 0, keep: 1, pairs: 1, mem: 1 },
  { n: 3, rand: 0, rand9: 0, keep: 1, pairs: 1, mem: 1, target: 0, search: 4000, search9: 10000 },
  { n: 3, rand: 0, rand9: 0, keep: 1, pairs: 1, mem: 1, target: 0, search: 30000, search9: 50000 }];
function cfgFor(level, task) {
  const b = LV[Math.max(0, Math.min(5, level | 0))], f = Math.max(0, Math.min(9, task | 0)) / 9;
  const c = Object.assign({}, b, { rand: b.rand + (b.rand9 - b.rand) * f });
  if (b.search) c.search = Math.round(b.search + (b.search9 - b.search) * f);
  return c;
}

IQ.register({
  id: 'durnius',
  name: 'Durnius',
  cat: 'kortu',
  desc: 'Klasikinis durnius su koziriais: atsikratyk visų kortų ir nelik paskutinis.',
  skill: 'Planavimas ir kortų įsiminimas',
  rules: `<p>Žaidžiama 36 kortomis (nuo šešetukų iki tūzų). Kiekvienam išdalijama po 6 kortas, apatinė kaladės korta atverčiama — jos rūšis yra <b>koziris</b> (ši korta traukiama paskutinė). Pirmas puola tas, kuris turi mažiausią kozirį.</p>
  <p><b>Puolimas.</b> Puolantysis padeda bet kurią kortą. Gynėjas ją <b>muša</b> aukštesne tos pačios rūšies korta arba bet kuriuo koziriu (kozirį — tik aukštesniu koziriu). Kai visos kortos sumuštos, puolantieji gali <b>primesti</b> kortų tokių verčių, kokios jau yra ant stalo. Kortos dedamos po vieną. Per vieną puolimą iš viso galima padėti ne daugiau kaip 6 kortas ir ne daugiau, nei gynėjas turėjo kortų puolimo pradžioje.</p>
  <p>Jei gynėjas negali ar nenori mušti, jis spaudžia <b>„Imu“</b>: puolantieji dar gali primesti tinkamų kortų, o tada gynėjas pasiima visas stalo kortas ir praleidžia savo puolimą. Jei viskas sumušta ir puolantysis nebenori primesti, jis spaudžia <b>„Mušta“</b> — kortos išeina iš žaidimo, o gynėjas tampa puolančiuoju.</p>
  <p>Po kiekvieno puolimo visi iš kaladės pasiima kortų iki 6: pirmiausia puolantysis, paskutinis — gynėjas. Kai kaladė baigiasi, kortų neturintys žaidėjai išeina iš žaidimo. Paskutinis likęs su kortomis — <b>durnius</b>. Jei paskutiniai kortų atsikrato abu kartu — lygiosios (tai irgi užskaitoma).</p>
  <p><b>Lygiai:</b> IQ 90 — kompiuteris žaidžia atsitiktinai; IQ 100 — meta mažiausias kortas; IQ 110 — taupo kozirius; IQ 120 — puola poromis, gudriai primeta ir atsimena išėjusias bei paimtas kortas; IQ 135 — du kompiuteriai (trise primesti gali abu puolantieji, pirmenybė — pagrindiniam), kurie tau primeta negailestingai ir perskaičiuoja paprastą pabaigą; IQ 150 — dar ir giliai perskaičiuoja žaidimo pabaigą. Užduotis įveikta, jei <b>tu nesi durnius</b>.</p>
  <p><b>Tikimybių skydelis</b> (įjungiamas mygtuku, nustatymas įsimenamas) rodo tik tai, ką galėtum žinoti pats: kurių kortų dar nematei (pagal rūšis), kiek nematytų kozirių liko, kokias kortas priešininkas paėmė, ir kiekvienai tavo tinkamai kortai – tikimybę, kad gynėjas turi kuo ją sumušti (tiksliai: jo nežinomos kortos laikomos atsitiktinėmis iš nematytų). Patarimas remiasi kompiuterio strategija (o kai kaladė tuščia ir liko du žaidėjai – tiksliu pabaigos perskaičiavimu); IQ 135 ir IQ 150 lygiuose patarimas žaidimo metu nerodomas. Po partijos – <b>klaidų apžvalga</b>: brangūs nukrypimai nuo patarimo (pvz., ėmei, nors galėjai sumušti, arba išeikvojai aukštą kozirį).</p>
  <p>Valdymas: spausk kortą rankoje (tinkamos paryškintos). Klaviatūra: <b>I</b> — „Imu“, <b>M</b> arba tarpas — „Mušta“, <b>P</b> — skydelis.</p>`,
  icon: '<rect x="5" y="9" width="17" height="24" rx="3" transform="rotate(-12 13 21)"/><rect x="18" y="7" width="17" height="24" rx="3" transform="rotate(10 26 19)" fill="currentColor" fill-opacity=".18"/><path d="M26 15l3 4-3 4-3-4z" fill="currentColor"/>',
  _eng: E, _cfg: cfgFor,
  start(root, api) {
    const { h } = IQ;
    IQ.css('durnius', `
      .dur-wrap{width:100%;max-width:820px;display:flex;flex-direction:column;gap:10px;align-items:center}
      .dur-opps{display:flex;gap:10px;justify-content:center;width:100%;flex-wrap:wrap}
      .dur-opp{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px 10px;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:130px;--cw:24px}
      .dur-opp.turn{outline:3px solid var(--accent2)}
      .dur-opp .nm{font-weight:600;font-size:14px}
      .dur-opp .rl{font-size:12px;color:var(--muted)}
      .dur-backs{display:flex;min-height:34px}
      .dur-backs .crd+.crd{margin-left:-15px}
      .dur-felt{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:center;min-height:calc(var(--cw)*1.9)}
      .dur-deck{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;min-width:calc(var(--cw)*1.5)}
      .dur-stack{position:relative;width:calc(var(--cw)*1.85);height:calc(var(--cw)*1.4)}
      .dur-stack .tr{position:absolute;left:calc(var(--cw)*.75);top:0;transform:rotate(90deg)}
      .dur-stack .bk{position:absolute;left:0;top:0}
      .dur-cnt{position:absolute;left:0;top:0;width:var(--cw);height:calc(var(--cw)*1.4);display:grid;place-items:center;font-weight:800;color:#fff;font-size:calc(var(--cw)*.32);text-shadow:0 1px 2px #000;pointer-events:none}
      .dur-tsuit{font-size:calc(var(--cw)*.7);line-height:1;background:#fdfcf8;border-radius:10px;padding:2px 8px}
      .dur-tsuit.red{color:#c8231a}.dur-tsuit.blk{color:#1b1f2a}
      .dur-table{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-content:center;min-height:calc(var(--cw)*1.75)}
      .dur-pair{position:relative;width:calc(var(--cw)*1.32);height:calc(var(--cw)*1.75)}
      .dur-pair .crd{position:absolute;left:0;top:0}
      .dur-pair .crd.d{left:calc(var(--cw)*.32);top:calc(var(--cw)*.35)}
      .dur-msg{margin:0;font-weight:600;text-align:center;min-height:1.6em}
      .dur-hand{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;padding-top:8px}
      .dur-hrow{display:flex;justify-content:center}
      .dur-hand .crd{transition:transform .12s}
      .dur-mine{font-size:13px;color:var(--muted)}
      .dur-tg{display:flex;justify-content:center}
      .dur-pan{width:100%;font-size:14px;display:flex;flex-direction:column;gap:6px;padding:12px}
      .dur-pan p{margin:0}
      .dur-suits{display:grid;grid-template-columns:auto 1fr;gap:3px 8px;align-items:baseline}
      .dur-suits .sy{font-size:20px;line-height:1;text-align:center}
      .dur-suits .tr{font-weight:800}
      .dur-red{color:#c8231a;color:light-dark(#c8231a,#ff7b6e)}
      .dur-probs{display:flex;flex-wrap:wrap;gap:4px 12px}
      .dur-probs span{white-space:nowrap}
      .dur-probs .rec{font-weight:800;text-decoration:underline}
      .dur-rec{border-left:4px solid var(--brand);padding-left:8px}
      .dur-rev{width:100%;font-size:14px}
      .dur-rev h3{margin:0 0 6px;font-size:16px}.dur-rev ul{margin:4px 0 0;padding-left:18px}.dur-rev li{margin:3px 0}`);
    const cfg = cfgFor(api.level, api.task);
    const N = cfg.n, NAMES = N === 2 ? ['Tu', 'Kompiuteris'] : ['Tu', 'Kompiuteris 1', 'Kompiuteris 2'];
    const nm = p => NAMES[p], nmK = p => p === 0 ? 'Tavo' : NAMES[p] + ' —';
    let st = E.deal(N), busy = false, lastD = '';
    const wrap = h('div', { class: 'dur-wrap' });
    const opps = h('div', { class: 'dur-opps' });
    const deckEl = h('div', { class: 'dur-deck' }), table = h('div', { class: 'dur-table' });
    const felt = h('div', { class: 'felt dur-felt' }, deckEl, table);
    const msg = h('p', { class: 'dur-msg' });
    const hand = h('div', { class: 'dur-hand' });
    const bTake = h('button', { class: 'btn acc', onclick: () => humanBtn('take') }, 'Imu');
    const bPass = h('button', { class: 'btn', onclick: () => humanBtn('pass') }, 'Mušta');
    const mine = h('span', { class: 'dur-mine' });
    const PKEY = 'iq-durnius-skydelis';
    let panelOn = true; try { panelOn = localStorage.getItem(PKEY) !== '0'; } catch (e) { }
    const bPan = h('button', { class: 'btn alt', onclick: () => { panelOn = !panelOn; try { localStorage.setItem(PKEY, panelOn ? '1' : '0'); } catch (e) { } render(); } });
    const pan = h('div', { class: 'panel dur-pan', 'aria-live': 'polite' }), rev = h('div', { class: 'panel dur-rev', style: { display: 'none' } });
    wrap.append(opps, felt, msg, hand, h('div', { class: 'row' }, bTake, bPass, mine), h('div', { class: 'dur-tg' }, bPan), pan, rev);
    root.append(wrap);
    let cw = 50;
    function sizes() { const W = Math.min(root.clientWidth || 360, 820); cw = Math.round(Math.max(40, Math.min(64, W * 0.12))); wrap.style.setProperty('--cw', cw + 'px'); return W; }

    const isTr = c => c.s === st.trump;
    function sortHand(cs) { return cs.slice().sort((a, b) => (isTr(a) - isTr(b)) || (a.s - b.s) || (a.r - b.r)); }
    function cardName(c) { return C.label(c); }
    function say(t) { msg.textContent = t; }

    function render() {
      const W = sizes();
      const a = st.over ? null : E.actor(st);
      const legal = a && a.p === 0 && !busy ? E.legal(st) : [];
      const R = panelOn && legal.length ? recommend() : null;
      // priešininkai
      opps.innerHTML = '';
      for (let p = 1; p < N; p++) {
        const n = st.hands[p].length, backs = h('div', { class: 'dur-backs' });
        for (let i = 0; i < Math.min(n, 10); i++) backs.append(C.el(null, { up: false }));
        const role = st.out.includes(p) ? 'baigė ✓' : p === st.att ? 'puola' : p === st.def ? 'ginasi' : 'primeta';
        opps.append(h('div', { class: 'dur-opp' + (a && a.p === p ? ' turn' : '') }, h('span', { class: 'nm' }, nm(p)), backs, h('span', { class: 'rl' }, n + ' kort. · ' + role)));
      }
      // kaladė
      deckEl.innerHTML = '';
      const stack = h('div', { class: 'dur-stack' });
      if (st.talon.length) {
        stack.append(C.el(st.trumpCard, { cls: 'tr' }));
        if (st.talon.length > 1) { stack.append(C.el(null, { up: false, cls: 'bk' })); stack.append(h('span', { class: 'dur-cnt' }, String(st.talon.length))); }
        deckEl.append(stack, h('span', null, 'Kaladėje: ' + st.talon.length));
      } else deckEl.append(h('span', { class: 'dur-tsuit ' + (C.isRed({ s: st.trump }) ? 'red' : 'blk') }, C.SUITS[st.trump]), h('span', null, 'Kaladė tuščia'));
      deckEl.append(h('span', null, 'Koziris: ' + C.SUITS[st.trump]), h('span', null, 'Mušta: ' + st.discard.length));
      // stalas
      table.innerHTML = '';
      for (const x of st.table) {
        const pr = h('div', { class: 'dur-pair' }, C.el(x.a));
        if (x.d) pr.append(C.el(x.d, { cls: 'd' }));
        table.append(pr);
      }
      if (!st.table.length) table.append(h('span', { style: { opacity: .8, fontSize: '14px' } }, a ? (st.att === 0 ? 'Tavo puolimas — padėk kortą' : nm(st.att) + ' puola') : ''));
      // ranka
      hand.innerHTML = '';
      const cards = sortHand(st.hands[0]), n = cards.length;
      const rows = n > 1 && (W - cw) / (n - 1) < cw * 0.36 ? [cards.slice(0, Math.ceil(n / 2)), cards.slice(Math.ceil(n / 2))] : [cards];
      for (const rc of rows) {
        const row = h('div', { class: 'dur-hrow' });
        const vis = rc.length > 1 ? Math.min(cw * 1.08, (W - 8 - cw) / (rc.length - 1)) : cw;
        rc.forEach((c, i) => {
          const ok = legal.some(m => m.c && m.c.id === c.id);
          const hint = R && R.show && R.m.c && R.m.c.id === c.id;
          const e = C.el(c, { onclick: () => clickCard(c), cls: (legal.length ? (ok ? '' : 'dim') : '') + (hint ? ' hint' : '') });
          if (i) e.style.marginLeft = (vis - cw) + 'px';
          row.append(e);
        });
        hand.append(row);
      }
      if (!n) hand.append(h('span', { class: 'note' }, st.out.includes(0) ? 'Tu atsikratei visų kortų!' : ''));
      const myTurn = a && a.p === 0 && !busy;
      wrap.dataset.turn = myTurn ? '1' : '';
      bTake.disabled = !(myTurn && a.role === 'def');
      bPass.disabled = !(myTurn && a.role === 'att' && st.table.length);
      bPass.textContent = st.taking ? 'Gana' : 'Mušta';
      mine.textContent = n + ' kort.';
      const roleTxt = st.over ? 'Žaidimas baigtas' : st.out.includes(0) ? 'Tu baigei' : st.att === 0 ? 'Tu puoli' : st.def === 0 ? 'Tu giniesi' : 'Tu primeti';
      api.status(roleTxt + ' · kaladėje ' + st.talon.length + ' · koziris ' + C.SUITS[st.trump]);
      renderPanel(R, legal);
    }
    function describe(p, m) {
      if (m.t === 'beat') return (p === 0 ? 'Sumušei ' : nm(p) + ' sumušė ') + cardName(E.unbeaten(st).a) + ' korta ' + cardName(m.c) + '.';
      if (m.t === 'take') return p === 0 ? 'Imi kortas.' : nm(p) + ': „Imu!“';
      if (m.t === 'play') return (p === 0 ? 'Padėjai ' : nm(p) + ' padėjo ') + cardName(m.c) + '.';
      return '';
    }
    function act(m) {
      const p = E.actor(st).p, b = st.bout, d = describe(p, m);
      E.apply(st, m);
      if (st.bout !== b) {
        const lb = st.lastBout;
        say(lb.took ? (lb.def === 0 ? 'Pasiėmei ' : nm(lb.def) + ' pasiėmė ') + lb.n + ' kort.' : 'Mušta! ' + (st.over ? '' : (st.att === 0 ? 'Dabar puoli tu.' : nm(st.att) + ' puola.')));
        busy = true; render();
        api.after(1100, () => { busy = false; next(); });
        return;
      }
      lastD = d; if (d) say(d);
      next();
    }
    function next() {
      if (api.ended) return;
      render();
      if (st.over || st.out.includes(0)) return finish();
      const a = E.actor(st);
      if (a.p === 0) {
        const ms = E.legal(st);
        if (a.role === 'att' && ms.length === 1 && ms[0].t === 'pass') {
          busy = true; render();
          api.after(700, () => { busy = false; say(st.taking ? 'Neturi ką primesti.' : 'Neturi ką primesti — mušta.'); act(ms[0]); });
          return;
        }
        if (a.role === 'def') say(lastD + ' Muškis arba spausk „Imu“.');
        else if (!st.table.length) say(st.bout === 0 && st.first ? 'Tu turi mažiausią kozirį — pradedi.' : 'Tavo puolimas: padėk bet kurią kortą.');
        return;
      }
      busy = true; render();
      api.after(st.out.includes(0) ? 350 : 600, () => { if (api.ended || !root.isConnected) return; busy = false; act(E.aiMove(st, cfg)); });
    }
    function clickCard(c) {
      if (busy || st.over || api.ended) return;
      const a = E.actor(st); if (a.p !== 0) return;
      const m = E.legal(st).find(x => x.c && x.c.id === c.id);
      if (!m) { api.toast(a.role === 'def' ? 'Šia korta nesumuši.' : st.table.length >= st.limit ? 'Daugiau kortų dėti negalima.' : 'Galima mesti tik tų verčių kortas, kurios jau yra ant stalo.'); return; }
      judge(m); act(m);
    }
    function humanBtn(t) {
      if (busy || st.over || api.ended) return;
      const m = E.legal(st).find(x => x.t === t);
      if (m && E.actor(st).p === 0) { judge(m); act(m); }
    }
    function finish() {
      render(); showReview();
      const d = st.durnius;
      if (!st.over) return api.win('Atsikratei visų kortų — tavo vieta: ' + (st.out.indexOf(0) + 1) + '. Durniumi tikrai nebūsi!');
      if (d === 0) api.lose('Tu likai su kortomis — durnius! ' + (N === 3 ? 'Kompiuteriai atsikratė kortų anksčiau.' : ''));
      else if (d < 0) api.win('Lygiosios — visi atsikratė kortų kartu. Durniaus nėra!');
      else api.win('Durnius — ' + nm(d) + '! ' + (N === 3 ? 'Tavo vieta: ' + (st.out.indexOf(0) + 1) + '.' : 'Tu atsikratei kortų pirmas.'));
    }
    /* ---------- tikimybių skydelis ir klaidų apžvalga ---------- */
    const RCFG = { keep: 1, pairs: 1, mem: 1, rand: 0 }, mist = [];
    let recKey = '', recVal = null;
    const pcT = x => Math.round(x * 100) + '\u00a0%';
    const L = c => C.label(c);
    function recommend() {
      const key = [st.bout, st.table.map(x => x.a.id + ':' + (x.d ? x.d.id : '')).join(','), st.taking, st.hands[0].length, st.ti, st.passes].join('/');
      if (key === recKey) return recVal;
      let m = null, solved = null;
      if (!st.talon.length && st.n - st.out.length === 2 && st.hands.reduce((a, x) => a + x.length, 0) + st.table.length * 2 <= 20) {
        const r = E.solve(st, 0, 20000, 250); if (r && r.m) { m = r.m; solved = r.v; }
      }
      if (!m) m = E.heurMove(st, RCFG);
      recKey = key; recVal = { m, solved, why: why(m, solved), show: api.level < 4 };
      return recVal;
    }
    function why(m, solved) {
      const tr = st.trump, tl = st.talon.length, hand = st.hands[0], d = st.def, dn = NAMES[d] || '';
      if (solved != null) return 'Tikslus pabaigos perskaičiavimas (visos kortos jau žinomos): ' + (solved === 1 ? 'taip žaisdamas laimi, kad ir ką darytų priešininkas.' : solved === 0 ? 'geriausiu atveju – lygiosios.' : 'pabaiga pralaimima bet kuriuo atveju, bet šis ėjimas priešininkui sunkiausias.');
      if (m.t === 'beat') { const u = E.unbeaten(st).a;
        return m.c.s !== tr ? 'Mušk ' + L(m.c) + ' – pigiausia tinkama korta, koziriai lieka vėlesniam.' : u.s === tr ? 'Kozirį mušti galima tik aukštesniu koziriu – pigiausias ' + L(m.c) + '.' : 'Tos pačios rūšies aukštesnės kortos neturi – mušk mažiausiu koziriu ' + L(m.c) + '.'; }
      if (m.t === 'take') { const bs = E.legal(st).filter(x => x.t === 'beat');
        return bs.length ? 'Imk: mušti tektų koziriu ar aukšta korta (' + bs.map(x => L(x.c)).join(', ') + '), o kaladėje dar ' + tl + ' kort. – vertingas kortas verta pasilikti.' : 'Neturi kuo sumušti – teks imti.'; }
      if (m.t === 'play') { const p = E.beatProb(st, 0, d, m.c);
        if (!st.table.length) return 'Pradėk ' + L(m.c) + (hand.some(x => x !== m.c && x.r === m.c.r) ? ' – turi dar tokios vertės kortą, galėsi primesti.' : m.c.s !== tr ? ' – maža nekozirinė korta.' : '.') + ' Tikimybė, kad ' + dn + ' atsimuš: ' + pcT(p) + '.';
        return st.taking ? 'Primesk ' + L(m.c) + ' – ' + dn + ' vis tiek ima, tegul pasiima ir šią.' : 'Primesk ' + L(m.c) + ' – ' + dn + ' turi kuo atsimušti su tikimybe ' + pcT(p) + '.'; }
      return st.taking ? 'Užtenka: likusios tinkamos kortos vertingos (koziriai ar aukštos) – jų neatiduok.' : 'Užtenka primetinėti: tinkamos kortos per vertingos (koziriai ar aukštos) – pasilik jas.';
    }
    function judge(m) {
      const R = recommend(), r = R.m, tr = st.trump, V = c => E.val(c, tr), tl = st.talon.length;
      if (r.t === m.t && (!r.c || r.c.id === m.c.id)) return;
      let t = null;
      if (r.t === 'beat' && m.t === 'take') t = 'Ėmei kortas, nors galėjai sumušti ' + L(r.c) + '.';
      else if (r.t === 'beat' && m.t === 'beat' && ((m.c.s === tr && r.c.s !== tr) || V(m.c) - V(r.c) >= 4)) t = 'Sumušei ' + L(m.c) + ', nors užteko ' + L(r.c) + '.';
      else if (r.t === 'take' && m.t === 'beat' && m.c.s === tr && m.c.r >= 12 && tl >= 6) t = 'Išeikvojai aukštą kozirį ' + L(m.c) + ', kai kaladėje dar ' + tl + ' kort. (patarimas – imti).';
      else if (m.t === 'play' && !st.table.length && m.c.s === tr && tl > 0 && st.hands[0].some(c => c.s !== tr)) t = 'Puolei koziriu ' + L(m.c) + ', nors turėjai nekozirinių kortų.';
      else if (m.t === 'play' && !st.table.length && r.t === 'play' && tl > 0 && V(m.c) - V(r.c) >= 6) t = 'Puolei aukšta korta ' + L(m.c) + ', nors galėjai pradėti ' + L(r.c) + '.';
      else if (m.t === 'play' && st.table.length && m.c.s === tr && tl > 0) t = 'Primetei kozirį ' + L(m.c) + ', kol kaladėje dar ' + tl + ' kort.';
      else if (R.solved === 1) { const v = moveValue(m); if (v != null && v < 1) t = 'Pabaigoje praleidai laiminčią seką: patarimas buvo ' + (r.c ? (r.t === 'beat' ? 'mušti ' : 'dėti ') + L(r.c) : r.t === 'take' ? 'imti' : 'baigti puolimą') + ', o po tavo ėjimo ' + (v === 0 ? 'geriausiu atveju lygiosios.' : 'priešininkas gali laimėti.'); }
      if (t) mist.push({ bout: st.bout + 1, t, why: R.why });
    }
    // tavo ėjimo vertė pabaigoje (1 – laimi, 0 – lygiosios, −1 – pralaimi), kai visos kortos žinomos ir liko du žaidėjai
    function moveValue(m) {
      const c = E.apply(E.clone(st), m);
      if (c.over) return c.durnius === 0 ? -1 : c.durnius < 0 ? 0 : 1;
      const p = E.actor(c).p;
      const r = E.solve(c, p, 20000, 250);
      return r ? (p === 0 ? r.v : -r.v) : null;
    }
    function suitSpan(s) { return h('span', { class: 'sy' + (s === 1 || s === 2 ? ' dur-red' : '') }, C.SUITS[s]); }
    function renderPanel(R, legal) {
      bPan.textContent = 'Tikimybių skydelis: ' + (panelOn ? 'įjungtas' : 'išjungtas');
      bPan.setAttribute('aria-pressed', panelOn ? 'true' : 'false');
      pan.style.display = panelOn ? '' : 'none';
      if (!panelOn) return;
      pan.innerHTML = '';
      const U = E.unseen(st, 0), tr = st.trump;
      const grid = h('div', { class: 'dur-suits' });
      for (const s of [tr, ...[0, 1, 2, 3].filter(x => x !== tr)]) {
        const rs = U.filter(c => c.s === s).sort((a, b) => a.r - b.r).map(c => C.RANKS[c.r]);
        grid.append(suitSpan(s), h('span', { class: s === tr ? 'tr' : '' }, (rs.length ? rs.join(' ') : '—') + (s === tr ? '  (koziriai: ' + rs.length + ')' : '')));
      }
      const tlN = st.talon.length - (st.talon.length ? 1 : 0);
      pan.append(h('p', null, h('b', null, 'Nematytos kortos: ' + U.length), ' (kaladėje užverstų ' + tlN + ', likusios – priešininkų rankose)'), grid);
      const kn = [];
      for (let q = 1; q < N; q++) { const ks = st.hands[q].filter(x => st.known[q].includes(x.id)); if (ks.length) kn.push(NAMES[q] + ' turi (matei, kai paėmė): ' + ks.map(L).join(' ')); }
      if (kn.length) pan.append(h('p', { class: 'note' }, kn.join(' · ')));
      if (!legal.length || !R) { pan.append(h('p', { class: 'note' }, st.over ? 'Partija baigta.' : 'Patarimas atsiras, kai bus tavo ėjimas.')); }
      else {
        const a = E.actor(st);
        if (a.role === 'att' && !st.taking) {
          const ps = legal.filter(m => m.t === 'play').map(m => ({ c: m.c, p: E.beatProb(st, 0, st.def, m.c) })).sort((x, y) => x.p - y.p || x.c.r - y.c.r);
          if (ps.length) pan.append(h('p', null, 'Tikimybė, kad ' + NAMES[st.def] + ' (' + st.hands[st.def].length + ' kort.) turi kuo sumušti:'),
            h('div', { class: 'dur-probs' }, ...ps.map(x => h('span', { class: R.show && R.m.c && R.m.c.id === x.c.id ? 'rec' : '' }, L(x.c) + ' – ' + pcT(x.p)))));
        } else if (a.role === 'att') pan.append(h('p', { class: 'note' }, NAMES[st.def] + ' ima – primestas kortas jis pasiims.'));
        if (R.show) pan.append(h('p', { class: 'dur-rec' }, h('b', null, 'Patarimas: ' + (R.m.t === 'take' ? 'imti' : R.m.t === 'pass' ? (st.taking ? 'gana' : 'mušta') : (R.m.t === 'beat' ? 'mušti ' : 'dėti ') + L(R.m.c)) + '. '), R.why));
        else pan.append(h('p', { class: 'dur-rec note' }, 'Šiame lygyje patarimas žaidimo metu nerodomas – klaidas pamatysi po partijos.'));
      }
      if (mist.length) pan.append(h('p', { class: 'note' }, 'Brangių nukrypimų nuo patarimo kol kas: ' + mist.length + '.'));
    }
    function showReview() {
      rev.innerHTML = ''; rev.style.display = '';
      rev.append(h('h3', null, 'Klaidų apžvalga'));
      if (!mist.length) rev.append(h('p', null, 'Brangių nukrypimų nuo patarimo nebuvo – kortas naudojai taupiai.'));
      else rev.append(h('p', null, 'Brangūs nukrypimai nuo patarimo: ' + mist.length + '.'), h('ul', null, ...mist.map(x => h('li', null, h('b', null, x.bout + ' puolimas: '), x.t, h('span', { class: 'note' }, ' Patarimas: ' + x.why)))));
    }
    api.key(e => {
      const k = e.key.toLowerCase();
      if (k === 'i') humanBtn('take');
      else if ((k === 'm' || k === ' ') && !bPass.disabled) { e.preventDefault(); humanBtn('pass'); }
      else if (k === 'p') bPan.click();
    });
    const f = st.first;
    say(f ? 'Koziris ' + C.SUITS[st.trump] + '. Mažiausią kozirį (' + cardName(f.c) + ') turi ' + (f.p === 0 ? 'tu — pradedi.' : nm(f.p) + ' — jis pradeda.') : 'Niekas neturi kozirio — pradedi tu.');
    const onR = () => { if (root.isConnected) render(); };
    window.addEventListener('resize', onR);
    busy = true; render();
    api.after(900, () => { busy = false; next(); });
    return () => window.removeEventListener('resize', onR);
  }
});
})();
