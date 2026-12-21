// Server-only. Store a server-written expiry followed by opaque encrypted bytes.
import { createHash, randomBytes } from 'node:crypto'
import { mkdir, readdir, open, unlink, writeFile, rename, stat } from 'node:fs/promises'
import { join, resolve, relative, isAbsolute } from 'node:path'

export const lifetime = 7 * 24 * 60 * 60 * 1000
export const maxUpload = 24 * 1024 * 1024 + 29
const valid = /^[a-f0-9]{32}$/
const filePattern = /^([a-f0-9]{32})\.(muah|part)$/
const idFor = (key:string) => createHash('sha256').update(key).digest('hex').slice(0,32)

function directory() {
  const dir = resolve(process.env.MUAH_SHARE_DIR || '.muah-shares')
  const rel = relative(resolve('public'),dir)
  if (!isAbsolute(rel) && !rel.startsWith('..')) throw Error('Share storage must be outside public')
  return dir
}

const missing = (err:unknown) => (err as NodeJS.ErrnoException).code === 'ENOENT'

async function removeFile(path:string){
  try { await unlink(path) } catch (e) { if (!missing(e)) throw e }
}
async function expiration(path:string){
  const f=await open(path, 'r')
  try{
    const b=Buffer.alloc(8)
    const {bytesRead}=await f.read(b,0,8,0)
    return bytesRead===8 ? Number(b.readBigUInt64BE()) : 0
  } finally {await f.close()}
}

let count=0, used=0, lastScan=0
export async function cleanup(now=Date.now()){
  const dir=directory()
  let files:string[]
  try { files=await readdir(dir) } catch(e){ if (missing(e))return; throw e }
  let bytes=0, n=0
  for(const name of files){
    const m=filePattern.exec(name)
    if(!m)continue
    const path=join(dir,name)
    try{
      const info=await stat(path)
      if(m[2]==='part'){
        if(now-info.mtimeMs>3600000)await removeFile(path)
      }else if(await expiration(path)<=now){
        await removeFile(path)
      }else{bytes+=info.size;n++}
    }catch(e){if(!missing(e))throw e}
  }
  used=bytes;count=n;lastScan=now
}

// Serialize writes and maintenance within the single VPS worker.
let chain=Promise.resolve()
function queued<T>(action:()=>Promise<T>){
  const result=chain.then(action)
  chain=result.then(()=>{},()=>{})
  return result
}
export const sweep=()=>queued(()=>cleanup())
export function publish(payload:Buffer){
  return queued(async()=>{
    const root=directory()
    await mkdir(root,{mode:0o700,recursive:true})
    if(!lastScan||Date.now()-lastScan>60000)await cleanup()
    const cap=Number(process.env.MUAH_SHARE_QUOTA_MB||2048)*1024*1024
    if(!Number.isFinite(cap)||used+payload.length+8>cap||count>=10000)return null
    const revokeKey=randomBytes(32).toString('hex'),id=idFor(revokeKey)
    const expiresAt=Date.now()+lifetime
    const header=Buffer.alloc(8)
    header.writeBigUInt64BE(BigInt(expiresAt))
    const tmp=join(root,id+'.part')
    try{
      await writeFile(tmp,Buffer.concat([header,payload]),{flag:'wx',mode:0o600})
      await rename(tmp,join(root,id+'.muah'))
    }catch(e){await removeFile(tmp);throw e}
    used+=payload.length+8;count++
    return {id,revokeKey,expiresAt}
  })
}
export async function retrieve(id:string){
  if(!valid.test(id))return null
  const path=join(directory(),id+'.muah')
  try{
    const expiresAt=await expiration(path)
    if(expiresAt<=Date.now()){await removeFile(path);return null}
    const f=await open(path,'r')
    try{
      const body=await f.readFile()
      if(expiresAt<=Date.now())return null
      return {expiresAt,data:body.subarray(8)}
    }finally{await f.close()}
  }catch(e){if(missing(e))return null;throw e}
}
export async function revoke(id:string,key:string){
  if(!valid.test(id)||!/^[a-f0-9]{64}$/.test(key)||idFor(key)!==id)return false
  return queued(async()=>{await removeFile(join(directory(),id+'.muah'));lastScan=0;return true})
}
