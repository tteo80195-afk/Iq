const g = require('./zodziai-load')('kryziazodis');
let fails = 0;
for (let L = 0; L < 6; L++) {
  let tmax = 0, tsum = 0, wsum = 0, short = 0, cr = 0, cells = 0, tiers = [0,0,0], minW = 99, dims = {};
  for (let s = 1; s <= 50; s++) {
    const task = s % 10;
    const t = process.hrtime.bigint();
    const p = g.generate(L, task, g.seeded(s * 7919 + L));
    const ms = Number(process.hrtime.bigint() - t) / 1e6;
    tmax = Math.max(tmax, ms); tsum += ms;
    const e = g.validate(p);
    if (e) { fails++; console.log('L', L, 'seed', s, e); }
    const target = g.LV[L].n + (task >= 5 ? 1 : 0);
    if (p.words.length < target) short++;
    wsum += p.words.length; minW = Math.min(minW, p.words.length);
    p.words.forEach(w => tiers[w.t]++);
    let n = 0; p.grid.forEach(r => r.forEach(c => { if (c) n++; })); cells += n;
    cr += p.words.reduce((a, w) => a + w.n, 0) - n; // susikirtimų skaičius
    dims[p.W + 'x' + p.H] = (dims[p.W + 'x' + p.H] || 0) + 1;
    if (p.W > g.LV[L].W || p.H > g.LV[L].H) { fails++; console.log('per didelis', p.W, p.H); }
  }
  console.log(`IQ lygis ${L}: vid. žodžių ${(wsum/50).toFixed(1)} (min ${minW}, nepasiekė tikslo ${short}), susikirtimų vid. ${(cr/50).toFixed(1)}, raidžių ${(cells/50).toFixed(0)}, sluoksniai ${tiers.join('/')}, laikas vid ${(tsum/50).toFixed(0)} ms max ${tmax.toFixed(0)} ms`);
}
console.log(fails ? 'KLAIDŲ ' + fails : 'Visi kryžiažodžiai teisingi');
