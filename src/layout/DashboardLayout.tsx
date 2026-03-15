import { type ReactNode, useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'

interface LayoutMetadata {
  loading: boolean
  usingMockData: boolean
  error: string | null
  lastTimestamp: number | null
  hasData: boolean
}

interface DashboardLayoutProps {
  metadata: LayoutMetadata
}

const IconHome = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10.5L10 4l7 6.5"/><path d="M5 9v7h3.5v-4h3v4H15V9"/>
  </svg>
)
const IconActivity = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="2,12 5,12 7.5,5 10.5,18 13,9 15,12 18,12"/>
  </svg>
)
const IconCpu = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="5" width="10" height="10" rx="1"/>
    <path d="M7 1v2M13 1v2M7 17v2M13 17v2M1 7h2M1 13h2M17 7h2M17 13h2"/>
  </svg>
)
const IconBarChart = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="18" x2="4" y2="8"/><line x1="10" y1="18" x2="10" y2="2"/><line x1="16" y1="18" x2="16" y2="12"/>
    <line x1="1" y1="18" x2="19" y2="18"/>
  </svg>
)
const IconTrendUp = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="2,14 7.5,8.5 11.5,12.5 18,5"/><polyline points="13,5 18,5 18,10"/>
  </svg>
)
const IconClock = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="8"/><polyline points="10,5 10,10 14,12"/>
  </svg>
)
const IconBell = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 2a6 6 0 00-6 6c0 4-2 5-2 5h16s-2-1-2-5a6 6 0 00-6-6z"/><path d="M11.73 17a2 2 0 01-3.46 0"/>
  </svg>
)
const IconCrown = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 7l3 3 4-5 4 5 3-3-2 8H5L3 7z"/>
  </svg>
)
const IconSignOut = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 4H4a1 1 0 00-1 1v10a1 1 0 001 1h4"/>
    <path d="M12 7l4 3-4 3"/><path d="M16 10H7"/>
  </svg>
)
const IconSun = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="3.2"/>
    <path d="M10 1.8v2.1M10 16.1v2.1M3.5 3.5l1.5 1.5M15 15l1.5 1.5M1.8 10h2.1M16.1 10h2.1M3.5 16.5l1.5-1.5M15 5l1.5-1.5"/>
  </svg>
)
const IconMoon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 11.6A7 7 0 118.4 4 5.7 5.7 0 0016 11.6z"/>
  </svg>
)

interface MenuItem { to: string; label: string; icon: ReactNode }

const menuItems: MenuItem[] = [
  { to: '/',           label: 'Overview',              icon: <IconHome /> },
  { to: '/realtime',   label: 'Real-Time Monitor',     icon: <IconActivity /> },
  { to: '/health',     label: 'Device Health',         icon: <IconCpu /> },
  { to: '/analytics',  label: 'Analytics',             icon: <IconBarChart /> },
  { to: '/forecasting',label: 'Forecasting',           icon: <IconTrendUp /> },
  { to: '/historical', label: 'Historical Explorer',   icon: <IconClock /> },
  { to: '/alerts',     label: 'Alerts',                icon: <IconBell /> },
]

export const DashboardLayout = ({ metadata }: DashboardLayoutProps) => {
  const [isDarkMode, setIsDarkMode] = useState(false)

  useEffect(() => {
    const savedTheme = globalThis.localStorage.getItem('ocean-pulse-theme')
    const shouldUseDark = savedTheme ? savedTheme === 'dark' : false

    setIsDarkMode(shouldUseDark)
    document.documentElement.dataset.theme = shouldUseDark ? 'dark' : 'light'
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light'
    globalThis.localStorage.setItem('ocean-pulse-theme', isDarkMode ? 'dark' : 'light')
  }, [isDarkMode])

  const lastUpdated = metadata.lastTimestamp
    ? new Date(metadata.lastTimestamp).toLocaleString([], {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Waiting for stream'
  let streamHealth = 'Stable'

  if (metadata.loading) {
    streamHealth = 'Syncing'
  } else if (metadata.error) {
    streamHealth = 'Check Feed'
  }

  const toggleTheme = () => {
    setIsDarkMode((previous) => !previous)
  }

  return (
    <div className="app-shell">
      <div className="shell-orb shell-orb--blue" aria-hidden="true"></div>
      <div className="shell-orb shell-orb--gold" aria-hidden="true"></div>
      <div className="shell-orb shell-orb--mint" aria-hidden="true"></div>

      <aside className="sidebar">
        <div className="sidebar__brand">
          <img src="/logo.png" alt="Ocean Pulse Logo" className="sidebar__logo-img" />
          <p>Solar powered - IoT Buoy</p>
          <h1>Coastal AI</h1>
        </div>

        <div className="sidebar__menu-card">
          <p className="sidebar__menu-title">Menu</p>
          <nav className="sidebar__nav">
            {menuItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--active' : ''}`}
              >
                <span className="sidebar__link-icon" aria-hidden="true">{item.icon}</span>
                <span className="sidebar__link-label">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar__footer-card">
          <div className="sidebar__profile-card">
            <span className="sidebar__profile-icon" aria-hidden="true">
              <IconCrown />
            </span>
            <div className="sidebar__profile-copy">
              <strong>Kanjana Jayasinghe</strong>
              <span>Super Admin</span>
            </div>
            <span className={`dot ${metadata.loading ? 'dot--warn' : 'dot--ok'}`} />
          </div>

          <button type="button" className="sidebar__signout">
            <span className="sidebar__signout-icon" aria-hidden="true">
              <IconSignOut />
            </span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar__hero">
            <p className="topbar__eyebrow">Coastal AI Platform</p>
            <h2 className="topbar__headline">Environmental Intelligence Hub</h2>
            <p className="topbar__copy">
              Real-time ocean monitoring, AI-powered risk prediction, and advanced environmental analytics.
            </p>
            <div className="topbar__meta">
              <span className="topbar__meta-pill">Project: iot-buoy</span>
              <span className="topbar__meta-pill">Last update: {lastUpdated}</span>
            </div>
          </div>

          <div className="topbar__side">
            <div className="topbar__badges">
              <button type="button" className="theme-toggle" onClick={toggleTheme}>
                <span className="theme-toggle__icon" aria-hidden="true">
                  {isDarkMode ? <IconSun /> : <IconMoon />}
                </span>
                <span>{isDarkMode ? 'Light mode' : 'Dark mode'}</span>
              </button>
              <span className={`badge ${metadata.hasData ? 'badge--ok' : 'badge--warn'}`}>
                {metadata.hasData ? 'Firebase stream' : 'No live data yet'}
              </span>
              {metadata.error ? <span className="badge badge--danger">{metadata.error}</span> : null}
            </div>

            <div className="topbar__stats">
              <div className="topbar__stat">
                <span className="topbar__stat-label">Data Mode</span>
                <strong>{metadata.hasData ? 'Live' : 'Standby'}</strong>
              </div>
              <div className="topbar__stat topbar__stat--accent">
                <span className="topbar__stat-label">Stream Health</span>
                <strong>{streamHealth}</strong>
              </div>
            </div>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  )
}
