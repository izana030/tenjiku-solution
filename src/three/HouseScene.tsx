import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Grid, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { SceneMode } from './types';
import { House, type HouseRefs } from './House';

interface HouseSceneProps {
  mode: SceneMode;
  /** False while the stage is off-screen: rendering stops entirely. */
  active: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}

/** Light levels per scene mode (0–1 scale, multiplied by each light's base). */
const LEVELS: Record<SceneMode, Levels> = {
  home: { windows: 1, bedroom: 0.9, interior: 1, led: 0.55, security: 0, door: 1, pool: 0.85, garden: 1 },
  night: { windows: 0.06, bedroom: 0.38, interior: 0.08, led: 1, security: 1, door: 0.55, pool: 0.45, garden: 0.25 },
  off: { windows: 0, bedroom: 0, interior: 0, led: 0, security: 0, door: 0.06, pool: 0, garden: 0 },
};

export interface Levels {
  windows: number;
  bedroom: number;
  interior: number;
  led: number;
  security: number;
  door: number;
  pool: number;
  garden: number;
}

const TARGET = new THREE.Vector3(0, 2.6, 0.4);
const isCoarse = () => window.matchMedia('(pointer: coarse)').matches;

/** Eases the current light levels toward the mode's levels and applies them. */
function LightAnimator({ mode, refs, instant }: { mode: SceneMode; refs: HouseRefs; instant: boolean }) {
  const current = useRef<Levels>({ ...LEVELS[mode] });
  const primed = useRef(false);
  const invalidate = useThree((s) => s.invalidate);

  const apply = (l: Levels) => {
    refs.windowMats.forEach((m) => (m.emissiveIntensity = 1.05 * l.windows));
    refs.bedroomMats.forEach((m) => (m.emissiveIntensity = 1.0 * l.bedroom));
    refs.interiorLights.forEach((p) => (p.intensity = 14 * l.interior));
    refs.bedroomLights.forEach((p) => (p.intensity = 10 * l.bedroom));
    refs.ledMats.forEach((m) => (m.emissiveIntensity = 3 * Math.max(l.led, l.security * 0.9)));
    refs.ledLights.forEach((p) => (p.intensity = 9 * Math.max(l.led * 0.5, l.security)));
    refs.securityMats.forEach((m) => (m.emissiveIntensity = 3 * l.security));
    refs.doorMats.forEach((m) => (m.emissiveIntensity = 3 * l.door));
    refs.doorLights.forEach((p) => (p.intensity = 6 * l.door));
    refs.poolMats.forEach((m) => (m.emissiveIntensity = 1.3 * l.pool + 0.05));
    refs.poolLights.forEach((p) => (p.intensity = 10 * l.pool));
    refs.gardenMats.forEach((m) => (m.emissiveIntensity = 2.4 * l.garden));
  };

  // Reduced motion: switch instantly and request a single frame.
  useEffect(() => {
    if (!instant) return;
    current.current = { ...LEVELS[mode] };
    apply(current.current);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, instant]);

  useFrame((_, dt) => {
    if (instant) return;
    const target = LEVELS[mode];
    const k = 1 - Math.exp(-dt * 3.2); // exponential ease-out
    const c = current.current;
    let moving = false;
    for (const key of Object.keys(target) as (keyof Levels)[]) {
      const d = target[key] - c[key];
      if (Math.abs(d) > 0.001) {
        c[key] += d * k;
        moving = true;
      } else c[key] = target[key];
    }
    if (moving || !primed.current) {
      apply(c);
      primed.current = true;
    }
  });
  return null;
}

