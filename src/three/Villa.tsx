import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { VillaRefs } from './villaRefs';
import { concrete, deckPlanks, grass, plaster, poolTiles, stoneTiles, waterNormal, woodSlats } from './textures';

/*
 * Procedural luxury villa authored for this project (no external models).
 * Units are metres; the main façade faces +Z. Ground level is y = 0.
 */

type V3 = [number, number, number];

const reg =
  <T,>(list: T[]) =>
  (obj: T | null) => {
    if (obj && !list.includes(obj)) list.push(obj);
  };

function useMats(refs: VillaRefs) {
  return useMemo(() => {
    const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
    const glow = (color: string, emissive: string, toneMapped = true) => {
      const m = std({ color, emissive, emissiveIntensity: 1, roughness: 0.5 });
      m.toneMapped = toneMapped;
      return m;
    };
    const water = std({
      color: '#0b5a70',
      emissive: '#1ab3d1',
      emissiveIntensity: 0.9,
      roughness: 0.06,
      metalness: 0.2,
      normalMap: waterNormal(),
      normalScale: new THREE.Vector2(0.35, 0.35),
      transparent: true,
      opacity: 0.93,
    });
    const m = {
      concrete: std({ map: concrete([1.6, 1]), roughness: 0.92 }),
      plaster: std({ map: plaster([4, 4]), roughness: 0.86 }),
      slab: std({ color: '#cdc8bf', roughness: 0.82 }),
      fascia: std({ color: '#2a2d33', roughness: 0.5, metalness: 0.6 }),
      slats: std({ map: woodSlats([5, 1.4]), roughness: 0.72 }),
      slatsSide: std({ map: woodSlats([3.5, 1.4]), roughness: 0.72 }),
      soffitWood: std({ map: woodSlats([3, 2]), roughness: 0.75 }),
      deck: std({ map: deckPlanks([3, 2]), roughness: 0.82 }),
      stone: std({ map: stoneTiles([6, 4]), roughness: 0.9 }),
      lawn: std({ map: grass([22, 22]), roughness: 1 }),
      frame: std({ color: '#16181c', roughness: 0.35, metalness: 0.85 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#9fb6c9',
        roughness: 0.04,
        metalness: 0.1,
        transparent: true,
        opacity: 0.2,
        envMapIntensity: 1.6,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      railGlass: new THREE.MeshPhysicalMaterial({ color: '#b9d2e2', roughness: 0.05, transparent: true, opacity: 0.14, depthWrite: false }),
      coping: std({ color: '#d9d4c9', roughness: 0.7 }),
      poolTile: std({ map: poolTiles([6, 1]), roughness: 0.3, emissive: '#0b6a80', emissiveIntensity: 0.25 }),
      water,
      floorWood: std({ map: deckPlanks([2, 2]), roughness: 0.55, color: '#d9c2a5' }),
      fabric: std({ color: '#c8c0b4', roughness: 0.95 }),
      fabricDark: std({ color: '#3b3f46', roughness: 0.95 }),
      stoneTop: std({ color: '#ece9e3', roughness: 0.35 }),
      walnut: std({ color: '#5a3a26', roughness: 0.6 }),
      trunk: std({ color: '#4a3d31', roughness: 1 }),
      olive: std({ color: '#5f7d60', roughness: 0.9 }),
      oliveDark: std({ color: '#4a6650', roughness: 0.9 }),
      cypress: std({ color: '#203a2c', roughness: 0.95 }),
      hedge: std({ color: '#2c4a33', roughness: 0.95 }),
      grassBlade: std({ color: '#7d8b5a', roughness: 0.9 }),
      planter: std({ color: '#3a3b3e', roughness: 0.6, metalness: 0.4 }),
      solar: std({ color: '#121f3f', roughness: 0.22, metalness: 0.8 }),
      distant: new THREE.MeshBasicMaterial({ color: '#0c1124' }),
      interiorWall: glow('#d9b48a', '#ffc98d'),
      pendant: glow('#ffe2b8', '#ffd29a', false),
      bedroomWall: glow('#caa27a', '#ffb877'),
      soffitDisc: glow('#fff3dc', '#fff0d0', false),
      garden: glow('#f8e2b5', '#ffd9a0', false),
      led: glow('#0e3440', '#22d3ee', false),
      security: glow('#0e3440', '#22d3ee', false),
      door: glow('#1b1230', '#8b5cf6', false),
    };
    reg(refs.interiorMats)(m.interiorWall);
    reg(refs.interiorMats)(m.pendant);
    reg(refs.bedroomMats)(m.bedroomWall);
    reg(refs.soffitMats)(m.soffitDisc);
    reg(refs.gardenMats)(m.garden);
    reg(refs.poolMats)(m.water);
    reg(refs.poolMats)(m.poolTile);
    reg(refs.ledMats)(m.led);
    reg(refs.securityMats)(m.security);
    reg(refs.doorMats)(m.door);
    return m;
  }, [refs]);
}

type Mats = ReturnType<typeof useMats>;

/** Spot light whose target is placed in world space once (static scene). */
function Spot({ list, target, ...props }: { list: THREE.SpotLight[]; target: V3; position: V3; angle: number; penumbra: number; distance: number; decay: number; color: string }) {
  const ref = useRef<THREE.SpotLight>(null);
  useLayoutEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.target.position.set(...target);
    l.target.updateMatrixWorld();
    if (!list.includes(l)) list.push(l);
  }, [list, target]);
  return <spotLight ref={ref} intensity={0} {...props} />;
}

