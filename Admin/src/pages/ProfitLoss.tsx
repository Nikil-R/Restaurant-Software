import React, { useState } from 'react'
import { TrendingUp, Calendar, BarChart3, DollarSign, Users, ShoppingCart } from 'lucide-react'
import { useTheme } from '../layouts/DashboardLayout'

interface ProfitLossMetric {
  title: string
  value: string
  trend: number
  trendLabel: string
  icon: React.ReactNode
  color?: string
}

interface RevenueItem {
  category: string
  amount: string
  percentage: number
  trend: number
}

interface ExpenseItem {
  category: string
  amount: string
  percentage: number
  trend: number
}

interface MonthlyComparison {
  month: string
  revenue: number
  expenses: number
  profit: number
}

const ProfitLoss: React.FC = () => {
  const { isDark } = useTheme()
  const [selectedMonth, setSelectedMonth] = useState('2026-04')

  // Metrics Data
  const metrics: ProfitLossMetric[] = [
    {
      title: 'Gross Revenue',
      value: '₹124,500',
      trend: 8.2,
      trendLabel: 'vs last month',
      icon: <DollarSign size={20} />,
      color: 'blue'
    },
    {
      title: 'Total Expenses',
      value: '₹70,750',
      trend: -2.1,
      trendLabel: 'vs last month',
      icon: <ShoppingCart size={20} />,
      color: 'orange'
    },
    {
      title: 'Net Profit',
      value: '₹53,750',
      trend: 15.3,
      trendLabel: 'vs last month',
      icon: <TrendingUp size={20} />,
      color: 'green'
    },
    {
      title: 'Profit Margin',
      value: '43.2%',
      trend: 3.4,
      trendLabel: 'this quarter',
      icon: <BarChart3 size={20} />,
      color: 'blue'
    }
  ]

  // Revenue Data
  const revenueItems: RevenueItem[] = [
    { category: 'Food & Beverages', amount: '₹89,250', percentage: 71.6, trend: 6.2 },
    { category: 'Delivery Charges', amount: '₹15,600', percentage: 12.5, trend: 4.5 },
    { category: 'Promotional Sales', amount: '₹12,300', percentage: 9.9, trend: 12.1 },
    { category: 'Other Revenue', amount: '₹7,350', percentage: 5.9, trend: -1.2 }
  ]

  // Expense Data
  const expenseItems: ExpenseItem[] = [
    { category: 'Cost of Goods Sold', amount: '₹42,300', percentage: 59.7, trend: -3.5 },
    { category: 'Salary & Wages', amount: '₹18,450', percentage: 26.1, trend: 0.8 },
    { category: 'Utilities & Rent', amount: '₹6,200', percentage: 8.8, trend: 2.1 },
    { category: 'Marketing & Delivery', amount: '₹3,800', percentage: 5.4, trend: -0.5 }
  ]

  // Monthly Comparison Data
  const monthlyData: MonthlyComparison[] = [
    { month: 'Jan', revenue: 110000, expenses: 65000, profit: 45000 },
    { month: 'Feb', revenue: 105000, expenses: 62000, profit: 43000 },
    { month: 'Mar', revenue: 115000, expenses: 68000, profit: 47000 },
    { month: 'Apr', revenue: 124500, expenses: 70750, profit: 53750 }
  ]

  const maxValue = Math.max(...monthlyData.flatMap(d => [d.revenue, d.expenses, d.profit]))

  return (
    <div className={`pl-page ${isDark ? 'dark-theme' : ''}`}>
      {/* Page Header */}
      <div className="pl-page-header">
        <div>
          <h2 className="pl-page-title">Profit & Loss Analysis</h2>
          <p className="pl-page-subtitle">Detailed financial performance metrics</p>
        </div>
        <div className="pl-period-selector">
          <Calendar size={18} />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="pl-month-input"
          />
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="pl-metrics-grid">
        {metrics.map((metric, idx) => (
          <div key={idx} className="pl-metric-card">
            <div className="pl-metric-header">
              <h3 className="pl-metric-title">{metric.title}</h3>
              <div className={`pl-metric-icon pl-metric-icon--${metric.color}`}>
                {metric.icon}
              </div>
            </div>
            <div className="pl-metric-value">{metric.value}</div>
            <div className={`pl-metric-trend ${metric.trend >= 0 ? 'positive' : 'negative'}`}>
              {metric.trend >= 0 ? '↗' : '↘'} {Math.abs(metric.trend).toFixed(1)}% {metric.trendLabel}
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="pl-main-grid">
        {/* Left Column - Revenue and Expenses */}
        <div className="pl-left-column">
          {/* Revenue Breakdown */}
          <div className="pl-card">
            <div className="pl-card-header">
              <h3 className="pl-card-title">Revenue Breakdown</h3>
              <span className="pl-period-badge">April 2026</span>
            </div>
            <div className="pl-revenue-items">
              {revenueItems.map((item, idx) => (
                <div key={idx} className="pl-revenue-item">
                  <div className="pl-item-info">
                    <div className="pl-item-category">{item.category}</div>
                    <div className="pl-item-bar-container">
                      <div className="pl-item-bar">
                        <div
                          className="pl-item-bar-fill"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="pl-item-amounts">
                    <div className="pl-item-amount">{item.amount}</div>
                    <div className={`pl-item-percentage ${item.trend >= 0 ? 'positive' : 'negative'}`}>
                      {item.percentage.toFixed(1)}% ({item.trend >= 0 ? '+' : ''}{item.trend.toFixed(1)}%)
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Expense Breakdown */}
          <div className="pl-card">
            <div className="pl-card-header">
              <h3 className="pl-card-title">Expense Breakdown</h3>
              <span className="pl-period-badge">April 2026</span>
            </div>
            <div className="pl-expense-items">
              {expenseItems.map((item, idx) => (
                <div key={idx} className="pl-expense-item">
                  <div className="pl-item-info">
                    <div className="pl-item-category">{item.category}</div>
                    <div className="pl-item-bar-container">
                      <div className="pl-item-bar">
                        <div
                          className="pl-item-bar-fill pl-item-bar-fill--expense"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="pl-item-amounts">
                    <div className="pl-item-amount">{item.amount}</div>
                    <div className={`pl-item-percentage ${item.trend >= 0 ? 'negative' : 'positive'}`}>
                      {item.percentage.toFixed(1)}% ({item.trend >= 0 ? '+' : ''}{item.trend.toFixed(1)}%)
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Comparison and Summary */}
        <div className="pl-right-column">
          {/* Monthly Comparison */}
          <div className="pl-card">
            <div className="pl-card-header">
              <h3 className="pl-card-title">Monthly Comparison</h3>
              <span className="pl-chart-label">Q1 2026</span>
            </div>
            <div className="pl-chart-container">
              <div className="pl-comparison-bars">
                {monthlyData.map((data, idx) => (
                  <div key={idx} className="pl-comparison-item">
                    <div className="pl-bar-group">
                      <div className="pl-bar-wrapper">
                        <div
                          className="pl-bar pl-bar--revenue"
                          style={{ height: `${(data.revenue / maxValue) * 150}px` }}
                          title={`Revenue: ₹${data.revenue.toLocaleString()}`}
                        />
                      </div>
                      <div className="pl-bar-wrapper">
                        <div
                          className="pl-bar pl-bar--expense"
                          style={{ height: `${(data.expenses / maxValue) * 150}px` }}
                          title={`Expenses: ₹${data.expenses.toLocaleString()}`}
                        />
                      </div>
                      <div className="pl-bar-wrapper">
                        <div
                          className="pl-bar pl-bar--profit"
                          style={{ height: `${(data.profit / maxValue) * 150}px` }}
                          title={`Profit: ₹${data.profit.toLocaleString()}`}
                        />
                      </div>
                    </div>
                    <div className="pl-bar-label">{data.month}</div>
                  </div>
                ))}
              </div>
              <div className="pl-chart-legend">
                <div className="pl-legend-item">
                  <div className="pl-legend-color pl-legend-color--revenue"></div>
                  <span>Revenue</span>
                </div>
                <div className="pl-legend-item">
                  <div className="pl-legend-color pl-legend-color--expense"></div>
                  <span>Expenses</span>
                </div>
                <div className="pl-legend-item">
                  <div className="pl-legend-color pl-legend-color--profit"></div>
                  <span>Profit</span>
                </div>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="pl-card pl-summary-card">
            <h3 className="pl-card-title">Financial Summary</h3>
            <div className="pl-summary-grid">
              <div className="pl-summary-item">
                <div className="pl-summary-label">Total Revenue</div>
                <div className="pl-summary-value">₹454,500</div>
                <div className="pl-summary-period">Q1 2026 (3 months)</div>
              </div>
              <div className="pl-summary-item">
                <div className="pl-summary-label">Total Expenses</div>
                <div className="pl-summary-value pl-summary-value--expense">₹195,750</div>
                <div className="pl-summary-period">Q1 2026 (3 months)</div>
              </div>
              <div className="pl-summary-item pl-summary-item--highlight">
                <div className="pl-summary-label">Total Net Profit</div>
                <div className="pl-summary-value pl-summary-value--profit">₹258,750</div>
                <div className="pl-summary-period">Q1 2026 (3 months)</div>
              </div>
              <div className="pl-summary-item pl-summary-item--highlight">
                <div className="pl-summary-label">Avg Profit Margin</div>
                <div className="pl-summary-value">42.1%</div>
                <div className="pl-summary-period">Q1 2026 Average</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfitLoss
