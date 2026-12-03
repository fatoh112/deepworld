import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { Mesh, Program, Renderer, Triangle } from "ogl";

const vertex = /* glsl */ `
  attribute vec2 position;
  attribute vec2 uv;
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float a = sin(vUv.x * 3.2 + uTime + sin(vUv.y * 2.4 - uTime * 0.6));
    float b = sin(vUv.y * 4.0 - uTime * 0.7 + sin(vUv.x * 2.0 + uTime * 0.4));
    float t = smoothstep(0.2, 1.9, a + b);
    vec3 navy = vec3(0.059, 0.165, 0.267);
    vec3 teal = vec3(0.0, 0.36, 0.34);
    gl_FragColor = vec4(mix(navy, teal, t * 0.75), 1.0);
  }
`;

/** OGL: slow-moving navy/teal light behind a dark band. Pauses while off screen. */
export function ShaderBackdrop() {
  const host = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const renderer = new Renderer({ alpha: false, antialias: false, dpr: 1 });
    const gl = renderer.gl;
    Object.assign(gl.canvas.style, { width: "100%", height: "100%", display: "block" });
    el.appendChild(gl.canvas);
    const program = new Program(gl, { vertex, fragment, uniforms: { uTime: { value: 0 } } });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    const draw = () => renderer.render({ scene: mesh });
    const size = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      draw();
    });
    size.observe(el);

    let raf = 0;
    const loop = (ms: number) => {
      program.uniforms.uTime.value = ms * 0.00035;
      draw();
      raf = requestAnimationFrame(loop);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting && !reduce) raf = requestAnimationFrame(loop);
    });
    visibility.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      visibility.disconnect();
      gl.canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [reduce]);

  return <div ref={host} aria-hidden className="absolute inset-0 -z-10" />;
}
