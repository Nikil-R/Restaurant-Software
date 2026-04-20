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

const DashboardLayout: React.FC = () => {
  const navigate = useNavigate()
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark')
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => localStorage.getItem('sidebarCollapsed') === 'true')

  useEffect(() => {
    if (!localStorage.getItem('isAdminLoggedIn')) {
      navigate('/', { replace: true })
    }
  }, [navigate])

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  }, [isDark])

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', isSidebarCollapsed.toString())
  }, [isSidebarCollapsed])

  const toggleTheme = () => setIsDark(!isDark)
  const toggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed)

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      <div className={`dashboard-outer-wrapper ${isDark ? 'dark-theme' : ''} ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <div id="app-fixed-container">
          <div className="admin-layout">
            <Sidebar isCollapsed={isSidebarCollapsed} onToggle={toggleSidebar} />
            <main className="main-content">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </ThemeContext.Provider>
  )
}

export default DashboardLayout
