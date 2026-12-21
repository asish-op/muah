'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Volume2, VolumeX, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { sound } from '@/lib/model';
export default function Header() {
  const path = usePathname();
  const [on, set] = useState(false),
    [open, show] = useState(false);
  useEffect(() => {
    show(false);
    try {
      set(localStorage.getItem('muah-sound') === 'yes');
    } catch {}
  }, [path]);
  useEffect(() => {
    const reset = () => set(false);
    window.addEventListener('muah-reset', reset);
    const move = (e: PointerEvent) => {
      if (!matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return;
      const target = (e.target as Element).closest('.magnet') as HTMLElement | null;
      if (target) {
        const r = target.getBoundingClientRect();
        target.style.translate = (e.clientX - r.x - r.width / 2) * .07 + 'px ' + (e.clientY - r.y - r.height / 2) * .12 + 'px';
        target.onpointerleave = () => target.style.translate = '';
      }
      if (Math.random() < .84 || path !== '/') return;
      const dot = document.createElement('i');
      dot.className = 'trail';
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
      document.body.append(dot);
      setTimeout(() => dot.remove(), 600);
    };
    window.addEventListener('pointermove', move);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('muah-reset', reset);
    };
  }, [path]);
  return <header className="top"><div className="topIn">
      <Link className="brand" href="/" aria-label="muah! home"><img src="/muah.webp" alt="muah!" /></Link>
      <nav className={open ? 'open' : ''}>{[['Home', '/'], ['The Booth', '/booth'], ['Gallery', '/gallery'], ['About', '/about']].map(([text, href]) => <Link key={href} onClick={() => show(false)} href={href} aria-current={path === href ? 'page' : undefined}>{text}</Link>)}</nav>
      <div className="flex gap-2 items-center justify-end">
        <button className="sound" aria-label={on ? 'Mute sound' : 'Enable sound'} aria-pressed={on} onClick={() => {
          try {
            localStorage.setItem('muah-sound', on ? 'no' : 'yes');
            set(!on);
            if (!on) sound('tick');
          } catch {}
        }}>{on ? <Volume2 size={17} /> : <VolumeX size={17} />} Sound {on ? 'on' : 'off'}</button>
        <button className="menu" aria-expanded={open} aria-label="Navigation menu" onClick={() => show(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
    </div></header>;
}
