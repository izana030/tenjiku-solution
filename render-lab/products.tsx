/* Product models for the Smart Home catalogue renders (development only). */
import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { labelTexture, type ProductMats } from './kit';

type V3 = [number, number, number];

export interface ProductShot {
  camera: V3;
  target: V3;
  fov?: number;
  floorY?: number;
  shadowScale?: number;
  Model: (p: { m: ProductMats }) => React.JSX.Element;
}

function Display({ lines, w, h, p, r, bg = '#04060a' }: { lines: Parameters<typeof labelTexture>[0]; w: number; h: number; p: V3; r?: V3; bg?: string }) {
  const tex = useMemo(() => labelTexture(lines, 512, Math.round((512 * h) / w), bg), [lines, w, h, bg]);
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={1.1} roughness={0.2} toneMapped={false} />
    </mesh>
  );
}

/* 1 — Halo pendant: brushed ring with warm diffuser, three cables to a ceiling canopy */
export function Pendant({ m }: { m: ProductMats }) {
  return (
    <group position={[0, 1.15, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={m.aluminium} castShadow>
        <torusGeometry args={[0.95, 0.09, 32, 128]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} material={m.diffuser}>
        <torusGeometry args={[0.95, 0.055, 16, 128]} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        const x = Math.cos(a) * 0.95;
        const z = Math.sin(a) * 0.95;
        const top = new THREE.Vector3(0, 1.6, 0);
        const bottom = new THREE.Vector3(x, 0.05, z);
        const mid = top.clone().add(bottom).multiplyScalar(0.5);
        const len = top.distanceTo(bottom);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bottom).normalize());
        return (
          <mesh key={i} position={mid} quaternion={q} material={m.darkAlu}>
            <cylinderGeometry args={[0.006, 0.006, len, 6]} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.62, 0]} material={m.aluminium} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.06, 48]} />
      </mesh>
      <pointLight position={[0, -0.4, 0]} intensity={4} color="#ffcf8f" distance={3} />
    </group>
  );
}

/* 2 — Ribbon LED strip: aluminium channel with diffuser, end caps and driver */
function Strip({ m }: { m: ProductMats }) {
  return (
    <group position={[0, 0.12, 0]} rotation={[0, -0.5, 0]}>
      <RoundedBox args={[3, 0.14, 0.24]} radius={0.03} smoothness={3} material={m.aluminium} castShadow />
      <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.diffuser}>
        <planeGeometry args={[2.9, 0.16]} />
      </mesh>
      <RoundedBox args={[0.05, 0.16, 0.26]} radius={0.015} position={[1.52, 0, 0]} material={m.graphite} />
      <RoundedBox args={[0.05, 0.16, 0.26]} radius={0.015} position={[-1.52, 0, 0]} material={m.graphite} />
      <mesh position={[1.75, -0.05, 0.25]} rotation={[0, 0, Math.PI / 2]} material={m.rubber}>
        <cylinderGeometry args={[0.025, 0.025, 0.5, 12]} />
      </mesh>
      <RoundedBox args={[0.7, 0.16, 0.36]} radius={0.05} smoothness={3} position={[2.2, 0.0, 0.55]} material={m.graphite} castShadow />
      <mesh position={[2.0, 0.085, 0.55]} material={m.cyanLed}>
        <sphereGeometry args={[0.02, 12, 8]} />
      </mesh>
      <pointLight position={[0, 0.6, 0.2]} intensity={2.5} color="#ffd9a0" distance={2.5} />
    </group>
  );
}

/* 3 — Scene switch: glass-front square plate with four keys */
function Switch({ m }: { m: ProductMats }) {
  return (
    <group position={[0, 0.72, 0]} rotation={[-0.05, -0.45, 0]}>
      <RoundedBox args={[1.4, 1.4, 0.16]} radius={0.12} smoothness={4} material={m.whitePoly} castShadow />
      {[-0.32, 0.32].flatMap((x) =>
        [-0.32, 0.32].map((y) => (
          <RoundedBox key={`${x}${y}`} args={[0.58, 0.58, 0.04]} radius={0.06} smoothness={3} position={[x, y, 0.09]} material={m.whiteMatte} />
        )),
      )}
      <mesh position={[-0.32, 0.32, 0.115]} material={m.violetLed}>
        <circleGeometry args={[0.025, 16]} />
      </mesh>
    </group>
  );
}

