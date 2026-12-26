import { useMemo } from 'react';
import * as THREE from 'three';

/*
 * Procedural modern house, authored for this project (no external assets).
 * Units are metres; the front façade faces +Z.
 */

export interface HouseRefs {
  windowMats: THREE.MeshStandardMaterial[];
  bedroomMats: THREE.MeshStandardMaterial[];
  interiorLights: THREE.PointLight[];
  bedroomLights: THREE.PointLight[];
  ledMats: THREE.MeshStandardMaterial[];
  ledLights: THREE.PointLight[];
  securityMats: THREE.MeshStandardMaterial[];
  doorMats: THREE.MeshStandardMaterial[];
  doorLights: THREE.PointLight[];
  poolMats: THREE.MeshStandardMaterial[];
  poolLights: THREE.PointLight[];
  gardenMats: THREE.MeshStandardMaterial[];
}

type V3 = [number, number, number];

const reg =
  <T,>(list: T[]) =>
  (obj: T | null) => {
    if (obj && !list.includes(obj)) list.push(obj);
  };

function useMaterials(refs: HouseRefs) {
  return useMemo(() => {
    const emissive = (color: string, emissiveColor: string, intensity = 1) =>
      new THREE.MeshStandardMaterial({ color, emissive: emissiveColor, emissiveIntensity: intensity, roughness: 0.35, metalness: 0.2 });

    const m = {
      stone: new THREE.MeshStandardMaterial({ color: '#1a2131', roughness: 0.92 }),
      render: new THREE.MeshStandardMaterial({ color: '#9aa3b4', roughness: 0.82 }),
      slab: new THREE.MeshStandardMaterial({ color: '#10161f', roughness: 0.7 }),
      terrace: new THREE.MeshStandardMaterial({ color: '#151c2a', roughness: 0.95 }),
      frame: new THREE.MeshStandardMaterial({ color: '#0b0f17', roughness: 0.4, metalness: 0.6 }),
      solar: new THREE.MeshStandardMaterial({ color: '#0d1b45', roughness: 0.25, metalness: 0.75 }),
      trunk: new THREE.MeshStandardMaterial({ color: '#1c1712', roughness: 1 }),
      leaf: new THREE.MeshStandardMaterial({ color: '#12302c', roughness: 0.9, flatShading: true }),
      leafDark: new THREE.MeshStandardMaterial({ color: '#0d2422', roughness: 0.9, flatShading: true }),
      garage: new THREE.MeshStandardMaterial({ color: '#232c3d', roughness: 0.6, metalness: 0.3 }),
      window: emissive('#0d1422', '#ffc583'),
      bedroom: emissive('#0d1422', '#ffb36b'),
      led: emissive('#0e2a33', '#22d3ee'),
      security: emissive('#0e2a33', '#22d3ee'),
      door: emissive('#140b26', '#8b5cf6'),
      pool: emissive('#06303b', '#0ea5c6'),
      garden: emissive('#2b2418', '#ffd59a'),
    };
    m.led.toneMapped = false;
    m.security.toneMapped = false;
    m.door.toneMapped = false;
    m.garden.toneMapped = false;
    reg(refs.windowMats)(m.window);
    reg(refs.bedroomMats)(m.bedroom);
    reg(refs.ledMats)(m.led);
    reg(refs.securityMats)(m.security);
    reg(refs.doorMats)(m.door);
    reg(refs.poolMats)(m.pool);
    reg(refs.gardenMats)(m.garden);
    return m;
  }, [refs]);
}

type Mats = ReturnType<typeof useMaterials>;

function Box({ size, position, material, rotation }: { size: V3; position: V3; material: THREE.Material; rotation?: V3 }) {
  return (
    <mesh position={position} rotation={rotation} material={material}>
      <boxGeometry args={size} />
    </mesh>
  );
}

