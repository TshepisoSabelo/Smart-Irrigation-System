import { useState } from 'react';
import { Droplets, Thermometer, Wind, Waves, ChevronRight } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import { Card, CardHeader, Battery, SignalBars, Badge, SectionLabel } from './index.jsx';
import { sensors, trendData24h } from './mockData';
import './Sensors.css';

const ICON_MAP = {
  soil_moisture: { icon: Droplets, color: 'var(--teal)' },
  temperature: { icon: Thermometer, color: 'var(--amber)' },
  humidity: { icon: Wind, color: 'var(--blue)' },
  water_level: { icon: Waves, color: 'var(--blue)' },
};

const STATUS_BADGE = {
  active: 'success',
  warning: 'warning',
  error: 'danger',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 6, padding: '6px 10px', fontSize: 11 }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 2 }}>{label}</p>
      <p style={{ color: 'var(--teal)', fontWeight: 600 }}>{Math.round(payload[0].value)}%</p>
    </div>
  );
};

export default function SensorsPage() {
  const [selected, setSelected] = useState(sensors[0]);

  const detailData = trendData24h.slice(0, 12).map((d) => ({
    time: d.time,
    value: selected.type === 'soil_moisture' ? d.moisture
         : selected.type === 'temperature' ? d.temperature
         : d.humidity,
  }));

  const { icon: Icon, color } = ICON_MAP[selected.type] || ICON_MAP.soil_moisture;

  return (
    <div className="sensors-page">
      <div className="sensors-layout">
        {/* Sensor table */}
        <div className="sensors-list">
          <SectionLabel>All Sensors</SectionLabel>
          <div className="sensor-cards">
            {sensors.map(sensor => {
              const { icon: SIcon, color: sColor } = ICON_MAP[sensor.type] || ICON_MAP.soil_moisture;
              return (
                <button
                  key={sensor.id}
                  className={`sensor-row ${selected.id === sensor.id ? 'sensor-row--active' : ''}`}
                  onClick={() => setSelected(sensor)}
                >
                  <div className="sensor-row-icon" style={{ background: `${sColor}15`, color: sColor }}>
                    <SIcon size={16} strokeWidth={1.75} />
                  </div>
                  <div className="sensor-row-body">
                    <div className="sensor-row-top">
                      <span className="sensor-row-name">{sensor.name}</span>
                      <span className="sensor-row-val" style={{ color: sColor }}>
                        {sensor.value}{sensor.unit}
                      </span>
                    </div>
                    <div className="sensor-row-meta">
                      <span className="sensor-zone">{sensor.zone}</span>
                      <Badge variant={STATUS_BADGE[sensor.status]}>
                        {sensor.status}
                      </Badge>
                    </div>
                  </div>
                  <ChevronRight size={14} strokeWidth={1.5} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Detail panel */}
        <div className="sensor-detail">
          <SectionLabel>Sensor Detail</SectionLabel>
          <Card className="detail-hero">
            <div className="detail-hero-top">
              <div className="detail-icon" style={{ background: `${color}20`, color }}>
                <Icon size={24} strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="detail-name">{selected.name}</h3>
                <p className="detail-zone">{selected.zone}</p>
              </div>
              <Badge variant={STATUS_BADGE[selected.status]}>{selected.status}</Badge>
            </div>

            <div className="detail-value" style={{ color }}>
              {selected.value}
              <span className="detail-unit">{selected.unit}</span>
            </div>

            <div className="detail-meta-grid">
              <div className="detail-meta-item">
                <p className="meta-label">Battery</p>
                <div className="meta-value-row">
                  <Battery level={selected.battery} />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{selected.battery}%</span>
                </div>
              </div>
              <div className="detail-meta-item">
                <p className="meta-label">Signal</p>
                <div className="meta-value-row">
                  <SignalBars strength={selected.signalStrength} />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{selected.signal}</span>
                </div>
              </div>
              <div className="detail-meta-item">
                <p className="meta-label">Last update</p>
                <p className="meta-val">{selected.lastUpdated}</p>
              </div>
              <div className="detail-meta-item">
                <p className="meta-label">Type</p>
                <p className="meta-val" style={{ textTransform: 'capitalize' }}>{selected.type.replace('_', ' ')}</p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="12-Hour History" />
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={detailData} margin={{ top: 5, right: 4, left: -24, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(138,210,60,0.06)" strokeDasharray="4 4" />
                  <XAxis dataKey="time" tick={{ fill: '#4a6038', fontSize: 10 }} axisLine={false} tickLine={false} interval={2} />
                  <YAxis tick={{ fill: '#4a6038', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone" dataKey="value" stroke={color}
                    strokeWidth={2} dot={{ fill: color, r: 3 }}
                    activeDot={{ r: 5, fill: color }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
