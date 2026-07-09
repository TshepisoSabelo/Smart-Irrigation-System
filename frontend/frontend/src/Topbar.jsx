import { Menu, RefreshCw, Bell } from 'lucide-react';
import './Topbar.css';

const PAGE_META = {
  '/':           { title: 'Dashboard',   sub: 'Real-time field overview' },
  '/sensors':    { title: 'Sensors',     sub: 'All connected field devices' },
  '/irrigation': { title: 'Irrigation',  sub: 'Zone control & scheduling' },
  '/analytics':  { title: 'Analytics',   sub: 'Usage trends & efficiency' },
  '/alerts':     { title: 'Alerts',      sub: 'Notifications & system events' },
  '/settings':   { title: 'Settings',    sub: 'System preferences' },
};

function timeString() {
  return new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
}

export default function Topbar({ pathname, lastUpdated, unreadCount, onToggleSidebar }) {
  const meta = PAGE_META[pathname] || PAGE_META['/'];

  return (
    <header className="topbar">
      <button className="topbar-menu-btn" type="button" onClick={onToggleSidebar} aria-label="Open navigation menu">
        <Menu size={18} />
      </button>
      <div className="topbar-left">
        <h1 className="topbar-title">{meta.title}</h1>
        <p className="topbar-sub">{meta.sub}</p>
      </div>
      <div className="topbar-right">
        <div className="topbar-sync">
          <RefreshCw size={12} strokeWidth={2} className="sync-icon" />
          <span>
            Updated {lastUpdated ? lastUpdated.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' }) : timeString()}
          </span>
        </div>
        <div className="topbar-bell">
          <Bell size={16} strokeWidth={1.75} />
          {unreadCount > 0 && <span className="bell-dot" />}
        </div>
        <div className="topbar-avatar">F</div>
      </div>
    </header>
  );
}
