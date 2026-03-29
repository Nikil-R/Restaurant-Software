import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

const DashboardIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
)

const CategoryIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 17a3 3 0 1 0 6 0 3 3 0 0 0-6 0z"/>
  </svg>
)

const FoodIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
    <line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>
  </svg>
)

const InventoryIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
    <polyline points="7.5 4.21 12 6.81 16.5 4.21"/>
    <polyline points="7.5 19.79 7.5 14.6 3 12"/>
    <polyline points="21 12 16.5 14.6 16.5 19.79"/>
    <polyline points="12 22.08 12 16.8"/>
  </svg>
)

const AnalyticsIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
)

const BillingIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)

const OrderIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
  </svg>
)

const HistoryIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-9"/>
  </svg>
)

const TableIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>
  </svg>
)

const StaffIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
)

const SettingsIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.36.52.86.88 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
)

const LoginIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>
  </svg>
)

const LogoutIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
)

const Sidebar: React.FC = () => {
  const navigate = useNavigate()
  const [showAuthMenu, setShowAuthMenu] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem('isAdminLoggedIn')
    navigate('/', { replace: true })
  }

  const handleLogin = () => {
    navigate('/', { replace: true })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">🍴</div>
        <div>
          <div className="sidebar-brand-text">RestaurantOS</div>
          <div className="sidebar-brand-sub">Admin Panel</div>
        </div>
      </div>

      <div className="sidebar-section-label" style={{ fontSize: '13px' }}>Overview</div>
      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard/categories"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <CategoryIcon />
          Categories
        </NavLink>

        <NavLink
          to="/dashboard/food-products"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <FoodIcon />
          Food Products
        </NavLink>

        <NavLink
          to="/dashboard/inventory"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <InventoryIcon />
          Inventory
        </NavLink>

        <div className="sidebar-section-label" style={{ padding: '14px 0 6px', fontSize: '13px' }}>Billing & POS</div>

        <button className="nav-item nav-item-static" type="button" style={{ fontFamily: 'inherit', fontSize: '15px' }}>
          <BillingIcon />
          Billing & POS
        </button>

        <button className="nav-item nav-item-static" type="button" style={{ fontFamily: 'inherit', fontSize: '15px' }}>
          <AnalyticsIcon />
          Analytics
        </button>

        <div className="sidebar-section-label" style={{ padding: '14px 0 6px', fontSize: '13px' }}>Orders</div>

        <button className="nav-item nav-item-static" type="button" style={{ fontFamily: 'inherit', fontSize: '15px' }}>
          <OrderIcon />
          Active Orders
        </button>

        <button className="nav-item nav-item-static" type="button" style={{ fontFamily: 'inherit', fontSize: '15px' }}>
          <HistoryIcon />
          Order History
        </button>

        <button className="nav-item nav-item-static" type="button" style={{ fontFamily: 'inherit', fontSize: '15px' }}>
          <TableIcon />
          Table Management
        </button>

        <div className="sidebar-section-label" style={{ padding: '14px 0 6px', fontSize: '13px' }}>Settings</div>

        <button className="nav-item nav-item-static" type="button" style={{ fontFamily: 'inherit', fontSize: '15px' }}>
          <StaffIcon />
          Staff
        </button>

        <button className="nav-item nav-item-static" type="button" style={{ fontFamily: 'inherit', fontSize: '15px' }}>
          <SettingsIcon />
          Settings
        </button>

      </nav>

      {/* Auth / User section at the bottom */}
      <div className="sidebar-bottom">
        <div 
          className="sidebar-user-card" 
          onClick={() => setShowAuthMenu(!showAuthMenu)}
          style={{ cursor: 'pointer', transition: 'background 0.2s', ...(showAuthMenu ? { background: 'rgba(255,255,255,.1)' } : {}) }}
        >
          <div className="sidebar-user-avatar">A</div>
          <div style={{ flex: 1 }}>
            <div className="sidebar-user-name" style={{ fontSize: '14px' }}>Admin User</div>
            <div className="sidebar-user-role" style={{ fontSize: '12px' }}>Super Admin</div>
          </div>
          <svg style={{ width: 16, height: 16, color: 'rgba(255,255,255,0.5)', transform: showAuthMenu ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
        
        {showAuthMenu && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px', animation: 'fadeIn 0.2s ease' }}>
            <button 
              className="sidebar-admin-btn" 
              onClick={handleLogin} 
              title="Switch User / Login"
              style={{ fontFamily: 'inherit', fontSize: '13px', justifyContent: 'center' }}
            >
              <LoginIcon /> Login
            </button>
            
            <button 
              className="sidebar-admin-btn" 
              onClick={handleLogout} 
              title="Logout"
              style={{ fontFamily: 'inherit', fontSize: '13px', justifyContent: 'center' }}
            >
              <LogoutIcon /> Logout
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}

export default Sidebar
