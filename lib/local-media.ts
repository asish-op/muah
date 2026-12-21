import type {Draft,Entry,Sheet} from './model'

// Some WebKit storage modes reject Blobs in IndexedDB, including nested
// frames. Keep the raw bytes and MIME type in those modes. The original
// record keys and date index remain available to IndexedDB.
type Bytes={bytes:ArrayBuffer,type:string}
const cache=new WeakMap<Blob,Promise<Bytes>>()
function encode(blob:Blob){
  let bytes=cache.get(blob)
  if(!bytes){
    bytes=blob.arrayBuffer().then(bytes=>({bytes,type:blob.type}))
    cache.set(blob,bytes)
    bytes.catch(()=>cache.delete(blob))
  }
  return bytes
}
function decode(input:Bytes){
  return new Blob([input.bytes],{type:input.type})
}
async function packSheet(sheet:Sheet){
  const photos=await Promise.all(sheet.photos.map(async p=>({
    ...p,live:p.live?await Promise.all(p.live.map(encode)):undefined
  })))
  return {...sheet,photos}
}

export async function packMedia(row:Draft|Entry){
  const base={id:row.id,date:row.date,mediaEncoding:'bytes-v1' as const}
  if('stage' in row)return {...base,value:{...row,data:await packSheet(row.data)}}
  return {...base,value:{
    ...row,blob:await encode(row.blob),still:row.still&&await encode(row.still),
    motion:row.motion&&await encode(row.motion),data:row.data&&await packSheet(row.data)
  }}
}
type Packed=Awaited<ReturnType<typeof packMedia>>

function unpackSheet(sheet:Awaited<ReturnType<typeof packSheet>>):Sheet{
  const photos=sheet.photos.map(p=>({...p,live:p.live?.map(decode)}))
  return {...sheet,photos}
}
export function unpackMedia<T>(row:T|Packed):T{
  if(!row||typeof row!=='object'||!('mediaEncoding' in row)||row.mediaEncoding!=='bytes-v1')return row as T
  const {value}=row as Packed
  const original:Draft|Entry='stage' in value
    ? {...value,data:unpackSheet(value.data)}
    : {...value,blob:decode(value.blob),still:value.still&&decode(value.still),
       motion:value.motion&&decode(value.motion),data:value.data&&unpackSheet(value.data)}
  return original as T
}
