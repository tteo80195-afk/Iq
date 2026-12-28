/* Smegenų treniruotė: 5 sritys, kasdienė ~2,5 min treniruotė kiekvienai, prisitaikantis sunkumas (lygiai 1–20)
   ir pažangos grafikas. Duomenys saugomi tik localStorage 'iq-train-v1'. Puslapis: window.IQ_PAGES['treniruote'].
   Viršutinė dalis (generatoriai, laiptelių taisyklė) nenaudoja DOM – ją galima tikrinti per node (window.IQ_TRAIN). */
(function(){
'use strict';
const W = typeof window !== 'undefined' ? window : globalThis;

/* ================= pagalbinės ================= */
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const ri = (r,a,b) => a + Math.floor(r()*(b-a+1));
const pk = (r,a) => a[Math.floor(r()*a.length)];
function shuf(r,a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const range = n => Array.from({length:n}, (_,i)=>i);
const lvOf = L => clamp(Math.round(L), 1, 20);
const fmt1 = v => String(Math.round(v*10)/10).replace('.', ',');
function plural(n, one, few, many){ const a=n%10, b=n%100; return n+' '+((a===1&&b!==11)?one:(a>=2&&a<=9&&(b<11||b>19))?few:many); }
/* Atsakymų variantai: teisingas + klaidinantys, sumaišyti. */
function mkOpts(r, good, bad){ const all = shuf(r, [good, ...bad]); return {opts:all, ans:all.indexOf(good)}; }

/* ================= sritys ir užduočių tipai ================= */
const AREAS = [
  {id:'mem', n:'Atmintis', c:'#9b3fd6', max:14, d:'Įsimink skaičių sekas, šviečiančius langelius ir kur buvo ženklai.',
   ic:'<rect x="7" y="7" width="11" height="11" rx="2"/><rect x="22" y="7" width="11" height="11" rx="2" fill="currentColor"/><rect x="7" y="22" width="11" height="11" rx="2" fill="currentColor"/><rect x="22" y="22" width="11" height="11" rx="2"/>'},
  {id:'spa', n:'Erdvinis mąstymas', c:'#0e9f8e', max:20, d:'Sukinėk figūras mintyse, atspindėk raštus, sek kelią žemėlapyje ir lankstyk kubą.',
   ic:'<path d="M20 5l13 7v16l-13 7-13-7V12z"/><path d="M7 12l13 7 13-7M20 19v16"/>'},
  {id:'calc', n:'Skaičiavimas', c:'#1d3ec7', max:24, d:'Mintinis skaičiavimas, palyginimas ir trūkstamas skaičius.',
   ic:'<path d="M9 13h10M14 8v10M23 13h9M10 25l7 7M17 25l-7 7M23 26h9M23 31h9"/>'},
  {id:'log', n:'Logika', c:'#ff5a3c', max:16, d:'Sekų taisyklės, „rask kitokį“ ir ar išvada tikrai išplaukia.',
   ic:'<circle cx="10" cy="20" r="4"/><circle cx="30" cy="10" r="4"/><circle cx="30" cy="30" r="4"/><path d="M14 18l12-6M14 22l12 6"/>'},
  {id:'att', n:'Dėmesys ir greitis', c:'#e8a100', max:60, d:'Spalva ar žodis, rodyklių kryptis ir greita paieška – su laiko riba.',
   ic:'<circle cx="20" cy="20" r="14"/><circle cx="20" cy="20" r="7"/><circle cx="20" cy="20" r="1.6" fill="currentColor"/>'}
];
const AREA = {}; AREAS.forEach(a=>AREA[a.id]=a);

/* „Kur buvo?“ ženklai: forma + spalva (visi skirtingi) */
const VSYM = [['circle','#e5383b'],['square','#2563eb'],['tri','#16a34a'],['star','#e8a100'],['diamond','#9b3fd6'],['hex','#0e9f8e'],['cross','#d6127e'],['heart','#ff6b35'],['ring','#a16207'],['drop','#0891b2']];

/* ---------- poliominai ---------- */
const DIRS = [[1,0],[-1,0],[0,1],[0,-1]];
const keyOf = cells => cells.map(c=>c[0]+','+c[1]).sort().join(';');
function norm(cells){ const mx=Math.min(...cells.map(c=>c[0])), my=Math.min(...cells.map(c=>c[1])); return cells.map(([x,y])=>[x-mx,y-my]); }
const rot90 = cells => cells.map(([x,y])=>[-y,x]);
const mir = cells => cells.map(([x,y])=>[-x,y]);
function canonR(cells){ let c=cells, best=null; for(let i=0;i<4;i++){ const k=keyOf(norm(c)); if(best===null||k<best) best=k; c=rot90(c); } return best; }
function canonF(cells){ const a=canonR(cells), b=canonR(mir(cells)); return a<b?a:b; }
function connected(cells){
  const s=new Set(cells.map(c=>c+'')), seen=new Set([cells[0]+'']), st=[cells[0]];
  while(st.length){ const [x,y]=st.pop(); for(const [dx,dy] of DIRS){ const k=(x+dx)+','+(y+dy); if(s.has(k)&&!seen.has(k)){ seen.add(k); st.push([x+dx,y+dy]); } } }
  return seen.size===cells.length;
}
function growPoly(r,n){
  const cells=[[0,0]], has=new Set(['0,0']);
  while(cells.length<n){ const [x,y]=pk(r,cells), [dx,dy]=pk(r,DIRS), k=(x+dx)+','+(y+dy); if(!has.has(k)){ has.add(k); cells.push([x+dx,y+dy]); } }
  return norm(cells);
}
function has2x2(cells){ const s=new Set(cells.map(c=>c+'')); return cells.some(([x,y])=>s.has((x+1)+','+y)&&s.has(x+','+(y+1))&&s.has((x+1)+','+(y+1))); }
function maxLine(cells){ const s=new Set(cells.map(c=>c+'')); let m=0;
  for(const [x,y] of cells){ let a=1; while(s.has((x+a)+','+y)) a++; let b=1; while(s.has(x+','+(y+b))) b++; m=Math.max(m,a,b); } return m; }
/* Kubo išklotinė: kubas „ridenamas“ per langelius; tinka, jei 6 langeliai gauna 6 skirtingas sienas ir nėra 2×2 bloko. */
function isCubeNet(cells){
  if(cells.length!==6 || !connected(cells) || has2x2(cells)) return false;
  const idx = new Map(cells.map((c,i)=>[c+'',i])), face = new Array(6).fill(null);
  const roll = (s,dx,dy) => { const [B,T,N,S,E,Wf]=s;
    if(dx===1) return [E,Wf,N,S,T,B]; if(dx===-1) return [Wf,E,N,S,B,T];
    if(dy===-1) return [N,S,T,B,E,Wf]; return [S,N,B,T,E,Wf]; };
  const st=[[0,[0,1,2,3,4,5]]]; face[0]=0; const state={0:[0,1,2,3,4,5]};
  while(st.length){ const [i,s]=st.pop(); const [x,y]=cells[i];
    for(const [dx,dy] of DIRS){ const j=idx.get((x+dx)+','+(y+dy)); if(j==null||state[j]) continue; const ns=roll(s,dx,dy); state[j]=ns; face[j]=ns[0]; st.push([j,ns]); } }
  return new Set(face).size===6;
}
let HEXO = null;
function hexominoes(){
  if(HEXO) return HEXO;
  let cur = new Map([['0,0',[[0,0]]]]);
  for(let n=2;n<=6;n++){ const nx=new Map();
    for(const cells of cur.values()){ const has=new Set(cells.map(c=>c+''));
      for(const [x,y] of cells) for(const [dx,dy] of DIRS){ const p=[x+dx,y+dy]; if(has.has(p+'')) continue; const c2=norm([...cells,p]); const k=canonF(c2); if(!nx.has(k)) nx.set(k,c2); } }
    cur=nx; }
  HEXO = [...cur.values()].map(c=>({cells:c, net:isCubeNet(c), obvious:has2x2(c)||maxLine(c)>=5}));
  return HEXO;
}
function d4(r,cells){ let c=cells; const k=ri(r,0,3); for(let i=0;i<k;i++) c=rot90(c); if(r()<.5) c=mir(c); return norm(c); }

/* ---------- skaičių sekos: taisyklių šeimų „sprendėjas“ (dviprasmiškumui atmesti) ---------- */
function seriesPreds(a){
  const n=a.length, P=new Set(), eq=(x,y)=>Math.abs(x-y)<1e-9;
  // daugianariai (pastovūs k-tieji skirtumai), bent du vienodi skirtumai
  let lv=[a.slice()];
  for(let k=1;k<=n-2;k++){ const d=lv[k-1].slice(1).map((v,i)=>v-lv[k-1][i]); lv.push(d);
    if(d.every(v=>v===d[0])){ let nx=d[0]; for(let j=k-1;j>=0;j--) nx=lv[j][lv[j].length-1]+nx; P.add(nx); break; } }
  // a(i+1) = p·a(i) + q
  if(a[1]!==a[0]){ const p=(a[2]-a[1])/(a[1]-a[0]), q=a[1]-p*a[0]; let ok=true; for(let i=1;i<n-1;i++) if(!eq(a[i+1], p*a[i]+q)) ok=false; if(ok){ const v=p*a[n-1]+q; if(Number.isInteger(Math.round(v*1e6)/1e6)) P.add(Math.round(v)); } }
  // a(i+2) = p·a(i+1) + q·a(i) + c (Fibonačio tipo), jei yra bent viena patikra
  if(n>=6){ const M=[[a[1],a[0],1,a[2]],[a[2],a[1],1,a[3]],[a[3],a[2],1,a[4]]]; const s=solve3(M);
    if(s){ let ok=true; for(let i=0;i+2<n;i++) if(!eq(a[i+2], s[0]*a[i+1]+s[1]*a[i]+s[2])) ok=false;
      if(ok){ const v=s[0]*a[n-1]+s[1]*a[n-2]+s[2]; if(Math.abs(v-Math.round(v))<1e-6) P.add(Math.round(v)); } } }
  // kas antras skirtumas kartojasi (d1, d2, d1, d2…)
  if(n>=5){ const d=a.slice(1).map((v,i)=>v-a[i]); if(d.every((v,i)=>v===d[i%2])) P.add(a[n-1]+d[(n-1)%2]); }
  // dvi įsiterpusios sekos (lyginės ir nelyginės vietos), kiekviena aritmetinė arba geometrinė (≥3 nariai)
  if(n>=6){ const sub=[a.filter((_,i)=>i%2===0), a.filter((_,i)=>i%2===1)], t=sub[n%2];
    const fits = s => { if(s.length<3) return false; const ar=s.every((v,i)=>!i||v-s[i-1]===s[1]-s[0]); const ge=s.every(v=>v!==0)&&s.every((v,i)=>!i||eq(v*s[0], s[i-1]*s[1])); return ar||ge; };
    if(fits(sub[0])&&fits(sub[1])){ const ar=t.every((v,i)=>!i||v-t[i-1]===t[1]-t[0]); P.add(ar? t[t.length-1]+(t[1]-t[0]) : Math.round(t[t.length-1]*t[1]/t[0])); } }
  // kintančios operacijos: ×p, +q, ×p, +q… (bet kuria faze)
  for(const ph of [0,1]){ const mi=[], ai=[]; for(let i=0;i<n-1;i++) ((i%2===ph)?mi:ai).push(i);
    if(!mi.length||!ai.length||a[mi[0]]===0) continue; const p=a[mi[0]+1]/a[mi[0]], q=a[ai[0]+1]-a[ai[0]];
    if(!Number.isInteger(p)||p===1) continue; let ok=mi.every(i=>a[i+1]===a[i]*p)&&ai.every(i=>a[i+1]===a[i]+q);
    if(ok) P.add(((n-1)%2===ph)? a[n-1]*p : a[n-1]+q); }
  return [...P];
}
function solve3(M){ // Gauso eliminacija 3×3 (+laisvasis narys)
  const m=M.map(r=>r.slice());
  for(let c=0;c<3;c++){ let p=c; for(let r=c+1;r<3;r++) if(Math.abs(m[r][c])>Math.abs(m[p][c])) p=r; if(Math.abs(m[p][c])<1e-9) return null; [m[c],m[p]]=[m[p],m[c]];
    for(let r=0;r<3;r++) if(r!==c){ const f=m[r][c]/m[c][c]; for(let k=c;k<4;k++) m[r][k]-=f*m[c][k]; } }
  return [m[0][3]/m[0][0], m[1][3]/m[1][1], m[2][3]/m[2][2]];
}

/* ---------- silogizmai: tikrinimas per Veno diagramos modelius ---------- */
const SYLW = ['blik','zork','kmil','gruft','sniv','plekt','murg','vrukt'];
const sylTab = {};
function sylTable(nT){ // kiekvienam modeliui (netuščių sričių aibei): visų teiginių teisingumas
  if(sylTab[nT]) return sylTab[nT];
  const R=(1<<nT)-1, NM=1<<R, NS=4*nT*nT, tab=new Uint8Array(NM*NS), okm=new Uint8Array(NM);
  for(let m=1;m<NM;m++){
    const ne = rg => (m>>(rg-1))&1;
    let fine=true; for(let t=0;t<nT;t++){ let e=false; for(let rg=1;rg<=R;rg++) if((rg>>t&1)&&ne(rg)){ e=true; break; } if(!e){ fine=false; break; } }
    okm[m]=fine?1:0; if(!fine) continue;
    for(let x=0;x<nT;x++) for(let y=0;y<nT;y++){ if(x===y) continue;
      let xny=false, xy=false; for(let rg=1;rg<=R;rg++) if(ne(rg)&&(rg>>x&1)){ if(rg>>y&1) xy=true; else xny=true; }
      const b=m*NS; tab[b+0*nT*nT+x*nT+y]=xny?0:1; tab[b+1*nT*nT+x*nT+y]=xy?1:0; tab[b+2*nT*nT+x*nT+y]=xy?0:1; tab[b+3*nT*nT+x*nT+y]=xny?1:0; }
  }
  return sylTab[nT]={NM,NS,tab,okm};
}
const FORMS='AIEO';
function sylEval(nT, prem, concl){ // {consistent, valid}
  const {NM,NS,tab,okm}=sylTable(nT), si=s=>FORMS.indexOf(s.f)*nT*nT+s.x*nT+s.y;
  const ps=prem.map(si), cs=si(concl); let cons=false, valid=true;
  for(let m=1;m<NM;m++){ if(!okm[m]) continue; const b=m*NS; let ok=true; for(const p of ps) if(!tab[b+p]){ ok=false; break; } if(!ok) continue; cons=true; if(!tab[b+cs]){ valid=false; break; } }
  return {consistent:cons, valid:cons&&valid};
}
function sylText(s, names){ const X=names[s.x], Y=names[s.y];
  return s.f==='A'?`Visi ${X}ai yra ${Y}ai.`:s.f==='I'?`Kai kurie ${X}ai yra ${Y}ai.`:s.f==='E'?`Nė vienas ${X}as nėra ${Y}as.`:`Kai kurie ${X}ai nėra ${Y}ai.`; }

/* ================= generatoriai =================
   Kiekvienas grąžina užduotį su visais duomenimis; pasirinkimo užduotys turi opts ir ans (teisingo indeksas). */
const G = {};
/* --- Atmintis --- */
G['mem.seka'] = (L,r) => { const len=3+Math.floor((L-1)*7/19); let s='', p=-1; while(s.length<len){ const d=ri(r,0,9); if(d===p) continue; s+=d; p=d; }
  return {seq:s, on:Math.round(900-(L-1)*16), gap:220}; };
G['mem.tink'] = (L,r) => { const n=L<=4?3:L<=9?4:L<=15?5:6, K=3+Math.floor((L-1)*9/19);
  return {n, lit:shuf(r,range(n*n)).slice(0,K).sort((a,b)=>a-b), show:1000+K*200-(L-1)*20}; };
G['mem.viet'] = (L,r) => { const K=3+Math.floor((L-1)*6/19), cols=K<=4?3:4, rows=K<=4?3:K<=6?3:4, Q=L<8?1:L<15?2:3;
  const syms=shuf(r,range(VSYM.length)).slice(0,K), pos=shuf(r,range(cols*rows)).slice(0,K), q=shuf(r,range(K)).slice(0,Q);
  return {cols, rows, syms, pos, q, show:800+K*700-(L-1)*25}; };

/* --- Erdvinis mąstymas --- */
G['spa.suk'] = (L,r) => {
  const m=[4,4,4,5,5,5,5,6,6,6,6,7,7,7,7,8,8,8,8,8][L-1], nOpt=L<5?3:4;
  const angs = L<10 ? [0,90,180,270] : range(12).map(i=>i*30);
  for(;;){
    let ref; do ref=growPoly(r,m); while(canonR(ref)===canonR(mir(ref)));
    const rc=canonR(ref), refAng=L<6?0:pk(r,angs), used=new Set([rc]), bad=[];
    const add = c => { const k=canonR(c); if(used.has(k)||!connected(c)) return; used.add(k); bad.push({cells:norm(c), ang:pk(r,angs)}); };
    if(L>=3) add(mir(ref));
    for(let t=0;t<60&&bad.length<nOpt-1;t++){
      if(L<8){ add(growPoly(r,m)); continue; }
      const base = r()<.5 ? ref : mir(ref), c=base.map(p=>p.slice()), i=ri(r,0,m-1); c.splice(i,1);
      const [x,y]=pk(r,c), [dx,dy]=pk(r,DIRS); if(c.some(p=>p[0]===x+dx&&p[1]===y+dy)) continue; c.push([x+dx,y+dy]); add(c);
    }
    if(bad.length<nOpt-1) continue;
    const goodAng = pk(r, angs.filter(a=>Math.abs(((a-refAng)%360+540)%360-180)>=60));
    return {ref, refAng, ...mkOpts(r, {cells:ref, ang:goodAng}, bad)};
  }
};
const reflect = (cells,ax,n) => cells.map(([x,y,c])=> ax==='v'?[n-1-x,y,c] : ax==='h'?[x,n-1-y,c] : ax==='d'?[y,x,c] : [n-1-y,n-1-x,c]);
const gkey = cells => cells.map(c=>c.join(',')).sort().join(';');
G['spa.veid'] = (L,r) => {
  const n=L<=5?3:L<=12?4:5, col2=L>=10;
  for(;;){
    const axis = L<=3?'v' : L<=11? pk(r,['v','h']) : pk(r,['v','h','d']);
    const k = (n===3?(L<=2?3:4):n===4?6:9) + (L>=8?ri(r,0,1):0);
    const cells = shuf(r,range(n*n)).slice(0,k).map(i=>[i%n, Math.floor(i/n), col2?ri(r,0,1):0]);
    if(col2 && new Set(cells.map(c=>c[2])).size<2) continue;
    const good = reflect(cells,axis,n), gk=gkey(good), used=new Set([gk]), bad=[];
    const occ = s => new Set(s.map(c=>c[0]+','+c[1]));
    const moved = () => { const c=good.map(p=>p.slice()), o=occ(c), i=ri(r,0,c.length-1), [dx,dy]=pk(r,DIRS), nx=c[i][0]+dx, ny=c[i][1]+dy;
      if(nx<0||ny<0||nx>=n||ny>=n||o.has(nx+','+ny)) return null; c[i]=[nx,ny,c[i][2]]; return c; };
    const cand = [cells, reflect(cells,axis==='v'?'h':axis==='h'?'v':'a',n), cells.map(([x,y,c])=>[n-1-x,n-1-y,c])];
    if(L>=6) cand.unshift(moved(), moved());
    if(col2) cand.unshift(good.map(([x,y,c])=>[x,y,1-c]));
    for(const c of cand){ if(!c) continue; const kk=gkey(c); if(used.has(kk)) continue; used.add(kk); bad.push(c); if(bad.length===3) break; }
    if(bad.length<3) continue;
    return {n, axis, cells, ...mkOpts(r, good, shuf(r,bad))};
  }
};
const HD = [[0,-1],[1,0],[0,1],[-1,0]]; // 0 – į viršų, 1 – į dešinę, 2 – žemyn, 3 – į kairę
function walk(n, sx, sy, h, ins){ let x=sx, y=sy;
  for(const s of ins){ if(s.t==='L') h=(h+3)%4; else if(s.t==='R') h=(h+1)%4; else if(s.t==='U') h=(h+2)%4; else { x+=HD[h][0]*s.f; y+=HD[h][1]*s.f; if(x<0||y<0||x>=n||y>=n) return null; } }
  return [x,y]; }
G['spa.kel'] = (L,r) => {
  const n=L<=4?4:L<=11?5:6, moves=2+Math.floor((L-1)/4);
  for(;;){
    const sx=ri(r,0,n-1), sy=ri(r,0,n-1), h=L<=5?0:ri(r,0,3), ins=[];
    for(let i=0;i<moves;i++){ ins.push({f:ri(r,1,Math.min(3,n-2))}); if(i<moves-1) ins.push({t: L>=13&&r()<.15?'U':pk(r,['L','R'])}); }
    const E=walk(n,sx,sy,h,ins); if(!E || (E[0]===sx&&E[1]===sy)) continue;
    const vs=[], swap=ins.map(s=>s.t==='L'?{t:'R'}:s.t==='R'?{t:'L'}:s);
    vs.push(walk(n,sx,sy,h,swap), walk(n,sx,sy,0,ins), walk(n,sx,sy,h,ins.filter((s,i)=>i!==ins.length-2)));
    const last=ins.length-1; vs.push(walk(n,sx,sy,h,ins.map((s,i)=>i===last?{f:s.f+1}:s)), walk(n,sx,sy,h,ins.map((s,i)=>i===last?{f:s.f-1}:s)), walk(n,sx,sy,h,ins.map((s,i)=>i===0?{f:s.f+1}:s)));
    const used=new Set([E+'', sx+','+sy]), bad=[];
    for(const v of shuf(r,vs)){ if(v&&!used.has(v+'')&&bad.length<2){ used.add(v+''); bad.push(v); } }
    while(bad.length<3){ const v=[ri(r,0,n-1),ri(r,0,n-1)]; if(!used.has(v+'')){ used.add(v+''); bad.push(v); } }
    return {n, sx, sy, h, ins, ...mkOpts(r, E, bad)};
  }
};
G['spa.kub'] = (L,r) => {
  const H=hexominoes(), nets=H.filter(x=>x.net), inv=H.filter(x=>!x.net), nOpt=L<6?3:4;
  const pool = L<8 ? inv.filter(x=>x.obvious) : L<13 ? inv : inv.filter(x=>!x.obvious);
  const bad = shuf(r,pool.slice()).slice(0,nOpt-1).map(x=>d4(r,x.cells));
  return mkOpts(r, d4(r,pk(r,nets).cells), bad);
};

/* --- Skaičiavimas --- */
const fr = (n,d) => d===1 ? String(n) : `<span class="tr-fr"><i>${n}</i><i>${d}</i></span>`;
G['calc.veik'] = (L,r) => {
  let a,b,c,t,v;
  switch(L){
    case 1: a=ri(r,1,8); b=ri(r,1,9-a); t=`${a} + ${b}`; v=a+b; break;
    case 2: a=ri(r,2,9); b=ri(r,2,9); t=`${a} + ${b}`; v=a+b; break;
    case 3: a=ri(r,11,19); b=ri(r,2,9); if(r()<.5){ t=`${a} − ${b}`; v=a-b; } else { t=`${a} + ${b}`; v=a+b; } break;
    case 4: a=ri(r,1,8)*10+ri(r,0,5); b=ri(r,1,9-a%10); t=`${a} + ${b}`; v=a+b; break;
    case 5: a=ri(r,2,9)*10+ri(r,1,8); if(r()<.5){ b=ri(r,10-a%10,9); t=`${a} + ${b}`; v=a+b; } else { b=ri(r,a%10+1,9); t=`${a} − ${b}`; v=a-b; } break;
    case 6: a=ri(r,1,7)*10+ri(r,0,5); b=ri(r,1,8-Math.floor(a/10))*10+ri(r,0,9-a%10); t=`${a} + ${b}`; v=a+b; break;
    case 7: { const au=ri(r,1,9), bu=ri(r,10-au,9); a=ri(r,1,8)*10+au; b=ri(r,1,8)*10+bu; t=`${a} + ${b}`; v=a+b; break; }
    case 8: a=ri(r,4,9)*10+ri(r,0,5); b=ri(r,1,Math.floor(a/10)-1)*10+ri(r,a%10+1,9); t=`${a} − ${b}`; v=a-b; break;
    case 9: a=ri(r,3,9); b=ri(r,3,9); t=`${a} × ${b}`; v=a*b; break;
    case 10: a=ri(r,3,9); b=ri(r,3,9); t=`${a*b} ÷ ${a}`; v=b; break;
    case 11: a=ri(r,12,25); b=ri(r,3,5); t=`${a} × ${b}`; v=a*b; break;
    case 12: a=ri(r,120,890); b=ri(r,12,89); if((a%10)+(b%10)<10) b+=5; t=`${a} + ${b}`; v=a+b; break;
    case 13: a=ri(r,110,589); b=ri(r,110,399); t=`${a} + ${b}`; v=a+b; break;
    case 14: a=ri(r,400,950); b=ri(r,120,a-50); t=`${a} − ${b}`; v=a-b; break;
    case 15: a=ri(r,23,98); b=ri(r,4,9); t=`${a} × ${b}`; v=a*b; break;
    case 16: a=ri(r,25,89); b=ri(r,25,89); c=ri(r,12,a+b-5); t=`${a} + ${b} − ${c}`; v=a+b-c; break;
    case 17: a=ri(r,11,19); b=ri(r,11,19); t=`${a} × ${b}`; v=a*b; break;
    case 18: b=ri(r,3,9); v=ri(r,14,99); t=`${b*v} ÷ ${b}`; break;
    case 19: a=ri(r,13,49); b=ri(r,12,29); t=`${a} × ${b}`; v=a*b; break;
    default: if(r()<.5){ a=ri(r,112,499); b=ri(r,3,9); t=`${a} × ${b}`; v=a*b; } else { a=ri(r,13,39); b=ri(r,4,9); c=ri(r,11,a*b-1); t=`${a} × ${b} − ${c}`; v=a*b-c; }
  }
  return {text:t, val:v};
};
const cmpQ = (p,q) => Math.sign(p[0]*q[1]-q[0]*p[1]); // trupmenų palyginimas (vardikliai teigiami)
G['calc.pal'] = (L,r) => {
  const wantEq = r()<.22;
  const gen = () => {
    const S=(x)=>({t:String(x),v:[x,1]}), SUM=(x,y,o)=>({t:`${x} ${o} ${y}`, v:[o==='+'?x+y:o==='−'?x-y:x*y,1]});
    if(L<=2){ const a=ri(r,4,15), b=ri(r,1,Math.min(9,a+2)), c=wantEq?a-b:ri(r,Math.max(0,a-b-3),a-b+3); if(c<1) return null; return [S(a), SUM(b,c,'+')]; }
    if(L<=5){ const a=ri(r,2,12), b=ri(r,2,12), c=ri(r,2,12), d=wantEq?a+b-c:a+b-c+ri(r,-3,3); if(d<1) return null; return [SUM(a,b,'+'), SUM(c,d,'+')]; }
    if(L<=8){ const a=ri(r,25,70), b=ri(r,6,24), c=ri(r,8,30), d=wantEq?a-b-c:a-b-c+ri(r,-4,4); if(d<2) return null; return [SUM(a,b,'−'), SUM(c,d,'+')]; }
    if(L<=11){ if(wantEq){ const V=pk(r,[12,18,24,36,30,20,40,42,48,72]), fs=[]; for(let x=2;x<=9;x++) if(V%x===0&&V/x>=2&&V/x<=9) fs.push(x); if(fs.length<3) return null; const [x,y]=shuf(r,fs); if(x===V/y) return null; return [SUM(x,V/x,'×'), SUM(y,V/y,'×')]; }
      const a=ri(r,3,9), b=ri(r,3,9), c=ri(r,3,9), d=Math.round(a*b/c)+ri(r,-1,1); if(d<2||d>12) return null; return [SUM(a,b,'×'), SUM(c,d,'×')]; }
    if(L<=14){ const a=ri(r,4,9), b=ri(r,6,12), c=ri(r,15,a*b-10), d=wantEq?a*b-c:a*b-c+ri(r,-3,3); if(d<10) return null; return [SUM(a,b,'×'), SUM(c,d,'+')]; }
    if(L<=17){ const b=ri(r,3,12), a=ri(r,1,b-1); let c,d; if(wantEq){ const k=ri(r,2,3); if(b*k>15) return null; c=a*k; d=b*k; } else { d=ri(r,3,12); c=Math.max(1,Math.min(d-1,Math.round(a*d/b)+ri(r,-1,1))); }
      return [{t:fr(a,b),v:[a,b]}, {t:fr(c,d),v:[c,d]}]; }
    const p=pk(r,[10,20,25,30,40,50,60,75]), sw=wantEq&&r()<.5, x=sw?ri(r,2,9)*10:ri(r,2,30)*10;
    if(sw) return [{t:`${p} % nuo ${x}`, v:[p*x,100]}, {t:`${x} % nuo ${p}`, v:[p*x,100]}];
    const q=pk(r,[10,20,25,30,40,50,60,75].filter(z=>z!==p)); let y = wantEq ? p*x/q : Math.round(p*x/q/10)*10+pk(r,[-10,0,10]);
    if(!Number.isInteger(y)||y<10) return null; return [{t:`${p} % nuo ${x}`, v:[p*x,100]}, {t:`${q} % nuo ${y}`, v:[q*y,100]}];
  };
  for(;;){ const g=gen(); if(!g) continue; if(r()<.5) g.reverse(); const c=cmpQ(g[0].v,g[1].v); if(wantEq!==(c===0)) continue;
    return {l:g[0], r:g[1], opts:['<','=','>'], ans:c+1}; }
};
G['calc.tr'] = (L,r) => {
  for(;;){
    let x, tpl, f; // tpl – tekstas su □, f(y) – ar lygybė teisinga
    if(L<=3){ x=ri(r,1,9); const b=ri(r,1,10); tpl=`□ + ${b} = ${x+b}`; f=y=>y+b===x+b; }
    else if(L<=6){ if(r()<.5){ const a=ri(r,30,99); x=ri(r,5,a-5); tpl=`${a} − □ = ${a-x}`; f=y=>a-y===a-x; } else { x=ri(r,12,60); const b=ri(r,12,39); tpl=`□ + ${b} = ${x+b}`; f=y=>y+b===x+b; } }
    else if(L<=9){ if(r()<.5){ const a=ri(r,3,9); x=ri(r,3,9); tpl=`${a} × □ = ${a*x}`; f=y=>a*y===a*x; } else { x=ri(r,40,99); const b=ri(r,12,39); tpl=`□ − ${b} = ${x-b}`; f=y=>y-b===x-b; } }
    else if(L<=12){ if(r()<.5){ const b=ri(r,3,9); x=b*ri(r,3,12); tpl=`□ ÷ ${b} = ${x/b}`; f=y=>y/b===x/b; } else { x=ri(r,23,78); const b=ri(r,23,78); tpl=`${b} + □ = ${x+b}`; f=y=>b+y===x+b; } }
    else if(L<=15){ const a=ri(r,3,9), b=ri(r,2,19); x=ri(r,3,12); tpl=`${a} × □ + ${b} = ${a*x+b}`; f=y=>a*y+b===a*x+b; }
    else if(L<=18){ const a=ri(r,2,9), b=ri(r,3,7); x=ri(r,2,15); tpl=`(□ + ${a}) × ${b} = ${(x+a)*b}`; f=y=>(y+a)*b===(x+a)*b; }
    else { if(r()<.5){ const a=ri(r,6,12), b=ri(r,11,49); x=ri(r,7,19); tpl=`${a} × □ − ${b} = ${a*x-b}`; f=y=>a*y-b===a*x-b; } else { const a=ri(r,3,8), b=ri(r,12,40); x=a*ri(r,6,20); tpl=`□ ÷ ${a} + ${b} = ${x/a+b}`; f=y=>y/a+b===x/a+b; } }
    const cand = shuf(r,[x+1,x-1,x+2,x-2,x+10,x-10,x*2,Math.round(x/2)]).filter((y,i,s)=>y>0&&y!==x&&s.indexOf(y)===i&&!f(y));
    if(cand.length<3) continue;
    const nums = cand.slice(0,3);
    return {text:tpl, x, ...mkOpts(r, x, nums)};
  }
};

/* --- Logika --- */
G['log.seka'] = (L,r) => {
  const kinds = L<=3?['ar'] : L<=5?['ar','geo'] : L<=8?['geo','alt','sq','ar'] : L<=11?['dif','inter','lin'] : L<=14?['fib','altop','dif2','lin'] : L<=17?['lin','sqc','inter','altop','fib'] : ['cube','altop','dif3','fib1','lin'];
  for(let tries=0;;tries++){
    const k=pk(r,kinds), n=(k==='inter'||k==='altop')?7:L>=9?6:5, a=[];
    if(k==='ar'){ const d=L<=3?ri(r,1,5):pk(r,[-9,-8,-7,-6,-4,-3,6,7,8,9,11,12]); let x=d<0?ri(r,60,99):ri(r,1,20); for(let i=0;i<=n;i++){ a.push(x); x+=d; } }
    else if(k==='geo'){ const q=L<=5?2:pk(r,[2,3]); let x=ri(r,1,q===2?6:3); for(let i=0;i<=n;i++){ a.push(x); x*=q; } }
    else if(k==='alt'){ const d1=ri(r,1,6), d2=pk(r,[-3,-2,-1,2,3,4,5,7].filter(z=>z!==d1)); let x=ri(r,5,20); for(let i=0;i<=n;i++){ a.push(x); x+= i%2?d2:d1; } }
    else if(k==='sq'){ const s=ri(r,1,5); for(let i=0;i<=n;i++) a.push((s+i)*(s+i)); }
    else if(k==='sqc'){ const s=ri(r,2,6), c=pk(r,[-1,1,2,-2,3]); for(let i=0;i<=n;i++) a.push((s+i)*(s+i)+c); }
    else if(k==='cube'){ const s=ri(r,1,3); for(let i=0;i<=n;i++) a.push((s+i)**3); }
    else if(k==='dif'||k==='dif2'){ let x=ri(r,1,15), d=ri(r,1,4); const dd=k==='dif'?1:ri(r,2,3); for(let i=0;i<=n;i++){ a.push(x); x+=d; d+=dd; } }
    else if(k==='dif3'){ let x=ri(r,1,10), d=ri(r,1,3), dd=ri(r,1,2); const ddd=ri(r,1,2); for(let i=0;i<=n;i++){ a.push(x); x+=d; d+=dd; dd+=ddd; } }
    else if(k==='inter'){ const x0=ri(r,1,20), d0=ri(r,2,7), y0=ri(r,30,60), d1=-ri(r,1,5); for(let i=0;i<=n;i++) a.push(i%2? y0+d1*((i-1)/2) : x0+d0*(i/2)); }
    else if(k==='lin'){ const p=L<=14?2:pk(r,[2,3]), q=pk(r,[-2,-1,1,2,3]); let x=ri(r,2,5); for(let i=0;i<=n;i++){ a.push(x); x=p*x+q; } }
    else if(k==='altop'){ const p=pk(r,[2,3]), q=L<=14?ri(r,1,4):pk(r,[-3,-2,-1,1,2,3,4,5]); let x=ri(r,1,5); for(let i=0;i<=n;i++){ a.push(x); x= i%2? x+q : x*p; } }
    else if(k==='fib'||k==='fib1'){ const c=k==='fib'?0:pk(r,[1,-1,2]); a.push(ri(r,1,5), ri(r,2,7)); while(a.length<=n) a.push(a[a.length-1]+a[a.length-2]+c); }
    const shown=a.slice(0,n), x=a[n];
    if(Math.max(...a.map(Math.abs))>(L<15?400:2000) || a.some(v=>v<0)) continue;
    const P = seriesPreds(shown); if(P.length!==1 || P[0]!==x) continue;
    const ld = shown[n-1]-shown[n-2];
    const cand = shuf(r,[x+1,x-1,x+2,x-2,shown[n-1]+ld,x+ld,x-ld,x*2-shown[n-1],x+10,x-10]).filter((y,i,s)=>y>=0&&y!==x&&s.indexOf(y)===i);
    if(cand.length<3) continue;
    return {seq:shown, x, rule:k, ...mkOpts(r, x, cand.slice(0,3))};
  }
};
const KATTR = ['sh','col','cnt','fill'], KVALS = {sh:4, col:4, cnt:3, fill:2};
function oddOnes(items){ // kurie elementai „kitokie“ bent pagal vieną požymį (kiti visi vienodi, jis – ne)
  const res=new Set();
  for(const at of KATTR) items.forEach((it,i)=>{ const o=items.filter((_,j)=>j!==i).map(x=>x[at]); if(o.every(v=>v===o[0]) && it[at]!==o[0]) res.add(i); });
  return [...res];
}
G['log.kit'] = (L,r) => {
  const nItems = L<6?4:L<13?5:6, freeN = L<=3?0:L<=7?1:L<=12?2:3;
  for(;;){
    const odd = pk(r, L<=3?['sh','col']:KATTR), others=shuf(r,KATTR.filter(a=>a!==odd)), free=others.slice(0,freeN), fixed=others.slice(freeN);
    const oi=ri(r,0,nItems-1), v=ri(r,0,KVALS[odd]-1); let w; do w=ri(r,0,KVALS[odd]-1); while(w===v);
    const fx={}; fixed.forEach(a=>fx[a]=ri(r,0,KVALS[a]-1));
    const items = range(nItems).map(i=>{ const it={...fx}; it[odd]=i===oi?w:v; free.forEach(a=>it[a]=ri(r,0,KVALS[a]-1)); return it; });
    if(free.some(a=>items.every(it=>it[a]===items[0][a]))) continue;
    const oo=oddOnes(items); if(oo.length!==1||oo[0]!==oi) continue;
    return {opts:items, ans:oi, odd};
  }
};
G['log.sil'] = (L,r) => {
  const nT = L<=4?2:L<=15?3:4, forms = L<=10 ? 'AAIE' : 'AIEO';
  for(;;){
    const names=shuf(r,SYLW.slice()).slice(0,nT), ord=shuf(r,range(nT)), prem=[];
    for(let i=0;i<Math.max(1,nT-1);i++){ const a=ord[i], b=ord[i+1]; const f=pk(r,forms.split('')); prem.push(r()<.6?{f,x:a,y:b}:{f,x:b,y:a}); }
    shuf(r,prem);
    if(!sylEval(nT,prem,prem[0]).consistent) continue;
    const want = r()<.5, cands=[];
    for(let x=0;x<nT;x++) for(let y=0;y<nT;y++) if(x!==y) for(const f of FORMS){ const c={f,x,y}; if(prem.some(p=>p.f===f&&p.x===x&&p.y===y)) continue; const e=sylEval(nT,prem,c); if(e.valid===want) cands.push(c); }
    if(!cands.length) continue;
    let pool=cands;
    if(nT>=3){ const ends=[ord[0],ord[nT-1]]; const pe=cands.filter(c=>ends.includes(c.x)&&ends.includes(c.y)); if(pe.length&&r()<.8) pool=pe; }
    const concl=pk(r,pool);
    return {nT, names, prem, concl, opts:['Taip','Ne'], ans:want?0:1};
  }
};

/* --- Dėmesys ir greitis --- */
const SCOL = [['raudona','#ff4d42'],['mėlyna','#4d8dff'],['žalia','#34c759'],['geltona','#ffd60a']];
G['att.str'] = (L,r) => { const ink=ri(r,0,3), inc=r()<.5+(L-1)*.02; let word=ink; if(inc) do word=ri(r,0,3); while(word===ink);
  const order = L>=12 ? shuf(r,range(4)) : range(4);
  return {word, ink, opts:order, ans:order.indexOf(ink), limit:3000-(L-1)*100}; };
G['att.fl'] = (L,r) => { const n=L<10?5:L<16?7:9, dir=ri(r,0,1), inc=r()<.4+(L-1)*.021;
  return {n, dir, inc, opts:[0,1], ans:dir, limit:2500-(L-1)*85}; };
const FPENT = [[1,0],[2,0],[0,1],[1,1],[1,2]]; // F pentominas – neturi simetrijų
G['att.pai'] = (L,r) => {
  const mode = L<=6?'feat':L<=12?'conj':'orient', n = L<=3?3:L<=8?4:L<=15?5:6, N=n*n;
  const t = ri(r,0,N-1), cells=[]; let target;
  if(mode==='feat'){ const s=ri(r,0,3), c1=ri(r,0,3); let c2; do c2=ri(r,0,3); while(c2===c1); target={s,c:c1};
    for(let i=0;i<N;i++) cells.push(i===t?target:{s,c:c2}); }
  else if(mode==='conj'){ const s1=ri(r,0,3), c1=ri(r,0,3); let s2,c2; do s2=ri(r,0,3); while(s2===s1); do c2=ri(r,0,3); while(c2===c1); target={s:s1,c:c1};
    const ds=shuf(r, range(N-1).map(i=>i%2?{s:s1,c:c2}:{s:s2,c:c1})); for(let i=0,j=0;i<N;i++) cells.push(i===t?target:ds[j++]); }
  else { const tr=ri(r,0,3); target={o:tr, m:0}; const others=[]; for(let o=0;o<4;o++) for(let m=0;m<(L>=17?2:1);m++) if(o!==tr||m!==0) others.push({o,m});
    for(let i=0;i<N;i++) cells.push(i===t?target:pk(r,others)); }
  const per = mode==='feat'?70:mode==='conj'?150:260;
  return {mode, n, cells, target, ans:t, limit:Math.round((1500+N*per)*(1-.015*(L-1)))};
};

const TYPES = {
  'mem.seka':{n:'Skaičių seka', i:'Įsimink skaičius ir surink juos ta pačia tvarka.'},
  'mem.tink':{n:'Raštų tinklelis', i:'Įsimink šviečiančius langelius ir pažymėk juos.'},
  'mem.viet':{n:'Kur buvo?', i:'Įsimink, kur stovi ženklai, tada parodyk, kur buvo klausiamas.'},
  'spa.suk':{n:'Figūros sukimas', i:'Kuri figūra yra ta pati, tik pasukta? Veidrodinė netinka.'},
  'spa.veid':{n:'Veidrodinis atspindys', i:'Kaip raštas atrodys veidrodyje (pažymėtoje linijoje)?'},
  'spa.kel':{n:'Kelias žemėlapyje', i:'Eik nuo rodyklės pagal nurodymus. Kur atsidursi?'},
  'spa.kub':{n:'Kubo išklotinė', i:'Kurią išklotinę galima sulankstyti į kubą?'},
  'calc.veik':{n:'Mintinis skaičiavimas', i:'Suskaičiuok mintyse ir įvesk atsakymą.'},
  'calc.pal':{n:'Palyginimas', i:'Kuri pusė didesnė? Ar jos lygios?'},
  'calc.tr':{n:'Trūkstamas skaičius', i:'Kuris skaičius tinka vietoj □?'},
  'log.seka':{n:'Sekos taisyklė', i:'Rask taisyklę ir pasirink kitą skaičių.'},
  'log.kit':{n:'Rask kitokį', i:'Visi, išskyrus vieną, turi bendrą požymį. Kuris kitoks?'},
  'log.sil':{n:'Ar išplaukia?', i:'Tikėk tik teiginiais. Ar išvada būtinai teisinga?'},
  'att.str':{n:'Spalva ar žodis', i:'Spausk rašalo spalvą, ne parašytą žodį.'},
  'att.fl':{n:'Rodyklės', i:'Kur rodo vidurinė rodyklė?'},
  'att.pai':{n:'Greita paieška', i:'Rask ir paliesk pavyzdžio figūrą.'}
};
const typesOf = a => Object.keys(TYPES).filter(t=>t.startsWith(a+'.'));
function gen(type, L, r){ const it = G[type](lvOf(L), r||Math.random); it.type=type; it.lv=lvOf(L); return it; }

/* ================= sunkumo laipteliai =================
   2 teisingi iš eilės → +žingsnis, 1 klaida → −žingsnis (krypties pokytis = „apsisukimas“).
   Žingsnis 1, po 2 apsisukimų per treniruotę – 0,5. Tokia taisyklė nusistovi ties ~71 % teisingų atsakymų. */
function stairNew(L){ return {L:clamp(L,1,20), run:0, dir:0, rev:0, step:1}; }
function stairStep(s, ok){
  const mv = d => { if(s.dir && d!==s.dir){ s.rev++; if(s.rev>=2) s.step=.5; } s.dir=d; s.L=clamp(Math.round((s.L+d*s.step)*2)/2,1,20); };
  if(ok){ s.run++; if(s.run>=2){ s.run=0; mv(1); } } else { s.run=0; mv(-1); }
  return s;
}
function dayStr(d){ d=d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function dayDiff(a,b){ const p=s=>{ const [y,m,d]=s.split('-').map(Number); return Date.UTC(y,m-1,d); }; return Math.round((p(b)-p(a))/864e5); }
/* Dienos pradžios lygis: tą pačią dieną – kaip baigei; kitą dieną – 0,5 žemiau (apšilimas); po savaitės pertraukos – 1 žemiau. */
function startLevel(st, td){ if(!st||!st.last) return 1; const g=dayDiff(st.last, td); return clamp(g<=0? st.L : st.L-(g>=7?1:.5), 1, 20); }

W.IQ_TRAIN = {AREAS, TYPES, G, gen, typesOf, stairNew, stairStep, startLevel, dayStr, dayDiff,
  util:{canonR, canonF, mir, rot90, norm, isCubeNet, hexominoes, seriesPreds, sylEval, sylText, reflect, gkey, walk, oddOnes, cmpQ, connected, FPENT}};

/* ================= toliau – naršyklės dalis ================= */
if(typeof document==='undefined') return;

const KEY = 'iq-train-v1', BUDGET = 150000, MIN_ITEMS = 6;
const h = (...a) => W.IQ.h(...a);
let D = null;
function load(){
  try{ D = JSON.parse(localStorage.getItem(KEY)); }catch(e){ D = null; }
  if(!D || typeof D!=='object') D = {};
  D.v = 1; D.a = (D.a && typeof D.a==='object') ? D.a : {};
  AREAS.forEach(a=>{ const s = D.a[a.id] = (D.a[a.id] && typeof D.a[a.id]==='object') ? D.a[a.id] : {};
    if(typeof s.L!=='number' || !isFinite(s.L)) s.L = 1; s.L = clamp(s.L,1,20); s.h = (s.h && typeof s.h==='object') ? s.h : {}; });
}
function save(){
  const td = dayStr();
  AREAS.forEach(a=>{ const hh=D.a[a.id].h; for(const k in hh) if(dayDiff(k,td)>400) delete hh[k]; });
  try{ localStorage.setItem(KEY, JSON.stringify(D)); }catch(e){}
}
const isDone = (id,td) => !!(D.a[id].h[td] && D.a[id].h[td].d);
const trainedDay = td => AREAS.some(a=>isDone(a.id,td));
function streak(){ const d=new Date(); if(!trainedDay(dayStr(d))) d.setDate(d.getDate()-1); let n=0; while(trainedDay(dayStr(d))){ n++; d.setDate(d.getDate()-1); } return n; }
function totalDays(){ const s=new Set(); AREAS.forEach(a=>{ for(const k in D.a[a.id].h) if(D.a[a.id].h[k].d) s.add(k); }); return s.size; }
const lastDays = n => range(n).map(i=>{ const d=new Date(); d.setDate(d.getDate()-(n-1-i)); return dayStr(d); });
const pct = (c,n) => n ? Math.round(100*c/n)+' %' : '—';
const secs = (rt,k) => k ? fmt1(rt/k/1000)+' s' : '—';
const areaIcon = a => `<span class="ic"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${a.ic}</svg></span>`;

/* ---------- piešimas ---------- */
const SH = {
  circle:'<circle r=".86"/>', square:'<rect x="-.78" y="-.78" width="1.56" height="1.56" rx=".14"/>', tri:'<path d="M0-.92L.98.78H-.98Z"/>',
  star:'<path d="M0-1L.235-.324.951-.309.38.124.588.809 0 .4-.588.809-.38.124-.951-.309-.235-.324Z"/>',
  diamond:'<path d="M0-1L.78 0 0 1-.78 0Z"/>', hex:'<path d="M.92 0L.46.8H-.46L-.92 0-.46-.8H.46Z"/>',
  cross:'<path d="M-.3-.9H.3V-.3H.9V.3H.3V.9H-.3V.3H-.9V-.3H-.3Z"/>',
  heart:'<path d="M0 .88C-1.25 0-1-.95-.45-.88-.15-.84 0-.58 0-.46 0-.58.15-.84.45-.88 1-.95 1.25 0 0 .88Z"/>',
  ring:'<circle r=".66" fill="none" stroke-width=".34"/>', drop:'<path d="M0-.96C.5-.3.78.06.78.3A.78.78 0 0 1-.78.3C-.78.06-.5-.3 0-.96Z"/>'
};
const shp = (k,x,y,r,col,outline) => `<g transform="translate(${x} ${y}) scale(${r})" fill="${outline?'none':col}" stroke="${col}" stroke-width="${outline?.2:0}">${SH[k]}</g>`;
const KSH = ['circle','square','tri','star'], KCOL = ['#e5383b','#2563eb','#16a34a','#e8a100'];
function polySVG(cells, ang, cls){
  const xs=cells.map(c=>c[0]), ys=cells.map(c=>c[1]), cx=(Math.min(...xs)+Math.max(...xs)+1)/2, cy=(Math.min(...ys)+Math.max(...ys)+1)/2;
  const R = Math.max(...cells.map(([x,y])=>Math.hypot(Math.max(Math.abs(x-cx),Math.abs(x+1-cx)), Math.max(Math.abs(y-cy),Math.abs(y+1-cy)))))+.25;
  return `<svg class="${cls||'tr-fig'}" viewBox="${-R} ${-R} ${2*R} ${2*R}" aria-hidden="true"><g transform="rotate(${ang||0}) translate(${-cx} ${-cy})">${cells.map(([x,y])=>`<rect x="${x}" y="${y}" width="1" height="1" fill="var(--p2l)" stroke="var(--card)" stroke-width=".08"/>`).join('')}</g></svg>`;
}
function gridSVG(cells, n, axis){
  const ex = axis==='v'?.7:0, ey = axis==='h'?.7:0;
  let s = `<svg class="tr-fig" viewBox="-.1 -.1 ${n+.2+ex} ${n+.2+ey}" aria-hidden="true"><rect x="0" y="0" width="${n}" height="${n}" fill="var(--card2)"/>`;
  for(const [x,y,c] of cells) s += `<rect x="${x+.04}" y="${y+.04}" width=".92" height=".92" rx=".08" fill="${c?'var(--accent)':'var(--p2l)'}"/>`;
  for(let i=0;i<=n;i++) s += `<path d="M${i} 0V${n}M0 ${i}H${n}" stroke="var(--line)" stroke-width=".04"/>`;
  if(axis==='v') s += `<path d="M${n+.35} -.05V${n+.05}" stroke="var(--good)" stroke-width=".14" stroke-dasharray=".25 .12"/>`;
  if(axis==='h') s += `<path d="M-.05 ${n+.35}H${n+.05}" stroke="var(--good)" stroke-width=".14" stroke-dasharray=".25 .12"/>`;
  if(axis==='d') s += `<path d="M-.05 -.05L${n+.05} ${n+.05}" stroke="var(--good)" stroke-width=".12" stroke-dasharray=".25 .12"/>`;
  return s + '</svg>';
}
function kitSVG(it){
  const k=it.cnt+1, pos = k===1?[[0,0]]:k===2?[[-.5,0],[.5,0]]:[[-.55,.42],[.55,.42],[0,-.5]];
  return `<svg class="tr-fig" viewBox="-1.25 -1.25 2.5 2.5" aria-hidden="true">${pos.map(([x,y])=>shp(KSH[it.sh],x,y,k===1?.85:.44,KCOL[it.col],it.fill===1)).join('')}</svg>`;
}
function fpentSVG(o, m){ let c=FPENT.map(p=>p.slice()); if(m) c=mir(c); for(let i=0;i<o;i++) c=rot90(c);
  return `<svg class="tr-fig" viewBox="-.25 -.25 3.5 3.5" aria-hidden="true">${norm(c).map(([x,y])=>`<rect x="${x}" y="${y}" width="1" height="1" fill="var(--ink)" stroke="var(--card2)" stroke-width=".1"/>`).join('')}</svg>`; }

/* ---------- būsena: šaknis, laikmačiai, klaviatūra ---------- */
let root = null, timers = [], keyFn = null, ro = null, seq = 0;
const alive = () => root && document.body.contains(root);
function later(ms, fn){ const id = setTimeout(()=>{ timers = timers.filter(t=>t!==id); if(alive()) fn(); }, ms); timers.push(id); return id; }
function onKey(e){ if(!alive()){ teardown(); return; } if(e.ctrlKey||e.metaKey||e.altKey) return; if(keyFn) keyFn(e); }
function onHash(){ if(location.hash.replace('#','')!=='treniruote') teardown(); }
function teardown(){ timers.forEach(clearTimeout); timers=[]; keyFn=null; seq++; document.removeEventListener('keydown', onKey); W.removeEventListener('hashchange', onHash); if(ro){ ro.disconnect(); ro=null; } }

function css(){ W.IQ.css('treniruote', `
.tr{padding-bottom:40px}
.tr-hero{background:#7d2fc0}
.tr-hero .stats{margin-top:14px}
.tr-allbtn{margin-top:18px;background:#fff;color:#4a137f;border:0;border-radius:14px;padding:14px 22px;font-weight:700;font-size:18px;min-height:52px}
.tr-h2{font-size:26px;margin:26px 0 12px}
.tr-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(290px,100%),1fr));gap:14px}
.tr-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px;display:flex;flex-direction:column;gap:10px}
.tr-card .ic,.tr-intro .ic{width:52px;height:52px;border-radius:14px;display:grid;place-items:center;flex:none;color:color-mix(in srgb,var(--c) 78%,var(--ink))}
.tr-card .ic svg,.tr-intro .ic svg{width:36px;height:36px}
.tr-ch{display:flex;gap:12px;align-items:center}
.tr-ch h3{font-size:20px}
.tr-st{font-size:14px;color:var(--muted)}
.tr-st.ok{color:var(--good);font-weight:600}
.tr-card p{margin:0;color:var(--muted);font-size:14.5px;line-height:1.4}
.tr-lv{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:center;font-size:15px}
.tr-bar{height:10px;background:var(--card2);border-radius:9px;overflow:hidden;display:block}
.tr-bar i{display:block;height:100%;background:color-mix(in srgb,var(--c) 85%,var(--ink));border-radius:9px}
.tr-card .btn{margin-top:auto;min-height:48px;font-size:17px}
.tr-honest{max-width:760px;color:var(--muted);margin:0 0 12px}
.tr-charts{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(440px,100%),1fr));gap:14px}
.tr-ch2{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:14px 14px 8px;--tr-line:light-dark(#257de0,#338ced)}
:root[data-theme=dark] .tr-ch2{--tr-line:#338ced}:root[data-theme=light] .tr-ch2{--tr-line:#257de0}
.tr-ch2 h3{font-size:17px;display:flex;justify-content:space-between;gap:8px}
.tr-ch2 h3 span{font-weight:500;color:var(--muted);font-size:15px}
.tr-ro{font-size:13.5px;color:var(--muted);min-height:1.5em;margin:2px 0}
.tr-cw{width:100%;touch-action:pan-y}
.tr-cw svg{display:block;width:100%}
.tr-cw text{fill:var(--muted);font-size:11px;font-family:inherit}
.tr-cw .tr-lab{fill:var(--ink);font-weight:700;font-size:12.5px}
.tr-empty{color:var(--muted);font-size:14px;padding:26px 0;text-align:center}
.tr-stats{display:flex;gap:16px;flex-wrap:wrap;font-size:14px;color:var(--muted);padding:4px 0 6px}
.tr-stats b{color:var(--ink)}
.tr-tab{margin:16px 0}
.tr-tab summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}
.tr-tab .tw{overflow-x:auto}
.tr-tab td,.tr-tab th{font-size:14px;padding:6px;white-space:nowrap}
.tr-foot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:16px}
.tr-sess{max-width:680px;margin:0 auto;padding-top:14px}
.tr-top{display:flex;align-items:center;gap:8px}
.tr-top h2{font-size:clamp(17px,4.8vw,22px);flex:1 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tr-top .btn{flex:none;padding:8px 14px}
.tr-badge{background:var(--card2);border-radius:999px;padding:6px 11px;font-weight:600;font-size:14px;white-space:nowrap;flex:none}
.tr-time{height:6px;background:var(--card2);border-radius:6px;overflow:hidden;margin:10px 0 6px}
.tr-time i{display:block;height:100%;width:0;background:var(--c);transition:width .9s linear}
.tr-tn{font-size:13px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.04em;margin-top:8px}
.tr-q{font-size:18px;font-weight:600;margin:2px 0 12px;min-height:1.5em}
.tr-stage{display:flex;flex-direction:column;align-items:center;gap:14px;min-height:120px}
.tr-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:100%}
.tr-opts.c3{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(min-width:620px){.tr-opts.c4{grid-template-columns:repeat(4,minmax(0,1fr))}}
.tr-opt{position:relative;background:var(--card);border:2px solid var(--line);border-radius:14px;min-height:60px;padding:8px;font-size:22px;font-weight:700;display:grid;place-items:center;touch-action:manipulation;color:var(--ink)}
.tr-opt .tr-fig{width:100%;max-width:min(130px,15vh);aspect-ratio:1;height:auto}
.tr-opt.good,.tr-cell.good{border-color:var(--good);background:color-mix(in srgb,var(--good) 18%,var(--card))}
.tr-opt.bad,.tr-cell.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 18%,var(--card))}
.tr-k{display:none;position:absolute;top:4px;left:7px;font-size:11px;font-weight:600;color:var(--muted)}
@media(hover:hover) and (pointer:fine){.tr-k{display:block}}
.tr-fb{min-height:1.6em;font-weight:700;margin-top:12px;text-align:center;font-size:18px}
.tr-fb.ok{color:var(--good)}.tr-fb.no{color:var(--bad)}
.tr-dl{height:5px;width:100%;background:var(--card2);border-radius:5px;overflow:hidden}
.tr-dl i{display:block;height:100%;width:100%;background:var(--accent2)}
.tr-digit{font-size:clamp(64px,22vw,110px);font-weight:800;min-height:1.3em;line-height:1.3;text-align:center;font-variant-numeric:tabular-nums}
.tr-slots{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.tr-slots span{width:34px;height:44px;border-bottom:3px solid var(--line);font-size:28px;font-weight:700;text-align:center}
.tr-disp{font-size:34px;font-weight:800;min-width:140px;min-height:56px;border-bottom:3px solid var(--line);text-align:center;font-variant-numeric:tabular-nums}
.tr-pad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:min(100%,340px)}
.tr-pad button{min-height:58px;border-radius:14px;border:2px solid var(--line);background:var(--card);font-size:26px;font-weight:700;touch-action:manipulation}
.tr-pad .okb{background:var(--brand);color:#fff;border-color:var(--brand);font-size:19px}
.tr-mg{display:grid;gap:6px;width:min(100%,var(--gw,340px));touch-action:manipulation}
.tr-cell{aspect-ratio:1;border-radius:10px;border:2px solid var(--line);background:var(--card2);padding:0;display:grid;place-items:center;touch-action:manipulation}
.tr-cell.lit{background:var(--c);border-color:var(--c)}
.tr-cell.sel{background:color-mix(in srgb,var(--c) 45%,var(--card));border-color:var(--c)}
.tr-cell.miss{border-color:var(--good);border-style:dashed;border-width:3px}
.tr-cell svg{width:76%;height:76%}
.tr-ref{display:flex;flex-direction:column;align-items:center;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 16px}
.tr-ref .tr-fig{width:min(42vw,150px,18vh);height:auto;aspect-ratio:1}
.tr-ref small{color:var(--muted)}
.tr-big{font-size:clamp(30px,8vw,46px);font-weight:800;text-align:center;line-height:1.2}
.tr-box{display:inline-block;min-width:1.4em;border:3px solid var(--accent);border-radius:8px;padding:0 .1em;color:var(--accent)}
.tr-fr{display:inline-flex;flex-direction:column;vertical-align:middle;line-height:1.05;font-size:.85em;text-align:center}
.tr-fr i{font-style:normal}.tr-fr i:first-child{border-bottom:3px solid currentColor;padding:0 .12em}
.tr-cmp{display:flex;align-items:center;gap:14px;justify-content:center;flex-wrap:wrap;font-size:clamp(26px,7vw,40px);font-weight:800}
.tr-cmp .q{color:var(--muted)}
.tr-seq{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.tr-seq span{background:var(--card2);border-radius:10px;padding:6px 12px;font-size:clamp(22px,6vw,30px);font-weight:800;font-variant-numeric:tabular-nums}
.tr-seq .q{background:none;border:3px dashed var(--accent);color:var(--accent)}
.tr-syl{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;width:100%;font-size:18px}
.tr-syl p{margin:4px 0}
.tr-syl .c{font-weight:700;font-size:19px;margin-top:10px}
.tr-dark{background:#1c2130;border:1px solid var(--line);border-radius:16px;width:100%;min-height:150px;display:grid;place-items:center;color:#eef1f8}
.tr-word{font-size:clamp(44px,13vw,72px);font-weight:800;letter-spacing:.02em}
.tr-arr{font-size:min(var(--af,10vw),58px);font-weight:800;letter-spacing:.04em;white-space:nowrap}
.tr-sw{display:inline-block;width:14px;height:14px;border-radius:4px;margin-right:8px;vertical-align:-1px}
.tr-ins{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center}
.tr-ins span{background:var(--card2);border-radius:999px;padding:4px 10px;font-weight:600;font-size:15px}
.tr-ins em{color:var(--muted);font-style:normal}
.tr-map{width:min(100%,330px,36vh);height:auto}
.tr-map text{font-family:inherit;font-weight:800;pointer-events:none}
.tr-hit{cursor:pointer}
.tr-tgt{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px}
.tr-tgt .tr-fig{width:52px;height:52px}
.tr-intro{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px;display:flex;flex-direction:column;gap:10px;margin-top:10px}
.tr-intro h2{font-size:28px}
.tr-intro ul{margin:0;padding-left:20px;display:grid;gap:6px}
.tr-intro .row{justify-content:flex-start}
.tr-intro .btn{min-height:52px;font-size:18px;padding:12px 24px}
.tr-sum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:8px 0}
.tr-sum div{background:var(--card2);border-radius:12px;padding:10px 12px}
.tr-sum b{display:block;font-size:24px}
.tr-sum span{font-size:13px;color:var(--muted)}
.tr-anim{animation:trpop .18s ease-out}
@keyframes trpop{from{transform:translateY(5px);opacity:.85}to{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){.tr-anim{animation:none}.tr-time i{transition:none}}
`); }

/* ================= užduočių vaizdai =================
   VIEW[type](it, ui): piešia užduotį į ui.st, atsakius kviečia ui.finish(teisinga, {pick, right, msg}). */
function choices(ui, htmls, ans, cls){
  const box = h('div', {class:'tr-opts '+(cls||'')});
  const btns = htmls.map((x,i)=>h('button', {type:'button', class:'tr-opt', html:x+`<span class="tr-k">${i+1}</span>`, onclick:()=>pick(i)}));
  function pick(i){ if(ui.locked) return; ui.finish(i===ans, {pick:btns[i], right:btns[ans]}); }
  box.append(...btns);
  ui.key(e=>{ const d=+e.key; if(d>=1 && d<=htmls.length){ e.preventDefault(); pick(d-1); } });
  ui.st.append(box); return {box, btns, pick};
}
function keypad(ui, onDigit, onBack, onOk){
  const pad = h('div', {class:'tr-pad'});
  for(const d of [1,2,3,4,5,6,7,8,9]) pad.append(h('button', {type:'button', onclick:()=>onDigit(String(d))}, String(d)));
  pad.append(h('button', {type:'button', 'aria-label':'Ištrinti', onclick:onBack}, '⌫'));
  pad.append(h('button', {type:'button', onclick:()=>onDigit('0')}, '0'));
  pad.append(onOk ? h('button', {type:'button', class:'okb', onclick:onOk}, 'Gerai') : h('span'));
  ui.key(e=>{ if(/^[0-9]$/.test(e.key)){ e.preventDefault(); onDigit(e.key); } else if(e.key==='Backspace'){ e.preventDefault(); onBack(); } else if(e.key==='Enter' && onOk){ e.preventDefault(); onOk(); } });
  return pad;
}
function memGrid(ui, cols, rows, onTap){
  const g = h('div', {class:'tr-mg', style:{gridTemplateColumns:`repeat(${cols},minmax(0,1fr))`, '--gw':Math.min(380, cols*82)+'px'}});
  const cells = range(cols*rows).map(i=>h('button', {type:'button', class:'tr-cell', 'aria-label':'Langelis '+(i+1), onclick:()=>onTap&&onTap(i)}));
  g.append(...cells); return {g, cells};
}
const VIEW = {};
VIEW['mem.seka'] = (it, ui) => {
  ui.prompt('Įsimink skaičius'); const disp = h('div', {class:'tr-digit', 'aria-live':'polite'}, '•'); ui.st.append(disp);
  let i = 0;
  const show = () => { if(i>=it.seq.length) return entry(); disp.textContent = it.seq[i]; ui.later(it.on, ()=>{ disp.textContent=''; i++; ui.later(it.gap, show); }); };
  ui.later(600, ()=>{ disp.textContent=''; ui.later(200, show); });
  function entry(){
    ui.prompt('Surink skaičius ta pačia tvarka'); ui.st.innerHTML='';
    const slots = h('div', {class:'tr-slots'}, ...range(it.seq.length).map(()=>h('span'))); let typed='';
    const upd = () => slots.childNodes.forEach((s,k)=>s.textContent=typed[k]||'');
    ui.st.append(slots, keypad(ui, d=>{ if(ui.locked) return; typed+=d; upd(); if(typed.length===it.seq.length) ui.finish(typed===it.seq, {msg:typed===it.seq?'':'Buvo: '+it.seq}); }, ()=>{ typed=typed.slice(0,-1); upd(); }));
    ui.go();
  }
};
VIEW['mem.tink'] = (it, ui) => {
  ui.prompt('Įsimink šviečiančius langelius'); const K = it.lit.length, sel = new Set(); let active = false;
  const {g, cells} = memGrid(ui, it.n, it.n, i=>{
    if(!active || ui.locked) return; if(sel.has(i)){ sel.delete(i); cells[i].classList.remove('sel'); } else { sel.add(i); cells[i].classList.add('sel'); }
    ui.prompt(`Pažymėk ${K} langelius: ${sel.size} / ${K}`);
    if(sel.size===K){ const ok=[...sel].every(x=>it.lit.includes(x));
      ui.finish(ok, {mark:()=>{ cells.forEach((c,x)=>{ if(sel.has(x)&&!it.lit.includes(x)) c.classList.add('bad'); if(!sel.has(x)&&it.lit.includes(x)) c.classList.add('miss'); }); }}); } });
  ui.st.append(g); it.lit.forEach(i=>cells[i].classList.add('lit'));
  ui.later(it.show, ()=>{ it.lit.forEach(i=>cells[i].classList.remove('lit')); active=true; ui.prompt(`Pažymėk ${K} langelius: 0 / ${K}`); ui.go(); });
};
VIEW['mem.viet'] = (it, ui) => {
  ui.prompt('Įsimink, kur stovi ženklai'); let j = -1;
  const sym = k => { const [s,c]=VSYM[it.syms[k]]; return `<svg viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true">${shp(s,0,0,1,c)}</svg>`; };
  const ask = h('div', {class:'tr-ref', style:{visibility:'hidden'}});
  const {g, cells} = memGrid(ui, it.cols, it.rows, i=>{
    if(j<0 || ui.locked) return; const want = it.pos[it.q[j]];
    if(i===want){ cells[i].classList.add('good'); cells[i].innerHTML = sym(it.q[j]); next(); }
    else ui.finish(false, {pick:cells[i], right:cells[want], mark:()=>{ cells[want].innerHTML = sym(it.q[j]); }}); });
  ui.st.append(ask, g); it.pos.forEach((p,k)=>cells[p].innerHTML = sym(k));
  function next(){ j++; if(j>=it.q.length) return ui.finish(true, {}); ask.innerHTML = sym(it.q[j]).replace('<svg ','<svg class="tr-fig" style="width:64px;height:64px" ') + '<small>Kur buvo šis ženklas?</small>'; ask.style.visibility='visible'; ui.prompt(it.q.length>1?`Kur buvo? (${j+1} iš ${it.q.length})`:'Kur buvo?'); }
  ui.later(it.show, ()=>{ cells.forEach(c=>c.innerHTML=''); next(); ui.go(); });
};
VIEW['spa.suk'] = (it, ui) => {
  ui.prompt('Kuri figūra – ta pati, tik pasukta?');
  ui.st.append(h('div', {class:'tr-ref', html:polySVG(it.ref, it.refAng)+'<small>Pavyzdys</small>'}));
  choices(ui, it.opts.map(o=>polySVG(o.cells, o.ang)), it.ans, 'c4'); ui.go();
};
VIEW['spa.veid'] = (it, ui) => {
  ui.prompt(it.axis==='d'?'Atspindėk per žalią įstrižainę':'Kaip atrodys atspindys žaliame veidrodyje?');
  ui.st.append(h('div', {class:'tr-ref', html:gridSVG(it.cells, it.n, it.axis)+'<small>Raštas ir veidrodis</small>'}));
  choices(ui, it.opts.map(o=>gridSVG(o, it.n)), it.ans, 'c4'); ui.go();
};
const HDN = ['į viršų','į dešinę','žemyn','į kairę'];
VIEW['spa.kel'] = (it, ui) => {
  ui.prompt('Eik nuo rodyklės. Kur atsidursi? (Spausk raidę)'); const n=it.n, L='ABCD';
  let s = `<svg class="tr-map" viewBox="-.1 -.1 ${n+.2} ${n+.2}" role="img" aria-label="Žemėlapis, rodyklė žiūri ${HDN[it.h]}"><rect width="${n}" height="${n}" fill="var(--card2)"/>`;
  for(let i=0;i<=n;i++) s += `<path d="M${i} 0V${n}M0 ${i}H${n}" stroke="var(--line)" stroke-width=".04"/>`;
  it.opts.forEach((p,i)=>{ s += `<g class="tr-hit" data-i="${i}" role="button" aria-label="${L[i]}"><rect x="${p[0]+.06}" y="${p[1]+.06}" width=".88" height=".88" rx=".12" fill="var(--card)" stroke="var(--line)" stroke-width=".04"/><text x="${p[0]+.5}" y="${p[1]+.72}" text-anchor="middle" font-size=".62" fill="var(--ink)">${L[i]}</text></g>`; });
  s += `<g transform="translate(${it.sx+.5} ${it.sy+.5}) rotate(${it.h*90})"><circle r=".42" fill="var(--accent)"/><path d="M0-.3L.24.18H-.24Z" fill="#fff"/></g></svg>`;
  const ins = it.ins.map(x=>x.f?`<span>Pirmyn ${x.f}</span>`:x.t==='L'?'<span>↶ Kairėn</span>':x.t==='R'?'<span>↷ Dešinėn</span>':'<span>⟲ Apsisuk</span>').join('<em>›</em>');
  ui.st.append(h('div', {html:s, style:{width:'100%', display:'grid', placeItems:'center'}}), h('div', {class:'tr-ins', html:ins}));
  const c = choices(ui, it.opts.map((_,i)=>L[i]), it.ans, 'c4');
  ui.st.querySelectorAll('.tr-hit').forEach(g=>g.addEventListener('click', ()=>c.pick(+g.dataset.i)));
  ui.go();
};
VIEW['spa.kub'] = (it, ui) => {
  ui.prompt('Kurią išklotinę galima sulankstyti į kubą?');
  choices(ui, it.opts.map(c=>polySVG(c, 0)), it.ans, it.opts.length===3?'c3':'c4'); ui.go();
};
VIEW['calc.veik'] = (it, ui) => {
  ui.prompt('Suskaičiuok'); let typed='';
  const disp = h('div', {class:'tr-disp', 'aria-live':'polite'});
  const sub = () => { if(ui.locked || !typed) return; const ok = +typed===it.val; ui.finish(ok, {msg: ok?'':'Teisingai: '+it.val}); };
  ui.st.append(h('div', {class:'tr-big', html:it.text+' ='}), disp, keypad(ui, d=>{ if(ui.locked||typed.length>=6) return; typed=(typed==='0'?'':typed)+d; disp.textContent=typed; }, ()=>{ typed=typed.slice(0,-1); disp.textContent=typed; }, sub));
  ui.go();
};
VIEW['calc.pal'] = (it, ui) => {
  ui.prompt('Kuri pusė didesnė?');
  ui.st.append(h('div', {class:'tr-cmp', html:`<span>${it.l.t}</span><span class="q">?</span><span>${it.r.t}</span>`}));
  const c = choices(ui, ['&lt;','=','&gt;'], it.ans, 'c3');
  ui.key(e=>{ const m={'<':0,'=':1,'>':2}[e.key]; const d=+e.key; if(m!=null){ e.preventDefault(); c.pick(m); } else if(d>=1&&d<=3){ e.preventDefault(); c.pick(d-1); } });
  ui.go();
};
VIEW['calc.tr'] = (it, ui) => {
  ui.prompt('Kuris skaičius tinka vietoj □?');
  ui.st.append(h('div', {class:'tr-big', html:it.text.replace('□','<span class="tr-box">?</span>')}));
  choices(ui, it.opts.map(String), it.ans, 'c4'); ui.go();
};
VIEW['log.seka'] = (it, ui) => {
  ui.prompt('Koks skaičius bus toliau?');
  ui.st.append(h('div', {class:'tr-seq', html:it.seq.map(v=>`<span>${v}</span>`).join('')+'<span class="q">?</span>'}));
  choices(ui, it.opts.map(String), it.ans, 'c4'); ui.go();
};
VIEW['log.kit'] = (it, ui) => {
  ui.prompt('Kuris kitoks nei visi kiti?');
  choices(ui, it.opts.map(kitSVG), it.ans, it.opts.length===5||it.opts.length===6?'c3':'c4'); ui.go();
};
VIEW['log.sil'] = (it, ui) => {
  ui.prompt('Ar išvada būtinai teisinga?');
  ui.st.append(h('div', {class:'tr-syl', html:it.prem.map(p=>`<p>${sylText(p,it.names)}</p>`).join('')+`<p class="c">Ar būtinai: ${sylText(it.concl,it.names).replace(/\.$/,'?')}</p>`}),
    h('p', {class:'note', style:{margin:0}}, 'Žodžiai išgalvoti – spręsk tik pagal teiginius. Kiekviena grupė turi bent vieną narį.'));
  choices(ui, ['Taip','Ne'], it.ans); ui.go();
};
VIEW['att.str'] = (it, ui) => {
  ui.prompt('Kokia rašalo spalva? (ne žodis)');
  const p = h('div', {class:'tr-dark'}, h('span', {class:'tr-word'}, '+')); ui.st.append(p);
  const c = choices(ui, it.opts.map(k=>`<span>${it.lv<8?`<span class="tr-sw" style="background:${SCOL[k][1]}"></span>`:''}${SCOL[k][0]}</span>`), it.ans);
  c.box.style.visibility='hidden';
  ui.later(450, ()=>{ p.innerHTML = `<span class="tr-word" style="color:${SCOL[it.ink][1]}">${SCOL[it.word][0].toUpperCase()}</span>`; c.box.style.visibility=''; ui.go(it.limit); });
};
VIEW['att.fl'] = (it, ui) => {
  ui.prompt('Kur rodo vidurinė rodyklė?');
  const p = h('div', {class:'tr-dark'}, h('span', {class:'tr-arr'}, '+')); ui.st.append(p);
  const A = ['←','→'], mid = (it.n-1)/2, side = it.inc ? 1-it.dir : it.dir;
  const c = choices(ui, ['←','→'], it.ans); c.box.style.visibility='hidden';
  ui.key(e=>{ if(e.key==='ArrowLeft'){ e.preventDefault(); c.pick(0); } else if(e.key==='ArrowRight'){ e.preventDefault(); c.pick(1); } else if(e.key==='1'||e.key==='2'){ e.preventDefault(); c.pick(+e.key-1); } });
  ui.later(450, ()=>{ p.innerHTML = `<span class="tr-arr" style="--af:${(80/it.n).toFixed(1)}vw">${range(it.n).map(i=>i===mid?A[it.dir]:A[side]).join('')}</span>`; c.box.style.visibility=''; ui.go(it.limit); });
};
VIEW['att.pai'] = (it, ui) => {
  ui.prompt('Rask ir paliesk:');
  const fig = c => c.o!=null ? fpentSVG(c.o, c.m) : `<svg class="tr-fig" viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true">${shp(KSH[c.s],0,0,1,KCOL[c.c])}</svg>`;
  ui.st.append(h('div', {class:'tr-tgt', html:'Rask:'+fig(it.target)}));
  const {g, cells} = memGrid(ui, it.n, it.n, i=>{ if(ui.locked) return; ui.finish(i===it.ans, {pick:cells[i], right:cells[it.ans]}); });
  g.style.setProperty('--gw', Math.min(400, it.n*70)+'px'); g.style.gap='4px';
  cells.forEach((c,i)=>c.innerHTML = fig(it.cells[i]).replace('class="tr-fig"','')); ui.st.append(g); ui.go(it.limit);
};

/* ================= treniruotės eiga ================= */
function runArea(id, chain){
  const A = AREA[id], st = D.a[id], td = dayStr(), sc = stairNew(startLevel(st, td));
  const S = {n:0, c:0, rt:0, k:0, t0:performance.now(), L0:sc.L};
  let order = shuf(Math.random, typesOf(id)), oi = 0, ended = false;
  root.innerHTML = '';
  const top = h('div', {class:'tr-top'}, h('h2', null, A.n), h('span', {class:'tr-badge', id:'trlv'}), h('button', {type:'button', class:'btn alt', onclick:()=>end(false)}, 'Baigti'));
  const tbar = h('i'), tn = h('div', {class:'tr-tn'}), q = h('div', {class:'tr-q', 'aria-live':'polite'}), st2 = h('div', {class:'tr-stage'}), fb = h('div', {class:'tr-fb', 'aria-live':'polite'});
  const box = h('div', {class:'wrap tr-sess', style:{'--c':A.c}}, top, h('div', {class:'tr-time', title:'Treniruotės laikas'}, tbar), tn, q, st2, fb);
  root.append(box);
  const tick = () => { if(ended) return; tbar.style.width = Math.min(100, (performance.now()-S.t0)/BUDGET*100)+'%'; later(1000, tick); };
  tick();
  function next(){
    if(ended) return;
    if(S.n>=A.max || (performance.now()-S.t0>=BUDGET && S.n>=MIN_ITEMS)) return end(true);
    if(oi>=order.length){ const last=order[order.length-1]; order=shuf(Math.random, order.slice()); if(order[0]===last && order.length>1) order.push(order.shift()); oi=0; }
    const type = order[oi++], it = gen(type, sc.L), my = ++seq;
    W.IQ_TRAIN.cur = it; it.uid = my; // testams: dabartinė užduotis
    box.querySelector('#trlv').textContent = 'Lygis '+fmt1(sc.L);
    tn.textContent = TYPES[type].n; q.textContent = ''; fb.textContent = ''; fb.className = 'tr-fb';
    st2.innerHTML = ''; st2.classList.remove('tr-anim'); void st2.offsetWidth; st2.classList.add('tr-anim');
    let t0 = 0, dl = null;
    const ui = {
      st: st2, locked:false,
      prompt: t => { q.textContent = t; },
      later: (ms, fn) => later(ms, ()=>{ if(my===seq && !ended) fn(); }),
      key: fn => { keyFn = e => { if(my===seq && !ended) fn(e); }; },
      go(limit){ t0 = performance.now();
        if(limit){ const bar = h('i'); dl = h('div', {class:'tr-dl'}, bar); st2.prepend(dl);
          const t1 = performance.now(), step = () => { if(ui.locked||my!==seq) return; const f = 1-(performance.now()-t1)/limit; bar.style.width = Math.max(0,f*100)+'%'; if(f>0) requestAnimationFrame(step); };
          if(!W.matchMedia || !W.matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(step);
          ui.later(limit, ()=>{ if(!ui.locked) ui.finish(false, {slow:true}); }); } },
      finish(ok, info){
        if(ui.locked) return; ui.locked = true; keyFn = null; info = info||{};
        const rt = t0 ? performance.now()-t0 : 0;
        if(info.pick) info.pick.classList.add(ok?'good':'bad');
        if(info.right && !ok) info.right.classList.add('good');
        if(info.mark) info.mark();
        if(info.slow){ const r = st2.querySelectorAll('.tr-opt')[it.ans]; if(r) r.classList.add('good'); else if(type==='att.pai'){ const c = st2.querySelectorAll('.tr-cell')[it.ans]; if(c) c.classList.add('good'); } }
        fb.className = 'tr-fb '+(ok?'ok':'no'); fb.textContent = ok ? '✓ Teisingai' : (info.slow ? 'Per lėtai' : '✗ Neteisingai')+(info.msg?' · '+info.msg:'');
        S.n++; if(ok){ S.c++; S.rt += rt; S.k++; }
        const hd = st.h[td] = st.h[td] || {s:sc.L, l:sc.L, n:0, c:0, rt:0, k:0};
        stairStep(sc, ok);
        hd.n++; if(ok){ hd.c++; hd.rt = Math.round(hd.rt+rt); hd.k++; } hd.l = sc.L;
        st.L = sc.L; st.last = td; save();
        const wait = id==='att' ? (ok?300:850) : (ok?500:(info.mark||info.msg?1500:1100));
        later(wait, ()=>{ if(my===seq) next(); });
      }
    };
    VIEW[type](it, ui);
  }
  function end(full){
    if(ended) return; ended = true; seq++; keyFn = null; W.IQ_TRAIN.cur = null;
    const hd = st.h[td];
    if(full && hd){ hd.d = 1; save(); }
    const res = {id, n:S.n, c:S.c, rt:S.rt, k:S.k, L0:S.L0, L1:sc.L, full};
    if(chain) chain.res.push(res);
    summary(res, chain);
  }
  later(300, next);
}
function summary(res, chain){
  const A = AREA[res.id]; root.innerHTML = '';
  const nextId = chain && res.full && chain.i+1<chain.list.length ? chain.list[chain.i+1] : null;
  const box = h('div', {class:'wrap tr-sess', style:{'--c':A.c}});
  const arrow = res.L1>res.L0 ? '↑' : res.L1<res.L0 ? '↓' : '→';
  box.innerHTML = `<div class="tr-intro" style="--c:${A.c}">
    <h2>${A.n}: ${res.full?'atlikta!':'nutraukta'}</h2>
    ${res.full?'':'<p>Lygis išsaugotas, bet šiandien ši sritis dar nepažymėta kaip atlikta.</p>'}
    <div class="tr-sum"><div><b>${res.n}</b><span>${plural(res.n,'užduotis','užduotys','užduočių').replace(/^\d+ /,'')}</span></div><div><b>${pct(res.c,res.n)}</b><span>teisingai</span></div>
    <div><b>${secs(res.rt,res.k)}</b><span>vid. atsakymo laikas (teisingų)</span></div><div><b>${fmt1(res.L0)} ${arrow} ${fmt1(res.L1)}</b><span>sunkumo lygis</span></div></div>
    ${chain && (!nextId) ? `<h3>Visos sritys</h3><div class="tw"><table><tr><th>Sritis</th><th>Teisingai</th><th>Lygis</th></tr>${chain.res.map(r=>`<tr><td>${AREA[r.id].n}</td><td>${pct(r.c,r.n)}</td><td>${fmt1(r.L0)} → ${fmt1(r.L1)}</td></tr>`).join('')}</table></div>`:''}
    <p class="note">Lygis rodo tik šių užduočių sunkumą (1–20), ne IQ.</p>
    <div class="row"></div></div>`;
  const row = box.querySelector('.row');
  if(nextId){ const b = h('button', {type:'button', class:'btn', onclick:()=>intro(nextId, {...chain, i:chain.i+1})}, 'Toliau: '+AREA[nextId].n); row.append(b); }
  row.append(h('button', {type:'button', class:nextId?'btn alt':'btn', onclick:showHome}, 'Į treniruotės pradžią'));
  if(!chain) row.append(h('button', {type:'button', class:'btn alt', onclick:()=>intro(res.id, null)}, 'Dar kartą'));
  root.append(box); window.scrollTo(0,0);
  const first = row.querySelector('button'); if(first) first.focus({preventScroll:true});
  keyFn = e => { if(e.key==='Enter' && document.activeElement===document.body){ e.preventDefault(); first.click(); } };
}
const TIPS = {mem:'Užduotis parodoma trumpam – žiūrėk atidžiai.', spa:'Neskubėk: čia laikas neribojamas, svarbu tikslumas.', calc:'Skaičiuok mintyse. Kompiuteryje gali rašyti klaviatūra ir spausti Enter.',
  log:'Laikas neribojamas. Rinkis tik tai, kas tikrai išplaukia iš sąlygos.', att:'Atsakyti reikia greitai – kiekvienai užduočiai skirtas ribotas laikas.'};
function intro(id, chain){
  const A = AREA[id], L0 = startLevel(D.a[id], dayStr()); root.innerHTML = ''; keyFn = null; seq++;
  const box = h('div', {class:'wrap tr-sess'});
  box.innerHTML = `<div class="tr-intro" style="--c:${A.c}"><div class="tr-ch">${areaIcon(A)}<div><h2>${A.n}</h2>${chain?`<span class="tr-st">Sritis ${chain.i+1} iš ${chain.list.length}</span>`:''}</div></div>
    <p style="margin:0">${A.d}</p><ul>${typesOf(id).map(t=>`<li><b>${TYPES[t].n}</b> – ${TYPES[t].i}</li>`).join('')}</ul>
    <p style="margin:0">${TIPS[id]} Treniruotė trunka apie 2,5 min. Pradėsi nuo <b>${fmt1(L0)}</b> lygio (iš 20).</p><div class="row"></div></div>`;
  const row = box.querySelector('.row');
  const go = h('button', {type:'button', class:'btn', onclick:()=>runArea(id, chain)}, 'Pradėti');
  row.append(go, h('button', {type:'button', class:'btn alt', onclick:showHome}, 'Atgal'));
  root.append(box); window.scrollTo(0,0); go.focus({preventScroll:true});
}

/* ================= pradžia ir pažangos grafikai ================= */
function chartSVG(w, days, hh){
  const H = w<520 ? 150 : 176, pl = 26, pr = 34, pt = 10, pb = 22, iw = w-pl-pr, ih = H-pt-pb, N = days.length;
  const X = i => pl+iw*i/(N-1), Y = L => pt+ih*(1-(L-1)/19);
  let s = `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" role="img" aria-label="Lygio kitimas per ${N} dienų">`;
  for(const L of [1,5,10,15,20]) s += `<path d="M${pl} ${Y(L)}H${pl+iw}" stroke="var(--line)" stroke-width="1" ${L===1?'':'stroke-dasharray="2 3"'}/><text x="${pl-6}" y="${Y(L)+4}" text-anchor="end">${L}</text>`;
  const lab = d => d.slice(5).replace('-','.');
  s += `<text x="${pl}" y="${H-5}" text-anchor="start">${lab(days[0])}</text><text x="${X(Math.floor(N/2))}" y="${H-5}" text-anchor="middle">${lab(days[Math.floor(N/2)])}</text><text x="${pl+iw}" y="${H-5}" text-anchor="end">šiandien</text>`;
  const pts = days.map((d,i)=>hh[d]?[X(i),Y(hh[d].l),hh[d].l]:null).filter(Boolean);
  if(pts.length>1) s += `<path d="${pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')}" fill="none" stroke="var(--tr-line)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  for(const p of pts) s += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="var(--tr-line)" stroke="var(--card)" stroke-width="2"/>`;
  if(pts.length){ const p = pts[pts.length-1]; s += `<text class="tr-lab" x="${Math.min(w-2,p[0]+8)}" y="${p[1]+4}" text-anchor="${p[0]+8+24>w?'end':'start'}">${fmt1(p[2])}</text>`; }
  s += `<path class="tr-xh" d="" stroke="var(--muted)" stroke-width="1" visibility="hidden"/></svg>`;
  return {s, X, pl, iw, N};
}
function drawCharts(wrapEl){
  const days = lastDays(30);
  wrapEl.querySelectorAll('.tr-ch2').forEach(box=>{
    const id = box.dataset.a, hh = D.a[id].h, cw = box.querySelector('.tr-cw'), ro2 = box.querySelector('.tr-ro');
    const any = days.some(d=>hh[d]);
    if(!any){ cw.innerHTML = '<div class="tr-empty">Dar nėra duomenų – atlik pirmą treniruotę.</div>'; return; }
    const w = Math.max(240, Math.floor(cw.clientWidth||300)), c = chartSVG(w, days, hh);
    cw.innerHTML = c.s; const svg = cw.querySelector('svg'), xh = svg.querySelector('.tr-xh');
    const def = ro2.textContent;
    const show = ev => { const r = svg.getBoundingClientRect(), x = (ev.clientX-r.left)*w/r.width, i = clamp(Math.round((x-c.pl)/c.iw*(c.N-1)),0,c.N-1), d = days[i], v = hh[d];
      xh.setAttribute('d', `M${c.X(i)} 8V${svg.viewBox.baseVal.height-20}`); xh.setAttribute('visibility','visible');
      ro2.textContent = d.slice(5).replace('-','.')+': '+(v ? `lygis ${fmt1(v.l)} · ${v.c}/${v.n} teisingai · ${secs(v.rt,v.k)}` : 'netreniruota'); };
    svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointerleave', ()=>{ xh.setAttribute('visibility','hidden'); ro2.textContent = def; });
  });
}
function showHome(){
  seq++; keyFn = null; document.title = 'Smegenų treniruotė · Proto treniruoklis';
  const td = dayStr(), days = lastDays(30), doneN = AREAS.filter(a=>isDone(a.id,td)).length;
  const sumA = id => { let n=0,c=0,rt=0,k=0; for(const d of days){ const v=D.a[id].h[d]; if(v){ n+=v.n; c+=v.c; rt+=v.rt; k+=v.k; } } return {n,c,rt,k}; };
  const tdays = days.filter(d=>AREAS.some(a=>D.a[a.id].h[d])).reverse();
  root.innerHTML = `
  <section class="hero zonehero tr-hero"><div class="wrap" style="grid-template-columns:minmax(0,1fr)"><div>
   <h1>Smegenų treniruotė</h1>
   <p>Penkios sritys, kiekvienai – trumpa, maždaug 2,5 min treniruotė. Sunkumas prisitaiko: du teisingi atsakymai iš eilės – užduotys sunkėja, klaida – lengvėja.</p>
   <div class="stats"><div class="stat"><b>${doneN}/5</b><span>šiandien atlikta</span></div><div class="stat"><b>${streak()}</b><span>dienų serija</span></div><div class="stat"><b>${totalDays()}</b><span>treniruočių dienos iš viso</span></div></div>
   <button type="button" class="tr-allbtn" id="trall">Visos 5 sritys (~12 min)</button>
  </div></div></section>
  <div class="wrap">
   <h2 class="tr-h2">Sritys</h2>
   <div class="tr-cards">${AREAS.map(a=>{ const dn=isDone(a.id,td), L=D.a[a.id].L; return `<article class="tr-card" style="--c:${a.c}">
     <div class="tr-ch">${areaIcon(a)}<div><h3>${a.n}</h3><span class="tr-st ${dn?'ok':''}">${dn?'✓ Šiandien atlikta':'Šiandien neatlikta'}</span></div></div>
     <p>${a.d}</p>
     <div class="tr-lv"><span>Lygis <b>${fmt1(L)}</b> / 20</span><span class="tr-bar" aria-hidden="true"><i style="width:${L/20*100}%"></i></span></div>
     <button type="button" class="btn ${dn?'alt':''}" data-a="${a.id}">${dn?'Kartoti':'Pradėti'}</button></article>`; }).join('')}</div>
   <h2 class="tr-h2">Pažanga per 30 dienų</h2>
   <p class="tr-honest">Grafikas rodo, kaip sekasi šiose užduotyse. Tai nėra IQ matas ir nėra įrodyta, kad tokios treniruotės didina intelektą – bet jos padeda palaikyti įprotį ir pastebėti pažangą.</p>
   ${AREAS.some(a=>days.some(d=>D.a[a.id].h[d])) ? '' : '<div class="tr-ch2 tr-empty">Pažangos grafikai atsiras po pirmos treniruotės: kiekvienai sričiai – lygis, tikslumas ir vidutinis atsakymo laikas per 30 dienų.</div>'}
   <div class="tr-charts" ${AREAS.some(a=>days.some(d=>D.a[a.id].h[d]))?'':'hidden'}>${AREAS.map(a=>{ const s=sumA(a.id); return `<section class="tr-ch2" data-a="${a.id}"><h3>${a.n} <span>lygis ${fmt1(D.a[a.id].L)} / 20</span></h3>
     <div class="tr-ro">Tikslumas ${pct(s.c,s.n)} · vid. ${secs(s.rt,s.k)}${s.n?' · '+plural(s.n,'užduotis','užduotys','užduočių'):''}</div><div class="tr-cw"></div></section>`; }).join('')}</div>
   <details class="tr-tab"><summary>Rodyti lentelę</summary><div class="tw">${tdays.length?`<table><tr><th>Diena</th>${AREAS.map(a=>`<th title="${a.n}">${a.n.split(' ')[0]}</th>`).join('')}</tr>${tdays.map(d=>`<tr><td>${d}</td>${AREAS.map(a=>{ const v=D.a[a.id].h[d]; return `<td>${v?fmt1(v.l)+' <span class="note">('+pct(v.c,v.n)+')</span>':'–'}</td>`; }).join('')}</tr>`).join('')}</table>`:'<p class="note">Dar nėra duomenų.</p>'}</div></details>
   <p class="note">Lygis 1–20 – tai tik šių užduočių sunkumo lygis, ne IQ. Kitą dieną pradedi šiek tiek žemiau (apšilimui). Duomenys saugomi tik šioje naršyklėje.</p>
   <div class="tr-foot"><button type="button" class="btn alt" id="trreset">Ištrinti treniruotės duomenis</button></div>
  </div>`;
  root.querySelector('#trall').onclick = () => intro(AREAS[0].id, {list:AREAS.map(a=>a.id), i:0, res:[]});
  root.querySelectorAll('.tr-card .btn').forEach(b=>b.onclick=()=>intro(b.dataset.a, null));
  root.querySelector('#trreset').onclick = () => { if(W.confirm('Ištrinti visus treniruotės lygius ir istoriją? Kitų žaidimų rekordai liks.')){ D = {}; load(); save(); showHome(); } };
  const ch = root.querySelector('.tr-charts'); drawCharts(ch);
  if(ro) ro.disconnect(); let lastW = ch.clientWidth, raf = 0;
  if(W.ResizeObserver){ ro = new ResizeObserver(()=>{ if(!alive()) return teardown(); if(ch.clientWidth===lastW || !document.body.contains(ch)) return; lastW = ch.clientWidth; cancelAnimationFrame(raf); raf = requestAnimationFrame(()=>drawCharts(ch)); }); ro.observe(ch); }
}

function render(app){
  teardown(); css(); load();
  root = h('div', {class:'tr'}); app.innerHTML = ''; app.append(root);
  document.addEventListener('keydown', onKey); W.addEventListener('hashchange', onHash);
  showHome();
}
W.IQ_PAGES = W.IQ_PAGES || {};
W.IQ_PAGES['treniruote'] = {title:'Smegenų treniruotė', render};
})();