/* 4 — Core thermostat: brushed bezel, black glass face with progress arc */
export function Thermostat({ m, blank = false }: { m: ProductMats; blank?: boolean }) {
  const arc = useMemo(() => new THREE.RingGeometry(0.66, 0.7, 96, 1, Math.PI * 1.25 - Math.PI * 1.33, Math.PI * 1.33 * 0.55), []);
  return (
    <group position={[0, 0.97, 0]} rotation={[-0.04, -0.38, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={m.aluminium} castShadow>
        <cylinderGeometry args={[0.95, 0.95, 0.32, 96]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.165]} material={m.blackGlass}>
        <cylinderGeometry args={[0.82, 0.82, 0.02, 96]} />
      </mesh>
      {!blank && <mesh geometry={arc} position={[0, 0, 0.178]} material={m.violetLed} />}
      {!blank && (
        <Display lines={[{ text: '22°', size: 190, color: '#f1f5f9', weight: 300, y: 250 }, { text: 'HEATING', size: 34, color: '#b79cff', weight: 600, y: 390 }]} w={1} h={1} p={[0, 0, 0.18]} bg="rgba(0,0,0,0)" />
      )}
    </group>
  );
}

/* 5 — Radiator valve: ribbed white body with display on a chrome stub */
function Valve({ m }: { m: ProductMats }) {
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) {
      const y = i * 0.04;
      const rib = i > 4 && i < 30 ? 0.012 * Math.sin(i * 1.6) : 0;
      pts.push(new THREE.Vector2(0.42 + rib - (i > 36 ? (i - 36) * 0.03 : 0), y));
    }
    pts.push(new THREE.Vector2(0, 1.6));
    return new THREE.LatheGeometry(pts, 96);
  }, []);
  return (
    <group position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <group position={[0.9, 0.2, 0]}>
        <mesh geometry={body} material={m.whitePoly} castShadow />
        <Display lines={[{ text: '21.5°', size: 120, color: '#f1f5f9', weight: 400, y: 150 }]} w={0.42} h={0.25} p={[0, 0.8, 0.43]} r={[0, 0, -Math.PI / 2]} />
      </group>
      <mesh position={[0.45, 0.2, 0]} material={m.chrome} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.5, 48]} />
      </mesh>
      <mesh position={[0.15, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} material={m.chrome} castShadow>
        <cylinderGeometry args={[0.12, 0.12, 1.2, 48]} />
      </mesh>
    </group>
  );
}

/* 6 — Flux energy meter: DIN-rail module with live display */
export function Meter({ m }: { m: ProductMats }) {
  return (
    <group position={[0, 0.86, 0]} rotation={[0, -0.45, 0]}>
      <mesh position={[0, 0, -0.32]} material={m.aluminium}>
        <boxGeometry args={[4, 0.36, 0.06]} />
      </mesh>
      <RoundedBox args={[1.2, 1.7, 0.6]} radius={0.06} smoothness={3} material={m.whitePoly} castShadow />
      <RoundedBox args={[0.9, 0.9, 0.12]} radius={0.04} position={[0, 0.15, 0.3]} material={m.graphite} />
      <Display
        lines={[
          { text: '1.24', size: 150, color: '#22d3ee', weight: 300, y: 210 },
          { text: 'kW  ·  LIVE', size: 40, color: '#a3b0c2', weight: 600, y: 340 },
        ]}
        w={0.78}
        h={0.62}
        p={[0, 0.17, 0.365]}
      />
      {[-0.35, 0, 0.35].map((x) => (
        <mesh key={x} position={[x, -0.68, 0.31]} material={m.brass}>
          <cylinderGeometry args={[0.05, 0.05, 0.04, 16]} />
        </mesh>
      ))}
      <mesh position={[0.45, -0.45, 0.31]} material={m.greenLed}>
        <sphereGeometry args={[0.025, 12, 8]} />
      </mesh>
      <RoundedBox args={[0.55, 1.7, 0.6]} radius={0.06} position={[-1.0, 0, 0]} material={m.whiteMatte} castShadow />
      <RoundedBox args={[0.55, 1.7, 0.6]} radius={0.06} position={[1.0, 0, 0]} material={m.whiteMatte} castShadow />
    </group>
  );
}

