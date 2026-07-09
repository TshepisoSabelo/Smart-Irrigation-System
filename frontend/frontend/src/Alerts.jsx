import { useMemo, useState } from 'react';
import { Bell, CheckCircle2, Trash2, AlertTriangle, Info } from 'lucide-react';
import { Card, CardHeader, Button, Badge, SectionLabel } from './index.jsx';
import { alertsData } from './mockData';
import './Alerts.css';

const ICON_MAP = {
  warning: AlertTriangle,
  danger: AlertTriangle,
  info: Info,
  success: CheckCircle2,
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(alertsData);
  const unreadCount = useMemo(() => alerts.filter((alert) => !alert.read).length, [alerts]);

  const markAllRead = () => setAlerts((prev) => prev.map((alert) => ({ ...alert, read: true })));
  const dismiss = (id) => setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  const toggleRead = (id) => setAlerts((prev) => prev.map((alert) => alert.id === id ? { ...alert, read: true } : alert));

  return (
    <div className="alerts-page">
      <div className="page-header-row">
        <div>
          <h2>Alerts</h2>
          <p>Review system notifications and stay ahead of any issues.</p>
        </div>
        <div className="alerts-summary">
          <span>{unreadCount} unread</span>
          <Button variant="accent" onClick={markAllRead}>Mark all read</Button>
        </div>
      </div>

      <div className="alerts-list">
        {alerts.map((alert) => {
          const Icon = ICON_MAP[alert.severity] || Bell;
          return (
            <Card key={alert.id} className={`alert-card ${alert.read ? 'alert-card--read' : ''}`}>
              <div className="alert-card-left">
                <span className={`alert-pill alert-pill--${alert.severity}`}>{alert.severity.toUpperCase()}</span>
                <div>
                  <h3>{alert.title}</h3>
                  <p>{alert.message}</p>
                </div>
              </div>
              <div className="alert-card-right">
                <div className="alert-meta">
                  <span>{alert.date}</span>
                  <span>{alert.time}</span>
                </div>
                <div className="alert-actions">
                  <Button variant="ghost" small onClick={() => toggleRead(alert.id)}>{alert.read ? 'Read' : 'Mark read'}</Button>
                  <Button variant="ghost" small onClick={() => dismiss(alert.id)}><Trash2 size={14} /></Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
