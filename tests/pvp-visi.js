// Sužaidžia po vieną 2 žaidėjų partiją kiekviename žaidime (atsitiktiniai legalūs ėjimai abiem pusėms).
const { execFileSync } = require('child_process'); const path=require('path');
const ids=['sachmatai','saskes','barikada','reversi','keturi','gomoku','ultimate','mankala','taskai','hex','nim','go','nardai','kinsaskes','vilkas'];
let bad=0;
for(const id of ids){ try{ const out=execFileSync('node',[path.join(__dirname,'pvp-zaisti.js'),id,'1','pvp','390','8'],{encoding:'utf8',timeout:600000}); const last=out.trim().split('\n').pop(); console.log(id.padEnd(10), last); if(/FAIL|JS KLAIDOS/.test(out)) bad++; }catch(e){ bad++; console.log(id,'NEPAVYKO',String(e.stdout||e).split('\n').slice(-3).join(' ')); } }
console.log(bad? 'PVP KLAIDŲ: '+bad : 'VISI PVP TESTAI PRAĖJO');
