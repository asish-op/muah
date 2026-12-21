'use client';

import { useEffect, useRef } from 'react';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { sound } from '@/lib/model';
export default function Digicam({
  intro = false
}: {
  intro?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dom = ref.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        alpha: true,
        antialias: true
      });
    } catch {
      return;
    }
    dom.appendChild(renderer.domElement);
    const scene = new T.Scene(),
      view = new T.PerspectiveCamera(34, 1.5, .1, 60),
      body = new T.Group(),
      barrel = new T.Group();
    view.position.z = 6.9;
    scene.add(body);
    const gen = new T.PMREMGenerator(renderer),
      room = new RoomEnvironment(),
      env = gen.fromScene(room, .04);
    scene.environment = env.texture;
    scene.environmentIntensity = 1.43;
    gen.dispose();
    room.dispose();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(540, 360, false);
    const silver = new T.MeshStandardMaterial({
        color: 0xe5e5ec,
        metalness: .88,
        roughness: .26
      }),
      chrome = silver.clone(),
      ink = silver.clone(),
      blue = silver.clone();
    chrome.roughness = .085;
    ink.color.setHex(0x191820);
    ink.roughness = .35;
    blue.color.setHex(0x243260);
    blue.roughness = .05;
    function part(geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, parent = body) {
      const obj = new T.Mesh(geo, m);
      obj.position.set(x, y, z);
      parent.add(obj);
      return obj;
    }
    const box = (w: number, h: number, d: number, m: T.Material, x: number, y: number, z: number, r = .04) => part(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
    box(4.1, 2.45, .78, silver, 0, 0, 0, .19);
    box(4.115, 2.46, .08, chrome, 0, 0, .06);
    box(.38, 2.24, .18, chrome, -1.8, 0, .36, .09);
    box(1.12, .44, .06, chrome, -.97, .8, .4);
    box(1, .33, .05, new T.MeshBasicMaterial({
      color: 0xfff9ea
    }), -.97, .8, .445);
    for (let i = 0; i < 17; i++) box(.014, .33, .01, silver, -1.44 + i * .059, .8, .473);
    box(.47, .26, .07, ink, -.04, .91, .4);
    box(.35, .19, .045, blue, -.04, .91, .43);
    box(.24, .12, .06, new T.MeshBasicMaterial({
      color: 0xff2554
    }), 1.63, .88, .4);
    part(new T.CylinderGeometry(.32, .32, .16, 48), chrome, -1.26, 1.25, .04);
    for (let i = 0; i < 8; i++) box(.016, .127, .028, ink, -1.36 + .049 * i, -.87, .397);
    const sticker = new T.TextureLoader().load('/muah.webp');
    sticker.colorSpace = T.SRGBColorSpace;
    part(new T.PlaneGeometry(1.22, .47), new T.MeshBasicMaterial({
      map: sticker,
      transparent: true,
      color: 0x55515c
    }), -.99, -.11, .41);
    body.add(barrel);
    barrel.position.set(.67, -.11, .43);
    for (const [r, z, d, m] of [[1.035, 0, .13, ink], [1, .06, .18, chrome], [.925, .13, .17, silver], [.85, .22, .11, ink], [.81, .29, .1, chrome], [.77, .36, .11, ink], [.65, .42, .055, chrome], [.635, .46, .05, ink], [.49, .5, .07, blue], [.34, .53, .025, ink], [.27, .55, .03, blue]] as const) {
      part(new T.CylinderGeometry(r, r, d, 96), m, 0, 0, z, barrel).rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 56; i++) part(new T.BoxGeometry(.014, .045, .02), silver, .731 * Math.sin(i * .1122), .731 * Math.cos(i * .1122), .418, barrel).rotation.z = -i * .1122;
    const leaves = [-1, 1].map(s => part(new T.CircleGeometry(.5, 48, Math.PI * (s < 0 ? .5 : 1.5), Math.PI), ink, 0, 0, .58, barrel));
    const tl = gsap.timeline();
    const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (intro) {
      tl.fromTo(body.rotation, {
        y: -1.43,
        x: .35,
        z: -.15
      }, {
        y: .13,
        x: .04,
        z: 0,
        duration: 1.3,
        ease: 'power2.out'
      }).fromTo(barrel.scale, {
        z: .16
      }, {
        z: 1.24,
        duration: .64,
        onStart: () => sound('lens')
      }, .53).to(body.position, {
        z: 4.65,
        duration: .57,
        ease: 'power3.in'
      }, 1.63);
    }
    leaves.forEach((v, i) => tl.to(v.scale, {
      x: 0,
      duration: reduced ? 0 : .35
    }, intro ? 1 : 0));
    let mx = -.22,
      my = .15,
      raf = 0,
      active = true;
    function move(e: PointerEvent) {
      const r = dom.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - .5) * 1.4;
      my = ((e.clientY - r.top) / r.height - .5) * .9;
    }
    function draw() {
      if (!intro && !reduced) {
        body.rotation.y += (mx - body.rotation.y) * .09;
        body.rotation.x += (my - body.rotation.x) * .09;
        body.rotation.z = -.12;
      }
      renderer.render(scene, view);
      if (active) raf = requestAnimationFrame(draw);
    }
    const io = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (active) draw();
    });
    io.observe(dom);
    dom.addEventListener('pointermove', move);
    return () => {
      io.disconnect();
      active = false;
      cancelAnimationFrame(raf);
      tl.kill();
      dom.removeEventListener('pointermove', move);
      scene.traverse(o => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      env.dispose();
      sticker.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [intro]);
  return <div ref={ref} className="cam3d"><img src="/camera.svg" alt="Silver digital camera" /></div>;
}
