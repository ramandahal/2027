/* Cell model and assessment rules, shared by the lesson and Node checks. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CellCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const parts={
 membrane:{name:'Cell membrane',zone:'boundary',role:'Selectively controls what enters and leaves the cell.',effect:'Exchange regulation is impaired.'},
 cytoplasm:{name:'Cytoplasm',zone:'region',role:'The region inside the membrane and outside the nucleus; many cell reactions happen here.'},
 nucleus:{name:'Nucleus',zone:'inside',role:'Contains most genetic information in these cells, helping regulate cell activities.',effect:'Genetic regulation and maintenance are impaired.'},
 mitochondria:{name:'Mitochondria',zone:'inside',role:'Help transfer energy from food into a usable form through cellular respiration.',effect:'Energy supply through cellular respiration is impaired; this does not mean all energy production stops.'},
 ribosomes:{name:'Ribosomes',zone:'inside',role:'Build proteins used in cell structures and activities.',effect:'Protein production is impaired.'},
 wall:{name:'Cell wall',zone:'outside',role:'Supports and protects a plant cell outside its membrane.'},
 chloroplasts:{name:'Chloroplasts',zone:'inside',role:'Capture light energy to help make sugars through photosynthesis.',effect:'Sugar production through photosynthesis is impaired.'},
 vacuole:{name:'Large central vacuole',zone:'inside',role:'Stores water and other substances; helps support a plant cell when full.'}
};
const required={animal:['membrane','cytoplasm','nucleus','mitochondria','ribosomes'],plant:Object.keys(parts)};
const zones={outside:'Outside the membrane',boundary:'Cell boundary',region:'Interior region',inside:'Within the cytoplasm'};
function validPlacement(type,id,zone){return !!required[type]?.includes(id)&&parts[id].zone===zone;}
function complete(type,placements){return !!required[type]&&Object.keys(placements).length===required[type].length&&required[type].every(id=>validPlacement(type,id,placements[id]));}
function faults(type){return ['membrane','nucleus','mitochondria','ribosomes',...(type==='plant'?['chloroplasts']:[])];}
function effects(type,impaired){return faults(type).filter(id=>impaired.includes(id)).map(id=>parts[id].effect);}
const Q=(group,prompt,options,answer,why)=>({group,prompt,options,answer,why});
const forms=[
 {type:'animal',questions:[
 Q('Knowledge','Which boundary selectively controls movement into and out of a cell?',['Cell wall','Cell membrane','Nucleus'],1,'The membrane controls exchange. A plant cell wall mainly provides support.'),
 Q('Knowledge','A plant cell needs support outside its membrane. Which part provides it?',['Cell wall','Mitochondrion','Ribosome'],0,'The wall sits outside the membrane and supports the plant cell.'),
 Q('Application','Both plant and animal cells use food energy for cell activities. Which shared part helps?',['Chloroplasts only','Mitochondria','Cell walls'],1,'Mitochondria contribute to energy supply in both model cells.'),
 Q('Problem-solving','A leaf cell’s chloroplast function is impaired. What is directly affected?',['Its identity changes to animal','Exchange regulation alone','Sugar production using light'],2,'Chloroplasts contribute to photosynthesis; losing function does not change cell identity.'),
 Q('Problem-solving','A cell’s membrane no longer controls exchange effectively. Predict the consequence.',['Regulating entry and exit is harder','A new cell wall appears','All other activities instantly stop'],0,'A failing boundary disrupts regulated exchange, without proving that every other process instantly stops.'),
 Q('Reflection','Why do the plant and animal models share several structures?',['Every cell must look identical','They carry out many shared cell functions','Plant cells are animal cells in a wall'],1,'Shared needs include exchange, using energy, and regulating activities.'),
 Q('Reflection','What cannot be established from our schematic alone?',['Where the model places its membrane','Which parts the model includes','What actual cells look like under a microscope'],2,'A schematic represents ideas; it is not direct microscopic evidence.')
 ]},
 {type:'plant',questions:[
 Q('Knowledge','Which plant-cell part mainly provides support outside the cell membrane?',['Nucleus','Cell wall','Chloroplast'],1,'The wall surrounds the membrane and supports the cell.'),
 Q('Knowledge','An animal cell has no wall. What still controls entry and exit?',['Cell membrane','Large central vacuole','Chloroplast'],0,'Both model cell types have a membrane that selectively controls exchange.'),
 Q('Application','A leaf cell uses light to help make sugars. Which part contributes to that function?',['Cell wall','Nucleus','Chloroplasts'],2,'Chloroplasts contribute to photosynthesis in photosynthetic plant cells.'),
 Q('Problem-solving','A root cell lacks chloroplasts. Can it still use mitochondria?',['Yes, it can use sugars supplied by the plant','No, every plant cell must have chloroplasts','Only if it becomes an animal cell'],0,'Nonphotosynthetic root cells use sugars transported from other parts of the plant.'),
 Q('Problem-solving','Mitochondrial function is impaired. What is the sound prediction?',['All energy production must be zero','Respiration-related energy supply is impaired','Photosynthesis must increase'],1,'Mitochondria contribute to cellular respiration; other energy-related processes can still occur.'),
 Q('Reflection','Why is a cell better described as a system than as unrelated parts?',['Parts carry out the same job','Only the nucleus matters','Parts contribute different functions to the whole cell'],2,'Coordinated contributions allow the cell to exchange materials, use energy, and maintain itself.'),
 Q('Reflection','Which evidence would go beyond our schematic?',['An enlarged copy of the same drawing','Observations from identified prepared slides with scale information','A more colorful model'],1,'Microscope observations provide evidence from specimens; enlarging drawings does not add observed detail.')
 ]}
];
function grade(form,answers,placements){const f=forms[form];if(!f)throw Error('Unknown form');const groups={Knowledge:true,Application:complete(f.type,placements),'Problem-solving':true,Reflection:true};f.questions.forEach((q,i)=>{groups[q.group]=groups[q.group]&&answers[i]===q.answer;});return {groups,mastered:Object.values(groups).every(Boolean)};}
const passportKeys=['schemaVersion','lessonId','lessonVersion','mastered','competencies','model'];
function validatePassport(p){if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>!passportKeys.includes(k))||Object.keys(p).length!==passportKeys.length||p.schemaVersion!==1||p.lessonId!=='MT-6-SCI-001'||p.lessonVersion!=='0.2.0'||typeof p.mastered!=='boolean'||!['animal','plant',null].includes(p.model))throw Error('This is not a supported Grade 6 cell passport.');const keys=['Knowledge','Application','Problem-solving','Reflection'];if(!p.competencies||typeof p.competencies!=='object'||Array.isArray(p.competencies)||Object.keys(p.competencies).length!==4||Object.keys(p.competencies).some(k=>!keys.includes(k))||keys.some(k=>typeof p.competencies[k]!=='boolean'))throw Error('Invalid competency record.');if(p.mastered!==keys.every(k=>p.competencies[k])||(p.mastered&&p.model===null))throw Error('Inconsistent mastery record.');return {schemaVersion:1,lessonId:p.lessonId,lessonVersion:p.lessonVersion,mastered:p.mastered,competencies:Object.fromEntries(keys.map(k=>[k,p.competencies[k]])),model:p.model};}
function blankPassport(){return {schemaVersion:1,lessonId:'MT-6-SCI-001',lessonVersion:'0.2.0',mastered:false,competencies:{Knowledge:false,Application:false,'Problem-solving':false,Reflection:false},model:null};}
return Object.freeze({parts,required,zones,validPlacement,complete,faults,effects,forms,grade,validatePassport,blankPassport});
});
