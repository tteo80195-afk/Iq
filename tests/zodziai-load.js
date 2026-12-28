// Įkelia žaidimo failą su IQ „stub'u“ ir grąžina užregistruotą objektą.
const fs = require('fs'), vm = require('vm');
module.exports = function load(id) {
  let g = null;
  function seeded(seed){ let s = seed>>>0 || 1; return ()=>{ s ^= s<<13; s>>>=0; s ^= s>>17; s ^= s<<5; s>>>=0; return s/4294967296; }; }
  const ctx = { IQ: { register(x){ g = x; }, seeded, h(){}, css(){} }, console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(require('path').resolve(__dirname,'..','games')+'/' + id + '.js', 'utf8'), ctx);
  g.seeded = seeded;
  return g;
};
