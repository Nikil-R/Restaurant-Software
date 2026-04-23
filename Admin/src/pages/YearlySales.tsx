import React, { useState } from 'react'
import { TrendingUp, Calendar, BarChart3, DollarSign, Users, ShoppingCart } from 'lucide-react'
import { useTheme } from '../layouts/DashboardLayout'

interface YearlySalesMetric {
  title: string
  value: string
  trend: number
  trendLabel: string
  icon: React.ReactNode
  color: string
}

interface MonthlyData {
  month: string
  revenue: string
  orders: number
  customers: number
  avgOrderValue: string
  growth: number
}

const YearlySales: React.FC = () => {
  const { isDark } = useTheme()
  const [selectedYear, setSelectedYear] = useState('2026')
  const [viewMode, setViewMode] = useState<'monthly' | 'quarterly'>('monthly')

  // Yearly Sales Metrics
  const metrics: YearlySalesMetric[] = [
    {
      title: 'Total Annual Revenue',
      value: '₹1,245,300',
      trend: 18.5,
      trendLabel: 'vs last year',
      icon: <DollarSign size={20} />,
      color: 'blue'
    },
    {
      title: 'Avg Monthly Revenue',
      value: '₹103,775',
      trend: 15.3,
      trendLabel: 'vs last year',
      icon: <BarChart3 size={20} />,
      color: 'green'
    },
    {
      title: 'Total Orders (Year)',
      value: '14,520',
      trend: 22.8,
      trendLabel: 'vs last year',
      icon: <ShoppingCart size={20} />,
      color: 'orange'
    },
    {
      title: 'Total Customers (Year)',
      value: '52,840',
      trend: 12.4,
      trendLabel: 'vs last year',
      icon: <Users size={20} />,
      color: 'red'
    }
  ]

  // Monthly Sales Data for the Year
  const monthlyData: MonthlyData[] = [
    { month: 'January', revenue: '₹98,500', orders: 1145, customers: 4200, avgOrderValue: '₹86', growth: 5.2 },
    { month: 'February', revenue: '₹102,300', orders: 1189, customers: 4380, avgOrderValue: '₹86', growth: 3.8 },
    { month: 'March', revenue: '₹108,200', orders: 1256, customers: 4620, avgOrderValue: '₹86', growth: 5.7 },
    { month: 'April', revenue: '₹105,800', orders: 1230, customers: 4450, avgOrderValue: '₹86', growth: -2.1 },
    { month: 'May', revenue: '₹112,400', orders: 1308, customers: 4780, avgOrderValue: '₹86', growth: 6.3 },
    { month: 'June', revenue: '₹118,900', orders: 1382, customers: 5120, avgOrderValue: '₹86', growth: 5.8 },
    { month: 'July', revenue: '₹125,600', orders: 1460, customers: 5420, avgOrderValue: '₹86', growth: 5.6 },
    { month: 'August', revenue: '₹122,100', orders: 1420, customers: 5260, avgOrderValue: '₹86', growth: -2.8 },
    { month: 'September', revenue: '₹115,800', orders: 1347, customers: 4950, avgOrderValue: '₹86', growth: -5.1 },
    { month: 'October', revenue: '₹128,400', orders: 1494, customers: 5580, avgOrderValue: '₹86', growth: 10.9 },
    { month: 'November', revenue: '₹132,700', orders: 1544, customers: 5750, avgOrderValue: '₹86', growth: 3.3 },
    { month: 'December', revenue: '₹138,600', orders: 1626, customers: 6080, avgOrderValue: '₹86', growth: 4.4 }
  ]

  // Quarterly Data
  const quarterlyData = [
    { quarter: 'Q1 2026', revenue: '₹309,000', orders: 3590, customers: 13200, growth: 4.9 },
    { quarter: 'Q2 2026', revenue: '₹337,200', orders: 3920, customers: 14350, growth: 9.1 },
    { quarter: 'Q3 2026', revenue: '₹363,500', orders: 4227, customers: 15630, growth: 7.8 },
    { quarter: 'Q4 2026', revenue: '₹335,600', orders: 3903, customers: 14340, growth: -7.7 }
  ]

  const maxRevenue = Math.max(...monthlyData.map(d => parseFloat(d.revenue.replace(/[₹,]/g, ''))))

  return (
    <div className={`yearly-sales-page ${isDark ? 'dark-theme' : ''}`}>
      {/* Year Selector */}
      <div className="ys-year-selector">
        <div className="ys-year-label">
          <Calendar size={16} />
          <span>Year:</span>
        </div>
        <select 
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="ys-year-input"
        >
          <option value="all">All Years</option>
          <option value="2024">2024</option>
          <option value="2025">2025</option>
          <option value="2026">2026</option>
        </select>
      </div>

      {/* Metrics Cards */}
      <div className="ys-metrics-grid">
        {metrics.map((metric, idx) => (
          <div key={idx} className="ys-metric-card">
            <div className="ys-metric-header">
              <h3 className="ys-metric-title">{metric.title}</h3>
              <div className={`ys-metric-icon ys-metric-icon--${metric.color}`}>
                {metric.icon}
              </div>
            </div>
            <div className="ys-metric-value">{metric.value}</div>
            <div className={`ys-metric-trend ${metric.trend >= 0 ? 'positive' : 'negative'}`}>
              {metric.trend >= 0 ? '↗' : '↘'} {Math.abs(metric.trend).toFixed(1)}% {metric.trendLabel}
            </div>
          </div>
        ))}
      </div>

      {/* View Mode Toggle */}
      <div className="ys-view-mode-toggle">
        <button 
          className={`ys-view-mode-btn ${viewMode === 'monthly' ? 'ys-view-mode-btn--active' : ''}`}
          onClick={() => setViewMode('monthly')}
        >
          Monthly View
        </button>
        <button 
          className={`ys-view-mode-btn ${viewMode === 'quarterly' ? 'ys-view-mode-btn--active' : ''}`}
          onClick={() => setViewMode('quarterly')}
        >
          Quarterly View
        </button>
      </div>

      {/* Main Grid */}
      <div className="ys-main-grid">
        {/* Left Column - Charts and Tables */}
        <div className="ys-left-column">
          {/* Monthly View */}
          {viewMode === 'monthly' && (
            <div className="ys-card">
              <div className="ys-card-header">
                <div>
                  <h3 className="ys-card-title">Monthly Sales Breakdown</h3>
                  <p className="ys-card-subtitle">Monthly sales performance for {selectedYear}</p>
                </div>
              </div>

              <div className="ys-table-wrapper">
                <table className="ys-table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Revenue</th>
                      <th>Orders</th>
                      <th>Customers</th>
                      <th>Avg Order Value</th>
                      <th>Growth</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyData.map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          <span className="ys-month-cell">{item.month}</span>
                        </td>
                        <td>
                          <span className="ys-revenue">{item.revenue}</span>
                        </td>
                        <td><strong>{item.orders}</strong></td>
                        <td>{item.customers}</td>
                        <td>{item.avgOrderValue}</td>
                        <td>
                          <span className={`ys-growth-badge ${item.growth >= 0 ? 'positive' : 'negative'}`}>
                            {item.growth >= 0 ? '↗' : '↘'} {Math.abs(item.growth).toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Quarterly View */}
          {viewMode === 'quarterly' && (
            <div className="ys-card">
              <div className="ys-card-header">
                <div>
                  <h3 className="ys-card-title">Quarterly Sales Breakdown</h3>
                  <p className="ys-card-subtitle">Quarterly sales performance for {selectedYear}</p>
                </div>
              </div>

              <div className="ys-table-wrapper">
                <table className="ys-table">
                  <thead>
                    <tr>
                      <th>Quarter</th>
                      <th>Revenue</th>
                      <th>Orders</th>
                      <th>Customers</th>
                      <th>Growth</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quarterlyData.map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          <span className="ys-quarter-cell">{item.quarter}</span>
                        </td>
                        <td>
                          <span className="ys-revenue">{item.revenue}</span>
                        </td>
                        <td><strong>{item.orders}</strong></td>
                        <td>{item.customers}</td>
                        <td>
                          <span className={`ys-growth-badge ${item.growth >= 0 ? 'positive' : 'negative'}`}>
                            {item.growth >= 0 ? '↗' : '↘'} {Math.abs(item.growth).toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Statistics */}
        <div className="ys-right-column">
          {/* Total Revenue by Quarter */}
          <div className="ys-card">
            <h3 className="ys-card-title">Revenue by Quarter</h3>
            <div className="ys-quarter-summary">
              {quarterlyData.map((quarter, idx) => (
                <div key={idx} className="ys-quarter-item">
                  <div className="ys-quarter-label">{quarter.quarter}</div>
                  <div className="ys-quarter-bar-container">
                    <div className="ys-quarter-bar">
                      <div
                        className="ys-quarter-bar-fill"
                        style={{ width: `${(parseFloat(quarter.revenue.replace(/[₹,]/g, '')) / 400000) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="ys-quarter-value">{quarter.revenue}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Year Statistics */}
          <div className="ys-card ys-stats-card">
            <h3 className="ys-card-title">Year Statistics</h3>
            <div className="ys-stats-grid">
              <div className="ys-stat-item">
                <div className="ys-stat-label">Best Month</div>
                <div className="ys-stat-value">December</div>
                <div className="ys-stat-detail">₹138,600</div>
              </div>
              <div className="ys-stat-item">
                <div className="ys-stat-label">Lowest Month</div>
                <div className="ys-stat-value">January</div>
                <div className="ys-stat-detail">₹98,500</div>
              </div>
              <div className="ys-stat-item">
                <div className="ys-stat-label">Peak Quarter</div>
                <div className="ys-stat-value">Q3 2026</div>
                <div className="ys-stat-detail">₹363,500</div>
              </div>
              <div className="ys-stat-item">
                <div className="ys-stat-label">Avg Monthly</div>
                <div className="ys-stat-value">₹103,775</div>
                <div className="ys-stat-detail">+15.3% YoY</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default YearlySales
