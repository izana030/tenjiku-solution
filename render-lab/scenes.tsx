/* Interior scenes for the homepage feature visuals (development only). */
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { concrete, deckPlanks, plaster, stoneTiles, woodSlats } from '../src/three/textures';
import { labelTexture, useProductMats } from './kit';
import { Contact, Meter, Motion, Plug } from './products';

type V3 = [number, number, number];

function useRoomMats() {
  return useMemo(() => {
    const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
    const art = labelTexture([], 256, 320, '#000');
    {
      const c = art.image as HTMLCanvasElement;
      const ctx = c.getContext('2d')!;
      const g = ctx.createLinearGradient(0, 0, 256, 320);
      g.addColorStop(0, '#1f2a4a');
      g.addColorStop(0.5, '#6b4fa8');
      g.addColorStop(1, '#e7b07a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 320);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.arc(170, 110, 60, 0, Math.PI * 2);
      ctx.fill();
      art.needsUpdate = true;
    }
    const night = labelTexture([], 512, 512, '#000');
    {
      const c = night.image as HTMLCanvasElement;
      const ctx = c.getContext('2d')!;
      const g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#0a1030');
      g.addColorStop(0.62, '#1d2350');
      g.addColorStop(0.63, '#0c1a14');
      g.addColorStop(1, '#070d0a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = '#0a160f';
        const x = Math.random() * 512;
        const h = 60 + Math.random() * 90;
        ctx.beginPath();
        ctx.ellipse(x, 320 - h / 3, 30 + Math.random() * 30, h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(220,228,255,0.9)';
      ctx.beginPath();
      ctx.arc(380, 90, 16, 0, Math.PI * 2);
      ctx.fill();
      night.needsUpdate = true;
    }
    return {
      plaster: std({ map: plaster([3, 3]), color: '#e9e3da', roughness: 0.9 }),
      plasterCool: std({ map: plaster([3, 3]), color: '#cfd3dc', roughness: 0.9 }),
      floor: std({ map: deckPlanks([2.5, 2.5]), color: '#e8d3b8', roughness: 0.55 }),
      slats: std({ map: woodSlats([6, 1]), roughness: 0.7 }),
      concrete: std({ map: concrete([1.5, 1]), roughness: 0.92 }),
      stone: std({ map: stoneTiles([2, 2]), roughness: 0.85 }),
      fabric: std({ color: '#c9c2b7', roughness: 0.96 }),
      fabricDark: std({ color: '#40444d', roughness: 0.96 }),
      rug: std({ color: '#8a8378', roughness: 1 }),
      walnut: std({ color: '#5b3b27', roughness: 0.55 }),
      oak: std({ color: '#a77b52', roughness: 0.6 }),
      marble: new THREE.MeshPhysicalMaterial({ color: '#f1efea', roughness: 0.18, clearcoat: 0.6 }),
      blackMetal: std({ color: '#17181b', roughness: 0.4, metalness: 0.8 }),
      brass: std({ color: '#c8a26a', roughness: 0.3, metalness: 1 }),
      leaf: std({ color: '#3f6b45', roughness: 0.8 }),
      pot: std({ color: '#d7d0c6', roughness: 0.7 }),
      ceramic: new THREE.MeshPhysicalMaterial({ color: '#2a3140', roughness: 0.3, clearcoat: 1 }),
      art: std({ map: art, roughness: 0.8 }),
      night: new THREE.MeshBasicMaterial({ map: night }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#cfe0ef', roughness: 0.02, transparent: true, opacity: 0.12 }),
      shade: std({ color: '#f3e6d3', emissive: '#ffd6a0', emissiveIntensity: 0, roughness: 0.8, side: THREE.DoubleSide }),
      bulb: std({ color: '#fff2da', emissive: '#ffd59a', emissiveIntensity: 0, toneMapped: false }),
      cove: std({ color: '#fff3dc', emissive: '#ffd9a6', emissiveIntensity: 0, toneMapped: false }),
      darkWood: std({ map: woodSlats([2, 1]), color: '#6d4d35', roughness: 0.6 }),
    };
  }, []);
}
type RoomMats = ReturnType<typeof useRoomMats>;

function Spot({ target, ...props }: { target: V3; position: V3; angle: number; penumbra: number; intensity: number; color: string; castShadow?: boolean; ['shadow-bias']?: number; ['shadow-mapSize']?: [number, number] }) {
  const ref = useRef<THREE.SpotLight>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    ref.current.target.position.set(...target);
    ref.current.target.updateMatrixWorld();
  }, [target]);
  return <spotLight ref={ref} decay={1.6} {...props} />;
}

function B({ s, p, m, r }: { s: V3; p: V3; m: THREE.Material; r?: V3 }) {
  return (
    <mesh position={p} rotation={r} material={m} castShadow receiveShadow>
      <boxGeometry args={s} />
    </mesh>
  );
}

function Plant({ p, s = 1, rm }: { p: V3; s?: number; rm: RoomMats }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const h = 0.5 + (i % 4) * 0.12;
        return { pos: [Math.cos(a) * 0.16, h, Math.sin(a) * 0.16] as V3, rot: [Math.sin(a) * 0.7, a, Math.cos(a) * 0.7] as V3 };
      }),
    [],
  );
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.2, 0]} material={rm.pot} castShadow>
        <cylinderGeometry args={[0.2, 0.16, 0.4, 24]} />
      </mesh>
      {leaves.map((l, i) => (
        <mesh key={i} position={l.pos} rotation={l.rot} scale={[1, 0.25, 0.5]} material={rm.leaf} castShadow>
          <sphereGeometry args={[0.16, 10, 6]} />
        </mesh>
      ))}
    </group>
  );
}

