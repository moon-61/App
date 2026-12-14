import {copyDefaultRoutines} from './routines.js';
export const DAYS = ['D','L','M','X','J','V','S'];
export const DEFAULT_BLOCKS = [
  {id:'skin-am', title:'Skincare de la mañana', time:'07:00', type:'simple', days:[0,1,2,3,4,5,6], color:'pink'},
  {id:'leave', title:'Salir de casa', time:'08:20', type:'simple', days:[0,1,2,3,4,5,6], color:'blue'},
  {id:'work-am', title:'Trabajo · mañana', time:'09:00', end:'13:00', type:'work', days:[1,2,4], color:'blue'},
  {id:'lunch', title:'Almuerzo', time:'13:00', type:'simple', days:[0,1,2,3,4,5,6], color:'yellow'},
  {id:'work-pm', title:'Trabajo · tarde', time:'14:00', end:'18:00', type:'work', days:[1,2,4], color:'blue'},
  {id:'gym', title:'Alistarme y gimnasio', time:'19:30', type:'gym', days:[1,2,3,4,5], color:'green'},
  {id:'read', title:'Leer un capítulo', time:'22:15', type:'reading', days:[0,1,2,3,4,5,6], color:'pink'},
  {id:'videos', title:'Especialización UX/UI', time:'22:45', type:'videos', after:'read', days:[0,1,2,3,4,5,6], color:'purple'},
  {id:'skin-pm', title:'Skincare de la noche', time:'23:30', type:'simple', after:'videos', days:[0,1,2,3,4,5,6], color:'yellow'},
];
export const initialData = () => ({version:2, blocks:DEFAULT_BLOCKS.map(block=>({...block, days:[...block.days]})), gymRoutines:copyDefaultRoutines(), legacyExercises:[], reminders:[], days:{}});
export function migrateData(saved) {
 if (!saved || typeof saved !== 'object') return initialData();
 if (saved.version === 2) return saved;
 if (saved.version !== 1) throw new Error('Versión de datos no reconocida');
 const blocks = saved.blocks.map(block => block.id === 'gym' && block.days.length === 7 && [0,1,2,3,4,5,6].every(day=>block.days.includes(day)) ? {...block,days:[1,2,3,4,5]} : block);
 return {...saved, version:2, blocks, gymRoutines:copyDefaultRoutines(), legacyExercises:saved.exercises || []};
}
export const exercisesForWeekday = (data, weekday) => data.gymRoutines[weekday]?.exercises || [];
export const dateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export const atTime = (day, time) => new Date(`${day}T${time}:00`).getTime();
export const emptyDay = () => ({entries:{}, tasks:[], exerciseSnapshot:null});
export const entryFor = (day,id) => day.entries[id] || {};
export function blocksForDate(data, date) {
 const key=dateKey(date), weekday=date.getDay();
 const scheduled=data.blocks.filter(b=>b.days.includes(weekday));
 return [...scheduled.map(b=>b.after && !scheduled.some(previous=>previous.id===b.after) ? {...b,after:undefined} : b), ...data.reminders.filter(r=>r.date===key).map(r=>({...r,type:'simple',days:[], color:'yellow', oneOff:true}))].sort((a,b)=>a.time.localeCompare(b.time));
}
export function hasSynthesis(text) { return text.trim().split(/\n/).filter(line=>line.trim().length>0).length >= 3; }
export function canComplete(block, entry, day) {
 if(block.type==='gym') return !!entry.started && (day.exerciseSnapshot || []).length > 0 && day.exerciseSnapshot.every(ex=>entry.checked?.includes(ex.id));
 if(block.type==='reading') return hasSynthesis(entry.summary || '');
 if(block.type==='videos') return Number(entry.count)>=5 && hasSynthesis(entry.summary || '');
 if(block.type==='work') return day.tasks.length>0 && day.tasks.every(t=>t.done);
 return true;
}
export function dueInfo(block, day, key, now) {
 const entry=entryFor(day,block.id); if(entry.done) return null;
 if(block.after && !entryFor(day,block.after).done) return null;
 let due=Math.max(atTime(key,block.time), entry.snoozedUntil || 0);
 if(block.after) due=Math.max(due, entryFor(day,block.after).completedAt || 0);
 if(block.type==='work') {
  if(now >= atTime(key,block.end)) return null;
  if(day.tasks.length && day.tasks.every(t=>t.done)) return null;
  if(day.tasks.length) due=Math.max(due, entry.nextCheckIn || atTime(key,block.time)+45*60000);
 }
 if(now<due) return null;
 return {due, level: now-due>=20*60000 ? 3 : now-due>=10*60000 ? 2 : 1};
}
