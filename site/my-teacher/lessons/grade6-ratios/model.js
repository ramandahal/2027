/* Pure ratio relationships shared by the lesson and regression checks. */
(function(root){
'use strict';
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function equivalent(a,b,p=2,q=3){return integer(a,1,24)&&integer(b,1,24)&&integer(p,1,24)&&integer(q,1,24)&&a*q===b*p;}
function compare(ca,qa,cb,qb){if(![ca,cb].every(x=>integer(x,1,10000))||![qa,qb].every(x=>integer(x,1,12)))throw Error('Use whole quantities 1–12 and prices 1–10000 cents.');return Math.sign(ca*qb-cb*qa);}
const gcd=(a,b)=>b?gcd(b,a%b):a;
function rate(c,q){compare(c,q,c,q);const d=gcd(c,q),rounded=(c*100)%q!==0;return `${c/d}/${q/d} cents per item${rounded?' ≈ ':' = '}${(c/q).toFixed(2)} cents per item${rounded?' (decimal rounded)':''}`;}

function distance(t){if(!integer(t,0,12))throw Error('Time must be 0–12 minutes.');return 30*t;}
function choices(answer,others,seed){const all=[...new Set([String(answer),...others.map(String)])];const shift=seed%all.length;return all.slice(shift).concat(all.slice(0,shift));}
function form(n){
 const p=2+n%4,q=p+1+(Math.floor(n/4)%3),k=2+n%3,first=p*k,second=q*k;
 const rateA=120+5*(n%11),rateB=rateA+10,qa=4+n%4,qb=3+n%3;
 const speed=15+3*(n%9),time=4+n%5;
 const make=(id,area,prompt,answer,others,why,type='choice')=>({id,area,prompt,answer:String(answer),options:choices(answer,others,n+id.charCodeAt(1)),why,type});
 return [
 make('k1','Understand',`A kit has ${p} bolts for every ${q} nuts. What does bolts:nuts = ${p}:${q} mean?`,`${p} bolts for every ${q} nuts`,[`${q} bolts for every ${p} nuts`,`${p} bolts in ${q} total pieces`],`The first number describes bolts; the second describes nuts.`),
 make('k2','Understand',`For that kit, what is nuts:total pieces?`,`${q}:${p+q}`,[`${q}:${p}`,`${p}:${p+q}`],`There are ${p+q} pieces altogether, of which ${q} are nuts.`),
 make('a1','Apply',`Build bolts:nuts equivalent to ${p}:${q}. With ${first} bolts, select the number of nuts.`,second,[],`The scale factor is ${k}. Both quantities multiply by ${k}: ${first}:${second}.`,'construct'),
 make('a2','Apply',`Complete this ratio table: (${p}, ${q}), (${p*2}, ${q*2}), (${p*4}, ?).`,q*4,[q+3,p*4,q*3],`Four groups require 4 × ${q} = ${q*4}.`),
 make('p1','Solve',`Shop A: ${qa} notebooks for ${qa*rateA} cents. Shop B: ${qb} notebooks for ${qb*rateB} cents. Which costs less per notebook?`,'Shop A',['Shop B','Same unit cost'],`A costs ${rateA} cents per notebook; B costs ${rateB} cents. Compare equal quantities.`),
 make('p2','Solve',`A robot travels ${speed*3} m in 3 min at constant speed. How far in ${time} min?`,`${speed*time} m`,[`${speed*3*time} m`,`${speed*3+time} m`,`${speed*time+speed} m`],`${speed*3} ÷ 3 = ${speed} m/min; ${speed} × ${time} = ${speed*time} m.`),
 make('r1','Reason',`Why are ${p}:${q} and ${p*3}:${q*3} equivalent?`,'Both quantities multiply by 3',['Both quantities increase by 3','The totals are equal'],`Multiplying each quantity by the same factor preserves the relationship.`),
 make('r2','Reason',`Someone adds 1 to both parts of ${p}:${q}. Which calculation proves ${p+1}:${q+1} is NOT equivalent?`,`${p} × ${q+1} = ${p*(q+1)}; ${q} × ${p+1} = ${q*(p+1)}`,[`The totals are ${p+q} and ${p+q+2}`,`Both quantities increased by 1`],`The cross products are unequal. Equal differences or a shared addition do not establish equivalent ratios.`)
 ];
}
function score(items,answers){const groups={Understand:true,Apply:true,Solve:true,Reason:true};const results=items.map(x=>{const ok=String(answers[x.id]??'')===x.answer;groups[x.area]&&=ok;return {id:x.id,ok};});return {groups,results,mastered:Object.values(groups).every(Boolean)};}
const api={equivalent,compare,rate,distance,form,score};if(typeof module!=='undefined')module.exports=api;else root.RatioMath=Object.freeze(api);
})(typeof window!=='undefined'?window:globalThis);
