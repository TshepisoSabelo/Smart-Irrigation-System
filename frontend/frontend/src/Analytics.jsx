import { useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card, CardHeader, SectionLabel } from './index.jsx';
import { waterUsageData, temperatureTrend, efficiencyScore, moistureAvgLastWeek, moistureAvgLastMonth } from './mockData';
import './Analytics.css';

const COLORS = ['var(--accent)', 'var(--amber)', 'var(--blue)', 'var(--teal)'];

export default function AnalyticsPage() {
  const [range, setRange] = useState('7d');
  const trendData = range === '7d' ? temperatureTrend : range === '1m' ? temperatureTrend : temperatureTrend;

  return (
    <div className="analytics-page">
      <div className="page-header-row">
        <div>
          <h2>Analytics</h2>
          <p>Track system performance, water usage and long-term efficiencies.</p>
        </div>
        <div className="range-controls">
          {['7d', '1m', '6m'].map((label) => (
            <button
              key={label}
              className={`range-button ${range === label ? 'range-button--active' : ''}`}
              onClick={() => setRange(label)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="analytics-grid">
        <Card className="analytics-card summary-card">
          <CardHeader title="Efficiency" />
          <div className="efficiency-score">{efficiencyScore}%</div>
          <p className="efficiency-sub">Overall irrigation efficiency over the last 30 days.</p>
          <div className="efficiency-metrics">
            <div>
              <span>Avg moisture (7d)</span>
              <strong>{moistureAvgLastWeek}%</strong>
            </div>
            <div>
              <span>Avg moisture (30d)</span>
              <strong>{moistureAvgLastMonth}%</strong>
            </div>
          </div>
        </Card>

        <Card className="analytics-card chart-card">
          <CardHeader title="Water Usage" />
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterUsageData} margin={{ top: 12, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="rgba(42, 74, 42, 0.08)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="liters" fill="var(--accent)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="analytics-card chart-card">
          <CardHeader title="Temperature Trend" />
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="rgba(42, 74, 42, 0.08)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="temp" stroke="var(--accent)" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Distribution" />
        <div className="distribution-grid">
          <div className="distribution-meter">
            <span className="distribution-value">{efficiencyScore}%</span>
            <span className="distribution-label">Irrigation efficiency</span>
          </div>
          <div className="donut-chart">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={[{ name: 'Optimized', value: efficiencyScore }, { name: 'Loss', value: 100 - efficiencyScore }]} innerRadius={52} outerRadius={72} dataKey="value">
                  <Cell fill="var(--accent)" />
                  <Cell fill="var(--border-strong)" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>
    </div>
  );
}
