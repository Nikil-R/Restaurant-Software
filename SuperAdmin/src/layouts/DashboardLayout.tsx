import React, { createContext, useContext, useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

interface ThemeContextType {
  isDark: boolean
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within a ThemeProvider')
  return context
}

const SunIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
)

const MoonIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
)

const DashboardLayout: React.FC = () => {
  const navigate = useNavigate()
  const [isDark, setIsDark] = useState(() => localStorage.getItem('sa-theme') === 'dark')
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => localStorage.getItem('sa-sidebarCollapsed') === 'true'
  )

  useEffect(() => {
    if (!localStorage.getItem('isSuperAdminLoggedIn') || !localStorage.getItem('superAdminToken')) {
      navigate('/', { replace: true })
    }
  }, [navigate])

  useEffect(() => {
    localStorage.setItem('sa-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  useEffect(() => {
    localStorage.setItem('sa-sidebarCollapsed', isSidebarCollapsed.toString())
  }, [isSidebarCollapsed])

  const toggleTheme = () => setIsDark(!isDark)
  const toggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed)

  const handleLogout = () => {
    localStorage.removeItem('isSuperAdminLoggedIn')
    localStorage.removeItem('superAdminToken')
    localStorage.removeItem('superAdminName')
    localStorage.removeItem('superAdminRole')
    localStorage.removeItem('superAdminInitials')
    localStorage.removeItem('superAdminAvatarUrl')
    navigate('/', { replace: true })
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      <div
        className={`sa-layout ${isDark ? 'sa-layout--dark' : ''} ${
          isSidebarCollapsed ? 'sa-layout--collapsed' : ''
        }`}
      >
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={toggleSidebar}
          onLogout={handleLogout}
        />
        <main className="sa-main">
          <div className="sa-topbar">
            <div className="sa-topbar__crumb">
              <span className="sa-topbar__crumb-dot" />
              <span>Super Admin Console</span>
            </div>
            <div className="sa-topbar__actions">
              <button
                type="button"
                className="sa-topbar__theme-btn"
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
                <span>{isDark ? 'Light' : 'Dark'}</span>
              </button>
              <div className="sa-topbar__user">
                <span className="sa-topbar__avatar">SA</span>
                <span className="sa-topbar__user-name">Admin</span>
              </div>
            </div>
          </div>
          <div className="sa-main__content">
            <Outlet />
          </div>
        </main>
      </div>
    </ThemeContext.Provider>
  )
}

export default DashboardLayout
