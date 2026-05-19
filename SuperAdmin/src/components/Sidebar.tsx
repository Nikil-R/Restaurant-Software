import React from 'react'
import { NavLink } from 'react-router-dom'

const DashboardIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </svg>
)

const RestaurantsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21V9l9-6 9 6v12" />
    <path d="M9 21V12h6v9" />
  </svg>
)

const PaymentsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
    <line x1="6" y1="15" x2="10" y2="15" />
  </svg>
)

const SubscriptionPlansIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 10h18" />
    <path d="M8 15h3" />
  </svg>
)

const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
)

const ToggleIcon = ({ collapsed }: { collapsed: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {collapsed ? <path d="m9 18 6-6-6-6" /> : <path d="m15 18-6-6 6-6" />}
  </svg>
)

interface SidebarProps {
  isCollapsed: boolean
  onToggle: () => void
  onLogout: () => void
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/dashboard/restaurants', label: 'Restaurants', icon: RestaurantsIcon, end: false },
  { to: '/dashboard/payments', label: 'Payments', icon: PaymentsIcon, end: false },
  { to: '/dashboard/subscription-plans', label: 'Subscription Plans', icon: SubscriptionPlansIcon, end: false },
] as const

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle, onLogout }) => {
  return (
    <aside className={`sa-sb ${isCollapsed ? 'sa-sb--collapsed' : ''}`}>
      <div className="sa-sb__brand">
        <div className="sa-sb__brand-mark">SA</div>
        {!isCollapsed && (
          <div className="sa-sb__brand-text">
            <span className="sa-sb__brand-name">RestaurantOS</span>
            <span className="sa-sb__brand-tag">Super Admin</span>
          </div>
        )}
      </div>

      <button
        type="button"
        className="sa-sb__toggle"
        onClick={onToggle}
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <ToggleIcon collapsed={isCollapsed} />
      </button>

      {!isCollapsed && <div className="sa-sb__section-label">Workspace</div>}

      <nav className="sa-sb__nav">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={label}
            className={({ isActive }) => `sa-sb__item${isActive ? ' sa-sb__item--active' : ''}`}
          >
            <span className="sa-sb__item-icon"><Icon /></span>
            {!isCollapsed && <span className="sa-sb__item-label">{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sa-sb__spacer" />

      <button
        type="button"
        className="sa-sb__logout"
        onClick={onLogout}
        title="Logout"
      >
        <LogoutIcon />
        {!isCollapsed && <span>Logout</span>}
      </button>
    </aside>
  )
}

export default Sidebar
