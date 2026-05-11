import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'// ---- Types ----
interface Order {
  id: string
  type: 'Dine-In' | 'Delivery' | 'Takeaway'
  typeDetail?: string
  customer: string
  amount: string
  status: 'Preparing' | 'Ready for Pickup' | 'Completed' | 'Paid'
}

interface TableItem {
  id: string
  state: 'available' | 'occupied' | 'billing'
  seats: number
  seatsUsed: number
  time?: string
  amount?: string
}

// ---- Mock Data ----
const ORDERS: Order[] = [
  { id: '#ORD-1042', type: 'Dine-In',   customer: 'Table 04',  amount: '₹45.00',  status: 'Preparing' },
  { id: '#ORD-1041', type: 'Delivery',  typeDetail: 'UberEats', customer: 'Mike R.',  amount: '₹32.50',  status: 'Ready for Pickup' },
  { id: '#ORD-1040', type: 'Takeaway',  customer: 'Walk-in',   amount: '₹18.00',  status: 'Completed' },
  { id: '#ORD-1039', type: 'Dine-In',   customer: 'Table 12',  amount: '₹112.00', status: 'Paid' },
  { id: '#ORD-1038', type: 'Delivery',  typeDetail: 'DoorDash', customer: 'Sarah W.', amount: '₹42.80',  status: 'Preparing' },
]

const TABLES: TableItem[] = [
  { id: 'T-01', state: 'occupied',  seats: 4, seatsUsed: 2, time: '45m' },
  { id: 'T-02', state: 'available', seats: 4, seatsUsed: 0 },
  { id: 'T-03', state: 'billing',   seats: 4, seatsUsed: 4, amount: '₹84.50' },
  { id: 'T-04', state: 'occupied',  seats: 6, seatsUsed: 6, time: '1h 15m' },
]

// ---- SVG Icons ----
const SettingsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.36.52.86.88 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
)
const BellIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
)
const ChevronDownIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
)
const CalendarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)
const TrendUpIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
    <polyline points="17 6 23 6 23 12"/>
  </svg>
)
const RupeeIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3h12M6 8h12M14.5 21L6 13h4c6 0 6-10 0-10"/>
  </svg>
)
const ClipboardIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="1"/>
    <path d="M9 12h6M9 16h4"/>
  </svg>
)
const CircleInfoIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)
const GlobeIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="2" y1="12" x2="22" y2="12"/>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
)
const AlertTriangleIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)
const DineInTypeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 11l19-9-9 19-2-8-8-2z"/>
  </svg>
)
const DeliveryTypeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="2"/>
    <path d="M16 8h4l3 3v5h-7V8z"/>
    <circle cx="5.5" cy="18.5" r="2.5"/>
    <circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
)
const TakeawayTypeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 0 1-8 0"/>
  </svg>
)
const UsersIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
)
const ExpandIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 3 21 3 21 9"/>
    <polyline points="9 21 3 21 3 15"/>
    <line x1="21" y1="3" x2="14" y2="10"/>
    <line x1="3" y1="21" x2="10" y2="14"/>
  </svg>
)

// Quick Action Icons
const QADineInIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 11l19-9-9 19-2-8-8-2z"/>
  </svg>
)
const QATakeawayIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 0 1-8 0"/>
  </svg>
)
const QADeliveryIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="2"/>
    <path d="M16 8h4l3 3v5h-7V8z"/>
    <circle cx="5.5" cy="18.5" r="2.5"/>
    <circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
)
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)
// ---- Sub-components ----
const StatusBadge: React.FC<{ status: Order['status'] }> = ({ status }) => {
  const styles: Record<Order['status'], { bg: string; color: string }> = {
    'Preparing':        { bg: '#FFF7ED', color: '#C2570A' },
    'Ready for Pickup': { bg: '#F0FDF4', color: '#16A34A' },
    'Completed':        { bg: '#F0FDF4', color: '#15803D' },
    'Paid':             { bg: '#EFF6FF', color: '#2563EB' },
  }
  const s = styles[status]
  return (
    <span className="db-badge" style={{ background: s.bg, color: s.color }}>
      {status}
    </span>
  )
}

