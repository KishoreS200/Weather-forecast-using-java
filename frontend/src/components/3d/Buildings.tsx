import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Building } from '../../types';
import { useSimulationStore } from '../../stores/simulationStore';

interface BuildingsProps {
  buildings: Building[];
}

const Buildings: React.FC<BuildingsProps> = ({ buildings }) => {
  const groupRef = useRef<THREE.Group>(null);
  const { playState, time } = useSimulationStore();

  // Pre-generate building geometries and materials for performance
  const buildingData = useMemo(() => {
    return buildings.map((building) => {
      // Different building geometries based on type
      const geometry = building.type === 'commercial' 
        ? new THREE.BoxGeometry(8, building.height, 8)
        : new THREE.BoxGeometry(6, building.height, 6);
      
      // Color based on type and solar panels
      let color = building.type === 'commercial' ? '#3b82f6' : '#10b981';
      if (building.solarPanelEnabled) {
        color = '#fbbf24'; // Gold for solar buildings
      }

      const material = new THREE.MeshLambertMaterial({ 
        color,
        transparent: building.solarPanelEnabled,
        opacity: building.solarPanelEnabled ? 0.8 : 1,
      });

      return {
        building,
        geometry,
        material,
      };
    });
  }, [buildings]);

  // Animate buildings based on simulation state
  useFrame((state, delta) => {
    if (playState === 'playing' && groupRef.current) {
      // Subtle building animations
      groupRef.current.children.forEach((child, index) => {
        if (child instanceof THREE.Mesh) {
          // Subtle rotation or shimmer effect
          child.rotation.y = Math.sin(time + index) * 0.001;
          
          // Solar panel shimmer
          const buildingData = buildingData[index];
          if (buildingData?.building.solarPanelEnabled) {
            const material = child.material as THREE.MeshLambertMaterial;
            const shimmer = Math.sin(time * 2 + index) * 0.1 + 0.9;
            material.emissive.setRGB(shimmer * 0.1, shimmer * 0.1, 0);
          }
        }
      });
    }
  });

  return (
    <group ref={groupRef}>
      {buildingData.map(({ building, geometry, material }, index) => (
        <mesh
          key={building.id}
          geometry={geometry}
          material={material}
          position={building.position}
          castShadow
          receiveShadow
        >
          {/* Add building details */}
          <mesh position={[building.position[0], -building.height/2, building.position[2]]}>
            <boxGeometry args={[8.1, 0.1, 8.1]} />
            <meshLambertMaterial color="#666" />
          </mesh>
        </mesh>
      ))}
    </group>
  );
};

export default Buildings;
