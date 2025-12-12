import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { SimulationState, Metrics, ChartDataPoint } from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    
    this.api = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // Historical data endpoints
  async getHistoricalData(startDate: string, endDate: string): Promise<ChartDataPoint[]> {
    try {
      const response: AxiosResponse<ChartDataPoint[]> = await this.api.get('/api/historical', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch historical data:', error);
      // Return mock data on error
      return this.getMockHistoricalData();
    }
  }

  async getWeatherHistory(): Promise<ChartDataPoint[]> {
    try {
      const response = await this.api.get('/api/weather/history');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch weather history:', error);
      return this.getMockWeatherHistory();
    }
  }

  async getEnergyConsumptionHistory(): Promise<ChartDataPoint[]> {
    try {
      const response = await this.api.get('/api/energy/consumption');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch energy consumption history:', error);
      return this.getMockEnergyHistory();
    }
  }

  async getPollutionHistory(): Promise<ChartDataPoint[]> {
    try {
      const response = await this.api.get('/api/pollution/history');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch pollution history:', error);
      return this.getMockPollutionHistory();
    }
  }

  // Metrics endpoints
  async getCurrentMetrics(): Promise<Metrics> {
    try {
      const response: AxiosResponse<Metrics> = await this.api.get('/api/metrics/current');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch current metrics:', error);
      return this.getMockMetrics();
    }
  }

  // Simulation endpoints
  async getSimulationState(): Promise<SimulationState> {
    try {
      const response: AxiosResponse<SimulationState> = await this.api.get('/api/simulation/state');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch simulation state:', error);
      return this.getMockSimulationState();
    }
  }

  async updateSimulationConfig(config: Partial<SimulationState>): Promise<void> {
    try {
      await this.api.put('/api/simulation/config', config);
    } catch (error) {
      console.error('Failed to update simulation config:', error);
      throw error;
    }
  }

  // Mock data generators for development
  private getMockHistoricalData(): ChartDataPoint[] {
    const data: ChartDataPoint[] = [];
    const now = new Date();
    
    for (let i = 23; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60 * 60 * 1000);
      data.push({
        time: time.toISOString(),
        value: Math.random() * 100,
        pollution: Math.random() * 80,
        energy: Math.random() * 90,
        vehicles: Math.floor(Math.random() * 50),
      });
    }
    
    return data;
  }

  private getMockWeatherHistory(): ChartDataPoint[] {
    const data: ChartDataPoint[] = [];
    const now = new Date();
    
    for (let i = 23; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60 * 60 * 1000);
      data.push({
        time: time.toISOString(),
        temperature: 15 + Math.random() * 20,
        humidity: 40 + Math.random() * 40,
        windSpeed: Math.random() * 15,
        cloudCover: Math.random() * 100,
      });
    }
    
    return data;
  }

  private getMockEnergyHistory(): ChartDataPoint[] {
    const data: ChartDataPoint[] = [];
    const now = new Date();
    
    for (let i = 23; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60 * 60 * 1000);
      data.push({
        time: time.toISOString(),
        consumption: 50 + Math.random() * 50,
        solarGenerated: Math.random() * 100,
        gridUsage: Math.random() * 80,
      });
    }
    
    return data;
  }

  private getMockPollutionHistory(): ChartDataPoint[] {
    const data: ChartDataPoint[] = [];
    const now = new Date();
    
    for (let i = 23; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60 * 60 * 1000);
      data.push({
        time: time.toISOString(),
        airQuality: 20 + Math.random() * 60,
        co2: Math.random() * 400,
        nox: Math.random() * 50,
      });
    }
    
    return data;
  }

  private getMockMetrics(): Metrics {
    return {
      totalVehicles: Math.floor(Math.random() * 100),
      averageSpeed: Math.random() * 60,
      pollutionLevel: Math.random() * 100,
      energyConsumption: Math.random() * 100,
      evChargingStations: 12,
      solarEnergyGenerated: Math.random() * 200,
    };
  }

  private getMockSimulationState(): SimulationState {
    return {
      time: Date.now(),
      vehicles: [],
      buildings: [],
      trafficDensity: Math.random() * 100,
      solarInput: Math.random() * 100,
      pollutionLevel: Math.random() * 100,
      energyConsumption: Math.random() * 100,
      evQueueCount: Math.floor(Math.random() * 20),
      weather: {
        temperature: 15 + Math.random() * 20,
        humidity: 40 + Math.random() * 40,
        windSpeed: Math.random() * 15,
        cloudCover: Math.random() * 100,
      },
    };
  }
}

export const apiService = new ApiService();
