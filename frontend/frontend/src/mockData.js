// Mock sensor readings
export const sensorData = {
  soilMoisture: 68,
  temperature: 27,
  humidity: 55,
  waterTank: 82,
};

// Mock zone data
export const zones = [
  { id: 'A', name: 'Zone A', moisture: 70, status: 'healthy', irrigating: true },
  { id: 'B', name: 'Zone B', moisture: 35, status: 'warning', irrigating: false },
  { id: 'C', name: 'Zone C', moisture: 82, status: 'healthy', irrigating: false },
];

// Mock sensors list
export const sensors = [
  {
    id: 1,
    name: 'Moisture Sensor 1',
    type: 'soil_moisture',
    value: 70,
    unit: '%',
    battery: 80,
    signal: 'Excellent',
    signalStrength: 95,
    status: 'active',
    zone: 'Zone A',
    lastUpdated: '12:35 PM',
  },
  {
    id: 2,
    name: 'Moisture Sensor 2',
    type: 'soil_moisture',
    value: 35,
    unit: '%',
    battery: 45,
    signal: 'Good',
    signalStrength: 70,
    status: 'warning',
    zone: 'Zone B',
    lastUpdated: '12:35 PM',
  },
  {
    id: 3,
    name: 'Temperature (DHT22)',
    type: 'temperature',
    value: 27,
    unit: '°C',
    battery: 90,
    signal: 'Excellent',
    signalStrength: 98,
    status: 'active',
    zone: 'All Zones',
    lastUpdated: '12:35 PM',
  },
  {
    id: 4,
    name: 'Humidity (DHT22)',
    type: 'humidity',
    value: 55,
    unit: '%',
    battery: 90,
    signal: 'Excellent',
    signalStrength: 98,
    status: 'active',
    zone: 'All Zones',
    lastUpdated: '12:35 PM',
  },
  {
    id: 5,
    name: 'Water Level',
    type: 'water_level',
    value: 82,
    unit: '%',
    battery: 60,
    signal: 'Fair',
    signalStrength: 55,
    status: 'active',
    zone: 'Tank',
    lastUpdated: '12:34 PM',
  },
];

// Trend chart data (24h)
export const trendData24h = Array.from({ length: 24 }, (_, i) => ({
  time: `${(i).toString().padStart(2, '0')}:00`,
  moisture: Math.round(60 + Math.sin(i * 0.4) * 8 + Math.random() * 4),
  temperature: Math.round(24 + Math.sin(i * 0.3 - 1) * 4 + Math.random() * 2),
  humidity: Math.round(52 + Math.cos(i * 0.35) * 5 + Math.random() * 3),
}));

// Trend chart data (1h — 12 data points)
export const trendData1h = Array.from({ length: 12 }, (_, i) => ({
  time: `${i * 5}m`,
  moisture: Math.round(66 + Math.sin(i * 0.8) * 3),
  temperature: Math.round(26 + Math.sin(i * 0.6) * 1.5),
  humidity: Math.round(54 + Math.cos(i * 0.7) * 2),
}));

// Trend chart data (7d)
export const trendData7d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
  time: day,
  moisture: Math.round(62 + Math.random() * 15),
  temperature: Math.round(24 + Math.random() * 7),
  humidity: Math.round(50 + Math.random() * 12),
}));

// Water usage analytics
export const waterUsageData = [
  { day: 'Mon', liters: 120 },
  { day: 'Tue', liters: 85 },
  { day: 'Wed', liters: 145 },
  { day: 'Thu', liters: 60 },
  { day: 'Fri', liters: 130 },
  { day: 'Sat', liters: 110 },
  { day: 'Sun', liters: 95 },
];

// Alerts
export const alertsData = [
  {
    id: 1,
    severity: 'warning',
    title: 'Zone B — Low Moisture',
    message: 'Current: 35% — below 40% threshold. Irrigation recommended.',
    time: '12:30 PM',
    date: 'Today',
    read: false,
  },
  {
    id: 2,
    severity: 'danger',
    title: 'Water Tank Critical',
    message: 'Tank at 12% — refill required before next scheduled cycle.',
    time: '11:45 AM',
    date: 'Today',
    read: false,
  },
  {
    id: 3,
    severity: 'info',
    title: 'Moisture Sensor 2 — Offline',
    message: 'No response in 15 minutes. Check field connection.',
    time: '11:20 AM',
    date: 'Today',
    read: false,
  },
  {
    id: 4,
    severity: 'warning',
    title: 'Zone B — Dry Condition',
    message: 'Auto-irrigation triggered successfully at 06:05 AM.',
    time: '06:00 AM',
    date: 'Yesterday',
    read: true,
  },
  {
    id: 5,
    severity: 'info',
    title: 'Sensor 2 — Brief Disconnect',
    message: 'Connection restored after 3 minutes. No data lost.',
    time: '09:12 AM',
    date: 'Yesterday',
    read: true,
  },
  {
    id: 6,
    severity: 'success',
    title: 'Irrigation Cycle Complete',
    message: 'Zone A irrigation completed. Moisture rose from 58% to 71%.',
    time: '07:30 AM',
    date: 'Yesterday',
    read: true,
  },
];

// Schedule data
export const scheduleData = [
  { id: 1, day: 'Monday', time: '06:00 AM', zones: ['A', 'B'], duration: 20, enabled: true },
  { id: 2, day: 'Wednesday', time: '06:00 AM', zones: ['A', 'B', 'C'], duration: 20, enabled: true },
  { id: 3, day: 'Friday', time: '06:00 AM', zones: ['A', 'C'], duration: 15, enabled: true },
];

// Efficiency data for donut chart
export const efficiencyScore = 92;
export const moistureAvgLastWeek = 67;
export const moistureAvgLastMonth = 71;

// Temperature trend for analytics
export const temperatureTrend = [
  { day: 'Mon', temp: 23 },
  { day: 'Tue', temp: 25 },
  { day: 'Wed', temp: 27 },
  { day: 'Thu', temp: 26 },
  { day: 'Fri', temp: 28 },
  { day: 'Sat', temp: 29 },
  { day: 'Sun', temp: 27 },
];
