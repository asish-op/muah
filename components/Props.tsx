import {collections,elements} from '@/lib/elements'
import {useState,useRef,type RefObject} from 'react'
import {ScanFace,Dice5,Trash2,Plus,Check} from 'lucide-react'
import {wearable,type Tracking} from '@/lib/face-fit'
import {props,groups,propByName} from '@/lib/props'
import {stickers} from '@/lib/stickers'
import {newLayer,type Layer,loadImage} from '@/lib/model'
import {Range} from './Controls'

export type PropState={layers:Layer[],effect:string,tracking:Tracking}
export const bare:PropState={layers:[],effect:'Off',tracking:'Face'}
const images=new Map<string,HTMLImageElement>()
const effects=['Off','Glitter','Heart rain','Confetti','Camcorder','Date stamp']
export function paintProps(ctx:CanvasRenderingContext2D,state:PropState,t:number){
  const {width:w,height:h}=ctx.canvas
  for(const layer of state.layers){
    const im=images.get(layer.content)
    if(!im)continue
    ctx.save()
    ctx.translate(w*layer.x,h*layer.y);ctx.rotate(layer.angle*Math.PI/180)
    const a=w*layer.size/100,b=a*im.height/im.width
    ctx.drawImage(im,-a/2,-b/2,a,b);ctx.restore()
  }
  const fx=state.effect
  if(fx==='Off')return
  ctx.save()
  const unit=Math.min(w,h)/500
  if(fx==='Date stamp'||fx==='Camcorder'){
    ctx.font='bold '+Math.round(unit*19)+'px monospace';ctx.shadowColor='#411923';ctx.shadowBlur=unit*4
    if(fx==='Camcorder'){
      ctx.fillStyle='#ff164d';ctx.beginPath();ctx.arc(w*.052,h*.08,6*unit,0,7);ctx.fill()
      ctx.fillStyle='white';ctx.fillText('REC',w*.052+12*unit,h*.08+6*unit)
      ctx.textAlign='right';ctx.fillText('SP  ▸',.95*w,h*.08+6*unit)
    }
    const d=new Date(),pad=(n:number)=>('0'+n).slice(-2)
    ctx.textAlign='right';ctx.fillStyle=fx==='Date stamp'?'#ff9f47':'#fff'
    ctx.fillText([pad(d.getDate()),pad(d.getMonth()+1),pad(d.getFullYear())].join('.')+'  '+pad(d.getHours())+':'+pad(d.getMinutes()),w*.95,h*.93)
  }else{
    for(let i=0;i<30;i++){
      const a=i*77.731,s=(9+i%7*2)*unit
      const seed=Math.sin(i*12.9898+7.22)*43758.5453
      const y=seed-Math.floor(seed)
      ctx.save()
      ctx.translate(w*((i*.618+.074+.03*Math.sin(t+a))%1),h*((y+(fx==='Glitter'?0:t*(.12+.012*(i%5))))%1))
      ctx.rotate(fx==='Confetti'?a+t*3:Math.sin(a+t)*.3)
      ctx.globalAlpha=fx==='Glitter'?.5+.5*Math.sin(t*3+a):.78
      ctx.fillStyle=['#ffa6d8','#fff','#e3267c','#fed94a','#c1bcff'][i%5]
      if(fx==='Confetti')ctx.fillRect(0,0,.38*s,.92*s)
      else{
        ctx.font='bold '+Math.round(s*1.5)+'px Georgia'
        ctx.shadowColor='#882557';ctx.shadowBlur=3*unit
        ctx.fillText(fx==='Glitter'?'✦':'♥',0,0)
      }
      ctx.restore()
    }
  }
  ctx.restore()
}

