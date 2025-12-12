import React from 'react';
import { useSimulationStore } from '../../stores/simulationStore';

const SolarInputControl: React.FC = () => {
  const { solarIntensity, setSolarIntensity } = useSimulationStore();

  return (
    <div>
      <label className="label">Solar Input: {solarIntensity}%</label>
      <input
        type="range"
        min="0"
        max="100"
        value={solarIntensity}
        onChange={(e) => setSolarIntensity(parseInt(e.target.value))}
        className="slider"
      />
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>Night</span>
        <span>Day</span>
        <span>Peak</span>
      </div>
    </div>
  );
};

export default SolarInputControl;
