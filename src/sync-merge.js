import {initialData, emptyDay, blocksForDate} from './model.js';

// Three-way merge keeps independent changes; simultaneous edits to one value need a choice.
const MISSING = Symbol('missing');
const equal = (a, b) => {
 if (a === b) return true;
 if (a === MISSING || b === MISSING || a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
 if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((value,index)=>equal(value,b[index]));
 const keys=Object.keys(a); return keys.length===Object.keys(b).length && keys.every(key=>Object.hasOwn(b,key) && equal(a[key],b[key]));
};
const isObject = value => value !== MISSING && value !== null && typeof value === 'object' && !Array.isArray(value);

export function mergeData(base, local, remote, preference = null) {
 const conflicts = [];
 function merge(b, l, r, path) {
  if (equal(l, r)) return l;
  if (equal(l, b)) return r;
  if (equal(r, b)) return l;
  // A newly created object can contain distinct additions on each device.
  if ((isObject(b) || b === MISSING) && isObject(l) && isObject(r)) {
   const result = {};
   const keys = new Set([...Object.keys(b === MISSING ? {} : b), ...Object.keys(l), ...Object.keys(r)]);
   for (const key of keys) {
    const take = (obj, k) => obj !== MISSING && Object.hasOwn(obj, k) ? obj[k] : MISSING;
    const value = merge(take(b,key),take(l,key),take(r,key),[...path,key]);
    if (value !== MISSING) result[key] = value;
   }
   return result;
  }
  conflicts.push(path.join('.'));
  return preference === 'remote' ? r : l;
 }
 return {data: merge(base, local, remote, []), conflicts};
}
export const dataEqual = equal;

// On the first connection, days created independently on two devices share the
// app's empty-day defaults. Treating null/empty defaults as edits creates false conflicts.
export function initialSyncBase(local, remote) {
 const base=initialData();
 const dates=new Set([...Object.keys(local.days || {}),...Object.keys(remote.days || {})]);
 for(const key of dates){
  const date=new Date(`${key}T12:00:00`);
  const day=emptyDay();
  if(!Number.isNaN(date.getTime()) && (local.days?.[key]?.snapshot || remote.days?.[key]?.snapshot)) day.snapshot=blocksForDate(base,date);
  base.days[key]=day;
 }
 return base;
}
