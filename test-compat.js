// Suderinamumo testas: senas išsaugotas 'iq-v1' turi likti nepakitęs ir rodomas teisingai.
const { chromium } = require('playwright'); const path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:900}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
  const url='file://'+path.resolve(__dirname,'index.html');
  const old={best:{},plays:{kakuro:7,sachmatai:3},wins:{kakuro:12},days:{'2026-12-01':['kakuro']},xp:420,lvl:{kakuro:1},
    mask:{kakuro:[1023,511,0,0,0,0],sachmatai:[3,0,0,0,0,0]},bl:{kakuro:[61000,90000]},log:[{t:1765000000000,g:'kakuro',l:1,k:3,w:1}]};
  await p.goto(url); await p.evaluate(o=>{localStorage.clear(); localStorage.setItem('iq-v1',JSON.stringify(o));},old); await p.reload(); await p.waitForTimeout(400);
  let fail=[];
  const stat=await p.textContent('.stats'); if(!/420 XP/.test(stat)) fail.push('XP nerodomas: '+stat);
  for(const h of ['galvosukiai','pvp','kortu','kortos','progresas','vaikams','kakuro','sachmatai']){ await p.evaluate(x=>location.hash=x,h); await p.waitForTimeout(350); }
  await p.evaluate(()=>location.hash='kakuro'); await p.waitForTimeout(400);
  const opt=await p.$eval('#glv',e=>e.options[1].text); if(!/10\/10|9\/10/.test(opt)) fail.push('kakuro lygio progresas: '+opt);
  const clash=await p.evaluate(()=>{ const r=['progresas','vaikams','galvosukiai','pvp','kortu',...Object.keys(window.IQ_PAGES||{})]; return IQ.games.map(g=>g.id).filter(id=>r.includes(id)); });
  if(clash.length) fail.push('maršrutų susidūrimai: '+clash);
  await p.evaluate(()=>location.hash='kortos'); await p.waitForTimeout(300);
  if(!(await p.$('#groot'))) fail.push('žaidimas „kortos“ neatsidaro');
  const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('iq-v1')));
  for(const k of ['xp','wins','mask','bl','days']) if(JSON.stringify(st[k])!==JSON.stringify(old[k])) fail.push('pakito '+k);
  await p.evaluate(()=>location.hash='progresas'); await p.waitForTimeout(300);
  const rev=await p.textContent('main'); if(!/Kakuro/.test(rev)) fail.push('apžvalgoje nėra kakuro');
  console.log(fail.length||errs.length ? 'KLAIDA '+JSON.stringify({fail,errs}) : 'ok     suderinamumas: seni rekordai išlieka ir rodomi');
  await b.close(); })();