function B({ s, p, m, r, cast = true, receive = true }: { s: V3; p: V3; m: THREE.Material; r?: V3; cast?: boolean; receive?: boolean }) {
  return (
    <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow={receive}>
      <boxGeometry args={s} />
    </mesh>
  );
}

/** Floor-to-ceiling glazing: glass sheet, slim black mullions and transoms. */
function Glazing({ w, h, p, axis = 'z', panes, mats }: { w: number; h: number; p: V3; axis?: 'z' | 'x'; panes: number; mats: Mats }) {
  const rot: V3 = axis === 'z' ? [0, 0, 0] : [0, Math.PI / 2, 0];
  const step = w / panes;
  return (
    <group position={p} rotation={rot}>
      <mesh material={mats.glass} renderOrder={2}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {Array.from({ length: panes + 1 }, (_, i) => (
        <B key={i} s={[0.06, h, 0.09]} p={[-w / 2 + i * step, 0, 0]} m={mats.frame} receive={false} />
      ))}
      <B s={[w + 0.06, 0.08, 0.1]} p={[0, h / 2, 0]} m={mats.frame} receive={false} />
      <B s={[w + 0.06, 0.08, 0.1]} p={[0, -h / 2, 0]} m={mats.frame} receive={false} />
    </group>
  );
}

function GlassRail({ length, p, axis = 'x', mats }: { length: number; p: V3; axis?: 'x' | 'z'; mats: Mats }) {
  const rot: V3 = axis === 'x' ? [0, 0, 0] : [0, Math.PI / 2, 0];
  return (
    <group position={p} rotation={rot}>
      <mesh position={[0, 0.5, 0]} material={mats.railGlass} renderOrder={2}>
        <planeGeometry args={[length, 1]} />
      </mesh>
      <B s={[length, 0.05, 0.06]} p={[0, 1.02, 0]} m={mats.frame} />
      <B s={[length, 0.06, 0.08]} p={[0, 0.03, 0]} m={mats.frame} />
    </group>
  );
}

