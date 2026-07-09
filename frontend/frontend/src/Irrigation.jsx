import { useMemo } from 'react';
import { PlayCircle, StopCircle, Clock3, Layers } from 'lucide-react';
import { Card, CardHeader, Button, ProgressBar, SectionLabel, Badge, Toggle } from './index.jsx';
import { scheduleData } from './mockData';
import './Irrigation.css';

export default function IrrigationPage({ zones = [], autoMode, setAutoMode, toggleZone }) {
  const activeZones = useMemo(() => zones.filter((zone) => zone.irrigating), [zones]);
  const readyZones = useMemo(() => zones.filter((zone) => !zone.irrigating), [zones]);

  return (
    <div className="irrigation-page">
      <div className="page-header-row">
        <div>
          <h2>Irrigation Control</h2>
          <p>Review current zone activity, schedules and water management.</p>
        </div>
        <div className="header-action">
          <Toggle checked={autoMode} onChange={setAutoMode} label="Auto irrigation mode" />
          <span className="toggle-label">Auto mode</span>
        </div>
      </div>

      <div className="irrigation-grid">
        <div className="zone-panel">
          <Card>
            <CardHeader title="Zone Status" />
            <div className="zones-list">
              {zones.map((zone) => (
                <div key={zone.id} className={`zone-row ${zone.irrigating ? 'zone-row--active' : ''}`}>
                  <div>
                    <span className="zone-name">{zone.name}</span>
                    <p className="zone-meta">Moisture {zone.moisture}% · {zone.status}</p>
                  </div>
                  <div className="zone-actions">
                    <button
                      className={`zone-control-btn ${zone.irrigating ? 'zone-control-btn--stop' : 'zone-control-btn--start'}`}
                      onClick={() => toggleZone(zone.id)}
                    >
                      {zone.irrigating ? <StopCircle size={16} /> : <PlayCircle size={16} />}
                      {zone.irrigating ? 'Stop' : 'Start'}
                    </button>
                    <Badge variant={zone.irrigating ? 'success' : zone.status === 'warning' ? 'warning' : 'success'}>
                      {zone.irrigating ? 'Irrigating' : 'Idle'}
                    </Badge>
                  </div>
                  <ProgressBar value={zone.moisture} color={zone.irrigating ? 'var(--accent)' : 'var(--border-strong)'} />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="System summary" />
            <div className="summary-row">
              <div>
                <span className="summary-label">Active zones</span>
                <strong>{activeZones.length}</strong>
              </div>
              <div>
                <span className="summary-label">Available zones</span>
                <strong>{readyZones.length}</strong>
              </div>
            </div>
            <div className="summary-row">
              <div>
                <span className="summary-label">Auto mode</span>
                <strong>{autoMode ? 'Enabled' : 'Disabled'}</strong>
              </div>
              <div>
                <span className="summary-label">Next cycle</span>
                <strong>06:00 AM</strong>
              </div>
            </div>
          </Card>
        </div>

        <div className="schedule-panel">
          <Card>
            <CardHeader title="Schedule" right={<span className="schedule-badge"><Layers size={14} /> Planned</span>} />
            <div className="schedule-list">
              {scheduleData.map((item) => (
                <div key={item.id} className="schedule-item">
                  <div>
                    <span className="schedule-day">{item.day}</span>
                    <p>{item.time} · {item.zones.join(', ')} · {item.duration} min</p>
                  </div>
                  <Badge variant={item.enabled ? 'success' : 'danger'}>
                    {item.enabled ? 'Enabled' : 'Paused'}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Quick actions" />
            <div className="action-list">
              <Button variant="accent">Run all zones</Button>
              <Button variant="ghost">Pause schedule</Button>
              <Button variant="ghost">Edit plan</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
