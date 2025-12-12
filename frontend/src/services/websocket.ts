import { io, Socket } from 'socket.io-client';
import { WebSocketMessage, SimulationState, Vehicle, Building, Metrics } from '../types';

type WebSocketCallback = (data: any) => void;

class WebSocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private callbacks: Record<string, WebSocketCallback[]> = {};
  private isConnecting = false;

  constructor() {
    this.connect();
  }

  connect(): void {
    if (this.socket?.connected || this.isConnecting) return;

    this.isConnecting = true;
    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8080';

    console.log('Connecting to WebSocket:', wsUrl);

    this.socket = io(wsUrl, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
    });

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected:', this.socket?.id);
      this.isConnecting = false;
      this.reconnectAttempts = 0;
      this.emit('connection-status', { connected: true, id: this.socket?.id });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ WebSocket disconnected:', reason);
      this.isConnecting = false;
      this.emit('connection-status', { connected: false, reason });
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ WebSocket connection error:', error);
      this.isConnecting = false;
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
        this.emit('connection-status', { 
          connected: false, 
          error: 'Max reconnection attempts reached' 
        });
      }
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('🔄 WebSocket reconnected after', attemptNumber, 'attempts');
      this.emit('connection-status', { connected: true, reconnect: true, attemptNumber });
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('❌ WebSocket reconnection error:', error);
    });

    // Simulation data events
    this.socket.on('simulation-update', (data: SimulationState) => {
      this.handleMessage('SIMULATION_UPDATE', data);
    });

    this.socket.on('vehicle-update', (data: Vehicle[]) => {
      this.handleMessage('VEHICLE_UPDATE', data);
    });

    this.socket.on('building-update', (data: Building[]) => {
      this.handleMessage('BUILDING_UPDATE', data);
    });

    this.socket.on('metrics-update', (data: Metrics) => {
      this.handleMessage('METRICS_UPDATE', data);
    });

    // Raw message handler
    this.socket.on('message', (message: WebSocketMessage) => {
      this.handleMessage(message.type, message.payload);
    });
  }

  private handleMessage(type: string, payload: any): void {
    console.log('📨 WebSocket message:', type, payload);
    
    const callbacks = this.callbacks[type] || [];
    callbacks.forEach(callback => {
      try {
        callback(payload);
      } catch (error) {
        console.error(`Error in WebSocket callback for ${type}:`, error);
      }
    });
  }

  // Subscribe to message types
  on(type: string, callback: WebSocketCallback): void {
    if (!this.callbacks[type]) {
      this.callbacks[type] = [];
    }
    this.callbacks[type].push(callback);
  }

  // Unsubscribe from message types
  off(type: string, callback?: WebSocketCallback): void {
    if (!this.callbacks[type]) return;

    if (callback) {
      this.callbacks[type] = this.callbacks[type].filter(cb => cb !== callback);
    } else {
      delete this.callbacks[type];
    }
  }

  // Emit custom events (if needed)
  emit(event: string, data?: any): void {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('WebSocket not connected, cannot emit event:', event);
    }
  }

  // Send simulation control commands
  sendSimulationControl(command: string, data?: any): void {
    this.emit('simulation-control', { command, data, timestamp: Date.now() });
  }

  sendDensityUpdate(density: number): void {
    this.emit('density-update', { density, timestamp: Date.now() });
  }

  sendSolarInputUpdate(solarInput: number): void {
    this.emit('solar-input-update', { solarInput, timestamp: Date.now() });
  }

  sendPlayStateChange(playState: 'playing' | 'paused' | 'stopped'): void {
    this.emit('play-state-change', { playState, timestamp: Date.now() });
  }

  sendTimeScaleChange(timeScale: number): void {
    this.emit('time-scale-change', { timeScale, timestamp: Date.now() });
  }

  // Connection status
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  getConnectionStatus() {
    return {
      connected: this.isConnected(),
      connecting: this.isConnecting,
      reconnectAttempts: this.reconnectAttempts,
      socketId: this.socket?.id,
    };
  }

  // Cleanup
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.callbacks = {};
    this.isConnecting = false;
  }

  // Force reconnection
  reconnect(): void {
    this.disconnect();
    setTimeout(() => this.connect(), 1000);
  }
}

// Create singleton instance
export const webSocketService = new WebSocketService();

// Utility functions for common use cases
export const subscribeToSimulationUpdates = (callback: (data: SimulationState) => void) => {
  webSocketService.on('SIMULATION_UPDATE', callback);
  return () => webSocketService.off('SIMULATION_UPDATE', callback);
};

export const subscribeToVehicleUpdates = (callback: (data: Vehicle[]) => void) => {
  webSocketService.on('VEHICLE_UPDATE', callback);
  return () => webSocketService.off('VEHICLE_UPDATE', callback);
};

export const subscribeToBuildingUpdates = (callback: (data: Building[]) => void) => {
  webSocketService.on('BUILDING_UPDATE', callback);
  return () => webSocketService.off('BUILDING_UPDATE', callback);
};

export const subscribeToMetricsUpdates = (callback: (data: Metrics) => void) => {
  webSocketService.on('METRICS_UPDATE', callback);
  return () => webSocketService.off('METRICS_UPDATE', callback);
};

export const subscribeToConnectionStatus = (callback: (data: any) => void) => {
  webSocketService.on('connection-status', callback);
  return () => webSocketService.off('connection-status', callback);
};
