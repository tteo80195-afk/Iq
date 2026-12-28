/* Kiek taškų? — greitas kiekio suvokimas (subitizacija ir įvertinimas). */
IQ.register({
  id: 'taskeliai',
  name: 'Kiek taškų?',
  cat: 'demesys',
  desc: 'Taškai sublyksi akimirkai — kuo greičiau pasakyk, kiek jų buvo.',
  skill: 'Kiekio suvokimas',
  rules: '<p>Trumpam parodoma taškų grupė. Pasirink, kiek taškų buvo, kuo greičiau. 1 ir 2 lygiuose taškų iki 9 (atsakyk mygtukais arba klavišais 1–9), aukštesniuose taškų daugiau, o atsakymas renkamas iš 4 variantų (klavišai 1–4) — kuo aukštesnis lygis, tuo variantai artimesni vienas kitam.</p><p>15 raundų. Už teisingą atsakymą gauni 10 taškų ir iki 10 premijinių už greitį. Sunkumas (rodymo laikas, tikslas): 1 lygis — iki 6 taškų, 0,9 s, 12/15; 2 lygis — iki 9 taškų, 0,7 s, 12/15; 3 lygis — 0,6 s, 11/15; 4 lygis — 0,5 s, 11/15; 5 lygis — 0,4 s, 10/15; 6 lygis — iki 25 taškų, 0,3 s, 10/15. Paskesnėse lygio užduotyse taškai rodomi trumpiau.</p>',
  unit: 'tšk.',
  icon: '<rect x="4" y="4" width="32" height="32" rx="4"/><circle cx="13" cy="13" r="3" fill="currentColor"/><circle cx="27" cy="12" r="3" fill="currentColor"/><circle cx="20" cy="21" r="3" fill="currentColor"/><circle cx="12" cy="28" r="3" fill="currentColor"/><circle cx="28" cy="28" r="3" fill="currentColor"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('taskeliai', `
      .taskeliai-a{width:min(90vw,420px);aspect-ratio:4/3;background:var(--card);border:2px solid var(--line);border-radius:16px;display:grid;place-items:center;overflow:hidden}
      .taskeliai-a svg{width:100%;height:100%;display:block}
      .taskeliai-x{font-size:40px;color:var(--muted);font-weight:300}
      .taskeliai-f{font-size:28px;font-weight:800}
      .taskeliai-b{display:grid;gap:8px;width:min(90vw,420px);touch-action:manipulation}
      .taskeliai-b button{min-height:52px;font-size:22px}
      .taskeliai-b button.ok{background:var(--good);color:#fff}.taskeliai-b button.no{background:var(--bad);color:#fff}`);
    const L = api.level;
    // min–max taškų, rodymo laikas, variantų žingsnis (dalis nuo atsakymo; 0 = mygtukai 1–9), tikslas
    const LV = [[1, 6, 900, 0, 12], [1, 9, 700, 0, 12], [5, 12, 600, 0.25, 11], [8, 16, 500, 0.2, 11], [10, 20, 400, 0.15, 10], [12, 25, 300, 0.1, 10]][L];
    const [MIN, MAX, , W, GOAL] = LV, MS = Math.round(LV[2] * (1 - 0.15 * api.task / 9));
    const ROUNDS = 15, many = W > 0;
    let rnd = 0, correct = 0, pts = 0, rts = [], ans = null, t0 = 0, opts = [], accept = false;

    const area = h('div', { class: 'taskeliai-a' });
    const bar = h('div', { class: 'taskeliai-b', style: { gridTemplateColumns: many ? 'repeat(2,1fr)' : 'repeat(3,1fr)' } });
    const stat = () => api.status(`Raundas ${Math.min(rnd, ROUNDS)}/${ROUNDS} · Teisingai: ${correct} (tikslas ${GOAL}) · ${pts} tšk.`);

    function dots(n, r = n > 14 ? 11 : 14) {
      const W = 400, H = 300, pts2 = [];
      for (let tries = 0; pts2.length < n && tries < 5000; tries++) {
        const x = r + 6 + Math.random() * (W - 2 * r - 12), y = r + 6 + Math.random() * (H - 2 * r - 12);
        if (pts2.every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 > (2 * r + 8) ** 2)) pts2.push([x, y]);
      }
      if (pts2.length < n) return dots(n, r - 1);
      return `<svg viewBox="0 0 ${W} ${H}">${pts2.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(r * (0.85 + Math.random() * 0.3)).toFixed(1)}" fill="var(--p2l)"/>`).join('')}</svg>`;
    }
    function options(n) {
      if (!many) return [1, 2, 3, 4, 5, 6, 7, 8, 9];
      // 4 variantai vienodu žingsniu; teisingo vieta atsitiktinė, kad jos nebūtų galima atspėti iš išdėstymo
      const st = Math.max(1, Math.round(n * W));
      let p = IQ.rand(4);
      while (n - p * st < 1) p--;
      return [0, 1, 2, 3].map(k => n + (k - p) * st);
    }
    function next() {
      if (rnd >= ROUNDS) return finish();
      rnd++; stat(); accept = false;
      ans = MIN + IQ.rand(MAX - MIN + 1);
      opts = options(ans);
      bar.innerHTML = '';
      opts.forEach((v, i) => bar.append(h('button', { class: 'btn alt', onclick: () => choose(i) }, (many ? (i + 1) + ')  ' : '') + v)));
      area.innerHTML = '<span class="taskeliai-x">+</span>';
      api.after(600, () => {
        area.innerHTML = dots(ans); t0 = performance.now(); accept = true;
        api.after(MS, () => { if (area.querySelector('svg')) area.innerHTML = ''; });
      });
    }
    function choose(i) {
      if (!accept || api.ended || i >= opts.length) return;
      accept = false;
      const rt = performance.now() - t0, v = opts[i], ok = v === ans;
      bar.children[i].classList.add(ok ? 'ok' : 'no');
      if (!ok) bar.children[opts.indexOf(ans)].classList.add('ok');
      if (ok) { correct++; rts.push(rt); pts += 10 + Math.round(Math.max(0, Math.min(10, (3000 - rt) / 240))); }
      area.innerHTML = `<span class="taskeliai-f" style="color:var(${ok ? '--good' : '--bad'})">${ok ? 'Teisingai' : 'Buvo ' + ans} · ${(rt / 1000).toFixed(2).replace('.', ',')} s</span>`;
      stat();
      api.after(ok ? 700 : 1200, next);
    }
    function finish() {
      const avg = rts.length ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : 0;
      const t = `Teisingai ${correct}/${ROUNDS} (${Math.round(correct / ROUNDS * 100)} %)` + (avg ? `, vidutinis atsakymo laikas ${(avg / 1000).toFixed(2).replace('.', ',')} s.` : '.');
      correct >= GOAL ? api.win(t, pts) : api.lose(t + ` Tikslas — bent ${GOAL} teisingų.`, pts);
    }
    api.key(e => {
      const d = +e.key;
      if (d >= 1 && d <= 9) { e.preventDefault(); choose(d - 1); }
    });
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      intro.remove(); root.append(area, bar); next();
    } }, 'Pradėti');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, `Taškai pasirodys tik ${(MS / 1000).toFixed(2).replace('.', ',')} s. Kuo greičiau pasirink, kiek jų buvo. 15 raundų.`),
      h('p', null, h('b', null, `Tikslas: bent ${GOAL} teisingų atsakymų iš 15.`)), go);
    root.append(intro);
    api.status(`${ROUNDS} raundų · Tikslas: ${GOAL}/15`);
    go.focus({ preventScroll: true });
  }
});
