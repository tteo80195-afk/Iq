/* Žodžių grandinė — keisk po vieną raidę, kol iš pradinio žodžio gausi tikslinį. */
(function () {
'use strict';
/* Rankiniu būdu patikrintas žodynas: tik bendriniai žodžiai jų žodyno forma (daiktavardžiai vns. vardininku, būdvardžiai vyr. g., keli įvardžiai ir prieveiksmiai).
   Grupės sudarytos taip, kad kiekvienoje būtų daug žodžių, besiskiriančių viena raide. */
const WORDS = (
  'kasa kava kada mada rasa masa mama dama gama data vata vaza lama lava lova kova kopa ' +
  'rūda rūta būda bėda dūda bala sala salė sula ' +
  'ratas rytas batas butas kutas bitas bakas lakas takas matas metas mitas kitas kotas kodas sodas baras karas maras basas pasas ' +
  'kuras turas tunas tonas šonas ponas lapas lopas kapas lašas namas šamas nagas magas geras keras meras kuris ' +
  'gardas kardas kartas kurtas kaltas kalnas balnas balsas valsas baltas šaltas šaltis šiltas šilkas vilkas pilkas pilnas pilvas ' +
  'varnas varpas vargas margas maršas').split(' ');
const LT = 'aąbcčdeęėfghiįyjklmnoprsštuųūvzž';
const DICT = new Set(WORDS);
const diff1 = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && ++d > 1) return false; return d === 1; };
const NB = new Map(WORDS.map(w => [w, WORDS.filter(v => diff1(w, v))]));
function bfs(from) { const d = new Map([[from, 0]]), q = [from]; while (q.length) { const w = q.shift(); for (const v of NB.get(w)) if (!d.has(v)) { d.set(v, d.get(w) + 1); q.push(v); } } return d; }
const LV = [
  { len: [4], d: [2, 3], bank: 1, hints: 3, slack: 4, reveal: 1 }, { len: [4, 5], d: [3, 4], bank: 1, hints: 2, slack: 3, reveal: 1 },
  { len: [5], d: [4, 5], bank: 1, hints: 2, slack: 2, reveal: 0 }, { len: [5, 6], d: [5, 6], bank: 0, hints: 1, slack: 2, reveal: 0 },
  { len: [5, 6], d: [6, 7], bank: 0, hints: 1, slack: 1, reveal: 0 }, { len: [5, 6], d: [7, 9], bank: 0, hints: 0, slack: 0, reveal: 0 }];
function gen(L, T, rnd) {
  const R = n => Math.floor(rnd() * n), lv = LV[L], want = Math.min(lv.d[1], lv.d[0] + R(lv.d[1] - lv.d[0] + 1) + (T >= 6 ? 1 : 0));
  const pairs = [];
  for (const a of WORDS) { if (!lv.len.includes(a.length)) continue; for (const [b, k] of bfs(a)) if (k >= lv.d[0] && k <= lv.d[1]) pairs.push([a, b, k]); }
  const best = pairs.filter(p => p[2] === want), pool = best.length ? best : pairs, [start, goal, min] = pool[R(pool.length)];
  // žodžių bankas: visi trumpiausio kelio žodžiai ir keli kaimynai-trukdžiai
  const dg = bfs(goal), path = [start]; while (path[path.length - 1] !== goal) { const c = path[path.length - 1]; path.push(NB.get(c).find(v => dg.get(v) === dg.get(c) - 1)); }
  const extra = [...new Set(path.flatMap(w => NB.get(w)))].filter(w => !path.includes(w)).sort(() => rnd() - .5).slice(0, 4 + L * 2);
  return { start, goal, min, limit: min + lv.slack, path, bank: path.concat(extra).sort((a, b) => a.localeCompare(b, 'lt')) };
}

