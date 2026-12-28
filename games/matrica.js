/* Raštų atmintis — įsimink nušvitusių langelių raštą. */
IQ.register({
  id: 'matrica',
  name: 'Raštų atmintis',
  cat: 'atmintis',
  desc: 'Tinklelyje trumpam nušvinta langeliai — įsimink raštą ir atkurk jį.',
  skill: 'Erdvinė atmintis',
  rules: '<p>Trumpam nušvinta keli tinklelio langeliai. Kai jie užgęsta, spausk visus tuos pačius langelius (tvarka nesvarbi). Teisingai atkūrus raštą, kitame raunde langelių daugėja, o tinklelis palaipsniui didėja. Paspaudus netinkamą langelį prarandama gyvybė, parodomas teisingas raštas, o kitame raunde langelių vienu mažiau. Turi 3 gyvybes.</p><p>Žaidimas baigiasi praradus visas gyvybes arba po 14 raundų. Rezultatas — didžiausias teisingai atkurtas langelių skaičius. Tikslai: 1 lygis — 5 langeliai (pradžia nuo 3), 2 lygis — 6, 3 lygis — 7 (tinklelis nuo 4×4), 4 lygis — 8, 5 lygis — 9 (nuo 5×5), 6 lygis — 11. Aukštesniuose lygiuose ir paskesnėse užduotyse raštas rodomas trumpiau.</p>',
  unit: 'lang.',
  icon: '<rect x="5" y="5" width="30" height="30" rx="3"/><rect x="9" y="9" width="6" height="6" fill="currentColor"/><rect x="25" y="17" width="6" height="6" fill="currentColor"/><rect x="17" y="25" width="6" height="6" fill="currentColor"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('matrica', `
      .matrica-g{display:grid;gap:6px;width:min(90vw,420px);aspect-ratio:1;touch-action:manipulation;user-select:none;padding:8px;background:var(--card2);border-radius:14px}
      .matrica-c{border:0;padding:0;border-radius:8px;background:var(--card);transition:background .15s,transform .15s}
      .matrica-c.on{background:var(--p2l);transform:scale(.96)}
      .matrica-c.ok{background:var(--good)}
      .matrica-c.bad{background:var(--bad)}
      .matrica-c.show{background:color-mix(in srgb,var(--p2l) 45%,var(--card))}
      .matrica-g.wait .matrica-c{cursor:default}
      .matrica-l{font-size:22px;letter-spacing:4px;color:var(--bad)}`);
    const L = api.level, ROUNDS = 14;
    const minSize = [3, 3, 4, 4, 5, 5][L], s0 = [3, 3, 4, 5, 5, 6][L], target = [5, 6, 7, 8, 9, 11][L];
    const showK = [1.25, 1.1, 1, 0.9, 0.85, 0.75][L] * (1 - 0.1 * api.task / 9);
    let cells = s0, lives = 3, best = 0, size = 0, pat = new Set(), got = new Set(), accept = false, round = 0;
    const grid = h('div', { class: 'matrica-g wait' });
    const top = h('div', { class: 'row' }, h('span', { class: 'matrica-l' }), h('span', { class: 'note' }));
    const msg = h('p', { class: 'info', style: { margin: 0, minHeight: '1.6em', padding: '0 12px' } });
    let btns = [];
    const stat = () => {
      top.firstChild.textContent = '♥'.repeat(lives) + '♡'.repeat(3 - lives);
      api.status(`Raundas ${round}/${ROUNDS} · Langelių: ${cells} · Gyvybės: ${lives} · Geriausia: ${best} · Tikslas: ${target}`);
    };
    function next() {
      round++; accept = false; got = new Set();
      size = Math.min(7, Math.max(minSize, Math.ceil(Math.sqrt(cells * 2.2))));
      grid.innerHTML = ''; grid.className = 'matrica-g wait';
      grid.style.gridTemplateColumns = `repeat(${size},1fr)`;
      btns = [...Array(size * size)].map((_, i) => {
        const b = h('button', { class: 'matrica-c', 'aria-label': 'Langelis ' + (i + 1), onpointerdown: e => { e.preventDefault(); tap(i); } });
        b.addEventListener('click', e => { if (e.detail === 0) tap(i); });
        grid.append(b); return b;
      });
      pat = new Set(IQ.shuffle([...Array(size * size).keys()]).slice(0, cells));
      msg.textContent = 'Įsimink raštą…'; stat();
      const showMs = Math.round((800 + cells * 160) * showK);
      api.after(500, () => pat.forEach(i => btns[i].classList.add('on')));
      api.after(500 + showMs, () => {
        pat.forEach(i => btns[i].classList.remove('on'));
        accept = true; grid.classList.remove('wait');
        msg.textContent = `Spausk ${cells} langelius.`;
      });
    }
    function tap(i) {
      if (!accept || api.ended || got.has(i)) return;
      if (pat.has(i)) {
        got.add(i); btns[i].classList.add('on');
        msg.textContent = `Liko ${cells - got.size}.`;
        if (got.size === cells) {
          accept = false; grid.classList.add('wait');
          pat.forEach(j => btns[j].classList.add('ok'));
          best = Math.max(best, cells); cells++;
          msg.textContent = best === target ? 'Tikslas pasiektas! Tęsk rekordui.' : 'Teisingai!'; stat();
          api.after(900, round >= ROUNDS ? done : next);
        }
        return;
      }
      accept = false; grid.classList.add('wait');
      btns[i].classList.add('bad'); lives--;
      pat.forEach(j => { if (!got.has(j)) btns[j].classList.add('show'); });
      msg.textContent = 'Netinkamas langelis!'; stat();
      if (!lives || round >= ROUNDS) api.after(1500, done);
      else {
        if (cells > s0) cells--;
        api.after(1700, next);
      }
    }
    const word = k => k % 10 === 1 && k % 100 !== 11 ? 'langelis' : (k % 10 === 0 || (k % 100 > 10 && k % 100 < 20) ? 'langelių' : 'langeliai');
    function done() {
      const t = `Didžiausias atkurtas raštas: ${best} ${word(best)}. Sužaista raundų: ${round}.`;
      best >= target ? api.win(t, best) : api.lose(t + ` Tikslas — ${target}.`, best);
    }
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      intro.remove(); root.append(top, grid, msg); next();
    } }, 'Pradėti');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, `Įsimink nušvitusių langelių raštą ir atkurk jį. Pradedame nuo ${s0} langelių, turi 3 gyvybes.`),
      h('p', null, h('b', null, `Tikslas: teisingai atkurti ${target} langelių raštą.`)), go);
    root.append(intro);
    api.status(`3 gyvybės · Tikslas: ${target}`);
    go.focus({ preventScroll: true });
  }
});
