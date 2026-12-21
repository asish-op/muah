import {sourceFrame} from './timing'
import {boxes} from './frames'
import {fit,render} from './render'
import {encodeLive,liveCount,motionSheet,type Playback} from './live-photo'
import {loadImage,type Entry,type Photo,type Sheet} from './model'

export function moves(p:Photo){return !!p.live?.length&&!p.frozen}

export async function decodeFrame(blob:Blob){
  if(typeof createImageBitmap==='function')return createImageBitmap(blob)
  const u=URL.createObjectURL(blob)
  try{return await loadImage(u)}finally{URL.revokeObjectURL(u)}
}

// Decode just one moment per slot. Every layer, including a repeated photo,
// goes through the print renderer at exactly the same normalized coordinates.
export async function stripFrame(doc:Sheet,index:number,signal:AbortSignal,preview=false){
  signal.throwIfAborted()
  const moving=new Map<number,ImageBitmap|HTMLImageElement>()
  try{
    const decoded=await Promise.allSettled(doc.photos.map(async(p,i)=>{
      if(!moves(p))return
      const frame=p.live![sourceFrame(p,index)]
      moving.set(i,await decodeFrame(frame))
    }))
    if(decoded.some(r=>r.status==='rejected'))throw Error('Could not read a live shot.')
    signal.throwIfAborted()
    const height=boxes(doc.layout,doc.frame,1000).h
    const width=Math.max(1,Math.floor((preview?740:544)*Math.min(1,1000/height)))
    const c=await render(doc,width,false,moving,index)
    signal.throwIfAborted()
    return doc.outputShape?fit(c,doc.outputShape==='Square 1:1',doc.frame.color,preview,!preview):c
  }finally{
    for(const im of moving.values())if('close' in im)im.close()
  }
}

export async function finishLive(still:Entry,style:Playback,signal:AbortSignal,progress:(n:number)=>void):Promise<Entry>{
  const doc=still.data!
  const frames:ImageData[]=[]
  for(let i=0;i<liveCount;i++){
    const c=await stripFrame(doc,i,signal)
    frames.push(c.getContext('2d')!.getImageData(0,0,c.width,c.height))
    c.width=c.height=1
    progress(Math.round((i+1)*84/liveCount))
    if(i%4===0)await new Promise(resolve=>setTimeout(resolve,0))
  }
  const motion=await motionSheet(frames)
  signal.throwIfAborted()
  progress(90)
  const gifFrames=Array.from({length:30},(_,i)=>frames[Math.round(i*(liveCount-1)/29)])
  frames.length=0
  const blob=await encodeLive(gifFrames,style,signal)
  signal.throwIfAborted()
  return {...still,id:crypto.randomUUID(),title:'Live strip',still:still.blob,motion,blob,data:{...doc,playback:style}}
}
