import React from 'react';
import { useSimulationStore } from '../../stores/simulationStore';

const MetricsCards: React.FC = () => {
  const { metrics } = useSimulationStore();

  const cards = [
    {
      title: 'Total Vehicles',
      value: metrics.totalVehicles,
      unit: 'vehicles',
      icon: '🚗',
      color: 'blue',
      change: '+2.5%',
      trend: 'up' as const,
    },
    {
      title: 'Average Speed',
      value: metrics.averageSpeed.toFixed(1),
      unit: 'km/h',
      icon: '⚡',
      color: 'green',
      change: '-1.2%',
      trend: 'down' as const,
    },
    {
      title: 'Pollution Level',
      value: metrics.pollutionLevel.toFixed(1),
      unit: '%',
      icon: '🌫️',
      color: metrics.pollutionLevel > 70 ? 'red' : metrics.pollutionLevel > 40 ? 'yellow' : 'green',
      change: '+0.8%',
      trend: 'up' as const,
    },
    {
      title: 'Energy Consumption',
      value: metrics.energyConsumption.toFixed(1),
      unit: '%',
      icon: '⚡',
      color: metrics.energyConsumption > 80 ? 'red' : metrics.energyConsumption > 60 ? 'yellow' : 'green',
      change: '-2.1%',
      trend: 'down' as const,
    },
    {
      title: 'EV Charging Stations',
      value: metrics.evChargingStations,
      unit: 'active',
      icon: '🔌',
      color: 'green',
      change: '0%',
      trend: 'neutral' as const,
    },
    {
      title: 'Solar Energy Generated',
      value: metrics.solarEnergyGenerated.toFixed(0),
      unit: 'kW',
      icon: '☀️',
      color: 'yellow',
      change: '+5.3%',
      trend: 'up' as const,
    },
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-50 text-blue-700 border-blue-200',
      green: 'bg-green-50 text-green-700 border-green-200',
      yellow: 'bg-yellow-50 text-yellow-700 border-yellow-200',
      red: 'bg-red-50 text-red-700 border-red-200',
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return <span className="text-green-600 text-xs">↗️ +0.8%</span>;
      case 'down':
        return <span className="text-red-600 text-xs">↘️ -0.8%</span>;
      default:
        return <span className="text-gray-500 text-xs">➡️ 0%</span>;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map((card, index) => (
        <div key={index} className="metric-card">
          <div className="flex items-center justify-between mb-2">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${getColorClasses(card.color)}`}>
              {card.icon}
            </div>
            {getTrendIcon(card.trend)}
          </div>
          
          <div className="space-y-1">
            <div className="text-2xl font-bold text-gray-900">
              {card.value}
              <span className="text-sm font-normal text-gray-500 ml-1">
                {card.unit}
              </span>
            </div>
            <div className="text-sm text-gray-600">{card.title}</div>
          </div>
          
          {/* Progress bar for percentage metrics */}
          {card.unit === '%' && (
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    card.color === 'red' ? 'bg-red-500' :
                    card.color === 'yellow' ? 'bg-yellow-500' :
                    card.color === 'green' ? 'bg-green-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${Math.min(100, parseFloat(card.value.toString()))}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default MetricsCards;
