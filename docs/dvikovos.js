/* Protų dvikovos — abu žaidėjai gauna TĄ PATĮ uždavinį tuo pačiu metu; raundą laimi pirmas teisingai atsakęs.
   Režimai: viename telefone (ekranas padalytas pusiau), prieš kompiuterį, dviem įrenginiais (Claude „room“ presence,
   o savarankiškoje versijoje – tiesioginis WebRTC ryšys per p2p.js su tuo pačiu presence protokolu).
   Neteisingas atsakymas užrakina žaidėją iki raundo pabaigos. Išlyginimas: uždavinių sunkumas pagal silpnesnįjį,
   stipresniam – starto delsa (ir, jei norima, daugiau taškų iki pergalės).
   Uždaviniai generuojami deterministiškai iš bendro sėklos skaičiaus, todėl abu įrenginiai mato tą patį. */
(function(){
'use strict';
const {h, css, seeded, hashStr} = window.IQ;

/* ======================= sritys ir uždavinių tipai ======================= */
const AREAS = [
  {id:'skaic', n:'Skaičiavimas', c:'#e8590c'},
  {id:'atm',   n:'Atmintis', c:'#9b3fd6'},
  {id:'erd',   n:'Erdvinis mąstymas', c:'#1c7ed6'},
  {id:'log',   n:'Logika', c:'#2b8a3e'},
  {id:'dem',   n:'Dėmesys ir greitis', c:'#d6336c'}];
const AREA = Object.fromEntries(AREAS.map(a=>[a.id,a]));
const TYPES = {
  mint:     {a:'skaic', n:'Mintinis skaičiavimas', d:'177 + 289 = ?', lim:[12000,15000,20000,25000], cpu:3500},
  trukst:   {a:'skaic', n:'Trūkstamas skaičius', d:'48 + ? = 125', lim:[12000,15000,20000,25000], cpu:4500},
  didz:     {a:'skaic', n:'Kuris didžiausias?', d:'Palygink keturis reiškinius', lim:[10000,15000,20000,25000], cpu:5000},
  kaina:    {a:'skaic', n:'Kiek kainuos?', d:'Trumpas uždavinys apie pirkinius', lim:[15000,20000,25000,30000], cpu:6500},
  skseka:   {a:'atm',   n:'Skaičių seka', d:'Įsimink skaitmenis ir atpažink', lim:[10000,10000,12000,12000], cpu:2200},
  rastas:   {a:'atm',   n:'Langelių raštas', d:'Įsimink šviečiančius langelius', lim:[10000,10000,12000,12000], cpu:2200},
  naujas:   {a:'atm',   n:'Kurio nebuvo?', d:'Įsimink žodžius ir rask naują', lim:[10000,10000,12000,12000], cpu:2600},
  kurbuvo:  {a:'atm',   n:'Kur buvo?', d:'Įsimink, kur kuris ženklas', lim:[10000,10000,12000,12000], cpu:2600},
  fig:      {a:'erd',   n:'Pasukta figūra', d:'Kuri figūra – ta pati, tik pasukta?', lim:[12000,15000,20000,25000], cpu:4500},
  veidr:    {a:'erd',   n:'Veidrodis', d:'Koks bus atspindys veidrodyje?', lim:[12000,15000,20000,25000], cpu:4500},
  kubas:    {a:'erd',   n:'Kubo išklotinė', d:'Kuri siena bus priešais?', lim:[15000,20000,25000,30000], cpu:6500},
  seka:     {a:'log',   n:'Kas toliau?', d:'Skaičių sekos tęsinys', lim:[15000,20000,25000,30000], cpu:5500},
  kitas:    {a:'log',   n:'Kuris netinka?', d:'Rask išsiskiriantį', lim:[15000,20000,25000,30000], cpu:5000},
  matrica:  {a:'log',   n:'Matrica', d:'Kas trūksta lentelėje?', lim:[15000,20000,25000,30000], cpu:6000},
  skaiciuok:{a:'dem',   n:'Suskaičiuok', d:'Kiek raudonų apskritimų?', lim:[15000,20000,25000,30000], cpu:5000},
  stroop:   {a:'dem',   n:'Spalvų spąstai', d:'Kokios spalvos raidės, o ne kas parašyta?', lim:[8000,7000,6000,5000], cpu:1500},
  kryptis:  {a:'dem',   n:'Kryptis', d:'Kur rodo raudona rodyklė?', lim:[6000,6000,5000,5000], cpu:1500},
  rask:     {a:'dem',   n:'Rask kitokį', d:'Kurioje dalyje kitoks ženklas?', lim:[10000,12000,15000,15000], cpu:4000}};
const OLD8 = ['mint','skseka','rastas','fig','seka','kitas','skaiciuok','stroop'];
const TYPE_IDS = Object.keys(TYPES);
const PLEVELS = ['Vaikas 6–8 m.','Vaikas 9–12 m.','Suaugęs','Ekspertas'];
const PROBLV = ['Lengvi (6–8 m.)','Vidutiniai (9–12 m.)','Suaugusiųjų','Ekspertų'];
const CPULV = ['Lengvas','Vidutinis','Stiprus','Labai stiprus'];
const STEP = 1500;           // starto delsa už kiekvieną lygio skirtumą, ms

const MINUS = '\u2212';
function mk(seed){
  const R0 = seeded(seed); for(let i=0;i<12;i++) R0();   // „įšildymas“: panašios sėklos neduoda panašių pirmų skaičių
  const R = R0;
  const ri = (a,b)=>a+Math.floor(R()*(b-a+1));
  const pk = a=>a[Math.floor(R()*a.length)];
  const sh = a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  return {R, ri, pk, sh};
}
const arr = (n,f)=>Array.from({length:n},(_,i)=>f(i));
/* 4 skaičių „kopėčios“: teisingas atsakymas atsitiktinėje vietoje, žingsnis vienodas – pagal paskutinį skaitmenį neatspėsi */
function ladder(x, step, g){ let k=g.ri(0,3); while(k>0 && x-k*step<0) k--; return {opts:arr(4,j=>x+(j-k)*step), ans:k}; }
/* skaičių atsakymai: teisingas atsitiktinėje vietoje (0–3) tarp didėjimo tvarka surikiuotų variantų;
   pirmiausia imami „tikėtini“ klaidingi (pvz. pritaikius ne tą taisyklę), paskui artimi skaičiai */
function numOpts(x, plausible, g){
  const uniq = a=>a.filter((c,i)=>Number.isInteger(c) && c>=0 && c!==x && a.indexOf(c)===i);
  const pl = g.sh(uniq(plausible));
  const below = uniq([...pl.filter(c=>c<x), ...g.sh([x-1,x-2,x-3]), x-4, x-5, x-6]);
  const above = uniq([...pl.filter(c=>c>x), ...g.sh([x+1,x+2,x+3]), x+4, x+5, x+6]);
  let k=g.ri(0,3); if(below.length<k) k=below.length;
  const opts=[...below.slice(0,k), x, ...above.slice(0,3-k)].sort((a,b)=>a-b);
  return {opts, ans:opts.indexOf(x)};
}
/* ---- Skaičiavimas ---- */
function genMint(lv, g){
  let txt, x, step;
  const op = g.pk([['+','-'],['+','-','×'],['+','-','×'],['×',':','+3','-']][lv]);
  let a,b,c;
  if(lv===0){
    if(op==='+'){ a=g.ri(2,10); b=g.ri(1,10); txt=`${a} + ${b}`; x=a+b; }
    else { a=g.ri(6,18); b=g.ri(1,a-1); txt=`${a} ${MINUS} ${b}`; x=a-b; }
    step=1;
  } else if(lv===1){
    if(op==='+'){ a=g.ri(14,68); b=g.ri(12,29); txt=`${a} + ${b}`; x=a+b; step=g.pk([1,10]); }
    else if(op==='-'){ a=g.ri(31,98); b=g.ri(12,a-11); txt=`${a} ${MINUS} ${b}`; x=a-b; step=g.pk([1,10]); }
    else { a=g.ri(3,9); b=g.ri(3,10); txt=`${a} × ${b}`; x=a*b; step=b; }
  } else if(lv===2){
    if(op==='+'){ a=g.ri(118,489); b=g.ri(117,489); txt=`${a} + ${b}`; x=a+b; step=g.pk([10,10,1]); }
    else if(op==='-'){ a=g.ri(312,987); b=g.ri(119,a-102); txt=`${a} ${MINUS} ${b}`; x=a-b; step=g.pk([10,10,1]); }
    else { a=g.ri(13,49); b=g.ri(3,9); txt=`${a} × ${b}`; x=a*b; step=g.pk([10,a]); }
  } else {
    if(op==='×'){ a=g.ri(13,39); b=g.ri(12,29); txt=`${a} × ${b}`; x=a*b; step=g.pk([10,a,b]); }
    else if(op===':'){ b=g.ri(6,19); c=g.ri(7,28); a=b*c; txt=`${a} : ${b}`; x=c; step=1; }
    else if(op==='+3'){ a=g.ri(27,98); b=g.ri(27,98); c=g.ri(27,98); txt=`${a} + ${b} + ${c}`; x=a+b+c; step=10; }
    else { a=g.ri(1003,1998); b=g.ri(207,989); txt=`${a} ${MINUS} ${b}`; x=a-b; step=g.pk([10,100]); }
  }
  const L = ladder(x, step, g);
  return {q:{txt}, opts:L.opts, ans:L.ans, ask:'Kiek bus?', ex:`${txt} = ${x}`};
}

/* ---- Logika: sekos ---- */
const PRIMES = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97];
function genSeka(lv, g){
  const R = [
    [()=>{ const s=g.ri(1,9), d=g.pk([1,2,2,3,5,10]); return {a:arr(5,i=>s+d*i), ex:`kas kartą +${d}`}; },
     ()=>{ const d=g.pk([1,2,3]), s=g.ri(4*d+2,20); return {a:arr(5,i=>s-d*i), ex:`kas kartą ${MINUS}${d}`}; }],
    [()=>{ const s=g.ri(1,20), d=g.ri(3,9); return {a:arr(6,i=>s+d*i), ex:`kas kartą +${d}`}; },
     ()=>{ const d=g.ri(3,8), s=g.ri(5*d+3,90); return {a:arr(6,i=>s-d*i), ex:`kas kartą ${MINUS}${d}`}; },
     ()=>{ const s=g.ri(1,6); return {a:arr(6,i=>s*2**i), ex:'kas kartą ×2'}; },
     ()=>{ const s=g.ri(1,3); return {a:arr(6,i=>s*3**i), ex:'kas kartą ×3'}; }],
    [()=>{ const s=g.ri(1,12), d=g.ri(1,4), k=g.pk([1,2]); const a=[s]; for(let i=0;i<5;i++) a.push(a[i]+d+k*i); return {a, ex:`skirtumai didėja: +${d}, +${d+k}, +${d+2*k}…`}; },
     ()=>{ const n=g.ri(1,6); return {a:arr(6,i=>(n+i)*(n+i)), ex:'kvadratai: n · n'}; },
     ()=>{ const s=g.ri(5,20), p=g.ri(4,9), m=g.ri(1,p-1); const a=[s]; for(let i=0;i<5;i++) a.push(a[i]+(i%2?-m:p)); return {a, ex:`pakaitomis +${p} ir ${MINUS}${m}`}; },
     ()=>{ const s=g.ri(1,5), c=g.pk([1,-1]); const a=[s+(c<0?1:0)]; for(let i=0;i<5;i++) a.push(a[i]*2+c); return {a, ex:`kas kartą ×2 ir ${c>0?'+1':MINUS+'1'}`}; },
     ()=>{ const x=g.ri(1,5), y=g.ri(x,x+5); const a=[x,y]; for(let i=0;i<4;i++) a.push(a[i]+a[i+1]); return {a, ex:'kiekvienas – dviejų ankstesnių suma'}; }],
    [()=>{ const s1=g.ri(1,9), d1=g.ri(2,6), s2=g.ri(40,70), d2=g.ri(2,7); const a=[]; for(let i=0;i<3;i++){ a.push(s1+d1*i, s2-d2*i); } a.push(s1+d1*3); return {a, ex:`dvi susipynusios sekos: +${d1} ir ${MINUS}${d2}`}; },
     ()=>{ const n=g.ri(2,6), k=g.pk([-1,1,2,3]); return {a:arr(6,i=>(n+i)*(n+i)+k), ex:`n · n ${k<0?MINUS:'+'} ${Math.abs(k)}`}; },
     ()=>{ const n=g.ri(1,2); return {a:arr(6,i=>(n+i)**3), ex:'kubai: n · n · n'}; },
     ()=>{ const s=g.ri(1,9), k=g.ri(1,3); return {a:arr(6,i=>s+k*(2**i-1)), ex:`skirtumai dvigubėja: +${k}, +${2*k}, +${4*k}…`}; },
     ()=>{ const s=g.ri(2,6), m=g.pk([2,3]), p=g.ri(1,5); const a=[s]; for(let i=0;i<5;i++) a.push(i%2? a[i]+p : a[i]*m); return {a, ex:`pakaitomis ×${m} ir +${p}`}; },
     ()=>{ const x=g.ri(3,9), y=g.ri(x+1,15); const a=[x,y]; for(let i=0;i<4;i++) a.push(a[i]+a[i+1]); return {a, ex:'kiekvienas – dviejų ankstesnių suma'}; },
     ()=>{ const i0=g.ri(2,8); return {a:PRIMES.slice(i0,i0+6), ex:'pirminiai skaičiai iš eilės'}; }]];
  const {a, ex} = g.pk(R[lv])();
  const terms = a.slice(0,-1), x = a[a.length-1];
  const last = terms[terms.length-1], prev = terms[terms.length-2], dx = x-last;
  const lin = last + (last-prev);
  const o = numOpts(x, [lin, x+dx, x-dx, last+2*(last-prev), x-Math.round(dx/2), x+Math.round(dx/2)], g);
  return {q:{terms}, opts:o.opts, ans:o.ans, ask:'Kuris skaičius toliau?', ex:`Taisyklė: ${ex}`};
}

/* ---- Logika: kuris netinka ---- */
const isSq = x=>{ const r=Math.round(Math.sqrt(x)); return r*r===x; };
const isCube = x=>{ const r=Math.round(Math.cbrt(x)); return r*r*r===x; };
const isPrime = x=>{ if(x<2) return false; for(let d=2;d*d<=x;d++) if(x%d===0) return false; return true; };
const dsum = x=>String(x).split('').reduce((s,c)=>s+ +c,0);
const PROPS = {
  ev:{f:x=>x%2===0, n:'lyginiai'}, od:{f:x=>x%2===1, n:'nelyginiai'},
  d5:{f:x=>x%5===0, n:'dalūs iš 5'}, d10:{f:x=>x%10===0, n:'dalūs iš 10'},
  d3:{f:x=>x%3===0, n:'dalūs iš 3'}, d4:{f:x=>x%4===0, n:'dalūs iš 4'}, d6:{f:x=>x%6===0, n:'dalūs iš 6'},
  d9:{f:x=>x%9===0, n:'dalūs iš 9'}, d7:{f:x=>x%7===0, n:'dalūs iš 7'}, d8:{f:x=>x%8===0, n:'dalūs iš 8'},
  d12:{f:x=>x%12===0, n:'dalūs iš 12'}, sq:{f:isSq, n:'kvadratai (pvz. 7 · 7 = 49)'}, pr:{f:isPrime, n:'pirminiai skaičiai'}};
const KITAS_LV = [null, ['ev','od','d5','d10'], ['d3','d4','d6','d9','sq'], ['d7','d8','d12','pr','sq','d9']];
/* Patikros sąrašas: savybės, pagal kurias žmogus galėtų išskirti kitą skaičių. */
const CHECK31 = (()=>{ const L=[]; for(let d=2;d<=13;d++) L.push(['d'+d, x=>x%d===0]);
  L.push(['sq',isSq],['cube',isCube],['pr',isPrime],['rep',x=>/^(\d)\1+$/.test(String(x))],['pal',x=>{const s=String(x); return s===[...s].reverse().join('');}]);
  for(let k=0;k<10;k++){ L.push(['ld'+k, x=>x%10===k],['fd'+k, x=>String(x)[0]===String(k)]); }
  for(let k=1;k<=27;k++) L.push(['ds'+k, x=>dsum(x)===k]);
  L.push(['len', x=>String(x).length>2]);
  return L; })();
const SALIENT = new Set(['d2','d10','sq','cube','pr','rep','pal','len']);
const EASY_ID = new Set(['d2','d5','d10','ld0','ld5']);
/* null – jei skaičių ketvertas dviprasmiškas; kitaip true */
function kitasOk(nums, odd, pid, lv){
  for(const [id,f] of CHECK31){
    const yes = nums.map(f), cy = yes.filter(Boolean).length;
    let single = -1;
    if(cy===3) single = yes.indexOf(false);
    else if(cy===1 && SALIENT.has(id)) single = yes.indexOf(true);
    if(single<0) continue;
    if(single!==odd) return false;
    // nuo suaugusiųjų lygio atsakymas neturi būti atspėjamas pagal lyginumą ar paskutinį skaitmenį
    if(lv>=2 && EASY_ID.has(id) && !(pid==='ev'||pid==='od')) return false;
  }
  return true;
}
const SHAPES = ['apskritimas','kvadratas','trikampis','žvaigždė','rombas'];
const SHAPES_PL = {apskritimas:'apskritimai',kvadratas:'kvadratai',trikampis:'trikampiai','žvaigždė':'žvaigždės',rombas:'rombai'};
const PAL6 = ['#e03131','#1c7ed6','#2f9e44','#f0a500','#9c36b5','#e8590c'];
function genKitas(lv, g){
  if(lv===0){
    const [s,o] = g.sh(SHAPES.slice()).slice(0,2);
    const cols = g.sh(PAL6.slice()).slice(0,4);
    const odd = g.ri(0,3);
    const opts = arr(4,i=>({sh:i===odd?o:s, c:cols[i]}));
    return {q:{kind:'sh'}, opts, ans:odd, ask:'Kuri figūra netinka?', ex:`Kiti trys – ${SHAPES_PL[s]}`};
  }
  for(let tries=0; tries<2000; tries++){
    const pid = g.pk(KITAS_LV[lv]), P = PROPS[pid];
    let lo=10, hi=99;
    if(lv===3 && (pid==='sq' || ((pid==='d7'||pid==='d8'||pid==='d12') && g.R()<.5))){ lo=100; hi=999; }
    const yes=[], no=[];
    for(let k=0;k<400 && (yes.length<3 || !no.length);k++){
      const x=g.ri(lo,hi);
      if(P.f(x)){ if(yes.length<3 && !yes.includes(x)) yes.push(x); }
      else if(!no.length) no.push(x);
    }
    if(yes.length<3 || !no.length) continue;
    const odd = g.ri(0,3); const nums = yes.slice(); nums.splice(odd,0,no[0]);
    if(!kitasOk(nums, odd, pid, lv)) continue;
    return {q:{kind:'num'}, opts:nums, ans:odd, ask:'Kuris skaičius netinka?', ex:`${no[0]} netinka – kiti trys ${P.n}`};
  }
  throw new Error('kitas: nepavyko');
}

/* ---- Erdvinis: pasukta figūra (polimino) ---- */
function norm(cells){ const mx=Math.min(...cells.map(c=>c[0])), my=Math.min(...cells.map(c=>c[1]));
  return cells.map(([x,y])=>[x-mx,y-my]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]); }
