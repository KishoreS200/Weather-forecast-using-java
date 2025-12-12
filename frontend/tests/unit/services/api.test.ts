import { ApiService } from '../../../services/api';
import { ChartDataPoint, Metrics, SimulationState } from '../../../types';

// Mock axios
jest.mock('axios');
const axios = require('axios');

describe('ApiService', () => {
  let apiService: ApiService;

  beforeEach(() => {
    apiService = new ApiService();
    jest.clearAllMocks();
  });

  describe('Historical Data', () => {
    it('should fetch historical data successfully', async () => {
      const mockData: ChartDataPoint[] = [
        { time: '2023-01-01T00:00:00Z', value: 100 },
        { time: '2023-01-01T01:00:00Z', value: 120 },
      ];

      (axios.create().get as jest.Mock).mockResolvedValue({
        data: mockData,
      });

      const result = await apiService.getHistoricalData('2023-01-01', '2023-01-02');

      expect(result).toEqual(mockData);
      expect(axios.create().get).toHaveBeenCalledWith('/api/historical', {
        params: { startDate: '2023-01-01', endDate: '2023-01-02' }
      });
    });

    it('should return mock data when API fails', async () => {
      (axios.create().get as jest.Mock).mockRejectedValue(new Error('API Error'));

      const result = await apiService.getHistoricalData('2023-01-01', '2023-01-02');

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should fetch weather history', async () => {
      const mockWeatherData: ChartDataPoint[] = [
        { time: '2023-01-01T00:00:00Z', temperature: 20, humidity: 65 },
      ];

      (axios.create().get as jest.Mock).mockResolvedValue({
        data: mockWeatherData,
      });

      const result = await apiService.getWeatherHistory();

      expect(result).toEqual(mockWeatherData);
    });

    it('should fetch energy consumption history', async () => {
      const mockEnergyData: ChartDataPoint[] = [
        { time: '2023-01-01T00:00:00Z', consumption: 80, solarGenerated: 30 },
      ];

      (axios.create().get as jest.Mock).mockResolvedValue({
        data: mockEnergyData,
      });

      const result = await apiService.getEnergyConsumptionHistory();

      expect(result).toEqual(mockEnergyData);
    });

    it('should fetch pollution history', async () => {
      const mockPollutionData: ChartDataPoint[] = [
        { time: '2023-01-01T00:00:00Z', airQuality: 75, co2: 300 },
      ];

      (axios.create().get as jest.Mock).mockResolvedValue({
        data: mockPollutionData,
      });

      const result = await apiService.getPollutionHistory();

      expect(result).toEqual(mockPollutionData);
    });
  });

  describe('Metrics', () => {
    it('should fetch current metrics', async () => {
      const mockMetrics: Metrics = {
        totalVehicles: 45,
        averageSpeed: 32.5,
        pollutionLevel: 35.2,
        energyConsumption: 68.4,
        evChargingStations: 12,
        solarEnergyGenerated: 156.8,
      };

      (axios.create().get as jest.Mock).mockResolvedValue({
        data: mockMetrics,
      });

      const result = await apiService.getCurrentMetrics();

      expect(result).toEqual(mockMetrics);
    });

    it('should return mock metrics when API fails', async () => {
      (axios.create().get as jest.Mock).mockRejectedValue(new Error('API Error'));

      const result = await apiService.getCurrentMetrics();

      expect(result).toBeDefined();
      expect(result).toHaveProperty('totalVehicles');
      expect(result).toHaveProperty('averageSpeed');
      expect(result).toHaveProperty('pollutionLevel');
    });
  });

  describe('Simulation State', () => {
    it('should fetch simulation state', async () => {
      const mockState: SimulationState = {
        time: Date.now(),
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
      };

      (axios.create().get as jest.Mock).mockResolvedValue({
        data: mockState,
      });

      const result = await apiService.getSimulationState();

      expect(result).toEqual(mockState);
    });

    it('should update simulation configuration', async () => {
      const config = { trafficDensity: 75 };
      (axios.create().put as jest.Mock).mockResolvedValue({});

      await apiService.updateSimulationConfig(config);

      expect(axios.create().put).toHaveBeenCalledWith('/api/simulation/config', config);
    });

    it('should handle configuration update errors', async () => {
      const config = { trafficDensity: 75 };
      (axios.create().put as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(apiService.updateSimulationConfig(config)).rejects.toThrow('Update failed');
    });
  });

  describe('Mock Data Generation', () => {
    it('generates historical data with correct structure', async () => {
      const result = await apiService.getHistoricalData('2023-01-01', '2023-01-02');

      expect(Array.isArray(result)).toBe(true);
      result.forEach((item: ChartDataPoint) => {
        expect(item).toHaveProperty('time');
        expect(item).toHaveProperty('value');
        expect(typeof item.time).toBe('string');
        expect(typeof item.value).toBe('number');
      });
    });

    it('generates 24 hours of data', async () => {
      const result = await apiService.getHistoricalData('2023-01-01', '2023-01-02');

      expect(result.length).toBe(24);
    });

    it('generates mock metrics with valid ranges', async () => {
      const result = await apiService.getCurrentMetrics();

      expect(result.totalVehicles).toBeGreaterThanOrEqual(0);
      expect(result.averageSpeed).toBeGreaterThanOrEqual(0);
      expect(result.pollutionLevel).toBeGreaterThanOrEqual(0);
      expect(result.energyConsumption).toBeGreaterThanOrEqual(0);
      expect(result.evChargingStations).toBe(12);
      expect(result.solarEnergyGenerated).toBeGreaterThanOrEqual(0);
    });
  });
});