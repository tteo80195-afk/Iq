const g = require('./zodziai-load')('kryziazodis');
const A = 'AĄBCČDEĘĖFGHIĮYJKLMNOPRSŠTUŲŪVZŽ';
const W = g.WORDS; let bad = 0;
const seen = new Map();
for (const x of W) {
  const L = [...x.w];
  if (!L.every(c => A.includes(c))) { console.log('RAIDĖS', x.w); bad++; }
  if (seen.has(x.w)) { console.log('DUBLIKATAS', x.w); bad++; } seen.set(x.w, 1);
  const cl = x.c.toLocaleLowerCase('lt'), wl = x.w.toLocaleLowerCase('lt');
  if (cl.includes(wl)) { console.log('ATSAKYMAS APIBRĖŽIME', x.w, '|', x.c); bad++; }
  const p4 = [...wl].slice(0, 4).join('');
  if (cl.includes(p4)) { console.log('PIRMOS 4 RAIDĖS APIBRĖŽIME', x.w, '|', x.c); bad++; }
  if (x.n < 3 || x.n > 11) console.log('ILGIS (nenaudojamas)', x.w, x.n);
  if (!x.c || x.c.length < 3) { console.log('TUŠČIAS', x.w); bad++; }
  if (/\s$|^\s|  /.test(x.c)) { console.log('TARPAI', x.w); bad++; }
}
const tiers = [0,1,2].map(t => W.filter(x => x.t === t).length);
const lens = {}; W.forEach(x => lens[x.n] = (lens[x.n]||0)+1);
console.log('Žodžių:', W.length, 'sluoksniai c/m/r:', tiers.join('/'), 'ilgiai:', JSON.stringify(lens));
console.log(bad ? 'KLAIDŲ: ' + bad : 'Žodynas be klaidų');
