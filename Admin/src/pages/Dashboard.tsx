import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { orderService, OrderResponseDto, OrderStatus, OrderType } from '../services/orderService'
import { tableService, TableItem as APITableItem } from '../services/tableService'
import { foodItemService } from '../services/foodItemService'
import { staffService, StaffItem, ShiftItem } from '../services/staffService'
// ---- Types ----
interface Order {
  id: string
  type: 'Dine-In' | 'Delivery' | 'Takeaway'
  typeDetail?: string
  customer: string
  amount: string
  status: string
}

interface TableItem {
  id: string
  state: 'available' | 'occupied' | 'billing'
  seats: number
  seatsUsed: number
  time?: string
  amount?: string
}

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
const QAOrdersIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="1"/>
    <path d="M9 12h6M9 16h4"/>
  </svg>
)
const QAInventoryIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
)
const QAStaffIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
)
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)
// ---- Sub-components ----
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, { bg: string; color: string }> = {
    'Preparing':        { bg: '#FFF7ED', color: '#C2570A' },
    'Ready for Pickup': { bg: '#F0FDF4', color: '#16A34A' },
    'Completed':        { bg: '#F0FDF4', color: '#15803D' },
    'Paid':             { bg: '#EFF6FF', color: '#2563EB' },
    'Cancelled':        { bg: '#FEF2F2', color: '#DC2626' },
  }
  const s = styles[status] || { bg: '#F1F5F9', color: '#475569' }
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

const Sparkline: React.FC<{ data: number[] }> = ({ data }) => {
  if (!data || data.length === 0) return null
  const max = Math.max(...data, 1)
  const width = 100
  const height = 30
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - (val / max) * height
    return `${x},${y}`
  }).join(' ')

  return (
    <svg viewBox={`0 -5 ${width} ${height + 10}`} style={{ width: '100%', height: '40px', marginTop: 'auto', overflow: 'visible' }}>
      <polyline
        fill="none"
        stroke="#0F6BDC"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      {data.length > 0 && (
        <circle cx={width} cy={height - (data[data.length - 1] / max) * height} r="3" fill="#0F6BDC" />
      )}
    </svg>
  )
}

