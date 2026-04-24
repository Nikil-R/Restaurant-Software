import React, { useState } from 'react'
import { TrendingUp, Calendar, BarChart3, DollarSign, Users, ShoppingCart } from 'lucide-react'
import { useTheme } from '../layouts/DashboardLayout'

interface MonthlySalesMetric {
  title: string
  value: string
  trend: number
  trendLabel: string
  icon: React.ReactNode
  color: string
}

interface MonthData {
  month: string
  revenue: string
  orders: number
  customers: number
  avgOrderValue: string
  growth: number
}

interface CategoryMonthly {
  category: string
  january: string
  february: string
  march: string
  april: string
  total: string
  percentage: number
}

const MonthlySales: React.FC = () => {
  const { isDark } = useTheme()
  const [selectedMonth, setSelectedMonth] = useState('April')
  const [selectedDate, setSelectedDate] = useState('2026-04-15')
  const [viewMode, setViewMode] = useState<'monthly' | 'category'>('monthly')

  // Monthly Sales Metrics
  const metrics: MonthlySalesMetric[] = [
    {
      title: 'Q1 Total Revenue',
      value: '₹342,400',
      trend: 15.8,
      trendLabel: 'vs Q4 2025',
      icon: <DollarSign size={20} />,
      color: 'blue'
    },
    {
      title: 'Avg Monthly Revenue',
      value: '₹114,133',
      trend: 8.3,
      trendLabel: 'vs previous quarter',
      icon: <BarChart3 size={20} />,
      color: 'green'
    },
    {
      title: 'Total Orders (Q1)',
      value: '1,248',
      trend: 22.1,
      trendLabel: 'vs previous quarter',
      icon: <ShoppingCart size={20} />,
      color: 'orange'
    },
    {
      title: 'Avg Customers/Month',
      value: '4,520',
      trend: 11.5,
      trendLabel: 'vs Q4 2025',
      icon: <Users size={20} />,
      color: 'red'
    }
  ]

  // Monthly Sales Data
  const monthlyData: MonthData[] = [
    { month: 'January 2026', revenue: '₹108,500', orders: 398, customers: 4200, avgOrderValue: '₹272', growth: 5.2 },
    { month: 'February 2026', revenue: '₹110,850', orders: 412, customers: 4380, avgOrderValue: '₹269', growth: 2.1 },
    { month: 'March 2026', revenue: '₹123,050', orders: 438, customers: 4840, avgOrderValue: '₹281', growth: 10.9 },
    { month: 'April 2026', revenue: '₹98,200', orders: 356, customers: 3980, avgOrderValue: '₹275', growth: -20.2 }
  ]

  // Category-wise Monthly Sales
  const categoryMonthly: CategoryMonthly[] = [
    { category: 'Pizza & Pasta', january: '₹32,400', february: '₹34,200', march: '₹38,900', april: '₹28,500', total: '₹134,000', percentage: 39 },
    { category: 'Biryani & Rice', january: '₹28,600', february: '₹29,850', march: '₹32,150', april: '₹25,300', total: '₹115,900', percentage: 34 },
    { category: 'Breads & Sides', january: '₹18,200', february: '₹19,400', march: '₹21,600', april: '₹16,800', total: '₹75,000', percentage: 22 },
    { category: 'Beverages', january: '₹14,300', february: '₹15,200', march: '₹17,800', april: '₹13,600', total: '₹60,900', percentage: 18 }
  ]

  // Year-over-year comparison
  const comparisonData = [
    { quarter: 'Q1 2025', revenue: '₹296,200' },
    { quarter: 'Q2 2025', revenue: '₹318,500' },
    { quarter: 'Q3 2025', revenue: '₹285,900' },
    { quarter: 'Q4 2025', revenue: '₹312,400' },
    { quarter: 'Q1 2026', revenue: '₹342,400' }
  ]

  return (
    <div className={`monthly-sales-page ${isDark ? 'dark-theme' : ''}`}>
      {/* Month and Date Selector */}
      <div className="ms-selector-container">
        <div className="ms-year-selector">
          <div className="ms-year-label">
            <Calendar size={16} />
            <span>Month:</span>
          </div>
          <select 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="ms-year-input"
          >
            <option value="January">January</option>
            <option value="February">February</option>
            <option value="March">March</option>
            <option value="April">April</option>
            <option value="May">May</option>
            <option value="June">June</option>
            <option value="July">July</option>
            <option value="August">August</option>
            <option value="September">September</option>
            <option value="October">October</option>
            <option value="November">November</option>
            <option value="December">December</option>
          </select>
        </div>

        <div className="ms-date-selector">
          <div className="ms-year-label">
            <Calendar size={16} />
            <span>Date:</span>
          </div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="ms-date-input"
          />
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="ms-metrics-grid">
        {metrics.map((metric, idx) => (
          <div key={idx} className="ms-metric-card">
            <div className="ms-metric-header">
              <h3 className="ms-metric-title">{metric.title}</h3>
              <div className={`ms-metric-icon ms-metric-icon--${metric.color}`}>
                {metric.icon}
              </div>
            </div>
            <div className="ms-metric-value">{metric.value}</div>
            <div className={`ms-metric-trend ${metric.trend >= 0 ? 'positive' : 'negative'}`}>
              {metric.trend >= 0 ? '↗' : '↘'} {Math.abs(metric.trend).toFixed(1)}% {metric.trendLabel}
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="ms-main-grid">
        {/* Left Column - Monthly Breakdown */}
        <div className="ms-left-column">
          <div className="ms-card">
            <div className="ms-card-header">
              <div>
                <h3 className="ms-card-title">Monthly Sales Breakdown</h3>
                <p className="ms-card-subtitle">Sales performance for {selectedMonth} 2026</p>
              </div>
            </div>

            <div className="ms-table-wrapper">
              <table className="ms-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Revenue</th>
                    <th>Orders</th>
                    <th>Customers</th>
                    <th>Avg Order</th>
                    <th>Growth</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyData.map((item, idx) => (
                    <tr key={idx}>
                      <td>
                        <span className="ms-month-cell">
                          <Calendar size={14} />
                          {item.month}
                        </span>
                      </td>
                      <td><span className="ms-revenue">{item.revenue}</span></td>
                      <td><strong>{item.orders}</strong></td>
                      <td>{item.customers}</td>
                      <td>{item.avgOrderValue}</td>
                      <td>
                        <span className={`ms-growth-badge ${item.growth >= 0 ? 'positive' : 'negative'}`}>
                          {item.growth >= 0 ? '↗' : '↘'} {Math.abs(item.growth)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Year-over-Year Comparison */}
          <div className="ms-card">
            <div className="ms-card-header">
              <h3 className="ms-card-title">Quarterly Performance</h3>
            </div>
            <div className="ms-comparison-list">
              {comparisonData.map((item, idx) => {
                const maxValue = 342400
                const percentage = (parseInt(item.revenue.replace(/₹|,/g, '')) / maxValue) * 100
                return (
                  <div key={idx} className="ms-comparison-item">
                    <div className="ms-comparison-info">
                      <div className="ms-comparison-quarter">{item.quarter}</div>
                      <div className="ms-comparison-bar-wrapper">
                        <div className="ms-comparison-bar-bg">
                          <div
                            className={`ms-comparison-bar-fill ${idx === comparisonData.length - 1 ? 'highlight' : ''}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <span className="ms-comparison-value">{item.revenue}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Column - Category Analysis */}
        <div className="ms-right-column">
          <div className="ms-card">
            <div className="ms-card-header">
              <h3 className="ms-card-title">Category Performance</h3>
            </div>
            <div className="ms-categories-list">
              {categoryMonthly.map((cat, idx) => (
                <div key={idx} className="ms-category-item">
                  <div className="ms-category-header">
                    <div>
                      <div className="ms-category-name">{cat.category}</div>
                      <div className="ms-category-total">{cat.total}</div>
                    </div>
                    <div className="ms-category-percentage">{cat.percentage}%</div>
                  </div>
                  <div className="ms-category-bar-wrapper">
                    <div className="ms-category-bar-bg">
                      <div
                        className="ms-category-bar-fill"
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                  <div className="ms-category-months">
                    <span className="ms-month-value">J: {cat.january}</span>
                    <span className="ms-month-value">F: {cat.february}</span>
                    <span className="ms-month-value">M: {cat.march}</span>
                    <span className="ms-month-value">A: {cat.april}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MonthlySales
