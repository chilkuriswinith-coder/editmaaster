import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import type { ThreeMaterialTokens } from '../assetPipeline';
import type { GraphicsCapabilityReport } from '../webglSupport';

interface SceneProps {
  materialTokens: ThreeMaterialTokens;
  capability: GraphicsCapabilityReport;
  inView: boolean;
  wireframe: boolean;
  hyperSpin: boolean;
}

function TimelineSculptureMesh({
  materialTokens,
  wireframe,
  hyperSpin,
}: {
  materialTokens: ThreeMaterialTokens;
  wireframe: boolean;
  hyperSpin: boolean;
}) {
  const rigRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const keyframesRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const speed = hyperSpin ? 2.2 : 0.65;
    if (rigRef.current) {
      const targetX = state.pointer.y * 0.28;
      const targetY = state.pointer.x * 0.42;
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        targetX,
        0.06
      );
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetY + state.clock.elapsedTime * 0.14 * speed,
        0.06
      );
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.35 * speed;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x -= delta * 0.45 * speed;
      innerRingRef.current.rotation.y += delta * 0.25 * speed;
    }
    if (keyframesRef.current) {
      keyframesRef.current.rotation.y -= delta * 0.55 * speed;
    }
  });

  return (
    <group ref={rigRef}>
      <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.45}>
        {/* Faceted Timeline Prism Core */}
        <mesh>
          <octahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial
            color={materialTokens.primaryColor}
            metalness={materialTokens.metalness}
            roughness={materialTokens.roughness}
            emissive={materialTokens.primaryColor}
            emissiveIntensity={materialTokens.emissiveIntensity * 0.35}
            wireframe={wireframe}
          />
        </mesh>

        {/* Secondary Aperture Lens Core */}
        <mesh ref={innerRingRef} rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[1.42, 0.045, 20, 72]} />
          <meshStandardMaterial
            color={materialTokens.secondaryColor}
            metalness={0.92}
            roughness={0.14}
            emissive={materialTokens.secondaryColor}
            emissiveIntensity={0.45}
            wireframe={wireframe}
          />
        </mesh>

        {/* Outer Cinema Focus Ring */}
        <mesh ref={outerRingRef} rotation={[Math.PI / 2.2, -0.3, 0]}>
          <torusGeometry args={[1.88, 0.032, 16, 84]} />
          <meshStandardMaterial
            color="#e2e8f0"
            metalness={0.95}
            roughness={0.1}
            emissive={materialTokens.rimLightColor}
            emissiveIntensity={0.25}
            wireframe={wireframe}
          />
        </mesh>
      </Float>

      {/* Four Orbiting NLE Keyframe Diamonds */}
      <group ref={keyframesRef}>
        {[0, 1, 2, 3].map((idx) => {
          const angle = (idx * Math.PI) / 2;
          const radius = 2.15;
          return (
            <mesh
              key={idx}
              position={[
                Math.cos(angle) * radius,
                idx % 2 === 0 ? 0.25 : -0.25,
                Math.sin(angle) * radius,
              ]}
              scale={0.18}
            >
              <octahedronGeometry args={[1, 0]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? materialTokens.primaryColor : materialTokens.secondaryColor}
                emissive={idx % 2 === 0 ? materialTokens.primaryColor : materialTokens.secondaryColor}
                emissiveIntensity={0.9}
                metalness={0.7}
                roughness={0.2}
                wireframe={wireframe}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

export default function HeroTimelineCanvas({
  materialTokens,
  capability,
  inView,
  wireframe,
  hyperSpin,
}: SceneProps) {
  const particleCount = Math.min(capability.maxParticles, 80);

  return (
    <Canvas
      dpr={capability.dpr}
      frameloop={inView ? 'always' : 'demand'}
      camera={{ position: [0, 0.2, 5.2], fov: 42 }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
      style={{ width: '100%', height: '100%' }}
    >
      <fog attach="fog" args={[materialTokens.fogColor, 6, 15]} />
      <ambientLight intensity={0.45} color={materialTokens.ambientColor} />
      <directionalLight position={[4, 5, 4]} intensity={1.8} color="#ffffff" />
      <pointLight
        position={[-3.5, 2.2, 2.5]}
        intensity={5.2}
        color={materialTokens.rimLightColor}
      />
      <pointLight
        position={[3.5, -2.5, 2.0]}
        intensity={3.6}
        color={materialTokens.secondaryColor}
      />

      <TimelineSculptureMesh
        materialTokens={materialTokens}
        wireframe={wireframe}
        hyperSpin={hyperSpin}
      />

      {particleCount > 0 && (
        <Sparkles
          count={particleCount}
          scale={[6.5, 4.5, 4.5]}
          size={1.9}
          speed={hyperSpin ? 0.8 : 0.28}
          color={materialTokens.rimLightColor}
          opacity={0.65}
        />
      )}
    </Canvas>
  );
}
