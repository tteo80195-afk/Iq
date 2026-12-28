// Nepriklausomas generatorių tikrinimas: kiekvienam tipui 5 lygių juostos × 1000 užduočių.
global.window = {}; require(require('path').resolve(__dirname,'..','treniruote.js')); const T = window.IQ_TRAIN;
const N = +process.env.N || 1000, BANDS = [[1,4],[5,8],[9,12],[13,16],[17,20]];
let fails = 0; const fail = (t,L,msg,it) => { if (fails++ < 30) console.log('FAIL', t, L, msg, JSON.stringify(it).slice(0,300)); };
const uniq = a => new Set(a.map(x => JSON.stringify(x))).size === a.length;
// --- nepriklausomi įrankiai ---
const nrm = c => { const mx = Math.min(...c.map(p=>p[0])), my = Math.min(...c.map(p=>p[1])); return c.map(([x,y])=>[x-mx,y-my]).map(p=>p.join(':')).sort().join(' '); };
const rotSet = c => { const out=[]; let q=c; for (let i=0;i<4;i++){ out.push(nrm(q)); q=q.map(([x,y])=>[y,-x]); } return out; };
const sameRot = (a,b) => rotSet(a).includes(nrm(b));
const sameD4 = (a,b) => sameRot(a,b) || sameRot(a, b.map(([x,y])=>[-x,y]));
function cubeNet(cells){ // 3D: kiekvienam langeliui – kubo sienos normalė, ridenant vektoriais
  const key = p => p.join(','), S = new Set(cells.map(key)); if (cells.length!==6) return false;
  for (const [x,y] of cells) if (S.has(key([x+1,y]))&&S.has(key([x,y+1]))&&S.has(key([x+1,y+1]))) return false;
  // būsena: kubo vektoriai, kurie šiuo metu žiūri žemyn (d), į +x (e), į +y (s)
  const st = new Map([[key(cells[0]), {d:[0,0,-1], e:[1,0,0], s:[0,1,0]}]]), q=[cells[0]];
  const neg = v => v.map(z=>-z||0);
  while (q.length){ const [x,y]=q.shift(), o=st.get(key([x,y]));
    for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const k=key([x+dx,y+dy]); if(!S.has(k)||st.has(k)) continue;
      let n; if(dx===1) n={d:o.e, e:neg(o.d), s:o.s}; else if(dx===-1) n={d:neg(o.e), e:o.d, s:o.s}; else if(dy===1) n={d:o.s, s:neg(o.d), e:o.e}; else n={d:neg(o.s), s:o.d, e:o.e};
      st.set(k,n); q.push([x+dx,y+dy]); } }
  if (st.size!==6) return false; return new Set([...st.values()].map(o=>o.d.join(','))).size===6;
}
const evalExpr = t => Function('return ('+t.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')+')')();
const pv = t => { t = t.replace(/<span class="tr-fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>/g,'($1/$2)'); const m = t.match(/^(\d+) % nuo (\d+)$/); return m ? (+m[1])*(+m[2])/100 : evalExpr(t); };
function seqFits(a){ // ar išplėsta seka atitinka kurią nors paprastą taisyklę (nepriklausomas variantas)
  const n=a.length; let d=a.slice();
  for (let k=1;k<=n-3;k++){ d=d.slice(1).map((v,i)=>v-d[i]); if (d.length>=2 && d.every(v=>v===d[0])) return 'poly'+k; }
  for (let p=-4;p<=4;p++) for (let q=-20;q<=20;q++) if (a.every((v,i)=>!i||v===p*a[i-1]+q)) return 'lin';
  if (n>=6) for (let p=-3;p<=3;p++) for (let q=-3;q<=3;q++) for (let c=-5;c<=5;c++) if (a.every((v,i)=>i<2||v===p*a[i-1]+q*a[i-2]+c)) return 'rec2';
  if (n>=6){ const D=a.slice(1).map((v,i)=>v-a[i]); if (D.every((v,i)=>v===D[i%2])) return 'alt'; }
  if (n>=7){ const ev=a.filter((_,i)=>i%2===0), od=a.filter((_,i)=>i%2===1); const ok=s=>s.every((v,i)=>i<1||v-s[i-1]===s[1]-s[0])||s.every((v,i)=>i<1||v*s[0]===s[i-1]*s[1]); if (ok(ev)&&ok(od)&&od.length>=3) return 'inter'; }
  for (const ph of [0,1]) for (const p of [2,3,4]) for (let q=-6;q<=6;q++) if (a.every((v,i)=>!i||v===((i-1)%2===ph?a[i-1]*p:a[i-1]+q))) return 'altop';
  return null;
}
function sylIndep(nT, prem, concl){
  const regs=[]; for (let r=1;r<(1<<nT);r++) regs.push(r);
  const truth = (s, M) => { const X=M.filter(r=>r>>s.x&1), XY=X.filter(r=>r>>s.y&1), XnY=X.filter(r=>!(r>>s.y&1));
    return s.f==='A'?XnY.length===0 : s.f==='I'?XY.length>0 : s.f==='E'?XY.length===0 : XnY.length>0; };
  let cons=false;
  for (let m=0;m<(1<<regs.length);m++){ const M=regs.filter((_,i)=>m>>i&1);
    let ne=true; for (let t=0;t<nT;t++) if (!M.some(r=>r>>t&1)) ne=false; if(!ne) continue;
    if (!prem.every(p=>truth(p,M))) continue; cons=true; if (!truth(concl,M)) return {cons, valid:false}; }
  return {cons, valid:cons};
}
const CHK = {
  'mem.seka': (it,L) => { const len=3+Math.floor((L-1)*7/19); if (it.seq.length!==len || !/^\d+$/.test(it.seq)) return 'ilgis'; for (let i=1;i<it.seq.length;i++) if (it.seq[i]===it.seq[i-1]) return 'kartojasi'; },
  'mem.tink': it => { if (!uniq(it.lit) || it.lit.some(i=>i<0||i>=it.n*it.n) || it.lit.length>it.n*it.n/2) return 'langeliai'; },
  'mem.viet': it => { if (!uniq(it.syms)||!uniq(it.pos)||!uniq(it.q)) return 'nevienodi'; if (it.pos.some(p=>p>=it.cols*it.rows)||it.q.some(k=>k>=it.syms.length)) return 'ribos'; },
  'spa.suk': it => { const g = it.opts.map(o=>sameRot(o.cells,it.ref)); if (g.filter(Boolean).length!==1 || !g[it.ans]) return 'ne vienas teisingas';
    if (sameRot(it.ref, it.ref.map(([x,y])=>[-x,y]))) return 'simetriška';
    for (let i=0;i<it.opts.length;i++) for (let j=i+1;j<it.opts.length;j++) if (sameRot(it.opts[i].cells,it.opts[j].cells)) return 'vienodi variantai'; },
  'spa.veid': it => { const n=it.n, f = it.axis==='v'?([x,y,c])=>[n-1-x,y,c] : it.axis==='h'?([x,y,c])=>[x,n-1-y,c] : ([x,y,c])=>[y,x,c];
    const K = s => s.map(p=>p.join(':')).sort().join(' '), want=K(it.cells.map(f)), ks=it.opts.map(K);
    if (ks.filter(k=>k===want).length!==1 || ks[it.ans]!==want) return 'ne vienas teisingas'; if (new Set(ks).size!==ks.length) return 'vienodi';
    if (it.opts.some(o=>o.some(([x,y])=>x<0||y<0||x>=n||y>=n) || new Set(o.map(p=>p[0]+','+p[1])).size!==o.length)) return 'ribos'; },
  'spa.kel': it => { let x=it.sx, y=it.sy, hd=it.h; const V=[[0,-1],[1,0],[0,1],[-1,0]];
    for (const s of it.ins){ if (s.f){ x+=V[hd][0]*s.f; y+=V[hd][1]*s.f; if(x<0||y<0||x>=it.n||y>=it.n) return 'iškrito'; } else hd=(hd+{L:3,R:1,U:2}[s.t])%4; }
    const m = it.opts.map(o=>o[0]===x&&o[1]===y); if (m.filter(Boolean).length!==1||!m[it.ans]) return 'ne vienas teisingas';
    if (!uniq(it.opts) || it.opts.some(o=>(o[0]===it.sx&&o[1]===it.sy)||o[0]<0||o[1]<0||o[0]>=it.n||o[1]>=it.n)) return 'variantai'; },
  'spa.kub': it => { const v=it.opts.map(cubeNet); if (v.filter(Boolean).length!==1||!v[it.ans]) return 'ne viena išklotinė';
    for (let i=0;i<it.opts.length;i++) for (let j=i+1;j<it.opts.length;j++) if (sameD4(it.opts[i],it.opts[j])) return 'vienodi'; },
  'calc.veik': it => { const v=evalExpr(it.text); if (v!==it.val || !Number.isInteger(v) || v<0) return 'reikšmė '+v; },
  'calc.pal': it => { const a=pv(it.l.t), b=pv(it.r.t), s=Math.abs(a-b)<1e-9?0:Math.sign(a-b); if (s+1!==it.ans) return 'ženklas'; if(!uniq(it.opts)) return 'variantai'; },
  'calc.tr': it => { const [lhs,rhs]=it.text.split('='); const ok=it.opts.map(o=>Math.abs(evalExpr(lhs.replace('□',o))-evalExpr(rhs))<1e-9);
    if (ok.filter(Boolean).length!==1||!ok[it.ans]) return 'ne vienas teisingas'; if (!uniq(it.opts)||it.opts.some(o=>!(o>0)||!Number.isInteger(o))) return 'variantai'; },
  'log.seka': it => { if(!uniq(it.opts)) return 'variantai'; const f=it.opts.map(o=>seqFits([...it.seq,o])); if (f.filter(Boolean).length!==1||!f[it.ans]) return 'dviprasmiška '+f.join('/'); },
  'log.kit': it => { const A=['sh','col','cnt','fill'], odd=[]; it.opts.forEach((x,i)=>{ if (A.some(a=>{ const o=it.opts.filter((_,j)=>j!==i).map(y=>y[a]); return new Set(o).size===1 && o[0]!==x[a]; })) odd.push(i); });
    if (odd.length!==1||odd[0]!==it.ans) return 'kitokių: '+odd.length; },
  'log.sil': it => { const r=sylIndep(it.nT,it.prem,it.concl); if(!r.cons) return 'prieštaringa'; if ((it.ans===0)!==r.valid) return 'atsakymas';
    if (it.prem.some(p=>p.f===it.concl.f&&p.x===it.concl.x&&p.y===it.concl.y)) return 'išvada=prielaida'; },
  'att.str': it => { if (it.opts.slice().sort().join()!=='0,1,2,3' || it.opts[it.ans]!==it.ink) return 'spalva'; },
  'att.fl': it => { if (it.ans!==it.dir || it.n%2!==1) return 'kryptis'; },
  'att.pai': it => { const J=JSON.stringify(it.target), m=it.cells.map(c=>JSON.stringify(c)===J); if (m.filter(Boolean).length!==1||!m[it.ans]) return 'taikinys'; if (it.cells.length!==it.n*it.n) return 'dydis'; }
};
const stats = {};
for (const t of Object.keys(T.TYPES)){
  const row=[];
  for (const [a,b] of BANDS){ let maxMs=0, extra={};
    for (let i=0;i<N;i++){ const L=a+i%(b-a+1), t0=process.hrtime.bigint(); const it=T.gen(t,L); const ms=Number(process.hrtime.bigint()-t0)/1e6; if(ms>maxMs) maxMs=ms;
      const e=CHK[t](it,L); if (e) fail(t,L,e,it);
      if (t==='log.sil') extra.valid=(extra.valid||0)+(it.ans===0);
      if (t==='calc.pal') extra.eq=(extra.eq||0)+(it.ans===1);
      if (it.opts && it.ans!=null) (extra.pos=extra.pos||[0,0,0,0])[it.ans]++;
    }
    row.push(`${a}-${b}: max ${maxMs.toFixed(1)} ms`+(extra.valid!=null?` taip ${Math.round(extra.valid/N*100)}%`:'')+(extra.eq!=null?` lygu ${Math.round(extra.eq/N*100)}%`:'')+(extra.pos&&t!=='att.str'&&t!=='att.fl'?` ans@${extra.pos.join('/')}`:''));
  }
  console.log(t.padEnd(10), row.join(' | '));
}
console.log(fails ? `KLAIDŲ: ${fails}` : `VISKAS GERAI: ${Object.keys(T.TYPES).length} tipai × ${BANDS.length} juostos × ${N} užduočių`);
