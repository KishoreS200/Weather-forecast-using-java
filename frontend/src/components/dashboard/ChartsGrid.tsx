import React from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const ChartsGrid: React.FC = () => {
  const { chartData, metrics } = useSimulationStore();

  // Process chart data for different time series
  const processChartData = (dataKey: string, formatter?: (value: any) => string) => {
    const rawData = chartData[dataKey] || [];
    return rawData.slice(-20).map((item: any, index: number) => ({
      name: item.time.split('T')[1].slice(0, 8), // Show only time part
      value: formatter ? formatter(item.value) : item.value,
      raw: item.value,
    }));
  };

  // Data for pie chart
  const energyDistribution = [
    { name: 'Solar', value: metrics.solarEnergyGenerated, color: '#fbbf24' },
    { name: 'Grid', value: Math.max(0, metrics.energyConsumption - metrics.solarEnergyGenerated), color: '#6b7280' },
  ];

  const trafficDistribution = [
    { name: 'Cars', value: Math.floor(metrics.totalVehicles * 0.6), color: '#3b82f6' },
    { name: 'Buses', value: Math.floor(metrics.totalVehicles * 0.2), color: '#ef4444' },
    { name: 'Trucks', value: Math.floor(metrics.totalVehicles * 0.15), color: '#8b5cf6' },
    { name: 'Bikes', value: Math.floor(metrics.totalVehicles * 0.05), color: '#10b981' },
  ];

  const COLORS = ['#3b82f6', '#ef4444', '#8b5cf6', '#10b981'];

  return (
    <div className="space-y-6">
      {/* Time Series Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Traffic Over Time */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Traffic Volume</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={processChartData('vehicles')}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="raw"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pollution Over Time */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Pollution Level</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={processChartData('pollution')}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="raw"
                stroke="#ef4444"
                strokeWidth={2}
                dot={{ fill: '#ef4444', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Energy Consumption */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Energy Consumption</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={processChartData('energy')}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="raw"
                stroke="#8b5cf6"
                fill="#8b5cf6"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Solar Generation */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Solar Generation</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={processChartData('solar')}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="raw"
                stroke="#fbbf24"
                strokeWidth={2}
                dot={{ fill: '#fbbf24', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Energy Distribution */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Energy Sources</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={energyDistribution}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {energyDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Traffic Distribution */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Types</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={trafficDistribution}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {trafficDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ChartsGrid;
