import React from 'react';
import { useSimulationStore } from '../../stores/simulationStore';

const DensityControl: React.FC = () => {
  const { density, setDensity } = useSimulationStore();

  return (
    <div>
      <label className="label">Traffic Density: {density}%</label>
      <input
        type="range"
        min="0"
        max="100"
        value={density}
        onChange={(e) => setDensity(parseInt(e.target.value))}
        className="slider"
      />
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>Low</span>
        <span>Medium</span>
        <span>High</span>
      </div>
    </div>
  );
};

export default DensityControl;