IQ.register({
  id: 'grandine', name: 'Žodžių grandinė', cat: 'zodziai',
  desc: 'Keisk po vieną raidę ir per kuo mažiau žingsnių pasiek tikslinį žodį.',
  skill: 'Žodynas ir lankstumas',
  rules: '<p>Pradėk nuo pirmo žodžio ir kiekvienu žingsniu <b>pakeisk vieną raidę</b> taip, kad vėl gautum tikrą žodį. Tikslas — pasiekti paskutinį žodį neviršijant žingsnių limito (rodomas mažiausias galimas žingsnių skaičius ir limitas).</p>' +
    '<p><b>Valdymas:</b> paliesk raidę žodyje, tada pasirink naują raidę klaviatūroje (arba spausk raidę klaviatūra, rodyklėmis ←/→ keisk vietą). Žaidime naudojamas ribotas, rankiniu būdu patikrintas žodynas (apie 90 dažnų žodžių žodyno forma); jei žodžio jame nėra, žingsnis neužskaitomas ir nebaudžiamas.</p>' +
    '<p>1–3 lygiuose matomas žodžių bankas (tarp jų yra ir reikalingi žodžiai), aukštesniuose — ne. Kuo aukštesnis lygis, tuo ilgesnė grandinė ir mažesnė atsarga; 6 lygyje reikia rasti trumpiausią kelią. Užuomina parodo, kurią raidę keisti (žemuose lygiuose — ir kokį žodį gauti).</p>',
  unit: 'žingsn.', lowerBetter: true,
  icon: '<rect x="4" y="6" width="14" height="10" rx="2"/><rect x="22" y="24" width="14" height="10" rx="2"/><path d="M11 16v8h11"/><path d="M18 21l4 3-4 3"/>',
  brain: { r: ['temporal', 'pfc'], a: 'glr', a2: 'ef',
    about: 'Žodžių grandinę sugalvojo rašytojas Lewisas Carrollas. Reikia greitai „perrinkti“ žodyną: kokie žodžiai skiriasi viena raide, ir kartu planuoti kelią į tikslą. Žodžių paieška atmintyje siejama su smilkininės skilties kalbos sritimis, o planavimas — su kaktine skiltimi. Praktika gerina būtent šį žodžių paieškos ir planavimo įgūdį.',
    tip: 'Palygink pradžios ir tikslo žodžius: raidės, kurios sutampa, dažnai neturi keistis. Jei tiesiai nepavyksta, pakeisk raidę, kuri atveria daugiau naujų žodžių.' },
  gen, _h: { WORDS, NB, bfs, LT },
  start(root, api) {
    const { h } = IQ;
    IQ.css('grandine', `
      .gr-wrap{width:min(520px,100%);display:flex;flex-direction:column;align-items:center;gap:8px}
      .gr-goal{display:flex;gap:10px;align-items:center;font-size:17px;font-weight:700;flex-wrap:wrap;justify-content:center}
      .gr-goal span{padding:3px 10px;border-radius:9px;background:var(--card2)}.gr-goal .g{background:color-mix(in srgb,var(--good) 22%,var(--card))}
      .gr-chain{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;font-size:14px;color:var(--muted);min-height:22px}
      .gr-chain b{color:var(--ink);font-weight:600}
      .gr-word{display:flex;gap:6px}
      .gr-t{width:46px;height:52px;border-radius:10px;border:2px solid var(--line);background:var(--card);font-size:26px;font-weight:700;text-transform:uppercase;color:var(--ink);padding:0}
      .gr-t.sel{border-color:var(--brand);background:var(--brand2)}.gr-t.same{box-shadow:inset 0 -4px 0 var(--good)}.gr-t.hint{border-color:var(--accent2);border-style:dashed}
      .gr-kb{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;width:100%;touch-action:manipulation}
      .gr-k{height:38px;border-radius:8px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font-size:17px;font-weight:600;text-transform:uppercase;padding:0}
      .gr-bank{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;font-size:13px}
      .gr-bank i{font-style:normal;padding:2px 8px;border-radius:999px;border:1px solid var(--line);color:var(--muted)}
      .gr-bank i.used{background:var(--brand2);color:var(--ink)}
      .gr-row{display:flex;gap:8px}
      @keyframes grsh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}.gr-word.sh{animation:grsh .25s 2}`);
    const L = api.level, lv = LV[L], pz = gen(L, api.task, Math.random), dGoal = bfs(pz.goal);
    let cur = pz.start, chain = [pz.start], sel = -1, hints = lv.hints, hintPos = -1;
    const goalEl = h('div', { class: 'gr-goal' }), chainEl = h('div', { class: 'gr-chain', 'aria-live': 'polite' }), word = h('div', { class: 'gr-word' }), kb = h('div', { class: 'gr-kb' }), bank = h('div', { class: 'gr-bank' });
    const hb = h('button', { class: 'btn alt', onclick: hint }, ''), info = h('div', { class: 'note' });
    for (const c of LT) kb.append(h('button', { class: 'gr-k', 'data-l': c, onclick: () => put(c) }, c));
    root.append(h('div', { class: 'gr-wrap' }, goalEl, chainEl, word, kb, h('div', { class: 'gr-row' }, hb), lv.bank ? bank : null, info));
    function draw() {
      goalEl.innerHTML = ''; goalEl.append(h('span', null, pz.start.toUpperCase()), '→', h('span', { class: 'g' }, pz.goal.toUpperCase()));
      chainEl.innerHTML = ''; chain.forEach((w, i) => { if (i) chainEl.append('→'); chainEl.append(i === chain.length - 1 ? h('b', null, w) : w); });
      word.innerHTML = ''; [...cur].forEach((c, i) => word.append(h('button', { class: 'gr-t' + (i === sel ? ' sel' : '') + (c === pz.goal[i] ? ' same' : '') + (i === hintPos ? ' hint' : ''), 'aria-label': `${i + 1} raidė: ${c}`, onclick: () => { sel = i; draw(); } }, c)));
      bank.innerHTML = ''; pz.bank.forEach(w => bank.append(h('i', { class: chain.includes(w) ? 'used' : '' }, w)));
      hb.textContent = 'Užuomina (' + hints + ')'; hb.disabled = hints <= 0 || api.ended;
      info.textContent = `Mažiausiai ${pz.min} žingsn. · limitas ${pz.limit}`;
      api.status(`Žingsnių ${chain.length - 1}/${pz.limit}`);
    }
    function put(c) {
      if (api.ended) return; if (sel < 0) { api.toast('Pirmiau paliesk raidę žodyje'); return; }
      if (cur[sel] === c) return;
      const w = cur.slice(0, sel) + c + cur.slice(sel + 1);
      if (!DICT.has(w)) { word.classList.remove('sh'); void word.offsetWidth; word.classList.add('sh'); api.toast(`„${w}“ – žaidimo žodyne nėra`); return; }
      cur = w; chain.push(w); hintPos = -1; draw();
      const used = chain.length - 1;
      if (w === pz.goal) return api.win(`Grandinė: ${chain.join(' → ')} (${used} žingsn., mažiausiai ${pz.min}).`, used);
      if (used + dGoal.get(w) > pz.limit) return api.lose(`Iš „${w}“ reikia dar ${dGoal.get(w)} žingsn. – limitas ${pz.limit} viršijamas. Trumpiausia grandinė: ${pz.path.join(' → ')}.`);
    }
    function hint() {
      if (hints <= 0 || api.ended) return; hints--;
      const nx = NB.get(cur).find(v => dGoal.get(v) === dGoal.get(cur) - 1), i = [...cur].findIndex((c, k) => c !== nx[k]);
      hintPos = sel = i; draw(); api.toast(lv.reveal ? `Keisk ${i + 1}-ą raidę: gausi „${nx}“` : `Keisk ${i + 1}-ą raidę`);
    }
    api.key(e => { if (api.ended) return; const k = e.key.toLowerCase();
      if (k === 'arrowleft') { sel = Math.max(0, sel - 1); draw(); } else if (k === 'arrowright') { sel = Math.min(cur.length - 1, sel + 1); draw(); }
      else if (k.length === 1 && LT.includes(k)) put(k); });
    root._t = { cur: () => cur, goal: pz.goal, limit: pz.limit, step: () => { const d = bfs(pz.goal); return NB.get(cur).find(v => d.get(v) === d.get(cur) - 1); },
      away: () => NB.get(cur).find(v => dGoal.get(v) >= dGoal.get(cur)) };
    sel = 0; draw();
  }
});
})();
