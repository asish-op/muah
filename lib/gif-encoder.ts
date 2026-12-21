export function gifData(frames: ImageData[], delay = 12) {
  const {
      width: w,
      height: h
    } = frames[0],
    bytes: number[] = [];
  function str(s: string) {
    for (const c of s) bytes.push(c.charCodeAt(0));
  }
  function u16(n: number) {
    bytes.push(n & 255, n >> 8);
  }
  str('GIF89a');
  u16(w);
  u16(h);
  bytes.push(0xf7, 0, 0);
  // 6 x 7 x 6 palette and Floyd–Steinberg error diffusion.
  for (let i = 0; i < 256; i++) bytes.push(Math.floor(i / 42) * 51, Math.round(Math.floor(i % 42 / 6) * 42.5), i % 6 * 51);
  bytes.push(33, 255, 11);
  str('NETSCAPE2.0');
  bytes.push(3, 1, 0, 0, 0);
  for (const c of frames) {
    bytes.push(33, 249, 4, 4);
    u16(delay);
    bytes.push(0, 0, 44);
    u16(0);
    u16(0);
    u16(w);
    u16(h);
    bytes.push(0, 8);
    const comp: number[] = [];
    let buf = 0,
      bits = 0,
      len = 9,
      code = 258,
      prefix = -1;
    const dict = new Map<number, number>();
    function emit(n: number) {
      buf |= n << bits;
      bits += len;
      while (bits >= 8) {
        comp.push(buf & 255);
        buf >>>= 8;
        bits -= 8;
      }
    }
    emit(256);
    const d = c.data,
      err = new Float32Array(3 * (w + 2) * 2);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let idx = 0;
        for (let k = 0; k < 3; k++) {
          const j = (x + 1) * 3 + k,
            v = Math.max(0, Math.min(255, d[4 * (y * w + x) + k] + err[j])),
            step = k === 1 ? 42.5 : 51,
            n = Math.round(v / step),
            diff = (v - n * step) / 16;
          idx = idx * (k === 1 ? 7 : 6) + n;
          err[j + 3] += diff * 7;
          err[j + 3 * w + 3] += diff * 3;
          err[j + 3 * w + 6] += diff * 5;
          err[j + 3 * w + 9] += diff;
        }
        if (prefix < 0) {
          prefix = idx;
          continue;
        }
        const key = prefix << 8 | idx,
          found = dict.get(key);
        if (found !== undefined) {
          prefix = found;
          continue;
        }
        emit(prefix);
        if (code === 1 << len && len < 12) len++;
        if (code === 4096) {
          emit(256);
          dict.clear();
          len = 9;
          code = 258;
        } else dict.set(key, code++);
        prefix = idx;
      }
      err.copyWithin(0, (w + 2) * 3);
      err.fill(0, (w + 2) * 3);
    }
    emit(prefix);
    if (code === 1 << len && len < 12) len++;
    emit(257);
    if (bits) comp.push(buf & 255);
    for (let i = 0; i < comp.length; i += 255) bytes.push(Math.min(255, comp.length - i), ...comp.slice(i, i + 255));
    bytes.push(0);
  }
  bytes.push(59);
  return new Blob([new Uint8Array(bytes)], {
    type: 'image/gif'
  });
}
