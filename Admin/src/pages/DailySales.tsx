import React, { useState } from 'react'
import { TrendingUp, Calendar, DollarSign, Users, ShoppingCart } from 'lucide-react'
import { useTheme } from '../layouts/DashboardLayout'

interface DailySalesMetric {
  title: string
  value: string
  trend: number
  trendLabel: string
  icon: React.ReactNode
  color: string
}

interface SalesItem {
  time: string
  timeEnd: string
  orders: number
  revenue: string
  customers: number
  avgOrderValue: string
  trend: number
}

const DailySales: React.FC = () => {
  const { isDark } = useTheme()
  const [selectedDate, setSelectedDate] = useState('2026-04-03')
  const [selectedMetric, setSelectedMetric] = useState('all')

  // Check if selected date is today
  const today = new Date().toISOString().split('T')[0]
  const isToday = selectedDate === today

  // Dynamic Daily Sales Metrics based on selected date
  const metrics: DailySalesMetric[] = [
    {
      title: isToday ? 'Today\'s Revenue' : 'Total Revenue',
      value: '₹12,450',
      trend: 8.5,
      trendLabel: isToday ? 'vs yesterday' : 'vs today',
      icon: <DollarSign size={20} />,
      color: 'blue'
    },
    {
      title: 'Total Orders',
      value: '48',
      trend: 12.3,
      trendLabel: isToday ? 'vs yesterday' : 'vs today',
      icon: <ShoppingCart size={20} />,
      color: 'green'
    },
    {
      title: 'Total Customers',
      value: '156',
      trend: 5.2,
      trendLabel: isToday ? 'vs yesterday' : 'vs today',
      icon: <Users size={20} />,
      color: 'orange'
    },
    {
      title: 'Avg Order Value',
      value: '₹259',
      trend: 2.1,
      trendLabel: isToday ? 'vs yesterday' : 'vs today',
      icon: <TrendingUp size={20} />,
      color: 'red'
    }
  ]

  // Hourly Sales Data
  const salesByHour: SalesItem[] = [
    { time: '8', timeEnd: '9 AM', orders: 3, revenue: '₹685', customers: 8, avgOrderValue: '₹228', trend: -2 },
    { time: '9', timeEnd: '10 AM', orders: 5, revenue: '₹1,240', customers: 14, avgOrderValue: '₹248', trend: 5 },
    { time: '10', timeEnd: '11 AM', orders: 7, revenue: '₹1,820', customers: 18, avgOrderValue: '₹260', trend: 8 },
    { time: '11', timeEnd: '12 PM', orders: 9, revenue: '₹2,340', customers: 22, avgOrderValue: '₹260', trend: 12 },
    { time: '12', timeEnd: '1 PM', orders: 12, revenue: '₹3,120', customers: 29, avgOrderValue: '₹260', trend: 15 },
    { time: '1', timeEnd: '2 PM', orders: 8, revenue: '₹2,080', customers: 19, avgOrderValue: '₹260', trend: 3 },
    { time: '2', timeEnd: '3 PM', orders: 4, revenue: '₹1,040', customers: 12, avgOrderValue: '₹260', trend: -5 }
  ]

  // Top Products
  const topProducts = [
    { name: 'Margherita Pizza', orders: 24, revenue: '₹2,880', percentage: 35 },
    { name: 'Biryani Rice', orders: 18, revenue: '₹2,160', percentage: 26 },
    { name: 'Garlic Bread', orders: 15, revenue: '₹1,350', percentage: 17 },
    { name: 'Ice Cream Sundae', orders: 12, revenue: '₹1,200', percentage: 15 }
  ]

  return (
    <div className={`daily-sales-page ${isDark ? 'dark-theme' : ''}`}>
      {/* Date Selector */}
      <div className="ds-date-selector">
        <div className="ds-date-label">
          <Calendar size={16} />
          <span>Date:</span>
        </div>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="ds-date-input"
        />
      </div>

      {/* Metrics Cards */}
      <div className="ds-metrics-grid">
        {metrics.map((metric, idx) => (
          <div key={idx} className="ds-metric-card">
            <div className="ds-metric-header">
              <h3 className="ds-metric-title">{metric.title}</h3>
              <div className={`ds-metric-icon ds-metric-icon--${metric.color}`}>
                {metric.icon}
              </div>
            </div>
            <div className="ds-metric-value">{metric.value}</div>
            <div className={`ds-metric-trend ${metric.trend >= 0 ? 'positive' : 'negative'}`}>
              {metric.trend >= 0 ? '↗' : '↘'} {Math.abs(metric.trend).toFixed(1)}% {metric.trendLabel}
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="ds-main-grid">
        {/* Left Column - Hourly Sales */}
        <div className="ds-left-column">
          <div className="ds-card">
            <div className="ds-card-header">
              <div>
                <h3 className="ds-card-title">Hourly Sales Breakdown</h3>
                <p className="ds-card-subtitle">Sales and orders by hour</p>
              </div>
            </div>

            <div className="ds-table-wrapper">
              <table className="ds-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Orders</th>
                    <th>Revenue</th>
                    <th>Customers</th>
                    <th>Avg Value</th>
                    <th>Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {salesByHour.map((item, idx) => (
                    <tr key={idx}>
                      <td>
                        <span className="ds-time-cell">{item.time}-{item.timeEnd}</span>
                      </td>
                      <td><strong>{item.orders}</strong></td>
                      <td><span className="ds-revenue">{item.revenue}</span></td>
                      <td>{item.customers}</td>
                      <td>{item.avgOrderValue}</td>
                      <td>
                        <span className={`ds-trend-badge ${item.trend >= 0 ? 'positive' : 'negative'}`}>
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

        {/* Right Column - Top Products & Stats */}
        <div className="ds-right-column">
          {/* Top Products */}
          <div className="ds-card">
            <div className="ds-card-header">
              <h3 className="ds-card-title">Top Products</h3>
            </div>
            <div className="ds-products-list">
              {topProducts.map((product, idx) => (
                <div key={idx} className="ds-product-item">
                  <div className="ds-product-info">
                    <div className="ds-product-name">{product.name}</div>
                    <div className="ds-product-meta">
                      {product.orders} orders • {product.revenue}
                    </div>
                  </div>
                  <div className="ds-product-bar-wrapper">
                    <div className="ds-product-bar-bg">
                      <div
                        className="ds-product-bar-fill"
                        style={{ width: `${product.percentage}%` }}
                      />
                    </div>
                    <span className="ds-product-percent">{product.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="ds-card">
            <div className="ds-card-header">
              <h3 className="ds-card-title">Quick Stats</h3>
            </div>
            <div className="ds-stats-list">
              <div className="ds-stat-row">
                <span className="ds-stat-label">Peak Hour</span>
                <span className="ds-stat-value">12:00 PM</span>
              </div>
              <div className="ds-stat-row">
                <span className="ds-stat-label">Quietest Hour</span>
                <span className="ds-stat-value">08:00 AM</span>
              </div>
              <div className="ds-stat-row">
                <span className="ds-stat-label">Avg Order Time</span>
                <span className="ds-stat-value">8 mins</span>
              </div>
              <div className="ds-stat-row">
                <span className="ds-stat-label">Busiest Period</span>
                <span className="ds-stat-value">11 AM - 1 PM</span>
              </div>
              <div className="ds-stat-row">
                <span className="ds-stat-label">Payment Methods</span>
                <span className="ds-stat-value">3 types</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DailySales
