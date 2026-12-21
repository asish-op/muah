import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { base } from '@/lib/model';
import { asset } from '@/lib/render';
import { paintFrame } from '@/lib/frames';
export default function Swatch({
  name,
  current
}: {
  name: string;
  current: boolean;
}) {
  const view = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let alive = true;
    Promise.all(['/star.webp', '/kiss.webp'].map(asset)).then(([star, kiss]) => {
      if (!alive || !view.current) return;
      paintFrame(view.current.getContext('2d')!, {
        ...base,
        name
      }, new Map([['/star.webp', star], ['/kiss.webp', kiss]]));
    });
    return () => {
      alive = false;
    };
  }, [name]);
  return <i>
    <canvas width={180} height={72} ref={view} />
    {current && <Check size={17} />}
  </i>;
}
