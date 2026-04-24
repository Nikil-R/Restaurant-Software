import React from 'react'
import { NavLink } from 'react-router-dom'
import { useSettings } from '../pages/Settings'

// ---- Icons ----
const LogoIcon = () => (
  <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
    <path d="M14 4C14 4 8 8 8 14C8 14 8 18 12 20" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round"/>
    <path d="M14 4C14 4 20 8 20 14C20 14 20 18 16 20" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round"/>
    <path d="M10 24H18" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round"/>
    <path d="M14 20V24" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round"/>
    <circle cx="14" cy="4" r="2" fill="#2563EB"/>
  </svg>
)

const DashboardIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1"/>
    <rect x="14" y="3" width="7" height="7" rx="1"/>
    <rect x="14" y="14" width="7" height="7" rx="1"/>
    <rect x="3" y="14" width="7" height="7" rx="1"/>
  </svg>
)

const POSIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2"/>
    <path d="M8 21h8M12 17v4"/>
    <path d="M7 8h.01M11 8h.01M15 8h.01M7 12h.01M11 12h2"/>
  </svg>
)

const OrdersIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="1"/>
    <path d="M9 12h6M9 16h4"/>
  </svg>
)

const InventoryIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
    <polyline points="7.5 4.21 12 6.81 16.5 4.21"/>
    <polyline points="12 22.08 12 16.8"/>
  </svg>
)

const StaffIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
)

const ReportsIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
)

const IntegrationsIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3"/>
    <circle cx="6" cy="12" r="3"/>
    <circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
)

const SettingsIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.36.52.86.88 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
)

// ---- Sidebar Component ----
const Sidebar: React.FC = () => {
  const { settings } = useSettings();

  return (
    <aside className="sb-root">
      {/* Brand */}
      <div className="sb-brand">
        {settings.logoUrl ? (
          <img src={settings.logoUrl} alt="Logo" style={{ width: '28px', height: '28px', borderRadius: '6px' }} />
        ) : (
          <LogoIcon />
        )}
        <span className="sb-brand-text">{settings.storeName.split(' ')[0]}</span>
      </div>

      {/* MENU */}
      <div className="sb-section-label">Menu</div>
      <nav className="sb-nav">
        <NavLink to="/dashboard" end className={({ isActive }) => `sb-item${isActive ? ' sb-item--active' : ''}`}>
          <DashboardIcon />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/dashboard/billing-pos" className={({ isActive }) => `sb-item${isActive ? ' sb-item--active' : ''}`}>
          <POSIcon />
          <span>POS / Billing</span>
        </NavLink>
        <NavLink to="/dashboard/orders" className={({ isActive }) => `sb-item${isActive ? ' sb-item--active' : ''}`}>
          <OrdersIcon />
          <span>Orders</span>
        </NavLink>
      </nav>

      {/* MANAGEMENT */}
      <div className="sb-section-label">Management</div>
      <nav className="sb-nav">
        <NavLink to="/dashboard/inventory" className={({ isActive }) => `sb-item${isActive ? ' sb-item--active' : ''}`}>
          <InventoryIcon />
          <span>Inventory</span>
        </NavLink>
        
        {/* CHANGED FROM BUTTON TO NAVLINK */}
        <NavLink to="/dashboard/staff" className={({ isActive }) => `sb-item${isActive ? ' sb-item--active' : ''}`}>
          <StaffIcon />
          <span>Staff</span>
        </NavLink>

        <NavLink to="/dashboard/reports" className={({ isActive }) => `sb-item${isActive ? ' sb-item--active' : ''}`}>
          <ReportsIcon />
          <span>Reports</span>
        </NavLink>
      </nav>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* SYSTEM */}
      <div className="sb-section-label">System</div>
      <nav className="sb-nav sb-nav--bottom">
        <NavLink to="/dashboard/integrations" className={({ isActive }) => `sb-item${isActive ? ' sb-item--active' : ''}`}>
          <IntegrationsIcon />
          <span>Integrations</span>
        </NavLink>
        <NavLink to="/dashboard/settings" className={({ isActive }) => `sb-item${isActive ? ' sb-item--active' : ''}`}>
          <SettingsIcon />
          <span>Settings</span>
        </NavLink>
      </nav>
    </aside>
  )
}

export default Sidebar