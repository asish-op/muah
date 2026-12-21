'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Camera, Sparkles, ArrowUpRight, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { groups, original, filter, canvas } from '@/lib/filters';
import { loadImage, sound } from '@/lib/model';
import { Thumbs } from '@/components/Controls';
const Camera3D = dynamic(() => import('@/components/Digicam'), {
  ssr: false,
  loading: () => <div className="cam3d"><img src="/camera.svg" alt="" /></div>
});
function Intro() {
  const [n, setN] = useState(-1),
    [light, setLight] = useState(true),
    [skipped, skip] = useState(false);
  useEffect(() => {
    if (skipped || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    try {
      if (sessionStorage.getItem('muah-intro')) return;
    } catch {}
    const low = matchMedia('(max-width:700px)').matches || navigator.hardwareConcurrency < 4;
    setLight(low);
    let t = 0,
      first = performance.now(),
      elapsed = 0,
      flashed = false,
      stored = false;
    function step() {
      const now = performance.now();
      elapsed += Math.min(85, now - first);
      first = now;
      const n = Math.floor(elapsed / (low ? 14 : 28));
      if (n > 2 && !stored) try {
        stored = true;
        sessionStorage.setItem('muah-intro', '1');
      } catch {}
      ;
      if (n >= 98 && !flashed) {
        sound('shutter');
        flashed = true;
      }
      setN(n);
      if (n < 114) t = requestAnimationFrame(step);
    }
    step();
    return () => cancelAnimationFrame(t);
  }, [skipped]);
  if (skipped || n < 0 || n > 113) return null;
  return <div className={'intro ' + (n >= 99 ? 'exit' : '')}>
    <button onClick={() => {
      skip(true);
      try {
        sessionStorage.setItem('muah-intro', '1');
      } catch {}
    }} className="skip">Skip intro ↗</button>
    <img className="introLogo" src="/muah.webp" alt="muah!" />
    {light ? <img className="lightcam" src="/camera.svg" alt="" /> : <Camera3D intro />}
    <div className="mono">LOADING FILM ... {Math.min(n, 100).toString().padStart(2, '0')}%</div>
    <div className="filmbar"><i style={{
        width: n + '%'
      }} /></div>
  </div>;
}
function Strip({
  right = false
}: {
  right?: boolean;
}) {
  return <div className={'paper ' + (right ? 'right' : 'left')}><div className="print">
      {[0, 2, 4].map(i => <div key={i}>
        <img src={'/p' + (i + Number(right)) + '.webp'} alt="Friends posing in a photo booth" />
        {right && i === 4 && <time>’04 08 21</time>}
      </div>)}
      <div className="paperfoot">{right ? <>
          <img src="/muah.webp" alt="muah!" />
          <span>♥</span>
        </> : <>
          <b>muah!</b>
          <i>08.21.04</i>
        </>}</div>
    </div></div>;
}
function Filters() {
  const [group, setGroup] = useState<keyof typeof groups>('Digital'),
    [name, choose] = useState('Digicam');
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let ok = true;
    loadImage('/p3.webp').then(im => {
      if (!ok) return;
      const raw = canvas(506, 506);
      raw.getContext('2d')!.drawImage(im, 0, 0);
      c.current?.getContext('2d')!.drawImage(filter(raw, {
        ...original,
        name
      }), 0, 0);
    });
    return () => {
      ok = false;
    };
  }, [name]);
  return <section id="filters" className="showcase">
    <div className="demo">
      <canvas width={506} height={506} ref={c} />
      <span>{name}</span>
    </div>
    <div className="filterBox">
      <span className="mono">02 / THE FILTER LAB</span>
      <h2>Pick your look.</h2>
      <div className="tabs">{(Object.keys(groups) as (keyof typeof groups)[]).map(g => <button key={g} aria-pressed={group === g} onClick={() => {
          setGroup(g);
          choose(Object.keys(groups[g])[0]);
        }}>{g}</button>)}</div>
      <Thumbs names={Object.keys(groups[group])} current={name} choose={choose} />
      <Link className="btn pink" href={'/booth?filter=' + encodeURIComponent(name)}>Try {name} <ArrowRight size={18} /></Link>
    </div>
  </section>;
}
export default function Home() {
  const hero = useRef<HTMLElement>(null);
  const [cam, show] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) show(true);
    });
    io.observe(document.getElementById('how')!);
    return () => io.disconnect();
  }, []);
  return <main className="home">
    <Intro />
    <section className="hero" ref={hero} onPointerMove={e => {
      if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      hero.current?.style.setProperty('--dx', (e.clientX / innerWidth - .5) * 19 + 'px');
      hero.current?.style.setProperty('--dy', (e.clientY / innerHeight - .5) * 14 + 'px');
    }}>
      <Strip />
      <Strip right />
      <img className="decor pin" src="/candy.webp" alt="" />
      <img className="decor star" src="/star.webp" alt="" />
      <img className="decor heart" src="/heart.webp" alt="" />
      <div className="scribble">say cheese!<svg viewBox="0 0 100 65" fill="none"><path d="M14 8Q15 57 78 41M60 30Q65 36 83 40L67 56" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /></svg></div>
      <div className="heroBody">
        <div className="word">
          <img className="logo" fetchPriority="high" src="/muah.webp" alt="muah!" />
          <img className="kiss" src="/kiss.webp" alt="" />
          <i className="glint" />
          <i className="glint second" />
        </div>
        <h1>love at first <em>flash.<svg viewBox="0 0 174 22" preserveAspectRatio="none"><path d="M3 16Q79 -3 170 9Q107 5 34 20" stroke="#e84686" fill="none" strokeWidth="4" strokeLinecap="round" /></svg></em></h1>
        <p>Little moments. Silly faces. Memories you’ll keep forever.</p>
        <div className="heroActions">
          <Link className="btn pink magnet" href="/booth"><Camera />Enter the Booth</Link>
          <a className="btn magnet" href="#filters"><Sparkles />Explore Filters</a>
        </div>
      </div>
      <div className="twinkles" aria-hidden>{['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(k => <i className={k} key={k} />)}</div>
    </section>
    <div className="marquee" aria-label="Good times. Bad pixels. Forever memories."><div>{Array.from({
          length: 12
        }, (_, i) => <span key={i}>GOOD TIMES <b>✦</b> BAD PIXELS <b>✦</b> FOREVER MEMORIES <b>✦</b></span>)}</div></div>
    <motion.section id="how" initial={{
      opacity: 0
    }} whileInView={{
      opacity: 1
    }} viewport={{
      once: true
    }} className="showcase how">
      <div>
        <span className="mono">01 / THE BOOTH</span>
        <h2>Just add faces.</h2>
        <p>Pick a layout and a filter. Strike a pose for the timer or bring photos from your camera roll. Add your own stickers, frames and scribbles, then print or save a copy.</p>
        <Link className="btn pink" href="/booth">Start a session <ArrowUpRight size={18} /></Link>
      </div>
      {cam ? <Camera3D /> : <div />}
    </motion.section>
    <Filters />
    <section className="showcase framesShow">
      <div>
        <span className="mono">03 / THE PRINT SHOP</span>
        <h2>Make it yours.</h2>
        <p>Try a classic three-shot strip, a Polaroid or a square collage. Mix 30+ frames with your own captions and doodles.</p>
        <Link href="/booth" className="btn">Make a strip <ArrowRight size={18} /></Link>
      </div>
      <div className="samples">{['Gingham', 'Noir', 'Pink'].map((n, i) => <div key={n}>
          <img src={'/p' + i + '.webp'} alt={n + ' frame'} />
          <img src={'/p' + (i + 3) + '.webp'} alt="" />
          <b>muah!</b>
        </div>)}</div>
    </section>
    <footer>
      <Link href="/">muah.cam</Link>
      <Link href="/about">About & privacy ↗</Link>
    </footer>
  </main>;
}
