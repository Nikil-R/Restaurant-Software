import React, { useState } from 'react'
import { CreditCard, Banknote, Wallet, Smartphone, BarChart3, Calendar, Clock, FileText, Bell } from 'lucide-react'
import { useTheme } from '../layouts/DashboardLayout'
import DailySales from './DailySales'
import MonthlySales from './MonthlySales'
import YearlySales from './YearlySales'
import ItemsCategories from './ItemsCategories'
import ProfitLoss from './ProfitLoss'
import TaxesPayments from './TaxesPayments'

interface ReportMetric {
  title: string
  value: string
  trend: number
  trendLabel: string
  period: string
  icon: React.ReactNode
  color?: string
}

interface PaymentModeItem {
  mode: string
  amount: string
  percentage: number
  icon: React.ReactNode
  barColor?: string
}

interface SalesTableItem {
  name: string
  category: string
  unitsSold: number
  revenue: string
  trend: number
}
const storedUser = JSON.parse(localStorage.getItem('userData') || '{}')
const userEmail = storedUser?.email || 'admin@gmail.com'
const userRole = storedUser?.role || 'Admin'
const userInitials = userEmail.slice(0, 2).toUpperCase()
const Reports: React.FC = () => {
  const { isDark } = useTheme()
  const [activeTab, setActiveTab] = useState('overview')
  const [activeSalesSubTab, setActiveSalesSubTab] = useState('daily')

  // Metrics Data
  const metrics: ReportMetric[] = [
    {
      title: 'Total Monthly Sales',
      value: '₹124,500',
      trend: 8.2,
      trendLabel: 'vs last month',
      period: 'Last 30 Days',
      icon: <BarChart3 size={20} />,
      color: 'blue'
    },
    {
      title: 'Daily Average Sales',
      value: '₹4,150',
      trend: 2.4,
      trendLabel: 'vs last week',
      period: 'Last 7 Days',
      icon: <Calendar size={20} />,
      color: 'green'
    },
    {
      title: 'Net Profit Margin',
      value: '28.4%',
      trend: 1.2,
      trendLabel: 'this quarter',
      period: 'Q1 2026',
      icon: <Clock size={20} />,
      color: 'orange'
    },
    {
      title: 'Total Tax Collected',
      value: '₹11,200',
      trend: -0.5,
      trendLabel: 'Consistent with volume',
      period: 'Last 30 Days',
      icon: <FileText size={20} />,
      color: 'red'
    }
  ]

  // Payment Mode Data
  const paymentModes: PaymentModeItem[] = [
    { mode: 'Credit Card', amount: '₹67,230', percentage: 54, icon: <CreditCard size={20} />, barColor: 'blue' },
    { mode: 'Cash', amount: '₹31,125', percentage: 25, icon: <Banknote size={20} />, barColor: 'green' },
    { mode: 'Debit Card', amount: '₹14,940', percentage: 12, icon: <CreditCard size={20} />, barColor: 'gray' }
  ]

  // Sales Table Data
  const salesData: SalesTableItem[] = [
    { name: 'Wireless Earbuds Pro', category: 'Electronics', unitsSold: 145, revenue: '₹12,450', trend: 5 },
    { name: 'Smart Watch Series 5', category: 'Electronics', unitsSold: 98, revenue: '₹19,600', trend: -2 }
  ]

  // Tab Navigation
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'sales', label: 'Sales' },
    { id: 'items', label: 'Items & Categories' },
    { id: 'profit', label: 'Profit & Loss' },
    { id: 'taxes', label: 'Taxes & Payments' }
  ]

  const salesSubTabs = [
    { id: 'daily', label: 'Daily Sales' },
    { id: 'monthly', label: 'Monthly Sales' },
    { id: 'yearly', label: 'Yearly Sales' }
  ]

  // Peak Hour Data for Chart
  const peakHourData = [
    { hour: '8 AM', sales: 1200 },
    { hour: '10 AM', sales: 1500 },
    { hour: '12 PM', sales: 2400 },
    { hour: '2 PM', sales: 1800 },
    { hour: '4 PM', sales: 1400 },
    { hour: '6 PM', sales: 2200 },
    { hour: '8 PM', sales: 1600 },
    { hour: '10 PM', sales: 900 }
  ]

  const maxSales = Math.max(...peakHourData.map(d => d.sales))

  return (
    <div className={`rep-page ${isDark ? 'dark-theme' : ''}`}>
      {/* Header */}
      <div className="rep-header">
        <div className="rep-header-left">
          <h1 className="rep-title">Reports & Analytics</h1>
          <div className="rep-online-badge">
            <span className="rep-online-dot"></span>
            Online & Synced
          </div>
        </div>
        <div className="rep-header-right">
          <button className="rep-notification-btn" aria-label="Notifications">
            <Bell size={18} />
          </button>
<<<<<<< HEAD
          <div className="db-dropdown-container">
            <button className="pos-user-pill" type="button">
  <div className="pos-user-avatar">{userInitials}</div>
  <div className="pos-user-info">
    <div className="pos-user-name">{userEmail}</div>
    <div className="pos-user-role">{userRole}</div>
  </div>
              <ChevronDown size={14} />
            </button>
=======
          <div className="rep-user-menu">
            <div className="rep-user-avatar">SJ</div>
            <div className="rep-user-info">
              <div className="rep-user-name">Sarah Jenkins</div>
              <div className="rep-user-role">Manager - Main Branch</div>
            </div>
>>>>>>> be229805b19f02c5db88fa88710a53c174ff0753
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <nav className="rep-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`rep-tab ${activeTab === tab.id ? 'rep-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Daily Sales Sub-Module */}
      {activeTab === 'sales' && (
        <>
          {/* Sales Dropdown */}
          <div className="rep-sales-dropdown-container">
            <label className="rep-sales-dropdown-label">Sales Period:</label>
            <select 
              value={activeSalesSubTab}
              onChange={(e) => setActiveSalesSubTab(e.target.value as any)}
              className="rep-sales-dropdown"
            >
              {salesSubTabs.map(tab => (
                <option key={tab.id} value={tab.id}>{tab.label}</option>
              ))}
            </select>
          </div>

          {/* Daily Sales */}
          {activeSalesSubTab === 'daily' && <DailySales />}

          {/* Monthly Sales */}
          {activeSalesSubTab === 'monthly' && <MonthlySales />}

          {/* Yearly Sales */}
          {activeSalesSubTab === 'yearly' && <YearlySales />}
        </>
      )}

      {/* Monthly Sales Sub-Module - REMOVED (Consolidated into Sales) */}
      {/* {activeTab === 'monthly' && <MonthlySales />} */}

      {/* Items & Categories Sub-Module */}
      {activeTab === 'items' && <ItemsCategories />}

      {/* Profit & Loss Sub-Module */}
      {activeTab === 'profit' && <ProfitLoss />}

      {/* Taxes & Payments Sub-Module */}
      {activeTab === 'taxes' && <TaxesPayments />}

      {/* Overview Tab Content */}
      {activeTab === 'overview' && (
        <>
          {/* Metrics Cards */}
          <div className="rep-metrics-grid">
        {metrics.map((metric, idx) => (
          <div key={idx} className="rep-metric-card">
            <div className="rep-metric-header">
              <h3 className="rep-metric-title">{metric.title}</h3>
              <div className={`rep-metric-icon rep-metric-icon--${metric.color}`}>
                {metric.icon}
              </div>
            </div>
            <div className="rep-metric-value">{metric.value}</div>
            <div className={`rep-metric-trend ${metric.trend >= 0 ? 'positive' : 'negative'}`}>
              {metric.trend >= 0 ? '↗' : '↘'} {Math.abs(metric.trend).toFixed(1)}% {metric.trendLabel}
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid - Charts and Tables */}
      <div className="rep-main-grid">
        {/* Left Column - Peak Hour Analysis and Sales Table */}
        <div className="rep-left-column">
          {/* Peak Hour Analysis */}
          <div className="rep-card">
            <div className="rep-card-header">
              <div>
                <h3 className="rep-card-title">Peak Hour Analysis</h3>
                <p className="rep-card-subtitle">Average sales volume by hour of day</p>
              </div>
            </div>
            <div className="rep-chart-container">
              <div className="rep-chart-bar-container">
                {peakHourData.map((data, idx) => (
                  <div key={idx} className="rep-chart-bar-wrapper">
                    <div className="rep-chart-bar-item">
                      <div
                        className="rep-chart-bar"
                        style={{ height: `${(data.sales / maxSales) * 200}px` }}
                      />
                    </div>
                    <div className="rep-chart-label">{data.hour}</div>
                  </div>
                ))}
              </div>
              <div className="rep-chart-note">Average sales: ₹2,490</div>
            </div>
          </div>

          {/* Sales Table */}
          <div className="rep-card">
            <div className="rep-table-header">
              <div className="rep-table-tabs">
                <button className="rep-table-tab rep-table-tab--active">Item-wise Sales</button>
                <button className="rep-table-tab">Category-wise Sales</button>
              </div>
              <button className="rep-view-full">View Full Report</button>
            </div>

            <div className="rep-table-wrapper">
              <table className="rep-table">
                <thead>
                  <tr>
                    <th>Top Items</th>
                    <th>Category</th>
                    <th>Units Sold</th>
                    <th>Revenue</th>
                    <th>Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {salesData.map((item, idx) => (
                    <tr key={idx}>
                      <td>
                        <span className="rep-item-name">{item.name}</span>
                      </td>
                      <td>
                        <span className="rep-category-badge">{item.category}</span>
                      </td>
                      <td>{item.unitsSold}</td>
                      <td>
                        <span className="rep-revenue">{item.revenue}</span>
                      </td>
                      <td>
                        <span className={`rep-trend-badge ${item.trend >= 0 ? 'positive' : 'negative'}`}>
                          {item.trend >= 0 ? '↗' : '↘'} {Math.abs(item.trend)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column - Payment Mode and P&L */}
        <div className="rep-right-column">
          {/* Payment Mode Report */}
          <div className="rep-card">
            <h3 className="rep-card-title">Payment Mode Report</h3>
            <div className="rep-payment-modes">
              {paymentModes.map((mode, idx) => (
                <div key={idx} className="rep-payment-item">
                  <div className="rep-payment-info">
                    <div className="rep-payment-icon">{mode.icon}</div>
                    <div className="rep-payment-details">
                      <div className="rep-payment-mode">{mode.mode}</div>
                      <div className="rep-payment-bar-container">
                        <div className="rep-payment-bar">
                          <div
                            className={`rep-payment-bar-fill rep-payment-bar-fill--${mode.barColor}`}
                            style={{ width: `${mode.percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="rep-payment-amounts">
                    <div className="rep-payment-amount">{mode.amount}</div>
                    <div className="rep-payment-percentage">({mode.percentage}%)</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Profit & Loss Overview */}
          <div className="rep-card rep-profit-loss">
            <h3 className="rep-card-title">Profit & Loss Overview</h3>
            <div className="rep-pl-grid">
              <div className="rep-pl-item">
                <div className="rep-pl-label">Gross Revenue</div>
                <div className="rep-pl-value rep-pl-value--revenue">₹124,500.00</div>
              </div>
              <div className="rep-pl-item">
                <div className="rep-pl-label">Cost of Goods Sold</div>
                <div className="rep-pl-value rep-pl-value--cost">₹42,300.00</div>
              </div>
              <div className="rep-pl-item">
                <div className="rep-pl-label">Operating Expenses</div>
                <div className="rep-pl-value rep-pl-value--expense">₹28,450.00</div>
              </div>
              <div className="rep-pl-item rep-pl-item--highlight">
                <div className="rep-pl-label">Net Profit</div>
                <div className="rep-pl-value rep-pl-value--profit">₹53,750.00</div>
              </div>
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  )
}

export default Reports
