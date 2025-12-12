import React, { useEffect, useState } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';

interface EVStation {
  id: string;
  status: 'available' | 'charging' | 'maintenance';
  currentVehicle?: string;
  chargingProgress: number;
  estimatedTimeRemaining: number;
}

const EVQueueView: React.FC = () => {
  const { evQueueCount, playState } = useSimulationStore();
  const [stations, setStations] = useState<EVStation[]>([]);

  useEffect(() => {
    // Initialize stations
    const initStations = () => {
      const stationList: EVStation[] = Array.from({ length: 12 }, (_, i) => ({
        id: `station-${i}`,
        status: 'available',
        chargingProgress: 0,
        estimatedTimeRemaining: 0,
      }));
      setStations(stationList);
    };

    initStations();
  }, []);

  useEffect(() => {
    if (playState !== 'playing') return;

    const interval = setInterval(() => {
      setStations(prevStations => {
        return prevStations.map(station => {
          // Random station state changes
          const rand = Math.random();
          
          if (station.status === 'available' && rand < 0.1) {
            // Start charging
            const chargingVehicles = Math.floor(evQueueCount * 0.7);
            const maxIndex = Math.min(chargingVehicles, prevStations.length - 1);
            const vehicleIndex = Math.floor(Math.random() * (maxIndex + 1));
            
            return {
              ...station,
              status: 'charging',
              currentVehicle: `EV-${vehicleIndex}`,
              chargingProgress: Math.random() * 20, // Start with some progress
              estimatedTimeRemaining: 15 + Math.random() * 45, // 15-60 minutes
            };
          } else if (station.status === 'charging') {
            // Update charging progress
            const newProgress = Math.min(100, station.chargingProgress + Math.random() * 5);
            const newTimeRemaining = Math.max(0, station.estimatedTimeRemaining - 0.5);
            
            if (newProgress >= 100 || newTimeRemaining <= 0) {
              // Charging complete
              return {
                ...station,
                status: 'available',
                currentVehicle: undefined,
                chargingProgress: 0,
                estimatedTimeRemaining: 0,
              };
            }
            
            return {
              ...station,
              chargingProgress: newProgress,
              estimatedTimeRemaining: newTimeRemaining,
            };
          } else if (station.status === 'maintenance' && rand < 0.05) {
            // Maintenance complete
            return {
              ...station,
              status: 'available',
              chargingProgress: 0,
              estimatedTimeRemaining: 0,
            };
          }
          
          return station;
        });
      });
    }, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, [evQueueCount, playState]);

  const getStatusColor = (status: EVStation['status']) => {
    switch (status) {
      case 'available':
        return 'bg-green-500';
      case 'charging':
        return 'bg-blue-500';
      case 'maintenance':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: EVStation['status']) => {
    switch (status) {
      case 'available':
        return '✅';
      case 'charging':
        return '⚡';
      case 'maintenance':
        return '🔧';
      default:
        return '❓';
    }
  };

  const availableStations = stations.filter(s => s.status === 'available').length;
  const chargingStations = stations.filter(s => s.status === 'charging').length;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">EV Charging Stations</h3>
        <div className="text-sm text-gray-500">
          Queue: {evQueueCount} vehicles
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-700">{availableStations}</div>
          <div className="text-sm text-green-600">Available</div>
        </div>
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-700">{chargingStations}</div>
          <div className="text-sm text-blue-600">Charging</div>
        </div>
      </div>

      {/* Station Grid */}
      <div className="grid grid-cols-3 gap-2">
        {stations.map((station) => (
          <div
            key={station.id}
            className="relative p-3 border border-gray-200 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            {/* Status Indicator */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500 font-medium">
                {station.id.split('-')[1]}
              </span>
              <div className="flex items-center space-x-1">
                <span className="text-xs">{getStatusIcon(station.status)}</span>
                <div className={`w-2 h-2 rounded-full ${getStatusColor(station.status)}`}></div>
              </div>
            </div>

            {/* Status Text */}
            <div className="text-xs text-gray-600 capitalize mb-2">
              {station.status}
            </div>

            {/* Charging Progress */}
            {station.status === 'charging' && (
              <div className="space-y-1">
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className="bg-blue-500 h-1.5 rounded-full transition-all duration-1000"
                    style={{ width: `${station.chargingProgress}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500">
                  {station.estimatedTimeRemaining.toFixed(0)}m remaining
                </div>
              </div>
            )}

            {/* Current Vehicle */}
            {station.currentVehicle && (
              <div className="text-xs text-blue-600 font-medium truncate">
                {station.currentVehicle}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Queue Information */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-sm text-blue-700">Waiting Queue</span>
          <span className="text-sm font-semibold text-blue-900">{evQueueCount} vehicles</span>
        </div>
        {evQueueCount > availableStations && (
          <div className="mt-1 text-xs text-orange-600">
            ⚠️ Some vehicles may need to wait for available stations
          </div>
        )}
      </div>
    </div>
  );
};

export default EVQueueView;
