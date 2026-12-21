import {revise} from '@/lib/photo-geometry'
import { useEffect, useRef, useState } from 'react';
import {FaceTracker,type FaceStatus} from '@/lib/tracker'
import {position,wearable} from '@/lib/face-fit'
import type {Layer} from '@/lib/model'
import ShareLink from './ShareLink'
import {bare,paintProps,PropControls,PropDrag} from './Props'
import {LiveRoll} from '@/lib/live-photo'
import { Glasses,CircleDashed,Aperture, ArrowRight, Camera, CameraOff, Expand, Minimize, RefreshCw, RotateCcw, Settings2, Upload, Film, SwitchCamera, Download, Heart, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { canvas, cover, filter, names, original, parameters, Recipe } from '@/lib/filters';
import { all, type Design, classic, fromFile, layouts, photo, Photo, sheet, Sheet, sound, save, Entry, download, preview, loadImage } from '@/lib/model';
import { Mode, animateStrip, gif, sample, videoRecording } from '@/lib/media';
import { Range, useUrl } from './Controls';
import FilterPanel from './FilterPanel';
import Room from './Room';
const pause = (ms: number) => new Promise(r => setTimeout(r, ms));
const modes: Mode[] = ['Photo', 'GIF', 'Boomerang', 'Video', 'Animated strip'];
function Tiny({
  p
}: {
  p: Photo;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let active = true;
    loadImage(p.cover||p.src).then(im => {
      if (!active) return;
      const c = canvas(200, 150);
      cover(c.getContext('2d')!, im, 0, 0, 200, 150);
      ref.current?.getContext('2d')!.drawImage(filter(c, p.recipe), 0, 0);
    });
    return () => {
      active = false;
    };
  }, [p]);
  return <canvas ref={ref} width="200" height="150" />;
}
export default function Booth({
  draft,initialLive,remember,savedDraft,
  edit
}: {
  draft?: Sheet;
  initialLive:boolean;
  savedDraft:boolean;
  remember:(s:Sheet,stage:'booth',live:boolean)=>void;
  edit: (s: Sheet) => void;
}) {
  const [designs,setDesigns]=useState<Design[]>([])
  useEffect(()=>{all('designs').then(setDesigns).catch(()=>{})},[])
  const [layout, setLayout] = useState(draft?.layout || classic),
    [shots, setShots] = useState<Photo[]>(draft?.photos || []),
    [retake, target] = useState<number>();
  const [mode, setMode] = useState<Mode>('Photo'),
    [sequence, seq] = useState('Manual'),
    [timer, time] = useState(3),
    [custom, setCustom] = useState(false),
    [zoom, scale] = useState(1);
  const [mirror, flip] = useState(true),
    [mirrorSave, flipSave] = useState(true),
    [flash, blink] = useState(false),
    [flashOn, toggleFlash] = useState(true),
    [full, expand] = useState(false);
  const [supported, videoOK] = useState(true);
  const [camera, setCamera] = useState<MediaStream>(),
    [devices, setDevices] = useState<MediaDeviceInfo[]>([]),
    [active, setActive] = useState(''),
    [rear, setRear] = useState(false),
    [asking, ask] = useState(false);
  const [recipe, set] = useState<Recipe>(original),
    [busy, lock] = useState(false),
    [status, tell] = useState(''),
    [countdown, count] = useState(0),
    [progress, progressTo] = useState(0);
  const [clip, setClip] = useState<Entry>(),
    [saved, mark] = useState(false),
    url = useUrl(clip?.blob);
  const file = useRef<HTMLInputElement>(null),
    video = useRef<HTMLVideoElement>(null),
    live = useRef<HTMLCanvasElement>(null),
    raw = useRef<HTMLCanvasElement>(null);
  const token = useRef(0),
    nonce = useRef(0),
    stream = useRef<MediaStream | undefined>(undefined),
    record = useRef<ReturnType<typeof videoRecording> | undefined>(undefined),
    remotes = useRef<HTMLVideoElement[]>([]);
  const [props,setProps]=useState(bare),[showProps,show]=useState(false),[selected,select]=useState('')
  const tracker=useRef<FaceTracker|null>(null),drawn=useRef<Layer[]>([])
  const [tracking,report]=useState<FaceStatus>({kind:'loading',count:0})
  const track=!!camera&&props.tracking!=='Manual'&&(showProps||props.layers.some(wearable))
  useEffect(()=>{
    if(!track)return
    report({kind:'loading',count:0})
    const engine=tracker.current=new FaceTracker(true,report)
    return ()=>{engine.dispose();tracker.current=null;drawn.current=[]}
  },[track,camera,layout.ratio,mirrorSave])
  const propRef=useRef(props)
  propRef.current=props
  const [armed,arm]=useState(false),[liveEnabled,enableLive]=useState(initialLive)
  const roll=useRef(new LiveRoll())
  const livePhoto=mode==='Photo'&&liveEnabled
  const rolling=useRef(false)
  const taking=useRef(false)
  const settings = useRef({
    zoom,
    mirror,
    mirrorSave,
    recipe
  });
  settings.current = {
    zoom,
    mirror,
    mirrorSave,
    recipe
  };
  const ready = shots.length === layout.count,
    photoMode = mode === 'Photo';
  const complete=photoMode&&ready&&retake===undefined
  rolling.current=livePhoto&&!clip&&!complete
  function resetCapture(){taking.current=false;resetRoll()}
  function resetRoll(){
    roll.current.clear()
    arm(false)
  }
  function stop() {
    resetRoll()
    taking.current=false
    nonce.current++;
    token.current++;
    stream.current?.getTracks().forEach(t => t.stop());
    stream.current = undefined;
    record.current?.stop();
    setCamera(undefined);
    ask(false);
    lock(false);
    count(0);
    progressTo(0);
    if (raw.current) delete raw.current.dataset.live;
  }
  useEffect(() => {
    videoOK(typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function');
    const q = new URLSearchParams(location.search),
      n = q.get('filter');
    if (n && names.includes(n)) set({
      ...original,
      name: n
    });
    if (q.get('preset')) import('@/lib/model').then(m => m.all('presets')).then(list => {
      const item = list.find(v => v.id === q.get('preset'));
      if (item) set(item.recipe);
    }).catch(() => {});
    const visibility=()=>{if(document.hidden)resetRoll()}
    document.addEventListener('visibilitychange',visibility)
    window.addEventListener('pagehide', stop);
    return () => {
      document.removeEventListener('visibilitychange',visibility)
      window.removeEventListener('pagehide', stop);
      stop();
    };
  }, []);
  async function start(id = '', back = rear) {
    stop();
    tell('');
    ask(true);
    const key = nonce.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Error('Use HTTPS or localhost to access a camera, or upload photos.');
      const media = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          width: {
            ideal: 1920
          },
          height: {
            ideal: 1080
          },
          ...(id ? {
            deviceId: {
              exact: id
            }
          } : {
            facingMode: {
              ideal: back ? 'environment' : 'user'
            }
          })
        }
      });
      if (key !== nonce.current) {
        media.getTracks().forEach(t => t.stop());
        return;
      }
      stream.current = media;
      video.current!.srcObject = media;
      await video.current!.play();
      if (key !== nonce.current) return;
      const track = media.getVideoTracks()[0],
        conf = track.getSettings();
      track.onended = () => {
        if (media === stream.current) {
          stop();
          tell('Camera disconnected. Reconnect or choose another camera.');
        }
      };
      setActive(conf.deviceId || id);
      setRear(conf.facingMode ? conf.facingMode === 'environment' : back);
      setCamera(media);
      navigator.mediaDevices.enumerateDevices().then(a => setDevices(a.filter(d => d.kind === 'videoinput'))).catch(() => {});
    } catch (e) {
      if (key !== nonce.current) return;
      stop();
      tell(e instanceof DOMException ? e.name === 'NotAllowedError' ? 'Camera access is blocked. Allow it in site settings, or upload photos.' : 'Camera unavailable. Close other apps using it or try another device.' : String((e as Error).message));
    } finally {
      if (key === nonce.current) ask(false);
    }
  }
  useEffect(() => {
    if (!camera) return;
    const v = video.current!,
      src = raw.current!,
      out = live.current!,
      w = Math.min(1600, v.videoWidth || 1280, Math.round(1600 * layout.ratio)),
      h = Math.round(w / layout.ratio);
    src.width = out.width = w;
    src.height = out.height = h;
    src.dataset.live = 'yes';
    const ctx = src.getContext('2d')!,
      display = out.getContext('2d')!;
    let raf = 0,
      prev = 0,
      tween = parameters(settings.current.recipe);
    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (now - prev < 32 || v.readyState < 2) return;
      prev = now;
      const {
          zoom,
          mirrorSave,
          recipe
        } = settings.current,
        feeds = [v, ...remotes.current.filter(r => r.readyState >= 2)],
        cols = feeds.length > 1 ? 2 : 1,
        rows = Math.ceil(feeds.length / cols);
      ctx.fillStyle = '#201c1e';
      ctx.fillRect(0, 0, w, h);
      feeds.forEach((feed, i) => {
        ctx.save();
        ctx.translate(i % cols * w / cols, Math.floor(i / cols) * h / rows);
        if (mirrorSave) {
          ctx.translate(w / cols, 0);
          ctx.scale(-1, 1);
        }
        cover(ctx, feed, 0, 0, w / cols, h / rows, zoom);
        ctx.restore();
      });
      const propState=propRef.current
      const faces=tracker.current?.detect(src,now)||[]
      drawn.current=position(propState.layers,propState.tracking,faces,w/h)
      paintProps(ctx,{...propState,layers:drawn.current},now/1000)
      const vals = parameters(recipe);
      tween = vals.map((n, i) => Math.abs(n - tween[i]) < .005 ? n : tween[i] + (n - tween[i]) * .5);
      display.drawImage(filter(src, recipe, tween), 0, 0);
      if(rolling.current&&!taking.current&&!document.hidden){
        const before=roll.current.ready
        roll.current.push(src,performance.now())
        if(roll.current.ready!==before)arm(roll.current.ready)
      }
    }
    frame(performance.now());
    return () => cancelAnimationFrame(raf);
  }, [camera, layout.ratio]);
  useEffect(()=>{
    resetRoll()
  },[camera,mode,liveEnabled,layout.ratio,mirrorSave,complete])
  function shutter() {
    sound('shutter');
    if (flashOn) {
      blink(true);
      setTimeout(() => blink(false), 330);
    }
  }
  function compose(ps:Photo[]){
    return draft ? revise(draft,{
      ...(draft.layout.template&&!layout.template&&draft.originalFrame?{frame:draft.originalFrame,originalFrame:undefined}:{}),
      layout,
      photos: ps
    }) : sheet(layout, ps)
  }
  const previous=useRef({shots,layout,liveEnabled})
  useEffect(()=>{
    const prev=previous.current
    previous.current={shots,layout,liveEnabled}
    if(prev.shots!==shots||prev.layout!==layout||prev.liveEnabled!==liveEnabled){
      remember(compose(shots),'booth',liveEnabled)
    }
  },[shots,layout,liveEnabled,remember])
  function finish(ps: Photo[]) {
    if(ps.length!==layout.count)return
    stop()
    edit(compose(ps))
  }
  function add(input: Photo[], before: Photo[]) {
    const list = [...before];
    if (retake !== undefined) list.splice(retake, 1, ...input.slice(0, 1));else list.push(...input.slice(0, layout.count - list.length));
    target(undefined);
    setShots(list);
    return list;
  }
  async function upload(files: FileList | null) {
    if (!files?.length || busy) return;
    if (ready && retake === undefined) {
      tell('Choose a photo in the strip to replace.');
      return;
    }
    const key = ++token.current;
    lock(true);
    tell('');
    setClip(undefined);
    setMode('Photo');
    try {
      const ps: Photo[] = [];
      for (const f of Array.from(files).slice(0, retake !== undefined ? 1 : layout.count - shots.length)) {
        const src = await fromFile(f);
        if (key !== token.current) return;
        ps.push(photo(src, recipe));
      }
      add(ps, shots);
    } catch (e) {
      tell((e as Error).message);
    } finally {
      if (key === token.current) lock(false);
    }
  }
  function cancel() {
    taking.current=false
    resetRoll()
    token.current++;
    record.current?.stop();
    lock(false);
    progressTo(0);
    count(0);
  }
  async function capture(at?: number) {
    if(busy||clip)return
    if(complete){finish(shots);return}
    if(!camera||!raw.current?.dataset.live||livePhoto&&!roll.current.ready)return
    const key = ++token.current;
    lock(true);
    tell('');
    let ps = shots;
    try {
      const total = photoMode && sequence !== 'Manual' && retake === undefined ? layout.count - shots.length : 1;
      for (let k = 0; k < total; k++) {
        if(livePhoto&&k){
          // Wait for a fresh pre-shutter window during automatic sequences.
          while(!roll.current.ready){
            if(key!==token.current)return
            await pause(60)
          }
        }
        const until = k === 0 && at ? at : Date.now() + 1000 * (k && sequence === 'Burst' ? 0 : timer);
        let prev = -1;
        while (Date.now() < until) {
          if (key !== token.current) return;
          const rem = Math.ceil((until - Date.now()) / 1000);
          if (rem !== prev) {
            count(rem);
            sound('tick');
            prev = rem;
          }
          await pause(Math.min(70, Math.max(1, until - Date.now())));
        }
        if (key !== token.current) return;
        count(0);
        if(livePhoto){
          if(!roll.current.ready)throw Error('Live Photo is warming up. Please try again.')
          shutter()
          taking.current=true
          const take=await roll.current.shoot(raw.current,()=>key===token.current,progressTo)
          if(!take||key!==token.current)return
          ps=add([{...photo(take.src,recipe),live:take.frames}],ps)
          progressTo(0)
          resetCapture()
          show(false)
        } else if (photoMode) {
          shutter();
          ps = add([photo(raw.current.toDataURL('image/jpeg', .975), recipe)], ps);
          if (k + 1 < total) await pause(sequence === 'Burst' ? 210 : 680);
        } else {
          const c = live.current!,
            frames: HTMLCanvasElement[] = [],
            duration = mode === 'Video' ? 5000 : mode === 'Boomerang' ? 1200 : 2400;
          if (mode === 'Video') record.current = videoRecording(c);
          const began = performance.now();
          while (performance.now() - began < duration) {
            if (key !== token.current) return;
            if (mode !== 'Video') frames.push(sample(c));
            progressTo((performance.now() - began) / duration);
            await pause(120);
          }
          if (key !== token.current) return;
          progressTo(1);
          shutter();
          await pause(60);
          if (key !== token.current) return;
          const blob = mode === 'Video' ? await (async () => {
            const rec = record.current!;
            rec.stop();
            return rec.result;
          })() : gif(mode === 'Boomerang' ? [...frames, ...frames.slice(1, -1).reverse()] : mode === 'Animated strip' ? animateStrip(frames) : frames);
          if (key !== token.current) return;
          setClip({
            id: crypto.randomUUID(),
            date: Date.now(),
            title: mode,
            preview: preview(c),
            blob,
            fav: false
          });
          mark(false);
          stop();
          expand(false);
        }
      }
      if (sequence !== 'Manual' && photoMode && ps.length === layout.count && retake === undefined) {
        await pause(360);
        if (key === token.current) finish(ps);
      }
    } catch (e) {
      if(key===token.current)tell((e as Error).message);
    } finally {
      if (key === token.current) {
        taking.current=false
        lock(false);
        count(0);
        progressTo(0);
      }
    }
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (busy) cancel();else expand(false);
      }
      if (e.code === 'Space' && !e.repeat && !/INPUT|BUTTON|TEXTAREA|SELECT|A|SUMMARY/.test((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        void capture();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const filtered = recipe.name;
  const caption=complete?'Your strip is ready':!camera?'Enable the camera to add a Live Photo':progress===1?'Saving this live shot…':progress>0?'Keep moving · 1.5 seconds after the shutter':!armed?'Warming up · 1.5 s':busy?'Hold your pose.':'Ready · 1.5 s before + 1.5 s after'
  return <div className={'booth ' + (full ? 'fullscreen' : '')} onDragOver={e => e.preventDefault()} onDrop={e => {
    e.preventDefault();
    void upload(e.dataTransfer.files);
  }}>
    <input type="file" hidden multiple accept="image/*" ref={file} onChange={e => {
      void upload(e.target.files);
      e.target.value = '';
    }} />
    <video ref={video} muted playsInline className="source" />
    <canvas ref={raw} width={1} height={1} hidden />
    <FilterPanel recipe={recipe} live={raw} set={set} notify={tell} />
    <section className="window cameraWin">
      <div className="bar"><Aperture size={18} /> muah.cam <span className="tag">{filtered}</span>
        {!clip&&<button className="propsButton" aria-expanded={showProps} disabled={busy} onClick={()=>show(!showProps)}><Glasses size={18}/> Props{props.layers.length?' ('+props.layers.length+')':''}</button>}
        <button aria-label={full ? 'Exit fullscreen' : 'Fullscreen'} onClick={() => expand(!full)}>{full ? <Minimize size={18} /> : <Expand size={18} />}</button></div>
      <div className="viewfinder" style={{
        aspectRatio: layout.ratio
      }}>
        <canvas ref={live} width={1} height={1} aria-label="Live camera preview" style={{
          transform: mirror !== mirrorSave ? 'scaleX(-1)' : 'none',
          visibility: camera ? 'visible' : 'hidden'
        }} />
        {!camera && !clip && <div className="empty">
          <img src="/camera.svg" alt="" />
          <h2>Ready for your close-up?</h2>
          <button className="btn pink" disabled={asking || busy} onClick={() => start()}>
            <Camera size={19} />
            {asking ? 'Waiting for permission…' : 'Enable camera'}
          </button>
          <button className="link" disabled={busy} onClick={() => file.current?.click()}>Upload photos</button>
          <small>Drag & drop works too. Photos stay on this device.</small>
        </div>}
        {camera && <>
          <i className={'rec '+(livePhoto?'liveRec':'')}>{livePhoto?<><CircleDashed size={15}/> {complete?'STRIP READY':progress===1?'SAVING':progress>0?'LIVE '+(progress*1.5).toFixed(1)+'s':armed?'LIVE':'BUFFERING'}</>:progress?((mode==='Video'?5:mode==='Boomerang'?1.2:2.4)*progress).toFixed(1)+'s':'● LIVE'}</i>
          {props.layers.length>0&&!busy&&<PropDrag drawn={drawn} live={live} state={props} set={setProps} current={selected} select={select} flipped={mirror!==mirrorSave}/>}
          <div className="guides" />
          {track&&<div className={'fitStatus '+(tracking.count?'found':'')} role="status">
            <i/>{tracking.count?(tracking.kind==='mesh'?props.tracking==='Everyone'?tracking.count+' tracked':'Tracking face':'Basic eye tracking'):tracking.kind==='loading'?'Finding face…':'Face the camera or select Manual'}
          </div>}
          <button className="off" aria-label="Turn camera off" onClick={stop}><CameraOff size={19} /></button>
        </>}
        {countdown > 0 && <motion.b key={countdown} initial={{
          scale: 1.5,
          opacity: 0
        }} animate={{
          scale: 1,
          opacity: 1
        }} className="count">{countdown}</motion.b>}
        {progress > 0 && <progress max={1} value={progress} />}
        {clip && url && (clip.blob.type.startsWith('video') ? <video className="clip" src={url} controls autoPlay playsInline loop /> : <img className="clip" src={url} alt="Animation preview" />)}
      </div>
      {showProps&&!clip&&<PropControls close={()=>show(false)} state={props} set={setProps} current={selected} select={select} busy={busy} notify={tell}/>}
      {flash && <div className="flash" />}
      {status && <div role="status" className="notice">
        {status}
        <button aria-label="Dismiss" onClick={() => tell('')}>×</button>
      </div>}
      {clip ? <div className="clipOptions">
        <div className="panel line">
        <button className="smallBtn" onClick={() => {
          setClip(undefined);
          void start();
        }}><RotateCcw size={16} /> Retake</button>
        <button className="smallBtn" disabled={saved} onClick={async () => {
          try {
            await save('gallery', clip);
            mark(true);
          } catch {
            tell('Could not save. Download a copy instead.');
          }
        }}>
          {saved ? <Check size={15} /> : <Heart size={15} />}
          {saved ? 'Saved' : 'Save to gallery'}
        </button>
        <button className="btn pink" onClick={() => download(clip.blob)}><Download size={16} /> Download</button>
        <ShareLink key={clip.id} entry={clip}/>
        </div>
      </div> : <>
        <div className="tabs modes">{modes.map(m => <button key={m} aria-pressed={mode === m} title={m === 'Video' && !supported ? 'Video recording is not supported in this browser.' : undefined} disabled={busy || m === 'Video' && !supported} onClick={() => {if(m!==mode)resetRoll();setMode(m);show(false)}}>{m}</button>)}</div>
        {photoMode&&<div className="slotCapture">
          <button className="liveSwitch" aria-label="Live Photo" aria-pressed={liveEnabled} disabled={busy} onClick={()=>{resetRoll();enableLive(!liveEnabled)}}>
            <CircleDashed size={16}/> Live Photo <span>{liveEnabled?'On':'Off'}</span>
          </button>
          <small>{complete?shots.filter(p=>p.live).length+' live in this strip':(retake!==undefined?'Retake ':'Shot ')+((retake??shots.length)+1)+' of '+layout.count+' · '+(livePhoto?'3 seconds':'Still')}</small>
        </div>}
        <div className="transport">
          <button aria-label="Upload images" className="circle" disabled={busy || ready && retake === undefined} onClick={() => file.current?.click()}><Upload /></button>
          <button aria-label={busy ? 'Cancel capture' : ready && photoMode && retake === undefined ? 'Edit strip' : 'Capture'} className={'shutter ' + (busy ? 'busy' : '')} disabled={!busy&&!complete&&(!camera||(livePhoto&&!armed))} onClick={() => busy ? cancel() : ready && photoMode && retake === undefined ? finish(shots) : capture()}>{busy ? '■' : ready && photoMode && retake === undefined ? <ArrowRight /> : <Camera />}</button>
          <button aria-label="Switch camera" title={devices.length === 1 ? "One camera available" : "Switch camera"} disabled={!camera || busy || devices.length === 1} onClick={() => {
            const idx = devices.findIndex(d => d.deviceId === active);
            void start(devices.length > 1 ? devices[(idx + 1) % devices.length].deviceId : '', !rear);
          }} className="circle"><SwitchCamera /></button>
        </div>
        <div className="line caption" aria-live="polite">{livePhoto?caption:busy ? 'Tap shutter to cancel' : retake !== undefined && photoMode ? 'Replacing photo ' + (retake + 1) : photoMode ? ready ? 'Your strip is ready' : shots.length + ' / ' + layout.count + ' photos · Space to capture' : mode === 'Video' ? '5 second silent video' : mode === 'Boomerang' ? '1.2 second loop' : '2.4 second loop'}</div>
        <div className="line settings">
          <select disabled={busy} aria-label="Timer" value={custom ? 'custom' : timer} onChange={e => {
            setCustom(e.target.value === 'custom');
            time(e.target.value === 'custom' ? 7 : +e.target.value);
          }}>
            {[0, 3, 5, 10].map(n => <option value={n} key={n}>{n ? n + 's timer' : 'Instant'}</option>)}
            <option value="custom">Custom timer</option>
          </select>
          {custom && <input type="number" min={1} max={60} aria-label="Seconds" value={timer} onChange={e => time(Math.max(1, Math.min(60, +e.target.value)))} />}
          {photoMode && <select aria-label="Sequence" disabled={busy} value={sequence} onChange={e => seq(e.target.value)}>{['Manual', 'Automatic', 'Burst'].map(m => <option key={m}>{m}</option>)}</select>}
          <select aria-label="Aspect ratio" disabled={busy} value={layout.ratio} onChange={e => setLayout({
            ...layout,
            ratio: +e.target.value
          })}>{[[4, 3], [1, 1], [3, 4], [16, 9], [9, 16]].map(([a, b]) => <option key={a} value={a / b}>{a}:{b}</option>)}</select>
        </div>
        <details className="extras">
          <summary><Settings2 size={16} /> Camera controls</summary>
          <div className="panel">
            {devices.length > 0 && <select disabled={busy} aria-label="Camera device" value={active} onChange={e => start(e.target.value)}>{devices.map((d, i) => <option value={d.deviceId} key={d.deviceId}>{d.label || 'Camera ' + (i + 1)}</option>)}</select>}
            <Range title="Zoom" min={1} max={4} step={.05} value={zoom} onChange={scale} />
            <div className="line">{[['Mirror preview', mirror, flip], ['Mirror output', mirrorSave, flipSave], ['Flash', flashOn, toggleFlash]].map(([label, v, fn]) => <label key={String(label)}>
                <input type="checkbox" checked={!!v} onChange={() => (fn as (v: boolean) => void)(!v)} />
                {String(label)}
              </label>)}</div>
          </div>
        </details>
      </>}
    </section>
    <aside className="window stripWin">
      <div className="bar"><Film size={17} /> Your strip <small>{shots.length}/{layout.count}</small></div>
      <div className="panel">
        <select aria-label="Layout" disabled={busy} value={layout.index} onChange={e => {
          const index = +e.target.value,
            [, count, cols] = layouts[index];
          if (shots.length > count && !confirm('Remove the extra photos to fit this layout?')) return;
          setLayout({
            index,
            count,
            cols,
            ratio: layout.ratio
          });
          setShots(shots.slice(0, count));
          target(undefined);
        }}>{layouts.map(([name], i) => <option key={name} value={i}>{name}</option>)}</select>
        {designs.length>0&&!shots.length&&<select disabled={busy} aria-label="Use a saved design" value="" onChange={e=>{
          if(e.target.value)location.assign('/booth?design='+encodeURIComponent(e.target.value))
        }}><option value="">Use a saved design</option>{designs.map(d=><option key={d.id} value={d.id}>{d.name} · {d.settings.layout.count} photos</option>)}</select>}
        {layout.index === 12 && <>
          <Range title="Shots" min={Math.max(1, shots.length)} max={8} value={layout.count} onChange={count => setLayout({
            ...layout,template:undefined,
            count,
            cols: Math.min(count, layout.cols)
          })} />
          <Range title="Columns" min={1} max={Math.min(4, layout.count)} value={layout.cols} onChange={cols => setLayout({
            ...layout,
            cols
          })} />
        </>}
        <div className="slots" style={{
          gridTemplateColumns: 'repeat(' + layout.cols + ',1fr)'
        }}>{Array.from({
            length: layout.count
          }, (_, i) => <button disabled={busy || !shots[i]} aria-label={'Retake photo ' + (i + 1)} key={i} aria-pressed={retake === i} onClick={() => {
            target(retake === i ? undefined : i);
            if(retake!==i)enableLive(!!shots[i].live);
            setMode('Photo');
            tell('');
          }}>{shots[i] ? <>
              <Tiny p={shots[i]} />
              {shots[i].live&&<b className="liveTag">LIVE</b>}
              <RefreshCw size={15} />
            </> : <span>0{i + 1}</span>}</button>)}</div>
        <progress value={shots.length} max={layout.count} />
        {savedDraft&&<small className="draftInfo" role="status">Draft saved on this device</small>}
        <button className="btn pink" disabled={!ready || busy} onClick={() => finish(shots)}>Edit strip <ArrowRight size={17} /></button>
        <button className="link" disabled={!shots.length || busy} onClick={() => {
          setShots([]);
          target(undefined);
          resetRoll();
          tell('');
        }}><RotateCcw size={14} /> Retake all</button>
        <Room camera={camera} remotes={remotes} shoot={capture} busy={busy || !photoMode || ready} notify={tell} />
      </div>
    </aside>
  </div>;
}
