import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Categories from './pages/Categories'
import FoodProducts from './pages/FoodProducts'
import Inventory from './pages/Inventory'
import BillingPOS from './pages/BillingPOS'
import Integrations from './pages/Integrations'

import Orders from './pages/Orders'
import OrderHistory from './pages/OrderHistory'
import Staff from './pages/Staff'
import Reports from './pages/Reports'
import Settings, { SettingsProvider } from './pages/Settings'
import ChangePassword from './pages/ChangePassword'

const App: React.FC = () => {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="billing-pos" element={<BillingPOS />} />
            <Route path="orders" element={<Orders />} />
            <Route path="order-history" element={<OrderHistory />} />
            <Route path="categories" element={<Categories />} />
            <Route path="food-products" element={<FoodProducts />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="staff" element={<Staff />} />
            <Route path="reports" element={<Reports />} />
            <Route path="integrations" element={<Integrations />} />
            <Route path="settings" element={<Settings />} />
            <Route path="/dashboard" element={<DashboardLayout />}></Route>
            <Route path="change-password" element={<ChangePassword />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  )
}

export default App
