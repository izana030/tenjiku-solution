import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { SceneMode } from './types';
import { Villa } from './Villa';
import { emptyVillaRefs, type VillaRefs } from './villaRefs';

interface HouseSceneProps {
  mode: SceneMode;
  /** False while the stage is off-screen: rendering stops entirely. */
  active: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}

export interface Levels {
  interior: number;
  bedroom: number;
  soffit: number;
  wash: number;
  garden: number;
  pool: number;
  led: number;
  security: number;
  door: number;
}

/** Light levels per scene mode (0–1, multiplied by each light's base intensity). */
const LEVELS: Record<SceneMode, Levels> = {
  home: { interior: 1, bedroom: 0.85, soffit: 1, wash: 1, garden: 1, pool: 1, led: 0.45, security: 0, door: 1 },
  night: { interior: 0.04, bedroom: 0.3, soffit: 0.2, wash: 0, garden: 0.3, pool: 0.45, led: 0.9, security: 1, door: 0.6 },
  off: { interior: 0, bedroom: 0, soffit: 0, wash: 0, garden: 0, pool: 0, led: 0, security: 0, door: 0.05 },
};

const TARGET = new THREE.Vector3(-1.6, 2.4, 1.6);
const isCoarse = () => window.matchMedia('(pointer: coarse)').matches;

