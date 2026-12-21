import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {Check, LayoutGrid} from 'lucide-react'
import {all,type Design,type Sheet,type Photo} from '@/lib/model'
import {MyDesigns,SaveDesign} from './Designs'
import {boxes} from '@/lib/frames'
import {applyTemplate,available,newDesigns,type Cell} from '@/lib/templates'
import {asset,render,frameArea} from '@/lib/render'
import {cropAt,revise} from '@/lib/photo-geometry'

type Commit=(patch:Partial<Sheet>,merge?:boolean)=>void
export function Layouts({doc,commit}:{doc:Sheet,commit:Commit}){
  const grid=useRef<HTMLDivElement>(null)
  const count=doc.photos.length
  const [group,filter]=useState('All')
  const [designs,setDesigns]=useState<Design[]>([])
  const [saved,note]=useState('')
  useEffect(()=>{all('designs').then(items=>setDesigns(items.sort((a,b)=>b.date-a.date))).catch(()=>{})},[])
  const options=[undefined,...available(count)].filter(t=>{
    if(group==='All')return true
    if(!t)return false
    if(group==='New')return newDesigns.has(t.key)
    if(group==='Strips')return t.columns===1
    if(group==='Grids')return t.columns>1&& !['pass','press','zine','feature','duet'].includes(t.key)
    return ['pass','press','zine','feature','duet'].includes(t.key)
  })
  const categories=['All','New','Strips','Grids','Special','Mine']
  useEffect(()=>{
    if(group==="Mine")return
    let alive=true,raf=0
    const canvases=grid.current!.querySelectorAll('canvas')
    const draw=async (i:number)=>{
      if(!alive||i===canvases.length)return
      const el=canvases[i],t=options[i]
      try{
        const sample=t?.key===doc.layout.template?doc:revise(doc,applyTemplate(doc,t))
        const c=await render(sample,162)
        if(!alive)return
        el.width=c.width;el.height=c.height
        el.getContext('2d')!.drawImage(c,0,0)
        el.dataset.ready='true'
      }catch{el.dataset.ready='error'}
      if(alive)raf=requestAnimationFrame(()=>draw(i+1))
    }
    // Pause thumbnail work during a continuous pan or zoom gesture.
    const delay=setTimeout(()=>draw(0),110)
    return ()=>{alive=false;clearTimeout(delay);cancelAnimationFrame(raf)}
  },[doc,group])
  return <section className="layoutPicker">
    <div className="layoutTitle"><LayoutGrid size={19}/><h2>Change layout</h2>
      <SaveDesign doc={doc} created={d=>{setDesigns(list=>[d,...list]);note('Saved '+d.name);filter('Mine')}}/>
      <span>{count} photo{count===1?'':'s'}</span></div>
    <div className="shapeChoice" role="group" aria-label="Print format">
      {([undefined,'Story 9:16','Square 1:1'] as const).map(shape=><button key={shape??'print'} aria-pressed={doc.outputShape===shape}
        onClick={()=>{if(doc.outputShape!==shape)commit({outputShape:shape})}}>
        <i aria-hidden="true"/>{shape??'Original'}
      </button>)}
    </div>
    <div className="templateFilter" role="group" aria-label="Template collection">
      {categories.map(g=><button key={g} aria-pressed={group===g} onClick={()=>{note('');filter(g)}}>{g}</button>)}
    </div>
    {saved&&<small role="status">{saved}</small>}
    {group==='Mine'?<MyDesigns designs={designs} count={count} apply={d=>{
      commit({...d.settings,photos:doc.photos})
      note('Applied '+d.name)
    }}/>:<div ref={grid} className="layoutGrid">
      {options.map(t=>{
        const active=doc.layout.template===t?.key
        return <button key={t?.key??'original'} aria-pressed={active} onClick={()=>{if(!active)commit(applyTemplate(doc,t))}}>
          <span className="miniPrint"><canvas aria-hidden="true"/></span>
          <span>{t?.title??'As shot'}</span>
          {t&&newDesigns.has(t.key)&&!active&&group==='All'&&<em aria-hidden="true">New</em>}
          {active&&<i><Check size={13} strokeWidth={3}/></i>}
        </button>
      })}
    </div>}
  </section>
}

