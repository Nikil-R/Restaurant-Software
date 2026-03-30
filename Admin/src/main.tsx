import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/login.css'
import './styles/dashboard.css'
import './styles/dashboard-new.css'
import './styles/categories-extra.css'
import './styles/billing-pos.css'

const root = createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
