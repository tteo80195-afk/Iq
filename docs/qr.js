/* QR kodų generatorius (ISO/IEC 18004), parašytas šiam projektui – be išorinių bibliotekų.
   Tik baitų režimas, klaidų taisymo lygiai L ir M (užtenka nuorodoms), versijos 1–40.
   IQ_QR.matrix(text, {ecl:'M'|'L', version, mask}) -> {size, version, ecl, mask, m:[[bool]]}
   IQ_QR.svg(text, opts) -> SVG eilutė (balta paraštė 4 moduliai). Veikia naršyklėje ir Node (testams). */
(function(root){
'use strict';
// [lygis][versija]: klaidų taisymo kodažodžių skaičius bloke ir blokų skaičius
const ECC = {
  L:[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
  M:[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28]};
const BLK = {
  L:[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],
  M:[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49]};
const FMT = {L:1, M:0};

function rawModules(v){
  let r = (16*v+128)*v+64;
  if(v>=2){ const n=Math.floor(v/7)+2; r -= (25*n-10)*n-55; if(v>=7) r -= 36; }
  return r;
}
const dataCodewords = (v, e) => Math.floor(rawModules(v)/8) - ECC[e][v]*BLK[e][v];
function alignPos(v){
  if(v===1) return [];
  const n=Math.floor(v/7)+2, step = v===32 ? 26 : Math.ceil((v*4+4)/(n*2-2))*2;
  const out=[6]; for(let p=v*4+10; out.length<n; p-=step) out.splice(1,0,p);
  return out;
}
/* GF(256), polinomas 0x11D */
function gmul(x, y){ let z=0; for(let i=7;i>=0;i--){ z=(z<<1)^((z>>>7)*0x11D); z^=((y>>>i)&1)*x; } return z&255; }
function rsDivisor(n){
  const r=new Array(n).fill(0); r[n-1]=1; let root=1;
  for(let i=0;i<n;i++){ for(let j=0;j<n;j++){ r[j]=gmul(r[j],root); if(j+1<n) r[j]^=r[j+1]; } root=gmul(root,2); }
  return r;
}
function rsRemainder(data, div){
  const r=new Array(div.length).fill(0);
  for(const b of data){ const f=b^r.shift(); r.push(0); for(let i=0;i<div.length;i++) r[i]^=gmul(div[i],f); }
  return r;
}
function utf8(s){ return typeof TextEncoder!=='undefined' ? Array.from(new TextEncoder().encode(s)) : Array.from(Buffer.from(s,'utf8')); }

function encodeData(bytes, v, e){
  const bits=[]; const put=(val,len)=>{ for(let i=len-1;i>=0;i--) bits.push((val>>>i)&1); };
  put(4,4); put(bytes.length, v<10?8:16); for(const b of bytes) put(b,8);
  const cap=dataCodewords(v,e)*8;
  put(0, Math.min(4, cap-bits.length));
  put(0, (8-bits.length%8)%8);
  for(let p=0xEC; bits.length<cap; p^=0xEC^0x11) put(p,8);
  const out=[]; for(let i=0;i<bits.length;i+=8){ let b=0; for(let j=0;j<8;j++) b=(b<<1)|bits[i+j]; out.push(b); }
  return out;
}
function addEcc(data, v, e){
  const nb=BLK[e][v], el=ECC[e][v], raw=Math.floor(rawModules(v)/8);
  const nShort=nb-raw%nb, shortLen=Math.floor(raw/nb), div=rsDivisor(el);
  const blocks=[]; let k=0;
  for(let i=0;i<nb;i++){
    const dat=data.slice(k, k+shortLen-el+(i<nShort?0:1)); k+=dat.length;
    const ecc=rsRemainder(dat, div); if(i<nShort) dat.push(0);
    blocks.push(dat.concat(ecc));
  }
  const out=[];
  for(let i=0;i<blocks[0].length;i++) for(let j=0;j<blocks.length;j++) if(i!==shortLen-el || j>=nShort) out.push(blocks[j][i]);
  return out;
}
const MASKS = [
  (x,y)=>(x+y)%2===0, (x,y)=>y%2===0, (x,y)=>x%3===0, (x,y)=>(x+y)%3===0,
  (x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0, (x,y)=>x*y%2+x*y%3===0,
  (x,y)=>(x*y%2+x*y%3)%2===0, (x,y)=>((x+y)%2+x*y%3)%2===0];

function build(v, e, cw, mask){
  const n=v*4+17;
  const m=Array.from({length:n},()=>new Array(n).fill(false)), fn=Array.from({length:n},()=>new Array(n).fill(false));
  const set=(x,y,d)=>{ m[y][x]=d; fn[y][x]=true; };
  for(let i=0;i<n;i++){ set(6,i,i%2===0); set(i,6,i%2===0); }
  for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]])
    for(let dy=-4;dy<=4;dy++) for(let dx=-4;dx<=4;dx++){ const x=cx+dx, y=cy+dy; if(x<0||y<0||x>=n||y>=n) continue; const d=Math.max(Math.abs(dx),Math.abs(dy)); set(x,y,d!==2&&d!==4); }
  const ap=alignPos(v), na=ap.length;
  for(let i=0;i<na;i++) for(let j=0;j<na;j++){
    if((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0)) continue;
    for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++) set(ap[i]+dx, ap[j]+dy, Math.max(Math.abs(dx),Math.abs(dy))!==1);
  }
  const fmt=msk=>{
    const d=FMT[e]<<3|msk; let r=d; for(let i=0;i<10;i++) r=(r<<1)^((r>>>9)*0x537);
    const b=(d<<10|r)^0x5412, bit=i=>((b>>>i)&1)===1;
    for(let i=0;i<=5;i++) set(8,i,bit(i));
    set(8,7,bit(6)); set(8,8,bit(7)); set(7,8,bit(8));
    for(let i=9;i<15;i++) set(14-i,8,bit(i));
    for(let i=0;i<8;i++) set(n-1-i,8,bit(i));
    for(let i=8;i<15;i++) set(8,n-15+i,bit(i));
    set(8,n-8,true);
  };
  fmt(0);
  if(v>=7){
    let r=v; for(let i=0;i<12;i++) r=(r<<1)^((r>>>11)*0x1F25);
    const b=v<<12|r;
    for(let i=0;i<18;i++){ const d=((b>>>i)&1)===1, a=n-11+i%3, c=Math.floor(i/3); set(a,c,d); set(c,a,d); }
  }
  // duomenys zigzagu
  let i=0;
  for(let right=n-1; right>=1; right-=2){
    if(right===6) right=5;
    for(let vert=0; vert<n; vert++) for(let j=0;j<2;j++){
      const x=right-j, up=((right+1)&2)===0, y=up? n-1-vert : vert;
      if(!fn[y][x] && i<cw.length*8){ m[y][x]=((cw[i>>>3]>>>(7-(i&7)))&1)===1; i++; }
    }
  }
  const apply=msk=>{ const f=MASKS[msk]; for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(!fn[y][x] && f(x,y)) m[y][x]=!m[y][x]; };
  let best=mask;
  if(best==null){
    let bp=Infinity;
    for(let k=0;k<8;k++){ apply(k); fmt(k); const p=penalty(m); if(p<bp){ bp=p; best=k; } apply(k); }
  }
  apply(best); fmt(best);
  return {size:n, version:v, ecl:e, mask:best, m};
}
function penalty(m){
  const n=m.length; let p=0, dark=0;
  const lines=[]; for(let y=0;y<n;y++){ lines.push(m[y]); } for(let x=0;x<n;x++){ lines.push(m.map(r=>r[x])); }
  for(const L of lines){
    let run=1;
    for(let i=1;i<=n;i++){
      if(i<n && L[i]===L[i-1]) run++;
      else { if(run>=5) p+=3+run-5; run=1; }
    }
    // 1:1:3:1:1 su 4 šviesiais iš vienos pusės
    for(let i=0;i+7<=n;i++){
      if(L[i]&&!L[i+1]&&L[i+2]&&L[i+3]&&L[i+4]&&!L[i+5]&&L[i+6]){
        const before = i-4>=0 ? !L[i-1]&&!L[i-2]&&!L[i-3]&&!L[i-4] : (i===0||[1,2,3,4].every(k=>i-k<0||!L[i-k]));
        const after = i+11<=n ? !L[i+7]&&!L[i+8]&&!L[i+9]&&!L[i+10] : [7,8,9,10].every(k=>i+k>=n||!L[i+k]);
        if(before||after) p+=40;
      }
    }
  }
  for(let y=0;y<n-1;y++) for(let x=0;x<n-1;x++){ const c=m[y][x]; if(c===m[y][x+1]&&c===m[y+1][x]&&c===m[y+1][x+1]) p+=3; }
  for(const r of m) for(const c of r) if(c) dark++;
  const tot=n*n; p += (Math.ceil(Math.abs(dark*20-tot*10)/tot)-1)*10;
  return p;
}
function matrix(text, o){
  o=o||{}; const bytes = Array.isArray(text) ? text : utf8(String(text));
  const pick = e=>{ for(let v=o.version||1; v<=40; v++){ const cap=dataCodewords(v,e)-(v<10?2:3); if(bytes.length<=cap) return v; if(o.version) break; } return 0; };
  let e=o.ecl||'M', v=pick(e);
  if(!o.ecl && (!v || v>9)){ const vl=pick('L'); if(vl && (!v || vl<v)){ e='L'; v=vl; } }
  if(!v) throw new Error('QR: per daug duomenų');
  const cw=addEcc(encodeData(bytes, v, e), v, e);
  return build(v, e, cw, o.mask);
}
function svg(text, o){
  const q=matrix(text, o), n=q.size, Q=4, N=n+2*Q; let d='';
  for(let y=0;y<n;y++){ let x=0; while(x<n){ if(!q.m[y][x]){ x++; continue; } let w=1; while(x+w<n && q.m[y][x+w]) w++; d+=`M${x+Q} ${y+Q}h${w}v1h-${w}z`; x+=w; } }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges" role="img" aria-label="${(o&&o.label)||'QR kodas'}"><rect width="${N}" height="${N}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
const API = {matrix, svg, _penalty:penalty};
if(typeof module!=='undefined' && module.exports) module.exports = API; else root.IQ_QR = API;
})(typeof window!=='undefined' ? window : this);
