/* Independent local profiles. This is not authentication or access control. */
(function(root){
'use strict';
const KEY='ritmo-profiles-v1', LEGACY='ritmo-v1';
const copy=x=>JSON.parse(JSON.stringify(x));
function validData(d){return !!(d&&typeof d.profile==='object'&&d.profile&&Array.isArray(d.weights)&&Array.isArray(d.workouts)&&Array.isArray(d.checkins));}
function validStore(d){return d&&d.version===1&&Array.isArray(d.profiles)&&d.profiles.length>0&&d.profiles.every(p=>p&&typeof p.id==='string'&&typeof p.label==='string'&&validData(p.data))&&new Set(d.profiles.map(p=>p.id)).size===d.profiles.length&&d.profiles.some(p=>p.id===d.activeId);}
const labelFor=s=>String(s||'').trim().slice(0,40)||'Meu perfil';
function createStore(storage,initial,idFactory=()=>root.crypto.randomUUID()){
 let db, snapshot=null, writable=true;
 const fallback=()=>{const id=idFactory();return {version:1,activeId:id,profiles:[{id,label:'Meu perfil',data:initial()}]};};
 function commit(next){
  if(!writable)throw Error('Armazenamento indisponível. Exporte seus dados antes de recarregar.');
  if(storage.getItem(KEY)!==snapshot)throw Error('Outra aba alterou os perfis. Exporte seus dados e recarregue a página antes de continuar.');
  const raw=JSON.stringify(next);storage.setItem(KEY,raw);snapshot=raw;db=next;
 }
 try{
  snapshot=storage.getItem(KEY);
  if(snapshot!==null){db=JSON.parse(snapshot);if(!validStore(db))throw Error('Perfis inválidos');}
  else {
   const old=storage.getItem(LEGACY),data=old===null?null:JSON.parse(old);
   db=fallback();if(old!==null){if(!validData(data))throw Error('Dados antigos inválidos');db.profiles[0].data=data;db.profiles[0].label=labelFor(data.profile.name);}
   commit(db);
   if(old!==null){try{storage.removeItem(LEGACY);}catch{/* migration already persisted */}}
  }
 }catch{writable=false;if(!validStore(db))db=fallback();}
 const active=()=>db.profiles.find(p=>p.id===db.activeId);
 function read(){return copy(active().data);}
 function list(){return db.profiles.map(p=>({id:p.id,label:p.label,active:p.id===db.activeId,ready:!!p.data.profile.assessmentComplete}));}
 function save(data){if(!validData(data))throw Error('Formato de perfil inválido.');const next=copy(db);next.profiles.find(p=>p.id===db.activeId).data=copy(data);commit(next);}
 function create(label){if(db.profiles.length>=30)throw Error('Limite de 30 perfis locais. Exclua um perfil que não utiliza.');if(!String(label||'').trim())throw Error('Informe um nome ou apelido.');const next=copy(db),id=idFactory();next.profiles.push({id,label:labelFor(label),data:initial()});next.activeId=id;commit(next);return read();}
 function select(id){if(!db.profiles.some(p=>p.id===id))throw Error('Perfil não encontrado.');const next=copy(db);next.activeId=id;commit(next);return read();}
 function rename(label){if(!String(label||'').trim())throw Error('Informe um nome ou apelido.');const next=copy(db);next.profiles.find(p=>p.id===db.activeId).label=labelFor(label);commit(next);}
 function remove(id){if(db.profiles.length===1)throw Error('Mantenha pelo menos um perfil. Você pode limpar os registros dele.');if(!db.profiles.some(p=>p.id===id))throw Error('Perfil não encontrado.');const next=copy(db);next.profiles=next.profiles.filter(p=>p.id!==id);if(next.activeId===id)next.activeId=next.profiles[0].id;commit(next);return read();}
 return {read,list,save,create,select,rename,remove,active:()=>({id:active().id,label:active().label}),available:()=>writable};
}
root.RitmoProfiles={createStore,KEY,LEGACY};
})(typeof globalThis!=='undefined'?globalThis:window);
