// Įkelia žaidimo failą node aplinkoje su IQ stubu; grąžina registruotą objektą.
const fs = require('fs'), vm = require('vm');
const ROOT = require('path').resolve(__dirname, '..') + '/';
global.IQ = {
  byId: {}, register(g) { IQ.byId[g.id] = g; }, css() {}, h() {},
  rand: n => Math.floor(Math.random() * n), pick: a => a[Math.floor(Math.random() * a.length)],
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  seeded(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; },
  hashStr(t) { let x = 2166136261; for (const c of t) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; },
};
vm.runInThisContext(fs.readFileSync(ROOT + 'cards.js', 'utf8'));
module.exports = id => { vm.runInThisContext(fs.readFileSync(ROOT + 'games/' + id + '.js', 'utf8'), { filename: id + '.js' }); return IQ.byId[id]; };
