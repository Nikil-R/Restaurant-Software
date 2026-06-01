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

interface DailySalesProps {
  orders?: any[]
}

const DailySales: React.FC<DailySalesProps> = ({ orders }) => {
  const { isDark } = useTheme()
  const todayDate = new Date().toISOString().split('T')[0]
  const [selectedDate, setSelectedDate] = useState(todayDate)
  const [selectedMetric, setSelectedMetric] = useState('all')

  const isToday = selectedDate === todayDate

  const validOrders = Array.isArray(orders) ? orders : [];
  
  // Filter for selected day
  const dailyOrders = validOrders.filter(o => {
    if (!o.createdAt || o.status === 'CANCELLED') return false;
    const dateStr = new Date(o.createdAt).toISOString().split('T')[0];
    return dateStr === selectedDate;
  });

  let totalRev = 0;
  let totalCustomers = 0;
  
  const hourMap: Record<number, { orders: number, revenue: number, customers: number }> = {};
  for(let i=0; i<24; i++) {
    hourMap[i] = { orders: 0, revenue: 0, customers: 0 };
  }

  const productStats: Record<string, { orders: number, revenue: number }> = {};

  dailyOrders.forEach(o => {
    const rev = o.totalAmount || 0;
    const h = new Date(o.createdAt).getHours();
    
    totalRev += rev;
    totalCustomers += 1; // Assuming 1 order = 1 customer roughly
    
    hourMap[h].orders += 1;
    hourMap[h].revenue += rev;
    hourMap[h].customers += 1;
    
    const items = o.orderItems || o.items || (o.details && o.details.items) || [];
    items.forEach((item: any) => {
      const name = item.foodName || item.name || 'Unknown Item';
      const qty = item.quantity || 1;
      const price = item.foodItemPrice || item.price || 0;
      const total = item.total || (qty * price);
      
      if (!productStats[name]) productStats[name] = { orders: 0, revenue: 0 };
      productStats[name].orders += qty;
      productStats[name].revenue += total;
    });
  });

  const avgOrderVal = dailyOrders.length > 0 ? (totalRev / dailyOrders.length) : 0;

  // Dynamic Daily Sales Metrics based on selected date
  const metrics: DailySalesMetric[] = [
    {
      title: isToday ? 'Today\'s Revenue' : 'Total Revenue',
      value: `₹${Math.round(totalRev).toLocaleString()}`,
      trend: 0,
      trendLabel: isToday ? 'vs yesterday' : 'vs today',
      icon: <DollarSign size={20} />,
      color: 'blue'
    },
    {
      title: 'Total Orders',
      value: dailyOrders.length.toString(),
      trend: 0,
      trendLabel: isToday ? 'vs yesterday' : 'vs today',
      icon: <ShoppingCart size={20} />,
      color: 'green'
    },
    {
      title: 'Total Customers',
      value: totalCustomers.toString(),
      trend: 0,
      trendLabel: isToday ? 'vs yesterday' : 'vs today',
      icon: <Users size={20} />,
      color: 'orange'
    },
    {
      title: 'Avg Order Value',
      value: `₹${Math.round(avgOrderVal)}`,
      trend: 0,
      trendLabel: isToday ? 'vs yesterday' : 'vs today',
      icon: <TrendingUp size={20} />,
      color: 'red'
    }
  ]

  // Hourly Sales Data
  const salesByHour: SalesItem[] = [];
  for(let i=0; i<24; i++) {
    if (hourMap[i].orders > 0) {
      const hStr = i > 12 ? (i - 12) : (i === 0 ? 12 : i);
      const hEndStr = (i + 1) > 12 ? ((i + 1) - 12) : ((i + 1) === 0 ? 12 : (i + 1));
      const ampm = i >= 12 ? 'PM' : 'AM';
      const ampmEnd = (i + 1) >= 12 && (i + 1) < 24 ? 'PM' : 'AM';
      
      const avg = hourMap[i].orders > 0 ? hourMap[i].revenue / hourMap[i].orders : 0;
      
      salesByHour.push({
        time: `${hStr}`,
        timeEnd: `${hEndStr} ${ampmEnd}`,
        orders: hourMap[i].orders,
        revenue: `₹${Math.round(hourMap[i].revenue).toLocaleString()}`,
        customers: hourMap[i].customers,
        avgOrderValue: `₹${Math.round(avg)}`,
        trend: 0
      });
    }
  }

  // Top Products
  const topProducts = Object.keys(productStats)
    .map(name => {
      const stat = productStats[name];
      const perc = totalRev > 0 ? (stat.revenue / totalRev) * 100 : 0;
      return {
        name,
        orders: stat.orders,
        revenue: `₹${Math.round(stat.revenue).toLocaleString()}`,
        percentage: Math.round(perc)
      };
    })
    .sort((a, b) => Number(b.revenue.replace(/[^0-9.-]+/g,"")) - Number(a.revenue.replace(/[^0-9.-]+/g,"")))
    .slice(0, 5);

  let peakHour = 0;
  let quietestHour = 0;
  let maxOrders = -1;
  let minOrders = 999999;
  
  for(let i=0; i<24; i++) {
    if (hourMap[i].orders > maxOrders) {
      maxOrders = hourMap[i].orders;
      peakHour = i;
    }
    if (hourMap[i].orders < minOrders && hourMap[i].orders > 0) {
      minOrders = hourMap[i].orders;
      quietestHour = i;
    }
  }

  const formatHour = (h: number) => {
    if (maxOrders === -1 && minOrders === 999999) return 'N/A';
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h > 12 ? h - 12 : (h === 0 ? 12 : h);
    return `${h12}:00 ${ampm}`;
  }

  // Payment Methods
  const uniqueMethods = new Set(dailyOrders.map(o => o.paymentMethod || 'CASH')).size;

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
                <span className="ds-stat-value">{formatHour(peakHour)}</span>
              </div>
              <div className="ds-stat-row">
                <span className="ds-stat-label">Quietest Hour</span>
                <span className="ds-stat-value">{formatHour(quietestHour)}</span>
              </div>
              <div className="ds-stat-row">
                <span className="ds-stat-label">Avg Order Time</span>
                <span className="ds-stat-value">8 mins</span>
              </div>
              <div className="ds-stat-row">
                <span className="ds-stat-label">Payment Methods</span>
                <span className="ds-stat-value">{uniqueMethods} types</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DailySales