const env = (warm: number) => (
  <Environment resolution={128} frames={1}>
    <Lightformer form="rect" intensity={0.6 + warm} color={warm > 0 ? '#ffd2a0' : '#8fa0d8'} position={[0, 4, 4]} scale={[8, 4, 1]} target={[0, 1, 0]} />
    <Lightformer form="rect" intensity={0.5} color="#6f7fc0" position={[-5, 2, 0]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} />
  </Environment>
);

/* ---------- Living room: lighting off / on ---------- */
function LivingRoom({ variant }: { variant?: string }) {
  const rm = useRoomMats();
  const on = variant === 'on';
  useMemo(() => {
    rm.shade.emissiveIntensity = on ? 0.9 : 0;
    rm.bulb.emissiveIntensity = on ? 4 : 0;
    rm.cove.emissiveIntensity = on ? 2.2 : 0;
  }, [on, rm]);
  return (
    <>
      <color attach="background" args={['#05070d']} />
      {env(on ? 0.6 : 0)}
      <ambientLight intensity={on ? 0.12 : 0.11} color="#9aa8d8" />
      {/* moonlight through the window */}
      <directionalLight position={[-6, 4, 1]} intensity={on ? 0.5 : 1.35} color="#a8b8ff" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005} shadow-normalBias={0.04} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={5} shadow-camera-bottom={-5} />
      {on && (
        <>
          <pointLight position={[0.2, 2.15, 0.6]} intensity={9} color="#ffcf92" distance={8} decay={1.8} castShadow shadow-bias={-0.002} shadow-mapSize={[1024, 1024]} />
          <pointLight position={[2.65, 1.45, -1.3]} intensity={5} color="#ffc27c" distance={5} decay={1.8} />
          <pointLight position={[0, 2.85, -2.6]} intensity={3} color="#ffdcae" distance={6} decay={2} />
        </>
      )}
      {/* shell */}
      <B s={[9, 0.1, 7]} p={[0, -0.05, 0]} m={rm.floor} />
      <B s={[9, 3.2, 0.1]} p={[0, 1.6, -3]} m={rm.plaster} />
      <B s={[0.1, 3.2, 7]} p={[-4, 1.6, 0]} m={rm.plaster} />
      <B s={[0.1, 3.2, 7]} p={[4, 1.6, 0]} m={rm.plaster} />
      <B s={[9, 0.1, 7]} p={[0, 3.2, 0]} m={rm.plaster} />
      {/* timber accent wall and ceiling cove */}
      <B s={[4.4, 3.1, 0.06]} p={[0, 1.55, -2.92]} m={rm.slats} />
      <B s={[8, 0.03, 0.08]} p={[0, 3.12, -2.86]} m={rm.cove} />
      {/* window wall on the left with night garden */}
      <mesh position={[-3.94, 1.55, 0]} rotation={[0, Math.PI / 2, 0]} material={rm.night}>
        <planeGeometry args={[4.4, 2.6]} />
      </mesh>
      <mesh position={[-3.9, 1.55, 0]} rotation={[0, Math.PI / 2, 0]} material={rm.glass}>
        <planeGeometry args={[4.4, 2.6]} />
      </mesh>
      {[-2.2, -0.7, 0.8, 2.2].map((z) => (
        <B key={z} s={[0.06, 2.7, 0.06]} p={[-3.88, 1.55, z]} m={rm.blackMetal} />
      ))}
      <B s={[0.06, 0.06, 4.5]} p={[-3.88, 2.88, 0]} m={rm.blackMetal} />
      {/* rug, sofa, cushions */}
      <B s={[4.2, 0.02, 2.8]} p={[0, 0.01, 0.2]} m={rm.rug} />
      <RoundedBox args={[3.4, 0.42, 1.05]} radius={0.12} smoothness={4} position={[0, 0.35, -2.2]} material={rm.fabric} castShadow receiveShadow />
      <RoundedBox args={[3.4, 0.6, 0.28]} radius={0.12} smoothness={4} position={[0, 0.75, -2.62]} material={rm.fabric} castShadow receiveShadow />
      <RoundedBox args={[0.3, 0.55, 1.05]} radius={0.1} smoothness={3} position={[-1.68, 0.55, -2.2]} material={rm.fabric} castShadow />
      <RoundedBox args={[0.3, 0.55, 1.05]} radius={0.1} smoothness={3} position={[1.68, 0.55, -2.2]} material={rm.fabric} castShadow />
      <RoundedBox args={[0.6, 0.45, 0.16]} radius={0.07} smoothness={3} position={[-0.9, 0.75, -2.38]} rotation={[-0.2, 0.1, 0]} material={rm.fabricDark} castShadow />
      <RoundedBox args={[0.6, 0.45, 0.16]} radius={0.07} smoothness={3} position={[0.8, 0.75, -2.38]} rotation={[-0.2, -0.15, 0]} material={rm.oak} castShadow />
      {/* coffee table: walnut base, marble top */}
      <mesh position={[0, 0.18, 0.1]} material={rm.walnut} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.34, 48]} />
      </mesh>
      <mesh position={[0, 0.37, 0.1]} material={rm.marble} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.04, 48]} />
      </mesh>
      <mesh position={[0.15, 0.48, 0.05]} material={rm.ceramic} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.18, 24]} />
      </mesh>
      <B s={[0.35, 0.05, 0.25]} p={[-0.2, 0.415, 0.2]} m={rm.fabricDark} />
      {/* lounge chair */}
      <RoundedBox args={[0.9, 0.4, 0.9]} radius={0.12} smoothness={3} position={[2.2, 0.32, 0.6]} rotation={[0, -0.6, 0]} material={rm.fabricDark} castShadow />
      <RoundedBox args={[0.9, 0.6, 0.2]} radius={0.1} smoothness={3} position={[2.45, 0.65, 0.25]} rotation={[-0.25, -0.6, 0]} material={rm.fabricDark} castShadow />
      {/* halo pendant above the table */}
      <group position={[0, 2.25, 0.1]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={rm.brass} castShadow>
          <torusGeometry args={[0.45, 0.035, 16, 96]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} material={rm.bulb}>
          <torusGeometry args={[0.45, 0.018, 8, 96]} />
        </mesh>
        <B s={[0.006, 0.9, 0.006]} p={[0, 0.48, 0]} m={rm.blackMetal} />
      </group>
      {/* arc floor lamp */}
      <group position={[2.9, 0, -1.5]}>
        <mesh position={[0, 0.03, 0]} material={rm.marble} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.06, 32]} />
        </mesh>
        <B s={[0.025, 1.6, 0.025]} p={[0, 0.8, 0]} m={rm.blackMetal} />
        <mesh position={[-0.1, 1.55, 0.1]} material={rm.shade} castShadow>
          <coneGeometry args={[0.22, 0.28, 32, 1, true]} />
        </mesh>
        <mesh position={[-0.1, 1.48, 0.1]} material={rm.bulb}>
          <sphereGeometry args={[0.05, 12, 8]} />
        </mesh>
      </group>
      {/* side table, plant, artwork */}
      <mesh position={[-2.25, 0.27, -2.1]} material={rm.oak} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.54, 32]} />
      </mesh>
      <Plant p={[-3.2, 0, -2.3]} s={2.2} rm={rm} />
      <B s={[1.1, 1.35, 0.05]} p={[2.8, 1.75, -2.85]} m={rm.walnut} />
      <B s={[1.0, 1.25, 0.02]} p={[2.8, 1.75, -2.82]} m={rm.art} />
    </>
  );
}

/* ---------- Climate: thermostat on a styled wall (blank face for the live dial) ---------- */
function ClimateWall() {
  const rm = useRoomMats();
  const m = useProductMats();
  return (
    <>
      <color attach="background" args={['#0a0d16']} />
      {env(0.3)}
      <ambientLight intensity={0.25} color="#b8c2e8" />
      <Spot position={[1.2, 3.2, 1.4]} angle={0.7} penumbra={1} intensity={30} color="#ffe2bd" castShadow shadow-bias={-0.0004} shadow-mapSize={[2048, 2048]} target={[0, 1.4, 0]} />
      <pointLight position={[-1.6, 1.8, 1.2]} intensity={3} color="#8f9cff" distance={5} />
      <B s={[6, 4, 0.1]} p={[0, 1.6, -0.05]} m={rm.plasterCool} />
      <B s={[1.3, 4, 0.05]} p={[-1.25, 1.6, 0.02]} m={rm.slats} />
      <B s={[6, 0.1, 3]} p={[0, -0.05, 1.4]} m={rm.floor} />
      {/* console with objects */}
      <B s={[1.6, 0.05, 0.38]} p={[0.85, 0.74, 0.2]} m={rm.walnut} />
      <mesh position={[0.55, 0.89, 0.2]} material={rm.ceramic} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 0.26, 24]} />
      </mesh>
      <B s={[0.32, 0.05, 0.22]} p={[1.05, 0.79, 0.2]} m={rm.fabricDark} />
      <B s={[0.3, 0.04, 0.2]} p={[1.06, 0.835, 0.2]} m={rm.oak} />
      {/* frontal thermostat: bezel r 0.30 m, blank glass face r 0.26 m, centred at (0, 1.4) */}
      <group position={[0, 1.4, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.05]} castShadow>
          <meshPhysicalMaterial color="#cfd2d8" metalness={0.65} roughness={0.32} clearcoat={0.4} />
          <cylinderGeometry args={[0.3, 0.3, 0.1, 128]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.102]} material={m.blackGlass}>
          <cylinderGeometry args={[0.262, 0.262, 0.006, 128]} />
        </mesh>
      </group>
    </>
  );
}