const key = cells=>norm(cells).map(c=>c.join(',')).join(';');
const rot = cells=>norm(cells.map(([x,y])=>[y,-x]));
const rotN = (cells,k)=>{ let c=norm(cells); for(let i=0;i<(k%4+4)%4;i++) c=rot(c); return c; };
const mirror = cells=>norm(cells.map(([x,y])=>[-x,y]));
const rotKeys = cells=>{ const s=new Set(); let c=norm(cells); for(let i=0;i<4;i++){ s.add(key(c)); c=rot(c); } return s; };
const isRotOf = (a,b)=>rotKeys(b).has(key(a));
const congruent = (a,b)=>isRotOf(a,b) || isRotOf(a,mirror(b));
function connected(cells){ const S=new Set(cells.map(c=>c.join(','))); const st=[cells[0]], seen=new Set([cells[0].join(',')]);
  while(st.length){ const [x,y]=st.pop(); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const k=(x+dx)+','+(y+dy); if(S.has(k)&&!seen.has(k)){ seen.add(k); st.push([x+dx,y+dy]); } } }
  return seen.size===cells.length; }
function polyo(n, g){ const c=[[0,0]]; const has=(x,y)=>c.some(q=>q[0]===x&&q[1]===y);
  while(c.length<n){ const [x,y]=g.pk(c); const [dx,dy]=g.pk([[1,0],[-1,0],[0,1],[0,-1]]); if(!has(x+dx,y+dy)) c.push([x+dx,y+dy]); }
  return norm(c); }
function nearMiss(S, g){ // perkelia vieną langelį į kitą vietą (figūra lieka sujungta)
  for(let t=0;t<200;t++){ const c=S.map(q=>q.slice()); const i=g.ri(0,c.length-1); c.splice(i,1);
    const [x,y]=g.pk(c), [dx,dy]=g.pk([[1,0],[-1,0],[0,1],[0,-1]]);
    if(c.some(q=>q[0]===x+dx&&q[1]===y+dy)) continue; c.push([x+dx,y+dy]);
    if(connected(c)) return norm(c); }
  return null; }
function genFig(lv, g){
  const n = [4,5,6,7][lv];
  for(let tries=0; tries<500; tries++){
    const S = polyo(n, g);
    if(rotKeys(S).size<2) continue;                       // pvz. kvadratas – sukti neprasminga
    const chiral = !rotKeys(S).has(key(mirror(S)));
    if(lv>0 && !chiral) continue;
    let k = g.ri(1,3); if(key(rotN(S,k))===key(S)) k = (k%3)+1;
    if(key(rotN(S,k))===key(S)) continue;
    const right = rotN(S,k), M = mirror(S);
    const wrong = [];
    const other = ()=>{ for(let t=0;t<200;t++){ const o=polyo(n,g); if(!congruent(o,S) && !wrong.some(w=>congruent(w,o))) return o; } return null; };
    if(lv===0){ for(let i=0;i<3;i++) wrong.push(other()); }
    else if(lv===1){ wrong.push(rotN(M,g.ri(0,3)), other(), other()); }
    else if(lv===2){ const a=g.ri(0,3); wrong.push(rotN(M,a), rotN(M,a+g.ri(1,3)), nearMiss(S,g)); }
    else { const a=g.ri(0,3); const nm=nearMiss(M,g); wrong.push(rotN(M,a), rotN(M,a+g.ri(1,3)), nm && rotN(nm,g.ri(0,3))); }
    if(wrong.some(w=>!w)) continue;
    const opts = [right, ...wrong.map(w=>rotN(w, g.ri(0,3)))];
    const keys = opts.map(key);
    if(new Set(keys).size<4) continue;                    // visi variantai turi atrodyti skirtingai
    if(opts.filter(o=>isRotOf(o,S)).length!==1) continue; // tik vienas teisingas
    const idx = g.sh([0,1,2,3]); const sh = idx.map(i=>opts[i]);
    const box = Math.max(...[S,...sh].map(c=>Math.max(...c.map(q=>Math.max(q[0],q[1])))+1));
    return {q:{cells:S, box}, opts:sh, ans:idx.indexOf(0), ask: lv? 'Kuri figūra ta pati, tik pasukta (ne veidrodinė)?' : 'Kuri figūra ta pati, tik pasukta?',
      ex: lv? 'Kitos – veidrodinės arba kitokios figūros' : 'Kitos figūros yra kitokios formos'};
  }
  throw new Error('fig: nepavyko');
}

/* ---- Atmintis ---- */
function genSkseka(lv, g){
  const n = [3,4,6,8][lv];
  const d=[g.ri(1,9)]; while(d.length<n){ const x=g.ri(0,9); if(x!==d[d.length-1]) d.push(x); }
  const s = d.join(''); const vars = new Set();
  for(let t=0; t<300 && vars.size<3; t++){
    const a = d.slice(); const kind = g.ri(0,2);
    if(kind===0){ const i=g.ri(0,n-2); [a[i],a[i+1]]=[a[i+1],a[i]]; }
    else if(kind===1){ const i=g.ri(0,n-1); a[i]=(a[i]+g.pk([1,2,8,9]))%10; }
    else { const i=g.ri(0,n-1), j=g.ri(0,n-1); [a[i],a[j]]=[a[j],a[i]]; }
    const v=a.join(''); if(v!==s && v[0]!=='0') vars.add(v);
  }
  const opts = g.sh([s,...vars]);
  return {q:{s}, opts, ans:opts.indexOf(s), show:[2500,2500,3000,3500][lv], cols:n>4?2:4,
    ask:'Kuri seka buvo parodyta?', ask0:'Įsimink skaitmenis!', ex:`Buvo: ${s}`};
}
function genRastas(lv, g){
  const gs=[3,3,4,5][lv], k=[3,4,6,8][lv];
  const lit = g.sh(arr(gs*gs,i=>i)).slice(0,k).sort((a,b)=>a-b);
  const K = c=>c.slice().sort((a,b)=>a-b).join(',');
  const vars=new Map();
  for(let t=0;t<300 && vars.size<3;t++){
    const c=lit.slice(); const i=g.ri(0,k-1); const x=c[i], r=Math.floor(x/gs), col=x%gs;
    let to;
    if(lv>=2){ const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dr,dc])=>[r+dr,col+dc]).filter(([a,b])=>a>=0&&b>=0&&a<gs&&b<gs).map(([a,b])=>a*gs+b).filter(y=>!c.includes(y)); if(!nb.length) continue; to=g.pk(nb); }
    else { const free=arr(gs*gs,j=>j).filter(y=>!c.includes(y)); to=g.pk(free); }
    c[i]=to; const kk=K(c); if(kk!==K(lit)) vars.set(kk, c.sort((a,b)=>a-b));
  }
  const opts = g.sh([lit, ...vars.values()]);
  return {q:{g:gs, lit}, opts, ans:opts.indexOf(lit), show:[2500,2500,2500,3000][lv],
    ask:'Kuris raštas buvo parodytas?', ask0:'Įsimink šviečiančius langelius!', ex:''};
}

/* ---- Dėmesys: suskaičiuok ---- */
const COLS = [{c:'#e03131', g:'raudonų'},{c:'#1c7ed6', g:'mėlynų'},{c:'#2f9e44', g:'žalių'},{c:'#f0a500', g:'geltonų'}];
const FSH = [{s:'c', g:'apskritimų'},{s:'s', g:'kvadratų'},{s:'t', g:'trikampių'}];
function genSkaiciuok(lv, g){
  const total=[8,12,18,26][lv], [tlo,thi]=[[2,5],[3,6],[4,8],[6,11]][lv], nc=[2,3,3,4][lv], ns=[2,2,3,3][lv];
  const cs=g.sh([0,1,2,3]).slice(0,nc), ss=g.sh([0,1,2]).slice(0,ns);
  const tc=cs[0], ts=ss[0]; const n=g.ri(tlo,thi);
  const items=[]; for(let i=0;i<n;i++) items.push([ts,tc]);
  const lures=[]; for(const s of ss) for(const c of cs) if(!(s===ts&&c===tc)) lures.push([s,c]);
  // bent po vieną „spąstą“: ta pati spalva kita forma ir ta pati forma kita spalva
  items.push([g.pk(ss.filter(s=>s!==ts)), tc], [ts, g.pk(cs.filter(c=>c!==tc))]);
  while(items.length<total) items.push(g.pk(lures));
  g.sh(items);
  const W=300, H=130, cols=Math.ceil(Math.sqrt(total*W/H)), rows=Math.ceil(total/cols), cw=W/cols, chh=H/rows;
  const cells=g.sh(arr(cols*rows,i=>i)).slice(0,total);
  const r=Math.min(cw,chh)*.33;
  const pts=items.map(([s,c],i)=>{ const q=cells[i]; const x=(q%cols+.5)*cw+(g.R()-.5)*cw*.25, y=(Math.floor(q/cols)+.5)*chh+(g.R()-.5)*chh*.25;
    return {s:FSH[s].s, c:COLS[c].c, x:+x.toFixed(1), y:+y.toFixed(1), r:+r.toFixed(1)}; });
  const L=ladder(n,1,g);
  const what=`${COLS[tc].g} ${FSH[ts].g}`;
  return {q:{pts, W, H}, opts:L.opts, ans:L.ans, ask:`Kiek ${what}?`, ex:`${what[0].toUpperCase()+what.slice(1)} buvo ${n}`};
}
/* ---- Dėmesys: Stroopo spalvos ---- */
const SNAME = ['RAUDONA','MĖLYNA','ŽALIA','GELTONA'];
const SNAME_L = ['raudonos','mėlynos','žalios','geltonos'];
function genStroop(lv, g){
  const ink=g.ri(0,3); const cong=g.R()<[.5,.3,0,0][lv];
  let word = cong? ink : g.pk([0,1,2,3].filter(i=>i!==ink));
  const order=g.sh([0,1,2,3]);
  let lab=null; // L3: mygtukų užrašai nuspalvinti ne savo spalva
  if(lv===3){ for(let t=0;t<50;t++){ const p=g.sh([0,1,2,3]); if(p.every((c,i)=>c!==order[i])){ lab=p; break; } } if(!lab) lab=[1,2,3,0].map(i=>order[i]); }
  return {q:{word, ink}, opts:order.map((c,i)=>({c, sw:lv<2, lab:lab?lab[i]:null})), ans:order.indexOf(ink),
    ask:'Kokios spalvos raidės?', ex:`Raidės buvo ${SNAME_L[ink]}${word!==ink?` (parašyta „${SNAME[word]}“)`:''}`};
}

/* ======================= nauji tipai (po 3+ kiekvienai sričiai) ======================= */
/* 4 skaičių kopėčios be nulio ir neigiamų */
function ladderPos(x, step, g){ let k=g.ri(0,3); while(k>0 && x-k*step<1) k--; return {opts:arr(4,j=>x+(j-k)*step), ans:k}; }
/* ---- Skaičiavimas: trūkstamas skaičius ---- */
function genTrukst(lv, g){
  let txt, x, step=1;
  const f=g.ri(0,[1,2,2,2][lv]);
  if(lv===0){
    if(f===0){ const a=g.ri(1,9); x=g.ri(1,9); txt=`${a} + ? = ${a+x}`; }
    else { const c=g.ri(6,18); x=g.ri(1,c-1); txt=`${c} ${MINUS} ? = ${c-x}`; }
  } else if(lv===1){
    if(f===0){ const a=g.ri(12,58); x=g.ri(11,39); txt=`${a} + ? = ${a+x}`; step=g.pk([1,10]); }
    else if(f===1){ const c=g.ri(40,99); x=g.ri(11,c-11); txt=`${c} ${MINUS} ? = ${c-x}`; step=g.pk([1,10]); }
    else { const b=g.ri(3,9); x=g.ri(3,10); txt=`? × ${b} = ${x*b}`; }
  } else if(lv===2){
    if(f===0){ const a=g.ri(118,489); x=g.ri(117,489); txt=`${a} + ? = ${a+x}`; step=g.pk([10,10,1]); }
    else if(f===1){ const b=g.ri(3,9); x=g.ri(11,29); txt=`? × ${b} = ${x*b}`; }
    else { const d=g.ri(4,12); x=g.ri(3,12); txt=`${x*d} : ? = ${d}`; }
  } else {
    if(f===0){ const b=g.ri(3,9); x=g.ri(6,19); const c=g.ri(2,x*b-5); txt=`? × ${b} ${MINUS} ${c} = ${x*b-c}`; }
    else if(f===1){ const a=g.ri(3,9); x=g.ri(6,19); const c=g.ri(5,60); txt=`${a} × ? + ${c} = ${a*x+c}`; }
    else { const c=g.ri(3,20), b=g.ri(3,9); x=g.ri(c+2,c+15); txt=`(? ${MINUS} ${c}) × ${b} = ${(x-c)*b}`; }
  }
  const L=ladderPos(x, step, g);
  return {q:{txt}, opts:L.opts, ans:L.ans, ask:'Kokio skaičiaus trūksta?', ex:txt.replace('?', String(x)), full:1, sig:txt};
}
/* ---- Skaičiavimas: kiek kainuos (trumpas uždavinys; skaičiuojama centais) ---- */
const ITEMS=[['sąsiuvinį','sąsiuvinius'],['pieštuką','pieštukus'],['obuolį','obuolius'],['bandelę','bandeles'],['kriaušę','kriaušes'],
  ['atviruką','atvirukus'],['trintuką','trintukus'],['apelsiną','apelsinus'],['bananą','bananus'],['knygą','knygas'],['kamuolį','kamuolius'],['puodelį','puodelius']];
