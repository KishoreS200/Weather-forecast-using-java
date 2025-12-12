import React, { useEffect } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import MetricsCards from './MetricsCards';
import ChartsGrid from './ChartsGrid';
import EVQueueView from './EVQueueView';

const Dashboard: React.FC = () => {
  const { 
    metrics, 
    setMetrics, 
    chartData, 
    addChartDataPoint,
    weather,
    time 
  } = useSimulationStore();

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      const timestamp = new Date().toISOString();
      
      // Update metrics with realistic variations
      const updatedMetrics = {
        totalVehicles: Math.floor(metrics.totalVehicles + (Math.random() - 0.5) * 10),
        averageSpeed: Math.max(0, metrics.averageSpeed + (Math.random() - 0.5) * 5),
        pollutionLevel: Math.max(0, Math.min(100, metrics.pollutionLevel + (Math.random() - 0.5) * 5)),
        energyConsumption: Math.max(0, Math.min(100, metrics.energyConsumption + (Math.random() - 0.5) * 5)),
        evChargingStations: 12, // Static for now
        solarEnergyGenerated: Math.max(0, metrics.solarEnergyGenerated + (Math.random() - 0.5) * 20),
      };
      
      setMetrics(updatedMetrics);
      
      // Add data points to charts
      addChartDataPoint('vehicles', {
        time: timestamp,
        value: updatedMetrics.totalVehicles,
      });
      
      addChartDataPoint('pollution', {
        time: timestamp,
        value: updatedMetrics.pollutionLevel,
      });
      
      addChartDataPoint('energy', {
        time: timestamp,
        value: updatedMetrics.energyConsumption,
      });
      
      addChartDataPoint('solar', {
        time: timestamp,
        value: updatedMetrics.solarEnergyGenerated,
      });
      
      addChartDataPoint('speed', {
        time: timestamp,
        value: updatedMetrics.averageSpeed,
      });
      
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, [metrics, setMetrics, addChartDataPoint]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">City Simulation Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Real-time monitoring and analytics • Updated every 3 seconds
          </p>
        </div>
        
        <div className="text-right">
          <div className="text-sm text-gray-500">Current Time</div>
          <div className="text-lg font-semibold text-gray-900">
            {new Date().toLocaleString()}
          </div>
          <div className="text-sm text-gray-500">
            Simulation: {time.toFixed(1)}s
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <MetricsCards />

      {/* Charts and Views Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <ChartsGrid />
        </div>
        <div>
          <EVQueueView />
        </div>
      </div>

      {/* Weather Information */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Weather Conditions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl mb-1">🌡️</div>
            <div className="text-2xl font-bold text-gray-900">{weather.temperature.toFixed(1)}°C</div>
            <div className="text-sm text-gray-500">Temperature</div>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-1">💧</div>
            <div className="text-2xl font-bold text-gray-900">{weather.humidity.toFixed(0)}%</div>
            <div className="text-sm text-gray-500">Humidity</div>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-1">💨</div>
            <div className="text-2xl font-bold text-gray-900">{weather.windSpeed.toFixed(1)} m/s</div>
            <div className="text-sm text-gray-500">Wind Speed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-1">☁️</div>
            <div className="text-2xl font-bold text-gray-900">{weather.cloudCover.toFixed(0)}%</div>
            <div className="text-sm text-gray-500">Cloud Cover</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
