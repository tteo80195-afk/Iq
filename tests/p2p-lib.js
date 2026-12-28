// Bendros pagalbinės p2p testams: savarankiškos versijos (dist) sukūrimas laikiname kataloge ir mažas HTTP serveris 127.0.0.1.
const http=require('http'), fs=require('fs'), path=require('path'), os=require('os'), {execFileSync}=require('child_process');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.md':'text/markdown; charset=utf-8','.txt':'text/plain; charset=utf-8'};
function build(){
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'iq-dist-'));
  execFileSync('sh',[path.join(__dirname,'..','build-dist.sh'), out], {stdio:'pipe'});
  return out;
}
function serve(dir){
  return new Promise(res=>{
    const srv=http.createServer((q,r)=>{
      let p=decodeURIComponent(q.url.split('?')[0].split('#')[0]); if(p.endsWith('/')) p+='index.html';
      const f=path.join(dir, path.normalize(p));
      if(!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.statusCode=404; return r.end('nerasta'); }
      r.setHeader('content-type', MIME[path.extname(f)]||'application/octet-stream'); fs.createReadStream(f).pipe(r);
    });
    srv.listen(0,'127.0.0.1',()=>res({srv, url:'http://127.0.0.1:'+srv.address().port+'/'}));
  });
}
async function start(){ const dir=build(); const s=await serve(dir); return {dir, ...s, close(){ s.srv.close(); fs.rmSync(dir,{recursive:true, force:true}); }}; }
function harness(){
  let fails=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) fails++; return c; };
  return {ok, get fails(){ return fails; }, done(){ console.log(fails?`NEPAVYKO: ${fails}`:'VISI TESTAI PRAĖJO'); process.exit(fails?1:0); }};
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// poravimas per UI: šeimininko puslapis H jau rodo kvietimą; grąžina nuorodas
async function offerLink(H){ await H.waitForSelector('.p2p .p2p-code', {timeout:15000, state:'attached'}); return H.$eval('.p2p .p2p-code', t=>t.value); }
async function answerLink(G){ await G.waitForFunction(()=>{ const t=document.querySelector('.p2p .p2p-code'); return t && /#p2pa=/.test(t.value); }, null, {timeout:15000}); return G.$eval('.p2p .p2p-code', t=>t.value); }
module.exports={build, serve, start, harness, sleep, offerLink, answerLink};
