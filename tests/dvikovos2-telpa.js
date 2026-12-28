// Protų dvikovos: kiekvienas uždavinių tipas × 4 lygiai telpa padalytame ekrane (viename telefone) 360×640
// ir 390×800: abiejose pusėse matyti uždavinys ir 4 atsakymų mygtukai ≥ 56 px, niekas neišlenda ir nenukerpama.
// Taip pat tikrinama „prieš kompiuterį“ (vienas žaidėjas) 360×640. node tests/dvikovos2-telpa.js
const { chromium } = require('playwright');
const URL='file://'+require('path').resolve(__dirname,'..','index.html')+'#dvikovos';
let fails=0, checks=0; const fail=m=>{ fails++; if(fails<40) console.log('FAIL', m); };
const SEEDS=[11,222,3333];
(async()=>{
  const b=await chromium.launch(); const errs=[];
  for(const [W,H,mode] of [[360,640,'split'],[390,800,'split'],[360,640,'cpu']]){
    for(const scheme of (W===360&&mode==='split'? ['light','dark'] : ['light'])){
      const ctx=await b.newContext({viewport:{width:W,height:H}, hasTouch:true, isMobile:true, colorScheme:scheme});
      await ctx.addInitScript(s=>localStorage.setItem('iq-duel-v1', s), JSON.stringify({v2:1, mode, lv:[2,2], cpu:0, types:['mint'], N:10}));
      const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(String(e)));
      await p.goto(URL); await p.waitForTimeout(250); await p.click('.dv-start');
      await p.waitForFunction(()=>IQ_DUEL.M && IQ_DUEL.M.P);
      const types=await p.evaluate(()=>IQ_DUEL.TYPE_IDS);
      let minVis=1e9, minVisT='', minFont=1e9, minFontT='';
      for(const t of types) for(let lv=0;lv<4;lv++) for(const sd of SEEDS){
        const phases=await p.evaluate(([t,lv,sd])=>{ const P=IQ_DUEL.gen(t,lv,sd); return P.show? ['show','ans'] : ['ans']; }, [t,lv,sd]);
        for(const ph of phases){
          const r=await p.evaluate(([t,lv,sd,ph])=>{
            IQ_DUEL._show(IQ_DUEL.gen(t,lv,sd), ph);
            const out={bad:[], vis:1e9, font:1e9};
            const R=e=>e.getBoundingClientRect();
            const inside=(a,c,tol=1.5)=>a.left>=c.left-tol && a.right<=c.right+tol && a.top>=c.top-tol && a.bottom<=c.bottom+tol;
            if(document.documentElement.scrollWidth>innerWidth+1) out.bad.push('horizontalus slinkimas '+document.documentElement.scrollWidth);
            for(const half of document.querySelectorAll('.dv-half')){
              const hr=R(half), p=half.dataset.p;
              if(hr.top<-1 || hr.bottom>innerHeight+1 || hr.left<-1 || hr.right>innerWidth+1) out.bad.push(`pusė ${p} už ekrano`);
              if(half.scrollHeight>half.clientHeight+1 || half.scrollWidth>half.clientWidth+1) out.bad.push(`pusė ${p} perpildyta ${half.scrollHeight}/${half.clientHeight}`);
              for(const el of half.querySelectorAll('.dv-bar,.dv-ask,.dv-vis,.dv-ow,.dv-st,.dv-tb')){ if(getComputedStyle(el).display==='none') continue;
                if(!inside(R(el),hr)) out.bad.push(`${p}: ${el.className} išlenda`); }
              const ask=half.querySelector('.dv-ask'); if(ask.scrollWidth>ask.clientWidth+1) out.bad.push(`${p}: klausimas per platus`);
              const vis=half.querySelector('.dv-vis'), vr=R(vis), kid=vis.firstElementChild;
              if(!kid){ out.bad.push(`${p}: nėra uždavinio`); continue; }
              const kr=R(kid);
              if(!inside(kr,vr)) out.bad.push(`${p}: uždavinys nukirptas (${Math.round(kr.width)}×${Math.round(kr.height)} į ${Math.round(vr.width)}×${Math.round(vr.height)})`);
              if(kid.scrollHeight>kid.clientHeight+1 && !(kid instanceof SVGElement)) out.bad.push(`${p}: tekstas netelpa ${kid.className}`);
              if(kid instanceof SVGElement){
                const bb=kid.getBBox(), m=kid.getScreenCTM(), sx=Math.hypot(m.a,m.b), sy=Math.hypot(m.c,m.d); const w=bb.width*sx, hgt=bb.height*sy;
                const mine=Math.min(w,hgt); if(p==='0' && mine<out.vis) out.vis=mine;
                if(mine<26) out.bad.push(`${p}: piešinys per mažas ${Math.round(w)}×${Math.round(hgt)}`);
                for(const tx of kid.querySelectorAll('text')){ const fs=parseFloat(getComputedStyle(tx).fontSize)*sy; if(fs<out.font) out.font=fs; if(fs<12) out.bad.push(`${p}: SVG raidės ${fs.toFixed(1)} px`); }
              } else { const fs=parseFloat(getComputedStyle(kid).fontSize); if(fs<out.font) out.font=fs; if(fs<12) out.bad.push(`${p}: šriftas ${fs}`); }
              if(ph==='ans'){
                const bt=[...half.querySelectorAll('.dv-o')];
                if(bt.length!==4) out.bad.push(`${p}: mygtukų ${bt.length}`);
                for(const x of bt){ const br=R(x);
                  if(br.height<56 || br.width<56) out.bad.push(`${p}: mygtukas ${Math.round(br.width)}×${Math.round(br.height)}`);
                  if(!inside(br,hr)) out.bad.push(`${p}: mygtukas už pusės ribų`);
                  for(const c of x.children){ if(!inside(R(c),br,1)) out.bad.push(`${p}: mygtuko turinys išlenda ${x.textContent}`); }
                  if(x.scrollWidth>x.clientWidth+1) out.bad.push(`${p}: mygtuko tekstas per platus „${x.textContent}“`);
                  const fs=parseFloat(getComputedStyle(x).fontSize); if(x.textContent.trim() && fs<12) out.bad.push(`${p}: mygtuko šriftas ${fs}`);
                  if(!x.getAttribute('aria-label')) out.bad.push('be aria-label'); }
              }
            }
            return out;
          }, [t,lv,sd,ph]);
          checks++;
          if(r.vis<minVis){ minVis=r.vis; minVisT=`${t}/${lv}/${ph}`; }
          if(r.font<minFont){ minFont=r.font; minFontT=`${t}/${lv}/${ph}`; }
          for(const m of [...new Set(r.bad)]) fail(`${W}×${H} ${mode} ${scheme} ${t}/${lv} sėkla ${sd} ${ph}: ${m}`);
        }
      }
      if(W===360 && mode==='split' && scheme==='light'){
        for(const [t,lv] of [['kubas',3],['matrica',3],['rask',3],['kryptis',3],['kaina',3],['didz',3],['veidr',2]]){
          await p.evaluate(([t,lv])=>IQ_DUEL._show(IQ_DUEL.gen(t,lv,11),'ans'), [t,lv]); await p.screenshot({path:`${require('os').tmpdir()}/dv2_${t}${lv}_360.png`}); }
        for(const t of ['naujas','kurbuvo']){ await p.evaluate(t=>IQ_DUEL._show(IQ_DUEL.gen(t,3,11),'show'), t); await p.screenshot({path:`${require('os').tmpdir()}/dv2_${t}3show_360.png`}); }
      }
      console.log(`${W}×${H} ${mode} ${scheme}: mažiausias piešinys ${Math.round(minVis)} px (${minVisT}), mažiausias šriftas ${minFont.toFixed(1)} px (${minFontT})`);
      await ctx.close();
    }
  }
  if(errs.length) fail('JS klaidos: '+errs.join(' | '));
  await b.close();
  console.log(`patikrinta ${checks} vaizdų (tipai × 4 lygiai × ${SEEDS.length} sėklos × fazės × ekranai)`);
  console.log(fails? `NEPAVYKO: ${fails}` : 'VISI TESTAI PRAĖJO'); process.exit(fails?1:0);
})();
