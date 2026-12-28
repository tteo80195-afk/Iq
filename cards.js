/* Bendra kortų biblioteka kortų žaidimams: malkos, maišymas, kortos piešimas. */
(function(){
'use strict';
const SUITS = ['♠','♥','♦','♣'];
const SUIT_LT = ['pikų','širdžių','būgnų','kryžių'];
const RANKS = {2:'2',3:'3',4:'4',5:'5',6:'6',7:'7',8:'8',9:'9',10:'10',11:'J',12:'Q',13:'K',14:'A'};
const RANK_LT = {11:'valetas',12:'dama',13:'karalius',14:'tūzas'};
const isRed = c => c.s===1 || c.s===2;

/* malka: lo..14 rangai (52 kortos: lo=2, 36 kortos: lo=6), kiekvienas su unikaliu id */
function deck(lo, copies){
  lo = lo||2; copies = copies||1; const d=[]; let id=0;
  for(let k=0;k<copies;k++) for(let s=0;s<4;s++) for(let r=lo;r<=14;r++) d.push({r, s, id:id++});
  return d;
}
/* maišymas su pasirinktu atsitiktinumo generatoriumi (pvz. IQ.seeded(api.seed)) */
function shuffle(a, rnd){ rnd = rnd||Math.random; for(let i=a.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function label(c){ return RANKS[c.r]+SUITS[c.s]; }
function name(c){ return SUIT_LT[c.s]+' '+(RANK_LT[c.r]||RANKS[c.r]); }

IQ.css('cards', `
.crd{--w:var(--cw,clamp(40px,11.5vw,70px));container:crd/inline-size;width:var(--w);height:calc(var(--w)*1.4);border-radius:calc(var(--w)*.1);
  background:#fdfcf8;color:#1b1f2a;border:1px solid #c9cdd6;box-shadow:0 1px 3px rgba(0,0,0,.25);position:relative;flex:none;
  font-weight:700;user-select:none;-webkit-user-select:none;touch-action:manipulation;padding:0;display:block;font-family:inherit}
.crd.red{color:#c8231a}
.crd .cr{position:absolute;left:6%;top:3%;font-size:max(12px,calc(var(--w)*.27));line-height:1;text-align:center;letter-spacing:-.04em}
.crd .cr i{display:block;font-style:normal;font-size:max(12px,calc(var(--w)*.24))}
.crd .cr.b{left:auto;top:auto;right:6%;bottom:3%;transform:rotate(180deg)}
/* mažos kortos telefone: kampų ženklai ne mažesni nei 12 px, todėl didelis centro ženklas ir apatinis kampas slepiami, kad neužsidengtų */
@container crd (max-width:46px){.crd .cc,.crd .cr.b{display:none}}
.crd .cc{position:absolute;inset:0;display:grid;place-items:center;font-size:calc(var(--w)*.55);line-height:1}
.crd.back{background:repeating-linear-gradient(45deg,#1d3ec7 0 5px,#2f52dc 5px 10px);border:3px solid #fdfcf8;box-shadow:0 0 0 1px #9aa6c9,0 1px 3px rgba(0,0,0,.3)}
.crd.back>*{display:none}
.crd.sel{outline:3px solid var(--accent2);outline-offset:1px;transform:translateY(-6px)}
.crd.hint{outline:3px dashed var(--good);outline-offset:1px}
.crd.dim{filter:brightness(.6) saturate(.6)}
button.crd{cursor:pointer}
.crd-slot{--w:var(--cw,clamp(40px,11.5vw,70px));width:var(--w);height:calc(var(--w)*1.4);border-radius:calc(var(--w)*.1);
  border:2px dashed var(--line);background:color-mix(in srgb,var(--card2) 60%,transparent);flex:none;display:grid;place-items:center;color:var(--muted);font-size:calc(var(--w)*.4);padding:0}
.crd-slot.drop,.crd.drop{outline:3px solid var(--good);outline-offset:2px}
.felt{background:#17714d;background:light-dark(#1d7a52,#124d36);border-radius:18px;padding:12px;color:#fff;width:100%;max-width:980px}
`);

/* korta kaip DOM elementas. opts: {up:true, tag:'div'|'button', onclick, cls} */
function el(c, opts){
  opts = opts||{};
  const up = opts.up!==false;
  const e = document.createElement(opts.tag || (opts.onclick?'button':'div'));
  e.className = 'crd' + (up ? (isRed(c)?' red':'') : ' back') + (opts.cls?' '+opts.cls:'');
  if(up){
    const r = RANKS[c.r], s = SUITS[c.s];
    e.innerHTML = `<span class="cr">${r}<i>${s}</i></span><span class="cc">${s}</span><span class="cr b">${r}<i>${s}</i></span>`;
    e.setAttribute('aria-label', name(c));
  } else e.setAttribute('aria-label', 'užversta korta');
  if(e.tagName==='BUTTON') e.type='button';
  if(opts.onclick) e.addEventListener('click', opts.onclick);
  e.dataset.id = c ? c.id : '';
  return e;
}
/* tuščia vieta (krūvelei) */
function slot(text, onclick){
  const e = document.createElement(onclick?'button':'div');
  e.className='crd-slot'; e.textContent = text||'';
  if(onclick){ e.type='button'; e.addEventListener('click', onclick); }
  return e;
}

IQ.cards = { SUITS, SUIT_LT, RANKS, RANK_LT, isRed, deck, shuffle, label, name, el, slot };
})();
