const g = require('./zodziai-load')('zodziupaieska');
const A = 'AĄBCČDEĘĖFGHIĮYJKLMNOPRSŠTUŲŪVZŽ';
let bad = 0;
console.log('Temų:', g.THEMES.length);
for (const t of g.THEMES) {
  if (t.w.length < 15) { console.log('MAŽAI ŽODŽIŲ', t.n, t.w.length); bad++; }
  if (new Set(t.w).size !== t.w.length) { console.log('DUBLIKATAS', t.n); bad++; }
  for (const w of t.w) if (![...w].every(c => A.includes(c))) { console.log('RAIDĖS', t.n, w); bad++; }
}
const DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
for (let L = 0; L < 6; L++) {
  let tmax = 0, tsum = 0, wc = 0, fk = 0, dirsUsed = new Set();
  for (let s = 1; s <= 50; s++) {
    const t = process.hrtime.bigint();
    const p = g.generate(L, s % 10, g.seeded(s * 31 + L * 1000), (s + L) % g.THEMES.length);
    const ms = Number(process.hrtime.bigint() - t) / 1e6; tmax = Math.max(tmax, ms); tsum += ms;
    wc += p.words.length; fk += p.fakes.length;
    const allowed = DIRS.slice(0, g.LV[L].dirs);
    if (p.G.length !== g.LV[L].N || p.G.some(r => r.length !== p.N || r.some(c => !A.includes(c)))) { console.log('BLOGA LENTELĖ'); bad++; }
    for (const w of p.words) {
      const occ = g.occurrences(p.G, w.w);
      if (occ.length !== 1) { console.log('L', L, 'seed', s, w.w, 'radinių', occ.length); bad++; }
      if (!allowed.some(([a, b]) => a === w.dr && b === w.dc)) { console.log('NELEISTINA KRYPTIS', L, w.w, w.dr, w.dc); bad++; }
      dirsUsed.add(w.dr + ',' + w.dc);
      // raidės tikrai vietoje
      [...w.w].forEach((ch, i) => { if (p.G[w.r + w.dr * i][w.c + w.dc * i] !== ch) { console.log('NESUTAMPA', w.w); bad++; } });
    }
  }
  console.log(`IQ lygis ${L}: ${g.LV[L].N}x${g.LV[L].N}, vid. žodžių ${(wc / 50).toFixed(1)}, apgaulių ${(fk / 50).toFixed(1)}, panaudotos kryptys ${dirsUsed.size}, laikas vid ${(tsum / 50).toFixed(1)} ms max ${tmax.toFixed(0)} ms`);
}
console.log(bad ? 'KLAIDŲ ' + bad : 'Visos žodžių paieškos teisingos');
