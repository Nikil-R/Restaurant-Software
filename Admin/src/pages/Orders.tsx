import React, { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Plus,
  Bell,
  ChevronDown,
  Utensils,
  Truck,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Edit3,
  XCircle,
  ArrowRight,
  Info,
  ChefHat,
  PackageCheck,
  Check,
  X,
  Printer,
  ArrowUpRight,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Download,
  Calendar
} from 'lucide-react'
import { orderService, OrderResponseDto, OrderType, OrderStatus, PaymentMethod } from '../services/orderService'
import '../styles/orders.css'
import '../styles/dashboard-new.css' // Import dashboard styles for the header

// Types
interface OrderItem {
  name: string
  quantity: number
  price: number
  mrp: number
  note?: string
}
interface Order {
  id: string
  date: string
  time: string
  type: 'Dine-In' | 'Takeaway' | 'Delivery'
  detail: string
  customer: string
    amount: number
    subTotal: number
    totalTax: number
    taxPercentage: number
    discount: number
    status: 'Accepted' | 'Preparing' | 'Ready' | 'Served' | 'Cancelled'
    items: OrderItem[]
    addressLabel?: 'Home' | 'Work' | 'Other'
    deliveryHouseBlock?: string
    deliveryLandmark?: string
    deliveryStreet?: string
    deliveryLocality?: string
    deliveryCityPinCode?: string
    acceptedAt?: string
    preparingAt?: string
    readyAt?: string
    servedAt?: string
    cancelledAt?: string
    cancelledAtStage?: string
    customerPhone?: string
    deliveryCharges?: number
    acceptedBy?: string
    paymentMethod: 'Cash' | 'UPI' | 'Card' | 'Split'
    paymentSplit?: {
      method: 'Cash' | 'UPI' | 'Card'
      amount: number
    }[]
}


