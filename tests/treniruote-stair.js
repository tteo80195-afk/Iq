global.window = {}; require(require('path').resolve(__dirname,'..','treniruote.js')); const T = window.IQ_TRAIN;
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
// 30 dienų po vieną sesiją (15 užduočių), kasdien pradžia per startLevel (−0,5 apšilimui)
function sim(pfn, L0, days=30, items=15){
  let st = {L:L0, last:null}, d = new Date(2026,0,1); const trace=[];
  for (let k=0;k<days;k++){ const td=T.dayStr(d); const s=T.stairNew(st.last?T.startLevel(st,td):L0); let c=0;
    for (let i=0;i<items;i++){ const r=Math.random()<pfn(s.L); c+=r; T.stairStep(s,r); }
    st={L:s.L,last:td}; trace.push(s.L); d.setDate(d.getDate()+1); }
  return trace;
}
const runs = (name, pfn, L0, n=1000) => { const fin=[], mid=[]; for(let i=0;i<n;i++){ const t=sim(pfn,L0); fin.push(t[29]); mid.push(t[9]); }
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length, sd=a=>Math.sqrt(mean(a.map(x=>(x-mean(a))**2)));
  const r={L0, d10:mean(mid), d30:mean(fin), sd:sd(fin), min:Math.min(...fin), max:Math.max(...fin)};
  console.log(`  ${name.padEnd(44)} start ${L0} → po 10 d. ${r.d10.toFixed(1)}, po 30 d. ${r.d30.toFixed(1)} ± ${r.sd.toFixed(1)} [${r.min}..${r.max}]`); return r; };
const psy = (th, g=.25, s=1.5) => L => g + (1-g)/(1+Math.exp((L-th)/s));
console.log('Simuliacijos (1000 žaidėjų kiekvienam tipui, 30 dienų × 15 užduočių):');
const perfect = runs('tobulas (100 % teisingai)', ()=>1, 1);
ok(perfect.d30===20 && perfect.d10===20, 'tobulas žaidėjas kyla iki 20');
const poor = runs('silpnas (20 % teisingai)', ()=>.2, 10);
ok(poor.d30<1.6, 'silpnas žaidėjas leidžiasi iki ~1');
const coin = runs('spėliotojas (pastoviai 50 %)', ()=>.5, 10);
ok(coin.d30<5, 'pastovūs 50 % (spėliojimas tarp 2 variantų) → lygis mažėja (tikslas ~71 %)');
{ let sum=0; for(let i=0;i<4000;i++){ const s=T.stairNew(10); for(let k=0;k<40;k++) T.stairStep(s, Math.random()<.707); sum+=s.L; }
  console.log(`  pastoviai 70,7 % teisingai, 40 užduočių: vidutinis lygis ${(sum/4000).toFixed(2)} (pradžia 10)`); ok(Math.abs(sum/4000-10)<.4, 'pastoviai ~71 % → sesijoje lygis vidutiniškai nesikeičia'); }
const at = runs('vidutinis, gebėjimų riba θ=10, pradeda nuo 10', psy(10), 10);
ok(Math.abs(at.d30-10)<2 && at.sd<2.5, 'žaidėjas ties savo riba lieka arti 10');
const at2 = runs('stiprus θ=15, pradeda nuo 15', psy(15), 15);
ok(Math.abs(at2.d30-15)<2, 'θ=15 lieka arti 15');
const climb = runs('θ=12, pradeda nuo 1 (naujokas)', psy(12), 1);
ok(climb.d30>9 && climb.d30<13, 'naujokas pasiekia savo ribą');
const fall = runs('θ=5, pradeda nuo 15 (per aukštai)', psy(5), 15);
ok(fall.d30<7, 'per aukštai pradėjęs nusileidžia');
// tikslumas nusistovėjus
{ const pf=psy(10); let c=0,n=0; for(let i=0;i<300;i++){ const s=T.stairNew(10); for(let k=0;k<400;k++){ const r=Math.random()<pf(s.L); if(k>100){c+=r;n++;} T.stairStep(s,r); } }
  console.log(`  nusistovėjęs tikslumas: ${(100*c/n).toFixed(1)} % (teorinis 2-aukštyn/1-žemyn ~70,7 %)`); ok(Math.abs(c/n-.707)<.04, 'tikslumas ~71 %'); }
// laiptelių taisyklė žingsnis po žingsnio
{ const s=T.stairNew(5); T.stairStep(s,true); ok(s.L===5,'1 teisingas – lygis nesikeičia'); T.stairStep(s,true); ok(s.L===6,'2 teisingi iš eilės → +1');
  T.stairStep(s,false); ok(s.L===5,'klaida → −1'); T.stairStep(s,true); T.stairStep(s,true); ok(s.L===5.5,'po 2 apsisukimų žingsnis 0,5');
  const t=T.stairNew(1); T.stairStep(t,false); ok(t.L===1,'apatinė riba 1'); const u=T.stairNew(20); T.stairStep(u,true); T.stairStep(u,true); ok(u.L===20,'viršutinė riba 20'); }
// dienos pradžios lygis
ok(T.startLevel({L:8,last:'2026-12-21'},'2026-12-21')===8, 'ta pati diena – tas pats lygis');
ok(T.startLevel({L:8,last:'2026-12-20'},'2026-12-21')===7.5, 'kita diena – 0,5 žemiau');
ok(T.startLevel({L:8,last:'2026-12-10'},'2026-12-21')===7, 'po savaitės – 1 žemiau');
ok(T.startLevel({L:1.5,last:'2026-11-01'},'2026-12-21')===1, 'ne žemiau 1');
ok(T.startLevel(undefined,'2026-12-21')===1, 'naujas – 1');
console.log(bad ? 'KLAIDŲ: '+bad : 'VISI LAIPTELIŲ TESTAI PRAĖJO');