const KG=['obuolių','kriaušių','slyvų','bananų','morkų','bulvių','vyšnių','braškių','pomidorų','agurkų'];
const BIG=['Kuprinė','Žaislas','Kamuolys','Stalo žaidimas','Striukė','Batai','Žibintuvėlis'];
const eur = c=>{ const e=Math.floor(c/100), ct=c%100; return (ct? `${e},${String(ct).padStart(2,'0')}` : String(e))+' €'; };
const cents = (lo,hi,g)=>{ let p; do{ p=g.ri(lo,hi)*5; }while(p%100===0); return p; };   // ne apvalūs eurai
function genKaina(lv, g){
  const it=g.pk(ITEMS), it2=g.pk(ITEMS.filter(x=>x!==it));
  let txt, ask, x, ex, calc, step=100;
  const f=g.ri(0,[0,1,1,2][lv]);
  if(lv===0){ const n=g.ri(2,5), p=g.ri(1,5); txt=`Pirkai ${n} ${it[1]} po ${p} €.`; ask='Kiek mokėjai?'; calc=`${n}*${p}*100`; x=n*p*100; ex=`${n} × ${p} € = ${eur(x)}`; }
  else if(lv===1){
    if(f===0){ const B=g.pk([10,20]); let n,p; do{ n=g.ri(2,4); p=g.ri(2,5); }while(n*p>=B);
      txt=`Turėjai ${B} €. Pirkai ${n} ${it[1]} po ${p} €.`; ask='Kiek pinigų liko?'; calc=`(${B}-${n}*${p})*100`; x=(B-n*p)*100; ex=`${B} € ${MINUS} ${n} × ${p} € = ${eur(x)}`; }
    else { const n=g.ri(2,4), p=g.ri(2,6), q=g.ri(1,9);
      txt=`Pirkai ${n} ${it[1]} po ${p} € ir ${it2[0]} už ${q} €.`; ask='Kiek mokėjai iš viso?'; calc=`(${n}*${p}+${q})*100`; x=(n*p+q)*100; ex=`${n} × ${p} € + ${q} € = ${eur(x)}`; }
  } else if(lv===2){
    step=g.pk([10,100]);
    if(f===0){ const n=g.ri(2,6), p=cents(3,59,g); txt=`Pirkai ${n} ${it[1]} po ${eur(p)}.`; ask='Kiek mokėjai?'; calc=`${n}*${p}`; x=n*p; ex=`${n} × ${eur(p)} = ${eur(x)}`; }
    else { const B=g.pk([10,20]), P=cents(21,B*20-1,g); txt=`Pirkinys kainavo ${eur(P)}. Mokėjai ${B} € banknotu.`; ask='Kiek grąžos gavai?'; calc=`${B}*100-${P}`; x=B*100-P; ex=`${B} € ${MINUS} ${eur(P)} = ${eur(x)}`; }
  } else {
    step=g.pk([10,50,100]);
    if(f===0){ const nm=g.pk(BIG), P=g.ri(1,6)*20, d=g.pk([10,20,25,30,50]); txt=`${nm} kainavo ${P} €. Nuolaida ${d} %.`; ask='Kiek kainuoja su nuolaida?'; calc=`${P}*(100-${d})`; x=P*(100-d); ex=`${P} € ${MINUS} ${d} % = ${eur(x)}`; step=g.pk([100,500]); }
    else if(f===1){ const a=g.pk(KG), b=g.pk(KG.filter(y=>y!==a)), n=g.ri(2,4), m=g.ri(2,3), p=cents(16,59,g), q=cents(16,59,g);
      txt=`Pirkai ${n} kg ${a} po ${eur(p)} už kg ir ${m} kg ${b} po ${eur(q)} už kg.`; ask='Kiek mokėjai?'; calc=`${n}*${p}+${m}*${q}`; x=n*p+m*q; ex=`${n} × ${eur(p)} + ${m} × ${eur(q)} = ${eur(x)}`; }
    else { const n=g.ri(2,5), p=cents(30, Math.floor(3000/n/5), g), q=cents(100, Math.floor((5000-n*p-200)/5), g);
      txt=`Turėjai 50 €. Pirkai ${n} ${it[1]} po ${eur(p)} ir ${it2[0]} už ${eur(q)}.`; ask='Kiek pinigų liko?'; calc=`5000-${n}*${p}-${q}`; x=5000-n*p-q; ex=`50 € ${MINUS} ${n} × ${eur(p)} ${MINUS} ${eur(q)} = ${eur(x)}`; }
  }
  const L=ladderPos(x, step, g);
  return {q:{txt, calc}, opts:L.opts.map(eur), ans:L.ans, ask, ex, full:1, osm:1, sig:txt};
}
/* ---- Skaičiavimas: kuris didžiausias (artimos reikšmės – reikia skaičiuoti arba gerai įvertinti) ---- */
function genDidz(lv, g){
  const F=[
    [()=>{ const a=g.ri(1,9), b=g.ri(1,9); return [`${a} + ${b}`, a+b]; }],
    [()=>{ const a=g.ri(11,49), b=g.ri(2,9); return [`${a} + ${b}`, a+b]; }, ()=>{ const a=g.ri(20,60), b=g.ri(2,19); return [`${a} ${MINUS} ${b}`, a-b]; }, ()=>{ const a=g.ri(2,9), b=g.ri(2,9); return [`${a} × ${b}`, a*b]; }],
    [()=>{ const a=g.ri(11,39), b=g.ri(3,9); return [`${a} × ${b}`, a*b]; }, ()=>{ const a=g.ri(40,200), b=g.ri(15,99); return [`${a} + ${b}`, a+b]; }, ()=>{ const a=g.ri(150,400), b=g.ri(20,150); return [`${a} ${MINUS} ${b}`, a-b]; }],
    [()=>{ const a=g.ri(12,29), b=g.ri(12,19); return [`${a} × ${b}`, a*b]; }, ()=>{ const p=g.pk([10,20,25,50,75]), y=g.ri(5,45)*20; return [`${p} % iš ${y}`, p*y/100]; }, ()=>{ const a=g.ri(11,25), b=g.ri(11,19), c=g.ri(10,99); return [`${a} × ${b} ${MINUS} ${c}`, a*b-c]; }]][lv];
  const [lo,hi,sp]=[[7,14,6],[20,45,12],[80,240,20],[180,420,30]][lv];
  for(let t=0;t<300;t++){
    const V=g.ri(lo,hi), items=[], used=new Set();
    for(let k=0;k<4;k++) for(let s=0;s<3000;s++){ const [e,v]=g.pk(F)(); if(Math.abs(v-V)*2<=sp && !used.has(v)){ used.add(v); items.push([e,v]); break; } }
    if(items.length<4) continue;
    if(lv>0 && new Set(items.map(i=>i[0].replace(/\d+/g,''))).size<2) continue;   // bent dvi skirtingos formos
    const vals=items.map(i=>i[1]), mx=Math.max(...vals), a=vals.indexOf(mx);
    return {q:{}, opts:items.map(i=>i[0]), ans:a, cols:2, ask:'Kurio reikšmė didžiausia?', ex:`${items[a][0]} = ${mx}`, full:1, sig:items.map(i=>i[0]).sort().join('|')};
  }
  throw new Error('didz: nepavyko');
}
/* ---- Atmintis: kurio žodžio nebuvo (atpažinimas) ---- */
const WORDS = {
  gyv:['katė','šuo','arklys','karvė','ožka','avis','lapė','vilkas','kiškis','ežys','pelė','meška','briedis','voverė','žąsis','antis'],
  vai:['obuolys','kriaušė','slyva','vyšnia','braškė','morka','bulvė','svogūnas','agurkas','pomidoras','kopūstas','citrina','avietė'],
  dai:['stalas','kėdė','lova','spinta','lempa','šaukštas','peilis','puodelis','lėkštė','veidrodis','kilimas','laikrodis','langas'],
  gam:['upė','ežeras','kalnas','miškas','debesis','lietus','sniegas','vėjas','saulė','mėnulis','žvaigždė','jūra','akmuo','medis'],
  tra:['dviratis','laivas','lėktuvas','traukinys','autobusas','mašina','valtis','tramvajus'],
  dra:['kepurė','šalikas','pirštinė','striukė','suknelė','megztinis','kojinė','diržas','sijonas']};
function genNaujas(lv, g){
  const k=[3,4,6,8][lv], cats=g.sh(Object.keys(WORDS));
  // aukštesniuose lygiuose žodžiai iš mažiau kategorijų – naujas žodis panašus į matytus
  const use = lv<2? cats : cats.slice(0, lv===2? 3 : 2);
  const pool=g.sh(use.flatMap(c=>WORDS[c]));
  const shown=pool.slice(0,k), nw=pool[k];
  const opts=g.sh([nw, ...g.sh(shown.slice()).slice(0,3)]);
  return {q:{shown}, opts, ans:opts.indexOf(nw), show:[3000,3500,4500,5500][lv], cols:2,
    ask0:'Įsimink žodžius!', ask:'Kurio žodžio nebuvo?', ex:`Naujas žodis – „${nw}“`, sig:shown.slice().sort().join(',')+'>'+nw};
}
/* ---- Atmintis: kur buvo ženklas (objektas + vieta) ---- */
const MSYM=['c','s','t','rombas','zv'];
function genKurbuvo(lv, g){
  const gs=[2,3,3,4][lv], k=[4,4,6,8][lv];
  let syms;
  if(lv<2){ const sh=g.sh(MSYM.slice()), cl=g.sh(PAL6.slice()); syms=arr(k,i=>({s:sh[i], c:cl[i]})); }
  else if(lv===2){ const cl=g.sh(PAL6.slice()); syms=arr(k,i=>({s:g.pk(MSYM), c:cl[i]})); }
  else { syms=[]; for(const s of g.sh(MSYM.slice()).slice(0,4)){ const [c1,c2]=g.sh(PAL6.slice()); syms.push({s, c:c1}, {s, c:c2}); } g.sh(syms); }
  const cells=g.sh(arr(gs*gs,i=>i)).slice(0,k);
  const items=syms.map((sy,i)=>({s:sy.s, c:sy.c, cell:cells[i]}));
  const tg=g.ri(0,k-1), T0=items[tg];
  let others=g.sh(items.filter((_,i)=>i!==tg));
  if(lv===3) others.sort((a,b)=>(b.s===T0.s)-(a.s===T0.s));        // ta pati forma kita spalva – stipriausias trukdis
  const opts=g.sh([[T0.cell], ...others.slice(0,3).map(o=>[o.cell])]);
  return {q:{g:gs, items, tg}, opts, ans:opts.findIndex(o=>o[0]===T0.cell), show:[2500,3000,3500,4500][lv],
    ask0:'Įsimink, kur kuris ženklas!', ask:'Kur buvo šis ženklas?', ex:'', al:opts.map(o=>`${Math.floor(o[0]/gs)+1} eilutė, ${o[0]%gs+1} stulpelis`)};
}
/* ---- Erdvinis: veidrodinis atspindys ---- */
const mirY = cells=>norm(cells.map(([x,y])=>[x,-y]));
function genVeidr(lv, g){
  const n=[4,5,6,7][lv];
  for(let tries=0; tries<500; tries++){
    const S=polyo(n,g), ax = lv===0? 'v' : g.pk(['v','h']);
    const M = ax==='v'? mirror(S) : mirY(S), MO = ax==='v'? mirY(S) : mirror(S);
    if(key(M)===key(S)) continue;                          // simetriška – atspindys sutaptų su originalu
    const other=()=>{ for(let t=0;t<100;t++){ const o=polyo(n,g); if(!congruent(o,S)) return o; } return null; };
    let wrong;
    if(lv===0) wrong=[S, other(), other()];
    else if(lv===1) wrong=[S, rotN(S,g.pk([1,3])), MO];
    else if(lv===2) wrong=[MO, rotN(M,g.pk([1,3])), S];
    else wrong=[MO, nearMiss(M,g), rotN(M,g.pk([1,3]))];
    if(wrong.some(w=>!w)) continue;
    const opts=[M, ...wrong], keys=opts.map(key);
    if(new Set(keys).size<4 || keys.filter(k2=>k2===key(M)).length!==1) continue;
    const idx=g.sh([0,1,2,3]), sh=idx.map(i=>opts[i]);
    const box=Math.max(...[S,...sh].map(c=>Math.max(...c.map(q=>Math.max(q[0],q[1])))+1));
    return {q:{cells:S, ax, box}, opts:sh, ans:idx.indexOf(0), ask:'Koks bus atspindys veidrodyje?', ex:'Veidrodis – punktyrinė linija: figūra apverčiama per ją'};
  }
  throw new Error('veidr: nepavyko');
}
/* ---- Erdvinis: kubo išklotinė ---- */
/* sulanksto išklotinę: kiekvienam langeliui – išorinės normalės kryptis; 6 skirtingos = tinkama išklotinė */
function cubeFold(cells){
  const idx=new Map(cells.map((c,i)=>[c.join(','),i])), F=new Array(cells.length), neg=a=>a.map(x=>-x);
  F[0]={n:[0,0,1], u:[1,0,0], v:[0,1,0]}; const st=[0];
  while(st.length){ const i=st.pop(), [x,y]=cells[i], f=F[i];
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const j=idx.get((x+dx)+','+(y+dy)); if(j==null || F[j]) continue;
      F[j] = dx===1? {n:f.u, u:neg(f.n), v:f.v} : dx===-1? {n:neg(f.u), u:f.n, v:f.v} : dy===1? {n:f.v, u:f.u, v:neg(f.n)} : {n:neg(f.v), u:f.u, v:f.n};
      st.push(j); } }
  return F.map(f=>f? f.n.map(z=>z||0).join(',') : null);
}
function genKubas(lv, g){
  for(let t=0;t<3000;t++){
    let c;
    if(lv===0){ const a=g.ri(0,3), b=g.ri(0,3); c=norm([[a,0],[0,1],[1,1],[2,1],[3,1],[b,2]]); }
    else c=polyo(6,g);
    const w=Math.max(...c.map(q=>q[0]))+1, hh=Math.max(...c.map(q=>q[1]))+1;
    if(hh>w) c=rot(c);
    if(lv>0 && g.R()<.5) c=rotN(c,2);
    const N=cubeFold(c); if(N.includes(null) || new Set(N).size!==6) continue;
    const opp=N.map(nv=>N.indexOf(nv.split(',').map(z=>(-z)||0).join(',')));
    const lab=g.sh('ABCDEF'.split(''));
    const line=(i,j)=>c[i][0]===c[j][0] || c[i][1]===c[j][1];
    const touch=(i,j)=>Math.abs(c[i][0]-c[j][0])+Math.abs(c[i][1]-c[j][1])===1;
    if(lv<3){
      const xs=arr(6,i=>i).filter(i=>lv<2 || !line(i,opp[i])); if(!xs.length) continue;
      const x=g.pk(xs), o=opp[x], adj=g.sh(arr(6,i=>i).filter(i=>i!==x && i!==o)).slice(0,3);
      const opts=g.sh([lab[o], ...adj.map(i=>lab[i])]);
      return {q:{cells:c, lab, x}, opts, ans:opts.indexOf(lab[o]), ask:`Kuri raidė bus priešais ${lab[x]}?`, ex:`Sulankstus kubą priešais ${lab[x]} – ${lab[o]}`};
    }
    const P=(i,j)=>[lab[i],lab[j]].sort().join(' ir ');
    const ops=arr(6,i=>i).filter(i=>i<opp[i] && !line(i,opp[i])); if(!ops.length) continue;
    const a=g.pk(ops);
    const lures=[]; for(let i=0;i<6;i++) for(let j=i+1;j<6;j++) if(opp[i]!==j && !touch(i,j)) lures.push(P(i,j));
    if(lures.length<3) continue;
    const opts=g.sh([P(a,opp[a]), ...g.sh(lures).slice(0,3)]);
    return {q:{cells:c, lab, x:-1}, opts, ans:opts.indexOf(P(a,opp[a])), ask:'Kurios sienos bus priešingos?', ex:`Priešingos sienos: ${P(a,opp[a])}`};
  }
  throw new Error('kubas: nepavyko');
}
/* ---- Logika: matrica (forma, spalva, užpildas pagal eilutes, stulpelius ar lotyniškąjį kvadratą) ---- */
const MCOL=['#e03131','#1c7ed6','#2f9e44','#f0a500'], MFILL=['f','o','p'], MSH3=['c','s','t'];
const FILLN={f:'pilnas', o:'tuščias', p:'su tašku'};
function genMatrica(lv, g){
  const n = lv===0? 2 : 3, A=['sh','c','f'];
  const V={sh:g.sh(MSH3.slice()), c:g.sh(MCOL.slice()).slice(0,3), f:g.sh(MFILL.slice())};
  const at=g.sh(A.slice()); const co={};
  if(lv===0){ co[at[0]]=[1,0]; co[at[1]]=[0,1]; co[at[2]]=[0,0]; }
  else if(lv===1){ co[at[0]]=g.pk([[1,0],[0,1]]); co[at[1]]=g.pk([[1,1],[1,2]]); co[at[2]]=[0,0]; }
  else if(lv===2){ co[at[0]]=[1,0]; co[at[1]]=[0,1]; co[at[2]]=g.pk([[1,1],[1,2]]); }
  else { const L=g.sh([[1,1],[1,2],[2,1]]); A.forEach((a,i)=>co[a]=L[i]); }
  const cell=(r,c)=>({sh:V.sh[(co.sh[0]*r+co.sh[1]*c)%n], c:V.c[(co.c[0]*r+co.c[1]*c)%n], f:V.f[(co.f[0]*r+co.f[1]*c)%n]});
  const m=arr(n,r=>arr(n,c=>cell(r,c))); const ans=m[n-1][n-1]; m[n-1][n-1]=null;
  const varying=A.filter(a=>co[a][0]||co[a][1]);
  const cand=[];
  for(const a of A) for(const v of V[a]) if(v!==ans[a]) cand.push({o:{...ans, [a]:v}, w:(lv>=2 && !varying.includes(a))? 1 : 0});
  g.sh(cand); cand.sort((x,y)=>x.w-y.w);
  const opts=g.sh([ans, ...cand.slice(0,3).map(x=>x.o)]);
  return {q:{m, n}, opts, ans:opts.indexOf(ans), ask:'Kas turi būti vietoje „?“', ex:'Kiekvienoje eilutėje ir stulpelyje kartojasi ta pati taisyklė', al:opts.map(o=>`${SHAPES[MSH3.indexOf(o.sh)]}, ${FILLN[o.f]}`)};
}
/* ---- Dėmesys: kryptis (rodyklių trukdžiai) ---- */
const DIRN=['į dešinę','žemyn','į kairę','aukštyn'], DORD=[2,3,1,0];
function genKryptis(lv, g){
  const n=[5,5,7,9][lv], pos=g.ri(0,n-1), D4=[0,1,2,3], H=[0,2];
  const td=g.pk(lv===0? H : D4); let dirs, lure=-1;
  if(lv===0) dirs=arr(n,()=>g.pk(H));
  else if(lv===1){ const fd = g.R()<.75? g.pk(D4.filter(d=>d!==td)) : td; dirs=arr(n,()=>fd); }
  else if(lv===2){ const [a,b]=g.sh(D4.filter(d=>d!==td)); dirs=arr(n,()=>g.pk([a,b])); }
  else { dirs=arr(n,()=>g.pk(D4.filter(d=>d!==td))); lure=g.pk(arr(n,i=>i).filter(i=>i!==pos)); }
  dirs[pos]=td;
  return {q:{dirs, pos, lure}, opts:DORD.map(d=>({d})), ans:DORD.indexOf(td), ask:'Kur rodo raudona rodyklė?',
    ex:`Raudona rodyklė rodė ${DIRN[td]}`, al:DORD.map(d=>DIRN[d])};
}
/* ---- Dėmesys: rask kitokį ženklą (kurioje ketvirtyje) ---- */
const RPAIRS=[[['O','X'],['A','O'],['T','O'],['L','O'],['H','O']],
  [['E','F'],['O','Q'],['M','N'],['P','R'],['C','G'],['V','Y']],
  [['b','d'],['p','q'],['u','n'],['m','n'],['6','9'],['W','V']],
  [['z','ž'],['s','š'],['c','č'],['e','ė'],['a','ą'],['u','ū'],['i','į'],['e','ę']]];
