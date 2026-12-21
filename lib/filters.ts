export const knobs = ['Brightness', 'Exposure', 'Contrast', 'Saturation', 'Temperature', 'Tint', 'Highlights', 'Shadows', 'Sharpness', 'Blur', 'Film grain', 'Vignette', 'Fade', 'Bloom', 'Halation', 'Chromatic aberration', 'Light leaks', 'Dust and scratches', 'Pixelation', 'VHS distortion'] as const;
export type Knob = typeof knobs[number];
export type Values = Partial<Record<Knob, number>>;
export type Recipe = {
  name: string;
  intensity: number;
  values: Values;
};
export const original: Recipe = {
  name: 'Original',
  intensity: 100,
  values: {}
};
export const groups = {
  'Digital': {
    'Original': {},
    'Digicam': {
      Contrast: 20,
      Saturation: 17,
      Sharpness: 45,
      'Film grain': 15,
      Temperature: -8
    },
    'CCD Camera': {
      Sharpness: 58,
      Saturation: 32,
      Highlights: 23,
      Shadows: -18,
      Tint: 8,
      'Film grain': 22
    },
    'Y2K Flash': {
      Brightness: 8,
      Highlights: 46,
      Contrast: 28,
      Bloom: 22,
      Tint: 17,
      Vignette: 45
    },
    'Cyber-shot': {
      Temperature: -26,
      Saturation: 26,
      Sharpness: 60,
      Contrast: 18,
      'Chromatic aberration': 8
    },
    'Digital 2004': {
      Exposure: 9,
      Contrast: 14,
      Saturation: -18,
      Temperature: 12,
      'Film grain': 29,
      Sharpness: 55,
      Pixelation: 6
    },
    'Cold Flash': {
      Temperature: -42,
      Contrast: 26,
      Highlights: 48,
      Exposure: 8,
      Vignette: 35
    },
    'Direct Flash': {
      Exposure: 21,
      Shadows: -33,
      Contrast: 31,
      Saturation: -11,
      Sharpness: 30,
      Vignette: 50
    }
  },
  'Film': {
    'Kodak Gold': {
      Temperature: 37,
      Contrast: 17,
      Tint: -9,
      Saturation: 22,
      Fade: 19,
      'Film grain': 25
    },
    'Portra': {
      Temperature: 18,
      Shadows: 16,
      Saturation: -12,
      Highlights: -16,
      Tint: 12,
      Fade: 15,
      'Film grain': 16
    },
    'Fujifilm': {
      Temperature: -12,
      Tint: -32,
      Contrast: 12,
      Saturation: 10,
      Shadows: 8,
      Fade: 15,
      'Film grain': 24
    },
    'Disposable': {
      Exposure: 10,
      Contrast: 22,
      Temperature: 21,
      Fade: 25,
      'Film grain': 47,
      'Light leaks': 48,
      Vignette: 50
    },
    'Polaroid': {
      Shadows: 13,
      Saturation: -19,
      Temperature: 19,
      Tint: -18,
      Fade: 30,
      Vignette: 32,
      Bloom: 32
    },
    '90s Film': {
      Temperature: 28,
      Tint: -17,
      Saturation: -24,
      Contrast: 18,
      'Film grain': 39,
      Fade: 27,
      'Dust and scratches': 24
    },
    '35mm Film': {
      Contrast: 21,
      'Film grain': 35,
      Fade: 13,
      Halation: 45,
      Temperature: 12,
      Shadows: -9
    },
    'Expired Film': {
      Tint: 40,
      Saturation: -15,
      Fade: 37,
      'Dust and scratches': 45,
      'Film grain': 34,
      'Light leaks': 80
    }
  },
  'Aesthetic': {
    'Soft Pink': {
      Tint: 43,
      Exposure: 7,
      Temperature: 15,
      Fade: 22,
      Saturation: -14,
      Bloom: 17
    },
    'Cherry': {
      Temperature: 32,
      Tint: 38,
      Contrast: 23,
      Saturation: 34,
      Shadows: -12,
      Halation: 30
    },
    'Dreamy': {
      Bloom: 75,
      Blur: 24,
      Tint: 11,
      Fade: 13,
      Highlights: -14
    },
    'Lavender': {
      Tint: 47,
      Temperature: -47,
      Saturation: -16,
      Shadows: 15,
      Fade: 19
    },
    'Golden Hour': {
      Temperature: 61,
      Saturation: 16,
      Shadows: -8,
      Contrast: 16,
      'Light leaks': 23,
      Halation: 34
    },
    'Warm Glow': {
      Temperature: 35,
      Bloom: 48,
      Shadows: 7,
      Contrast: 6
    },
    'Faded': {
      Saturation: -29,
      Fade: 51,
      Temperature: 8,
      'Film grain': 16
    },
    'Matte': {
      Contrast: 12,
      Highlights: -29,
      Fade: 34,
      Shadows: 10,
      Saturation: -14
    },
    'Milky': {
      Brightness: 15,
      Saturation: -30,
      Contrast: -16,
      Temperature: 6,
      Bloom: 38
    },
    'Soft Focus': {
      Blur: 44,
      Bloom: 25,
      Contrast: -5,
      Exposure: 6
    },
    'Peach': {
      Temperature: 39,
      Tint: 18,
      Shadows: 18,
      Brightness: 6,
      Fade: 16
    },
    'Pastel': {
      Saturation: -31,
      Fade: 25,
      Exposure: 13,
      Tint: 16,
      Temperature: -9
    }
  },
  'Mono': {
    'Classic B&W': {
      Saturation: -100,
      Contrast: 17,
      'Film grain': 17
    },
    'Noir': {
      Saturation: -100,
      Contrast: 49,
      Shadows: -33,
      Vignette: 55,
      'Film grain': 32
    },
    'High Contrast B&W': {
      Saturation: -100,
      Contrast: 83,
      Brightness: 6,
      Sharpness: 27
    },
    'Soft Monochrome': {
      Saturation: -100,
      Fade: 28,
      Bloom: 16,
      Highlights: -12
    }
  },
  'Experimental': {
    'VHS': {
      'VHS distortion': 39,
      'Chromatic aberration': 42,
      Fade: 18,
      'Film grain': 31,
      Temperature: -9
    },
    'CRT': {
      'VHS distortion': 20,
      Vignette: 79,
      Tint: -26,
      Contrast: 25,
      Pixelation: 12
    },
    'Cyber Blue': {
      Temperature: -91,
      Tint: 5,
      Contrast: 28,
      Saturation: 42,
      Shadows: -14
    },
    'Infrared': {
      Saturation: 40,
      Contrast: 26,
      Tint: 38
    },
    'Chromatic Aberration': {
      'Chromatic aberration': 85,
      Contrast: 15
    },
    'Glitch': {
      'VHS distortion': 94,
      'Chromatic aberration': 67,
      Saturation: 35,
      Contrast: 21
    },
    'Lomo': {
      Vignette: 90,
      Contrast: 42,
      Saturation: 45,
      Tint: -18,
      Temperature: 14
    },
    'Pixelated': {
      Pixelation: 65,
      Saturation: 28,
      Contrast: 14
    },
    'Halation': {
      Halation: 94,
      Contrast: 17,
      Bloom: 18,
      'Film grain': 19
    },
    'Retro Night': {
      Exposure: -27,
      Temperature: -21,
      Contrast: 21,
      Tint: 25,
      'Film grain': 49,
      'Light leaks': 28,
      Halation: 45
    }
  }
};
const library: Record<string, Values> = Object.assign({}, ...Object.values(groups));
export const names = Object.keys(library);
export function parameters(r: Recipe) {
  return [...knobs.map(k => ((library[r.name]?.[k] ?? 0) * r.intensity / 100 + (r.values[k] ?? 0)) / 100), r.name === 'Infrared' ? r.intensity / 100 : 0];
}
export function canvas(w = 1, h = 1) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
export function cover(ctx: CanvasRenderingContext2D, src: HTMLVideoElement | HTMLCanvasElement | HTMLImageElement | ImageBitmap, x: number, y: number, w: number, h: number, zoom = 1, panX = 0, panY = 0) {
  const sw = 'videoWidth' in src ? src.videoWidth : src.width,
    sh = 'videoHeight' in src ? src.videoHeight : src.height;
  if (!sw || !sh) return;
  const z = Math.max(w / sw, h / sh) * zoom;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(src, x + (w - sw * z) * (1 + panX) / 2, y + (h - sh * z) * (1 + panY) / 2, sw * z, sh * z);
  ctx.restore();
}
const fragment = `precision highp float;
uniform sampler2D img;
uniform vec2 size;
uniform float p[21];
varying vec2 uv;
float hash(vec2 a){return fract(sin(dot(a,vec2(12.9898,78.233)))*43758.5453);}
vec3 tex(vec2 a){return texture2D(img,a).rgb;}
void main(){
  vec2 a=uv;
  float row=floor(a.y*75.);
  a.x+=p[19]*p[19]*.08*(hash(vec2(row,7.))-.5);
  vec2 n=size/max(1.,floor(p[18]*size.x*.025));
  if(p[18]>0.)a=(floor(a*n)+.5)/n;
  vec3 c=tex(a);
  if(p[15]>0.){
    vec2 dx=vec2(.021*p[15],0.);
    c.r=tex(a+dx).r;c.b=tex(a-dx).b;
  }
  if(p[8]+p[9]+p[13]+p[14]>0.){
    vec2 s=vec2(1./size.x)+vec2(p[9]*.008+(p[13]+p[14])*.004);
    vec2 b=vec2(s.x,-s.y);
    vec3 avg=(tex(a+s)+tex(a-s)+tex(a+b)+tex(a-b)+tex(a+vec2(s.x,0.))+tex(a-vec2(s.x,0.))+tex(a+vec2(0.,s.y))+tex(a-vec2(0.,s.y)))*.125;
    c+= (c-avg)*(p[8]*1.8-p[9]*.87);
    c+=max(avg-.49,vec3(0.))*p[13]+avg*.1*p[13];
    c+=vec3(1.,.19,.04)*max(dot(avg,vec3(.333))-.45,0.)*p[14];
  }
  c=mix(c,vec3(c.g,c.b*.75,1.-c.r),p[20]);
  c=c*exp2(1.55*p[1])+p[0]*.55;
  float l=dot(c,vec3(.299,.587,.114));
  c+=(p[6]*l*l+p[7]*(1.-l)*(1.-l))*.55;
  c=(c-.5)*(1.+p[2]*1.38)+.5;
  c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,max(0.,1.+p[3]));
  c+=vec3(.24*p[4]+.12*p[5],-.17*p[5],-.26*p[4]+.11*p[5]);
  c=mix(c,vec3(.66,.63,.64),p[12]*.7);
  c*=1.-smoothstep(.2,.74,distance(uv,vec2(.5)))*p[11]*.9;
  c+=vec3(1.,.33,.09)*p[16]*pow(1.-uv.x,4.)*(.4+.6*uv.y);
  float rnd=hash(floor(uv*size));
  c+=(rnd-.5)*.42*p[10];
  c+=p[17]*(step(.998,rnd)+.38*step(.996,hash(vec2(floor(uv.x*650.),4.))));
  c*=1.-p[19]*.26*mod(floor(uv.y*size.y),2.);
  gl_FragColor=vec4(c,1.);
}`;
function init() {
  const surface = canvas(),
    g = surface.getContext('webgl', {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true
    });
  if (!g) return null;
  const prog = g.createProgram()!;
  for (const [type, src] of [[g.VERTEX_SHADER, 'attribute vec2 xy;varying vec2 uv;void main(){uv=vec2(xy.x,-xy.y)*.5+.5;gl_Position=vec4(xy,0.,1.);}'], [g.FRAGMENT_SHADER, fragment]] as const) {
    const sh = g.createShader(type)!;
    g.shaderSource(sh, src);
    g.compileShader(sh);
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) {
      console.warn(g.getShaderInfoLog(sh));
      return null;
    }
    g.attachShader(prog, sh);
    g.deleteShader(sh);
  }
  g.linkProgram(prog);
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) return null;
  g.useProgram(prog);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
  const a = g.getAttribLocation(prog, 'xy');
  g.enableVertexAttribArray(a);
  g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture());
  for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
  const size = g.getUniformLocation(prog, 'size'),
    params = g.getUniformLocation(prog, 'p[0]');
  return (src: HTMLCanvasElement, p: number[]) => {
    if (g.isContextLost()) return cpu(src, p);
    const {
      width: w,
      height: h
    } = src;
    if (surface.width !== w || surface.height !== h) {
      surface.width = w;
      surface.height = h;
      g.viewport(0, 0, w, h);
    }
    g.uniform2f(size, w, h);
    g.uniform1fv(params, p);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    return surface;
  };
}
// CPU path for browsers without WebGL. Fixed noise coordinates keep stills stable.
function cpu(src: HTMLCanvasElement, p: number[]) {
  const w = src.width,
    h = src.height,
    out = canvas(w, h),
    ctx = out.getContext('2d')!;
  const raw = src.getContext('2d')!.getImageData(0, 0, w, h).data,
    frame = ctx.createImageData(w, h),
    d = frame.data;
  const pixel = Math.max(1, Math.floor(w * .025 * p[18])),
    shift = Math.round(p[15] * w * .021),
    s = Math.ceil(1 + w * (.008 * p[9] + .004 * (p[13] + p[14])));
  let seed = 712;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    seed = seed * 16807 % 2147483647;
    const u = x / w,
      v = y / h,
      i = (w * y + x) * 4,
      j = (Math.floor(y / pixel) * pixel * w + Math.min(w - 1, Math.max(0, x - x % pixel + Math.round(Math.sin(Math.floor(v * 75) * 51) * p[19] ** 2 * w * .04)))) * 4;
    let r = raw[Math.min(raw.length - 4, j + shift * 4)] / 255,
      g = raw[j + 1] / 255,
      b = raw[Math.max(0, j - shift * 4) + 2] / 255;
    const avg = (k: number) => (raw[Math.max(0, j - 4 * s) + k] + raw[Math.min(raw.length - 4, j + 4 * s) + k] + raw[Math.max(0, j - 4 * s * w) + k] + raw[Math.min(raw.length - 4, j + 4 * s * w) + k]) / 1020;
    const fix = (c: number, k: number) => {
      const a = avg(k);
      return c + (c - a) * (p[8] * 1.8 - p[9] * .87) + Math.max(0, a - .49) * (p[13] + p[14] * (k === 0 ? 1 : .1)) + a * .1 * p[13];
    };
    if (p[8] + p[9] + p[13] + p[14]) {
      r = fix(r, 0);
      g = fix(g, 1);
      b = fix(b, 2);
    }
    if (p[20]) [r, g, b] = [r + (g - r) * p[20], g + (.75 * b - g) * p[20], b + (1 - r - b) * p[20]];
    const l = .299 * r + .587 * g + .114 * b,
      lum = l * 2 ** (1.55 * p[1]) + p[0] * .55,
      level = (lum + (p[6] * lum ** 2 + p[7] * (1 - lum) ** 2) * .55 - .5) * (1 + p[2] * 1.38) + .5;
    const sat = Math.max(0, 1 + p[3]) * (1 + p[2] * 1.38) * 2 ** (1.55 * p[1]);
    const dark = (1 - p[11] * Math.max(0, Math.hypot(u - .5, v - .5) - .2) * 1.65) * (1 - p[19] * .26 * (y % 2));
    const leak = p[16] * (1 - u) ** 4 * (.4 + .6 * v),
      noise = (seed / 2147483647 - .5) * .42 * p[10] + p[17] * (seed > 2143188680 ? 1 : x % 273 === 0 ? .38 : 0);
    const tone = (c: number, t: number, f: number) => (((level + (c - l) * sat + t) * (1 - .7 * p[12]) + .45 * p[12]) * dark + leak * f + noise) * 255;
    d[i] = tone(r, .24 * p[4] + .12 * p[5], 1);
    d[i + 1] = tone(g, -.17 * p[5], .33);
    d[i + 2] = tone(b, -.26 * p[4] + .11 * p[5], .09);
    d[i + 3] = 255;
  }
  ctx.putImageData(frame, 0, 0);
  return out;
}
let shader: ReturnType<typeof init> | undefined;
// Callers draw the shared surface synchronously before requesting another pass.
export function filter(src: HTMLCanvasElement, r: Recipe, p = parameters(r)) {
  if (p.every(x => !x)) return src;
  if (shader === undefined) shader = init();
  return (shader ?? cpu)(src, p);
}
export function thumb(src: HTMLImageElement | HTMLCanvasElement, out: HTMLCanvasElement, name: string) {
  const raw = canvas(out.width, out.height);
  cover(raw.getContext('2d')!, src, 0, 0, out.width, out.height);
  out.getContext('2d')!.drawImage(filter(raw, {
    ...original,
    name
  }), 0, 0);
}
