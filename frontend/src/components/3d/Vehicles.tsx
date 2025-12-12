import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Vehicle } from '../../types';
import { useSimulationStore } from '../../stores/simulationStore';

interface VehiclesProps {
  vehicles: Vehicle[];
  showTrafficFlow: boolean;
}

const Vehicles: React.FC<VehiclesProps> = ({ vehicles, showTrafficFlow }) => {
  const groupRef = useRef<THREE.Group>(null);
  const { playState, time, density } = useSimulationStore();

  // Pre-generate vehicle geometries and materials
  const vehicleData = useMemo(() => {
    return vehicles.map((vehicle) => {
      let geometry: THREE.BufferGeometry;
      let color: string;

      switch (vehicle.type) {
        case 'bus':
          geometry = new THREE.BoxGeometry(4, 2, 1.5);
          color = '#ef4444';
          break;
        case 'truck':
          geometry = new THREE.BoxGeometry(3, 2, 1.2);
          color = '#8b5cf6';
          break;
        case 'bike':
          geometry = new THREE.BoxGeometry(0.5, 1, 1.5);
          color = '#10b981';
          break;
        default: // car
          geometry = new THREE.BoxGeometry(2, 1.5, 1);
          color = '#3b82f6';
      }

      const material = new THREE.MeshLambertMaterial({ color });

      return {
        vehicle,
        geometry,
        material,
      };
    });
  }, [vehicles]);

  // Animate vehicles
  useFrame((state, delta) => {
    if (playState === 'playing' && groupRef.current) {
      groupRef.current.children.forEach((child, index) => {
        if (child instanceof THREE.Mesh) {
          const vehicle = vehicleData[index]?.vehicle;
          if (vehicle) {
            // Move towards target position
            const currentPos = new THREE.Vector3(...vehicle.position);
            const targetPos = new THREE.Vector3(...vehicle.targetPosition);
            const direction = targetPos.clone().sub(currentPos);
            const distance = direction.length();
            
            if (distance > 0.1) {
              direction.normalize();
              const speed = vehicle.speed * density / 100 * delta;
              currentPos.add(direction.multiplyScalar(speed));
              
              // Update position and rotation
              child.position.copy(currentPos);
              
              // Rotate to face movement direction
              const angle = Math.atan2(direction.x, direction.z);
              child.rotation.y = angle;
              
              // Update the vehicle in store
              vehicle.position = [currentPos.x, currentPos.y, currentPos.z];
              
              // Check if reached target, then choose new target
              if (distance < 2) {
                vehicle.targetPosition = [
                  (Math.random() - 0.5) * 200,
                  1,
                  (Math.random() - 0.5) * 200,
                ] as [number, number, number];
              }
            }
          }
        }
      });
    }
  });

  return (
    <group ref={groupRef}>
      {vehicleData.map(({ vehicle, geometry, material }, index) => (
        <group key={vehicle.id}>
          {/* Vehicle */}
          <mesh
            geometry={geometry}
            material={material}
            position={vehicle.position}
            rotation={vehicle.rotation}
            castShadow
            receiveShadow
          >
            {/* Vehicle details - headlights */}
            <mesh position={[0.5, 0, 0.7]}>
              <boxGeometry args={[0.1, 0.1, 0.1]} />
              <meshBasicMaterial color="#ffff00" />
            </mesh>
            <mesh position={[-0.5, 0, 0.7]}>
              <boxGeometry args={[0.1, 0.1, 0.1]} />
              <meshBasicMaterial color="#ffff00" />
            </mesh>
          </mesh>
          
          {/* Traffic flow indicator */}
          {showTrafficFlow && (
            <mesh position={[vehicle.position[0], vehicle.position[1] + 3, vehicle.position[2]]}>
              <sphereGeometry args={[0.2]} />
              <meshBasicMaterial 
                color={vehicle.type === 'car' ? '#60a5fa' : '#a855f7'} 
                transparent 
                opacity={0.7}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

export default Vehicles;
