import { useEffect, useState } from 'react';
import { loadImage } from '@/lib/model';
import { thumb } from '@/lib/filters';
export function Range({
  title,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1
}: {
  title: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return <label className="range">
    <span>
      {title}
      <b>{Number(value.toFixed(2))}</b>
    </span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} />
  </label>;
}
export function useUrl(blob?: Blob) {
  const [item, set] = useState<{
    blob: Blob;
    url: string;
  }>();
  useEffect(() => {
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    set({
      blob,
      url: u
    });
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return item && item.blob === blob ? item.url : '';
}
export function Thumbs({
  names,
  current,
  choose,
  live
}: {
  names: string[];
  current: string;
  choose: (name: string) => void;
  live?: React.RefObject<HTMLCanvasElement | null>;
}) {
  const [host, ref] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!host) return;
    const list = [...host.querySelectorAll('canvas')];
    let cancelled = false,
      t = 0;
    loadImage('/p3.webp').then(demo => {
      let i = 0;
      const next = () => {
        if (cancelled || !list.length) return;
        const src = live?.current;
        const el = list[i % list.length];
        thumb(src && src.width > 4 && src.dataset.live ? src : demo, el, el.dataset.name!);
        i++;
        if (live || i < list.length) t = window.setTimeout(next, i < list.length ? 12 : Math.max(90, 1800 / list.length));
      };
      next();
    });
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [host, names.join(), live]);
  return <div ref={ref} className="thumbs">{names.map(n => <button key={n} aria-pressed={current === n} onClick={() => choose(n)}>
      <canvas width="112" height="96" data-name={n} />
      <span>{n}</span>
    </button>)}</div>;
}