const QN=['viršuje kairėje','viršuje dešinėje','apačioje kairėje','apačioje dešinėje'];
function genRask(lv, g){
  const [R,C]=[[4,4],[4,6],[6,8],[6,10]][lv];
  const [a,b]=g.sh(g.pk(RPAIRS[lv]).slice());
  const pos=g.ri(0,R*C-1), r=Math.floor(pos/C), c=pos%C, qd=(r<R/2?0:2)+(c<C/2?0:1);
  return {q:{R, C, a, b, pos}, opts:[0,1,2,3].map(i=>({qd:i})), ans:qd, ask:'Kurioje dalyje kitoks ženklas?', ex:`Kitoks ženklas „${b}“ buvo ${QN[qd]}`, al:QN};
}

const GEN = {mint:genMint, seka:genSeka, kitas:genKitas, fig:genFig, skseka:genSkseka, rastas:genRastas, skaiciuok:genSkaiciuok, stroop:genStroop,
  trukst:genTrukst, kaina:genKaina, didz:genDidz, naujas:genNaujas, kurbuvo:genKurbuvo, veidr:genVeidr, kubas:genKubas, matrica:genMatrica, kryptis:genKryptis, rask:genRask};
function gen(t, lv, seed){
  const g = mk(seed); const P = GEN[t](lv, g);
  P.t=t; P.lv=lv; P.show=P.show||0; P.cols=P.cols||4; P.lim=TYPES[t].lim[lv];
  return P;
}
/* raundo tipas: atsitiktinė, bet abiem vienoda tvarka; tas pats tipas iš eilės nesikartoja */
let PERMS=null;
function roundType(cfg, r){
  const L = TYPE_IDS.filter(t=>cfg.types.includes(t)); const n=L.length; if(!n) return 'mint';
  const k=cfg.seed+'|'+L.join(',');
  if(!PERMS || PERMS.k!==k) PERMS={k, list:[]};
  const P=PERMS.list, cyc=Math.floor((r-1)/n);
  while(P.length<=cyc){ const c=P.length, g=mk(hashStr(cfg.seed+'#'+c)), perm=g.sh(L.slice()), prevLast=c? P[c-1][n-1] : null;
    if(n>1 && perm[0]===prevLast) [perm[0],perm[1]]=[perm[1],perm[0]]; P.push(perm); }
  return P[cyc][(r-1)%n];
}
/* uždavinio „parašas“: vienodas parašas = tas pats uždavinys */
const sigOf = P=> P.t+'|'+(P.sig!=null? P.sig : JSON.stringify([P.q, P.opts]));
const NOREP = 20;   // per tiek raundų iš eilės uždavinys nesikartoja
let MEMO=null;
/* Raundo uždavinys: abu įrenginiai jį apskaičiuoja vienodai (deterministiškai iš sėklos, tipų ir lygio).
   Jei uždavinys sutampa su vienu iš 19 ankstesnių raundų – generuojamas kitas (sėkla su priesaga ~1, ~2…). */
function roundProblem(cfg, r){
  const types=TYPE_IDS.filter(t=>cfg.types.includes(t)).join(',');
  const k=cfg.seed+'|'+types+'|'+cfg.plv;
  if(!MEMO || MEMO.k!==k) MEMO={k, list:[], sig:[]};
  const L=MEMO.list, S=MEMO.sig;
  while(L.length<r){
    const i=L.length+1, t=roundType(cfg,i), recent=new Set(S.slice(-(NOREP-1)));
    let P=null, s='';
    for(let a=0;a<80;a++){ P=gen(t, cfg.plv, hashStr(cfg.seed+':'+i+(a?'~'+a:''))); s=sigOf(P); if(!recent.has(s)) break; }
    L.push(JSON.stringify(P)); S.push(s);
  }
  return JSON.parse(L[r-1]);
}
/* išlyginimas: sunkumas pagal silpnesnįjį; stipresniam starto delsa (ir, jei pažymėta, daugiau taškų) */
function handicap(l0, l1, N, extra){
  const m=Math.min(l0,l1);
  return {plv:m, d:[(l0-m)*STEP,(l1-m)*STEP], tg: extra? [N+(l0-m), N+(l1-m)] : [N,N]};
}

/* ======================= piešimas ======================= */
const NS='http://www.w3.org/2000/svg';
function svg(vb, inner, cls){ const s=document.createElementNS(NS,'svg'); s.setAttribute('viewBox',vb); s.setAttribute('class',cls||'dv-svg'); s.setAttribute('aria-hidden','true'); s.innerHTML=inner; return s; }
function shapePath(s, x, y, r, fill){
  if(s==='c'||s==='apskritimas') return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  if(s==='s'||s==='kvadratas') return `<rect x="${(x-r*.88).toFixed(1)}" y="${(y-r*.88).toFixed(1)}" width="${(r*1.76).toFixed(1)}" height="${(r*1.76).toFixed(1)}" rx="${(r*.12).toFixed(1)}" fill="${fill}"/>`;
  if(s==='t'||s==='trikampis') return `<polygon points="${x},${(y-r*1.05).toFixed(1)} ${(x+r*1.05).toFixed(1)},${(y+r*.8).toFixed(1)} ${(x-r*1.05).toFixed(1)},${(y+r*.8).toFixed(1)}" fill="${fill}"/>`;
  if(s==='rombas') return `<polygon points="${x},${y-r*1.1} ${x+r*.8},${y} ${x},${y+r*1.1} ${x-r*.8},${y}" fill="${fill}"/>`;
  const pts=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, q=i%2?r*.45:r*1.08; pts.push((x+q*Math.cos(a)).toFixed(1)+','+(y+q*Math.sin(a)).toFixed(1)); }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
}
function figSVG(cells, box, cls){
  const w=Math.max(...cells.map(c=>c[0]))+1, hh=Math.max(...cells.map(c=>c[1]))+1, ox=(box-w)/2, oy=(box-hh)/2;
  return svg(`-0.15 -0.15 ${box+.3} ${box+.3}`, cells.map(([x,y])=>`<rect x="${x+ox}" y="${y+oy}" width="1" height="1" rx=".08" class="dv-fc"/>`).join(''), cls);
}
function gridSVG(gs, lit, cls){
  let s=''; for(let i=0;i<gs*gs;i++){ const x=i%gs, y=Math.floor(i/gs); s+=`<rect x="${x+.06}" y="${y+.06}" width=".88" height=".88" rx=".12" class="${lit.includes(i)?'dv-gl':'dv-g0'}"/>`; }
  return svg(`0 0 ${gs} ${gs}`, s, cls);
}
function symSVG(it, x, y, r){ return shapePath(it.s, x, y, r, it.c); }
function placeSVG(q, cls){
  let s=''; for(let i=0;i<q.g*q.g;i++){ const x=i%q.g, y=Math.floor(i/q.g); s+=`<rect x="${x+.05}" y="${y+.05}" width=".9" height=".9" rx=".1" class="dv-g0"/>`; }
  for(const it of q.items) s+=symSVG(it, it.cell%q.g+.5, Math.floor(it.cell/q.g)+.5, .3);
  return svg(`0 0 ${q.g} ${q.g}`, s, cls);
}
function mirSVG(q, cls){
  const b=q.box, cells=q.cells, w=Math.max(...cells.map(c=>c[0]))+1, hh=Math.max(...cells.map(c=>c[1]))+1, ox=(b-w)/2, oy=(b-hh)/2;
  let s=cells.map(([x,y])=>`<rect x="${x+ox}" y="${y+oy}" width="1" height="1" rx=".08" class="dv-fc"/>`).join('');
  const W=q.ax==='v'? b+.9 : b, H=q.ax==='v'? b : b+.9;
  s+= q.ax==='v'? `<line x1="${b+.5}" y1="-.1" x2="${b+.5}" y2="${b+.1}" class="dv-mline"/>` : `<line x1="-.1" y1="${b+.5}" x2="${b+.1}" y2="${b+.5}" class="dv-mline"/>`;
  return svg(`-0.15 -0.15 ${W+.3} ${H+.3}`, s, cls);
}
function netSVG(q, cls){
  const w=Math.max(...q.cells.map(c=>c[0]))+1, hh=Math.max(...q.cells.map(c=>c[1]))+1;
  const s=q.cells.map(([x,y],i)=>`<rect x="${x+.03}" y="${y+.03}" width=".94" height=".94" class="${i===q.x?'dv-nx':'dv-nf'}"/><text x="${x+.5}" y="${y+.53}" class="${i===q.x?'dv-ntx':'dv-nt'}">${q.lab[i]}</text>`).join('');
  return svg(`-0.05 -0.05 ${w+.1} ${hh+.1}`, s, cls);
}
function mShape(o, x, y, r){
  if(o.f==='f') return shapePath(o.sh, x, y, r, o.c);
  let s=shapePath(o.sh, x, y, r, 'none').replace('fill="none"', `fill="none" stroke="${o.c}" stroke-width="${(r*.24).toFixed(3)}" stroke-linejoin="round"`);
  if(o.f==='p') s+=`<circle cx="${x}" cy="${y+(o.sh==='t'?r*.15:0)}" r="${(r*.3).toFixed(3)}" fill="${o.c}"/>`;
  return s;
}
function matSVG(q, cls){
  let s=''; for(let r=0;r<q.n;r++) for(let c=0;c<q.n;c++){ const o=q.m[r][c];
    s+=`<rect x="${c+.04}" y="${r+.04}" width=".92" height=".92" rx=".08" class="${o?'dv-mc':'dv-mq'}"/>`;
    s+= o? mShape(o, c+.5, r+.5, .3) : `<text x="${c+.5}" y="${r+.55}" class="dv-nt">?</text>`; }
  return svg(`0 0 ${q.n} ${q.n}`, s, cls);
}
const ARROW='<path d="M-.36 -.11 H.08 V-.3 L.4 0 L.08 .3 V.11 H-.36 Z"/>';
function arrSVG(q, cls){
  const s=q.dirs.map((d,i)=>`<g transform="translate(${i+.5} .5) rotate(${d*90})" class="${i===q.pos?'dv-at':i===q.lure?'dv-al':'dv-af'}">${ARROW}</g>`).join('');
  return svg(`0 0 ${q.dirs.length} 1`, s, cls);
}
function raskSVG(q, cls){
  let s=`<line x1="${q.C/2}" y1="0" x2="${q.C/2}" y2="${q.R}" class="dv-qline"/><line x1="0" y1="${q.R/2}" x2="${q.C}" y2="${q.R/2}" class="dv-qline"/>`;
  for(let i=0;i<q.R*q.C;i++) s+=`<text x="${i%q.C+.5}" y="${Math.floor(i/q.C)+.56}" class="dv-rt">${i===q.pos?q.b:q.a}</text>`;
  return svg(`0 0 ${q.C} ${q.R}`, s, cls);
}
function quadSVG(k, cls){
  let s=''; for(let i=0;i<4;i++) s+=`<rect x="${(i%2)*1.05}" y="${Math.floor(i/2)*1.05}" width="1" height="1" rx=".14" class="${i===k?'dv-gl':'dv-g0'}"/>`;
  return svg('-0.05 -0.05 2.15 2.15', s, cls);
}
function visual(P, ph){
  const q=P.q;
  switch(P.t){
    case 'mint': return h('div',{class:'dv-big'}, q.txt+' = ?');
    case 'seka': return h('div',{class:'dv-big dv-seq'}, q.terms.join(', ')+', ?');
    case 'kitas': return h('div',{class:'dv-hint'}, q.kind==='sh'? 'Trys figūros vienodos formos, viena – kitokia.' : 'Trys skaičiai turi bendrą savybę, vienas – ne.');
    case 'fig': return figSVG(q.cells, q.box, 'dv-svg dv-fig');
    case 'skseka': return ph==='show'? h('div',{class:'dv-big dv-mono'}, q.s.split('').join(' ')) : h('div',{class:'dv-hint'},'Seka paslėpta. Rink iš atminties!');
    case 'rastas': return ph==='show'? gridSVG(q.g, q.lit, 'dv-svg dv-grid') : h('div',{class:'dv-hint'},'Raštas paslėptas. Rink iš atminties!');
    case 'skaiciuok': return svg(`0 0 ${q.W} ${q.H}`, q.pts.map(o=>shapePath(o.s,o.x,o.y,o.r,o.c)).join(''), 'dv-svg dv-field');
    case 'stroop': return h('div',{class:'dv-word', style:{color:COLS[q.ink].c}}, SNAME[q.word]);
    case 'trukst': return h('div',{class:'dv-big'}, q.txt);
    case 'kaina': return h('div',{class:'dv-text'}, q.txt);
    case 'didz': return h('div',{class:'dv-hint'}, 'Apskaičiuok arba gerai įvertink mintyse.');
    case 'naujas': return ph==='show'? h('div',{class:'dv-words'}, q.shown.map(w=>h('span',null,w))) : h('div',{class:'dv-hint'},'Žodžiai paslėpti. Trys iš jų buvo, vienas – naujas.');
    case 'kurbuvo': return ph==='show'? placeSVG(q, 'dv-svg dv-grid') : svg('0 0 40 40', symSVG(q.items[q.tg],20,20,15), 'dv-svg dv-tsym');
    case 'veidr': return mirSVG(q, 'dv-svg dv-fig');
    case 'kubas': return netSVG(q, 'dv-svg dv-net');
    case 'matrica': return matSVG(q, 'dv-svg dv-mat');
    case 'kryptis': return arrSVG(q, 'dv-svg dv-arr');
    case 'rask': return raskSVG(q, 'dv-svg dv-rask');
  }
}
function optContent(P, i){
  const o=P.opts[i];
  switch(P.t){
    case 'kitas': return P.q.kind==='sh'? svg('0 0 40 40', shapePath(o.sh,20,20,13,o.c), 'dv-svg dv-osh') : String(o);
    case 'fig': return figSVG(o, P.q.box, 'dv-svg dv-ofig');
    case 'skseka': return h('span',{class:'dv-mono'}, o);
    case 'rastas': return gridSVG(P.q.g, o, 'dv-svg dv-ogrid');
    case 'stroop': { const s=h('span',{class:'dv-sname'}); if(o.sw) s.append(h('i',{class:'dv-sw', style:{background:COLS[o.c].c}})); s.append(h('b',{style:o.lab!=null?{color:COLS[o.lab].c}:null}, SNAME[o.c])); return s; }
    case 'kurbuvo': return gridSVG(P.q.g, o, 'dv-svg dv-ogrid');
    case 'veidr': return figSVG(o, P.q.box, 'dv-svg dv-ofig');
    case 'matrica': return svg('0 0 1 1', mShape(o,.5,.5,.32), 'dv-svg dv-omat');
    case 'kryptis': return svg('-0.5 -0.5 1 1', `<g transform="rotate(${o.d*90})" class="dv-af">${ARROW}</g>`, 'dv-svg dv-oarr');
    case 'rask': return quadSVG(o.qd, 'dv-svg dv-oquad');
    default: return String(o);
  }
}
const sec = ms=>(ms/1000).toFixed(1).replace('.',',')+' s';
const clampName = (s, d)=>{ s=String(s==null?'':s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,'').trim().slice(0,14); return s||d; };
const now = ()=>performance.now();