type Point={x:number,y:number}
type Gesture={b:Cell,first:Point,dist:number,p:Photo}
export function CropPlane({doc,pick,commit,framed}:{doc:Sheet,pick:(i:number)=>void,commit:Commit,framed:boolean}){
  const view=useRef<HTMLDivElement>(null)
  const ratios=useRef(new Map<string,number>())
  const pointers=useRef(new Map<number,Point>()).current
  const initial=useRef<Gesture|null>(null)
  const {cells,h}=boxes(doc.layout,doc.frame,1000)
  useEffect(()=>{
    const out=ratios.current
    const sources=new Set(doc.photos.map(p=>p.src))
    for(const key of out.keys())if(!sources.has(key))out.delete(key)
    for(const src of sources)if(!out.has(src))asset(src).then(im=>out.set(src,im.width/im.height)).catch(()=>{})
  },[doc.photos])
  function point(e:{clientX:number,clientY:number}){
    const r=view.current!.getBoundingClientRect()
    return {x:1000*(e.clientX-r.left)/r.width,y:h*(e.clientY-r.top)/r.height}
  }
  function cell({x,y}:Point){
    return cells.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)
  }
  function update(g:Gesture,to:Point,scale:number){
    const aspect=ratios.current.get(g.p.src)
    if(!aspect)return
    const q=cropAt(g.p,g.b,aspect,g.first,to,scale)
    const old=doc.photos[g.b.idx]
    if(old.zoom===q.zoom&&old.x===q.x&&old.y===q.y)return
    commit({photos:doc.photos.map((p,i)=>i===g.b.idx?q:p)},true)
  }
  function measure(){
    const [a,b]=pointers.values()
    return b?{first:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},dist:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}:{first:a,dist:1}
  }
  function start(e:PointerEvent<HTMLDivElement>){
    if(pointers.size>=2||e.button!==0)return
    const pt=point(e),b=initial.current?.b??cell(pt)
    if(!b)return
    e.currentTarget.setPointerCapture(e.pointerId)
    pick(b.idx)
    pointers.set(e.pointerId,pt)
    initial.current={...measure(),b,p:doc.photos[b.idx]}
  }
  function end(e:PointerEvent<HTMLDivElement>){
    if(!pointers.delete(e.pointerId))return
    const b=initial.current?.b
    initial.current=b&&pointers.size?{...measure(),b,p:doc.photos[b.idx]}:null
  }
  useEffect(()=>{
    const el=view.current!
    function wheel(e:WheelEvent){
      const pt=point(e),b=cell(pt)
      if(!b||!e.deltaY)return
      e.preventDefault()
      pick(b.idx)
      update({b,p:doc.photos[b.idx],first:pt,dist:1},pt,Math.exp(-Math.sign(e.deltaY)*Math.min(.24,Math.abs(e.deltaY)*.0025)))
    }
    el.addEventListener('wheel',wheel,{passive:false})
    return ()=>el.removeEventListener('wheel',wheel)
  })
  const a=framed&&doc.outputShape?frameArea(1000,h,doc.outputShape==='Square 1:1'):undefined
  return <div ref={view} className="cropPlane" style={a?{left:a.x*100+'%',top:a.y*100+'%',width:a.w*100+'%',height:a.h*100+'%'}:undefined} onPointerDown={start} onPointerMove={e=>{
    const g=initial.current
    if(!g||!pointers.has(e.pointerId))return
    pointers.set(e.pointerId,point(e))
    const {first,dist}=measure()
    update(g,first,dist/g.dist)
  }} onLostPointerCapture={end} onPointerUp={end} onPointerCancel={end} />
}
