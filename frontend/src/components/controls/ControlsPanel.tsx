import React from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import DensityControl from './DensityControl';
import SolarInputControl from './SolarInputControl';
import TimelapseCapture from './TimelapseCapture';

const ControlsPanel: React.FC = () => {
  const {
    showPollutionHeatmap,
    showTrafficFlow,
    showSolarOverlay,
    togglePollutionHeatmap,
    toggleTrafficFlow,
    toggleSolarOverlay,
    timeScale,
    setTimeScale,
  } = useSimulationStore();

  return (
    <div className="absolute top-4 left-4 space-y-4">
      {/* Main Controls */}
      <div className="simulation-panel w-80">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Simulation Controls</h3>
        
        <div className="space-y-4">
          {/* Time Scale */}
          <div>
            <label className="label">Time Scale: {timeScale}x</label>
            <input
              type="range"
              min="0.1"
              max="5"
              step="0.1"
              value={timeScale}
              onChange={(e) => setTimeScale(parseFloat(e.target.value))}
              className="slider"
            />
          </div>

          {/* Density Control */}
          <DensityControl />

          {/* Solar Input Control */}
          <SolarInputControl />

          {/* Toggle Overlays */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">Visual Overlays</h4>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showPollutionHeatmap}
                onChange={togglePollutionHeatmap}
                className="rounded border-gray-300 text-primary-600 shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-700">Pollution Heatmap</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showTrafficFlow}
                onChange={toggleTrafficFlow}
                className="rounded border-gray-300 text-primary-600 shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-700">Traffic Flow</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showSolarOverlay}
                onChange={toggleSolarOverlay}
                className="rounded border-gray-300 text-primary-600 shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-700">Solar Overlay</span>
            </label>
          </div>

          {/* Timelapse Capture */}
          <TimelapseCapture />
        </div>
      </div>
    </div>
  );
};

export default ControlsPanel;
