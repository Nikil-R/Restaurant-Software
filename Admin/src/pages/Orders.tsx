import React, { useState, useMemo, useRef } from 'react'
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
  Printer
} from 'lucide-react'
import '../styles/orders.css'
import '../styles/dashboard-new.css' // Import dashboard styles for the header

// Types
interface OrderItem {
  name: string
  quantity: number
  price: number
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
  paymentMethod: 'Cash' | 'UPI' | 'Card' | 'Split'
  paymentSplit?: {
    method: 'Cash' | 'UPI' | 'Card'
    amount: number
  }[]
}

// Initial Mock Data with Indian Rupee Prices from BillingPOS.tsx
const INITIAL_ORDERS: Order[] = [
  {
    id: '#ORD-1045',
    date: '03 Apr 2026',
    time: '10:42 AM',
    type: 'Dine-In',
    detail: 'Table 04',
    customer: 'Steve',
    customerPhone: '+91 98765 43210',
    amount: 826,
    status: 'Preparing',
    paymentMethod: 'Split',
    paymentSplit: [
      { method: 'Cash', amount: 100 },
      { method: 'Card', amount: 767.30 }
    ],
    items: [
      { name: 'Classic Cheeseburger', quantity: 2, price: 249, note: 'No onions, extra pickles' },
      { name: 'Crispy French Fries', quantity: 1, price: 129 },
      { name: 'Iced Caramel Latte', quantity: 1, price: 159, note: 'Less ice' }
    ],
    acceptedAt: '10:42 AM',
    preparingAt: '10:45 AM'
  },
  {
    id: '#ORD-1046',
    date: '03 Apr 2026',
    time: '10:45 AM',
    type: 'Dine-In',
    detail: 'Table T12',
    customer: 'John D.',
    customerPhone: '+91 91234 56789',
    amount: 528,
    status: 'Preparing',
    paymentMethod: 'UPI',
    items: [
      { name: 'Pepperoni Pizza (8")', quantity: 1, price: 399, note: 'Extra cheese' },
      { name: 'Crispy French Fries', quantity: 1, price: 129 }
    ],
    acceptedAt: '10:45 AM',
    preparingAt: '10:48 AM'
  },
  {
    id: '#ORD-1044',
    date: '03 Apr 2026',
    time: '10:30 AM',
    type: 'Delivery',
    detail: 'UberEats',
    customer: 'Sarah W.',
    customerPhone: '+91 99887 76655',
    deliveryCharges: 40,
    amount: 627,
    status: 'Ready',
    paymentMethod: 'Card',
    items: [
      { name: 'Spicy Chicken Wrap', quantity: 2, price: 199 },
      { name: 'Crispy French Fries', quantity: 1, price: 129 },
      { name: 'Butter Croissant', quantity: 1, price: 100 }
    ],
    addressLabel: 'Home',
    deliveryHouseBlock: '123, Palm Grove',
    deliveryLandmark: 'Near Central Park',
    deliveryStreet: 'MG Road',
    deliveryLocality: 'Indiranagar',
    deliveryCityPinCode: '560038',
    acceptedAt: '10:30 AM',
    preparingAt: '10:32 AM',
    readyAt: '10:45 AM'
  },
  {
    id: '#ORD-1043',
    date: '03 Apr 2026',
    time: '10:25 AM',
    type: 'Takeaway',
    detail: 'Personal',
    customer: 'Mike R.',
    amount: 249,
    status: 'Ready',
    paymentMethod: 'Cash',
    items: [
      { name: 'Classic Cheeseburger', quantity: 1, price: 249 }
    ],
    acceptedAt: '10:25 AM',
    preparingAt: '10:28 AM',
    readyAt: '10:38 AM'
  }
]

const SERVICE_MODES = ['Dine-in', 'Takeaway', 'Delivery']

