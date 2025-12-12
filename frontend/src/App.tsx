import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSimulationStore, generateMockData } from './stores/simulationStore';
import Dashboard from './components/dashboard/Dashboard';
import SimulationCanvas from './components/3d/SimulationCanvas';
import Layout from './components/ui/Layout';
import LoadingScreen from './components/ui/LoadingScreen';
import ErrorBoundary from './components/ui/ErrorBoundary';

function App() {
  const { playState, setPlayState } = useSimulationStore();

  useEffect(() => {
    // Initialize mock data on app start
    generateMockData();
    
    // Set up periodic data updates for charts
    const interval = setInterval(() => {
      const timestamp = new Date().toISOString();
      
      // Add mock data points for real-time charts
      useSimulationStore.getState().addChartDataPoint('realTime', {
        time: timestamp,
        value: Math.random() * 100,
        pollution: Math.random() * 80,
        energy: Math.random() * 90,
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="simulation" element={
              <div className="h-screen">
                <SimulationCanvas />
              </div>
            } />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
        
        {/* Global loading overlay */}
        {playState === 'stopped' && <LoadingScreen />}
      </div>
    </ErrorBoundary>
  );
}

export default App;
