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

  useEffect(() => {
    if (!localStorage.getItem('isAdminLoggedIn')) {
      navigate('/', { replace: true })
    }
  }, [navigate])

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggleTheme = () => setIsDark(!isDark)

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      <div className="dashboard-outer-wrapper">
        <div id="app-fixed-container" className={isDark ? 'dark-theme' : ''}>
          <div className="admin-layout">
            <Sidebar />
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
