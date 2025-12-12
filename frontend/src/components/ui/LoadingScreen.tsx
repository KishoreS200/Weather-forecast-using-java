import React from 'react';

const LoadingScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 shadow-xl max-w-sm w-full mx-4">
        <div className="text-center">
          {/* Spinning loader */}
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Simulation Paused
          </h3>
          
          <p className="text-sm text-gray-500 mb-4">
            The simulation is currently paused. Click the play button to resume.
          </p>
          
          <div className="text-xs text-gray-400">
            Use the controls in the sidebar to manage simulation state
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
