import './UI.css';

// Base card
export function Card({ children, className = '', style }) {
  return (
    <div className={`card ${className}`} style={style}>
      {children}
    </div>
  );
}

// Card header row
export function CardHeader({ title, right }) {
  return (
    <div className="card-header">
      <span className="card-title">{title}</span>
      {right && <div>{right}</div>}
    </div>
  );
}

// Stat metric card
export function StatCard({ label, value, unit, trend, trendDir, barValue, barColor, icon: Icon, iconColor, delay = '' }) {
  return (
    <div className={`stat-card fade-up ${delay}`}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className="stat-icon" style={{ color: iconColor || 'var(--accent)' }}>
            <Icon size={14} strokeWidth={2} />
          </span>
        )}
      </div>
      <div className="stat-value">
        <span className="stat-num">{typeof value === 'number' ? Math.round(value) : value}</span>
        {unit && <span className="stat-unit">{unit}</span>}
      </div>
      {barValue !== undefined && (
        <div className="stat-bar">
          <div
            className="stat-bar-fill"
            style={{
              width: `${Math.min(100, Math.round(barValue))}%`,
              background: barColor || 'var(--accent)',
            }}
          />
        </div>
      )}
      {trend && (
        <div className={`stat-trend ${trendDir === 'up' ? 'trend-up' : trendDir === 'down' ? 'trend-down' : 'trend-flat'}`}>
          {trendDir === 'up' ? '↑' : trendDir === 'down' ? '↓' : '—'} {trend}
        </div>
      )}
    </div>
  );
}

// Toggle switch
export function Toggle({ checked, onChange, label }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`toggle ${checked ? 'toggle--on' : 'toggle--off'}`}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-thumb" />
    </button>
  );
}

// Badge
export function Badge({ variant = 'success', children }) {
  return <span className={`badge badge-${variant}`}>{children}</span>;
}

// Progress bar
export function ProgressBar({ value, color, height = 4 }) {
  return (
    <div className="progress-track" style={{ height }}>
      <div
        className="progress-fill"
        style={{ width: `${Math.min(100, value)}%`, background: color || 'var(--accent)', height }}
      />
    </div>
  );
}

// Section label
export function SectionLabel({ children }) {
  return <p className="section-label">{children}</p>;
}

// Primary button
export function Button({ children, variant = 'default', onClick, disabled, small, icon: Icon, full }) {
  return (
    <button
      className={`btn btn--${variant} ${small ? 'btn--sm' : ''} ${full ? 'btn--full' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {Icon && <Icon size={14} strokeWidth={2} />}
      {children}
    </button>
  );
}

// Zone moisture dot indicator
export function ZoneDot({ moisture }) {
  if (moisture >= 60) return <span className="zone-dot zone-dot--good" />;
  if (moisture >= 40) return <span className="zone-dot zone-dot--warn" />;
  return <span className="zone-dot zone-dot--crit" />;
}

// Battery indicator
export function Battery({ level }) {
  const color = level > 60 ? 'var(--accent)' : level > 30 ? 'var(--amber)' : 'var(--red)';
  return (
    <div className="battery" title={`${level}%`}>
      <div className="battery-body">
        <div className="battery-fill" style={{ width: `${level}%`, background: color }} />
      </div>
      <div className="battery-cap" />
    </div>
  );
}

// Signal strength bars
export function SignalBars({ strength }) {
  const bars = [25, 50, 75, 100];
  return (
    <div className="signal-bars">
      {bars.map((thresh, i) => (
        <div
          key={i}
          className="signal-bar"
          style={{
            height: `${8 + i * 3}px`,
            background: strength >= thresh ? 'var(--accent)' : 'var(--border-strong)',
          }}
        />
      ))}
    </div>
  );
}
