/*
 * Top-down architectural floor plan render (development only).
 * Same room layout as src/data/home.ts (viewBox 400×260 → 16 m × 10.4 m, 1 unit = 4 cm).
 * Orthographic camera framed so the image maps 1:1 onto the viewBox.
 */
import { useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { deckPlanks, stoneTiles } from '../src/three/textures';

const S = 0.04;
const X = (x: number) => (x - 200) * S;
const Z = (y: number) => (y - 130) * S;
const WALL_H = 2.7;

function useMats() {
  return useMemo(() => {
    const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
    const wood = (tone: string, rep: number) => std({ map: deckPlanks([rep, rep]), color: tone, roughness: 0.6 });
    return {
      oakLight: wood('#f8ead6', 3),
      oakWarm: wood('#f0dbbd', 2.5),
      oakHall: wood('#e8d2b2', 2),
      tile: std({ map: stoneTiles([5, 5]), color: '#e9e7e2', roughness: 0.55 }),
      tileBath: std({ map: stoneTiles([6, 6]), color: '#dfe3e6', roughness: 0.4 }),
      wall: std({ color: '#f2efe9', roughness: 0.9 }),
      wallCut: std({ color: '#2a2f3a', roughness: 0.8 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#bfe3ff', emissive: '#7fb6e6', emissiveIntensity: 0.25, roughness: 0.05, transparent: true, opacity: 0.7 }),
      frame: std({ color: '#30343d', roughness: 0.4, metalness: 0.6 }),
      door: std({ color: '#b48a62', roughness: 0.6 }),
      fabric: std({ color: '#cfc8bd', roughness: 0.95 }),
      fabricGrey: std({ color: '#7b808a', roughness: 0.95 }),
      fabricBlue: std({ color: '#43506b', roughness: 0.95 }),
      linen: std({ color: '#f4f1eb', roughness: 0.9 }),
      rug: std({ color: '#a39a8c', roughness: 1 }),
      rugDark: std({ color: '#4a4f5a', roughness: 1 }),
      walnut: std({ color: '#6b4630', roughness: 0.55 }),
      oak: std({ color: '#b98d60', roughness: 0.6 }),
      marble: new THREE.MeshPhysicalMaterial({ color: '#f4f2ee', roughness: 0.2, clearcoat: 0.6 }),
      counter: std({ color: '#ecebe8', roughness: 0.35 }),
      cabinet: std({ color: '#3c4250', roughness: 0.5 }),
      steel: std({ color: '#c9ccd2', roughness: 0.25, metalness: 1 }),
      blackGlass: new THREE.MeshPhysicalMaterial({ color: '#0c0e12', roughness: 0.05, clearcoat: 1 }),
      porcelain: new THREE.MeshPhysicalMaterial({ color: '#fbfbfb', roughness: 0.15, clearcoat: 1 }),
      leaf: std({ color: '#4e7d55', roughness: 0.8 }),
      leafDark: std({ color: '#355e3e', roughness: 0.8 }),
      pot: std({ color: '#d8d0c4', roughness: 0.7 }),
      metal: std({ color: '#25272c', roughness: 0.4, metalness: 0.7 }),
      book: [std({ color: '#7a4a3a' }), std({ color: '#2f4d6b' }), std({ color: '#c9a35b' }), std({ color: '#3b3f47' })],
    };
  }, []);
}
type Mats = ReturnType<typeof useMats>;

/** Box placed by plan rectangle (x, y, w, h in plan units) and height range (metres). */
function P({ x, y, w, h, z0 = 0, z1, m, r = 0 }: { x: number; y: number; w: number; h: number; z0?: number; z1: number; m: THREE.Material; r?: number }) {
  return (
    <mesh position={[X(x + w / 2), (z0 + z1) / 2, Z(y + h / 2)]} rotation={[0, r, 0]} material={m} castShadow receiveShadow>
      <boxGeometry args={[w * S, z1 - z0, h * S]} />
    </mesh>
  );
}

function R({ x, y, w, h, z0 = 0, z1, m, rad = 4 }: { x: number; y: number; w: number; h: number; z0?: number; z1: number; m: THREE.Material; rad?: number }) {
  return (
    <RoundedBox args={[w * S, z1 - z0, h * S]} radius={Math.min(rad * S, (z1 - z0) / 2.01, (w * S) / 2.01, (h * S) / 2.01)} smoothness={3} position={[X(x + w / 2), (z0 + z1) / 2, Z(y + h / 2)]} material={m} castShadow receiveShadow />
  );
}

function Cyl({ x, y, r, z0 = 0, z1, m }: { x: number; y: number; r: number; z0?: number; z1: number; m: THREE.Material }) {
  return (
    <mesh position={[X(x), (z0 + z1) / 2, Z(y)]} material={m} castShadow receiveShadow>
      <cylinderGeometry args={[r * S, r * S, z1 - z0, 40]} />
    </mesh>
  );
}

function Plant({ x, y, s = 1, mats }: { x: number; y: number; s?: number; mats: Mats }) {
  return (
    <group position={[X(x), 0, Z(y)]} scale={s}>
      <mesh position={[0, 0.25, 0]} material={mats.pot} castShadow>
        <cylinderGeometry args={[0.2, 0.16, 0.5, 24]} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.22, 0.75, Math.sin(a) * 0.22]} rotation={[0, -a, 0.3]} scale={[1, 0.3, 0.55]} material={i % 2 ? mats.leaf : mats.leafDark} castShadow>
            <sphereGeometry args={[0.24, 10, 6]} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ---------- walls with openings ---------- */
type Gap = [number, number];

/** Wall from a to b along one axis; `gaps` are [from, to] along that axis; windows get glass. */
function Wall({ axis, at, from, to, t, doors = [], windows = [], mats }: { axis: 'x' | 'y'; at: number; from: number; to: number; t: number; doors?: Gap[]; windows?: Gap[]; mats: Mats }) {
  const openings = [...doors.map((g) => ({ g, kind: 'door' as const })), ...windows.map((g) => ({ g, kind: 'win' as const }))].sort((a, b) => a.g[0] - b.g[0]);
  const parts: React.JSX.Element[] = [];
  let cursor = from;
  const solid = (a: number, b: number, key: string, z0 = 0, z1 = WALL_H) => {
    if (b - a <= 0.01) return;
    const rect = axis === 'x' ? { x: a, y: at - t / 2, w: b - a, h: t } : { x: at - t / 2, y: a, w: t, h: b - a };
    parts.push(<P key={key} {...rect} z0={z0} z1={z1} m={mats.wall} />);
    parts.push(<P key={key + 'c'} {...rect} z0={z1} z1={z1 + 0.02} m={mats.wallCut} />);
  };
  openings.forEach(({ g, kind }, i) => {
    solid(cursor, g[0], `s${i}`);
    if (kind === 'win') {
      solid(g[0], g[1], `sill${i}`, 0, 0.9);
      const rect = axis === 'x' ? { x: g[0], y: at - 1, w: g[1] - g[0], h: 2 } : { x: at - 1, y: g[0], w: 2, h: g[1] - g[0] };
      parts.push(<P key={`g${i}`} {...rect} z0={0.9} z1={2.3} m={mats.glass} />);
      const fr = axis === 'x' ? { x: g[0], y: at - t / 2, w: g[1] - g[0], h: t } : { x: at - t / 2, y: g[0], w: t, h: g[1] - g[0] };
      parts.push(<P key={`f${i}`} {...fr} z0={2.3} z1={WALL_H} m={mats.wall} />);
    }
    cursor = g[1];
  });
  solid(cursor, to, 'end');
  return <group>{parts}</group>;
}

/** Door leaf standing open at ~80° from its hinge. */
function DoorLeaf({ hx, hy, len, angle, mats }: { hx: number; hy: number; len: number; angle: number; mats: Mats }) {
  return (
    <group position={[X(hx), 0, Z(hy)]} rotation={[0, angle, 0]}>
      <mesh position={[(len * S) / 2, 1.05, 0]} material={mats.door} castShadow>
        <boxGeometry args={[len * S, 2.1, 0.04]} />
      </mesh>
    </group>
  );
}

function Furniture({ mats }: { mats: Mats }) {
  return (
    <group>
      {/* ---- living (10..200, 10..150) ---- */}
      <P x={45} y={55} w={100} h={62} z1={0.012} m={mats.rug} />
      <R x={40} y={118} w={98} h={22} z1={0.42} m={mats.fabric} rad={5} />
      <R x={40} y={134} w={98} h={7} z0={0.3} z1={0.8} m={mats.fabric} rad={3} />
      <R x={22} y={66} w={22} h={74} z1={0.42} m={mats.fabric} rad={5} />
      <R x={16} y={66} w={7} h={74} z0={0.3} z1={0.8} m={mats.fabric} rad={3} />
      {[55, 80].map((x) => (
        <R key={x} x={x} y={122} w={14} h={12} z0={0.42} z1={0.56} m={mats.fabricBlue} rad={4} />
      ))}
      <Cyl x={95} y={86} r={15} z1={0.38} m={mats.walnut} />
      <Cyl x={95} y={86} r={16} z0={0.38} z1={0.42} m={mats.marble} />
      <R x={118} y={58} w={20} h={20} z1={0.45} m={mats.fabricGrey} rad={6} />
      {/* media unit and dining table */}
      <P x={60} y={13} w={70} h={10} z1={0.5} m={mats.walnut} />
      <P x={150} y={30} w={40} h={22} z0={0.72} z1={0.76} m={mats.oak} />
      {[0.72].map((z) => (
        <P key={z} x={168} y={38} w={4} h={6} z1={z} m={mats.metal} />
      ))}
      {[155, 168, 181].flatMap((x) => [24, 54].map((y) => <R key={`${x}${y}`} x={x - 2} y={y - 2} w={9} h={8} z1={0.45} m={mats.fabricGrey} rad={2} />))}
      <Plant x={22} y={22} s={1.1} mats={mats} />
      <Plant x={190} y={140} s={0.8} mats={mats} />
      {/* air purifier */}
      <Cyl x={185} y={110} r={5} z1={0.65} m={mats.porcelain} />

      {/* ---- kitchen (200..310, 10..110) ---- */}
      <P x={205} y={13} w={100} h={16} z1={0.9} m={mats.cabinet} />
      <P x={205} y={13} w={100} h={17} z0={0.9} z1={0.94} m={mats.counter} />
      <P x={222} y={16} w={22} h={11} z0={0.94} z1={0.945} m={mats.steel} />
      <P x={265} y={16} w={26} h={12} z0={0.94} z1={0.946} m={mats.blackGlass} />
      <P x={292} y={60} w={15} h={45} z1={2.1} m={mats.steel} />
      <P x={228} y={58} w={50} h={18} z1={0.9} m={mats.walnut} />
      <P x={226} y={56} w={54} h={22} z0={0.9} z1={0.94} m={mats.marble} />
      {[236, 252, 268].map((x) => (
        <Cyl key={x} x={x} y={86} r={4.5} z1={0.7} m={mats.metal} />
      ))}

      {/* ---- bath (310..390, 10..110) ---- */}
      <R x={318} y={14} w={66} h={30} z1={0.55} m={mats.porcelain} rad={10} />
      <R x={323} y={18} w={56} h={22} z0={0.4} z1={0.56} m={mats.tileBath} rad={8} />
      <P x={368} y={58} w={18} h={36} z1={0.85} m={mats.walnut} />
      <R x={370} y={66} w={14} h={18} z0={0.85} z1={0.95} m={mats.porcelain} rad={5} />
      <R x={318} y={88} w={14} h={16} z1={0.42} m={mats.porcelain} rad={6} />

      {/* ---- office (10..200, 150..250) ---- */}
      <P x={40} y={226} w={84} h={18} z0={0.72} z1={0.76} m={mats.oak} />
      <P x={42} y={228} w={3} h={14} z1={0.72} m={mats.metal} />
      <P x={119} y={228} w={3} h={14} z1={0.72} m={mats.metal} />
      <P x={70} y={234} w={22} h={3} z0={0.76} z1={1.1} m={mats.blackGlass} />
      <R x={72} y={204} w={18} h={18} z1={0.5} m={mats.fabricGrey} rad={5} />
      {/* desk lamp (driven by the desk plug) */}
      <Cyl x={112} y={234} r={3.5} z0={0.76} z1={0.8} m={mats.metal} />
      <Cyl x={112} y={232} r={5} z0={1.15} z1={1.22} m={mats.metal} />
      <P x={184} y={158} w={12} h={84} z1={2} m={mats.walnut} />
      {Array.from({ length: 8 }, (_, i) => (
        <P key={i} x={185} y={160 + i * 10} w={9} h={7} z0={1.98} z1={2.02} m={mats.book[i % 4]} />
      ))}
      <R x={22} y={160} w={30} h={30} z1={0.42} m={mats.fabricBlue} rad={8} />
      <P x={60} y={170} w={70} h={36} z1={0.012} m={mats.rugDark} />
      <Plant x={160} y={236} s={0.9} mats={mats} />

      {/* ---- hall (200..280, 110..250) ---- */}
      <P x={203} y={126} w={10} h={50} z1={0.85} m={mats.walnut} />
      <P x={225} y={140} w={30} h={90} z1={0.012} m={mats.rugDark} />
      <P x={268} y={212} w={9} h={30} z1={1.1} m={mats.oak} />
      <Plant x={212} y={232} s={0.8} mats={mats} />
      {/* thermostat on the hall wall */}
      <Cyl x={205} y={196} r={3} z0={1.4} z1={1.45} m={mats.steel} />

      {/* ---- bedroom (280..390, 110..250) ---- */}
      <P x={292} y={168} w={92} h={70} z1={0.012} m={mats.rug} />
      <R x={300} y={116} w={70} h={78} z1={0.5} m={mats.linen} rad={5} />
      <R x={300} y={150} w={70} h={44} z0={0.5} z1={0.58} m={mats.fabricGrey} rad={5} />
      <R x={306} y={120} w={26} h={14} z0={0.5} z1={0.64} m={mats.linen} rad={5} />
      <R x={338} y={120} w={26} h={14} z0={0.5} z1={0.64} m={mats.linen} rad={5} />
      <P x={298} y={113} w={74} h={4} z1={1.1} m={mats.walnut} />
      <P x={286} y={116} w={12} h={14} z1={0.5} m={mats.oak} />
      <P x={372} y={116} w={12} h={14} z1={0.5} m={mats.oak} />
      <P x={283} y={200} w={12} h={46} z1={2.2} m={mats.walnut} />
      <R x={356} y={210} w={24} h={24} z1={0.45} m={mats.fabricBlue} rad={7} />
    </group>
  );
}

export function PlanScene({ variant }: { variant: 'base' | 'lit' }) {
  const mats = useMats();
  const { camera } = useThree();
  const lit = variant === 'lit';

  useLayoutEffect(() => {
    camera.up.set(0, 0, -1);
    camera.position.set(0, 40, 0);
    camera.lookAt(0, 0, 0);
    (camera as THREE.OrthographicCamera).zoom = 100; // 1600 px canvas ↔ 16 m plan
    camera.updateProjectionMatrix();
  }, [camera]);

  const T_OUT = 6;
  const T_IN = 3.5;
  const roomLights: { x: number; y: number; i: number }[] = [
    { x: 105, y: 80, i: 18 },
    { x: 255, y: 60, i: 11 },
    { x: 350, y: 60, i: 7 },
    { x: 105, y: 200, i: 14 },
    { x: 240, y: 180, i: 8 },
    { x: 335, y: 180, i: 12 },
  ];

  return (
    <>
      <color attach="background" args={['#0a0f1b']} />
      {/* night: cool moonlight through the windows keeps every room readable */}
      <hemisphereLight args={['#c3cdf2', '#2a2f3d', lit ? 0.5 : 0.95]} />
      <directionalLight
        position={[-6, 14, -5]}
        intensity={lit ? 0.6 : 1.3}
        color="#c8d2ff"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      {lit &&
        roomLights.map((l) => (
          <pointLight key={`${l.x}${l.y}`} position={[X(l.x), 2.3, Z(l.y)]} intensity={l.i} color="#ffcf94" distance={9} decay={1.7} castShadow shadow-mapSize={[512, 512]} shadow-bias={-0.003} />
        ))}

      {/* site ground around the footprint */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#141a28" roughness={1} />
      </mesh>

      {/* floors */}
      <P x={10} y={10} w={190} h={140} z1={0.01} m={mats.oakLight} />
      <P x={200} y={10} w={110} h={100} z1={0.01} m={mats.tile} />
      <P x={310} y={10} w={80} h={100} z1={0.01} m={mats.tileBath} />
      <P x={10} y={150} w={190} h={100} z1={0.01} m={mats.oakWarm} />
      <P x={200} y={110} w={80} h={140} z1={0.01} m={mats.oakHall} />
      <P x={280} y={110} w={110} h={140} z1={0.01} m={mats.oakWarm} />

      {/* exterior walls with windows; entrance door on the south wall */}
      <Wall axis="x" at={10} from={7} to={393} t={T_OUT} windows={[[40, 170], [220, 290], [335, 370]]} mats={mats} />
      <Wall axis="x" at={250} from={7} to={393} t={T_OUT} doors={[[232, 262]]} windows={[[40, 170], [300, 370]]} mats={mats} />
      <Wall axis="y" at={10} from={10} to={250} t={T_OUT} windows={[[40, 120], [170, 230]]} mats={mats} />
      <Wall axis="y" at={390} from={10} to={250} t={T_OUT} windows={[[140, 220]]} mats={mats} />
      {/* interior walls with door openings */}
      <Wall axis="y" at={200} from={10} to={250} t={T_IN} doors={[[60, 90], [180, 210]]} mats={mats} />
      <Wall axis="x" at={150} from={10} to={200} t={T_IN} doors={[[150, 180]]} mats={mats} />
      <Wall axis="y" at={310} from={10} to={110} t={T_IN} mats={mats} />
      <Wall axis="x" at={110} from={200} to={390} t={T_IN} doors={[[240, 268], [330, 354]]} mats={mats} />
      <Wall axis="y" at={280} from={110} to={250} t={T_IN} doors={[[170, 200]]} mats={mats} />

      {/* open door leaves */}
      <DoorLeaf hx={232} hy={250} len={30} angle={1.3} mats={mats} />
      <DoorLeaf hx={200} hy={90} len={30} angle={-Math.PI / 2 + 0.35} mats={mats} />
      <DoorLeaf hx={200} hy={210} len={30} angle={-Math.PI / 2 + 0.35} mats={mats} />
      <DoorLeaf hx={268} hy={110} len={28} angle={Math.PI - 0.35} mats={mats} />
      <DoorLeaf hx={354} hy={110} len={24} angle={Math.PI - 0.35} mats={mats} />
      <DoorLeaf hx={280} hy={200} len={30} angle={-Math.PI / 2 - 0.35} mats={mats} />
      <DoorLeaf hx={180} hy={150} len={30} angle={Math.PI + 0.35} mats={mats} />

      <Furniture mats={mats} />
    </>
  );
}

