import React, { useState, useEffect } from 'react';
import { webSocketService } from '../../services/websocket';

const ConnectionStatus: React.FC = () => {
  const [status, setStatus] = useState({
    connected: false,
    connecting: false,
    reconnectAttempts: 0,
    socketId: undefined as string | undefined,
  });

  useEffect(() => {
    const updateStatus = () => {
      setStatus(webSocketService.getConnectionStatus());
    };

    // Subscribe to connection status changes
    const unsubscribe = webSocketService.on('connection-status', updateStatus);

    // Update status on mount
    updateStatus();

    // Set up periodic status checks
    const interval = setInterval(updateStatus, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const handleReconnect = () => {
    webSocketService.reconnect();
  };

  const getStatusColor = () => {
    if (status.connected) return 'text-green-600';
    if (status.connecting) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusIcon = () => {
    if (status.connected) return '🟢';
    if (status.connecting) return '🟡';
    return '🔴';
  };

  const getStatusText = () => {
    if (status.connected) return 'Connected';
    if (status.connecting) return 'Connecting...';
    return 'Disconnected';
  };

  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-700">WebSocket</span>
        <span className={`text-xs ${getStatusColor()}`}>
          {getStatusIcon()} {getStatusText()}
        </span>
      </div>
      
      {status.socketId && (
        <div className="text-xs text-gray-500 mb-2">
          ID: {status.socketId.substring(0, 8)}...
        </div>
      )}
      
      {status.reconnectAttempts > 0 && (
        <div className="text-xs text-gray-500 mb-2">
          Retries: {status.reconnectAttempts}
        </div>
      )}
      
      {!status.connected && !status.connecting && (
        <button
          onClick={handleReconnect}
          className="w-full mt-2 px-2 py-1 text-xs btn btn-outline"
        >
          Reconnect
        </button>
      )}
    </div>
  );
};

export default ConnectionStatus;
