import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group } from "three";

function fibonacciSphere(count: number, radius: number) {
  const out = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    out.set([Math.cos(golden * i) * r * radius, y * radius, Math.sin(golden * i) * r * radius], i * 3);
  }
  return out;
}

function Dots({ spin }: { spin: boolean }) {
  const group = useRef<Group>(null);
  const positions = useMemo(() => fibonacciSphere(1600, 1.9), []);
  useFrame((state, delta) => {
    if (!group.current || !spin) return;
    group.current.rotation.y += delta * 0.18;
    group.current.rotation.x += (state.pointer.y * 0.25 + 0.3 - group.current.rotation.x) * 0.05;
  });
  return (
    <group ref={group} rotation={[0.3, 0, 0]}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#00756b" size={0.05} sizeAttenuation />
      </points>
      <mesh>
        <sphereGeometry args={[1.83, 48, 48]} />
        <meshBasicMaterial color="#f7f4ef" transparent opacity={0.82} />
      </mesh>
    </group>
  );
}

/** Three.js / React Three Fiber: a slowly turning dotted globe, echoing the logo. */
export default function Globe({ spin }: { spin: boolean }) {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 48 }} dpr={[1, 2]} aria-hidden>
      <Dots spin={spin} />
    </Canvas>
  );
}
