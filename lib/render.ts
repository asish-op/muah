import {sourceFrame} from './timing'
import {atFrame} from './photo-geometry'
import {cellPath,decorate} from './print-art'
import type {Cell} from './templates'
import { canvas, cover, filter } from './filters';
import { loadImage, Sheet, Layer, Photo } from './model';
import { boxes, paintFrame } from './frames';
const cache = new Map<string, Promise<HTMLImageElement>>();
export function asset(s: string) {
  if (!cache.has(s)) {
    if (cache.size > 52) cache.delete(cache.keys().next().value!);
    cache.set(s, loadImage(s));
  }
  return cache.get(s)!;
}
export function flush() {
  cache.clear();
}
export function drawLayer(ctx: CanvasRenderingContext2D, l: Layer, image?: HTMLImageElement) {
  const {
      width: w,
      height: h
    } = ctx.canvas,
    s = w * l.size / 100;
  ctx.save();
  ctx.translate(w * l.x, h * l.y);
  ctx.rotate(Math.PI * l.angle / 180);
  ctx.scale(l.flip ? -1 : 1, 1);
  ctx.globalAlpha = l.opacity / 100;
  if (l.shadow) {
    ctx.shadowColor = '#271623aa';
    ctx.shadowBlur = w * .01;
    ctx.shadowOffsetY = w * .005;
  }
  if (l.kind === 'text') {
    ctx.fillStyle = l.color;
    ctx.font = 'bold ' + s + 'px ' + l.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = s * l.stroke / 45;
    ctx.strokeStyle = l.color === '#ffffff' ? 'black' : 'white';
    const chars = Array.from(l.content),
      gap = s * l.spacing / 100,
      widths = chars.map(a => ctx.measureText(a).width + gap);
    let x = -widths.reduce((a, b) => a + b, 0) / 2;
    chars.forEach((ch, i) => {
      const a = (x + widths[i] / 2) / w,
        curve = l.curve / 10;
      ctx.save();
      ctx.translate(a * w, curve * a * a * w);
      ctx.rotate(Math.atan(2 * curve * a));
      if (l.stroke) ctx.strokeText(ch, 0, 0);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      x += widths[i];
    });
  } else if (image) {
    const height = s * image.height / image.width;
    ctx.drawImage(image, -s / 2, -height / 2, s, height);
  }
  ctx.restore();
}
function drawPhoto(ctx: CanvasRenderingContext2D, p: Photo, im: HTMLImageElement|ImageBitmap, x: number, y: number, w: number, h: number, doc: Sheet) {
  const c = canvas(w, h),
    a = c.getContext('2d')!,
    side = p.angle % 180 !== 0,
    W = side ? c.height : c.width,
    H = side ? c.width : c.height;
  a.translate(c.width / 2, c.height / 2);
  a.rotate(p.angle * Math.PI / 180);
  a.imageSmoothingQuality = 'high';
  if(p.mirror)a.scale(-1,1)
  cover(a, im, -W / 2, -H / 2, W, H, p.zoom, p.x, p.y);
  const local = filter(c, p.recipe);
  if (doc.global.name === 'Original') ctx.drawImage(local, x, y, w, h);else {
    const copy = canvas(w, h);
    copy.getContext('2d')!.drawImage(local, 0, 0);
    ctx.drawImage(filter(copy, doc.global), x, y, w, h);
  }
}
export async function cleanCell(p:Photo,b:Cell,source?:ImageBitmap|HTMLImageElement){
  const im=source??await asset(p.cover||p.src)
  const scale=(source?480:840)/Math.max(b.w,b.h)
  const c=canvas(b.w*scale,b.h*scale),a=c.getContext('2d')!
  const [w,h]=p.angle%180?[c.height,c.width]:[c.width,c.height]
  a.translate(c.width/2,c.height/2);a.rotate(p.angle*Math.PI/180)
  if(p.mirror)a.scale(-1,1)
  cover(a,im,-w/2,-h/2,w,h,p.zoom,p.x,p.y)
  return {crop:c,aspect:im.width/im.height}
}

