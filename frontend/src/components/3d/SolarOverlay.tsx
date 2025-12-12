import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SolarOverlayProps {
  solarInput: number;
}

const SolarOverlay: React.FC<SolarOverlayProps> = ({ solarInput }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Animate solar rays
      groupRef.current.children.forEach((child, index) => {
        if (child instanceof THREE.Mesh) {
          child.rotation.y += delta * 0.5;
          child.rotation.x = Math.sin(state.clock.elapsedTime + index) * 0.1;
          
          // Pulse intensity based on solar input
          const material = child.material as THREE.MeshBasicMaterial;
          const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.2 + 0.8;
          material.opacity = (solarInput / 100) * pulse * 0.6;
        }
      });
    }
  });

  // Generate solar rays based on current solar input
  const rayCount = Math.floor((solarInput / 100) * 50);
  const rays = [];

  for (let i = 0; i < rayCount; i++) {
    const angle = (i / rayCount) * Math.PI * 2;
    const x = Math.cos(angle) * 50;
    const z = Math.sin(angle) * 50;
    rays.push({
      position: [x, 30, z] as [number, number, number],
      rotation: [0, angle, 0] as [number, number, number],
      scale: 0.5 + (solarInput / 100) * 0.5,
    });
  }

  return (
    <group ref={groupRef}>
      {rays.map((ray, index) => (
        <mesh
          key={index}
          position={ray.position}
          rotation={ray.rotation}
          scale={ray.scale}
        >
          <cylinderGeometry args={[0.2, 0.2, 60]} />
          <meshBasicMaterial
            color="#fbbf24"
            transparent
            opacity={0.3}
          />
        </mesh>
      ))}
      
      {/* Solar panel indicator */}
      <mesh position={[0, 40, 0]}>
        <sphereGeometry args={[5]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={solarInput / 200}
        />
      </mesh>
      
      {/* Ambient solar glow */}
      <mesh position={[0, 20, 0]}>
        <sphereGeometry args={[80]} />
        <meshBasicMaterial
          color="#fde047"
          transparent
          opacity={(solarInput / 100) * 0.1}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
};

export default SolarOverlay;
