import {photo,save,type Sheet,type Design} from './model'
import {original} from './filters'
import {render} from './render'

// Save presentation settings only. Live frames, per-shot crops and
// per-face movement belong to the original photographs.
export function settingsFor(doc:Sheet):Design['settings']{
  const {layout,frame,originalFrame,outputShape,playback,global}=doc
  return {layout,frame,originalFrame,outputShape,playback,global,
    layers:doc.layers.map(({attachment,path,follow,...layer})=>layer)}
}
function placeholder(i:number){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">'+
    '<rect width="500" height="500" fill="'+(i%2?'#e1d9ed':'#f6dae5')+'"/>'+
    '<circle cx="250" cy="250" r="70" fill="#fffaf7" stroke="#bc92ab" stroke-width="4"/>'+
    '<text x="250" y="276" font-size="78" fill="#9c5779" text-anchor="middle" font-family="monospace">'+(i+1)+'</text></svg>'
  return photo('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
}
export async function saveDesign(doc:Sheet,name:string){
  const settings=settingsFor(doc)
  const photos=Array.from({length:settings.layout.count},(_,i)=>placeholder(i))
  const c=await render({...settings,global:original,photos},220)
  const design:Design={settings,id:crypto.randomUUID(),name:name.trim(),date:Date.now(),preview:c.toDataURL('image/webp',.85)}
  await save('designs',design)
  return design
}