export function Picker({choose,editor=false,disabled=false}:{choose:(layer:Layer)=>void;editor?:boolean;disabled?:boolean}){
  const [category,pick]=useState('Eyewear'),[term,search]=useState('')
  const options=editor?['Eyewear',...collections,...groups.slice(1),'Classics']:[...groups,...collections]
  const data=[...props,...elements,...(editor?Object.entries(stickers).map(([name,url])=>({name,url,group:'Classics',size:30,y:.5,ratio:1})):[])]
  const matches=data.filter(p=>term.trim()? (p.name+' '+p.group+(p.group==='Eyewear'?' glasses eyeglasses shades sunglasses':'')).toLowerCase().includes(term.trim().toLowerCase()):p.group===category)
  function add(p:typeof data[number]){
    choose({...newLayer(p.url,'image'),size:p.size,y:p.y,ratio:p.ratio,prop:p.name})
  }
  return <div className="propPicker">
    <div className="propSearch">
      <input aria-label="Search stickers" placeholder="Search props and elements" value={term} onChange={e=>search(e.target.value)}/>
      <button className="smallBtn" disabled={disabled} onClick={()=>add(data[Math.floor(Math.random()*data.length)])} title="Random accessory" aria-label="Random accessory"><Dice5 size={17}/></button>
    </div>
    <div className="propGroups">{options.map(k=><button key={k} aria-pressed={!term&&category===k} onClick={()=>{pick(k);search('')}}>{k}</button>)}</div>
    <div className="stickers accessoryGrid">{matches.map(p=>
      <button key={p.name} disabled={disabled} aria-label={p.name} onClick={()=>add(p)}>
        <img src={p.url} alt="" draggable={false}/><span>{p.name}</span>
      </button>)}
      {!matches.length&&<small>No matches. Try another name.</small>}
    </div>
  </div>
}
export function AutoFit({mode,change,disabled=false}:{mode:Tracking,change:(m:Tracking)=>void,disabled?:boolean}){
  return <div className="autoFit">
    <span><ScanFace size={17}/> Auto-fit</span>
    <div className="fitTabs">
      {(['Face','Everyone','Manual'] as const).map(m=><button key={m} disabled={disabled} aria-pressed={m===mode} onClick={()=>change(m)}>{m==='Face'?'Main face':m}</button>)}
    </div>
  </div>
}

