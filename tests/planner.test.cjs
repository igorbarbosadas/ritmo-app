const test=require('node:test');
const assert=require('node:assert/strict');
require('../dist/planner.js');
const P=globalThis.RitmoPlanner;
const make=(x={})=>({...P.defaultProfile(),gear:['dumbbells','mat','chair','wall'],assessmentComplete:true,cleared:true,pain:'none',legPermission:true,floorOk:true,...x});
test('beginners do not get consecutive strength sessions or excessive sets',()=>{
 const p=P.generate(make({days:[0,1,2,3,4,5,6],level:'beginner'}));
 const strength=p.schedule.filter(x=>['p-a','p-b'].includes(x.planId));
 assert.ok(strength.length<=2);
 for(let i=0;i<strength.length;i++)for(let j=i+1;j<strength.length;j++){const d=Math.abs(strength[i].day-strength[j].day);assert.ok(Math.min(d,7-d)>1);}
 Object.values(p.configs).forEach(c=>c.exercises.forEach(e=>assert.ok(e.sets===1)));
});
test('pain and missing clinical guidance prevent leg and standing selections',()=>{
 const p=P.generate(make({pain:'sometimes',legPermission:false,cleared:false,floorOk:false}));
 assert.equal(p.status.ok,false);
 p.plans.flatMap(p=>p.exercises).forEach(k=>{assert.ok(!P.META[k].lower&&!P.META[k].standing&&!P.META[k].floor);});
});
test('active pain always blocks the guided workout',()=>{
 assert.equal(P.safeStatus(make({pain:'current'})).ok,false);
 assert.equal(P.eligible('sitstand',make({pain:'current'})),false);
});
test('equipment and restrictions constrain lists',()=>{
 const p=P.generate(make({gear:['chair'],avoid:['shoulders'],floorOk:false,legPermission:false}));
 p.plans.flatMap(p=>p.exercises).forEach(k=>{assert.ok(P.META[k].needs.every(e=>e==='chair'));assert.ok(!['raise','press','wallpush','row','shoulders'].includes(k));});
});
test('mobility goal selects only mobility routines',()=>{
 const p=P.generate(make({goal:'mobility',days:[0,2,4]}));
 assert.ok(p.schedule.every(x=>x.planId==='p-m'));
 assert.ok(p.plans.every(x=>x.id==='p-m'));
});
test('past load is used as reference but not increased, and equipment limit caps it',()=>{
 const p=P.generate(make({gear:['dumbbells','chair'],maxLoad:'3',days:[0],minutes:30}),[{date:'2026-12-20',id:'a',sets:[{key:'curl',amount:5,load:4}]}]);
 const curl=p.configs['p-a'].exercises.find(e=>e.key==='curl');
 assert.ok(curl);assert.equal(curl.load,3);assert.equal(curl.amount,5);
});
test('no available exercises returns an explicit empty plan, not unsupported ones',()=>{
 const p=P.generate(make({gear:['mat'],floorOk:false,legPermission:false}));
 assert.equal(p.noEligible,true);assert.equal(p.plans.length,0);
});
test('heavy prior effort reduces volume and opens longer recovery',()=>{
 const p=P.generate(make({level:'experienced',minutes:30,days:[0,2,4]}),[{date:'2026-12-20',id:'a',effort:'heavy',sets:[]}]);
 assert.equal(p.schedule.filter(x=>['p-a','p-b'].includes(x.planId)).length,1);
 assert.equal(p.configs['p-a'].rest,120);
 p.configs['p-a'].exercises.forEach(e=>{assert.equal(e.sets,1);assert.equal(e.amount,4);});
});

test('new profiles use a neutral goal, no equipment or medication assumptions',()=>{
 const p=P.defaultProfile();assert.equal(p.goal,'fitness');assert.deepEqual(p.gear,[]);assert.equal(p.medicationTracking,false);assert.equal(p.age,'');assert.equal(p.weight,'');assert.equal(P.safeStatus(p).ok,false);
});

test('readiness states explain missing guidance, active symptoms and assessment',()=>{
 for(const [profile,reason] of [[make({cleared:false,pain:'sometimes'}),'guidance'],[make({pain:'current'}),'pain'],[make({assessmentComplete:false}),'assessment'],[make({pain:'unknown'}),'assessment']]){
  const status=P.sessionStatus(profile,null,false);assert.equal(status.ok,false);assert.equal(status.reason,reason);assert.ok(status.detail.length>10);
 }
});
test('readiness blocks current-day symptoms, hydration trouble and interrupted sessions',()=>{
 for(const [checkin,interrupted,reason] of [[{mood:'Com mal-estar'},false,'checkin'],[{water:'Dificuldade de beber líquidos'},false,'checkin'],[null,true,'interrupted']]){
  const status=P.sessionStatus(make(),checkin,interrupted);assert.equal(status.ok,false);assert.equal(status.reason,reason);
 }
});
test('eligible assessed session can start but incompatible movements cannot',()=>{
 assert.equal(P.sessionStatus(make(),null,false,{exercises:['curl','row']}).ok,true);
 const status=P.sessionStatus(make({gear:['chair']}),null,false,{exercises:['curl']});
 assert.equal(status.ok,false);assert.equal(status.reason,'plan');
});
