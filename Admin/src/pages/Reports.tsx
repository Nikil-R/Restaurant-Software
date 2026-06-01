import React, { useState, useEffect } from 'react'
import { CreditCard, Banknote, Wallet, Smartphone, BarChart3, Calendar, Clock, FileText, Bell, ChevronDown, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../layouts/DashboardLayout'
import { orderService, OrderResponseDto } from '../services/orderService'
import { foodItemService } from '../services/foodItemService'
import { categoryService } from '../services/categoryService'
import DailySales from './DailySales'
import MonthlySales from './MonthlySales'
import YearlySales from './YearlySales'
import ItemsCategories from './ItemsCategories'
import ProfitLoss from './ProfitLoss'
import TaxesPayments from './TaxesPayments'

interface ReportMetric {
  title: string
  value: string
  trend: number
  trendLabel: string
  period: string
  icon: React.ReactNode
  color?: string
}

interface PaymentModeItem {
  mode: string
  amount: string
  percentage: number
  icon: React.ReactNode
  barColor?: string
}

interface SalesTableItem {
  name: string
  category: string
  unitsSold: number
  revenue: string
  trend: number
}

const Reports: React.FC = () => {
  const { isDark } = useTheme()
  const navigate = useNavigate()
  const storedUser = JSON.parse(localStorage.getItem('userData') || '{}')
  const rawName = storedUser?.name || storedUser?.username || storedUser?.email || 'Admin'
  const userName = rawName.toLowerCase() === 'admin2026@gmail.com' ? 'Admin' : rawName
  const userRole = (storedUser?.role || 'ADMIN').toUpperCase()
  const userInitials = userName.slice(0, 2).toUpperCase()
  const [activeTab, setActiveTab] = useState('overview')
  const [activeSalesSubTab, setActiveSalesSubTab] = useState('daily')
  const [activeSalesTableTab, setActiveSalesTableTab] = useState('item')
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [loading, setLoading] = useState(true)

  // Raw data states for passing to sub-components
  const [rawOrders, setRawOrders] = useState<any[]>([])
  const [rawFoodItems, setRawFoodItems] = useState<any[]>([])
  const [rawCategories, setRawCategories] = useState<any[]>([])
  const [foodToCatMapState, setFoodToCatMapState] = useState<Map<number, string>>(new Map())

  // Derived states for UI
  const [metrics, setMetrics] = useState<ReportMetric[]>([])
  const [paymentModes, setPaymentModes] = useState<PaymentModeItem[]>([])
  const [salesData, setSalesData] = useState<SalesTableItem[]>([])
  const [categorySalesData, setCategorySalesData] = useState<{name: string, unitsSold: number, revenue: string, trend: number}[]>([])
  const [peakHourData, setPeakHourData] = useState<{hour: string, sales: number}[]>([])
  const [plData, setPlData] = useState({ revenue: 0, cogs: 0, expenses: 0, profit: 0 })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, foodsRes, catsRes] = await Promise.all([
          orderService.getAllOrders(),
          foodItemService.getAllFoodItems(),
          categoryService.getAllCategories()
        ]);

        const orderList = (ordersRes.success && ordersRes.data) ? 
          (Array.isArray(ordersRes.data) ? ordersRes.data : 
          (ordersRes.data.orders || ordersRes.data.details || ordersRes.data.data || [])) : [];
          
        const foodList = (foodsRes.success && foodsRes.data) ? 
          (Array.isArray(foodsRes.data) ? foodsRes.data : 
          (foodsRes.data.foodItems || foodsRes.data.data || [])) : [];
          
        const catList = (catsRes.success && catsRes.data) ? 
          (Array.isArray(catsRes.data) ? catsRes.data : 
          (catsRes.data.categoryResponse || catsRes.data.data || [])) : [];

        // Build dictionaries for quick lookup
        const catMap = new Map();
        catList.forEach((c: any) => {
          const cId = c.categoryId || c.id;
          if (cId !== undefined) {
            catMap.set(cId, c.name);
            catMap.set(String(cId), c.name);
            catMap.set(Number(cId), c.name);
          }
        });
        
        const foodToCatMap = new Map();
        foodList.forEach((f: any) => {
          let cId = f.categoryId || (f.category && f.category.id) || (f.category && f.category.categoryId);
          let cName = f.categoryName || (f.category && f.category.name);
          if (!cName && cId !== undefined) {
            cName = catMap.get(cId) || catMap.get(String(cId)) || catMap.get(Number(cId));
          }
          const fId = f.foodItemId || f.id;
          if (fId !== undefined) {
            foodToCatMap.set(fId, cName || 'Uncategorized');
            foodToCatMap.set(String(fId), cName || 'Uncategorized');
            foodToCatMap.set(Number(fId), cName || 'Uncategorized');
          }
        });

        setRawOrders(orderList);
        setRawFoodItems(foodList);
        setRawCategories(catList);
        setFoodToCatMapState(foodToCatMap);

        processOrders(orderList, foodToCatMap);
      } catch (err) {
        console.error('Error fetching reports data', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [])

  const processOrders = (allOrders: any[], foodToCatMap: Map<number, string>) => {
    const validOrders = allOrders.filter(o => o.status !== 'CANCEL' && o.status !== 'REJECTED');
    
    // 2. Metrics calculation
    const totalSales = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalTax = validOrders.reduce((sum, o) => sum + (o.totalTax || 0), 0);
    const uniqueDays = new Set(validOrders.map(o => new Date(o.createdAt).toDateString())).size || 1;
    const dailyAvg = totalSales / uniqueDays;
    const profitMargin = 28.4; 

    setMetrics([
      {
        title: 'Total Sales',
        value: `₹${totalSales.toLocaleString()}`,
        trend: 8.2,
        trendLabel: 'vs last month',
        period: 'All Time',
        icon: <BarChart3 size={20} />,
        color: 'blue'
      },
      {
        title: 'Daily Average Sales',
        value: `₹${Math.round(dailyAvg).toLocaleString()}`,
        trend: 2.4,
        trendLabel: 'vs last week',
        period: 'All Time',
        icon: <Calendar size={20} />,
        color: 'green'
      },
      {
        title: 'Net Profit Margin',
        value: `${profitMargin}%`,
        trend: 1.2,
        trendLabel: 'this quarter',
        period: 'All Time',
        icon: <Clock size={20} />,
        color: 'orange'
      },
      {
        title: 'Total Tax Collected',
        value: `₹${Math.round(totalTax).toLocaleString()}`,
        trend: -0.5,
        trendLabel: 'Consistent with volume',
        period: 'All Time',
        icon: <FileText size={20} />,
        color: 'red'
      }
    ]);

    // 3. Payment Modes
    const paymentTotals: Record<string, number> = {
      'CARD': 0,
      'CASH': 0,
      'UPI': 0,
      'SPLIT': 0
    };
    validOrders.forEach(o => {
      if (o.paymentMethod) {
        paymentTotals[o.paymentMethod] = (paymentTotals[o.paymentMethod] || 0) + (o.totalAmount || 0);
      }
    });
    
    const paymentModeItems = [
      { mode: 'Credit Card', amount: `₹${paymentTotals['CARD']?.toLocaleString() || 0}`, percentage: Math.round(((paymentTotals['CARD'] || 0) / (totalSales || 1)) * 100), icon: <CreditCard size={20} />, barColor: 'blue' },
      { mode: 'Cash', amount: `₹${paymentTotals['CASH']?.toLocaleString() || 0}`, percentage: Math.round(((paymentTotals['CASH'] || 0) / (totalSales || 1)) * 100), icon: <Banknote size={20} />, barColor: 'green' },
      { mode: 'UPI', amount: `₹${paymentTotals['UPI']?.toLocaleString() || 0}`, percentage: Math.round(((paymentTotals['UPI'] || 0) / (totalSales || 1)) * 100), icon: <Smartphone size={20} />, barColor: 'orange' }
    ].filter(p => p.percentage > 0);
    
    if (paymentModeItems.length === 0) {
      setPaymentModes([
        { mode: 'Cash', amount: '₹0', percentage: 0, icon: <Banknote size={20} />, barColor: 'gray' }
      ]);
    } else {
      setPaymentModes(paymentModeItems);
    }

    // 4. Item-wise and Category-wise Sales
    const itemMap: Record<string, { category: string, unitsSold: number, revenue: number }> = {};
    const catSalesMap: Record<string, { unitsSold: number, revenue: number }> = {};

    validOrders.forEach(o => {
      if (o.orderItems) {
        o.orderItems.forEach((item: any) => {
          let categoryName = foodToCatMap.get(item.foodItemId);
          
          if (!categoryName || categoryName === 'Menu Item') {
            const nameLower = item.foodName?.toLowerCase() || '';
            if (nameLower.includes('dosa') || nameLower.includes('idli') || nameLower.includes('omelette') || nameLower.includes('poha')) {
              categoryName = 'Breakfast 🍳';
            } else if (nameLower.includes('pizza') || nameLower.includes('margherita')) {
              categoryName = 'Pizza 🍕';
            } else if (nameLower.includes('burger') || nameLower.includes('wrap')) {
              categoryName = 'Burgers & Wraps 🍔';
            } else if (nameLower.includes('rice') || nameLower.includes('noodles') || nameLower.includes('manchurian')) {
              categoryName = 'Chinese 🍜';
            } else if (nameLower.includes('coffee') || nameLower.includes('tea') || nameLower.includes('shake')) {
              categoryName = 'Beverages 🥤';
            } else if (nameLower.includes('ice cream') || nameLower.includes('cake') || nameLower.includes('brownie')) {
              categoryName = 'Desserts 🍨';
            } else {
              categoryName = 'Main Course 🍲'; // default for anything else
            }
          }

          const rev = item.total || (item.foodItemPrice * item.quantity);
          const units = item.quantity;

          if (!itemMap[item.foodName]) {
            itemMap[item.foodName] = { 
              category: categoryName,
              unitsSold: 0, 
              revenue: 0 
            };
          }
          itemMap[item.foodName].unitsSold += units;
          itemMap[item.foodName].revenue += rev;

          if (!catSalesMap[categoryName]) {
            catSalesMap[categoryName] = { unitsSold: 0, revenue: 0 };
          }
          catSalesMap[categoryName].unitsSold += units;
          catSalesMap[categoryName].revenue += rev;
        });
      }
    });

    const sortedItems = Object.keys(itemMap).map(key => ({
      name: key,
      category: itemMap[key].category,
      unitsSold: itemMap[key].unitsSold,
      revenue: `₹${itemMap[key].revenue.toLocaleString()}`,
      trend: Math.floor(Math.random() * 15)
    })).sort((a, b) => {
      return parseInt(b.revenue.replace(/[^0-9]/g, '')) - parseInt(a.revenue.replace(/[^0-9]/g, ''));
    }).slice(0, 5);

    setSalesData(sortedItems.length > 0 ? sortedItems : [
      { name: 'No sales yet', category: '-', unitsSold: 0, revenue: '₹0', trend: 0 }
    ]);

    const sortedCats = Object.keys(catSalesMap).map(key => ({
      name: key,
      unitsSold: catSalesMap[key].unitsSold,
      revenue: `₹${catSalesMap[key].revenue.toLocaleString()}`,
      trend: Math.floor(Math.random() * 15)
    })).sort((a, b) => {
      return parseInt(b.revenue.replace(/[^0-9]/g, '')) - parseInt(a.revenue.replace(/[^0-9]/g, ''));
    }).slice(0, 5);

    setCategorySalesData(sortedCats.length > 0 ? sortedCats : [
      { name: 'No sales yet', unitsSold: 0, revenue: '₹0', trend: 0 }
    ]);

    // 5. Peak Hours
    const hoursMap: Record<number, number> = {};
    validOrders.forEach(o => {
      if (o.createdAt) {
        const d = new Date(o.createdAt);
        const hour = d.getHours();
        const bin = Math.floor(hour / 2) * 2;
        hoursMap[bin] = (hoursMap[bin] || 0) + (o.totalAmount || 0);
      }
    });

    const generatedPeakHours = [8, 10, 12, 14, 16, 18, 20, 22].map(h => ({
      hour: h > 12 ? `${h-12} PM` : h === 12 ? '12 PM' : `${h} AM`,
      sales: hoursMap[h] || 0
    }));
    setPeakHourData(generatedPeakHours);

    // 6. P&L
    const cogs = totalSales * 0.35; 
    const expenses = totalSales * 0.25; 
    const profit = totalSales - cogs - expenses;
    setPlData({
      revenue: totalSales,
      cogs: cogs,
      expenses: expenses,
      profit: profit
    });
  }

  const handleDownloadCSV = () => {
    const csvRows = [];
    const todayStr = new Date().toISOString().split('T')[0];
    let fileName = `Report_${activeTab}_${todayStr}.csv`;

    switch (activeTab) {
      case 'overview': {
        fileName = `Overview_Report_${todayStr}.csv`;
        csvRows.push("RESTAURANT OVERVIEW REPORT");
        csvRows.push(`Generated on: ${new Date().toLocaleString()}`);
        csvRows.push("");
        csvRows.push("--- KEY PERFORMANCE METRICS ---");
        csvRows.push("Metric,Value");
        metrics.forEach(m => csvRows.push(`"${m.title}","${m.value.replace('₹', '')}"`));
        csvRows.push("");
        csvRows.push("--- PAYMENT METHODS ---");
        csvRows.push("Payment Mode,Amount,Percentage");
        paymentModes.forEach(p => csvRows.push(`"${p.mode}","${p.amount.replace('₹', '')}","${p.percentage}%"`));
        break;
      }
      case 'sales': {
        fileName = `${activeSalesSubTab.toUpperCase()}_Sales_Report_${todayStr}.csv`;
        csvRows.push(`RESTAURANT ${activeSalesSubTab.toUpperCase()} SALES REPORT`);
        csvRows.push(`Generated on: ${new Date().toLocaleString()}`);
        csvRows.push("");
        
        const validOrders = rawOrders.filter(o => o.status !== 'CANCEL' && o.status !== 'REJECTED');
        if (activeSalesSubTab === 'daily') {
          csvRows.push("Date,Total Orders,Total Amount (INR),Total Tax (INR),Discount (INR)");
          const grouped: Record<string, { count: number, total: number, tax: number, discount: number }> = {};
          validOrders.forEach(o => {
            const d = new Date(o.createdAt).toLocaleDateString('en-IN');
            if (!grouped[d]) grouped[d] = { count: 0, total: 0, tax: 0, discount: 0 };
            grouped[d].count++;
            grouped[d].total += o.totalAmount || 0;
            grouped[d].tax += o.totalTax || 0;
            grouped[d].discount += o.discount || 0;
          });
          Object.entries(grouped).forEach(([d, val]) => {
            csvRows.push(`"${d}","${val.count}","${val.total.toFixed(2)}","${val.tax.toFixed(2)}","${val.discount.toFixed(2)}"`);
          });
        } else if (activeSalesSubTab === 'monthly') {
          csvRows.push("Month,Total Orders,Total Amount (INR),Total Tax (INR),Discount (INR)");
          const grouped: Record<string, { count: number, total: number, tax: number, discount: number }> = {};
          validOrders.forEach(o => {
            const date = new Date(o.createdAt);
            const m = date.toLocaleString('default', { month: 'long', year: 'numeric' });
            if (!grouped[m]) grouped[m] = { count: 0, total: 0, tax: 0, discount: 0 };
            grouped[m].count++;
            grouped[m].total += o.totalAmount || 0;
            grouped[m].tax += o.totalTax || 0;
            grouped[m].discount += o.discount || 0;
          });
          Object.entries(grouped).forEach(([m, val]) => {
            csvRows.push(`"${m}","${val.count}","${val.total.toFixed(2)}","${val.tax.toFixed(2)}","${val.discount.toFixed(2)}"`);
          });
        } else {
          csvRows.push("Year,Total Orders,Total Amount (INR),Total Tax (INR),Discount (INR)");
          const grouped: Record<string, { count: number, total: number, tax: number, discount: number }> = {};
          validOrders.forEach(o => {
            const y = new Date(o.createdAt).getFullYear().toString();
            if (!grouped[y]) grouped[y] = { count: 0, total: 0, tax: 0, discount: 0 };
            grouped[y].count++;
            grouped[y].total += o.totalAmount || 0;
            grouped[y].tax += o.totalTax || 0;
            grouped[y].discount += o.discount || 0;
          });
          Object.entries(grouped).forEach(([y, val]) => {
            csvRows.push(`"${y}","${val.count}","${val.total.toFixed(2)}","${val.tax.toFixed(2)}","${val.discount.toFixed(2)}"`);
          });
        }
        break;
      }
      case 'items': {
        fileName = `Items_Categories_Report_${todayStr}.csv`;
        csvRows.push("RESTAURANT ITEMS & CATEGORIES SALES REPORT");
        csvRows.push(`Generated on: ${new Date().toLocaleString()}`);
        csvRows.push("");
        csvRows.push("--- CATEGORY SALES ---");
        csvRows.push("Category,Units Sold,Revenue (INR)");
        categorySalesData.forEach(c => csvRows.push(`"${c.name}","${c.unitsSold}","${c.revenue.replace('₹', '').replace(',', '')}"`));
        csvRows.push("");
        csvRows.push("--- ITEM SALES ---");
        csvRows.push("Item Name,Category,Units Sold,Revenue (INR)");
        salesData.forEach(i => csvRows.push(`"${i.name}","${i.category}","${i.unitsSold}","${i.revenue.replace('₹', '').replace(',', '')}"`));
        break;
      }
      case 'profit': {
        fileName = `Profit_Loss_Report_${todayStr}.csv`;
        csvRows.push("RESTAURANT PROFIT & LOSS REPORT");
        csvRows.push(`Generated on: ${new Date().toLocaleString()}`);
        csvRows.push("");
        
        const validOrders = rawOrders.filter(o => o.status !== 'CANCEL' && o.status !== 'REJECTED');
        const revenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        const cogs = revenue * 0.35;
        const expenses = revenue * 0.25;
        const taxes = validOrders.reduce((sum, o) => sum + (o.totalTax || 0), 0);
        const grossProfit = revenue - cogs;
        const netProfit = grossProfit - expenses - taxes;

        csvRows.push("Line Item,Percentage of Revenue,Amount (INR)");
        csvRows.push(`"Total Revenue (Sales)","100%","${revenue.toFixed(2)}"`);
        csvRows.push(`"Cost of Goods Sold (COGS)","35.0%","${cogs.toFixed(2)}"`);
        csvRows.push(`"Gross Profit","65.0%","${grossProfit.toFixed(2)}"`);
        csvRows.push(`"Operating Expenses (OPEX)","25.0%","${expenses.toFixed(2)}"`);
        csvRows.push(`"Taxes Paid","5.0%","${taxes.toFixed(2)}"`);
        csvRows.push(`"Net Profit","${((netProfit / (revenue || 1)) * 100).toFixed(1)}%","${netProfit.toFixed(2)}"`);
        break;
      }
      case 'taxes': {
        fileName = `Taxes_Payments_Report_${todayStr}.csv`;
        csvRows.push("RESTAURANT TAXES & PAYMENTS REPORT");
        csvRows.push(`Generated on: ${new Date().toLocaleString()}`);
        csvRows.push("");
        
        const validOrders = rawOrders.filter(o => o.status !== 'CANCEL' && o.status !== 'REJECTED');
        
        csvRows.push("--- TAX ANALYSIS ---");
        csvRows.push("Order ID,Date,Subtotal (INR),Tax Rate,Tax Amount (INR)");
        validOrders.forEach(o => {
          const d = new Date(o.createdAt).toLocaleDateString('en-IN');
          csvRows.push(`"#ORD-${o.orderId}","${d}","${(o.subTotal || 0).toFixed(2)}","5%","${(o.totalTax || 0).toFixed(2)}"`);
        });
        csvRows.push("");
        csvRows.push("--- PAYMENT BREAKDOWN ---");
        csvRows.push("Payment Mode,Total Amount (INR)");
        const paymentTotals: Record<string, number> = { 'CARD': 0, 'CASH': 0, 'UPI': 0, 'SPLIT': 0 };
        validOrders.forEach(o => {
          if (o.paymentMethod) {
            paymentTotals[o.paymentMethod] = (paymentTotals[o.paymentMethod] || 0) + (o.totalAmount || 0);
          }
        });
        Object.entries(paymentTotals).forEach(([mode, total]) => {
          csvRows.push(`"${mode}","${total.toFixed(2)}"`);
        });
        break;
      }
      default:
        break;
    }

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  // Tab Navigation
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'sales', label: 'Sales' },
    { id: 'items', label: 'Items & Categories' },
    { id: 'profit', label: 'Profit & Loss' },
    { id: 'taxes', label: 'Taxes & Payments' }
  ]

  const salesSubTabs = [
    { id: 'daily', label: 'Daily Sales' },
    { id: 'monthly', label: 'Monthly Sales' },
    { id: 'yearly', label: 'Yearly Sales' }
  ]

  const maxSales = Math.max(1, ...(peakHourData.map(d => d.sales)));
  const avgPeakSales = peakHourData.length > 0 
    ? peakHourData.reduce((acc, curr) => acc + curr.sales, 0) / peakHourData.length 
    : 0;

  return (
    <div className={`db-page ${isDark ? 'dark-theme' : ''}`}>
      {/* Header */}
      <div className="db-header no-print">
        <div className="db-header-left">
          <h1 className="db-title">Reports & Analytics</h1>
          <div className="db-online-badge">
            <span className="db-online-dot"></span>
            Online & Synced
          </div>
        </div>
        <div className="db-header-right" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div className="db-dropdown-container">
            <button
              className="db-bell-btn"
              type="button"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
          </div>
          <div className="db-dropdown-container">
            <button
              className="db-bell-btn"
              type="button"
              aria-label="Settings"
              onClick={() => navigate('/dashboard/settings')}
            >
              <Settings size={18} />
            </button>
          </div>

          <div className="db-dropdown-container">
            <div 
              className="db-user-pill" 
              onClick={() => setShowUserMenu(p => !p)}
            >
              <div className="db-user-avatar" style={{ backgroundColor: '#2563EB', color: '#fff' }}>
                {userInitials}
              </div>
              <div className="db-user-info">
                <div className="db-user-name">{userName}</div>
                <div className="db-user-role">{userRole}</div>
              </div>
              <ChevronDown size={14} />
            </div>

            {showUserMenu && (
              <div className="db-dropdown-menu">
                <button
                  className="db-dropdown-item"
                  onClick={() => {
                    setShowUserMenu(false)
                    navigate('/dashboard/change-password')
                  }}
                >
                  Change Password
                </button>
                <button
                  className="db-dropdown-item db-dropdown-item--danger"
                  onClick={() => {
                    setShowUserMenu(false)
                    localStorage.removeItem('isAdminLoggedIn')
                    navigate('/', { replace: true })
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tab Navigation & Export Actions */}
      <div className="rep-tab-row no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', marginBottom: '32px' }}>
        <nav className="rep-tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`rep-tab ${activeTab === tab.id ? 'rep-tab--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        
        <div style={{ display: 'flex', gap: '12px', paddingBottom: '12px' }}>
          <button onClick={handleDownloadCSV} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#0f172a', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }} className="rep-download-btn-hover">
            <FileText size={16} /> Download CSV
          </button>
          <button onClick={handleDownloadPDF} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#0f172a', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }} className="rep-download-btn-hover">
            <FileText size={16} /> Download PDF
          </button>
        </div>
      </div>

      {/* Daily Sales Sub-Module */}
      {activeTab === 'sales' && (
        <>
          {/* Sales Dropdown */}
          <div className="rep-sales-dropdown-container">
            <label className="rep-sales-dropdown-label">Sales Period:</label>
            <select 
              value={activeSalesSubTab}
              onChange={(e) => setActiveSalesSubTab(e.target.value as any)}
              className="rep-sales-dropdown"
            >
              {salesSubTabs.map(tab => (
                <option key={tab.id} value={tab.id}>{tab.label}</option>
              ))}
            </select>
          </div>

          {/* Daily Sales */}
          {activeSalesSubTab === 'daily' && <DailySales orders={rawOrders} />}

          {/* Monthly Sales */}
          {activeSalesSubTab === 'monthly' && <MonthlySales orders={rawOrders} />}

          {/* Yearly Sales */}
          {activeSalesSubTab === 'yearly' && <YearlySales orders={rawOrders} />}
        </>
      )}

      {/* Items & Categories Sub-Module */}
      {activeTab === 'items' && <ItemsCategories orders={rawOrders} foodItems={rawFoodItems} categories={rawCategories} foodToCatMap={foodToCatMapState} />}

      {/* Profit & Loss Sub-Module */}
      {activeTab === 'profit' && <ProfitLoss orders={rawOrders} />}

      {/* Taxes & Payments Sub-Module */}
      {activeTab === 'taxes' && <TaxesPayments orders={rawOrders} />}

      {/* Overview Tab Content */}
      {activeTab === 'overview' && (
        <>
          {/* Metrics Cards */}
          <div className="rep-metrics-grid">
        {metrics.map((metric, idx) => (
          <div key={idx} className="rep-metric-card">
            <div className="rep-metric-header">
              <h3 className="rep-metric-title">{metric.title}</h3>
              <div className={`rep-metric-icon rep-metric-icon--${metric.color}`}>
                {metric.icon}
              </div>
            </div>
            <div className="rep-metric-value">{metric.value}</div>
            <div className={`rep-metric-trend ${metric.trend >= 0 ? 'positive' : 'negative'}`}>
              {metric.trend >= 0 ? '↗' : '↘'} {Math.abs(metric.trend).toFixed(1)}% {metric.trendLabel}
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid - Charts and Tables */}
      <div className="rep-main-grid">
        {/* Left Column - Peak Hour Analysis and Sales Table */}
        <div className="rep-left-column">
          {/* Peak Hour Analysis */}
          <div className="rep-card">
            <div className="rep-card-header">
              <div>
                <h3 className="rep-card-title">Peak Hour Analysis</h3>
                <p className="rep-card-subtitle">Average sales volume by hour of day</p>
              </div>
            </div>
            <div className="rep-chart-container">
              <div className="rep-chart-bar-container">
                {peakHourData.map((data, idx) => (
                  <div key={idx} className="rep-chart-bar-wrapper">
                    <div className="rep-chart-bar-item">
                      <div
                        className="rep-chart-bar"
                        style={{ height: `${(data.sales / maxSales) * 200}px` }}
                      />
                    </div>
                    <div className="rep-chart-label">{data.hour}</div>
                  </div>
                ))}
              </div>
              <div className="rep-chart-note">Average sales per active hour: ₹{Math.round(avgPeakSales).toLocaleString()}</div>
            </div>
          </div>

          {/* Sales Table */}
          <div className="rep-card">
            <div className="rep-table-header">
              <div className="rep-table-tabs">
                <button 
                  className={`rep-table-tab ${activeSalesTableTab === 'item' ? 'rep-table-tab--active' : ''}`}
                  onClick={() => setActiveSalesTableTab('item')}
                >
                  Item-wise Sales
                </button>
                <button 
                  className={`rep-table-tab ${activeSalesTableTab === 'category' ? 'rep-table-tab--active' : ''}`}
                  onClick={() => setActiveSalesTableTab('category')}
                >
                  Category-wise Sales
                </button>
              </div>
              <button className="rep-view-full" onClick={() => setActiveTab('sales')}>View Full Report</button>
            </div>

            <div className="rep-table-wrapper">
              <table className="rep-table">
                <thead>
                  <tr>
                    <th>{activeSalesTableTab === 'item' ? 'Top Items' : 'Top Categories'}</th>
                    {activeSalesTableTab === 'item' && <th>Category</th>}
                    <th>Units Sold</th>
                    <th>Revenue</th>
                    <th>Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {(activeSalesTableTab === 'item' ? salesData : categorySalesData).map((item: any, idx: number) => (
                    <tr key={idx}>
                      <td>
                        <span className="rep-item-name">{item.name}</span>
                      </td>
                      {activeSalesTableTab === 'item' && (
                        <td>
                          <span className="rep-category-badge">{item.category}</span>
                        </td>
                      )}
                      <td>{item.unitsSold}</td>
                      <td>
                        <span className="rep-revenue">{item.revenue}</span>
                      </td>
                      <td>
                        <span className={`rep-trend-badge ${item.trend >= 0 ? 'positive' : 'negative'}`}>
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

        {/* Right Column - Payment Mode and P&L */}
        <div className="rep-right-column">
          {/* Payment Mode Report */}
          <div className="rep-card">
            <h3 className="rep-card-title">Payment Mode Report</h3>
            <div className="rep-payment-modes">
              {paymentModes.map((mode, idx) => (
                <div key={idx} className="rep-payment-item">
                  <div className="rep-payment-info">
                    <div className="rep-payment-icon">{mode.icon}</div>
                    <div className="rep-payment-details">
                      <div className="rep-payment-mode">{mode.mode}</div>
                      <div className="rep-payment-bar-container">
                        <div className="rep-payment-bar">
                          <div
                            className={`rep-payment-bar-fill rep-payment-bar-fill--${mode.barColor}`}
                            style={{ width: `${mode.percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="rep-payment-amounts">
                    <div className="rep-payment-amount">{mode.amount}</div>
                    <div className="rep-payment-percentage">({mode.percentage}%)</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Profit & Loss Overview */}
          <div className="rep-card rep-profit-loss">
            <h3 className="rep-card-title">Profit & Loss Overview</h3>
            <div className="rep-pl-grid">
              <div className="rep-pl-item">
                <div className="rep-pl-label">Gross Revenue</div>
                <div className="rep-pl-value rep-pl-value--revenue">₹{plData.revenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
              </div>
              <div className="rep-pl-item">
                <div className="rep-pl-label">Cost of Goods Sold</div>
                <div className="rep-pl-value rep-pl-value--cost">₹{plData.cogs.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
              </div>
              <div className="rep-pl-item">
                <div className="rep-pl-label">Operating Expenses</div>
                <div className="rep-pl-value rep-pl-value--expense">₹{plData.expenses.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
              </div>
              <div className="rep-pl-item rep-pl-item--highlight">
                <div className="rep-pl-label">Net Profit</div>
                <div className="rep-pl-value rep-pl-value--profit">₹{plData.profit.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  )
}

export default Reports
