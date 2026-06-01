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

interface YearlySalesProps {
  orders?: any[]
}

const YearlySales: React.FC<YearlySalesProps> = ({ orders }) => {
  const { isDark } = useTheme()
  const currentYear = new Date().getFullYear().toString()
  const [selectedYear, setSelectedYear] = useState(currentYear)
  const [viewMode, setViewMode] = useState<'monthly' | 'quarterly'>('monthly')

  const validOrders = Array.isArray(orders) ? orders : [];
  
  // Filter for selected year
  const yearOrders = validOrders.filter(o => {
    if (o.status === 'CANCELLED') return false;
    const date = o.createdAt ? new Date(o.createdAt) : new Date();
    if (selectedYear !== 'all' && date.getFullYear().toString() !== selectedYear) return false;
    return true;
  });

  let totalRev = 0;
  let totalOrders = 0;
  let totalCustomers = 0;

  const monthMap: Record<string, { revenue: number, orders: number, customers: number }> = {};
  const quarterMap: Record<string, { revenue: number, orders: number, customers: number }> = {};

  yearOrders.forEach(o => {
    const date = o.createdAt ? new Date(o.createdAt) : new Date();
    const mName = date.toLocaleString('default', { month: 'short' });
    const qIndex = Math.floor(date.getMonth() / 3) + 1;
    const qName = `Q${qIndex}`;
    
    if (!monthMap[mName]) monthMap[mName] = { revenue: 0, orders: 0, customers: 0 };
    if (!quarterMap[qName]) quarterMap[qName] = { revenue: 0, orders: 0, customers: 0 };
    
    const rev = o.totalAmount || 0;
    
    monthMap[mName].revenue += rev;
    monthMap[mName].orders += 1;
    monthMap[mName].customers += 1;
    
    quarterMap[qName].revenue += rev;
    quarterMap[qName].orders += 1;
    quarterMap[qName].customers += 1;
    
    totalRev += rev;
    totalOrders += 1;
    totalCustomers += 1;
  });

  const avgMonthlyRev = Object.keys(monthMap).length > 0 ? (totalRev / Object.keys(monthMap).length) : 0;

  // Yearly Sales Metrics
  const metrics: YearlySalesMetric[] = [
    {
      title: selectedYear === 'all' ? 'Total Revenue' : `Total Revenue (${selectedYear})`,
      value: `₹${Math.round(totalRev).toLocaleString()}`,
      trend: 0,
      trendLabel: 'vs last year',
      icon: <DollarSign size={20} />,
      color: 'blue'
    },
    {
      title: 'Avg Monthly Revenue',
      value: `₹${Math.round(avgMonthlyRev).toLocaleString()}`,
      trend: 0,
      trendLabel: 'vs last year',
      icon: <BarChart3 size={20} />,
      color: 'green'
    },
    {
      title: 'Total Orders',
      value: totalOrders.toLocaleString(),
      trend: 0,
      trendLabel: 'vs last year',
      icon: <ShoppingCart size={20} />,
      color: 'orange'
    },
    {
      title: 'Total Customers',
      value: totalCustomers.toLocaleString(),
      trend: 0,
      trendLabel: 'vs last year',
      icon: <Users size={20} />,
      color: 'red'
    }
  ]

  // Monthly Sales Data for the Year
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyData: MonthlyData[] = months.map(m => {
    const data = monthMap[m] || { revenue: 0, orders: 0, customers: 0 };
    const avg = data.orders > 0 ? data.revenue / data.orders : 0;
    return {
      month: m,
      revenue: `₹${Math.round(data.revenue).toLocaleString()}`,
      orders: data.orders,
      customers: data.customers,
      avgOrderValue: `₹${Math.round(avg)}`,
      growth: 0
    };
  });

  // Quarterly Data
  const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
  const quarterlyData = quarters.map(q => {
    const data = quarterMap[q] || { revenue: 0, orders: 0, customers: 0 };
    return {
      quarter: q,
      revenue: `₹${Math.round(data.revenue).toLocaleString()}`,
      orders: data.orders,
      customers: data.customers,
      growth: 0
    };
  });

  const maxRevenue = Math.max(...monthlyData.map(d => parseFloat(d.revenue.replace(/[₹,]/g, ''))), 1)

  let bestMonth = { month: 'N/A', revenue: '₹0' };
  let lowestMonth = { month: 'N/A', revenue: '₹0' };
  if (monthlyData.length > 0) {
    const sorted = [...monthlyData].sort((a,b) => parseFloat(b.revenue.replace(/[₹,]/g, '')) - parseFloat(a.revenue.replace(/[₹,]/g, '')));
    bestMonth = sorted[0];
    const nonZero = sorted.filter(m => parseFloat(m.revenue.replace(/[₹,]/g, '')) > 0);
    if (nonZero.length > 0) lowestMonth = nonZero[nonZero.length - 1];
    else lowestMonth = sorted[sorted.length - 1];
  }

  let peakQuarter = { quarter: 'N/A', revenue: '₹0' };
  if (quarterlyData.length > 0) {
    const sorted = [...quarterlyData].sort((a,b) => parseFloat(b.revenue.replace(/[₹,]/g, '')) - parseFloat(a.revenue.replace(/[₹,]/g, '')));
    peakQuarter = sorted[0];
  }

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
                <div className="ys-stat-value">{bestMonth.month}</div>
                <div className="ys-stat-detail">{bestMonth.revenue}</div>
              </div>
              <div className="ys-stat-item">
                <div className="ys-stat-label">Lowest Month</div>
                <div className="ys-stat-value">{lowestMonth.month}</div>
                <div className="ys-stat-detail">{lowestMonth.revenue}</div>
              </div>
              <div className="ys-stat-item">
                <div className="ys-stat-label">Peak Quarter</div>
                <div className="ys-stat-value">{peakQuarter.quarter}</div>
                <div className="ys-stat-detail">{peakQuarter.revenue}</div>
              </div>
              <div className="ys-stat-item">
                <div className="ys-stat-label">Avg Monthly</div>
                <div className="ys-stat-value">₹{Math.round(avgMonthlyRev).toLocaleString()}</div>
                <div className="ys-stat-detail">Current Year</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default YearlySales
