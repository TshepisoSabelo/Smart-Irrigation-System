import { useState } from 'react';
import {
  Droplets, Thermometer, Wind, Waves,
  Zap, PlayCircle, StopCircle, Activity
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import { StatCard, Card, CardHeader, Toggle, ZoneDot, ProgressBar, SectionLabel } from './index.jsx';
import { trendData24h, trendData1h, trendData7d } from './mockData';
import './Dashboard.css';

const RANGES = [
  { label: '1h', data: trendData1h },
  { label: '24h', data: trendData24h },
  { label: '7d', data: trendData7d },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <strong>{Math.round(p.value)}{p.dataKey === 'temperature' ? '°C' : '%'}</strong>
        </p>
      ))}
    </div>
  );
};

export default function Dashboard({ sensors, irrigationState }) {
  const { readings, lastUpdated } = sensors;
  const { zones: zoneList, autoMode, setAutoMode, toggleZone } = irrigationState;
  const [activeRange, setActiveRange] = useState(1);
  const chartData = RANGES[activeRange].data;

  const anyIrrigating = zoneList.some(z => z.irrigating);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="dashboard">
      {/* Greeting banner */}
      <div className="dash-greeting fade-up">
        <div>
          <h2 className="greeting-text">{greeting}, <span>Farmer</span></h2>
          <p className="greeting-sub">
            <span className="health-dot" /> Farm status: Healthy ·
            Updated {lastUpdated?.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' }) ?? '--:--'}
          </p>
        </div>
        <div className="dash-irr-quick">
          <div className={`irr-pill ${anyIrrigating ? 'irr-pill--active' : ''}`}>
            <Activity size={13} strokeWidth={2} />
            {anyIrrigating ? 'Irrigation running' : 'Irrigation idle'}
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid">
        <StatCard
          label="Soil Moisture" value={readings.soilMoisture} unit="%"
          icon={Droplets} iconColor="var(--teal)"
          barValue={readings.soilMoisture} barColor="var(--teal)"
          trend={`3% since yesterday`} trendDir="up"
          delay="fade-up-1"
        />
        <StatCard
          label="Temperature" value={readings.temperature} unit="°C"
          icon={Thermometer} iconColor="var(--amber)"
          barValue={(readings.temperature / 50) * 100} barColor="var(--amber)"
          trend={`2° since morning`} trendDir="up"
          delay="fade-up-2"
        />
        <StatCard
          label="Humidity" value={readings.humidity} unit="%"
          icon={Wind} iconColor="var(--blue)"
          barValue={readings.humidity} barColor="var(--blue)"
          trend="Stable"
          delay="fade-up-3"
        />
        <StatCard
          label="Water Tank" value={readings.waterTank} unit="%"
          icon={Waves} iconColor="var(--blue)"
          barValue={readings.waterTank} barColor="var(--blue)"
          trend="5% this week" trendDir="down"
          delay="fade-up-4"
        />
      </div>

      {/* Chart + Status Row */}
      <div className="dash-middle fade-up fade-up-4">
        <Card className="trend-card">
          <CardHeader
            title="Sensor Trends"
            right={
              <div className="range-tabs">
                {RANGES.map((r, i) => (
                  <button
                    key={r.label}
                    className={`range-tab ${activeRange === i ? 'range-tab--active' : ''}`}
                    onClick={() => setActiveRange(i)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            }
          />
          <div className="chart-legend">
            <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--teal)' }} />Moisture %</span>
            <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--amber)' }} />Temp °C</span>
            <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--blue)' }} />Humidity %</span>
          </div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="g-teal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--teal)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--teal)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g-amber" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--amber)" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="var(--amber)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g-blue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--blue)" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="var(--blue)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(138,210,60,0.06)" strokeDasharray="4 4" />
                <XAxis dataKey="time" tick={{ fill: '#4a6038', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: '#4a6038', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="moisture" stroke="var(--teal)" strokeWidth={2} fill="url(#g-teal)" dot={false} name="Moisture" />
                <Area type="monotone" dataKey="temperature" stroke="var(--amber)" strokeWidth={2} fill="url(#g-amber)" dot={false} name="Temperature" strokeDasharray="5 3" />
                <Area type="monotone" dataKey="humidity" stroke="var(--blue)" strokeWidth={2} fill="url(#g-blue)" dot={false} name="Humidity" strokeDasharray="2 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Irrigation status panel */}
        <div className="irr-panel">
          <Card>
            <CardHeader title="Irrigation" />
            <div className={`irr-status-block ${anyIrrigating ? 'irr-active' : ''}`}>
              <div className="irr-icon-wrap">
                {anyIrrigating
                  ? <StopCircle size={22} strokeWidth={1.5} />
                  : <PlayCircle size={22} strokeWidth={1.5} />
                }
              </div>
              <div>
                <p className="irr-status-label">{anyIrrigating ? 'Running' : 'Idle'}</p>
                <p className="irr-status-sub">
                  {anyIrrigating
                    ? `${zoneList.filter(z => z.irrigating).length} zone(s) active`
                    : 'All zones off'
                  }
                </p>
              </div>
            </div>

            <div className="irr-auto-row">
              <div>
                <p className="irr-auto-label">Auto mode</p>
                <p className="irr-auto-sub">Threshold: 40%</p>
              </div>
              <Toggle checked={autoMode} onChange={setAutoMode} label="Auto irrigation mode" />
            </div>
          </Card>

          <Card>
            <CardHeader title="Quick Control" />
            <div className="quick-zones">
              {zoneList.map(zone => (
                <div key={zone.id} className="quick-zone">
                  <div className="quick-zone-info">
                    <ZoneDot moisture={zone.moisture} />
                    <span className="quick-zone-name">Zone {zone.id}</span>
                    <span className="quick-zone-pct">{zone.moisture}%</span>
                  </div>
                  <button
                    className={`zone-toggle-btn ${zone.irrigating ? 'zone-toggle-btn--stop' : 'zone-toggle-btn--start'}`}
                    onClick={() => toggleZone(zone.id)}
                  >
                    {zone.irrigating ? 'Stop' : 'Start'}
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Zones overview */}
      <SectionLabel>Zone Overview</SectionLabel>
      <div className="zones-grid fade-up fade-up-6">
        {zoneList.map(zone => {
          const color = zone.moisture >= 60 ? 'var(--accent)' : zone.moisture >= 40 ? 'var(--amber)' : 'var(--red)';
          return (
            <Card key={zone.id} className={`zone-card ${zone.irrigating ? 'zone-card--active' : ''}`}>
              <div className="zone-header">
                <span className="zone-name">Zone {zone.id}</span>
                {zone.irrigating && <span className="badge badge-teal"><Zap size={9} strokeWidth={2.5} /> Active</span>}
              </div>
              <div className="zone-value" style={{ color }}>
                {zone.moisture}<span className="zone-pct">%</span>
              </div>
              <ProgressBar value={zone.moisture} color={color} height={5} />
              <p className="zone-status-text" style={{ color }}>
                {zone.moisture >= 60 ? 'Optimal' : zone.moisture >= 40 ? 'Needs attention' : 'Critical — dry'}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
