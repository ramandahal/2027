'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../site/my-teacher/lessons/grade6-ratios/model.js');
let count=0;
for(let a=1;a<=24;a++)for(let b=1;b<=24;b++){assert.equal(M.equivalent(a,b),a*3===b*2);count++;}
for(const bad of [0,-1,25,1.5,NaN,Infinity,'2'])assert.equal(M.equivalent(bad,3),false);
assert.equal(M.equivalent(3,2),false);assert.equal(M.equivalent(3,4),false);
for(let qa=1;qa<=12;qa++)for(let qb=1;qb<=12;qb++)for(let ra=1;ra<=4;ra++)for(let rb=1;rb<=4;rb++)assert.equal(M.compare(qa*ra,qa,qb*rb,qb),Math.sign(ra-rb));
assert.equal(M.compare(1000,7,1300,9),-1);assert.equal(M.compare(900,6,600,4),0);
assert.match(M.rate(1,8),/≈ 0.13/);assert.match(M.rate(1,4),/= 0.25/);assert.match(M.rate(100,3),/≈ 33.33/);assert.match(M.rate(900,6),/= 150.00/);
for(const bad of [0,-1,13,1.5,NaN])assert.throws(()=>M.compare(100,bad,100,1));
for(let t=0;t<=12;t++)assert.equal(M.distance(t),t*30);
for(const t of [-1,13,1.5,NaN])assert.throws(()=>M.distance(t));
let previous='';
for(let n=0;n<100;n++){
 const items=M.form(n);assert.equal(items.length,8);assert.notEqual(JSON.stringify(items),previous);previous=JSON.stringify(items);
 const answer={};items.forEach(x=>{answer[x.id]=x.answer;if(x.type==='construct'){assert.ok(Number(x.answer)>=1&&Number(x.answer)<=32);}else{assert.equal(new Set(x.options).size,x.options.length);assert.ok(x.options.includes(x.answer));}});
 // Independent arithmetic checks for both construction questions and speed, not a copied key.
 const a=items[2].prompt.match(/equivalent to (\d+):(\d+).*With (\d+)/);assert.equal(Number(items[2].answer),Number(a[3])/Number(a[1])*Number(a[2]));
 const speed=items[5].prompt.match(/travels (\d+) m.*How far in (\d+)/);assert.equal(items[5].answer,`${Number(speed[1])/3*Number(speed[2])} m`);
 assert.equal(M.score(items,answer).mastered,true);
 for(const x of items){const bad={...answer,[x.id]:'wrong'};const scored=M.score(items,bad);assert.equal(scored.mastered,false);assert.equal(scored.groups[x.area],false);}
 assert.equal(M.score(items,{}).mastered,false);
}
const source=fs.readFileSync('site/my-teacher/shared/learning-engine.js','utf8');
function engine(raw=null,blocked=false){let stored=raw,downloads=[];const context={window:{},localStorage:{getItem(){if(blocked)throw Error();return stored;},setItem(k,v){if(blocked)throw Error();stored=v;}},URL:{createObjectURL(b){downloads.push(b);return 'blob:test';},revokeObjectURL(){}},Blob,document:{createElement(){return {click(){}};}},setTimeout(){}};vm.runInNewContext(source,context);return {api:context.window.MyTeacher,read:()=>stored,downloads};}
(async()=>{
 const e=engine(JSON.stringify({schemaVersion:1,mastered:['MT-K-MATH-001']}));assert.equal(e.api.has('MT-K-MATH-001'),true);assert.throws(()=>e.api.certificate('MT-6-MATH-001'));assert.equal(e.api.master('MT-6-MATH-001'),true);e.api.master('MT-6-MATH-001');assert.equal(JSON.parse(e.read()).mastered.length,2);
 e.api.certificate('MT-6-MATH-001');assert.match(await e.downloads.at(-1).text(),/Junior Ratio Engineer/);e.api.certificate('MT-K-MATH-001');assert.match(await e.downloads.at(-1).text(),/Wonderful World of Numbers/);
 for(const data of [{schemaVersion:1,mastered:['<script>']},{schemaVersion:2,mastered:[]},{schemaVersion:1,mastered:[],name:'not-allowed'},{schemaVersion:1,mastered:[4]},null])await assert.rejects(e.api.import({size:200,text:async()=>JSON.stringify(data)}));
 await assert.rejects(e.api.import({size:65537,text:async()=>''}));await assert.rejects(e.api.import({size:4,text:async()=>'{'}));
 e.api.export();const exported=await e.downloads.at(-1).text();const other=engine();await other.api.import({size:exported.length,text:async()=>exported});assert.equal(other.api.has('MT-6-MATH-001'),true);other.api.reset();assert.equal(other.api.has('MT-6-MATH-001'),false);
 const blocked=engine(null,true);assert.equal(blocked.api.master('MT-6-MATH-001'),false);assert.equal(blocked.api.has('MT-6-MATH-001'),true);assert.equal(blocked.api.reset(),false);assert.equal(blocked.api.has('MT-6-MATH-001'),false);
 console.log(`PASS: ${count} recipe pairs; 2304 rate comparisons; boundaries; 100 mastery forms, 800 single-item failures; Passport import/export/reset, both certificates, blocked storage.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