/** Living pavilion interior visible through the glass. */
function LivingInterior({ mats, refs }: { mats: Mats; refs: VillaRefs }) {
  return (
    <group>
      <B s={[9.6, 0.04, 7.2]} p={[-3, 0.22, -0.3]} m={mats.floorWood} cast={false} />
      {/* warm timber back wall and kitchen wall */}
      <B s={[9.6, 3.1, 0.1]} p={[-3, 1.8, -3.85]} m={mats.interiorWall} cast={false} />
      {/* rug, sofa, coffee table, armchair */}
      <B s={[3.6, 0.02, 2.4]} p={[-5, 0.25, 0.8]} m={mats.fabricDark} cast={false} />
      <RoundedBox args={[3, 0.45, 1]} radius={0.12} smoothness={3} position={[-5, 0.48, -0.2]} material={mats.fabric} castShadow />
      <RoundedBox args={[3, 0.5, 0.25]} radius={0.1} smoothness={3} position={[-5, 0.85, -0.62]} material={mats.fabric} castShadow />
      <RoundedBox args={[1.4, 0.32, 0.8]} radius={0.06} smoothness={2} position={[-5, 0.4, 1.2]} material={mats.walnut} castShadow />
      <RoundedBox args={[0.9, 0.7, 0.9]} radius={0.15} smoothness={3} position={[-2.9, 0.58, 1.1]} material={mats.fabricDark} castShadow />
      {/* kitchen island with stone top and bar stools */}
      <B s={[2.8, 0.9, 0.9]} p={[0, 0.67, -1.6]} m={mats.walnut} />
      <B s={[2.9, 0.06, 1]} p={[0, 1.15, -1.6]} m={mats.stoneTop} />
      {[-0.8, 0, 0.8].map((x) => (
        <mesh key={x} position={[x, 0.55, -0.8]} material={mats.frame} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.06, 16]} />
        </mesh>
      ))}
      {/* pendants */}
      {[-0.8, 0, 0.8].map((x) => (
        <group key={x} position={[x, 2.5, -1.6]}>
          <B s={[0.01, 0.8, 0.01]} p={[0, 0.5, 0]} m={mats.frame} cast={false} />
          <mesh material={mats.pendant}>
            <sphereGeometry args={[0.14, 16, 12]} />
          </mesh>
        </group>
      ))}
      <pointLight ref={reg(refs.interiorLights)} position={[-4.5, 2.6, 0.5]} color="#ffc583" distance={10} decay={2} />
      <pointLight ref={reg(refs.interiorLights)} position={[0, 2.4, -1]} color="#ffc583" distance={9} decay={2} />
    </group>
  );
}

function Olive({ p, s = 1, mats }: { p: V3; s?: number; mats: Mats }) {
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      // smooth, low-frequency bulges instead of per-vertex spikes
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const k = 1 + 0.12 * Math.sin(x * 2.1 + z * 1.3) * Math.cos(y * 1.7);
      pos.setXYZ(i, x * k, y * k * 0.78, z * k);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const trunk = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.15, 0.9, 0.05), new THREE.Vector3(-0.1, 1.8, 0.1), new THREE.Vector3(0.1, 2.4, 0)]),
        12,
        0.14,
        6,
      ),
    [],
  );
  const blobs: [V3, number, THREE.Material][] = [
    [[0, 2.9, 0], 1.1, mats.olive],
    [[0.9, 2.6, 0.3], 0.8, mats.oliveDark],
    [[-0.8, 2.7, -0.2], 0.85, mats.olive],
    [[0.2, 3.4, -0.5], 0.75, mats.oliveDark],
    [[-0.3, 2.5, 0.8], 0.7, mats.olive],
  ];
  return (
    <group position={p} scale={s}>
      <mesh geometry={trunk} material={mats.trunk} castShadow />
      {blobs.map(([bp, r, m], i) => (
        <mesh key={i} geometry={geo} position={bp} scale={r} material={m} castShadow receiveShadow />
      ))}
    </group>
  );
}

function Cypress({ p, s = 1, mats }: { p: V3; s?: number; mats: Mats }) {
  const geo = useMemo(() => {
    const pts = [
      [0, 0],
      [0.32, 0.4],
      [0.48, 1.4],
      [0.5, 2.6],
      [0.4, 3.8],
      [0.2, 4.8],
      [0, 5.3],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 10);
  }, []);
  return <mesh geometry={geo} position={p} scale={s} material={mats.cypress} castShadow receiveShadow />;
}

