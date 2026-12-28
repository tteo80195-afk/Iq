/* Garso aukštis — du tonai: kuris aukštesnis (ar vienodi)? Tono skyrimo slenkstis mažėja su lygiu. */
IQ.register({
  id: 'aukstis',
  name: 'Garso aukštis',
  cat: 'klausa',
  desc: 'Išgirsk du tonus ir pasakyk, kuris aukštesnis — skirtumas vis mažėja.',
  skill: 'Tono skyrimas',
  rules: '<p>Skamba du tonai vienas po kito. Atsakyk, kuris buvo <b>aukštesnis</b>: pirmas ar antras. Nuo 4 lygio kartais tonai būna <b>vienodi</b> — tada spausk „Vienodi“. Kiekvieną kartą tonų aukštis parenkamas atsitiktinai, todėl lygink tik du tonus tarpusavyje.</p>' +
    '<p>Užduotį sudaro 10 (nuo 4 lygio — 12) bandymų; ją įveiki, jei atsakai teisingai bent 8 iš 10 (9 iš 12). Skirtumas matuojamas pustoniais ir centais (1 pustonis = 100 c). Lygiai: 1 lygis — 4→3 pustoniai; 2 lygis — 2,2→1,65; 3 lygis — 1,2→0,9; 4 lygis — 60→45 c ir „vienodi“; 5 lygis — 32→24 c; 6 lygis — 16→10 c. Aukštesniuose lygiuose tonai trumpesni, garsumas šiek tiek kinta, o pakartoti galima vis mažiau kartų.</p>' +
    '<p>Valdymas: mygtukai arba klavišai <b>1</b> (pirmas), <b>2</b> (antras), <b>3</b> (vienodi), <b>R</b> — klausyti dar kartą. Rekomenduojamos ausinės ir rami aplinka.</p>',
  unit: '%',
  icon: '<path d="M6 30h10M24 14h10"/><path d="M20 32V8M14 14l6-6 6 6"/>',
  brain: {
    r: ['temporal'], a: 'ga',
    about: 'Žaidimas lavina tono aukščio skyrimą — gebėjimą pastebėti vis mažesnį dviejų garsų dažnio skirtumą. Toks skyrimas siejamas su pirmine ir antrine klausos žieve smilkininėje skiltyje, ypač dešiniajame pusrutulyje, kur apdorojamas garsų aukštis ir melodija. Tyrimai rodo, kad tono skyrimo slenkstis treniruojant mažėja, o geresnė klausos skiriamoji geba siejama su lengvesniu užsienio kalbų intonacijų, muzikos ir kalbos triukšme suvokimu.',
    tip: 'Nebandyk prisiminti, kaip aukštai skambėjo tonai — klausyk krypties: ar antras garsas „kyla“, ar „leidžiasi“ nuo pirmo. Jei abejoji, tyliai pakartok abu tonus balsu mintyse.'
  },
  start(root, api) {
    const { h } = IQ;
    IQ.css('aukstis', `
      .au-wrap{width:min(520px,94vw);display:flex;flex-direction:column;align-items:center;gap:14px}
      .au-tones{display:flex;gap:clamp(24px,10vw,70px);justify-content:center;height:170px;align-items:center}
      .au-t{width:clamp(84px,26vw,110px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:34px;font-weight:800;background:var(--card2);color:var(--muted);border:3px solid var(--line);transition:transform .35s,background .15s,color .15s,box-shadow .15s}
      .au-t.on{background:var(--c,var(--brand));color:#fff;border-color:transparent;box-shadow:0 0 0 6px color-mix(in srgb,var(--c,var(--brand)) 25%,transparent);transform:scale(1.08)}
      .au-t.hi{background:color-mix(in srgb,var(--good) 25%,var(--card));color:var(--ink);border-color:var(--good)}
      .au-ans{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:10px;width:100%;touch-action:manipulation}
      .au-ans .btn{min-height:58px;font-size:17px;line-height:1.15;padding:8px}
      .au-msg{min-height:1.6em;font-weight:600;font-size:18px;text-align:center}
      .au-msg.good{color:var(--good)}.au-msg.bad{color:var(--bad)}
      .au-dots{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
      .au-dots i{width:14px;height:14px;border-radius:50%;background:var(--card2);border:1.5px solid var(--line)}
      .au-dots i.g{background:var(--good);border-color:var(--good)}.au-dots i.b{background:var(--bad);border-color:var(--bad)}
      .au-dots i.cur{outline:2px solid var(--c,var(--brand));outline-offset:2px}`);
    const L = api.level, T = api.task;
    const CENTS = [[400, 300], [220, 165], [120, 90], [60, 45], [32, 24], [16, 10]][L];
    const cents = Math.round(CENTS[0] + (CENTS[1] - CENTS[0]) * T / 9);
    const same = L >= 3;                       // ar yra atsakymas „vienodi“
    const N = same ? 12 : 10, need = same ? 9 : 8;
    const DUR = [0.5, 0.5, 0.45, 0.4, 0.35, 0.3][L], GAP = 0.35;
    const REPLAYS = [Infinity, Infinity, 4, 3, 1, 0][L];
    const rove = L >= 3;                       // garsumo svyravimas, kad nebūtų užuominos
    const fmtD = d => d >= 100 ? (d / 100).toFixed(d % 100 ? (d % 10 ? 2 : 1) : 0).replace('.', ',') + ' pust.' : d + ' c';
    // subalansuota tvarka: po lygiai „pirmas“ ir „antras“, nuo IQ 120 — 3 poros vienodų
    const order = IQ.shuffle(same ? [2, 2, 2, 0, 0, 0, 0, 1, 1, 1, 1, IQ.rand(2)] : [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]);
    let ctx = null, trial = -1, correct = 0, replays = REPLAYS, phase = 'intro', cur = null, res = [];

    function audioInit() {
      try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
      catch (e) { ctx = null; return false; }
    }
    function tone(f, at, dur, vol) {
      if (!ctx) return;
      try {
        const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015);
        g.gain.setValueAtTime(vol, t + dur - 0.05); g.gain.linearRampToValueAtTime(0, t + dur);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
      } catch (e) { /* be garso */ }
    }

    const t1 = h('div', { class: 'au-t' }, '1'), t2 = h('div', { class: 'au-t' }, '2');
    const msg = h('div', { class: 'au-msg', 'aria-live': 'polite' });
    const labels = same ? ['Pirmas aukštesnis', 'Antras aukštesnis', 'Vienodi'] : ['Pirmas aukštesnis', 'Antras aukštesnis'];
    const ansB = labels.map((t, i) => h('button', { class: 'btn', onclick: () => answer(i) }, t));
    const ans = h('div', { class: 'au-ans', style: { '--n': labels.length } }, ansB);
    const repB = h('button', { class: 'btn alt', onclick: replay }, '');
    const dots = h('div', { class: 'au-dots', 'aria-hidden': 'true' }, Array.from({ length: N }, () => h('i')));
    const game = h('div', { class: 'au-wrap' }, h('div', { class: 'au-tones' }, t1, t2), msg, ans, repB, dots);
    root._state = { get phase() { return phase; }, get trial() { return trial; }, get correct() { return correct; }, get cur() { return cur; }, N, need, cents, get audio() { return !!ctx; } };

    function setBtns(on) { ansB.forEach(b => b.disabled = !on); repB.disabled = !on || replays <= 0; }
    function repLabel() { repB.textContent = REPLAYS === Infinity ? '↻ Klausyti dar' : `↻ Klausyti dar (${replays})`; repB.style.display = REPLAYS ? '' : 'none'; }
    function status() { api.status(`Bandymas ${trial + 1}/${N} · Teisingai ${correct} · Skirtumas ${fmtD(cents)} · Tikslas ${need}/${N}`); }

    function play() {
      phase = 'play'; setBtns(false); t1.className = 'au-t'; t2.className = 'au-t';
      t1.style.transform = t2.style.transform = '';
      msg.className = 'au-msg'; msg.textContent = 'Klausyk…';
      const at0 = 0.25, at1 = at0 + DUR + GAP;
      tone(cur.f[0], at0, DUR, cur.v[0]); tone(cur.f[1], at1, DUR, cur.v[1]);
      api.after(at0 * 1000, () => t1.classList.add('on'));
      api.after((at0 + DUR) * 1000, () => t1.classList.remove('on'));
      api.after(at1 * 1000, () => t2.classList.add('on'));
      api.after((at1 + DUR) * 1000, () => {
        t2.classList.remove('on'); phase = 'answer'; setBtns(true);
        msg.textContent = same ? 'Kuris aukštesnis? O gal vienodi?' : 'Kuris tonas aukštesnis?';
      });
    }
    function next() {
      trial++;
      if (trial >= N) return finish();
      [...dots.children].forEach((d, i) => d.classList.toggle('cur', i === trial));
      const base = 250 * Math.pow(800 / 250, Math.random());       // atsitiktinis aukštis 250–800 Hz
      const r = Math.pow(2, cents / 2400);                          // pusė skirtumo į kiekvieną pusę
      const kind = order[trial];                                    // 0 — pirmas aukštesnis, 1 — antras, 2 — vienodi
      const f = kind === 2 ? [base, base] : kind === 0 ? [base * r, base / r] : [base / r, base * r];
      const v = [0, 1].map(() => 0.22 * (rove ? 0.75 + 0.25 * Math.random() : 1));
      cur = { f, v, kind };
      status(); play();
    }
    function replay() {
      if (phase !== 'answer' || replays <= 0) return;
      replays--; repLabel(); play();
    }
    function answer(i) {
      if (phase !== 'answer') return;
      phase = 'fb'; setBtns(false);
      const ok = i === cur.kind; if (ok) correct++;
      res.push(ok);
      dots.children[trial].classList.add(ok ? 'g' : 'b');
      const what = cur.kind === 2 ? 'Tonai buvo vienodi.' : `Aukštesnis buvo ${cur.kind === 0 ? 'pirmas' : 'antras'}.`;
      msg.className = 'au-msg ' + (ok ? 'good' : 'bad');
      msg.textContent = (ok ? 'Teisingai! ' : 'Ne. ') + what;
      if (cur.kind !== 2) { const hi = cur.kind === 0 ? t1 : t2, lo = cur.kind === 0 ? t2 : t1; hi.classList.add('hi'); hi.style.transform = 'translateY(-26px)'; lo.style.transform = 'translateY(26px)'; }
      status();
      api.after(ok ? 900 : 1500, next);
    }
    function finish() {
      phase = 'done';
      const pct = Math.round(correct / N * 100);
      const t = `Teisingai ${correct} iš ${N} (skirtumas ${fmtD(cents)}).`;
      correct >= need ? api.win(t, pct) : api.lose(t + ` Reikėjo bent ${need}.`, pct);
    }
    api.key(e => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === '1' || k === '2' || (k === '3' && same)) { e.preventDefault(); answer(+k - 1); }
      else if (k === 'r') replay();
    });

    const intro = h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px, calc(100% - 20px))' } },
      h('p', null, `Išgirsi du tonus. Pasakyk, kuris aukštesnis${same ? ' arba ar jie vienodi' : ''}. Skirtumas šioje užduotyje: ${fmtD(cents)}`),
      h('p', null, h('b', null, `Tikslas: bent ${need} teisingi atsakymai iš ${N}.`)),
      h('p', { class: 'note' }, 'Rekomenduojamos ausinės. Įsijunk garsą.'));
    const go = h('button', { class: 'btn', style: { fontSize: '20px', padding: '12px 34px' }, onclick: () => {
      if (!audioInit()) { intro.append(h('p', { style: { color: 'var(--bad)', fontWeight: 600 } }, 'Šioje naršyklėje garsas nepasiekiamas. Pabandyk kitą naršyklę arba įrenginį.')); go.disabled = true; return; }
      intro.remove(); root.append(game); repLabel(); next();
    } }, 'Pradėti');
    intro.append(go);
    root.append(intro);
    api.status(`Skirtumas ${fmtD(cents)} · Tikslas ${need}/${N}`);
    go.focus({ preventScroll: true });
    return () => { if (ctx) try { ctx.close(); } catch (e) {} };
  }
});