// ---- Main Dashboard ----
const Dashboard: React.FC = () => {
  const navigate = useNavigate()

  // Data States
  const [orders, setOrders] = useState<Order[]>([])
  const [tables, setTables] = useState<TableItem[]>([])
  const [notifications, setNotifications] = useState<string[]>([])
  const [stats, setStats] = useState({ grossSales: 0, totalOrders: 0, avgOrderValue: 0, onlineOrders: 0, lowStock: 0 })
  
  // New Widget States
  const [topItems, setTopItems] = useState<{name: string, qty: number}[]>([])
  const [activeStaff, setActiveStaff] = useState<StaffItem[]>([])
  const [lowStockItems, setLowStockItems] = useState<any[]>([])
  const [hourlySales, setHourlySales] = useState<number[]>([])
  const [activityFeed, setActivityFeed] = useState<{id: string, time: string, msg: string}[]>([])
  // UI States
  const [tab, setTab] = useState<'All' | 'Dine-In' | 'Takeaway' | 'Delivery'>('All')
  const [filterMode, setFilterMode] = useState<'Today' | 'Yesterday' | 'Last 7 Days'>('Today')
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
    const rawName = user?.name || user?.username || user?.email || 'Admin'
    return {
      name: rawName.toLowerCase() === 'admin2026@gmail.com' ? 'Admin' : rawName,
      role: (user?.role || 'ADMIN').toUpperCase(),
      email: user?.email || 'admin@gmail.com',
    }
  })
  const [editProfileData, setEditProfileData] = useState(profileData)

  // Form entries
  const [customerName, setCustomerName] = useState('')
  const [orderAmount, setOrderAmount] = useState('')

  useEffect(() => {
    fetchDashboardData(filterMode)
  }, [filterMode])

  const fetchDashboardData = async (mode: 'Today' | 'Yesterday' | 'Last 7 Days') => {
    try {
      // 1. Fetch Orders
      let ordersRes
      if (mode === 'Today') {
        ordersRes = await orderService.getTodaysOrders()
      } else {
        ordersRes = await orderService.getAllOrders()
      }
      
      let rawOrders: OrderResponseDto[] = []
      if (ordersRes && ordersRes.data) {
        rawOrders = Array.isArray(ordersRes.data) ? ordersRes.data : []
      } else if (Array.isArray(ordersRes)) {
        rawOrders = ordersRes as unknown as OrderResponseDto[]
      }

      if (mode === 'Yesterday') {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yStr = yesterday.toDateString();
        rawOrders = rawOrders.filter(o => o.createdAt && new Date(o.createdAt).toDateString() === yStr)
      } else if (mode === 'Last 7 Days') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        rawOrders = rawOrders.filter(o => o.createdAt && new Date(o.createdAt) >= weekAgo)
      }

      // 2. Fetch Tables
      const tablesRes = await tableService.getAllTables()
      let rawTables: APITableItem[] = []
      if (tablesRes && tablesRes.data) {
        rawTables = Array.isArray(tablesRes.data) ? tablesRes.data : []
      } else if (Array.isArray(tablesRes)) {
        rawTables = tablesRes as unknown as APITableItem[]
      }

      // 3. Fetch Food Items
      const foodRes = await foodItemService.getAllFoodItems()
      let rawFood: any[] = []
      if (foodRes && foodRes.data) {
        rawFood = Array.isArray(foodRes.data) ? foodRes.data : []
      }

      // Calculate Stats
      let grossSales = 0
      let onlineOrders = 0
      const itemCounts: Record<string, number> = {}
      const hourlyData = new Array(24).fill(0)
      
      const mappedOrders: Order[] = rawOrders.map(o => {
        if (o.status !== 'CANCEL' && o.status !== 'REJECTED') {
          grossSales += o.totalAmount || 0
          
          // Top items computation
          o.orderItems?.forEach(item => {
            itemCounts[item.foodName] = (itemCounts[item.foodName] || 0) + item.quantity
          })
          
          // Hourly sales computation
          if (o.createdAt) {
             const date = new Date(o.createdAt)
             if (date.toDateString() === new Date().toDateString()) {
                hourlyData[date.getHours()] += o.totalAmount || 0
             }
          }
        }
        if (o.orderType === OrderType.DELIVERY || o.orderType === OrderType.TAKEAWAY) {
          onlineOrders++
        }
        
        let displayStatus = o.status as string
        if (o.status === 'ACCEPTED' || o.status === 'PREPARING') displayStatus = 'Preparing'
        else if (o.status === 'READY') displayStatus = 'Ready for Pickup'
        else if (o.status === 'SERVED') displayStatus = 'Paid'
        else if (o.status === 'CANCEL' || o.status === 'REJECTED') displayStatus = 'Cancelled'

        return {
          id: `#ORD-${o.orderId}`,
          type: o.orderType === OrderType.DINE_IN ? 'Dine-In' : o.orderType === OrderType.DELIVERY ? 'Delivery' : 'Takeaway',
          typeDetail: o.orderType === OrderType.DELIVERY ? o.addressLabel || 'Home' : '',
          customer: o.tableName || o.name || 'Walk-in',
          amount: `₹${(o.totalAmount || 0).toFixed(2)}`,
          status: displayStatus
        }
      })
      
      // Sort orders descending
      mappedOrders.sort((a, b) => parseInt(b.id.replace('#ORD-', '')) - parseInt(a.id.replace('#ORD-', '')))

      const totalOrders = rawOrders.length
      const avgOrderValue = totalOrders > 0 ? (grossSales / totalOrders) : 0
      const lowStockList = rawFood.filter(f => f.stock <= 5)
      const lowStock = lowStockList.length

      setStats({ grossSales, totalOrders, avgOrderValue, onlineOrders, lowStock })
      setOrders(mappedOrders)
      setLowStockItems(lowStockList)
      setHourlySales(hourlyData)

      const sortedTop = Object.entries(itemCounts)
        .map(([name, qty]) => ({ name, qty }))
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 5)
      setTopItems(sortedTop)

      // Fetch Staff & Shifts
      try {
        const staffRes = await staffService.getAllStaff()
        const shiftsRes = await staffService.getAllShifts()
        let rawStaff: StaffItem[] = []
        let rawShifts: ShiftItem[] = []
        if (staffRes && staffRes.data) rawStaff = staffRes.data
        if (shiftsRes && shiftsRes.data) rawShifts = shiftsRes.data
        
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        const todayStr = dayNames[new Date().getDay()]
        const todayShifts = rawShifts.filter(s => s.shiftDay === todayStr)
        const staffOnShift = rawStaff.filter(st => todayShifts.some(sh => sh.staffName === st.name))
        setActiveStaff(staffOnShift.length > 0 ? staffOnShift : rawStaff.slice(0, 3)) // Fallback if no shifts
      } catch (e) {
        console.error('Failed to fetch staff data', e)
      }

      // Activity Feed (mocked from real recent orders)
      const feed = mappedOrders.slice(0, 6).map(o => {
        let action = 'placed a new order'
        if (o.status === 'Paid') action = 'paid their bill'
        else if (o.status === 'Ready for Pickup') action = 'order is ready'
        else if (o.status === 'Cancelled') action = 'order was cancelled'
        return {
          id: o.id,
          time: 'Just now',
          msg: `${o.customer} ${action} (${o.amount})`
        }
      })
      setActivityFeed(feed)

      // Map Tables
      const mappedTables: TableItem[] = rawTables.map(t => {
        const tableOrders = rawOrders.filter(o => o.tableName === t.tableName && o.status !== 'CANCEL' && o.status !== 'REJECTED' && o.status !== 'SERVED')
        const isBilling = rawOrders.some(o => o.tableName === t.tableName && o.status === 'SERVED')
        
        let state: 'available' | 'occupied' | 'billing' = 'available'
        let amountStr: string | undefined = undefined
        
        if (isBilling) {
          state = 'billing'
          const billingOrder = rawOrders.find(o => o.tableName === t.tableName && o.status === 'SERVED')
          if (billingOrder) amountStr = `₹${billingOrder.totalAmount.toFixed(2)}`
        } else if (tableOrders.length > 0) {
          state = 'occupied'
        }
        
        return {
          id: t.tableName,
          state,
          seats: 4,
          seatsUsed: state === 'occupied' ? 2 : state === 'billing' ? 4 : 0,
          amount: amountStr
        }
      })
      setTables(mappedTables)

      // Notifications
      const newNotifs: string[] = []
      if (lowStock > 0) newNotifs.push(`${lowStock} items are low on stock!`)
      if (mappedOrders.length > 0) newNotifs.push(`New order: ${mappedOrders[0].id}`)
      setNotifications(newNotifs)
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      showNotification('Failed to sync data')
    }
  }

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
              <div className="db-user-avatar" style={{ backgroundColor: '#2563EB', color: '#fff' }}>{profileData.name.slice(0, 2).toUpperCase()}</div>
              <div className="db-user-info">
                <div className="db-user-name">{profileData.name}</div>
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
      <div className="db-subheader" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
        <div className="db-dropdown-container">
          <div className="db-date-picker" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="db-date-text" style={{ fontWeight: 600, color: '#334155' }}>
              {filterMode === 'Today' 
                ? new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                : filterMode}
            </span>
            <button className="db-date-btn" onClick={() => setIsCalendarOpen(!isCalendarOpen)}>
              <CalendarIcon />
            </button>
          </div>
          {isCalendarOpen && (
            <div className="db-dropdown-menu">
              <div className="db-dropdown-header">Select Range</div>
              <button 
                className="db-dropdown-item" 
                onClick={() => { 
                  setIsCalendarOpen(false); 
                  setFilterMode('Today'); 
                }}
              >
                Today
              </button>
              <button 
                className="db-dropdown-item" 
                onClick={() => { 
                  setIsCalendarOpen(false); 
                  setFilterMode('Yesterday'); 
                }}
              >
                Yesterday
              </button>
              <button 
                className="db-dropdown-item" 
                onClick={() => { 
                  setIsCalendarOpen(false); 
                  setFilterMode('Last 7 Days'); 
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
          <div className="db-stat-value">₹{stats.grossSales.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>
        {/* Total Orders */}
        <div className="db-stat-card">
          <div className="db-stat-top">
            <span className="db-stat-label">Total Orders</span>
            <span className="db-stat-icon"><ClipboardIcon /></span>
          </div>
          <div className="db-stat-value">{stats.totalOrders}</div>
        </div>
        {/* Avg Order Value */}
        <div className="db-stat-card">
          <div className="db-stat-top">
            <span className="db-stat-label">Avg. Order Value</span>
            <span className="db-stat-icon"><CircleInfoIcon /></span>
          </div>
          <div className="db-stat-value">₹{stats.avgOrderValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>
        {/* Online Orders */}
        <div className="db-stat-card">
          <div className="db-stat-top">
            <span className="db-stat-label">Online Orders</span>
            <span className="db-stat-icon"><GlobeIcon /></span>
          </div>
          <div className="db-stat-value">{stats.onlineOrders}</div>
        </div>
        {/* Low Stock Alert */}
        <div className="db-stat-card db-stat-card--alert">
          <div className="db-stat-top">
            <span className="db-stat-label">Low Stock Alert</span>
            <span className="db-stat-icon--alert"><AlertTriangleIcon /></span>
          </div>
          <div className="db-stat-value">{stats.lowStock}</div>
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

        {/* Right column */}
        <div className="db-right-col">
          {/* Quick Actions */}
          <div className="db-orders-card" style={{ padding: '24px' }}>
            <h2 className="db-section-title" style={{ marginBottom: '16px' }}>Quick Actions</h2>
            <div className="db-qa-grid" style={{ marginTop: 0 }}>
              <button className="db-qa-btn" type="button" onClick={() => navigate('/dashboard/orders')} style={{ aspectRatio: '1', padding: 0 }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <QAOrdersIcon />
                </div>
                <span>Orders</span>
              </button>
              <button className="db-qa-btn" type="button" onClick={() => navigate('/dashboard/inventory')} style={{ aspectRatio: '1', padding: 0 }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <QAInventoryIcon />
                </div>
                <span>Inventory</span>
              </button>
              <button className="db-qa-btn" type="button" onClick={() => navigate('/dashboard/staff')} style={{ aspectRatio: '1', padding: 0 }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <QAStaffIcon />
                </div>
                <span>Staff</span>
              </button>
              <button className="db-qa-btn db-qa-primary" type="button" onClick={() => navigate('/dashboard/billing-pos')} style={{ aspectRatio: '1', padding: 0 }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="2" width="16" height="20" rx="2" ry="2"/>
                    <line x1="12" y1="18" x2="12.01" y2="18"/>
                    <path d="M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01"/>
                  </svg>
                </div>
                <span>Billing</span>
              </button>
            </div>
          </div>

          {/* Top Selling Items */}
          <div className="db-orders-card" style={{ padding: '24px' }}>
            <h2 className="db-section-title" style={{ marginBottom: '16px' }}>Top Selling Items</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {topItems.length > 0 ? topItems.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, color: '#334155' }}>{item.name}</span>
                  <span style={{ fontWeight: 800, color: '#0F6BDC', background: '#eff6ff', padding: '4px 10px', borderRadius: '8px' }}>{item.qty}</span>
                </div>
              )) : (
                <div style={{ color: '#94a3b8', fontSize: '13px' }}>No sales data today yet.</div>
              )}
            </div>
          </div>

          {/* Low Stock Detailed */}
          {lowStockItems.length > 0 && (
            <div className="db-orders-card" style={{ padding: '24px', borderLeft: '4px solid #ef4444' }}>
              <h2 className="db-section-title" style={{ marginBottom: '16px', color: '#dc2626' }}>Low Stock Alert</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {lowStockItems.slice(0, 4).map(item => (
                  <div key={item.foodItemId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, color: '#334155' }}>{item.name}</span>
                    <span style={{ fontWeight: 800, color: '#ef4444' }}>{item.stock} left</span>
                  </div>
                ))}
                {lowStockItems.length > 4 && (
                  <button className="db-view-inv-btn" onClick={() => navigate('/dashboard/inventory')} style={{ marginTop: '8px' }}>
                    + {lowStockItems.length - 4} more items...
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Live Activity Feed */}
          <div className="db-orders-card" style={{ padding: '24px' }}>
            <h2 className="db-section-title" style={{ marginBottom: '16px' }}>Live Activity</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
              <div style={{ position: 'absolute', left: '7px', top: '10px', bottom: '10px', width: '2px', background: '#f1f5f9' }} />
              {activityFeed.map((event, idx) => (
                <div key={event.id} style={{ display: 'flex', gap: '12px', position: 'relative', zIndex: 1 }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#0F6BDC', border: '3px solid #fff', flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <span style={{ fontSize: '13px', color: '#334155', fontWeight: 600, lineHeight: 1.4 }}>{event.msg}</span>
                    <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700 }}>{event.time}</span>
                  </div>
                </div>
              ))}
              {activityFeed.length === 0 && <div style={{ color: '#94a3b8', fontSize: '13px', marginLeft: '24px' }}>No recent activity.</div>}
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
