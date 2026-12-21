'use client'
import {useEffect,useRef,useState} from 'react'
import {Check,Copy,Link2,LockKeyhole,QrCode,Share2,Trash2,X} from 'lucide-react'
import {QRCodeSVG} from 'qrcode.react'
import {createShare,expiryDate,revokeLink,savedLinks,shareURL,type ShareRecord} from '@/lib/sharing'
import type {Entry} from '@/lib/model'

export default function ShareLink({entry,record,refresh,compact=false}:{
  entry?:Entry;record?:ShareRecord;refresh?:()=>void;compact?:boolean
}){
  const popup=useRef<HTMLDialogElement>(null)
  const field=useRef<HTMLInputElement>(null)
  const [item,setItem]=useState<ShareRecord|undefined>(record)
  const [busy,setBusy]=useState(false),[note,say]=useState(''),[copied,copy]=useState(false)
  const [qr,showQR]=useState(false)
  const url=item?shareURL(item):''
  useEffect(()=>{
    if(!item)return
    const t=setTimeout(()=>{setItem(undefined);say('This link has expired.');refresh?.()},Math.max(0,item.expiresAt-Date.now()))
    return ()=>clearTimeout(t)
  },[item,refresh])
  function open(){
    copy(false);say('');showQR(false)
    setItem(record||savedLinks().find(v=>v.entryId===entry?.id)||item)
    popup.current?.showModal()
  }
  async function create(){
    if(!entry||busy)return
    setBusy(true);say('')
    try{
      const created=await createShare(entry)
      setItem(created)
      if(!savedLinks().some(s=>s.id===created.id))say('Storage is unavailable. You can only revoke this link while this page is open.')
      refresh?.()
    }catch(e){say((e as Error).message)}finally{setBusy(false)}
  }
  async function remove(){
    if(!item||!confirm('Revoke this link for everyone now? Your original stays in this browser.'))return
    setBusy(true)
    try{
      await revokeLink(item);setItem(undefined);copy(false);showQR(false)
      say('Link revoked.');refresh?.()
      if(record)popup.current?.close()
    }catch{say('Could not revoke this link. Try again.')}finally{setBusy(false)}
  }
  return <>
    <button type="button" className={compact?'shareCompact':'smallBtn shareTrigger'} aria-label={record?'Manage link':'Share link'} title={record?'Manage link':'Share link'} onClick={open}>
      <Link2 size={compact?19:16}/>{!compact&&(record?'Manage link':'Share link')}
    </button>
    <dialog ref={popup} className="window linkDialog" aria-label="Seven-day share link" onClick={e=>{if(e.target===popup.current&&!busy)popup.current.close()}} onCancel={e=>{if(busy)e.preventDefault()}}>
      <div className="shareInside">
        <div className="bar"><LockKeyhole size={16}/> muah.cam / share<button disabled={busy} aria-label="Close sharing" onClick={()=>popup.current?.close()}><X size={19}/></button></div>
        <div className="panel">
          <img className="shareHeart" src="/candy.webp" alt=""/>
          <h2>{item?'Pass it on.':'Share for 7 days.'}</h2>
          {!item&&entry&&<>
            <p>Upload an encrypted copy of this {entry.still?'Live Photo, including the still, motion and GIF':entry.blob.type.startsWith('video')?'video':entry.blob.type==='image/gif'?'GIF':'photo'} to this site. Anyone with the link can view and download it for seven days.</p>
            <button className="btn pink" disabled={busy} onClick={create}><Link2 size={17}/>{busy?'Creating link…':'Create 7-day link'}</button>
            <small>Revoke early in Gallery → Links on this device.</small>
          </>}
          {item&&<>
            <p>Anyone with this link can view and download a copy until <strong>{expiryDate(item.expiresAt)}</strong>.</p>
            <input aria-label="Share URL" readOnly ref={field} value={url} onFocus={e=>e.target.select()}/>
            <div className="line">
              <button className="btn pink" onClick={async()=>{
                try{await navigator.clipboard.writeText(url);copy(true)}
                catch{field.current?.select();say('Select and copy the complete link, including the part after #.')}
              }}>{copied?<Check size={16}/>:<Copy size={16}/>}{copied?'Copied':'Copy link'}</button>
              <button className="smallBtn" aria-pressed={qr} onClick={()=>showQR(!qr)}><QrCode size={16}/> QR</button>
              {typeof navigator!=='undefined'&&typeof navigator.share==='function'&&<button className="smallBtn" onClick={()=>navigator.share({url,title:'A moment from muah.cam'}).catch(()=>{})}><Share2 size={15}/> Send</button>}
            </div>
            {qr&&<QRCodeSVG value={url} size={185} marginSize={4}/>}
            <button className="link" disabled={busy} onClick={remove}><Trash2 size={14}/> Revoke link</button>
          </>}
          {note&&<p role="status">{note}</p>}
        </div>
      </div>
    </dialog>
  </>
}

export function LinkHistory(){
  const [items,set]=useState<ShareRecord[]>([])
  const refresh=()=>set(savedLinks())
  useEffect(()=>{refresh();window.addEventListener('storage',refresh);return ()=>window.removeEventListener('storage',refresh)},[])
  return <div className="savedList">
    <p>Links created in this browser expire after seven days. Revoking a link stops new downloads.</p>
    {items.map(v=><article key={v.id} className="window linkRow">
      <Link2 size={20}/><div><b>{v.title}</b><small>Expires {expiryDate(v.expiresAt)}</small></div>
      <ShareLink record={v} refresh={refresh}/>
    </article>)}
    {!items.length&&<p>No active links on this device.</p>}
  </div>
}
