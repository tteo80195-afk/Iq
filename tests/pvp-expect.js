// Nepriklausomas laimėtojo nustatymas testams: exp(paskutinio ėjusiojo indeksas, probe rezultatas) → tekstas, kuriuo turi prasidėti „Partija baigta“ langas.
const RB = ['Raudonasis', 'Mėlynasis'];
const win = n => 'Laimėjo ' + n;
module.exports = {
  nim: { exp: last => win(RB[last]) },
  sachmatai: {
    probe: () => { const E = IQ.games.find(g => g.id === 'sachmatai')._eng, P = document.querySelector('#groot')._t.pos;
      return { mate: !E.legal(P).length && E.inCheck(P, P.side), side: P.side }; },
    exp: (last, p) => p.mate ? win(p.side === 1 ? 'Juodieji' : 'Baltieji') : 'Lygiosios' },
  barikada: { exp: last => win(RB[last]),
    // 75 % atvejų — ėjimas, kuris nuveda aukščiausiai (greitesnė partija); kitaip atsitiktinis
    pick: ms => { if (ms[0].length !== 2 || Math.random() > 0.75) return null;
      const G = IQ.games.find(g => g.id === 'barikada')._graph;
      let bi = null, by = -1; ms.forEach((m, i) => { const y = G.NODES[+m[1]().dataset.n].y + Math.random() * 0.5; if (y > by) { by = y; bi = i; } }); return bi; } },
  reversi: {
    probe: () => ({ b: document.querySelectorAll('.rev-d.b').length, w: document.querySelectorAll('.rev-d.w').length }),
    exp: (last, p) => p.b > p.w ? win('Juodieji ' + p.b + ' : ' + p.w) : p.w > p.b ? win('Baltieji ' + p.w + ' : ' + p.b) : 'Lygiosios' },
  keturi: {
    // nepriklausomai: ar paskutinis įmestas žetonas sudaro 4 iš eilės (pagal DOM)
    probe: () => { const cs = [...document.querySelectorAll('.keturi-c')], v = cs.map(c => { const d = c.querySelector('.keturi-d'); return d ? (d.classList.contains('p1') ? 1 : 2) : 0; });
      let w = 0; for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const p = v[r * 7 + c]; if (!p) continue; let k = 1; while (k < 4) { const rr = r + k * dr, cc = c + k * dc; if (rr < 0 || rr > 5 || cc < 0 || cc > 6 || v[rr * 7 + cc] !== p) break; k++; } if (k === 4) w = p; }
      return { w }; },
    exp: (last, p) => p.w ? win(p.w === 1 ? 'Raudonasis' : 'Geltonasis') : 'Lygiosios' },
  gomoku: {
    // nepriklausomai pagal DOM akmenėlius: kas turi 5+ iš eilės
    probe: () => { const N = 15, v = new Array(N * N).fill(0);
      document.querySelectorAll('.gomoku-svg g circle').forEach(c => { v[(+c.getAttribute('cy') - .5) * N + (+c.getAttribute('cx') - .5)] = c.getAttribute('class').includes('p1') ? 1 : 2; });
      let w = 0; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const p = v[r * N + c]; if (!p) continue; let k = 1; while (k < 5) { const rr = r + k * dr, cc = c + k * dc; if (rr < 0 || rr >= N || cc < 0 || cc >= N || v[rr * N + cc] !== p) break; k++; } if (k === 5) w = p; }
      return { w }; },
    exp: (last, p) => p.w ? win(p.w === 1 ? 'Raudonasis' : 'Mėlynasis') : 'Lygiosios' },
  ultimate: {
    // nepriklausomai pagal DOM: laimėtos mažos lentos (perdangos su ✕/◯)
    probe: () => [...document.querySelectorAll('.ultimate-sb')].map(sb => { const o = sb.querySelector('.ultimate-ov'); return !o ? 0 : o.querySelector('.ultimate-x') ? 1 : o.querySelector('.ultimate-o') ? 2 : 3; }),
    exp: (last, sw) => {
      const L3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      for (const p of [1, 2]) if (L3.some(l => l.every(k => sw[k] === p))) return win(p === 1 ? 'Raudonasis' : 'Mėlynasis');
      const a = sw.filter(x => x === 1).length, z = sw.filter(x => x === 2).length;
      return a > z ? win('Raudonasis') : z > a ? win('Mėlynasis') : 'Lygiosios'; } },
  mankala: {
    probe: () => { const t = l => +document.querySelector('.mankala-p[aria-label="' + l + '"] .mankala-n').textContent; return { r: t('Raudonojo sandėlis'), m: t('Mėlynojo sandėlis') }; },
    exp: (last, p) => p.r > p.m ? win('Raudonasis') : p.m > p.r ? win('Mėlynasis') : 'Lygiosios' },
  taskai: {
    probe: () => ({ r: document.querySelectorAll('.taskai-box.o1').length, m: document.querySelectorAll('.taskai-box.o2').length }),
    exp: (last, p) => p.r > p.m ? win('Raudonasis') : p.m > p.r ? win('Mėlynasis') : 'Lygiosios' },
  hex: {
    // nepriklausomai: BFS per DOM langelių spalvas (p1 jungia eilutes, p2 — stulpelius)
    probe: () => { const cs = [...document.querySelectorAll('.hex-c')], n = Math.round(Math.sqrt(cs.length));
      const v = cs.map(c => c.classList.contains('p1') ? 1 : c.classList.contains('p2') ? 2 : 0);
      const conn = p => { const seen = new Set(), q = []; for (let k = 0; k < n; k++) { const i = p === 1 ? k : k * n; if (v[i] === p) { seen.add(i); q.push(i); } }
        while (q.length) { const x = q.shift(), r = x / n | 0, c = x % n; if (p === 1 ? r === n - 1 : c === n - 1) return true;
          for (const [dr, dc] of [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, -1]]) { const rr = r + dr, cc = c + dc, y = rr * n + cc; if (rr >= 0 && rr < n && cc >= 0 && cc < n && v[y] === p && !seen.has(y)) { seen.add(y); q.push(y); } } }
        return false; };
      return { r: conn(1), b: conn(2) }; },
    exp: (last, p) => p.r && !p.b ? win('Raudonasis') : p.b && !p.r ? win('Mėlynasis') : 'BAD' },
  saskes: {
    probe: () => { const E = IQ.games.find(g => g.id === 'saskes')._eng, T = document.querySelector('#groot')._t;
      return { stuck: !E.gen(T.board(), T.side()).length, side: T.side() }; },
    exp: (last, p) => p.stuck ? win(p.side === 1 ? 'Juodieji' : 'Baltieji') : 'Lygiosios' },
  go: {
    // nepriklausomai pagal DOM akmenis: ploto skaičiavimas (be pažymėtų negyvų), komi 6,5
    probe: () => { const N = 9, v = new Array(N * N).fill(0);
      document.querySelectorAll('.go-svg g circle.go-s1, .go-svg g circle.go-s2').forEach(c => { if (c.classList.contains('go-dead')) return; v[(+c.getAttribute('cy') - 1) * N + (+c.getAttribute('cx') - 1)] = c.classList.contains('go-s1') ? 1 : 2; });
      let B = v.filter(x => x === 1).length, W = v.filter(x => x === 2).length; const seen = new Set();
      for (let i = 0; i < N * N; i++) if (!v[i] && !seen.has(i)) { const reg = [i]; seen.add(i); let b = 0, w = 0;
        for (let k = 0; k < reg.length; k++) { const r = reg[k] / N | 0, c = reg[k] % N; for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue; const j = rr * N + cc; if (v[j] === 1) b = 1; else if (v[j] === 2) w = 1; else if (!seen.has(j)) { seen.add(j); reg.push(j); } } }
        if (b && !w) B += reg.length; if (w && !b) W += reg.length; }
      return { B, W }; },
    exp: (last, p) => win(p.B > p.W + 6.5 ? 'Juodieji' : 'Baltieji') },
  nardai: {
    probe: () => { const s = document.querySelector('.nd-svg'); return { a: +s.dataset.off0, b: +s.dataset.off1 }; },
    exp: (last, p) => p.a === 15 && p.b < 15 ? win('Baltieji') : p.b === 15 && p.a < 15 ? win('Juodieji') : 'BAD' },
  kinsaskes: {
    // nepriklausomai pagal DOM: tikslo trikampiai (viršus z ≤ −5 — raudonojo, apačia z ≥ 5 — mėlynojo)
    probe: () => { const z = {}; document.querySelectorAll('.ks-hit').forEach(e => z[e.dataset.i] = +e.dataset.z);
      const occ = {}; document.querySelectorAll('.ks-svg circle.ks-p1, .ks-svg circle.ks-p2').forEach(e => occ[e.dataset.i] = e.classList.contains('ks-p1') ? 1 : 2);
      const goal = p => Object.keys(z).filter(i => p === 1 ? z[i] <= -5 : z[i] >= 5);
      const st = p => { const g = goal(p); return { full: g.every(i => occ[i]), own: g.filter(i => occ[i] === p).length }; };
      return { r: st(1), m: st(2) }; },
    exp: (last, p) => p.r.full && p.r.own ? win('Raudonasis') : p.m.full && p.m.own ? win('Mėlynasis') : p.r.own > p.m.own ? win('Raudonasis') : p.m.own > p.r.own ? win('Mėlynasis') : 'Lygiosios',
    // 80 % atvejų — labiausiai į tikslą priartinantis ėjimas (greitesnė partija); kitaip atsitiktinis
    pick: ms => { if (Math.random() > 0.8) return null; const t = document.querySelector('#groot')._t.turn();
      let bi = null, bv = -99; ms.forEach((m, i) => { const g = (+m[0].dataset.z - +m[1].dataset.z) * (t ? -1 : 1) + Math.random() * 0.5; if (g > bv) { bv = g; bi = i; } }); return bi; } },
  vilkas: {
    probe: () => { const cs = [...document.querySelectorAll('.vk-sq')], wi = cs.findIndex(c => c.querySelector('.vk-v')), sh = new Set(cs.map((c, i) => c.querySelector('.vk-a') ? i : -1).filter(i => i >= 0));
      const r = wi >> 3, c = wi & 7; const free = [[-1, -1], [-1, 1], [1, -1], [1, 1]].some(([dr, dc]) => { const R = r + dr, C = c + dc; return R >= 0 && R < 8 && C >= 0 && C < 8 && !sh.has(R * 8 + C); });
      return { top: r === 0, free }; },
    exp: (last, p) => p.top || p.free ? win('Vilkas') : win('Avys') },
};
