// Savarankiška versija (build-dist.sh): turinys ir visi žaidimai atsidaro per vietinį HTTP serverį be JS klaidų ir be išorinių užklausų.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const L = require('./p2p-lib.js');
const T = L.harness(), ok = T.ok;
(async()=>{
  const S = await L.start(); const D = S.dir;
  const files = []; (function walk(d){ for(const f of fs.readdirSync(d)){ const p=path.join(d,f); if(fs.statSync(p).isDirectory()) walk(p); else files.push(path.relative(D,p)); } })(D);
  ok(!files.some(f=>/^tests\/|^test\.js$|^test-compat\.js$|^zurnalas\.js$|^PLANAS\.md$|^build-dist\.sh$/.test(f)), 'į dist nepateko testai, test.js, test-compat.js, zurnalas.js, PLANAS.md');
  ok(files.filter(f=>f.endsWith('.md')).sort().join()==='NEPATIKRINTA.md,README.md', '.md tik README.md ir NEPATIKRINTA.md (sąrašas, kas netikrinta, skelbiamas tyčia)');
  ok(['index.html','style.css','core.js','p2p.js','qr.js','dvikovos.js','fonts/rubik.css','fonts/OFL.txt','games/sachmatai.js'].every(f=>files.includes(f)), `pagrindiniai failai yra (${files.length} failai)`);
  const html = fs.readFileSync(path.join(D,'index.html'),'utf8');
  ok(/window\.IQ_STANDALONE=true/.test(html) && !/zurnalas\.js/.test(html) && !/googleapis|gstatic/.test(html), 'index.html: IQ_STANDALONE, be zurnalas.js, be Google Fonts');
  const readme = fs.readFileSync(path.join(D,'README.md'),'utf8');
  ok(/HTTPS/.test(readme) && /TURN/.test(readme) && /CGNAT/.test(readme) && /izoliacij/.test(readme), 'README: talpinimas, HTTPS, tinklų apribojimai');

  const b = await chromium.launch(); const page = await b.newPage({viewport:{width:390, height:800}});
  const errs = [], ext = [];
  page.on('pageerror', e=>errs.push(String(e)));
  page.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  page.on('request', r=>{ if(!r.url().startsWith(S.url) && !r.url().startsWith('data:')) ext.push(r.url()); });
  await page.goto(S.url); await page.waitForTimeout(300);
  const all = await page.evaluate(()=>IQ.games.map(g=>g.id));
  ok(all.length>=81, 'registruota žaidimų: '+all.length);
  ok(await page.evaluate(()=>!IQ_PAGES['zurnalo-kakuro'] && !!IQ_PAGES['dvikovos'] && !!IQ_PAGES['treniruote']), 'puslapiai: dvikovos ir treniruotė yra, laikino žurnalo nėra');
  ok(await page.evaluate(()=>document.fonts.check('16px Rubik')), 'Rubik šriftas įkeltas iš vietinio failo');
  const bad = [];
  for(const id of all){
    errs.length = 0;
    await page.evaluate(i=>location.hash=i, id); await page.waitForTimeout(150);
    const empty = await page.evaluate(()=>!document.querySelector('#groot') || document.querySelector('#groot').children.length===0);
    if(errs.length || empty) bad.push(id+': '+(errs[0]||'tuščia'));
    await page.evaluate(()=>document.querySelectorAll('.overlay').forEach(o=>o.remove()));
  }
  ok(!bad.length, `visi ${all.length} žaidimai atsidaro be klaidų `+bad.join(' | '));
  for(const pg of ['dvikovos','treniruote','pvp','progresas']){ errs.length=0; await page.evaluate(i=>location.hash=i, pg); await page.waitForTimeout(200); ok(!errs.length, `#${pg} be klaidų`); }
  ok(!ext.length, 'jokių užklausų už svetainės ribų: '+ext.slice(0,3).join(', '));
  await b.close(); S.close(); T.done();
})().catch(e=>{ console.error(e); process.exit(1); });
