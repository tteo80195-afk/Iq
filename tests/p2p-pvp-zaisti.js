// Šachmatai, šaškės ir barikada dviem telefonais (dvi atskiros naršyklės sesijos, tiesioginis WebRTC ryšys, savarankiška versija).
// Naudojimas: node tests/p2p-pvp-zaisti.js [id ...]   (numatytai: sachmatai saskes barikada)
// Kiekvienam žaidimui: poravimas, visa partija atsitiktiniais galimais ėjimais iš abiejų telefonų, būsenos sutapimas,
// dirbtinis išsiderinimas svečio telefone -> atkūrimas iš šeimininko, ryšio nutrūkimas -> „Ryšys nutrūko“ -> naujas ryšys ->
// partija tęsiama naujoje svečio sesijoje. Dar patikrinama, kad Claude rodinyje (index.html be IQ_STANDALONE) šio režimo nėra.
const { chromium } = require('playwright');
const path = require('path');
const L = require('./p2p-lib.js');
const T = L.harness(), ok = T.ok, sleep = L.sleep;
const IDS = process.argv.slice(2).length ? process.argv.slice(2) : ['sachmatai', 'saskes', 'barikada'];
const SPEED = 4;
const EXP = { sachmatai: 'Laimėjo|Lygiosios', saskes: 'Laimėjo|Lygiosios', barikada: 'Laimėjo' };
(async()=>{
  const S = await L.start(); const b = await chromium.launch(); const errs = [];
  async function ctx(id, opts){
    const c = await b.newContext(Object.assign({viewport:{width:390, height:800}, hasTouch:true, isMobile:true}, opts||{}));
    await c.addInitScript(([id, sp])=>{
      if(!sessionStorage.getItem('init')){ sessionStorage.setItem('init','1'); localStorage.setItem('iq-v1', JSON.stringify({mode:{[id]:'net'}, plays:{[id]:1}})); localStorage.setItem('iq-p2p-v1', JSON.stringify({local:true})); }
      // animacijos greičiau (širdies plakimas ir ryšio laikai – realūs, nes p2p.js naudoja Date.now)
      const st=window.setTimeout; window.setTimeout=(f,ms,...a)=>st(f,(ms||0)>=1000? ms : (ms||0)/sp,...a);
    }, [id, SPEED]);
    return c;
  }
  const watch=(p,n)=>{ p.on('pageerror', e=>errs.push(n+': '+e)); return p; };
  async function pair(H, G, id){
    await H.goto(S.url+'#'+id);
    await H.click('.p2p-ghost');
    const link=await L.offerLink(H);
    ok(link.includes('#p2p='+id+'.'), `${id}: kvietimo nuoroda veda į šį žaidimą`);
    await G.goto(link);
    const ans=await L.answerLink(G);
    await H.fill('.p2p-in input', ans); await H.click('.p2p-accept');
    try{ await H.waitForSelector('.p2p-gbar:not(.lost)', {timeout:20000}); await G.waitForSelector('.p2p-gbar:not(.lost)', {timeout:20000}); }
    catch(e){ await H.screenshot({path:require('os').tmpdir()+'/p2p_fail_H.png', fullPage:true}); await G.screenshot({path:require('os').tmpdir()+'/p2p_fail_G.png', fullPage:true}); console.log('KLAIDOS', errs); throw e; }
  }
  const tstate=p=>p.evaluate(()=>{ const t=document.querySelector('#groot')?._t; return t && t.hash ? {h:t.hash(), n:t.seq? t.seq() : t.n(), ready:t.ready(), over:!!document.querySelector('.overlay')} : null; });
  // vienas ėjimas tame telefone, kuris dabar gali eiti; grąžina 'moved' | 'over' | 'wait'
  async function step(P){
    const r=await P.evaluate(()=>{
      if(document.querySelector('.overlay')) return 'over';
      const t=document.querySelector('#groot')?._t; if(!t || !t.ready()) return 'wait';
      const ms=t.moves(); if(!ms.length) return 'wait';
      let m=ms[Math.floor(Math.random()*ms.length)];
      if(window.__pick){ const i=window.__pick(ms); if(i!=null && ms[i]) m=ms[i]; }
      window.__mv=m; return m.length;
    });
    if(typeof r!=='number') return r;
    for(let j=0;j<r;j++){
      const has=await P.evaluate(j=>{ document.querySelectorAll('[data-tc]').forEach(e=>e.removeAttribute('data-tc')); let s=window.__mv[j]; if(typeof s==='function') s=s(); if(!s) return false; s.setAttribute('data-tc','1'); return true; }, j);
      if(!has) return 'wait';
      await P.click('[data-tc="1"]', {timeout:5000, force:true}).catch(()=>{});
      await P.waitForTimeout(5);
    }
    return 'moved';
  }
  async function playUntil(H, G, stop, maxMoves){
    let moves=0, idle=0;
    while(moves<maxMoves){
      const a=await step(H), c=await step(G);
      if(a==='over' && c==='over') return {moves, over:true};
      if(a==='moved' || c==='moved'){ moves+=(a==='moved')+(c==='moved'); idle=0; if(stop && await stop(moves)) return {moves, over:false}; }
      else { idle++; await sleep(20); if(idle>600) return {moves, over:false, stuck:true}; }
    }
    return {moves, over:false};
  }
  async function settle(H, G){ // abu telefonai rami būsena, maišos lyginamos
    for(let i=0;i<150;i++){ const [x,y]=[await tstate(H), await tstate(G)]; if(x && y && x.h===y.h) return {same:true, x, y}; await sleep(40); }
    const [x,y]=[await tstate(H), await tstate(G)]; return {same:false, x, y};
  }
  const barPick = ms=>{ if(ms[0].length!==2 || Math.random()>0.8) return null; const G=IQ.games.find(g=>g.id==='barikada')._graph; let bi=null, by=-1; ms.forEach((m,i)=>{ const el=m[1](); if(!el) return; const y=G.NODES[+el.dataset.n].y+Math.random()*.5; if(y>by){ by=y; bi=i; } }); return bi; };

  for(const id of IDS){
    const cH=await ctx(id, {colorScheme:'light'}), cG=await ctx(id, {colorScheme:'dark'});
    const H=watch(await cH.newPage(), id+' H'), G=watch(await cG.newPage(), id+' G');
    await pair(H, G, id);
    if(id==='barikada') for(const p of [H,G]) await p.evaluate(s=>{ window.__pick=(0,eval)(s); }, barPick.toString());
    const sides=[await H.locator('.p2p-gbar b').textContent(), await G.locator('.p2p-gbar b').textContent()];
    ok(sides[0]!==sides[1], `${id}: telefonai susijungė; šeimininkas – ${sides[0]}, svečias – ${sides[1]}`);
    ok(await H.evaluate(()=>!document.querySelector('#gmode option[value=net]')?.disabled && document.querySelector('#gmode').value==='net'), `${id}: meniu pasirinkta „2 telefonai (tiesioginis ryšys)“`);
    await H.screenshot({path:require('os').tmpdir()+`/p2p_${id}_host_390.png`}); await G.screenshot({path:require('os').tmpdir()+`/p2p_${id}_guest_390d.png`});
    // 1) keli ėjimai, tada dirbtinis išsiderinimas svečio telefone
    let r=await playUntil(H, G, m=>m>=6, 6);
    let s=await settle(H, G); ok(s.same, `${id}: po ${r.moves} ėjimų būsenos sutampa (maiša ${s.x&&s.x.h})`);
    const before=await G.evaluate(()=>IQ_P2P._game.snapsIn);
    await G.waitForFunction(()=>!!IQ_P2P._game.sync.snap(), null, {timeout:10000});
    await G.evaluate(id=>{ const L=IQ_P2P._game, sn=L.sync.snap() || null; if(!sn) return;
      if(id==='sachmatai'){ const i=sn.P.b.findIndex((x,k)=>x===1 && k>=16 && k<24); sn.P.b[i]=0; }
      else if(id==='saskes'){ const i=sn.b.findIndex(x=>x===1); sn.b[i]=0; }
      else { sn.pos[0][0]=sn.pos[0][0]===-1? 0 : -1; }
      L.sync.load(sn); }, id);
    const diff=await settle(H, G).then(x=>!x.same);
    ok(diff, `${id}: svečio telefone būsena dirbtinai sugadinta (maišos skiriasi)`);
    r=await playUntil(H, G, async()=> (await G.evaluate(()=>IQ_P2P._game.snapsIn))>before, 40);
    s=await settle(H, G);
    const after=await G.evaluate(()=>IQ_P2P._game.snapsIn);
    ok(after>before && s.same, `${id}: išsiderinimas aptiktas ir būsena atkurta iš šeimininko (gauta kopijų: ${after-before}, maišos sutampa)`);
    // 2) visa partija iki galo
    r=await playUntil(H, G, null, 3000);
    await H.waitForSelector('.overlay', {timeout:15000}).catch(()=>{}); await G.waitForSelector('.overlay', {timeout:15000}).catch(()=>{});
    const end=await Promise.all([H,G].map(p=>p.evaluate(()=>{ const o=document.querySelector('.overlay'); return o? o.querySelector('h2').textContent+' | '+o.querySelector('.sc').textContent : ''; })));
    ok(end[0]===end[1] && /^Partija baigta \| /.test(end[0]) && new RegExp(EXP[id]).test(end[0]), `${id}: partija baigta abiejuose telefonuose tuo pačiu rezultatu po ${r.moves}+ ėjimų: „${end[0]}“`);
    // 3) nauja partija (šeimininkas „Žaisti dar“ -> abu), keli ėjimai, svečias dingsta
    await H.click('.overlay .btn:has-text("Žaisti dar")');
    await G.waitForFunction(()=>!document.querySelector('.overlay') || true); await G.evaluate(()=>document.querySelectorAll('.overlay').forEach(o=>o.remove()));
    await sleep(300);
    s=await settle(H, G); ok(s.same && s.x.n===0, `${id}: „Žaisti dar“ pradėjo naują partiją abiejuose telefonuose`);
    r=await playUntil(H, G, m=>m>=5, 5);
    s=await settle(H, G); const mid=s.x;
    await cG.close();
    const t0=Date.now();
    await H.waitForSelector('.p2p-gbar.lost', {timeout:20000});
    ok(/Ryšys nutrūko/.test(await H.locator('.p2p-gbar').textContent()), `${id}: uždarius svečio sesiją per ${((Date.now()-t0)/1000).toFixed(1)} s rodoma „Ryšys nutrūko“ ir mygtukas „Naujas ryšys“`);
    ok(await H.evaluate(()=>{ const t=document.querySelector('#groot')._t; return !t.ready(); }), `${id}: kol nėra ryšio, ėjimai neleidžiami`);
    await H.screenshot({path:require('os').tmpdir()+`/p2p_${id}_lost_390.png`});
    // 4) naujas ryšys su nauja svečio sesija: partija tęsiasi nuo tos pačios vietos
    await H.click('.p2p-recon');
    const link2=await L.offerLink(H);
    const cG2=await ctx(id); const G2=watch(await cG2.newPage(), id+' G2');
    if(id==='barikada') await G2.addInitScript(s=>{ window.__pick=(0,eval)(s); }, barPick.toString());
    await G2.goto(link2); const ans2=await L.answerLink(G2);
    await H.fill('.p2p-gov .p2p-in input', ans2); await H.click('.p2p-gov .p2p-accept');
    await H.waitForSelector('.p2p-gbar:not(.lost)', {timeout:20000});
    s=await settle(H, G2);
    ok(s.same && s.y.n===mid.n, `${id}: po naujo ryšio svečias gavo šeimininko būseną (ėjimų ${s.y.n}, kaip prieš nutrūkimą ${mid.n})`);
    if(id==='barikada') await G2.evaluate(s=>{ window.__pick=(0,eval)(s); }, barPick.toString());
    r=await playUntil(H, G2, m=>m>=4, 4);
    s=await settle(H, G2); ok(r.moves>=4 && s.same, `${id}: partija tęsiama, būsenos sutampa (${r.moves} ėj.)`);
    await cH.close(); await cG2.close();
  }
  // Claude rodinys (index.html be IQ_STANDALONE ir be p2p.js): režimo „2 telefonai“ nėra
  {
    const p=watch(await b.newPage(), 'artifact');
    await p.goto('file://'+path.resolve(__dirname,'..','index.html')+'#sachmatai'); await p.waitForTimeout(300);
    const opts=await p.evaluate(()=>[...document.querySelectorAll('#gmode option')].map(o=>o.value).join(','));
    ok(opts==='ai,pvp', 'Claude rodinyje (be IQ_STANDALONE) režimai tik: '+opts);
    await p.evaluate(()=>{ localStorage.setItem('iq-v1', JSON.stringify({mode:{sachmatai:'net'}})); }); await p.reload(); await p.waitForTimeout(300);
    ok(await p.evaluate(()=>document.querySelector('#gmode').value==='ai' && !!document.querySelector('.sach-board')), 'išsaugotas „net“ režimas be p2p virsta „Prieš kompiuterį“');
    await p.close();
  }
  ok(!errs.length, 'JS klaidų nėra '+errs.slice(0,5).join(' | '));
  await b.close(); S.close(); T.done();
})().catch(e=>{ console.error(e); process.exit(1); });
