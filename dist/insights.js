/* Ritmo: calendar, training statistics and privacy-safe export helpers. */
(function(root){
'use strict';
function iso(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function date(s){return new Date(s+'T12:00:00');}
function shift(s,n){const d=date(s);d.setDate(d.getDate()+n);return iso(d);}
function validDate(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(date(s).getTime())&&iso(date(s))===s;}
function monthGrid(month){
 const d=date(month+'-01');if(!Number.isFinite(d.getTime()))throw new Error('Invalid month');
 const start=shift(iso(d),-((d.getDay()+6)%7));
 const end=new Date(d.getFullYear(),d.getMonth()+1,0,12);
 return Array.from({length:Math.ceil(((d.getDay()+6)%7+end.getDate())/7)*7},(_,i)=>shift(start,i));
}
function moveMonth(month,by){const d=date(month+'-01');d.setMonth(d.getMonth()+by);return iso(d).slice(0,7);}
function recordsBetween(records,start,end){return records.filter(x=>validDate(x.date)&&x.date>=start&&x.date<=end);}
function summary(records){return {sessions:records.length,activeDays:new Set(records.map(x=>x.date)).size,minutes:records.reduce((n,x)=>n+(Number(x.minutes)||0),0),sets:records.reduce((n,x)=>n+(Array.isArray(x.sets)?x.sets.length:0),0),effort:{easy:records.filter(x=>x.effort==='easy').length,comfortable:records.filter(x=>x.effort==='comfortable').length,heavy:records.filter(x=>x.effort==='heavy').length,stop:records.filter(x=>x.effort==='stop').length}};}
function exerciseHistory(records,key){return records.flatMap(w=>(Array.isArray(w.sets)?w.sets:[]).filter(e=>e.key===key).map(e=>({...e,date:w.date,workout:w.name,id:w.id}))).sort((a,b)=>b.date.localeCompare(a.date)||String(b.id).localeCompare(String(a.id))||Number(b.set)-Number(a.set));}
function exerciseStats(entries){const loads=entries.filter(x=>x.load!==''&&x.load!=null&&Number.isFinite(Number(x.load))).map(x=>Number(x.load));return {sets:entries.length,days:new Set(entries.map(x=>x.date)).size,last:entries[0]||null,maxLoad:loads.length?Math.max(...loads):null};}
function csvCell(value){let s=String(value??'');if(/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csv(records,label){const rows=[['Data','Atividade','Duração (min)','Esforço','Exercício','Série','Repetições ou segundos','Carga por halter (kg)']];for(const w of records){const common=[w.date,w.name,w.minutes,w.effort||''];const sets=Array.isArray(w.sets)?w.sets:[];if(!sets.length)rows.push([...common,'','','',w.load??'']);else for(const e of sets)rows.push([...common,label(e.key),e.set,e.amount,e.load??'']);}return '\uFEFF'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n');}
root.RitmoInsights={iso,date,shift,validDate,monthGrid,moveMonth,recordsBetween,summary,exerciseHistory,exerciseStats,csv};
})(typeof window!=='undefined'?window:globalThis);
