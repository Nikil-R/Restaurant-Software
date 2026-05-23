import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'

const isAuthenticated = () => {
  const token = localStorage.getItem('superAdminToken')
  return Boolean(token)
}

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation()

  if (!isAuthenticated()) {
    return <Navigate to="/" state={{ from: location }} replace />
  }

  return <>{children}</>
}

export default RequireAuth
