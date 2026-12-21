import Trim from './Trim'
import {trackProp} from '@/lib/prop-motion'
import {PlayStrip,StripPlayback,LiveTools} from './LiveStrip'
import {moves} from '@/lib/live-strip'
import {Layouts,CropPlane} from './Layouts'
import {revise} from '@/lib/photo-geometry'
import { useEffect, useRef, useState } from 'react';
import { Eye,EyeOff,Lock,Unlock,AlignHorizontalJustifyCenter,AlignVerticalJustifyCenter, ArrowDown, ArrowLeft, ArrowUp, Check, Copy, FlipHorizontal, Printer, Redo2, RotateCw, Trash2, Undo2, Upload } from 'lucide-react';
import { canvas, names, original } from '@/lib/filters';
import { all, base, encode, Frame, fromFile, Layer, newLayer, Photo, photo, preview, save, sheet, Sheet, Stores } from '@/lib/model';
import { boxes, styles } from '@/lib/frames';
import Swatch from './Swatch';
import {FaceTracker} from '@/lib/tracker'
import {position,wearable,type Tracking} from '@/lib/face-fit'
import { Picker,AutoFit } from './Props';
import { fit, cleanCell, flush, individual, render } from '@/lib/render';
import { Range } from './Controls';
import Layers from './Layers';
import Results from './Results';
const tabs = ['Layouts','Frames', 'Photos', 'Stickers', 'Text', 'Draw', 'Layers'];
const fonts: Record<string, string> = {
  'Y2K': '"Arial Black", sans-serif',
  'Handwritten': '"Segoe Print","Bradley Hand",cursive',
  'Serif': 'Georgia,serif',
  'Pixel': '"Lucida Console",monospace',
  'Retro': 'Impact,fantasy',
  'Digital': '"Courier New", monospace'
};
export default function Editor({
  initial,remember,clearDraft,savedDraft,
  back
}: {
  initial: Sheet;
  remember:(s:Sheet,stage:"editor")=>void;
  clearDraft:()=>void;
  savedDraft:boolean;
  back: (s: Sheet) => void;
}) {
  const [doc, set] = useState(initial),
    [tab, choose] = useState('Layouts'),
    [idx, pick] = useState(0),
    [selected, select] = useState(''),
    [notice, notify] = useState(''),
    [printing, print] = useState(false);
  const previous=useRef(initial)
  useEffect(()=>{
    if(previous.current!==doc){previous.current=doc;remember(doc,'editor')}
  },[doc,remember])
  const [playing,setPlaying]=useState(false)
  const hasLive=doc.photos.some(moves)
  const [auto,setAuto]=useState<Tracking>('Face'),[fitting,setFitting]=useState(false)
  const detector=useRef<FaceTracker|null>(null)
  const latest=useRef(doc)
  latest.current=doc
  useEffect(()=>()=>{
    detector.current?.dispose()
    detector.current=null
  },[])
  const history = useRef<Sheet[]>([]),
    future = useRef<Sheet[]>([]),
    last = useRef(0),
    src = useRef(0);
  const [frames, list] = useState<Stores['frames'][]>([]),

    [brush, tool] = useState('Pen'),
    [color, ink] = useState('#ff3985'),
    [weight, width] = useState(9);
  const output = useRef<HTMLCanvasElement>(null),
    drawing = useRef<HTMLCanvasElement>(null),
    drawingNow = useRef(false);
  const {
      layers,
      photos,
      frame: f
    } = doc,
    l = layers.find(v => v.id === selected),
    p = photos[idx];
  useEffect(() => {
    all('frames').then(list).catch(() => {});
    window.scrollTo(0, 0);
    return () => flush();
  }, []);
  useEffect(() => {
    if (printing) return;
    let alive = true;
    const t = requestAnimationFrame(() => {
      render(doc, 820).then(raw => {
        if (!alive || !output.current) return;
        const c=tab==='Layouts'&&doc.outputShape?fit(raw,doc.outputShape==='Square 1:1',doc.frame.color,true):raw
        const view = output.current;
        view.width = c.width;
        view.height = c.height;
        view.getContext('2d')!.drawImage(c, 0, 0);
        if (drawing.current) {
          drawing.current.width = c.width;
          drawing.current.height = c.height;
        }
      }).catch(() => notify('Could not draw this image. Try replacing it.'));
    });
    return () => {
      alive = false;
      cancelAnimationFrame(t);
    };
  }, [doc, printing, tab]);
  function commit(patch: Partial<Sheet>, merge = false) {
    setPlaying(false)
    const now = performance.now();
    if (!merge || !last.current || now - last.current > 400) {
      history.current.push(doc);
      if (history.current.length > 50) history.current.shift();
    }
    last.current = merge ? now : 0;
    future.current = [];
    set(revise(doc,patch));
  }
  function undo(redo = false) {
    const from = redo ? future : history,
      to = redo ? history : future,
      prev = from.current.pop();
    if (prev) {
      to.current.push(doc);
      setPlaying(false);set(prev);
      last.current = 0;
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo(e.shiftKey);
      }
      if(e.key==='Escape')setPlaying(false)
      if((tab==='Layers'||tab==='Text')&&l&&!l.locked&&!l.hidden&&e.key.startsWith('Arrow')){
        const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
        const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
        const step=e.shiftKey?.025:.004
        e.preventDefault()
        update(l.id,{x:Math.min(1,Math.max(0,l.x+dx*step)),y:Math.min(1,Math.max(0,l.y+dy*step))})
      }
      if (e.key === 'Delete' && l&&!l.locked) commit({
        layers: layers.filter(a => a !== l)
      });
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  function frame(patch: Partial<Frame>, merge = false) {
    commit({
      frame: {
        ...f,
        ...patch
      }
    }, merge);
  }
  function update(id: string, patch: Partial<Layer>) {
    const subject=layers.find(l=>l.id===id)
    if(subject?.locked&&patch.locked===undefined&&patch.hidden===undefined)return
    commit({
      layers: layers.map(a => a.id === id ? {
        ...a,
        ...patch
      } : a)
    }, patch.hidden===undefined&&patch.locked===undefined);
  }
  function add(obj: Layer) {
    commit({
      layers: [...layers, obj]
    });
    select(obj.id);
    if (obj.kind === 'image') choose('Layers');
  }
  async function sticker(layer:Layer){
    const layout=boxes(doc.layout,f,1000)
    const cell=layout.cells.find(c=>c.idx===idx)!
    const center={...layer,x:.5,y:.46}
    let placements:Layer[]=[center]
    notify('')
    if(auto!=='Manual'&&wearable(layer)){
      setFitting(true)
      try{
        const engine=detector.current??=new FaceTracker(false)
        // Detect in an undecorated copy with the same crop as the selected photo.
        const {crop,aspect}=await cleanCell(photos[idx],cell)
        const faces=await engine.photo(crop)
        if(!detector.current||latest.current!==doc)return
        if(faces.length){
          const base={...layer,attachment:{index:idx,aspect}}
          placements=position([base],auto,faces,crop.width/crop.height)
          if(photos[idx].live){
            try{
              placements=await trackProp(engine,photos[idx],cell,base,placements,faces,()=>!!detector.current&&latest.current===doc)
            }catch{notify('Motion tracking was unavailable. The sticker stays in place.')}
            if(!detector.current||latest.current!==doc)return
          }
        }else notify('No face found. Drag the prop into position.')
      }catch{notify('Auto-fit is unavailable. Drag the prop into position.')}
      finally{setFitting(false)}
    }
    const fitted=placements.map(p=>({...p,id:crypto.randomUUID(),x:(cell.x+cell.w*p.x)/1000,y:(cell.y+cell.h*p.y)/layout.h,size:p.size*cell.w/1000}))
    commit({layers:[...layers,...fitted]})
    select(fitted[0].id)
    choose('Layers')
  }
  function patchPhoto(patch: Partial<Photo>, merge = false) {
    commit({
      photos: photos.map((a, i) => i === idx ? {
        ...a,
        ...patch
      } : a)
    }, merge);
  }
  function reorder(a: number, b: number, items: Layer[] | Photo[]) {
    const copy = [...items];
    copy.splice(b, 0, copy.splice(a, 1)[0]);
    if (items === layers) commit({
      layers: copy as Layer[]
    });else {
      commit({
        photos: copy as Photo[]
      });
      pick(b);
    }
  }
  async function favouritePhoto() {
    try {
      const c = await individual(doc, idx),
        data = sheet({
          index: 0,
          count: 1,
          cols: 1,
          ratio: c.width / c.height
        }, [p]);
      data.global = doc.global;
      data.frame = {
        ...base,
        pad: 0,
        watermark: false
      };
      await save('gallery', {
        id: crypto.randomUUID(),
        date: Date.now(),
        title: 'Photo',
        blob: await encode(c),
        data,
        fav: true,
        preview: preview(c)
      });
      notify('Saved this photo to Favourites.');
    } catch {
      notify('Unable to save this photo. Check your browser storage.');
    }
  }
  async function saveFrame() {
    const id = prompt('Frame name')?.trim();
    if (!id) return;
    try {
      await save('frames', {
        id,
        frame: f
      });
      list(await all('frames'));
      notify('Frame saved.');
    } catch {
      notify('Could not save this frame. Check device storage.');
    }
  }
  function file(label: string, cb: (url: string) => void, alpha = false) {
    return <label className="smallBtn upload">
    <Upload size={14} />
    {label}
    <input aria-label={label} type="file" accept={alpha ? 'image/png,image/svg+xml,image/webp' : 'image/*'} onChange={e => {
        const input = e.target.files?.[0];
        if (input) fromFile(input, 2304, alpha).then(cb).catch(e => notify(e.message));
        e.target.value = '';
      }} />
  </label>;
  }
  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = e.currentTarget,
      r = c.getBoundingClientRect();
    return [(e.clientX - r.x) * c.width / r.width, (e.clientY - r.y) * c.height / r.height] as const;
  }
  function startDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = e.currentTarget,
      x = c.getContext('2d')!;
    drawingNow.current = true;
    c.setPointerCapture(e.pointerId);
    const inkLayer = layers.find(a => a.kind === 'ink'&&!a.locked&&!a.hidden);
    if (brush === 'Eraser' && !inkLayer) {
      notify('Draw a stroke before using the eraser.');
      drawingNow.current = false;
      return;
    }
    x.strokeStyle = color;
    x.lineWidth = weight;
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.globalAlpha = brush === 'Marker' ? .4 : 1;
    x.shadowColor = color;
    x.shadowBlur = brush === 'Neon' ? weight * 1.4 : 0;
    x.globalCompositeOperation = 'source-over';
    x.beginPath();
    const [a, b] = point(e);
    x.moveTo(a, b);
    x.lineTo(a + .01, b);
    x.stroke();
  }
  async function endDraw() {
    if (!drawingNow.current || !drawing.current) return;
    drawingNow.current = false;
    const c = drawing.current,
      inkLayer = [...layers].reverse().find(a => a.kind === 'ink' && !a.locked && !a.hidden && a.x === .5 && a.y === .5 && a.size === 100 && !a.flip && !a.angle && a.opacity === 100);
    if (inkLayer) {
      const {
          asset
        } = await import('@/lib/render'),
        im = await asset(inkLayer.content);
      const tmp = canvas(c.width, c.height),
        ctx = tmp.getContext('2d')!;
      ctx.drawImage(im, 0, 0, c.width, c.height);
      ctx.globalCompositeOperation = brush === 'Eraser' ? 'destination-out' : 'source-over';
      ctx.drawImage(c, 0, 0);
      update(inkLayer.id, {
        content: tmp.toDataURL()
      });
    } else if (brush !== 'Eraser') add({
      ...newLayer(c.toDataURL(), 'ink'),
      size: 100
    });else notify('Draw on a new layer before erasing. Transformed layers are locked for drawing.');
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
  }
  if (printing) return <Results doc={doc} clearDraft={clearDraft} back={() => print(false)} />;
  const cropping=tab==='Layouts'||tab==='Photos'
  return <div className={'editor'+(tab==='Layouts'?' choosingLayout':'')}>
    <div className="editTop">
      <button className="smallBtn" onClick={() => back(doc)}><ArrowLeft size={16} /> Booth</button>
      <h1>Print studio</h1>{savedDraft&&<small className="savedDraft" role="status">Draft saved</small>}
      {hasLive&&<PlayStrip playing={playing} play={()=>setPlaying(!playing)}/>}
      <button className="smallBtn" aria-label="Undo" disabled={!history.current.length} onClick={() => undo()}><Undo2 size={18} /></button>
      <button className="smallBtn" aria-label="Redo" disabled={!future.current.length} onClick={() => undo(true)}><Redo2 size={18} /></button>
      <button className="btn pink" disabled={fitting} onClick={() => {setPlaying(false);print(true)}}><Printer size={17} /> Finish</button>
    </div>
    <div className="editGrid">
      <div className={cropping?"stage cropping":"stage"} onPointerDown={e => {
        if (e.target === e.currentTarget) select('');
      }}><div className="artboard">
          <canvas ref={output} aria-label="Print preview" />
          {playing&&hasLive?<StripPlayback doc={doc} social={tab==='Layouts'} done={error=>{setPlaying(false);if(error)notify(error)}}/>:cropping?<CropPlane doc={doc} commit={commit} pick={pick} framed={tab==="Layouts"}/>:tab === 'Draw' ? <canvas className="drawing" ref={drawing} onPointerDown={startDraw} onPointerMove={e => {
            if (drawingNow.current) {
              const x = e.currentTarget.getContext('2d')!;
              x.lineTo(...point(e));
              x.stroke();
            }
          }} onPointerUp={endDraw} onPointerCancel={endDraw} /> : <Layers layers={layers} selected={selected} select={id => {
            select(id);
            if (tab !== 'Text') choose('Layers');
          }} update={update} />}
        </div>
        {cropping&&<div className="cropTip">{playing?'Playing the strip · press Stop to edit.':'Drag a photo to reposition it. Pinch or scroll to zoom.'}</div>}
      </div>
      <aside className="window tools">
        <div className="bar">Customize your photo <span className="mono">✧ MUAH!</span></div>
        <div className="tabs editTabs">{tabs.map(t => <button key={t} aria-pressed={t === tab} onClick={() => {setPlaying(false);choose(t)}}>{t}</button>)}</div>
        <div className="panel toolScroll" key={tab}>
          {notice && <div className="notice">
            {notice}
            <button onClick={() => notify('')}>×</button>
          </div>}
          {hasLive&&(tab==='Layouts'||tab==='Photos')&&<div className="motionStyle">
            <b>{photos.filter(moves).length} live</b>
            {(['Live','Loop','Bounce','Reverse'] as const).map(style=><button key={style} aria-pressed={(doc.playback??'Live')===style} onClick={()=>{commit({playback:style});setPlaying(true)}}>{style}</button>)}
          </div>}
          {tab==='Layouts'&&<Layouts doc={doc} commit={commit}/>}
          {tab === 'Frames' && <>
            <div className="swatches">{Object.entries(styles).map(([name, colors]) => <button key={name} aria-pressed={f.name === name} onClick={() => frame({
                name,
                bg: '',
                color: colors[0],
                color2: colors[1] || base.color2
              })}>
                <Swatch name={name} current={f.name === name} />
                {name}
              </button>)}</div>
            <div className="line">
              <label>Colour <input type="color" value={f.color} onChange={e => frame({
                  color: e.target.value,
                  name: f.name === 'Gradient' ? 'Gradient' : 'Custom',
                  bg: ''
                }, true)} /></label>
              <label>Gradient <input type="color" value={f.color2} onChange={e => frame({
                  color2: e.target.value,
                  name: 'Gradient',
                  bg: ''
                }, true)} /></label>
            </div>
            <Range title="Border" max={14} value={f.pad} onChange={pad => frame({
              pad
            }, true)} />
            <Range title="Spacing" max={10} value={f.gap} onChange={gap => frame({
              gap
            }, true)} />
            <Range title="Corners" max={50} value={f.radius} onChange={radius => frame({
              radius
            }, true)} />
            <label><input type="checkbox" checked={f.watermark} onChange={() => frame({
                watermark: !f.watermark
              })} /> muah.cam watermark</label>
            <div className="line">
              {file('Background', bg => frame({
                bg
              }))}
              {file('PNG frame', overlay => frame({
                overlay
              }), true)}
            </div>
            {(f.overlay || f.bg) && <button className="link" onClick={() => frame({
              overlay: '',
              bg: ''
            })}>Remove uploaded frame & background</button>}
            <button className="smallBtn" onClick={saveFrame}>Save custom frame</button>
            {frames.length > 0 && <select aria-label="My frames" value="" onChange={e => {
              const preset = frames.find(v => v.id === e.target.value);
              if (preset) frame(preset.frame);
            }}>
              <option value="">My frames</option>
              {frames.map(v => <option key={v.id}>{v.id}</option>)}
            </select>}
          </>}
          {tab === 'Photos' && <>
            <b>Select a photo or drag to reorder</b>
            <div className="photoRow">{photos.map((v, i) => <button key={i} draggable aria-pressed={i === idx} onClick={() => {setPlaying(false);pick(i)}} onDragStart={() => src.current = i} onDragOver={e => e.preventDefault()} onDrop={e => {
                e.preventDefault();
                reorder(src.current, i, photos);
              }}><img src={v.cover||v.src} alt={'Photo ' + (i + 1)} />{v.live&&<b className="liveTag">{v.frozen?'STILL':'LIVE'}</b>}</button>)}</div>
            <div className="line">
              <button className="smallBtn" disabled={!idx} onClick={() => reorder(idx, idx - 1, photos)}>Earlier</button>
              <button className="smallBtn" disabled={idx === photos.length - 1} onClick={() => reorder(idx, idx + 1, photos)}>Later</button>
              {file('Replace', s => commit({photos:photos.map((item,i)=>i===idx?photo(s,p.recipe):item)}))}
            </div>
            {p.live&&<><Trim key={idx+"-trim"} p={p} patch={patchPhoto}/><LiveTools key={idx} p={p} patch={patch=>patchPhoto(patch)}/></>}
            <div className="quickActions">
              <button className="smallBtn" aria-pressed={!!p.mirror} onClick={()=>patchPhoto({mirror:!p.mirror})}><FlipHorizontal size={14}/> Mirror</button>
              <button className="smallBtn" onClick={()=>patchPhoto({x:0,y:0,zoom:1,angle:0,mirror:false})}>Reset crop</button>
              <button className="smallBtn" onClick={favouritePhoto}>Favourite</button>
            </div>
            <label>This photo<select value={p.recipe.name} onChange={e => patchPhoto({
                recipe: {
                  ...p.recipe,
                  name: e.target.value
                }
              })}>{names.map(n => <option key={n}>{n}</option>)}</select></label>
            <Range title="Photo intensity" value={p.recipe.intensity} onChange={intensity => patchPhoto({
              recipe: {
                ...p.recipe,
                intensity
              }
            }, true)} />
            <details className="toneTools"><summary>Fine-tune photo {idx+1}</summary>
              {(['Brightness','Contrast','Saturation','Temperature','Shadows','Sharpness'] as const).map(key=><Range key={key} title={key} min={key==='Sharpness'?0:-100} value={p.recipe.values[key]??0} onChange={v=>patchPhoto({recipe:{...p.recipe,values:{...p.recipe.values,[key]:v}}},true)}/>)}
              <div className="line">
                <button className="smallBtn" onClick={()=>patchPhoto({recipe:original})}>Reset colour</button>
                <button className="smallBtn" disabled={photos.length===1} onClick={()=>commit({photos:photos.map(item=>({...item,recipe:p.recipe}))})}>Apply to all photos</button>
              </div>
            </details>
            <label>Whole strip<select value={doc.global.name} onChange={e => commit({
                global: {
                  ...doc.global,
                  name: e.target.value
                }
              })}>{names.map(n => <option key={n}>{n}</option>)}</select></label>
            <Range title="Global intensity" value={doc.global.intensity} onChange={intensity => commit({
              global: {
                ...doc.global,
                intensity
              }
            }, true)} />
            <button className="smallBtn" onClick={() => patchPhoto({
              angle: (p.angle + 90) % 360
            })}><RotateCw size={16} /> Rotate 90°</button>
            <Range title="Crop / zoom" min={1} max={5} step={.01} value={p.zoom} onChange={zoom => patchPhoto({
              zoom
            }, true)} />
            <Range title="Crop horizontally" min={-1} max={1} step={.01} value={p.x} onChange={x => patchPhoto({
              x
            }, true)} />
            <Range title="Crop vertically" min={-1} max={1} step={.01} value={p.y} onChange={y => patchPhoto({
              y
            }, true)} />
          </>}
          {tab === 'Stickers' && <>
            <AutoFit mode={auto} change={setAuto} disabled={fitting}/>
            <small role="status">{fitting?'Fitting prop to the photo…':'Adding to photo '+(idx+1)+'. Select another in Photos.'}</small>
            <Picker editor choose={sticker} disabled={fitting}/>
            {file('Upload PNG or SVG', s => add(newLayer(s, 'image')), true)}
          </>}
          {tab === 'Draw' && <>
            <b>Draw on your print</b>
            <div className="tabs">{['Pen', 'Marker', 'Neon', 'Eraser'].map(n => <button key={n} aria-pressed={brush === n} onClick={() => tool(n)}>{n}</button>)}</div>
            <label>Brush colour <input type="color" value={color} onChange={e => ink(e.target.value)} /></label>
            <Range title="Thickness" min={2} max={100} value={weight} onChange={width} />
            <small>The eraser affects your current drawing. Moving or rotating it starts a fresh drawing layer.</small>
            <button className="smallBtn" onClick={() => commit({
              layers: layers.filter(a => a.kind !== 'ink'||a.locked)
            })}>Clear drawings</button>
          </>}
          {tab === 'Text' && <>
            <div className="line">
              <button className="smallBtn" onClick={() => add(newLayer('love you!', 'text'))}>+ Add text</button>
              <button className="smallBtn" onClick={() => add({
                ...newLayer(new Date().toLocaleDateString('en-GB').replaceAll('/', '.'), 'text'),
                font: fonts.Digital,
                color: '#ff9429',
                size: 5,
                y: .88,
                shadow: true
              })}>+ Timestamp</button>
            </div>
            {l?.kind === 'text'&&!l.locked && <>
              <input aria-label="Caption" value={l.content} maxLength={100} onChange={e => update(l.id, {
                content: e.target.value
              })} />
              <label>Font<select value={l.font} onChange={e => update(l.id, {
                  font: e.target.value
                })}>{Object.entries(fonts).map(([k, v]) => <option key={k} value={v}>{k}</option>)}</select></label>
              <div className="line">
                <label>Colour <input type="color" value={l.color} onChange={e => update(l.id, {
                    color: e.target.value
                  })} /></label>
                <label><input type="checkbox" checked={l.shadow} onChange={() => update(l.id, {
                    shadow: !l.shadow
                  })} /> Shadow</label>
              </div>
              <Range title="Outline" value={l.stroke} max={8} onChange={stroke => update(l.id, {
                stroke
              })} />
              <Range title="Letter spacing" value={l.spacing} min={-15} max={100} onChange={spacing => update(l.id, {
                spacing
              })} />
              <Range title="Curve" min={-30} max={30} value={l.curve} onChange={curve => update(l.id, {
                curve
              })} />
            </>}
          </>}
          {tab === 'Layers' && <div className="layerList">
            {!layers.length && <p>Add a sticker, caption or drawing to create a layer.</p>}
            {[...layers].reverse().map((v, i) => <button key={v.id} aria-pressed={selected === v.id} onClick={() => {
              select(v.id);
              if (v.kind === 'text'&&!v.locked) choose('Text');
            }}>{v.kind !== 'text' && <img src={v.content} alt="" />}{layers.length - i}. {v.kind === 'text' ? v.content || 'Text' : v.kind === 'ink' ? 'Drawing' : v.prop||'Sticker'}{v.hidden&&<EyeOff size={14}/>}{v.locked&&<Lock size={14}/>}</button>)}
          </div>}
          {l && (tab === 'Layers' || tab === 'Text') && <div className="layerActions">
            <button className="smallBtn" aria-pressed={!!l.hidden} onClick={()=>update(l.id,{hidden:!l.hidden})}>{l.hidden?<Eye size={14}/>:<EyeOff size={14}/>}{l.hidden?'Show':'Hide'}</button>
            <button className="smallBtn" aria-pressed={!!l.locked} onClick={()=>update(l.id,{locked:!l.locked})}>{l.locked?<Unlock size={14}/>:<Lock size={14}/>}{l.locked?'Unlock':'Lock'}</button>
            <button disabled={l.locked} className="smallBtn" title="Center horizontally" aria-label="Center horizontally" onClick={()=>update(l.id,{x:.5})}><AlignHorizontalJustifyCenter size={15}/></button>
            <button disabled={l.locked} className="smallBtn" title="Center vertically" aria-label="Center vertically" onClick={()=>update(l.id,{y:.5})}><AlignVerticalJustifyCenter size={15}/></button>
          </div>}
          {l&&!l.locked && (tab === 'Layers' || tab === 'Text') && <>
            <div className="line">{[['Bring forward', ArrowUp, () => reorder(layers.indexOf(l), layers.indexOf(l) + 1, layers), l === layers.at(-1)], ['Send backward', ArrowDown, () => reorder(layers.indexOf(l), layers.indexOf(l) - 1, layers), l === layers[0]], ['Flip', FlipHorizontal, () => update(l.id, {
                flip: !l.flip
              }), false], ['Duplicate', Copy, () => add({
                ...l,
                id: crypto.randomUUID(),
                x: l.x + .04,
                y: l.y + .04
              }), false], ['Delete layer', Trash2, () => commit({
                layers: layers.filter(a => a !== l)
              }), false]].map(([name, Icon, fn, disabled]) => {
                const I = Icon as typeof ArrowUp;
                return <button key={String(name)} className="circle" disabled={!!disabled} aria-label={String(name)} title={String(name)} onClick={fn as () => void}><I size={16} /></button>;
              })}</div>
            <Range title="Size" value={l.size} min={2} max={l.kind === 'text' ? 40 : 140} onChange={size => update(l.id, {
              size
            })} />
            <Range title="Rotate" value={l.angle} min={-180} max={180} onChange={angle => update(l.id, {
              angle
            })} />
            {l.path&&<label><input type="checkbox" checked={l.follow!==false} onChange={()=>update(l.id,{follow:l.follow===false})}/> Follow motion</label>}
            {l.kind==='image'&&<label><input type="checkbox" checked={l.shadow} onChange={()=>update(l.id,{shadow:!l.shadow})}/> Soft shadow</label>}
            <Range title="Opacity" value={l.opacity} onChange={opacity => update(l.id, {
              opacity
            })} />
            <Range title="Horizontal position" value={l.x} min={0} max={1} step={.01} onChange={x => update(l.id, {
              x
            })} />
            <Range title="Vertical position" value={l.y} min={0} max={1} step={.01} onChange={y => update(l.id, {
              y
            })} />
            <small>Arrow keys move a layer. Hold Shift for larger steps.</small>
          </>}
        </div>
      </aside>
    </div>
  </div>;
}
