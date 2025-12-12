import React, { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Environment, Stats } from '@react-three/drei';
import CityScene from './CityScene';
import { useSimulationStore } from '../../stores/simulationStore';
import ControlsPanel from '../controls/ControlsPanel';
import Loading3D from './Loading3D';

const SimulationCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { 
    showPollutionHeatmap, 
    showTrafficFlow, 
    showSolarOverlay,
    playState 
  } = useSimulationStore();

  return (
    <div className="relative w-full h-full">
      {/* 3D Canvas */}
      <Canvas
        ref={canvasRef}
        camera={{
          position: [0, 100, 100],
          fov: 75,
          near: 0.1,
          far: 1000,
        }}
        shadows
        className="w-full h-full"
      >
        <Suspense fallback={<Loading3D />}>
          {/* Lighting */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[50, 100, 50]}
            intensity={1}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={200}
            shadow-camera-left={-100}
            shadow-camera-right={100}
            shadow-camera-top={100}
            shadow-camera-bottom={-100}
          />
          
          {/* Environment */}
          <Sky 
            sunPosition={[100, 20, 100]}
            turbidity={8}
            rayleigh={6}
            mieCoefficient={0.005}
            mieDirectionalG={0.8}
          />
          
          <Environment preset="city" />
          
          {/* City Scene */}
          <CityScene
            showPollutionHeatmap={showPollutionHeatmap}
            showTrafficFlow={showTrafficFlow}
            showSolarOverlay={showSolarOverlay}
          />
          
          {/* Controls */}
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={20}
            maxDistance={500}
            maxPolarAngle={Math.PI / 2.2}
          />
          
          {/* Performance Stats (development only) */}
          {process.env.NODE_ENV === 'development' && <Stats />}
        </Suspense>
      </Canvas>

      {/* Controls Overlay */}
      <ControlsPanel />

      {/* Play State Indicator */}
      {playState === 'paused' && (
        <div className="absolute top-4 right-4 bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-medium">
          ⏸️ Paused
        </div>
      )}
      
      {playState === 'stopped' && (
        <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
          ⏹️ Stopped
        </div>
      )}
      
      {playState === 'playing' && (
        <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium animate-pulse">
          ▶️ Live
        </div>
      )}
    </div>
  );
};

export default SimulationCanvas;
