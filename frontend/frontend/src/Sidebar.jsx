import {
  LayoutDashboard, Cpu, Droplets, BarChart3,
  BellRing, Settings, Sprout, Wifi
} from 'lucide-react';
import './Sidebar.css';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/sensors', icon: Cpu, label: 'Sensors' },
  { path: '/irrigation', icon: Droplets, label: 'Irrigation' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/alerts', icon: BellRing, label: 'Alerts' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar({ unreadCount, activePath = '/', onNavigate, isOpen, onClose }) {
  return (
    <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Sprout size={18} strokeWidth={2} />
        </div>
        <div className="logo-text">
          <span className="logo-name">AquaPulse</span>
          <span className="logo-sub">Field OS v1.0.2</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {navItems.map(({ path, icon: Icon, label }) => (
          <button
            key={path}
            type="button"
            aria-current={activePath === path ? 'page' : undefined}
            className={`nav-item ${activePath === path ? 'nav-item--active' : ''}`}
            onClick={() => onNavigate?.(path)}
          >
            <span className="nav-item-icon">
              <Icon size={16} strokeWidth={1.75} />
            </span>
            <span className="nav-item-label">{label}</span>
            {label === 'Alerts' && unreadCount > 0 && (
              <span className="nav-badge">{unreadCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="device-status">
          <span className="device-dot" />
          <div className="device-info">
            <span className="device-name">ESP32 Controller</span>
            <span className="device-conn">
              <Wifi size={10} strokeWidth={2} />
              Online · Firmware 1.0.2
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
