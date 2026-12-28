/* Vilkas ir avys — 8×8 lenta, juodieji langeliai. 4 avys eina įstrižai tik į priekį (žemyn), vilkas — įstrižai į visas puses.
   Vilkas laimi pasiekęs viršutinę (avių pradžios) eilę; avys laimi, kai vilkas nebegali paeiti. Jei avys nebegali paeiti — laimi vilkas.
   Žaidimas išspręstas: tobulai žaidžiant laimi avys. Sprendiklis — atmintinė paieška (būsenų grafas be ciklų, nes avys juda tik pirmyn). */
(function(){
'use strict';
const ejimu = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'ėjimą' : n % 10 === 0 || (n % 100 > 10 && n % 100 < 20) ? 'ėjimų' : 'ėjimus');
const E = (() => {
  const SQ = [], K = {}; // 32 juodi langeliai: k -> [r,c]
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { K[r * 8 + c] = SQ.length; SQ.push([r, c]); }
  const nb = dirs => SQ.map(([r, c]) => dirs.map(([dr, dc]) => { const R = r + dr, C = c + dc; return R < 0 || R > 7 || C < 0 || C > 7 ? -1 : K[R * 8 + C]; }).filter(x => x >= 0));
  const NBW = nb([[-1, -1], [-1, 1], [1, -1], [1, 1]]), NBS = nb([[1, -1], [1, 1]]);
  const SHEEP0 = [1, 3, 5, 7].map(c => K[c]).reduce((a, k) => (a | (1 << k)) >>> 0, 0), WOLF0 = K[7 * 8 + 4];
  const has = (m, k) => (m >>> k) & 1;
  const memo = new Map();
  // būsena: w — vilko langelis, m — avių kaukė (32 bitai), t — 0 eina vilkas, 1 avys
  function wolfMoves(w, m) { return NBW[w].filter(k => !has(m, k)); }
  function sheepMoves(w, m) { const occ = (m | (1 << w)) >>> 0, out = [];
    for (let s = 0; s < 32; s++) if (has(m, s)) for (const k of NBS[s]) if (!has(occ, k)) out.push({ f: s, t: k, m: ((m & ~(1 << s)) | (1 << k)) >>> 0 });
    return out; }
  const wolfHome = w => SQ[w][0] === 0;
  // 1 — laimėjo vilkas, 2 — laimėjo avys, 0 — tęsiama (tikrinama prieš ėjimą tam, kieno eilė)
  function result(w, m, t) { if (wolfHome(w)) return 1; if (t === 0 && !wolfMoves(w, m).length) return 2; if (t === 1 && !sheepMoves(w, m).length) return 1; return 0; }
  function sheepWin(w, m, t) { // ar avys laimi tobulai žaidžiant abiem
    const key = m * 64 + w * 2 + t, v = memo.get(key); if (v !== undefined) return v;
    let res;
    if (wolfHome(w)) res = false;
    else if (t === 0) { res = true; for (const x of NBW[w]) if (!has(m, x) && (wolfHome(x) || !sheepWin(x, m, 1))) { res = false; break; } }
    else { res = false; for (const mv of sheepMoves(w, m)) if (sheepWin(w, mv.m, 0)) { res = true; break; } }
    if (memo.size > 3e6) memo.clear();
    memo.set(key, res); return res;
  }
  // avių euristika: kuo mažiau „skylių“ linijoje ir kuo arčiau vilko eilės, tuo geriau
  function sheepH(w, m) { let mn = 9, mx = -1, sum = 0; for (let s = 0; s < 32; s++) if (has(m, s)) { const r = SQ[s][0]; mn = Math.min(mn, r); mx = Math.max(mx, r); sum += r; }
    return -(mx - mn) * 3 + sum * 0.5 - wolfMoves(w, m).length * 2 + (SQ[w][0] < mn ? -50 : 0); }
  function sheepAI(w, m, opt) {
    const ms = sheepMoves(w, m); if (!ms.length) return null;
    if (Math.random() < opt.rnd) return ms[(Math.random() * ms.length) | 0];
    ms.forEach(x => { x.win = sheepWin(w, x.m, 0); x.h = sheepH(w, x.m) + Math.random() * 0.01; });
    const wins = ms.filter(x => x.win), loses = ms.filter(x => !x.win);
    ms.sort((a, b) => b.h - a.h); wins.sort((a, b) => b.h - a.h); loses.sort((a, b) => b.h - a.h);
    if (loses.length && Math.random() < opt.err) return loses[0]; // „tikėtina“ klaida: geriausiai atrodantis, bet pralaimintis ėjimas
    return wins[0] || ms[0];
  }
  function wolfAI(w, m, opt) {
    const ms = wolfMoves(w, m); if (!ms.length) return null;
    if (Math.random() < opt.rnd) return ms[(Math.random() * ms.length) | 0];
    const home = ms.find(wolfHome); if (home != null) return home;
    const sc = ms.map(x => {
      let v = -SQ[x][0] * 2 + Math.random() * (opt.noise || 0);
      if (Math.random() < opt.solve) {
        if (!sheepWin(x, m, 1)) v += 1000; // laimintis vilko ėjimas
        else if (opt.trap) { const r = sheepMoves(x, m); if (r.length) v += 40 * r.filter(y => !sheepWin(x, y.m, 0)).length / r.length; }
      }
      return { x, v }; });
    sc.sort((a, b) => b.v - a.v); return sc[0].x;
  }
  return { SQ, K, NBW, NBS, SHEEP0, WOLF0, has, wolfMoves, sheepMoves, result, sheepWin, sheepAI, wolfAI, memo };
})();

/* 6 lygiai.
   Kompiuteris-avys: rnd — atsitiktinis ėjimas, err — tikimybė pasirinkti geriausiai atrodantį, bet pralaimintį ėjimą (IQ 150: retai, beveik tobula išspręsta strategija).
   Kompiuteris-vilkas: rnd — atsitiktinis ėjimas, solve — tikimybė pastebėti laimintį ėjimą, trap — spąstai (renkasi, kur avims lengviausia suklysti). */
const SHEEP = [{ rnd: 0.3, err: 0.35 }, { rnd: 0.12, err: 0.2 }, { rnd: 0.04, err: 0.1 }, { rnd: 0, err: 0.05 }, { rnd: 0, err: 0.025 }, { rnd: 0, err: 0.01 }];
const WOLF = [{ rnd: 0.4, solve: 0, noise: 3 }, { rnd: 0.2, solve: 0.35, noise: 2 }, { rnd: 0.08, solve: 0.7, noise: 1 }, { rnd: 0, solve: 1, noise: 1 }, { rnd: 0, solve: 1, trap: 1, noise: 0.5 }, { rnd: 0, solve: 1, trap: 1, noise: 0 }];
function aiCfg(level, task, aiSide) {
  const L = Math.max(0, Math.min(5, level | 0)), f = Math.max(0, Math.min(9, task | 0)) / 9;
  if (aiSide === 'avys') { const a = SHEEP[L]; return { rnd: a.rnd * (1 - 0.5 * f), err: a.err * (1 - 0.4 * f) }; }
  const a = WOLF[L]; return Object.assign({}, a, { rnd: a.rnd * (1 - 0.5 * f), solve: Math.min(1, a.solve + (1 - a.solve) * 0.4 * f) });
}
let mySide = 'avys'; // ką žaidžia žmogus prieš kompiuterį

IQ.register({
  id: 'vilkas',
  name: 'Vilkas ir avys',
  cat: 'strategija',
  pvp: true,
  desc: 'Nelygių jėgų partija: keturios avys stengiasi apsupti vilką, o vilkas — prasmukti pro jas.',
  skill: 'Planavimas ir numatymas',
  rules: `<p>Žaidžiama 8×8 lentos tamsiuose langeliuose. Viršuje stovi 4 <b>avys</b>, apačioje — <b>vilkas</b>. Pirmas eina vilkas. Avys eina po vieną langelį įstrižai <b>tik žemyn</b> (pirmyn), vilkas — po vieną langelį įstrižai į bet kurią pusę. Niekas nieko nekerta, šokinėti negalima.</p>
  <p><b>Vilkas laimi</b>, kai pasiekia viršutinę eilę (iš kurios pradėjo avys), arba kai avys nebegali paeiti. <b>Avys laimi</b>, kai vilkas užspaustas ir nebegali paeiti.</p>
  <p>Šis žaidimas išspręstas: jei avys žaidžia be klaidų, jos visada laimi; viena klaida dažnai leidžia vilkui prasmukti. Prieš kompiuterį pasirink pusę mygtukais virš lentos. Kompiuteris-vilkas IQ 90 lygyje dažnai eina atsitiktinai, o nuo IQ 120 tiksliai suskaičiuoja kiekvieną avių klaidą ir ja pasinaudoja. Kompiuteris-avys IQ 90 lygyje dažnai klysta, o IQ 150 žaidžia pagal išspręstą laimimą strategiją ir tik labai retai (maždaug kartą per 100 ėjimų) suklysta — vilku laimėti tada labai sunku.</p>
  <p><b>Valdymas:</b> bakstelėk avį, tada pažymėtą langelį; vilko eilėje galimi langeliai pažymimi iškart. Rezultatas — per kiek ėjimų laimėjai (mažiau — geriau).</p>
  <p><b>2 žaidėjai:</b> viršuje pasirink „2 žaidėjai“ — vienas valdo vilką, kitas avis, einate paeiliui tame pačiame įrenginyje.</p>`,
  unit: 'ėj.', lowerBetter: true,
  icon: '<rect x="4" y="4" width="32" height="32" rx="2"/><circle cx="12" cy="10" r="3.5"/><circle cx="20" cy="10" r="3.5"/><circle cx="28" cy="10" r="3.5"/><path d="M17 33l3-9 3 9z" fill="currentColor"/><circle cx="20" cy="27" r="4" fill="currentColor"/>',
  brain: { r: ['pfc', 'parietal'], a: 'plan', a2: 'gf',
    about: 'Vilkas ir avys — nelygių jėgų žaidimas: kiekviena pusė turi skirtingas taisykles ir skirtingą tikslą. Avims reikia išlaikyti vientisą liniją ir numatyti, kur vilkas bandys prasmukti, o vilkui — ieškoti spragų ir spąstų. Lavinamas būtent šio žaidimo numatymo ir planavimo įgūdis.',
    tip: 'Avimis: judėkite kuo tolygiau, viena eile, ir nepalikite tarpo, pro kurį vilkas galėtų įlįsti. Vilku: kreipkis į tą pusę, kur avys išsibarsčiusios, ir priversk jas daryti ėjimus, kurie ardo liniją.' },
  _eng: E, _aiCfg: aiCfg,
  start(root, api) {
    const { h } = IQ;
    IQ.css('vilkas', `
      .vk-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%}
      .vk-side{display:flex;gap:6px;align-items:center;font-weight:600}
      .vk-side .btn{min-width:92px}.vk-side .btn.on{background:var(--brand);color:#fff}
      .vk-board{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));width:min(92vw,460px,calc(100dvh - 250px));min-width:260px;aspect-ratio:1;border:4px solid #6b4a22;border-radius:6px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
      .vk-sq{border:0;padding:0;margin:0;background:#ecd9b4;display:grid;place-items:center;position:relative;aspect-ratio:1}
      .vk-sq.d{background:#a9794f;cursor:pointer}.vk-sq.last{background:#c09060}
      .vk-pc{width:78%;height:78%;border-radius:50%;display:grid;place-items:center;font:800 clamp(13px,4vw,20px) system-ui,sans-serif;pointer-events:none;box-shadow:0 2px 3px rgba(0,0,0,.45)}
      .vk-a{background:radial-gradient(circle at 35% 30%,#fff,#e4e0d6 70%);color:#5a5040;border:2px dashed #9b917e}
      .vk-v{background:radial-gradient(circle at 35% 30%,#7a7f88,#2d3036 75%);color:#ffd27a;border:2px solid #15171a}
      .vk-sq.sel .vk-pc{outline:3px solid #ffc531;outline-offset:2px}
      .vk-sq.mv::after{content:'';width:30%;height:30%;border-radius:50%;background:rgba(255,197,49,.85);box-shadow:0 0 0 2px rgba(0,0,0,.25)}
      .vk-msg{margin:0;font-weight:600;text-align:center;font-size:15px;min-height:1.5em}`);
    IQ.css('pvpturn', `.pvp-turn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;padding:7px 16px;width:fit-content;max-width:100%;border-radius:999px;background:var(--card);border:3px solid var(--line);font-weight:700;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
      .pvp-turn i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--muted)}`);
    const pvp = !!api.pvp, side = mySide, aiSide = side === 'avys' ? 'vilkas' : 'avys';
    const cfg = aiCfg(api.level, api.task, aiSide);
    const NAME = ['Vilkas', 'Avys'], COL = ['#3a3d44', '#f2efe6'];
    const human = t => pvp || (t === 0 ? side === 'vilkas' : side === 'avys');
    let w = E.WOLF0, m = E.SHEEP0, t = 0, sel = -1, busy = false, over = false, last = [], nMoves = 0, myMoves = 0;
    const bA = h('button', { class: 'btn alt' + (side === 'avys' ? ' on' : ''), onclick: () => pick('avys'), 'aria-pressed': side === 'avys' }, 'Avys');
    const bV = h('button', { class: 'btn alt' + (side === 'vilkas' ? ' on' : ''), onclick: () => pick('vilkas'), 'aria-pressed': side === 'vilkas' }, 'Vilkas');
    const sideRow = h('div', { class: 'vk-side' }, h('span', null, 'Žaidžiu:'), bA, bV);
    function pick(s) { if (s === mySide) return; mySide = s; api.restart(); }
    const turnSw = h('i'), turnTx = h('span'), turnBar = h('div', { class: 'pvp-turn', role: 'status' }, turnSw, turnTx);
    const board = h('div', { class: 'vk-board', 'aria-label': 'Vilko ir avių lenta' }), msg = h('p', { class: 'vk-msg' });
    const cells = [];
    for (let i = 0; i < 64; i++) { const r = i >> 3, c = i & 7, d = (r + c) % 2 === 1;
      const e = d ? h('button', { class: 'vk-sq d', onclick: () => tap(E.K[i]) }) : h('div', { class: 'vk-sq', 'aria-hidden': 'true' });
      cells.push(e); board.append(e); }
    const cellOf = k => { const [r, c] = E.SQ[k]; return cells[r * 8 + c]; };
    root.append(h('div', { class: 'vk-wrap' }, pvp ? turnBar : sideRow, board, msg));
    const T_ = root._t = { ai: 0, aiMs: 0, n: () => nMoves, eng: E, turn: () => t,
      ready: () => !busy && !over && !api.ended && human(t),
      moves: () => { if (busy || over || api.ended || !human(t)) return [];
        if (t === 0) return E.wolfMoves(w, m).map(k => [cellOf(k)]);
        return E.sheepMoves(w, m).map(x => [cellOf(x.f), cellOf(x.t)]); },
      state: () => ({ w, m, t }) };
    function targets() { if (t === 0) return E.wolfMoves(w, m); return sel >= 0 ? E.sheepMoves(w, m).filter(x => x.f === sel).map(x => x.t) : []; }
    function render(text) {
      const tg = human(t) && !busy && !over && !api.ended ? targets() : [];
      cells.forEach(e => { e.innerHTML = ''; e.classList.remove('sel', 'mv', 'last'); });
      for (let k = 0; k < 32; k++) { const e = cellOf(k); let lab = E.SQ[k].join('-');
        if (k === w) { e.append(h('span', { class: 'vk-pc vk-v' }, 'V')); lab += ' vilkas'; }
        else if (E.has(m, k)) { e.append(h('span', { class: 'vk-pc vk-a' }, 'A')); lab += ' avis'; }
        if (tg.includes(k)) { e.classList.add('mv'); lab += ' galimas ėjimas'; }
        if (k === sel || (t === 0 && k === w && tg.length)) e.classList.add('sel');
        if (last.includes(k)) e.classList.add('last');
        e.setAttribute('aria-label', lab); }
      const who = pvp ? NAME[t] : human(t) ? 'Tavo ėjimas' : 'Kompiuteris galvoja…';
      msg.textContent = text || (over ? 'Partija baigta.' : pvp ? 'Eina ' + (t ? 'avys' : 'vilkas') + (t ? ' — bakstelėk avį, tada langelį.' : ' — bakstelėk pažymėtą langelį.') : human(t) ? (t ? 'Tavo ėjimas: bakstelėk avį, tada pažymėtą langelį.' : 'Tavo ėjimas: bakstelėk pažymėtą langelį.') : who);
      if (pvp) { turnSw.style.background = COL[t]; turnBar.style.borderColor = t ? 'var(--line)' : 'var(--ink)'; turnTx.textContent = over ? 'Partija baigta' : 'Eina: ' + NAME[t]; }
      api.status(over ? 'Partija baigta' : (pvp ? 'Eina: ' + NAME[t].toLowerCase() : human(t) ? 'Tavo ėjimas' : 'Kompiuterio ėjimas') + ' · ėj. ' + (nMoves + 1));
    }
    function tap(k) {
      if (busy || over || api.ended || !human(t)) return;
      if (t === 0) { if (E.wolfMoves(w, m).includes(k)) { last = [w, k]; w = k; return after(); } return; }
      if (sel >= 0) { const mv = E.sheepMoves(w, m).find(x => x.f === sel && x.t === k); if (mv) { last = [mv.f, mv.t]; m = mv.m; sel = -1; return after(); } }
      if (E.has(m, k)) { sel = sel === k ? -1 : k; if (sel >= 0 && !E.sheepMoves(w, m).some(x => x.f === sel)) { api.toast('Ši avis negali paeiti.'); sel = -1; } render(); return; }
      if (sel >= 0) { sel = -1; render(); }
    }
    function after() {
      nMoves++; if (human(t)) myMoves++;
      t = 1 - t;
      const r = E.result(w, m, t);
      if (r) return finish(r === 1 ? 0 : 1);
      if (!human(t)) { busy = true; render(); api.after(300, aiMove); } else render();
    }
    function finish(win) {
      over = true; busy = false; sel = -1; render();
      const why = win === 0 ? (E.SQ[w][0] === 0 ? 'vilkas pasiekė viršutinę eilę' : 'avys nebegali paeiti') : 'vilkas apsuptas';
      if (pvp) return api.end('Laimėjo ' + NAME[win] + ' — ' + why + '!');
      const meWin = (win === 0) === (side === 'vilkas');
      if (meWin) api.win('Laimėjai per ' + ejimu(myMoves) + ' — ' + why + '!', myMoves);
      else api.lose('Kompiuteris laimėjo — ' + why + '.');
    }
    function aiMove() {
      if (api.ended || over || !root.isConnected || pvp) return;
      T_.ai++; const t0 = Date.now();
      if (t === 0) { const k = E.wolfAI(w, m, cfg); busy = false; last = [w, k]; w = k; }
      else { const mv = E.sheepAI(w, m, cfg); busy = false; last = [mv.f, mv.t]; m = mv.m; }
      T_.aiMs = Math.max(T_.aiMs, Date.now() - t0);
      after();
    }
    if (!human(t)) { busy = true; render(); api.after(400, aiMove); }
    else render(pvp ? 'Pradeda vilkas.' : side === 'vilkas' ? 'Tu — vilkas. Prasmuk į viršutinę eilę!' : 'Tu — avys. Apsupk vilką! Pirmas eina vilkas.');
  }
});
})();
