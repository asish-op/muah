import PrintProof from './PrintProof'
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Clipboard, Download, Heart, Printer, Share2 } from 'lucide-react';
import ShareLink from './ShareLink';
import LivePreview from './LivePreview'
import {moves,finishLive} from '@/lib/live-strip'
import { Sheet, Entry, encode, download, preview, save, sound, loadImage } from '@/lib/model';
import { render, individual, fit } from '@/lib/render';
import { useUrl } from './Controls';

export default function Results({
  doc,clearDraft,
  back
}: {
  doc: Sheet;
  clearDraft:()=>void;
  back: () => void;
}) {
  const [released, release] = useState(false),
    [master, set] = useState<Entry>(),
    [versions, setVersions] = useState<Record<string,Entry>>({}),
    [saved, mark] = useState<string[]>([]),
    [format, pick] = useState<string>(doc.outputShape??'PNG'),
    [message, tell] = useState(''),

    [working, wait] = useState(false);
  const live=doc.photos.some(moves)
  const [animation,setAnimation]=useState<{source:string,entry:Entry}>()
  const [percent,progress]=useState(0)
  const [failed,fail]=useState(false)
  const shape=format==='Story 9:16'||format==='Square 1:1'?format:undefined
  const entry=shape?versions[shape]:master
  const active=animation&&animation.source===entry?.id?animation.entry:undefined
  const animatedUrl=useUrl(active?.blob)
  const result=active??entry
  const preparing=live&&!active&&!failed
  const last=!!result&&saved.includes(result.id)
  useEffect(()=>{
    if(!live||!entry)return
    const ctrl=new AbortController()
    progress(0);fail(false)
    finishLive(entry,doc.playback??'Live',ctrl.signal,progress).then(composed=>{
      if(!ctrl.signal.aborted)setAnimation({source:entry.id,entry:composed})
    }).catch(()=>{if(!ctrl.signal.aborted){fail(true);tell('Motion could not render. Your still print is available.')}})
    return ()=>ctrl.abort()
  },[entry,live,doc.playback])
  const masterUrl=useUrl(master?.blob)
  const framedUrl=useUrl(shape?entry?.blob:undefined)
  const url = shape?framedUrl:masterUrl,
    area = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let alive = true;
    window.scrollTo(0, 0);
    render(doc).then(async c => {
      const blob = await encode(c);
      if (!alive) return;
      set({
        id: crypto.randomUUID(),
        date: Date.now(),
        title: 'Photo strip',
        blob,
        data: {...doc,outputShape:undefined},
        fav: false,
        preview: preview(c)
      });
      sound('printer');
    }).catch(() => tell('This print is too large for your browser. Try fewer shots.'));
    return () => {
      alive = false;
    };
  }, [doc]);
  useEffect(()=>{
    if(!shape||!master||!masterUrl||versions[shape])return
    let alive=true
    const prepare=async()=>{
      const source=await loadImage(masterUrl)
      if(!alive)return
      const c=fit(source,shape==='Square 1:1',doc.frame.color)
      const blob=await encode(c)
      if(!alive)return
      const entry:Entry={...master,id:crypto.randomUUID(),title:shape,blob,preview:preview(c),data:{...doc,outputShape:shape}}
      setVersions(prev=>({...prev,[shape]:entry}))
    }
    prepare().catch(()=>{if(alive){pick('PNG');tell('Could not resize this print. The original is available.')}})
    return ()=>{alive=false}
  },[master,masterUrl,shape,doc,versions])
  async function run(fn: () => Promise<void>) {
    try {
      wait(true);
      tell('');
      await fn();
    } catch (e) {
      if ((e as Error).name !== 'AbortError') tell('Could not finish that action. Try downloading a PNG.');
    } finally {
      wait(false);
    }
  }
  async function get() {
    if (!entry) return;
    if (format === 'PNG'||shape) return download(entry.blob,shape==='Story 9:16'?'muah-story':shape?'muah-square':'muah');
    if (format === 'Transparent PNG') return download(await encode(await render(doc, 2000, true)));
    if (format.startsWith('Photo ')) return download(await encode(await individual(doc, +format.slice(6) - 1)), 'muah-' + format);
    const im = await loadImage(url),
      c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height;
    c.getContext('2d')!.drawImage(im, 0, 0);
    if (format === 'JPEG') return download(await encode(c, 'image/jpeg'));

  }
  const file = result && new File([result.blob], active?'muah-strip.gif':'muah.png', {
    type: result.blob.type
  });
  return <section className="results">
    <div className="printerArea" ref={area}>
      <div className="printer">
        <div>
          <img src="/muah.webp" alt="muah!" />
          <span className="mono">PHOTO PRINTER <b>●</b></span>
        </div>
        <i />
      </div>
      {url && <div className={released?"outfeed released":"outfeed"}><div onAnimationEnd={() => release(true)}>{active&&animatedUrl?<div className="livePrint">
            <img className="printed" src={url} alt="Finished photo strip"/>
            <LivePreview still={active.still!} motion={active.motion} url={animatedUrl}/>
          </div>:<motion.img className="printed" src={url} alt="Finished photo strip" drag={released&&!live} dragConstraints={area} dragMomentum={false} draggable={false} />}</div></div>}
    </div>
    <section className="window resultBox">
      <div className="bar"><Printer size={18} /> Print shop</div>
      <div className="panel">
        <h1>{entry ? 'It’s a keeper!' : 'Printing…'}</h1>
        <button className="link" onClick={back}><ArrowLeft size={15} /> Back to editor</button>
        {entry && <>
          {preparing&&<div className="buildMotion" role="status">Preparing your live strip · {percent}%<progress value={percent} max={100}/></div>}
          {active&&<div className="liveDownload">
            <button className="btn pink" onClick={()=>download(active.blob,'muah-live-strip')}><Download size={18}/> Download GIF</button>
            <small>Tap or hold the print to replay it. Save and share include motion.</small>
          </div>}
          {live&&<b>Still print</b>}
          <select aria-label="Export format" value={format} onChange={e => {release(true);pick(e.target.value)}}>{['PNG', 'JPEG', 'Transparent PNG', 'Story 9:16', 'Square 1:1', ...doc.photos.map((_, i) => 'Photo ' + (i + 1))].map(v => <option key={v}>{v}</option>)}</select>
          {shape&&<small className="outputNote">{shape==='Story 9:16'?'Instagram Story · 1080 × 1920':'Square · 2160 × 2160'} · Full print</small>}
          <button className={live?"smallBtn":"btn pink"} disabled={working} onClick={() => run(get)}><Download size={18} /> Download {format}</button>
          <button className="btn" disabled={working || last || preparing} onClick={() => run(async () => {
            await save('gallery', result!);
            clearDraft();
            mark(prev=>[...prev,result!.id]);
          })}>
            <Heart size={17} />
            {last ? 'Saved to gallery' : 'Save to gallery'}
          </button>
          <div className="line">
            <PrintProof url={url}/>
            {typeof ClipboardItem !== 'undefined' && navigator.clipboard && <button className="smallBtn" onClick={() => run(async () => {
              await navigator.clipboard.write([new ClipboardItem({
                'image/png': entry.blob
              })]);
              tell('Copied to clipboard.');
            })}><Clipboard size={15} /> Copy</button>}
            {!preparing && file && navigator.canShare?.({
              files: [file]
            }) && <button className="smallBtn" onClick={() => run(() => navigator.share({
              files: [file],
              title: 'muah.cam'
            }))}><Share2 size={15} /> Share</button>}
            {result&&!preparing&&<ShareLink key={result.id} entry={result}/>}
          </div>
          
          <small>Your print stays in this browser until you share it. Save to Gallery to edit it again.</small>
          <Link className="link" href="/gallery">Open gallery ↗</Link>
          <a className="link" href="/booth">Start over</a>
        </>}
        {message && <p role="status">{message}</p>}
      </div>
    </section>
    {entry && <div className="flash" />}
  </section>;
}
