"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function ImmersiveWorld() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
    camera.position.set(0, 0, 7);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const lowPower = (navigator.hardwareConcurrency ?? 8) <= 4 || deviceMemory <= 4;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1 : 1.25));
    renderer.setClearColor(0, 0);
    const world = new THREE.Group();
    scene.add(world);
    scene.add(new THREE.AmbientLight(0xffffff, .5));
    const mint = new THREE.PointLight(0xff6347, 26, 11, 2); mint.position.set(3, 2, 4); scene.add(mint);
    const violet = new THREE.PointLight(0xffa08f, 12, 12, 2); violet.position.set(-4, -2, 3); scene.add(violet);

    const shellMaterial = new THREE.MeshPhysicalMaterial({ color: 0x1b2a42, metalness: .72, roughness: .16, transmission: .12, transparent: true, opacity: .68, clearcoat: .7 });
    const accentMaterial = new THREE.MeshStandardMaterial({ color: 0xff6347, metalness: .88, roughness: .2, emissive: 0x552018, emissiveIntensity: .5 });
    const wireMaterial = new THREE.MeshBasicMaterial({ color: 0xff8c78, wireframe: true, transparent: true, opacity: .2 });
    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, lowPower ? 2 : 3), shellMaterial); sphere.position.set(1.7, .45, 0); world.add(sphere);
    const wireSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 2), wireMaterial); wireSphere.position.copy(sphere.position); world.add(wireSphere);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, .012, 8, lowPower ? 96 : 128), wireMaterial); ring.rotation.x = 1.08; ring.position.set(1.65, .4, -.1); world.add(ring);
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(.62, .18, lowPower ? 80 : 96, 18), accentMaterial); knot.position.set(-2.25, -1.2, .2); world.add(knot);
    const shard = new THREE.Mesh(new THREE.BoxGeometry(.7, 2.5, .7), shellMaterial); shard.position.set(-3.3, 1.9, -.8); shard.rotation.set(.3, .4, -.5); world.add(shard);
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array((lowPower ? 140 : 190) * 3);
    for (let i = 0; i < positions.length; i += 3) { positions[i] = (Math.random() - .5) * 13; positions[i + 1] = (Math.random() - .5) * 10; positions[i + 2] = (Math.random() - .5) * 7; }
    particles.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const dustMaterial = new THREE.PointsMaterial({ color: 0xffc0b5, size: .018, transparent: true, opacity: .36 });
    const dust = new THREE.Points(particles, dustMaterial); scene.add(dust);
    const pointer = new THREE.Vector2(); const target = new THREE.Vector2(); let scroll = 0;
    let frame = 0;
    let running = false;
    const setOpacity = () => { canvas.style.opacity = String(scroll < .12 ? .84 : scroll < .34 ? .84 - ((scroll - .12) / .22) * .7 : .14); };
    const onPointer = (event: PointerEvent) => { pointer.x = event.clientX / window.innerWidth * 2 - 1; pointer.y = -(event.clientY / window.innerHeight * 2 - 1); };
    const stop = () => { if (running) { cancelAnimationFrame(frame); running = false; } };
    const onScroll = () => { scroll = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight); setOpacity(); if (scroll > .45) stop(); else if (!document.hidden) start(); };
    const resize = () => { renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight); camera.updateProjectionMatrix(); };
    const animate = () => {
      frame = requestAnimationFrame(animate);
      target.lerp(pointer, .025);
      if (!reduced) { camera.position.x += (target.x * .45 + (scroll - .5) * .8 - camera.position.x) * .02; camera.position.y += (target.y * .3 - camera.position.y) * .02; world.rotation.y += .0015 + scroll * .001; world.rotation.z += (scroll - .5) * .0008; sphere.rotation.y += .002; wireSphere.rotation.y -= .001; ring.rotation.z += .0012; knot.rotation.x += .002; knot.rotation.y += .0025; shard.rotation.y -= .001; dust.rotation.y += .00025; }
      world.position.y += ((scroll * -1.1) - world.position.y) * .025;
      world.scale.setScalar(1 + scroll * .22);
      renderer.render(scene, camera);
    };
    const start = () => { if (!running && !document.hidden && scroll <= .45) { running = true; animate(); } };
    const onVisibility = () => { if (document.hidden) stop(); else start(); };
    resize(); onScroll();
    window.addEventListener("pointermove", onPointer, { passive: true }); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", resize, { passive: true }); document.addEventListener("visibilitychange", onVisibility);
    return () => { stop(); window.removeEventListener("pointermove", onPointer); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", resize); document.removeEventListener("visibilitychange", onVisibility); renderer.dispose(); particles.dispose(); dustMaterial.dispose(); shellMaterial.dispose(); accentMaterial.dispose(); wireMaterial.dispose(); world.traverse((object) => { if (object instanceof THREE.Mesh) object.geometry.dispose(); }); };
  }, []);
  return <canvas ref={canvasRef} className="immersive-world" aria-hidden="true" />;
}