function LightAnimator({ mode, refs, instant }: { mode: SceneMode; refs: VillaRefs; instant: boolean }) {
  const current = useRef<Levels>({ ...LEVELS[mode] });
  const primed = useRef(false);
  const invalidate = useThree((s) => s.invalidate);

  const apply = (l: Levels) => {
    refs.interiorMats.forEach((m) => (m.emissiveIntensity = 1.15 * l.interior));
    refs.interiorLights.forEach((p) => (p.intensity = 16 * l.interior));
    refs.bedroomMats.forEach((m) => (m.emissiveIntensity = 0.9 * l.bedroom));
    refs.bedroomLights.forEach((p) => (p.intensity = 12 * l.bedroom));
    refs.soffitMats.forEach((m) => (m.emissiveIntensity = 3 * l.soffit));
    refs.soffitLights.forEach((s) => (s.intensity = 26 * l.soffit));
    refs.washLights.forEach((s) => (s.intensity = 22 * l.wash));
    refs.gardenMats.forEach((m) => (m.emissiveIntensity = 2.4 * Math.max(l.garden, l.security * 0.3)));
    refs.gardenLights.forEach((s) => (s.intensity = 24 * l.garden));
    refs.poolMats.forEach((m, i) => (m.emissiveIntensity = (i === 0 ? 1.1 : 0.35) * l.pool + 0.04));
    refs.poolLights.forEach((p) => (p.intensity = 14 * l.pool));
    refs.ledMats.forEach((m) => (m.emissiveIntensity = 2.6 * l.led));
    refs.securityMats.forEach((m) => (m.emissiveIntensity = 2.8 * l.security));
    refs.securityLights.forEach((p) => (p.intensity = 7 * l.security));
    refs.doorMats.forEach((m) => (m.emissiveIntensity = 3 * l.door));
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
    if (instant && primed.current) return;
    const target = LEVELS[mode];
    const k = instant ? 1 : 1 - Math.exp(-dt * 3.2); // exponential ease-out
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

/** Camera distance adapts to the stage's aspect so the whole villa stays framed. */
function useFraming() {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const dist = aspect >= 1.55 ? 43 : aspect >= 1.15 ? 42 : 50;
  const dir = useMemo(() => new THREE.Vector3(0.62, 0.34, 0.71).normalize(), []);
  return useMemo(() => {
    const to = TARGET.clone().addScaledVector(dir, dist);
    const from = TARGET.clone().addScaledVector(dir, dist * 1.4).add(new THREE.Vector3(6, 4, 0));
    return { to, from };
  }, [dir, dist]);
}

/** Slow dolly-in on first load, then hands control to OrbitControls. */
function CameraIntro({ skip }: { skip: boolean }) {
  const { camera } = useThree();
  const { from, to } = useFraming();
  const t = useRef(skip ? 1 : 0);
  useEffect(() => {
    camera.position.copy(t.current >= 1 ? to : from);
    camera.lookAt(TARGET);
  }, [camera, from, to]);
  useFrame((_, dt) => {
    if (t.current >= 1) return;
    t.current = Math.min(1, t.current + dt / 2.8);
    const e = 1 - Math.pow(1 - t.current, 4);
    camera.position.lerpVectors(from, to, e);
    camera.lookAt(TARGET);
  });
  return null;
}

/** Shifts the projection so the villa sits right of the hero copy on wide screens. */
function ViewOffset() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (size.width >= 992) cam.setViewOffset(size.width, size.height, -size.width * 0.11, size.height * 0.04, size.width, size.height);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

/** The geometry never moves: render the shadow map only on the first frames. */
function ShadowOnce() {
  const frames = useRef(0);
  useFrame((state) => {
    if (frames.current < 3) {
      state.gl.shadowMap.autoUpdate = false;
      state.gl.shadowMap.needsUpdate = true;
      frames.current++;
    }
  });
  return null;
}

/** Night sky dome: deep navy zenith to a violet-tinted horizon. */
function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new THREE.Color('#050815') },
          mid: { value: new THREE.Color('#121a3a') },
          horizon: { value: new THREE.Color('#1b1b40') },
        },
        vertexShader:
          'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader:
          'uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; varying vec3 vP; void main(){ float h = clamp(vP.y, 0.0, 1.0); vec3 c = mix(horizon, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.18, 0.7, h)); gl_FragColor = vec4(c, 1.0); }',
      }),
    [],
  );
  return (
    <mesh material={material} renderOrder={-1}>
      <sphereGeometry args={[95, 32, 16]} />
    </mesh>
  );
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
      rotateSpeed={0.55}
      minPolarAngle={coarse ? 1.18 : 0.85}
      maxPolarAngle={coarse ? 1.18 : 1.38}
      autoRotate={autoRotate && !paused}
      autoRotateSpeed={0.3}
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
  const refs = useMemo(() => emptyVillaRefs(), []);
  const frameloop = !active ? 'never' : reducedMotion ? 'demand' : 'always';
  const shadowSize = coarse ? 1024 : 2048;

  return (
    <Canvas
      frameloop={frameloop}
      shadows="soft"
      dpr={coarse ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: !coarse, powerPreference: 'high-performance', alpha: false }}
      camera={{ position: [24, 14, 29], fov: 30, near: 0.5, far: 220 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.2;
        onReady?.();
      }}
    >
      <color attach="background" args={['#070a16']} />
      <fog attach="fog" args={['#1b1b40', 40, 92]} />
      <Sky />
      <Stars radius={80} depth={20} count={coarse ? 500 : 1100} factor={2.6} saturation={0} fade speed={reducedMotion ? 0 : 0.3} />

      {/* soft reflections for glass, water and metal, rendered once without downloads */}
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={1.2} color="#3b4a8a" position={[0, 6, -12]} scale={[30, 8, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffcf9a" position={[12, 3, 8]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="circle" intensity={2} color="#c9d4ff" position={[-10, 14, 6]} scale={3} />
      </Environment>

      {/* moonlight keeps the architecture readable even with every lamp off */}
      <hemisphereLight args={['#414b7a', '#1c2230', 0.7]} />
      <ambientLight intensity={0.12} color="#8090c8" />
      <directionalLight
        position={[-16, 24, 14]}
        intensity={1.25}
        color="#d6dcff"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={1}
        shadow-camera-far={70}
      />
      <directionalLight position={[18, 6, -12]} intensity={0.35} color="#7a6cff" />

      <Villa refs={refs} lowDetail={coarse} animateWater={!reducedMotion} />

      <ShadowOnce />
      <LightAnimator mode={mode} refs={refs} instant={reducedMotion} />
      <CameraIntro skip={reducedMotion} />
      <ViewOffset />
      <Controls autoRotate={!reducedMotion} />
    </Canvas>
  );
}
