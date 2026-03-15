export interface SensorData {
  id: string;
  deviceId: string;
  temperature: number;
  humidity: number;
  ammonia: number;
  recordedAt: string;
}

export interface AlertData {
  id: string;
  deviceId: string;
  type: string;
  severity: "info" | "warning" | "critical";
  message: string;
  createdAt: string;
}

export interface DeviceData {
  id: string;
  deviceId: string;
  name: string;
  location: string;
  lastSeenAt: string | null;
  status: string;
}

export interface ThresholdData {
  id: string;
  minTemperature: number;
  maxTemperature: number;
  minHumidity: number;
  maxHumidity: number;
  maxAmmonia: number;
}

export interface DashboardData {
  latestReading: SensorData | null;
  readings: SensorData[];
  alerts: AlertData[];
  devices: DeviceData[];
  thresholds: ThresholdData;
}

export interface ChartDataPoint {
  time: string;
  temperature: number;
  humidity: number;
  ammonia: number;
}
