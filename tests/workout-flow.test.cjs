const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');

// Exercise real controller functions with an isolated, synthetic profile.
// No browser storage or real health records are used.
function fixture(overrides={}){
 const storage=new Map(),nodes=new Map(),events={};
 const node=()=>({textContent:'',innerHTML:'',dataset:{},classList:{add(){},remove(){}},setAttribute(){},getAttribute(){return "";},addEventListener(){},querySelector(){return null;}});
 const context=vm.createContext({console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},location:{hash:'#inicio'},document:{body:node(),documentElement:node(),querySelector(s){if(['#planner-form','#weight-chart','#page .motion-view'].includes(s))return null;if(!nodes.has(s))nodes.set(s,node());return nodes.get(s);},addEventListener(k,f){events[k]=f;}},requestAnimationFrame(){},setTimeout(){return 1;},clearTimeout(){},setInterval(){return 1;},clearInterval(){},addEventListener(){},scrollTo(){},FormData:class {constructor(data){this.data=data;}get(k){return this.data[k]??null;}getAll(k){return this.data[k]??[];}has(k){return Object.hasOwn(this.data,k);}*[Symbol.iterator](){yield*Object.entries(this.data);}}});
 context.document.getElementById=id=>nodes.get('#'+id)||null;
 context.nodes=nodes;
 context.window=context;
 const run=source=>vm.runInContext(source,context);
 for(const file of ['exercise.js','planner.js','insights.js','agenda.js','profiles.js','app.js'])run(fs.readFileSync(path.join(__dirname,'../dist',file),'utf8'));
 context.overrides=overrides;
 run(`
 state.profile={...P.defaultProfile(),age:'35',gear:['chair','dumbbells','mat','wall'],days:[0,2,4],assessmentComplete:true,pain:'sometimes',cleared:false,...overrides};
 applyGenerated(P.generate(state.profile,[]));selectedPlanId=plans[0].id;
 let requestedPage=null, capturedModal=null,lastNotice='';
 navTo=id=>{requestedPage=id;page=id;};
 openModal=(title,subtitle,body,handler,submit)=>{capturedModal={title,body,handler,submit};};
 announce=msg=>lastNotice=msg;
 render=()=>{};scrollSession=()=>{};
 `);
 return run;
}
test('blocked routine has an actionable review button, not a disabled start',()=>{
 const run=fixture();
 const html=run('workoutPage()');
 assert.match(html,/data-start="p-a">Revisar avaliação/);
 assert.doesNotMatch(html,/data-start="p-a" disabled/);
 run("start('p-a')");
 assert.equal(run('requestedPage'),'plano');
 assert.equal(run('requestedWizardStep'),2);
 assert.equal(run('reviewFromWorkout'),true);
 assert.equal(run('activeSession'),null);
 assert.match(run('plannerPage()'),/Salvar e voltar aos treinos/);
});
test('cleared synthetic profile must acknowledge well-being before a session can start',()=>{
 const run=fixture({cleared:true,pain:'none'});
 assert.match(run('workoutPage()'),/data-start="p-a">Iniciar treino/);
 run("start('p-a')");
 assert.equal(run('capturedModal.title'),'Antes de começar');
 assert.throws(()=>run('capturedModal.handler({})'),/Confirme/);
 assert.equal(run('activeSession'),null);
 run("capturedModal.handler({well:'on'})");
 assert.equal(run('activeSession.id'),'p-a');
 assert.equal(run('activeSession.entries.length'),0);
 assert.match(run('workoutPage()'),/series-form/);
 run("registerSeries({amount:'5',load:'2'})");
 assert.equal(run('activeSession.entries.length'),1);
 assert.equal(run('activeSession.entries[0].amount'),5);
 assert.equal(run('activeSession.entries[0].load'),2);
 assert.ok(run('activeSession.restEnd>0'));
 assert.ok(run('profiles.read().session.entries.length===1'));
 run('finishSession()');
 assert.equal(run('capturedModal.title'),'Salvar sessão');
 run("capturedModal.handler({name:'Treino de teste',date:dateLocal(),minutes:'5',effort:'comfortable',notes:''})");
 assert.equal(run('activeSession'),null);
 assert.equal(run('state.workouts[0].sets.length'),1);
});
test('same-day symptoms prevent entry even after safety confirmation screen opened',()=>{
 const run=fixture({cleared:true,pain:'none'});
 run("start('p-a');state.checkins.push({date:dateLocal(),mood:'Com mal-estar'})");
 assert.throws(()=>run("capturedModal.handler({well:'on'})"),/mal-estar/);
 assert.equal(run('activeSession'),null);
 run("start('p-a')");
 assert.equal(run('capturedModal.title'),'Adie seu treino agora');
});

