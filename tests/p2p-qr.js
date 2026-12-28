// QR generatorius (qr.js) ir kvietimo kodų glaudinimas (p2p.js).
// QR: matricos lyginamos su nepriklausomos bibliotekos (python „qrcode“ 8.x) rezultatais tomis pačiomis versija/lygiu/kauke
// (fiksuota p2p-qr-fixtures.json kaip SHA-1). Kodai: SDP glaudinimas ir atkūrimas tikroje naršyklėje.
const crypto = require('crypto');
const Q = require('../qr.js');
const FX = require('./p2p-qr-fixtures.json');
const { chromium } = require('playwright');
const L = require('./p2p-lib.js');
const T = L.harness(), ok = T.ok;
(async()=>{
  let same = 0, sameV = 0;
  for(const f of FX){
    const q = Q.matrix(f.s, {ecl:f.ecl, mask:f.mask});
    if(q.version===f.v) sameV++;
    const rows = q.m.map(r=>r.map(c=>c?1:0).join('')).join('');
    if(crypto.createHash('sha1').update(rows).digest('hex')===f.sha1) same++;
    else console.log('  nesutampa:', f.v, f.ecl, f.mask, f.s.length);
  }
  ok(sameV===FX.length, `QR versija parenkama kaip etaloninėje bibliotekoje: ${sameV}/${FX.length}`);
  ok(same===FX.length, `QR matricos sutampa su etalonine biblioteka bitas į bitą: ${same}/${FX.length} (versijos ${[...new Set(FX.map(f=>f.v))].join(',')})`);
  // automatinė kaukė: visos 8 galimos, parenkama mažiausia bauda
  const q = Q.matrix('https://pvz.lt/index.html#p2p=dvikovos.C'+'x'.repeat(140));
  ok(q.version<=10 && q.mask>=0 && q.mask<8, `tipinė kvietimo nuoroda telpa į ${q.version} versijos QR (${q.size}×${q.size}, lygis ${q.ecl})`);
  ok(/^<svg[^>]+viewBox="0 0 \d+ \d+"/.test(Q.svg('abc')), 'SVG generuojamas');
  let thrown=false; try{ Q.matrix('x'.repeat(3000)); }catch(e){ thrown=true; } ok(thrown, 'per ilgas tekstas – aiški klaida');

  // kodų glaudinimas naršyklėje
  const S = await L.start(); const b = await chromium.launch(); const p = await b.newPage(); const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
  await p.goto(S.url+'#'); await p.waitForFunction(()=>window.IQ_P2P);
  const r = await p.evaluate(async()=>{
    const P=IQ_P2P, out={};
    const off=await P.makeOffer(true); const d=await P.decode(P.offerLink('dvikovos', off.code));
    const a=P.parseSdp(off.pc.localDescription.sdp), bb=P.parseSdp(d.sdp);
    out.offer = {code:off.code[0], len:off.code.length, k:d.k, sid:d.sid===off.sid, target:d.target, same: a.ufrag===bb.ufrag && a.pwd===bb.pwd && a.fp===bb.fp && a.setup===bb.setup && JSON.stringify(a.cands)===JSON.stringify(bb.cands)};
    // rankinis SDP: IPv4, IPv6, mDNS, srflx, tcp (atmetamas), 2 komponentas (atmetamas)
    const fp=Array.from({length:32},(_,i)=>((i*37+5)&255).toString(16).padStart(2,'0').toUpperCase()).join(':');
    const sdp=['v=0','o=- 1 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0','m=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0',
      'a=candidate:1 1 udp 2113937151 192.168.1.23 50000 typ host generation 0',
      'a=candidate:2 1 udp 2113937151 fe80::1:2ab:ff:fe00:1 50001 typ host generation 0',
      'a=candidate:3 1 udp 2113937151 0a1b2c3d-1111-2222-3333-444455556666.local 50002 typ host generation 0',
      'a=candidate:4 1 udp 1677729535 84.15.1.2 61000 typ srflx raddr 0.0.0.0 rport 0 generation 0',
      'a=candidate:5 1 tcp 1518280447 192.168.1.23 9 typ host tcptype active generation 0',
      'a=candidate:6 2 udp 2113937150 192.168.1.23 50009 typ host generation 0',
      'a=ice-ufrag:Ab3d','a=ice-pwd:0123456789abcdefABCDEF+/','a=fingerprint:sha-256 '+fp,'a=setup:active','a=mid:0','a=sctp-port:5000',''].join('\r\n');
    const c1=await P.encode({k:'a', sid:'0a0b0c0d', local:false, sdp}); const d1=await P.decode(c1); const p1=P.parseSdp(d1.sdp);
    out.manual={fmt:c1[0], len:c1.length, k:d1.k, sid:d1.sid, setup:p1.setup, cands:p1.cands.map(c=>c.addr+' '+c.port+' '+c.typ), fp:p1.fp===fp};
    // nežinomas formatas (pvz., kitas mid) -> visas SDP suglaudinamas deflate-raw
    const odd=sdp.replace('a=mid:0','a=mid:data');
    const c2=await P.encode({k:'o', sid:'01020304', local:true, sdp:odd}); const d2=await P.decode('dvikovos.'+c2);
    out.fallback={fmt:c2[0], same:d2.sdp===odd, local:d2.local, target:d2.target, len:c2.length};
    // klaidos
    out.bad=[]; for(const x of ['', 'C', 'Cabc', 'X'+'A'.repeat(20), 'C'+'A'.repeat(30)]) { try{ await P.decode(x); out.bad.push('ok?'); }catch(e){ out.bad.push('err'); } }
    off.pc.close();
    return out;
  });
  ok(r.offer.code==='C' && r.offer.k==='o' && r.offer.sid && r.offer.target==='dvikovos' && r.offer.same, `tikras pasiūlymas suglaudinamas („C“, ${r.offer.len} simb.) ir atkuriamas be praradimų`);
  ok(r.manual.fmt==='C' && r.manual.k==='a' && r.manual.sid==='0a0b0c0d' && r.manual.setup==='active' && r.manual.fp, 'rankinis SDP: tipas, sid, setup, antspaudas atkurti');
  ok(JSON.stringify(r.manual.cands)===JSON.stringify(['192.168.1.23 50000 host','fe80:0:0:1:2ab:ff:fe00:1 50001 host','0a1b2c3d-1111-2222-3333-444455556666.local 50002 host','84.15.1.2 61000 srflx']), 'kandidatai (IPv4, IPv6, mDNS, srflx) atkurti, TCP ir 2 komponentas praleisti: '+r.manual.cands.join('; '));
  ok(r.fallback.fmt==='Z' && r.fallback.same && r.fallback.local===true && r.fallback.target==='dvikovos', `nestandartinis SDP -> atsarginis deflate-raw formatas („Z“, ${r.fallback.len} simb.), atkuriamas tiksliai`);
  ok(r.bad.every(x=>x==='err'), 'sugadinti kodai atmetami: '+r.bad.join(','));
  ok(!errs.length, 'JS klaidų nėra '+errs.join(' | '));
  await b.close(); S.close(); T.done();
})().catch(e=>{ console.error(e); process.exit(1); });