/** Slow dolly-in on first load, then hands control to OrbitControls. */
function CameraIntro({ skip }: { skip: boolean }) {
  const { camera } = useThree();
  const t = useRef(skip ? 1 : 0);
  const from = useMemo(() => new THREE.Vector3(30, 15, 35), []);
  const to = useMemo(() => new THREE.Vector3(19.5, 10, 23.5), []);
  useEffect(() => {
    camera.position.copy(skip ? to : from);
    camera.lookAt(TARGET);
  }, [camera, from, to, skip]);
  useFrame((_, dt) => {
    if (t.current >= 1) return;
    t.current = Math.min(1, t.current + dt / 2.6);
    const e = 1 - Math.pow(1 - t.current, 4);
    camera.position.lerpVectors(from, to, e);
    camera.lookAt(TARGET);
  });
  return null;
}

/** Shifts the projection so the house sits right of the hero copy on wide screens. */
function ViewOffset() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (size.width >= 992) cam.setViewOffset(size.width, size.height, -size.width * 0.14, size.height * 0.03, size.width, size.height);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function Controls({ autoRotate }: { autoRotate: boolean }) {
  const gl = useThree((s) => s.gl);
  const coarse = useMemo(() => isCoarse(), []);
  const [paused, setPaused] = useState(false);
  const resume = useRef<number | undefined>(undefined);

  useEffect(() => {
    // On touch screens, vertical swipes keep scrolling the page; horizontal drags rotate.
    if (coarse) gl.domElement.style.setProperty('touch-action', 'pan-y');
    return () => window.clearTimeout(resume.current);
  }, [coarse, gl]);

  return (
    <OrbitControls
      target={TARGET}
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.6}
      minPolarAngle={coarse ? 1.12 : 0.75}
      maxPolarAngle={coarse ? 1.12 : 1.36}
      autoRotate={autoRotate && !paused}
      autoRotateSpeed={0.35}
      onStart={() => {
        window.clearTimeout(resume.current);
        setPaused(true);
      }}
      onEnd={() => {
        resume.current = window.setTimeout(() => setPaused(false), 5000);
      }}
    />
  );
}

export default function HouseScene({ mode, active, reducedMotion, onReady }: HouseSceneProps) {
  const coarse = useMemo(() => isCoarse(), []);
  const refs = useMemo<HouseRefs>(
    () => ({
      windowMats: [],
      bedroomMats: [],
      interiorLights: [],
      bedroomLights: [],
      ledMats: [],
      ledLights: [],
      securityMats: [],
      doorMats: [],
      doorLights: [],
      poolMats: [],
      poolLights: [],
      gardenMats: [],
    }),
    [],
  );

  const frameloop = !active ? 'never' : reducedMotion ? 'demand' : 'always';

  return (
    <Canvas
      frameloop={frameloop}
      dpr={coarse ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: !coarse, powerPreference: 'high-performance', alpha: false }}
      camera={{ position: [19.5, 10, 23.5], fov: 32, near: 0.5, far: 160 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        onReady?.();
      }}
    >
      <color attach="background" args={['#070a13']} />
      <fog attach="fog" args={['#070a13', 30, 70]} />

      {/* moonlit night */}
      <hemisphereLight args={['#2b2f6b', '#05060c', 0.7]} />
      <directionalLight position={[-14, 18, 10]} intensity={0.55} color="#93a7ff" />
      <ambientLight intensity={0.08} />

      <Stars radius={70} depth={30} count={coarse ? 700 : 1600} factor={3.2} saturation={0} fade speed={reducedMotion ? 0 : 0.4} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[60, 48]} />
        <meshStandardMaterial color="#070b14" roughness={1} />
      </mesh>
      <Grid
        position={[0, 0.002, 0]}
        args={[80, 80]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#121a2c"
        sectionSize={5}
        sectionThickness={0.9}
        sectionColor="#2b1f63"
        fadeDistance={48}
        fadeStrength={1.6}
        infiniteGrid
      />

      <House refs={refs} lowDetail={coarse} />

      <LightAnimator mode={mode} refs={refs} instant={reducedMotion} />
      <CameraIntro skip={reducedMotion} />
      <ViewOffset />
      <Controls autoRotate={!reducedMotion} />
    </Canvas>
  );
}
