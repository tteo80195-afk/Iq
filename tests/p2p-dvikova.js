// Protų dvikova dviem atskiromis naršyklės sesijomis per tiesioginį WebRTC ryšį (savarankiška versija, dist).
// Paleidimas: node tests/p2p-dvikova.js  (iš iq-zaidimai katalogo). Smėlio dėžėje nėra UDP interneto, todėl tikras NAT
// apėjimas čia netikrinamas – tik vietiniai kandidatai (ir STUN, kuris neatsako).
const { chromium } = require('playwright');
const L = require('./p2p-lib.js');
const T = L.harness(), ok = T.ok, sleep = L.sleep;
const SHOTS = require('os').tmpdir();
(async()=>{
  const S = await L.start(); const b = await chromium.launch(); const errs = [];
  const ctx = async (opts, local, stun)=>{
    const c = await b.newContext(Object.assign({viewport:{width:390, height:800}, hasTouch:true, isMobile:true}, opts||{}));
    await c.addInitScript(([lc, st, nm])=>{
      if(!sessionStorage.getItem('init')){ sessionStorage.setItem('init','1');
        localStorage.setItem('iq-duel-v1', JSON.stringify({mode:'net', N:3, names:[nm], lv:[2,2]}));
        localStorage.setItem('iq-p2p-v1', JSON.stringify({local:lc})); }
      if(st) window.IQ_P2P_STUN = st;
    }, [local, stun||null, (opts&&opts.nm)||'']);
    return c;
  };
  const watch = (p, n)=>{ p.on('pageerror', e=>errs.push(n+': '+e)); return p; };
  const st = p=>p.evaluate(()=>{ const M=IQ_DUEL.M; return M && {ph:M.ph, r:M.r, sc:M.sc.slice(), ans:M.P&&M.P.ans, over:M.over, lost:IQ_DUEL.net&&IQ_DUEL.net.lost}; });
  const tapAt = async (p, ms, c)=>{ const r=await p.evaluate(()=>IQ_DUEL.M.r);
    await p.waitForFunction(([ms,r])=>IQ_DUEL.M.r!==r||IQ_DUEL.M.ph!=='ans'||IQ_DUEL.M.elapsed()>=ms, [ms,r], {timeout:30000});
    if(await p.evaluate(r=>IQ_DUEL.M.r===r&&IQ_DUEL.M.ph==='ans', r)) await p.keyboard.press('1234'[c]); };
  async function playRounds(H, G, maxR){
    for(let i=0;i<maxR;i++){
      const s=await st(H); if(s.ph==='over') return;
      await H.waitForFunction(()=>IQ_DUEL.M.ph==='ans'||IQ_DUEL.M.ph==='over', null, {timeout:30000});
      await G.waitForFunction(r=>IQ_DUEL.M && IQ_DUEL.M.r>=r && (IQ_DUEL.M.ph==='ans'||IQ_DUEL.M.ph==='over'), s.r, {timeout:30000});
      const a=await st(H); if(a.ph==='over') return;
      const gans=(await st(G)).ans; ok(gans===a.ans, `R${a.r}: abu telefonai gavo tą patį uždavinį`);
      await Promise.all([tapAt(G, 300+Math.random()*900, a.ans), tapAt(H, 300+Math.random()*900, a.ans)]);
      await H.waitForFunction(r=>IQ_DUEL.M.r!==r||IQ_DUEL.M.ph==='res'||IQ_DUEL.M.ph==='over', a.r, {timeout:30000});
      await H.waitForFunction(r=>IQ_DUEL.M.r!==r||IQ_DUEL.M.ph!=='ans', a.r, {timeout:30000});
    }
  }
  async function pairByLink(H, G){
    await H.goto(S.url+'#dvikovos'); await H.click('.dv-p2p-host');
    const link=await L.offerLink(H);
    await G.goto(link);
    return {link, ans:await L.answerLink(G)};
  }

  /* ---- 1. Nuoroda, tik vietinis tinklas, visa dvikova ---- */
  {
    const cH=await ctx({colorScheme:'light', nm:'Mama'}, true), cG=await ctx({colorScheme:'dark', nm:'Tomas'}, true);
    const H=watch(await cH.newPage(),'H'), G=watch(await cG.newPage(),'G');
    const {link, ans}=await pairByLink(H, G);
    ok(/#p2p=dvikovos\.C[A-Za-z0-9_-]+$/.test(link) && link.length<260, `kvietimo nuoroda suspausta (${link.length} simb.)`);
    ok(/#p2pa=C[A-Za-z0-9_-]+$/.test(ans) && ans.length<260, `atsakymo nuoroda suspausta (${ans.length} simb.)`);
    ok(await G.evaluate(()=>location.hash)==='#dvikovos', 'svečio puslapyje kodas pašalintas iš adreso, atidarytos dvikovos');
    ok(await H.locator('.p2p-qr svg').count()===1 && await G.locator('.p2p-qr svg').count()===1, 'abiejuose telefonuose rodomas QR kodas');
    const cands=await H.evaluate(async l=>(await IQ_P2P.decode(l)).sdp.match(/a=candidate.*/g)||[], link);
    ok(cands.length>0 && cands.every(c=>/typ host/.test(c)), 'be STUN kvietime tik vietiniai kandidatai: '+cands.length);
    await G.screenshot({path:SHOTS+'/p2p_guest_answer_390d.png', fullPage:true});
    await H.fill('.p2p-in input', ans); await H.click('.p2p-accept');
    await H.waitForSelector('.dv-start:not([disabled])', {timeout:20000});
    ok(/Prisijungė: Tomas/.test(await H.locator('.dv-rs').textContent()), 'šeimininkas mato varžovą: '+await H.locator('.dv-rs').textContent());
    await G.waitForFunction(()=>/Kambario kūrėjas: Mama/.test(document.querySelector('.dv-rs')?.textContent||''), null, {timeout:10000});
    ok(true, 'svečias mato kūrėją');
    await H.screenshot({path:SHOTS+'/p2p_host_lobby_390.png', fullPage:true});
    await H.click('.dv-start');
    await G.waitForFunction(()=>IQ_DUEL.M && IQ_DUEL.M.r>=1, null, {timeout:15000});
    await playRounds(H, G, 12);
    await H.waitForFunction(()=>IQ_DUEL.M.ph==='over', null, {timeout:15000}); await G.waitForFunction(()=>IQ_DUEL.M.ph==='over', null, {timeout:15000});
    const [a, g]=[await st(H), await st(G)];
    ok(JSON.stringify(a.sc)===JSON.stringify(g.sc) && Math.max(...a.sc)===3, `dvikova baigta abiejuose telefonuose, rezultatas sutampa: ${a.sc.join(':')} / ${g.sc.join(':')}`);
    const hh=await H.evaluate(()=>IQ_DUEL.M.hist.map(x=>x.w).join()), gh=await G.evaluate(()=>IQ_DUEL.M.hist.map(x=>x.w).join());
    ok(hh===gh, 'raundų laimėtojai sutampa: '+hh);
    await G.screenshot({path:SHOTS+'/p2p_guest_over_390d.png'});
    /* revanšas, tada ryšio nutrūkimas: svečio sesija uždaroma */
    await H.click('.dv-mid .btn:has-text("Revanšas")');
    await G.waitForFunction(()=>IQ_DUEL.M && IQ_DUEL.M.r===1 && IQ_DUEL.M.sc.join()==='0,0' && IQ_DUEL.M.ph!=='over', null, {timeout:15000});
    ok(true, 'revanšas prasidėjo abiejuose telefonuose');
    await playRounds(H, G, 1);
    await cG.close();
    const t0=Date.now();
    await H.waitForFunction(()=>IQ_DUEL.net.lost===true, null, {timeout:20000});
    await H.waitForSelector('.dv-lost:not([hidden])');
    ok(/Ryšys nutrūko/.test(await H.locator('.dv-lost').textContent()), `uždarius svečio sesiją šeimininkas per ${((Date.now()-t0)/1000).toFixed(1)} s mato „Ryšys nutrūko“`);
    await H.screenshot({path:SHOTS+'/p2p_host_lost_390.png'});
    const before=await st(H);
    /* naujas ryšys: šeimininkas sukuria naują kvietimą, nauja svečio sesija jį atidaro – dvikova tęsiasi */
    await H.click('.dv-recon');
    const link2=await L.offerLink(H);
    const cG2=await ctx({nm:'Tomas'}, true); const G2=watch(await cG2.newPage(),'G2');
    await G2.goto(link2); const ans2=await L.answerLink(G2);
    await H.fill('.p2p-in input', ans2); await H.click('.p2p-accept');
    await H.waitForFunction(()=>IQ_DUEL.net.lost===false, null, {timeout:20000});
    ok(true, 'po naujo ryšio šeimininkas vėl prisijungęs');
    await G2.waitForFunction(()=>IQ_DUEL.M && IQ_DUEL.M.r>=1, null, {timeout:20000});
    const g2=await st(G2);
    ok(g2.r>=before.r, `naujas svečio telefonas tęsia tą pačią dvikovą (raundas ${g2.r}, rezultatas ${g2.sc.join(':')}; šeimininkas ${before.sc.join(':')})`);
    await playRounds(H, G2, 12);
    await H.waitForFunction(()=>IQ_DUEL.M.ph==='over', null, {timeout:15000}); await G2.waitForFunction(()=>IQ_DUEL.M.ph==='over', null, {timeout:15000});
    const [a2, b2]=[await st(H), await st(G2)];
    ok(JSON.stringify(a2.sc)===JSON.stringify(b2.sc), `po atsijungimo dvikova baigta, rezultatas sutampa: ${a2.sc.join(':')}`);
    /* svečias išeina mygtuku – šeimininkas iškart mato nutrūkimą */
    await G2.click('.dv-mid .btn:has-text("Nustatymai")');
    await H.waitForFunction(()=>IQ_DUEL.net && IQ_DUEL.net.lost===true, null, {timeout:10000});
    ok(true, 'svečiui išėjus šeimininkas mato nutrūkusį ryšį');
    await cH.close(); await cG2.close();
  }

  /* ---- 2. Įklijavimas, STUN įjungtas, bet neatsako: renkama 3 s, tada jungiamasi vietiniais adresais ---- */
  {
    const dead=['stun:10.255.255.1:3478'];
    const cH=await ctx({nm:'A'}, false, dead), cG=await ctx({nm:'B'}, false, dead);
    const H=watch(await cH.newPage(),'H'), G=watch(await cG.newPage(),'G');
    await H.goto(S.url+'#dvikovos');
    const t0=Date.now(); await H.click('.dv-p2p-host');
    const link=await L.offerLink(H); const dt=Date.now()-t0;
    ok(dt>=2500 && dt<9000, `su neatsakančiu STUN kvietimas paruoštas po ${(dt/1000).toFixed(1)} s (rinkimo riba 3 s)`);
    ok(!(await H.locator('.p2p-tg input').isChecked()), '„Tik vietinis tinklas“ nepažymėtas (STUN įjungtas)');
    await G.goto(S.url+'#dvikovos'); await G.click('.dv-p2p-guest');
    await G.fill('.p2p-in input', link); await G.click('.p2p-next');
    const ans=await L.answerLink(G);
    await H.fill('.p2p-in input', ans.split('#p2pa=')[1]); await H.click('.p2p-accept');   // tik kodas, be nuorodos
    await H.waitForSelector('.dv-start:not([disabled])', {timeout:20000});
    ok(true, 'įklijuojant kodus (ir su neatsakančiu STUN) telefonai susijungė');
    /* klaidingi kodai */
    await cH.close(); await cG.close();
    const c3=await ctx({}, true); const P=watch(await c3.newPage(),'P');
    await P.goto(S.url+'#dvikovos'); await P.click('.dv-p2p-guest');
    await P.fill('.p2p-in input', 'nesąmonė'); await P.click('.p2p-next');
    await P.waitForSelector('.p2p-st.err'); ok(/neatpažintas/.test(await P.locator('.p2p-st').textContent()), 'neteisingas kodas – aiškus pranešimas');
    await c3.close();
  }

  /* ---- 3. Atsakymas atidaromas naujoje šeimininko kortelėje (kaip nuskaičius QR kamera) ---- */
  {
    const cH=await ctx({nm:'A'}, true), cG=await ctx({nm:'B'}, true);
    const H=watch(await cH.newPage(),'H'), G=watch(await cG.newPage(),'G');
    const {ans}=await pairByLink(H, G);
    const H2=watch(await cH.newPage(),'H2');
    await H2.goto(ans);
    await H2.waitForSelector('.p2p-st.ok', {timeout:10000});
    ok(/perduotas/.test(await H2.locator('.p2p-st').textContent()), 'naujoje kortelėje: '+await H2.locator('.p2p-st').textContent());
    ok(await H2.evaluate(()=>location.hash)==='#p2p-atsakymas', 'naujos kortelės adresas be kodo');
    await H2.screenshot({path:SHOTS+'/p2p_answer_tab_390.png'});
    await H.waitForSelector('.dv-start:not([disabled])', {timeout:20000});
    ok(true, 'žaidimo kortelė gavo atsakymą per BroadcastChannel ir prisijungė');
    /* ta pati, kai žaidimo kortelė „užšaldyta“ ir žinutės negavo: atsakymas paimamas iš saugyklos grįžus */
    await cH.close(); await cG.close();
    const cH3=await ctx({nm:'A'}, true), cG3=await ctx({nm:'B'}, true);
    const H3=watch(await cH3.newPage(),'H3'), G3=watch(await cG3.newPage(),'G3');
    const r=await pairByLink(H3, G3);
    await H3.evaluate(()=>{ window.__bc=BroadcastChannel.prototype.postMessage; });
    // imituojame pražuvusią žinutę: atsakymas įrašomas tik į saugyklą, tada kortelė „grįžta“ (focus)
    await H3.evaluate(async a=>{ const d=await IQ_P2P.decode(a); localStorage.setItem('iq-p2p-ans', JSON.stringify({sid:d.sid, code:a.split('#p2pa=')[1], at:Date.now()})); window.dispatchEvent(new Event('focus')); }, r.ans);
    await H3.waitForSelector('.dv-start:not([disabled])', {timeout:20000});
    ok(true, 'jei žinutė pražuvo, atsakymas paimamas iš saugyklos grįžus į kortelę');
    await cH3.close(); await cG3.close();
  }
  ok(!errs.length, 'JS klaidų nėra '+errs.join(' | '));
  await b.close(); S.close(); T.done();
})().catch(e=>{ console.error(e); process.exit(1); });
