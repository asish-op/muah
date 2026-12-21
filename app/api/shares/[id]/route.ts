import {retrieve,revoke} from '@/lib/share-store'
export const runtime='nodejs'
export const dynamic='force-dynamic'
type Context={params:Promise<{id:string}>}
const headers={
  'Cache-Control':'private, no-store, max-age=0',
  'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow, noarchive',
  'Cross-Origin-Resource-Policy':'same-origin'
}
export async function GET(_:Request,{params}:Context){
  const {id}=await params
  const item=await retrieve(id)
  if(!item)return new Response(null,{status:404,headers})
  return new Response(new Uint8Array(item.data),{headers:{
    ...headers,'Content-Type':'application/octet-stream','X-Expires-At':String(item.expiresAt)
  }})
}
export async function DELETE(req:Request,{params}:Context){
  const {id}=await params
  const ok=await revoke(id,req.headers.get('x-muah-revoke')||'')
  return new Response(null,{status:ok?204:403,headers})
}
