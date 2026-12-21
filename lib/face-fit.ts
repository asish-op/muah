import type {Layer} from './model'
import {propByName} from './props'
export type Point={x:number,y:number}
export type Pose={eyes:Point,nose:Point,lips:Point,top:Point,chin:Point,angle:number,span:number,width:number}
export type Tracking='Face'|'Everyone'|'Manual'

const distance=(a:Point,b:Point,ratio:number)=>Math.hypot(b.x-a.x,(b.y-a.y)/ratio)
const mid=(a:Point,b:Point)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2})
export function shift(p:Point,deg:number,ratio:number,x:number,y:number){
  const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r)
  return {x:p.x+x*c-y*s,y:p.y+(x*s+y*c)*ratio}
}

// All distances are fractions of the frame width. Correct for portrait crops
// before calculating the head roll and converting back to canvas coordinates.
export function fromEyes(a:Point,b:Point,ratio:number):Pose{
  if(a.x>b.x)[a,b]=[b,a]
  const eyes=mid(a,b),span=distance(a,b,ratio)
  const angle=Math.atan2((b.y-a.y)/ratio,b.x-a.x)*180/Math.PI
  const anchor=(dy:number)=>shift(eyes,angle,ratio,0,span*dy)
  return {eyes,span,angle,width:span*2.16,nose:anchor(.58),lips:anchor(1.05),top:anchor(-1.18),chin:anchor(1.72)}
}
export function fromMesh(p:Point[],ratio:number):Pose{
  const f=fromEyes(mid(p[33],p[133]),mid(p[362],p[263]),ratio)
  return {...f,nose:p[1],lips:mid(p[13],p[14]),top:p[10],chin:p[152],width:distance(p[234],p[454],ratio)}
}

export function wearable(l:Layer){
  const prop=propByName.get(l.prop||'')
  return !!prop && prop.group!=='Words'
}

export function fitted(l:Layer,face:Pose,ratio:number){
  if(!wearable(l))return l
  const prop=propByName.get(l.prop!)!
  const {width:w,span:d,eyes,nose,lips,top,chin,angle}=face
  // Lens centers are 176 units apart on a 360-unit canvas.
  // Weigh cheek width lightly so wide frames follow the sides of the face.
  const rim=Math.min(d*2.32,Math.max(d*1.84,w*.95))
  let anchor=eyes,dx=0,dy=0,size=d*(360/176)*.72+rim*.28
  if(prop.group==='Headwear'){
    anchor=top;size=w*1.11;dy=-size/prop.ratio*.24
    switch(l.prop){
      case 'Studio headphones':anchor=eyes;size=w*1.33;dy=-d*.23;break
      case 'Bunny ears':dy=-d*.68;break
      case 'Daisy chain':dy=d*.17;break
      case 'Pink beanie':dy=-d*.04;size=w*1.17;break
      case 'Angel halo':dy=-d*.48;size=w*.93;break
      case 'Party hat':size=w*.79;dy=-d*.42;break
      case 'Devil horns':size=w*1.07;dy=-d*.14;break
    }
  }else if(prop.group==='Face'){
    anchor=nose;size=w*.94
    switch(l.prop){
      case 'Cat whiskers':dy=d*.1;break
      case 'Lashes':anchor=eyes;dy=-d*.09;size=d*1.72;break
      case 'Tears':anchor=eyes;dy=d*.36;size=d*1.23;break
      case 'Handlebar':anchor=lips;dy=-d*.24;size=d*1.25;break
      case 'Cherry nose':size=d*1.62;break
      case 'Bubblegum':anchor=lips;size=d*1.38;dy=d*.15;break
      case 'Bandage':size=d*.50;dx=.71*d;break
      case 'Lip ring':anchor=lips;size=d*.83;dy=d*.17;break
      default:anchor=eyes;dy=d*.42
    }
  }else if(prop.group==='Charms'){
    if(l.prop==='Pearl necklace'){anchor=chin;size=w*.91;dy=d*.51}
    else if(l.prop==='Hoop earrings'||l.prop==='Diamond drops'){anchor=eyes;dy=d*.98;size=w*1.23}
    else {anchor=top;dx=w*.38;dy=d*.24;size=w*(l.prop==='Pink ribbon'?.48:.35)}
  }
  // Keep a manual correction in the head's coordinate system as it moves.
  const gain=size*100/prop.size
  const point=shift(anchor,angle,ratio,dx+(l.x-.5)*gain,dy+(l.y-prop.y)*gain)
  return {...l,...point,size:gain*l.size,angle:l.angle+angle}
}

export function blend(old:Pose|undefined,p:Pose,ratio:number):Pose{
  if(!old||distance(old.eyes,p.eyes,ratio)>p.span*.65)return p
  const resize=Math.max(Math.abs(p.span/old.span-1),Math.abs(p.width/old.width-1))
  const move=distance(old.eyes,p.eyes,ratio)/Math.max(.01,p.span)
  const alpha=Math.min(1,.32+Math.max(4*move,3.6*resize,Math.abs(p.angle-old.angle)/30))
  const lerp=(a:number,b:number)=>a+(b-a)*alpha
  const pair=(a:Point,b:Point)=>({x:lerp(a.x,b.x),y:lerp(a.y,b.y)})
  return {eyes:pair(old.eyes,p.eyes),nose:pair(old.nose,p.nose),lips:pair(old.lips,p.lips),top:pair(old.top,p.top),chin:pair(old.chin,p.chin),
    width:lerp(old.width,p.width),span:lerp(old.span,p.span),angle:lerp(old.angle,p.angle)}
}
export function orderFaces(next:Pose[],old:Pose[],ratio:number){
  const remaining=next.slice().sort((a,b)=>b.width-a.width)
  const ordered:Pose[]=[]
  for(const prev of old){
    if(!remaining.length)break
    const near=remaining.reduce((a,b)=>distance(prev.eyes,b.eyes,ratio)<distance(prev.eyes,a.eyes,ratio)?b:a)
    if(distance(prev.eyes,near.eyes,ratio)>prev.width*.7)continue
    ordered.push(blend(prev,near,ratio));remaining.splice(remaining.indexOf(near),1)
  }
  return [...ordered,...remaining]
}
export function position(layers:Layer[],mode:Tracking,faces:Pose[],ratio:number){
  if(mode==='Manual')return layers
  return layers.flatMap(l=>!wearable(l)?[l]:(mode==='Face'?faces.slice(0,1):faces).map(f=>fitted(l,f,ratio)))
}