const SERVICE_MODES = ['Dine-in', 'Takeaway', 'Delivery']
const storedUser = JSON.parse(localStorage.getItem('userData') || '{}')
const userEmail = storedUser?.email || 'admin@gmail.com'
const userRole = storedUser?.role || 'Admin'
const userInitials = userEmail.slice(0, 2).toUpperCase()
const Orders: React.FC = () => {
  const navigate = useNavigate()
  const userMenuRef = useRef<HTMLDivElement>(null)
  const [loggedInUser, setLoggedInUser] = useState<{ name: string; role: string }>(() => {
    const saved = localStorage.getItem('user')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        return {
          name: parsed.name?.split('@')[0] || 'Staff',
          role: parsed.role || 'Admin'
        }
      } catch (e) { console.error(e) }
    }
    return { name: 'Staff', role: 'Admin' }
  })
  const [orders, setOrders] = useState<Order[]>([])
  const [todayOrders, setTodayOrders] = useState<Order[]>([])
  const [selectedOrderId, setSelectedOrderId] = useState<string>('')
  const [activeTab, setActiveTab] = useState<'Active' | 'Completed' | 'Cancelled' | 'History'>('Active')
  const [historyFromDate, setHistoryFromDate] = useState(new Date().toISOString().split('T')[0])
  const [historyToDate, setHistoryToDate] = useState(new Date().toISOString().split('T')[0])
  const [filterType, setFilterType] = useState<string>('All')
  const [historyStatus, setHistoryStatus] = useState<string>('All')
  const [historyPayment, setHistoryPayment] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileView, setIsMobileView] = useState(false)
  const [showDetailOnMobile, setShowDetailOnMobile] = useState(false)
  const [serviceMode, setServiceMode] = useState<string>('Dine-in')
  const [timeframe, setTimeframe] = useState<'Day' | 'Week' | 'Month' | 'Year'>('Day')

  // Modal States
  // Removed isNewOrderModalOpen - will navigate to BillingPOS instead
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const [showUserMenu, setShowUserMenu] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    id: '',
    customer: '',
    type: 'Dine-In' as Order['type'],
    detail: '',
    amount: '',
    addressLabel: 'Home' as 'Home' | 'Work' | 'Other',
    deliveryHouseBlock: '',
    deliveryLandmark: '',
    deliveryStreet: '',
    deliveryLocality: '',
    deliveryCityPinCode: '',
    customerPhone: '',
    deliveryCharges: '',
    paymentMethod: 'Cash' as Order['paymentMethod']
  })
  const [isLoading, setIsLoading] = useState(true)
  const dateInputRef = useRef<HTMLInputElement>(null)

  const handlePrevDay = () => {
    const d = new Date(historyFromDate)
    d.setDate(d.getDate() - 1)
    const newDate = d.toISOString().split('T')[0]
    setHistoryFromDate(newDate)
    setHistoryToDate(newDate)
  }

  const handleNextDay = () => {
    const d = new Date(historyFromDate)
    d.setDate(d.getDate() + 1)
    const newDate = d.toISOString().split('T')[0]
    setHistoryFromDate(newDate)
    setHistoryToDate(newDate)
  }

  const handleTimeframeChange = (p: 'Day' | 'Week' | 'Month' | 'Year') => {
    setTimeframe(p)
    const to = new Date()
    const from = new Date()
    
    if (p === 'Day') {
      // already same
    } else if (p === 'Week') {
      from.setDate(to.getDate() - 7)
    } else if (p === 'Month') {
      from.setDate(to.getDate() - 30)
    } else if (p === 'Year') {
      from.setDate(to.getDate() - 365)
    }
    
    setHistoryFromDate(from.toISOString().split('T')[0])
    setHistoryToDate(to.toISOString().split('T')[0])
  }

  React.useEffect(() => {
    const checkMobile = () => setIsMobileView(window.innerWidth < 1024)
    checkMobile()
    window.addEventListener('resize', checkMobile)

    // Load logged in user
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser)
        if (parsed && parsed.name) {
          setLoggedInUser({
            name: parsed.name.split('@')[0] || parsed.name, // If email, take first part
            role: parsed.role || 'Manager'
          })
        }
      } catch (e) { console.error(e) }
    }

    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Fetch orders from backend
  const fetchOrders = async (all = false) => {
    setIsLoading(true)
    try {
      const response = all ? await orderService.getAllOrders() : await orderService.getTodaysOrders()
      if (response.success && response.data) {
        const mappedOrders: Order[] = response.data.map((bo: OrderResponseDto): Order => {
          const createdAt = new Date(bo.createdAt)
          return {
            id: `#ORD-${bo.orderId}`,
            date: createdAt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }),
            time: createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }),
            type: bo.orderType === OrderType.DINE_IN ? 'Dine-In' : bo.orderType === OrderType.TAKEAWAY ? 'Takeaway' : 'Delivery',
            detail: bo.tableName || bo.areaName || '',
            customer: bo.name,
            customerPhone: bo.phoneNumber,
            amount: bo.totalAmount,
            subTotal: bo.subTotal,
            totalTax: bo.totalTax,
            taxPercentage: bo.taxPercentage,
            discount: bo.discount,
            status: mapStatus(bo.status),
            items: bo.orderItems.map(item => {
              const taxFactor = 1 + (bo.taxPercentage || 0) / 100;
              return {
                name: item.foodName,
                quantity: item.quantity,
                price: item.foodItemPrice, // Base Price
                mrp: item.foodItemPrice * taxFactor, // MRP (Inclusive)
              };
            }),
            addressLabel: bo.addressLabel ? (bo.addressLabel.charAt(0) + bo.addressLabel.slice(1).toLowerCase()) as any : undefined,
            deliveryHouseBlock: bo.houseNo,
            deliveryStreet: bo.street,
            deliveryLocality: bo.areaName,
            deliveryCityPinCode: bo.pincode?.toString(),
            paymentMethod: mapPaymentMethod(bo.paymentMethod),
            acceptedBy: (bo as any).staffName || loggedInUser.name, 
            acceptedAt: bo.status !== OrderStatus.CANCEL ? createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }) : undefined,
          }
        })
        setOrders(mappedOrders)
        if (!all) {
          setTodayOrders(mappedOrders)
        }
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const mapStatus = (status: OrderStatus): Order['status'] => {
    switch (status) {
      case OrderStatus.ACCEPTED: return 'Accepted'
      case OrderStatus.PREPARING: return 'Preparing'
      case OrderStatus.READY: return 'Ready'
      case OrderStatus.SERVED: return 'Served'
      case OrderStatus.CANCEL: return 'Cancelled'
      default: return 'Accepted'
    }
  }

  const mapPaymentMethod = (method: PaymentMethod): Order['paymentMethod'] => {
    switch (method) {
      case PaymentMethod.CASH: return 'Cash'
      case PaymentMethod.UPI: return 'UPI'
      case PaymentMethod.CARD: return 'Card'
      case PaymentMethod.SPLIT: return 'Split'
      default: return 'Cash'
    }
  }

  React.useEffect(() => {
    fetchOrders(activeTab === 'History')
  }, [activeTab])

  const safeParseDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return 0
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return 0
      return d.setHours(0, 0, 0, 0)
    } catch { return 0 }
  }

  const fromTime = useMemo(() => safeParseDate(historyFromDate), [historyFromDate])
  const toTime = useMemo(() => {
    if (!historyToDate) return 0
    try {
      const d = new Date(historyToDate)
      if (isNaN(d.getTime())) return 0
      return d.setHours(23, 59, 59, 999)
    } catch { return 0 }
  }, [historyToDate])

  const filteredOrders = useMemo(() => {
    const filtered = (orders || []).filter(order => {
      if (!order) return false
      // Filter by the selected date range
      const orderTime = safeParseDate(order.date)
      if (orderTime < fromTime || orderTime > toTime) return false

      if (activeTab === 'History') {
        // Apply other filters in History tab too
        if (filterType !== 'All' && order.type !== filterType) return false
        if (historyStatus !== 'All') {
          const s = historyStatus === 'Completed' ? 'Served' : historyStatus
          if (order.status !== s) return false
        }
        if (historyPayment !== 'All' && order.paymentMethod !== historyPayment) return false

        if (searchQuery) {
          const query = searchQuery.toLowerCase().trim()
          return (order.id || '').toLowerCase().includes(query) || (order.customer || '').toLowerCase().includes(query)
        }
        return true;
      }
      if (activeTab === 'Active' && (order.status === 'Served' || order.status === 'Cancelled')) return false
      if (activeTab === 'Completed' && order.status !== 'Served') return false
      if (activeTab === 'Cancelled' && order.status !== 'Cancelled') return false
      if (filterType !== 'All' && order.type !== filterType) return false
      if (searchQuery) {
        const query = searchQuery.toLowerCase().trim()
        const matchesId = (order.id || '').toLowerCase().includes(query)
        const matchesCustomer = (order.customer || '').toLowerCase().includes(query)
        const matchesDetail = (order.detail || '').toLowerCase().includes(query)
        const matchesPhone = (order.customerPhone || '').replace(/\s/g, '').includes(query.replace(/\s/g, ''))
        if (!matchesId && !matchesCustomer && !matchesDetail && !matchesPhone) return false
      }
      return true
    })

    // Sort: Newest first
    return filtered.sort((a, b) => {
      const timeToDate = (timeStr: string, dateStr: string) => {
        try {
          return new Date(`${dateStr} ${timeStr}`).getTime()
        } catch {
          return 0
        }
      }
      return timeToDate(b.time, b.date) - timeToDate(a.time, a.date)
    })
  }, [orders, activeTab, filterType, searchQuery, fromTime, toTime, historyStatus, historyPayment])

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredOrders.slice(start, start + itemsPerPage)
  }, [filteredOrders, currentPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [activeTab, filterType, searchQuery, historyFromDate, historyToDate, historyStatus, historyPayment])

  const historyStats = useMemo(() => {
    const list = filteredOrders || [];
    const totalOrders = list.length;
    const totalRevenue = list.reduce((sum, o) => o.status !== 'Cancelled' ? sum + (o.amount || 0) : sum, 0);
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const cancelledOrders = list.filter(o => o.status === 'Cancelled').length;
    return { totalOrders, totalRevenue, avgOrderValue, cancelledOrders };
  }, [filteredOrders]);

  const selectedOrder = orders.find(o => o.id === selectedOrderId)

  const handleUpdateStatus = (id: string, newStatus: Order['status']) => {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })
    setOrders(prev => prev.map(o => {
      if (o.id === id) {
        const updated = { ...o, status: newStatus }
        if (newStatus === 'Preparing') updated.preparingAt = now
        if (newStatus === 'Ready') updated.readyAt = now
        if (newStatus === 'Served') updated.servedAt = now
        if (newStatus === 'Cancelled') {
          updated.cancelledAt = now
          updated.cancelledAtStage = o.status
        }
        return updated
      }
      return o
    }))
  }

  const handleNewOrderClick = () => {
    navigate('/dashboard/billing-pos')
  }

  const handleEditOrder = (e: React.FormEvent) => {
    e.preventDefault()

    // 3. Input Validation
    if (formData.type === 'Delivery') {
      const cleanPhone = formData.customerPhone.replace(/\D/g, '')
      if (cleanPhone.length < 10) {
        alert("Please enter a valid 10-digit phone number.")
        return
      }
    }

    const cleanCharges = parseFloat(formData.deliveryCharges) || 0
    if (cleanCharges < 0) {
      alert("Delivery charges cannot be negative.")
      return
    }

    setOrders(prev => prev.map(o => o.id === formData.id ? {
      ...o,
      customer: formData.customer,
      type: formData.type,
      detail: formData.detail,
      addressLabel: formData.addressLabel,
      deliveryHouseBlock: formData.deliveryHouseBlock,
      deliveryLandmark: formData.deliveryLandmark,
      deliveryStreet: formData.deliveryStreet,
      deliveryLocality: formData.deliveryLocality,
      deliveryCityPinCode: formData.deliveryCityPinCode,
      customerPhone: formData.customerPhone,
      deliveryCharges: formData.deliveryCharges ? parseFloat(formData.deliveryCharges) : 0,
      paymentMethod: formData.paymentMethod
    } : o))
    setIsEditModalOpen(false)
  }

  const openEditModal = () => {
    if (!selectedOrder) return
    setFormData({
      id: selectedOrder.id,
      customer: selectedOrder.customer,
      type: selectedOrder.type,
      detail: selectedOrder.detail,
      amount: selectedOrder.amount.toString(),
      addressLabel: selectedOrder.addressLabel || 'Home',
      deliveryHouseBlock: selectedOrder.deliveryHouseBlock || '',
      deliveryLandmark: selectedOrder.deliveryLandmark || '',
      deliveryStreet: selectedOrder.deliveryStreet || '',
      deliveryLocality: selectedOrder.deliveryLocality || '',
      deliveryCityPinCode: selectedOrder.deliveryCityPinCode || '',
      customerPhone: selectedOrder.customerPhone || '',
      deliveryCharges: (selectedOrder.deliveryCharges || 0).toString(),
      paymentMethod: selectedOrder.paymentMethod
    })
    setIsEditModalOpen(true)
  }

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'accepted': return 'accepted'
      case 'preparing': return 'preparing'
      case 'ready': return 'ready'
      case 'served': return 'ready'
      case 'cancelled': return 'cancelled'
      default: return ''
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Dine-In': return <Utensils size={14} />
      case 'Delivery': return <Truck size={14} />
      case 'Takeaway': return <ShoppingBag size={14} />
      default: return null
    }
  }

  const handleExportCSV = () => {
    const headers = ['Order ID', 'Date', 'Time', 'Type', 'Customer', 'Amount', 'Status', 'Payment Method']
    const data = (filteredOrders || []).map(o => [
      o.id,
      o.date,
      o.time,
      o.type,
      o.customer,
      o.amount,
      o.status,
      o.paymentMethod
    ])
    
    const csvContent = [headers, ...data].map(e => e.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `order_history_${historyFromDate}_to_${historyToDate}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="db-page">

      {/* ── Header (Synced with BillingPOS) ── */}
      <div className="db-header">
        <div className="db-header-left">
          <h1 className="db-title">Order Management</h1>
          <div className="db-online-badge">
            <span className="db-online-dot" />
            ONLINE & SYNCED
          </div>
        </div>

        <div className="db-header-right">
          <button className="db-bell-btn" type="button" aria-label="Notifications">
            <Bell size={18} />
          </button>
          <div className="db-dropdown-container" ref={userMenuRef}>
            <button
              className="db-user-pill"
              type="button"
              onClick={() => setShowUserMenu((prev) => !prev)}
            >
<<<<<<< HEAD
   <div className="pos-user-avatar">{userInitials}</div>
<div className="pos-user-info">
  <div className="pos-user-name">{userEmail}</div>
  <div className="pos-user-role">{userRole}</div>
</div>
=======
              <div className="db-user-avatar">{loggedInUser.name.slice(0, 2).toUpperCase()}</div>
              <div className="db-user-info">
                <div className="db-user-name">{loggedInUser.name}</div>
                <div className="db-user-role">{loggedInUser.role} · Main Branch</div>
              </div>
>>>>>>> be229805b19f02c5db88fa88710a53c174ff0753
              <ChevronDown size={14} />
            </button>

            {showUserMenu && (
              <div className="pos-user-dropdown" role="menu">
                <button type="button">Profile</button>
                <button type="button">Logout</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Sub Header (Exactly like the provided image) */}
      <div className="orders-sub-header responsive-sub-header" style={{ 
        padding: '16px 24px', 
        background: '#fff', 
        borderBottom: '1px solid #f1f5f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '20px',
        flexShrink: 0
      }}>
        <div className="tab-group" style={{ 
          background: '#fff', 
          border: '1px solid #e2e8f0',
          padding: '4px',
          borderRadius: '12px',
          display: 'flex'
        }}>
          {(['Active', 'Completed', 'Cancelled', 'History'] as const).map(t => (
            <button
              key={t}
              className={`tab-btn ${activeTab === t ? 'active' : ''}`}
              onClick={() => setActiveTab(t)}
              style={{
                fontSize: '13px',
                padding: '8px 16px',
                borderRadius: '8px',
                color: activeTab === t ? '#1e293b' : '#64748b',
                background: activeTab === t ? '#eff6ff' : 'transparent',
                fontWeight: activeTab === t ? '700' : '600',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
            >
              {t === 'History' ? 'Order History' : 
                `${t === 'Active' ? 'Active Orders' : t} (${(orders || []).filter(o => {
                  if (!o) return false
                  const ot = safeParseDate(o.date)
                  if (ot < fromTime || ot > toTime) return false
                  if (t === 'Active') return o.status !== 'Served' && o.status !== 'Cancelled'
                  if (t === 'Completed') return o.status === 'Served'
                  if (t === 'Cancelled') return o.status === 'Cancelled'
                  return false
                }).length})`
              }
            </button>
          ))}
        </div>
        
        {/* Search Field */}
        <div className="search-wrapper" style={{ 
          flex: 1, 
          maxWidth: '400px', 
          position: 'relative'
        }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input 
            type="text" 
            placeholder="Search order ID, customer or table..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 16px 10px 42px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              fontSize: '13px',
              fontWeight: '500',
              outline: 'none',
              background: '#f8fafc',
              transition: 'all 0.2s'
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#2563eb';
              e.currentTarget.style.background = '#fff';
              e.currentTarget.style.boxShadow = '0 0 0 4px rgba(37, 99, 235, 0.1)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.background = '#f8fafc';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {activeTab !== 'History' && (
            <button className="new-order-btn" onClick={handleNewOrderClick} style={{ 
              padding: '0 24px',
              height: '40px',
              borderRadius: '10px',
              background: '#2563eb',
              color: '#fff',
              border: 'none',
              fontWeight: '700',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.15)',
              whiteSpace: 'nowrap'
            }}>
              <Plus size={18} strokeWidth={2.5} />
              <span className="btn-text">New Order</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <main className={`orders-content ${isMobileView ? 'mobile' : ''}`} style={{ 
        display: activeTab === 'History' ? 'block' : 'flex',
        width: '100%',
        paddingLeft: 0, 
        paddingRight: 0, 
        paddingBottom: isMobileView ? 0 : '24px', 
        flex: 1, 
        height: '100%',
        overflowY: activeTab === 'History' ? 'auto' : 'hidden',
        overflowX: 'hidden',
        background: '#f8fafc'
      }}>
        {activeTab === 'History' ? (
          /* ── Order History Dashboard View (Matched to Image) ── */
          <div className="history-view-container" style={{ 
            width: '100%',
            padding: '24px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: '32px'
          }}>
            {/* Performance Overview Section */}
            <div className="performance-overview">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1e293b', marginBottom: '4px' }}>Performance Overview</h2>
                  <p style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Monitor your sales and order metrics over time.</p>
                </div>
                <div style={{ 
                  display: 'flex', 
                  background: '#f1f5f9', 
                  padding: '4px', 
                  borderRadius: '12px',
                  gap: '4px'
                }}>
                  {(['Day', 'Week', 'Month', 'Year'] as const).map(p => (
                    <button key={p} 
                      onClick={() => handleTimeframeChange(p)}
                      style={{ 
                        padding: '8px 18px', 
                        borderRadius: '8px', 
                        fontSize: '13px', 
                        fontWeight: '700', 
                        border: 'none',
                        background: timeframe === p ? '#fff' : 'transparent',
                        color: timeframe === p ? '#2563eb' : '#64748b',
                        cursor: 'pointer',
                        boxShadow: timeframe === p ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
                {/* Total Orders Card */}
                <div style={{ background: '#fff', padding: '28px', borderRadius: '20px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Total Orders</span>
                    <div style={{ width: '44px', height: '44px', background: '#eff6ff', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                      <ShoppingBag size={22} />
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '32px', fontWeight: '800', color: '#1e293b' }}>{(historyStats?.totalOrders || 0).toLocaleString()}</div>
                    <div style={{ fontSize: '13px', color: '#22c55e', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                      <TrendingUp size={16} /> <span style={{ background: '#f0fdf4', padding: '2px 8px', borderRadius: '6px' }}>+12%</span> vs last {timeframe.toLowerCase()}
                    </div>
                  </div>
                </div>

                {/* Revenue Card */}
                <div style={{ background: '#fff', padding: '28px', borderRadius: '20px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Total Revenue</span>
                    <div style={{ width: '44px', height: '44px', background: '#f0fdf4', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#22c55e' }}>
                      <DollarSign size={22} />
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '32px', fontWeight: '800', color: '#1e293b' }}>
                      ₹{(historyStats?.totalRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                    </div>
                    <div style={{ fontSize: '13px', color: '#22c55e', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                      <TrendingUp size={16} /> <span style={{ background: '#f0fdf4', padding: '2px 8px', borderRadius: '6px' }}>+8.4%</span> vs last {timeframe.toLowerCase()}
                    </div>
                  </div>
                </div>

                {/* Avg Order Value Card */}
                <div style={{ background: '#fff', padding: '28px', borderRadius: '20px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Avg Order Value</span>
                    <div style={{ width: '44px', height: '44px', background: '#faf5ff', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9333ea' }}>
                      <TrendingUp size={22} />
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '32px', fontWeight: '800', color: '#1e293b' }}>
                      ₹{(historyStats?.avgOrderValue || 0).toFixed(2)}
                    </div>
                    <div style={{ fontSize: '13px', color: '#ef4444', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                      <TrendingDown size={16} /> <span style={{ background: '#fef2f2', padding: '2px 8px', borderRadius: '6px' }}>-2.1%</span> vs last {timeframe.toLowerCase()}
                    </div>
                  </div>
                </div>

                {/* Cancelled Card */}
                <div style={{ background: '#fff', padding: '28px', borderRadius: '20px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Cancelled Orders</span>
                    <div style={{ width: '44px', height: '44px', background: '#fef2f2', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
                      <XCircle size={22} />
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '32px', fontWeight: '800', color: '#1e293b' }}>
                      {historyStats?.cancelledOrders || 0}
                    </div>
                    <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                      <Clock size={16} /> <span style={{ background: '#f8fafc', padding: '2px 8px', borderRadius: '6px' }}>Stable</span> vs last {timeframe.toLowerCase()}
                    </div>
                  </div>
                </div>
              </div>
             </div>
               {/* Filter Bar & Table Section */}
            <div style={{ background: '#fff', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
              {/* Filter Bar */}
              <div style={{ padding: '24px', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '300px', position: 'relative' }}>
                  <Search size={20} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input 
                    type="text" 
                    placeholder="Search by Order ID or Customer..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ 
                      width: '100%', 
                      padding: '12px 16px 12px 52px', 
                      borderRadius: '12px', 
                      border: '1px solid #e2e8f0', 
                      fontSize: '14px',
                      fontWeight: '500',
                      outline: 'none',
                      background: '#f8fafc',
                      transition: 'all 0.2s'
                    }} 
                    onFocus={(e) => e.currentTarget.style.borderColor = '#2563eb'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
                  />
                </div>
                
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {/* Date Range Selector */}
                  <div style={{ 
                    display: 'flex', 
                    gap: '10px', 
                    alignItems: 'center', 
                    background: '#f8fafc', 
                    padding: '8px 16px', 
                    borderRadius: '12px', 
                    border: '1px solid #e2e8f0' 
                  }}>
                    <Calendar size={16} style={{ color: '#64748b' }} />
                    <input 
                      type="date" 
                      value={historyFromDate}
                      onChange={(e) => setHistoryFromDate(e.target.value)}
                      style={{ border: 'none', background: 'transparent', fontSize: '13px', fontWeight: '600', color: '#1e293b', outline: 'none', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '700' }}>→</span>
                    <input 
                      type="date" 
                      value={historyToDate}
                      onChange={(e) => setHistoryToDate(e.target.value)}
                      style={{ border: 'none', background: 'transparent', fontSize: '13px', fontWeight: '600', color: '#1e293b', outline: 'none', cursor: 'pointer' }}
                    />
                  </div>

                  <button 
                    onClick={handleExportCSV}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '10px', 
                      padding: '11px 20px', 
                      background: '#2563eb', 
                      color: '#fff', 
                      border: 'none', 
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                      whiteSpace: 'nowrap',
                      transition: 'transform 0.2s'
                    }}
                    onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.96)'}
                    onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <Download size={18} />
                    Export CSV
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <select 
                    value={historyStatus}
                    onChange={(e) => setHistoryStatus(e.target.value)}
                    style={{ padding: '11px 18px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '13px', fontWeight: '600', color: '#1e293b', background: '#fff', outline: 'none', cursor: 'pointer' }}
                  >
                    <option value="All">All Status</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Ready">Ready</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                  <select 
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    style={{ padding: '11px 18px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '13px', fontWeight: '600', color: '#1e293b', background: '#fff', outline: 'none', cursor: 'pointer' }}
                  >
                    <option value="All">All Types</option>
                    <option value="Dine-In">Dine-In</option>
                    <option value="Takeaway">Takeaway</option>
                    <option value="Delivery">Delivery</option>
                  </select>
                  <select 
                    value={historyPayment}
                    onChange={(e) => setHistoryPayment(e.target.value)}
                    style={{ padding: '11px 18px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '13px', fontWeight: '600', color: '#1e293b', background: '#fff', outline: 'none', cursor: 'pointer' }}
                  >
                    <option value="All">All Payments</option>
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Split">Split</option>
                  </select>
                </div>
              </div>

               {/* Table */}
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #f1f5f9' }}>
                    <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ORDER ID</th>
                    <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>DATE & TIME</th>
                    <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ORDER TYPE</th>
                    <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>CUSTOMER</th>
                    <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ITEMS</th>
                    <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AMOUNT</th>
                    <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>STATUS</th>
                    <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={8} style={{ padding: '60px', textAlign: 'center' }}>
                        <div className="loading-spinner" style={{ width: '24px', height: '24px', border: '3px solid #f3f3f3', borderTop: '3px solid #2563eb', borderRadius: '50%', margin: '0 auto 12px', animation: 'spin 1s linear infinite' }}></div>
                        <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Loading History...</span>
                      </td>
                    </tr>
                  ) : (paginatedOrders || []).map(order => (
                    <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' }} className="history-row">
                      <td style={{ padding: '16px 24px', fontSize: '14px', fontWeight: '800', color: '#1e293b' }}>{order.id}</td>
                      <td style={{ padding: '16px 24px', fontSize: '13px', color: '#64748b', fontWeight: '500' }}>
                        {order.date} • {order.time}
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>
                          <span style={{ color: '#64748b' }}>{getTypeIcon(order.type)}</span>
                          {order.type} {order.detail ? `(${order.detail.replace('Table ', 'T-')})` : ''}
                        </div>
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: '14px', color: '#1e293b', fontWeight: '600' }}>{order.customer}</td>
                      <td style={{ padding: '16px 24px', fontSize: '14px', color: '#1e293b', fontWeight: '700' }}>{order.items?.length || 0}</td>
                      <td style={{ padding: '16px 24px', fontSize: '14px', color: '#1e293b', fontWeight: '800' }}>₹{(order.amount || 0).toFixed(2)}</td>
                      <td style={{ padding: '16px 24px' }}>
                        <span className={`status-badge ${getStatusClass(order.status)}`} style={{ margin: 0, padding: '4px 12px', fontSize: '11px', fontWeight: '700' }}>
                          {order.status === 'Served' ? 'Completed' : order.status}
                        </span>
                      </td>
                      <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                        <button 
                          onClick={() => {
                            setSelectedOrderId(order.id)
                            setIsDetailsModalOpen(true)
                          }}
                          style={{ 
                            padding: '8px 16px', 
                            borderRadius: '8px', 
                            border: '1px solid #e2e8f0', 
                            background: '#fff',
                            color: '#1e293b',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          className="history-action-btn"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination Footer */}
              <div style={{ padding: '20px 24px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>
                  Showing {filteredOrders.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filteredOrders.length)} of {filteredOrders.length} entries
                </span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button 
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', opacity: currentPage === 1 ? 0.5 : 1 }}
                  >
                    <ChevronDown size={16} style={{ transform: 'rotate(90deg)' }} />
                  </button>
                  
                  {Array.from({ length: Math.ceil(filteredOrders.length / itemsPerPage) }, (_, i) => i + 1)
                    .filter(pageNum => {
                      const totalPages = Math.ceil(filteredOrders.length / itemsPerPage)
                      if (totalPages <= 7) return true
                      if (pageNum === 1 || pageNum === totalPages) return true
                      return pageNum >= currentPage - 1 && pageNum <= currentPage + 1
                    })
                    .map((pageNum, index, array) => {
                      return (
                        <React.Fragment key={pageNum}>
                          {index > 0 && pageNum !== array[index - 1] + 1 && (
                            <span style={{ padding: '0 4px', color: '#64748b' }}>...</span>
                          )}
                          <button 
                            onClick={() => setCurrentPage(pageNum)}
                            style={{ 
                              width: '32px', 
                              height: '32px', 
                              borderRadius: '8px', 
                              background: currentPage === pageNum ? '#2563eb' : '#fff', 
                              color: currentPage === pageNum ? '#fff' : '#1e293b', 
                              border: currentPage === pageNum ? 'none' : '1px solid #e2e8f0', 
                              fontWeight: '700', 
                              fontSize: '13px', 
                              cursor: 'pointer' 
                            }}
                          >
                            {pageNum}
                          </button>
                        </React.Fragment>
                      )
                    })}

                  <button 
                    onClick={() => setCurrentPage(prev => Math.min(Math.ceil(filteredOrders.length / itemsPerPage), prev + 1))}
                    disabled={currentPage === Math.ceil(filteredOrders.length / itemsPerPage) || filteredOrders.length === 0}
                    style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', cursor: (currentPage === Math.ceil(filteredOrders.length / itemsPerPage) || filteredOrders.length === 0) ? 'not-allowed' : 'pointer', opacity: (currentPage === Math.ceil(filteredOrders.length / itemsPerPage) || filteredOrders.length === 0) ? 0.5 : 1 }}
                  >
                    <ChevronDown size={16} style={{ transform: 'rotate(-90deg)' }} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ── Standard Two-Pane View (Active, Completed, Cancelled) ── */
          <>
            <div className={`order-list-pane ${isMobileView && showDetailOnMobile ? 'hidden' : ''}`} style={{ height: '100%' }}>
              <div className="filter-pills-container">
                <div className="filter-pills">
                  {['All', 'Dine-In', 'Takeaway', 'Delivery'].map(type => (
                    <button
                      key={type}
                      className={`filter-pill ${filterType === type ? 'active' : ''}`}
                      onClick={() => setFilterType(type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
              <div className="order-items-list">
                {isLoading ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                    <div className="loading-spinner" style={{ 
                      width: '30px', 
                      height: '30px', 
                      border: '3px solid #f3f3f3', 
                      borderTop: '3px solid #2563eb', 
                      borderRadius: '50%', 
                      margin: '0 auto 10px',
                      animation: 'spin 1s linear infinite'
                    }}></div>
                    <p>Loading orders...</p>
                  </div>
                ) : filteredOrders.length > 0 ? (
                  filteredOrders.map(order => (
                    <div
                      key={order.id}
                      className={`order-card ${selectedOrderId === order.id ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedOrderId(prev => prev === order.id ? '' : order.id)
                        if (isMobileView) setShowDetailOnMobile(true)
                      }}
                    >
                      <div className="order-card-header">
                        <span className="order-card-id">#{order.id.replace('#', '')}</span>
                        <div className="order-card-time-group">
                          <span className="order-card-date">{order.date}</span>
                          <span className="order-card-time">{order.time}</span>
                        </div>
                      </div>
                      <div className="order-card-detail">
                    {getTypeIcon(order.type)}
                    <span>{order.type} {order.detail ? `• ${order.detail}` : ''}</span>
                  </div>
                  <div className="order-card-footer">
                    <span className="order-card-customer">{order.customer}</span>
                    <div className="order-card-right">
                      <span className="order-card-price">₹{(order.amount || 0).toFixed(2)}</span>
                      <span className={`status-badge ${getStatusClass(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                <p>No orders found.</p>
              </div>
            )}
          </div>
        </div>

        <div className={`order-detail-pane ${isMobileView && !showDetailOnMobile ? 'hidden' : ''}`} style={{ height: '100%', overflowY: 'auto' }}>
          {selectedOrder ? (
            <>
              <div className="detail-header" style={{ flexShrink: 0, display: 'flex', justifyContent: 'space-between', padding: '24px 32px', alignItems: 'flex-start' }}>
                <div className="detail-info" style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-start' }}>
                  <h2 className="responsive-id" style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>Order {selectedOrder.id}</h2>
                  <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500', marginTop: '2px' }}>
                    Accepted by: <span style={{ color: '#0f172a', fontWeight: '700' }}>{selectedOrder.acceptedBy || loggedInUser.name}</span>
                  </div>
                  <span className={`status-badge ${getStatusClass(selectedOrder.status)}`} style={{ margin: 0 }}>
                    {selectedOrder.status}
                  </span>
                </div>

                <div className="detail-actions-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-end' }}>
                  <div className="detail-top-actions" style={{ display: 'flex', gap: '8px' }}>
                    <button className="action-btn" onClick={() => setIsDetailsModalOpen(true)}><Info size={14} /><span className="action-text">Details</span></button>
                    <button className="action-btn" onClick={() => window.print()}><Printer size={14} /><span className="action-text">Print KOT</span></button>
                    <button className="action-btn" onClick={openEditModal}><Edit3 size={14} /><span className="action-text">Modify Order</span></button>
                  </div>

                  <div className="status-action-row" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    {selectedOrder.status !== 'Served' && selectedOrder.status !== 'Cancelled' && (
                      <button
                        className="mark-ready-btn"
                        onClick={() => {
                          const nextStatus = selectedOrder.status === 'Accepted' ? 'Preparing' : selectedOrder.status === 'Preparing' ? 'Ready' : 'Served';
                          handleUpdateStatus(selectedOrder.id, nextStatus);
                        }}
                        style={{ background: selectedOrder.status === 'Ready' ? '#10b981' : '#2563eb' }}
                      >
                        {selectedOrder.status === 'Accepted' ? 'Start Preparing' : selectedOrder.status === 'Preparing' ? 'Mark as Ready' : 'Mark as Served'}
                        <ArrowRight size={16} strokeWidth={2.5} />
                      </button>
                    )}

                    {selectedOrder.status !== 'Cancelled' && selectedOrder.status !== 'Served' && (
                      <button
                        className="cancel-order-flat-btn"
                        onClick={() => handleUpdateStatus(selectedOrder.id, 'Cancelled')}
                      >
                        <XCircle size={15} strokeWidth={2} /> <span className="action-text" style={{ flex: 'none' }}>Cancel Order</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <hr style={{ border: 'none', borderBottom: '1px solid #f1f5f9', margin: '0 24px', flexShrink: 0 }} />

              <div className="order-stepper-container" style={{ flexShrink: 0 }}>
                <div className="order-stepper">
                  {(() => {
                    const baseStages = ['Accepted', 'Preparing', 'Ready', 'Served'];
                    const isCancelled = selectedOrder.status === 'Cancelled';

                    let displayStages: string[] = [...baseStages];
                    if (isCancelled) {
                      const cancelledAtIdx = baseStages.indexOf(selectedOrder.cancelledAtStage || 'Accepted');
                      displayStages = [...baseStages.slice(0, cancelledAtIdx + 1), 'Cancelled'];
                    }

                    // Progress width calculation
                    const currentIdx = isCancelled
                      ? displayStages.length - 1
                      : baseStages.indexOf(selectedOrder.status as string);

                    const progressWidth = displayStages.length > 1
                      ? (currentIdx / (displayStages.length - 1)) * 100
                      : 0;

                    return (
                      <>
                        <div className="stepper-line"></div>
                        <div
                          className="stepper-progress"
                          style={{
                            transform: `scaleX(${progressWidth / 100})`,
                            background: isCancelled ? '#ef4444' : '#22c55e'
                          }}
                        ></div>

                        {displayStages.map((stage, index) => {
                          const isLast = index === displayStages.length - 1;
                          const isStageCancelled = stage === 'Cancelled';

                          // Styling flags
                          const isCompleted = isCancelled
                            ? (index < displayStages.length - 1)
                            : (index < currentIdx || selectedOrder.status === 'Served');

                          const isActive = isCancelled
                            ? (index === displayStages.length - 1)
                            : (index === currentIdx && selectedOrder.status !== 'Served');

                          let Icon = Check;
                          if (stage === 'Accepted') Icon = Check;
                          if (stage === 'Preparing') Icon = ChefHat;
                          if (stage === 'Ready') Icon = Bell;
                          if (stage === 'Served') Icon = CheckCircle2;
                          if (stage === 'Cancelled') Icon = X;

                          return (
                            <div key={stage} className={`step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''} ${isStageCancelled ? 'cancelled' : ''}`}>
                              <div className="step-circle">
                                {isStageCancelled ? <X size={20} /> : ((isCompleted || isActive) ? <Check size={20} /> : <Icon size={20} />)}
                              </div>
                              <span className="step-label">{stage}</span>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <span className="step-time" style={{ fontSize: '9px', marginBottom: '-2px' }}>{selectedOrder.date}</span>
                                <span className="step-time">
                                  {stage === 'Accepted' ? (selectedOrder.acceptedAt || selectedOrder.time) :
                                    stage === 'Preparing' ? selectedOrder.preparingAt :
                                      stage === 'Ready' ? selectedOrder.readyAt :
                                        stage === 'Served' ? selectedOrder.servedAt :
                                          selectedOrder.cancelledAt}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="order-items-section">
                <h3 className="section-title">Order Items ({selectedOrder.items.length})</h3>
                <div className="items-table-wrapper">
                  <table className="items-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th style={{ textAlign: 'center' }}>Qty</th>
                        <th style={{ textAlign: 'right' }}>Price</th>
                        <th style={{ textAlign: 'right' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.length > 0 ? selectedOrder.items.map((item, idx) => (
                        <tr key={idx}>
                          <td>
                            <div className="item-name-cell">
                              <span className="item-name">{item.name}</span>
                              {item.note && (
                                <div className="item-note">
                                  <Clock size={12} /> {item.note}
                                </div>
                              )}
                            </div>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <span className="qty-val">{item.quantity}</span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <span className="price-val">₹{(item.price || 0).toFixed(2)}</span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <span className="total-val">₹{(item.quantity * item.mrp).toFixed(2)}</span>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan={4} style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>No items in this order</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Printable KOT (Hidden by default, shown via CSS @media print) */}
              <div className="print-kot">
                <div className="kot-ticket">
                  <div className="kot-header">
                    <div className="kot-logo-container">
                      <svg width="48" height="48" viewBox="0 0 28 28" fill="none">
                        <path d="M14 4C14 4 8 8 8 14C8 14 8 18 12 20" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
                        <path d="M14 4C14 4 20 8 20 14C20 14 20 18 16 20" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
                        <path d="M10 24H18" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
                        <path d="M14 20V24" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
                        <circle cx="14" cy="4" r="2" fill="#2563EB" />
                      </svg>
                    </div>
                    <h2>Restaurant Name</h2>
                    <div style={{ fontSize: '12px', color: '#333', marginBottom: '8px', fontWeight: '500' }}>
                      No. 12, 80 Feet Road, Koramangala 4th Block, Bengaluru, Karnataka, 560034
                    </div>
                    <div style={{ fontSize: '13px', color: '#000', marginBottom: '10px', lineHeight: '1.5', fontWeight: '600' }}>
                      <div>GSTIN: 29AAQFB1312C1ZU</div>
                      <div>License No: 21223227000326</div>
                    </div>
                    <p className="kot-title">KITCHEN ORDER TICKET</p>
                    <div className="kot-meta-grid">
                      <div><strong>Order:</strong> {selectedOrder.id}</div>
                      <div><strong>Type:</strong> {selectedOrder.type}</div>
                      <div><strong>Date:</strong> {selectedOrder.date}</div>
                      <div><strong>Time:</strong> {selectedOrder.time}</div>
                      <div style={{ gridColumn: '1 / -1' }}><strong>Accepted By:</strong> {selectedOrder.acceptedBy || loggedInUser.name}</div>
                      <div style={{ gridColumn: '1 / -1', borderTop: '1px dashed #000', paddingTop: '8px', marginTop: '4px', display: 'flex', justifyContent: 'space-between' }}>
                        <strong>Customer:</strong>
                        <span>{selectedOrder.customer}</span>
                      </div>
                      {selectedOrder.type === 'Delivery' && selectedOrder.customerPhone && (
                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between' }}>
                          <strong>Ph:</strong>
                          <span>{selectedOrder.customerPhone}</span>
                        </div>
                      )}
                      {selectedOrder.type === 'Dine-In' && selectedOrder.detail && (
                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between' }}>
                          <strong>Table:</strong>
                          <span>{selectedOrder.detail}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <table className="kot-table">
                    <thead>
                      <tr>
                        <th style={{ width: '15%' }}>Qty</th>
                        <th style={{ width: '60%' }}>Item</th>
                        <th style={{ width: '25%' }}>Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="kot-qty"><strong>{item.quantity}</strong></td>
                          <td>
                            <div className="kot-item-name">{item.name}</div>
                            {item.note && <div className="kot-item-note">Note: {item.note}</div>}
                          </td>
                          <td className="kot-price">₹{(item.price || 0).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="kot-footer" style={{ borderTop: '1px dashed #000', paddingTop: '10px', marginTop: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span>Total Items</span>
                      <strong>{selectedOrder.items.reduce((sum, item) => sum + item.quantity, 0)}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span>Subtotal</span>
                      <strong>₹{(selectedOrder.subTotal || 0).toFixed(2)}</strong>
                    </div>
                    {(selectedOrder.discount || 0) > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: '#dc2626' }}>
                        <span>Discount</span>
                        <strong>-₹{selectedOrder.discount.toFixed(2)}</strong>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span>GST ({selectedOrder.taxPercentage || 5}%)</span>
                      <strong>₹{(selectedOrder.totalTax || 0).toFixed(2)}</strong>
                    </div>
                    {selectedOrder.type === 'Delivery' && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span>Delivery Charges</span>
                        <strong>₹{(selectedOrder.deliveryCharges || 0).toFixed(2)}</strong>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #000', fontSize: '16px' }}>
                      <strong>Total Bill</strong>
                      <strong>₹{selectedOrder.amount.toFixed(2)}</strong>
                    </div>

                    <div style={{ marginTop: '12px', borderTop: '1px solid #eee', paddingTop: '8px', fontSize: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <span>Payment Method:</span>
                        <strong>{selectedOrder.paymentMethod}</strong>
                      </div>
                      {selectedOrder.paymentMethod === 'Split' && selectedOrder.paymentSplit && Array.isArray(selectedOrder.paymentSplit) && selectedOrder.paymentSplit.map((split: any, i: number) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginLeft: '12px', opacity: 0.8 }}>
                          <span>- {split.method}:</span>
                          <span>₹{(split.amount || 0).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <p className="kot-end" style={{ marginTop: '20px', textAlign: 'center' }}>--- END OF KOT ---</p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b' }}>
              Click on a order to view details
            </div>
          )}
        </div>
      </>
    )}
  </main>

      {/* Modals (Dashboard Styled) */}
      {isEditModalOpen && (
        <div className="db-modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="db-modal-content" onClick={e => e.stopPropagation()}>
            <div className="db-modal-header">
              <h3 className="db-modal-title">Edit Order {formData.id}</h3>
              <button className="db-modal-close" onClick={() => setIsEditModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleEditOrder} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div className="db-modal-body" style={{ overflowY: 'auto', padding: '24px', maxHeight: 'calc(90vh - 140px)' }}>
                <div className="db-form-group" style={{ marginBottom: '16px' }}>
                  <label className="db-form-label">Customer Name</label>
                  <input
                    autoFocus
                    required
                    className="db-form-input"
                    type="text"
                    value={formData.customer}
                    onChange={e => setFormData({ ...formData, customer: e.target.value })}
                    placeholder="e.g. John Doe"
                  />
                </div>

                <div className="db-form-group" style={{ marginBottom: '16px' }}>
                  <label className="db-form-label">Order Type</label>
                  <select
                    className="db-form-input"
                    value={formData.type}
                    onChange={e => setFormData({ ...formData, type: e.target.value as Order['type'] })}
                  >
                    <option value="Dine-In">Dine-In</option>
                    <option value="Takeaway">Takeaway</option>
                    <option value="Delivery">Delivery</option>
                  </select>
                </div>

                {formData.type === 'Delivery' && (
                  <div className="db-form-group" style={{ marginBottom: '16px' }}>
                    <label className="db-form-label">Phone Number</label>
                    <input
                      required
                      className="db-form-input"
                      type="tel"
                      value={formData.customerPhone || ''}
                      onChange={e => setFormData({ ...formData, customerPhone: e.target.value.replace(/[^\d+ ]/g, '') })}
                      placeholder="e.g. 98765 43210"
                      maxLength={15}
                    />
                  </div>
                )}

                {formData.type === 'Delivery' ? (
                  <>
                    <div className="db-form-group" style={{ marginBottom: '16px' }}>
                      <label className="db-form-label">Address Label</label>
                      <div className="filter-pills" style={{ marginBottom: '10px' }}>
                        {(['Home', 'Work', 'Other'] as const).map(label => (
                          <button
                            key={label}
                            type="button"
                            className={`filter-pill ${formData.addressLabel === label ? 'active' : ''}`}
                            onClick={() => setFormData({ ...formData, addressLabel: label })}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="db-form-group" style={{ marginBottom: '16px' }}>
                      <label className="db-form-label">Address Details</label>
                      <div style={{ display: 'grid', gap: '10px' }}>
                        <input
                          type="text"
                          className="db-form-input"
                          placeholder="House no., floor, building/block"
                          value={formData.deliveryHouseBlock}
                          onChange={(e) => setFormData({ ...formData, deliveryHouseBlock: e.target.value })}
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <input
                            type="text"
                            className="db-form-input"
                            placeholder="Landmark"
                            value={formData.deliveryLandmark}
                            onChange={(e) => setFormData({ ...formData, deliveryLandmark: e.target.value })}
                          />
                          <input
                            type="text"
                            className="db-form-input"
                            placeholder="Street"
                            value={formData.deliveryStreet}
                            onChange={(e) => setFormData({ ...formData, deliveryStreet: e.target.value })}
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <input
                            type="text"
                            className="db-form-input"
                            placeholder="Locality"
                            value={formData.deliveryLocality}
                            onChange={(e) => setFormData({ ...formData, deliveryLocality: e.target.value })}
                          />
                          <input
                            type="tel"
                            className="db-form-input"
                            inputMode="numeric"
                            placeholder="PIN code"
                            value={formData.deliveryCityPinCode}
                            onChange={(e) => setFormData({ ...formData, deliveryCityPinCode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="db-form-group" style={{ marginBottom: '16px' }}>
                      <label className="db-form-label">Delivery Charges (₹)</label>
                      <input
                        className="db-form-input"
                        type="number"
                        min="0"
                        placeholder="0.00"
                        value={formData.deliveryCharges}
                        onChange={(e) => setFormData({ ...formData, deliveryCharges: e.target.value === '' ? '' : Math.max(0, parseFloat(e.target.value)).toString() })}
                      />
                    </div>
                  </>
                ) : formData.type === 'Dine-In' && (
                  <div className="db-form-group" style={{ marginBottom: '16px' }}>
                    <label className="db-form-label">Select Table Number</label>
                    <select
                      className="db-form-input"
                      value={formData.detail}
                      onChange={e => setFormData({ ...formData, detail: e.target.value })}
                    >
                      <option value="Table 01">Table 01</option>
                      <option value="Table 02">Table 02</option>
                      <option value="Table 03">Table 03</option>
                      <option value="Table 04">Table 04</option>
                      <option value="Table 05">Table 05</option>
                      <option value="Table 06">Table 06</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="db-modal-actions" style={{ borderTop: '1px solid #f1f5f9', padding: '16px 24px', background: '#f8fafc' }}>
                <button type="button" className="db-btn db-btn--secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</button>
                <button type="submit" className="db-btn db-btn--primary">Update Order</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDetailsModalOpen && selectedOrder && (
        <div className="db-modal-overlay" onClick={() => setIsDetailsModalOpen(false)}>
          <div className="db-modal-content" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <div className="db-modal-header" style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <h3 className="db-modal-title" style={{ fontSize: '18px', fontWeight: '800' }}>Order {selectedOrder.id}</h3>
                <span className={`status-badge ${getStatusClass(selectedOrder.status)}`} style={{ margin: 0, fontSize: '11px', padding: '4px 10px' }}>
                  {selectedOrder.status}
                </span>
              </div>
              <button className="db-modal-close" onClick={() => setIsDetailsModalOpen(false)}><X size={18} /></button>
            </div>

            <div className="db-modal-body" style={{ padding: '24px', overflowY: 'auto', maxHeight: '65vh', display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <div className="details-section">
                <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>Customer Information</h4>
                <div style={{ display: 'grid', gridTemplateColumns: selectedOrder.type === 'Delivery' ? '1fr 1fr' : '1fr', gap: '16px', background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Customer Name</span>
                    <strong style={{ fontSize: '14.5px', color: '#0f172a' }}>{selectedOrder.customer}</strong>
                  </div>
                  {selectedOrder.type === 'Delivery' && (
                    <div>
                      <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Phone Number</span>
                      <strong style={{ fontSize: '14.5px', color: '#0f172a' }}>{selectedOrder.customerPhone || 'Not provided'}</strong>
                    </div>
                  )}
                  <div style={{ gridColumn: '1 / -1', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Order Type & Destination</span>
                    <strong style={{ fontSize: '14.5px', color: '#0f172a' }}>
                      {selectedOrder.type}
                      {selectedOrder.detail ? <span style={{ color: '#64748b', fontWeight: '500' }}> • {selectedOrder.detail}</span> : ''}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>Ordered Items ({selectedOrder.items.length})</h4>
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#64748b' }}>ITEM</th>
                        <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '11px', fontWeight: '700', color: '#64748b' }}>QTY</th>
                        <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '11px', fontWeight: '700', color: '#64748b' }}>PRICE</th>
                        <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '11px', fontWeight: '700', color: '#64748b' }}>TOTAL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: idx === selectedOrder.items.length - 1 ? 'none' : '1px solid #f1f5f9' }}>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ fontSize: '13.5px', fontWeight: '600', color: '#1e293b' }}>{item.name}</span>
                            {item.note && <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Note: {item.note}</div>}
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                            <span style={{ fontSize: '13.5px', fontWeight: '700', color: '#1e293b' }}>{item.quantity}</span>
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'right', fontSize: '13.5px', color: '#64748b' }}>₹{(item.price || 0).toFixed(2)}</td>
                          <td style={{ padding: '12px 16px', textAlign: 'right', fontSize: '13.5px', fontWeight: '700', color: '#1e293b' }}>₹{(item.quantity * item.mrp).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="details-section">
                <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>Timeline & Status</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', padding: '0 4px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Order Placed</span>
                    <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>{selectedOrder.date} at {selectedOrder.time}</strong>
                  </div>
                  {(selectedOrder.acceptedAt || selectedOrder.time) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Accepted By</span>
                      <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>{selectedOrder.acceptedBy || loggedInUser.name} <span style={{fontWeight: '400', fontSize: '12px', color: '#64748b' }}>({selectedOrder.acceptedAt || selectedOrder.time})</span></strong>
                    </div>
                  )}
                  {selectedOrder.preparingAt && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Preparing Started</span>
                      <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>{selectedOrder.preparingAt}</strong>
                    </div>
                  )}
                  {selectedOrder.readyAt && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Marked Ready</span>
                      <strong style={{ fontSize: '13.5px', color: '#10b981' }}>{selectedOrder.readyAt}</strong>
                    </div>
                  )}
                  {selectedOrder.servedAt && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Served / Delivered</span>
                      <strong style={{ fontSize: '13.5px', color: '#10b981' }}>{selectedOrder.servedAt}</strong>
                    </div>
                  )}
                  {selectedOrder.status === 'Cancelled' && (
                    <div style={{ gridColumn: '1 / -1', background: '#fef2f2', padding: '16px', borderRadius: '10px', border: '1px solid #fecaca', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '12.5px', color: '#dc2626', fontWeight: '700', textTransform: 'uppercase' }}>Cancelled At</span>
                        <strong style={{ fontSize: '14px', color: '#991b1b' }}>{selectedOrder.cancelledAt}</strong>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' }}>
                        <span style={{ fontSize: '12.5px', color: '#dc2626', fontWeight: '700', textTransform: 'uppercase' }}>Stage</span>
                        <strong style={{ fontSize: '14px', color: '#991b1b', textTransform: 'capitalize' }}>{selectedOrder.cancelledAtStage}</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="details-section">
                <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>Payment Summary</h4>
                <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Subtotal</span>
                    <strong style={{ fontSize: '15px', color: '#0f172a' }}>₹{(selectedOrder.subTotal || 0).toFixed(2)}</strong>
                  </div>
                  {(selectedOrder.discount || 0) > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#dc2626' }}>
                      <span style={{ fontSize: '14px', fontWeight: '600' }}>Discount</span>
                      <strong style={{ fontSize: '15px' }}>-₹{selectedOrder.discount.toFixed(2)}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>GST ({selectedOrder.taxPercentage || 5}%)</span>
                    <strong style={{ fontSize: '15px', color: '#0f172a' }}>₹{(selectedOrder.totalTax || 0).toFixed(2)}</strong>
                  </div>
                  {selectedOrder.type === 'Delivery' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Delivery Charges</span>
                      <strong style={{ fontSize: '15px', color: '#0f172a' }}>₹{(selectedOrder.deliveryCharges || 0).toFixed(2)}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
                    <span style={{ color: '#0f172a', fontWeight: '800', fontSize: '16px' }}>Total Bill</span>
                    <strong style={{ color: '#2563eb', fontWeight: '800', fontSize: '20px' }}>₹{selectedOrder.amount.toFixed(2)}</strong>
                  </div>

                  <div style={{ marginTop: '8px', padding: '12px', background: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: selectedOrder.paymentMethod === 'Split' ? '8px' : 0 }}>
                      <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Payment Mode</span>
                      <span style={{
                        fontSize: '12px',
                        fontWeight: '700',
                        color: selectedOrder.paymentMethod === 'Cash' ? '#10b981' : selectedOrder.paymentMethod === 'UPI' ? '#8b5cf6' : '#2563eb',
                        background: selectedOrder.paymentMethod === 'Cash' ? '#ecfdf5' : selectedOrder.paymentMethod === 'UPI' ? '#f5f3ff' : '#eff6ff',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        textTransform: 'uppercase'
                      }}>
                        {selectedOrder.paymentMethod}
                      </span>
                    </div>

                    {selectedOrder.paymentMethod === 'Split' && selectedOrder.paymentSplit && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {(selectedOrder.paymentSplit || []).map((split: any, i: number) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderTop: '1px dashed #f1f5f9' }}>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>{split.method}</span>
                            <strong style={{ fontSize: '13px', color: '#0f172a' }}>₹{(split.amount || 0).toFixed(2)}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="db-modal-actions" style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#fff', display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="db-btn db-btn--primary" style={{ padding: '12px 36px', fontSize: '15px' }} onClick={() => setIsDetailsModalOpen(false)}>Done</button>
            </div>
          </div>
        </div>
      )}

      {isDetailsModalOpen && selectedOrder && (
        <div className="db-modal-overlay" onClick={() => setIsDetailsModalOpen(false)}>
          <div className="db-modal-content" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <div className="db-modal-header" style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <h3 className="db-modal-title" style={{ fontSize: '18px', fontWeight: '800' }}>Order {selectedOrder.id}</h3>
                <span className={`status-badge ${getStatusClass(selectedOrder.status)}`} style={{ margin: 0, fontSize: '11px', padding: '4px 10px' }}>
                  {selectedOrder.status}
                </span>
              </div>
              <button className="db-modal-close" onClick={() => setIsDetailsModalOpen(false)}><X size={18} /></button>
            </div>

            <div className="db-modal-body" style={{ padding: '24px', overflowY: 'auto', maxHeight: '65vh', display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <div className="details-section">
                <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>Customer Information</h4>
                <div style={{ display: 'grid', gridTemplateColumns: selectedOrder.type === 'Delivery' ? '1fr 1fr' : '1fr', gap: '16px', background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Customer Name</span>
                    <strong style={{ fontSize: '14.5px', color: '#0f172a' }}>{selectedOrder.customer}</strong>
                  </div>
                  {selectedOrder.type === 'Delivery' && (
                    <div>
                      <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Phone Number</span>
                      <strong style={{ fontSize: '14.5px', color: '#0f172a' }}>{selectedOrder.customerPhone || 'Not provided'}</strong>
                    </div>
                  )}
                  <div style={{ gridColumn: '1 / -1', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Order Type & Destination</span>
                    <strong style={{ fontSize: '14.5px', color: '#0f172a' }}>
                      {selectedOrder.type}
                      {selectedOrder.detail ? <span style={{ color: '#64748b', fontWeight: '500' }}> • {selectedOrder.detail}</span> : ''}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>Ordered Items ({selectedOrder.items.length})</h4>
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#64748b' }}>ITEM</th>
                        <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '11px', fontWeight: '700', color: '#64748b' }}>QTY</th>
                        <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '11px', fontWeight: '700', color: '#64748b' }}>PRICE</th>
                        <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '11px', fontWeight: '700', color: '#64748b' }}>TOTAL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: idx === selectedOrder.items.length - 1 ? 'none' : '1px solid #f1f5f9' }}>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ fontSize: '13.5px', fontWeight: '600', color: '#1e293b' }}>{item.name}</span>
                            {item.note && <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Note: {item.note}</div>}
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                            <span style={{ fontSize: '13.5px', fontWeight: '700', color: '#1e293b' }}>{item.quantity}</span>
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'right', fontSize: '13.5px', color: '#64748b' }}>₹{(item.price || 0).toFixed(2)}</td>
                          <td style={{ padding: '12px 16px', textAlign: 'right', fontSize: '13.5px', fontWeight: '700', color: '#1e293b' }}>₹{(item.quantity * item.mrp).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="details-section">
                <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>Timeline & Status</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', padding: '0 4px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Order Placed</span>
                    <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>{selectedOrder.date} at {selectedOrder.time}</strong>
                  </div>
                  {(selectedOrder.acceptedAt || selectedOrder.time) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Accepted By</span>
                      <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>{selectedOrder.acceptedBy || loggedInUser.name} <span style={{fontWeight: '400', fontSize: '12px', color: '#64748b' }}>({selectedOrder.acceptedAt || selectedOrder.time})</span></strong>
                    </div>
                  )}
                  {selectedOrder.preparingAt && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Preparing Started</span>
                      <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>{selectedOrder.preparingAt}</strong>
                    </div>
                  )}
                  {selectedOrder.readyAt && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Marked Ready</span>
                      <strong style={{ fontSize: '13.5px', color: '#10b981' }}>{selectedOrder.readyAt}</strong>
                    </div>
                  )}
                  {selectedOrder.servedAt && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Served / Delivered</span>
                      <strong style={{ fontSize: '13.5px', color: '#10b981' }}>{selectedOrder.servedAt}</strong>
                    </div>
                  )}
                  {selectedOrder.status === 'Cancelled' && (
                    <div style={{ gridColumn: '1 / -1', background: '#fef2f2', padding: '16px', borderRadius: '10px', border: '1px solid #fecaca', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '12.5px', color: '#dc2626', fontWeight: '700', textTransform: 'uppercase' }}>Cancelled At</span>
                        <strong style={{ fontSize: '14px', color: '#991b1b' }}>{selectedOrder.cancelledAt}</strong>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' }}>
                        <span style={{ fontSize: '12.5px', color: '#dc2626', fontWeight: '700', textTransform: 'uppercase' }}>Stage</span>
                        <strong style={{ fontSize: '14px', color: '#991b1b', textTransform: 'capitalize' }}>{selectedOrder.cancelledAtStage}</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="details-section">
                <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>Payment Summary</h4>
                <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Subtotal</span>
                    <strong style={{ fontSize: '15px', color: '#0f172a' }}>₹{(selectedOrder.subTotal || 0).toFixed(2)}</strong>
                  </div>
                  {(selectedOrder.discount || 0) > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#dc2626' }}>
                      <span style={{ fontSize: '14px', fontWeight: '600' }}>Discount</span>
                      <strong style={{ fontSize: '15px' }}>-₹{selectedOrder.discount.toFixed(2)}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>GST ({selectedOrder.taxPercentage || 5}%)</span>
                    <strong style={{ fontSize: '15px', color: '#0f172a' }}>₹{(selectedOrder.totalTax || 0).toFixed(2)}</strong>
                  </div>
                  {selectedOrder.type === 'Delivery' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Delivery Charges</span>
                      <strong style={{ fontSize: '15px', color: '#0f172a' }}>₹{(selectedOrder.deliveryCharges || 0).toFixed(2)}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
                    <span style={{ color: '#0f172a', fontWeight: '800', fontSize: '16px' }}>Total Bill</span>
                    <strong style={{ color: '#2563eb', fontWeight: '800', fontSize: '20px' }}>₹{selectedOrder.amount.toFixed(2)}</strong>
                  </div>

                  <div style={{ marginTop: '8px', padding: '12px', background: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: selectedOrder.paymentMethod === 'Split' ? '8px' : 0 }}>
                      <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Payment Mode</span>
                      <span style={{
                        fontSize: '12px',
                        fontWeight: '700',
                        color: selectedOrder.paymentMethod === 'Cash' ? '#10b981' : selectedOrder.paymentMethod === 'UPI' ? '#8b5cf6' : '#2563eb',
                        background: selectedOrder.paymentMethod === 'Cash' ? '#ecfdf5' : selectedOrder.paymentMethod === 'UPI' ? '#f5f3ff' : '#eff6ff',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        textTransform: 'uppercase'
                      }}>
                        {selectedOrder.paymentMethod}
                      </span>
                    </div>

                    {selectedOrder.paymentMethod === 'Split' && selectedOrder.paymentSplit && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {(selectedOrder.paymentSplit || []).map((split: any, i: number) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderTop: '1px dashed #f1f5f9' }}>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>{split.method}</span>
                            <strong style={{ fontSize: '13px', color: '#0f172a' }}>₹{(split.amount || 0).toFixed(2)}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="db-modal-actions" style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#fff', display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="db-btn db-btn--primary" style={{ padding: '12px 36px', fontSize: '15px' }} onClick={() => setIsDetailsModalOpen(false)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Orders
