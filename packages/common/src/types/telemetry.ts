export interface TelemetryEvent {
  timestamp: string;
  eventType: string;
  source: string;
  data: Record<string, unknown>;
  metadata?: Record<string, string>;
}

export interface WeatherTelemetryEvent extends TelemetryEvent {
  data: {
    temperature: number;
    humidity?: number;
    pressure?: number;
    windSpeed?: number;
    windDirection?: number;
    precipitation?: number;
    location?: {
      latitude: number;
      longitude: number;
    };
  };
}

export interface SystemTelemetryEvent extends TelemetryEvent {
  data: {
    cpuUsage?: number;
    memoryUsage?: number;
    diskUsage?: number;
    responseTime?: number;
    errorCount?: number;
  };
}
