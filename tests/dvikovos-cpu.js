// Prieš kompiuterį: visa dvikova iki 3 taškų; žmogų imituoja testas (atsako per 0,8–3 s, kartais klysta)
const { chromium } = require('playwright');
let fails=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) fails++; };
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const ctx=await b.newContext({viewport:{width:1000,height:900}, colorScheme:'dark'});
  await ctx.addInitScript(s=>{ if(!sessionStorage.getItem('x')){ localStorage.setItem('iq-duel-v1', s); sessionStorage.setItem('x',1); } }, JSON.stringify({mode:'cpu', lv:[2,2], cpu:2, N:3, names:['Rūta']}));
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+require('path').resolve(__dirname,'..','index.html')+'#dvikovos'); await p.waitForTimeout(300);
  ok(await p.locator('.dv-mode.on').textContent().then(t=>/kompiuter/i.test(t)), 'pasirinktas režimas „Prieš kompiuterį“');
  await p.click('.dv-start');
  let rounds=0, barSeen=false, seenTypes=new Set(), t0=Date.now();
  while(Date.now()-t0<150000){
    const ph=await p.evaluate(()=>IQ_DUEL.M&&IQ_DUEL.M.ph);
    if(ph==='over') break;
    if(ph==='ans'){
      const P=await p.evaluate(()=>({ans:IQ_DUEL.M.P.ans, t:IQ_DUEL.M.P.t, r:IQ_DUEL.M.r}));
      seenTypes.add(P.t); rounds++;
      // 1-ame raunde „žmogus“ laukia, kol raundas baigsis be jo – taip kompiuteris tikrai atsako (kitaip greitas 3:0 nepatikrintų kompiuterio).
      const wait=rounds===1 ? 60000 : 1500+Math.random()*4000, right=Math.random()<.75;
      const tEnd=Date.now()+wait;
      while(Date.now()<tEnd){ await p.waitForTimeout(150);
        const w=await p.evaluate(()=>parseFloat(document.querySelector('.dv-obar i').style.width)||0); if(w>0 && w<100) barSeen=true;
        if(await p.evaluate(()=>IQ_DUEL.M.ph)!=='ans') break; }
      if(await p.evaluate(()=>IQ_DUEL.M.ph)==='ans') await p.keyboard.press('1234'[right?P.ans:(P.ans+1)%4]);
      await p.waitForFunction(r=>IQ_DUEL.M.ph!=='ans'||IQ_DUEL.M.r!==r, P.r, {timeout:40000});
    } else await p.waitForTimeout(100);
  }
  const M=await p.evaluate(()=>{ const M=IQ_DUEL.M; return {ph:M.ph, sc:M.sc, tg:M.cfg.tg, hist:M.hist.map(h=>({w:h.w,t:h.t,a:h.ans}))}; });
  ok(M.ph==='over', `dvikova baigėsi per ${((Date.now()-t0)/1000).toFixed(0)} s, ${M.hist.length} raundų, rezultatas ${M.sc.join(':')}`);
  ok(M.sc[0]===3 || M.sc[1]===3, 'kažkas surinko 3 taškus');
  const wins=[0,1].map(i=>M.hist.filter(h=>h.w===i).length);
  ok(wins[0]===M.sc[0] && wins[1]===M.sc[1], 'taškai sutampa su raundų istorija');
  ok(M.hist.every(h=>h.w<0 || (h.a[h.w] && h.a[h.w].ok)), 'kiekvieną raundą laimėjo teisingai atsakęs');
  ok(M.hist.every(h=>{ const o=1-h.w; return h.w<0 || !h.a[o] || !h.a[o].ok || h.a[o].ms>=h.a[h.w].ms; }), 'laimėtojas – greitesnis iš teisingų');
  ok(barSeen, 'kompiuterio „galvojimo“ juosta pildėsi');
  const cpuAns=M.hist.filter(h=>h.a[1]).length; ok(cpuAns>0, `kompiuteris atsakinėjo (${cpuAns} k.)`);
  console.log('   raundų tipai:', [...seenTypes].join(', '));
  await p.waitForTimeout(200);
  await p.screenshot({path:require('os').tmpdir()+'/dv_cpu_over_1000d.png'});
  const fin=await p.locator('.dv-fin').textContent(); ok(/Laimėjai|Laimėjo/.test(fin) && /Teisingai:/.test(fin), 'baigties ekranas: '+fin.replace(/\s+/g,' '));
  // Revanšas -> nauja sėkla, nuo 0:0
  const seed0=await p.evaluate(()=>IQ_DUEL.M.cfg.seed);
  await p.click('.dv-mid .btn:has-text("Revanšas")'); await p.waitForTimeout(300);
  const s2=await p.evaluate(()=>({seed:IQ_DUEL.M.cfg.seed, sc:IQ_DUEL.M.sc, r:IQ_DUEL.M.r}));
  ok(s2.seed!==seed0 && s2.sc.join()==='0,0' && s2.r===1, 'revanšas prasideda iš naujo');
  // Baigti (du paspaudimai) -> nustatymai; išėjus iš puslapio laikmačiai sustoja
  await p.click('.dv-end'); await p.click('.dv-end'); await p.waitForTimeout(200);
  ok(await p.locator('.dv-full').count()===0 && await p.locator('.dv-start').count()===1, '„Baigti“ grąžina į nustatymus');
  await p.click('.dv-start'); await p.waitForTimeout(500);
  await p.evaluate(()=>location.hash='#'); await p.waitForTimeout(400);
  ok(await p.locator('.dv-full').count()===0 && (await p.evaluate(()=>IQ_DUEL.M))==null, 'išėjus į pradžią dvikova sustabdyta');
  const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('iq-duel-v1')));
  ok(st && st.names[0]==='Rūta' && st.mode==='cpu', 'nustatymai išsaugoti „iq-duel-v1“');
  ok(!errs.length, 'JS klaidų nėra '+errs.join(' | '));
  await b.close(); console.log(fails?`NEPAVYKO: ${fails}`:'VISI TESTAI PRAĖJO'); process.exit(fails?1:0);
})();
