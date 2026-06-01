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

interface ItemsCategoriesProps {
  orders: any[]
  foodItems: any[]
  categories: any[]
  foodToCatMap: Map<number, string>
}

const ItemsCategories: React.FC<ItemsCategoriesProps> = ({ orders, foodItems, categories: rawCats, foodToCatMap }) => {
  const { isDark } = useTheme()
  const [viewMode, setViewMode] = useState<'category' | 'items'>('category')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Process Live Data
  let validOrders = Array.isArray(orders) ? orders : [];
  let validFoodItems = Array.isArray(foodItems) ? foodItems : [];
  
  // Category mapping
  const categoryStats: Record<string, { items: number, revenue: number, orders: number }> = {};
  rawCats.forEach(c => {
    categoryStats[c.name] = { items: 0, revenue: 0, orders: 0 };
  });

  const itemStats: Record<string, { category: string, price: number, sold: number, revenue: number, name: string }> = {};

  validFoodItems.forEach(f => {
    const fId = f.foodItemId || f.id;
    const catName = (fId !== undefined ? foodToCatMap.get(fId) : undefined) || 'Uncategorized';
    if (!categoryStats[catName]) categoryStats[catName] = { items: 0, revenue: 0, orders: 0 };
    categoryStats[catName].items += 1;
    
    // Initialize item stats for all items by ID
    const fIdStr = String(fId);
    itemStats[fIdStr] = { 
      category: catName, 
      price: f.price || 0, 
      sold: 0, 
      revenue: 0,
      name: f.name || 'Unknown Item'
    };
  });
  
  validOrders.forEach(o => {
    if (o.status === 'CANCELLED' || o.orderStatus === 'CANCELLED' || o.orderStatus === 'CANCEL' || o.status === 'CANCEL') return;
    const items = o.orderItems || o.items || (o.details && o.details.items) || [];
    let orderCatSet = new Set<string>();
    
    items.forEach((item: any) => {
      const fId = item.foodItemId || item.id;
      const catName = (fId !== undefined ? foodToCatMap.get(fId) : undefined) || 'Uncategorized';
      const qty = item.quantity || 1;
      const price = item.foodItemPrice || item.price || 0;
      const total = item.total || (qty * price);
      
      orderCatSet.add(catName);
      
      if (!categoryStats[catName]) categoryStats[catName] = { items: 0, revenue: 0, orders: 0 };
      categoryStats[catName].revenue += total;
      
      const fIdStr = String(fId);
      if (itemStats[fIdStr]) {
        itemStats[fIdStr].sold += qty;
        itemStats[fIdStr].revenue += total;
      } else {
        const fallbackName = item.foodName || item.name || `Item #${fIdStr}`;
        if (!itemStats[fallbackName]) {
          itemStats[fallbackName] = { category: catName, price: price, sold: 0, revenue: 0, name: fallbackName };
        }
        itemStats[fallbackName].sold += qty;
        itemStats[fallbackName].revenue += total;
      }
    });
    
    orderCatSet.forEach(catName => {
      if (categoryStats[catName]) categoryStats[catName].orders += 1;
    });
  });

  const categories: CategoryItem[] = Object.keys(categoryStats)
    .map(name => {
      const stat = categoryStats[name];
      const avg = stat.orders > 0 ? (stat.revenue / stat.orders) : 0;
      return {
        name,
        items: stat.items,
        revenue: `₹${stat.revenue.toLocaleString()}`,
        avgPrice: `₹${Math.round(avg)}`,
        orders: stat.orders,
        growth: stat.revenue > 0 ? 5.2 : 0
      };
    })
    .sort((a, b) => Number(b.revenue.replace(/[^0-9.-]+/g,"")) - Number(a.revenue.replace(/[^0-9.-]+/g,"")));

  const topItems: ItemData[] = Object.values(itemStats)
    .map(stat => {
      let status: 'popular' | 'trending' | 'low' | 'stable' = 'stable';
      if (stat.sold > 20) status = 'popular';
      else if (stat.sold > 10) status = 'trending';
      else if (stat.sold === 0) status = 'low';
      else if (stat.sold < 5) status = 'low';
      
      return {
        name: stat.name,
        category: stat.category,
        price: `₹${stat.price}`,
        sold: stat.sold,
        revenue: `₹${stat.revenue.toLocaleString()}`,
        rating: 4.5, // Mocked rating for now
        status
      };
    })
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 10); // Top 10

  const totalCatRevenue = Object.values(categoryStats).reduce((acc, curr) => acc + curr.revenue, 0);
  const avgCatRevenue = categories.length > 0 ? (totalCatRevenue / categories.length) : 0;
  
  let bestItemName = topItems.length > 0 ? topItems[0].name : 'N/A';
  let bestItemRev = topItems.length > 0 ? topItems[0].revenue : '₹0';

  // Category Metrics
  const categoryMetrics: CategoryMetric[] = [
    {
      title: 'Total Categories',
      value: categories.length.toString(),
      trend: 0,
      trendLabel: 'vs last month',
      icon: <Grid size={20} />,
      color: 'blue'
    },
    {
      title: 'Active Items',
      value: validFoodItems.length.toString(),
      trend: 0,
      trendLabel: 'vs last month',
      icon: <Package size={20} />,
      color: 'green'
    },
    {
      title: 'Avg Category Revenue',
      value: `₹${Math.round(avgCatRevenue).toLocaleString()}`,
      trend: 0,
      trendLabel: 'vs last month',
      icon: <BarChart3 size={20} />,
      color: 'orange'
    },
    {
      title: 'Best Performing Item',
      value: bestItemName,
      trend: 0,
      trendLabel: bestItemRev,
      icon: <TrendingUp size={20} />,
      color: 'red'
    }
  ]

  // Items Metrics
  const itemMetrics: CategoryMetric[] = [
    {
      title: 'Total Items',
      value: validFoodItems.length.toString(),
      trend: 0,
      trendLabel: 'vs last month',
      icon: <Package size={20} />,
      color: 'blue'
    },
    {
      title: 'Total Categories',
      value: categories.length.toString(),
      trend: 0,
      trendLabel: 'vs last month',
      icon: <Grid size={20} />,
      color: 'green'
    },
    {
      title: 'Avg Item Price',
      value: validFoodItems.length > 0 ? `₹${Math.round(validFoodItems.reduce((acc, curr) => acc + (curr.price || 0), 0) / validFoodItems.length)}` : '₹0',
      trend: 0,
      trendLabel: 'vs last month',
      icon: <DollarSign size={20} />,
      color: 'orange'
    },
    {
      title: 'Best Seller',
      value: bestItemName,
      trend: 0,
      trendLabel: bestItemRev,
      icon: <TrendingUp size={20} />,
      color: 'red'
    }
  ]

  const metrics = viewMode === 'category' ? categoryMetrics : itemMetrics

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
                <table className="ic-table categories-table">
                  <thead>
                    <tr>
                      <th>Category Name</th>
                      <th>Items</th>
                      <th>Revenue</th>
                      <th>Avg Order Value</th>
                      <th>Orders</th>
                      <th>Trend</th>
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
                        <td style={{textAlign:'center'}}><strong>{cat.items}</strong></td>
                        <td><span className="ic-revenue">{cat.revenue}</span></td>
                        <td>{cat.avgPrice}</td>
                        <td style={{textAlign:'center'}}>{cat.orders}</td>
                        <td>
                          <span className={`ic-growth-badge ${cat.orders > 0 ? 'positive' : 'neutral'}`}>
                            {cat.orders > 0 ? '↗' : '—'} {cat.orders > 0 ? `${cat.growth}%` : 'No sales'}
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
                <table className="ic-table items-table">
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
                        <td style={{textAlign:'center'}}><strong>{item.sold}</strong></td>
                        <td><span className="ic-item-revenue">{item.revenue}</span></td>
                        <td style={{textAlign:'center'}}>
                          <span className="ic-rating">★ {item.rating}</span>
                        </td>
                        <td style={{textAlign:'center'}}>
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
