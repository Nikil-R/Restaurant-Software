import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Restaurants from './pages/Restaurants'
import Payments from './pages/Payments'
import SubscriptionPlans from './pages/SubscriptionPlans'
import RequireAuth from './components/RequireAuth'

const App: React.FC = () => {
  return (
    <BrowserRouter basename="/superadmin">
      <Routes>
        <Route path="/" element={<Login />} />
        
        <Route path="/dashboard" element={<RequireAuth><DashboardLayout /></RequireAuth>}>
          <Route index element={<Dashboard />} />
          <Route path="restaurants" element={<Restaurants />} />
          <Route path="payments" element={<Payments />} />
          <Route path="subscription-plans" element={<SubscriptionPlans />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App