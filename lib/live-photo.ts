import {sample} from './media'
import {gifData} from './gif-encoder'
import {canvas} from './filters'

type Frame={time:number,image:ImageData}
const side=1500,interval=1000/15
// One JPEG contact sheet keeps full-colour playback independent of GIF palettes.
export const gridSize=7,liveCount=45
export async function motionSheet(frames:ImageData[]){
  const {width:w,height:h}=frames[0]
  const sheet=document.createElement('canvas')
  sheet.width=w*gridSize;sheet.height=h*gridSize
  const ctx=sheet.getContext('2d')!
  try{
    frames.forEach((frame,i)=>ctx.putImageData(frame,(i%gridSize)*w,Math.floor(i/gridSize)*h))
    return await new Promise<Blob|undefined>(resolve=>sheet.toBlob(b=>resolve(b??undefined),'image/jpeg',.87))
  }finally{sheet.width=sheet.height=1}
}
export type Playback='Live'|'Loop'|'Bounce'|'Reverse'

function snapshot(c:HTMLCanvasElement){
  const w=Math.round(480*c.width/Math.max(c.width,c.height))
  const small=sample(c,w,Math.round(480*c.height/Math.max(c.width,c.height)))
  return small.getContext('2d')!.getImageData(0,0,small.width,small.height)
}

// Preserve wall-clock timing even when the camera skips a frame.
function nearest(list:Frame[],at:number){
  return list.reduce((prev,next)=>Math.abs(prev.time-at)<Math.abs(next.time-at)?prev:next).image
}
export class LiveRoll{
  private history:Frame[]=[]
  private first=0
  private armed=false
  clear(){
    this.history=[]
    this.first=0
    this.armed=false
  }
  get ready(){return this.armed}
  push(c:HTMLCanvasElement,now:number){
    const last=this.history.at(-1)
    if(last&&now-last.time<54)return
    if(!last||now-last.time>650){this.clear();this.first=now}
    this.history.push({time:now,image:snapshot(c)})
    while(this.history[0].time<now-side-interval)this.history.shift()
    this.armed=now-this.first>=side
  }
  async shoot(c:HTMLCanvasElement,valid:()=>boolean,onProgress:(n:number)=>void){
    if(!this.armed)throw Error('Wait until Live Photo is ready.')
    const at=performance.now()
    const before=this.history
    this.clear()
    const src=c.toDataURL('image/jpeg',.975)
    const after:Frame[]=[{time:at,image:snapshot(c)}]
    for(let i=1;i<=23;i++){
      await new Promise(resolve=>setTimeout(resolve,Math.max(0,at+Math.min(side,i*interval)-performance.now())))
      if(!valid())return
      after.push({time:performance.now(),image:snapshot(c)})
      onProgress(i/23)
    }
    const atTime=(t:number)=>nearest(t<0?before:after,at+t)
    // Save compressed individual frames in the shot. Even an eight-photo
    // print only has to decode the currently visible frame from each slot.
    const frames:Blob[]=[]
    const tile=canvas(after[0].image.width,after[0].image.height)
    const ctx=tile.getContext('2d')!
    let previous:ImageData|undefined
    for(let i=0;i<liveCount;i++){
      if(!valid())return
      const image=atTime((i-22)*interval)
      if(image===previous)frames.push(frames[frames.length-1])
      else{
        ctx.putImageData(image,0,0)
        frames.push(await new Promise<Blob>((ok,no)=>tile.toBlob(b=>b?ok(b):no(Error('Could not save motion. Try again.')),'image/jpeg',.9)))
      }
      previous=image
      if(i%4===0)onProgress(1)
    }
    return {src,frames}
  }
}
export async function encodeLive(frames:ImageData[],style:Playback,signal:AbortSignal):Promise<Blob>{
  const sequence=style==='Loop'||style==='Live'?frames:style==='Reverse'?[...frames].reverse():[...frames,...frames.slice(1,-1).reverse()]
  if(signal.aborted)throw new DOMException('Cancelled','AbortError')
  try{
    return await new Promise<Blob>((ok,no)=>{
      const worker=new Worker(new URL('./gif-worker.ts',import.meta.url))
      const close=()=>{worker.terminate();signal.removeEventListener('abort',cancel)}
      const cancel=()=>{close();no(new DOMException('Cancelled','AbortError'))}
      signal.addEventListener('abort',cancel,{once:true})
      worker.onmessage=(e:MessageEvent<Blob>)=>{close();ok(e.data)}
      worker.onerror=()=>{close();no(Error('Worker unavailable'))}
      worker.postMessage(sequence)
    })
  }catch(e){
    if(signal.aborted)throw e
    return gifData(sequence,10)
  }
}