/* ======================= sesija ======================= */
const PRE=1400, RES=2800, GRACE=1600, HB=1500, LOST=6000;
let SES=null;
function T(ms, fn){ if(!SES) return 0; const s=SES; const id=setTimeout(()=>{ s.timers.delete(id); if(SES===s) fn(); }, ms); s.timers.add(id); return id; }
function untimer(id){ if(SES && id){ clearTimeout(id); SES.timers.delete(id); } }
function destroy(){
  if(!SES) return; const s=SES; SES=null;
  s.timers.forEach(clearTimeout); cancelAnimationFrame(s.raf);
  if(s.key) document.removeEventListener('keydown', s.key);
  if(s.net) netClose(s.net);
  if(s.p2pUi) s.p2pUi.destroy();
  if(s.full) s.full.remove();
  document.documentElement.classList.remove('dv-lock');
}
window.addEventListener('hashchange', ()=>{ if(decodeURIComponent(location.hash.slice(1))!=='dvikovos') destroy(); });

/* ======================= dvikovos eiga =======================
   mode: split | cpu | host | guest.  Žaidėjai 0 ir 1 (šeimininkas = 0, svečias = 1).
   Teisėjas (split/cpu/host): raundą laimi mažiausias teisingo atsakymo laikas (ms nuo atsakymų fazės pradžios
   SAVAME įrenginyje), todėl tinklo vėlavimas laimėtojo nelemia. Svečias rezultatus gauna iš šeimininko. */
function Match(mode, cfg, net){
  const M = {mode, cfg, net, r:0, ph:'idle', P:null, t0:0, ans:[null,null], lock:[false,false], sc:[0,0], res:null, hist:[], over:false,
    rt:[], cpu:null, pend:0};
  M.local = p => mode==='split' || (mode==='guest'? p===1 : p===0);
  const rtimer = (ms,fn)=>{ const id=T(ms,fn); M.rt.push(id); return id; };
  const clearRound = ()=>{ M.rt.forEach(untimer); M.rt=[]; };
  M.elapsed = ()=> M.ph==='ans' ? now()-M.t0 : 0;
  M.lim = ()=> M.P.lim + Math.max(cfg.d[0], cfg.d[1]);
  M.startRound = r=>{
    clearRound(); M.r=r; M.P=roundProblem(cfg, r); M.ph='pre'; M.ans=[null,null]; M.lock=[false,false]; M.res=null; M.cpu=null;
    if(mode==='host') net.pubSt({mid:cfg.seed, r, ph:'go', sc:M.sc.slice()});
    paint();
    rtimer(PRE, ()=>{ if(M.P.show){ M.ph='show'; paint(); rtimer(M.P.show, toAns); } else toAns(); });
  };
  function toAns(){
    M.ph='ans'; M.t0=now(); paint();
    if(mode==='cpu') planCpu();
    if(mode==='guest') rtimer(M.lim()+50, paint);
    else rtimer(M.lim() + (mode==='host'? GRACE : 0), ()=>judge(true));
  }
  function planCpu(){
    const c=cfg.cpu, base=TYPES[M.P.t].cpu*[.7,.85,1,1.3][cfg.plv]*[1.9,1.35,1,.72][c]*(.75+Math.random()*.55);
    const ok=Math.random()<[.72,.82,.9,.96][c];
    const at=cfg.d[1]+base;
    M.cpu={t:base, at, ok, done:false};
    if(at<M.lim()) rtimer(at, ()=>{ const wr=[0,1,2,3].filter(i=>i!==M.P.ans); M.cpu.done=true; tap(1, ok? M.P.ans : wr[Math.floor(Math.random()*3)], true); });
  }
  function tap(p, c, isCpu){
    if(M.ph!=='ans' || M.over || M.lock[p] || M.ans[p]) return false;
    if(!isCpu && !M.local(p)) return false;
    const ms=now()-M.t0;
    if(ms<cfg.d[p] || ms>M.lim()) return false;
    const ok = c===M.P.ans;
    M.ans[p]={c, ms:Math.round(ms), ok}; if(!ok) M.lock[p]=true;
    paint(true);
    if(mode==='guest') net.pubAns({r:M.r, c, ms:Math.round(ms)});
    else judge(false);
    return true;
  }
  M.tap = tap;
  M.debugShow = (P, ph)=>{ clearRound(); M.r++; M.P=P; M.ph=ph||'ans'; M.ans=[null,null]; M.lock=[false,false]; M.t0=now(); paint(); };   // tik testams
  /* šeimininkui: svečio atsakymas iš presence */
  M.remoteAns = a=>{
    if(mode!=='host' || !a || a.r!==M.r || M.ans[1] || M.ph!=='ans') return;
    const c=a.c|0; if(c<0||c>3) return;
    const ms=Math.max(+a.ms||0, cfg.d[1]);            // svečio laikas negali būti trumpesnis už jo delsą
    const ok=c===M.P.ans; M.ans[1]={c, ms:Math.round(ms), ok}; if(!ok) M.lock[1]=true;
    paint(true); judge(false);
  };
  function judge(final){
    if(M.ph!=='ans') return;
    untimer(M.pend); M.pend=0;
    const e=now()-M.t0;
    const ok=[0,1].filter(p=>M.ans[p]&&M.ans[p].ok).sort((a,b)=>M.ans[a].ms-M.ans[b].ms);
    if(ok.length){
      const w=ok[0], o=1-w;
      const remote = mode==='host' && o===1;
      const settled = M.ans[o] || !remote || e >= M.ans[w].ms + GRACE;
      if(settled || final) return finish(w);
      M.pend = rtimer(M.ans[w].ms + GRACE - e + 5, ()=>judge(false));
      return;
    }
    if(M.lock[0] && M.lock[1]) return finish(-1);
    if(final) finish(-1);
  }
  function finish(w){
    clearRound(); M.ph='res';
    if(w>=0) M.sc[w]++;
    M.res={w, ms:M.ans.map(a=>a?a.ms:null), c:M.ans.map(a=>a?a.c:null)};
    M.hist.push({r:M.r, t:M.P.t, w, ans:M.ans.map(a=>a&&{...a})});
    M.over = w>=0 && M.sc[w]>=cfg.tg[w];
    if(mode==='host') net.pubSt({mid:cfg.seed, r:M.r, ph:'res', w, sc:M.sc.slice(), c:M.res.c, ms:M.res.ms, over:M.over});
    paint();
    rtimer(RES, next);
  }
  function next(){
    if(M.over){ M.ph='over'; paint(); return; }
    if(mode==='host' && net.lost){ rtimer(500, next); return; }   // laukiame, kol varžovas grįš
    M.startRound(M.r+1);
  }
  /* svečiui: šeimininko būsena */
  M.hostSt = st=>{
    if(mode!=='guest' || !st) return;
    const r=st.r|0; if(r<1) return;
    if(r>M.r){ M.startRound(r); if(Array.isArray(st.sc)){ M.sc=[st.sc[0]|0, st.sc[1]|0]; paint(); } }
    if(r===M.r && st.ph==='res' && M.ph!=='res' && M.ph!=='over'){
      clearRound(); M.ph='res'; const w=st.w|0;
      M.sc=[st.sc[0]|0, st.sc[1]|0];
      const rem=(Array.isArray(st.ms)?st.ms:[]);
      M.res={w:(w===0||w===1)?w:-1, ms:[rem[0]??null, M.ans[1]?M.ans[1].ms:(rem[1]??null)], c:Array.isArray(st.c)?st.c:[null,null]};
      M.hist.push({r, t:M.P.t, w:M.res.w, ans:[st.c&&st.c[0]!=null?{c:st.c[0], ms:rem[0], ok:st.c[0]===M.P.ans}:null, M.ans[1]&&{...M.ans[1]}]});
      M.over=!!st.over; paint();
      rtimer(RES, ()=>{ if(M.over){ M.ph='over'; paint(); } });
    }
  };
  return M;
}

/* ======================= dvikovos vaizdas ======================= */
function makePanel(p, flip){
  const el=h('div',{class:'dv-half'+(flip?' flip':''), 'data-p':p});
  const nm=h('b',{class:'dv-nm'}), sc=h('span',{class:'dv-sc'}), os=h('span',{class:'dv-os'});
  const ask=h('div',{class:'dv-ask'}), vis=h('div',{class:'dv-vis'}), opts=h('div',{class:'dv-opts'});
  const wt=h('b'), wb=h('i'), wait=h('div',{class:'dv-wait'}, h('span',null,'Išlyginimas'), wt, h('span',{class:'dv-wbar'}, wb));
  const st=h('div',{class:'dv-st', 'aria-live':'polite'}), tb=h('i');
  el.append(h('div',{class:'dv-bar'}, nm, sc, os), ask, vis, h('div',{class:'dv-ow'}, opts, wait), st, h('div',{class:'dv-tb'}, tb));
  return {p, el, nm, sc, os, ask, vis, opts, wait, wt, wb, st, tb, btns:[], key:''};
}
function dots(n, of){ let s=''; for(let i=0;i<of;i++) s+= i<n?'●':'○'; return of>10? `${n} / ${of}` : s; }
function stats(M, p){
  const a=M.hist.map(x=>x.ans[p]).filter(Boolean), ok=a.filter(x=>x.ok);
  const avg = ok.length? sec(ok.reduce((s,x)=>s+x.ms,0)/ok.length) : '—';
  return `Teisingai: ${ok.length} · klaidų: ${a.length-ok.length} · vid. laikas: ${avg}`;
}
function paintPanel(V, M, light){
  const p=V.p, o=1-p, cfg=M.cfg, P=M.P, names=cfg.names;
  V.nm.textContent=names[p]; V.sc.textContent=dots(M.sc[p], cfg.tg[p]);
  V.os.textContent=`${names[o]}: ${M.sc[o]} / ${cfg.tg[o]}`;
  const stage = M.ph==='pre'?'pre': M.ph==='show'?'show': M.ph==='over'?'over':'q';
  const k=M.r+'|'+stage;
  if(!light && V.key!==k){
    V.key=k; V.vis.textContent=''; V.opts.textContent=''; V.btns=[];
    V.el.dataset.stage=stage; V.opts.className='dv-opts c'+P.cols;
    if(stage==='pre'){
      const T0=TYPES[P.t], A=AREA[T0.a];
      V.ask.textContent=`Raundas ${M.r}`;
      V.vis.append(h('div',{class:'dv-intro'}, h('span',{class:'dv-chip', style:{'--ac':A.c}}, A.n), h('b',null,T0.n), h('span',null,'Pasiruošk…')));
    } else if(stage==='show'){
      V.ask.textContent=P.ask0; V.vis.append(visual(P,'show'));
    } else if(stage==='over'){
      const w=M.sc[0]>=cfg.tg[0]?0:1;
      V.ask.textContent='Dvikova baigta';
      V.vis.append(h('div',{class:'dv-intro dv-fin'}, h('b',{class:w===p?'win':''}, w===p? (M.mode==='split'||M.local(p)?'Laimėjai!':`Laimėjo ${names[p]}!`) : `Laimėjo ${names[w]}`),
        h('span',{class:'dv-final'}, `${M.sc[p]} : ${M.sc[o]}`), h('span',{class:'dv-stat'}, stats(M,p))));
    } else {
      V.ask.textContent=P.ask; V.vis.append(visual(P,'ans'));
      for(let i=0;i<4;i++){
        const oc=optContent(P,i);
        const b=h('button',{class:'dv-o'+(P.osm?' sm':''), type:'button', 'aria-label':`Atsakymas ${i+1}`+(P.al? `: ${P.al[i]}` : typeof oc==='string'? `: ${oc}` : P.t==='skseka'? `: ${P.opts[i]}` : P.t==='stroop'? `: ${SNAME[P.opts[i].c]}` : '')});
        b.append(oc);
        b.addEventListener('pointerdown', e=>{ e.preventDefault(); act(p,i); });
        b.addEventListener('click', e=>{ if(e.detail===0) act(p,i); });   // klaviatūra (Enter / tarpas)
        V.opts.append(b); V.btns.push(b);
      }
    }
  }
  // būsenos
  const a=M.ans[p];
  V.btns.forEach((b,i)=>{
    const res=M.ph==='res';
    b.classList.toggle('good', res && i===P.ans);
    b.classList.toggle('bad', !!((a && !a.ok && a.c===i) || (res && M.res.c[p]===i && i!==P.ans)));
    b.classList.toggle('mine', !!(a && a.ok && a.c===i));
    b.classList.toggle('off', res || !!a || M.lock[p] || !M.local(p));
  });
  let st='';
  if(M.ph==='pre') st='';
  else if(M.ph==='show') st='Įsimink!';
  else if(M.ph==='ans'){
    if(a && a.ok) st=`Teisingai per ${sec(a.ms)} – laukiama varžovo…`;
    else if(a) st='Klaida! Šiame raunde nebeatsakai.';
    else if(M.lock[o]) st=`${names[o]} suklydo – tavo proga!`;
    else if(M.mode==='guest' && M.elapsed()>M.lim()) st='Laikas baigėsi – laukiama rezultato…';
    else st=cfg.d[p]>0 ? `Tavo starto delsa ${sec(cfg.d[p])}` : 'Pirmas teisingai atsakęs gauna tašką';
  } else if(M.ph==='res'){
    const w=M.res.w;
    const head = w===p? `Taškas tau! (${sec(M.res.ms[p]||0)})` : w===o? `Taškas – ${names[o]}${M.res.ms[o]!=null?` (${sec(M.res.ms[o])})`:''}` : 'Niekas neatsakė teisingai';
    st = head + ' · ' + (P.t==='mint'||P.full? `Teisingai: ${P.ex}` : (typeof P.opts[P.ans]==='number'? `Teisingai: ${P.opts[P.ans]}` : 'Teisingas pažymėtas žaliai') + (P.ex? '. '+P.ex : ''));
  } else if(M.ph==='over') st='';
  V.st.textContent=st;
  V.st.className='dv-st'+(M.ph==='res'? (M.res.w===p?' win':M.res.w===o?' lose':'') : (a&&!a.ok?' lose':''));
}
function paint(light){
  const S=SES; if(!S || !S.M || !S.V || !S.M.P) return; const M=S.M, V=S.V;
  V.panels.forEach(pn=>paintPanel(pn, M, light));
  const T0=M.P&&TYPES[M.P.t];
  V.info.textContent = M.ph==='over'? 'Dvikova baigta' : M.r? `Raundas ${M.r} · ${T0.n}` : '';
  V.end.hidden = M.ph==='over'; V.again.hidden = V.back.hidden = M.ph!=='over';
  if(M.mode==='guest') V.again.hidden=true;
  if(V.wait) V.wait.hidden = !(M.mode==='guest' && M.ph==='over');
  if(V.opp) paintOpp(M, V);
  if(V.lost) V.lost.hidden = !(S.net && S.net.lost && M.ph!=='over');
}
function paintOpp(M, V){
  const o = M.mode==='guest'? 0 : 1, a=M.ans[o], cfg=M.cfg;
  V.oname.textContent=cfg.names[o]; V.oscore.textContent=`${M.sc[o]} / ${cfg.tg[o]}`;
  let t='';
  if(M.ph==='ans'){
    if(a) t = a.ok? 'Atsakė teisingai' : 'Suklydo';
    else if(M.mode==='cpu') t = M.elapsed()<cfg.d[1]? `Pradės po ${sec(cfg.d[1]-M.elapsed())}` : 'Galvoja…';
    else if(M.mode==='host' && M.elapsed()<cfg.d[1]) t=`Starto delsa ${sec(cfg.d[1]-M.elapsed())}`;
    else t='Sprendžia…';
  } else if(M.ph==='res') t = M.res.w===o? 'Laimėjo raundą' : '';
  V.ostat.textContent=t;
}
function tick(){
  const S=SES; if(!S) return;
  S.raf=requestAnimationFrame(tick);
  const M=S.M, V=S.V; if(!M || !V || !M.P) return;
  const e=M.elapsed();
  for(const pn of V.panels){
    const d=M.cfg.d[pn.p], waiting = M.ph==='ans' && M.local(pn.p) && e<d && !M.ans[pn.p];
    pn.wait.classList.toggle('on', waiting);
    if(waiting){ pn.wt.textContent=`startas po ${sec(d-e)}`; pn.wb.style.width=(100*(d-e)/d).toFixed(1)+'%'; }
    let f=0;
    if(M.ph==='ans') f=Math.max(0,1-e/M.lim());
    pn.tb.style.width=(f*100).toFixed(1)+'%';
  }
  if(V.obar){
    let f=0;
    if(M.mode==='cpu' && M.cpu && M.ph==='ans'){ f = M.cpu.done? 1 : Math.max(0,Math.min(1,(e-M.cfg.d[1])/M.cpu.t)); }
    V.obar.style.width=(f*100).toFixed(1)+'%';
    if(M.ph==='ans' && !M.ans[M.mode==='guest'?0:1]) paintOpp(M, V);
  }
}
function act(p, i){
  const S=SES; if(!S || !S.M) return;
  S.M.tap(p, i);
}
function openDuel(mode, cfg){
  const S=SES; if(!S) return;
  if(S.full) S.full.remove();
  const split = mode==='split';
  const full=h('div',{class:'dv-full '+(split?'split':'solo')});
  const info=h('span',{class:'dv-info'});
  let armed=0;
  const end=h('button',{class:'btn alt dv-end', type:'button', onclick:()=>{
    if(Date.now()-armed<2500){ leaveDuel(); return; }
    armed=Date.now(); end.textContent='Tikrai baigti?'; T(2500, ()=>{ end.textContent='Baigti'; });
  }}, 'Baigti');
  const again=h('button',{class:'btn', type:'button', onclick:()=>rematch()}, 'Revanšas');
  const back=h('button',{class:'btn alt', type:'button', onclick:leaveDuel}, 'Nustatymai');
  const wait=h('span',{class:'dv-info', hidden:true}, 'Revanšą pradeda kambario kūrėjas');
  const bar=h('div',{class:'dv-mid'}, info, wait, again, back, end);
  const V={panels:[], info, end, again, back, wait};
  if(split){
    const top=makePanel(1,true), bot=makePanel(0,false);
    V.panels=[top,bot]; full.append(top.el, bar, bot.el);
  } else {
    const me = mode==='guest'? 1 : 0;
    const pn=makePanel(me,false); V.panels=[pn];
    V.oname=h('b'); V.oscore=h('span',{class:'dv-sc'}); V.ostat=h('span',{class:'dv-ost'}); V.obar=h('i');
    const opp=h('div',{class:'dv-opp'}, h('div',{class:'dv-orow'}, V.oname, V.oscore, V.ostat), h('div',{class:'dv-obar'}, V.obar));
    const p2p=S.net && S.net.p2p;
    V.lost=h('div',{class:'dv-lost', hidden:true}, h('b',null,'Ryšys nutrūko'),
      h('span',null, p2p? (mode==='host'? 'Laukiama varžovo… Jei ryšys negrįžta, spausk „Naujas ryšys“ ir leisk varžovui nuskaityti naują QR kodą – dvikova tęsis.' : 'Laukiama… Jei ryšys negrįžta, paprašyk varžovo „Naujas ryšys“ ir nuskaityk jo naują QR kodą.') : 'Laukiama varžovo… Jei jis neprisijungs, spausk „Baigti“.'),
      p2p? h('button',{type:'button', class:'btn alt dv-recon', onclick:()=>p2pReconnect()},'Naujas ryšys') : null);
    V.opp=opp;
    full.append(opp, V.lost, pn.el, bar);
  }
  document.documentElement.classList.add('dv-lock');
  (document.getElementById('app')||document.body).append(full);
  S.full=full; S.V=V;
  S.M=Match(mode, cfg, S.net);
  if(S.key) document.removeEventListener('keydown', S.key);
  S.key = e=>{
    if(!S.M || e.repeat || /input|select|textarea/i.test((e.target&&e.target.tagName)||'')) return;
    const k=e.key;
    if(split){ const a='1234'.indexOf(k), b='7890'.indexOf(k); if(a>=0) act(0,a); else if(b>=0) act(1,b); }
    else { const a='1234'.indexOf(k); if(a>=0) act(mode==='guest'?1:0, a); }
  };
  document.addEventListener('keydown', S.key);
  cancelAnimationFrame(S.raf); S.raf=requestAnimationFrame(tick);
  if(mode!=='guest') S.M.startRound(1);
  else paint();
}
function leaveDuel(){
  const S=SES; if(!S) return;
  S.timers.forEach(clearTimeout); S.timers.clear();
  if(S.full) S.full.remove(); S.full=null; S.M=null; S.V=null;
  document.documentElement.classList.remove('dv-lock');
  if(S.key){ document.removeEventListener('keydown', S.key); S.key=null; }
  if(S.net){ netClose(S.net); S.net=null; }
  setup();
  window.scrollTo(0,0);
}
function rematch(){
  const S=SES; if(!S || !S.M) return;
  const cfg={...S.M.cfg, seed:newSeed()};
  if(S.M.mode==='host'){ S.net.cfg=cfg; S.net.pub({st:{r:0, ph:'lobby'}}); S.net.pubCfg(cfg); }
  openDuel(S.M.mode, cfg);
}
const newSeed = ()=> (Math.random()*0x7fffffff)>>>0 || 1;

