const D=require('./dvikovos-load.js')();
const N=+process.argv[2]||2000;
let fails=0, stats={};
const t0=Date.now();
function fail(m){ fails++; if(fails<30) console.log('FAIL',m); }
// pirmieji 8 tipai; naujieji tikrinami tests/dvikovos2-gen.js
const OLD=['mint','seka','fig','skseka','rastas','skaiciuok','stroop','kitas'];
for(const t of D.TYPE_IDS.filter(t=>OLD.includes(t))) for(let lv=0;lv<4;lv++){
  let maxMs=0; const ansPos=[0,0,0,0]; const ex=[];
  for(let i=0;i<N;i++){
    const seed=(i*2654435761+lv*97+t.length)>>>0;
    const a=Date.now(); const P=D.gen(t,lv,seed); maxMs=Math.max(maxMs,Date.now()-a);
    const Q=D.gen(t,lv,seed);
    if(JSON.stringify(P)!==JSON.stringify(Q)) fail(`${t}/${lv} nedeterministinis`);
    if(!Array.isArray(P.opts)||P.opts.length!==4) fail(`${t}/${lv} opts!=4`);
    const keys=P.opts.map(o=>JSON.stringify(o));
    if(new Set(keys).size!==4) fail(`${t}/${lv} pasikartojantys variantai ${keys}`);
    if(!(P.ans>=0&&P.ans<4)) fail(`${t}/${lv} ans`);
    ansPos[P.ans]++;
    // tipui specifinės teisingumo patikros: lygiai vienas teisingas
    let correct;
    if(t==='mint'){ const e=P.q.txt.replace(/×/g,'*').replace(/−/g,'-').replace(/ : /g,' / '); const v=eval(e); correct=P.opts.map(o=>o===v); if(!Number.isInteger(v)) fail('mint not int '+P.q.txt); if(P.opts.some(o=>o<0)) fail('neg '+P.opts); }
    else if(t==='seka'){ correct=P.opts.map((o,i)=>i===P.ans); if(P.q.terms.length<4) fail('seka short'); if(P.opts.some(o=>o<0||!Number.isInteger(o))) fail('seka opt '+P.opts); }
    else if(t==='fig'){ correct=P.opts.map(o=>D.isRotOf(o,P.q.cells)); if(lv>0){ /* veidrodinė nėra pasukta */ } }
    else if(t==='skseka'){ correct=P.opts.map(o=>o===P.q.s); if(P.q.s.length!==[3,4,6,8][lv]) fail('len'); }
    else if(t==='rastas'){ const k=P.q.lit.join(','); correct=P.opts.map(o=>o.slice().sort((a,b)=>a-b).join(',')===k); }
    else if(t==='skaiciuok'){ const tc=P.ask; // suskaičiuojame pagal klausimą
      const col={raudonų:'#e03131',mėlynų:'#1c7ed6',žalių:'#2f9e44',geltonų:'#f0a500'}, sh={apskritimų:'c',kvadratų:'s',trikampių:'t'};
      const [,cw,sw]=tc.match(/Kiek (\S+) (\S+)\?/); const n=P.q.pts.filter(p=>p.c===col[cw]&&p.s===sh[sw]).length;
      correct=P.opts.map(o=>o===n);
      // persidengimas
      for(let i=0;i<P.q.pts.length;i++) for(let j=0;j<i;j++){ const a=P.q.pts[i], b=P.q.pts[j]; if(Math.hypot(a.x-b.x,a.y-b.y)<a.r*1.9) fail(`skaiciuok/${lv} persidengia ${Math.hypot(a.x-b.x,a.y-b.y).toFixed(1)} r=${a.r}`); }
      for(const p of P.q.pts) if(p.x-p.r<0||p.y-p.r*1.1<0||p.x+p.r>P.q.W||p.y+p.r*1.1>P.q.H) fail('skaiciuok out '+JSON.stringify(p));
    }
    else if(t==='stroop'){ correct=P.opts.map(o=>o.c===P.q.ink); if(lv>=2 && P.q.word===P.q.ink) fail('stroop congruent at lv'+lv); if(lv===3 && P.opts.some(o=>o.lab===o.c)) fail('stroop lab'); }
    else if(t==='kitas'){ if(P.q.kind==='sh'){ const shp=P.opts.map(o=>o.sh); correct=shp.map(s=>shp.filter(x=>x===s).length===1); if(new Set(P.opts.map(o=>o.c)).size!==4) fail('kitas colors'); }
      else { correct=P.opts.map((o,i)=>i===P.ans); if(!D.kitasOk(P.opts,P.ans,'?',lv)) fail('kitas ambiguous '+P.opts); } }
    if(correct.filter(Boolean).length!==1 || !correct[P.ans]) fail(`${t}/${lv} teisingų=${correct.filter(Boolean).length} ans=${P.ans} ${JSON.stringify(P.opts)} ${JSON.stringify(P.q).slice(0,120)}`);
    if(i<3) ex.push((P.q.txt||(P.q.terms&&P.q.terms.join(','))||P.ask)+' -> '+JSON.stringify(P.opts[P.ans]).slice(0,40)+(P.ex?' | '+P.ex:''));
  }
  stats[t+'/'+lv]={maxMs, ansPos:ansPos.join('/')};
  console.log(t.padEnd(10), lv, 'max', maxMs+'ms', 'pozicijos', ansPos.join('/'), '|', ex.join(' || '));
}
console.log('klaidų:', fails, 'iš viso', (OLD.length*4*N), 'uždavinių per', Date.now()-t0, 'ms');
// tas pats uždavinys abiem iš bendros sėklos + raundų tipų kaita
const cfg={seed:12345, types:D.TYPE_IDS.slice(), plv:2};
const seq=[]; for(let r=1;r<=40;r++) seq.push(D.roundType(cfg,r));
let rep=0; for(let i=1;i<seq.length;i++) if(seq[i]===seq[i-1]) rep++;
const cnt={}; seq.forEach(t=>cnt[t]=(cnt[t]||0)+1);
console.log('40 raundų tipai, pasikartojimų iš eilės:', rep, JSON.stringify(cnt));
const a=JSON.stringify(D.roundProblem(cfg,7)), b=JSON.stringify(D.roundProblem({...cfg},7));
console.log('ta pati sėkla -> tas pats uždavinys:', a===b, '; kita sėkla skiriasi:', a!==JSON.stringify(D.roundProblem({...cfg,seed:12346},7)));
console.log('handicap', JSON.stringify(D.handicap(0,2,5,false)), JSON.stringify(D.handicap(3,0,5,true)), JSON.stringify(D.handicap(1,1,7,true)));
console.log(fails? `NEPAVYKO: ${fails}` : 'VISI TESTAI PRAĖJO');
process.exit(fails?1:0);
