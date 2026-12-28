/* Taiklumas — per 30 s pataikyk į judantį taikinį kuo daugiau kartų ir kuo tiksliau. */
IQ.register({
  id: 'taiklumas',
  name: 'Taiklumas',
  cat: 'judesys',
  desc: 'Per 30 sekundžių pataikyk į judantį taikinį kuo daugiau kartų ir neprašauk.',
  skill: 'Judesių tikslumas',
  rules: '<p>Lauke juda taikinys. Spustelėk ar bakstelėk jį — pataikius jis atsiranda kitoje vietoje. Kiekvienas paspaudimas pro šalį yra prašovimas. Žaidimas trunka <b>30 sekundžių</b>.</p>' +
    '<p>Užduotį įveiki, jei surinkai reikiamą pataikymų skaičių <b>ir</b> tikslumas (pataikymai iš visų paspaudimų) ne mažesnis už ribą. Sunkumas (taikinio skersmuo px · greitis px/s · judėjimas · tikslas): 1 lygis — 68 · 70 · tiesiai · 14 pat., 60 %; 2 lygis — 58 · 95 · tiesiai · 16, 65 %; 3 lygis — 50 · 120 · šiek tiek vingiuoja · 18, 70 %; 4 lygis — 42 · 145 · vingiuoja · 19, 75 %; 5 lygis — 34 · 170 · vingiuoja, keičia greitį · 20, 80 %; 6 lygis — 28 · 195 · staigiai vingiuoja, keičia greitį · 21, 85 %. Paskesnėse lygio užduotyse reikia iki 3 pataikymų daugiau, o taikinys šiek tiek greitesnis. Dydžiai nurodyti 480 px pločio laukui; kitokio dydžio ekrane greitis keičiasi proporcingai.</p>' +
    '<p>Valdymas: pelė arba pirštas.</p>',
  unit: 'pat.',
  icon: '<circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="6"/><path d="M20 2v8M20 30v8M2 20h8M30 20h8"/>',
  brain: {
    r: ['cereb', 'parietal'], a: 'gp',
    about: 'Žaidimas lavina akies ir rankos koordinaciją: reikia numatyti, kur bus judantis taikinys, ir tiksliai nukreipti ranką. Judesio tikslumas ir numatymas siejami su smegenėlėmis, kurios lygina numatytą judesį su tikru ir jį taiso, o regimosios erdvės ir rankos koordinavimas — su momenine skiltimi. Kintantis judėjimas verčia nuolat atnaujinti judesio planą. Toks įgūdis praverčia sporte, vairuojant, rašant ranka ir dirbant smulkius darbus.',
    tip: 'Nesivaikyk taikinio — taikyk šiek tiek į priekį jo judėjimo kryptimi ir spausk tik tada, kai esi tikras. Ramus, tolygus judesys duoda daugiau nei skubėjimas.'
  },
  start(root, api) {
    const { h } = IQ;
    IQ.css('taiklumas', `
      .ta-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}
      .ta-time{height:10px;background:var(--card2);border-radius:9px;overflow:hidden}
      .ta-time i{display:block;height:100%;background:var(--c,var(--brand));border-radius:9px;width:100%}
      .ta-cv{display:block;border-radius:14px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair;border:1px solid var(--line)}
      .ta-hud{display:flex;gap:16px;justify-content:center;font-weight:600;flex-wrap:wrap}
      .ta-hud b{font-size:20px}`);
    const L = api.level, T = api.task;
    const P = [
      { r: 34, v: 70, curve: 0, vary: 0, need: 14, acc: 60 },
      { r: 29, v: 95, curve: 0, vary: 0, need: 16, acc: 65 },
      { r: 25, v: 120, curve: 0.9, vary: 0, need: 18, acc: 70 },
      { r: 21, v: 145, curve: 1.6, vary: 0, need: 19, acc: 75 },
      { r: 17, v: 170, curve: 2.4, vary: 0.3, need: 20, acc: 80 },
      { r: 14, v: 195, curve: 3.2, vary: 0.4, need: 21, acc: 85 }][L];
    const NEED = P.need + Math.round(T * 0.3), ACC = P.acc, DUR = 30000;
    const W = Math.round(Math.min(Math.max(root.clientWidth || 340, 280), 600));
    const H = Math.round(W * (W < 500 ? 0.95 : 0.66));
    const sp = W / 480;                                  // greitis proporcingas laukui
    const R = P.r * Math.min(1.1, Math.max(0.85, sp));   // taikinio dydis keičiasi mažiau (pirštui)
    const V = P.v * sp * (1 + 0.012 * T);
    let hits = 0, misses = 0, running = false, stopped = false, t0 = 0, last = 0, fx = [];
    const tg = { x: W / 2, y: H / 2, a: Math.random() * 6.28, w: 0, wt: 0, nextW: 0, ph: Math.random() * 6.28 };

    const cv = h('canvas', { class: 'ta-cv', style: { width: W + 'px', height: H + 'px' }, 'aria-label': 'Taikinių laukas' });
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const timeBar = h('i'); const time = h('div', { class: 'ta-time', style: { width: W + 'px' } }, timeBar);
    const hHits = h('b', null, '0'), hMiss = h('b', null, '0'), hAcc = h('b', null, '—');
    const hud = h('div', { class: 'ta-hud' }, h('span', null, 'Pataikyta: ', hHits, ` / ${NEED}`), h('span', null, 'Prašauta: ', hMiss), h('span', null, 'Tikslumas: ', hAcc));
    const game = h('div', { class: 'ta-wrap' }, hud, time, cv);
    let col = {};
    function colors() {
      // CSS kintamieji gali būti light-dark(...) — drobė jų nesupranta, todėl išsprendžiame per pagalbinį elementą
      const probe = h('i', { style: { display: 'none' } }); root.append(probe);
      const v = n => { probe.style.color = ''; probe.style.color = `var(${n})`; const c = getComputedStyle(probe).color; return c && c !== 'rgba(0, 0, 0, 0)' ? c : ''; };
      col = { bg: v('--card2') || '#e9edf7', line: v('--line') || '#ccc', ring: v('--accent') || '#ff5a3c', mid: v('--card') || '#fff', good: v('--good') || '#15925a', bad: v('--bad') || '#d4342a', ink: v('--ink') || '#121826' };
      probe.remove();
    }
    root._state = { get hits() { return hits; }, get misses() { return misses; }, get running() { return running; }, get target() { return { x: tg.x, y: tg.y, r: R }; }, W, H, NEED, ACC };

    function spawn() {
      const m = R + 4;
      for (let k = 0; k < 20; k++) {
        const x = m + Math.random() * (W - 2 * m), y = m + Math.random() * (H - 2 * m);
        if (Math.hypot(x - tg.x, y - tg.y) > Math.min(W, H) * 0.3) { tg.x = x; tg.y = y; break; }
      }
      tg.a = Math.random() * 6.28; tg.w = 0; tg.wt = 0;
    }
    function step(dt, now) {
      if (P.curve) {
        if (now > tg.nextW) { tg.wt = (Math.random() * 2 - 1) * P.curve; tg.nextW = now + 400 + Math.random() * 800; }
        tg.w += (tg.wt - tg.w) * Math.min(1, dt * 3);
        tg.a += tg.w * dt;
      }
      const v = V * (1 + P.vary * Math.sin(now / 700 + tg.ph));
      tg.x += Math.cos(tg.a) * v * dt; tg.y += Math.sin(tg.a) * v * dt;
      if (tg.x < R) { tg.x = R; tg.a = Math.PI - tg.a; } else if (tg.x > W - R) { tg.x = W - R; tg.a = Math.PI - tg.a; }
      if (tg.y < R) { tg.y = R; tg.a = -tg.a; } else if (tg.y > H - R) { tg.y = H - R; tg.a = -tg.a; }
    }
    function draw(now) {
      g.clearRect(0, 0, W, H);
      g.fillStyle = col.bg; g.fillRect(0, 0, W, H);
      g.strokeStyle = col.line; g.lineWidth = 1;
      for (let x = 40; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let y = 40; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      fx = fx.filter(f => now - f.t < 450);
      for (const f of fx) {
        const k = (now - f.t) / 450; g.globalAlpha = 1 - k;
        if (f.hit) { g.strokeStyle = col.good; g.lineWidth = 3; g.beginPath(); g.arc(f.x, f.y, R * (1 + k), 0, 6.283); g.stroke(); }
        else { g.strokeStyle = col.bad; g.lineWidth = 3; const s = 7; g.beginPath(); g.moveTo(f.x - s, f.y - s); g.lineTo(f.x + s, f.y + s); g.moveTo(f.x + s, f.y - s); g.lineTo(f.x - s, f.y + s); g.stroke(); }
      }
      g.globalAlpha = 1;
      if (!running) return;
      g.fillStyle = col.ring; g.beginPath(); g.arc(tg.x, tg.y, R, 0, 6.283); g.fill();
      g.fillStyle = col.mid; g.beginPath(); g.arc(tg.x, tg.y, R * 0.66, 0, 6.283); g.fill();
      g.fillStyle = col.ring; g.beginPath(); g.arc(tg.x, tg.y, R * 0.33, 0, 6.283); g.fill();
    }
    function hud2() {
      hHits.textContent = hits; hMiss.textContent = misses;
      const n = hits + misses; hAcc.textContent = n ? Math.round(hits / n * 100) + ' %' : '—';
      hAcc.style.color = n && hits / n * 100 < ACC ? 'var(--bad)' : '';
      hHits.style.color = hits >= NEED ? 'var(--good)' : '';
    }
    function loop(now) {
      if (stopped || !root.isConnected) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (running) {
        step(dt, now);
        const left = DUR - (now - t0);
        timeBar.style.width = Math.max(0, left / DUR * 100) + '%';
        api.status(`Liko ${Math.max(0, Math.ceil(left / 1000))} s · Pataikyta ${hits}/${NEED} · Tikslumas ≥ ${ACC} %`);
        if (left <= 0) { finish(); }
      }
      draw(now);
      if (!running && !fx.length) return;   // pasibaigus žaidimui ciklas sustoja
      requestAnimationFrame(loop);
    }
    function shoot(x, y, touch) {
      if (!running) return;
      const now = performance.now();
      if (Math.hypot(x - tg.x, y - tg.y) <= R + (touch ? 5 : 1)) { hits++; fx.push({ x: tg.x, y: tg.y, t: now, hit: true }); spawn(); }
      else { misses++; fx.push({ x, y, t: now, hit: false }); }
      hud2();
    }
    root._shoot = (x, y) => shoot(x, y, false);
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      shoot((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height, e.pointerType === 'touch');
    });
    function finish() {
      running = false;
      const n = hits + misses, acc = n ? Math.round(hits / n * 100) : 0;
      const t = `Pataikyta ${hits} (tikslas ${NEED}), tikslumas ${acc} % (riba ${ACC} %).`;
      api.after(300, () => hits >= NEED && acc >= ACC ? api.win(t, hits) : api.lose(t + (hits < NEED ? ' Per mažai pataikymų.' : ' Per daug prašovimų.'), hits));
    }

    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, 'Per 30 s spustelėk judantį taikinį kuo daugiau kartų. Paspaudimai pro šalį mažina tikslumą.'),
      h('p', null, h('b', null, `Tikslas: bent ${NEED} pataikymų ir tikslumas ne mažesnis kaip ${ACC} %.`)));
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      intro.remove(); root.append(game); colors(); hud2(); api.every(1000, colors); // tema gali pasikeisti žaidžiant
      running = true; t0 = last = performance.now(); spawn();
      requestAnimationFrame(loop);
    } }, 'Pradėti');
    intro.append(go);
    root.append(intro);
    api.status(`30 s · Tikslas ${NEED} pataikymų, tikslumas ≥ ${ACC} %`);
    go.focus({ preventScroll: true });
    return () => { stopped = true; };
  }
});