/* ======================= nustatymai (saugoma 'iq-duel-v1') ======================= */
const KEY='iq-duel-v1';
let ST=null, HC=null;
function loadSt(){
  let s={}; try{ s=JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){}
  const lv = x=>[0,1,2,3].includes(x)? x : 2;
  const out={mode:['split','cpu','net'].includes(s.mode)?s.mode:'split',
    names:[clampName((s.names||[])[0],''), clampName((s.names||[])[1],'')], lv:[lv((s.lv||[])[0]), lv((s.lv||[])[1])],
    cpu:[0,1,2,3].includes(s.cpu)?s.cpu:1, N:[3,5,7,10].includes(s.N)?s.N:5, extra:!!s.extra,
    types:Array.isArray(s.types)? s.types.filter(t=>TYPES[t]) : TYPE_IDS.slice()};
  if(!out.types.length || (!s.v2 && OLD8.every(t=>out.types.includes(t)))) out.types=TYPE_IDS.slice();   // anksčiau „visi“ – dabar ir nauji tipai
  return out;
}
function saveSt(){ try{ localStorage.setItem(KEY, JSON.stringify({v2:1, mode:ST.mode, names:ST.names, lv:ST.lv, cpu:ST.cpu, N:ST.N, extra:ST.extra, types:ST.types})); }catch(e){} }
function pairLv(){ const S=SES;
  if(ST.mode==='cpu') return [ST.lv[0], ST.cpu];
  if(ST.mode==='net') return [ST.lv[0], S&&S.net&&S.net.other? clampLv(S.net.other.presence.lvl) : ST.lv[0]];
  return ST.lv.slice(); }
const clampLv = x=>[0,1,2,3].includes(x)?x:2;
function recompute(){ const [a,b]=pairLv(); HC=handicap(a,b,ST.N,ST.extra); HC.auto=true; }
function names(){
  if(ST.mode==='cpu') return [clampName(ST.names[0],'Tu'), 'Kompiuteris'];
  if(ST.mode==='net'){ const S=SES, o=S&&S.net&&S.net.other; const me=clampName(ST.names[0],'Tu'), op=clampName(o&&o.presence.name,'Varžovas');
    return S&&S.net&&S.net.role==='guest'? [op, me] : [me, op]; }
  return [clampName(ST.names[0],'Žaidėjas 1'), clampName(ST.names[1],'Žaidėjas 2')];
}
function makeCfg(){ return {seed:newSeed(), types:ST.types.slice(), plv:HC.plv, d:HC.d.slice(), tg:HC.tg.slice(), names:names(), cpu:ST.cpu}; }

/* ---- mažos dalys ---- */
function chips(list, cur, on, cls){
  return h('div',{class:'dv-chips '+(cls||'')}, list.map((t,i)=>h('button',{type:'button', class:'chip'+(i===cur?' on':''), 'aria-pressed':String(i===cur), onclick:()=>on(i)}, t)));
}
function stepper(val, fmt, dec, inc, label){
  return h('span',{class:'dv-step'}, h('button',{type:'button', class:'btn alt', 'aria-label':label+': mažiau', onclick:dec},'−'), h('b',null,fmt(val)), h('button',{type:'button', class:'btn alt', 'aria-label':label+': daugiau', onclick:inc},'+'));
}
function playerCard(i, title, withLevel){
  const inp=h('input',{class:'dv-in', maxlength:'14', placeholder: i? 'Žaidėjas 2' : (ST.mode==='split'?'Žaidėjas 1':'Tu'), value:ST.names[i]||'', 'aria-label':title+' – vardas'});
  inp.addEventListener('input', ()=>{ ST.names[i]=inp.value; saveSt(); });
  inp.addEventListener('change', ()=>{ ST.names[i]=clampName(inp.value,''); inp.value=ST.names[i]; saveSt(); if(ST.mode==='net') netPubMe(); else setup(); });
  return h('div',{class:'panel dv-pc'}, h('h3',null,title), h('label',{class:'dv-lbl'},'Vardas', inp),
    withLevel? h('div',null, h('div',{class:'dv-lbl'},'Lygis'), chips(PLEVELS, ST.lv[i], v=>{ ST.lv[i]=v; saveSt(); recompute(); if(ST.mode==='net') netPubMe(); setup(); })) : null);
}
function typesBox(onChange){
  return h('div',{class:'panel'}, h('h3',null,'Uždaviniai'),
    h('p',{class:'note'},'Raundai keičiasi pažymėtų tipų tvarka. Kiekviena sritis lavina vis kitą įgūdį.'),
    h('div',{class:'dv-areas'}, AREAS.map(A=>h('div',{class:'dv-area', style:{'--ac':A.c}}, h('span',{class:'dv-chip'},A.n),
      h('div',{class:'dv-chips'}, TYPE_IDS.filter(t=>TYPES[t].a===A.id).map(t=>{ const on=ST.types.includes(t);
        return h('button',{type:'button', class:'chip'+(on?' on':''), 'aria-pressed':String(on), title:TYPES[t].d, onclick:()=>{
          if(on && ST.types.length===1) return; ST.types = on? ST.types.filter(x=>x!==t) : [...ST.types, t]; saveSt(); onChange(); }}, TYPES[t].n); }))))),
    h('div',{class:'row', style:{justifyContent:'flex-start', marginTop:'10px'}}, h('button',{type:'button', class:'btn alt', onclick:()=>{ ST.types=TYPE_IDS.slice(); saveSt(); onChange(); }},'Pažymėti visus')));
}
function handicapBox(nm, onChange){
  const [a,b]=pairLv();
  const strong = a===b? null : (a>b?0:1);
  const N=[3,5,7,10];
  return h('div',{class:'panel dv-hc'}, h('h3',null,'Lygio išlyginimas'),
    h('p',{class:'note'}, 'Uždavinių sunkumas parenkamas pagal silpnesnįjį žaidėją, o stipresnis kiekviename raunde pradeda vėliau – po 1,5 s už kiekvieną lygio skirtumą. Viską galima pakeisti ranka.'),
    h('div',{class:'dv-lbl'}, 'Uždavinių sunkumas', HC.plv!==Math.min(a,b)? h('button',{type:'button', class:'dv-link', onclick:()=>{ HC.plv=Math.min(a,b); onChange(); }},'(grąžinti pagal silpnesnįjį)') : h('span',{class:'note'},' (pagal silpnesnįjį)')),
    chips(PROBLV, HC.plv, v=>{ HC.plv=v; HC.auto=false; onChange(); }),
    h('div',{class:'dv-lbl'},'Taškų iki pergalės'), chips(N.map(String), N.indexOf(ST.N), v=>{ ST.N=N[v]; saveSt(); recompute(); onChange(); }),
    h('label',{class:'dv-check'}, h('input',{type:'checkbox', checked:ST.extra, onchange:e=>{ ST.extra=e.target.checked; saveSt(); recompute(); onChange(); }}), ' Stipresniam – daugiau taškų (+1 už lygio skirtumą)'),
    [0,1].map(i=>h('div',{class:'dv-hrow'+(strong===i?' strong':'')}, h('div',{class:'dv-hn'}, h('b',null,nm[i]), strong===i? h('small',null,' – stipresnis') : null),
      h('div',{class:'dv-hctl'},
        h('span',{class:'dv-hl'},'Starto delsa', stepper(HC.d[i], sec, ()=>{ HC.d[i]=Math.max(0,HC.d[i]-500); HC.auto=false; onChange(); }, ()=>{ HC.d[i]=Math.min(9000,HC.d[i]+500); HC.auto=false; onChange(); }, nm[i]+' delsa')),
        h('span',{class:'dv-hl'},'Taškų reikia', stepper(HC.tg[i], String, ()=>{ HC.tg[i]=Math.max(1,HC.tg[i]-1); HC.auto=false; onChange(); }, ()=>{ HC.tg[i]=Math.min(20,HC.tg[i]+1); HC.auto=false; onChange(); }, nm[i]+' taškai')))))
  );
}
function rulesBox(){
  return h('details',{class:'panel dv-rules'}, h('summary',null,'Taisyklės'),
    h('ul',null,
      h('li',null,'Abu žaidėjai tuo pačiu metu gauna tą patį uždavinį. Taškas tam, kas pirmas atsako teisingai.'),
      h('li',null,'Neteisingai atsakęs žaidėjas tame raunde daugiau atsakyti nebegali (užrakinama iki raundo pabaigos). Jei suklysta abu arba baigiasi laikas – taško negauna niekas.'),
      h('li',null,'Atminties uždaviniuose seka, raštas, žodžiai ar ženklai kelias sekundes rodomi abiem, paskui paslepiami.'),
      h('li',null,'Per 20 raundų iš eilės tas pats uždavinys nepasikartoja.'),
      h('li',null,'Išlyginimas: stipresnio žaidėjo mygtukai atrakinami vėliau (jo pusėje rodomas atgalinis laikmatis). Laikas matuojamas nuo uždavinio parodymo.'),
      h('li',null,'Viename telefone: apatinis žaidėjas gali naudoti klavišus 1–4, viršutinis – 7, 8, 9, 0. Prieš kompiuterį – 1–4.'),
      h('li',null,'Dviem įrenginiais laikas matuojamas kiekviename įrenginyje atskirai, todėl interneto vėlavimas laimėtojo nelemia.')),
    h('p',{class:'note'},'Tai žaidimas smagiam pasivaržymui, o ne testas: rezultatą lemia ir reakcija, ir įgūdžiai. Nėra įrodymų, kad tokie žaidimai didina IQ.'));
}

/* ======================= nustatymų puslapis ======================= */
function setup(){
  const S=SES; if(!S) return;
  if(S.net && S.net.nr){ lobby(); return; }
  const root=S.root; root.textContent='';
  if(!HC) recompute();
  const re=()=>setup();
  const modes=[['split','Viename telefone','Ekranas padalytas pusiau: sėskitės vienas priešais kitą.'],
    ['cpu','Prieš kompiuterį','Kompiuteris „galvoja“ ir atsako pagal pasirinktą lygį.'],
    ['net','Dviem įrenginiais', useP2P()? 'Kiekvienas savo telefone, susijungiama QR kodu arba nuoroda.' : 'Kiekvienas savo telefone, susijungiama kambario kodu.']];
  root.append(h('div',{class:'dv-modes', role:'tablist'}, modes.map(([k,t,d])=>h('button',{type:'button', role:'tab', class:'dv-mode'+(ST.mode===k?' on':''), 'aria-selected':String(ST.mode===k),
    onclick:()=>{ ST.mode=k; saveSt(); recompute(); setup(); }}, h('b',null,t), h('span',null,d)))));
  const grid=h('div',{class:'dv-grid'});
  root.append(grid);
  if(ST.mode==='split'){
    grid.append(playerCard(0,'Apačioje (žaidėjas 1)',true), playerCard(1,'Viršuje (žaidėjas 2, ekranas apverstas)',true));
  } else if(ST.mode==='cpu'){
    grid.append(playerCard(0,'Tu',true), h('div',{class:'panel dv-pc'}, h('h3',null,'Kompiuteris'),
      h('p',{class:'note'},'Kompiuteris nesprendžia uždavinio – jis imituoja žmogų: „galvoja“ tam tikrą laiką ir kartais suklysta. Stipresnis – greitesnis ir tikslesnis.'),
      chips(CPULV, ST.cpu, v=>{ ST.cpu=v; saveSt(); recompute(); setup(); })));
  } else {
    grid.append(playerCard(0,'Tu',true), netBox());
  }
  if(ST.mode!=='net'){
    grid.append(handicapBox(names(), re), typesBox(re));
    root.append(h('div',{class:'dv-go'}, h('button',{type:'button', class:'btn acc dv-start', onclick:()=>{ saveSt(); openDuel(ST.mode, makeCfg()); }}, 'Pradėti dvikovą')));
  } else grid.append(typesBox(re));
  root.append(rulesBox());
}

/* ======================= du įrenginiai: Claude „room“ (tik presence) =======================
   Kambarys: room.join('duel-'+kodas). Įvykių temos skirtos tik administratoriams, todėl naudojama TIK presence:
   šeimininkas: {app, role:'host', name, lvl, gp (svečio peer), cfg:{seed,types,plv,d,tg}, st:{mid (=cfg.seed), r, ph:'lobby'|'go'|'res', w, sc, c, ms, over}, hb}
   svečias:     {app, role:'guest', name, lvl, mid (dvikovos seed), ans:{r, c, ms}, hb}
   Visada siunčiama visa būsena (ne pokyčiai); hb kas 1,5 s – jei atnaujinimas pasimetė, kitas jį atkuria. */
