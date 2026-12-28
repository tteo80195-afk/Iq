/* Seka — Simon tipo spalvų ir garsų sekos atmintis. */
IQ.register({
  id: 'seka',
  name: 'Seka',
  cat: 'atmintis',
  desc: 'Stebėk, kaip mirksi spalvoti laukeliai, ir pakartok vis ilgėjančią seką.',
  skill: 'Sekos atmintis',
  rules: '<p>Kompiuteris uždega laukelius tam tikra tvarka (su garsu). Kai pasirodo „Tavo eilė“, spausk tuos pačius laukelius ta pačia tvarka. Kiekviename raunde seka pailgėja vienu laukeliu. Suklydus žaidimas baigiasi. Rezultatas — ilgiausia teisingai pakartota seka; užduotis įveikta, jei pasieki tikslą.</p><p>Klaviatūra: skaičiai 1–4 (1–6, 1–9 — iš kairės į dešinę, iš viršaus žemyn). Lygiai: 1 lygis — 4 laukeliai, tikslas 5; 2 lygis — 4, tikslas 7; 3 lygis — 4 greičiau, tikslas 9; 4 lygis — 6 laukeliai, tikslas 9; 5 lygis — 9 laukeliai, tikslas 9; 6 lygis — 9 laukeliai greitai, tikslas 10. Kiekvienoje paskesnėje lygio užduotyje seka rodoma šiek tiek greičiau.</p>',
  unit: 'ilg.',
  icon: '<path d="M20 5a15 15 0 0 1 15 15H20z" fill="currentColor"/><path d="M5 20A15 15 0 0 1 20 5v15z"/><path d="M20 35A15 15 0 0 1 5 20h15z"/><path d="M35 20a15 15 0 0 1-15 15V20z"/>',
  start(root, api) {
    const { h } = IQ;
    IQ.css('seka', `
      .seka-g{display:grid;gap:12px;width:min(88vw,400px);aspect-ratio:1;touch-action:manipulation;user-select:none}
      .seka-p{border:0;border-radius:18px;background:var(--pc);opacity:.32;transition:opacity .12s,transform .12s,box-shadow .12s;padding:0;font-weight:800;font-size:20px;color:rgba(255,255,255,.85)}
      .seka-p.on{opacity:1;transform:scale(1.04);box-shadow:0 0 0 4px var(--card),0 0 24px var(--pc)}
      .seka-g.wait .seka-p{cursor:default}
      .seka-m{font-size:20px;font-weight:600;min-height:1.6em;text-align:center}`);
    const L = api.level;
    const n = [4, 4, 4, 6, 9, 9][L];
    const speed = Math.round([700, 580, 480, 460, 440, 360][L] * (1 - 0.1 * api.task / 9));
    const target = [5, 7, 9, 9, 9, 10][L], cap = target + 6;
    const COLS = ['#e5484d', '#1f7aec', '#20a464', '#f0b000', '#9b5de5', '#0fb5b5', '#ff5fa8', '#f07020', '#6b7a99'];
    const FREQ = [262, 330, 392, 523, 587, 659, 440, 784, 880];
    let ctx = null, seq = [], pos = 0, input = false, best = 0;

    function tone(i, ms) {
      if (!ctx) return;
      try {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
        o.type = 'triangle'; o.frequency.value = FREQ[i];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + ms / 1000 + 0.05);
      } catch (e) { /* be garso */ }
    }
    const grid = h('div', { class: 'seka-g wait', style: { gridTemplateColumns: `repeat(${n === 4 ? 2 : 3},1fr)`, aspectRatio: n === 6 ? '3/2' : '1', width: n === 6 ? 'min(92vw,480px)' : '' } });
    const msg = h('div', { class: 'seka-m' });
    const pads = COLS.slice(0, n).map((c, i) => {
      const p = h('button', { class: 'seka-p', 'aria-label': 'Laukelis ' + (i + 1), onpointerdown: e => { e.preventDefault(); press(i); } }, String(i + 1));
      p.style.setProperty('--pc', c);
      p.addEventListener('click', e => { if (e.detail === 0) press(i); }); // klaviatūros Enter
      grid.append(p); return p;
    });
    function light(i, ms) {
      pads[i].classList.add('on'); tone(i, ms);
      api.after(ms, () => pads[i].classList.remove('on'));
    }
    function round() {
      seq.push(IQ.rand(n)); pos = 0; input = false;
      grid.classList.add('wait');
      msg.textContent = 'Stebėk…';
      api.status(`Raundas ${seq.length} · Geriausia: ${best} · Tikslas: ${target}`);
      const step = Math.max(speed * 0.8, speed - seq.length * 6);
      seq.forEach((p, k) => api.after(600 + k * step * 1.45, () => light(p, step)));
      api.after(600 + seq.length * step * 1.45, () => { input = true; grid.classList.remove('wait'); msg.textContent = 'Tavo eilė'; });
    }
    function press(i) {
      if (!input || api.ended) return;
      light(i, 220);
      if (i !== seq[pos]) {
        input = false; grid.classList.add('wait');
        pads[seq[pos]].classList.add('on');
        msg.textContent = 'Klaida! Reikėjo šio laukelio.';
        api.status(`Geriausia seka: ${best}`);
        api.after(1300, () => {
          const t = `Ilgiausia teisingai pakartota seka: ${best}.`;
          best >= target ? api.win(t, best) : api.lose(t + ` Tikslas — ${target}.`, best);
        });
        return;
      }
      pos++;
      if (pos === seq.length) {
        input = false; best = seq.length; grid.classList.add('wait');
        if (best >= cap) { msg.textContent = 'Nuostabu!'; api.after(700, () => api.win(`Pakartojai ${best} ilgio seką be klaidų!`, best)); return; }
        msg.textContent = best === target ? 'Tikslas pasiektas! Tęsk rekordui.' : 'Teisingai!';
        api.after(800, round);
      }
    }
    api.key(e => {
      const d = +e.key;
      if (d >= 1 && d <= n && !e.repeat) { e.preventDefault(); press(d - 1); }
    });
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { ctx = new AC(); ctx.resume && ctx.resume().catch(() => {}); } } catch (e) { ctx = null; }
      intro.remove(); root.append(msg, grid); round();
    } }, 'Pradėti');
    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, `Stebėk mirksinčius laukelius (${n}) ir pakartok seką. Kiekvieną raundą ji pailgėja.`),
      h('p', null, h('b', null, `Tikslas: pakartoti ${target} ilgio seką.`)), go);
    root.append(intro);
    api.status(`${n} laukeliai · Tikslas: ${target}`);
    go.focus({ preventScroll: true });
    return () => { if (ctx) try { ctx.close(); } catch (e) {} };
  }
});
