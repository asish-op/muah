import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Download,Printer,X} from 'lucide-react'
import {download,loadImage} from '@/lib/model'
import {papers,paperLayout,paintProof,proofPDF,type ProofSettings} from '@/lib/print-proof'

function Proof({url,close}:{url:string,close:()=>void}){
  const popup=useRef<HTMLDialogElement>(null)
  const canvas=useRef<HTMLCanvasElement>(null)
  const [image,setImage]=useState<HTMLImageElement>()
  const [options,set]=useState<ProofSettings>({paper:'4 × 6 in',landscape:false,marks:true,bleed:3,width:0})
  const [message,say]=useState(''),[busy,wait]=useState(false)
  const page=paperLayout(image?image.naturalWidth/image.naturalHeight:1,options)
  const patch=(v:Partial<ProofSettings>)=>set(o=>({...o,...v}))
  useEffect(()=>{
    const d=popup.current!
    d.showModal()
    let alive=true
    loadImage(url).then(im=>{
      if(!alive)return
      setImage(im);set(o=>({...o,landscape:im.naturalWidth>im.naturalHeight}))
    }).catch(()=>say('Could not load the finished print.'))
    return ()=>{alive=false;d.close()}
  },[url])
  useEffect(()=>{
    if(!image||!canvas.current)return
    try{paintProof(canvas.current,image,paperLayout(image.naturalWidth/image.naturalHeight,options))}
    catch{say('This proof is too large. Try smaller paper.')}
  },[image,options])
  const pdf=async()=>{
    wait(true)
    try{download(await proofPDF(canvas.current!,page),'muah-print-proof')}
    catch{say('Could not create the PDF. Try printing directly.')}
    finally{wait(false)}
  }
  const ppi=image?Math.round(image.naturalWidth*25.4/page.w):0
  return createPortal(<dialog ref={popup} aria-label="Print proof" className="window proofDialog" onCancel={close}>
    <style>{'@media print { @page { size: '+page.width+'mm '+page.height+'mm; margin:0 } }'}</style>
    <div className="bar"><Printer size={17}/> Print proof<button onClick={close} aria-label="Close print proof"><X size={18}/></button></div>
    <div className="proofGrid">
      <div className="proofPaper">
        <canvas ref={canvas} aria-label="Print proof preview" style={{width:page.width+'mm',height:page.height+'mm'}}/>
      </div>
      <div className="panel">
        <label>Paper size<select disabled={busy} value={options.paper} onChange={e=>patch({paper:e.target.value as ProofSettings['paper'],width:0})}>
          {Object.keys(papers).map(name=><option key={name}>{name}</option>)}
        </select></label>
        <div className="tabs">{['Portrait','Landscape'].map((s,i)=><button key={s} disabled={busy} aria-pressed={options.landscape===!!i} onClick={()=>patch({landscape:!!i,width:0})}>{s}</button>)}</div>
        <label className="range"><span>Print width <b>{page.w.toFixed(1)} mm</b></span>
          <input aria-label="Print width" disabled={busy} type="range" min={Math.min(10,Math.floor(page.max))} step=".1" max={page.max} value={page.w} onChange={e=>patch({width:+e.target.value})}/></label>
        <div className="line"><button disabled={busy} className="link" onClick={()=>patch({width:0})}>Fit to paper</button>
          {page.max>=50.8&&<button disabled={busy} className="link" onClick={()=>patch({width:50.8})}>2-inch strip</button>}</div>
        <label>Bleed<select disabled={busy} value={page.bleed} onChange={e=>patch({bleed:+e.target.value})}>{[0,1,2,3,4,5].map(n=><option key={n} value={n}>{n} mm</option>)}</select></label>
        <label><input type="checkbox" disabled={busy} checked={options.marks} onChange={e=>patch({marks:e.target.checked})}/> Trim marks</label>
        <div className="proofSpec"><b>Cut size {page.w.toFixed(1)} × {page.h.toFixed(1)} mm</b>
          <small>{ppi} ppi source · 300 ppi proof</small>
          <small>Print at actual size (100%). {options.marks&&'Cut at the marks. '}{page.bleed>0&&'Bleed extends the image edges past the cut.'}</small>
        </div>
        <div className="line proofActions">
          <button disabled={!image||busy} className="btn pink" onClick={pdf}><Download size={16}/> Download PDF</button>
          <button disabled={!image||busy} className="smallBtn" onClick={()=>window.print()}><Printer size={15}/> Print</button>
        </div>
        {message&&<p role="alert">{message}</p>}
      </div>
    </div>
  </dialog>,document.body)
}

export default function PrintProof({url}:{url:string}){
  const [open,set]=useState(false)
  return <>
    <button className="smallBtn" disabled={!url} onClick={()=>set(true)}><Printer size={15}/> Print proof</button>
    {open&&<Proof url={url} close={()=>set(false)}/>}
  </>
}
