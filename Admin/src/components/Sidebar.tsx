import React from 'react'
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

const LogoutIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
)

const Sidebar: React.FC = () => {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('isAdminLoggedIn')
    navigate('/')
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">R</div>
        <div>
          <div className="sidebar-brand-text">RestaurantOS</div>
          <div className="sidebar-brand-sub">Admin Panel</div>
        </div>
      </div>

      <div className="sidebar-section-label">Overview</div>
      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <DashboardIcon />
          Dashboard
        </NavLink>

        <div className="sidebar-section-label" style={{ padding: '14px 0 6px', fontSize: '9.5px' }}>Menu Management</div>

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

        <button className="nav-item" onClick={handleLogout} style={{ marginTop: 'auto' }}>
          <LogoutIcon />
          Admin Login
        </button>
      </nav>
    </aside>
  )
}

export default Sidebar
