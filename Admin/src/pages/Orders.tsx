import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  Search,
  Clock,
  ChevronRight,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  ChefHat,
  PackageCheck,
  Utensils,
  Truck,
  AlertCircle,
  X,
  Volume2,
  VolumeX,
  Printer,
  Minus,
  Plus,
  ArrowDown,
  Phone,
  Leaf,
  User,
  MapPin,
  MessageSquare,
  HelpCircle,
  Settings
} from 'lucide-react'
import { orderService, OrderResponseDto, OrderStatus, OrderType } from '../services/orderService'
import '../styles/orders.css'
import '../styles/dashboard-new.css'

// Internal Types
interface OrderItem {
  id: number
  name: string
  quantity: number
  price: number
  note?: string
}

interface Order {
  id: number
  orderNumber: string
  customerName: string
  phoneNumber?: string
  type: 'Dine-In' | 'Takeaway' | 'Delivery'
  status: OrderStatus
  totalAmount: number
  subTotal: number
  totalTax: number
  discount: number
  items: OrderItem[]
  createdAt: string
  rawCreatedAt: string
  tableName?: string
  guestCount?: number
  paymentMethod?: string
}

const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([])
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [activeFilter, setActiveFilter] = useState<OrderStatus>(OrderStatus.PREPARING)
  const [incomingOrderQueue, setIncomingOrderQueue] = useState<Order[]>([])
  const [showTimeline, setShowTimeline] = useState(false)
  const [selectedOrderForTimeline, setSelectedOrderForTimeline] = useState<Order | null>(null)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error'; visible: boolean }>({ message: '', type: 'success', visible: false })
  const [isMuted, setIsMuted] = useState(false)
  const [countdown, setCountdown] = useState(300) // 5 minutes in seconds
  const [prepTime, setPrepTime] = useState(5) // Default 5 minutes

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type, visible: true })
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3000)
  }

  const storedUser = JSON.parse(localStorage.getItem('userData') || '{}')
  const rawName = storedUser?.name || storedUser?.username || storedUser?.email || 'Admin'
  const userName = rawName.toLowerCase() === 'admin2026@gmail.com' ? 'Admin' : rawName
  const userRole = (storedUser?.role || 'ADMIN').toUpperCase()
  const userInitials = userName.slice(0, 2).toUpperCase()


  const fetchOrders = async () => {
    try {
      const response = await orderService.getTodaysOrders()
      if (response.success && response.data) {
        const mappedOrders: Order[] = response.data.map((o: OrderResponseDto) => ({
          id: o.orderId,
          orderNumber: `#ORD-${o.orderId}`,
          customerName: o.name,
          phoneNumber: o.phoneNumber,
          type: o.orderType === OrderType.DINE_IN ? 'Dine-In' : o.orderType === OrderType.TAKEAWAY ? 'Takeaway' : 'Delivery',
          status: o.status,
          totalAmount: o.totalAmount || 0,
          subTotal: o.subTotal || 0,
          totalTax: o.totalTax || 0,
          discount: o.discount || 0,
          items: o.orderItems.map(item => ({
            id: item.foodItemId,
            name: item.foodName,
            quantity: item.quantity,
            price: item.foodItemPrice || 0
          })),
           createdAt: new Date(o.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
           rawCreatedAt: o.createdAt,
           tableName: o.tableName,
           paymentMethod: o.paymentMethod || 'CASH'
         }))

        // Handle incoming orders using localStorage to track notifications
        const notifiedOrderIds = JSON.parse(localStorage.getItem('notifiedOrderIds') || '[]')
        const pendingOrders = mappedOrders.filter(o => o.status === OrderStatus.ACCEPTED)

        const newUnnotifiedOrders = pendingOrders.filter(o => !notifiedOrderIds.includes(o.id))

        if (newUnnotifiedOrders.length > 0) {
          setIncomingOrderQueue(prev => {
            // Filter out any orders that might already be in the queue to avoid duplicates
            const existingIds = prev.map(o => o.id)
            const uniqueNewOrders = newUnnotifiedOrders.filter(o => !existingIds.includes(o.id))
            return [...prev, ...uniqueNewOrders]
          })
          playNotificationSound()

          // Mark as notified
          const newIds = newUnnotifiedOrders.map(o => o.id)
          const updatedNotified = [...notifiedOrderIds, ...newIds]
          localStorage.setItem('notifiedOrderIds', JSON.stringify(updatedNotified))
        }

        setOrders(mappedOrders)
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let timer: any
    const currentOrder = incomingOrderQueue[0]
    if (currentOrder && countdown > 0) {
      timer = setInterval(() => {
        setCountdown(prev => prev - 1)
      }, 1000)
    } else if (!currentOrder) {
      setCountdown(300)
    }
    return () => clearInterval(timer)
  }, [incomingOrderQueue, countdown])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  useEffect(() => {
    fetchOrders()
    const interval = setInterval(fetchOrders, 5000)
    return () => clearInterval(interval)
  }, [incomingOrderQueue])

  const handleStatusUpdate = async (orderId: number, newStatus: OrderStatus) => {
    try {
      const response = await orderService.updateOrderStatus(orderId, newStatus)
      if (response.success) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
        showToast(`Order ${newStatus.toLowerCase()} successfully`)

        // If the updated order is the one at the head of the queue, remove it
        setIncomingOrderQueue(prev => {
          if (prev.length > 0 && prev[0].id === orderId) {
            return prev.slice(1)
          }
          return prev
        })
        // If it was cancelled, remove from notified IDs if desired
        if (newStatus === OrderStatus.CANCEL) {
          const notified = JSON.parse(localStorage.getItem('notifiedOrderIds') || '[]')
          localStorage.setItem('notifiedOrderIds', JSON.stringify(notified.filter((id: number) => id !== orderId)))
        }
      } else {
        showToast(response.error || 'Failed to update order', 'error')
      }
    } catch (error: any) {
      console.error('Failed to update status:', error)
      showToast(error.message || 'An error occurred', 'error')
    }
  }

  const playNotificationSound = () => {
    if (isMuted) return
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3')
      audio.play().catch(e => console.log('Audio play failed:', e))
    } catch (e) {
      console.error('Sound error:', e)
    }
  }

  const handleAcceptOrder = () => {
    const currentOrder = incomingOrderQueue[0]
    if (currentOrder) {
      handleStatusUpdate(currentOrder.id, OrderStatus.PREPARING)
    }
  }

  const handlePrint = (order: Order, type: 'KOT' | 'ORDER') => {
    // Create a hidden iframe for printing if it doesn't exist
    let iframe = document.getElementById('print-iframe') as HTMLIFrameElement;
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.id = 'print-iframe';
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = 'none';
      document.body.appendChild(iframe);
    }

    const isKOT = type === 'KOT';

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${type} - ${order.orderNumber}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
            @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap');
            
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Inter', sans-serif; 
              color: #000;
              background: #fff;
              line-height: 1.2;
              font-size: 12px;
              display: flex;
              justify-content: center;
            }
            .print-container {
              width: 80mm;
              padding: 4mm;
              background: white;
            }
            
            /* Common Styles */
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .bold { font-weight: 700; }
            .extra-bold { font-weight: 800; }
            .dashed-line { border-top: 1px dashed #000; margin: 8px 0; }
            .solid-line { border-top: 1px solid #000; margin: 8px 0; }
            
            /* Header Section */
            .restaurant-name { 
              font-size: 20px; 
              font-weight: 800; 
              margin-bottom: 2px;
              text-transform: uppercase;
            }
            .header-info { font-size: 10px; color: #333; margin-bottom: 4px; }
            
            .doc-title {
              font-size: 16px;
              font-weight: 800;
              padding: 4px 0;
              margin: 4px 0;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            
            /* Meta Section */
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin-bottom: 8px; font-size: 11px; }
            .meta-item { display: flex; gap: 4px; }
            .meta-label { font-weight: 600; min-width: 60px; }
            
            /* Items Table */
            .items-table { width: 100%; border-collapse: collapse; margin: 8px 0; }
            .items-table th { 
              text-align: left; 
              padding: 4px 0;
              font-size: 10px;
              text-transform: uppercase;
              border-bottom: 1px solid #000;
            }
            .items-table td { padding: 6px 0; vertical-align: top; border-bottom: 0.5px solid #eee; }
            
            /* KOT Specific */
            .kot-item-qty { font-size: 18px; font-weight: 800; font-family: 'JetBrains Mono', monospace; width: 40px; }
            .kot-item-name { font-size: 16px; font-weight: 700; }
            .kot-modifier { font-size: 12px; font-style: italic; margin-top: 2px; padding-left: 10px; }
            
            /* Receipt Specific */
            .receipt-item-qty { font-weight: 600; width: 30px; }
            .receipt-item-name { font-weight: 500; }
            .receipt-item-price { text-align: right; font-family: 'JetBrains Mono', monospace; }
            
            /* Summary Section */
            .summary { margin-top: 8px; }
            .summary-row { display: flex; justify-content: space-between; margin-bottom: 3px; font-size: 11px; }
            .total-row { 
              margin-top: 6px;
              padding-top: 6px;
              border-top: 1.5px solid #000;
              display: flex; 
              justify-content: space-between; 
              font-size: 18px; 
              font-weight: 800; 
            }
            
            .footer { 
              margin-top: 20px; 
              text-align: center; 
              font-size: 10px;
              border-top: 1px dashed #000;
              padding-top: 10px;
            }
            
             @media print {
               @page { margin: 0; size: 80mm auto; }
               body { 
                 padding: 0; 
                 display: flex; 
                 justify-content: center; 
                 background: #fff;
               }
               .print-container { 
                 width: 80mm; 
                 max-width: 80mm; 
                 margin: 0 auto; 
                 padding: 4mm; 
               }
             }
          </style>
        </head>
        <body>
          <div class="print-container">
            <!-- Header -->
            <div class="text-center">
              <h1 class="restaurant-name">RestaurantOS</h1>
              ${!isKOT ? `
                <div class="header-info">123 Food Street, Culinary Hub</div>
                <div class="header-info">City, State - 560001</div>
                <div class="header-info">Tel: +91 98765 43210</div>
                <div class="header-info">GSTIN: 29AAQFB1312C1ZU</div>
              ` : ''}
            </div>
            
            <div class="dashed-line"></div>
            <div class="doc-title text-center">${isKOT ? 'KITCHEN ORDER TICKET' : 'TAX INVOICE'}</div>
            <div class="dashed-line"></div>
            
            <!-- Order Meta -->
            <div class="meta-grid">
              <div class="meta-item"><span class="meta-label">Order ID:</span> <span>#${order.orderNumber}</span></div>
              <div class="meta-item"><span class="meta-label">Date:</span> <span>${new Date().toLocaleDateString('en-IN')}</span></div>
              <div class="meta-item"><span class="meta-label">Time:</span> <span>${order.createdAt}</span></div>
              <div class="meta-item"><span class="meta-label">Type:</span> <span>${order.type}</span></div>
              ${order.tableName ? `<div class="meta-item"><span class="meta-label">Table:</span> <span class="bold">${order.tableName}</span></div>` : ''}
              <div class="meta-item"><span class="meta-label">Customer:</span> <span>${order.customerName}</span></div>
              <div class="meta-item"><span class="meta-label">Staff:</span> <span>${userName}</span></div>
            </div>
            
            <!-- Items -->
            <table class="items-table">
              <thead>
                <tr>
                  <th style="width: 15%">QTY</th>
                  <th style="width: ${isKOT ? '85%' : '55%'}">ITEM</th>
                  ${!isKOT ? '<th style="width: 30%; text-align: right;">TOTAL</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${order.items.map(item => `
                  <tr>
                    <td class="${isKOT ? 'kot-item-qty' : 'receipt-item-qty'}">${item.quantity}</td>
                    <td>
                      <div class="${isKOT ? 'kot-item-name' : 'receipt-item-name'}">${item.name}</div>
                      ${isKOT && item.note ? `<div class="kot-modifier">-> ${item.note}</div>` : ''}
                    </td>
                    ${!isKOT ? `
                      <td class="receipt-item-price">₹${((item.price || 0) * (item.quantity || 0)).toFixed(2)}</td>
                    ` : ''}
                  </tr>
                `).join('')}
              </tbody>
            </table>
            
            <!-- Summary (Only for Bill) -->
            ${!isKOT ? `
              <div class="summary">
                <div class="summary-row">
                  <span>Subtotal</span>
                  <span>₹${(order.subTotal || 0).toFixed(2)}</span>
                </div>
                <div class="summary-row">
                  <span>Tax (GST 5%)</span>
                  <span>₹${(order.totalTax || 0).toFixed(2)}</span>
                </div>
                ${(order.discount || 0) > 0 ? `
                  <div class="summary-row" style="color: #000;">
                    <span>Discount</span>
                    <span>-₹${(order.discount || 0).toFixed(2)}</span>
                  </div>
                ` : ''}
                <div class="total-row">
                  <span>TOTAL BILL</span>
                  <span>₹${(order.totalAmount || 0).toFixed(2)}</span>
                </div>
              </div>
              
              <div class="solid-line"></div>
              <div class="meta-item" style="font-size: 11px;">
                <span class="meta-label">Payment:</span>
                <span class="bold">PAID (${(order.paymentMethod || 'CASH').toUpperCase()})</span>
              </div>
            ` : ''}
            
            <!-- Footer -->
            <div class="footer">
              ${isKOT ? `
                <div class="bold" style="font-size: 12px; margin-bottom: 4px;">---- KITCHEN COPY ----</div>
                <div>Please prepare as per order details</div>
              ` : `
                <div class="extra-bold" style="font-size: 13px; margin-bottom: 4px;">THANK YOU FOR VISITING!</div>
                <div>Visit us again soon 😊</div>
              `}
              <div style="margin-top: 8px; font-size: 8px; opacity: 0.6;">
                Printed at ${new Date().toLocaleString('en-IN')}
              </div>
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

    // Small delay to ensure styles and fonts load
    setTimeout(() => {
      if (iframe.contentWindow) {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      }
    }, 500);
  }

  const calculateDuration = (startTime: string) => {
    const start = new Date(startTime);
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    return diffMins >= 0 ? `${diffMins} mins` : 'Just now';
  };

  const calculatePickupTime = (startTime: string) => {
    const start = new Date(startTime);
    const pickup = new Date(start.getTime() + 7 * 60000); // 7 mins prep time
    return pickup.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const calculateDeliveryETA = (startTime: string) => {
    const start = new Date(startTime);
    const eta = new Date(start.getTime() + 20 * 60000); // 20 mins delivery window
    return eta.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const getDeliveryStatusInfo = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.ACCEPTED: return { label: 'Waiting for Partner', color: '#f59e0b', bg: '#fff7ed', msg: 'Waiting for partner assignment' };
      case OrderStatus.PREPARING: return { label: 'Partner Assigned', color: '#2563eb', bg: '#eff6ff', msg: 'Delivery partner assigned' };
      case OrderStatus.READY: return { label: 'Rider Arrived', color: '#10b981', bg: '#f0fdf4', msg: 'Chandan has arrived' };
      case OrderStatus.SERVED: return { label: 'Delivered', color: '#059669', bg: '#ecfdf5', msg: 'Delivered successfully' };
      default: return { label: 'Processing', color: '#64748b', bg: '#f8fafc', msg: 'Order is being processed' };
    }
  };

  const handleAddItems = (order: Order) => {
    navigate('/dashboard/billing-pos', {
      state: {
        editingOrder: order
      }
    });
  }

  const renderRightPanel = (order: Order) => {
    const getStaffName = () => {
      if (!storedUser) return 'Admin';
      const name = storedUser.name || storedUser.email || storedUser.username || 'Admin';
      if (name.includes('@')) {
        const namePart = name.split('@')[0];
        return namePart.charAt(0).toUpperCase() + namePart.slice(1);
      }
      return name.charAt(0).toUpperCase() + name.slice(1);
    };
    const loggedInStaff = getStaffName();

    switch (order.type) {
      case 'Dine-In':
        return (
          <div style={{ width: '30%', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', background: '#f8fafc', borderLeft: '1px solid #e2e8f0' }}>
            <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>Table Information</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Customer</span>
                  <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '700' }}>{order.customerName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Table</span>
                  <span style={{ fontSize: '14px', color: '#2563eb', fontWeight: '800' }}>{order.tableName || 'N/A'}</span>
                </div>
              </div>
            </div>

            <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>Service Details</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Staff</span>
                  <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '700' }}>{loggedInStaff}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Placed at</span>
                  <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '700' }}>{order.createdAt}</span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                onClick={() => handlePrint(order, 'ORDER')}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1.5px solid #2563eb', background: '#fff', color: '#2563eb', fontSize: '13px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Printer size={16} /> Print Bill
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#475569', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>Call Waiter</button>
                <button
                  onClick={() => handleAddItems(order)}
                  style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#475569', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Add Item
                </button>
              </div>
            </div>
          </div>
        )

      case 'Takeaway':
        return (
          <div style={{ width: '30%', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', background: '#f8fafc', borderLeft: '1px solid #e2e8f0' }}>
            <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>Pickup Information</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <User size={20} color="#64748b" />
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>{order.customerName}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Self Pickup</div>
                  </div>
                </div>
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '10px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Placed Time</span>
                    <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '700' }}>{order.createdAt}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Estimated Pickup</span>
                    <span style={{ fontSize: '13px', color: '#2563eb', fontWeight: '800' }}>{calculatePickupTime(order.rawCreatedAt)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '10px', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Clock size={18} color="#2563eb" />
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#1e40af' }}>Waiting for Pickup</span>
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#2563eb', color: '#fff', border: 'none', fontSize: '13px', fontWeight: '800', cursor: 'pointer' }}>Notify Customer</button>
            </div>
          </div>
        )

      case 'Delivery':
      default:
        const delStatus = getDeliveryStatusInfo(order.status);
        return (
          <div style={{ width: '30%', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', background: '#f8fafc', borderLeft: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Delivery Information</div>

            <div style={{ background: '#fff', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', gap: '12px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#ffedd5', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <User size={30} color="#ea580c" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>{delStatus.msg}</div>
                  <span style={{ fontSize: '10px', fontWeight: '800', background: '#fecdd3', color: '#be123c', padding: '2px 6px', borderRadius: '4px' }}>ZOMATO</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px', fontSize: '12px', fontWeight: '700' }}>
                  <span style={{ color: '#2563eb', display: 'flex', alignItems: 'center', gap: '2px', cursor: 'pointer' }}><Phone size={12} /> Call Rider</span>
                  <span style={{ color: '#64748b' }}>|</span>
                  <span style={{ color: '#0f172a' }}>OTP: 9469</span>
                </div>
              </div>
            </div>

            <div style={{ background: delStatus.bg, padding: '10px 14px', borderRadius: '8px', border: `1px solid ${delStatus.color}40`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: delStatus.color }}>{delStatus.label}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#2563eb', fontSize: '11px', fontWeight: '800', cursor: 'pointer' }}>
                <MapPin size={12} /> Track
              </div>
            </div>

            <div style={{ background: '#fff', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Assigned At</span>
                <span style={{ fontSize: '12px', color: '#0f172a', fontWeight: '700' }}>{order.createdAt}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Expected Delivery</span>
                <span style={{ fontSize: '12px', color: '#2563eb', fontWeight: '800' }}>{calculateDeliveryETA(order.rawCreatedAt)}</span>
              </div>
            </div>

            <div style={{ marginTop: 'auto' }}>
              <div style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '10px', textAlign: 'center' }}>Delivery Stage Tracker</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', padding: '0 10px' }}>
                <div style={{ position: 'absolute', top: '7px', left: '20px', right: '20px', height: '2px', background: '#e2e8f0', zIndex: 1 }} />
                {[OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.SERVED].map((s, i) => {
                  const isPast = [OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.SERVED].indexOf(order.status) >= i;
                  return (
                    <div key={i} style={{ width: '14px', height: '14px', borderRadius: '50%', background: isPast ? '#2563eb' : '#fff', border: `2px solid ${isPast ? '#2563eb' : '#e2e8f0'}`, zIndex: 2 }} />
                  )
                })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', padding: '0 4px' }}>
                <span style={{ fontSize: '8px', fontWeight: '700', color: '#64748b' }}>Acc</span>
                <span style={{ fontSize: '8px', fontWeight: '700', color: '#64748b' }}>Prep</span>
                <span style={{ fontSize: '8px', fontWeight: '700', color: '#64748b' }}>Ready</span>
                <span style={{ fontSize: '8px', fontWeight: '700', color: '#64748b' }}>Del</span>
              </div>
            </div>

            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1.5px solid #2563eb', background: 'transparent', color: '#2563eb', fontSize: '12px', fontWeight: '800', cursor: 'pointer' }}>
                Delivery Support
              </button>
              <button style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1.5px solid #ef4444', background: 'transparent', color: '#ef4444', fontSize: '12px', fontWeight: '800', cursor: 'pointer' }}>
                Report Problem
              </button>
            </div>
          </div>
        )
    }
  }

  const handleCancelOrder = () => {
    const currentOrder = incomingOrderQueue[0]
    if (currentOrder) {
      handleStatusUpdate(currentOrder.id, OrderStatus.CANCEL)
    }
  }

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      // If filtering for Preparing, also show ACCEPTED orders
      const matchesFilter = activeFilter === OrderStatus.PREPARING
        ? (o.status === OrderStatus.PREPARING || o.status === OrderStatus.ACCEPTED)
        : activeFilter === OrderStatus.CANCEL
          ? (o.status === OrderStatus.CANCEL || o.status === OrderStatus.REJECTED)
          : o.status === activeFilter

      const matchesSearch =
        o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (o.tableName || '').toLowerCase().includes(searchQuery.toLowerCase())
      return matchesFilter && matchesSearch
    })
  }, [orders, activeFilter, searchQuery])

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PREPARING: return <ChefHat size={16} />
      case OrderStatus.READY: return <PackageCheck size={16} />
      case OrderStatus.SERVED: return <CheckCircle2 size={16} />
      default: return <Clock size={16} />
    }
  }

  return (
    <div className="db-page">
      {/* Header */}
      <div className="db-header">
        <div className="db-header-left">
          <h1 className="db-title">Live Orders</h1>
          <div className="db-online-badge">
            <span className="db-online-dot" />
            ONLINE & SYNCED
          </div>
        </div>

        <div className="db-header-right" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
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
              onClick={() => setShowUserMenu(!showUserMenu)}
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

      {/* Sub Header / Filters */}
      <div className="orders-sub-header" style={{ padding: '20px 24px', background: '#fff', borderBottom: '1px solid #f1f5f9' }}>
        <div className="tab-group" style={{ display: 'flex', gap: '8px' }}>
          <button
            className={`tab-btn ${activeFilter === OrderStatus.PREPARING ? 'active' : ''}`}
            onClick={() => setActiveFilter(OrderStatus.PREPARING)}
          >
            Preparing
          </button>
          <button
            className={`tab-btn ${activeFilter === OrderStatus.READY ? 'active' : ''}`}
            onClick={() => setActiveFilter(OrderStatus.READY)}
          >
            Ready
          </button>
          <button
            className={`tab-btn ${activeFilter === OrderStatus.SERVED ? 'active' : ''}`}
            onClick={() => setActiveFilter(OrderStatus.SERVED)}
          >
            Served
          </button>
          <button
            className={`tab-btn ${activeFilter === OrderStatus.CANCEL ? 'active' : ''}`}
            onClick={() => setActiveFilter(OrderStatus.CANCEL)}
          >
            Cancelled / Rejected
          </button>
        </div>

        <div className="search-wrapper" style={{ flex: 1, maxWidth: '400px', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 16px 10px 42px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              fontSize: '13px',
              background: '#f8fafc'
            }}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="orders-content" style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
        {filteredOrders.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: '#64748b',
            textAlign: 'center',
            padding: '40px'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              background: '#f1f5f9',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <ShoppingBag size={40} color="#94a3b8" />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>
              No active orders available
            </h3>
            <p style={{ fontSize: '14px', fontWeight: '500' }}>
              When customers place orders, they will appear here.
            </p>
          </div>
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            flex: 1
          }}>
            {filteredOrders.map(order => (
              <div
                key={order.id}
                className="order-card"
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  flexWrap: 'nowrap',
                  background: '#fff',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  height: 'auto',
                  width: '100%',
                  marginBottom: '24px',
                  padding: 0,
                  alignItems: 'stretch'
                }}
              >
                {/* Section 1: Left Info - Quick Order Summary */}
                <div style={{ width: '30%', padding: '20px', borderRight: '1px dotted #cbd5e1', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{
                    background: order.type === 'Dine-In' ? '#e0e7ff' : order.type === 'Takeaway' ? '#f0fdf4' : '#ffedd5',
                    padding: '4px 12px',
                    color: order.type === 'Dine-In' ? '#4338ca' : order.type === 'Takeaway' ? '#16a34a' : '#ea580c',
                    fontSize: '11px',
                    fontWeight: '800',
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase',
                    borderRadius: '4px',
                    width: 'fit-content'
                  }}>
                    {order.type === 'Dine-In' ? 'DINE - IN' : order.type === 'Takeaway' ? 'TAKEAWAY' : 'DELIVERY'}
                  </div>

                  <div style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                    ID: {order.id}
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handlePrint(order, 'KOT')}
                      style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: '6px', border: '1.5px solid #2563eb', background: 'transparent', color: '#2563eb', fontSize: '12px', fontWeight: '800', cursor: 'pointer' }}
                    >
                      <Printer size={14} /> KOT
                    </button>
                    <button
                      onClick={() => handlePrint(order, 'ORDER')}
                      style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: '6px', border: '1.5px solid #2563eb', background: 'transparent', color: '#2563eb', fontSize: '12px', fontWeight: '800', cursor: 'pointer' }}
                    >
                      <Printer size={14} /> ORDER
                    </button>
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Items Count</span>
                      <span style={{ fontSize: '13px', color: '#1e293b', fontWeight: '800' }}>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Status</span>
                      <span style={{
                        fontSize: '13px',
                        color: order.status === OrderStatus.CANCEL || order.status === OrderStatus.REJECTED ? '#ef4444' : '#2563eb',
                        fontWeight: '800'
                      }}>{order.status}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>Order Duration</span>
                      <span style={{ fontSize: '13px', color: '#ef4444', fontWeight: '800' }}>{calculateDuration(order.rawCreatedAt)}</span>
                    </div>
                    <div
                      onClick={() => {
                        setSelectedOrderForTimeline(order);
                        setShowTimeline(true);
                      }}
                      style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#2563eb', fontSize: '12px', fontWeight: '700', cursor: 'pointer', marginTop: '4px' }}
                    >
                      <Clock size={14} /> View Timeline
                    </div>
                  </div>
                </div>

                {/* Section 2: Middle - Items & Actions */}
                <div style={{ width: '40%', padding: '20px', borderRight: '1px dotted #cbd5e1', display: 'flex', flexDirection: 'column' }}>
                  <div style={{
                    background: '#fff1f2',
                    border: '1px solid #fecdd3',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: '#be123c',
                    fontSize: '11px',
                    fontWeight: '700',
                    marginBottom: '16px'
                  }}>
                    <Utensils size={14} />
                    Don't send cutlery, tissues and straws
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    {order.items.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '14px', height: '14px', border: '1px solid #16a34a', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ width: '6px', height: '6px', background: '#16a34a', borderRadius: '50%' }} />
                          </div>
                          <span style={{ fontSize: '14px', fontWeight: '800', color: '#1e293b' }}>
                            {item.quantity} x {item.name}
                          </span>
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>₹{((item.price || 0) * (item.quantity || 0)).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ borderTop: '1.5px solid #f1f5f9', borderBottom: '1.5px solid #f1f5f9', padding: '8px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '14px', fontWeight: '800', color: '#1e293b' }}>Total Bill</span>
                      <span style={{ background: '#ecfdf5', color: '#059669', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: '800', border: '1px solid #10b981' }}>PAID</span>
                    </div>
                    <span style={{ fontSize: '16px', fontWeight: '900', color: '#1e293b' }}>₹{(order.totalAmount || 0).toFixed(2)}</span>
                  </div>


                  <div style={{ display: 'flex', gap: '12px', marginTop: 'auto' }}>
                    {order.status === OrderStatus.ACCEPTED && (
                      <button
                        onClick={() => handleStatusUpdate(order.id, OrderStatus.PREPARING)}
                        style={{ flex: 1, padding: '12px', borderRadius: '8px', background: '#2563eb', color: '#fff', border: 'none', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}
                      >
                        Accept
                      </button>
                    )}
                    {order.status === OrderStatus.PREPARING && (
                      <>
                        <button style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1.5px solid #2563eb', background: 'transparent', color: '#2563eb', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}>
                          Need more time
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(order.id, OrderStatus.READY)}
                          style={{ flex: 1.5, padding: '12px', borderRadius: '8px', background: '#ef4444', color: '#fff', border: 'none', fontWeight: '800', fontSize: '14px', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(239, 68, 68, 0.2)' }}
                        >
                          Order ready
                        </button>
                      </>
                    )}
                    {order.status === OrderStatus.READY && (
                      <button
                        onClick={() => handleStatusUpdate(order.id, OrderStatus.SERVED)}
                        style={{ flex: 1, padding: '12px', borderRadius: '8px', background: '#10b981', color: '#fff', border: 'none', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}
                      >
                        Mark as Served
                      </button>
                    )}
                  </div>
                </div>

                {/* Section 3: Right - Context Aware Panel */}
                {renderRightPanel(order)}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Incoming Order Notification Modal */}
      {incomingOrderQueue.length > 0 && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(5px)'
        }}>
          <div style={{
            background: '#fff',
            width: '95%',
            maxWidth: '500px',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            animation: 'modalSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>
                  {incomingOrderQueue.length} new {incomingOrderQueue.length === 1 ? 'order' : 'orders'}
                </h2>
                {incomingOrderQueue.length > 1 && (
                  <span style={{
                    background: '#2563eb10',
                    color: '#2563eb',
                    padding: '2px 8px',
                    borderRadius: '99px',
                    fontSize: '11px',
                    fontWeight: '800'
                  }}>
                    PENDING: {incomingOrderQueue.length - 1}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid #2563eb',
                    background: 'transparent',
                    color: '#2563eb',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  Mute
                </button>
                <button
                  onClick={() => setIncomingOrderQueue(prev => prev.slice(1))}
                  style={{ background: 'transparent', border: 'none', padding: '4px', cursor: 'pointer', color: '#64748b' }}
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Platform Banner */}
            <div style={{
              background: '#e0e7ff',
              padding: '10px 20px',
              color: '#4338ca',
              fontSize: '13px',
              fontWeight: '800',
              letterSpacing: '1px',
              textTransform: 'uppercase'
            }}>
              {incomingOrderQueue[0].type === 'Dine-In' ? 'DINE - IN' : `${incomingOrderQueue[0].type.toUpperCase()} DELIVERY`}
            </div>

            <div style={{ padding: '20px' }}>
              {/* Order Info Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <div style={{ fontSize: '15px', color: '#475569', fontWeight: '600', marginBottom: '4px' }}>
                    ID: {incomingOrderQueue[0]?.id} | {incomingOrderQueue[0]?.createdAt}
                  </div>
                  <div style={{ fontSize: '16px', color: '#0f172a', fontWeight: '700' }}>
                    Order by {incomingOrderQueue[0]?.customerName}
                  </div>
                </div>
              </div>

              {/* Special Instructions (Mockup) */}
              <div style={{
                background: '#fff1f2',
                border: '1px solid #fecdd3',
                borderRadius: '8px',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: '#be123c',
                fontSize: '13px',
                fontWeight: '600',
                marginBottom: '20px'
              }}>
                <Utensils size={16} />
                Don't send cutlery, tissues and straws
              </div>

              {/* Items List */}
              <div style={{ marginBottom: '20px' }}>
                {incomingOrderQueue[0]?.items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '16px', height: '16px', border: '1px solid #16a34a', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ width: '8px', height: '8px', background: '#16a34a', borderRadius: '50%' }} />
                      </div>
                      <span style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b' }}>
                        {item.quantity} x {item.name}
                      </span>
                    </div>
                    <span style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b' }}>₹{(item.price || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b', fontSize: '14px', fontWeight: '500' }}>
                  <span>{incomingOrderQueue[0]?.items.length} item</span>
                  <span>₹{(incomingOrderQueue[0]?.subTotal || 0).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b', fontSize: '14px', fontWeight: '500' }}>
                  <span style={{ borderBottom: '1px dashed #cbd5e1' }}>Taxes</span>
                  <span>₹{(incomingOrderQueue[0]?.totalTax || 0).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: '#64748b', fontSize: '14px', fontWeight: '500' }}>
                  <span style={{ borderBottom: '1px dashed #cbd5e1' }}>Discount</span>
                  <span>-₹{(incomingOrderQueue[0]?.discount || 0).toFixed(2)}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a' }}>Total Bill</span>
                    <span style={{
                      background: '#ecfdf5',
                      color: '#059669',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '800',
                      border: '1px solid #10b981'
                    }}>PAID</span>
                  </div>
                  <span style={{ fontSize: '20px', fontWeight: 900, color: '#0f172a' }}>₹{(incomingOrderQueue[0]?.totalAmount || 0).toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#64748b' }}>Set food preparation time</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => incomingOrderQueue[0] && handlePrint(incomingOrderQueue[0], 'KOT')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #2563eb',
                      background: 'transparent',
                      color: '#2563eb',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    <Printer size={16} /> KOT
                  </button>
                  <button
                    onClick={() => incomingOrderQueue[0] && handlePrint(incomingOrderQueue[0], 'ORDER')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #2563eb',
                      background: 'transparent',
                      color: '#2563eb',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    <Printer size={16} /> ORDER
                  </button>
                </div>
              </div>

              {/* View More details selector -> Prep Time Selector */}
              <div style={{
                marginTop: '16px',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden'
              }}>
                <button
                  onClick={() => setPrepTime(p => Math.max(1, p - 1))}
                  style={{ flex: 1, padding: '10px', border: 'none', background: 'transparent', borderRight: '1px solid #e2e8f0', cursor: 'pointer' }}
                >
                  <Minus size={20} color="#2563eb" />
                </button>
                <div style={{
                  flex: 2,
                  background: '#334155',
                  color: '#fff',
                  fontSize: '13px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '10px'
                }}>
                  {prepTime}:00 mins
                </div>
                <button
                  onClick={() => setPrepTime(p => p + 1)}
                  style={{ flex: 1, padding: '10px', border: 'none', background: 'transparent', borderLeft: '1px solid #e2e8f0', cursor: 'pointer' }}
                >
                  <Plus size={20} color="#2563eb" />
                </button>
              </div>

              {/* Main Footer Actions */}
              <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
                <button
                  onClick={handleCancelOrder}
                  style={{
                    flex: 1,
                    padding: '14px',
                    borderRadius: '12px',
                    background: 'transparent',
                    color: '#ef4444',
                    border: '1.5px solid #ef4444',
                    fontWeight: '700',
                    fontSize: '16px',
                    cursor: 'pointer'
                  }}
                >
                  Reject
                </button>
                <button
                  onClick={handleAcceptOrder}
                  style={{
                    flex: 2,
                    padding: '14px',
                    borderRadius: '12px',
                    background: '#22c55e',
                    color: '#fff',
                    border: 'none',
                    fontWeight: '700',
                    fontSize: '16px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 14px 0 rgba(34, 197, 94, 0.39)'
                  }}
                >
                  Accept order ({formatTime(countdown)})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Timeline Modal */}
      {showTimeline && selectedOrderForTimeline && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', width: '400px', borderRadius: '16px', padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', animation: 'modalSlideUp 0.3s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1.5px solid #f1f5f9', paddingBottom: '12px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0 }}>Order Timeline</h2>
              <button
                onClick={() => setShowTimeline(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={24} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              {[
                { label: 'Order Accepted', status: 'completed', time: selectedOrderForTimeline.createdAt },
                { label: 'Preparing Started', status: selectedOrderForTimeline.status === OrderStatus.ACCEPTED ? 'pending' : 'completed', time: '08:53 AM' },
                { label: 'Ready', status: selectedOrderForTimeline.status === OrderStatus.READY || selectedOrderForTimeline.status === OrderStatus.SERVED ? 'completed' : 'pending', time: 'Pending' },
                { label: 'Served', status: selectedOrderForTimeline.status === OrderStatus.SERVED ? 'completed' : 'pending', time: 'Pending' }
              ].map((step, idx, arr) => (
                <div key={idx} style={{ display: 'flex', gap: '16px', position: 'relative' }}>
                  {/* Stepper Line */}
                  {idx !== arr.length - 1 && (
                    <div style={{
                      position: 'absolute',
                      left: '11px',
                      top: '24px',
                      bottom: '-8px',
                      width: '2px',
                      background: step.status === 'completed' ? '#10b981' : '#e2e8f0',
                      zIndex: 1
                    }} />
                  )}

                  {/* Step Indicator */}
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: step.status === 'completed' ? '#10b981' : '#fff',
                    border: `2px solid ${step.status === 'completed' ? '#10b981' : '#e2e8f0'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 2,
                    color: '#fff'
                  }}>
                    {step.status === 'completed' && <CheckCircle2 size={14} />}
                  </div>

                  {/* Step Content */}
                  <div style={{ paddingBottom: '32px' }}>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: step.status === 'completed' ? '#0f172a' : '#94a3b8' }}>{step.label}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>{step.time}</div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowTimeline(false)}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#0f172a', color: '#fff', border: 'none', fontWeight: '700', fontSize: '14px', cursor: 'pointer', marginTop: '8px' }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast.visible && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          padding: '12px 24px',
          background: toast.type === 'success' ? '#10b981' : '#ef4444',
          color: '#fff',
          borderRadius: '12px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          zIndex: 2000,
          fontWeight: '700',
          fontSize: '14px',
          animation: 'modalSlideUp 0.3s ease-out'
        }}>
          {toast.message}
        </div>
      )}

      <style>{`
        @keyframes modalSlideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .loader {
          border: 3px solid #f3f3f3;
          border-radius: 50%;
          border-top: 3px solid #2563eb;
          width: 24px;
          height: 24px;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default Orders
