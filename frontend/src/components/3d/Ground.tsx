import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '../../stores/simulationStore';

const Ground: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { playState, time } = useSimulationStore();

  useFrame((state, delta) => {
    if (playState === 'playing' && meshRef.current) {
      // Subtle ground shimmer effect
      const material = meshRef.current.material as THREE.MeshLambertMaterial;
      const shimmer = Math.sin(time * 0.5) * 0.02 + 0.98;
      material.color.setHSL(0.33, 0.2, shimmer);
    }
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <meshLambertMaterial color="#4ade80" />
      
      {/* Add ground texture/grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[300, 300]} />
        <meshBasicMaterial 
          color="#000000" 
          transparent 
          opacity={0.1} 
          wireframe 
        />
      </mesh>
    </mesh>
  );
};

export default Ground;