/** Ornamental grass clumps as one instanced mesh. */
function Grasses({ spots, mats }: { spots: V3[]; mats: Mats }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const perClump = 9;
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const d = new THREE.Object3D();
    let i = 0;
    spots.forEach(([x, , z], c) => {
      for (let b = 0; b < perClump; b++) {
        const a = (b / perClump) * Math.PI * 2 + c;
        d.position.set(x + Math.cos(a) * 0.12, 0.35, z + Math.sin(a) * 0.12);
        d.rotation.set(Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35);
        d.scale.set(1, 0.8 + ((b * 7) % 5) * 0.08, 1);
        d.updateMatrix();
        mesh.setMatrixAt(i++, d.matrix);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [spots]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, spots.length * perClump]} material={mats.grassBlade}>
      <coneGeometry args={[0.04, 0.75, 4]} />
    </instancedMesh>
  );
}

/** Dark tree line on the horizon for depth. */
function DistantTrees({ mats }: { mats: Mats }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 70;
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const d = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 46 + ((i * 37) % 9);
      const h = 3 + ((i * 53) % 4);
      d.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
      d.scale.set(1.2 + ((i * 17) % 4) * 0.3, h, 1.2);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} material={mats.distant}>
      <coneGeometry args={[1, 1, 7]} />
    </instancedMesh>
  );
}