/** A glazed opening: emissive pane plus thin mullions. */
function Glazing({
  width,
  height,
  position,
  mats,
  pane,
  divisions,
  axis = 'z',
}: {
  width: number;
  height: number;
  position: V3;
  mats: Mats;
  pane: THREE.Material;
  divisions: number;
  axis?: 'z' | 'x';
}) {
  const rot: V3 = axis === 'z' ? [0, 0, 0] : [0, Math.PI / 2, 0];
  const step = width / divisions;
  return (
    <group position={position} rotation={rot}>
      <mesh material={pane}>
        <planeGeometry args={[width, height]} />
      </mesh>
      {Array.from({ length: divisions + 1 }, (_, i) => (
        <Box key={i} size={[0.07, height + 0.08, 0.08]} position={[-width / 2 + i * step, 0, 0.03]} material={mats.frame} />
      ))}
      <Box size={[width + 0.08, 0.07, 0.08]} position={[0, height / 2, 0.03]} material={mats.frame} />
      <Box size={[width + 0.08, 0.07, 0.08]} position={[0, -height / 2, 0.03]} material={mats.frame} />
    </group>
  );
}

function Tree({ position, scale = 1, mats, cypress = false }: { position: V3; scale?: number; mats: Mats; cypress?: boolean }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.7, 0]} material={mats.trunk}>
        <cylinderGeometry args={[0.09, 0.14, 1.4, 6]} />
      </mesh>
      {cypress ? (
        <mesh position={[0, 2.5, 0]} material={mats.leafDark}>
          <coneGeometry args={[0.7, 3.4, 7]} />
        </mesh>
      ) : (
        <>
          <mesh position={[0, 2.1, 0]} material={mats.leaf}>
            <icosahedronGeometry args={[1.15, 0]} />
          </mesh>
          <mesh position={[0.45, 2.75, 0.2]} material={mats.leafDark}>
            <icosahedronGeometry args={[0.7, 0]} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function House({ refs, lowDetail }: { refs: HouseRefs; lowDetail: boolean }) {
  const mats = useMaterials(refs);

  return (
    <group>
      {/* terrace plinth and path */}
      <Box size={[17, 0.24, 11.5]} position={[0, 0.12, 0.6]} material={mats.terrace} />
      {[6.9, 7.9, 8.9].map((z) => (
        <Box key={z} size={[1.3, 0.06, 0.6]} position={[3.1, 0.03, z]} material={mats.terrace} />
      ))}

      {/* ---------- ground floor: dark stone volume ---------- */}
      <Box size={[9, 3, 6]} position={[-0.5, 1.74, -0.5]} material={mats.stone} />
      <Glazing width={6.4} height={2.5} position={[-1.55, 1.62, 2.51]} mats={mats} pane={mats.window} divisions={4} />
      <Glazing width={3.4} height={2.2} position={[-5.01, 1.6, -0.6]} mats={mats} pane={mats.window} divisions={2} axis="x" />
      {/* entrance door with violet light line */}
      <Box size={[1.15, 2.4, 0.08]} position={[3.05, 1.44, 2.53]} material={mats.frame} />
      <Box size={[0.06, 2.4, 0.1]} position={[2.42, 1.44, 2.55]} material={mats.door} />
      <Box size={[0.06, 2.4, 0.1]} position={[3.68, 1.44, 2.55]} material={mats.door} />
      <Box size={[1.32, 0.06, 0.1]} position={[3.05, 2.66, 2.55]} material={mats.door} />
      <pointLight ref={reg(refs.doorLights)} position={[3.05, 2.2, 3.4]} color="#8b5cf6" distance={6} decay={2} />

      {/* ---------- upper floor: light rendered volume, cantilevered ---------- */}
      <Box size={[10, 2.8, 6]} position={[1, 4.64, 0.3]} material={mats.render} />
      <Glazing width={8.2} height={1.3} position={[1.2, 4.7, 3.31]} mats={mats} pane={mats.window} divisions={6} />
      <Glazing width={3.2} height={1.5} position={[6.01, 4.6, 0.6]} mats={mats} pane={mats.bedroom} divisions={2} axis="x" />
      {/* soffit LED under the cantilever and roof edge */}
      <Box size={[2, 0.05, 6]} position={[5, 3.22, 0.3]} material={mats.led} />
      <Box size={[10.7, 0.05, 0.05]} position={[1, 6.02, 3.66]} material={mats.led} />
      <Box size={[0.05, 0.05, 6.7]} position={[6.36, 6.02, 0.3]} material={mats.led} />

      {/* roof slab and solar array */}
      <Box size={[10.8, 0.22, 6.8]} position={[1, 6.15, 0.3]} material={mats.slab} />
      {[-1.6, 0.2].map((z) =>
        [-2.6, -0.8, 1, 2.8].map((x) => (
          <Box key={`${x}${z}`} size={[1.65, 0.05, 1.05]} position={[x + 0.6, 6.55, z]} rotation={[-0.38, 0, 0]} material={mats.solar} />
        )),
      )}

      {/* ---------- studio with mono-pitch roof ---------- */}
      <Box size={[3.6, 2.6, 5]} position={[-7.1, 1.54, -0.8]} material={mats.stone} />
      <Box size={[4.3, 0.2, 5.7]} position={[-7.1, 3.12, -0.8]} rotation={[0, 0, 0.2]} material={mats.slab} />
      <Box size={[2.6, 2, 0.06]} position={[-7.1, 1.24, 1.72]} material={mats.garage} />
      {Array.from({ length: 5 }, (_, i) => (
        <Box key={i} size={[2.6, 0.02, 0.07]} position={[-7.1, 0.4 + i * 0.4, 1.76]} material={mats.frame} />
      ))}
      <Box size={[2.7, 0.05, 0.05]} position={[-7.1, 2.32, 1.78]} material={mats.security} />

      {/* ---------- pool ---------- */}
      <Box size={[6.4, 0.08, 2.6]} position={[-2.4, 0.22, 4.7]} material={mats.slab} />
      <mesh position={[-2.4, 0.27, 4.7]} rotation={[-Math.PI / 2, 0, 0]} material={mats.pool}>
        <planeGeometry args={[6, 2.2]} />
      </mesh>
      <pointLight ref={reg(refs.poolLights)} position={[-2.4, 1, 4.7]} color="#22d3ee" distance={7} decay={2} />

      {/* perimeter security light bars */}
      {[-6, 6.5].map((x) => (
        <Box key={x} size={[0.08, 0.5, 0.08]} position={[x, 0.49, 6.2]} material={mats.security} />
      ))}

      {/* garden bollards along the path */}
      {[6.4, 8.4, 10.2].flatMap((z) => [2.1, 4.1].map((x) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.3, 0]} material={mats.frame}>
            <cylinderGeometry args={[0.07, 0.07, 0.6, 8]} />
          </mesh>
          <mesh position={[0, 0.62, 0]} material={mats.garden}>
            <cylinderGeometry args={[0.08, 0.08, 0.08, 8]} />
          </mesh>
        </group>
      )))}

      {/* interior light spill on the terrace */}
      <pointLight ref={reg(refs.interiorLights)} position={[-3, 1.8, 3.6]} color="#ffc583" distance={9} decay={2} />
      <pointLight ref={reg(refs.interiorLights)} position={[0.6, 1.8, 3.6]} color="#ffc583" distance={9} decay={2} />
      <pointLight ref={reg(refs.interiorLights)} position={[1.2, 4.8, 4.4]} color="#ffc583" distance={8} decay={2} />
      <pointLight ref={reg(refs.bedroomLights)} position={[7, 4.6, 0.6]} color="#ffb36b" distance={6} decay={2} />
      {!lowDetail && (
        <>
          <pointLight ref={reg(refs.ledLights)} position={[1, 5.6, 4.3]} color="#22d3ee" distance={7} decay={2} />
          <pointLight ref={reg(refs.ledLights)} position={[5, 2.6, 1]} color="#22d3ee" distance={6} decay={2} />
        </>
      )}

      {/* trees */}
      <Tree position={[-11, 0, 3.5]} mats={mats} />
      <Tree position={[-10.5, 0, -4.8]} scale={1.2} mats={mats} cypress />
      <Tree position={[9.5, 0, 3.8]} mats={mats} scale={0.9} />
      <Tree position={[9, 0, -3.5]} mats={mats} cypress scale={1.1} />
      {!lowDetail && (
        <>
          <Tree position={[4.5, 0, -6.2]} mats={mats} scale={1.3} />
          <Tree position={[-4, 0, -6.5]} mats={mats} cypress />
        </>
      )}
    </group>
  );
}
