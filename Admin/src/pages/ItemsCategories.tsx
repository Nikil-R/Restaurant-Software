import React, { useState } from 'react'
import { TrendingUp, Package, Grid, BarChart3, DollarSign, ShoppingCart } from 'lucide-react'
import { useTheme } from '../layouts/DashboardLayout'

interface CategoryMetric {
  title: string
  value: string
  trend: number
  trendLabel: string
  icon: React.ReactNode
  color: string
}

interface CategoryItem {
  name: string
  items: number
  revenue: string
  avgPrice: string
  orders: number
  growth: number
}

interface ItemData {
  name: string
  category: string
  price: string
  sold: number
  revenue: string
  rating: number
  status: 'popular' | 'trending' | 'low' | 'stable'
}

const ItemsCategories: React.FC = () => {
  const { isDark } = useTheme()
  const [viewMode, setViewMode] = useState<'category' | 'items'>('category')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Category Metrics
  const categoryMetrics: CategoryMetric[] = [
    {
      title: 'Total Categories',
      value: '12',
      trend: 2,
      trendLabel: 'vs last month',
      icon: <Grid size={20} />,
      color: 'blue'
    },
    {
      title: 'Active Items',
      value: '156',
      trend: 8.5,
      trendLabel: 'vs last month',
      icon: <Package size={20} />,
      color: 'green'
    },
    {
      title: 'Avg Category Revenue',
      value: '₹28,533',
      trend: 5.3,
      trendLabel: 'vs last month',
      icon: <BarChart3 size={20} />,
      color: 'orange'
    },
    {
      title: 'Best Performing Item',
      value: '₹3,240',
      trend: 15.2,
      trendLabel: 'Month-over-month',
      icon: <TrendingUp size={20} />,
      color: 'red'
    }
  ]

  // Items Metrics
  const itemMetrics: CategoryMetric[] = [
    {
      title: 'Total Items',
      value: '156',
      trend: 8.5,
      trendLabel: 'vs last month',
      icon: <Package size={20} />,
      color: 'blue'
    },
    {
      title: 'Total Categories',
      value: '12',
      trend: 2,
      trendLabel: 'vs last month',
      icon: <Grid size={20} />,
      color: 'green'
    },
    {
      title: 'Avg Item Price',
      value: '₹287',
      trend: 3.2,
      trendLabel: 'vs last month',
      icon: <DollarSign size={20} />,
      color: 'orange'
    },
    {
      title: 'Best Seller',
      value: '₹3,240',
      trend: 15.2,
      trendLabel: 'Month-over-month',
      icon: <TrendingUp size={20} />,
      color: 'red'
    }
  ]

  const metrics = viewMode === 'category' ? categoryMetrics : itemMetrics

  // Category Data
  const categories: CategoryItem[] = [
    { name: 'Pizza & Pasta', items: 24, revenue: '₹134,000', avgPrice: '₹425', orders: 315, growth: 12.5 },
    { name: 'Biryani & Rice', items: 18, revenue: '₹115,900', avgPrice: '₹380', orders: 305, growth: 8.3 },
    { name: 'Breads & Sides', items: 15, revenue: '₹75,000', avgPrice: '₹180', orders: 418, growth: 3.2 },
    { name: 'Beverages', items: 22, revenue: '₹60,900', avgPrice: '₹85', orders: 716, growth: 2.1 },
    { name: 'Desserts', items: 14, revenue: '₹52,500', avgPrice: '₹210', orders: 250, growth: 6.8 },
    { name: 'Indian Curries', items: 16, revenue: '₹68,750', avgPrice: '₹350', orders: 197, growth: 11.4 }
  ]

  // Top Items Data
  const topItems: ItemData[] = [
    { name: 'Margherita Pizza', category: 'Pizza & Pasta', price: '₹399', sold: 156, revenue: '₹62,244', rating: 4.8, status: 'popular' },
    { name: 'Biryani Rice', category: 'Biryani & Rice', price: '₹320', sold: 142, revenue: '₹45,440', rating: 4.7, status: 'trending' },
    { name: 'Garlic Naan', category: 'Breads & Sides', price: '₹89', sold: 298, revenue: '₹26,522', rating: 4.9, status: 'popular' },
    { name: 'Coke Bottle', category: 'Beverages', price: '₹65', sold: 412, revenue: '₹26,780', rating: 4.5, status: 'stable' },
    { name: 'Butter Chicken', category: 'Indian Curries', price: '₹380', sold: 89, revenue: '₹33,820', rating: 4.6, status: 'trending' },
    { name: 'Gulab Jamun', category: 'Desserts', price: '₹150', sold: 134, revenue: '₹20,100', rating: 4.7, status: 'stable' }
  ]

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'popular': return 'ic-status--popular'
      case 'trending': return 'ic-status--trending'
      case 'low': return 'ic-status--low'
      default: return 'ic-status--stable'
    }
  }

  return (
    <div className={`items-categories-page ${isDark ? 'dark-theme' : ''}`}>
      {/* View Mode Toggle */}
      <div className="ic-view-toggle">
        <button
          className={`ic-toggle-btn ${viewMode === 'category' ? 'active' : ''}`}
          onClick={() => setViewMode('category')}
        >
          <Grid size={16} />
          Categories
        </button>
        <button
          className={`ic-toggle-btn ${viewMode === 'items' ? 'active' : ''}`}
          onClick={() => setViewMode('items')}
        >
          <Package size={16} />
          Items
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="ic-metrics-grid">
        {metrics.map((metric, idx) => (
          <div key={idx} className="ic-metric-card">
            <div className="ic-metric-header">
              <h3 className="ic-metric-title">{metric.title}</h3>
              <div className={`ic-metric-icon ic-metric-icon--${metric.color}`}>
                {metric.icon}
              </div>
            </div>
            <div className="ic-metric-value">{metric.value}</div>
            <div className={`ic-metric-trend ${metric.trend >= 0 ? 'positive' : 'negative'}`}>
              {metric.trend >= 0 ? '↗' : '↘'} {Math.abs(metric.trend).toFixed(1)}% {metric.trendLabel}
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="ic-main-grid">
        {/* Category View */}
        {viewMode === 'category' && (
          <div className="ic-full-width">
            <div className="ic-card">
              <div className="ic-card-header">
                <div>
                  <h3 className="ic-card-title">Category Performance</h3>
                  <p className="ic-card-subtitle">Revenue and orders by category</p>
                </div>
              </div>

              <div className="ic-table-wrapper">
                <table className="ic-table">
                  <thead>
                    <tr>
                      <th>Category Name</th>
                      <th>Items</th>
                      <th>Revenue</th>
                      <th>Avg Price</th>
                      <th>Orders</th>
                      <th>Growth</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat, idx) => (
                      <tr key={idx}>
                        <td>
                          <span className="ic-category-name">
                            <Grid size={14} />
                            {cat.name}
                          </span>
                        </td>
                        <td><strong>{cat.items}</strong></td>
                        <td><span className="ic-revenue">{cat.revenue}</span></td>
                        <td>{cat.avgPrice}</td>
                        <td>{cat.orders}</td>
                        <td>
                          <span className="ic-growth-badge positive">
                            ↗ {cat.growth}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Items View */}
        {viewMode === 'items' && (
          <div className="ic-full-width">
            <div className="ic-card">
              <div className="ic-card-header">
                <div>
                  <h3 className="ic-card-title">Top Items Performance</h3>
                  <p className="ic-card-subtitle">Best performing items across all categories</p>
                </div>
              </div>

              <div className="ic-table-wrapper">
                <table className="ic-table">
                  <thead>
                    <tr>
                      <th>Item Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Sold</th>
                      <th>Revenue</th>
                      <th>Rating</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topItems.map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          <span className="ic-item-name">
                            <Package size={14} />
                            {item.name}
                          </span>
                        </td>
                        <td>
                          <span className="ic-category-badge">{item.category}</span>
                        </td>
                        <td><strong>{item.price}</strong></td>
                        <td>{item.sold}</td>
                        <td><span className="ic-item-revenue">{item.revenue}</span></td>
                        <td>
                          <span className="ic-rating">
                            ★ {item.rating}
                          </span>
                        </td>
                        <td>
                          <span className={`ic-status ${getStatusBadgeClass(item.status)}`}>
                            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ItemsCategories
