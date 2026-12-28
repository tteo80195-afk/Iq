// Viename telefone: vienalaikiai dviejų pirštų paspaudimai (CDP Input.dispatchTouchEvent) ir išlyginimo delsa
const { chromium } = require('playwright');
const URL='file://'+require('path').resolve(__dirname,'..','index.html')+'#dvikovos';
let fails=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) fails++; };
async function waitPh(p, ph, r){ await p.waitForFunction(([ph,r])=>{ const M=IQ_DUEL.M; return M && M.ph===ph && (r==null||M.r===r); }, [ph,r], {timeout:20000}); }
async function center(p, sel){ const b=await p.locator(sel).boundingBox(); return {x:b.x+b.width/2, y:b.y+b.height/2}; }
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:360,height:740}, hasTouch:true, isMobile:true});
  await ctx.addInitScript(s=>localStorage.setItem('iq-duel-v1', s), JSON.stringify({mode:'split', lv:[2,2], types:['mint'], N:5, names:['Ona','Jonas']}));
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(300);
  await p.click('.dv-start');
  const cdp=await ctx.newCDPSession(p);
  // 1) Abu liečia vienu metu: apatinis (žaidėjas 1) – neteisingą, viršutinis (žaidėjas 2) – teisingą
  await waitPh(p,'ans',1);
  let P=await p.evaluate(()=>IQ_DUEL.M.P);
  const wrong=(P.ans+1)%4;
  const bot=await center(p, `.dv-half[data-p="0"] .dv-o >> nth=${wrong}`), top=await center(p, `.dv-half[data-p="1"] .dv-o >> nth=${P.ans}`);
  ok(top.y<370 && bot.y>370, `viršutinė pusė viršuje (y=${top.y|0}), apatinė apačioje (y=${bot.y|0})`);
  const rot=await p.evaluate(()=>getComputedStyle(document.querySelector('.dv-half[data-p="1"]')).transform);
  ok(/matrix\(-1/.test(rot), 'viršutinė pusė pasukta 180° ('+rot+')');
  const sz=await p.locator('.dv-half[data-p="0"] .dv-o').first().boundingBox();
  ok(sz.height>=56 && sz.width>=56, `mygtukas ${sz.width|0}×${sz.height|0} px (≥56)`);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart', touchPoints:[{x:bot.x,y:bot.y,id:1},{x:top.x,y:top.y,id:2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd', touchPoints:[]});
  await p.waitForTimeout(100);
  let s=await p.evaluate(()=>{ const M=IQ_DUEL.M; return {ans:M.ans, lock:M.lock, ph:M.ph, sc:M.sc, w:M.res&&M.res.w}; });
  ok(s.ans[0] && s.ans[0].ok===false && s.lock[0], 'apatinio neteisingas paspaudimas užfiksuotas ir užrakintas');
  ok(s.ans[1] && s.ans[1].ok===true, 'viršutinio teisingas paspaudimas užfiksuotas TUO PAČIU lietimo įvykiu');
  ok(s.ph==='res' && s.w===1 && s.sc[1]===1, 'raundą laimėjo viršutinis, taškai '+s.sc.join(':'));
  const st=await p.locator('.dv-half[data-p="1"] .dv-st').textContent(); ok(/Taškas tau/.test(st), 'viršutinio būsena: '+st);
  const st0=await p.locator('.dv-half[data-p="0"] .dv-st').textContent(); ok(/Taškas – Jonas/.test(st0) && /Teisingai: \d+/.test(st0), 'apatinio būsena: '+st0);
  await p.screenshot({path:require('os').tmpdir()+'/dv_split_res_360.png'});
  // 2) Pirmas pirštas laikomas, antras pridedamas vėliau (antras touchStart su abiem taškais)
  await waitPh(p,'ans',2);
  P=await p.evaluate(()=>IQ_DUEL.M.P);
  const b2=await center(p, `.dv-half[data-p="0"] .dv-o >> nth=${(P.ans+2)%4}`), t2=await center(p, `.dv-half[data-p="1"] .dv-o >> nth=${(P.ans+1)%4}`);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart', touchPoints:[{x:t2.x,y:t2.y,id:5}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart', touchPoints:[{x:t2.x,y:t2.y,id:5},{x:b2.x,y:b2.y,id:6}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd', touchPoints:[]});
  await p.waitForTimeout(150);
  s=await p.evaluate(()=>{ const M=IQ_DUEL.M; return {ans:M.ans, ph:M.ph, w:M.res&&M.res.w}; });
  ok(s.ans[0]&&s.ans[1]&&!s.ans[0].ok&&!s.ans[1].ok, 'abu (laikomas + naujas pirštas) suklydo – abu užfiksuoti');
  ok(s.ph==='res' && s.w===-1, 'abiem suklydus raundas baigiasi be taško');
  ok(/Niekas neatsakė/.test(await p.locator('.dv-half[data-p="0"] .dv-st').textContent()), 'rodoma „Niekas neatsakė teisingai“');
  // 3) Klaviatūra: 1–4 apačia, 7–0 viršus
  await waitPh(p,'ans',3);
  P=await p.evaluate(()=>IQ_DUEL.M.P);
  await p.keyboard.press('7890'[(P.ans+1)%4]); await p.keyboard.press('1234'[P.ans]);
  await p.waitForTimeout(80);
  s=await p.evaluate(()=>{ const M=IQ_DUEL.M; return {ans:M.ans, w:M.res&&M.res.w}; });
  ok(s.ans[1]&&!s.ans[1].ok && s.ans[0]&&s.ans[0].ok && s.w===0, 'klaviatūra: viršutinis (7–0) suklydo, apatinis (1–4) laimėjo');
  await ctx.close();

  // 4) Išlyginimas: Vaikas 6–8 prieš Ekspertą -> delsa 0 / 4,5 s
  const c2=await b.newContext({viewport:{width:360,height:740}, hasTouch:true, isMobile:true});
  await c2.addInitScript(s=>localStorage.setItem('iq-duel-v1', s), JSON.stringify({mode:'split', lv:[0,3], types:['stroop'], N:5, names:['Vaikas','Tėtis']}));
  const q=await c2.newPage(); q.on('pageerror',e=>errs.push(String(e)));
  await q.goto(URL); await q.waitForTimeout(300);
  const hc=await q.evaluate(()=>IQ_DUEL.HC); ok(hc.plv===0 && hc.d[0]===0 && hc.d[1]===4500, 'automatinis išlyginimas: '+JSON.stringify(hc));
  const txt=await q.locator('.dv-hc').textContent(); ok(/4,5 s/.test(txt) && /stipresnis/.test(txt), 'nustatymuose rodoma 4,5 s ir „stipresnis“');
  // rankinis koregavimas: + 0,5 s Tėčiui, paskui − 0,5 s atgal
  await q.click('button[aria-label="Tėtis delsa: daugiau"]'); ok((await q.evaluate(()=>IQ_DUEL.HC.d[1]))===5000, 'rankinis pakeitimas +0,5 s -> 5,0 s');
  await q.click('button[aria-label="Tėtis delsa: mažiau"]');
  await q.click('.dv-start');
  await waitPh(q,'ans',1);
  const t0=Date.now();
  P=await q.evaluate(()=>IQ_DUEL.M.P);
  await q.waitForTimeout(400);
  const wv=await q.evaluate(()=>{ const w=document.querySelector('.dv-half[data-p="1"] .dv-wait'); return {on:w.classList.contains('on'), t:w.textContent}; });
  ok(wv.on && /startas po [34],\d s/.test(wv.t), 'stipresniojo pusėje atgalinis laikmatis: „'+wv.t+'“');
  ok(!(await q.evaluate(()=>document.querySelector('.dv-half[data-p="0"] .dv-wait').classList.contains('on'))), 'silpnesniojo pusėje laikmačio nėra');
  // stipresnis bando atsakyti per anksti – ignoruojama
  const tb=await center(q, `.dv-half[data-p="1"] .dv-o >> nth=${P.ans}`);
  await q.touchscreen.tap(tb.x, tb.y); await q.waitForTimeout(50);
  ok((await q.evaluate(()=>IQ_DUEL.M.ans[1]))===null, 'paspaudimas prieš delsos pabaigą ignoruojamas');
  await q.waitForFunction(()=>IQ_DUEL.M.elapsed()>4550, null, {timeout:8000});
  await q.touchscreen.tap(tb.x, tb.y); await q.waitForTimeout(60);
  s=await q.evaluate(()=>{ const M=IQ_DUEL.M; return {a:M.ans[1], w:M.res&&M.res.w}; });
  ok(s.a && s.a.ok && s.a.ms>=4500 && s.w===1, `po delsos atsakymas priimtas (ms=${s.a&&s.a.ms}), laimėjo stipresnis`);
  // kitas raundas: silpnesnis atsako per ~1 s ir laimi, nes stipresnis dar laukia
  await waitPh(q,'ans',2);
  P=await q.evaluate(()=>IQ_DUEL.M.P);
  await q.waitForTimeout(900);
  const bb=await center(q, `.dv-half[data-p="0"] .dv-o >> nth=${P.ans}`); await q.touchscreen.tap(bb.x,bb.y); await q.waitForTimeout(60);
  s=await q.evaluate(()=>{ const M=IQ_DUEL.M; return {a:M.ans[0], w:M.res&&M.res.w, sc:M.sc}; });
  ok(s.w===0 && s.a.ms<1500, `silpnesnis laimėjo per ${s.a.ms} ms; rezultatas ${s.sc.join(':')}`);
  await q.screenshot({path:require('os').tmpdir()+'/dv_split_handicap_360.png'});
  await c2.close();
  ok(!errs.length, 'JS klaidų nėra '+errs.join(' | '));
  await b.close(); console.log(fails? `NEPAVYKO: ${fails}` : 'VISI TESTAI PRAĖJO'); process.exit(fails?1:0);
})();
