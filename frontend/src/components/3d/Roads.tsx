import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '../../stores/simulationStore';

const Roads: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const { time, density } = useSimulationStore();

  // Generate road network
  const roads = useMemo(() => {
    const roadList = [];
    // Horizontal roads
    for (let i = -3; i <= 3; i++) {
      roadList.push({
        start: [i * 30, 0.05, -150],
        end: [i * 30, 0.05, 150],
        width: 8,
        type: 'horizontal'
      });
    }
    // Vertical roads
    for (let i = -3; i <= 3; i++) {
      roadList.push({
        start: [-150, 0.05, i * 30],
        end: [150, 0.05, i * 30],
        width: 8,
        type: 'vertical'
      });
    }
    return roadList;
  }, []);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Animate traffic flow on roads
      groupRef.current.children.forEach((child, index) => {
        if (child instanceof THREE.Mesh) {
          const material = child.material as THREE.MeshLambertMaterial;
          // Traffic flow intensity based on density
          const intensity = density / 100;
          const pulse = Math.sin(time * 2 + index) * 0.1 + 0.9;
          material.emissive.setRGB(intensity * pulse * 0.1, 0, 0);
        }
      });
    }
  });

  return (
    <group ref={groupRef}>
      {roads.map((road, index) => {
        const start = new THREE.Vector3(...road.start);
        const end = new THREE.Vector3(...road.end);
        const direction = end.clone().sub(start);
        const length = direction.length();
        const angle = Math.atan2(direction.z, direction.x);
        
        return (
          <group key={index} position={start}>
            <mesh 
              rotation={[0, -angle, 0]} 
              castShadow 
              receiveShadow
            >
              <boxGeometry args={[length, 0.1, road.width]} />
              <meshLambertMaterial color="#374151" />
            </mesh>
            
            {/* Lane markings */}
            <mesh 
              rotation={[0, -angle, 0]} 
              position={[0, 0.06, 0]}
            >
              <boxGeometry args={[length, 0.01, 0.2]} />
              <meshBasicMaterial color="#fbbf24" transparent opacity={0.8} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export default Roads;