test('review saves and returns to the routine without inventing clinical clearance',()=>{
 const run=fixture();
 run("state.planConfig['p-a'].rest=110;start('p-a')");
 run("submitPlanner({name:'',age:'35',height:'',weight:'',goal:'fitness',level:'beginner',days:['0','2','4'],minutes:'20',gear:['chair','dumbbells','mat','wall'],maxLoad:'',pain:'sometimes',avoid:[]})");
 assert.equal(run('requestedPage'),'treinos');
 assert.equal(run('state.profile.cleared'),false);
 assert.equal(run('activeSession'),null);
 assert.equal(run('state.planConfig["p-a"].rest'),110);
 assert.match(run('workoutPage()'),/Revisar avaliação/);
});

test('home prioritizes the scheduled session and retains safety readiness',()=>{
 const run=fixture({cleared:true,pain:'none',days:[0,1,2,3,4,5,6]});
 run("state.generated.schedule=[{day:(new Date().getDay()+6)%7,planId:'p-a'}]");
 const home=run('overview()');
 assert.match(home,/data-start="p-a">Iniciar treino/);
 assert.match(home,/Esta semana/);
 assert.match(home,/data-open-plan="p-a"/);
 run("state.profile.cleared=false");
 assert.match(run('overview()'),/data-start="p-a">Revisar avaliação/);
 assert.match(run('overview()'),/aguardando orientação profissional/);
});
test('session quantity controls adjust only actual entered repetitions and respect bounds',()=>{
 const run=fixture({cleared:true,pain:'none'});
 run("start('p-a');capturedModal.handler({well:'on'});nodes.set('#actual-amount',{value:'6',min:'1',max:'99',focus(){}})");
 run("stepSessionInput('actual-amount',1)");
 assert.equal(run("nodes.get('#actual-amount').value"),'7');
 run("nodes.get('#actual-amount').value='1';stepSessionInput('actual-amount',-1)");
 assert.equal(run("nodes.get('#actual-amount').value"),'1');
 run("nodes.get('#actual-amount').value='99';stepSessionInput('actual-amount',1)");
 assert.equal(run("nodes.get('#actual-amount').value"),'99');
 assert.equal(run('activeSession.entries.length'),0);
 assert.match(run('sessionMarkup()'),/Concluir série/);
});

test('library search handles multiple words and accented muscle names',()=>{
 const run=fixture();
 run("libraryQuery='halteres bíceps'");
 assert.deepEqual(Array.from(run('libraryKeys()')).sort(),['curl','row']);
 run("libraryQuery='gluteos colchonete'");
 assert.deepEqual(Array.from(run('libraryKeys()')),['bridge']);
 assert.match(run('librarySection()'),/1 de 12 movimentos/);
 run("libraryQuery='nao existe'");
 assert.match(run('libraryCards()'),/Limpar filtros/);
});
test('library reference formats and favorites are independent filters',()=>{
 const run=fixture();
 run("libraryMedia='video'");
 assert.equal(run('libraryKeys().length'),6);
 run("libraryGroup='favorites';state.favorites=['row','breath']");
 assert.deepEqual(Array.from(run('libraryKeys()')),['row']);
 run("libraryMedia='all'");
 assert.deepEqual(Array.from(run('libraryKeys()')).sort(),['breath','row']);
 run("libraryGroup='compatible';state.profile.assessmentComplete=false");
 assert.equal(run('libraryKeys().length'),0);
});
test('session places real series input before media and exposes execution instructions',()=>{
 const run=fixture({cleared:true,pain:'none'});
 run("start('p-a');capturedModal.handler({well:'on'})");
 const html=run('sessionMarkup()');
 assert.ok(html.indexOf('id="series-form"')<html.indexOf('data-motion='));
 assert.match(html,/Planejado/);
 assert.match(html,/Como executar/);
 assert.match(html,/Concluir série/);
 assert.match(html,/Encerrar e salvar/);
});
