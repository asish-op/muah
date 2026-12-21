import { useEffect, useRef, useState } from 'react';
import type { Layer } from '@/lib/model';
type Props = {
  layers: Layer[];
  selected: string;
  select: (id: string) => void;
  update: (id: string, patch: Partial<Layer>) => void;
};
type Transform = {
  left: number;
  top: number;
  angle: number;
  scaleX: number;
  muah: string;
};
type Surface = {
  add: (r: Transform) => void;
  setActiveObject: (r: Transform) => void;
  on: (name: string, cb: (e: {
    target?: Transform;
  }) => void) => void;
  dispose: () => void;
};
type Fabric = {
  Canvas: new (el: HTMLCanvasElement, opts: object) => Surface;
  Rect: new (opts: object) => Transform;
};
let library: Promise<Fabric | undefined> | undefined;
async function load() {
  if (!(await (await fetch('/vendor/status.json')).json()).fabric) return;
  return new Promise<Fabric | undefined>(resolve => {
    const s = document.createElement('script');
    s.src = '/vendor/fabric.js';
    s.onload = () => resolve((window as Window & {
      fabric?: Fabric;
    }).fabric);
    s.onerror = () => resolve(undefined);
    document.head.append(s);
  });
}
export default function Layers({
  layers,
  selected,
  select,
  update
}: Props) {
  const root = useRef<HTMLDivElement>(null),
    drag = useRef<{
      x: number;
      y: number;
      left: number;
      top: number;
    } | undefined>(undefined),
    [lib, set] = useState<Fabric>();
  const events = useRef({
    select,
    update
  });
  events.current = {
    select,
    update
  };
  useEffect(() => {
    (library ??= load()).then(set).catch(() => {});
  }, []);
  useEffect(() => {
    if (!lib || !root.current) return;
    const el = root.current;
    let surface: Surface | undefined;
    function setup() {
      surface?.dispose();
      const c = document.createElement('canvas');
      el.replaceChildren(c);
      const {
        clientWidth: w,
        clientHeight: h
      } = el;
      const stage = surface = new lib!.Canvas(c, {
        width: w,
        height: h,
        selection: false,
        uniformScaling: true,
        preserveObjectStacking: true
      });
      for (const l of layers) {
        if(l.locked||l.hidden)continue
        const size = w * l.size / 100,
          text = l.kind === 'text';
        const obj = new lib!.Rect({
          width: size * (text ? Math.max(1, l.content.length * .59) : 1),
          height: l.kind === 'ink' ? size * h / w : size/(l.ratio||1),
          originX: 'center',
          originY: 'center',
          left: l.x * w,
          top: l.y * h,
          angle: l.angle,
          fill: 'rgba(0,0,0,0.001)',
          cornerColor: '#ff5c9f',
          borderColor: '#e13c82',
          transparentCorners: false,
          cornerSize: 11,
          lockScalingFlip: true
        });
        obj.muah = l.id;
        stage.add(obj);
        if (selected === l.id) stage.setActiveObject(obj);
      }
      stage.on('object:modified', ({
        target: o
      }) => {
        if (!o) return;
        const l = layers.find(l => l.id === o.muah)!;
        events.current.update(l.id, {
          x: o.left / w,
          y: o.top / h,
          angle: o.angle > 180 ? o.angle - 360 : o.angle,
          size: Math.max(2, Math.min(140, l.size * o.scaleX))
        });
      });
      stage.on('mouse:up', ({
        target
      }) => {
        if (target) events.current.select(target.muah);
      });
    }
    const obs = new ResizeObserver(setup);
    obs.observe(el);
    return () => {
      obs.disconnect();
      surface?.dispose();
      el.replaceChildren();
    };
  }, [lib, layers, selected]);
  if (lib) return <div className="layerPlane" ref={root} />;
  return <div className="layerPlane" ref={root}>{layers.filter(l=>!l.hidden&&!l.locked).map(l => <button aria-label={'Move ' + l.kind} key={l.id} className={'hit ' + (selected === l.id ? 'selected' : '')} style={{
      left: l.x * 100 + '%',
      top: l.y * 100 + '%',
      width: l.size * (l.kind === 'text' ? Math.max(1, l.content.length * .59) : 1) + '%',
      aspectRatio: l.kind === 'text' ? Math.max(1, l.content.length * .59) : l.ratio||1,
      transform: 'translate(-50%,-50%) rotate(' + l.angle + 'deg)'
    }} onPointerDown={e => {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = {
        x: e.clientX,
        y: e.clientY,
        left: l.x,
        top: l.y
      };
      select(l.id);
    }} onPointerMove={e => {
      const d = drag.current;
      if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const r = root.current!.getBoundingClientRect();
      update(l.id, {
        x: Math.min(1, Math.max(0, d.left + (e.clientX - d.x) / r.width)),
        y: Math.min(1, Math.max(0, d.top + (e.clientY - d.y) / r.height))
      });
    }} onPointerUp={() => drag.current = undefined} onPointerCancel={() => drag.current = undefined} />)}</div>;
}
