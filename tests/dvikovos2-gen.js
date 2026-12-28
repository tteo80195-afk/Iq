// Protų dvikovos: nauji uždavinių tipai (po ≥3 kiekvienai sričiai) ir „nesikartoja per 20 raundų“.
// node tests/dvikovos2-gen.js [N]   (N – uždavinių skaičius kiekvienam tipui ir lygiui, numatyta 1000)
// Teisingumas tikrinamas NEPRIKLAUSOMAI nuo generatoriaus: lygtys įstatant variantus, kainos – iš skaičiavimo,
// kubas – ridenant kubą per išklotinę, matrica – atskiru sprendikliu, veidrodis – savu atspindžiu ir t. t.
const load=require('./dvikovos-load.js'); const D=load();
const N=+process.argv[2]||1000;
let fails=0; const fail=m=>{ fails++; if(fails<40) console.log('FAIL', m); };
const OLD=['mint','seka','fig','skseka','rastas','skaiciuok','stroop','kitas'];
const NEW=D.TYPE_IDS.filter(t=>!OLD.includes(t));
const t0=Date.now();

/* ---- pagalbinės (nepriklausomos nuo dvikovos.js) ---- */
const ev = e=>Function('"use strict";return ('+e.replace(/×/g,'*').replace(/−/g,'-').replace(/ : /g,' / ').replace(/(\d+) % iš (\d+)/g,'($1/100*$2)')+')')();
const parseEur = s=>{ const m=String(s).match(/^(\d+)(?:,(\d\d))? €$/); return m? (+m[1])*100+(m[2]?+m[2]:0) : NaN; };
const nrm = c=>{ const mx=Math.min(...c.map(q=>q[0])), my=Math.min(...c.map(q=>q[1])); return c.map(([x,y])=>[x-mx,y-my]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(q=>q.join(',')).join(';'); };
/* kubo ridenimas per išklotinę: langelio raidė – siena, kuri tuo metu apačioje */
function rollOpp(cells){
  const at=new Map(cells.map((c,i)=>[c.join(','),i]));
  // ridenant kubą į rytus apačioje atsiduria buvusi rytinė siena ir t. t.
  const R={E:s=>({B:s.E,E:s.T,T:s.W,W:s.B,N:s.N,S:s.S}), W:s=>({B:s.W,W:s.T,T:s.E,E:s.B,N:s.N,S:s.S}),
           S:s=>({B:s.S,S:s.T,T:s.N,N:s.B,E:s.E,W:s.W}), N:s=>({B:s.N,N:s.T,T:s.S,S:s.B,E:s.E,W:s.W})};
  const home={};   // langelis -> kuri PRADINIO kubo siena guli ant jo
  (function go(i, st){
    home[i]=st.B; const [x,y]=cells[i];
    for(const [d,dx,dy] of [['E',1,0],['W',-1,0],['S',0,1],['N',0,-1]]){
      const j=at.get((x+dx)+','+(y+dy)); if(j==null || j in home) continue; go(j, R[d](st));
    }
  })(0, {B:'B',T:'T',N:'N',S:'S',E:'E',W:'W'});
  const faces=Object.values(home); if(faces.length!==6 || new Set(faces).size!==6) return null;
  const OP={B:'T',T:'B',N:'S',S:'N',E:'W',W:'E'};
  return cells.map((_,i)=>+Object.keys(home).find(j=>home[j]===OP[home[i]]));
}
/* matrica: kiekvienam požymiui – paskutinės eilutės dvi žinomos reikšmės: vienodos -> ta pati, skirtingos -> trečia */
function solveMat(q){
  const out={};
  for(const a of ['sh','c','f']){
    if(q.n===2){ const m=q.m; out[a]= m[0][0][a]===m[0][1][a]? m[1][0][a] : m[0][1][a]; continue; }
    const all=new Set(q.m.flat().filter(Boolean).map(o=>o[a])); const [x,y]=[q.m[2][0][a], q.m[2][1][a]];
    if(x===y) out[a]=x; else { const r=[...all].filter(v=>v!==x&&v!==y); if(r.length!==1) return null; out[a]=r[0]; }
  }
  return out;
}

/* ---- 1) kiekvienas tipas × 4 lygiai × N uždavinių ---- */
const stats={};
for(const t of NEW) for(let lv=0;lv<4;lv++){
  const pos=[0,0,0,0]; let maxMs=0; const ex=[];
  for(let i=0;i<N;i++){
    const seed=(i*2654435761+lv*97+t.length*7919)>>>0;
    const a=Date.now(); const P=D.gen(t,lv,seed); maxMs=Math.max(maxMs,Date.now()-a);
    if(JSON.stringify(P)!==JSON.stringify(D.gen(t,lv,seed))) fail(`${t}/${lv} nedeterministinis`);
    if(!Array.isArray(P.opts)||P.opts.length!==4) { fail(`${t}/${lv} opts!=4`); continue; }
    if(new Set(P.opts.map(o=>JSON.stringify(o))).size!==4) fail(`${t}/${lv} pasikartojantys variantai ${JSON.stringify(P.opts)}`);
    if(!(P.ans>=0&&P.ans<4)) fail(`${t}/${lv} ans`);
    pos[P.ans]++;
    const q=P.q; let correct;
    if(t==='trukst'){
      correct=P.opts.map(o=>{ const [l,r]=q.txt.replace('?',String(o)).split(' = '); return Math.abs(ev(l)-ev(r))<1e-9; });
      if(P.opts.some(o=>!(Number.isInteger(o)&&o>0))) fail('trukst opt '+P.opts);
      if(!/\?/.test(q.txt) || q.txt.split('?').length!==2) fail('trukst ? '+q.txt);
    } else if(t==='kaina'){
      const x=ev(q.calc); const v=P.opts.map(parseEur);
      if(v.some(isNaN)) fail('kaina formatas '+P.opts); if(!(x>0)) fail('kaina neteigiama '+q.calc);
      correct=v.map(c=>c===x);
      // visi skaičiai iš skaičiavimo turi būti tekste (eurais)
      for(const m of q.calc.match(/\d+/g)) if(!q.txt.includes(m) && !q.txt.includes((m/100).toFixed(2).replace('.',',')) && !q.txt.includes(String(m/100)+' €') && m!=='100') fail('kaina tekste nėra '+m+' | '+q.txt);
    } else if(t==='didz'){
      const v=P.opts.map(ev); if(new Set(v).size!==4) fail('didz vienodos reikšmės '+P.opts); const mx=Math.max(...v);
      if(v.some(x=>!Number.isInteger(x)||x<0)) fail('didz '+v);
      correct=v.map(x=>x===mx);
    } else if(t==='naujas'){
      correct=P.opts.map(o=>!q.shown.includes(o));
      if(new Set(q.shown).size!==q.shown.length || q.shown.length!==[3,4,6,8][lv]) fail('naujas shown');
    } else if(t==='kurbuvo'){
      const T=q.items[q.tg]; correct=P.opts.map(o=>o.length===1 && o[0]===T.cell);
      if(new Set(q.items.map(i=>i.cell)).size!==q.items.length) fail('kurbuvo langeliai');
      if(new Set(q.items.map(i=>i.s+i.c)).size!==q.items.length) fail('kurbuvo vienodi ženklai');
      if(!P.opts.every(o=>q.items.some(i=>i.cell===o[0]))) fail('kurbuvo tuščias variantas');
      if(lv===3 && !P.opts.some(o=>{ const it=q.items.find(i=>i.cell===o[0]); return it!==T && it.s===T.s; })) fail('kurbuvo L3 be tos pačios formos trukdžio');
    } else if(t==='veidr'){
      const M=nrm(q.cells.map(([x,y])=>q.ax==='v'?[-x,y]:[x,-y]));
      correct=P.opts.map(o=>nrm(o)===M);
      if(nrm(q.cells)===M) fail('veidr simetriška');
    } else if(t==='kubas'){
      const opp=rollOpp(q.cells); if(!opp){ fail('kubas ne išklotinė '+JSON.stringify(q.cells)); continue; }
      if(lv<3){ const o=q.lab[opp[q.x]]; correct=P.opts.map(x=>x===o); if(P.opts.includes(q.lab[q.x])) fail('kubas klausiama raidė tarp variantų'); }
      else correct=P.opts.map(s=>{ const [a,b]=s.split(' ir ').map(c=>q.lab.indexOf(c)); return opp[a]===b; });
      const w=Math.max(...q.cells.map(c=>c[0]))+1, hh=Math.max(...q.cells.map(c=>c[1]))+1; if(hh>w) fail('kubas stačia išklotinė');
    } else if(t==='matrica'){
      const s=solveMat(q); if(!s){ fail('matrica neišsprendžiama'); continue; }
      correct=P.opts.map(o=>o.sh===s.sh&&o.c===s.c&&o.f===s.f);
      if(q.m[q.n-1][q.n-1]!==null) fail('matrica be tarpo');
    } else if(t==='kryptis'){
      const td=q.dirs[q.pos]; correct=P.opts.map(o=>o.d===td);
      if(lv===0 && q.dirs.some(d=>d%2)) fail('kryptis L0 vertikali');
      if(lv===3 && q.dirs.some((d,i)=>i!==q.pos && d===td)) fail('kryptis L3 sutampanti');
      if(q.dirs.length!==[5,5,7,9][lv]) fail('kryptis ilgis');
    } else if(t==='rask'){
      const r=Math.floor(q.pos/q.C), c=q.pos%q.C, qd=(r<q.R/2?0:2)+(c<q.C/2?0:1);
      correct=P.opts.map(o=>o.qd===qd);
      if(q.a===q.b || q.R%2 || q.C%2) fail('rask');
    }
    if(!correct || correct.filter(Boolean).length!==1 || !correct[P.ans]) fail(`${t}/${lv} teisingų=${correct&&correct.filter(Boolean).length} ans=${P.ans} ${JSON.stringify(P.opts).slice(0,120)} ${JSON.stringify(q).slice(0,160)}`);
    if(i<2) ex.push((q.txt||P.ask)+' -> '+JSON.stringify(P.opts[P.ans]).slice(0,30));
  }
  stats[t+lv]=pos;
  console.log(t.padEnd(8), lv, 'max', String(maxMs).padStart(3)+'ms', 'pozicijos', pos.join('/'), '|', ex.join(' || '));
  if(!(t==='kryptis'&&lv===0) && pos.some(c=>c<N*0.12)) /* kryptis L0: rodyklės tik į kairę ar dešinę */ fail(`${t}/${lv} atsakymo pozicijos nesubalansuotos ${pos}`);
}

/* ---- 2) sritys: ≥3 skirtingi tipai kiekvienai ---- */
const per={}; for(const t of D.TYPE_IDS) (per[D.TYPES[t].a]=per[D.TYPES[t].a]||[]).push(t);
for(const A of D.AREAS){ const L=per[A.id]||[]; console.log('sritis', A.n.padEnd(20), L.length, L.join(', ')); if(L.length<3) fail('srityje <3 tipų: '+A.n); }
if(D.TYPE_IDS.length<Math.ceil(8*1.3)) fail('tipų mažiau nei +30 %');
for(const t of D.TYPE_IDS){ const T=D.TYPES[t]; if(!(T.lim&&T.lim.length===4&&T.cpu>0&&T.n&&T.d)) fail('TYPES '+t); }

/* ---- 3) kubo išklotinės: lygiai 11 skirtingų (laisvųjų) heksamino tinka ---- */
{ const free=new Set(); const all=new Set();
  for(let i=0;i<4000;i++){ const P=D.gen('kubas', 1+(i%3), i*7+1); const c=P.q.cells; const vs=[];
    let cur=c.map(q=>q.slice()); for(let r=0;r<4;r++){ cur=cur.map(([x,y])=>[y,-x]); vs.push(nrm(cur), nrm(cur.map(([x,y])=>[-x,y]))); }
    free.add(vs.sort()[0]); }
  console.log('kubo išklotinių formų (laisvųjų):', free.size); if(free.size!==11) fail('kubas: tikėtasi 11 išklotinių, rasta '+free.size);
  // D.cubeFold sutampa su ridenimu
  for(let i=0;i<300;i++){ const c=D.gen('kubas',2,i+5).q.cells; const N2=D.cubeFold(c), o=rollOpp(c);
    const o2=N2.map(n=>N2.indexOf(n.split(',').map(z=>(-z)||0).join(','))); if(JSON.stringify(o)!==JSON.stringify(o2)) fail('cubeFold != ridenimas'); } }

/* ---- 4) tas pats uždavinys abiem įrenginiams ir „nesikartoja per 20“ ---- */
const RN=+process.argv[3]||2000;
function checkMatch(types, plv, seed, rounds){
  const cfg={seed, types, plv};
  const sig=[]; let bad=0;
  for(let r=1;r<=rounds;r++){ const P=D.roundProblem(cfg,r); sig.push(D.sigOf(P)); if(P.lv!==plv) bad++; }
  for(let i=0;i<sig.length;i++) for(let j=Math.max(0,i-(D.NOREP-1)); j<i; j++) if(sig[i]===sig[j]){ bad++; if(bad<4) console.log('   kartojasi', types.join(','), plv, 'raundai', j+1, i+1, sig[i].slice(0,80)); }
  return bad;
}
let mt=0;
for(let plv=0;plv<4;plv++){
  let b=checkMatch(D.TYPE_IDS.slice(), plv, 1000+plv, RN); mt+=RN; if(b) fail(`visi tipai plv=${plv}: pasikartojimų ${b}`);
  for(const A of D.AREAS){ b=checkMatch(per[A.id], plv, 2000+plv, 600); mt+=600; if(b) fail(`${A.id} plv=${plv}: pasikartojimų ${b}`); }
  for(const t of D.TYPE_IDS){ b=checkMatch([t], plv, 3000+plv*31+t.length, 400); mt+=400; if(b) fail(`${t} plv=${plv}: pasikartojimų ${b}`); }
}
console.log(`„nesikartoja per ${D.NOREP}“: patikrinta ${mt} raundų (visi tipai po ${RN}, kiekviena sritis po 600, kiekvienas tipas po 400; 4 lygiai)`);
// antras įrenginys: nauja kopija, raundai prašomi ne iš eilės (svečias prisijungia vėliau) -> tie patys uždaviniai
{ const D2=load(); const cfg={seed:777, types:D.TYPE_IDS.slice(), plv:2};
  const a=[], b=[]; for(let r=1;r<=60;r++) a.push(JSON.stringify(D.roundProblem(cfg,r)));
  for(const r of [37,5,60,1,22]) b.push([r, JSON.stringify(D2.roundProblem({...cfg, types:cfg.types.slice().reverse()}, r))]);
  const same=b.every(([r,s])=>s===a[r-1]); console.log('kitas įrenginys (kita tipų tvarka, raundai ne iš eilės) gauna tuos pačius uždavinius:', same); if(!same) fail('ne tas pats uždavinys');
  const other=JSON.stringify(D2.roundProblem({...cfg, seed:778},5))!==a[4]; if(!other) fail('kita sėkla – tas pats'); }
// tipų kaita nepakito: tas pats tipas du kartus iš eilės nepasitaiko
{ const cfg={seed:4242, types:D.TYPE_IDS.slice(), plv:1}; let rep=0, prev=null; const cnt={};
  for(let r=1;r<=D.TYPE_IDS.length*20;r++){ const t=D.roundType(cfg,r); if(t===prev) rep++; prev=t; cnt[t]=(cnt[t]||0)+1; }
  if(rep) fail('tipas iš eilės '+rep); if(Object.values(cnt).some(c=>c!==20)) fail('tipai pasiskirstę netolygiai '+JSON.stringify(cnt)); }

console.log(`uždavinių: ${NEW.length}×4×${N}, laikas ${((Date.now()-t0)/1000).toFixed(1)} s`);
console.log(fails? `NEPAVYKO: ${fails}` : 'VISI TESTAI PRAĖJO');
process.exit(fails?1:0);
