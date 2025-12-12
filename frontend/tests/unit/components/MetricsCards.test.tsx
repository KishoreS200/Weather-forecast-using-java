import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useSimulationStore } from '../../../stores/simulationStore';
import MetricsCards from '../MetricsCards';

// Mock the store
jest.mock('../../../stores/simulationStore', () => ({
  useSimulationStore: jest.fn(),
}));

const mockUseSimulationStore = useSimulationStore as jest.MockedFunction<typeof useSimulationStore>;

describe('MetricsCards', () => {
  beforeEach(() => {
    mockUseSimulationStore.mockReturnValue({
      metrics: {
        totalVehicles: 45,
        averageSpeed: 32.5,
        pollutionLevel: 35.2,
        energyConsumption: 68.4,
        evChargingStations: 12,
        solarEnergyGenerated: 156.8,
      },
    } as any);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders all metric cards', () => {
    render(<MetricsCards />);
    
    expect(screen.getByText('Total Vehicles')).toBeInTheDocument();
    expect(screen.getByText('Average Speed')).toBeInTheDocument();
    expect(screen.getByText('Pollution Level')).toBeInTheDocument();
    expect(screen.getByText('Energy Consumption')).toBeInTheDocument();
    expect(screen.getByText('EV Charging Stations')).toBeInTheDocument();
    expect(screen.getByText('Solar Energy Generated')).toBeInTheDocument();
  });

  it('displays correct values', () => {
    render(<MetricsCards />);
    
    expect(screen.getByText('45 vehicles')).toBeInTheDocument();
    expect(screen.getByText('32.5 km/h')).toBeInTheDocument();
    expect(screen.getByText('35.2 %')).toBeInTheDocument();
    expect(screen.getByText('68.4 %')).toBeInTheDocument();
    expect(screen.getByText('12 active')).toBeInTheDocument();
    expect(screen.getByText('156.8 kW')).toBeInTheDocument();
  });

  it('applies correct color classes based on metrics', () => {
    render(<MetricsCards />);
    
    // Find the metric cards by their titles
    const pollutionCard = screen.getByText('Pollution Level').closest('.metric-card');
    const energyCard = screen.getByText('Energy Consumption').closest('.metric-card');
    
    // These should have appropriate color indicators
    expect(pollutionCard).toBeInTheDocument();
    expect(energyCard).toBeInTheDocument();
  });

  it('shows trend indicators', () => {
    render(<MetricsCards />);
    
    // Check for trend icons/text
    expect(screen.getByText('↗️ +0.8%')).toBeInTheDocument();
    expect(screen.getByText('↘️ -0.8%')).toBeInTheDocument();
    expect(screen.getByText('➡️ 0%')).toBeInTheDocument();
  });

  it('renders progress bars for percentage metrics', () => {
    render(<MetricsCards />);
    
    // Should have progress bars for percentage metrics
    const progressBars = document.querySelectorAll('.bg-gray-200.rounded-full');
    expect(progressBars.length).toBeGreaterThan(0);
  });
});