import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { SimulationState, SimulationControls, Metrics, Vehicle, Building } from '../types';

interface SimulationStore extends SimulationState, SimulationControls {
  // Actions for simulation state
  setTime: (time: number) => void;
  setVehicles: (vehicles: Vehicle[]) => void;
  setBuildings: (buildings: Building[]) => void;
  setTrafficDensity: (density: number) => void;
  setSolarInput: (input: number) => void;
  setPollutionLevel: (level: number) => void;
  setEnergyConsumption: (consumption: number) => void;
  setEvQueueCount: (count: number) => void;
  setWeather: (weather: SimulationState['weather']) => void;
  
  // Actions for controls
  setPlayState: (state: SimulationControls['playState']) => void;
  setTimeScale: (scale: number) => void;
  togglePollutionHeatmap: () => void;
  toggleTrafficFlow: () => void;
  toggleSolarOverlay: () => void;
  setDensity: (density: number) => void;
  setSolarIntensity: (intensity: number) => void;
  
  // Metrics
  metrics: Metrics;
  setMetrics: (metrics: Metrics) => void;
  
  // History for charts
  chartData: Record<string, any[]>;
  addChartDataPoint: (key: string, data: any) => void;
  clearChartData: () => void;
}

const initialState: SimulationState & SimulationControls = {
  time: 0,
  vehicles: [],
  buildings: [],
  trafficDensity: 50,
  solarInput: 75,
  pollutionLevel: 30,
  energyConsumption: 85,
  evQueueCount: 5,
  weather: {
    temperature: 22,
    humidity: 65,
    windSpeed: 5,
    cloudCover: 20,
  },
  playState: 'playing',
  timeScale: 1,
  showPollutionHeatmap: false,
  showTrafficFlow: true,
  showSolarOverlay: false,
  density: 50,
  solarIntensity: 75,
};

const initialMetrics: Metrics = {
  totalVehicles: 0,
  averageSpeed: 0,
  pollutionLevel: 30,
  energyConsumption: 85,
  evChargingStations: 12,
  solarEnergyGenerated: 150,
};

export const useSimulationStore = create<SimulationStore>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,
    metrics: initialMetrics,
    chartData: {},

    // Simulation state actions
    setTime: (time) => set({ time }),
    
    setVehicles: (vehicles) => {
      set({ vehicles });
      // Update metrics when vehicles change
      const { setMetrics } = get();
      const metrics = get().metrics;
      const avgSpeed = vehicles.reduce((sum, v) => sum + v.speed, 0) / vehicles.length || 0;
      setMetrics({ ...metrics, totalVehicles: vehicles.length, averageSpeed: avgSpeed });
    },
    
    setBuildings: (buildings) => set({ buildings }),
    
    setTrafficDensity: (density) => set({ trafficDensity: density, density }),
    
    setSolarInput: (input) => set({ solarInput: input, solarIntensity: input }),
    
    setPollutionLevel: (level) => {
      set({ pollutionLevel: level });
      const { metrics, setMetrics } = get();
      setMetrics({ ...metrics, pollutionLevel: level });
    },
    
    setEnergyConsumption: (consumption) => {
      set({ energyConsumption: consumption });
      const { metrics, setMetrics } = get();
      setMetrics({ ...metrics, energyConsumption: consumption });
    },
    
    setEvQueueCount: (count) => set({ evQueueCount: count }),
    
    setWeather: (weather) => set({ weather }),

    // Control actions
    setPlayState: (playState) => set({ playState }),
    
    setTimeScale: (timeScale) => set({ timeScale }),
    
    togglePollutionHeatmap: () => set((state) => ({ showPollutionHeatmap: !state.showPollutionHeatmap })),
    
    toggleTrafficFlow: () => set((state) => ({ showTrafficFlow: !state.showTrafficFlow })),
    
    toggleSolarOverlay: () => set((state) => ({ showSolarOverlay: !state.showSolarOverlay })),
    
    setDensity: (density) => set({ density, trafficDensity: density }),
    
    setSolarIntensity: (intensity) => set({ solarIntensity: intensity, solarInput: intensity }),

    // Metrics
    setMetrics: (metrics) => set({ metrics }),

    // Chart data management
    addChartDataPoint: (key, data) => set((state) => {
      const newData = [...(state.chartData[key] || []), data];
      // Keep only last 100 data points to prevent memory issues
      if (newData.length > 100) newData.shift();
      return {
        chartData: {
          ...state.chartData,
          [key]: newData,
        },
      };
    }),

    clearChartData: () => set({ chartData: {} }),
  }))
);

// Helper function to generate mock data
export const generateMockData = () => {
  const { setVehicles, setBuildings, setTime } = useSimulationStore.getState();
  const buildings = Array.from({ length: 50 }, (_, i) => ({
    id: `building-${i}`,
    position: [
      (Math.random() - 0.5) * 200,
      0,
      (Math.random() - 0.5) * 200,
    ] as [number, number, number],
    height: 20 + Math.random() * 80,
    type: i % 3 === 0 ? 'commercial' : 'residential',
    color: i % 3 === 0 ? '#3b82f6' : '#10b981',
    solarPanelEnabled: Math.random() > 0.7,
    energyConsumption: Math.random() * 100,
  }));

  const vehicles = Array.from({ length: 20 }, (_, i) => ({
    id: `vehicle-${i}`,
    position: [
      (Math.random() - 0.5) * 400,
      1,
      (Math.random() - 0.5) * 400,
    ] as [number, number, number],
    rotation: [0, Math.random() * Math.PI * 2, 0] as [number, number, number],
    type: ['car', 'bus', 'truck', 'bike'][Math.floor(Math.random() * 4)] as any,
    speed: Math.random() * 50 + 10,
    targetPosition: [
      (Math.random() - 0.5) * 400,
      1,
      (Math.random() - 0.5) * 400,
    ] as [number, number, number],
  }));

  setBuildings(buildings);
  setVehicles(vehicles);

  // Start time progression
  let currentTime = 0;
  setInterval(() => {
    currentTime += 0.1;
    setTime(currentTime);
  }, 100);
};