const OrderTypeCell: React.FC<{ order: Order }> = ({ order }) => {
  const icon = order.type === 'Dine-In' ? <DineInTypeIcon /> : order.type === 'Delivery' ? <DeliveryTypeIcon /> : <TakeawayTypeIcon />
  const label = order.typeDetail ? `${order.type} (${order.typeDetail})` : order.type
  return (
    <span className="db-type-cell">
      {icon}
      {label}
    </span>
  )
}

// ---- Main Dashboard ----
const Dashboard: React.FC = () => {
  const navigate = useNavigate()

  // Data States
  const [orders, setOrders] = useState<Order[]>(ORDERS)
  const [tables, setTables] = useState<TableItem[]>(TABLES)
  const [notifications, setNotifications] = useState<string[]>([
    'Low stock: Fresh Tomatoes',
    'Table 04 requested the bill',
    'New Delivery Order: #ORD-1043'
  ])

  // UI States
  const [tab, setTab] = useState<'All' | 'Dine-In' | 'Takeaway' | 'Delivery'>('All')
  const [dateStr, setDateStr] = useState('')
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null)
  
  const [isBellMenuOpen, setIsBellMenuOpen] = useState(false)
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  
  // Modals
  const [activeModal, setActiveModal] = useState<'none' | 'new_order' | 'table_details' | 'profile'>('none')
  const [modalTypeOptions, setModalTypeOptions] = useState<Order['type']>('Dine-In')
  const [selectedTable, setSelectedTable] = useState<TableItem | null>(null)

  // Profile Data
  const [profileData, setProfileData] = useState(() => {
  const stored = localStorage.getItem('userData')
  const user = stored ? JSON.parse(stored) : null
  return {
    name: user?.email || user?.name || 'Admin',
    role: user?.role || 'Admin',
    email: user?.email || 'admin@gmail.com',
  }
})
  const [editProfileData, setEditProfileData] = useState(profileData)

  // Form entries
  const [customerName, setCustomerName] = useState('')
  const [orderAmount, setOrderAmount] = useState('')

  useEffect(() => {
    const d = new Date()
    setDateStr(d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))
  }, [])

  const filteredOrders = orders.filter(o => {
    if (tab === 'All') return true
    if (tab === 'Dine-In') return o.type === 'Dine-In'
    if (tab === 'Takeaway') return o.type === 'Takeaway'
    if (tab === 'Delivery') return o.type === 'Delivery'
    return true
  })

  const showNotification = (msg: string) => {
    setNotificationMsg(msg)
    setTimeout(() => setNotificationMsg(null), 2500)
  }

  const handleOpenOrderModal = (type: Order['type']) => {
    if (type === 'Dine-In') {
      navigate('/dashboard/billing-pos?mode=Dine-in')
    } else if (type === 'Takeaway') {
      navigate('/dashboard/billing-pos?mode=Takeaway')
    } else if (type === 'Delivery') {
      navigate('/dashboard/billing-pos?mode=Delivery')
    } else {
      setModalTypeOptions(type)
      setCustomerName('')
      setOrderAmount('')
      setActiveModal('new_order')
    }
  }

  const handleAddOrder = () => {
    if (!customerName || !orderAmount) {
      showNotification('Please fill in customer and amount')
      return
    }
    const newOrder: Order = {
      id: `#ORD-${1043 + orders.length}`,
      type: modalTypeOptions,
      customer: customerName,
      amount: orderAmount.startsWith('₹') ? orderAmount : `₹${orderAmount}`,
      status: 'Preparing'
    }
    setOrders([newOrder, ...orders])
    setActiveModal('none')
    showNotification(`${modalTypeOptions} order added successfully!`)
  }

  const handleOpenTableDetails = (t: TableItem) => {
    setSelectedTable(t)
    setActiveModal('table_details')
  }

  const handleChangeTableStatus = (statusTo: TableItem['state']) => {
    if (!selectedTable) return
    setTables(tables.map(t => {
      if (t.id === selectedTable.id) {
        if (statusTo === 'available') {
          return { ...t, state: statusTo, seatsUsed: 0, time: undefined, amount: undefined }
        } else if (statusTo === 'occupied') {
           return { ...t, state: statusTo, seatsUsed: t.seats, time: '0m', amount: undefined }
        } else if (statusTo === 'billing') {
           return { ...t, state: statusTo, amount: '₹' + (Math.random() * 500 + 200).toFixed(2) }
        }
      }
      return t
    }))
    setActiveModal('none')
    showNotification(`Table ${selectedTable.id} is now ${statusTo}`)
  }

  const handleLogout = () => {
    showNotification('Logging out...')
    setTimeout(() => {
      navigate('/')
    }, 800)
  }

  return (
    <div className="db-page">
      {/* Toast */}
      {notificationMsg && (
        <div className="db-toast">{notificationMsg}</div>
      )}

      {/* ── Header ── */}
      <div className="db-header">
        <div className="db-header-left">
          <h1 className="db-title">Dashboard</h1>
          <div className="db-online-badge">
            <span className="db-online-dot" />
            Online &amp; Synced
          </div>
        </div>
        <div className="db-header-right">
          
          <div className="db-dropdown-container">
            <button
              className="db-bell-btn"
              type="button"
              aria-label="Notifications"
              onClick={() => { setIsBellMenuOpen(!isBellMenuOpen); setIsAdminMenuOpen(false); setIsCalendarOpen(false); }}
            >
              <BellIcon />
              {notifications.length > 0 && (
                <span style={{ position: 'absolute', top: 4, right: 4, background: '#ef4444', border: '2px solid #fff', width: 10, height: 10, borderRadius: '50%' }} />
              )}
            </button>
            {isBellMenuOpen && (
              <div className="db-dropdown-menu">
                <div className="db-dropdown-header">
                  Notifications
                  {notifications.length > 0 && (
                    <button className="db-dropdown-clear" onClick={() => setNotifications([])}>Clear</button>
                  )}
                </div>
                {notifications.length > 0 ? (
                  notifications.map((n, idx) => (
                    <div key={idx} className="db-dropdown-item" onClick={() => setIsBellMenuOpen(false)}>{n}</div>
                  ))
                ) : (
                  <div className="db-dropdown-item" style={{ color: '#94a3b8', justifyContent: 'center' }}>No new notifications</div>
                )}
              </div>
            )}
         </div>

          <div className="db-dropdown-container">
            <button
              className="db-bell-btn"
              type="button"
              aria-label="Settings"
              onClick={() => navigate('/dashboard/settings')}
            >
              <SettingsIcon />
            </button>
          </div>

          <div className="db-dropdown-container">
            <div 
              className="db-user-pill" 
              onClick={() => { setIsAdminMenuOpen(!isAdminMenuOpen); setIsBellMenuOpen(false); setIsCalendarOpen(false); }}
            >
              <div className="db-user-avatar" style={{ backgroundColor: '#2563EB', color: '#fff' }}>{profileData.email.slice(0, 2).toUpperCase()}</div>
              <div className="db-user-info">
                <div className="db-user-name">{profileData.email}</div>
                <div className="db-user-role">{profileData.role}</div>
              </div>
              <ChevronDownIcon />
            </div>
            {isAdminMenuOpen && (
              <div className="db-dropdown-menu">

                <button
                  className="db-dropdown-item"
                  onClick={() => {
                    setIsAdminMenuOpen(false)
                    setEditProfileData(profileData)
                    setActiveModal('profile')
                  }}
                >
                  Profile
                </button>

                <button
                  className="db-dropdown-item"
                  onClick={() => {
                    setIsAdminMenuOpen(false)
                    navigate('/dashboard/change-password')
                  }}
                >
                  Change Password
                </button>

                <button
                  className="db-dropdown-item db-dropdown-item--danger"
                  onClick={handleLogout}
                >
                  Logout
                </button>

              </div>
            )}
          </div>

        </div>
      </div>

      {/* ── Date + Date picker ── */}
      <div className="db-subheader">
        <span className="db-date-str">{dateStr}</span>
        <div className="db-dropdown-container">
          <button 
            className="db-date-btn" 
            type="button"
            onClick={() => { setIsCalendarOpen(!isCalendarOpen); setIsBellMenuOpen(false); setIsAdminMenuOpen(false); }}
          >
            <CalendarIcon />
            {dateStr.includes('Today') ? 'Today' : dateStr.split(',')[0]}
            <ChevronDownIcon />
          </button>
          {isCalendarOpen && (
            <div className="db-dropdown-menu">
              <div className="db-dropdown-header">Select Range</div>
              <button 
                className="db-dropdown-item" 
                onClick={() => { 
                  setIsCalendarOpen(false); 
                  setDateStr(new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })); 
                }}
              >
                Today
              </button>
              <button 
                className="db-dropdown-item" 
                onClick={() => { 
                  setIsCalendarOpen(false); 
                  const dt = new Date(); dt.setDate(dt.getDate() - 1);
                  setDateStr(dt.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })); 
                }}
              >
                Yesterday
              </button>
              <button 
                className="db-dropdown-item" 
                onClick={() => { 
                  setIsCalendarOpen(false); 
                  setDateStr('Last 7 Days'); 
                }}
              >
                Last 7 Days
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="db-stats-row">
        {/* Gross Sales */}
        <div className="db-stat-card">
          <div className="db-stat-top">
            <span className="db-stat-label">Gross Sales (Today)</span>
            <span className="db-stat-icon"><RupeeIcon /></span>
          </div>
          <div className="db-stat-value">₹2,85,450</div>
          <div className="db-stat-trend db-trend-up">
            <TrendUpIcon /> +14.5% from yesterday
          </div>
        </div>
        {/* Total Orders */}
        <div className="db-stat-card">
          <div className="db-stat-top">
            <span className="db-stat-label">Total Orders</span>
            <span className="db-stat-icon"><ClipboardIcon /></span>
          </div>
          <div className="db-stat-value">{orders.length + 137}</div>
          <div className="db-stat-trend db-trend-up">
            <TrendUpIcon /> +8% from yesterday
          </div>
        </div>
        {/* Avg Order Value */}
        <div className="db-stat-card">
          <div className="db-stat-top">
            <span className="db-stat-label">Avg. Order Value</span>
            <span className="db-stat-icon"><CircleInfoIcon /></span>
          </div>
          <div className="db-stat-value">₹2,010</div>
          <div className="db-stat-trend db-trend-neutral">— No change</div>
        </div>
        {/* Online Orders */}
        <div className="db-stat-card">
          <div className="db-stat-top">
            <span className="db-stat-label">Online Orders</span>
            <span className="db-stat-icon"><GlobeIcon /></span>
          </div>
          <div className="db-stat-value">38</div>
          <div className="db-stat-trend db-trend-up">
            <TrendUpIcon /> +22% via integrations
          </div>
        </div>
        {/* Low Stock Alert */}
        <div className="db-stat-card db-stat-card--alert">
          <div className="db-stat-top">
            <span className="db-stat-label">Low Stock Alert</span>
            <span className="db-stat-icon--alert"><AlertTriangleIcon /></span>
          </div>
          <div className="db-stat-value">38</div>
          <button
            className="db-view-inv-btn"
            type="button"
            onClick={() => { navigate('/dashboard/inventory') }}
          >
            → View inventory
          </button>
        </div>
      </div>

      {/* ── Main grid ── */}
      <div className="db-main-grid">
        {/* Left column – Table Status + Orders */}
        <div>
          {/* Table Status */}
          <div className="db-ts-card">
            <div className="db-ts-head">
              <h2 className="db-section-title">Table Status</h2>
              <button className="db-ts-expand" type="button" onClick={() => showNotification('Expanding table view…')}>
                <ExpandIcon />
              </button>
            </div>
            <div style={{ padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '6px', marginBottom: '12px', display: 'flex', gap: '16px', fontSize: '13px', lineHeight: '1.5' }}>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#64748b', marginBottom: '4px' }}>Occupied Tables</div>
                <div style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b' }}>{tables.filter(t => t.state === 'occupied' || t.state === 'billing').length}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#64748b', marginBottom: '4px' }}>Occupied (Not Served)</div>
                <div style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b' }}>{tables.filter(t => t.state === 'occupied').length}</div>
              </div>
            </div>
            <div className="db-ts-grid">
              {tables.map(t => (
                <div
                  key={t.id}
                  className={`db-ts-tbl db-ts-tbl--${t.state}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleOpenTableDetails(t)}
                  onKeyDown={e => e.key === 'Enter' && handleOpenTableDetails(t)}
                >
                  <div className="db-ts-tbl-top">
                    <span className="db-ts-tbl-id">{t.id}</span>
                    <span className={`db-ts-status-dot db-ts-status-dot--${t.state}`} />
                  </div>
                  <div className="db-ts-tbl-bottom">
                    <span className="db-ts-seats"><UsersIcon /> {t.seatsUsed}/{t.seats}</span>
                    {t.state === 'billing' && t.amount ? (
                      <span className="db-ts-amount">{t.amount}</span>
                    ) : t.state === 'available' ? (
                      <span className="db-ts-free">Free</span>
                    ) : (
                      <span className="db-ts-time">{t.time}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Orders */}
          <div className="db-orders-card">
            <div className="db-orders-head">
              <h2 className="db-section-title">Active &amp; Recent Orders</h2>
              <div className="db-tab-group">
                {(['All', 'Dine-In', 'Takeaway', 'Delivery'] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    className={`db-tab-btn${tab === t ? ' db-tab-btn--active' : ''}`}
                    onClick={() => setTab(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <table className="db-orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Type</th>
                  <th>Customer / Table</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(o => (
                  <tr key={o.id} className="db-order-row">
                    <td className="db-order-id">{o.id}</td>
                    <td><OrderTypeCell order={o} /></td>
                    <td className="db-order-customer">{o.customer}</td>
                    <td className="db-order-amount">{o.amount}</td>
                    <td><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="db-empty-row" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>No orders found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right column – Quick Actions */}
        <div className="db-right-col">
          {/* Quick Actions */}
          <div className="db-qa-card">
            <h2 className="db-section-title">Quick Actions</h2>
            <div className="db-qa-grid">
              <button className="db-qa-btn" type="button" onClick={() => handleOpenOrderModal('Dine-In')}>
                <QADineInIcon />
                <span>New Dine-In</span>
              </button>
              <button className="db-qa-btn" type="button" onClick={() => handleOpenOrderModal('Takeaway')}>
                <QATakeawayIcon />
                <span>Takeaway</span>
              </button>
              <button className="db-qa-btn" type="button" onClick={() => handleOpenOrderModal('Delivery')}>
                <QADeliveryIcon />
                <span>Delivery</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Modals ── */}
      {activeModal === 'new_order' && (
        <div className="db-modal-overlay" onClick={() => setActiveModal('none')}>
          <div className="db-modal-content" onClick={e => e.stopPropagation()}>
            <div className="db-modal-header">
              <h3 className="db-modal-title">New {modalTypeOptions} Order</h3>
              <button className="db-modal-close" onClick={() => setActiveModal('none')}><CloseIcon /></button>
            </div>
            
            <div className="db-form-group">
              <span className="db-form-label">{modalTypeOptions === 'Dine-In' ? 'Table Number / Name' : 'Customer Name'}</span>
              <input 
                autoFocus 
                type="text" 
                className="db-form-input" 
                placeholder={modalTypeOptions === 'Dine-In' ? 'e.g., Table 05' : 'e.g., John Doe'} 
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
              />
            </div>
            <div className="db-form-group">
              <span className="db-form-label">Estimated Amount</span>
              <input 
                type="text" 
                className="db-form-input" 
                placeholder="0.00" 
                value={orderAmount}
                onChange={e => setOrderAmount(e.target.value)}
              />
            </div>
            
            <div className="db-modal-actions">
              <button className="db-btn db-btn--secondary" onClick={() => setActiveModal('none')}>Cancel</button>
              <button className="db-btn db-btn--primary" onClick={handleAddOrder}>Add Order</button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'table_details' && selectedTable && (
        <div className="db-modal-overlay" onClick={() => setActiveModal('none')}>
          <div className="db-modal-content" onClick={e => e.stopPropagation()}>
            <div className="db-modal-header">
              <h3 className="db-modal-title">Table {selectedTable.id} Details</h3>
              <button className="db-modal-close" onClick={() => setActiveModal('none')}><CloseIcon /></button>
            </div>
            
            <div style={{ marginBottom: 20, color: '#475569', fontSize: 14 }}>
              <p><strong>Current Status:</strong> <span style={{ textTransform: 'capitalize', color: '#0f172a', fontWeight: 700 }}>{selectedTable.state}</span></p>
              <p><strong>Capacity:</strong> {selectedTable.seats} seats</p>
              {selectedTable.state === 'billing' && <p><strong>Bill Amount:</strong> {selectedTable.amount}</p>}
            </div>

            <div className="db-modal-actions" style={{ justifyContent: 'flex-start' }}>
              {selectedTable.state === 'available' && (
                <button className="db-btn db-btn--primary" onClick={() => handleChangeTableStatus('occupied')}>Mark as Occupied</button>
              )}
              {selectedTable.state === 'occupied' && (
                <>
                  <button className="db-btn db-btn--success" onClick={() => handleChangeTableStatus('billing')}>Request Bill</button>
                  <button className="db-btn db-btn--secondary" onClick={() => handleChangeTableStatus('available')}>Clear Table</button>
                </>
              )}
              {selectedTable.state === 'billing' && (
                <button className="db-btn db-btn--success" onClick={() => handleChangeTableStatus('available')}>Payment Received (Clear)</button>
              )}
              <div style={{ flex: 1 }}></div>
              <button className="db-btn db-btn--secondary" onClick={() => setActiveModal('none')}>Close</button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'profile' && (
        <div className="db-modal-overlay" onClick={() => setActiveModal('none')}>
          <div className="db-modal-content" onClick={e => e.stopPropagation()}>
            <div className="db-modal-header">
              <h3 className="db-modal-title">Edit Profile</h3>
              <button className="db-modal-close" onClick={() => setActiveModal('none')}><CloseIcon /></button>
            </div>
            
            <div className="db-form-group">
              <span className="db-form-label">Name</span>
              <input 
                type="text" 
                className="db-form-input" 
                value={editProfileData.name}
                onChange={e => setEditProfileData({ ...editProfileData, name: e.target.value })}
              />
            </div>
            <div className="db-form-group">
              <span className="db-form-label">Role</span>
              <input 
                type="text" 
                className="db-form-input" 
                value={editProfileData.role}
                onChange={e => setEditProfileData({ ...editProfileData, role: e.target.value })}
              />
            </div>
            <div className="db-form-group">
              <span className="db-form-label">Email</span>
              <input 
                type="email" 
                className="db-form-input" 
                value={editProfileData.email}
                onChange={e => setEditProfileData({ ...editProfileData, email: e.target.value })}
              />
            </div>

            <div className="db-modal-actions">
              <button className="db-btn db-btn--secondary" onClick={() => setActiveModal('none')}>Cancel</button>
              <button className="db-btn db-btn--primary" onClick={() => { setProfileData(editProfileData); setActiveModal('none'); showNotification('Profile updated'); }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Dashboard