/* ---------- Energy: utility niche with the meter module and a smart plug ---------- */
function EnergyNiche() {
  const rm = useRoomMats();
  const m = useProductMats();
  return (
    <>
      <color attach="background" args={['#0a0d16']} />
      {env(0.2)}
      <ambientLight intensity={0.22} color="#b8c2e8" />
      <Spot position={[-1, 3, 2.2]} angle={0.75} penumbra={1} intensity={28} color="#fff0dc" castShadow shadow-bias={-0.0004} shadow-mapSize={[2048, 2048]} target={[0.2, 1.1, 0]} />
      <pointLight position={[2.4, 1.2, 1.2]} intensity={4} color="#22d3ee" distance={4} />
      <B s={[8, 4, 0.1]} p={[0, 1.6, -0.6]} m={rm.concrete} />
      <B s={[8, 0.1, 3]} p={[0, -0.05, 0.8]} m={rm.stone} />
      {/* open cabinet */}
      <B s={[2.6, 1.6, 0.06]} p={[-0.3, 1.25, -0.52]} m={rm.plasterCool} />
      <B s={[2.7, 0.06, 0.4]} p={[-0.3, 2.06, -0.35]} m={rm.blackMetal} />
      <B s={[2.7, 0.06, 0.4]} p={[-0.3, 0.44, -0.35]} m={rm.blackMetal} />
      <B s={[0.06, 1.68, 0.4]} p={[-1.65, 1.25, -0.35]} m={rm.blackMetal} />
      <B s={[0.06, 1.68, 0.4]} p={[1.05, 1.25, -0.35]} m={rm.blackMetal} />
      <group position={[-0.3, 0.62, -0.3]} scale={0.42}>
        <Meter m={m} />
      </group>
      {Array.from({ length: 6 }, (_, i) => (
        <RoundedBox key={i} args={[0.17, 0.62, 0.22]} radius={0.02} position={[-1.45 + i * 0.19, 1.65, -0.38]} material={m.whiteMatte} castShadow />
      ))}
      {/* wall socket with smart plug feeding a lamp */}
      <B s={[0.36, 0.36, 0.04]} p={[2.1, 0.55, -0.53]} m={m.whitePoly} />
      <group position={[2.1, 0.55 - 0.63 * 0.22, -0.48]} scale={0.22}>
        <Plug m={m} />
      </group>
      <group position={[2.9, 0, -0.1]}>
        <mesh position={[0, 0.02, 0]} material={rm.blackMetal}>
          <cylinderGeometry args={[0.16, 0.16, 0.04, 24]} />
        </mesh>
        <B s={[0.02, 1.4, 0.02]} p={[0, 0.7, 0]} m={rm.blackMetal} />
        <mesh position={[0, 1.45, 0]} castShadow>
          <coneGeometry args={[0.2, 0.25, 32, 1, true]} />
          <meshStandardMaterial color="#f3e6d3" emissive="#ffd6a0" emissiveIntensity={0.9} side={THREE.DoubleSide} />
        </mesh>
        <pointLight position={[0, 1.3, 0.1]} intensity={4} color="#ffcf92" distance={4} />
      </group>
    </>
  );
}