export function Villa({ refs, lowDetail, animateWater }: { refs: VillaRefs; lowDetail: boolean; animateWater: boolean }) {
  const mats = useMats(refs);

  const waterRef = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (!animateWater || !waterRef.current) return;
    const n = (waterRef.current.material as THREE.MeshStandardMaterial).normalMap;
    if (n) {
      n.offset.x += dt * 0.02;
      n.offset.y += dt * 0.012;
    }
  });

  const grassSpots: V3[] = useMemo(
    () => [
      [-12.6, 0, 3.8], [-12.6, 0, 5.4], [-12.6, 0, 7], [-12.6, 0, 8.6],
      [5, 0, 5.2], [5.8, 0, 6.4], [5, 0, 7.6], [8.4, 0, 4], [9, 0, 1.8], [9.2, 0, -0.6],
      ...(lowDetail ? [] : ([[-9, 0, -6.3], [-6, 0, -6.3], [-3, 0, -6.3], [0, 0, -6.3]] as V3[])),
    ],
    [lowDetail],
  );

  return (
    <group>
      {/* ---------- site ---------- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.lawn} receiveShadow>
        <circleGeometry args={[110, 64]} />
      </mesh>
      <B s={[21, 0.16, 11]} p={[-1.5, 0.08, -1]} m={mats.stone} cast={false} />
      {/* stepping stones to the entrance */}
      {[5.6, 6.9, 8.2, 9.5, 10.8].map((z, i) => (
        <B key={z} s={[1.6, 0.06, 0.8]} p={[5.4 + (i % 2) * 0.15, 0.03, z]} m={mats.stone} cast={false} />
      ))}

      {/* ---------- deck around the sunken pool ---------- */}
      <B s={[1.5, 0.2, 5.5]} p={[-11.25, 0.1, 7.25]} m={mats.deck} cast={false} />
      <B s={[7.5, 0.2, 5.5]} p={[0.25, 0.1, 7.25]} m={mats.deck} cast={false} />
      <B s={[7, 0.2, 1.1]} p={[-7, 0.1, 9.45]} m={mats.deck} cast={false} />
      <B s={[7, 0.2, 1.1]} p={[-7, 0.1, 5.05]} m={mats.deck} cast={false} />
      {/* coping */}
      <B s={[7.4, 0.06, 0.25]} p={[-7, 0.22, 5.5]} m={mats.coping} cast={false} />
      <B s={[7.4, 0.06, 0.25]} p={[-7, 0.22, 9]} m={mats.coping} cast={false} />
      <B s={[0.25, 0.06, 3.75]} p={[-10.6, 0.22, 7.25]} m={mats.coping} cast={false} />
      <B s={[0.25, 0.06, 3.75]} p={[-3.4, 0.22, 7.25]} m={mats.coping} cast={false} />
      {/* basin walls and water */}
      <B s={[7, 1.4, 0.05]} p={[-7, -0.5, 5.62]} m={mats.poolTile} cast={false} />
      <B s={[7, 1.4, 0.05]} p={[-7, -0.5, 8.88]} m={mats.poolTile} cast={false} />
      <B s={[0.05, 1.4, 3.3]} p={[-10.48, -0.5, 7.25]} m={mats.poolTile} cast={false} />
      <B s={[0.05, 1.4, 3.3]} p={[-3.52, -0.5, 7.25]} m={mats.poolTile} cast={false} />
      <B s={[7, 0.05, 3.3]} p={[-7, -1.2, 7.25]} m={mats.poolTile} cast={false} />
      <mesh ref={waterRef} position={[-7, 0.08, 7.25]} rotation={[-Math.PI / 2, 0, 0]} material={mats.water} renderOrder={3}>
        <planeGeometry args={[7, 3.3]} />
      </mesh>
      <pointLight ref={reg(refs.poolLights)} position={[-7, -0.4, 7.25]} color="#22d3ee" distance={9} decay={2} />
      {/* loungers */}
      {[-9, -7.4].map((x) => (
        <group key={x} position={[x, 0.2, 10.2]}>
          <RoundedBox args={[0.7, 0.12, 1.9]} radius={0.04} position={[0, 0.3, 0]} material={mats.fabric} castShadow />
          <RoundedBox args={[0.7, 0.1, 0.7]} radius={0.04} position={[0, 0.5, -0.75]} rotation={[0.6, 0, 0]} material={mats.fabric} castShadow />
          <B s={[0.6, 0.24, 1.7]} p={[0, 0.12, 0]} m={mats.frame} />
        </group>
      ))}

      {/* ---------- pergola over the outdoor lounge ---------- */}
      <group position={[0.6, 0.2, 7]}>
        {[
          [-2.2, -2],
          [2.2, -2],
          [-2.2, 2],
          [2.2, 2],
        ].map(([x, z]) => (
          <B key={`${x}${z}`} s={[0.12, 2.7, 0.12]} p={[x, 1.35, z]} m={mats.frame} />
        ))}
        <B s={[4.6, 0.14, 0.14]} p={[0, 2.7, -2]} m={mats.frame} />
        <B s={[4.6, 0.14, 0.14]} p={[0, 2.7, 2]} m={mats.frame} />
        {Array.from({ length: 12 }, (_, i) => (
          <B key={i} s={[0.08, 0.22, 4.2]} p={[-2.1 + i * 0.38, 2.75, 0]} m={mats.soffitWood} r={[0, 0, 0.4]} />
        ))}
        <RoundedBox args={[2.6, 0.42, 0.9]} radius={0.1} position={[0, 0.3, -0.9]} material={mats.fabricDark} castShadow />
        <RoundedBox args={[1, 0.3, 1]} radius={0.06} position={[0, 0.2, 0.5]} material={mats.walnut} castShadow />
      </group>

      {/* ---------- feature wall in board-formed concrete ---------- */}
      <B s={[0.4, 3.9, 10.4]} p={[-8.5, 1.95, -0.4]} m={mats.concrete} />
      <B s={[13, 0.9, 0.35]} p={[-4, 0.45, -6.4]} m={mats.concrete} />

      {/* ---------- ground floor: glass living pavilion ---------- */}
      <B s={[10.2, 3.2, 0.3]} p={[-3, 1.8, -4.15]} m={mats.concrete} />
      <LivingInterior mats={mats} refs={refs} />
      <Glazing w={10} h={3.1} p={[-3.1, 1.8, 3.55]} panes={5} mats={mats} />
      <Glazing w={7.4} h={3.1} p={[2, 1.8, -0.3]} axis="x" panes={3} mats={mats} />
      {/* ground-floor roof = upper terrace */}
      <B s={[11.4, 0.32, 8.8]} p={[-3, 3.52, -0.2]} m={mats.slab} />
      <B s={[11.42, 0.12, 8.82]} p={[-3, 3.3, -0.2]} m={mats.fascia} cast={false} />
      <GlassRail length={5.2} p={[-5.8, 3.68, 4.15]} mats={mats} />
      <GlassRail length={8.6} p={[-8.62, 3.68, -0.15]} axis="z" mats={mats} />
      {[-7.6, -5.4].map((x) => (
        <group key={x} position={[x, 3.68, 3.4]}>
          <B s={[1.4, 0.5, 0.5]} p={[0, 0.25, 0]} m={mats.planter} />
          <mesh position={[0, 0.75, 0]} material={mats.hedge} castShadow>
            <sphereGeometry args={[0.55, 12, 10]} />
          </mesh>
        </group>
      ))}

      {/* ---------- entrance core under the cantilever ---------- */}
      <B s={[3.4, 3.2, 3]} p={[5.4, 1.8, -2.3]} m={mats.concrete} />
      <B s={[1.2, 2.6, 0.08]} p={[5.4, 1.5, -0.78]} m={mats.walnut} />
      <B s={[0.04, 1.2, 0.04]} p={[4.92, 1.5, -0.72]} m={mats.frame} />
      <B s={[0.05, 2.6, 0.1]} p={[4.76, 1.5, -0.74]} m={mats.door} cast={false} />
      <B s={[2, 0.12, 1.2]} p={[5.4, 0.22, -0.2]} m={mats.stone} cast={false} />

      {/* ---------- upper floor: timber-clad volume ---------- */}
      <group>
        <B s={[10.5, 3.1, 0.3]} p={[2.25, 5.23, -3.45]} m={mats.slatsSide} />
        <B s={[0.3, 3.1, 6.6]} p={[7.35, 5.23, -0.3]} m={mats.slatsSide} />
        <B s={[0.3, 3.1, 6.6]} p={[-2.85, 5.23, -0.3]} m={mats.slatsSide} />
        <B s={[3.4, 3.1, 0.3]} p={[5.8, 5.23, 2.85]} m={mats.slats} />
        <B s={[10.5, 0.3, 6.6]} p={[2.25, 3.82, -0.3]} m={mats.soffitWood} />
        {/* bedroom interior */}
        <B s={[6.8, 0.04, 6]} p={[0.7, 3.99, -0.3]} m={mats.floorWood} cast={false} />
        <B s={[6.8, 2.9, 0.1]} p={[0.7, 5.4, -3.2]} m={mats.bedroomWall} cast={false} />
        <RoundedBox args={[2.2, 0.5, 2.3]} radius={0.12} position={[0.8, 4.3, -1.9]} material={mats.fabric} castShadow />
        <B s={[2.4, 1, 0.12]} p={[0.8, 4.7, -3.05]} m={mats.walnut} />
        <pointLight ref={reg(refs.bedroomLights)} position={[0.8, 6, 0.6]} color="#ffb877" distance={8} decay={2} />
        <Glazing w={7.6} h={2.8} p={[0.25, 5.3, 2.85]} panes={4} mats={mats} />
        {/* narrow vertical window in the solid bay */}
        <mesh position={[6.6, 5.3, 3.01]} material={mats.bedroomWall}>
          <planeGeometry args={[0.5, 2.4]} />
        </mesh>
        {/* roof slab with fascia and cyan accent line */}
        <B s={[11.6, 0.34, 7.8]} p={[2.25, 6.95, -0.2]} m={mats.slab} />
        <B s={[11.62, 0.1, 7.82]} p={[2.25, 6.75, -0.2]} m={mats.fascia} cast={false} />
        <B s={[11.2, 0.03, 0.04]} p={[2.25, 6.69, 3.6]} m={mats.led} cast={false} />
        {/* solar array, low tilt behind the parapet */}
        {[-1.6, 0.4].map((z) =>
          [-1.5, 0.5, 2.5, 4.5].map((x) => (
            <B key={`${x}${z}`} s={[1.8, 0.05, 1.1]} p={[x + 0.6, 7.3, z]} r={[-0.2, 0, 0]} m={mats.solar} />
          )),
        )}
      </group>

      {/* soffit downlights over the entrance zone */}
      {[
        [3.4, 1.8],
        [5.4, 1.8],
        [5.4, 0.2],
      ].map(([x, z]) => (
        <group key={`${x}${z}`}>
          <mesh position={[x, 3.66, z]} rotation={[Math.PI / 2, 0, 0]} material={mats.soffitDisc}>
            <circleGeometry args={[0.09, 16]} />
          </mesh>
          <Spot list={refs.soffitLights}
            position={[x, 3.6, z]}
            angle={0.62}
            penumbra={0.9}
            distance={7}
            decay={1.6}
            color="#ffd9a6"
            target={[x, 0, z]} />
        </group>
      ))}
      {/* wall washers grazing the concrete wall */}
      {[2, -2.5].map((z) => (
        <Spot key={z} list={refs.washLights}
          position={[-7.6, 0.25, z]}
          angle={0.5}
          penumbra={0.8}
          distance={6}
          decay={1.4}
          color="#ffd09a"
          target={[-8.3, 3.6, z]} />
      ))}

      {/* garden bollards along the path */}
      {[6.2, 8.8, 11.2].map((z) => (
        <group key={z} position={[4.2, 0, z]}>
          <B s={[0.12, 0.6, 0.12]} p={[0, 0.3, 0]} m={mats.frame} />
          <B s={[0.13, 0.08, 0.13]} p={[0, 0.5, 0]} m={mats.garden} cast={false} />
        </group>
      ))}
      {/* night perimeter light line at the base of the house */}
      <B s={[0.04, 0.04, 9]} p={[-8.25, 0.18, -0.5]} m={mats.security} cast={false} />
      <B s={[10, 0.04, 0.04]} p={[-3.1, 0.18, 3.75]} m={mats.security} cast={false} />
      <pointLight ref={reg(refs.securityLights)} position={[-3, 0.6, 4.4]} color="#22d3ee" distance={8} decay={2} />
      <pointLight ref={reg(refs.securityLights)} position={[6.4, 0.6, 1.6]} color="#22d3ee" distance={7} decay={2} />

      {/* ---------- planting ---------- */}
      <Olive p={[8.6, 0, 6.2]} mats={mats} />
      <Olive p={[-13.6, 0, 1]} s={1.15} mats={mats} />
      <Olive p={[2.4, 0, 12]} s={0.85} mats={mats} />
      <Spot list={refs.gardenLights} position={[8.1, 0.15, 7.4]} angle={0.55} penumbra={0.9} distance={7} decay={1.5} color="#ffe0b0" target={[8.6, 3, 6.2]} />
      <Spot list={refs.gardenLights} position={[-12.8, 0.15, 2.2]} angle={0.55} penumbra={0.9} distance={7} decay={1.5} color="#ffe0b0" target={[-13.6, 3, 1]} />
      <Cypress p={[9.6, 0, -2.6]} mats={mats} />
      <Cypress p={[10.6, 0, -0.8]} s={0.9} mats={mats} />
      <Cypress p={[-12.4, 0, -5]} s={1.1} mats={mats} />
      {!lowDetail && (
        <>
          <Cypress p={[-11, 0, -6.4]} s={0.95} mats={mats} />
          <Olive p={[-2, 0, -9]} s={1.1} mats={mats} />
          <Olive p={[6, 0, -8]} mats={mats} />
        </>
      )}
      <RoundedBox args={[0.9, 0.9, 6]} radius={0.35} position={[-13, 0.45, 6.4]} material={mats.hedge} castShadow receiveShadow />
      <RoundedBox args={[8, 1, 0.9]} radius={0.35} position={[-3, 0.5, -7.4]} material={mats.hedge} castShadow receiveShadow />
      <Grasses spots={grassSpots} mats={mats} />
      {!lowDetail && <DistantTrees mats={mats} />}
    </group>
  );
}