/* 7 — Smart plug: Schuko adapter with LED ring */
export function Plug({ m }: { m: ProductMats }) {
  return (
    <group position={[0, 0.63, 0]} rotation={[0, -0.5, 0]}>
      <RoundedBox args={[1.25, 1.25, 0.9]} radius={0.28} smoothness={5} material={m.whitePoly} castShadow />
      <mesh position={[0, 0, 0.455]} material={m.whiteMatte}>
        <circleGeometry args={[0.44, 64]} />
      </mesh>
      <mesh position={[0, 0, 0.452]} material={m.cyanLed}>
        <ringGeometry args={[0.46, 0.49, 64]} />
      </mesh>
      {[-0.19, 0.19].map((x) => (
        <mesh key={x} position={[x, 0, 0.457]}>
          <circleGeometry args={[0.05, 24]} />
          <meshStandardMaterial color="#0c0d10" />
        </mesh>
      ))}
      {[0.4, -0.4].map((y) => (
        <mesh key={y} position={[0, y, 0.456]} material={m.chrome}>
          <planeGeometry args={[0.14, 0.05]} />
        </mesh>
      ))}
    </group>
  );
}

/* 8 — Solar gateway: anodised enclosure, antennas, status LEDs, mini panel */
function Solar({ m }: { m: ProductMats }) {
  return (
    <group position={[0, 0, 0]} rotation={[0, -0.5, 0]}>
      <group position={[-0.6, 0.55, 0]}>
        <RoundedBox args={[1.5, 1.1, 0.5]} radius={0.08} smoothness={3} material={m.darkAlu} castShadow />
        {[-0.4, 0.4].map((x) => (
          <mesh key={x} position={[x, 0.95, -0.1]} material={m.rubber} castShadow>
            <cylinderGeometry args={[0.035, 0.045, 0.8, 16]} />
          </mesh>
        ))}
        {[m.greenLed, m.cyanLed, m.greenLed].map((mat, i) => (
          <mesh key={i} position={[-0.45 + i * 0.18, -0.3, 0.255]} material={mat}>
            <circleGeometry args={[0.03, 16]} />
          </mesh>
        ))}
        <Display lines={[{ text: 'TENJIKU', size: 60, color: '#d9dde6', weight: 600, y: 64 }]} w={0.6} h={0.15} p={[0.3, 0.25, 0.256]} bg="rgba(0,0,0,0)" />
      </group>
      <group position={[1.2, 0.5, -0.4]} rotation={[-0.5, 0, 0]}>
        <mesh material={m.aluminium} castShadow>
          <boxGeometry args={[1.6, 1.0, 0.06]} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[1.5, 0.9]} />
          <meshPhysicalMaterial color="#0e1d4a" metalness={0.6} roughness={0.15} clearcoat={1} />
        </mesh>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} position={[-0.6 + i * 0.3, 0, 0.034]}>
            <planeGeometry args={[0.008, 0.9]} />
            <meshStandardMaterial color="#9aa6c4" />
          </mesh>
        ))}
      </group>
      <mesh position={[1.2, 0.2, -0.65]} material={m.darkAlu}>
        <boxGeometry args={[0.06, 0.5, 0.06]} />
      </mesh>
    </group>
  );
}

/* 9 — Motion sensor: rounded body with faceted fresnel dome */
export function Motion({ m }: { m: ProductMats }) {
  return (
    <group position={[0, 0.5, 0]} rotation={[0, -0.5, 0]}>
      <RoundedBox args={[1, 1, 0.7]} radius={0.22} smoothness={5} material={m.whitePoly} castShadow />
      <mesh position={[0, 0.05, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[0.34, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#f7f8fa" roughness={0.35} clearcoat={1} flatShading />
      </mesh>

      <mesh position={[0.3, -0.33, 0.36]} material={m.cyanLed}>
        <circleGeometry args={[0.02, 12]} />
      </mesh>
    </group>
  );
}

/* 10 — Door/window contact: sensor and magnet on a window frame */
export function Contact({ m }: { m: ProductMats }) {
  return (
    <group position={[0, 0.55, 0]} rotation={[0, -0.5, 0]}>
      
      <RoundedBox args={[0.34, 1.1, 0.26]} radius={0.08} smoothness={4} position={[-0.2, 0.2, 0.03]} material={m.whitePoly} castShadow />
      <RoundedBox args={[0.3, 0.5, 0.22]} radius={0.07} smoothness={4} position={[0.38, 0.2, 0.01]} material={m.whitePoly} castShadow />
      <mesh position={[-0.2, 0.62, 0.162]} material={m.violetLed}>
        <circleGeometry args={[0.022, 12]} />
      </mesh>
    </group>
  );
}

/* 11 — Air quality sensor: fabric-wrapped column with display */
function Air({ m }: { m: ProductMats }) {
  return (
    <group position={[0, 0, 0]} rotation={[0, -0.3, 0]}>
      <mesh position={[0, 0.85, 0]} material={m.fabricMesh} castShadow>
        <cylinderGeometry args={[0.55, 0.6, 1.4, 96]} />
      </mesh>
      <mesh position={[0, 1.62, 0]} material={m.whitePoly} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.16, 96]} />
      </mesh>
      <mesh position={[0, 0.08, 0]} material={m.whitePoly} castShadow>
        <cylinderGeometry args={[0.6, 0.6, 0.16, 96]} />
      </mesh>
      <mesh position={[0, 1.705, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.blackGlass}>
        <circleGeometry args={[0.42, 64]} />
      </mesh>
      <Display
        lines={[
          { text: '640', size: 150, color: '#4ade80', weight: 300, y: 220 },
          { text: 'ppm CO₂', size: 44, color: '#a3b0c2', weight: 600, y: 350 },
        ]}
        w={0.6}
        h={0.6}
        p={[0, 1.708, 0]}
        r={[-Math.PI / 2, 0, 0]}
      />
    </group>
  );
}

/* 12 — Water leak sensor: puck with contact pins on a tile floor */
function Leak({ m }: { m: ProductMats }) {
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.2, 0]} material={m.whitePoly} castShadow>
        <cylinderGeometry args={[0.75, 0.82, 0.36, 96]} />
      </mesh>
      <mesh position={[0, 0.385, 0]} material={m.whiteMatte}>
        <cylinderGeometry args={[0.6, 0.6, 0.02, 96]} />
      </mesh>
      <mesh position={[0, 0.397, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.cyanLed}>
        <ringGeometry args={[0.2, 0.23, 48]} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.62, 0.02, Math.sin(a) * 0.62]} material={m.chrome}>
            <cylinderGeometry args={[0.04, 0.04, 0.05, 16]} />
          </mesh>
        );
      })}
    </group>
  );
}

const front: Pick<ProductShot, 'camera' | 'target'> = { camera: [2.2, 1.6, 4.2], target: [0, 0.85, 0] };

export const PRODUCTS: Record<string, ProductShot> = {
  'halo-pendant': { camera: [3, 1.0, 4.6], target: [0, 1.55, 0], Model: Pendant, shadowScale: 5 },
  'ribbon-strip': { camera: [2.6, 2.2, 4.4], target: [0.6, 0.2, 0.2], Model: Strip, shadowScale: 8 },
  'scene-switch': { ...front, Model: Switch },
  'core-thermostat': { camera: [1.9, 1.3, 3.9], target: [0, 1, 0], Model: Thermostat },
  'radiator-valve': { camera: [2.2, 1.8, 3.8], target: [0, 0.75, 0], Model: Valve },
  'flux-meter': { camera: [2.4, 1.5, 4.6], target: [0, 1, 0], Model: Meter },
  'smart-plug': { ...front, Model: Plug },
  'solar-monitor': { camera: [2.4, 2.2, 4.6], target: [0.2, 0.7, 0], Model: Solar },
  'motion-sensor': { camera: [1.8, 1.4, 3.4], target: [0, 0.75, 0], Model: Motion },
  'contact-sensor': { camera: [2.1, 1.4, 3.6], target: [0.1, 0.75, 0], Model: Contact },
  'air-sensor': { camera: [2.2, 2.3, 3.6], target: [0, 0.9, 0], Model: Air },
  'leak-sensor': { camera: [1.9, 1.9, 2.9], target: [0.2, 0.2, 0], Model: Leak, shadowScale: 4 },
};
