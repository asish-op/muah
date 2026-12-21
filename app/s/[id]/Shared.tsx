'use client'
import Link from 'next/link'
import {useState,useEffect} from 'react'
import {Camera,Download,Heart} from 'lucide-react'
import {expiryDate,openLink} from '@/lib/sharing'
import {download} from '@/lib/model'
import LivePreview from '@/components/LivePreview'
import {useUrl} from '@/components/Controls'

export default function Shared({id}:{id:string}){
  const [item,set]=useState<{blob:Blob,still?:Blob,motion?:Blob,expiresAt:number}>()
  const [note,say]=useState('')
  const url=useUrl(item?.blob)
  useEffect(()=>{
    const controller=new AbortController()
    let timer=0
    openLink(id,location.hash.slice(1),controller.signal).then(data=>{
      if(controller.signal.aborted)return
      set(data)
      timer=window.setTimeout(()=>{set(undefined);say('This link has expired.')},Math.max(0,data.expiresAt-Date.now()))
    }).catch(e=>{if(!controller.signal.aborted)say(e.message||'Unable to open this link.')})
    return ()=>{controller.abort();clearTimeout(timer)}
  },[id])
  return <main className="page sharedPage">
    <div className="window">
      <div className="bar"><Heart size={16}/> muah.cam / special delivery</div>
      <div className="panel">
        <h1>{note?'Out of frame.':'A moment for you.'}</h1>
        {item&&url?<>{item.still?<LivePreview still={item.still} motion={item.motion} url={url}/>:item.blob.type.startsWith('video')?<video src={url} controls playsInline loop/>:<img src={url} alt="Shared creation"/>}
          <small>Link expires {expiryDate(item.expiresAt)}</small>
          <div className="line">
            {item.still&&<button className="smallBtn" onClick={()=>download(item.still!,'muah-still')}><Camera size={16}/> Save still</button>}
            <button className="btn pink" onClick={()=>download(item.blob)}><Download size={17}/> {item.still?'Download GIF':'Download'}</button>
          </div></>:<p role="status">{note||'Opening your moment…'}</p>}
        <Link className="link" href="/booth"><Camera size={15}/> Make your own</Link>
      </div>
    </div>
  </main>
}
