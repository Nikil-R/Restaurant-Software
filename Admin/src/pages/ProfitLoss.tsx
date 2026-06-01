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

interface ProfitLossProps {
  orders?: any[]
}

const ProfitLoss: React.FC<ProfitLossProps> = ({ orders }) => {
  const { isDark } = useTheme()
  const [selectedMonth, setSelectedMonth] = useState('2026-04')

  const validOrders = Array.isArray(orders) ? orders : [];
  
  // Calculate total revenue from valid orders
  const totalRevenue = validOrders.filter(o => o.status !== 'CANCELLED').reduce((acc, o) => {
    return acc + (o.totalAmount || 0);
  }, 0);

  // Using standard margins: COGS 35%, Labor 20%, Rent/Util 10%, Marketing 5% -> Total Exp 70%, Profit 30%
  const cogs = totalRevenue * 0.35;
  const labor = totalRevenue * 0.20;
  const rent = totalRevenue * 0.10;
  const marketing = totalRevenue * 0.05;
  
  const totalExpenses = cogs + labor + rent + marketing;
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  // Metrics Data
  const metrics: ProfitLossMetric[] = [
    {
      title: 'Gross Revenue',
      value: `₹${Math.round(totalRevenue).toLocaleString()}`,
      trend: 0,
      trendLabel: 'vs last month',
      icon: <DollarSign size={20} />,
      color: 'blue'
    },
    {
      title: 'Total Expenses',
      value: `₹${Math.round(totalExpenses).toLocaleString()}`,
      trend: 0,
      trendLabel: 'vs last month',
      icon: <ShoppingCart size={20} />,
      color: 'orange'
    },
    {
      title: 'Net Profit',
      value: `₹${Math.round(netProfit).toLocaleString()}`,
      trend: 0,
      trendLabel: 'vs last month',
      icon: <TrendingUp size={20} />,
      color: 'green'
    },
    {
      title: 'Profit Margin',
      value: `${profitMargin.toFixed(1)}%`,
      trend: 0,
      trendLabel: 'this quarter',
      icon: <BarChart3 size={20} />,
      color: 'blue'
    }
  ]

  // Revenue Data (Simulated breakdown since we don't have this level of detail in raw orders)
  const revenueItems: RevenueItem[] = [
    { category: 'Food & Beverages', amount: `₹${Math.round(totalRevenue * 0.85).toLocaleString()}`, percentage: 85.0, trend: 0 },
    { category: 'Delivery Charges', amount: `₹${Math.round(totalRevenue * 0.10).toLocaleString()}`, percentage: 10.0, trend: 0 },
    { category: 'Other Revenue', amount: `₹${Math.round(totalRevenue * 0.05).toLocaleString()}`, percentage: 5.0, trend: 0 }
  ]

  // Expense Data
  const expenseItems: ExpenseItem[] = [
    { category: 'Cost of Goods Sold', amount: `₹${Math.round(cogs).toLocaleString()}`, percentage: 35.0, trend: 0 },
    { category: 'Salary & Wages', amount: `₹${Math.round(labor).toLocaleString()}`, percentage: 20.0, trend: 0 },
    { category: 'Utilities & Rent', amount: `₹${Math.round(rent).toLocaleString()}`, percentage: 10.0, trend: 0 },
    { category: 'Marketing & Delivery', amount: `₹${Math.round(marketing).toLocaleString()}`, percentage: 5.0, trend: 0 }
  ]

  // Monthly Data - Group orders by month
  const monthlyMap: Record<string, { revenue: number, expenses: number, profit: number }> = {};
  
  validOrders.forEach(o => {
    if (o.status === 'CANCELLED' || o.orderStatus === 'CANCELLED' || o.orderStatus === 'CANCEL' || o.status === 'CANCEL' || o.orderStatus === 'REJECTED') return;
    const date = o.createdAt ? new Date(o.createdAt) : new Date();
    const monthKey = date.toLocaleString('default', { month: 'short' });
    
    if (!monthlyMap[monthKey]) {
      monthlyMap[monthKey] = { revenue: 0, expenses: 0, profit: 0 };
    }
    
    const rev = o.totalAmount || 0;
    const exp = rev * 0.70;
    const prof = rev - exp;
    
    monthlyMap[monthKey].revenue += rev;
    monthlyMap[monthKey].expenses += exp;
    monthlyMap[monthKey].profit += prof;
  });

  const monthlyData: MonthlyComparison[] = Object.keys(monthlyMap).map(m => ({
    month: m,
    revenue: monthlyMap[m].revenue,
    expenses: monthlyMap[m].expenses,
    profit: monthlyMap[m].profit
  })).slice(-4);

  if (monthlyData.length === 0) {
      monthlyData.push({ month: 'N/A', revenue: 0, expenses: 0, profit: 0 });
  }

  const maxValue = Math.max(1, ...monthlyData.flatMap(d => [d.revenue, d.expenses, d.profit]))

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
                <div className="pl-summary-value">₹{Math.round(totalRevenue).toLocaleString()}</div>
                <div className="pl-summary-period">All Time</div>
              </div>
              <div className="pl-summary-item">
                <div className="pl-summary-label">Total Expenses</div>
                <div className="pl-summary-value pl-summary-value--expense">₹{Math.round(totalExpenses).toLocaleString()}</div>
                <div className="pl-summary-period">All Time</div>
              </div>
              <div className="pl-summary-item pl-summary-item--highlight">
                <div className="pl-summary-label">Total Net Profit</div>
                <div className="pl-summary-value pl-summary-value--profit">₹{Math.round(netProfit).toLocaleString()}</div>
                <div className="pl-summary-period">All Time</div>
              </div>
              <div className="pl-summary-item pl-summary-item--highlight">
                <div className="pl-summary-label">Avg Profit Margin</div>
                <div className="pl-summary-value">{profitMargin.toFixed(1)}%</div>
                <div className="pl-summary-period">All Time Average</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfitLoss
