"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
export function Orbital() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup: (() => void) | undefined,
      disposed = false;
    async function init() {
      cleanup?.();
      if (
        motion.matches ||
        innerWidth < 760 ||
        navigator.hardwareConcurrency < 4
      )
        return;
      try {
        const T = await import("three");
        if (disposed || motion.matches) return;
        const canvas = el.querySelector("canvas")!;
        const gl = new T.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
        });
        const scene = new T.Scene(),
          cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
        cam.position.z = 4;
        const back = el.querySelector<HTMLElement>(".backring")!;
        const geometry = new T.TorusGeometry(0.88, 0.039, 24, 180);
        const material = new T.ShaderMaterial({
          uniforms: { phase: { value: 0 }, light: { value: new T.Vector2() } },
          vertexShader: `varying vec3 n;varying vec3 p;void main(){n=normalMatrix*normal;p=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(p,1.);}`,
          fragmentShader: `uniform float phase;uniform vec2 light;varying vec3 n;varying vec3 p;
 void main(){if(p.z < -4.)discard;vec3 r=reflect(vec3(0.,0.,-1.),normalize(n));float a=dot(r,normalize(vec3(.4+light.x,.6+light.y,.3)))+.15*p.x;
 vec3 c=mix(vec3(.08,.038,.085),vec3(.85,.32,.14),smoothstep(-.6,.5,a));c+=vec3(.55,.67,.95)*pow(abs(r.y),4.)+vec3(1.,.9,.62)*pow(max(a,0.),12.);c+=vec3(.95,.84,.68)*smoothstep(.81,1.,sin(a*8.))*.55;float streak=sin(phase+p.x*4.+p.y*3.);c+=vec3(.38,.23,.08)*pow(max(0.,streak),10.);gl_FragColor=vec4(c,1.);}`,
        });
        const torus = new T.Mesh(geometry, material);
        const dust = new T.BufferGeometry();
        const positions = [];
        for (let i = 0; i < 96; i++) {
          const angle = i * 2.39996,
            r = 0.77 + (0.2 * (i % 13)) / 13;
          positions.push(Math.cos(angle) * r, Math.sin(angle) * r, 0);
        }
        dust.setAttribute(
          "position",
          new T.Float32BufferAttribute(positions, 3),
        );
        const glow = new T.PointsMaterial({
          color: 0xff9b72,
          size: 2,
          transparent: true,
          opacity: 0.66,
        });
        const halo = new T.Points(dust, glow);
        scene.add(torus, halo);
        let x = 0,
          y = 0,
          t = 0,
          last = 0,
          visible = false,
          slow = 0,
          ratio = Math.min(devicePixelRatio, 1.5);
        function size() {
          gl.setPixelRatio(ratio);
          gl.setSize(el.clientWidth, el.clientHeight, false);
        }
        function draw(now: number) {
          if (now - last < 15) return;
          if (
            now - last > 26 &&
            now - last < 200 &&
            ++slow === 35 &&
            ratio > 1
          ) {
            ratio = 1;
            size();
          }
          last = now;
          t = now * 0.0005;
          material.uniforms.light.value.lerp({ x, y }, 0.09);
          const focus = material.uniforms.light.value;
          const depth = Math.min(1, Math.max(0, scrollY / innerHeight));
          material.uniforms.phase.value = t * 1.45 + depth * 4;
          halo.rotation.z = t * 0.08 + depth * 0.4;
          halo.position.set(focus.x * 0.05, focus.y * 0.05, 0);
          halo.scale.setScalar(1 - depth * 0.06);
          torus.rotation.set(
            -1.25 +
              0.065 * Math.sin(t) +
              depth * 0.06 +
              material.uniforms.light.value.y * 0.12,
            0,
            0,
            "ZXY",
          );
          torus.rotation.z =
            0.38 +
            0.05 * Math.sin(t) +
            material.uniforms.light.value.x * 0.14 +
            depth * 0.35;
          back.style.transform =
            "rotate(" +
            -torus.rotation.z +
            "rad) scaleY(" +
            Math.cos(torus.rotation.x) / 0.3 +
            ")";
          gl.render(scene, cam);
          el.classList.add("lit");
        }
        const run = () =>
          gl.setAnimationLoop(visible && !document.hidden ? draw : null);
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          run();
        });
        io.observe(el);
        const ro = new ResizeObserver(size);
        ro.observe(el);
        size();
        const move = (e: PointerEvent) => {
          if (visible) {
            x = e.clientX / innerWidth - 0.5;
            y = 0.5 - e.clientY / innerHeight;
            el.style.setProperty("--mx", x * 18 + "px");
            el.style.setProperty("--my", -y * 12 + "px");
          }
        };
        window.addEventListener("pointermove", move, { passive: true });
        document.addEventListener("visibilitychange", run);
        cleanup = () => {
          gl.setAnimationLoop(null);
          io.disconnect();
          ro.disconnect();
          document.removeEventListener("visibilitychange", run);
          window.removeEventListener("pointermove", move);
          dust.dispose();
          glow.dispose();
          geometry.dispose();
          el.style.removeProperty("--mx");
          el.style.removeProperty("--my");
          material.dispose();
          gl.dispose();
          back.style.removeProperty("transform");
          el.classList.remove("lit");
        };
      } catch {
        el.classList.remove("lit");
      }
    }
    init();
    motion.addEventListener("change", init);
    return () => {
      disposed = true;
      cleanup?.();
      motion.removeEventListener("change", init);
    };
  }, []);
  return (
    <div className="orbit" ref={ref} aria-hidden>
      <div className="planet" />
      <div className="path" />
      <div className="path alt" />
      <div className="backring" />
      <div className="portrait">
        <Image
          src="/images/siddiq-hero.webp"
          alt=""
          fill
          unoptimized
          preload
          style={{ objectFit: "contain", objectPosition: "center bottom" }}
        />
      </div>{" "}
      <canvas className="immersive-world" />
      <div className="front" />
      <i className="sat" />
      <i className="sat two" />
    </div>
  );
}
