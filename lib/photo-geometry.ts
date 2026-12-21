import {boxes} from './frames'
import type {Sheet,Photo,Layer,PropKey} from './model'
import type {Cell} from './templates'

type Point={x:number,y:number}
const rotate=(p:Point,angle:number)=>{
  const r=angle*Math.PI/180,c=Math.cos(r),s=Math.sin(r)
  return {x:p.x*c-p.y*s,y:p.x*s+p.y*c}
}
function geometry(b:Cell,p:Photo,aspect:number){
  const [w,h]=p.angle%180?[b.h,b.w]:[b.w,b.h]
  const scale=Math.max(w/aspect,h)*p.zoom
  const dx=(w-scale*aspect)/2,dy=(h-scale)/2
  const sign=p.mirror?-1:1
  const local=(q:Point)=>{
    const d=rotate({x:q.x-b.x-b.w/2,y:q.y-b.y-b.h/2},-p.angle)
    return {x:sign*d.x,y:d.y}
  }
  return {
    scale,dx,dy,local,
    source(q:Point){
      const a=local(q)
      return {x:(a.x-p.x*dx)/scale,y:(a.y-p.y*dy)/scale}
    },
    print(q:Point){
      const a=rotate({x:sign*(q.x*scale+p.x*dx),y:q.y*scale+p.y*dy},p.angle)
      return {x:a.x+b.x+b.w/2,y:a.y+b.y+b.h/2}
    }
  }
}
export function cropAt(p:Photo,b:Cell,aspect:number,from:Point,to:Point,factor:number){
  const zoom=Math.min(5,Math.max(1,p.zoom*factor))
  const pixel=geometry(b,p,aspect).source(from)
  const next=geometry(b,{...p,zoom},aspect),end=next.local(to)
  const clamp=(d:number,range:number)=>Math.abs(range)<.001?0:Math.min(1,Math.max(-1,d/range))
  return {...p,zoom,x:clamp(end.x-pixel.x*next.scale,next.dx),y:clamp(end.y-pixel.y*next.scale,next.dy)}
}

// Store just the prop's transform in source-image units at each instant.
export function propKey(l:Layer,b:Cell,p:Photo,aspect:number):PropKey{
  const g=geometry(b,p,aspect)
  return {...g.source({x:b.x+l.x*b.w,y:b.y+l.y*b.h}),
    size:l.size*b.w/g.scale,angle:(p.mirror?-1:1)*(l.angle-p.angle)}
}

export function atFrame(l:Layer,b:Cell,p:Photo,frame:number,w:number,h:number):Layer{
  if(!l.path||!l.attachment||l.follow===false)return l
  const ref=l.path[p.coverIndex??22],next=l.path[frame]
  if(!ref||!next||!ref.size)return l
  const g=geometry(b,p,l.attachment.aspect)
  const a=g.print(ref),z=g.print(next)
  return {...l,x:l.x+(z.x-a.x)/w,y:l.y+(z.y-a.y)/h,size:l.size*next.size/ref.size,
    angle:l.angle+(p.mirror?-1:1)*(next.angle-ref.angle)}
}

// Move fitted props through the original photo's coordinates. No re-detection
// or permanent storage of face landmarks is needed after a crop or reorder.
export function revise(doc:Sheet,patch:Partial<Sheet>):Sheet{
  const next={...doc,...patch}
  if(!(patch.frame||patch.layout||patch.photos)||!doc.layers.some(l=>l.attachment))return next
  const prev=boxes(doc.layout,doc.frame,1000),after=boxes(next.layout,next.frame,1000)
  next.layers=next.layers.flatMap(l=>{
    if(!l.attachment)return [l]
    const {index,aspect}=l.attachment
    const p=doc.photos[index],exact=next.photos.indexOf(p)
    const i=exact>=0?exact:next.photos[index]?.src===p?.src?index:next.photos.findIndex(a=>a.src===p?.src)
    const a=prev.cells.find(c=>c.idx===index),b=after.cells.find(c=>c.idx===i)
    if(!p||i<0||!a||!b)return []
    const q=next.photos[i]
    if(q.coverIndex!==p.coverIndex)l=atFrame(l,a,p,q.coverIndex??22,1000,prev.h)
    const before=geometry(a,p,aspect),now=geometry(b,q,aspect)
    const pos=now.print(before.source({x:l.x*1000,y:l.y*prev.h}))
    return [{...l,x:pos.x/1000,y:pos.y/after.h,size:l.size*now.scale/before.scale,
      angle:q.angle+(!!q.mirror===!!p.mirror?1:-1)*(l.angle-p.angle),
      flip:!!q.mirror===!!p.mirror?l.flip:!l.flip,attachment:{index:i,aspect}}]
  })
  return next
}
