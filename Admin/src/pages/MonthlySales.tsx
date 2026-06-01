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

interface MonthlySalesProps {
  orders?: any[]
}

const MonthlySales: React.FC<MonthlySalesProps> = ({ orders }) => {
  const { isDark } = useTheme()
  const [selectedMonth, setSelectedMonth] = useState('April')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [viewMode, setViewMode] = useState<'monthly' | 'category'>('monthly')

  const validOrders = Array.isArray(orders) ? orders : [];
  
  let totalRevenue = 0;
  let totalOrders = 0;
  let totalCustomers = 0;

  const monthMap: Record<string, { revenue: number, orders: number, customers: number }> = {};
  const catMonthMap: Record<string, { total: number, m: Record<string, number> }> = {};

  validOrders.forEach(o => {
    if (o.status === 'CANCELLED') return;
    const date = o.createdAt ? new Date(o.createdAt) : new Date();
    const mName = date.toLocaleString('default', { month: 'long', year: 'numeric' });
    const mShort = date.toLocaleString('default', { month: 'short' });
    
    if (!monthMap[mName]) monthMap[mName] = { revenue: 0, orders: 0, customers: 0 };
    
    const rev = o.totalAmount || 0;
    monthMap[mName].revenue += rev;
    monthMap[mName].orders += 1;
    monthMap[mName].customers += 1; // Assuming 1 order = 1 customer
    
    totalRevenue += rev;
    totalOrders += 1;
    totalCustomers += 1;

    // Categories
    const items = o.orderItems || o.items || (o.details && o.details.items) || [];
    items.forEach((item: any) => {
      // In this component, we don't have foodToCatMap prop passed, so we use a fallback category for simplicity or map from item.category if exists
      const cat = item.category || 'Menu Items';
      const price = item.foodItemPrice || item.price || 0;
      const qty = item.quantity || 1;
      const itemRev = item.total || (price * qty);
      
      if (!catMonthMap[cat]) catMonthMap[cat] = { total: 0, m: {} };
      if (!catMonthMap[cat].m[mShort]) catMonthMap[cat].m[mShort] = 0;
      
      catMonthMap[cat].total += itemRev;
      catMonthMap[cat].m[mShort] += itemRev;
    });
  });

  const numMonths = Object.keys(monthMap).length || 1;
  const avgMonthlyRev = totalRevenue / numMonths;
  const avgCustomers = totalCustomers / numMonths;

  // Monthly Sales Metrics
  const metrics: MonthlySalesMetric[] = [
    {
      title: 'Total Revenue',
      value: `₹${Math.round(totalRevenue).toLocaleString()}`,
      trend: 0,
      trendLabel: 'All Time',
      icon: <DollarSign size={20} />,
      color: 'blue'
    },
    {
      title: 'Avg Monthly Revenue',
      value: `₹${Math.round(avgMonthlyRev).toLocaleString()}`,
      trend: 0,
      trendLabel: 'All Time',
      icon: <BarChart3 size={20} />,
      color: 'green'
    },
    {
      title: 'Total Orders',
      value: totalOrders.toLocaleString(),
      trend: 0,
      trendLabel: 'All Time',
      icon: <ShoppingCart size={20} />,
      color: 'orange'
    },
    {
      title: 'Avg Customers/Month',
      value: Math.round(avgCustomers).toLocaleString(),
      trend: 0,
      trendLabel: 'All Time',
      icon: <Users size={20} />,
      color: 'red'
    }
  ]

  // Monthly Sales Data
  const monthlyData: MonthData[] = Object.keys(monthMap).map(m => {
    const data = monthMap[m];
    const avg = data.orders > 0 ? data.revenue / data.orders : 0;
    return {
      month: m,
      revenue: `₹${Math.round(data.revenue).toLocaleString()}`,
      orders: data.orders,
      customers: data.customers,
      avgOrderValue: `₹${Math.round(avg)}`,
      growth: 0
    };
  }).slice(-6); // show last 6 months
  
  if (monthlyData.length === 0) {
    monthlyData.push({ month: 'N/A', revenue: '₹0', orders: 0, customers: 0, avgOrderValue: '₹0', growth: 0 });
  }

  // Category-wise Monthly Sales
  const categoryMonthly: CategoryMonthly[] = Object.keys(catMonthMap).map(c => {
    const data = catMonthMap[c];
    const perc = totalRevenue > 0 ? (data.total / totalRevenue) * 100 : 0;
    return {
      category: c,
      january: `₹${Math.round(data.m['Jan'] || 0).toLocaleString()}`,
      february: `₹${Math.round(data.m['Feb'] || 0).toLocaleString()}`,
      march: `₹${Math.round(data.m['Mar'] || 0).toLocaleString()}`,
      april: `₹${Math.round(data.m['Apr'] || 0).toLocaleString()}`,
      total: `₹${Math.round(data.total).toLocaleString()}`,
      percentage: Math.round(perc)
    };
  }).sort((a,b) => b.percentage - a.percentage).slice(0, 5);

  // Quarterly / Comparison Data (Mapping months to mock quarters for UI consistency)
  const comparisonData = monthlyData.slice(-5).map((m, idx) => ({
    quarter: m.month,
    revenue: m.revenue
  }));

  return (
    <div className={`monthly-sales-page ${isDark ? 'dark-theme' : ''}`}>
      {/* Month and Date Selector */}
      <div className="ms-selector-container">
        <div className="ms-year-selector">
          <div className="ms-year-label">
            <Calendar size={16} />
            <span>Sales Period:</span>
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
                const maxRev = Math.max(...comparisonData.map(d => parseInt(d.revenue.replace(/[^0-9]/g, '')) || 0), 1)
                const revNum = parseInt(item.revenue.replace(/[^0-9]/g, '')) || 0
                const percentage = (revNum / maxRev) * 100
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
