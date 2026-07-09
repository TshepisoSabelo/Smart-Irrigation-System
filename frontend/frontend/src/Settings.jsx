import { useState } from 'react';
import { Card, CardHeader, Toggle, Button } from './index.jsx';
import './Settings.css';

export default function SettingsPage() {
  const [notifications, setNotifications] = useState(true);
  const [firmwareAuto, setFirmwareAuto] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="settings-page">
      <div className="page-header-row">
        <div>
          <h2>Settings</h2>
          <p>Update system preferences, notifications and device behavior.</p>
        </div>
      </div>

      <div className="settings-grid">
        <Card className="settings-card">
          <CardHeader title="General" />
          <div className="setting-row">
            <div>
              <span>Notifications</span>
              <p>Receive alerts for irrigation and sensor health.</p>
            </div>
            <Toggle checked={notifications} onChange={setNotifications} label="Notifications" />
          </div>
          <div className="setting-row">
            <div>
              <span>Firmware auto-update</span>
              <p>Keep the controller firmware current automatically.</p>
            </div>
            <Toggle checked={firmwareAuto} onChange={setFirmwareAuto} label="Firmware auto-update" />
          </div>
        </Card>

        <Card className="settings-card">
          <CardHeader title="Device" />
          <div className="setting-row setting-row--stacked">
            <span>Controller name</span>
            <strong>ESP32 Controller</strong>
          </div>
          <div className="setting-row setting-row--stacked">
            <span>Firmware version</span>
            <strong>1.0.2</strong>
          </div>
          <div className="setting-row setting-row--stacked">
            <span>Timezone</span>
            <strong>UTC+2</strong>
          </div>
        </Card>

        <Card className="settings-card">
          <CardHeader title="Advanced" />
          <div className="setting-row">
            <div>
              <span>Developer mode</span>
              <p>Show low-level telemetry and debug tools.</p>
            </div>
            <Toggle checked={showAdvanced} onChange={setShowAdvanced} label="Developer mode" />
          </div>
          <Button variant="ghost" full>Export settings</Button>
        </Card>
      </div>
    </div>
  );
}