export async function individual(doc: Sheet, index: number) {
  const p = doc.photos[index],
    im = await asset(p.cover||p.src),
    w = p.angle % 180 ? im.height : im.width,
    h = p.angle % 180 ? im.width : im.height,
    c = canvas(w, h);
  drawPhoto(c.getContext('2d')!, p, im, 0, 0, w, h, doc);
  return c;
}
export async function render(doc: Sheet, width = 2000, transparent = false, moving?:Map<number,HTMLImageElement|ImageBitmap>,moment=22) {
  const {
    frame: f,
    layers,
    layout,
    photos
  } = doc;
  const one = boxes(layout, f, 1000);
  const w = Math.floor(Math.min(width, (width > 1000 ? 7800 : 2100) * 1000 / one.h)),
    {
      cells,
      h,
      foot
    } = boxes(layout, f, w),
    c = canvas(w, h),
    ctx = c.getContext('2d')!;
  const urls = new Set([...photos.map(p => p.cover||p.src), ...layers.filter(l => l.kind !== 'text').map(l => l.content), f.bg, f.overlay, '/star.webp', '/kiss.webp'].filter(Boolean));
  const images = new Map<string, HTMLImageElement>();
  await Promise.all([...urls].map(async url => images.set(url, await asset(url))));
  if (!transparent) paintFrame(ctx, f, images);
  ctx.imageSmoothingQuality = 'high';
  for (const b of cells) {
    const p = photos[b.idx];
    ctx.save();
    cellPath(ctx,layout.template,b,f.radius);
    ctx.clip();
    drawPhoto(ctx, p, moving?.get(b.idx)??images.get(p.cover||p.src)!, b.x, b.y, b.w, b.h, doc);
    ctx.restore();
  }
  if(layout.template)decorate(ctx,layout.template,f,cells,foot,images)
  else if (f.watermark) {
    ctx.fillStyle = ['Classic black', 'Midnight', 'Metallic stars', 'Film negatives', 'Denim', 'Cherry red', 'Christmas'].includes(f.name) ? '#ffffff' : '#241d23';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic bold ' + w * .063 + 'px Georgia';
    ctx.fillText('muah.cam', w / 2, h - foot / 2 - w * f.pad / 200);
  }
  if (f.overlay) ctx.drawImage(images.get(f.overlay)!, 0, 0, w, h);
  for (const l of layers) {
    if(l.hidden)continue
    if(!l.attachment){drawLayer(ctx,l,images.get(l.content));continue}
    const copies=cells.filter(b=>b.idx===l.attachment!.index)
    const a=l.attachment.index
    const posed=moving?.has(a)&&copies.length?atFrame(l,copies[0],photos[a],sourceFrame(photos[a],moment),w,h):l
    for(const b of copies){
      ctx.save();cellPath(ctx,layout.template,b,f.radius);ctx.clip()
      drawLayer(ctx,{...posed,x:posed.x+(b.x-copies[0].x)/w,y:posed.y+(b.y-copies[0].y)/h},images.get(l.content))
      ctx.restore()
    }
  }
  return c;
}
// Fit the complete print once. The editor hit area and the exported print
// use the same normalized rectangle, independent of output resolution.
export function frameArea(width:number,height:number,square:boolean){
  const ratio=square?1:9/16
  const relative=width/height/ratio
  const margin=Math.abs(relative-1)<.002?1:.93
  const w=margin*Math.min(1,relative),h=margin*Math.min(1,1/relative)
  return {x:(1-w)/2,y:(1-h)/2,w,h}
}
export function fit(c: HTMLCanvasElement|HTMLImageElement, square: boolean, color: string, small=false,motion=false) {
  const w=motion?(square?540:306):small?(square?820:648):square?2160:1080,h=square?w:w*16/9
  const area=frameArea(c.width,c.height,square)
  const out=canvas(w,h),ctx=out.getContext('2d')!
  ctx.fillStyle=color
  ctx.fillRect(0,0,w,h)
  if(area.x>0||area.y>0){
    // Sample the print for a soft backdrop, even on browsers without canvas blur.
    const wash=canvas(9,square?9:16)
    cover(wash.getContext('2d')!,c,0,0,wash.width,wash.height)
    ctx.globalAlpha=.32
    ctx.drawImage(wash,0,0,w,h)
    ctx.globalAlpha=1
    ctx.shadowColor='#1f102b59';ctx.shadowBlur=w*.038;ctx.shadowOffsetY=w*.011
  }
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(c,w*area.x,h*area.y,w*area.w,h*area.h)
  return out
}
