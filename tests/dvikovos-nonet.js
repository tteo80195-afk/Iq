const { chromium } = require('playwright');
let fails=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) fails++; };
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const cases=[
    ['be window.claude (paprasta svetainė / vieša nuoroda)', null, /ne per Claude/],
    ['claude.use("room") -> null', ()=>{ window.claude={use:async()=>null}; }, /nepasiekiama.*prisijungusiems prie Claude/],
    ['join atmetamas not_permitted', ()=>{ window.claude={use:async()=>({join:()=>Promise.reject({code:'not_permitted'})})}; }, /kambariai neleidžiami/],
    ['use() niekada neatsako (20 s)', ()=>{ window.claude={use:()=>new Promise(()=>{})}; }, /Per 20 s nepavyko/],
  ];
  for(const [name, init, re] of cases){
    const ctx=await b.newContext({viewport:{width:360,height:740}});
    await ctx.addInitScript(()=>localStorage.setItem('iq-duel-v1', JSON.stringify({mode:'net'})));
    if(init) await ctx.addInitScript(init);
    const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(String(e)));
    await p.goto('file://'+require('path').resolve(__dirname,'..','index.html')+'#dvikovos'); await p.waitForTimeout(200);
    await p.click('button:has-text("Sukurti kambarį")');
    await p.waitForSelector('.dv-msg.err', {timeout:25000});
    const t=await p.locator('.dv-msg.err').textContent();
    ok(re.test(t), name+': „'+t.slice(0,90)+'…“');
    ok(await p.locator('button:has-text("Žaisti viename telefone")').count()===1, '  siūloma žaisti viename telefone / prieš kompiuterį');
    ok(await p.locator('.dv-codeview').count()===0, '  neapsimetama, kad kambarys sukurtas');
    if(name.startsWith('be')){ await p.screenshot({path:require('os').tmpdir()+'/dv_net_unavailable_360.png', fullPage:true});
      await p.click('button:has-text("Žaisti viename telefone")'); ok(await p.locator('.dv-mode.on').textContent().then(x=>/Viename/.test(x)), '  perjungta į „Viename telefone“'); }
    await ctx.close();
  }
  // klaidingas kodas
  const ctx=await b.newContext(); await ctx.addInitScript(()=>localStorage.setItem('iq-duel-v1', JSON.stringify({mode:'net'})));
  const p=await ctx.newPage(); await p.goto('file://'+require('path').resolve(__dirname,'..','index.html')+'#dvikovos'); await p.fill('.dv-code','ab'); await p.click('.dv-join .btn');
  ok(/4–6 simbolių/.test(await p.locator('.dv-msg').textContent()), 'per trumpas kodas – aiškus pranešimas');
  ok(!errs.length, 'JS klaidų nėra '+errs);
  await b.close(); console.log(fails?`NEPAVYKO: ${fails}`:'VISI TESTAI PRAĖJO'); process.exit(fails?1:0);
})();
