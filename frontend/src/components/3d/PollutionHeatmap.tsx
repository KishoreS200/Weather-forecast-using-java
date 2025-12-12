import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PollutionHeatmapProps {
  pollutionLevel: number;
}

const PollutionHeatmap: React.FC<PollutionHeatmapProps> = ({ pollutionLevel }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Animate pollution particles
      groupRef.current.children.forEach((child, index) => {
        if (child instanceof THREE.Points) {
          child.rotation.y += delta * 0.1;
          
          // Animate particles based on pollution level
          const positions = child.geometry.attributes.position.array as Float32Array;
          for (let i = 0; i < positions.length; i += 3) {
            positions[i + 1] += Math.sin(state.clock.elapsedTime + i) * 0.001;
          }
          child.geometry.attributes.position.needsUpdate = true;
        }
      });
    }
  });

  // Generate pollution particles based on current pollution level
  const particleCount = Math.floor((pollutionLevel / 100) * 200);
  const particlePositions = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    // Random positions in city area
    particlePositions[i3] = (Math.random() - 0.5) * 300;
    particlePositions[i3 + 1] = Math.random() * 50;
    particlePositions[i3 + 2] = (Math.random() - 0.5) * 300;
    
    // Colors based on pollution level
    const intensity = pollutionLevel / 100;
    particleColors[i3] = intensity; // Red
    particleColors[i3 + 1] = intensity * 0.3; // Less green
    particleColors[i3 + 2] = 0; // No blue
  }

  return (
    <group ref={groupRef}>
      {/* Pollution particles */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particlePositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={particleCount}
            array={particleColors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={2}
          vertexColors
          transparent
          opacity={0.6}
          sizeAttenuation
        />
      </points>
      
      {/* Ground pollution overlay */}
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[300, 300]} />
        <meshBasicMaterial
          color="#ef4444"
          transparent
          opacity={pollutionLevel / 200}
        />
      </mesh>
    </group>
  );
};

export default PollutionHeatmap;
