import type {Entry} from './model'

const formats=['image/png','image/jpeg','image/gif','video/webm','video/mp4']
// Separate media tag preserves compatibility with existing image and video links.
const LIVE=5
const storage='muah:links:'
export type ShareRecord={
  id:string;expiresAt:number;revokeKey:string;secret:string;entryId:string;title:string
}
const hex=(a:Uint8Array)=>Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')
export const shareURL=(r:ShareRecord)=>location.origin+'/s/'+r.id+'#'+r.secret
export const expiryDate=(n:number)=>new Date(n).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})

export function savedLinks(){
  const items:ShareRecord[]=[]
  try{
    for(const k of Object.keys(localStorage).filter(k=>k.startsWith(storage))){
      const item=JSON.parse(localStorage.getItem(k)||'null') as ShareRecord|null
      if(!item||item.expiresAt<=Date.now())localStorage.removeItem(k)
      else items.push(item)
    }
  }catch{}
  return items.sort((a,b)=>b.expiresAt-a.expiresAt)
}
export function forgetLinks(){
  for(const k of Object.keys(localStorage).filter(k=>k.startsWith(storage)))localStorage.removeItem(k)
}
export async function createShare(entry:Entry){
  if(!crypto.subtle)throw Error('Open the site over HTTPS or localhost to share.')
  const live=entry.still&&entry.blob.type==='image/gif'
  const bytes=entry.blob.size+(live?8+entry.still!.size+(entry.motion?.size??0):0)
  if(bytes>24*1024*1024)throw Error('This file exceeds the 24 MB sharing limit.')
  const kind=formats.indexOf(entry.blob.type.split(';')[0])
  if(kind<0)throw Error('This file format cannot be shared.')
  const iv=crypto.getRandomValues(new Uint8Array(12)),raw=crypto.getRandomValues(new Uint8Array(32))
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt'])
  const header=new Uint8Array(live?9:1)
  header[0]=live?LIVE:kind
  if(live){
    const view=new DataView(header.buffer)
    view.setUint32(1,entry.still!.size)
    view.setUint32(5,entry.motion?.size??0)
  }
  const content=await new Blob(live?[header,entry.still!,entry.motion??'',entry.blob]:[header,entry.blob]).arrayBuffer()
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,content)
  const res=await fetch('/api/shares',{method:'POST',headers:{'X-Muah-Share':'1'},
    body:new Blob([iv,cipher],{type:'application/octet-stream'})})
  const meta=await res.json().catch(()=>null)
  if(!res.ok||!meta?.id)throw Error(meta?.error||'Could not create a link. Check the server upload limit.')
  const data:ShareRecord={...meta,secret:hex(raw),entryId:entry.id,title:entry.title}
  try{localStorage.setItem(storage+data.id,JSON.stringify(data))}catch{}
  return data
}
export async function revokeLink(item:ShareRecord){
  const res=await fetch('/api/shares/'+item.id,{method:'DELETE',headers:{'X-Muah-Revoke':item.revokeKey}})
  if(!res.ok)throw Error('Could not revoke the link. Please try again.')
  try{localStorage.removeItem(storage+item.id)}catch{}
}
export async function openLink(id:string,secret:string,signal:AbortSignal){
  if(!crypto.subtle)throw Error('This link needs HTTPS or localhost.')
  if(!/^[a-f0-9]{64}$/.test(secret)||!/^[a-f0-9]{32}$/.test(id))throw Error('Part of the link is missing. Ask for the complete link.')
  const res=await fetch('/api/shares/'+id,{signal,cache:'no-store'})
  if(res.status===404)throw Error('This link expired or was revoked.')
  if(!res.ok)throw Error('Unable to open this link. Try again later.')
  const expiresAt=Number(res.headers.get('x-expires-at'))
  const key=await crypto.subtle.importKey('raw',new Uint8Array(secret.match(/../g)!.map(s=>parseInt(s,16))),'AES-GCM',false,['decrypt'])
  const data=await res.arrayBuffer()
  const content=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12)).catch(()=>{throw Error('This link is incomplete or incorrect.')})
  const kind=new Uint8Array(content)[0]
  if(kind===LIVE){
    if(content.byteLength<10)throw Error('Incomplete Live Photo.')
    const view=new DataView(content)
    const start=9+view.getUint32(1),end=start+view.getUint32(5)
    if(start===9||end>=content.byteLength)throw Error('Incomplete Live Photo.')
    return {still:new Blob([content.slice(9,start)],{type:view.getUint8(9)===137?'image/png':'image/jpeg'}),
      motion:end>start?new Blob([content.slice(start,end)],{type:'image/jpeg'}):undefined,
      blob:new Blob([content.slice(end)],{type:'image/gif'}),expiresAt}
  }
  const type=formats[kind]
  if(!type)throw Error('Unknown media format.')
  return {blob:new Blob([content.slice(1)],{type}),expiresAt}
}
