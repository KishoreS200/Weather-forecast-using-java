export interface GeoJSONFeature {
  type: 'Feature';
  properties: {
    name: string;
    temperature?: number;
    humidity?: number;
    pressure?: number;
    buildingHeight?: number;
    buildingType?: string;
    roadType?: string;
  };
  geometry: {
    type: 'Point' | 'LineString' | 'Polygon';
    coordinates: number[] | number[][] | number[][][];
  };
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

export interface Vehicle {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  type: 'car' | 'bus' | 'truck' | 'bike';
  speed: number;
  targetPosition: [number, number, number];
}

export interface Building {
  id: string;
  position: [number, number, number];
  height: number;
  type: string;
  color: string;
  solarPanelEnabled: boolean;
  energyConsumption: number;
}

export interface SimulationState {
  time: number;
  vehicles: Vehicle[];
  buildings: Building[];
  trafficDensity: number;
  solarInput: number;
  pollutionLevel: number;
  energyConsumption: number;
  evQueueCount: number;
  weather: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    cloudCover: number;
  };
}

export interface Metrics {
  totalVehicles: number;
  averageSpeed: number;
  pollutionLevel: number;
  energyConsumption: number;
  evChargingStations: number;
  solarEnergyGenerated: number;
}

export interface ChartDataPoint {
  time: string;
  value: number;
  [key: string]: any;
}

export interface SimulationControls {
  playState: 'playing' | 'paused' | 'stopped';
  timeScale: number;
  showPollutionHeatmap: boolean;
  showTrafficFlow: boolean;
  showSolarOverlay: boolean;
  density: number;
  solarIntensity: number;
}

export interface WebSocketMessage {
  type: 'SIMULATION_UPDATE' | 'VEHICLE_UPDATE' | 'BUILDING_UPDATE' | 'METRICS_UPDATE';
  payload: any;
  timestamp: number;
}