export function PropControls({state,set,current,select,busy,notify,close}:{close:()=>void,state:PropState,set:(p:PropState)=>void,current:string,select:(id:string)=>void,busy:boolean,notify:(s:string)=>void}){
  const [browsing,browse]=useState(!state.layers.length)
  const active=state.layers.find(p=>p.id===current)
  const pending=useRef(false)
  const autoSize=active&&state.tracking!=='Manual'&&wearable(active)?propByName.get(active.prop!):undefined
  async function add(layer:Layer){
    if(pending.current)return
    if(state.layers.length>=8){notify('Remove a prop to add another. You can wear eight at once.');return}
    pending.current=true
    try{
      const im=await loadImage(layer.content)
      images.set(layer.content,im)
      set({...state,layers:[...state.layers,layer]});select(layer.id);browse(false)
    }catch{notify('This prop could not load. Try another.')}finally{pending.current=false}
  }
  function change(p:Partial<Layer>){set({...state,layers:state.layers.map(l=>l===active?{...l,...p}:l)})}
  return <fieldset disabled={busy} className="propControls">
    <AutoFit mode={state.tracking} change={tracking=>set({...state,tracking})}/>
    <div className="worn">
      {state.layers.map(l=><button key={l.id} aria-label={'Adjust '+l.prop} aria-pressed={l===active&&!browsing} onClick={()=>{select(l.id);browse(false)}}><img src={l.content} alt=""/></button>)}
      {!!state.layers.length&&<button className="smallBtn" onClick={()=>browse(true)}><Plus size={14}/> Add</button>}
      {(state.layers.length>0||state.effect!=='Off')&&<button className="link" onClick={()=>{set(bare);select('');browse(true)}}>Clear all</button>}
    </div>
    {browsing||!active?<Picker choose={add}/>:<>
      <div className="propHeading"><b>{active.prop}</b><span>{wearable(active)&&state.tracking!=='Manual'?'Drag to fine-tune':'Drag to position'}</span>
        <button className="circle" aria-label="Remove accessory" onClick={()=>{const others=state.layers.filter(l=>l!==active);set({...state,layers:others});select(others.at(-1)?.id||'')}}><Trash2 size={15}/></button>
      </div>
      <div className="propSliders">{autoSize?<Range title="Auto size (%)" min={50} max={180} value={Math.round(active.size*100/autoSize.size)} onChange={n=>change({size:autoSize.size*n/100})}/>:<Range title="Size" min={5} max={100} value={active.size} onChange={size=>change({size})}/>}<Range title="Tilt" min={-90} max={90} value={active.angle} onChange={angle=>change({angle})}/></div>
      <div className="nudges">
        <button className="smallBtn" onClick={()=>{
          const p=propByName.get(active.prop||'')??elements.find(item=>item.name===active.prop)
          if(p)change({x:.5,y:p.y,angle:0,size:p.size})
        }}>Reset fit</button>{[['←',-.02,0],['↑',0,-.02],['↓',0,.02],['→',.02,0]].map(([s,x,y],i)=><button key={s} className="smallBtn" aria-label={'Move '+['left','up','down','right'][i]} onClick={()=>change({x:Math.max(0,Math.min(1,active.x+Number(x))),y:Math.max(0,Math.min(1,active.y+Number(y)))})}>{s}</button>)}</div>
    </>}
    <div className="effectsRow"><b>Scene</b>{effects.map(f=><button key={f} aria-pressed={state.effect===f} onClick={()=>set({...state,effect:f})}>{f}</button>)}</div>
    <div className="propHeading"><small>Props and scenes appear in photos and recordings.</small><button className="smallBtn" onClick={close}><Check size={14}/> Done</button></div>
  </fieldset>
}
export function PropDrag({live,state,set,current,select,flipped,drawn}:{drawn:RefObject<Layer[]>,live:RefObject<HTMLCanvasElement|null>,state:PropState,set:(p:PropState)=>void,current:string,select:(id:string)=>void,flipped:boolean}){
  const drag=useRef<{id:string,dx:number,dy:number,originX:number,originY:number,cos:number,sin:number,sy:number}|null>(null)
  function pos(e:React.PointerEvent<HTMLDivElement>){
    const c=live.current!,r=c.getBoundingClientRect(),z=Math.min(r.width/c.width,r.height/c.height)
    return {x:.5+(flipped?-1:1)*(e.clientX-r.left-r.width/2)/(c.width*z),y:.5+(e.clientY-r.top-r.height/2)/(c.height*z)}
  }
  return <div className="propDrag" onPointerDown={e=>{
    const {x,y}=pos(e),c=live.current!
    const l=[...drawn.current].reverse().find(l=>Math.abs(x-l.x)<l.size/200&&Math.abs(y-l.y)<l.size/200*c.width/c.height/(l.ratio||1))
    const active=state.layers.find(p=>p.id===(l?.id||current))
    if(!active)return
    if(!l&&wearable(active)&&state.tracking!=='Manual')return
    const follows=l&&wearable(active)&&state.tracking!=='Manual'
    const a=follows?(l.angle-active.angle)*Math.PI/180:0,gain=follows?active.size/l.size:1
    select(active.id)
    drag.current={id:active.id,originX:x,originY:y,dx:l?active.x:x,dy:l?active.y:y,cos:gain*Math.cos(a),sin:gain*Math.sin(a),sy:follows?c.height/c.width:1}
    e.currentTarget.setPointerCapture(e.pointerId)
    if(!l)set({...state,layers:state.layers.map(v=>v===active?{...v,x:Math.min(1,Math.max(0,x)),y:Math.min(1,Math.max(0,y))}:v)})
  }} onPointerMove={e=>{
    const d=drag.current;if(!d)return
    const pt=pos(e),x=pt.x-d.originX,y=(pt.y-d.originY)*d.sy
    set({...state,layers:state.layers.map(l=>l.id===d.id?{...l,x:Math.min(1,Math.max(0,d.dx+x*d.cos+y*d.sin)),y:Math.min(1,Math.max(0,d.dy+y*d.cos-x*d.sin))}:l)})
  }} onLostPointerCapture={()=>drag.current=null} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}/>
}
