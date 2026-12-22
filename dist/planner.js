/* Local, transparent adaptive planner. No external AI API or medical inference. */
(function (root) {
'use strict';
const DAYS=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
const GOALS={loss:'Redução de gordura e preservação muscular',strength:'Força e resistência muscular',fitness:'Condicionamento e bem-estar',mobility:'Mobilidade e autonomia'};
const LEVELS={beginner:'Iniciante / retomando',regular:'Já treino com regularidade',experienced:'Tenho experiência'};
const EQUIPMENT={dumbbells:'Halteres (fixos ou ajustáveis)',mat:'Colchonete ou superfície confortável',chair:'Cadeira firme',wall:'Parede livre'};
const META={
 curl:{needs:['dumbbells','chair'],group:'arms',load:true},raise:{needs:['chair'],group:'shoulders'},
 press:{needs:['dumbbells','mat'],group:'push',load:true,floor:true},
 shoulders:{needs:['chair'],group:'mobility'},wrists:{needs:['chair'],group:'mobility'},breath:{needs:['chair'],group:'mobility',seconds:true},
 row:{needs:['dumbbells','chair'],group:'pull',load:true,back:true},wallpush:{needs:['wall'],group:'push',standing:true},
 sitstand:{needs:['chair'],group:'legs',lower:true,standing:true},calf:{needs:['chair'],group:'legs',lower:true,standing:true},
 bridge:{needs:['mat'],group:'legs',lower:true,floor:true,back:true},march:{needs:['chair'],group:'legs',lower:true}
};
function defaultProfile(){return {name:'',age:'',height:'',weight:'',goal:'fitness',level:'beginner',days:[0,2,4],minutes:20,equipment:'',gear:[],maxLoad:'',pain:'unknown',floorOk:false,legPermission:false,avoid:[],cleared:false,assessmentComplete:false,medication:false,medicationTracking:false};}
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Number(n)));
function safeStatus(p){
 if(!p.assessmentComplete)return {ok:false,reason:'assessment',text:'Complete sua avaliação inicial',detail:'Preencha as informações do perfil, equipamentos e bem-estar.'};
 if(p.pain==='current')return {ok:false,reason:'pain',text:'Dor ou mal-estar atual — aguarde avaliação',detail:'Não inicie uma sessão com dor ou mal-estar. Procure orientação profissional.'};
 if(p.pain==='unknown')return {ok:false,reason:'assessment',text:'Informe se há dor ou limitação',detail:'Revise a etapa de bem-estar da avaliação.'};
 if(!p.cleared)return {ok:false,reason:'guidance',text:'Rotina aguardando orientação profissional',detail:p.pain==='sometimes'?'Você informou dor ou queimação ao se movimentar. Procure avaliação profissional antes de começar. Registre a orientação recebida somente se ela realmente ocorreu.':'Ainda não há orientação profissional registrada. Revise a avaliação para informar uma orientação que você realmente recebeu.'};
 return {ok:true,reason:'ready',text:'Rotina disponível conforme orientação profissional'};
}
function sessionStatus(p,checkin,interrupted,plan){
 const status=safeStatus(p);
 if(!status.ok)return status;
 if(interrupted)return {ok:false,reason:'interrupted',text:'Treino interrompido hoje',detail:'O registro de hoje indica interrupção por dor ou mal-estar. Não retome o treino hoje; procure orientação se os sintomas persistirem.'};
 if(checkin?.mood==='Com mal-estar'||checkin?.water==='Dificuldade de beber líquidos')return {ok:false,reason:'checkin',text:'Adie seu treino agora',detail:'Seu check-in indica mal-estar ou dificuldade de hidratação. Se os sintomas persistirem ou forem importantes, procure orientação profissional.'};
 if(plan&&plan.exercises.some(k=>!eligible(k,p)))return {ok:false,reason:'plan',text:'Revise os movimentos do plano',detail:'A rotina contém exercícios incompatíveis com os equipamentos ou limitações informados. Atualize seu plano antes de iniciar.'};
 return status;
}
function eligible(key,p){
 const m=META[key]; if(!m)return false;
 if(!m.needs.every(e=>p.gear.includes(e)))return false;
 if(m.floor&&!p.floorOk)return false;
 if((m.lower||m.standing)&&(!p.legPermission||!p.cleared||p.pain==='current'||p.pain==='unknown'))return false;
 if(p.avoid.includes('shoulders')&&['raise','press','wallpush','row','shoulders'].includes(key))return false;
 if(p.avoid.includes('back')&&(m.back||m.floor))return false;
 if(p.avoid.includes('knees')&&m.lower)return false;
 return true;
}
function latestSet(logs,key){
 const ordered=[...logs].sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.id).localeCompare(String(a.id)));
 for(const w of ordered){const last=[...(Array.isArray(w.sets)?w.sets:[])].reverse().find(x=>x.key===key&&Number.isFinite(Number(x.amount))&&Number(x.amount)>0);if(last)return last;}
 return null;
}
function generate(input,logs=[]){
 const p={...defaultProfile(),...input};p.days=[...new Set((p.days||[]).map(Number).filter(d=>Number.isInteger(d)&&d>=0&&d<7))].sort((a,b)=>a-b);
 p.gear=Array.isArray(p.gear)?p.gear:[];p.avoid=Array.isArray(p.avoid)?p.avoid:[];
 const minutes=clamp(p.minutes||20,10,45), recent=[...logs].sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.id).localeCompare(String(a.id)))[0], needsRecovery=recent&&['heavy','stop'].includes(recent.effort), beginner=p.level==='beginner'||Number(p.age)>=65, maxStrength=needsRecovery?1:beginner||p.goal==='fitness'?2:3;
 const recovery=['shoulders','wrists','breath'].filter(k=>eligible(k,p));
 const strengthA=(p.goal==='strength'?['press','row','sitstand','curl','wallpush','raise','bridge','calf','march']:p.goal==='fitness'?['sitstand','wallpush','row','march','press','raise','curl','bridge','calf']:['sitstand','press','row','wallpush','curl','raise','calf','bridge','march']).filter(k=>eligible(k,p));
 const strengthB=['bridge','wallpush','row','sitstand','press','calf','raise','curl','march'].filter(k=>eligible(k,p));
 const limit=minutes<=10?2:minutes<=15?3:minutes<=25?4:5;
 const prefer=(arr)=>p.goal==='mobility'?[...arr].sort((a,b)=>Number(META[b].group==='legs')-Number(META[a].group==='legs')):arr;
 function pickStrength(arr){
  const result=[], groups=new Set();for(const k of prefer(arr)){const group=META[k].group;if(!groups.has(group)&&result.length<limit){groups.add(group);result.push(k);}}
  for(const k of arr){if(!result.includes(k)&&result.length<limit)result.push(k);}
  return result;
 }
 let a=pickStrength(strengthA),b=pickStrength(strengthB);
 if(!a.length)a=recovery.slice(0,limit);
 if(!b.length)b=recovery.slice(0,limit);
 const planA={id:'p-a',tag:'Treino A',name:'Força e controle',duration:'Personalizado · '+minutes+' min disponíveis',desc:'Movimentos selecionados para seu nível e equipamentos.',exercises:a};
 const planB={id:'p-b',tag:'Treino B',name:'Força e estabilidade',duration:'Personalizado · '+minutes+' min disponíveis',desc:'Variação dos movimentos, sem aumento obrigatório da carga.',exercises:b};
 const planR={id:'p-m',tag:'Recuperação',name:'Mobilidade e recuperação',duration:'Rotina leve · até '+minutes+' min',desc:'Movimentos suaves e pausa para recuperação; faça apenas o que for confortável.',exercises:recovery.slice(0,limit)};
 const all=[planA,planB,planR].filter(x=>x.exercises.length);
 const schedule=[],strengthDays=[];let strengthCount=0;
 for(const d of p.days){
  const near=strengthDays.some(x=>Math.min(Math.abs(d-x),7-Math.abs(d-x))<=1);
  const canStrength=a.length&&strengthA.length>0&&strengthCount<maxStrength&&!near&&p.goal!=='mobility';
  if(canStrength){const id=strengthCount%2===0?'p-a':'p-b';strengthDays.push(d);strengthCount++;schedule.push({day:d,planId:id});}
  else if(planR.exercises.length)schedule.push({day:d,planId:'p-m'});
  else schedule.push({day:d,planId:null});
 }
 if(p.goal==='mobility'&&schedule.length===0&&p.days.length&&a.length)schedule.push({day:p.days[0],planId:'p-a'});
 const used=new Set(schedule.map(x=>x.planId).filter(Boolean));const plans=all.filter(x=>used.has(x.id));const configs={};
 for(const plan of plans){
  const rec=plan.id==='p-m';
  const rest=rec?60:needsRecovery?120:beginner?90:75;const amount=needsRecovery?4:beginner?6:8;
  const allowedSets=minutes>=25&&!beginner&&!rec&&!needsRecovery?2:1;
  const sets=Math.max(1,Math.min(allowedSets,Math.floor(minutes*60/(plan.exercises.length*(amount*4+rest+22)))));
  configs[plan.id]={rest,exercises:plan.exercises.map(key=>{
   const meta=META[key],last=latestSet(logs,key);
   const prevAmount=last?Number(last.amount):null,validLoad=last&&last.load!==''&&last.load!=null&&Number.isFinite(Number(last.load));
   let load=meta.load&&validLoad?Number(last.load):'';
   if(load!==''&&p.maxLoad!==''&&Number.isFinite(Number(p.maxLoad)))load=Math.min(load,Math.max(0,Number(p.maxLoad)));
   const target=meta.seconds?20:rec?5:amount;
   return {key,sets:rec?1:sets,amount:prevAmount?Math.max(1,Math.min(target,prevAmount)):target,load};
  })};
 }
 const reasons=[
  p.days.length+' '+(p.days.length===1?'dia selecionado':'dias selecionados')+' · '+minutes+' min por sessão de referência.',
  needsRecovery?'Seu último treino foi sinalizado como pesado ou interrompido. A próxima rotina usa menos séries e pausa maior; reveja a orientação se houve dor ou mal-estar.':beginner?'Começo gradual, com poucas séries e intervalo maior.':'Séries moderadas, respeitando tempo, técnica e descanso.',
  p.legPermission&&p.cleared&&p.pain!=='current'&&p.pain!=='unknown'?'Movimentos de pernas incluídos apenas entre os que você informou estar autorizado a praticar.':'Movimentos que exigem esforço nas pernas foram retirados enquanto não houver orientação específica.',
  p.floorOk?'Movimentos no colchonete podem ser incluídos, se permitidos.':'Movimentos no chão foram filtrados.',
  p.avoid.length?'Restrições de movimento declaradas foram usadas como filtros.':'Sem restrições articulares adicionais informadas.',
  logs.some(w=>Array.isArray(w.sets)&&w.sets.length)?'Utilizamos seus registros anteriores como referência, sem aumentar a carga automaticamente.':'Cargas ficam em branco para você definir conforme a orientação, sem estimar pelo peso corporal.'
 ];
 return {createdAt:new Date().toISOString(),goal:p.goal,minutes,schedule,plans,configs,reasons,status:safeStatus(p),noEligible:plans.length===0};
}
root.RitmoPlanner={defaultProfile,generate,safeStatus,sessionStatus,eligible,META,DAYS,GOALS,LEVELS,EQUIPMENT};
})(typeof window!=='undefined'?window:globalThis);
