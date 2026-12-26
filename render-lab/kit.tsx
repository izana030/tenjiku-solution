/*
 * Render lab kit: shared studio lighting, materials and helpers used to render the
 * site's product, feature and floor-plan images. Development only; never shipped.
 */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

declare global {
  interface Window {
    __renderReady?: boolean;
  }
}

/** Flags the page as ready after a few rendered frames (textures, env, shadows settled). */
export function Ready({ frames = 12 }: { frames?: number }) {
  const n = useRef(0);
  useEffect(() => {
    window.__renderReady = false;
  }, []);
  useFrame(() => {
    n.current++;
    if (n.current === frames) window.__renderReady = true;
  });
  return null;
}

/** Text drawn on a canvas, for device displays. */
export function labelTexture(
  lines: { text: string; size: number; color: string; weight?: number; y: number }[],
  w = 512,
  h = 512,
  bg = 'rgba(0,0,0,0)',
) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const l of lines) {
    ctx.fillStyle = l.color;
    ctx.font = `${l.weight ?? 500} ${l.size}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillText(l.text, w / 2, l.y);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Brushed-metal roughness streaks. */
export function brushedTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#888';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = 110 + Math.random() * 60;
    ctx.strokeStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.beginPath();
    const y = Math.random() * 256;
    ctx.moveTo(0, y);
    ctx.lineTo(256, y + Math.random() * 2 - 1);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function useProductMats() {
  return useMemo(() => {
    const brushed = brushedTexture();
    const phys = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p);
    return {
      whitePoly: phys({ color: '#eceef1', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
      whiteMatte: phys({ color: '#e6e7ea', roughness: 0.7 }),
      graphite: phys({ color: '#24272d', roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
      blackGlass: phys({ color: '#07090d', roughness: 0.08, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04 }),
      aluminium: phys({ color: '#d4d7dd', metalness: 1, roughness: 0.28, roughnessMap: brushed, envMapIntensity: 1.6 }),
      darkAlu: phys({ color: '#4a4e57', metalness: 1, roughness: 0.38, roughnessMap: brushed }),
      chrome: phys({ color: '#e8eaee', metalness: 1, roughness: 0.08 }),
      brass: phys({ color: '#c9a46a', metalness: 1, roughness: 0.3 }),
      rubber: phys({ color: '#15171a', roughness: 0.9 }),
      lens: phys({ color: '#f4f6f8', roughness: 0.25, transmission: 0.35, thickness: 0.4, clearcoat: 1 }),
      diffuser: phys({ color: '#fff4e2', emissive: '#ffd9a0', emissiveIntensity: 1.6, roughness: 0.6 }),
      cyanLed: phys({ color: '#9ff3ff', emissive: '#22d3ee', emissiveIntensity: 3 }),
      violetLed: phys({ color: '#d8c8ff', emissive: '#8b5cf6', emissiveIntensity: 3 }),
      greenLed: phys({ color: '#b9ffd2', emissive: '#4ade80', emissiveIntensity: 3 }),
      amberLed: phys({ color: '#ffe2a3', emissive: '#fbbf24', emissiveIntensity: 3 }),
      fabricMesh: phys({ color: '#5b6070', roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#9aa3b8') }),
      copper: phys({ color: '#b87333', metalness: 1, roughness: 0.35 }),
    };
  }, []);
}
export type ProductMats = ReturnType<typeof useProductMats>;

/** Cyclorama: floor curving up into the back wall, so no horizon line shows. */
function Sweep({ y }: { y: number }) {
  const geo = useMemo(() => {
    const profile: [number, number][] = [];
    for (let z = 12; z >= -2; z -= 0.5) profile.push([z, 0]);
    const r = 3;
    for (let i = 1; i <= 16; i++) {
      const a = (i / 16) * (Math.PI / 2);
      profile.push([-2 - Math.sin(a) * r, r - Math.cos(a) * r]);
    }
    for (let h = r + 1; h <= 20; h += 1) profile.push([-2 - r, h]);
    const xs = 2;
    const width = 40;
    const pos: number[] = [];
    const idx: number[] = [];
    profile.forEach(([z, py], i) => {
      for (let k = 0; k < xs; k++) pos.push(-width / 2 + k * width, py, z);
      if (i > 0) {
        const a = (i - 1) * xs;
        const b = i * xs;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={[0, y, 0]} receiveShadow>
      <meshStandardMaterial color="#1a2140" roughness={0.92} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** Seamless studio: dark navy sweep, soft key/rim lighting, contact shadow under the product. */
export function Studio({ children, shadowScale = 6, floorY = 0 }: { children: ReactNode; shadowScale?: number; floorY?: number }) {
  return (
    <>
      <color attach="background" args={['#0c1226']} />
      <Sweep y={floorY} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[-4, 5, 3]} scale={[4, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color="#b9c6ff" position={[5, 3, -2]} scale={[3, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#7c3aed" position={[0, 1, -6]} scale={[10, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={2} color="#ffffff" position={[0, 8, 0]} scale={4} target={[0, 0, 0]} />
      </Environment>
      <ambientLight intensity={0.3} />
      <directionalLight position={[-2.5, 7, 3.5]} intensity={2.4} color="#fff6ea" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.04} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={1} shadow-camera-far={20} />
      <directionalLight position={[4, 2.5, -3]} intensity={1.4} color="#9fb0ff" />
      <directionalLight position={[2, 1, 5]} intensity={0.7} color="#ffffff" />
      <pointLight position={[0.6, 1.4, -3.2]} intensity={6} color="#6d4bff" distance={8} />
      <ContactShadows position={[0, floorY + 0.004, 0]} opacity={0.6} scale={shadowScale} blur={3} far={1.2} frames={Infinity} resolution={512} color="#02030a" />
      {children}
    </>
  );
}
