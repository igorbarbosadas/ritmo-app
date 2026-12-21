const test=require('node:test');
const assert=require('node:assert/strict');
require('../dist/profiles.js');
require('../dist/planner.js');
const {createStore,KEY,LEGACY}=globalThis.RitmoProfiles;
const initial=()=>({profile:globalThis.RitmoPlanner.defaultProfile(),weights:[],workouts:[],checkins:[],measurements:[],favorites:[],generated:null,session:null,theme:'light'});
const memory=(entries=[])=>{const m=new Map(entries);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
let seq=0;
const store=s=>createStore(s,initial,()=>String(++seq));
test('migrates prior records and removes legacy only after successful migration',()=>{
 const d=initial();d.profile.name='Perfil original';d.weights.push({kg:80});d.workouts.push({name:'Histórico'});d.theme='dark';
 const s=memory([[LEGACY,JSON.stringify(d)]]),a=store(s);
 assert.equal(a.active().label,'Perfil original');assert.deepEqual(a.read(),d);assert.equal(s.getItem(LEGACY),null);assert.deepEqual(store(s).read(),d);
});
test('new profiles do not inherit the active profile, sessions, plan or records',()=>{
 const s=memory(),a=store(s),first=a.active().id,d=a.read();
 d.profile.weight='80';d.checkins.push({mood:'Bem'});d.weights.push({kg:80});d.workouts.push({name:'A'});d.measurements.push({waist:90});d.favorites.push('row');d.theme='dark';d.generated={plans:[]};d.session={id:'x'};
 a.save(d);const b=a.create('Outro perfil');assert.deepEqual(b,initial());assert.equal(a.list().length,2);const second=a.active().id;
 const other=a.read();other.workouts.push({name:'B'});a.save(other);assert.deepEqual(a.select(first),d);assert.deepEqual(a.select(second),other);assert.deepEqual(store(s).read(),other);
});
test('renaming and deleting only the selected profile preserves the rest',()=>{
 const s=memory(),a=store(s),first=a.active().id;const d=a.read();d.weights.push({kg:80});a.save(d);a.create('B');const second=a.active().id;a.rename('Novo');assert.equal(a.active().label,'Novo');a.remove(second);assert.equal(a.active().id,first);assert.deepEqual(a.read(),d);assert.throws(()=>a.remove(first),/pelo menos/);
});
test('clearing an active profile does not delete other profiles',()=>{
 const a=store(memory());const first=a.active().id;let d=a.read();d.weights.push({kg:80});a.save(d);a.create('Outro');let b=a.read();b.weights.push({kg:70});a.save(b);a.save(initial());assert.deepEqual(a.read(),initial());assert.deepEqual(a.select(first),d);
});
test('failed storage write leaves old profile and legacy records intact',()=>{
 const d=initial();d.weights.push({kg:80});const s=memory([[LEGACY,JSON.stringify(d)]]);s.setItem=()=>{throw Error('quota')};const a=store(s);assert.equal(a.available(),false);assert.equal(s.getItem(LEGACY),JSON.stringify(d));assert.deepEqual(a.read(),d);assert.throws(()=>a.create('Outro'));assert.equal(a.list().length,1);
});
test('another tab cannot silently overwrite newer records',()=>{
 const s=memory(),a=store(s),b=store(s);a.create('Outro');assert.throws(()=>b.save(initial()),/Outra aba/);assert.equal(store(s).list().length,2);
});
test('invalid local store is never silently overwritten',()=>{
 const s=memory([[KEY,'broken']]);const a=store(s);assert.equal(a.available(),false);assert.throws(()=>a.save(initial()));assert.equal(s.getItem(KEY),'broken');
});
