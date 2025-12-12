import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSimulationStore } from '../../stores/simulationStore';
import Buildings from './Buildings';
import Vehicles from './Vehicles';
import Ground from './Ground';
import Roads from './Roads';
import PollutionHeatmap from './PollutionHeatmap';
import SolarOverlay from './SolarOverlay';

interface CitySceneProps {
  showPollutionHeatmap: boolean;
  showTrafficFlow: boolean;
  showSolarOverlay: boolean;
}

const CityScene: React.FC<CitySceneProps> = ({
  showPollutionHeatmap,
  showTrafficFlow,
  showSolarOverlay,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const { 
    buildings, 
    vehicles, 
    time, 
    playState,
    pollutionLevel,
    solarInput 
  } = useSimulationStore();

  // Animate city based on time and play state
  useFrame((state, delta) => {
    if (playState === 'playing') {
      // Subtle city breathing effect
      if (groupRef.current) {
        groupRef.current.rotation.y = Math.sin(time * 0.1) * 0.01;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Ground and Infrastructure */}
      <Ground />
      <Roads />
      
      {/* Buildings */}
      <Buildings buildings={buildings} />
      
      {/* Vehicles */}
      <Vehicles vehicles={vehicles} showTrafficFlow={showTrafficFlow} />
      
      {/* Overlays */}
      {showPollutionHeatmap && <PollutionHeatmap pollutionLevel={pollutionLevel} />}
      {showSolarOverlay && <SolarOverlay solarInput={solarInput} />}
      
      {/* City boundaries */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[300, 0.2, 300]} />
        <meshLambertMaterial color="#2d3748" transparent opacity={0.8} />
      </mesh>
    </group>
  );
};

export default CityScene;
