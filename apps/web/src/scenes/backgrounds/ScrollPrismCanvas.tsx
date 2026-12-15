import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ThreeMaterialTokens } from '../assetPipeline';
import type { GraphicsCapabilityReport } from '../webglSupport';

function ScrollLatticeRig({ materialTokens }: { materialTokens: ThreeMaterialTokens }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const docHeight =
      typeof document !== 'undefined'
        ? Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        : 1;
    const progress =
      typeof window !== 'undefined' ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;

    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      4.9 - progress * 1.15,
      0.08
    );

    if (outerRef.current) {
      outerRef.current.rotation.y = progress * Math.PI * 1.8 + state.clock.elapsedTime * 0.18;
      outerRef.current.rotation.x = 0.35 + progress * 0.6;
    }
    if (innerRef.current) {
      innerRef.current.rotation.z = -progress * Math.PI * 1.4;
      innerRef.current.rotation.x = state.pointer.y * 0.25;
    }
  });

  return (
    <group>
      <mesh ref={outerRef}>
        <torusKnotGeometry args={[0.92, 0.22, 96, 16]} />
        <meshStandardMaterial
          color={materialTokens.primaryColor}
          emissive={materialTokens.rimLightColor}
          emissiveIntensity={0.42}
          metalness={0.86}
          roughness={0.2}
          wireframe
        />
      </mesh>
      <mesh ref={innerRef}>
        <boxGeometry args={[2.15, 1.35, 0.16]} />
        <meshStandardMaterial
          color={materialTokens.secondaryColor}
          emissive={materialTokens.secondaryColor}
          emissiveIntensity={0.25}
          metalness={0.9}
          roughness={0.14}
          wireframe
        />
      </mesh>
    </group>
  );
}

export default function ScrollPrismCanvas({
  materialTokens,
  capability,
  inView,
}: {
  materialTokens: ThreeMaterialTokens;
  capability: GraphicsCapabilityReport;
  inView: boolean;
}) {
  return (
    <Canvas
      dpr={capability.dpr}
      frameloop={inView ? 'always' : 'demand'}
      camera={{ position: [0, 0, 4.9], fov: 40 }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.4} color={materialTokens.ambientColor} />
      <pointLight position={[3, 2, 3]} intensity={4.5} color={materialTokens.rimLightColor} />
      <ScrollLatticeRig materialTokens={materialTokens} />
    </Canvas>
  );
}
