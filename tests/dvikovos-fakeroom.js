// Netikras Claude „room“ (tik presence) – įšvirkščiamas į puslapį. Žinutės keliauja per Node (window.__relay -> kitas puslapis __frIn).
module.exports = function(){
  const myPeer = 'p' + Math.random().toString(36).slice(2,10);
  const rooms = {};
  function mkRoom(name){
    const R = {name, me:{presence:{}, updatedAt:Date.now()}, others:new Map(), subs:new Set(), conn:new Set(), left:false};
    const snap = ()=>Object.freeze([
      Object.freeze({peer:myPeer, by:null, isMe:true, sameTab:true, kind:'viewer', guest:false, presence:Object.freeze({...R.me.presence}), updatedAt:R.me.updatedAt}),
      ...[...R.others].map(([peer,o])=>Object.freeze({peer, by:null, isMe:false, sameTab:false, kind:'viewer', guest:false, presence:Object.freeze({...o.presence}), updatedAt:o.updatedAt}))]);
    R.notify = (ch)=>{ const peers=snap(); R.subs.forEach(f=>queueMicrotask(()=>f({peers, joined:ch.joined||[], left:ch.left||[], updated:ch.updated||[]}))); };
    const send = (m)=>{ if(!R.left) window.__relay(JSON.stringify({...m, room:name, peer:myPeer})); };
    const api = {
      name,
      presence(patch){ for(const k in patch){ if(patch[k]===null) delete R.me.presence[k]; else R.me.presence[k]=JSON.parse(JSON.stringify(patch[k])); }
        if(JSON.stringify(R.me.presence).length>4096) return Promise.reject({code:'invalid_argument'});
        R.me.updatedAt=Date.now(); send({kind:'pres', presence:R.me.presence}); R.notify({updated:[]}); return Promise.resolve(); },
      peers(){ return snap(); },
      onPeers(fn){ R.subs.add(fn); queueMicrotask(()=>fn({peers:snap(), joined:snap(), left:[], updated:[]})); return ()=>R.subs.delete(fn); },
      onConnection(fn){ R.conn.add(fn); queueMicrotask(()=>fn(true)); return ()=>R.conn.delete(fn); },
      connected(){ return true; },
      emit(){ return Promise.reject({code:'not_permitted'}); }, on(){ return ()=>{}; },
      leave(){ send({kind:'leave'}); R.left=true; delete rooms[name]; return Promise.resolve(); }
    };
    R.api=api; R.send=send;
    return R;
  }
  window.__frIn = (json)=>{
    const m=JSON.parse(json); const R=rooms[m.room]; if(!R) return;
    if(m.kind==='pres'){ const had=R.others.has(m.peer); R.others.set(m.peer,{presence:m.presence, updatedAt:Date.now()}); R.notify(had?{updated:[m.peer]}:{joined:[m.peer]}); }
    else if(m.kind==='leave'){ if(R.others.delete(m.peer)) R.notify({left:[m.peer]}); }
    else if(m.kind==='hello'){ R.send({kind:'pres', presence:R.me.presence}); }   // presence siunčiamas naujokams
  };
  window.__frRejoin = ()=>{ for(const k in rooms){ rooms[k].send({kind:'hello'}); rooms[k].send({kind:'pres', presence:rooms[k].me.presence}); } };
  const room = { async join(name){ if(!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(name)) throw {code:'invalid_argument'};
      await new Promise(r=>setTimeout(r,150)); const R=rooms[name]||(rooms[name]=mkRoom(name)); R.send({kind:'hello'}); return R.api; } };
  window.claude = { use: (n)=> new Promise(r=>setTimeout(()=>r(n==='room'?room:null), 300)) };
};
