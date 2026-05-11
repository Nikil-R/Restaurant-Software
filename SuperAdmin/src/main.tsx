import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/restaurants-payments.css'
import './styles/layout.css'
import './styles/sidebar.css'
import './styles/login.css'
import './styles/dashboard.css'
import './styles/pages.css'

const root = createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
