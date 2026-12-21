import {packMedia,unpackMedia} from './local-media'
import {forgetLinks} from './sharing'
import { original, canvas, type Recipe } from './filters';
export const layouts = [['Single', 1, 1], ['1 × 2', 2, 1], ['1 × 3 Classic', 3, 1], ['1 × 4 Retro', 4, 1], ['1 × 6 Long', 6, 1], ['2 × 2 Square', 4, 2], ['2 × 3', 6, 2], ['2 × 4', 8, 2], ['Polaroid', 1, 1], ['Double strip', 3, 2], ['Magazine', 4, 2], ['Story 9:16', 3, 1], ['Custom', 3, 1]] as const;
export type Layout = {
  template?: string;
  index: number;
  count: number;
  cols: number;
  ratio: number;
};
export const classic: Layout = {
  index: 2,
  count: 3,
  cols: 1,
  ratio: 4 / 3
};
export type Photo = {
  live?: Blob[];
  timing?:{start:number,end:number,delay:number};
  frozen?: boolean;
  mirror?: boolean;
  cover?: string;
  coverIndex?:number;
  src: string;
  recipe: Recipe;
  zoom: number;
  x: number;
  y: number;
  angle: number;
};
export const photo = (src: string, recipe = original): Photo => ({
  src,
  recipe,
  zoom: 1,
  x: 0,
  y: 0,
  angle: 0
});
export type PropKey = {x:number,y:number,size:number,angle:number}
export type Layer = {
  path?: PropKey[];
  follow?:boolean;
  locked?:boolean;
  hidden?:boolean;
  ratio?:number;
  prop?:string;
  attachment?: {index:number,aspect:number};
  id: string;
  kind: 'text' | 'image' | 'ink';
  content: string;
  font: string;
  size: number;
  x: number;
  y: number;
  angle: number;
  flip: boolean;
  opacity: number;
  color: string;
  stroke: number;
  shadow: boolean;
  spacing: number;
  curve: number;
};
export const newLayer = (content: string, kind: Layer['kind']): Layer => ({
  id: crypto.randomUUID(),
  kind,
  content,
  x: .5,
  y: .5,
  angle: 0,
  size: kind === 'text' ? 8 : 30,
  flip: false,
  opacity: 100,
  font: 'Georgia',
  color: '#ff4085',
  shadow: false,
  stroke: 0,
  spacing: 0,
  curve: 0
});
export type Frame = {
  name: string;
  color: string;
  color2: string;
  bg: string;
  overlay: string;
  pad: number;
  gap: number;
  radius: number;
  watermark: boolean;
};
export const base: Frame = {
  name: 'Classic white',
  color: '#fffaf2',
  color2: '#f788bd',
  bg: '',
  overlay: '',
  pad: 5,
  gap: 3,
  radius: 0,
  watermark: true
};
export type OutputShape='Story 9:16'|'Square 1:1'
export type Sheet = {
  playback?: "Live"|"Loop"|"Bounce"|"Reverse";
  outputShape?: OutputShape;
  originalFrame?: Frame;
  layout: Layout;
  photos: Photo[];
  frame: Frame;
  layers: Layer[];
  global: Recipe;
};
export const sheet = (layout: Layout, photos: Photo[]): Sheet => ({
  layout,
  photos,
  frame: {
    ...base,
    pad: layout.index === 8 ? 7 : 5
  },
  layers: [],
  global: original
});
export type Entry = {
  id: string;
  date: number;
  title: string;
  fav: boolean;
  preview: string;
  data?: Sheet;
  still?: Blob;
  motion?: Blob;
  blob: Blob;
};
export type Draft={id:string,date:number,stage:'booth'|'editor',data:Sheet,live?:boolean}
export type Design={id:string,name:string,date:number,preview:string,settings:Omit<Sheet,'photos'>}
export type Stores = {
  drafts:Draft;
  designs:Design;
  gallery: Entry;
  frames: {
    id: string;
    frame: Frame;
  };
  presets: {
    id: string;
    recipe: Recipe;
  };
};
let db: Promise<IDBDatabase> | undefined;
function database() {
  return db ??= new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open('muah.cam', 2);
    r.onupgradeneeded = () => {
      for(const n of ['gallery','frames','presets','drafts','designs']){
        if(!r.result.objectStoreNames.contains(n)){
          const store=r.result.createObjectStore(n,{keyPath:'id'})
          if(n==='drafts')store.createIndex('date','date')
        }
      }
    }
    r.onsuccess = () => {
      r.result.onversionchange=()=>{r.result.close();db=undefined}
      resolve(r.result)
    };
    r.onerror = () => {db=undefined;reject(r.error)};
  });
}
async function run<T>(name: keyof Stores, action: (s: IDBObjectStore) => IDBRequest) {
  const tx = (await database()).transaction(name, 'readwrite');
  return new Promise<T>((ok, no) => {
    const req = action(tx.objectStore(name));
    tx.oncomplete = () => ok(req.result);
    tx.onabort = () => no(tx.error);
    req.onerror = () => no(req.error);
  });
}
// Queue local mutations so a slow conversion cannot resurrect a discarded
// draft or overwrite a newer edit. Reads wait for earlier writes.
let writes=Promise.resolve()
function enqueue<T>(operation:()=>Promise<T>){
  const result=writes.then(operation)
  writes=result.then(()=>{},()=>{})
  return result
}
let useBytes=false
export async function all<K extends keyof Stores>(k:K){
  await writes
  const rows=await run<Stores[K][]>(k,s=>s.getAll())
  return rows.map(row=>unpackMedia<Stores[K]>(row))
}
export async function fetchLocal<K extends keyof Stores>(k:K,id:string){
  await writes
  return unpackMedia(await run<Stores[K]|undefined>(k,s=>s.get(id)))
}
export async function lastDraft(){
  await writes
  const store=(await database()).transaction('drafts','readonly').objectStore('drafts')
  return new Promise<Draft|undefined>((resolve,reject)=>{
    const req=store.index('date').openCursor(null,'prev')
    req.onsuccess=()=>resolve(unpackMedia<Draft|undefined>(req.result?.value))
    req.onerror=()=>reject(req.error)
  })
}
export const getEntry=(id:string)=>fetchLocal('gallery',id)
export const save=<K extends keyof Stores>(k:K,v:Stores[K])=>enqueue(async()=>{
  const put=(row:unknown)=>run<IDBValidKey>(k,s=>s.put(row))
  if(!('blob' in v)&&!('stage' in v&&v.data.photos.some(p=>p.live?.length)))return put(v)
  if(!useBytes){
    try{return await put(v)}
    catch(error){
      if(!(error instanceof DOMException)||!['UnknownError','DataCloneError','InvalidStateError'].includes(error.name))throw error
    }
  }
  const key=await put(await packMedia(v))
  useBytes=true
  return key
})
export const remove=(k:keyof Stores,id:string)=>enqueue(()=>run(k,s=>s.delete(id)))
export async function clearData() {
  await enqueue(async()=>{
    for (const k of ['gallery', 'frames', 'presets','drafts','designs'] as const) await run(k, s => s.clear());
  })
  forgetLinks()
  localStorage.removeItem('muah-sound');
  sessionStorage.removeItem('muah-intro');
  window.dispatchEvent(new Event('muah-reset'));
}
export const loadImage = (url: string) => new Promise<HTMLImageElement>((ok, no) => {
  const im = new Image();
  im.onload = () => ok(im);
  im.onerror = () => no(new Error('Could not open this image. Try a PNG or JPEG.'));
  im.src = url;
});
export async function fromFile(file: File, large = 2304, alpha = false) {
  if (!file.type.startsWith('image/') || file.size > 32 * 1024 * 1024) throw Error('Use an image under 32 MB.');
  const url = URL.createObjectURL(file);
  try {
    const im = await loadImage(url),
      s = Math.min(1, large / Math.max(im.width, im.height)),
      c = canvas(im.width * s, im.height * s);
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL(alpha ? 'image/png' : 'image/jpeg', .97);
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function download(blob: Blob, title = 'muah') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = title + '.' + (blob.type.split('/')[1]?.split(';')[0] || 'png').replace('jpeg', 'jpg');
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export const encode = (c: HTMLCanvasElement, mime = 'image/png') => new Promise<Blob>((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('Your browser could not encode this size.')), mime, .97));
export function preview(c: HTMLCanvasElement) {
  const s = Math.min(1, 720 / Math.max(c.width, c.height)),
    t = canvas(c.width * s, c.height * s);
  t.getContext('2d')!.drawImage(c, 0, 0, t.width, t.height);
  return t.toDataURL('image/webp', .8);
}
let audio: AudioContext | undefined;
export function sound(mode: 'shutter' | 'tick' | 'printer' | 'lens') {
  try {
    if (localStorage.getItem('muah-sound') !== 'yes') return;
    const ac = audio ??= new AudioContext();
    if (ac.state === 'suspended') void ac.resume();
    const times = mode === 'printer' ? 12 : mode === 'shutter' ? 2 : 1;
    for (let i = 0; i < times; i++) {
      const t = ac.currentTime + i * (mode === 'printer' ? .12 : .065),
        osc = ac.createOscillator(),
        gain = ac.createGain();
      osc.type = mode === 'tick' ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(mode === 'tick' ? 880 : mode === 'printer' ? 130 : mode === 'lens' ? 240 : 670, t);
      osc.frequency.exponentialRampToValueAtTime(mode === 'lens' ? 640 : 90, t + .075);
      gain.gain.setValueAtTime(.045, t);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .11);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + .12);
    }
  } catch {}
}
