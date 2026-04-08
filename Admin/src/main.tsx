import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/login.css'
import './styles/dashboard.css'
import './styles/dashboard-new.css'
import './styles/categories-extra.css'
import './styles/billing-pos.css'
import './styles/orders.css'
import './styles/inventory.css'
import './styles/reports.css'
import './styles/daily-sales.css'
import './styles/monthly-sales.css'
import './styles/yearly-sales.css'
import './styles/items-categories.css'
import './styles/profit-loss.css'
import './styles/taxes-payments.css'

const root = createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
