/* Proto treniruoklis — branduolys. Žaidimai registruojami per IQ.register({...}). */
(function(){
'use strict';
const CATS = {
  logika:{n:'Logika',d:'Galvosūkiai, kuriuose kiekvienas ėjimas išplaukia iš taisyklių.'},
  strategija:{n:'Strategija',d:'Stalo žaidimai prieš kompiuterį: planuok kelis ėjimus į priekį.'},
  atmintis:{n:'Atmintis',d:'Darbinė ir vaizdinė atmintis: įsimink, laikyk galvoje, atkurk.'},
  demesys:{n:'Dėmesys ir greitis',d:'Reakcija, susikaupimas ir trukdžių slopinimas.'},
  skaiciai:{n:'Skaičiai',d:'Mintinis skaičiavimas, sekos ir skaitinis lankstumas.'},
  zodziai:{n:'Žodžiai',d:'Žodynas, rašyba ir žodžių dėlionės.'},
  erdve:{n:'Erdvinis mąstymas',d:'Figūrų sukimas, išklotinės, pjūviai, vaizdai iš kitos pusės ir orientacija.'},
  kortu:{n:'Kortos',d:'Kortų žaidimai ir pasjansai: tikimybės, planavimas ir kortų įsiminimas.'},
  klausa:{n:'Klausa',d:'Garsų aukštis, melodijos ir klausos atmintis.'},
  judesys:{n:'Judesys ir ritmas',d:'Judesių tikslumas, ritmas ir vidinis laikrodis.'},
  emocijos:{n:'Emocijos ir žmonės',d:'Emocijų atpažinimas ir kito žmogaus požiūrio supratimas.'},
  vaikai:{n:'Vaikams',d:'Žaidimai 5–10 metų vaikams.'}
};
const LEVELS = [
  {n:'1 lygis',t:'Pradinis',iq:90},{n:'2 lygis',t:'Vidutinis',iq:100},{n:'3 lygis',t:'Geras',iq:110},
  {n:'4 lygis',t:'Aukštas',iq:120},{n:'5 lygis',t:'Labai aukštas',iq:135},{n:'6 lygis',t:'Meistras',iq:150}];
const KLEVELS = [
  {n:'5 metai',t:'priešmokyklinis',iq:90},{n:'6 metai',t:'priešmokyklinis',iq:100},{n:'7 metai',t:'1 klasė',iq:110},
  {n:'8 metai',t:'2 klasė',iq:120},{n:'9 metai',t:'3 klasė',iq:135},{n:'10 metų',t:'4 klasė',iq:150}];
const TASKS = 10;
const NOTE = 'Lygiai ir balai rodo tik tai, kaip sekasi šių žaidimų užduotys. Tai nėra IQ, EQ ar gebėjimų matavimas. Smegenų sritys ir gebėjimų pavadinimai – supaprastintas aprašymas: svetainė tavo smegenų nematuoja. Ar įgūdis persikelia į kasdienį gyvenimą, neįrodyta.';
const games = [];
const byId = {};
const lvls = g => g && g.kids ? KLEVELS : LEVELS;

/* ---------- saugykla ---------- */
const KEY = 'iq-v1';
let S;
function load(){
  try{ S = JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ S = {}; }
  if(typeof S!=='object' || Array.isArray(S)) S = {};
  S.best = S.best||{}; S.plays = S.plays||{}; S.wins = S.wins||{}; S.days = S.days||{}; S.xp = S.xp||0; S.lvl = S.lvl||{}; S.mask = S.mask||{}; S.bl = S.bl||{};
  S.log = Array.isArray(S.log) ? S.log : []; S.mode = S.mode||{};
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
load();
// kitas skirtukas išsaugojo rezultatą – perskaitome, kad jo neperrašytume sena kopija
addEventListener('storage', e=>{ if(e.key===KEY || e.key===null) load(); });
addEventListener('pageshow', e=>{ if(e.persisted) load(); });
function today(d){ d = d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function streak(){
  let n=0; const d=new Date();
  if(!S.days[today(d)]) d.setDate(d.getDate()-1);
  while(S.days[today(d)]){ n++; d.setDate(d.getDate()-1); }
  return n;
}
function level(xp){ let l=1, need=100, x=xp; while(x>=need){ x-=need; l++; need=Math.round(need*1.25); } return {l, x, need}; }

/* ---------- pagalbinės ---------- */
const rand = n => Math.floor(Math.random()*n);
const pick = a => a[rand(a.length)];
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=rand(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function h(tag, attrs, ...kids){
  const e = document.createElement(tag);
  if(attrs) for(const k in attrs){
    const v = attrs[k];
    if(k==='class') e.className = v;
    else if(k==='style' && typeof v==='object'){ for(const q in v){ if(q.startsWith('--')) e.style.setProperty(q, v[q]); else e.style[q]=v[q]; } }
    else if(k.startsWith('on') && typeof v==='function') e.addEventListener(k.slice(2), v);
    else if(k==='html') e.innerHTML = v;
    else if(v!==false && v!=null) e.setAttribute(k, v===true?'':v);
  }
  for(const k of kids.flat()) if(k!=null && k!==false) e.append(k.nodeType?k:document.createTextNode(k));
  return e;
}
const cssDone = {};
function css(id, text){ if(cssDone[id]) return; cssDone[id]=1; const s=document.createElement('style'); s.textContent=text; document.head.append(s); }
function seeded(seed){ let s = seed>>>0 || 1; return ()=>{ s ^= s<<13; s>>>=0; s ^= s>>17; s ^= s<<5; s>>>=0; return s/4294967296; }; }
function hashStr(t){ let x=2166136261; for(const c of t){ x^=c.charCodeAt(0); x=Math.imul(x,16777619); } return x>>>0; }

function register(g){
  if(!g || !g.id || byId[g.id]) return;
  g.cat = CATS[g.cat] ? g.cat : 'logika';
  if(g.cat==='vaikai') g.kids = true;
  games.push(g); byId[g.id]=g;
}
function fmtScore(g, v){
  if(v==null) return '—';
  if(g.fmt) return g.fmt(v);
  return v + (g.unit ? ' '+g.unit : '');
}
const cnt = m=>{ let c=0; for(let i=0;i<TASKS;i++) if(m>>i&1) c++; return c; };
function masks(id){ const m = S.mask[id] = S.mask[id] || []; while(m.length<LEVELS.length) m.push(0); return m; }
function doneN(id,l){ return cnt((S.mask[id]||[])[l]||0); }
function isDone(id,l,t){ return !!(((S.mask[id]||[])[l]||0)>>t&1); }
function firstOpen(id,l){ for(let t=0;t<TASKS;t++) if(!isDone(id,l,t)) return t; return 0; }
function bestOf(id,l){ return (S.bl[id]||[])[l]; }
function setBest(id,l,v){ (S.bl[id]=S.bl[id]||[])[l]=v; }
function curLevel(id){ let l=0; while(l<LEVELS.length-1 && doneN(id,l)>=TASKS) l++; return {l, d:doneN(id,l)}; }
function zaid(n){ const a=n%10, b=n%100; return n+' '+((a===1&&b!==11)?'žaidimas':(a>=2&&a<=9&&(b<11||b>19))?'žaidimai':'žaidimų'); }
function better(g, a, b){ if(b==null) return true; return g.lowerBetter ? a<b : a>b; }

/* ---------- smegenų duomenys ---------- */
const B = window.IQ_BRAIN || {REGIONS:{}, ABILITIES:{}, GAMES:{}};
function info(g){ return g.brain || B.GAMES[g.id] || null; }
/* Žaidimo įvertis – pasiektas lygis (iki 6): pilnai įveiktas lygis = jo numeris, dalinis – proporcingai tarp ankstesnio ir šio. */
const r1 = v => Math.round(v*10)/10;
const num = v => v==null ? '—' : String(v).replace('.', ',');
function est(id){
  let v=null;
  for(let l=0;l<LEVELS.length;l++){
    const d=doneN(id,l); if(!d) continue;
    const x = d>=TASKS ? l+1 : l + d/TASKS;
    if(v==null || x>v) v=x;
  }
  return v==null? null : r1(v);
}
const tierOf = v => v<1.5?0 : v<3.5?1 : v<4.5?2 : v<5.5?3 : 4;
const adult = () => games.filter(g=>!g.kids);
const top3 = a => { a=a.filter(x=>x!=null).sort((x,y)=>y-x).slice(0,3); return a.length? r1(a.reduce((p,q)=>p+q,0)/a.length) : null; };
function abilityScore(ab){ return top3(adult().filter(g=>{const i=info(g); return i && (i.a===ab || i.a2===ab);}).map(g=>est(g.id))); }
function regionScore(r){ return top3(adult().filter(g=>{const i=info(g); return i && (i.r||[]).includes(r);}).map(g=>est(g.id))); }
function profile(){
  const ab = Object.keys(B.ABILITIES).map(k=>({k, v:abilityScore(k)}));
  const tried = ab.filter(x=>x.v!=null);
  return {ab, tried, all: tried.length ? r1(tried.reduce((a,b)=>a+b.v,0)/tried.length) : null};
}

window.IQ = { LEVELS, KLEVELS, TASKS, register, rand, pick, shuffle, h, css, seeded, hashStr, CATS, games, byId };

/* ---------- vaizdai ---------- */
const app = document.getElementById('app');
let cleanup = null, timers = [], keyFns = [];
function clearRun(){
  if(typeof cleanup==='function'){ try{ cleanup(); }catch(e){ console.error(e); } }
  cleanup = null;
  timers.forEach(t=>{ clearTimeout(t); clearInterval(t); }); timers=[];
  keyFns.forEach(f=>document.removeEventListener('keydown', f)); keyFns=[];
  document.querySelectorAll('.overlay').forEach(o=>o.remove());
}
function icon(g, cls){
  const s = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+(g.icon||'<text x="20" y="27" text-anchor="middle" font-size="18" fill="currentColor" stroke="none" font-weight="700">'+g.name[0]+'</text>')+'</svg>';
  return '<span class="ic '+(cls||'')+'">'+s+'</span>';
}
function esc(t){ return String(t).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function regChips(i){ return (i&&i.r||[]).filter(r=>B.REGIONS[r]).map(r=>`<span class="rchip" style="--rc:${B.REGIONS[r].c}">${esc(B.REGIONS[r].s)}</span>`).join(''); }

/* ---------- smegenų žemėlapis (SVG) ---------- */
function brainSVG(score){
  const f = r => { const v=score(r); const c=(B.REGIONS[r]||{}).c||'#888'; return v==null ? `fill="${c}" fill-opacity=".14"` : `fill="${c}" fill-opacity="${(.3+v/6*.7).toFixed(2)}"`; };
  const SH = {pfc:'Kaktinė',parietal:'Momeninė',occipital:'Pakaušinė',temporal:'Smilkininė',cereb:'Smegenėlės',acc:'Juostinė žievė',hippo:'Hipokampas',limbic:'Migdolinis kūnas'};
  const lab = (r,x,y,anchor) => { const v=score(r); return `<text x="${x}" y="${y}" text-anchor="${anchor||'middle'}" class="bl">${esc(SH[r])}</text><text x="${x}" y="${y+17}" text-anchor="${anchor||'middle'}" class="bv">${num(v)}</text>`; };
  const out = 'M48 172C22 112 72 36 172 28C262 20 352 52 372 122C384 162 366 196 332 204L300 208C268 230 220 232 192 216C160 226 112 226 86 206C66 200 52 190 48 172Z';
  return `<svg class="brain" viewBox="0 0 410 300" role="img" aria-label="Smegenų sričių žemėlapis">
   <defs><clipPath id="bclip"><path d="${out}"/></clipPath></defs>
   <path d="M236 206L262 206L266 292L244 292Z" fill="var(--card2)" stroke="var(--line)" stroke-width="2"/>
   <g clip-path="url(#bclip)">
    <path d="M0 0H186L176 128L112 150L0 182Z" ${f('pfc')}/>
    <path d="M186 0H300L292 124L176 128Z" ${f('parietal')}/>
    <path d="M300 0H410V220L300 196L292 124Z" ${f('occipital')}/>
    <path d="M0 182L112 150L176 128L292 124L300 196L250 230L0 240Z" ${f('temporal')}/>
    <path d="M186 0L176 128M300 0L292 124L300 196" fill="none" stroke="var(--ink)" stroke-width="1.5" opacity=".35"/>
   </g>
   <path d="${out}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>
   <path d="M112 150L176 128L292 124" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="1 0" opacity=".55"/>
   <ellipse cx="312" cy="230" rx="58" ry="30" ${f('cereb')} stroke="var(--ink)" stroke-width="2.5"/>
   <path d="M262 226Q312 212 366 226M260 238Q312 226 368 238M268 250Q312 240 360 250" fill="none" stroke="var(--ink)" stroke-width="1.2" opacity=".4"/>
   <path d="M118 104Q200 58 272 100" fill="none" stroke="${B.REGIONS.acc.c}" stroke-opacity="${score('acc')==null?.3:.95}" stroke-width="11" stroke-linecap="round"/>
   <path d="M196 178Q232 200 268 172" fill="none" stroke="${B.REGIONS.hippo.c}" stroke-opacity="${score('hippo')==null?.3:.95}" stroke-width="10" stroke-linecap="round"/>
   <circle cx="182" cy="174" r="10" fill="${B.REGIONS.limbic.c}" fill-opacity="${score('limbic')==null?.3:.95}"/>
   ${lab('pfc',92,92)}${lab('parietal',238,48)}${lab('occipital',338,120)}${lab('temporal',118,196)}
   ${lab('cereb',312,234)}${lab('acc',196,118)}${lab('hippo',278,184,'start')}${lab('limbic',168,160,'end')}
  </svg>`;
}

/* ---------- zonos ---------- */
const ZONES = {
  galvosukiai:{n:'Galvosūkiai', c:'#1d3ec7', d:'Kryžiažodžiai, žodžių paieška, kakuro, sudoku ir kiti galvosūkiai – spręsk savo tempu.',
    f:g=>!g.kids && (g.zone==='galvosukiai' || ['logika','skaiciai','zodziai','erdve'].includes(g.cat)),
    ic:'<rect x="6" y="6" width="28" height="28" rx="3"/><path d="M6 15h28M6 24h28M15 6v28M24 6v28"/><path d="M8 8l5 5" stroke-width="1.6"/>'},
  pvp:{n:'Žmogus prieš žmogų', c:'#c4381c', d:'Šachmatai, šaškės, barikada ir kiti stalo žaidimai dviem žaidėjams viename įrenginyje – arba prieš kompiuterį.',
    f:g=>!!g.pvp,
    ic:'<circle cx="13" cy="13" r="5"/><circle cx="27" cy="13" r="5"/><path d="M4 33c1-7 5-10 9-10s8 3 9 10M18 33c1-7 5-10 9-10s8 3 9 10"/>'},
  kortu:{n:'Kortos', c:'#17714d', d:'Durnius, pokeris, pasjansai ir kiti – su tikimybių skydeliu mokymuisi. Tik mokomieji taškai, jokių pinigų.',
    f:g=>g.cat==='kortu',
    ic:'<rect x="5" y="9" width="17" height="24" rx="3" transform="rotate(-12 13 21)"/><rect x="17" y="7" width="17" height="24" rx="3"/><path d="M25.5 15c-2-3-6 0-0 5 6-5 2-8 0-5z" fill="currentColor" stroke="none"/>'}
};
function zoneTiles(){
  const P = window.IQ_PAGES||{};
  const extra = [['treniruote','Smegenų treniruotė','5 sritys, prisitaikantis sunkumas','#9b3fd6'],['dvikovos','Protų dvikovos','Tas pats uždavinys abiem – kas greičiau? Ir vaikui su suaugusiu','#e8a100']].filter(x=>P[x[0]]);
  return `<section class="zones" aria-label="Zonos">${Object.entries(ZONES).map(([k,z])=>`<a class="zone" href="#${k}" style="--zc:${z.c}"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${z.ic}</svg><b>${z.n}</b><span>${z.d}</span><em>${zaid(games.filter(z.f).length)} →</em></a>`).join('')}</section>
   ${extra.length?`<section class="zones2">${extra.map(([k,n,d,c])=>`<a class="zone2" href="#${k}" style="--zc:${c}"><b>${n}</b><span>${d}</span></a>`).join('')}</section>`:''}`;
}
function areaTiles(){
  const A = window.IQ_SRITYS||[]; if(!A.length) return '';
  return `<h2 class="zt">7 sritys</h2>
   <section class="areas" aria-label="Lavinimo sritys">${A.map(a=>`<a class="area" href="${a.id}.html" style="--zc:${a.c}"><i>${a.k}</i><b>${a.n}</b><span>${a.d}</span></a>`).join('')}</section>
   <p class="note">Kiekvienoje srityje – 6 būdai su pratimais ir 14 dienų planais. SQ, AQ, CQ, PQ ir MQ nėra tokie pripažinti matai kaip IQ – tai tik sričių pavadinimai.</p>`;
}
function zonePage(k){
  const z = ZONES[k]; document.title = z.n+' · Proto treniruoklis';
  const gs = games.filter(z.f);
  app.innerHTML = `<section class="hero zonehero" style="background:${z.c}"><div class="wrap" style="grid-template-columns:minmax(0,1fr)"><div><h1>${z.n}</h1><p>${z.d}</p>
    ${k==='pvp'?'<p>Atidarius žaidimą, viršuje pasirink „2 žaidėjai“. Žaidžiama paeiliui tame pačiame įrenginyje; tokios partijos neįskaitomos į rekordus ir XP.</p>':''}
    ${k==='pvp'&&window.IQ_STANDALONE&&window.IQ_P2P?'<p>Šachmatus, šaškes ir barikadą galima žaisti ir dviem telefonais: žaidimo meniu ☰ pasirink „2 telefonai (tiesioginis ryšys)“.</p>':''}</div></div></section>
   <div class="wrap"><div class="grid" style="padding-top:24px">${gs.map(card).join('')}</div></div>`;
  if(k==='pvp') app.querySelectorAll('.card').forEach(a=>a.addEventListener('click',()=>{ const id=a.getAttribute('href').slice(1); S.mode[id]='pvp'; save(); }));
}

// šiandienos žaidimas: tik trumpi ir naujokui suprantami, kasdien kitas
const QUICK = ['schulte','stroop','seka','kitoks','sekos','flanker','taskeliai','matrica'];
function todayGame(){ const pool = QUICK.map(id=>byId[id]).filter(Boolean); return pool[Math.floor(seeded(hashStr(today()))()*pool.length)]; }

// kur grįžti iš žaidimo: paskutinis ne žaidimo puslapis (tiesiogine nuoroda atėjus – žaidimų sąrašas)
let lastList = 'zaidimai';
let filter = 'visi', query = '';
function home(){
  document.title = 'Proto treniruoklis';
  const lv = level(S.xp); const day = S.days[today()]||[];
  const totalWins = Object.values(S.wins).reduce((a,b)=>a+b,0);
  const A = adult(); const kidsN = games.length - A.length;
  const pr = profile(); const g = todayGame(); const W = window.IQ_SAVAITE;
  // antras šiandienos žingsnis – vienas žaidimas, kasdien kitas
  const step2 = g ? `<a class="today-game c-${g.cat}" href="#${g.id}">${icon(g)}<span><b>2. Žaidimas: ${esc(g.name)}</b><span>${day.includes(g.id)?'✓ šiandien laimėta':CATS[g.cat].n}</span></span></a>` : '';
  app.innerHTML = `
  <div class="wrap home">
   <h1 class="vh">Proto treniruoklis</h1>
   ${W?W.weekHtml(false, step2):step2}
   ${W?W.searchHtml():''}
   ${areaTiles()}
   <h2 class="zt">Žaisti</h2>
   <a class="allgames" href="#zaidimai"><b>Visi žaidimai</b><span>${zaid(A.length)}: galvosūkiai, strategija, atmintis, žodžiai ir kt.</span></a>
   ${zoneTiles()}
   ${kidsN?`<a class="kidsban" href="#vaikams"><b>Vaikams 5–10 metų</b><span>${zaid(kidsN)} pagal amžių</span><span class="go">Atidaryti →</span></a>`:''}
   ${Object.entries(window.IQ_PAGES||{}).filter(([k,v])=>v.temp).map(([k,v])=>`<a class="pageban" href="#${k}"><b>${esc(v.title)}</b><span>${esc(v.note||'')}</span><span class="go">Atidaryti →</span></a>`).join('')}
   <p class="homehelp">Labai sunku ar kyla minčių apie savęs žalojimą? <a href="tel:112">112</a> · <a href="tel:116123">116 123</a> Vilties linija</p>
   <p class="stats mystats"><span>Patirties lygis ${lv.l} · ${S.xp} XP</span><span>žaidimų serija: ${streak()} d.</span><span>pergalių: ${totalWins}</span><span><b>${pr.all?'~'+num(pr.all):'—'}</b> vidutinis sunkumo lygis (iš 6)</span><a href="#progresas">Apžvalga →</a></p>
  </div>`;
  if(W) W.bind(app);
}
function allGames(){
  document.title = 'Visi žaidimai · Proto treniruoklis';
  const A = adult();
  app.innerHTML = `
  <div class="wrap">
   <h1 class="zt allh">Visi žaidimai</h1>
   <p class="note">${zaid(A.length)} po 6 lygius (1 – lengviausias).</p>
   <input class="search" id="q" type="search" placeholder="Ieškoti žaidimo ar smegenų srities…" value="${esc(query)}" aria-label="Ieškoti žaidimo">
   <div class="bar" role="toolbar" aria-label="Kategorijos">
    ${[['visi','Visi']].concat(Object.entries(CATS).filter(([k])=>k!=='vaikai').map(([k,v])=>[k,v.n])).map(([k,n])=>`<button class="chip ${filter===k?'on':''}" data-f="${k}">${n} <span class="note">${k==='visi'?A.length:games.filter(g=>g.cat===k).length}</span></button>`).join('')}
   </div>
   <div id="list"></div>
  </div>`;
  // kategorijos mygtukas visada rodo visą kategoriją (sena paieška išvaloma) ir parodo sąrašą
  app.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{ filter=b.dataset.f; query=''; allGames(); app.querySelector('.bar').scrollIntoView(); app.querySelector('.chip.on').focus({preventScroll:true}); });
  const q = app.querySelector('#q');
  // ieškoma visose kategorijose
  q.oninput = ()=>{ query=q.value; if(filter!=='visi'){ filter='visi'; app.querySelectorAll('.chip').forEach(b=>b.classList.toggle('on', b.dataset.f==='visi')); } renderList(); };
  renderList();
}
// bendrai pradžios paieškai: visi žaidimai (ir vaikų)
if(window.IQ_SAVAITE) IQ_SAVAITE.games = ()=>games.map(g=>({ href:'#'+g.id, name:g.name, sub:(g.kids?'Vaikams':CATS[g.cat].n), text:searchText(g) }));
function searchText(g){ const i=info(g); return (g.name+' '+g.desc+' '+(g.skill||'')+' '+(i?(i.r||[]).map(r=>B.REGIONS[r]?B.REGIONS[r].n:'').join(' ')+' '+(B.ABILITIES[i.a]?B.ABILITIES[i.a].n:''):'')).toLowerCase(); }
function renderList(){
  const list = document.getElementById('list');
  const qq = query.trim().toLowerCase();
  const cats = filter==='visi' ? Object.keys(CATS).filter(c=>c!=='vaikai') : [filter];
  list.innerHTML = cats.map(c=>{
    const gs = games.filter(g=>g.cat===c && (!qq || searchText(g).includes(qq)));
    if(!gs.length) return '';
    return `<section class="sect"><h2>${CATS[c].n}</h2><p class="lead">${CATS[c].d}</p><div class="grid">${gs.map(card).join('')}</div></section>`;
  }).join('') || '<p class="info">Nieko nerasta.</p>';
}
function card(g){
  const i = info(g); const L = lvls(g);
  return `<a class="card c-${g.cat}" href="#${g.id}">${icon(g)}<h3>${esc(g.name)}</h3><p>${esc(g.desc)}</p>
   ${i?`<div class="rrow">${regChips(i)}</div>`:''}
   <div class="meta"><span>${esc(i&&B.ABILITIES[i.a]?B.ABILITIES[i.a].n:(g.skill||CATS[g.cat].n))}</span><span>${(c=>`${L[c.l].n} · <b>${c.d}/${TASKS}</b>`)(curLevel(g.id))}</span></div></a>`;
}

function kidsPage(){
  document.title = 'Vaikams · Proto treniruoklis';
  const K = games.filter(g=>g.kids);
  app.innerHTML = `<section class="hero kidshero"><div class="wrap" style="grid-template-columns:minmax(0,1fr)">
    <div><h1>Vaikams: nuo 5 iki 10 metų</h1>
    <p>Kiekvienas žaidimas turi 6 lygius pagal amžių – nuo 5 metų (priešmokyklinis) iki 10 metų (4 klasė), kiekviename po 10 trumpų užduočių. Užduotys remiasi tuo, ko vaikai mokosi darželyje ir pradinėje mokykloje. Tėveliams: žaidimo puslapyje rasite, kokia tai užduotis ir su kokiais gebėjimais ji siejama.</p></div></div></section>
   <div class="wrap"><div class="grid" style="padding-top:24px">${K.map(card).join('') || '<p class="info">Žaidimai ruošiami.</p>'}</div>
   <p class="note" style="padding-bottom:30px">Patarimas: žaiskite kartu, po 10–15 minučių per dieną. Pagirkite už pastangas, ne tik už teisingus atsakymus.</p></div>`;
}

/* ---------- proto apžvalga ---------- */
function weekStart(t){ const d=new Date(t); d.setHours(0,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d.getTime(); }
function review(){
  document.title = 'Proto apžvalga · Proto treniruoklis';
  const lv = level(S.xp); const pr = profile();
  const A = adult();
  const tried = pr.tried.slice().sort((a,b)=>b.v-a.v);
  const AB = B.ABILITIES;
  const gamesFor = ab => A.filter(g=>{const i=info(g); return i && i.a===ab;});
  const nm = ab => AB[ab] ? AB[ab].n : ab;
  const link = g => `<a href="#${g.id}">${esc(g.name)}</a>`;
  // išvados
  const notes = [];
  if(!tried.length){
    notes.push('Dar nėra duomenų apžvalgai. Įveik bent po kelias užduotis skirtingose srityse – apžvalga atsinaujins automatiškai.');
  } else {
    const best = tried[0], worst = tried[tried.length-1];
    // kol įvertinimas mažesnis už 1 lygį, „stipriausios“ srities neskelbiame
    if(best.v<1) notes.push('Kol kas per mažai duomenų stipriosioms ir silpnosioms pusėms nustatyti – įveik daugiau užduočių.');
    else notes.push(`<b>Stipriausia sritis: ${esc(nm(best.k))} (~${num(best.v)} iš 6).</b> ${esc(AB[best.k].t[tierOf(best.v)])}`);
    if(tried.length>1 && best.v>=1) notes.push(`<b>Daugiausia augimo galimybių: ${esc(nm(worst.k))} (~${num(worst.v)} iš 6).</b> ${esc(AB[worst.k].t[tierOf(worst.v)])}`);
    const spread = r1(best.v - worst.v);
    if(tried.length>2) notes.push(spread>=2 ? `Tavo profilis netolygus (lygių skirtumas ${num(spread)}). Jei nori, išbandyk ir mažiau žaistas grupes.` : `Tavo profilis gana tolygus (lygių skirtumas ${num(spread)}).`);
  }
  // persidengimas: pergalės pagal gebėjimą (paskutinės 200)
  const recent = S.log.slice(-200).filter(x=>x.w && byId[x.g] && !byId[x.g].kids);
  const byAb = {}; recent.forEach(x=>{ const i=info(byId[x.g]); if(i) byAb[i.a]=(byAb[i.a]||0)+1; });
  const totalR = recent.length;
  const domAb = Object.entries(byAb).sort((a,b)=>b[1]-a[1])[0];
  if(domAb && totalR>=8 && domAb[1]/totalR>=.4){
    const same = gamesFor(domAb[0]).slice(0,5).map(link).join(', ');
    notes.push(`<b>Persidengimas:</b> ${Math.round(domAb[1]/totalR*100)} % pastarųjų pergalių – ${esc(nm(domAb[0]))}. Žaidimai ${same} yra panašaus pobūdžio. Gali išbandyti ir kitų grupių žaidimus.`);
  }
  const untried = Object.keys(AB).filter(k=>abilityScore(k)==null && gamesFor(k).length);
  if(untried.length) notes.push(`<b>Dar neišbandytos sritys:</b> ${untried.map(k=>`${esc(nm(k))} (${gamesFor(k).slice(0,2).map(link).join(', ')})`).join('; ')}.`);
  // tendencijos
  const now = Date.now(), wk = 7*864e5;
  const last = S.log.filter(x=>x.t>now-wk && byId[x.g] && !byId[x.g].kids), prev = S.log.filter(x=>x.t<=now-wk && x.t>now-2*wk && byId[x.g] && !byId[x.g].kids);
  const rate = a => a.length ? Math.round(a.filter(x=>x.w).length/a.length*100) : null;
  const lvAvg = a => { const w=a.filter(x=>x.w); return w.length ? r1(w.reduce((p,x)=>p+x.l+1,0)/w.length) : null; };
  const trend = [];
  if(last.length){
    trend.push(`Per 7 dienas: ${last.length} užduotys, sėkmė ${rate(last)} %, vidutinis įveiktų užduočių lygis ${num(lvAvg(last))}.`);
    if(prev.length){
      const d1 = r1((lvAvg(last)||0)-(lvAvg(prev)||0)), d2=(rate(last)||0)-(rate(prev)||0);
      trend.push(d1>0 ? `Lygis kyla: +${num(d1)} palyginti su ankstesne savaite.` : d1<0 ? `Šią savaitę rinkaisi lengvesnius lygius (${num(d1)}). Tai normalu pradedant naują žaidimą.` : 'Lygis stabilus.');
      trend.push(d2>=0 ? `Sėkmės dalis ${d2>0?'išaugo +'+d2+' %':'nepakito'}.` : `Sėkmės dalis sumažėjo ${d2} % – tikriausiai sprendi sunkesnes užduotis.`);
    }
  } else trend.push('Šią savaitę dar nežaidei.');
  const weeks = []; let ws = weekStart(now);
  for(let i=7;i>=0;i--){ const s0 = ws - i*wk; const e = S.log.filter(x=>x.t>=s0 && x.t<s0+wk && byId[x.g] && !byId[x.g].kids); weeks.push({s0, n:e.filter(x=>x.w).length, lv:lvAvg(e)}); }
  const maxN = Math.max(1, ...weeks.map(w=>w.n));
  const days = []; const d = new Date(); d.setDate(d.getDate()-27);
  for(let i=0;i<28;i++){ days.push(today(d)); d.setDate(d.getDate()+1); }
  const played = A.filter(g=>est(g.id)!=null).sort((a,b)=>est(b.id)-est(a.id));
  const groups = Object.keys(AB).map(k=>({k, g:gamesFor(k)})).filter(x=>x.g.length>1);
  app.innerHTML = `<section class="hero"><div class="wrap">
    <div><h1>Proto apžvalga</h1>
     <p>${pr.all?`Tavo vidutinis lygis: <b>~${num(pr.all)}</b> iš 6. Įvertinta ${pr.tried.length} iš ${Object.keys(AB).length} žaidimų grupių. Grupės pavadintos pagal CHC modelio gebėjimus – tai tik grupavimas, ne gebėjimų matavimas.`:'Apžvalga atsiras, kai įveiksi pirmąsias užduotis. Joje matysi gebėjimų profilį, stipriąsias ir silpnąsias puses, tendencijas ir patarimus.'}</p>
     <p class="note" style="color:#fff;opacity:.8">Patirties lygis ${lv.l} · ${S.xp} XP · ${streak()} ${streak()%10===1 && streak()%100!==11 ? 'dienos' : 'dienų'} serija. Tai užduočių sunkumo skalė motyvacijai, ne standartizuotas IQ testas.</p>
     <p class="note" style="color:#fff;opacity:.8">Čia skaičiuojami tik žaidimai. 7 sričių pratimus matai <a href="#">pradžioje</a>, skiltyje „Jau bandyta“.</p></div>
    <div class="daily brainbox">${brainSVG(regionScore)}<div class="note">Spalvos ryškumas – kaip aukštai pakilai su ta sritimi siejamuose žaidimuose. Tai ne smegenų matavimas. Pilka – dar neišbandyta.</div></div>
   </div></section>
   <div class="wrap">
    <div class="prog">
     <div class="panel"><h2 class="ph">Išvados</h2>${notes.map(n=>`<p>${n}</p>`).join('')}<p class="note">${NOTE}</p></div>
     <div class="panel"><h2 class="ph">Tendencijos</h2>${trend.map(t=>`<p>${esc(t)}</p>`).join('')}
      <div class="weeks">${weeks.map((w,i)=>`<div class="wk"><i style="height:${Math.round(w.n/maxN*100)}%"></i><span>${w.n||''}</span><em>${i===7?'ši':(7-i)+' sav.'}</em></div>`).join('')}</div>
      <p class="note">Įveiktų užduočių skaičius per savaitę (8 savaitės).</p>
      <div class="cal">${days.map(x=>{const n=(S.days[x]||[]).length;return `<div title="${x}: ${n}" style="background:${n?`color-mix(in srgb,var(--brand) ${Math.min(100,30+n*15)}%,transparent)`:'var(--card2)'}"></div>`}).join('')}</div>
      <p class="note">Paskutinės 4 savaitės: kuo tamsesnis langelis, tuo daugiau skirtingų žaidimų įveikta tą dieną.</p></div>
    </div>
    <div class="panel"><h2 class="ph">Gebėjimų profilis</h2>
     ${Object.keys(AB).map(k=>{const v=abilityScore(k); const R=AB[k].r.map(r=>B.REGIONS[r]).filter(Boolean); return `<div class="abrow">
       <div class="abh"><b>${esc(AB[k].n)}</b><span class="note">${R.map(r=>esc(r.s)).join(', ')}</span></div>
       <div class="pb"><span class="tr"><i style="width:${v==null?0:Math.round(v/6*100)}%;background:${R[0]?R[0].c:'var(--brand)'}"></i></span><b>${num(v)}</b></div>
       <p class="note">${v==null?`Dar neišbandyta. ${esc(AB[k].d)} Pradėk nuo: ${gamesFor(k).slice(0,3).map(link).join(', ')||'—'}.`:esc(AB[k].t[tierOf(v)])}</p></div>`;}).join('')}
    </div>
    <div class="panel"><h2 class="ph">Komentarai apie žaidimus</h2>
     ${played.length?played.map(g=>{const i=info(g); const v=est(g.id); return `<div class="gcom"><div class="abh"><a href="#${g.id}"><b>${esc(g.name)}</b></a><span class="note">~${num(v)} iš 6 · ${(c=>LEVELS[c.l].n+' · '+c.d+'/'+TASKS)(curLevel(g.id))}</span></div>${i&&i.tiers?`<p>${esc(i.tiers[tierOf(v)])}</p>`:''}${i&&i.tip?`<p class="note">Patarimas: ${esc(i.tip)}</p>`:''}</div>`;}).join(''):'<p class="info" style="text-align:left">Kai įveiksi užduočių, čia atsiras asmeniniai komentarai apie kiekvieną žaidimą.</p>'}
    </div>
    <div class="panel"><h2 class="ph">Panašūs žaidimai</h2>
     <p class="note">Vienoje grupėje – panašaus pobūdžio užduotys. Grupės sudarytos supaprastintai.</p>
     ${groups.map(x=>`<p><b>${esc(nm(x.k))}</b> <span class="note">(${AB[x.k].r.map(r=>esc(B.REGIONS[r].s)).join(', ')})</span>: ${x.g.map(link).join(', ')}</p>`).join('')}
    </div>
    <div class="panel"><h2 class="ph">Smegenų sritys</h2>
     ${Object.entries(B.REGIONS).map(([k,r])=>{const v=regionScore(k); return `<p><span class="rchip" style="--rc:${r.c}">${esc(r.n)}</span> <b>${v==null?'—':'~'+num(v)}</b><br><span class="note">${esc(r.d)}</span></p>`;}).join('')}
    </div>
    <div class="panel" style="margin-bottom:40px"><h2 class="ph">Rekordai</h2>
     ${played.length?`<div class="scroll"><table><thead><tr><th>Žaidimas</th><th>Sritis</th><th>Žaista</th><th>Pergalės</th><th>Lygis</th><th>Rekordas</th></tr></thead><tbody>${played.map(g=>`<tr><td><a href="#${g.id}">${esc(g.name)}</a></td><td>${CATS[g.cat].n}</td><td>${S.plays[g.id]||0}</td><td>${S.wins[g.id]||0}</td><td>${(c=>LEVELS[c.l].n+' '+c.d+'/'+TASKS)(curLevel(g.id))}</td><td>${esc(fmtScore(g,bestOf(g.id,curLevel(g.id).l)))}</td></tr>`).join('')}</tbody></table></div>`:'<p class="info" style="text-align:left">Dar nėra rekordų. <a href="#">Pradėk čia</a>.</p>'}
     <p class="note">Duomenys saugomi tik šioje naršyklėje.</p>
    </div>
   </div>`;
}

function aboutPanel(g){
  const i = info(g); if(!i) return '';
  const AB = B.ABILITIES[i.a], AB2 = i.a2 && B.ABILITIES[i.a2];
  const v = est(g.id);
  const sim = (i.similar||[]).filter(id=>byId[id]).map(id=>`<a href="#${id}">${esc(byId[id].name)}</a>`).join(', ');
  return `<details class="panel about" ${S.plays[g.id]?'':'open'}><summary><b>Apie šį žaidimą</b> ${regChips(i)}</summary>
    <p class="note">${NOTE}</p>
    ${AB?`<p><b>${esc(AB.n)}</b>${AB2?' ir <b>'+esc(AB2.n)+'</b>':''}</p>`:''}
    ${i.about?`<p>${esc(i.about)}</p>`:''}
    ${i.how?`<p><b>Su kuo siejama (supaprastinta, šaltiniai nepateikti):</b> ${esc(i.how)}</p>`:''}
    ${(i.r||[]).map(r=>B.REGIONS[r]?`<p class="note"><b>${esc(B.REGIONS[r].n)}:</b> ${esc(B.REGIONS[r].d)}</p>`:'').join('')}
    ${i.tip?`<p><b>Patarimas:</b> ${esc(i.tip)}</p>`:''}
    ${sim?`<p class="note">Panašaus pobūdžio žaidimai: ${sim}.</p>`:''}
    ${v!=null && i.tiers?`<p><b>Tavo lygis šiame žaidime (~${num(v)} iš 6):</b> ${esc(i.tiers[tierOf(v)])}</p>`:''}
  </details>`;
}

function play(g){
  document.title = g.name+' · Proto treniruoklis';
  const L = lvls(g);
  let lvl = Math.min(S.lvl[g.id]||0, L.length-1);
  let task = firstOpen(g.id, lvl);
  // 'net': 2 telefonai per tiesioginį ryšį (tik savarankiškoje versijoje su p2p.js; Claude rodinyje WebRTC neleidžiamas)
  const netOk = !!(g.pvp && g.net && window.IQ_STANDALONE && window.IQ_P2P && IQ_P2P.supported);
  let mode = g.pvp ? (S.mode[g.id]==='net' && !netOk ? 'ai' : S.mode[g.id]||'ai') : 'ai';
  if(netOk && IQ_P2P.hasInvite(g.id)) mode = 'net';
  let pvp = !!(g.pvp && (mode==='pvp' || mode==='net')), NET = null;
  document.body.classList.add('ingame');
  app.innerHTML = `<div class="gtop c-${g.cat}"><div class="wrap gbar">
    <a class="btn alt gback" href="${g.kids?'#vaikams':'#'+lastList}" aria-label="Atgal">←</a>
    ${icon(g)}<h1>${esc(g.name)}</h1>
    <span class="st" id="gst"></span>
    <button class="btn alt gmenu" id="gmenu" aria-label="Meniu: lygis, užduotys, taisyklės" aria-expanded="false" aria-controls="gctl">☰</button>
   </div><div class="gshade" id="gshade"></div><div class="wrap gctl" id="gctl" role="dialog" aria-label="Žaidimo meniu">
    <div class="gsh"><b>${esc(g.name)}</b><button class="btn alt" id="gclose" aria-label="Uždaryti meniu">✕</button></div>
    ${g.pvp?`<select class="btn alt" id="gmode" aria-label="Režimas"><option value="ai">Prieš kompiuterį</option><option value="pvp" ${mode==='pvp'?'selected':''}>2 žaidėjai</option>${netOk?`<option value="net" ${mode==='net'?'selected':''}>2 telefonai (tiesioginis ryšys)</option>`:''}</select>`:''}
    <select class="btn alt" id="glv" aria-label="${g.kids?'Amžius':'Lygis'}"></select>
    <button class="btn alt" id="grl">Taisyklės</button>
    <button class="btn" id="grs">Iš naujo</button>
    <div class="tasks" id="gtk" aria-label="Užduotys"></div>
    <div class="grules" id="grules"></div>
   </div></div>
   <div class="wrap stage">
    <div class="panel rules" id="rules"><b>${esc(g.desc)}</b><div>${g.rules||''}</div><p class="note">Užduotys: ${esc(g.skill||CATS[g.cat].n)} · ${g.kids?'6 amžiaus lygiai nuo 5 iki 10 metų':'6 lygiai nuo 1 (lengviausias) iki 6'}, kiekviename po ${TASKS} užduočių · Šio lygio rekordas: <span id="gbest"></span></p></div>
    <div class="groot" id="groot"></div>
    ${aboutPanel(g)}
   </div>`;
  const st = app.querySelector('#gst'), rootEl = app.querySelector('#groot');
  const lsel = app.querySelector('#glv'), tk = app.querySelector('#gtk');
  const phone = ()=>matchMedia('(max-width:700px)').matches;
  const ctl = app.querySelector('#gctl'), shade = app.querySelector('#gshade'), mbtn = app.querySelector('#gmenu'), grules = app.querySelector('#grules');
  const sheet = (open, rules)=>{ ctl.classList.toggle('open', open); shade.classList.toggle('open', open); mbtn.setAttribute('aria-expanded', open);
    grules.innerHTML = open && rules ? app.querySelector('#rules').innerHTML : ''; grules.classList.toggle('show', !!(open && rules)); if(open) ctl.querySelector('button,select').focus(); };
  mbtn.onclick = ()=>sheet(!ctl.classList.contains('open'));
  ctl.addEventListener('keydown', e=>{ if(e.key==='Escape'){ sheet(false); mbtn.focus(); } });
  shade.onclick = app.querySelector('#gclose').onclick = ()=>sheet(false);
  app.querySelector('#grl').onclick = ()=>{ if(phone()) sheet(true, !grules.classList.contains('show')); else app.querySelector('#rules').classList.toggle('show'); };
  if(!S.plays[g.id] && !phone()) app.querySelector('#rules').classList.add('show');
  // telefone: patarimas apie meniu – tik vieną kartą per visą naudojimą, juostoje (neuždengia žaidimo)
  if(phone() && !S.menuHint){ S.menuHint = 1; save(); setTimeout(()=>{ if(!mbtn.isConnected) return; const t = h('div',{class:'ghint',role:'status'}, 'Lygis, užduotys ir taisyklės – mygtuke ☰'); app.querySelector('.gbar').append(t); setTimeout(()=>t.remove(), 3500); }, 300); }
  const msel = app.querySelector('#gmode');
  if(msel) msel.onchange = ()=>{ sheet(false); mode = msel.value; pvp = mode!=='ai'; S.mode[g.id] = mode; save(); if(mode!=='net' && NET){ NET.destroy(); NET=null; } start(); };
  function bar(){
    lsel.style.display = tk.style.display = pvp ? 'none' : '';
    lsel.innerHTML = L.map((l,i)=>`<option value="${i}" ${i===lvl?'selected':''}>${l.n} · ${l.t} (${doneN(g.id,i)}/${TASKS})</option>`).join('');
    tk.innerHTML = '<span class="note">Užduotis</span>'+Array.from({length:TASKS},(_,i)=>{const d=isDone(g.id,lvl,i);return `<button class="tk ${d?'done':''} ${i===task?'cur':''}" data-t="${i}" aria-label="Užduotis ${i+1}${d?', įveikta':''}">${i+1}</button>`}).join('');
    const b = app.querySelector('#gbest'); if(b) b.textContent = fmtScore(g,bestOf(g.id,lvl));
    tk.querySelectorAll('.tk').forEach(b=>b.onclick=()=>{ task=+b.dataset.t; sheet(false); start(); });
  }
  function go(l, t){ lvl=l; S.lvl[g.id]=l; save(); task = t==null ? firstOpen(g.id,l) : t; start(); }
  lsel.onchange = ()=>{ sheet(false); go(+lsel.value); };
  app.querySelector('#grs').onclick = ()=>{ sheet(false); start(); };
  let ended = false;
  function finish(won, text, score){
    if(ended) return; ended = true;
    if(pvp){ // dviejų žaidėjų partija: be XP, rekordų ir progreso
      const ov = h('div',{class:'overlay',role:'dialog','aria-modal':'true','aria-label':'Partija baigta'},
        h('div',{class:'box'}, h('h2',null,'Partija baigta'), h('div',{class:'sc'}, text||''),
          h('div',{class:'row'}, h('button',{class:'btn',onclick:()=>{ov.remove(); start();}},'Žaisti dar'),
            h('button',{class:'btn alt',onclick:()=>{ov.remove();}},'Peržiūrėti'),
            h('a',{class:'btn alt',href:'#pvp'},'Kiti žaidimai'))));
      document.body.append(ov); ov.querySelector('.btn').focus(); return;
    }
    let rec = false;
    if(score!=null && won!==false && better(g, score, bestOf(g.id,lvl))){ setBest(g.id,lvl,score); rec = true; }
    const m = masks(g.id); const was = cnt(m[lvl]);
    if(won){
      S.wins[g.id]=(S.wins[g.id]||0)+1;
      const t=today(); S.days[t]=S.days[t]||[]; if(!S.days[t].includes(g.id)) S.days[t].push(g.id);
      S.xp += 10 + lvl*10;
      m[lvl] |= 1<<task;
    }
    S.log.push({t:Date.now(), g:g.id, l:lvl, k:task, w:won?1:0});
    if(S.log.length>3000) S.log.splice(0, S.log.length-3000);
    save(); bar();
    const now = cnt(m[lvl]); const levelDone = won && now>=TASKS && was<TASKS;
    let nt = -1; for(let k=1;k<=TASKS;k++){ const t=(task+k)%TASKS; if(!isDone(g.id,lvl,t)){ nt=t; break; } }
    const nextBtn = won
      ? (nt>=0
          ? h('button',{class:'btn',onclick:()=>{ov.remove(); go(lvl, nt);}},'Kita užduotis ('+(nt+1)+'/'+TASKS+')')
          : (lvl<L.length-1 ? h('button',{class:'btn',onclick:()=>{ov.remove(); go(lvl+1);}},'Kitas lygis: '+(g.kids?L[lvl+1].n:lvl+2)) : null))
      : h('button',{class:'btn',onclick:()=>{ov.remove(); start();}},'Bandyti dar');
    const i = info(g), v = est(g.id);
    const comment = levelDone && i && i.tiers && !g.kids ? i.tiers[tierOf(lvl+1)] : null;
    const ov = h('div',{class:'overlay',role:'dialog','aria-modal':'true','aria-label':levelDone?'Lygis įveiktas!':(won?'Puiku!':(won===false?'Nepavyko':'Pabaiga'))},
      h('div',{class:'box'},
        h('h2',null, levelDone?'Lygis įveiktas!':(won?(g.kids?'Šaunuolis!':'Puiku!'):(won===false?(g.kids?'Beveik!':'Nepavyko'):'Pabaiga'))),
        h('div',{class:'sc'}, text||'',
          h('div',{class:'note'}, L[lvl].n+' · užduotis '+(task+1)+'/'+TASKS + (won?' įveikta':'')),
          score!=null? h('div',null,'Rezultatas: ', h('b',null,fmtScore(g,score)), rec?' — naujas rekordas!':'') : null,
          won? h('div',{class:'note'},'+'+(10+lvl*10)+' XP · lygyje įveikta '+now+'/'+TASKS):null,
          comment? h('p',{class:'ovc'}, comment):null,
          i && i.r && B.REGIONS[i.r[0]] ? h('div',{class:'note'},(B.ABILITIES[i.a]?B.ABILITIES[i.a].n:CATS[g.cat].n)+(v!=null&&!g.kids?' · šiame žaidime ~'+num(v)+' iš 6':'')):null),
        h('div',{class:'row'}, nextBtn,
          won? h('button',{class:'btn alt',onclick:()=>{ov.remove(); start();}},'Kartoti'):null,
          h('button',{class:'btn alt',onclick:()=>{ov.remove();}},'Peržiūrėti'),
          h('a',{class:'btn alt',href:g.kids?'#vaikams':'#zaidimai'},'Visi žaidimai'),
          h('a',{class:'btn alt',href:'#'},'Į pradžią'))));
    document.body.append(ov);
    ov.querySelector('.btn').focus();
  }
  function start(){
    clearRun(); ended = false;
    rootEl.innerHTML=''; st.textContent='';
    if(!pvp){ S.plays[g.id]=(S.plays[g.id]||0)+1; save(); } bar();
    if(mode==='net'){ if(!NET) NET = IQ_P2P.gameLink(g, ()=>start()); if(!NET.connected()){ NET.pair(rootEl); return; } }
    const api = {
      pvp, net: mode==='net' ? NET.begin(rootEl) : null, level: lvl, task, tasks: TASKS, iq: L[lvl].iq, age: g.kids ? 5+lvl : null,
      seed: hashStr(g.id+':'+lvl+':'+task),
      best: bestOf(g.id,lvl),
      status(t){ st.textContent = t; },
      win(text, score){ finish(true, text, score); },
      lose(text, score){ finish(false, text, score); },
      end(text, score){ finish(null, text, score); },
      record(score){ if(better(g,score,bestOf(g.id,lvl))){ setBest(g.id,lvl,score); save(); const b=app.querySelector('#gbest'); if(b) b.textContent=fmtScore(g,score); } },
      after(ms, fn){ const t=setTimeout(fn, ms); timers.push(t); return t; },
      every(ms, fn){ const t=setInterval(fn, ms); timers.push(t); return t; },
      key(fn){ keyFns.push(fn); document.addEventListener('keydown', fn); },
      restart: ()=>start(),
      toast,
      get ended(){ return ended; }
    };
    try{ cleanup = g.start(rootEl, api); }
    catch(e){ console.error(e); rootEl.innerHTML='<p class="info">Klaida paleidžiant žaidimą.</p>'; }
  }
  start();
}
function toast(t, ms){
  const e = h('div',{class:'toast',role:'status'}, t); document.body.append(e);
  setTimeout(()=>e.remove(), ms||1600);
}

function route(){
  clearRun();
  document.body.classList.remove('ingame');
  const id = decodeURIComponent(location.hash.slice(1));
  if(!byId[id]) lastList = id;
  document.querySelectorAll('.nav a').forEach(a=>a.classList.toggle('on', a.getAttribute('href')==='#'+id || (!id && a.getAttribute('href')==='#')));
  document.querySelectorAll('.nav a').forEach(a=>{ const h=a.getAttribute('href').slice(1); if(['treniruote','dvikovos'].includes(h)) a.hidden = !(window.IQ_PAGES && IQ_PAGES[h]); });
  if(id==='progresas') review();
  else if(id==='vaikams') kidsPage();
  else if(id==='zaidimai') allGames();
  else if(ZONES[id]) zonePage(id);
  else if(window.IQ_PAGES && IQ_PAGES[id]) IQ_PAGES[id].render(app);
  else if(byId[id]) play(byId[id]);
  else home();
  window.scrollTo(0,0);
}
// po perėjimo į kitą vaizdą fokusas – ant antraštės, kad ekrano skaitytuvas žinotų, kur atsidūrė
window.addEventListener('hashchange', ()=>{ route(); const t = app.querySelector('h1'); if(t && document.activeElement===document.body){ t.tabIndex = -1; t.focus({preventScroll:true}); } });
window.addEventListener('DOMContentLoaded', route);
})();
