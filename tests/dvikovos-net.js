const { chromium } = require('playwright');
const fake = require('./dvikovos-fakeroom.js');
let fails=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) fails++; };
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL='file://'+require('path').resolve(__dirname,'..','index.html')+'#dvikovos';
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const cA=await b.newContext({viewport:{width:360,height:740}, hasTouch:true, isMobile:true});
  const cB=await b.newContext({viewport:{width:1000,height:900}, colorScheme:'dark'});
  await cA.addInitScript(s=>{ localStorage.setItem('iq-duel-v1', s); }, JSON.stringify({mode:'net', lv:[2,2], N:5, names:['Mama'], types:['mint','stroop','skaiciuok','fig','seka']}));
  await cB.addInitScript(s=>{ localStorage.setItem('iq-duel-v1', s); }, JSON.stringify({mode:'net', lv:[0,0], N:5, names:['Tomas']}));
  await cA.addInitScript(fake); await cB.addInitScript(fake);
  const A=await cA.newPage(), B=await cB.newPage();
  for(const [p,n] of [[A,'A'],[B,'B']]) p.on('pageerror',e=>errs.push(n+': '+e));
  // tinklo valdymas: vėlinimas, numetimas, nutraukimas
  const NET={delay:60, drop:null, hold:null, cut:false, log:[]};
  const pages={A,B};
  for(const [from,to] of [['A','B'],['B','A']]){
    await pages[from].exposeFunction('__relay', async json=>{
      const m=JSON.parse(json);
      if(NET.cut){ NET.log.push('cut '+from); return; }
      if(NET.drop && NET.drop(from,m)){ NET.log.push(`DROP ${from} ${JSON.stringify(m.presence&&m.presence.ans)}`); NET.drop=null; return; }
      let d=NET.delay; if(NET.hold && NET.hold.from===from && NET.hold.until>Date.now()) d=Math.max(d, NET.hold.until-Date.now());
      setTimeout(()=>pages[to].evaluate(j=>window.__frIn&&window.__frIn(j), json).catch(()=>{}), d);
    });
  }
  await A.goto(URL); await B.goto(URL); await sleep(400);
  // šeimininkas sukuria kambarį
  await A.click('button:has-text("Sukurti kambarį")');
  await A.waitForSelector('.dv-codeview', {timeout:10000});
  const code=(await A.locator('.dv-codeview').textContent()).trim();
  ok(/^[A-Z0-9]{5}$/.test(code), 'kambario kodas '+code);
  ok(/Laukiama antro žaidėjo/.test(await A.locator('.dv-rs').textContent()), 'šeimininkas laukia antro žaidėjo');
  // svečias įveda kodą mažosiomis
  await B.fill('.dv-code', code.toLowerCase()); await B.click('.dv-join .btn');
  await A.waitForFunction(()=>/Prisijungė: Tomas/.test(document.querySelector('.dv-rs')?.textContent||''), null, {timeout:10000});
  ok(true, 'šeimininkas mato: '+(await A.locator('.dv-rs').textContent()));
  await B.waitForFunction(()=>/Kambario kūrėjas: Mama/.test(document.querySelector('.dv-rs')?.textContent||''), null, {timeout:10000});
  const hc=await A.evaluate(()=>IQ_DUEL.HC);
  ok(hc.plv===0 && hc.d[0]===3000 && hc.d[1]===0 && hc.tg[0]===5, 'išlyginimas pagal abu įrenginius (Suaugęs vs Vaikas 6–8): '+JSON.stringify(hc));
  await B.waitForFunction(()=>/tau 0,0 s, Mama 3,0 s/.test(document.body.textContent), null, {timeout:5000});
  ok(true, 'svečias mato kūrėjo nustatymus (delsa ir sunkumas)');
  await A.screenshot({path:require('os').tmpdir()+'/dv_net_lobby_host_360.png', fullPage:true}); await B.screenshot({path:require('os').tmpdir()+'/dv_net_lobby_guest_1000d.png'});
  await A.click('.dv-start');
  const st=async p=>p.evaluate(()=>{ const M=IQ_DUEL.M; return M&&{ph:M.ph, r:M.r, sc:M.sc.slice(), P:M.P&&JSON.stringify([M.P.t,M.P.q,M.P.opts,M.P.ans]), ans:M.P&&M.P.ans, res:M.res, lost:IQ_DUEL.net&&IQ_DUEL.net.lost}; });
  const waitAns=async(p,r)=>p.waitForFunction(r=>IQ_DUEL.M&&IQ_DUEL.M.ph==='ans'&&IQ_DUEL.M.r===r, r, {timeout:20000});
  const dbg=async()=>{ console.log('ERRS',errs); for(const [n,p] of [['A',A],['B',B]]) console.log('DEBUG',n, JSON.stringify(await p.evaluate(()=>({ph:IQ_DUEL.M.ph,r:IQ_DUEL.M.r,ans:IQ_DUEL.M.ans,lock:IQ_DUEL.M.lock,seed:IQ_DUEL.M.cfg.seed,pres:IQ_DUEL.net.pres,other:IQ_DUEL.net.other&&IQ_DUEL.net.other.presence})))); };
  const waitRes=async(p,r)=>p.waitForFunction(r=>IQ_DUEL.M&&(IQ_DUEL.M.ph==='res'||IQ_DUEL.M.ph==='over')&&IQ_DUEL.M.r===r, r, {timeout:25000}).catch(async e=>{ await dbg(); throw e; });
  const tapAt=async(p,ms,c)=>{ const r=await p.evaluate(()=>IQ_DUEL.M.r);
    await p.waitForFunction(([ms,r])=>IQ_DUEL.M.r!==r||IQ_DUEL.M.ph!=='ans'||IQ_DUEL.M.elapsed()>=ms, [ms,r], {timeout:20000});
    if(await p.evaluate(r=>IQ_DUEL.M.r===r&&IQ_DUEL.M.ph==='ans', r)) await p.keyboard.press('1234'[c]); };
  const results=[];
  async function round(r, plan){
    await Promise.all([waitAns(A,r), waitAns(B,r)]);
    const [a,bb]=[await st(A), await st(B)];
    ok(a.P===bb.P, `R${r}: abu įrenginiai gavo tą patį uždavinį (${JSON.parse(a.P)[0]})`);
    await plan(a.ans);
    await Promise.all([waitRes(A,r), waitRes(B,r)]);
    const [x,y]=[await st(A), await st(B)];
    results.push(x.res.w);
    return {host:x, guest:y};
  }
  // R1: svečias atsako teisingai per ~0,7 s, šeimininkas (delsa 3 s) – per 3,3 s -> laimi svečias
  let R=await round(1, async ans=>{ await Promise.all([tapAt(B,700,ans), tapAt(A,3300,ans)]); });
  ok(R.host.res.w===1 && R.guest.res.w===1, `R1 laimėjo svečias; rezultatas šeimininkui ${R.host.sc.join(':')}, svečiui ${R.guest.sc.join(':')}`);
  ok(JSON.stringify(R.host.sc)===JSON.stringify(R.guest.sc), 'R1 rezultatai sutampa abiejuose įrenginiuose');
  // R2: svečio atsakymo presence atnaujinimas PAMETAMAS – kitas širdies plakimas jį atkuria
  NET.drop=(from,m)=>from==='B' && m.presence && m.presence.ans && m.presence.ans.r===2;
  R=await round(2, async ans=>{ await tapAt(B,600,ans); });
  ok(NET.log.some(l=>l.startsWith('DROP B')), 'R2: svečio atsakymo atnaujinimas buvo numestas');
  ok(R.host.res.w===1 && R.host.res.ms[1]<1500, `R2: šeimininkas vis tiek gavo svečio atsakymą (ms=${R.host.res.ms[1]}) – laimėjo svečias`);
  // R3: svečio žinutės vėluoja 1,2 s; svečias atsakė per 3,1 s (savo laikrodžiu), šeimininkas per 3,4 s, bet šeimininko atsakymas „atkeliauja“ pirmas
  R=await round(3, async ans=>{
    await Promise.all([ (async()=>{ await B.waitForFunction(()=>IQ_DUEL.M.elapsed()>=3000); NET.hold={from:'B', until:Date.now()+1300}; await tapAt(B,3100,ans); })(), tapAt(A,3400,ans) ]);
  });
  ok(R.host.res.w===1, `R3: vėluojanti, bet greitesnė svečio žinutė laimi (svečias ${R.host.res.ms[1]} ms < šeimininkas ${R.host.res.ms[0]} ms)`);
  // R4: svečias suklysta (užrakinamas), šeimininkas atsako po delsos -> taškas šeimininkui
  R=await round(4, async ans=>{ await tapAt(B,500,(ans+1)%4); await sleep(200);
    const lockedB=await B.evaluate(()=>IQ_DUEL.M.lock[1]); ok(lockedB, 'R4: svečias po klaidos užrakintas');
    await B.keyboard.press('1234'[ans]); await sleep(100); ok((await B.evaluate(()=>IQ_DUEL.M.ans[1].ok))===false, 'R4: užrakintas svečias nebegali atsakyti dar kartą');
    await A.waitForFunction(()=>IQ_DUEL.M.lock[1]===true, null, {timeout:5000});
    ok(/suklydo/.test(await A.locator('.dv-st').textContent()), 'R4: šeimininkas mato „… suklydo“');
    await tapAt(A,3100,ans); });
  ok(R.host.res.w===0 && R.guest.res.w===0, `R4: taškas šeimininkui; ${R.host.sc.join(':')}`);
  // Ryšio nutrūkimas po R4: svečias „dingsta“, šeimininkas rodo „Ryšys nutrūko“ ir nepradeda naujo raundo
  NET.cut=true; await A.evaluate(()=>window.__frIn(JSON.stringify({kind:'leave', room:IQ_DUEL.net.nr.name, peer:IQ_DUEL.net.other.peer})));
  await A.waitForFunction(()=>IQ_DUEL.net.lost===true, null, {timeout:9000});
  await sleep(200);
  ok(await A.locator('.dv-lost').isVisible(), 'šeimininko ekrane: '+(await A.locator('.dv-lost').textContent()));
  await sleep(3500);
  const rDuring=await A.evaluate(()=>({r:IQ_DUEL.M.r, ph:IQ_DUEL.M.ph}));
  ok(rDuring.r===4 && rDuring.ph==='res', 'kol ryšio nėra, naujas raundas nepradedamas');
  await B.waitForFunction(()=>IQ_DUEL.net.lost===true, null, {timeout:12000});
  ok(await B.locator('.dv-lost').isVisible(), 'svečias taip pat mato „Ryšys nutrūko“ (širdies plakimas nutrūko)');
  await B.screenshot({path:require('os').tmpdir()+'/dv_net_lost_guest_1000d.png'});
  NET.cut=false; await B.evaluate(()=>window.__frRejoin()); await A.evaluate(()=>window.__frRejoin());
  await A.waitForFunction(()=>IQ_DUEL.net.lost===false, null, {timeout:9000});
  ok(true, 'ryšys atsikūrė – žaidimas tęsiasi');
  // likę raundai, kol kas nors laimi (šeimininkui reikia 3, svečiui 3)
  let r=5;
  while(true){
    const s=await st(A); if(s.ph==='over') break;
    if(r>14){ ok(false,'per daug raundų'); break; }
    R=await round(r, async ans=>{ await Promise.all([tapAt(B,900+Math.random()*1500,ans), tapAt(A,3100+Math.random()*800,ans)]); });
    r++;
    if(R.host.res && (R.host.sc[0]>=5||R.host.sc[1]>=5)) break;
  }
  await A.waitForFunction(()=>IQ_DUEL.M.ph==='over', null, {timeout:8000}); await B.waitForFunction(()=>IQ_DUEL.M.ph==='over', null, {timeout:8000});
  const [fa,fb]=[await st(A), await st(B)];
  ok(JSON.stringify(fa.sc)===JSON.stringify(fb.sc) && Math.max(...fa.sc)===5, `dvikova baigta abiejuose įrenginiuose: ${fa.sc.join(':')}`);
  const hist=await A.evaluate(()=>IQ_DUEL.M.hist.map(h=>h.w)), histB=await B.evaluate(()=>IQ_DUEL.M.hist.map(h=>h.w));
  ok(JSON.stringify(hist)===JSON.stringify(histB), 'raundų laimėtojai sutampa: '+hist.join(','));
  await A.screenshot({path:require('os').tmpdir()+'/dv_net_over_host_360.png'}); await B.screenshot({path:require('os').tmpdir()+'/dv_net_over_guest_1000d.png'});
  // revanšas: svečias seka šeimininką
  await A.click('.dv-mid .btn:has-text("Revanšas")');
  await B.waitForFunction(()=>IQ_DUEL.M && IQ_DUEL.M.r===1 && IQ_DUEL.M.sc.join()==='0,0', null, {timeout:10000}).catch(async e=>{ await dbg(); throw e; });
  const sa=await A.evaluate(()=>IQ_DUEL.M.cfg.seed), sb=await B.evaluate(()=>IQ_DUEL.M.cfg.seed);
  ok(sa===sb, 'revanšas: svečias perėjo į naują dvikovą su ta pačia sėkla');
  // svečias išeina
  await B.click('.dv-end'); await B.click('.dv-end');
  await A.waitForFunction(()=>IQ_DUEL.net.lost===true, null, {timeout:9000});
  ok(true, 'svečiui išėjus šeimininkas mato „Ryšys nutrūko“');
  ok(!errs.length, 'JS klaidų nėra '+errs.join(' | '));
  await b.close(); console.log(fails?`NEPAVYKO: ${fails}`:'VISI TESTAI PRAĖJO'); process.exit(fails?1:0);
})();
