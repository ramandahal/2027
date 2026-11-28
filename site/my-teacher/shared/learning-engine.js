/* My Teacher local achievement engine. No network or identity fields. */
(()=>{"use strict";
const key="my-teacher-passport-v1",allowed=new Set(["MT-K-MATH-001","MT-3-MATH-001"]);
const lessonInfo={
 "MT-K-MATH-001":{title:"The Wonderful World of Numbers",subtitle:"Counting and building groups of 1–5",file:"my-teacher-counting-certificate.svg"},
 "MT-3-MATH-001":{title:"The Power of Multiplication",subtitle:"Arrays, equal groups, and multiplication strategies",file:"my-teacher-multiplication-certificate.svg"}
};
let records=[];
function validate(data){if(!data||data.schemaVersion!==1||!Array.isArray(data.mastered)||data.mastered.length>1000)throw Error("Invalid passport");return [...new Set(data.mastered.filter(x=>typeof x==="string"&&allowed.has(x)))];}
try{const raw=localStorage.getItem(key);if(raw)records=validate(JSON.parse(raw));}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({schemaVersion:1,mastered:records}));return true}catch{return false}}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function certificate(id){if(!records.includes(id))throw Error("Mastery required");const lesson=lessonInfo[id];if(!lesson)throw Error("Unknown lesson");const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700" viewBox="0 0 1000 700"><rect width="1000" height="700" fill="#f7f3e7"/><rect x="30" y="30" width="940" height="640" rx="20" fill="none" stroke="#176b70" stroke-width="5"/><g text-anchor="middle" fill="#15394e" font-family="sans-serif"><text x="500" y="140" font-size="30">BillionPrompts.ai · My Teacher</text><text x="500" y="240" font-size="52">Certificate of Mastery</text><text x="500" y="330" font-size="42">'+lesson.title+'</text><text x="500" y="405" font-size="23">'+lesson.subtitle+'</text><text x="500" y="510" font-size="22">Learn · Build · Discover · Enjoy · Master</text><text x="500" y="590" font-size="18">Anonymous learning achievement · Local record</text></g></svg>';download(lesson.file,svg,"image/svg+xml")}
window.MyTeacher=Object.freeze({
 master(id){if(!allowed.has(id))throw Error("Unknown lesson");if(!records.includes(id))records.push(id);return save()},
 unmaster(id){records=records.filter(x=>x!==id);return save()},
 has(id){return records.includes(id)},
 export(){download("my-teacher-passport.json",JSON.stringify({schemaVersion:1,mastered:records},null,2),"application/json")},
 async import(file){if(!file||file.size>65536)throw Error("Invalid file size");const incoming=validate(JSON.parse(await file.text()));records=[...new Set([...records,...incoming])];return save()},
 reset(){records=[];return save()},
 certificate
});
})();