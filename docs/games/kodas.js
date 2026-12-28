/* Kodo laužymas (Mastermind). */
IQ.register({
  id: 'kodas',
  name: 'Kodo laužymas',
  cat: 'logika',
  desc: 'Atspėk slaptą spalvų kodą pagal užuominas po kiekvieno bandymo.',
  skill: 'Dedukcija',
  rules: `<p>Kompiuteris užšifravo slaptą spalvų kodą. Sudėk spėjimą ir spausk „Tikrinti“. Po kiekvieno bandymo gausi užuominą:</p>
  <ul><li><b>●</b> (pilnas taškas) — tiek spalvų yra teisingose vietose;</li>
  <li><b>○</b> (tuščias apskritimas) — tiek spalvų yra kode, bet ne savo vietose.</li></ul>
  <p>Kiekviena spalva pažymėta ir skaičiumi. Valdymas: spausk spalvą paletėje (ji įrašoma į pažymėtą langelį), spustelėk langelį, kad jį pasirinktum ar išvalytum. Klaviatūra: skaičiai — spalva, Backspace — trinti, Enter — tikrinti.</p>
  <p>Lygiai: 1 lygis — 3 vietos / 5 spalvos; 2 lygis — 4/6; 3 lygis — 4/6, spalvos gali kartotis; 4 lygis — 4/8; 5 ir 6 lygiai — 5/8 su pasikartojimais. Bandymų skaičius ribotas ir aukštesniuose lygiuose mažėja. Rezultatas — bandymų skaičius.</p>`,
  lowerBetter: true,
  unit: 'band.',
  icon: '<circle cx="9" cy="12" r="4" fill="currentColor"/><circle cx="20" cy="12" r="4"/><circle cx="31" cy="12" r="4" fill="currentColor"/><circle cx="12" cy="28" r="2" fill="currentColor"/><circle cx="20" cy="28" r="2"/><circle cx="28" cy="28" r="2" fill="currentColor"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('kodas', `.kd-w{width:min(96vw,460px);display:flex;flex-direction:column;gap:6px}
      .kd-r{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:12px;background:var(--card);border:1px solid var(--line)}
      .kd-r.cur{border:2px solid var(--brand)}
      .kd-r .no{width:22px;color:var(--muted);font-size:13px;text-align:right;flex:none}
      .kd-p{width:var(--kd);height:var(--kd);border-radius:50%;border:0;padding:0;display:grid;place-items:center;font-weight:800;font-size:calc(var(--kd)*.42);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.5);flex:none;
        box-shadow:inset -3px -4px 0 rgba(0,0,0,.18)}
      .kd-p.e{background:var(--card2);box-shadow:inset 0 2px 4px rgba(0,0,0,.15)}
      .kd-p.sel{outline:3px solid var(--accent2);outline-offset:2px}
      .kd-fb{margin-left:auto;display:grid;grid-template-columns:repeat(3,12px);gap:3px;flex:none}
      .kd-fb i{width:12px;height:12px;border-radius:50%;border:2px solid var(--ink);box-sizing:border-box}
      .kd-fb i.b{background:var(--ink)}.kd-fb i.n{border-color:var(--line)}
      .kd-ft{font-size:12px;color:var(--muted);width:44px;white-space:nowrap;text-align:right;flex:none}
      .kd-pal{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
      .kd-pal .kd-p{--kd:46px;cursor:pointer}`);
    // lygis: [vietos, spalvos, ar spalvos kartojasi, bandymai (užd. 0–4), bandymai (užd. 5–9)]
    const [P, K, rep, t1, t2] = [[3, 5, 0, 8, 8], [4, 6, 0, 10, 9], [4, 6, 1, 10, 9], [4, 8, 0, 9, 8], [5, 8, 1, 11, 10], [5, 8, 1, 9, 8]][api.level];
    const tries = api.task < 5 ? t1 : t2;
    const pl = (m, a, b, c) => m % 10 === 1 && m % 100 !== 11 ? a : m % 10 >= 2 && (m % 100 < 10 || m % 100 > 20) ? b : c;
    const COL = ['#e53935', '#1e88e5', '#43a047', '#f2b600', '#8e24aa', '#fb8c00', '#00a3b8', '#e2457f'];
    const rnd = Math.random; // kodas kaskart naujas, kad pakartojus užduotį jis nebūtų žinomas
    const secret = [];
    while (secret.length < P) { const c = Math.floor(rnd() * K); if (rep || !secret.includes(c)) secret.push(c); }
    const kd = Math.min(40, Math.floor((Math.min(innerWidth * 0.96, 460) - (22 + Math.ceil(P / 2) * 15 + 44 + 18 + 8 * (P + 2))) / P));
    const wrap = h('div', { class: 'kd-w' });
    wrap.style.setProperty('--kd', kd + 'px');
    const rows = [], hist = [];
    let cur = Array(P).fill(-1), slot = 0;
    const peg = (c, extra) => h(extra && extra.btn ? 'button' : 'div', { class: 'kd-p' + (c < 0 ? ' e' : ''), style: c >= 0 ? { background: COL[c] } : null, ...(extra || {}) }, c >= 0 ? String(c + 1) : '');
    for (let i = 0; i < tries; i++) { const r = h('div', { class: 'kd-r' }); rows.push(r); wrap.append(r); }
    const checkBtn = h('button', { class: 'btn', onclick: check }, 'Tikrinti');
    const pal = h('div', { class: 'kd-pal' }, ...[...Array(K)].map((_, c) => { const b = peg(c, { btn: true, 'aria-label': `Spalva ${c + 1}`, onclick: () => put(c) }); return b; }));
    root.append(h('p', { class: 'note', style: { margin: 0, textAlign: 'center' } }, `${P} vietos · ${K} spalvos · ${rep ? 'spalvos gali kartotis' : 'visos spalvos skirtingos'} · ${tries} ${pl(tries, 'bandymas', 'bandymai', 'bandymų')}`),
      wrap, pal, h('div', { class: 'row' }, h('button', { class: 'btn alt', onclick: () => erase() }, 'Trinti'), checkBtn));
    function score(g) {
      let b = 0, w = 0; const ca = Array(K).fill(0), cb = Array(K).fill(0);
      g.forEach((c, i) => { if (c === secret[i]) b++; else { ca[c]++; cb[secret[i]]++; } });
      for (let c = 0; c < K; c++) w += Math.min(ca[c], cb[c]);
      return [b, w];
    }
    function fbEl(b, w) {
      const f = h('div', { class: 'kd-fb', style: { gridTemplateColumns: `repeat(${Math.ceil(P / 2)},12px)` }, 'aria-label': `${b} teisingose vietose, ${w} ne vietose` });
      for (let i = 0; i < P; i++) f.append(h('i', { class: i < b ? 'b' : i < b + w ? '' : 'n' }));
      return f;
    }
    function draw() {
      rows.forEach((r, i) => {
        r.innerHTML = ''; r.className = 'kd-r' + (i === hist.length && !api.ended ? ' cur' : '');
        r.append(h('span', { class: 'no' }, i + 1));
        if (i < hist.length) {
          const [g, b, w] = hist[i];
          g.forEach(c => r.append(peg(c)));
          r.append(fbEl(b, w), h('span', { class: 'kd-ft' }, `●${b} ○${w}`));
        } else if (i === hist.length && !api.ended) {
          cur.forEach((c, k) => { const p = peg(c, { btn: true, 'aria-label': `Vieta ${k + 1}`, onclick: () => { if (slot === k && cur[k] >= 0) cur[k] = -1; slot = k; draw(); } }); if (k === slot) p.classList.add('sel'); r.append(p); });
        } else for (let k = 0; k < P; k++) r.append(peg(-1));
      });
      checkBtn.disabled = cur.includes(-1) || api.ended;
      api.status(`Bandymas ${Math.min(hist.length + 1, tries)} iš ${tries}`);
    }
    function put(c) {
      if (api.ended) return;
      if (!rep && cur.includes(c) && cur[slot] !== c) { api.toast('Šiame lygyje spalvos nesikartoja'); return; }
      cur[slot] = c;
      const nx = cur.findIndex((v, k) => v < 0 && k > slot), any = cur.indexOf(-1);
      slot = nx >= 0 ? nx : any >= 0 ? any : slot;
      draw();
    }
    function erase() {
      if (api.ended) return;
      if (cur[slot] < 0 && slot > 0) slot--;
      cur[slot] = -1; draw();
    }
    function check() {
      if (api.ended || cur.includes(-1)) return;
      const [b, w] = score(cur);
      hist.push([cur.slice(), b, w]);
      cur = Array(P).fill(-1); slot = 0;
      if (b === P) { api.win(`Kodas įmintas per ${hist.length} ${pl(hist.length, 'bandymą', 'bandymus', 'bandymų')}!`, hist.length); return draw(); }
      if (hist.length >= tries) {
        api.lose(`Bandymai baigėsi. Slaptas kodas: ${secret.map(c => c + 1).join(' – ')}.`);
        draw();
        wrap.append(h('div', { class: 'kd-r' }, h('span', { class: 'no' }, '★'), ...secret.map(c => peg(c))));
        return;
      }
      draw();
    }
    api.key(e => {
      if (e.target.closest && e.target.closest('input,select,textarea')) return;
      if (/^[1-9]$/.test(e.key) && +e.key <= K) { e.preventDefault(); put(+e.key - 1); }
      else if (e.key === 'Backspace') { e.preventDefault(); erase(); }
      else if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); check(); }
      else if (e.key === 'ArrowLeft') { slot = Math.max(0, slot - 1); draw(); }
      else if (e.key === 'ArrowRight') { slot = Math.min(P - 1, slot + 1); draw(); }
    });
    draw();
  }
});
