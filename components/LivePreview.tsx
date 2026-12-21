import {useEffect,useRef,useState} from 'react'
import {CircleDashed,Play,Square} from 'lucide-react'
import {gridSize,liveCount,type Playback} from '@/lib/live-photo'
import {useUrl} from './Controls'

export default function LivePreview({still,motion,url,effect='Live'}:{
  still:Blob,motion?:Blob,url:string,effect?:Playback
}){
  const live=effect==='Live',poster=useUrl(still),sheet=useUrl(live?motion:undefined)
  const [playing,setPlaying]=useState(!live),[badSheet,markBad]=useState(false)
  const canvas=useRef<HTMLCanvasElement>(null)
  const press=useRef(0)
  const frames=live&&motion&&!badSheet
  useEffect(()=>{
    if(!playing||!live)return
    if(!frames){
      const timer=setTimeout(()=>setPlaying(false),3000)
      return ()=>clearTimeout(timer)
    }
    if(!sheet)return
    let stopped=false,raf=0
    const im=new Image()
    im.src=sheet
    im.decode().then(()=>{
      const c=canvas.current
      if(stopped||!c)return
      const w=im.naturalWidth/gridSize,h=im.naturalHeight/gridSize
      if(!Number.isInteger(w)||!Number.isInteger(h)||w>560||h>560||!w||!h){markBad(true);return}
      c.width=w;c.height=h
      const ctx=c.getContext('2d')!,start=performance.now()
      let last=-1
      function draw(now:number){
        const i=Math.floor(Math.max(0,now-start)*liveCount/3000)
        if(i>=liveCount){setPlaying(false);return}
        if(last!==i){
          ctx.drawImage(im,(i%gridSize)*w,Math.floor(i/gridSize)*h,w,h,0,0,w,h)
          last=i
        }
        raf=requestAnimationFrame(draw)
      }
      draw(start)
    }).catch(()=>{if(!stopped)markBad(true)})
    return ()=>{stopped=true;cancelAnimationFrame(raf)}
  },[playing,live,frames,sheet])
  const release=()=>{
    if(press.current&&performance.now()-press.current>=260)setPlaying(false)
    press.current=0
  }
  const stop=()=>{press.current=0;setPlaying(false)}
  return <div className="livePreview" data-playing={playing}>
    <button type="button" className="liveMedia" aria-label="Hold to play Live Photo"
      onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0)return
        e.currentTarget.setPointerCapture(e.pointerId)
        press.current=performance.now()
        setPlaying(true)
      }}
      onPointerUp={release} onPointerCancel={stop}
      onLostPointerCapture={release} onContextMenu={e=>e.preventDefault()}
      onKeyDown={e=>{if(!e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();press.current=performance.now();setPlaying(true)}}}
      onKeyUp={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();release()}}}
      onBlur={()=>{if(press.current)stop()}}>
      {playing&&!frames?<img draggable={false} src={url} alt="Live Photo motion"/>:
        poster&&<img draggable={false} src={poster} alt="Live Photo still"/>}
      {playing&&frames&&<canvas ref={canvas} aria-label="Live Photo motion"/>}
    </button>
    <span className="liveBadge"><CircleDashed size={14}/> {live?'LIVE':effect.toUpperCase()}</span>
    <button className="playLive" onClick={()=>setPlaying(v=>!v)} aria-pressed={playing}>
      {playing?<Square size={13} fill="currentColor"/>:<Play size={14}/>} {playing?'Stop':'Play motion'}
    </button>
    {playing&&live&&<div className="liveTime" aria-hidden="true"/>}
  </div>
}
