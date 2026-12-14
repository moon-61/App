import {test} from 'node:test'; import assert from 'node:assert/strict';
import {DEFAULT_BLOCKS,blocksForDate,initialData,emptyDay,canComplete,dueInfo,atTime} from './model.js';
test('trabajo solo lunes, martes y jueves',()=>{let data=initialData(); for(let d=6;d<=12;d++){let date=new Date(2026,11,d);assert.equal(blocksForDate(data,date).filter(b=>b.type==='work').length,[1,2,4].includes(date.getDay())?2:0)}});
test('las síntesis requieren tres líneas y videos al menos cinco',()=>{let day=emptyDay(), read=DEFAULT_BLOCKS.find(b=>b.id==='read'), videos=DEFAULT_BLOCKS.find(b=>b.id==='videos'); assert.equal(canComplete(read,{summary:'uno\ndos'},day),false); assert.equal(canComplete(read,{summary:'uno\ndos\ntres'},day),true); assert.equal(canComplete(videos,{count:4,summary:'uno\ndos\ntres'},day),false); assert.equal(canComplete(videos,{count:5,summary:'uno\ndos\ntres'},day),true)});
test('gimnasio exige inicio y cada ejercicio',()=>{let day={...emptyDay(),exerciseSnapshot:[{id:'a'},{id:'b'}]}, gym=DEFAULT_BLOCKS.find(b=>b.id==='gym'); assert.equal(canComplete(gym,{started:true,checked:['a']},day),false); assert.equal(canComplete(gym,{started:true,checked:['a','b']},day),true)});
test('escalamiento, posposición y dependencia',()=>{let day=emptyDay(), b=DEFAULT_BLOCKS[0], key='2026-12-07', start=atTime(key,b.time); assert.equal(dueInfo(b,day,key,start).level,1);assert.equal(dueInfo(b,day,key,start+10*60000).level,2);assert.equal(dueInfo(b,day,key,start+20*60000).level,3);day.entries[b.id]={snoozedUntil:start+30*60000};assert.equal(dueInfo(b,day,key,start+20*60000),null);assert.equal(dueInfo(DEFAULT_BLOCKS.find(x=>x.id==='videos'),day,key,start+24*3600000),null)});

test('rutinas diferentes de lunes a viernes y descanso de fin de semana', async () => {
 const {exercisesForWeekday}=await import('./model.js'); const data=initialData();
 for(let weekday=1;weekday<=5;weekday++) {
  const exercises=exercisesForWeekday(data,weekday);
  assert.ok(exercises.length>1);
  assert.match(exercises[0].title,/Calentamiento de 10 minutos/);
  assert.equal(new Set(exercises.map(ex=>ex.id)).size,exercises.length);
 }
 assert.match(exercisesForWeekday(data,1)[1].title,/Peso muerto/);
 assert.match(exercisesForWeekday(data,2)[1].title,/Curl con mancuerna/);
 assert.equal(exercisesForWeekday(data,0).length,0);
 assert.equal(exercisesForWeekday(data,6).length,0);
 for(let d=6;d<=12;d++){const date=new Date(2026,11,d);assert.equal(blocksForDate(data,date).some(b=>b.type==='gym'),![0,6].includes(date.getDay()));}
});
test('migración conserva ejercicios anteriores, historial y ajustes de días personalizados', async () => {
 const {migrateData,exercisesForWeekday}=await import('./model.js');
 const old={version:1,blocks:[{id:'gym',days:[1,3,5]}], exercises:[{id:'old',title:'Mi ejercicio'}], reminders:[{id:'reminder'}], days:{'2026-12-07':{exerciseSnapshot:[{id:'old',title:'Mi ejercicio'}],entries:{gym:{started:true,checked:['old']}},tasks:[]}}};
 const data=migrateData(old); assert.equal(data.version,2);assert.deepEqual(data.blocks[0].days,[1,3,5]);assert.deepEqual(data.legacyExercises,old.exercises); assert.deepEqual(data.days,old.days);assert.deepEqual(data.reminders,old.reminders);assert.ok(exercisesForWeekday(data,1).length>0);assert.equal(canComplete({type:'gym'},data.days['2026-12-07'].entries.gym,data.days['2026-12-07']),true);
 const defaults=migrateData({...old,blocks:[{id:'gym',days:[0,1,2,3,4,5,6]}]});assert.deepEqual(defaults.blocks[0].days,[1,2,3,4,5]);
});
