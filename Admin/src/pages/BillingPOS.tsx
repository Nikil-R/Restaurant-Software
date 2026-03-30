import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

type ServiceMode = 'Dine-in' | 'Takeaway' | 'Delivery'
type PaymentMethod = 'Cash' | 'UPI' | 'Card'
type CategoryKey = 'All Items' | 'Combos' | 'Burgers' | 'Pizzas' | 'Beverages' | 'Desserts'

interface MenuItem {
  id: number
  name: string
  category: Exclude<CategoryKey, 'All Items'>
  descriptor: string
  price: number
  taxPercent: number
  image: string
}

interface CartItem {
  item: MenuItem
  qty: number
}

interface HeldBill {
  id: string
  orderId: string
  createdAt: string
  cart: CartItem[]
  discountPercent: number
  splitEnabled: boolean
  splitPrimaryMethod: PaymentMethod
  splitSecondaryMethod: PaymentMethod
  splitPrimaryAmount: number
  serviceMode: ServiceMode
  selectedTable: string
  takeawayName: string
  deliveryAddress: string
  deliveryFee: number
}

const START_ORDER_NUMBER = 1042
const DEFAULT_TABLE = 'Table T04'
const TABLE_OPTIONS = ['Table T01', 'Table T02', 'Table T03', 'Table T04', 'Table T05', 'Table T06']

const MENU_ITEMS: MenuItem[] = [
  { id: 1, name: 'Classic Cheeseburger', category: 'Burgers', descriptor: 'Fast moving', price: 249, taxPercent: 5, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80' },
  { id: 2, name: 'Pepperoni Pizza (8")', category: 'Pizzas', descriptor: 'Popular', price: 399, taxPercent: 5, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80' },
  { id: 3, name: 'Crispy French Fries', category: 'Combos', descriptor: 'Side', price: 129, taxPercent: 5, image: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=800&q=80' },
  { id: 4, name: 'Spicy Chicken Wrap', category: 'Combos', descriptor: 'Combo', price: 199, taxPercent: 5, image: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=800&q=80' },
  { id: 5, name: 'Iced Caramel Latte', category: 'Beverages', descriptor: 'Beverage', price: 159, taxPercent: 12, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80' },
  { id: 6, name: 'Chocolate Lava Cake', category: 'Desserts', descriptor: 'Dessert', price: 179, taxPercent: 5, image: 'https://images.unsplash.com/photo-1617305855058-336d24456869?auto=format&fit=crop&w=800&q=80' },
  { id: 7, name: 'Fresh Greek Salad', category: 'Combos', descriptor: 'Healthy', price: 189, taxPercent: 5, image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80' },
  { id: 8, name: 'Classic Mojito', category: 'Beverages', descriptor: 'Bar', price: 219, taxPercent: 18, image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=800&q=80' },
  { id: 9, name: 'Butter Croissant', category: 'Desserts', descriptor: 'Bakery', price: 99, taxPercent: 5, image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80' },
]

const CATEGORIES: CategoryKey[] = ['All Items', 'Combos', 'Burgers', 'Pizzas', 'Beverages', 'Desserts']

const SERVICE_MODES: ServiceMode[] = ['Dine-in', 'Takeaway', 'Delivery']
const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'UPI', 'Card']
const QUICK_DISCOUNTS = [0, 5, 10]

const currency = (value: number) => `₹${Math.round(value)}`

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16.8" y2="16.8" />
  </svg>
)

const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="3" />
    <path d="M5 19c1.5-3 4-4.5 7-4.5s5.5 1.5 7 4.5" />
  </svg>
)

const PersonAddIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 8h5" />
    <path d="M19.5 5.5v5" />
    <circle cx="10" cy="8" r="3" />
    <path d="M3 19c1.5-3 4-4.5 7-4.5s5.5 1.5 7 4.5" />
  </svg>
)

const DiscountIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="7" y1="17" x2="17" y2="7" />
    <circle cx="8" cy="8" r="2" />
    <circle cx="16" cy="16" r="2" />
  </svg>
)

const SplitIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 6h16" />
    <path d="M12 6v12" />
    <path d="M4 18h8" />
    <path d="M16 18h4" />
  </svg>
)

const PrintIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="7" y="3" width="10" height="5" />
    <rect x="6" y="14" width="12" height="7" />
    <path d="M6 10H5a2 2 0 0 0-2 2v2h3" />
    <path d="M18 14h3v-2a2 2 0 0 0-2-2h-1" />
  </svg>
)

const HoldIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="7" y="6" width="3" height="12" />
    <rect x="14" y="6" width="3" height="12" />
  </svg>
)

const CashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="6" width="18" height="12" rx="2" />
    <circle cx="12" cy="12" r="2.5" />
  </svg>
)

const UpiIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 16l4-8 4 8 4-8" />
  </svg>
)

const CardIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="6" width="18" height="12" rx="2" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
)

const BellIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 17H5.5a1.5 1.5 0 0 1-1.2-2.4L6 12V9a6 6 0 1 1 12 0v3l1.7 2.6a1.5 1.5 0 0 1-1.2 2.4H17" />
    <path d="M10 17a2 2 0 0 0 4 0" />
  </svg>
)

const ChevronDownIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

const pickSecondaryMethod = (primary: PaymentMethod): PaymentMethod => {
  if (primary !== 'Cash') return 'Cash'
  return 'UPI'
}

const BillingPOS: React.FC = () => {
  const navigate = useNavigate()
  const userMenuRef = useRef<HTMLDivElement>(null)
  const [orderNumber, setOrderNumber] = useState(START_ORDER_NUMBER)
  const [serviceMode, setServiceMode] = useState<ServiceMode>('Dine-in')
  const [selectedTable, setSelectedTable] = useState<string>(DEFAULT_TABLE)
  const [takeawayName, setTakeawayName] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [deliveryFeeDraft, setDeliveryFeeDraft] = useState('40')
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('All Items')
  const [cart, setCart] = useState<CartItem[]>([
    { item: MENU_ITEMS[0], qty: 2 },
    { item: MENU_ITEMS[2], qty: 1 },
    { item: MENU_ITEMS[4], qty: 2 },
  ])
  const [discountPercent, setDiscountPercent] = useState(10)
  const [discountDraft, setDiscountDraft] = useState('10')
  const [showDiscountEditor, setShowDiscountEditor] = useState(false)
  const [splitPrimaryMethod, setSplitPrimaryMethod] = useState<PaymentMethod>('UPI')
  const [splitSecondaryMethod, setSplitSecondaryMethod] = useState<PaymentMethod>('Cash')
  const [splitPrimaryAmountDraft, setSplitPrimaryAmountDraft] = useState('0')
  const [showSplitPanel, setShowSplitPanel] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash')
  const [heldBills, setHeldBills] = useState<HeldBill[]>([])
  const [toast, setToast] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)

  const currentOrderId = `#${orderNumber}`

  const categoryCounts = useMemo(() => {
    return CATEGORIES.reduce<Record<CategoryKey, number>>((acc, category) => {
      acc[category] = category === 'All Items'
        ? MENU_ITEMS.length
        : MENU_ITEMS.filter((item) => item.category === category).length
      return acc
    }, {
      'All Items': 0,
      Combos: 0,
      Burgers: 0,
      Pizzas: 0,
      Beverages: 0,
      Desserts: 0,
    })
  }, [])

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase()
    return MENU_ITEMS.filter((item) => {
      const inCategory = activeCategory === 'All Items' || item.category === activeCategory
      const inSearch =
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      return inCategory && inSearch
    })
  }, [activeCategory, search])

  const subtotal = useMemo(
    () => cart.reduce((sum, cartItem) => sum + cartItem.item.price * cartItem.qty, 0),
    [cart],
  )

  const weightedTaxPercent = useMemo(() => {
    if (subtotal === 0) return 0
    const weightedTax = cart.reduce(
      (sum, cartItem) => sum + cartItem.item.price * cartItem.qty * (cartItem.item.taxPercent / 100),
      0,
    )
    return (weightedTax / subtotal) * 100
  }, [cart, subtotal])

  const discountAmount = subtotal * (discountPercent / 100)
  const taxableBase = Math.max(subtotal - discountAmount, 0)
  const gstAmount = taxableBase * (weightedTaxPercent / 100)
  const deliveryFee = Number.isNaN(Number.parseFloat(deliveryFeeDraft))
    ? 0
    : Math.max(Number.parseFloat(deliveryFeeDraft), 0)
  const serviceCharge = serviceMode === 'Takeaway' ? 20 : serviceMode === 'Delivery' ? deliveryFee : 0
  const serviceChargeLabel = serviceMode === 'Takeaway' ? 'Packaging charge' : 'Delivery charge'
  const grandTotal = taxableBase + gstAmount + serviceCharge

  const splitPrimaryAmount = useMemo(() => {
    const parsed = Number.parseFloat(splitPrimaryAmountDraft)
    if (Number.isNaN(parsed)) return 0
    return Math.min(Math.max(parsed, 0), Math.max(grandTotal, 0))
  }, [grandTotal, splitPrimaryAmountDraft])

  const splitSecondaryAmount = Math.max(grandTotal - splitPrimaryAmount, 0)

  const paymentBreakdown = useMemo(() => {
    if (!showSplitPanel) {
      return [{ method: paymentMethod, amount: grandTotal }]
    }

    return [
      { method: splitPrimaryMethod, amount: splitPrimaryAmount },
      { method: splitSecondaryMethod, amount: splitSecondaryAmount },
    ].filter((row) => row.amount > 0)
  }, [
    grandTotal,
    paymentMethod,
    showSplitPanel,
    splitPrimaryAmount,
    splitPrimaryMethod,
    splitSecondaryAmount,
    splitSecondaryMethod,
  ])

  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2000)
  }

  useEffect(() => {
    const onOutsideClick = (event: MouseEvent) => {
      if (!userMenuRef.current) return
      if (!userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false)
      }
    }

    if (showUserMenu) {
      document.addEventListener('mousedown', onOutsideClick)
    }

    return () => {
      document.removeEventListener('mousedown', onOutsideClick)
    }
  }, [showUserMenu])

  const applyDiscount = () => {
    const parsed = Number.parseInt(discountDraft, 10)
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 80) {
      showToast('Discount must be between 0% and 80%')
      return
    }

    setDiscountPercent(parsed)
    setShowDiscountEditor(false)
    showToast(`Discount updated to ${parsed}%`)
  }

  const printKOT = () => {
    if (cart.length === 0) {
      showToast('Add items before printing KOT')
      return
    }

    const kotRows = cart
      .map(
        (cartItem, index) =>
          `<tr><td>${index + 1}</td><td>${cartItem.item.name}</td><td>${cartItem.qty}</td></tr>`,
      )
      .join('')

    const printWindow = window.open('', '_blank', 'width=480,height=700')
    if (!printWindow) {
      showToast('Popup blocked. Allow popups to print KOT.')
      return
    }

    const serviceMeta =
      serviceMode === 'Dine-in'
        ? `Table: ${selectedTable}`
        : serviceMode === 'Takeaway'
          ? `Takeaway: ${takeawayName || 'Walk-in Pickup'}`
          : `Delivery: ${deliveryAddress || 'Address pending'}`

    const content = `
      <html>
        <head>
          <title>KOT ${currentOrderId}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
            body { font-family: 'Manrope', 'Segoe UI', Tahoma, sans-serif; padding: 18px; color: #111; }
            h2 { margin: 0 0 10px; font-size: 28px; }
            .meta { margin-bottom: 16px; font-size: 16px; color: #555; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border-bottom: 1px solid #ddd; padding: 10px 6px; font-size: 17px; text-align: left; }
            th { font-size: 15px; }
            .right { text-align: right; }
          </style>
        </head>
        <body>
          <h2>Kitchen Order Ticket</h2>
          <div class="meta">Order: ${currentOrderId} | Mode: ${serviceMode} | ${serviceMeta}</div>
          <table>
            <thead>
              <tr><th>#</th><th>Item</th><th class="right">Qty</th></tr>
            </thead>
            <tbody>${kotRows}</tbody>
          </table>
        </body>
      </html>
    `

    printWindow.document.write(content)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
    printWindow.close()

    showToast('KOT sent to printer')
  }

  const printReceiptDocument = (markAsPaid: boolean) => {
    if (cart.length === 0) {
      showToast('Cart is empty')
      return false
    }

    const itemRows = cart
      .map(
        (cartItem) =>
          `<tr>
             <td>${cartItem.item.name}</td>
             <td class="center">${cartItem.qty}</td>
             <td class="right">${currency(cartItem.item.price)}</td>
             <td class="right">${currency(cartItem.item.price * cartItem.qty)}</td>
           </tr>`,
      )
      .join('')

    const paymentRows = paymentBreakdown
      .map((row) => `<div class="line"><span>${row.method}</span><strong>${currency(row.amount)}</strong></div>`)
      .join('')

    const serviceMeta =
      serviceMode === 'Dine-in'
        ? selectedTable
        : serviceMode === 'Takeaway'
          ? takeawayName || 'Walk-in Pickup'
          : deliveryAddress || 'Address pending'

    const serviceChargeLine =
      serviceCharge > 0
        ? `<div class="line"><span>${serviceChargeLabel}</span><strong>${currency(serviceCharge)}</strong></div>`
        : ''

    const receiptWindow = window.open('', '_blank', 'width=520,height=760')
    if (!receiptWindow) {
      showToast('Popup blocked. Allow popups to print receipt.')
      return false
    }

    const status = markAsPaid ? 'PAID' : 'UNPAID PREVIEW'
    const content = `
      <html>
        <head>
          <title>Receipt ${currentOrderId}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
            @page { size: auto; margin: 10mm; }
            body { font-family: 'Manrope', 'Segoe UI', Tahoma, sans-serif; padding: 8px; color: #111; }
            .receipt { width: 100%; }
            h2 { margin: 0 0 8px; font-size: 28px; line-height: 1.1; }
            .meta { font-size: 16px; color: #555; margin-bottom: 14px; }
            .badge { display: inline-block; margin-bottom: 14px; padding: 7px 12px; border-radius: 999px; background: #eef2f7; font-size: 14px; font-weight: 700; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
            th, td { border-bottom: 1px solid #ddd; padding: 10px 6px; font-size: 16px; }
            th { text-align: left; font-size: 14px; color: #555; }
            .center { text-align: center; }
            .right { text-align: right; }
            .summary { border-top: 1px dashed #bbb; padding-top: 12px; }
            .line { display: flex; justify-content: space-between; font-size: 16px; margin: 7px 0; }
            .line.total { font-size: 30px; font-weight: 800; margin-top: 12px; }
            .section { margin-top: 14px; }
            .section-title { font-size: 14px; color: #555; margin-bottom: 6px; }
          </style>
        </head>
        <body>
          <div class="receipt">
            <h2>Restaurant POS Receipt</h2>
            <div class="meta">Order: ${currentOrderId} | ${serviceMode} | ${serviceMeta}</div>
            <div class="badge">${status}</div>

            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th class="center">Qty</th>
                  <th class="right">Price</th>
                  <th class="right">Amount</th>
                </tr>
              </thead>
              <tbody>${itemRows}</tbody>
            </table>

            <div class="summary">
              <div class="line"><span>Subtotal</span><strong>${currency(subtotal)}</strong></div>
              <div class="line"><span>Discount (${discountPercent}%)</span><strong>- ${currency(discountAmount)}</strong></div>
              <div class="line"><span>GST</span><strong>${currency(gstAmount)}</strong></div>
              ${serviceChargeLine}
              <div class="line total"><span>Total</span><strong>${currency(grandTotal)}</strong></div>
            </div>

            <div class="section">
              <div class="section-title">Payment Breakdown</div>
              ${paymentRows}
            </div>
          </div>
        </body>
      </html>
    `

    receiptWindow.document.write(content)
    receiptWindow.document.close()
    receiptWindow.focus()
    receiptWindow.print()
    receiptWindow.close()

    showToast(markAsPaid ? 'Payment completed and receipt printed' : 'Receipt printed')
    return true
  }

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((cartItem) => cartItem.item.id === item.id)
      if (existing) {
        return prev.map((cartItem) =>
          cartItem.item.id === item.id ? { ...cartItem, qty: cartItem.qty + 1 } : cartItem,
        )
      }
      return [...prev, { item, qty: 1 }]
    })
  }

  const updateQty = (itemId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((cartItem) =>
          cartItem.item.id === itemId ? { ...cartItem, qty: Math.max(1, cartItem.qty + delta) } : cartItem,
        )
        .filter((cartItem) => cartItem.qty > 0),
    )
  }

  const removeItem = (itemId: number) => {
    setCart((prev) => prev.filter((cartItem) => cartItem.item.id !== itemId))
  }

  const handleHoldBill = () => {
    if (cart.length === 0) {
      showToast('Cart is empty')
      return
    }

    const bill: HeldBill = {
      id: `hold-${Date.now()}`,
      orderId: currentOrderId,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      cart: cart.map((item) => ({ ...item })),
      discountPercent,
      splitEnabled: showSplitPanel,
      splitPrimaryMethod,
      splitSecondaryMethod,
      splitPrimaryAmount,
      serviceMode,
      selectedTable,
      takeawayName,
      deliveryAddress,
      deliveryFee,
    }

    setHeldBills((prev) => [bill, ...prev].slice(0, 6))
    setCart([])
    setDiscountPercent(0)
    setDiscountDraft('0')
    setShowSplitPanel(false)
    setSplitPrimaryMethod('UPI')
    setSplitSecondaryMethod('Cash')
    setSplitPrimaryAmountDraft('0')
    setTakeawayName('')
    setDeliveryAddress('')
    setDeliveryFeeDraft('40')
    setSelectedTable(DEFAULT_TABLE)
    setOrderNumber((prev) => prev + 1)
    showToast(`Bill ${currentOrderId} moved to hold`)
  }

  const handlePrint = () => {
    printReceiptDocument(false)
  }

  const restoreHeldBill = (held: HeldBill) => {
    setCart(held.cart)
    setDiscountPercent(held.discountPercent)
    setDiscountDraft(String(held.discountPercent))
    setShowSplitPanel(held.splitEnabled)
    setSplitPrimaryMethod(held.splitPrimaryMethod)
    setSplitSecondaryMethod(held.splitSecondaryMethod)
    setSplitPrimaryAmountDraft(String(held.splitPrimaryAmount))
    setServiceMode(held.serviceMode)
    setSelectedTable(held.selectedTable)
    setTakeawayName(held.takeawayName)
    setDeliveryAddress(held.deliveryAddress)
    setDeliveryFeeDraft(String(held.deliveryFee))
    setHeldBills((prev) => prev.filter((item) => item.id !== held.id))
    showToast(`Restored ${held.orderId}`)
  }

  const removeHeldBill = (id: string) => {
    setHeldBills((prev) => prev.filter((item) => item.id !== id))
    showToast('Held bill removed')
  }

  const handleProfileClick = () => {
    setShowUserMenu(false)
    showToast('Profile section coming soon')
  }

  const handleLogout = () => {
    localStorage.removeItem('isAdminLoggedIn')
    navigate('/', { replace: true })
  }

  const handlePayAndPrint = () => {
    if (cart.length === 0) {
      showToast('Cart is empty')
      return
    }

    if (serviceMode === 'Delivery' && deliveryAddress.trim().length < 8) {
      showToast('Please enter a valid delivery address')
      return
    }

    if (serviceMode === 'Takeaway' && takeawayName.trim().length === 0) {
      showToast('Please enter customer name for takeaway')
      return
    }

    if (showSplitPanel && paymentBreakdown.length < 2) {
      showToast('Split payment needs amount in at least two methods')
      return
    }

    const printed = printReceiptDocument(true)
    if (!printed) {
      return
    }

    setCart([])
    setDiscountPercent(0)
    setDiscountDraft('0')
    setShowSplitPanel(false)
    setSplitPrimaryMethod('UPI')
    setSplitSecondaryMethod('Cash')
    setSplitPrimaryAmountDraft('0')
    setTakeawayName('')
    setDeliveryAddress('')
    setDeliveryFeeDraft('40')
    setSelectedTable(DEFAULT_TABLE)
    setOrderNumber((prev) => prev + 1)
  }

  return (
    <div className="pos-page">
      <div className="pos-header-row">
        <div className="pos-title-wrap">
          <h1>POS/Billing</h1>
          <span className="pos-online-pill">
            <span className="pos-online-dot" /> Online & Synced
          </span>
        </div>
        <div className="pos-mode-tabs" role="tablist" aria-label="Service mode">
          {SERVICE_MODES.map((mode) => (
            <button
              key={mode}
              className={`pos-mode-tab${serviceMode === mode ? ' active' : ''}`}
              onClick={() => setServiceMode(mode)}
              role="tab"
              aria-selected={serviceMode === mode}
            >
              {mode}
            </button>
          ))}
        </div>
        <button className="pos-table-chip" type="button">
          {serviceMode === 'Dine-in' ? selectedTable : serviceMode}
        </button>
        <div className="pos-header-right">
          <button className="pos-bell-btn" type="button" aria-label="Notifications">
            <BellIcon />
          </button>
          <div className="pos-user-menu-wrap" ref={userMenuRef}>
            <button
              className="pos-user-pill"
              type="button"
              onClick={() => setShowUserMenu((prev) => !prev)}
              aria-expanded={showUserMenu}
              aria-haspopup="menu"
            >
              <img src="https://i.pravatar.cc/64?img=47" alt="Sarah Jenkins" />
              <span>
                <strong>Sarah Jenkins</strong>
                <small>Manager - Main Branch</small>
              </span>
              <ChevronDownIcon />
            </button>

            {showUserMenu && (
              <div className="pos-user-dropdown" role="menu" aria-label="User menu">
                <button type="button" onClick={handleProfileClick}>
                  Profile
                </button>
                <button type="button" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pos-main-grid">
        <section className="pos-catalog-panel">
          <div className="pos-catalog-toolbar">
            <div className="pos-search-wrap">
              <SearchIcon />
              <input
                type="text"
                placeholder="Search menu items, SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search menu items"
              />
            </div>
          </div>

          <div className="pos-category-row" role="tablist" aria-label="Menu category tabs">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                className={`pos-category-tab${activeCategory === category ? ' active' : ''}`}
                onClick={() => setActiveCategory(category)}
                role="tab"
                aria-selected={activeCategory === category}
              >
                {category}
                <span>{categoryCounts[category]}</span>
              </button>
            ))}
          </div>

          <div className="pos-items-grid">
            {filteredMenu.map((menuItem) => (
              <article className="pos-item-card" key={menuItem.id}>
                <img src={menuItem.image} alt={menuItem.name} />
                <div className="pos-item-body">
                  <h3>{menuItem.name}</h3>
                  <div className="pos-item-meta">
                    <span>{menuItem.descriptor}</span>
                    <span>GST {menuItem.taxPercent}%</span>
                  </div>
                  <div className="pos-item-footer">
                    <strong>{currency(menuItem.price)}</strong>
                    <button onClick={() => addToCart(menuItem)} aria-label={`Add ${menuItem.name}`}>
                      +
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="pos-order-panel">
          <div className="pos-order-head">
            <h2>Current Order</h2>
            <span>{currentOrderId}</span>
          </div>

          <button className="pos-customer-pill" type="button">
            <span className="pos-customer-left">
              <UserIcon />
              Walk-in Customer
            </span>
            <span className="pos-customer-add">
              <PersonAddIcon />
            </span>
          </button>

          <div className="pos-service-panel">
            {serviceMode === 'Dine-in' && (
              <>
                <p>Select Table</p>
                <div className="pos-service-options">
                  {TABLE_OPTIONS.map((table) => (
                    <button
                      key={table}
                      className={selectedTable === table ? 'active' : ''}
                      onClick={() => setSelectedTable(table)}
                    >
                      {table.replace('Table ', '')}
                    </button>
                  ))}
                </div>
              </>
            )}

            {serviceMode === 'Takeaway' && (
              <>
                <p>Takeaway Details</p>
                <input
                  type="text"
                  placeholder="Customer name"
                  value={takeawayName}
                  onChange={(e) => setTakeawayName(e.target.value)}
                />
                <small>Packaging charge: {currency(20)}</small>
              </>
            )}

            {serviceMode === 'Delivery' && (
              <>
                <p>Delivery Details</p>
                <textarea
                  placeholder="Enter delivery address"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                />
                <div className="pos-delivery-fee-row">
                  <label htmlFor="delivery-fee">Delivery fee</label>
                  <input
                    id="delivery-fee"
                    type="number"
                    min={0}
                    value={deliveryFeeDraft}
                    onChange={(e) => setDeliveryFeeDraft(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>

          <div className="pos-order-actions">
            <button
              type="button"
              onClick={() => {
                setDiscountDraft(String(discountPercent))
                setShowDiscountEditor((prev) => !prev)
              }}
            >
              <DiscountIcon />
              <span>Discount</span>
            </button>
            <button type="button" onClick={() => setShowSplitPanel((prev) => !prev)}>
              <SplitIcon />
              <span>Split Bill</span>
            </button>
            <button type="button" onClick={printKOT}>
              <PrintIcon />
              <span>Print KOT</span>
            </button>
            <button type="button" onClick={handleHoldBill}>
              <HoldIcon />
              <span>Hold Bill</span>
            </button>
          </div>

          {showDiscountEditor && (
            <div className="pos-discount-editor">
              <label htmlFor="discount-input">Discount %</label>
              <input
                id="discount-input"
                type="number"
                min={0}
                max={80}
                value={discountDraft}
                onChange={(e) => setDiscountDraft(e.target.value)}
              />
              <div className="pos-discount-editor-actions">
                <button type="button" onClick={() => setShowDiscountEditor(false)}>Cancel</button>
                <button type="button" onClick={applyDiscount}>Apply</button>
              </div>
            </div>
          )}

          <div className="pos-cart-list">
            {cart.length === 0 && <p className="pos-empty-cart">No items in cart</p>}
            {cart.map((cartItem) => (
              <div className="pos-cart-item" key={cartItem.item.id}>
                <div>
                  <h4>{cartItem.item.name}</h4>
                  <small>{currency(cartItem.item.price)} each</small>
                </div>
                <div className="pos-cart-controls">
                  <div className="pos-qty-stepper">
                    <button onClick={() => updateQty(cartItem.item.id, -1)} aria-label="Decrease quantity">
                      -
                    </button>
                    <span>{cartItem.qty}</span>
                    <button onClick={() => updateQty(cartItem.item.id, 1)} aria-label="Increase quantity">
                      +
                    </button>
                  </div>
                  <strong>{currency(cartItem.item.price * cartItem.qty)}</strong>
                  <button className="pos-remove-btn" onClick={() => removeItem(cartItem.item.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pos-bill-summary">
            <div>
              <span>Subtotal</span>
              <strong>{currency(subtotal)}</strong>
            </div>
            <div>
              <span>
                Bill discount
                <div className="pos-discount-quick">
                  {QUICK_DISCOUNTS.map((discount) => (
                    <button
                      key={discount}
                      className={discountPercent === discount ? 'active' : ''}
                      onClick={() => setDiscountPercent(discount)}
                    >
                      {discount}%
                    </button>
                  ))}
                </div>
              </span>
              <strong className="negative">-{currency(discountAmount)}</strong>
            </div>
            <div>
              <span>GST auto-calculation ({weightedTaxPercent.toFixed(1)}%)</span>
              <strong>{currency(gstAmount)}</strong>
            </div>
            {serviceCharge > 0 && (
              <div>
                <span>{serviceChargeLabel}</span>
                <strong>{currency(serviceCharge)}</strong>
              </div>
            )}
            <div className="pos-grand-total">
              <span>Total</span>
              <strong>{currency(grandTotal)}</strong>
            </div>
          </div>

          {showSplitPanel && <div className="pos-split-panel">
            <div className="pos-split-head">
              <p>Split by payment methods</p>
            </div>

            <div className="pos-split-config-row">
              <label>Primary method</label>
              <div className="pos-split-methods">
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method}
                    className={splitPrimaryMethod === method ? 'active' : ''}
                    onClick={() => {
                      setSplitPrimaryMethod(method)
                      if (splitSecondaryMethod === method) {
                        setSplitSecondaryMethod(pickSecondaryMethod(method))
                      }
                    }}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <div className="pos-split-config-row">
              <label>Amount via {splitPrimaryMethod}</label>
              <input
                type="number"
                min={0}
                max={Math.max(grandTotal, 0)}
                value={splitPrimaryAmountDraft}
                onChange={(e) => setSplitPrimaryAmountDraft(e.target.value)}
              />
            </div>

            <div className="pos-split-config-row">
              <label>Remaining method</label>
              <div className="pos-split-methods">
                {PAYMENT_METHODS.filter((method) => method !== splitPrimaryMethod).map((method) => (
                  <button
                    key={method}
                    className={splitSecondaryMethod === method ? 'active' : ''}
                    onClick={() => setSplitSecondaryMethod(method)}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <div className="pos-split-amounts">
              <div>
                <span>{splitPrimaryMethod}</span>
                <strong>{currency(splitPrimaryAmount)}</strong>
              </div>
              <div>
                <span>{splitSecondaryMethod}</span>
                <strong>{currency(splitSecondaryAmount)}</strong>
              </div>
            </div>
          </div>}

          <div className="pos-payment-methods">
            <button
              className={paymentMethod === 'Cash' ? 'active' : ''}
              onClick={() => setPaymentMethod('Cash')}
            >
              <CashIcon />
              <span>Cash</span>
            </button>
            <button
              className={paymentMethod === 'UPI' ? 'active' : ''}
              onClick={() => setPaymentMethod('UPI')}
            >
              <UpiIcon />
              <span>UPI</span>
            </button>
            <button
              className={paymentMethod === 'Card' ? 'active' : ''}
              onClick={() => setPaymentMethod('Card')}
            >
              <CardIcon />
              <span>Card</span>
            </button>
          </div>

          <div className="pos-action-row">
            <button className="pos-secondary" onClick={handlePrint}>Print Receipt</button>
            <button className="pos-primary" onClick={handlePayAndPrint}>Pay & Print Bill</button>
          </div>

          {heldBills.length > 0 && (
            <div className="pos-held-list">
              <h3>Held Bills</h3>
              {heldBills.map((held) => (
                <div key={held.id} className="pos-held-item">
                  <div>
                    <strong>{held.orderId}</strong>
                    <small>{held.createdAt}</small>
                  </div>
                  <div className="pos-held-actions">
                    <button onClick={() => restoreHeldBill(held)}>Restore</button>
                    <button onClick={() => removeHeldBill(held.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      {toast && <div className="pos-toast">{toast}</div>}
    </div>
  )
}

export default BillingPOS
