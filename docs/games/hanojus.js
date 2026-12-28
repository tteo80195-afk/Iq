/* Hanojaus bokštai. */
IQ.register({
  id: 'hanojus',
  name: 'Hanojaus bokštai',
  cat: 'logika',
  desc: 'Surink visus diskus ant dešiniojo strypo kuo mažiau ėjimų.',
  skill: 'Rekursinis planavimas',
  rules: `<p>Perkelk visus diskus nuo kairiojo strypo ant dešiniojo. Vienu ėjimu galima perkelti tik vieną viršutinį diską, o didesnio disko negalima dėti ant mažesnio.</p>
  <ul><li>Spustelėk strypą, iš kurio imsi diską, tada strypą, ant kurio dėsi (arba nutempk).</li>
  <li>Klaviatūra: 1, 2, 3 — strypų pasirinkimas, Esc — atšaukti pasirinkimą.</li></ul>
  <p>Mažiausias galimas ėjimų skaičius su n diskų yra 2<sup>n</sup>−1. Kiekviena užduotis turi ėjimų ribą (minimumas + nedidelė atsarga); jei į ją nebeįmanoma tilpti, užduotis nepavyksta. Nuo 4 lygio diskai iš pradžių išmėtyti po visus strypus — vis tiek reikia surinkti visus ant dešiniojo.</p>
  <p>Rezultatas — ėjimų skaičius (mažiau — geriau).</p>`,
  lowerBetter: true,
  unit: 'ėj.',
  icon: '<path d="M4 34h32M10 34V12M20 34V12M30 34V12"/><rect x="4" y="28" width="12" height="4" rx="2" fill="currentColor"/><rect x="6" y="22" width="8" height="4" rx="2" fill="currentColor"/><rect x="25" y="28" width="10" height="4" rx="2"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('hanojus', `.hn-b{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:min(94vw,600px);padding:10px 8px 0;background:var(--card);border:1px solid var(--line);border-radius:16px;touch-action:none;user-select:none;-webkit-user-select:none}
      .hn-p{position:relative;display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-start;border:0;background:transparent;padding:0 0 12px;border-radius:12px;min-height:var(--hn-h)}
      .hn-p::before{content:'';position:absolute;bottom:12px;left:50%;width:8px;margin-left:-4px;height:calc(100% - 22px);background:var(--muted);border-radius:4px 4px 0 0;opacity:.6}
      .hn-p::after{content:'';position:absolute;bottom:0;left:4%;right:4%;height:12px;background:var(--muted);border-radius:6px;opacity:.75}
      .hn-p.sel{background:var(--brand2)}
      .hn-p.tgt{background:color-mix(in srgb,var(--good) 14%,transparent)}
      .hn-d{position:relative;z-index:1;height:var(--hn-dh);border-radius:999px;margin-top:2px;transition:transform .15s;box-shadow:inset 0 -4px 0 rgba(0,0,0,.18);display:grid;place-items:center;font-size:12px;font-weight:700;color:rgba(0,0,0,.55)}
      .hn-p.sel .hn-d:last-child{transform:translateY(-14px)}`);
    // lygis: [diskų sk., atsitiktinė pradinė padėtis?, atsarga virš minimumo (užd. 0 → 9)]
    const [n, scattered, s0, s1] = [[3, 0, 8, 4], [4, 0, 6, 3], [5, 0, 4, 1], [5, 1, 4, 1], [6, 1, 2, 0], [7, 1, 1, 0]][api.level];
    const slack = Math.round(s0 + (s1 - s0) * api.task / 9);
    const rnd = IQ.seeded(api.seed);
    const pos = [0]; // pos[d] — strypas, ant kurio diskas d (1 — mažiausias)
    function dist(k, tgt) { // mažiausias ėjimų sk. diskams 1..k atsidurti ant tgt
      if (!k) return 0;
      if (pos[k] === tgt) return dist(k - 1, tgt);
      return dist(k - 1, 3 - pos[k] - tgt) + 2 ** (k - 1);
    }
    if (scattered) {
      do { for (let d = 1; d <= n; d++) pos[d] = Math.floor(rnd() * 3); }
      while (pos[n] === 2 || dist(n, 2) < 0.6 * (2 ** n - 1));
    } else for (let d = 1; d <= n; d++) pos[d] = 0;
    const pegs = [[], [], []];
    for (let d = n; d >= 1; d--) pegs[pos[d]].push(d);
    const min = dist(n, 2), limit = min + slack;
    const sync = () => pegs.forEach((pg, i) => pg.forEach(d => pos[d] = i));
    const pl = m => 'ėjim' + (m % 10 === 1 && m % 100 !== 11 ? 'ą' : m % 10 >= 2 && (m % 100 < 10 || m % 100 > 20) ? 'us' : 'ų');
    let sel = null, moves = 0, freshSel = false;
    const dh = Math.min(30, Math.floor(260 / n));
    const board = h('div', { class: 'hn-b' });
    board.style.setProperty('--hn-dh', dh + 'px');
    board.style.setProperty('--hn-h', (n * (dh + 2) + 54) + 'px');
    const pegEls = [0, 1, 2].map(i => h('button', { class: 'hn-p', 'data-p': i, 'aria-label': `Strypas ${i + 1}` }));
    board.append(...pegEls);
    root.append(board, h('p', { class: 'note', style: { margin: 0, textAlign: 'center' } }, `Mažiausiai reikia ${min} ${pl(min)}. Tikslas: ne daugiau kaip ${limit} ${pl(limit)}.`));
    function draw() {
      pegEls.forEach((el, i) => {
        el.innerHTML = '';
        el.classList.toggle('sel', sel === i);
        const top = pegs[i][pegs[i].length - 1];
        el.classList.toggle('tgt', sel !== null && sel >= 0 && sel !== i && (!top || top > pegs[sel][pegs[sel].length - 1]));
        pegs[i].forEach(d => el.append(h('div', { class: 'hn-d', style: { width: (28 + 70 * d / n) + '%', background: `hsl(${(d - 1) * 300 / n} 75% 58%)` } }, d)));
      });
      api.status(`Ėjimai: ${moves} / ${limit} · Minimumas: ${min}`);
    }
    function move(a, b) {
      const d = pegs[a][pegs[a].length - 1], t = pegs[b][pegs[b].length - 1];
      if (t && t < d) { api.toast('Didesnio disko negalima dėti ant mažesnio'); return; }
      pegs[b].push(pegs[a].pop()); moves++; sync();
    }
    function choose(i, fromDown) {
      if (api.ended || i == null || sel === -1) return;
      if (sel === null) { if (pegs[i].length) { sel = i; freshSel = fromDown; } }
      else if (sel === i) { if (!fromDown || !freshSel) sel = null; freshSel = false; }
      else { move(sel, i); sel = null; }
      draw();
      if (pegs[2].length === n && !api.ended) {
        sel = -1; // blokuoja tolesnius ėjimus
        api.after(200, () => api.win(moves === min ? `Tobula! Bokštas surinktas per ${moves} ${pl(moves)} — mažiausiu įmanomu skaičiumi.` : `Bokštas surinktas per ${moves} ${pl(moves)} (minimumas ${min}).`, moves));
      } else if (moves + dist(n, 2) > limit && !api.ended) {
        sel = -1;
        api.after(200, () => api.lose(`Ribos (${limit} ėj.) nebeįmanoma išlaikyti: atlikta ėjimų — ${moves}, iki tikslo reikia dar bent ${dist(n, 2)}.`));
      }
    }
    const pegAt = (x, y) => { const el = document.elementFromPoint(x, y); const p = el && el.closest('.hn-p'); return p && board.contains(p) ? +p.dataset.p : null; };
    let downPeg = null;
    board.addEventListener('pointerdown', e => {
      downPeg = pegAt(e.clientX, e.clientY);
      if (downPeg !== null && sel === null) choose(downPeg, true);
      else freshSel = false;
    });
    board.addEventListener('pointerup', e => {
      if (downPeg === null) return;
      const up = pegAt(e.clientX, e.clientY);
      downPeg = null;
      if (up === null || sel === null || sel === -1) return;
      choose(up, up === sel);
    });
    board.addEventListener('click', e => { if (e.detail === 0) { const p = e.target.closest('.hn-p'); if (p) choose(+p.dataset.p, false); } });
    api.key(e => {
      if (['1', '2', '3'].includes(e.key)) choose(+e.key - 1, false);
      else if (e.key === 'Escape' && sel !== -1) { sel = null; draw(); }
    });
    draw();
  }
});
