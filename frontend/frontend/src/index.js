import { useState, useEffect, useCallback } from 'react';
import { sensorData, zones as initialZones, alertsData } from './mockData';

export function useSensors() {
  const [readings, setReadings] = useState(sensorData);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Simulate live updates every 10s
  useEffect(() => {
    const id = setInterval(() => {
      setReadings(prev => ({
        soilMoisture: Math.min(100, Math.max(0, prev.soilMoisture + (Math.random() - 0.5) * 2)),
        temperature: Math.min(40, Math.max(15, prev.temperature + (Math.random() - 0.5) * 0.5)),
        humidity: Math.min(100, Math.max(20, prev.humidity + (Math.random() - 0.5) * 1.5)),
        waterTank: Math.max(0, prev.waterTank - Math.random() * 0.3),
      }));
      setLastUpdated(new Date());
    }, 10000);
    return () => clearInterval(id);
  }, []);

  return { readings, lastUpdated };
}

export function useIrrigation() {
  const [zones, setZones] = useState(initialZones);
  const [autoMode, setAutoMode] = useState(true);
  const [threshold, setThreshold] = useState(40);

  const startZone = useCallback((zoneId) => {
    setZones(prev => prev.map(z => z.id === zoneId ? { ...z, irrigating: true } : z));
  }, []);

  const stopZone = useCallback((zoneId) => {
    setZones(prev => prev.map(z => z.id === zoneId ? { ...z, irrigating: false } : z));
  }, []);

  const toggleZone = useCallback((zoneId) => {
    setZones(prev => prev.map(z => z.id === zoneId ? { ...z, irrigating: !z.irrigating } : z));
  }, []);

  const isAnyIrrigating = zones.some(z => z.irrigating);

  return { zones, autoMode, setAutoMode, threshold, setThreshold, startZone, stopZone, toggleZone, isAnyIrrigating };
}

export function useAlerts() {
  const [alerts, setAlerts] = useState(alertsData);

  const markRead = useCallback((id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  }, []);

  const markAllRead = useCallback(() => {
    setAlerts(prev => prev.map(a => ({ ...a, read: true })));
  }, []);

  const dismissAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  const unreadCount = alerts.filter(a => !a.read).length;

  return { alerts, markRead, markAllRead, dismissAlert, unreadCount };
}
