import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {Bookmark,Trash2,X} from 'lucide-react'
import {all,remove,type Sheet,type Draft,type Design} from '@/lib/model'
import {saveDesign} from '@/lib/designs'

export function SaveDesign({doc,created}:{doc:Sheet,created:(design:Design)=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [name,rename]=useState(''),[error,tell]=useState(''),[busy,wait]=useState(false)
  return <>
    <button className="saveDesign" aria-label="Save design" onClick={()=>{rename('');tell('');dialog.current?.showModal()}}><Bookmark size={14}/> Save design</button>
    <dialog className="window designDialog" aria-label="Save a reusable design" ref={dialog}>
      <div className="bar">Save a reusable design<button disabled={busy} aria-label="Close design" onClick={()=>dialog.current?.close()}><X size={18}/></button></div>
      <form className="panel" onSubmit={async e=>{
        e.preventDefault()
        if(!name.trim()||busy)return
        wait(true)
        try{created(await saveDesign(doc,name));dialog.current?.close()}
        catch{tell('Could not save this design. Check storage space in this browser.')}
        finally{wait(false)}
      }}>
        <label>Design name<input autoFocus type="text" maxLength={50} placeholder="Friday night" required value={name} onChange={e=>rename(e.target.value)}/></label>
        <p>Save {doc.photos.length} empty photo slots, the layout, frame, text, artwork and their positions on this device. Uploaded decorations stay in the design. Face props become fixed stickers.</p>
        <button className="btn pink" disabled={!name.trim()||busy}>{busy?'Saving…':'Save to my designs'}</button>
        {error&&<small role="alert">{error}</small>}
      </form>
    </dialog>
  </>
}

export function MyDesigns({designs,count,apply}:{designs:Design[],count:number,apply:(design:Design)=>void}){
  const matching=designs.filter(d=>d.settings.layout.count===count)
  return <div className="myDesigns">
    <p>{matching.length?'Choose a design to replace this layout and its decorations. Your photos stay in place.':'No saved designs for this photo count yet.'}</p>
    <div className="designOptions">{matching.map(d=>
      <button key={d.id} onClick={()=>apply(d)}><img src={d.preview} alt=""/>{d.name}</button>)}</div>
    <Link className="link" href="/gallery?tab=designs">Open all designs in Gallery</Link>
  </div>
}

export function SavedWork({designs}:{designs:boolean}){
  const [items,set]=useState<(Draft|Design)[]>([])
  const [message,tell]=useState('Loading…')
  useEffect(()=>{
    let active=true
    all(designs?'designs':'drafts').then(rows=>{
      if(active){set(rows.sort((a,b)=>b.date-a.date));tell('')}
    }).catch(()=>{if(active)tell('Could not open this browser’s saves.')})
    return ()=>{active=false}
  },[designs])
  async function discard(item:Draft|Design){
    if(!confirm(designs?'Delete this design? Finished prints will stay in Gallery.':'Discard this unfinished strip from this browser?'))return
    try{await remove(designs?'designs':'drafts',item.id);set(list=>list.filter(v=>v!==item))}
    catch{tell('Unable to delete this item.')}
  }
  return <>
    {message?<p role="status">{message}</p>:!items.length&&<div className="noItems">
      <h2>{designs?'Your designs go here.':'No unfinished strips.'}</h2>
      <p>{designs?'In Print Studio, choose Layouts and Save design to reuse a print with new photos.':'Your next strip will save here as you work.'}</p>
      <Link href="/booth" className="btn pink">Enter the booth</Link>
    </div>}
    <div className="galleryGrid workGrid">{items.map(item=>{
      const design='settings' in item
      return <article className="window" key={item.id}>
        <div className="preview">{design?<img src={item.preview} alt="Design with empty photo slots"/>:
          <div className="draftPhotos">{item.data.photos.map((p,i)=><img key={i} src={p.cover||p.src} alt={'Photo '+(i+1)}/>)}</div>}</div>
        <b>{design?item.name:item.data.photos.length+' of '+item.data.layout.count+' photos'}</b>
        <small>{design?item.settings.layout.count+' slots · ':''}{new Date(item.date).toLocaleString()}</small>
        <div className="line">
          <Link className="smallBtn" href={'/booth?'+(design?'design':'draft')+'='+item.id}>{design?'Use design':'Resume draft'}</Link>
          <button className="circle" aria-label={design?'Delete design':'Discard draft'} onClick={()=>discard(item)}><Trash2 size={16}/></button>
        </div>
      </article>
    })}</div>
  </>
}
