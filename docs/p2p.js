/* p2p.js — tiesioginis ryšys tarp dviejų telefonų (WebRTC duomenų kanalas) be žaidimų serverio ir be paskyrų.
   Signalizacija rankinė: kvietimas ir atsakymas perduodami nuoroda, QR kodu arba nukopijuotu kodu.
   Kodas suspaustas: iš SDP paliekama tik tai, ko reikia (ice-ufrag, ice-pwd, sertifikato antspaudas, setup, kandidatai),
   kita pusė atkuria galiojantį duomenų kanalo SDP. Jei suspausti nepavyksta – visas SDP suspaudžiamas deflate-raw.
   STUN (numatytai įjungtas) naudojamas tik viešam adresui sužinoti; žaidimo duomenys per jį neina. TURN nenaudojamas.

   API:  IQ_P2P.ui(konteineris, {role:'host'|'guest', target, invite, onConnected(conn), onCancel}) -> {destroy()}
         conn.send(obj) · conn.on(fn) · conn.onState(fn: 'open'|'stalled'|'closed') · conn.onClose(fn) · conn.close()
         IQ_P2P.takeInvite(target) – kvietimas iš nuorodos (#p2p=<target>.<kodas>), jei puslapis atidarytas juo. */
(function(){
'use strict';
const W = window;
const supported = typeof W.RTCPeerConnection === 'function';
const STUN_URLS = ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'];
const GATHER_MS = 3000, CONNECT_MS = 20000, STALL_MS = 5000, DEAD_MS = 45000, HB_MS = 1000;
const OPT_KEY = 'iq-p2p-v1', MSG_KEY = 'iq-p2p-msg', LAST_KEY = 'iq-p2p-ans';

function getOpts(){ try{ return JSON.parse(localStorage.getItem(OPT_KEY)) || {}; }catch(e){ return {}; } }
function setOpts(o){ try{ localStorage.setItem(OPT_KEY, JSON.stringify(Object.assign(getOpts(), o))); }catch(e){} }
function iceServers(local){ return local ? [] : [{urls: (W.IQ_P2P_STUN || STUN_URLS).slice()}]; }

/* ---------------- baitai ---------------- */
const b64e = u8 => { let s=''; for(const b of u8) s+=String.fromCharCode(b); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
const b64d = t => { t=t.replace(/-/g,'+').replace(/_/g,'/'); while(t.length%4) t+='='; const s=atob(t); return Uint8Array.from(s, c=>c.charCodeAt(0)); };
const utf8e = s => new TextEncoder().encode(s), utf8d = u => new TextDecoder().decode(u);
const randHex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b=>b.toString(16).padStart(2,'0')).join('');

/* ---------------- SDP ---------------- */
const SETUP = ['actpass','active','passive'];
const TYP = ['host','srflx','prflx','relay'];
const UUID_RE = /^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\.local$/i;
const V4_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
function parseSdp(sdp){
  const o = {cands:[], m:0};
  for(const l of String(sdp).split(/\r?\n/)){
    let x;
    if((x=/^m=(\S+)/.exec(l))){ o.m++; o.mtype=x[1]; }
    else if((x=/^a=ice-ufrag:(\S+)/.exec(l))) o.ufrag=x[1];
    else if((x=/^a=ice-pwd:(\S+)/.exec(l))) o.pwd=x[1];
    else if((x=/^a=fingerprint:(\S+) ([0-9A-Fa-f:]+)/.exec(l))){ if(x[1].toLowerCase()==='sha-256') o.fp=x[2]; else o.fpOther=true; }
    else if((x=/^a=setup:(\w+)/.exec(l))) o.setup=x[1];
    else if((x=/^a=mid:(\S+)/.exec(l))) o.mid=x[1];
    else if((x=/^a=sctp-port:(\d+)/.exec(l))) o.sctp=+x[1];
    else if((x=/^a=candidate:\S+ (\d+) (\S+) \d+ (\S+) (\d+) typ (\S+)/.exec(l))){
      if(x[1]==='1' && x[2].toLowerCase()==='udp' && TYP.includes(x[5])) o.cands.push({addr:x[3], port:+x[4], typ:x[5]});
    }
  }
  return o;
}
function ipv6Bytes(a){
  if(!/^[0-9a-f:]+$/i.test(a) || a.split('::').length>2) return null;
  const [l, r] = a.split('::'); const L=l? l.split(':') : [], R=r!==undefined && r? r.split(':') : [];
  const fill = a.includes('::') ? 8-L.length-R.length : 0; if(fill<0 || (!a.includes('::') && L.length!==8)) return null;
  const g=[...L, ...Array(fill).fill('0'), ...R]; if(g.length!==8) return null;
  const out=[]; for(const s of g){ if(!/^[0-9a-f]{1,4}$/i.test(s)) return null; const v=parseInt(s,16); out.push(v>>8, v&255); }
  return out;
}
const ipv6Str = b => { const g=[]; for(let i=0;i<16;i+=2) g.push(((b[i]<<8)|b[i+1]).toString(16)); return g.join(':'); };
function sdpOk(p){
  return p.m===1 && p.mtype==='application' && p.mid==='0' && (p.sctp===undefined || p.sctp===5000) && !p.fpOther &&
    p.ufrag && p.pwd && /^[\x21-\x7e]{1,255}$/.test(p.ufrag+p.pwd) && p.ufrag.length<256 && p.pwd.length<256 &&
    p.fp && p.fp.split(':').length===32 && SETUP.includes(p.setup);
}
function buildSdp(p){
  const L=['v=0', 'o=- '+(Math.floor(Math.random()*1e15)+1)+' 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'a=msid-semantic: WMS',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0'];
  p.cands.forEach((c,i)=>{
    const tp={host:126, prflx:110, srflx:100, relay:0}[c.typ];
    L.push(`a=candidate:${i+1} 1 udp ${tp*16777216 + (65535-i)*256 + 255} ${c.addr} ${c.port} typ ${c.typ}` + (c.typ==='host'? '' : ' raddr 0.0.0.0 rport 0') + ' generation 0');
  });
  if(p.cands.length) L.push('a=end-of-candidates');
  L.push('a=ice-ufrag:'+p.ufrag, 'a=ice-pwd:'+p.pwd, 'a=fingerprint:sha-256 '+p.fp.toUpperCase(), 'a=setup:'+p.setup, 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144');
  return L.join('\r\n')+'\r\n';
}
/* Suspaustas formatas: [1][vėliavos][sid 4][ufrag][pwd][antspaudas 32][n][kandidatai…] */
function packCompact(k, sid, local, sdp){
  const p=parseSdp(sdp); if(!sdpOk(p)) throw new Error('sdp');
  const out=[1, (k==='a'?1:0) | (SETUP.indexOf(p.setup)<<1) | (local?8:0)];
  for(let i=0;i<4;i++) out.push(parseInt(sid.substr(i*2,2),16));
  const str = s=>{ const b=utf8e(s); if(b.length>255) throw new Error('len'); out.push(b.length, ...b); };
  str(p.ufrag); str(p.pwd);
  for(const x of p.fp.split(':')) out.push(parseInt(x,16));
  const seen=new Set(), cs=[];
  for(const c of p.cands.slice().sort((a,b)=>TYP.indexOf(a.typ)-TYP.indexOf(b.typ))){ const key=c.addr+' '+c.port; if(!seen.has(key) && c.port>0 && c.port<65536){ seen.add(key); cs.push(c); } }
  const keep=cs.slice(0,10).map(c=>({...c}));
  out.push(keep.length);
  for(const c of keep){
    const t=TYP.indexOf(c.typ); let m, bytes;
    if((m=V4_RE.exec(c.addr)) && m.slice(1).every(x=>+x<256)){ bytes=m.slice(1).map(Number); out.push(t|0<<2); }
    else if((m=UUID_RE.exec(c.addr))){ bytes=[]; const hx=m.slice(1).join('').toLowerCase(); for(let i=0;i<32;i+=2) bytes.push(parseInt(hx.substr(i,2),16)); c.addr=c.addr.toLowerCase(); out.push(t|2<<2); }
    else if((bytes=ipv6Bytes(c.addr))){ c.addr=ipv6Str(bytes); out.push(t|1<<2); }
    else { const b=utf8e(c.addr); if(b.length>255) continue; bytes=[b.length, ...b]; out.push(t|3<<2); }
    out.push(...bytes, c.port>>8, c.port&255);
  }
  const res = {k, sid, local, sdp:buildSdp({...p, cands:keep})};
  return {bytes:Uint8Array.from(out), check:res};
}
function unpackCompact(u){
  let i=0; const rd=()=>{ if(i>=u.length) throw new Error('short'); return u[i++]; };
  if(rd()!==1) throw new Error('ver');
  const fl=rd(); const k=fl&1?'a':'o', setup=SETUP[(fl>>1)&3], local=!!(fl&8); if(!setup) throw new Error('setup');
  let sid=''; for(let j=0;j<4;j++) sid+=rd().toString(16).padStart(2,'0');
  const str=()=>{ const n=rd(); if(i+n>u.length) throw new Error('short'); const s=utf8d(u.subarray(i,i+n)); i+=n; return s; };
  const ufrag=str(), pwd=str();
  const fp=[]; for(let j=0;j<32;j++) fp.push(rd().toString(16).padStart(2,'0').toUpperCase());
  const n=rd(), cands=[];
  for(let j=0;j<n;j++){
    const t=rd(), typ=TYP[t&3], f=(t>>2)&3; let addr;
    if(f===0){ addr=[rd(),rd(),rd(),rd()].join('.'); }
    else if(f===1){ const b=[]; for(let q=0;q<16;q++) b.push(rd()); addr=ipv6Str(b); }
    else if(f===2){ let hx=''; for(let q=0;q<16;q++) hx+=rd().toString(16).padStart(2,'0'); addr=`${hx.slice(0,8)}-${hx.slice(8,12)}-${hx.slice(12,16)}-${hx.slice(16,20)}-${hx.slice(20)}.local`; }
    else addr=str();
    const port=(rd()<<8)|rd();
    cands.push({addr, port, typ});
  }
  if(i!==u.length) throw new Error('trailing');
  return {k, sid, local, sdp:buildSdp({ufrag, pwd, fp:fp.join(':'), setup, cands})};
}
async function deflate(u8, mode){
  const s=new Blob([u8]).stream().pipeThrough(mode==='d'? new DecompressionStream('deflate-raw') : new CompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
const hasZ = typeof W.CompressionStream==='function' && typeof W.DecompressionStream==='function';
/* Kodas: 'C' + suspaustas | 'Z' + deflate(JSON) | 'J' + JSON (base64url). Kvietimo nuorodoje prieš kodą – tikslas ir taškas. */
async function encode(o, force){
  if(force!=='full'){
    try{
      const {bytes, check} = packCompact(o.k, o.sid, o.local, o.sdp);
      const back = unpackCompact(bytes);
      if(JSON.stringify(parseSdp(back.sdp))===JSON.stringify(parseSdp(check.sdp)) && back.k===o.k && back.sid===o.sid) return 'C'+b64e(bytes);
    }catch(e){}
  }
  const js = utf8e(JSON.stringify({k:o.k, s:o.sid, l:o.local?1:0, sdp:o.sdp}));
  if(hasZ) return 'Z'+b64e(await deflate(js));
  return 'J'+b64e(js);
}
function extract(text){
  let t=String(text||'').trim();
  const m=/#p2pa?=([^\s#]+)/.exec(t); if(m) t=m[1];
  t=t.replace(/\s+/g,'');
  let target='';
  const dot=t.lastIndexOf('.'); if(dot>=0){ target=t.slice(0,dot); t=t.slice(dot+1); }
  return {target, code:t};
}
async function decode(text){
  const {target, code} = extract(text);
  if(!/^[CZJ][A-Za-z0-9_-]{8,}$/.test(code)) throw new Error('format');
  const body=b64d(code.slice(1));
  let o;
  if(code[0]==='C') o=unpackCompact(body);
  else {
    const js=JSON.parse(utf8d(code[0]==='Z'? await deflate(body,'d') : body));
    if(!js || (js.k!=='o' && js.k!=='a') || typeof js.sdp!=='string' || typeof js.s!=='string') throw new Error('json');
    o={k:js.k, sid:js.s, local:!!js.l, sdp:js.sdp};
  }
  o.target=target; return o;
}

/* ---------------- ryšys ---------------- */
const live=new Set();
function wrap(pc, dc, role){
  const ons=new Set(), closes=new Set(), states=new Set(), early=[];   // early: žinutės, atėjusios prieš pirmą gavėją
  let closed=false, why='', last=Date.now(), state='open';
  const setState = s=>{ if(s===state) return; state=s; states.forEach(f=>{ try{ f(s); }catch(e){ console.error(e); } }); };
  const conn={
    role,
    get state(){ return state; },
    get closed(){ return closed; },
    send(o){ if(closed || dc.readyState!=='open') return false; try{ dc.send(JSON.stringify(o)); return true; }catch(e){ return false; } },
    on(f){ const first=!ons.size; ons.add(f); if(first && early.length){ const q=early.splice(0); queueMicrotask(()=>q.forEach(m=>{ try{ f(m); }catch(err){ console.error(err); } })); } return ()=>ons.delete(f); },
    onState(f){ states.add(f); return ()=>states.delete(f); },
    onClose(f){ if(closed){ queueMicrotask(()=>f(why)); return ()=>{}; } closes.add(f); return ()=>closes.delete(f); },
    close(){ finish('local'); },
    _pc:pc, _dc:dc
  };
  dc.onmessage = e=>{
    last=Date.now(); if(state==='stalled') setState('open');
    let m; try{ m=JSON.parse(e.data); }catch(x){ return; }
    if(m && m._==='hb') return;
    if(m && m._==='bye'){ finish('remote'); return; }
    if(!ons.size){ if(early.length<200) early.push(m); return; }
    ons.forEach(f=>{ try{ f(m); }catch(err){ console.error(err); } });
  };
  dc.onclose = ()=>finish('closed');
  pc.addEventListener('connectionstatechange', ()=>{ if(pc.connectionState==='failed' || pc.connectionState==='closed') finish(pc.connectionState); });
  const hb=setInterval(()=>{
    if(closed) return;
    try{ if(dc.readyState==='open') dc.send('{"_":"hb"}'); }catch(e){}
    const idle=Date.now()-last;
    if(idle>DEAD_MS) finish('timeout');
    else if(idle>STALL_MS) setState('stalled');
  }, HB_MS);
  function finish(w){
    if(closed) return; closed=true; why=w; clearInterval(hb); live.delete(conn);
    if(w==='local'){ try{ dc.send('{"_":"bye"}'); }catch(e){} }
    setTimeout(()=>{ try{ dc.close(); }catch(e){} try{ pc.close(); }catch(e){} }, w==='local'? 150 : 0);
    setState('closed');
    closes.forEach(f=>{ try{ f(w); }catch(e){ console.error(e); } });
  }
  live.add(conn);
  return conn;
}
W.addEventListener('pagehide', ()=>{ live.forEach(c=>c.close()); });
function gather(pc, ms){
  return new Promise(res=>{
    if(pc.iceGatheringState==='complete') return res();
    const t=setTimeout(res, ms);
    pc.addEventListener('icegatheringstatechange', ()=>{ if(pc.iceGatheringState==='complete'){ clearTimeout(t); res(); } });
  });
}
function opened(dc){ return new Promise(res=>{ if(dc.readyState==='open') res(dc); else dc.addEventListener('open', ()=>res(dc)); }); }
async function makeOffer(local){
  const pc=new RTCPeerConnection({iceServers:iceServers(local)});
  const dc=pc.createDataChannel('iq', {ordered:true});
  await pc.setLocalDescription(await pc.createOffer());
  await gather(pc, GATHER_MS);
  const sid=randHex(4);
  const code=await encode({k:'o', sid, local, sdp:pc.localDescription.sdp});
  return {pc, dc, sid, code, local, cands:parseSdp(pc.localDescription.sdp).cands.length};
}
async function makeAnswer(offer, local){
  const pc=new RTCPeerConnection({iceServers:iceServers(local)});
  const chan=new Promise(res=>{ pc.ondatachannel=e=>res(e.channel); });
  await pc.setRemoteDescription({type:'offer', sdp:offer.sdp});
  await pc.setLocalDescription(await pc.createAnswer());
  await gather(pc, GATHER_MS);
  const code=await encode({k:'a', sid:offer.sid, local, sdp:pc.localDescription.sdp});
  return {pc, chan, code, cands:parseSdp(pc.localDescription.sdp).cands.length};
}

/* ---------------- nuorodos ir perdavimas tarp kortelių ---------------- */
const base = ()=> location.href.split('#')[0].split('?')[0];
const offerLink = (target, code)=> base()+'#p2p='+target+'.'+code;
const answerLink = code=> base()+'#p2pa='+code;
const seen=new Set(), waiters=new Set(), acks=new Map();
const CH = typeof W.BroadcastChannel==='function' ? new BroadcastChannel('iq-p2p') : null;
function post(m){
  if(CH) try{ CH.postMessage(m); }catch(e){}
  try{ localStorage.setItem(MSG_KEY, JSON.stringify(m)); localStorage.removeItem(MSG_KEY); }catch(e){}
}
function inbox(m){
  if(!m || !m.id || seen.has(m.id+m.t)) return; seen.add(m.id+m.t);
  if(m.t==='ack'){ const f=acks.get(m.id); if(f) f(); return; }
  if(m.t==='ans') for(const w of waiters) if(w.sid===m.sid){ post({t:'ack', id:m.id}); w.fn(m.code); return; }
}
if(CH) CH.onmessage = e=>inbox(e.data);
W.addEventListener('storage', e=>{ if(e.key===MSG_KEY && e.newValue){ try{ inbox(JSON.parse(e.newValue)); }catch(x){} } });
function waitAnswer(sid, fn){
  const w={sid, fn}; waiters.add(w);
  const check=()=>{ // jei žinutė pražuvo (kortelė buvo užšaldyta), atsakymas paliktas saugykloje
    if(document.visibilityState!=='visible' || !waiters.has(w)) return;
    try{ const a=JSON.parse(localStorage.getItem(LAST_KEY)||'null'); if(a && a.sid===sid && Date.now()-a.at<15*60e3){ localStorage.removeItem(LAST_KEY); fn(a.code); } }catch(e){}
  };
  document.addEventListener('visibilitychange', check); W.addEventListener('focus', check);
  return ()=>{ waiters.delete(w); document.removeEventListener('visibilitychange', check); W.removeEventListener('focus', check); };
}
function handOff(sid, code, ms){
  const id=randHex(6);
  try{ localStorage.setItem(LAST_KEY, JSON.stringify({sid, code, at:Date.now()})); }catch(e){}
  return new Promise(res=>{
    const t=setTimeout(()=>{ acks.delete(id); res(false); }, ms||1500);
    acks.set(id, ()=>{ clearTimeout(t); acks.delete(id); try{ localStorage.removeItem(LAST_KEY); }catch(e){} res(true); });
    post({t:'ans', id, sid, code});
  });
}

/* Puslapio atidarymas nuoroda: kvietimas -> į tikslinį puslapį; atsakymas -> perduodamas laukiančiai kortelei. */
let PENDING=null, LANDING=null;
function landing(){
  const m=/^#p2p(a?)=([^#]+)$/.exec(location.hash); if(!m) return;
  if(m[1]){ LANDING={code:extract(m[2]).code}; history.replaceState(null, '', '#p2p-atsakymas'); }
  else { const x=extract(m[2]); PENDING={target:x.target, code:x.code, at:Date.now()}; history.replaceState(null, '', '#'+(x.target||'')); }
}
landing();
W.addEventListener('hashchange', ()=>{ if(/^#p2pa?=/.test(location.hash)){ landing(); W.dispatchEvent(new HashChangeEvent('hashchange')); } }, true);
function takeInvite(target){ if(PENDING && PENDING.target===target){ const p=PENDING; PENDING=null; return p.code; } return null; }
function hasInvite(target){ return !!(PENDING && PENDING.target===target); }

/* ---------------- QR nuskaitymas (BarcodeDetector, jei naršyklė jį turi) ---------------- */
const canScan = ()=> typeof W.BarcodeDetector==='function' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
function scanner(box, onText){
  const {h}=W.IQ; let stream=null, alive=true, tm=0;
  const video=h('video',{playsinline:true, muted:true, class:'p2p-video'});
  const msg=h('p',{class:'note'},'Nukreipk kamerą į draugo QR kodą…');
  const stop=()=>{ alive=false; clearTimeout(tm); if(stream) stream.getTracks().forEach(t=>t.stop()); wrapEl.remove(); };
  const wrapEl=h('div',{class:'p2p-scan'}, video, msg, h('button',{type:'button', class:'btn alt', onclick:stop},'Atšaukti'));
  add(box, wrapEl);
  (async()=>{
    try{
      const det=new BarcodeDetector({formats:['qr_code']});
      stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}, audio:false});
      if(!alive){ stream.getTracks().forEach(t=>t.stop()); return; }
      video.srcObject=stream; await video.play();
      const loop=async()=>{ if(!alive) return; try{ const r=await det.detect(video); const v=r.find(x=>/#p2pa?=|^[CZJ][A-Za-z0-9_-]+$/.test(x.rawValue)); if(v){ stop(); onText(v.rawValue); return; } }catch(e){} tm=setTimeout(loop, 250); };
      loop();
    }catch(e){ msg.textContent='Kameros atidaryti nepavyko (gal neleidai naudotis kamera). Nuskaityk QR kodą telefono kameros programa arba įklijuok kodą.'; }
  })();
  return stop;
}

/* ---------------- tekstai ---------------- */
const HELP = `<p><b>Kaip tai veikia.</b> Telefonai susijungia tiesiogiai (WebRTC). Kvietimas ir atsakymas – tai tik adresų ir šifravimo raktų aprašas; žaidimo ėjimai ir atsakymai keliauja tiesiai iš vieno telefono į kitą, užšifruoti. Paskyrų nereikia, žaidimų serverio nėra.</p>
<p><b>STUN.</b> Kad telefonai rastų vienas kitą skirtinguose tinkluose, naršyklė paklausia viešo STUN serverio (Google, Cloudflare), koks yra jos viešas adresas. Per jį neina jokie žaidimo duomenys, bet jis mato tavo IP adresą. Pažymėjus „Tik vietinis tinklas“, joks serveris nenaudojamas – tada abu telefonai turi būti tame pačiame tinkle.</p>
<p><b>Kur dažniausiai veikia:</b> abu telefonai prisijungę prie to paties namų „Wi-Fi“; vienas telefonas įjungia asmeninį prieigos tašką, o kitas prie jo prisijungia; dažnai – ir skirtinguose namų tinkluose.</p>
<p><b>Kur gali neveikti be tarpinio (TURN) serverio:</b></p>
<ul><li>mobilieji duomenys: daugelis operatorių naudoja bendrą (CGNAT) arba „simetrinį“ adresų vertimą – ypač kai abu telefonai naudoja skirtingų operatorių mobilųjį internetą;</li>
<li>įmonių, mokyklų, viešbučių tinklai, kurie blokuoja UDP ar tiesioginius ryšius tarp įrenginių;</li>
<li>svečių „Wi-Fi“ su klientų izoliacija – net jei sėdite tame pačiame kambaryje;</li>
<li>kai kurie VPN ir „privataus perdavimo“ režimai;</li>
<li>pažymėtas „Tik vietinis tinklas“, kai telefonai skirtinguose tinkluose.</li></ul>
<p>Tokiais atvejais padėtų tik tarpinis TURN serveris (pvz., savo „coturn“ arba mokama TURN paslauga), per kurį keliautų duomenys – bet tai jau serveris, o šioje versijoje jo sąmoningai nėra. Paprasčiausia išeitis: prisijunkite prie to paties „Wi-Fi“ arba vieno telefono prieigos taško, arba žaiskite viename telefone.</p>`;
const FAIL = 'Nepavyko užmegzti ryšio. Dažniausios priežastys: telefonai skirtinguose tinkluose, kurie neleidžia tiesioginio ryšio (mobilieji duomenys, mokyklos ar įmonės „Wi-Fi“, svečių tinklas su izoliacija), įjungtas VPN arba pažymėtas „Tik vietinis tinklas“, kai telefonai ne tame pačiame tinkle. Pabandykite abu prisijungti prie to paties „Wi-Fi“ arba prie vieno telefono asmeninio prieigos taško.';

const CSS = `
.p2p{display:flex;flex-direction:column;gap:10px}
.p2p h3{margin:0;font-size:18px}
.p2p .p2p-step{font-weight:700;margin:4px 0 0}
.p2p-qr{background:#fff;border-radius:12px;padding:6px;width:min(100%,300px);align-self:center;line-height:0;box-shadow:0 2px 10px rgba(0,0,0,.12)}
.p2p-qr svg{width:100%;height:auto;display:block}
.p2p-row{display:flex;flex-wrap:wrap;gap:8px}
.p2p-row .btn{flex:1 1 140px}
.p2p-in{display:flex;gap:8px}.p2p-in input{flex:1;min-width:0;padding:10px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);min-height:44px;font:16px ui-monospace,monospace}
.p2p-code{width:100%;min-height:70px;font:12px/1.35 ui-monospace,monospace;word-break:break-all;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);padding:8px}
.p2p-st{padding:10px 12px;border-radius:10px;background:var(--card2);font-weight:600}
.p2p-st.ok{background:color-mix(in srgb,var(--good) 16%,var(--card));border:1px solid var(--good)}
.p2p-st.err{background:color-mix(in srgb,var(--bad) 13%,var(--card));border:1px solid var(--bad);font-weight:500}
.p2p-tg{display:flex;gap:10px;align-items:center;min-height:44px;font-weight:600;cursor:pointer}
.p2p-tg input{width:22px;height:22px;flex:none;accent-color:var(--brand)}
.p2p details summary{cursor:pointer;font-weight:600;min-height:32px}
.p2p-help{font-size:14px;line-height:1.45}.p2p-help ul{padding-left:20px;margin:4px 0}
.p2p-scan{display:flex;flex-direction:column;gap:8px}.p2p-video{width:100%;max-height:50vh;background:#000;border-radius:10px}
.p2p-land{max-width:560px;margin:30px auto;padding:0 16px}`;

const add=(el, ...k)=>el.append(...k.flat().filter(x=>x!=null && x!==false));
function copyText(t, btn){
  const done=()=>{ if(btn){ const o=btn.textContent; btn.textContent='Nukopijuota ✓'; setTimeout(()=>{ btn.textContent=o; }, 1600); } };
  if(navigator.clipboard && W.isSecureContext) navigator.clipboard.writeText(t).then(done, ()=>fallback());
  else fallback();
  function fallback(){ const ta=document.createElement('textarea'); ta.value=t; ta.style.position='fixed'; ta.style.opacity='0'; document.body.append(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){} ta.remove(); }
}
function shareBlock(link, code, what){
  const {h}=W.IQ;
  const qr=h('div',{class:'p2p-qr', html:W.IQ_QR? W.IQ_QR.svg(link, {label:what+' (QR kodas)'}) : ''});
  const cp=h('button',{type:'button', class:'btn p2p-copy', onclick:()=>copyText(link, cp)},'Kopijuoti nuorodą');
  const sh=navigator.share? h('button',{type:'button', class:'btn alt', onclick:()=>{ navigator.share({title:'Proto treniruoklis', text:what, url:link}).catch(()=>{}); }},'Dalintis…') : null;
  const ta=h('textarea',{class:'p2p-code', readonly:true, 'aria-label':what+' – nuoroda'}); ta.value=link;
  const det=h('details',null, h('summary',null,'Rodyti nuorodą tekstu'), ta);
  return [qr, h('div',{class:'p2p-row'}, cp, sh), det];
}
function fileNote(){
  return location.protocol==='file:' ? W.IQ.h('p',{class:'note'},'Puslapis atidarytas iš failo, todėl nuoroda kitame telefone neatsidarys. Nusiųsk draugui kodą tekstu arba paleisk puslapį per svetainę (žr. README).') : null;
}

/* ---------------- poravimo langas ---------------- */
function ui(box, o){
  const {h, css}=W.IQ; css('p2p', CSS);
  const role=o.role, target=o.target||'';
  let alive=true, cur=null, stopWait=null, stopScan=null, timers=[], gen=0;
  const T=(ms,f)=>{ const t=setTimeout(()=>{ if(alive) f(); }, ms); timers.push(t); return t; };
  const root=h('div',{class:'p2p', role:'region', 'aria-label':'Tiesioginis ryšys'});
  box.append(root);
  function cleanupPc(){ if(stopWait){ stopWait(); stopWait=null; } if(stopScan){ stopScan(); stopScan=null; } if(cur && !cur.done){ try{ cur.pc.close(); }catch(e){} } cur=null; timers.forEach(clearTimeout); timers=[]; }
  function destroy(){ alive=false; cleanupPc(); root.remove(); }
  const status=h('div',{class:'p2p-st', role:'status', 'aria-live':'polite'});
  const setSt=(t, cls)=>{ status.className='p2p-st'+(cls?' '+cls:''); status.textContent=t; };
  const help=h('details',{class:'p2p-help'}, h('summary',null,'Kada gali neveikti?'), h('div',{html:HELP}));
  const localTg=()=>{ const cb=h('input',{type:'checkbox'}); cb.checked=!!getOpts().local;
    cb.onchange=()=>{ setOpts({local:cb.checked}); restart(); };
    return h('label',{class:'p2p-tg'}, cb, 'Tik vietinis tinklas (be jokio serverio)'); };
  const cancelBtn = o.onCancel? h('button',{type:'button', class:'btn alt', onclick:()=>{ destroy(); o.onCancel(); }},'Atšaukti') : null;
  function connected(dc){
    if(!alive || !cur) return;
    cur.done=true; const conn=wrap(cur.pc, dc, role); cleanupPc();
    setSt('Prisijungta!', 'ok');
    T(0,()=>{}); // nieko
    const f=o.onConnected; alive=false; root.remove(); if(f) f(conn);
  }
  function fail(text, retry){
    setSt(text, 'err');
    if(retry && !root.querySelector('.p2p-retry')) status.after(h('div',{class:'p2p-row p2p-retry'}, h('button',{type:'button', class:'btn', onclick:restart},'Bandyti dar kartą')));
  }
  function errText(e){
    const s=String(e&&e.message||e);
    if(s==='format' || s==='json' || /short|ver|trailing|setup|atob|base64|character/i.test(s)) return 'Kodas neatpažintas. Patikrink, ar nukopijavai visą nuorodą.';
    return 'Nepavyko apdoroti kodo ('+s.slice(0,60)+').';
  }
  /* ---- šeimininkas ---- */
  async function host(){
    const my=++gen; cleanupPc(); root.textContent='';
    const local=!!getOpts().local;
    add(root, h('h3',null, o.title||'Pakviesk draugą'), localTg(), status);
    setSt('Ruošiamas kvietimas…');
    let off;
    try{ off=await makeOffer(local); }catch(e){ if(my===gen) fail('Šioje naršyklėje nepavyko sukurti ryšio: '+String(e&&e.message||e).slice(0,80), true); return; }
    if(!alive || my!==gen){ try{ off.pc.close(); }catch(e){} return; }
    cur=off;
    if(!off.cands){ fail(local? 'Nerasta jokio vietinio tinklo adreso. Prisijunk prie „Wi-Fi“ arba atžymėk „Tik vietinis tinklas“.' : 'Nerasta jokio tinklo adreso. Patikrink interneto ryšį.', true); return; }
    const link=offerLink(target, off.code);
    setSt('Kvietimas paruoštas. Laukiama draugo atsakymo…');
    const ans=h('input',{type:'text', inputmode:'url', autocomplete:'off', spellcheck:'false', placeholder:'Atsakymo nuoroda ar kodas', 'aria-label':'Draugo atsakymo nuoroda ar kodas'});
    const go=h('button',{type:'button', class:'btn p2p-accept', onclick:()=>accept(ans.value)},'Prisijungti');
    ans.addEventListener('keydown', e=>{ if(e.key==='Enter') accept(ans.value); });
    const scanBox=h('div');
    add(root, 
      h('p',{class:'p2p-step'},'1. Draugas nuskaito šį QR kodą telefono kamera (arba atidaro nuorodą)'),
      ...shareBlock(link, off.code, 'Kvietimas žaisti'), fileNote(),
      h('p',{class:'p2p-step'},'2. Gauk draugo atsakymą'),
      h('p',{class:'note'},'Draugo telefone atsiras atsakymo QR kodas. Nuskaityk jį savo telefono kamera – atsidarys nauja kortelė, kuri perduos atsakymą čia; tada grįžk į šią kortelę. Arba įklijuok draugo atsiųstą atsakymo nuorodą:'),
      h('div',{class:'p2p-in'}, ans, go),
      canScan()? h('div',{class:'p2p-row'}, h('button',{type:'button', class:'btn alt', onclick:()=>{ if(stopScan) stopScan(); stopScan=scanner(scanBox, t=>{ stopScan=null; accept(t); }); }},'Skenuoti kamera čia')) : null,
      scanBox, cancelBtn, help);
    root.querySelector('.p2p-qr').before(status);
    stopWait=waitAnswer(off.sid, code=>accept(code));
    opened(off.dc).then(dc=>{ if(cur===off) connected(dc); });
    async function accept(text){
      if(!alive || cur!==off) return;
      if(off.accepted){ return; }
      let a; try{ a=await decode(text); }catch(e){ fail(errText(e)); return; }
      if(a.k!=='a'){ fail('Tai kvietimo, o ne atsakymo kodas. Draugas turi atidaryti tavo kvietimą, o tau parodyti savo atsakymą.'); return; }
      if(a.sid!==off.sid){ fail('Šis atsakymas skirtas kitam (senesniam) kvietimui. Paprašyk draugo atidaryti dabartinį tavo QR kodą.'); return; }
      try{ off.accepted=true; await off.pc.setRemoteDescription({type:'answer', sdp:a.sdp}); }
      catch(e){ off.accepted=false; fail('Nepavyko pritaikyti atsakymo: '+String(e&&e.message||e).slice(0,80), true); return; }
      if(stopWait){ stopWait(); stopWait=null; }
      setSt('Jungiamasi…');
      T(CONNECT_MS, ()=>{ if(cur===off) fail(FAIL, true); });
    }
  }
  /* ---- svečias ---- */
  async function guest(code){
    const my=++gen; cleanupPc(); root.textContent='';
    add(root, h('h3',null, o.title||'Prisijunk prie draugo'), status);
    if(!code){
      const inp=h('input',{type:'text', inputmode:'url', autocomplete:'off', spellcheck:'false', placeholder:'Kvietimo nuoroda ar kodas', 'aria-label':'Draugo kvietimo nuoroda ar kodas'});
      const nx=()=>{ const v=inp.value.trim(); if(v) guest(v); };
      inp.addEventListener('keydown', e=>{ if(e.key==='Enter') nx(); });
      const scanBox=h('div');
      setSt('Nuskaityk draugo QR kodą telefono kamera (atsidarys nauja kortelė) arba įklijuok jo atsiųstą kvietimo nuorodą:');
      add(root, h('div',{class:'p2p-in'}, inp, h('button',{type:'button', class:'btn p2p-next', onclick:nx},'Toliau')),
        canScan()? h('div',{class:'p2p-row'}, h('button',{type:'button', class:'btn alt', onclick:()=>{ if(stopScan) stopScan(); stopScan=scanner(scanBox, t=>{ stopScan=null; guest(t); }); }},'Skenuoti kamera čia')) : null,
        scanBox, cancelBtn, help);
      return;
    }
    setSt('Ruošiamas atsakymas…');
    let offer, ans;
    try{ offer=await decode(code); }catch(e){ if(my===gen){ fail(errText(e)); add(root, h('div',{class:'p2p-row'}, h('button',{type:'button', class:'btn', onclick:()=>guest(null)},'Įvesti kitą kodą')), cancelBtn); } return; }
    if(offer.k!=='o'){ fail('Tai atsakymo, o ne kvietimo kodas. Jį reikia įklijuoti kvietimą sukūrusiame telefone.'); add(root, h('div',{class:'p2p-row'}, h('button',{type:'button', class:'btn', onclick:()=>guest(null)},'Įvesti kitą kodą'))); return; }
    if(offer.target && target && offer.target!==target){ fail('Šis kvietimas skirtas kitam žaidimui.'); return; }
    const local=offer.local || !!getOpts().local;
    try{ ans=await makeAnswer(offer, local); }catch(e){ if(my===gen) fail('Nepavyko atsakyti į kvietimą: '+String(e&&e.message||e).slice(0,80)+'. Gal kvietimas pasenęs – paprašyk naujo.', true); return; }
    if(!alive || my!==gen){ try{ ans.pc.close(); }catch(e){} return; }
    cur=ans; cur.code0=code;
    const link=answerLink(ans.code);
    setSt('Laukiama, kol draugas nuskaitys tavo atsakymą…');
    add(root, 
      offer.local? h('p',{class:'note'},'Draugas pasirinko „Tik vietinis tinklas“ – abu telefonai turi būti tame pačiame tinkle.') : null,
      h('p',{class:'p2p-step'},'Parodyk šį atsakymo QR kodą draugui'),
      h('p',{class:'note'},'Draugas nuskaito jį savo telefono kamera. Arba nusiųsk jam šią nuorodą – jis ją atidaro arba įklijuoja žaidimo lange.'),
      ...shareBlock(link, ans.code, 'Atsakymas į kvietimą'), fileNote(), cancelBtn, help);
    root.querySelector('.p2p-qr').before(status);
    ans.chan.then(opened).then(dc=>{ if(cur===ans) connected(dc); });
    ans.pc.addEventListener('connectionstatechange', ()=>{ if(cur===ans && ans.pc.connectionState==='connecting') setSt('Jungiamasi…'); if(cur===ans && ans.pc.connectionState==='failed') fail(FAIL, true); });
    T(90000, ()=>{ if(cur===ans) setSt('Vis dar laukiama… Jei draugas jau nuskaitė atsakymą, bet ryšys neužsimezga, gali būti, kad jūsų tinklai neleidžia tiesioginio ryšio – žr. „Kada gali neveikti?“.'); });
  }
  function restart(){ if(!alive) return; const r=root.querySelector('.p2p-retry'); if(r) r.remove(); if(role==='host') host(); else guest(cur&&cur.code0 || o.invite || null); }
  if(!supported){ add(root, h('h3',null,'Tiesioginis ryšys'), status, help); setSt('Ši naršyklė nepalaiko tiesioginio ryšio (WebRTC). Atnaujink naršyklę arba žaiskite viename telefone.', 'err'); return {destroy}; }
  if(role==='host') host(); else guest(o.invite||null);
  return {destroy};
}

/* ---------------- atsakymo kortelė ---------------- */
W.IQ_PAGES = W.IQ_PAGES || {};
W.IQ_PAGES['p2p-atsakymas'] = {title:'Atsakymas perduodamas', render(app){
  const {h, css}=W.IQ; css('p2p', CSS); document.title='Atsakymas · Proto treniruoklis';
  const code=LANDING && LANDING.code; app.textContent='';
  const box=h('div',{class:'panel p2p p2p-land'}); app.append(box);
  if(!code){ add(box, h('h3',null,'Nėra ką perduoti'), h('p',null,'Ši kortelė skirta draugo atsakymui perduoti. '), h('a',{class:'btn', href:'#'},'Į pradžią')); return; }
  const st=h('div',{class:'p2p-st', role:'status'},'Atsakymas perduodamas žaidimo kortelei…');
  add(box, h('h3',null,'Draugo atsakymas'), st);
  decode(code).then(a=>{
    if(a.k!=='a') throw new Error('format');
    return handOff(a.sid, code).then(ok=>{
      if(ok){ st.className='p2p-st ok'; st.textContent='Atsakymas perduotas! Grįžk į kortelę su žaidimu – ryšys užsimezga ten. Šią kortelę gali uždaryti.';
        add(box, h('div',{class:'p2p-row'}, h('button',{type:'button', class:'btn alt', onclick:()=>{ W.close(); }},'Uždaryti šią kortelę'))); }
      else { st.textContent='Grįžk į kortelę, kurioje sukūrei kvietimą – atsakymas bus perduotas, kai ją atidarysi. Jei ten nieko nevyksta (pvz., kamera atidarė kitą naršyklę), nukopijuok šį kodą ir įklijuok jį žaidimo kortelėje:';
        const ta=h('textarea',{class:'p2p-code', readonly:true}); ta.value=answerLink(code);
        const cp=h('button',{type:'button', class:'btn', onclick:()=>copyText(ta.value, cp)},'Kopijuoti');
        add(box, ta, h('div',{class:'p2p-row'}, cp)); }
    });
  }).catch(()=>{ st.className='p2p-st err'; st.textContent='Kodas neatpažintas. Paprašyk draugo parodyti atsakymo QR kodą dar kartą.'; });
}};

/* ---------------- stalo žaidimai dviem telefonais (core.js režimas 'net') ----------------
   gameLink(g, restart) laiko vieną ryšį visam žaidimo puslapiui (per kelias partijas ir persijungimus).
   Šeimininkas (kvietimą sukūręs telefonas) – pusė 0, svečias – pusė 1. Šeimininko būsena yra lemiama:
   nesutapus maišai ar po naujo ryšio jis siunčia visą būsenos kopiją. Žinutės: {_n:'g', m} – žaidimo,
   {_n:'restart'} – nauja partija abiem, {_n:'need'} – svečias prašo kopijos, {_n:'snap', s} – kopija. */
const GCSS = `
.p2p-gbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 8px;margin:0 auto 6px;padding:3px 10px;border-radius:999px;background:var(--card);border:1.5px solid var(--line);font-size:13px;line-height:1.3;max-width:100%}
.p2p-gbar.lost{border-radius:12px;padding:6px 10px}
.p2p-gbar .dot{width:10px;height:10px;border-radius:50%;background:var(--good);flex:none}
.p2p-gbar.lost{background:#b3261e;color:#fff;border-color:#b3261e}.p2p-gbar.lost .dot{background:#fff}
.p2p-gbar .btn{min-height:36px;padding:6px 12px}
.p2p-gov{position:fixed;inset:0;z-index:60;background:color-mix(in srgb,var(--bg) 94%,transparent);overflow:auto;padding:12px}
.p2p-gov .panel{max-width:520px;margin:0 auto}
.p2p-gpair{max-width:560px;margin:0 auto}
.p2p-gchoice{display:flex;flex-wrap:wrap;gap:8px}.p2p-gchoice .btn{flex:1 1 160px}
.p2p-side{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 10px}.p2p-side .note{flex-basis:100%}
.p2p-side .btn{flex:1 1 90px;min-height:44px}.p2p-side .btn.on{background:var(--brand);color:#fff}`;
function gameLink(g, restart){
  const {h, css}=W.IQ; css('p2p', CSS); css('p2pg', GCSS);
  const L={conn:null, role:null, side:null, pref:'0', hostSide:0, waitHello:false, started:false, live:false, gameH:new Set(), sync:null, bar:null, pairUi:null, ov:null, dead:false, snapsIn:0, snapsOut:0};
  W.IQ_P2P._game=L;   // testams
  const SIDES=g.netSides||['1 pusė','2 pusė'];
  let invite=takeInvite(g.id);
  const onHash=()=>{ if(decodeURIComponent(location.hash.slice(1))!==g.id) destroy(); };
  W.addEventListener('hashchange', onHash);
  function destroy(){ if(L.dead) return; L.dead=true; W.removeEventListener('hashchange', onHash); if(L.pairUi) L.pairUi.destroy(); if(L.ov) L.ov.remove(); if(L.conn) L.conn.close(); L.conn=null; }
  function send(o){ return L.conn? L.conn.send(o) : false; }
  function pushSnap(tries){
    if(L.role!=='host' || !L.sync) return;
    const s=L.sync.snap(); if(s==null){ if((tries||0)<40) setTimeout(()=>pushSnap((tries||0)+1), 250); return; }
    if(send({_n:'snap', s})) L.snapsOut++;
  }
  function attach(conn){
    if(L.conn && L.conn!==conn) try{ L.conn.close(); }catch(e){}
    L.conn=conn; L.role=conn.role; L.live=true;
    if(L.role==='host'){ L.side=L.hostSide; } else if(L.side==null){ L.side=1; }
    conn.on(m=>{
      if(!m || conn!==L.conn) return;
      if(m._n==='hello' && L.role==='guest' && (m.side===0 || m.side===1)){
        const was=L.side; L.side=1-m.side;
        if(L.waitHello){ L.waitHello=false; L.remoteStart=true; restart(); } else if(was!==L.side){ L.remoteStart=true; restart(); }
      }
      else if(m._n==='g'){ L.gameH.forEach(f=>{ try{ f(m.m); }catch(e){ console.error(e); } }); }
      else if(m._n==='restart'){ L.remoteStart=true; restart(); }
      else if(m._n==='need') pushSnap();
      else if(m._n==='hi?' && L.role==='host') send({_n:'hello', side:L.hostSide});
      else if(m._n==='snap' && L.role==='guest' && L.sync && m.s){ L.snapsIn++; L.sync.load(m.s); }
    });
    conn.onState(s=>{ if(conn!==L.conn) return; L.live = s==='open'; paintBar(); });
    conn.onClose(()=>{ if(conn!==L.conn) return; L.live=false; paintBar(); });
  }
  function connected(conn){
    const first=!L.started; attach(conn);
    if(L.pairUi){ L.pairUi.destroy(); L.pairUi=null; }
    if(L.ov){ L.ov.remove(); L.ov=null; }
    if(L.role==='host') send({_n:'hello', side:L.hostSide});   // šeimininko pasirinkta pusė – svečiui
    if(L.role==='guest'){ L.waitHello=true; paintWait();   // svečias pradeda tik sužinojęs savo pusę
      const ask=()=>{ if(L.dead || !L.waitHello || L.conn!==conn) return; send({_n:'hi?'}); setTimeout(ask, 1500); }; setTimeout(ask, 1500); return; }
    if(first){ L.remoteStart=true; restart(); }
    else { paintBar(); pushSnap(); }
  }
  function paintBar(){
    const b=L.bar; if(!b || !b.isConnected) return;
    b.textContent=''; b.classList.toggle('lost', !L.live);
    const me=SIDES[L.side]||'';
    if(L.live) b.append(h('i',{class:'dot'}), h('span',null,'Tiesioginis ryšys · tu žaidi: '), h('b',null,me));
    else b.append(h('i',{class:'dot'}), h('b',null,'Ryšys nutrūko.'), h('span',null, L.role==='host'? 'Spausk „Naujas ryšys“ ir leisk draugui nuskaityti naują kodą – partija tęsis.' : 'Paprašyk draugo „Naujas ryšys“ ir nuskaityk jo naują kodą.'),
      h('button',{type:'button', class:'btn alt p2p-recon', onclick:reconnect},'Naujas ryšys'));
  }
  function paintWait(){
    const r=L.bar && L.bar.isConnected ? L.bar : null;
    if(r){ r.textContent='Prisijungta – laukiama, kurią pusę pasirinko draugas…'; }
  }
  function reconnect(){
    if(L.ov) return;
    const box=h('div',{class:'panel'}); L.ov=h('div',{class:'p2p-gov', role:'dialog', 'aria-modal':'true', 'aria-label':'Naujas ryšys'}, box);
    document.body.append(L.ov);
    L.pairUi=ui(box, {role:L.role, target:g.id, title:L.role==='host'? 'Naujas ryšys: tegul draugas nuskaito šį kodą' : 'Naujas ryšys: nuskaityk draugo naują kodą',
      onConnected:c=>{ L.pairUi=null; connected(c); }, onCancel:()=>{ L.pairUi=null; if(L.ov){ L.ov.remove(); L.ov=null; } }});
  }
  /* kai dar neprisijungta: poravimo langas žaidimo vietoje */
  function pair(rootEl){
    rootEl.textContent='';
    const wrapEl=h('div',{class:'panel p2p-gpair'}); rootEl.append(wrapEl);
    const intro=h('p',{class:'note'},'Kiekvienas žaidžia savo telefone. Veikia be paskyrų: telefonai susijungia tiesiogiai. Kvietimą kuriantis renkasi pusę, prisijungusiam atitenka kita. Kai kuriuose tinkluose (pvz., mobilieji duomenys, mokyklos ar svečių „Wi-Fi“) gali nepavykti – patikimiausia, kai abu telefonai tame pačiame „Wi-Fi“.');
    const prefs=[['0',SIDES[0]],['1',SIDES[1]],['r','Atsitiktinai']];
    const side=h('div',{class:'p2p-side', role:'radiogroup', 'aria-label':'Tavo pusė, jei kuri kvietimą'}, h('span',{class:'note'},'Tavo pusė (kuriant kvietimą):'),
      ...prefs.map(([v,t])=>{ const b=h('button',{type:'button', class:'btn alt'+(L.pref===v?' on':''), role:'radio', 'aria-checked':String(L.pref===v), 'data-v':v, onclick:()=>{ L.pref=v;
        side.querySelectorAll('button').forEach(x=>{ const on=x.dataset.v===v; x.classList.toggle('on',on); x.setAttribute('aria-checked',String(on)); }); }}, t); return b; }));
    const start=role=>{ if(role==='host') L.hostSide = L.pref==='r' ? (Math.random()<.5?0:1) : +L.pref;
      wrapEl.textContent=''; wrapEl.append(h('h3',null,'2 telefonai'));
      L.pairUi=ui(wrapEl, {role, target:g.id, invite:role==='guest'? invite : null, onConnected:c=>{ L.pairUi=null; connected(c); },
        onCancel:()=>{ L.pairUi=null; invite=null; pair(rootEl); }});
      invite=null; };
    if(invite){ start('guest'); return; }
    add(wrapEl, h('h3',null,'2 telefonai (tiesioginis ryšys)'), intro, side, h('div',{class:'p2p-gchoice'},
      h('button',{type:'button', class:'btn p2p-ghost', onclick:()=>start('host')},'Sukurti kvietimą'),
      h('button',{type:'button', class:'btn alt p2p-gguest', onclick:()=>start('guest')},'Turiu kvietimą')));
  }
  /* kiekvienai partijai – naujas api.net */
  function begin(rootEl){
    const remote=L.remoteStart; L.remoteStart=false;
    if(L.started && !remote) send({_n:'restart'});
    L.started=true; L.gameH=new Set(); L.sync=null;
    L.bar=h('div',{class:'p2p-gbar', role:'status'}); rootEl.append(L.bar); paintBar();
    const api={
      side:L.side, role:L.role, names:SIDES,
      send(o){ return send({_n:'g', m:o}); },
      on(f){ L.gameH.add(f); return ()=>L.gameH.delete(f); },
      close(){ destroy(); },
      live(){ return L.live && !!L.conn && !L.conn.closed; },
      sync(snap, load){ L.sync={snap, load}; if(L.role==='host') pushSnap(); },
      desync(){ if(L.role==='guest') send({_n:'need'}); else pushSnap(); }
    };
    return api;
  }
  return {pair, begin, destroy, connected:()=>!!L.conn, get role(){ return L.role; }, _L:L};
}

W.IQ_P2P = {supported, ui, takeInvite, hasInvite, encode, decode, parseSdp, buildSdp, offerLink, answerLink, HELP, FAIL, gameLink,
  standalone: !!W.IQ_STANDALONE, _live:live, makeOffer, makeAnswer, wrap, opened};
})();
