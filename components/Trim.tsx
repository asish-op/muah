import {useState} from 'react'
import {RotateCcw,Scissors} from 'lucide-react'
import type {Photo} from '@/lib/model'
import {timing,seconds,type Timing} from '@/lib/timing'
import {useUrl} from './Controls'

export default function Trim({p,patch}:{p:Photo,patch:(v:Partial<Photo>,merge?:boolean)=>void}){
  const frames=p.live!,n=frames.length
  const {start,end,delay}=timing(p)
  const duration=end-start
  const [edge,select]=useState<'start'|'end'>('start')
  const url=useUrl(frames[edge==='start'?start:end-1])
  const percent=(t:number)=>100*t/n+'%'
  const move=(key:keyof Timing,value:number)=>{
    select(key==='end'?'end':'start')
    patch({timing:timing(p,{[key]:value})},true)
  }
  return <details className="timingBox">
    <summary><Scissors size={15}/> Trim and timing <b>{seconds(duration)}s</b></summary>
    <fieldset disabled={p.frozen}>
      <div className="trimInfo">
        {url&&<img src={url} alt={edge==='start'?'First selected frame':'Last selected frame'} style={{transform:'rotate('+p.angle+'deg) scaleX('+(p.mirror?-1:1)+')'}}/>}
        <div><b>{edge==='start'?'First frame':'Last frame'}</b>
          <small>{p.frozen?'Resume motion to edit timing.':'Trim this shot, then choose when it starts in the strip.'}</small>
        </div>
      </div>
      <div className="timeTrack"><i style={{left:percent(start),width:percent(duration)}}/></div>
      {(['start','end','delay'] as const).map(key=>{
        const val={start,end,delay}[key]
        const label={start:'Trim start',end:'Trim end',delay:'Start delay'}[key]
        return <label className="range" key={key}>
          <span>{label}<b>{seconds(val)}s</b></span>
          <input aria-label={label} type="range" value={val} aria-valuetext={seconds(val)+' seconds'}
            min={key==='end'?start+3:0} max={key==='start'?end-3:key==='end'?n:n-duration}
            disabled={key==='delay'&&duration===n} onChange={e=>move(key,+e.target.value)}/>
        </label>
      })}
      <div className="timeTrack placed"><i style={{left:percent(delay),width:percent(duration)}}/></div>
      <small>Plays from {seconds(delay)}s to {seconds(delay+duration)}s. The opening and closing frames hold outside this time.</small>
      <button className="link" disabled={!p.timing} onClick={()=>{select('start');patch({timing:undefined})}}><RotateCcw size={13}/> Reset timing</button>
    </fieldset>
  </details>
}
