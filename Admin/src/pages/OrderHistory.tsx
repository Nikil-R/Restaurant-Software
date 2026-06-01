import React, { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Search,
    Bell,
    ChevronDown,
    Utensils,
    Truck,
    ShoppingBag,
    Clock,
    Printer,
    Download,
    Filter,
    ArrowRight,
    User,
    Phone,
    MapPin,
    CheckCircle2,
    XCircle,
    ChevronRight,
    Info,
    CreditCard,
    Banknote,
    Smartphone,
    Calendar,
    FileText,
    DollarSign,
    Check,
    X,
    Settings
} from 'lucide-react'
import { orderService, OrderResponseDto, OrderType, OrderStatus, PaymentMethod } from '../services/orderService'
import '../styles/orders.css'
import '../styles/dashboard-new.css'

// Custom Icons
const ChefHat = ({ size, color }: any) => <Utensils size={size} color={color} />;
const PackageCheck = ({ size, color }: any) => <ShoppingBag size={size} color={color} />;

// Types
interface OrderItem {
    id: number
    name: string
    quantity: number
    price: number
    mrp: number
    note?: string
}

interface Order {
    id: string
    rawId: number
    date: string
    time: string
    rawCreatedAt: string
    type: 'Dine-In' | 'Takeaway' | 'Delivery'
    detail: string
    customer: string
    customerPhone?: string
    amount: number
    subTotal: number
    totalTax: number
    taxPercentage: number
    discount: number
    status: 'Accepted' | 'Preparing' | 'Ready' | 'Served' | 'Cancelled' | 'Rejected'
    items: OrderItem[]
    paymentMethod: 'Cash' | 'UPI' | 'Card' | 'Split'
    staffName?: string
    acceptedAt?: string
    preparingAt?: string
    readyAt?: string
    servedAt?: string
    cancelledAt?: string
    address?: string
    addressLabel?: string
    cancelledAtStage?: string
}