const Orders: React.FC = () => {
  const navigate = useNavigate()
  const userMenuRef = useRef<HTMLDivElement>(null)
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS)
  const [selectedOrderId, setSelectedOrderId] = useState<string>('#ORD-1045')
  const [activeTab, setActiveTab] = useState<'Active' | 'Completed' | 'Cancelled'>('Active')
  const [filterType, setFilterType] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileView, setIsMobileView] = useState(false)
  const [showDetailOnMobile, setShowDetailOnMobile] = useState(false)
  const [serviceMode, setServiceMode] = useState<string>('Dine-in')

  // Modal States
  // Removed isNewOrderModalOpen - will navigate to BillingPOS instead
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)

  // Dropdown States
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
  React.useEffect(() => {
    const checkMobile = () => setIsMobileView(window.innerWidth < 1024)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const filteredOrders = useMemo(() => {
    const filtered = orders.filter(order => {
      if (activeTab === 'Active' && (order.status === 'Served' || order.status === 'Cancelled')) return false
      if (activeTab === 'Completed' && order.status !== 'Served') return false
      if (activeTab === 'Cancelled' && order.status !== 'Cancelled') return false
      if (filterType !== 'All' && order.type !== filterType) return false
      if (searchQuery) {
        const query = searchQuery.toLowerCase().trim()
        const matchesId = order.id.toLowerCase().includes(query)
        const matchesCustomer = order.customer.toLowerCase().includes(query)
        const matchesDetail = order.detail?.toLowerCase().includes(query)
        const matchesPhone = order.customerPhone?.replace(/\s/g, '').includes(query.replace(/\s/g, ''))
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
  }, [orders, activeTab, filterType, searchQuery])

  const selectedOrder = orders.find(o => o.id === selectedOrderId) || filteredOrders[0]

  const handleUpdateStatus = (id: string, newStatus: Order['status']) => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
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
    const cleanPhone = formData.customerPhone.replace(/\D/g, '')
    if (cleanPhone.length < 10) {
      alert("Please enter a valid 10-digit phone number.")
      return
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

  return (
    <div className="db-page" style={{ height: '100vh', overflow: 'hidden', padding: '24px 32px', display: 'flex', flexDirection: 'column' }}>

      {/* ── Header (Synced with BillingPOS) ── */}
      <div className="pos-header" style={{ flexShrink: 0 }}>
        <div className="pos-header-left">
          <h1 className="pos-title">Order Management</h1>
          <div className="pos-online-badge">
            <span className="pos-online-dot" />
            ONLINE & SYNCED
          </div>
        </div>

        <div className="pos-header-right">
          <button className="pos-bell-btn" type="button" aria-label="Notifications">
            <Bell size={18} />
          </button>
          <div className="pos-user-menu-wrap" ref={userMenuRef}>
            <button
              className="pos-user-pill"
              type="button"
              onClick={() => setShowUserMenu((prev) => !prev)}
            >
              <div className="pos-user-avatar">SJ</div>
              <div className="pos-user-info">
                <div className="pos-user-name">Sarah Jenkins</div>
                <div className="pos-user-role">Manager · Main Branch</div>
              </div>
              <ChevronDown size={16} />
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

      {/* Action Sub Header */}
      <div className="orders-sub-header responsive-sub-header" style={{ paddingLeft: 0, paddingRight: 0, background: 'transparent', flexShrink: 0 }}>
        <div className="tab-group-container">
          <div className="tab-group">
            {(['Active', 'Completed', 'Cancelled'] as const).map(t => (
              <button
                key={t}
                className={`tab-btn ${activeTab === t ? 'active' : ''}`}
                onClick={() => setActiveTab(t)}
              >
                {t} Orders ({t === 'Active' ? orders.filter(o => o.status !== 'Served' && o.status !== 'Cancelled').length : t === 'Completed' ? orders.filter(o => o.status === 'Served').length : orders.filter(o => o.status === 'Cancelled').length})
              </button>
            ))}
          </div>
        </div>

        <div className="sub-header-actions" style={{ marginLeft: 'auto', display: 'flex', gap: '16px' }}>
          {/* Search Bar (Synced Style) */}
          <div className="pos-search-wrap" style={{ width: '320px', background: '#fff', border: '1px solid #e2e8f0' }}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Search orders, customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button className="new-order-btn" onClick={handleNewOrderClick}>
            <Plus size={18} strokeWidth={2.5} />
            <span className="btn-text">New Order</span>
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <main className={`orders-content ${isMobileView ? 'mobile' : ''}`} style={{ paddingLeft: 0, paddingRight: 0, paddingBottom: isMobileView ? 0 : '24px', flex: 1, overflow: 'hidden' }}>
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
            {filteredOrders.length > 0 ? (
              filteredOrders.map(order => (
                <div
                  key={order.id}
                  className={`order-card ${selectedOrderId === order.id ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedOrderId(order.id)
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
                      <span className="order-card-price">₹{order.amount}</span>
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
                            <span className="price-val">₹{item.price}</span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <span className="total-val">₹{item.quantity * item.price}</span>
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
                    <p className="kot-title">KITCHEN ORDER TICKET</p>
                    <div className="kot-meta-grid">
                      <div><strong>Order:</strong> {selectedOrder.id}</div>
                      <div><strong>Type:</strong> {selectedOrder.type}</div>
                      <div><strong>Date:</strong> {selectedOrder.date}</div>
                      <div><strong>Time:</strong> {selectedOrder.time}</div>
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
                          <td className="kot-price">₹{item.price}</td>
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
                      <span>Total MRP</span>
                      <strong>₹{selectedOrder.amount.toFixed(2)}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span>GST (5%)</span>
                      <strong>₹{(selectedOrder.amount * 0.05).toFixed(2)}</strong>
                    </div>
                    {selectedOrder.type === 'Delivery' && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span>Delivery Charges</span>
                        <strong>₹{(selectedOrder.deliveryCharges || 0).toFixed(2)}</strong>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #000', fontSize: '16px' }}>
                      <strong>Total Bill</strong>
                      <strong>₹{(selectedOrder.amount * 1.05 + (selectedOrder.type === 'Delivery' ? (selectedOrder.deliveryCharges || 0) : 0)).toFixed(2)}</strong>
                    </div>

                    <div style={{ marginTop: '12px', borderTop: '1px solid #eee', paddingTop: '8px', fontSize: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <span>Payment Method:</span>
                        <strong>{selectedOrder.paymentMethod}</strong>
                      </div>
                      {selectedOrder.paymentMethod === 'Split' && selectedOrder.paymentSplit && selectedOrder.paymentSplit.map((split, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginLeft: '12px', opacity: 0.8 }}>
                          <span>- {split.method}:</span>
                          <span>₹{split.amount.toFixed(2)}</span>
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
              Select an order to view details
            </div>
          )}
        </div>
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

                <div className="db-form-group" style={{ marginBottom: '16px' }}>
                  <label className="db-form-label">Payment Method</label>
                  <select
                    className="db-form-input"
                    value={formData.paymentMethod}
                    onChange={e => setFormData({ ...formData, paymentMethod: e.target.value as Order['paymentMethod'] })}
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Split">Split</option>
                  </select>
                </div>

                {(formData.type === 'Delivery' || formData.paymentMethod === 'UPI' || formData.paymentMethod === 'Split') && (
                  <div className="db-form-group" style={{ marginBottom: '16px' }}>
                    <label className="db-form-label">Phone Number {formData.paymentMethod === 'UPI' ? '(Required for UPI)' : ''}</label>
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
                  {(selectedOrder.type === 'Delivery' || selectedOrder.paymentMethod === 'UPI' || selectedOrder.paymentMethod === 'Split') && (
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
                <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>Timeline & Status</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', padding: '0 4px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Order Placed</span>
                    <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>{selectedOrder.date} at {selectedOrder.time}</strong>
                  </div>
                  {(selectedOrder.acceptedAt || selectedOrder.time) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>Accepted</span>
                      <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>{selectedOrder.acceptedAt || selectedOrder.time}</strong>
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
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Total MRP</span>
                    <strong style={{ fontSize: '15px', color: '#0f172a' }}>₹{selectedOrder.amount.toFixed(2)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>GST (5%)</span>
                    <strong style={{ fontSize: '15px', color: '#0f172a' }}>₹{(selectedOrder.amount * 0.05).toFixed(2)}</strong>
                  </div>
                  {selectedOrder.type === 'Delivery' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Delivery Charges</span>
                      <strong style={{ fontSize: '15px', color: '#0f172a' }}>₹{(selectedOrder.deliveryCharges || 0).toFixed(2)}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
                    <span style={{ color: '#0f172a', fontWeight: '800', fontSize: '16px' }}>Total Bill</span>
                    <strong style={{ color: '#2563eb', fontWeight: '800', fontSize: '20px' }}>₹{(selectedOrder.amount * 1.05 + (selectedOrder.type === 'Delivery' ? (selectedOrder.deliveryCharges || 0) : 0)).toFixed(2)}</strong>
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
                        {selectedOrder.paymentSplit.map((split, i) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderTop: '1px dashed #f1f5f9' }}>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>{split.method}</span>
                            <strong style={{ fontSize: '13px', color: '#0f172a' }}>₹{split.amount.toFixed(2)}</strong>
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
