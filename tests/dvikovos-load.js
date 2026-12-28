// Įkelia dvikovos.js į node (be DOM) generatorių testams
const fs=require('fs'), vm=require('vm');
function seeded(seed){ let s = seed>>>0 || 1; return ()=>{ s ^= s<<13; s>>>=0; s ^= s>>17; s ^= s<<5; s>>>=0; return s/4294967296; }; }
function hashStr(t){ let x=2166136261; for(const c of t){ x^=c.charCodeAt(0); x=Math.imul(x,16777619); } return x>>>0; }
module.exports=function(){
  const win={IQ:{h(){}, css(){}, seeded, hashStr}, addEventListener(){}};
  win.window=win;
  const ctx=vm.createContext(Object.assign(win,{performance, console, Math, JSON, setTimeout, clearTimeout}));
  vm.runInContext(fs.readFileSync(''+require('path').resolve(__dirname,'..')+'/dvikovos.js','utf8'), ctx);
  return win.IQ_DUEL;
};
