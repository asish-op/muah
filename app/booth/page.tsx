'use client'

import dynamic from 'next/dynamic'
import {useCallback,useEffect,useRef,useState} from 'react'
import {History,Trash2,X} from 'lucide-react'
import {fetchLocal,lastDraft,remove,save,type Draft,type Sheet} from '@/lib/model'
import Booth from '@/components/Booth'
const Editor=dynamic(()=>import('@/components/Editor'),{ssr:false,loading:()=><div className="page mono">Opening Print Studio…</div>})

export default function Page(){
  const [doc,setDoc]=useState<Sheet>()
  const [capture,setCapture]=useState<Sheet>()
  const [live,setLive]=useState(false)
  const [recovery,offer]=useState<Draft>()
  const [notice,tell]=useState('')
  const [ready,setReady]=useState(false)
  const [saved,mark]=useState(false)
  const owner=useRef('')
  const next=useRef<Draft|undefined>(undefined)
  const timer=useRef(0)
  const version=useRef(0)

  // Issue the first write immediately. Coalesce pointer moves, then flush
  // when leaving the tab or navigating away from this page.
  const flush=useCallback(()=>{
    clearTimeout(timer.current)
    const data=next.current
    if(!data)return
    next.current=undefined
    const revision=version.current
    save('drafts',data).then(()=>{
      if(version.current===revision)mark(true)
    }).catch(()=>tell('Draft could not be saved. Check free space in this browser.'))
  },[])
  const clear=useCallback(()=>{
    clearTimeout(timer.current)
    next.current=undefined
    version.current++
    const id=owner.current
    owner.current=''
    mark(false)
    if(id)void remove('drafts',id).catch(()=>tell('Could not remove this draft. Check Gallery.'))
  },[])
  const remember=useCallback((data:Sheet,stage:Draft['stage'],live?:boolean)=>{
    if(!data.photos.length){clear();return}
    offer(undefined)
    const first=!owner.current
    owner.current||=crypto.randomUUID()
    version.current++
    next.current={id:owner.current,date:Date.now(),data,stage,live}
    mark(false)
    clearTimeout(timer.current)
    if(first||stage==='booth')flush()
    else timer.current=window.setTimeout(flush,260)
  },[clear,flush])
  function restore(item:Draft){
    owner.current=item.id
    mark(true)
    offer(undefined)
    if(item.stage==='editor'&&item.data.photos.length===item.data.layout.count)setDoc(item.data)
    else{setCapture(item.data);setLive(!!item.live)}
  }
  useEffect(()=>{
    let active=true
    const source=new URLSearchParams(location.search)
    async function load(){
      const edit=source.get('edit'),draft=source.get('draft'),design=source.get('design')
      if(edit||draft||design){
        const saved=edit?await fetchLocal('gallery',edit):draft?await fetchLocal('drafts',draft):await fetchLocal('designs',design!)
        if(!active)return
        if(saved&&'settings' in saved)setCapture({...saved.settings,photos:[]})
        else if(saved&&'stage' in saved)restore(saved)
        else if(saved?.data)setDoc(saved.data)
        else tell('This item is no longer available in this browser.')
        // A refresh now offers the newest draft, including changes to a gallery copy.
        window.history.replaceState(window.history.state,'','/booth')
      }else{
        const recent=await lastDraft()
        if(active)offer(recent)
      }
    }
    void load().catch(()=>{if(active)tell('Local drafts are unavailable in this browser.')}).finally(()=>{if(active)setReady(true)})
    const hide=()=>{if(document.hidden)flush()}
    window.addEventListener('pagehide',flush)
    document.addEventListener('visibilitychange',hide)
    return ()=>{
      active=false;flush()
      window.removeEventListener('pagehide',flush)
      document.removeEventListener('visibilitychange',hide)
    }
  },[flush])

  async function discard(){
    if(!recovery||!confirm('Discard this unfinished strip from this browser?'))return
    try{await remove('drafts',recovery.id);offer(undefined)}
    catch{tell('Could not discard this draft. Please try again.')}
  }
  return <main className="page studio">
    {notice&&<div className="notice" role="alert">{notice}<button aria-label="Dismiss notice" onClick={()=>tell('')}><X size={16}/></button></div>}
    {recovery&&!doc&&<div className="resumeBox">
      <History size={20}/><div><b>Continue your strip?</b>
        <small>{recovery.data.photos.length} of {recovery.data.layout.count} photos · {new Date(recovery.date).toLocaleString()}</small></div>
      <button className="smallBtn" onClick={()=>restore(recovery)}>Resume draft</button>
      <button className="link" onClick={discard}><Trash2 size={14}/> Discard</button>
      <button aria-label="Dismiss draft" title="Keep in Gallery" onClick={()=>offer(undefined)}><X size={17}/></button>
    </div>}
    {!ready?<div className="mono">Opening booth…</div>:doc?
      <Editor initial={doc} remember={remember} clearDraft={clear} savedDraft={saved} back={s=>{
        remember(s,'booth',live);setCapture(s);setDoc(undefined)
      }}/>:
      <Booth key={capture?'copy':'new'} draft={capture} initialLive={live} remember={remember} savedDraft={saved}
        edit={s=>{remember(s,'editor');setDoc(s)}}/>}
  </main>
}
