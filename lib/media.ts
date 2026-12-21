import {gifData} from './gif-encoder'
import { canvas, cover } from './filters';
export type Mode = 'Photo' | 'GIF' | 'Boomerang' | 'Video' | 'Animated strip';
export function gif(frames: HTMLCanvasElement[],delay=12){
  return gifData(frames.map(c=>c.getContext('2d')!.getImageData(0,0,c.width,c.height)),delay)
}
export function sample(c: HTMLCanvasElement, w = 420, h = Math.round(w * c.height / c.width)) {
  const frame = canvas(w, h);
  cover(frame.getContext('2d')!, c, 0, 0, w, h);
  return frame;
}
export function animateStrip(frames: HTMLCanvasElement[]) {
  const h = Math.round(frames[0].height * 300 / frames[0].width);
  return frames.map((_, i) => {
    const out = canvas(328, h * 3 + 74),
      ctx = out.getContext('2d')!;
    ctx.fillStyle = '#ffd7e7';
    ctx.fillRect(0, 0, out.width, out.height);
    for (let k = 0; k < 3; k++) cover(ctx, frames[(k * 4 + i) % frames.length], 14, 14 + (h + 9) * k, 300, h);
    ctx.fillStyle = '#262129';
    ctx.textAlign = 'center';
    ctx.font = 'italic bold 28px Georgia';
    ctx.fillText('muah!', 164, out.height - 12);
    return out;
  });
}
export function videoRecording(c: HTMLCanvasElement) {
  const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/mp4', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
  if (!mimeType) throw Error('Video recording is unavailable here. Try GIF mode.');
  const stream = c.captureStream(25),
    parts: Blob[] = [];
  let rec: MediaRecorder;
  try {
    rec = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 6000000
    });
  } catch (e) {
    stream.getTracks().forEach(t => t.stop());
    throw e;
  }
  const result = new Promise<Blob>((ok, no) => {
    rec.ondataavailable = e => {
      if (e.data.size) parts.push(e.data);
    };
    rec.onerror = () => no(Error('Could not record this video.'));
    rec.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      if (parts.length) ok(new Blob(parts, {
        type: mimeType.split(';')[0]
      }));else no(Error('The recording was empty.'));
    };
  });
  void result.catch(() => {});
  try {
    rec.start();
  } catch (e) {
    stream.getTracks().forEach(t => t.stop());
    throw e;
  }
  return {
    result,
    stop: () => {
      if (rec.state !== 'inactive') rec.stop();
    }
  };
}
