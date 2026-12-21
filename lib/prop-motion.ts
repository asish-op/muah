import {fitted,type Pose} from './face-fit'
import {decodeFrame} from './live-strip'
import {cleanCell} from './render'
import {propKey} from './photo-geometry'
import type {Layer,Photo,PropKey} from './model'
import type {Cell} from './templates'
import type {FaceTracker} from './tracker'

// Match detections outward from the selected cover, one face per prop. An
// occlusion keeps the last placement instead of jumping to a distant face.
export async function trackProp(engine:FaceTracker,photo:Photo,cell:Cell,base:Layer,placed:Layer[],faces:Pose[],valid:()=>boolean){
  const frames=photo.live
  if(!frames?.length)return placed
  const cover=photo.coverIndex??22
  const aspect=placed[0].attachment!.aspect
  const paths=placed.map(l=>{
    const path:PropKey[]=[]
    path[cover]=propKey(l,cell,photo,aspect)
    return path
  })
  for(const dir of [-1,1]){
    const last=faces.slice(0,placed.length)
    let at=cover
    while(at+dir>=0&&at+dir<frames.length){
      if(!valid())return placed
      const to=Math.min(frames.length-1,Math.max(0,at+dir*3))
      const im=await decodeFrame(frames[to])
      let crop:HTMLCanvasElement
      try{crop=(await cleanCell(photo,cell,im)).crop}
      finally{if('close' in im)im.close()}
      if(!valid())return placed
      const candidates=await engine.photo(crop)
      const ratio=crop.width/crop.height
      const pairs=last.flatMap((p,i)=>candidates.map((q,j)=>({i,j,
        cost:Math.hypot(p.eyes.x-q.eyes.x,(p.eyes.y-q.eyes.y)/ratio)/p.width+Math.abs(Math.log(q.width/p.width))*.3
      }))).sort((a,b)=>a.cost-b.cost)
      const used=new Set<number>(),matched=new Set<number>()
      for(const {i,j,cost} of pairs){
        if(cost>.8||used.has(j)||matched.has(i))continue
        used.add(j);matched.add(i);last[i]=candidates[j]
      }
      for(let i=0;i<placed.length;i++){
        const path=paths[i],a=path[at]
        const b=matched.has(i)?propKey(fitted(base,last[i],ratio),cell,photo,aspect):a
        for(let k=at+dir;k!==to+dir;k+=dir){
          const v=(k-at)/(to-at)
          path[k]={x:a.x+(b.x-a.x)*v,y:a.y+(b.y-a.y)*v,
            angle:a.angle+(b.angle-a.angle)*v,size:a.size+(b.size-a.size)*v}
        }
      }
      at=to
    }
  }
  return placed.map((p,i)=>({...p,path:paths[i]}))
}
