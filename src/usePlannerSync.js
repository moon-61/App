import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {createClient} from '@supabase/supabase-js';
import {dataEqual, initialSyncBase, mergeData} from './sync-merge';
import {CLOUD_CONFIG} from './cloud-config';

const CONFIG_KEY='en-foco-cloud-config-v1';
const OWNER_KEY='en-foco-cloud-owner-v1';
const baseKey=(url,id)=>`en-foco-cloud-base-v1:${url}:${id}`;
const backupKey=(url,id)=>`en-foco-cloud-backup-v1:${url}:${id}`;
function storedJson(key, fallback) { try {return JSON.parse(localStorage.getItem(key)) || fallback;} catch {return fallback;} }

export function usePlannerSync(data,setData) {
 const [config,setConfig]=useState(()=>CLOUD_CONFIG.url && CLOUD_CONFIG.key ? CLOUD_CONFIG : storedJson(CONFIG_KEY,{url:'',key:''}));
 const [session,setSession]=useState(null), [status,setStatus]=useState('disconnected'), [message,setMessage]=useState(''), [conflict,setConflict]=useState(null);
 const [busy,setBusy]=useState(false);
 const dataRef=useRef(data), sessionRef=useRef(session), conflictRef=useRef(conflict), running=useRef(false);
 dataRef.current=data;sessionRef.current=session;conflictRef.current=conflict;
 const client=useMemo(()=>{try {return config.url && config.key ? createClient(config.url,config.key) : null;} catch {return null;}},[config.url,config.key]);
 useEffect(()=>{
  if(!client){setSession(null);return;}
  let active=true;
  client.auth.getSession().then(({data,error})=>{if(active){if(error)setMessage(error.message);setSession(data?.session||null)}});
  const {data:listener}=client.auth.onAuthStateChange((_event,next)=>{if(active)setSession(next)});
  return()=>{active=false;listener.subscription.unsubscribe()};
 },[client]);
 const saveConfig=(url,key)=>{
  const parsed=new URL(url.trim());
  if(parsed.protocol!=='https:' || !parsed.hostname.endsWith('.supabase.co')) throw new Error('Usa la URL HTTPS de tu proyecto de Supabase.');
  if(!key.trim()) throw new Error('Falta la clave publicable.');
  if(key.trim().startsWith('sb_secret_')) throw new Error('Usa la clave publicable, no una clave secreta.');
  // Legacy service-role JWTs must not be stored in the browser.
  if(key.trim().startsWith('eyJ')) { try {const payload=JSON.parse(atob(key.trim().split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))); if(payload.role==='service_role') throw new Error('Usa la clave anon, no service_role.');} catch(e) {if(e.message.includes('service_role')) throw e;} }
  const next={url:parsed.origin,key:key.trim()};localStorage.setItem(CONFIG_KEY,JSON.stringify(next));setConfig(next);setMessage('');
 };
 const sync=useCallback(async (resolution=null)=>{
  const user=sessionRef.current?.user;
  if(!client || !user || running.current || (conflictRef.current && !resolution)) return;
  const owner=storedJson(OWNER_KEY,null);
  if(owner && (owner.id!==user.id || owner.url!==config.url)) {setStatus('error');setMessage('Estos datos locales están vinculados a otra cuenta. Inicia sesión con la cuenta original para protegerlos.');return;}
  running.current=true;setStatus('syncing');setMessage('');
  const isCurrent=()=>sessionRef.current?.user?.id===user.id;
  try {
   const savedBase=storedJson(baseKey(config.url,user.id),null);
   let {data:row,error}=await client.from('planner_state').select('revision,data').eq('user_id',user.id).maybeSingle();
   if(error) throw error;
   if(!isCurrent()) return;
   const local=dataRef.current;
   if(!owner){
    // Keep the pre-sync local copy even if the first merge is later resolved.
    localStorage.setItem(backupKey(config.url,user.id),JSON.stringify({local,createdAt:new Date().toISOString()}));
    localStorage.setItem(OWNER_KEY,JSON.stringify({url:config.url,id:user.id}));
   }
   if(!row){
    const result=await client.from('planner_state').insert({user_id:user.id,revision:1,data:local}).select('revision,data').single();
    if(!isCurrent()) return;
    if(result.error) {if(result.error.code==='23505'){setStatus('pending');return;} throw result.error;}
    localStorage.setItem(baseKey(config.url,user.id),JSON.stringify(result.data.data));
    setStatus(dataEqual(dataRef.current,local)?'synced':'pending');return;
   }
   // A first-time connection compares both devices with the built-in initial state.
   const base=savedBase || initialSyncBase(local,row.data);
   const result=mergeData(base,local,row.data,resolution?.choice);
   if(result.conflicts.length){
    const sameResolution=resolution && resolution.revision===row.revision && dataEqual(resolution.local,local) && dataEqual(resolution.remote,row.data);
    if(!sameResolution){const next={revision:row.revision,local,remote:row.data,paths:result.conflicts};conflictRef.current=next;setConflict(next);setStatus('conflict');return;}
    // Preserve both versions locally before applying the explicit conflict choice.
    localStorage.setItem(backupKey(config.url,user.id),JSON.stringify({local,remote:row.data,createdAt:new Date().toISOString()}));
   }
   const merged=result.data;
   if(!dataEqual(merged,row.data)){
    const updated=await client.from('planner_state').update({data:merged,revision:row.revision+1,updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('revision',row.revision).select('revision,data').maybeSingle();
    if(!isCurrent()) return;
    if(updated.error)throw updated.error;
    if(!updated.data){setStatus('pending');return;}
    row=updated.data;
   }
   localStorage.setItem(baseKey(config.url,user.id),JSON.stringify(row.data));
   conflictRef.current=null;setConflict(null);
   // A user edit during the request stays on the device and will sync on the next pass.
   if(dataEqual(dataRef.current,local)) {if(!dataEqual(local,row.data)) setData(row.data); setStatus('synced');}
   else setStatus('pending');
  } catch(error){if(isCurrent()){setStatus('error');setMessage(error.message || 'No se pudo sincronizar. Tus cambios siguen en este dispositivo.');}}
  finally {running.current=false;}
 },[client,config.url,setData]);
 useEffect(()=>{
  if(!session || !client){setStatus('disconnected');return;}
  const timeout=setTimeout(()=>sync(),700);
  return()=>clearTimeout(timeout);
 },[data,session,client,sync]);
 useEffect(()=>{
  if(!session || !client)return;
  const timer=setInterval(()=>sync(),20000);const refresh=()=>{if(document.visibilityState==='visible')sync()};
  document.addEventListener('visibilitychange',refresh);window.addEventListener('online',refresh);
  return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('online',refresh)};
 },[session,client,sync]);
 const auth=async(mode,email,password)=>{
  if(!client)throw new Error('Primero configura la conexión.');
  setBusy(true);setMessage('');try {
   const result=mode==='signup'?await client.auth.signUp({email,password,options:{emailRedirectTo:new URL(import.meta.env.BASE_URL,window.location.href).href}}):await client.auth.signInWithPassword({email,password});
   if(result.error)throw result.error;
   if(mode==='signup'&&!result.data.session)setMessage('Revisa tu correo para confirmar tu cuenta y luego inicia sesión aquí.');
  } finally {setBusy(false);}
 };
 const signOut=async()=>{if(client){const {error}=await client.auth.signOut();if(error)throw error;}setConflict(null);conflictRef.current=null;};
 return {config,client,session,status,message,conflict,busy,saveConfig,auth,signOut,sync,resolve:choice=>{const current=conflictRef.current;if(current)sync({...current,choice})}};
}
