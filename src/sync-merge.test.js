import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeData} from './sync-merge.js';
test('combina actividades diferentes del mismo día',()=>{
 const base={days:{}};
 const local={days:{'2026-12-14':{entries:{gym:{done:true}},tasks:[]}}};
 const remote={days:{'2026-12-14':{entries:{read:{done:true,summary:'a\nb\nc'}},tasks:[]}}};
 const merged=mergeData(base,local,remote);
 assert.deepEqual(merged.conflicts,[]);assert.deepEqual(merged.data.days['2026-12-14'].entries,{gym:{done:true},read:{done:true,summary:'a\nb\nc'}});
});
test('detecta cambios incompatibles y no los mezcla en silencio',()=>{
 const base={summary:'original',checked:['a']}, local={summary:'celular',checked:['a','b']}, remote={summary:'mac',checked:['a','c']};
 const result=mergeData(base,local,remote);assert.deepEqual(result.conflicts,['summary','checked']);assert.deepEqual(result.data,local);
 assert.deepEqual(mergeData(base,local,remote,'remote').data,remote);
});
test('propaga una eliminación solo cuando no hay cambios en el otro dispositivo',()=>{
 assert.deepEqual(mergeData({a:1,b:2},{b:2},{a:1,b:3}).data,{b:3});
 assert.deepEqual(mergeData({a:1},{},{a:2}).conflicts,['a']);
});
test('primera conexión combina lectura en la Mac y entrenamiento en el celular', async()=>{
 const {initialData,emptyDay}=await import('./model.js');
 const {initialSyncBase}=await import('./sync-merge.js');
 const local=initialData(), remote=initialData(), date='2026-12-14';
 local.days[date]={...emptyDay(),exerciseSnapshot:[{id:'squat',title:'Sentadilla'}],entries:{gym:{started:true,checked:['squat'],done:true}}};
 remote.days[date]={...emptyDay(),entries:{read:{done:true,summary:'una\ndos\ntres'}}};
 const result=mergeData(initialSyncBase(local,remote),local,remote);
 assert.deepEqual(result.conflicts,[]);
 assert.equal(result.data.days[date].entries.gym.done,true);
 assert.equal(result.data.days[date].entries.read.done,true);
 assert.equal(result.data.days[date].exerciseSnapshot[0].id,'squat');
});
test('el orden de las claves que devuelve la base no causa cambios falsos',async()=>{
 const {dataEqual}=await import('./sync-merge.js');
 assert.equal(dataEqual({a:1,b:{x:1,y:2}},{b:{y:2,x:1},a:1}),true);
});
