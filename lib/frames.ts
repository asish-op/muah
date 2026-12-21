import {templateBoxes} from './templates'
import type { Layout, Frame } from './model';
import { canvas, cover } from './filters';
export const styles: Record<string, string[]> = {
  'Classic white': ['#fffdfb'],
  'Classic black': ['#18171b'],
  'Cherry red': ['#b42150'],
  'Baby pink': ['#f8d4e4'],
  'Chrome silver': ['#a7a5b1', '#fafafa', '#888797', '#f9f9fc', '#a1a0a6'],
  'Holographic': ['#f8d2ff', '#a3e4fc', '#fffada', '#ffaed5', '#d3acff'],
  'Leopard': ['#dea16a'],
  'Zebra': ['#fff'],
  'Gingham': ['#fff0f5'],
  'Checkerboard': ['#fdf5e8'],
  'Lipstick kisses': ['#ffdfed'],
  'Love hearts': ['#ffb1d4'],
  'Metallic stars': ['#29283f'],
  'Vintage newspaper': ['#e2daca'],
  'Retro computer': ['#a7b4e1'],
  'Film negatives': ['#282323'],
  'Torn paper': ['#e5dac3'],
  'Scrapbook': ['#c4aa8c'],
  'Old magazine': ['#ef4542'],
  'Polaroid': ['#f8f5eb'],
  'Valentine': ['#ac114a', '#ffb9dd'],
  'Midnight': ['#121126', '#4b427c'],
  'Minimal': ['#eae7e0'],
  'Denim': ['#385881'],
  'Lace': ['#c4acb5'],
  'Cyber Y2K': ['#a3fe43', '#24afb3', '#bd66ee'],
  'Butterfly': ['#efdbff'],
  'Birthday': ['#fff3b1'],
  'Christmas': ['#0d573d'],
  'Bubblegum': ['#fa4f9f', '#ffd7ec'],
  'Custom': ['#f8d4e4'],
  'Gradient': ['#f8d4e4', '#ffc2db']
};
export function boxes(l: Layout, f: Frame, w: number) {
  const styled=l.template&&templateBoxes(l,f,w)
  if(styled)return styled
  const {
      index: i,
      count,
      cols,
      ratio
    } = l,
    pad = w * f.pad / 100,
    gap = w * f.gap / 100,
    rows = Math.ceil(count / (i === 9 ? 1 : cols));
  const pw = (w - 2 * pad - (cols - 1) * gap) / cols,
    foot = w * (i === 8 || f.name === 'Polaroid' ? .21 : f.watermark ? .104 : 0);
  let ph = pw / (i === 8 ? 1 : ratio);
  if(i===11){
    // The outer sheet is portrait. Preserve the camera aspect inside it.
    const h=Math.round(w*16/9)
    const ph=Math.min(pw/ratio,(h-2*pad-foot-gap*(rows-1))/rows)
    const cw=ph*ratio
    const y=(h-foot-rows*ph-gap*(rows-1))/2
    return {h,foot,cells:Array.from({length:count},(_,idx)=>({
      idx,x:(w-cw)/2,y:y+idx*(ph+gap),w:cw,h:ph
    }))}
  }
  if (i === 5) ph = (w - pad * 2 - foot - gap * (rows - 1)) / rows;
  const h = Math.round(pad * 2 + foot + ph * rows + gap * (rows - 1));
  let cells = Array.from({
    length: i === 9 ? count * 2 : count
  }, (_, k) => ({
    x: pad + k % cols * (pw + gap),
    y: pad + Math.floor(k / cols) * (ph + gap),
    w: pw,
    h: ph,
    idx: i === 9 ? Math.floor(k / 2) : k
  }));
  if (i === 10) {
    const main = (w - 2 * pad - gap) * .62,
      side = w - 2 * pad - gap - main,
      ht = h - pad * 2 - foot;
    cells = [{
      x: pad,
      y: pad,
      w: main,
      h: ht,
      idx: 0
    }, ...[0, 1, 2].map(k => ({
      x: pad + main + gap,
      y: pad + k * (ht + gap) / 3,
      w: side,
      h: (ht - 2 * gap) / 3,
      idx: k + 1
    }))];
  }
  return {
    cells,
    h,
    foot
  };
}
export function pattern(name: string, size: number, assets: Map<string, HTMLImageElement>) {
  const c = canvas(size, size),
    x = c.getContext('2d')!;
  x.scale(c.width / 100, c.height / 100);
  x.fillStyle = '#20171d';
  x.strokeStyle = '#20171d';
  const line = (a: number, b: number, d: number, e: number) => {
    x.beginPath();
    x.moveTo(a, b);
    x.lineTo(d, e);
    x.stroke();
  };
  if (name === 'Checkerboard') {
    x.fillRect(0, 0, 50, 50);
    x.fillRect(50, 50, 50, 50);
  }
  if (name === 'Gingham') {
    x.fillStyle = '#df175455';
    x.fillRect(0, 0, 50, 100);
    x.fillRect(0, 0, 100, 50);
  }
  if (name === 'Denim' || name === 'Scrapbook') {
    x.strokeStyle = '#ffffff70';
    x.lineWidth = 1.5;
    for (let i = -100; i < 100; i += 7) line(i, 0, i + 100, 100);
    x.setLineDash([5, 4]);
    x.strokeStyle = '#ffebb1';
    line(35, 0, 35, 100);
  }
  if (name === 'Leopard') {
    for (let k = 0; k < 6; k++) {
      x.lineWidth = 7;
      x.beginPath();
      x.ellipse(k % 2 * 48 + 21 + k % 3 * 4, 17 + 32 * Math.floor(k / 2), 14, 9, k, 0, 5.4);
      x.fillStyle = '#98512d';
      x.fill();
      x.stroke();
    }
  }
  if (name === 'Zebra') {
    for (let k = 0; k < 5; k++) {
      x.beginPath();
      x.moveTo(k * 26 - 24, 0);
      x.bezierCurveTo(k * 26 + 1, 40, k * 26 - 45, 70, k * 26, 100);
      x.bezierCurveTo(k * 26 - 3, 60, k * 26 + 34, 45, k * 26 - 24, 0);
      x.fill();
    }
  }
  if (name === 'Vintage newspaper' || name === 'Old magazine') {
    x.font = 'bold 17px Georgia';
    x.fillStyle = name === 'Old magazine' ? 'white' : '#56504b';
    x.fillText(name === 'Old magazine' ? 'MUAH!' : 'Daily News', 2, 18);
    for (let k = 0; k < 13; k++) x.fillRect(2, 24 + k * 6, k % 4 === 0 ? 63 : 93, 3);
  }
  if (name === 'Torn paper') {
    x.fillStyle = '#fff9ea';
    x.beginPath();
    x.moveTo(0, 25);
    for (let k = 0; k <= 10; k++) x.lineTo(k * 10, 31 + k * 37 % 15);
    x.lineTo(100, 67);
    x.lineTo(0, 78);
    x.fill();
  }
  if (name === 'Retro computer') {
    x.fillStyle = '#dcdce2';
    x.fillRect(5, 6, 89, 84);
    x.fillStyle = '#2231a4';
    x.fillRect(8, 8, 84, 19);
    x.fillStyle = 'white';
    x.fillText('m u a h     X', 12, 21);
    x.strokeRect(5, 6, 89, 84);
  }
  const stamp: Record<string, string> = {
    'Love hearts': '♥',
    Lace: '❀',
    Butterfly: 'ʚϊɞ',
    Christmas: '❄',
    Birthday: '✴',
    Valentine: '♡'
  };
  if (stamp[name]) {
    x.font = name === 'Butterfly' ? 'bold 44px Georgia' : '74px Georgia';
    x.fillStyle = name === 'Love hearts' ? '#bc2554' : '#fff';
    x.textAlign = 'center';
    x.fillText(stamp[name], 50, 75);
  }
  if (name === 'Lipstick kisses' || name === 'Metallic stars') x.drawImage(assets.get(name === 'Metallic stars' ? '/star.webp' : '/kiss.webp')!, 5, 5, 90, 85);
  return c;
}
export function paintFrame(ctx: CanvasRenderingContext2D, f: Frame, assets: Map<string, HTMLImageElement>) {
  const {
    width: w,
    height: h
  } = ctx.canvas;
  const colors = f.name === 'Gradient' ? [f.color, f.color2] : f.name === 'Custom' ? [f.color] : styles[f.name];
  const g = ctx.createLinearGradient(0, 0, w, h);
  colors.forEach((s, i) => g.addColorStop(i / Math.max(1, colors.length - 1), s));
  ctx.fillStyle = colors.length === 1 ? colors[0] : g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = ctx.createPattern(pattern(f.name, w * (f.name === 'Checkerboard' ? .085 : .123), assets), 'repeat')!;
  ctx.fillRect(0, 0, w, h);
  if (f.name === 'Film negatives') {
    ctx.fillStyle = '#faf3df';
    for (let i = 0; i < h; i += w * .065) for (const a of [.01, .964]) ctx.fillRect(w * a, i, w * .026, w * .042);
  }
  if (f.bg) cover(ctx, assets.get(f.bg)!, 0, 0, w, h);
}