/* ---------- Security: pivot entrance door with smart lock and sensors ---------- */
function Entrance() {
  const rm = useRoomMats();
  const m = useProductMats();
  return (
    <>
      <color attach="background" args={['#070a12']} />
      {env(0.3)}
      <ambientLight intensity={0.15} color="#9aa8d8" />
      <Spot position={[0.2, 3.2, 1.2]} angle={0.55} penumbra={0.9} intensity={36} color="#ffd9a6" castShadow shadow-bias={-0.0004} shadow-mapSize={[2048, 2048]} target={[0, 0, 0.6]} />
      <directionalLight position={[4, 5, 6]} intensity={0.5} color="#9fb0ff" />
      <B s={[8, 4, 0.2]} p={[0, 1.7, -0.1]} m={rm.stone} />
      <B s={[8, 0.1, 4]} p={[0, -0.05, 1.6]} m={rm.concrete} />
      <B s={[8, 0.25, 2]} p={[0, 3.4, 0.9]} m={rm.slats} />
      {/* door */}
      <B s={[1.4, 2.9, 0.1]} p={[0, 1.45, 0.03]} m={rm.darkWood} />
      <B s={[1.56, 0.08, 0.16]} p={[0, 2.94, 0.04]} m={rm.blackMetal} />
      <B s={[0.08, 2.98, 0.16]} p={[-0.78, 1.47, 0.04]} m={rm.blackMetal} />
      <B s={[0.08, 2.98, 0.16]} p={[0.78, 1.47, 0.04]} m={rm.blackMetal} />
      <B s={[0.04, 1.4, 0.04]} p={[0.5, 1.3, 0.16]} m={m.darkAlu} />
      <B s={[0.04, 0.04, 0.1]} p={[0.5, 1.95, 0.11]} m={m.darkAlu} />
      <B s={[0.04, 0.04, 0.1]} p={[0.5, 0.65, 0.11]} m={m.darkAlu} />
      {/* smart lock module with violet status */}
      <RoundedBox args={[0.12, 0.28, 0.05]} radius={0.02} position={[0.5, 1.02, 0.1]} material={m.graphite} />
      <mesh position={[0.5, 1.1, 0.126]} material={m.violetLed}>
        <circleGeometry args={[0.012, 16]} />
      </mesh>
      {/* contact sensor on the frame, motion sensor under the soffit */}
      <group position={[0.86, 1.85, 0.14]} scale={0.18}>
        <Contact m={m} />
      </group>
      <group position={[-1.2, 3.12, 0.4]} rotation={[0.6, 0.4, 0]} scale={0.22}>
        <Motion m={m} />
      </group>
      {/* mat and planter */}
      <B s={[1.2, 0.02, 0.7]} p={[0, 0.01, 0.7]} m={rm.fabricDark} />
      <B s={[0.6, 0.7, 0.6]} p={[-1.6, 0.35, 0.6]} m={rm.concrete} />
      <Plant p={[-1.6, 0.7, 0.6]} s={1.6} rm={rm} />
    </>
  );
}

export const SCENES: Record<string, { camera: V3; target: V3; fov?: number; variant?: string; Scene: (p: { variant?: string }) => React.JSX.Element }> = {
  'lighting-off': { camera: [1.4, 1.6, 5.2], target: [0, 1, -0.6], fov: 50, variant: 'off', Scene: LivingRoom },
  'lighting-on': { camera: [1.4, 1.6, 5.2], target: [0, 1, -0.6], fov: 50, variant: 'on', Scene: LivingRoom },
  climate: { camera: [0, 1.4, 2.1], target: [0, 1.4, 0], fov: 35, Scene: ClimateWall },
  energy: { camera: [1.2, 1.5, 3.6], target: [0.3, 1.1, -0.3], fov: 42, Scene: EnergyNiche },
  security: { camera: [1.8, 1.6, 3.8], target: [0, 1.4, 0.2], fov: 45, Scene: Entrance },
};
