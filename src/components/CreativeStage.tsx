"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function CreativeStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.25, 6.2);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    const root = new THREE.Group();
    scene.add(root);

    const keyLight = new THREE.PointLight(0xff6347, 26, 10, 2);
    keyLight.position.set(2.8, 2.3, 3.3);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0xffa08f, 12, 9, 2);
    fillLight.position.set(-3, -1, 2);
    scene.add(fillLight);
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));

    const glass = new THREE.MeshPhysicalMaterial({ color: 0x1b2a42, metalness: 0.65, roughness: 0.18, transmission: 0.2, transparent: true, opacity: 0.7, clearcoat: 1 });
    const wire = new THREE.MeshBasicMaterial({ color: 0xff8c78, wireframe: true, transparent: true, opacity: 0.2 });
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 3), glass);
    orb.position.set(1.3, 0.25, 0);
    orb.rotation.set(0.3, 0.5, 0.2);
    orb.castShadow = true;
    root.add(orb);
    const orbWire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 2), wire);
    orbWire.position.copy(orb.position);
    root.add(orbWire);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.012, 12, 128), new THREE.MeshBasicMaterial({ color: 0xff8c78, transparent: true, opacity: 0.24 }));
    ring.rotation.x = 1.1;
    ring.position.set(1.25, 0.18, -0.1);
    root.add(ring);

    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.54, 0.16, 128, 20), new THREE.MeshStandardMaterial({ color: 0xff6347, metalness: 0.82, roughness: 0.22, emissive: 0x552018, emissiveIntensity: 0.45 }));
    knot.position.set(-1.7, -1.15, 0.15);
    knot.rotation.set(0.5, 0.2, 0.4);
    root.add(knot);

    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(160 * 3);
    for (let i = 0; i < particlePositions.length; i += 3) { particlePositions[i] = (Math.random() - 0.5) * 8; particlePositions[i + 1] = (Math.random() - 0.5) * 6; particlePositions[i + 2] = (Math.random() - 0.5) * 5; }
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xffc0b5, size: 0.018, transparent: true, opacity: 0.4 }));
    scene.add(particles);

    const pointer = new THREE.Vector2();
    const target = new THREE.Vector2();
    const onPointer = (event: PointerEvent) => { pointer.x = event.clientX / window.innerWidth * 2 - 1; pointer.y = -(event.clientY / window.innerHeight * 2 - 1); };
    const onScroll = () => { root.position.y = Math.min(window.scrollY / window.innerHeight, 1.2) * -0.45; root.rotation.z = Math.min(window.scrollY / window.innerHeight, 1) * -0.18; };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const resize = () => { const width = canvas.clientWidth; const height = canvas.clientHeight; renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); };
    resize();
    window.addEventListener("resize", resize);
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!reduced) { target.lerp(pointer, 0.035); camera.position.x += (target.x * 0.35 - camera.position.x) * 0.035; camera.position.y += (target.y * 0.22 + 0.25 - camera.position.y) * 0.035; orb.rotation.y += 0.0024; orb.rotation.x += 0.001; orbWire.rotation.y -= 0.0015; ring.rotation.z += 0.0012; knot.rotation.x += 0.002; knot.rotation.y += 0.0025; particles.rotation.y += 0.0003; }
      renderer.render(scene, camera);
    };
    animate();
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", onPointer); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", resize); renderer.dispose(); particleGeometry.dispose(); glass.dispose(); wire.dispose(); };
  }, []);

  return <canvas ref={canvasRef} className="creative-stage" aria-hidden="true" />;
}
