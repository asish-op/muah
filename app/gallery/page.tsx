'use client';

import { useEffect, useState } from 'react';
import { Camera, Download, Heart, Pencil, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import { all, clearData, download, Entry, remove, save, Stores } from '@/lib/model';
import {SavedWork} from '@/components/Designs'
import LivePreview from '@/components/LivePreview'
import ShareLink, {LinkHistory} from '@/components/ShareLink'
import { useUrl } from '@/components/Controls';
function Preview({
  entry,
  close
}: {
  entry: Entry;
  close: () => void;
}) {
  const url = useUrl(entry.blob);
  return <dialog open className="viewer" aria-label="Photo preview" onClick={e => {
    if (e.target === e.currentTarget) close();
  }}>
    <button autoFocus className="circle" onClick={close} aria-label="Close preview"><X /></button>
    {url && (entry.still ? <LivePreview url={url} still={entry.still} motion={entry.motion}/> : entry.blob.type.startsWith('video') ? <video controls playsInline src={url} /> : <img src={url} alt={entry.title} />)}
  </dialog>;
}
export default function Gallery() {
  const [items, set] = useState<Entry[]>([]),
    [frames, list] = useState<Stores['frames'][]>([]),
    [presets, looks] = useState<Stores['presets'][]>([]),
    [tab, pick] = useState('All saves'),
    [notice, tell] = useState(''),
    [entry, view] = useState<Entry>();
  async function refresh() {
    try {
      set((await all('gallery')).sort((a, b) => b.date - a.date));
      list(await all('frames'));
      looks(await all('presets'));
    } catch {
      tell('Local storage unavailable. Check your browser settings.');
    }
  }
  useEffect(() => {
    void refresh();
    const group=new URLSearchParams(location.search).get('tab')
    if(group==='designs'||group==='drafts')pick(group==='designs'?'Designs':'Drafts')
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') view(undefined);
    }
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  async function change(op: () => Promise<unknown>) {
    try {
      await op();
      await refresh();
    } catch {
      tell('Unable to change local data.');
    }
  }
  const visible = tab === 'Favourites' ? items.filter(a => a.fav) : items;
  return <main className="page gallery">
    <span className="mono">MUAH.CAM / ON THIS DEVICE</span>
    <h1>My gallery</h1>
    <div className="tabs">{['All saves', 'Favourites', 'Drafts', 'Designs', 'Links', 'Frames', 'Presets'].map(v => <button key={v} aria-pressed={v === tab} onClick={() => pick(v)}>{v}</button>)}</div>
    {notice && <p role="status">{notice}</p>}
    {tab==='Drafts'||tab==='Designs'?<SavedWork key={tab} designs={tab==='Designs'}/>:tab === 'Links' ? <LinkHistory/> : tab === 'Frames' || tab === 'Presets' ? <div className="savedList">
      {(tab === 'Frames' ? frames : presets).map(v => <div key={v.id} className="window line">
        <b>{v.id}</b>
        {'recipe' in v ? <Link className="link" href={'/booth?preset=' + encodeURIComponent(v.id)}>Use in booth</Link> : <span>{v.frame.name} · In editor under My frames</span>}
        <button aria-label="Delete" className="circle" onClick={() => change(() => remove(tab === 'Frames' ? 'frames' : 'presets', v.id))}><Trash2 size={16} /></button>
      </div>)}
      {!(tab === 'Frames' ? frames : presets).length && <p>No {tab.toLowerCase()} saved yet.</p>}
    </div> : !visible.length ? <section className="noItems">
      <img src="/heart.webp" alt="" />
      <h2>{tab === 'Favourites' ? 'No favourites yet.' : 'Your first print goes here.'}</h2>
      <p>{tab === 'Favourites' ? 'Tap the heart on a saved photo.' : 'Choose Save to gallery after you finish a strip or recording.'}</p>
      <Link href="/booth" className="btn pink"><Camera size={19} /> Enter the Booth</Link>
    </section> : <div className="galleryGrid">{visible.map(v => <article key={v.id} className="window">
        <button className="preview" aria-label="View print" onClick={() => view(v)}><img src={v.preview} alt={v.title} />{v.still&&<b className="liveTag">LIVE</b>}</button>
        <small>{v.title} · {new Date(v.date).toLocaleDateString()}</small>
        <div className="line">
          <button aria-label="Favourite" aria-pressed={v.fav} onClick={() => change(() => save('gallery', {
            ...v,
            fav: !v.fav
          }))}><Heart size={19} fill={v.fav ? '#ef568d' : 'none'} /></button>
          {v.still&&<button aria-label="Download still" title="Download still" onClick={()=>download(v.still!,'muah-still')}><Camera size={18}/></button>}
          <button aria-label="Download" title={v.still?'Download GIF':'Download'} onClick={() => download(v.blob)}><Download size={19} /></button>
          <ShareLink entry={v} compact/>
          {v.data && <Link aria-label="Reopen editor" href={'/booth?edit=' + v.id}><Pencil size={18} /></Link>}
          <button aria-label="Delete" onClick={() => {
            if (confirm('Delete this save from this browser?')) change(() => remove('gallery', v.id));
          }}><Trash2 size={18} /></button>
        </div>
      </article>)}</div>}
    <button className="link" onClick={() => {
      if (confirm('Clear photos, recordings, drafts, designs, frames, presets and link controls in this browser? Shared files will still expire after 7 days. Revoke active links first if you want them removed immediately.')) change(async()=>{await clearData();pick('All saves');view(undefined);window.history.replaceState(window.history.state,'','/gallery')});
    }}>Clear all local data</button>
    {entry && <Preview entry={entry} close={() => view(undefined)} />}
  </main>;
}
