import {useEffect,useRef,useState} from 'react'
import {Pause,Play,RotateCcw} from 'lucide-react'
import {liveCount} from '@/lib/live-photo'
import {stripFrame} from '@/lib/live-strip'
import type {Sheet,Photo} from '@/lib/model'
import {useUrl} from './Controls'

export function StripPlayback({doc,social,done}:{doc:Sheet,social:boolean,done:(error?:string)=>void}){
  const canvas=useRef<HTMLCanvasElement>(null)
  const finish=useRef(done)
  finish.current=done
  useEffect(()=>{
    const ctrl=new AbortController()
    let raf=0,first=0,last=-1
    const style=doc.playback??'Live'
    const view=social?doc:{...doc,outputShape:undefined}
    const loop=async(t:number)=>{
      if(ctrl.signal.aborted)return
      if(!first)first=t
      const tick=Math.floor((t-first)*liveCount/3000)
      if(style==='Live'&&tick>=liveCount){finish.current();return}
      const j=tick%liveCount
      const index=style==='Reverse'?liveCount-1-j:style==='Bounce'?Math.abs((tick+liveCount-1)%(2*liveCount-2)-(liveCount-1)):j
      try{
        if(index!==last){
          const c=await stripFrame(view,index,ctrl.signal,true)
          const el=canvas.current
          if(ctrl.signal.aborted||!el)return
          if(el.width!==c.width||el.height!==c.height){el.width=c.width;el.height=c.height}
          el.getContext('2d')!.drawImage(c,0,0)
          last=index
        }
        raf=requestAnimationFrame(loop)
      }catch{
        if(!ctrl.signal.aborted)finish.current('Motion could not play. Your still print is available.')
      }
    }
    raf=requestAnimationFrame(loop)
    return ()=>{ctrl.abort();cancelAnimationFrame(raf)}
  },[doc,social])
  return <canvas className="stripPlayback" aria-label="Playing live strip" ref={canvas}/>
}

export function PlayStrip({playing,play}:{playing:boolean,play:()=>void}){
  return <button className="smallBtn stripPlay" aria-label={playing?'Stop strip':'Play strip'} aria-pressed={playing} onClick={play}>
    {playing?<Pause size={16}/>:<Play size={16}/>}<span>{playing?'Stop':'Play strip'}</span>
  </button>
}

export function LiveTools({p,patch}:{p:Photo,patch:(v:Partial<Photo>)=>void}){
  const frames=p.live!
  const [frame,move]=useState(p.coverIndex??22)
  const url=useUrl(frames[frame])
  const [busy,setBusy]=useState(false)
  const [error,warn]=useState('')
  const here=useRef(p)
  here.current=p
  useEffect(()=>()=>{here.current={...p}},[])
  const apply=()=>{
    const reader=new FileReader()
    setBusy(true)
    reader.onload=()=>{if(here.current===p)patch({cover:reader.result as string,coverIndex:frame})}
    reader.onloadend=()=>setBusy(false)
    reader.onerror=()=>warn('This frame could not be opened.')
    reader.readAsDataURL(frames[frame])
  }
  return <section className="liveTools">
    <div><b>Live Photo</b><button className="smallBtn" aria-pressed={!!p.frozen} onClick={()=>patch({frozen:!p.frozen})}>
      {p.frozen?'Resume motion':'Freeze shot'}</button></div>
    <div>{url&&<img src={url} alt="Cover frame" style={{transform:'rotate('+p.angle+'deg) scaleX('+(p.mirror?-1:1)+')'}}/>}
      <label>Cover frame · {(frame/15).toFixed(1)}s
        <input type="range" min={0} max={frames.length-1} value={frame} aria-label="Cover frame" onChange={e=>move(+e.target.value)}/>
      </label>
    </div>
    <div><button className="smallBtn" disabled={busy||p.coverIndex===frame} onClick={apply}>Use this frame</button>
      <button className="link" disabled={!p.cover} onClick={()=>{move(22);patch({cover:undefined,coverIndex:undefined})}}><RotateCcw size={13}/> Shutter photo</button>
    </div>
    <small>{error||'The shutter photo has the highest resolution.'}</small>
  </section>
}
