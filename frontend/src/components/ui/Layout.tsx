import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useSimulationStore } from '../../stores/simulationStore';
import ConnectionStatus from './ConnectionStatus';

const Layout: React.FC = () => {
  const location = useLocation();
  const { playState, setPlayState } = useSimulationStore();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/simulation', label: '3D Simulation', icon: '🌆' },
  ];

  const handlePlayPause = () => {
    if (playState === 'playing') {
      setPlayState('paused');
    } else if (playState === 'paused') {
      setPlayState('playing');
    } else {
      setPlayState('playing');
    }
  };

  const handleStop = () => {
    setPlayState('stopped');
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900">City Simulator</h1>
          <p className="text-sm text-gray-500 mt-1">3D Urban Simulation</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-3 text-lg">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Control Panel */}
        <div className="p-4 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Simulation Controls</h3>
          
          <div className="space-y-3">
            {/* Play/Pause Button */}
            <button
              onClick={handlePlayPause}
              className={`w-full btn ${
                playState === 'playing' ? 'btn-warning' : 'btn-success'
              }`}
            >
              {playState === 'playing' ? '⏸️ Pause' : '▶️ Play'}
            </button>
            
            {/* Stop Button */}
            <button
              onClick={handleStop}
              className="w-full btn btn-danger"
              disabled={playState === 'stopped'}
            >
              ⏹️ Stop
            </button>
          </div>

          {/* Connection Status */}
          <div className="mt-4">
            <ConnectionStatus />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">
                {navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Real-time urban simulation and analytics
              </p>
            </div>
            
            {/* Status Indicators */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${
                  playState === 'playing' ? 'bg-green-500 animate-pulse' :
                  playState === 'paused' ? 'bg-yellow-500' : 'bg-gray-400'
                }`} />
                <span className="text-sm font-medium text-gray-700 capitalize">
                  {playState}
                </span>
              </div>
              
              <div className="text-sm text-gray-500">
                {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
