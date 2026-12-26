import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { SceneMode } from './types';

interface HouseSceneProps {
  mode: SceneMode;
  active: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}

export default function HouseScene({ mode, active, onReady }: HouseSceneProps) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [14, 8, 16], fov: 35 }} onCreated={() => onReady?.()}>
      <color attach="background" args={['#080B14']} />
      <ambientLight intensity={0.4} />
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[8, 3, 6]} />
        <meshStandardMaterial color={mode === 'off' ? '#1f2937' : '#334155'} />
      </mesh>
      <OrbitControls enablePan={false} />
    </Canvas>
  );
}
