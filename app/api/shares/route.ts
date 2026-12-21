import {maxUpload,publish} from '@/lib/share-store'
export const runtime='nodejs'
const headers={'Cache-Control':'private, no-store'}
const error=(message:string,status:number)=>Response.json({error:message},{status,headers})
const recent:number[]=[]
let active=0

export async function POST(req:Request){
  if(req.headers.get('x-muah-share')!=='1'||req.headers.get('content-type')!=='application/octet-stream'||
      (req.headers.has('sec-fetch-site')&&req.headers.get('sec-fetch-site')!=='same-origin'))return error('Open the booth to share.',403)
  const length=Number(req.headers.get('content-length'))
  if(!req.body||!Number.isSafeInteger(length)||length<30)return error('Expected an encrypted photo or recording.',400)
  if(length>maxUpload)return error('Choose a file under 24 MB.',413)
  const now=Date.now()
  while(recent.length&&recent[0]<now-60000)recent.shift()
  if(active>=4||recent.length>=40)return error('Sharing is busy. Try again shortly.',429)
  active++;recent.push(now)
  try{
    const reader=req.body.getReader(),parts:Uint8Array[]=[]
    let size=0
    for(;;){
      const {done,value}=await reader.read()
      if(done)break
      size+=value.byteLength
      if(size>length){await reader.cancel();return error('File too large.',413)}
      parts.push(value)
    }
    if(size!==length)return error('Incomplete upload. Try again.',400)
    const item=await publish(Buffer.concat(parts))
    if(!item)return error('The share folder is full. Try again later.',507)
    return Response.json(item,{status:201,headers})
  }catch{
    return error('Unable to store this share. Check the server storage settings.',503)
  }finally{active--}
}