const OrderHistory: React.FC = () => {
    const navigate = useNavigate()
    const userMenuRef = useRef<HTMLDivElement>(null)
    const [orders, setOrders] = useState<Order[]>([])
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [showUserMenu, setShowUserMenu] = useState(false)
    const [activeFilter, setActiveFilter] = useState<'All' | 'Delivered' | 'Cancelled' | 'Rejected'>('All')
    const [orderTypeFilter, setOrderTypeFilter] = useState<'All' | 'Dine-In' | 'Takeaway' | 'Delivery'>('All')
    const [startDate, setStartDate] = useState<string>(() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })
    const [endDate, setEndDate] = useState<string>(() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })
    const [showFromCalendar, setShowFromCalendar] = useState(false)
    const [showToCalendar, setShowToCalendar] = useState(false)
    const [showFilterDropdown, setShowFilterDropdown] = useState(false)
    const [viewDateFrom, setViewDateFrom] = useState(new Date())
    const [viewDateTo, setViewDateTo] = useState(new Date())

    const fromRef = useRef<HTMLDivElement>(null)
    const toRef = useRef<HTMLDivElement>(null)
    const filterRef = useRef<HTMLDivElement>(null)

    // Calendar Helpers
    const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    // Close dropdowns on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (fromRef.current && !fromRef.current.contains(event.target as Node)) setShowFromCalendar(false)
            if (toRef.current && !toRef.current.contains(event.target as Node)) setShowToCalendar(false)
            if (filterRef.current && !filterRef.current.contains(event.target as Node)) setShowFilterDropdown(false)
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) setShowUserMenu(false)
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const [storedUser] = useState<any>(() => {
        const user = localStorage.getItem('userData') || localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    });

    const rawName = storedUser?.name || storedUser?.username || storedUser?.email || 'Admin'
    const userName = rawName.toLowerCase() === 'admin2026@gmail.com' ? 'Admin' : rawName
    const userRole = (storedUser?.role || 'ADMIN').toUpperCase()
    const userInitials = userName.slice(0, 2).toUpperCase()

    useEffect(() => {
        fetchOrders()
    }, [])

    const fetchOrders = async () => {
        setIsLoading(true)
        try {
            const response = await orderService.getAllOrders()
            if (response.success && response.data) {
                const mappedOrders: Order[] = response.data.map((bo: OrderResponseDto): Order => {
                    const createdAt = new Date(bo.createdAt)
                    return {
                        id: `#ORD-${bo.orderId}`,
                        rawId: bo.orderId,
                        date: createdAt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
                        time: createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
                        rawCreatedAt: bo.createdAt,
                        type: bo.orderType === OrderType.DINE_IN ? 'Dine-In' : bo.orderType === OrderType.TAKEAWAY ? 'Takeaway' : 'Delivery',
                        detail: bo.tableName || bo.areaName || 'Main Hall',
                        customer: bo.name || 'Walk-in Customer',
                        customerPhone: bo.phoneNumber,
                        amount: bo.totalAmount,
                        subTotal: bo.subTotal,
                        totalTax: bo.totalTax,
                        taxPercentage: bo.taxPercentage,
                        discount: bo.discount,
                        status: mapStatus(bo.status),
                        items: bo.orderItems.map(item => ({
                            id: item.foodItemId,
                            name: item.foodName,
                            quantity: item.quantity,
                            price: item.foodItemPrice,
                            mrp: item.foodItemPrice * (1 + (bo.taxPercentage || 0) / 100),
                        })),
                        paymentMethod: mapPaymentMethod(bo.paymentMethod),
                        staffName: (bo as any).staffName || 'Admin',
                        address: bo.houseNo ? `${bo.houseNo}, ${bo.street || ''}, ${bo.areaName || ''}${bo.pincode ? ` - ${bo.pincode}` : ''}` : undefined,
                        addressLabel: bo.addressLabel,
                    }
                })
                setOrders(mappedOrders)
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
            case OrderStatus.REJECTED: return 'Rejected'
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

    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                order.customer.toLowerCase().includes(searchQuery.toLowerCase())

            const matchesStatus = activeFilter === 'All' ||
                (activeFilter === 'Delivered' && order.status === 'Served') ||
                (activeFilter === 'Cancelled' && order.status === 'Cancelled') ||
                (activeFilter === 'Rejected' && order.status === 'Rejected')

            const matchesType = orderTypeFilter === 'All' || order.type === orderTypeFilter

            const orderDateObj = new Date(order.rawCreatedAt);
            const orderDate = `${orderDateObj.getFullYear()}-${String(orderDateObj.getMonth() + 1).padStart(2, '0')}-${String(orderDateObj.getDate()).padStart(2, '0')}`;
            const matchesDate = (!startDate || orderDate >= startDate) &&
                (!endDate || orderDate <= endDate)

            return matchesSearch && matchesStatus && matchesType && matchesDate
        }).sort((a, b) => new Date(b.rawCreatedAt).getTime() - new Date(a.rawCreatedAt).getTime())
    }, [orders, searchQuery, activeFilter, orderTypeFilter, startDate, endDate])

    const formatDateLabel = (dateStr: string) => {
        if (!dateStr) return 'Select Date'
        return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    }

    const selectedOrder = useMemo(() => orders.find(o => o.id === selectedOrderId), [orders, selectedOrderId])

    const handleExportCSV = () => {
        const headers = ['Order ID', 'Date', 'Time', 'Type', 'Customer', 'Amount', 'Status', 'Payment Method']
        const data = filteredOrders.map(o => [o.id, o.date, o.time, o.type, o.customer, o.amount, o.status, o.paymentMethod])
        const csvContent = [headers, ...data].map(e => e.join(",")).join("\n")
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement("a")
        const url = URL.createObjectURL(blob)
        link.setAttribute("href", url)
        const d = new Date();
        const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        link.setAttribute("download", `order_history_${dateStr}.csv`)
        link.click()
    }


    const formatTime = (timeStr?: string) => {
        if (!timeStr) return ''

        // Handle already formatted time (including lowercase am/pm)
        const upperStr = timeStr.toUpperCase();
        if (upperStr.includes('AM') || upperStr.includes('PM')) return timeStr

        try {
            const date = new Date(timeStr)
            // Check if the date is actually valid
            if (isNaN(date.getTime())) return timeStr

            return date.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            })
        } catch (e) {
            return timeStr
        }
    }

    const handlePrint = (order: Order) => {
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        document.body.appendChild(iframe);

        const html = `
      <html>
        <head>
          <style>
            body { 
              font-family: 'Inter', sans-serif; 
              margin: 0; 
              padding: 0; 
              color: #000; 
              display: flex; 
              justify-content: center; 
              background: #fff;
            }
            .print-container { 
              width: 80mm; 
              max-width: 80mm; 
              padding: 4mm; 
              margin: 0 auto; 
              background: white; 
            }
            .text-center { text-align: center; }
            .restaurant-name { font-size: 24px; font-weight: 800; margin-bottom: 5px; }
            .header-info { font-size: 12px; margin-bottom: 2px; }
            .dashed-line { border-top: 1px dashed #000; margin: 15px 0; }
            .doc-title { font-size: 16px; font-weight: 700; margin: 10px 0; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px; margin-bottom: 15px; }
            .meta-item { display: flex; gap: 5px; }
            .meta-label { font-weight: 700; min-width: 60px; }
            .items-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
            .items-table th { text-align: left; font-size: 12px; border-bottom: 1px solid #000; padding-bottom: 5px; }
            .items-table td { padding: 8px 0; font-size: 13px; }
            .summary { margin-top: 15px; }
            .summary-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 5px; }
            .total-row { border-top: 1.5px solid #000; padding-top: 6px; display: flex; justify-content: space-between; font-size: 18px; font-weight: 800; }
            .footer { margin-top: 20px; text-align: center; font-size: 10px; border-top: 1px dashed #000; padding-top: 10px; }
            @media print { 
              @page { margin: 0; size: 80mm auto; } 
              body { padding: 0; } 
              .print-container { width: 80mm; max-width: 80mm; padding: 4mm; margin: 0 auto; } 
            }
          </style>
        </head>
        <body>
          <div class="print-container">
            <div class="text-center">
              <h1 class="restaurant-name">RestaurantOS</h1>
              <div class="header-info">123 Food Street, Culinary Hub</div>
              <div class="header-info">City, State - 560001</div>
            </div>
            <div class="dashed-line"></div>
            <div class="doc-title text-center">TAX INVOICE</div>
            <div class="dashed-line"></div>
            <div class="meta-grid">
              <div class="meta-item"><span class="meta-label">Order ID:</span> <span>${order.id}</span></div>
              <div class="meta-item"><span class="meta-label">Date:</span> <span>${order.date}</span></div>
              <div class="meta-item"><span class="meta-label">Time:</span> <span>${order.time}</span></div>
              <div class="meta-item"><span class="meta-label">Customer:</span> <span>${order.customer}</span></div>
              <div class="meta-item"><span class="meta-label">Staff:</span> <span>${userName} (${userRole})</span></div>
            </div>
            <table class="items-table">
              <thead><tr><th>QTY</th><th>ITEM</th><th style="text-align: right;">TOTAL</th></tr></thead>
              <tbody>
                ${order.items.map(item => `
                  <tr><td>${item.quantity}</td><td>${item.name}</td><td style="text-align: right;">₹${(item.price * item.quantity).toFixed(2)}</td></tr>
                `).join('')}
              </tbody>
            </table>
            <div class="summary">
              <div class="summary-row"><span>Subtotal</span><span>₹${order.subTotal.toFixed(2)}</span></div>
              <div class="summary-row"><span>Tax</span><span>₹${order.totalTax.toFixed(2)}</span></div>
              ${order.discount > 0 ? `<div class="summary-row"><span>Discount</span><span>-₹${order.discount.toFixed(2)}</span></div>` : ''}
              <div class="total-row"><span>TOTAL</span><span>₹${order.amount.toFixed(2)}</span></div>
            </div>
            <div class="solid-line"></div>
            <div class="meta-item" style="font-size: 11px;">
              <span class="meta-label">Payment:</span>
              <span class="bold">PAID (${(order.paymentMethod || 'CASH').toUpperCase()})</span>
            </div>
            <div class="footer">
              <div style="font-weight: 700;">THANK YOU!</div>
              <div>Visit us again soon 😊</div>
            </div>
          </div>
        </body>
      </html>
    `;

        const doc = iframe.contentWindow?.document || iframe.contentDocument;
        if (!doc) return;
        doc.open();
        doc.write(html);
        doc.close();
        setTimeout(() => {
            if (iframe.contentWindow) {
                iframe.contentWindow.focus();
                iframe.contentWindow.print();
            }
            document.body.removeChild(iframe);
        }, 500);
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Served': return { bg: '#f0fdf4', color: '#16a34a', label: 'DELIVERED' }
            case 'Cancelled': return { bg: '#fef2f2', color: '#dc2626', label: 'CANCELLED' }
            case 'Rejected': return { bg: '#fef2f2', color: '#dc2626', label: 'REJECTED' }
            case 'Preparing': return { bg: '#eff6ff', color: '#2563eb', label: 'PREPARING' }
            case 'Accepted': return { bg: '#fff7ed', color: '#ea580c', label: 'ACCEPTED' }
            default: return { bg: '#f1f5f9', color: '#64748b', label: status.toUpperCase() }
        }
    }

    const getPaymentIcon = (method: string) => {
        switch (method) {
            case 'Cash': return <Banknote size={14} />
            case 'UPI': return <Smartphone size={14} />
            case 'Card': return <CreditCard size={14} />
            default: return <DollarSign size={14} />
        }
    }

    return (
        <div className="db-page" style={{ height: '100vh', overflow: 'hidden' }}>
            {/* Header */}
            <div className="db-header">
                <div className="db-header-left">
                    <h1 className="db-title">Order History</h1>
                    <div className="db-online-badge">
                        <span className="db-online-dot" />
                        RECORDS SYNCED
                    </div>
                </div>

                <div className="db-header-right" style={{ gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '12px' }}>

                        {/* From Date Picker */}
                        <div style={{ position: 'relative' }} ref={fromRef}>
                            <button
                                onClick={() => { setShowFromCalendar(!showFromCalendar); setShowToCalendar(false); }}
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', borderRadius: '10px', background: '#fff', border: '1px solid #e2e8f0', color: '#475569', fontWeight: '700', fontSize: '13px', cursor: 'pointer', minWidth: '140px' }}>
                                <Calendar size={14} style={{ color: '#94a3b8' }} /> <span style={{ fontSize: '11px', color: '#94a3b8' }}>From:</span> {formatDateLabel(startDate)} <ChevronDown size={14} />
                            </button>

                            {showFromCalendar && (
                                <div className="db-dropdown-menu" style={{ width: '280px', padding: '16px', left: '0', right: 'auto' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                        <button onClick={() => { const d = new Date(viewDateFrom); d.setMonth(d.getMonth() - 1); setViewDateFrom(d); }} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #f1f5f9', background: '#fff', cursor: 'pointer' }}><ChevronRight size={14} style={{ transform: 'rotate(180deg)' }} /></button>
                                        <span style={{ fontSize: '13px', fontWeight: '800' }}>{viewDateFrom.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</span>
                                        <button onClick={() => { const d = new Date(viewDateFrom); d.setMonth(d.getMonth() + 1); setViewDateFrom(d); }} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #f1f5f9', background: '#fff', cursor: 'pointer' }}><ChevronRight size={14} /></button>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', textAlign: 'center' }}>
                                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(n => <div key={n} style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', padding: '4px' }}>{n}</div>)}
                                        {Array.from({ length: getFirstDayOfMonth(viewDateFrom.getFullYear(), viewDateFrom.getMonth()) }).map((_, i) => <div key={i} />)}
                                        {Array.from({ length: getDaysInMonth(viewDateFrom.getFullYear(), viewDateFrom.getMonth()) }).map((_, i) => {
                                            const day = i + 1;
                                            const dStr = `${viewDateFrom.getFullYear()}-${String(viewDateFrom.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                                            return (
                                                <button key={day} onClick={() => { setStartDate(dStr); setShowFromCalendar(false); }} style={{ padding: '6px 0', borderRadius: '4px', border: 'none', background: dStr === startDate ? '#2563eb' : 'transparent', color: dStr === startDate ? '#fff' : '#475569', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>{day}</button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* To Date Picker */}
                        <div style={{ position: 'relative' }} ref={toRef}>
                            <button
                                onClick={() => { setShowToCalendar(!showToCalendar); setShowFromCalendar(false); }}
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', borderRadius: '10px', background: '#fff', border: '1px solid #e2e8f0', color: '#475569', fontWeight: '700', fontSize: '13px', cursor: 'pointer', minWidth: '140px' }}>
                                <Calendar size={14} style={{ color: '#94a3b8' }} /> <span style={{ fontSize: '11px', color: '#94a3b8' }}>To:</span> {formatDateLabel(endDate)} <ChevronDown size={14} />
                            </button>

                            {showToCalendar && (
                                <div className="db-dropdown-menu" style={{ width: '280px', padding: '16px', left: '0', right: 'auto' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                        <button onClick={() => { const d = new Date(viewDateTo); d.setMonth(d.getMonth() - 1); setViewDateTo(d); }} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #f1f5f9', background: '#fff', cursor: 'pointer' }}><ChevronRight size={14} style={{ transform: 'rotate(180deg)' }} /></button>
                                        <span style={{ fontSize: '13px', fontWeight: '800' }}>{viewDateTo.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</span>
                                        <button onClick={() => { const d = new Date(viewDateTo); d.setMonth(d.getMonth() + 1); setViewDateTo(d); }} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #f1f5f9', background: '#fff', cursor: 'pointer' }}><ChevronRight size={14} /></button>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', textAlign: 'center' }}>
                                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(n => <div key={n} style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', padding: '4px' }}>{n}</div>)}
                                        {Array.from({ length: getFirstDayOfMonth(viewDateTo.getFullYear(), viewDateTo.getMonth()) }).map((_, i) => <div key={i} />)}
                                        {Array.from({ length: getDaysInMonth(viewDateTo.getFullYear(), viewDateTo.getMonth()) }).map((_, i) => {
                                            const day = i + 1;
                                            const dStr = `${viewDateTo.getFullYear()}-${String(viewDateTo.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                                            return (
                                                <button key={day} onClick={() => { setEndDate(dStr); setShowToCalendar(false); }} style={{ padding: '6px 0', borderRadius: '4px', border: 'none', background: dStr === endDate ? '#2563eb' : 'transparent', color: dStr === endDate ? '#fff' : '#475569', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>{day}</button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Filter Dropdown */}
                        <div style={{ position: 'relative' }} ref={filterRef}>
                            <button
                                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '10px', background: '#fff', border: '1px solid #e2e8f0', color: '#475569', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}>
                                <Filter size={16} /> Filter {(activeFilter !== 'All' || orderTypeFilter !== 'All') && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#2563eb' }} />}
                            </button>

                            {showFilterDropdown && (
                                <div className="db-dropdown-menu" style={{ width: '220px', padding: '12px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>Order Status</div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        {['All', 'Delivered', 'Cancelled', 'Rejected'].map(status => (
                                            <button
                                                key={status}
                                                onClick={() => { setActiveFilter(status as any); setShowFilterDropdown(false); }}
                                                style={{ textAlign: 'left', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeFilter === status ? '#f0f7ff' : 'transparent', color: activeFilter === status ? '#2563eb' : '#475569', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                                                {status}
                                            </button>
                                        ))}
                                    </div>
                                    <div style={{ borderTop: '1px solid #f1f5f9', margin: '8px 0' }} />
                                    <div style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>Order Type</div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        {['All', 'Dine-In', 'Takeaway', 'Delivery'].map(type => (
                                            <button
                                                key={type}
                                                onClick={() => { setOrderTypeFilter(type as any); setShowFilterDropdown(false); }}
                                                style={{ textAlign: 'left', padding: '8px 10px', borderRadius: '8px', border: 'none', background: orderTypeFilter === type ? '#f0f7ff' : 'transparent', color: orderTypeFilter === type ? '#2563eb' : '#475569', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleExportCSV}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '10px', background: '#fff', border: '1px solid #e2e8f0', color: '#475569', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}>
                            <Download size={16} /> Download CSV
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

                    <div className="db-dropdown-container" ref={userMenuRef}>
                        <div className="db-user-pill" onClick={() => setShowUserMenu(!showUserMenu)}>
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

            {/* Main Content - Master Detail Layout */}
            <div className="orders-content" style={{ display: 'flex', flex: 1, padding: '24px', gap: '24px', background: '#f8fafc', height: 'calc(100vh - 72px)' }}>

                {/* Left Section - Orders List Panel */}
                <div className="order-list-pane" style={{ width: '400px', background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

                    {/* List Header/Search */}
                    <div style={{ padding: '16px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ position: 'relative', marginBottom: '12px' }}>
                            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={16} />
                            <input
                                type="text"
                                placeholder="Search Order ID or Customer..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ width: '100%', padding: '10px 10px 10px 36px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px', outline: 'none' }}
                            />
                        </div>
                    </div>

                    {/* List Items */}
                    <div style={{ flex: 1, overflowY: 'auto' }} className="custom-scrollbar">
                        {filteredOrders.map(order => {
                            const status = getStatusColor(order.status);
                            return (
                                <div
                                    key={order.id}
                                    onClick={() => setSelectedOrderId(prev => prev === order.id ? null : order.id)}
                                    style={{
                                        padding: '16px 20px',
                                        borderBottom: '1px solid #f1f5f9',
                                        cursor: 'pointer',
                                        background: selectedOrderId === order.id ? '#f0f7ff' : '#fff',
                                        borderLeft: selectedOrderId === order.id ? '4px solid #2563eb' : '4px solid transparent',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span className={`status-tag ${order.status.toLowerCase()}`}>
                                            {status.label}
                                        </span>
                                        <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>{order.time} | {order.date}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>{order.id}</div>
                                            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginTop: '2px' }}>{order.customer}</div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>₹{(order.amount || 0).toFixed(2)}</div>
                                            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700' }}>{order.items.length} items</div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {filteredOrders.length === 0 && (
                            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                                <Clock size={32} style={{ marginBottom: '12px', opacity: 0.3 }} />
                                <div style={{ fontSize: '14px', fontWeight: '600' }}>No orders found</div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Section - Order Details Panel */}
                <div className="order-detail-pane" style={{ flex: 1, background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    {selectedOrder ? (
                        <>
                            {/* Detail Header */}
                            <div style={{ padding: '24px 32px', borderBottom: '1px solid #f1f5f9', background: '#fff' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', marginBottom: '4px' }}>Order Details</h2>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ fontSize: '14px', fontWeight: '700', color: '#2563eb' }}>{selectedOrder.id}</span>
                                            <span style={{ color: '#e2e8f0' }}>|</span>
                                            <span style={{ fontSize: '13px', fontWeight: '600', color: '#64748b' }}>{selectedOrder.type}</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>

                                        <button
                                            onClick={() => handlePrint(selectedOrder)}
                                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', color: '#0f172a', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}>
                                            <Printer size={16} /> Print Receipt
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Detail Content */}
                            <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px' }} className="custom-scrollbar">

                                {/* Items Section */}
                                <div style={{ marginBottom: '32px' }}>
                                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Ordered Items</div>
                                    <div style={{ border: '1px solid #f1f5f9', borderRadius: '12px', overflow: 'hidden' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead style={{ background: '#f8fafc' }}>
                                                <tr>
                                                    <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>Item</th>
                                                    <th style={{ textAlign: 'center', padding: '12px 16px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>Qty</th>
                                                    <th style={{ textAlign: 'right', padding: '12px 16px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>Price</th>
                                                    <th style={{ textAlign: 'right', padding: '12px 16px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedOrder.items.map((item, idx) => (
                                                    <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                        <td style={{ padding: '16px', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{item.name}</td>
                                                        <td style={{ padding: '16px', textAlign: 'center', fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>{item.quantity}</td>
                                                        <td style={{ padding: '16px', textAlign: 'right', fontSize: '14px', color: '#64748b' }}>₹{item.price.toFixed(2)}</td>
                                                        <td style={{ padding: '16px', textAlign: 'right', fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>₹{(item.price * item.quantity).toFixed(2)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Bill Summary */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginBottom: '32px' }}>
                                    <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                                        <div style={{ fontSize: '12px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', marginBottom: '16px' }}>Bill Summary</div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                                                <span style={{ color: '#64748b', fontWeight: '500' }}>Subtotal</span>
                                                <span style={{ color: '#0f172a', fontWeight: '700' }}>₹{selectedOrder.subTotal.toFixed(2)}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                                                <span style={{ color: '#64748b', fontWeight: '500' }}>Taxes ({selectedOrder.taxPercentage}%)</span>
                                                <span style={{ color: '#0f172a', fontWeight: '700' }}>₹{selectedOrder.totalTax.toFixed(2)}</span>
                                            </div>
                                            {selectedOrder.discount > 0 && (
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#ef4444' }}>
                                                    <span style={{ fontWeight: '500' }}>Discount</span>
                                                    <span style={{ fontWeight: '700' }}>-₹{selectedOrder.discount.toFixed(2)}</span>
                                                </div>
                                            )}
                                            <div style={{ marginTop: '8px', paddingTop: '12px', borderTop: '2px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', fontSize: '18px' }}>
                                                <span style={{ fontWeight: '800', color: '#0f172a' }}>Total Paid</span>
                                                <span style={{ fontWeight: '900', color: '#2563eb' }}>₹{selectedOrder.amount.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                            <div style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '10px' }}>Payment Details</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <CreditCard size={16} color="#64748b" />
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>{selectedOrder.paymentMethod}</div>
                                                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#16a34a' }}>TRANSACTION SUCCESSFUL</div>
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                            <div style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '10px' }}>Staff Attribution</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <User size={16} color="#64748b" />
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>{selectedOrder.staffName}</div>
                                                    <div style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>Assigned Cashier</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Timeline & Customer Info Row */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '32px' }}>

                                    {/* Timeline */}
                                    <div className="order-stepper-container" style={{ flexShrink: 0, marginBottom: '0' }}>
                                        <div style={{ fontSize: '13px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Order Activity</div>
                                        <div className="order-stepper" style={{ padding: '20px 0', minWidth: 'auto', gap: '10px' }}>
                                            {(() => {
                                                const baseStages = ['Accepted', 'Preparing', 'Ready', 'Served'];
                                                const isCancelled = selectedOrder.status === 'Cancelled' || selectedOrder.status === 'Rejected';
                                                const terminalLabel = selectedOrder.status === 'Rejected' ? 'Rejected' : 'Cancelled';

                                                let displayStages: string[] = [...baseStages];
                                                if (isCancelled) {
                                                    const cancelledAtIdx = baseStages.indexOf(selectedOrder.cancelledAtStage || 'Accepted');
                                                    displayStages = [...baseStages.slice(0, cancelledAtIdx + 1), terminalLabel];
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
                                                        <div className="stepper-line" style={{ top: '36px', left: '20px', right: '20px' }}></div>
                                                        <div
                                                            className="stepper-progress"
                                                            style={{
                                                                top: '36px',
                                                                left: '20px',
                                                                right: '20px',
                                                                transform: `scaleX(${progressWidth / 100})`,
                                                                background: isCancelled ? '#ef4444' : '#22c55e'
                                                            }}
                                                        ></div>

                                                        {displayStages.map((stage, index) => {
                                                            const isStageCancelled = stage === 'Cancelled' || stage === 'Rejected';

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
                                                            if (stage === 'Cancelled' || stage === 'Rejected') Icon = X;

                                                            return (
                                                                <div key={stage} className={`step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''} ${isStageCancelled ? 'cancelled' : ''}`} style={{ gap: '8px' }}>
                                                                    <div className="step-circle" style={{ width: '32px', height: '32px', borderRadius: '10px' }}>
                                                                        {isStageCancelled ? <X size={14} /> : ((isCompleted || isActive) ? <Check size={14} /> : <Icon size={14} />)}
                                                                    </div>
                                                                    <span className="step-label" style={{ fontSize: '11px' }}>{stage}</span>
                                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '24px' }}>
                                                                        {(stage === 'Accepted' || (stage === 'Preparing' && selectedOrder.preparingAt) || (stage === 'Ready' && selectedOrder.readyAt) || (stage === 'Served' && selectedOrder.servedAt) || ((stage === 'Cancelled' || stage === 'Rejected') && selectedOrder.cancelledAt)) && (
                                                                            <>
                                                                                <span className="step-time" style={{ fontSize: '8px', marginBottom: '-2px' }}>{selectedOrder.date}</span>
                                                                                <span className="step-time" style={{ fontSize: '10px' }}>
                                                                                    {stage === 'Accepted' ? formatTime(selectedOrder.acceptedAt || selectedOrder.time) :
                                                                                        stage === 'Preparing' ? formatTime(selectedOrder.preparingAt) :
                                                                                            stage === 'Ready' ? formatTime(selectedOrder.readyAt) :
                                                                                                stage === 'Served' ? formatTime(selectedOrder.servedAt) :
                                                                                                    formatTime(selectedOrder.cancelledAt)}
                                                                                </span>
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </>
                                                );
                                            })()}
                                        </div>
                                    </div>

                                    {/* Customer Info */}
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Customer Info</div>
                                        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                                                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <User size={20} color="#2563eb" />
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>{selectedOrder.customer}</div>
                                                    <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>{selectedOrder.type} Customer</div>
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <Phone size={14} color="#94a3b8" />
                                                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#475569' }}>{selectedOrder.customerPhone || 'Not Provided'}</span>
                                                </div>
                                                {selectedOrder.type === 'Delivery' && (
                                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                                        <MapPin size={14} color="#94a3b8" style={{ marginTop: '2px' }} />
                                                        <div>
                                                            <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '2px' }}>{selectedOrder.addressLabel || 'Address'}</div>
                                                            <div style={{ fontSize: '13px', fontWeight: '600', color: '#475569', lineHeight: '1.4' }}>
                                                                {selectedOrder.address || 'Address not logged'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                </div>

                            </div>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', background: '#f8fafc' }}>
                            <div style={{ width: '64px', height: '64px', borderRadius: '20px', background: '#fff', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
                                <FileText size={32} color="#cbd5e1" />
                            </div>
                            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>Select an Order</h3>
                            <p style={{ fontSize: '14px', fontWeight: '500', maxWidth: '280px', textAlign: 'center' }}>Choose an order from the list on the left to view full details and activity history.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default OrderHistory