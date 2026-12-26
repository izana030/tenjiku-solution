/* Render lab entry: /render-lab/?shot=product:<id> | scene:<name> | plan:<variant> */
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import * as THREE from 'three';
import { Ready, Studio, useProductMats } from './kit';
import { PRODUCTS } from './products';
import { SCENES } from './scenes';
import { PlanScene } from './plan';

type V3 = [number, number, number];

function LookAt({ target }: { target: V3 }) {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [camera, target]);
  return null;
}

function Product({ id }: { id: string }) {
  const shot = PRODUCTS[id];
  const m = useProductMats();
  return (
    <>
      <LookAt target={shot.target} />
      <Studio shadowScale={shot.shadowScale ?? 6} floorY={shot.floorY ?? 0}>
        <shot.Model m={m} />
      </Studio>
    </>
  );
}

const shot = new URLSearchParams(location.search).get('shot') ?? 'product:smart-plug';
const [kind, name] = shot.split(':');
const glOpts = { antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping };

function App() {
  if (kind === 'product') {
    const p = PRODUCTS[name];
    return (
      <Canvas shadows="soft" dpr={2} gl={glOpts} camera={{ position: p.camera, fov: p.fov ?? 30 }}>
        <Product id={name} />
        <Ready />
      </Canvas>
    );
  }
  if (kind === 'scene') {
    const S = SCENES[name];
    return (
      <Canvas shadows="soft" dpr={2} gl={glOpts} camera={{ position: S.camera, fov: S.fov ?? 35 }}>
        <LookAt target={S.target} />
        <S.Scene variant={S.variant} />
        <Ready frames={16} />
      </Canvas>
    );
  }
  return (
    <Canvas shadows="soft" dpr={2} gl={glOpts} orthographic camera={{ position: [0, 40, 0], zoom: 1, near: 0.1, far: 100 }}>
      <PlanScene variant={name as 'base' | 'lit'} />
      <Ready frames={16} />
    </Canvas>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
