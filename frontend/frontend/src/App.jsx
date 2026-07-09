import React, { useEffect, useState } from 'react'
import Dashboard from './Dashboard.jsx'
import SensorsPage from './Sensors.jsx'
import IrrigationPage from './Irrigation.jsx'
import AnalyticsPage from './Analytics.jsx'
import AlertsPage from './Alerts.jsx'
import SettingsPage from './Settings.jsx'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'
import { useSensors, useIrrigation, useAlerts } from './index.js'
import './App.css'

const normalizePath = (path) => {
  const base = path.split(/[?#]/)[0] || '/'
  if (base === '/' || base === '') return '/'
  return base.replace(/\/+$|^\s+|\s+$/g, '') || '/'
}

function App() {
  const { readings, lastUpdated } = useSensors()
  const { zones, autoMode, setAutoMode, toggleZone } = useIrrigation()
  const { unreadCount } = useAlerts()
  const [pathname, setPathname] = useState(normalizePath(window.location.pathname))
  const [sideNavOpen, setSideNavOpen] = useState(false)

  useEffect(() => {
    const onPopState = () => setPathname(normalizePath(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = (path) => {
    const nextPath = normalizePath(path)
    window.history.pushState({}, '', nextPath)
    setPathname(nextPath)
    setSideNavOpen(false)
  }

  const routes = {
    '/': (
      <Dashboard
        sensors={{ readings, lastUpdated }}
        irrigationState={{ zones, autoMode, setAutoMode, toggleZone }}
      />
    ),
    '/sensors': <SensorsPage />,
    '/irrigation': <IrrigationPage zones={zones} autoMode={autoMode} setAutoMode={setAutoMode} toggleZone={toggleZone} />,
    '/analytics': <AnalyticsPage />,
    '/alerts': <AlertsPage />,
    '/settings': <SettingsPage />,
  }

  const currentPage = routes[pathname] || routes['/']

  return (
    <div className="app-shell">
      <div className={`sidebar-overlay ${sideNavOpen ? 'sidebar-overlay--visible' : ''}`} onClick={() => setSideNavOpen(false)} />
      <Sidebar
        activePath={pathname}
        onNavigate={navigate}
        unreadCount={unreadCount}
        isOpen={sideNavOpen}
        onClose={() => setSideNavOpen(false)}
      />
      <div className="app-main">
        <Topbar
          pathname={pathname}
          lastUpdated={lastUpdated}
          unreadCount={unreadCount}
          onToggleSidebar={() => setSideNavOpen((prev) => !prev)}
        />
        <main className="page-content">{currentPage}</main>
      </div>
    </div>
  )
}

export default App
