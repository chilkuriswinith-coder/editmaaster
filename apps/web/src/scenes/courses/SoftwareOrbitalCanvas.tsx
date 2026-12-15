import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SOFTWARE_TRACKS } from '@2bhk/shared';
import type { ThreeMaterialTokens } from '../assetPipeline';
import type { GraphicsCapabilityReport } from '../webglSupport';

interface OrbitalCanvasProps {
  materialTokens: ThreeMaterialTokens;
  capability: GraphicsCapabilityReport;
  inView: boolean;
  activeSlug: string;
  onSelect: (slug: string) => void;
}

function OrbitalConstellation({
  materialTokens,
  activeSlug,
  onSelect,
}: {
  materialTokens: ThreeMaterialTokens;
  activeSlug: string;
  onSelect: (slug: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const activeIdx = Math.max(
    0,
    SOFTWARE_TRACKS.findIndex((t) => t.slug === activeSlug)
  );

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const targetY = state.pointer.x * 0.32 - (activeIdx * Math.PI) / 4;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetY + state.clock.elapsedTime * 0.08,
      0.04
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      0.26 + state.pointer.y * 0.14,
      0.05
    );
    void delta;
  });

  return (
    <group ref={groupRef}>
      {/* Central Geodesic Ecosystem Hub */}
      <mesh>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial
          color={materialTokens.secondaryColor}
          emissive={materialTokens.rimLightColor}
          emissiveIntensity={0.4}
          metalness={0.85}
          roughness={0.2}
          wireframe
        />
      </mesh>

      {/* Orbital Track Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.25, 0.02, 12, 80]} />
        <meshStandardMaterial
          color={materialTokens.primaryColor}
          emissive={materialTokens.primaryColor}
          emissiveIntensity={0.6}
          metalness={0.9}
          roughness={0.15}
        />
      </mesh>

      {/* 8 Interactive Creative Software Nodes */}
      {SOFTWARE_TRACKS.map((track, idx) => {
        const angle = (idx * Math.PI * 2) / SOFTWARE_TRACKS.length;
        const radius = 2.25;
        const isSelected = track.slug === activeSlug;
        return (
          <mesh
            key={track.slug}
            position={[Math.cos(angle) * radius, (idx % 2 === 0 ? 1 : -1) * 0.16, Math.sin(angle) * radius]}
            scale={isSelected ? 0.34 : 0.21}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(track.slug);
            }}
          >
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={track.accentHex}
              emissive={track.accentHex}
              emissiveIntensity={isSelected ? 1.15 : 0.45}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export default function SoftwareOrbitalCanvas({
  materialTokens,
  capability,
  inView,
  activeSlug,
  onSelect,
}: OrbitalCanvasProps) {
  return (
    <Canvas
      dpr={capability.dpr}
      frameloop={inView ? 'always' : 'demand'}
      camera={{ position: [0, 0.65, 5.4], fov: 44 }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.55} color={materialTokens.ambientColor} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} color="#ffffff" />
      <pointLight position={[-3, 2, 3]} intensity={4.2} color={materialTokens.rimLightColor} />

      <OrbitalConstellation
        materialTokens={materialTokens}
        activeSlug={activeSlug}
        onSelect={onSelect}
      />
    </Canvas>
  );
}