const NET_ERR = {
  none:'Šis puslapis atidarytas ne per Claude (pvz., kaip paprasta svetainė arba per viešą nuorodą), todėl dviejų įrenginių ryšys čia neveikia. Žaiskite viename telefone arba prieš kompiuterį.',
  null:'Ryšio funkcija šiame rodinyje nepasiekiama. Ji veikia tik prisijungusiems prie Claude žmonėms, kuriems šis puslapis pasidalintas (savininko organizacijos nariams arba pakviestiems svečiams). Žaiskite viename telefone arba prieš kompiuterį.',
  timeout:'Per 20 s nepavyko prisijungti prie ryšio. Gali būti, kad šiame rodinyje jis neleidžiamas. Galima bandyti dar kartą arba žaisti viename telefone.',
  not_permitted:'Šiame rodinyje kambariai neleidžiami. Žaiskite viename telefone arba prieš kompiuterį.',
  limit_reached:'Šiuo metu negalima atidaryti daugiau kambarių. Pabandyk po minutės.',
  join:'Nepavyko prisijungti prie kambario. Pabandyk dar kartą.'};
async function getRoom(){
  const c=window.claude;
  if(!c || typeof c.use!=='function') return {err:'none'};
  let to; const tmo=new Promise(r=>{ to=setTimeout(()=>r('timeout'), 20000); });
  try{ const r=await Promise.race([c.use('room'), tmo]); clearTimeout(to);
    if(r==='timeout') return {err:'timeout'}; if(!r || typeof r.join!=='function') return {err:'null'}; return {room:r};
  }catch(e){ clearTimeout(to); return {err:'null'}; }
}
const CODE_AB='abcdefghjkmnpqrstuvwxyz23456789';
const genCode = ()=>arr(5,()=>CODE_AB[Math.floor(Math.random()*CODE_AB.length)]).join('');
async function netStart(role, raw){
  const S=SES; if(!S || S.busy) return;
  const code=String(raw||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  if(!/^[a-z0-9]{4,6}$/.test(code)){ S.netMsg={t:'err', text:'Įvesk 4–6 simbolių kodą, kurį matai kambario kūrėjo ekrane.'}; setup(); return; }
  S.busy=true; S.netMsg={t:'info', text:'Jungiamasi… (tai gali užtrukti iki 20 s)'}; setup();
  const g=await getRoom(); if(SES!==S) return;
  if(g.err){ S.busy=false; S.netMsg={t:'err', text:NET_ERR[g.err], retry:g.err==='timeout'}; setup(); return; }
  let nr=null;
  try{ nr=await g.room.join('duel-'+code); }
  catch(e){ if(SES!==S) return; S.busy=false; const c=e&&e.code; S.netMsg={t:'err', text:NET_ERR[c==='not_permitted'||c==='limit_reached'?c:'join'], retry:c!=='not_permitted'}; setup(); return; }
  if(SES!==S){ try{ nr.leave().catch(()=>{}); }catch(e){} return; }
  S.busy=false; S.netMsg=null;
  S.net=netCreate(nr, role, code);
  recompute(); lobby(true);
}
function netCreate(nr, role, code){
  const N={nr, role, code, me:null, other:null, had:false, lost:false, otherHb:null, otherAt:0, hb:0, gp:null, olv:null,
    connOk:true, connAt:Date.now(), unsub:[], lkey:'', closed:false, pres:{app:'iqd1', role}};
  N.pub = patch=>{ if(N.closed) return; Object.assign(N.pres, patch); N.pres.hb=N.hb; try{ Promise.resolve(nr.presence({...N.pres})).catch(()=>{}); }catch(e){} };
  N.pubSt = st=>N.pub({st});
  N.pubCfg = cfg=>N.pub({cfg:{seed:cfg.seed, types:cfg.types, plv:cfg.plv, d:cfg.d, tg:cfg.tg}});
  N.pubAns = a=>N.pub({ans:a});
  N.pub({name:clampName(ST.names[0],'Tu'), lvl:ST.lv[0], gp:null, st:{r:0, ph:'lobby'}, ans:null, mid:null});
  try{ N.unsub.push(nr.onPeers(ch=>netPeers(N, ch.peers), err=>{ N.dead=(err&&err.code)||'upstream_error'; netCheck(N); })); }catch(e){ N.dead='upstream_error'; }
  try{ N.unsub.push(nr.onConnection(c=>{ N.connOk=c; N.connAt=Date.now(); netCheck(N); }, ()=>{})); }catch(e){}
  const beat=()=>{ if(N.closed) return; N.hb++; N.pub({}); netCheck(N); T(HB, beat); };
  T(HB, beat);
  return N;
}
function netClose(N){ if(!N || N.closed) return; N.closed=true; N.unsub.forEach(u=>{ try{ u(); }catch(e){} }); try{ Promise.resolve(N.nr.leave()).catch(()=>{}); }catch(e){} }
function netPubMe(){ const S=SES; if(S && S.net) S.net.pub({name:clampName(ST.names[0],'Tu'), lvl:ST.lv[0]}); }
function netCheck(N){
  const t=Date.now(); let lost=false;
  if(N.dead) lost=true;
  else if(!N.connOk && t-N.connAt>2000) lost=true;
  else if(N.had && (!N.other || t-N.otherAt>LOST)) lost=true;
  if(lost!==N.lost){ N.lost=lost; netRefresh(N); }
}
function netRefresh(N){ const S=SES; if(!S || S.net!==N) return; if(S.M) paint(); else lobby(); }
function netPeers(N, peers){
  const S=SES; if(!S || S.net!==N || N.closed) return;
  const meP=peers.find(p=>p.sameTab); if(meP) N.me=meP.peer;
  const ok=p=>!p.sameTab && p.presence && p.presence.app==='iqd1';
  let o=null;
  if(N.role==='host'){
    const gs=peers.filter(p=>ok(p) && p.presence.role==='guest');
    o=gs.find(p=>p.peer===N.gp) || null;
    if(!o && gs.length){ o=gs[0]; N.gp=o.peer; N.pub({gp:o.peer}); }
  } else {
    const hs=peers.filter(p=>ok(p) && p.presence.role==='host');
    o=hs.find(p=>N.me && p.presence.gp===N.me) || hs.find(p=>!p.presence.gp) || null;
    N.full = !o && hs.length>0;
  }
  if(o){ N.had=true; const hb=o.presence.hb; if(!N.other || N.other.peer!==o.peer || hb!==N.otherHb){ N.otherHb=hb; N.otherAt=Date.now(); } }
  N.other=o;
  netCheck(N);
  if(N.role==='host'){
    const lv=o? clampLv(o.presence.lvl) : null;
    if(lv!==N.olv){ N.olv=lv; if(!S.M) recompute(); }
    if(o && S.M && S.M.mode==='host' && o.presence.mid===S.M.cfg.seed) S.M.remoteAns(o.presence.ans);
    if(S.M){ const nm=clampName(o&&o.presence.name, S.M.cfg.names[1]); if(o && nm!==S.M.cfg.names[1]){ S.M.cfg.names[1]=nm; paint(); } }
    else lobby();
  } else {
    if(o) guestFollow(N, o.presence); else if(!S.M) lobby();
  }
}
function readCfg(c, hp){
  if(!c || typeof c!=='object') return null;
  const seed=(+c.seed)>>>0; if(!seed) return null;
  let types=Array.isArray(c.types)? c.types.filter(t=>TYPES[t]) : []; if(!types.length) types=TYPE_IDS.slice();
  const ms=x=>Math.max(0,Math.min(15000,+x||0)), tg=x=>Math.max(1,Math.min(30,(+x)|0||5));
  const d=Array.isArray(c.d)?c.d:[], g=Array.isArray(c.tg)?c.tg:[];
  return {seed, types, plv:clampLv(c.plv), d:[ms(d[0]),ms(d[1])], tg:[tg(g[0]),tg(g[1])], names:[clampName(hp.name,'Varžovas'), clampName(ST.names[0],'Tu')], cpu:1};
}
function guestFollow(N, hp){
  const S=SES; const st=hp.st;
  if(!st || !((st.r|0)>=1)){ if(!S.M) lobby(); return; }
  const cfg=readCfg(hp.cfg, hp); if(!cfg) return;
  if(st.mid!==cfg.seed) return;            // cfg ir st atkeliauja atskirai: laukiame, kol sutaps
  if(!S.M || S.M.cfg.seed!==cfg.seed){ N.pub({mid:cfg.seed, ans:null}); openDuel('guest', cfg); }
  S.M.hostSt(st);
}
function netBox(){
  if(useP2P()) return p2pBox();
  const S=SES, m=S.netMsg;
  const code=h('input',{class:'dv-in dv-code', maxlength:'6', placeholder:'KODAS', autocapitalize:'characters', autocomplete:'off', spellcheck:'false', 'aria-label':'Kambario kodas'});
  code.addEventListener('keydown', e=>{ if(e.key==='Enter') netStart('guest', code.value); });
  return h('div',{class:'panel dv-pc'}, h('h3',null,'Kambarys'),
    h('p',{class:'note dv-honest'},'Veikia tik tada, kai šis puslapis atidarytas Claude programoje ir abu žaidėjai yra prisijungę prie Claude bei turi prieigą prie šio puslapio (savininko organizacijos nariai arba pakviesti svečiai). Atidarius per viešą nuorodą ar kaip paprastą svetainę, ryšys neveiks – tada rinkitės „Viename telefone“ arba „Prieš kompiuterį“. Kodas nėra slaptas – tai tik būdas susitikti.'),
    h('div',{class:'row', style:{justifyContent:'flex-start'}}, h('button',{type:'button', class:'btn', disabled:!!S.busy, onclick:()=>netStart('host', genCode())},'Sukurti kambarį')),
    h('div',{class:'dv-lbl'},'Arba įvesk draugo kambario kodą'),
    h('div',{class:'dv-join'}, code, h('button',{type:'button', class:'btn', disabled:!!S.busy, onclick:()=>netStart('guest', code.value)},'Prisijungti')),
    m? h('div',{class:'dv-msg '+m.t, role:'status'}, m.text) : null,
    m && m.t==='err'? h('div',{class:'row', style:{justifyContent:'flex-start', marginTop:'8px'}},
      h('button',{type:'button', class:'btn alt', onclick:()=>{ ST.mode='split'; saveSt(); S.netMsg=null; recompute(); setup(); }},'Žaisti viename telefone'),
      h('button',{type:'button', class:'btn alt', onclick:()=>{ ST.mode='cpu'; saveSt(); S.netMsg=null; recompute(); setup(); }},'Prieš kompiuterį')) : null);
}
/* ======================= du įrenginiai be Claude: tiesioginis WebRTC ryšys (p2p.js) =======================
   Savarankiškoje versijoje (window.IQ_STANDALONE) „room“ nėra. Tada naudojamas IQ_P2P ryšys ir mažas adapteris,
   kuris elgiasi kaip presence: kiekviena pusė siunčia VISĄ savo būseną {t:'pres', p}, todėl dvikovos logika ta pati. */
const useP2P = ()=> !!(window.IQ_STANDALONE && window.IQ_P2P && window.IQ_P2P.supported);
function p2pRoom(conn){
  const R={conn:null, mine:{}, theirs:null, subs:new Set(), offs:[]};
  const me=conn.role==='host'?'h':'g', ot=conn.role==='host'?'g':'h';
  const snap=()=>Object.freeze([{peer:me, sameTab:true, presence:{...R.mine}}].concat(R.theirs? [{peer:ot, sameTab:false, presence:R.theirs}] : []));
  const notify=()=>{ const p=snap(); R.subs.forEach(f=>queueMicrotask(()=>f({peers:p, joined:[], left:[], updated:[]}))); };
  R.attach=(c, onDead)=>{
    R.offs.forEach(f=>f()); R.conn=c;
    R.offs=[c.on(m=>{ if(m && m.t==='pres' && m.p && typeof m.p==='object'){ R.theirs=m.p; notify(); } }),
      c.onClose(()=>{ if(R.conn!==c) return; R.theirs=null; notify(); if(onDead) onDead(); })];
    c.send({t:'pres', p:R.mine});
  };
  const api={
    name:'p2p', p2p:R,
    presence(p){ for(const k in p){ if(p[k]===null) delete R.mine[k]; else R.mine[k]=JSON.parse(JSON.stringify(p[k])); } if(R.conn) R.conn.send({t:'pres', p:R.mine}); notify(); return Promise.resolve(); },
    peers:snap,
    onPeers(f){ R.subs.add(f); queueMicrotask(()=>f({peers:snap(), joined:[], left:[], updated:[]})); return ()=>R.subs.delete(f); },
    onConnection(f){ queueMicrotask(()=>f(true)); return ()=>{}; },
    leave(){ R.offs.forEach(f=>f()); R.offs=[]; if(R.conn) R.conn.close(); return Promise.resolve(); }
  };
  return api;
}
function p2pConnected(conn){
  const S=SES; if(!S) { conn.close(); return; }
  if(S.p2pUi){ S.p2pUi.destroy(); S.p2pUi=null; } S.p2pEl=null; S.p2pRole=null;
  const nr=p2pRoom(conn);
  const N=netCreate(nr, conn.role, '');
  N.p2p=true; S.net=N;
  nr.p2p.attach(conn, ()=>{ N.dead='closed'; netCheck(N); });
  recompute(); lobby(true);
}
function p2pReconnect(){
  const S=SES; if(!S || !S.net || !S.net.p2p || !S.full) return; const N=S.net;
  if(S.full.querySelector('.dv-p2pov')) return;
  const box=h('div',{class:'panel'});
  const ov=h('div',{class:'dv-p2pov', role:'dialog', 'aria-modal':'true', 'aria-label':'Naujas ryšys'}, box);
  S.full.append(ov);
  const u=IQ_P2P.ui(box, {role:N.role, target:'dvikovos', title: N.role==='host'? 'Naujas ryšys: tegul varžovas nuskaito šį kodą' : 'Naujas ryšys: nuskaityk varžovo naują kodą',
    onConnected:c=>{ ov.remove(); N.nr.p2p.attach(c, ()=>{ N.dead='closed'; netCheck(N); }); N.dead=null; N.otherAt=Date.now(); netCheck(N); paint(); },
    onCancel:()=>ov.remove()});
  ov._ui=u;
}
function p2pBox(){
  const S=SES;
  if(!S.p2pEl){
    const inv=window.IQ_P2P.takeInvite('dvikovos');
    if(inv){ S.p2pRole='guest'; S.p2pInvite=inv; }
  }
  const panel=h('div',{class:'panel dv-pc'}, h('h3',null,'Du telefonai'),
    h('p',{class:'note dv-honest'},'Veikia be paskyrų: tiesioginis ryšys tarp telefonų. Vienas sukuria kvietimą (QR kodą ar nuorodą), kitas jį nuskaito ir parodo savo atsakymo QR kodą. Kai kuriuose tinkluose (pvz., mobilieji duomenys, mokyklos ar svečių „Wi-Fi“) gali nepavykti – žr. „Kada gali neveikti?“. Patikimiausia, kai abu telefonai tame pačiame „Wi-Fi“.'));
  if(S.p2pRole){
    if(!S.p2pEl){
      S.p2pEl=h('div',{class:'dv-p2p'});
      S.p2pUi=window.IQ_P2P.ui(S.p2pEl, {role:S.p2pRole, target:'dvikovos', invite:S.p2pInvite||null,
        title: S.p2pRole==='host'? 'Pakviesk varžovą' : 'Prisijunk prie varžovo',
        onConnected:p2pConnected,
        onCancel:()=>{ S.p2pUi=null; S.p2pEl=null; S.p2pRole=null; S.p2pInvite=null; setup(); }});
    }
    panel.append(S.p2pEl);
  } else {
    panel.append(h('div',{class:'row', style:{justifyContent:'flex-start'}},
      h('button',{type:'button', class:'btn dv-p2p-host', onclick:()=>{ S.p2pRole='host'; setup(); }},'Sukurti kvietimą'),
      h('button',{type:'button', class:'btn alt dv-p2p-guest', onclick:()=>{ S.p2pRole='guest'; setup(); }},'Turiu kvietimą')));
  }
  return panel;
}
function lobby(force){
  const S=SES; if(!S || !S.net || S.M) return; const N=S.net;
  const o=N.other&&N.other.presence;
  const k=JSON.stringify([N.lost, N.full, !!o, o&&o.name, o&&o.lvl, N.role==='guest'? o&&o.cfg : 0]);
  if(!force && k===N.lkey) return; N.lkey=k;
  const root=S.root; root.textContent='';
  const host=N.role==='host', re=()=>lobby(true);
  let status;
  if(host) status = o? `Prisijungė: ${clampName(o.name,'Varžovas')} (${PLEVELS[clampLv(o.lvl)]}). Galite pradėti!` : N.p2p? 'Laukiama varžovo duomenų…' : 'Laukiama antro žaidėjo… Pasakyk jam šį kodą: jis turi atidaryti šį puslapį, pasirinkti „Dviem įrenginiais“ ir įvesti kodą.';
  else status = N.full? 'Šiame kambaryje jau žaidžia kiti du žaidėjai. Patikrink kodą.' : o? `Kambario kūrėjas: ${clampName(o.name,'Varžovas')} (${PLEVELS[clampLv(o.lvl)]}). Laukiama, kol jis pradės dvikovą.` : 'Ieškoma kambario kūrėjo… Jei ilgai nieko nevyksta, patikrink kodą.';
  const top=h('div',{class:'panel dv-room'}, h('h3',null, host?'Tavo kambarys':'Kambarys'),
    N.p2p? h('p',{class:'note'},'Tiesioginis ryšys tarp telefonų.') : h('div',{class:'dv-codeview', 'aria-label':'Kambario kodas'}, N.code.toUpperCase()),
    h('p',{class:'dv-rs', role:'status'}, status),
    N.lost? h('div',{class:'dv-msg err'}, N.dead? (N.p2p? 'Ryšys nutrūko. Atsijunk ir susijunkite iš naujo.' : 'Ryšys nutrūko ir nebeatsikūrė. Išeik iš kambario ir pabandyk iš naujo.') : 'Ryšys nutrūko – laukiama, kol vėl atsiras…') : null,
    h('div',{class:'row', style:{justifyContent:'flex-start'}},
      host? h('button',{type:'button', class:'btn acc dv-start', disabled:!o||N.lost, onclick:()=>{
        const cfg=makeCfg(); N.cfg=cfg; N.pub({st:{r:0, ph:'lobby'}}); N.pubCfg(cfg); openDuel('host', cfg); }},'Pradėti dvikovą') : null,
      h('button',{type:'button', class:'btn alt dv-leave', onclick:()=>{ netClose(N); S.net=null; recompute(); setup(); }}, N.p2p? 'Atsijungti' : 'Išeiti iš kambario')));
  const grid=h('div',{class:'dv-grid'}, top, playerCard(0,'Tu',true));
  root.append(grid);
  if(host && o){
    grid.append(handicapBox(names(), re), typesBox(re));
    // peržiūra svečiui (seed 0 = dar nepradėta)
    N.pub({cfg:{seed:0, types:ST.types, plv:HC.plv, d:HC.d, tg:HC.tg}});
  } else if(!host && o && o.cfg){
    const c=o.cfg, d=Array.isArray(c.d)?c.d:[0,0], tg=Array.isArray(c.tg)?c.tg:[5,5];
    grid.append(h('div',{class:'panel'}, h('h3',null,'Kūrėjo nustatymai'),
      h('p',null,`Uždaviniai: ${PROBLV[clampLv(c.plv)]}.`),
      h('p',null,`Starto delsa: tau ${sec(Math.max(0,+d[1]||0))}, ${clampName(o.name,'varžovui')} ${sec(Math.max(0,+d[0]||0))}.`),
      h('p',null,`Taškų iki pergalės: tau ${tg[1]|0}, varžovui ${tg[0]|0}.`),
      h('p',{class:'note'},'Nustatymus keičia kambario kūrėjas.')));
  }
  root.append(rulesBox());
}

/* ======================= stiliai ir puslapis ======================= */
const CSS = `
html.dv-lock,html.dv-lock body{overflow:hidden}
.dv{padding:0 0 50px}
.dv-hero{background:#a85500;color:#fff;padding:22px 0 26px}
.dv-hero h1{font-size:clamp(28px,6vw,44px)}
.dv-hero p{margin:8px 0 0;max-width:760px;opacity:.95}
.dv-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}
.dv-mode{border:2px solid var(--line);background:var(--card);border-radius:var(--r);padding:12px 14px;text-align:left;display:flex;flex-direction:column;gap:2px;min-height:44px}
.dv-mode b{font-size:17px}.dv-mode span{font-size:13px;color:var(--muted);line-height:1.35}
.dv-mode.on{border-color:#e8a100;box-shadow:inset 0 0 0 2px #e8a100}
.dv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:14px;align-items:start}
.dv .panel h3{font-size:18px;margin-bottom:8px}
.dv-lbl{display:block;font-weight:600;font-size:14px;margin:12px 0 6px}
.dv-in{display:block;width:100%;margin-top:4px;padding:10px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);min-height:44px;font-weight:500;font-size:16px}
.dv-chips{display:flex;flex-wrap:wrap;gap:6px}
.dv-chips .chip{padding:8px 12px;font-size:14px}
.dv-chip{display:inline-block;padding:2px 10px;border-radius:999px;background:color-mix(in srgb,var(--ac) 18%,transparent);color:var(--ac);font-weight:700;font-size:13px;justify-self:start}
.dv-area{display:grid;gap:6px;margin:10px 0}
.dv-hrow{border-top:1px solid var(--line);padding:10px 0 4px;margin-top:10px}
.dv-hrow.strong .dv-hn b{color:var(--accent)}
.dv-hn small{color:var(--muted)}
.dv-hctl{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:6px}
.dv-hl{display:flex;flex-direction:column;gap:3px;font-size:13px;color:var(--muted)}
.dv-step{display:inline-flex;align-items:center;gap:6px;color:var(--ink)}
.dv-step .btn{min-width:44px;padding:6px 0;font-size:20px;line-height:1}
.dv-step b{min-width:3.2em;text-align:center}
.dv-check{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:14px;min-height:44px}
.dv-check input{width:22px;height:22px}
.dv-link{border:0;background:none;color:var(--p2l);text-decoration:underline;padding:0 4px;font-size:13px;min-height:0}
.dv-go{display:flex;justify-content:center;margin:22px 0 6px}
.dv-start{font-size:19px;padding:12px 28px;min-height:56px}
.dv-rules{margin-top:16px}.dv-rules summary{font-weight:700;cursor:pointer;min-height:32px}
.dv-rules li{margin:4px 0}
.dv-join{display:flex;gap:8px}.dv-join .dv-in{margin:0;flex:1;text-transform:uppercase;letter-spacing:3px;font-weight:700}
.dv-msg{padding:10px 12px;border-radius:10px;margin-top:12px;background:var(--card2);font-size:14px}
.dv-msg.err{background:color-mix(in srgb,var(--bad) 13%,var(--card));border:1px solid var(--bad)}
.dv-codeview{font:800 46px/1.1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:8px;text-align:center;margin:6px 0;color:var(--accent)}
.dv-rs{margin:6px 0 12px}
.dv-honest{line-height:1.45}
@media(max-width:640px){.dv-modes{grid-template-columns:minmax(0,1fr)}.dv-mode{padding:10px 12px}}

.dv-full{position:fixed;inset:0;z-index:45;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;height:100dvh;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}
.dv-half{flex:1 1 0;display:flex;flex-direction:column;gap:6px;padding:8px 10px;min-height:0;position:relative}
.dv-half.flip{transform:rotate(180deg)}
.dv-full.split .dv-half[data-p="1"]{background:color-mix(in srgb,var(--p2) 7%,var(--bg))}
.dv-full.split .dv-half[data-p="0"]{background:color-mix(in srgb,var(--p1) 7%,var(--bg))}
.dv-bar{display:flex;align-items:center;gap:8px;font-size:14px;line-height:1.2;min-height:20px}
.dv-nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40%}
.dv-sc{color:var(--accent);letter-spacing:1px;font-weight:700}
.dv-os{margin-left:auto;color:var(--muted);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dv-ask{font-weight:700;font-size:16px;text-align:center;line-height:1.2}
.dv-vis{flex:1 1 auto;min-height:0;display:grid;place-items:center;overflow:hidden}
.dv-vis>*{max-width:100%;max-height:100%}
.dv-svg{display:block;width:100%;height:100%}
.dv-vis .dv-fig,.dv-vis .dv-grid{width:min(100%,260px);height:min(100%,260px)}
.dv-vis .dv-field{max-width:760px}
.dv-fig .dv-fc,.dv-ofig .dv-fc{fill:#2f74d0;stroke:var(--card);stroke-width:.07}
.dv-g0{fill:var(--card2);stroke:var(--line);stroke-width:.04}.dv-gl{fill:#9b3fd6}
.dv-big{font-size:clamp(26px,8vmin,56px);font-weight:800;text-align:center;line-height:1.15;font-variant-numeric:tabular-nums}
.dv-seq{font-size:clamp(22px,6.4vmin,46px)}
.dv-mono{font-variant-numeric:tabular-nums;letter-spacing:2px;font-weight:800}
.dv-hint{color:var(--muted);text-align:center;font-size:15px;padding:0 10px}
.dv-word{font-size:clamp(34px,11vmin,72px);font-weight:800;letter-spacing:1px;text-shadow:0 0 1px rgba(0,0,0,.5)}
.dv-intro{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
.dv-intro b{font-size:clamp(20px,5vmin,30px)}
.dv-intro>span:last-child{color:var(--muted)}
.dv-fin b{font-size:clamp(24px,7vmin,40px)}.dv-fin b.win{color:var(--good)}
.dv-final{font-size:clamp(30px,9vmin,56px);font-weight:800;color:var(--ink)!important}
.dv-stat{font-size:13px}
.dv-half:not([data-stage=q]) .dv-ow{display:none}
.dv-ow{position:relative}
.dv-opts{display:grid;gap:8px}
.dv-opts.c4{grid-template-columns:repeat(4,minmax(0,1fr))}.dv-opts.c2{grid-template-columns:repeat(2,minmax(0,1fr))}
.dv-o{min-height:64px;border:2px solid var(--line);background:var(--card);color:var(--ink);border-radius:14px;font-size:clamp(18px,5.6vmin,26px);font-weight:700;display:grid;place-items:center;padding:4px;touch-action:none;transition:background .15s,opacity .15s;font-variant-numeric:tabular-nums}
.dv-opts.c2 .dv-o{min-height:56px}
.dv-o:active{transform:scale(.97)}
.dv-o.off{opacity:.45}
.dv-o.mine{border-color:var(--good);opacity:1}
.dv-o.good{background:color-mix(in srgb,var(--good) 26%,var(--card));border-color:var(--good);opacity:1}
.dv-o.bad{background:color-mix(in srgb,var(--bad) 18%,var(--card));border-color:var(--bad);opacity:1}
.dv-osh{width:44px;height:44px}
.dv-ofig{width:100%;height:56px}
.dv-ogrid{width:52px;height:52px}
.dv-o.sm{font-size:clamp(14px,4.2vmin,20px)}
.dv-text{font-size:clamp(15px,4.4vmin,22px);line-height:1.3;text-align:center;font-weight:600;padding:0 4px}
.dv-words{display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:6px 8px;font-size:clamp(17px,5vmin,24px);font-weight:800}
.dv-words span{padding:2px 9px;border-radius:8px;background:var(--card2)}
.dv-vis .dv-net,.dv-vis .dv-mat{width:min(100%,300px);height:min(100%,300px)}
.dv-vis .dv-arr{width:min(100%,520px);height:min(100%,64px)}
.dv-vis .dv-rask{width:min(100%,560px);height:min(100%,340px)}
.dv-vis .dv-tsym{width:min(100%,84px);height:min(100%,84px)}
.dv-mline{stroke:var(--accent);stroke-width:.12;stroke-dasharray:.28 .18}
.dv-nf{fill:var(--card2);stroke:var(--ink);stroke-width:.05}.dv-nx{fill:#1c7ed6;stroke:var(--ink);stroke-width:.05}
.dv-nt,.dv-ntx{font:800 .56px system-ui,sans-serif;text-anchor:middle;dominant-baseline:middle;fill:var(--ink)}.dv-ntx{fill:#fff}
.dv-mc{fill:var(--card);stroke:var(--line);stroke-width:.03}.dv-mq{fill:var(--card2);stroke:var(--accent);stroke-width:.04;stroke-dasharray:.1 .07}
.dv-af{fill:var(--muted)}.dv-at{fill:#e03131}.dv-al{fill:#f08c00}
.dv-o .dv-af{fill:var(--ink)}
.dv-qline{stroke:var(--muted);stroke-opacity:.7;stroke-width:.07;stroke-dasharray:.22 .14}
.dv-rt{font:600 .78px ui-monospace,SFMono-Regular,Menlo,monospace;text-anchor:middle;dominant-baseline:middle;fill:var(--ink)}
.dv-omat{width:48px;height:48px}.dv-oarr{width:40px;height:40px}.dv-oquad{width:44px;height:44px}
.dv-sname{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:clamp(11px,3.3vmin,15px);letter-spacing:0}
.dv-sname b{font-weight:800}
.dv-sw{display:block;width:22px;height:22px;border-radius:50%;border:2px solid var(--card)}
.dv-wait{position:absolute;inset:-3px;display:none;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:color-mix(in srgb,var(--card2) 94%,transparent);border:2px dashed var(--accent2);border-radius:14px;font-size:13px;z-index:2;pointer-events:none}
.dv-wait.on{display:flex}
.dv-wait b{font-size:20px}
.dv-wbar{display:block;width:70%;height:6px;background:var(--line);border-radius:4px;overflow:hidden}
.dv-wbar i{display:block;height:100%;background:var(--accent2)}
.dv-st{min-height:2.5em;font-size:14px;text-align:center;line-height:1.25;display:grid;place-items:center}
.dv-st.win{color:var(--good);font-weight:600}.dv-st.lose{color:var(--bad);font-weight:600}
.dv-tb{height:4px;background:var(--card2);border-radius:3px;overflow:hidden;flex:none}
.dv-tb i{display:block;height:100%;width:0;background:var(--brand)}
.dv-mid{display:flex;align-items:center;gap:8px;padding:6px 10px;background:var(--card);border-block:1px solid var(--line);flex-wrap:wrap;justify-content:flex-end;flex:none}
.dv-mid .btn{min-height:44px;padding:8px 14px}
.dv-info{color:var(--muted);font-size:14px;margin-right:auto}
.dv-opp{padding:8px 12px;background:var(--card);border-bottom:1px solid var(--line);flex:none}
.dv-orow{display:flex;align-items:center;gap:10px;font-size:14px}
.dv-ost{margin-left:auto;color:var(--muted)}
.dv-obar{height:6px;background:var(--card2);border-radius:4px;overflow:hidden;margin-top:6px}
.dv-obar i{display:block;height:100%;width:0;background:var(--accent)}
.dv-lost{background:#b3261e;color:#fff;padding:8px 12px;text-align:center;display:flex;flex-direction:column;flex:none;font-size:14px}
.dv-lost[hidden]{display:none}
.dv-lost .btn{align-self:center;margin-top:6px}
.dv-p2pov{position:absolute;inset:0;z-index:5;background:color-mix(in srgb,var(--bg) 92%,transparent);overflow:auto;padding:12px;touch-action:auto;user-select:text;-webkit-user-select:text}
.dv-p2pov .panel{max-width:520px;margin:0 auto}
.dv-full.solo .dv-half{width:100%;max-width:680px;margin:0 auto}
.dv-full.solo .dv-o{min-height:76px}
.dv-full.solo .dv-omat{width:60px;height:60px}.dv-full.solo .dv-oarr{width:50px;height:50px}.dv-full.solo .dv-oquad{width:56px;height:56px}
.dv-full.solo .dv-ofig{height:72px}.dv-full.solo .dv-ogrid{width:64px;height:64px}.dv-full.solo .dv-osh{width:54px;height:54px}
@media (orientation:landscape) and (min-width:700px){
  .dv-full.split{flex-direction:row}
  .dv-full.split .dv-half.flip{transform:none}
  .dv-full.split .dv-mid{flex-direction:column;justify-content:center;border-block:0;border-inline:1px solid var(--line);width:150px}
  .dv-full.split .dv-mid .dv-info{margin:0 0 auto;text-align:center}
  .dv-full.split .dv-mid .btn{width:100%}
}
`;
function render(app){
  destroy();
  document.title='Protų dvikovos · Proto treniruoklis';
  css('dv', CSS);
  ST=loadSt(); HC=null;
  SES={timers:new Set(), raf:0, key:null, net:null, M:null, V:null, full:null, busy:false, netMsg:null};
  if(useP2P() && window.IQ_P2P.hasInvite('dvikovos')){ ST.mode='net'; saveSt(); }
  app.textContent='';
  const hero=h('section',{class:'dv-hero'}, h('div',{class:'wrap'}, h('h1',null,'Protų dvikovos'),
    h('p',null,'Abu žaidėjai tuo pačiu metu gauna tą patį uždavinį, pvz. 177 + 289. Taškas tam, kas pirmas atsako teisingai. Su lygio išlyginimu vaikas gali žaisti prieš suaugusįjį.'),
    h('p',null, AREAS.map(a=>a.n).join(' · '))));
  const root=h('div',{class:'wrap dv'});
  app.append(hero, root);
  SES.root=root;
  recompute(); setup();
}
window.IQ_PAGES = window.IQ_PAGES || {};
window.IQ_PAGES['dvikovos'] = {title:'Protų dvikovos', render};
/* testams ir derinimui */
window.IQ_DUEL = {AREAS, TYPES, TYPE_IDS, gen, roundType, roundProblem, handicap, kitasOk, isRotOf, congruent, sigOf, NOREP, cubeFold,
  _show:(P,ph)=>{ if(SES && SES.M) SES.M.debugShow(P,ph); },
  get M(){ return SES && SES.M; }, get net(){ return SES && SES.net; }, get HC(){ return HC; }, get ST(){ return ST; }, PRE, RES, GRACE, HB, LOST, STEP};
})();
