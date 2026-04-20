import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Bell, ChevronDown, Search, User, UserPlus } from 'lucide-react'
import { foodItemService } from '../services/foodItemService'
import { categoryService, CategoryType } from '../services/categoryService'
import { tableService, TableItem } from '../services/tableService'

type ServiceMode = 'Dine-in' | 'Takeaway' | 'Delivery'
type PaymentMethod = 'Cash' | 'UPI' | 'Card'
type TableStatus = 'available' | 'occupied' | 'billing'
type TableZone = 'Main Hall' | 'Window Side' | 'Private Booth' | 'Outdoor'
type CategoryKey = string
type AddressLabel = 'Home' | 'Work' | 'Other'

interface MenuItem {
  id: number
  name: string
  category: string
  descriptor: string
  price: number
  mrp: number
  taxPercent: number
  image: string
  stock: number
}

interface CartItem {
  item: MenuItem
  qty: number
}

interface TableOrderState {
  cart: CartItem[]
  discountPercent: number
  discountDraft: string
  showSplitPanel: boolean
  splitPrimaryMethod: PaymentMethod
  splitSecondaryMethod: PaymentMethod
  splitPrimaryAmountDraft: string
  paymentMethod: PaymentMethod
}

interface TableMeta {
  seats: number
  status: TableStatus
  zone: TableZone
  features: string[]
  note: string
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
  deliveryCustomerName: string
  deliveryCustomerNumber: string
  deliveryCityPinCode: string
  deliveryLabel: AddressLabel
  deliveryHouseBlock: string
  deliveryLandmark: string
  deliveryStreet: string
  deliveryLocality: string
  deliveryAddress: string
}

const START_ORDER_NUMBER = 1042
const DEFAULT_TABLE = ''
const INITIAL_TABLE_OPTIONS: string[] = []
const EMPTY_TABLE_ORDER: TableOrderState = {
  cart: [],
  discountPercent: 0,
  discountDraft: '0',
  showSplitPanel: false,
  splitPrimaryMethod: 'UPI',
  splitSecondaryMethod: 'Cash',
  splitPrimaryAmountDraft: '0',
  paymentMethod: 'Cash',
}

const SERVICE_MODES: ServiceMode[] = ['Dine-in', 'Takeaway', 'Delivery']
const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'UPI', 'Card']
const DELIVERY_LABELS: AddressLabel[] = ['Home', 'Work', 'Other']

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
  const [searchParams] = useSearchParams()
  const userMenuRef = useRef<HTMLDivElement>(null)
  const paymentDropdownRef = useRef<HTMLDivElement>(null)
  const [orderNumber, setOrderNumber] = useState(START_ORDER_NUMBER)
  const [serviceMode, setServiceMode] = useState<ServiceMode>(() => {
    const mode = searchParams.get('mode')
    return (mode as ServiceMode) || 'Dine-in'
  })
  const [selectedTable, setSelectedTable] = useState<string>(DEFAULT_TABLE)
  const [tableOptions, setTableOptions] = useState<string[]>(INITIAL_TABLE_OPTIONS)
  const [takeawayName, setTakeawayName] = useState('')
  const [deliveryCustomerName, setDeliveryCustomerName] = useState('')
  const [deliveryCustomerNumber, setDeliveryCustomerNumber] = useState('')
  const [deliveryCityPinCode, setDeliveryCityPinCode] = useState('')
  const [deliveryLabel, setDeliveryLabel] = useState<AddressLabel>('Home')
  const [deliveryHouseBlock, setDeliveryHouseBlock] = useState('')
  const [deliveryLandmark, setDeliveryLandmark] = useState('')
  const [deliveryStreet, setDeliveryStreet] = useState('')
  const [deliveryLocality, setDeliveryLocality] = useState('')
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('All Items')
  const [cart, setCart] = useState<CartItem[]>([])
  const [discountPercent, setDiscountPercent] = useState(0)
  const [discountDraft, setDiscountDraft] = useState('0')
  const [showDiscountEditor, setShowDiscountEditor] = useState(false)
  const [splitPrimaryMethod, setSplitPrimaryMethod] = useState<PaymentMethod>('UPI')
  const [splitSecondaryMethod, setSplitSecondaryMethod] = useState<PaymentMethod>('Cash')
  const [splitPrimaryAmountDraft, setSplitPrimaryAmountDraft] = useState('0')
  const [showSplitPanel, setShowSplitPanel] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash')
  const [tableOrders, setTableOrders] = useState<Record<string, TableOrderState>>({
    [DEFAULT_TABLE]: {
      cart: [],
      discountPercent: 0,
      discountDraft: '0',
      showSplitPanel: false,
      splitPrimaryMethod: 'UPI',
      splitSecondaryMethod: 'Cash',
      splitPrimaryAmountDraft: '0',
      paymentMethod: 'Cash',
    },
  })
  const [heldBills, setHeldBills] = useState<HeldBill[]>([])
  const [toast, setToast] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showPaymentDropdown, setShowPaymentDropdown] = useState(false)
  const [showAddTableModal, setShowAddTableModal] = useState(false)
  const [showDeleteTableModal, setShowDeleteTableModal] = useState(false)
  const [tableFormName, setTableFormName] = useState('')
  const [foodItems, setFoodItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<string[]>(['All Items'])
  const [loading, setLoading] = useState(true)
  const [tableToDelete, setTableToDelete] = useState<string | null>(null)
  const [tableIdMap, setTableIdMap] = useState<Record<string, number>>({})
  const [tableMeta, setTableMeta] = useState<Record<string, TableMeta>>(
    INITIAL_TABLE_OPTIONS.reduce<Record<string, TableMeta>>((acc, table) => {
      acc[table] = {
        seats: 4,
        status: 'available',
        zone: 'Main Hall',
        features: [],
        note: '',
      }
      return acc
    }, {}),
  )

  const currentOrderId = `#${orderNumber}`

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [foodItemsResponse, categoriesResponse, tablesResponse] = await Promise.all([
          foodItemService.getAllFoodItems(),
          categoryService.getAllCategories(),
          tableService.getAllTables(),
        ])

        if (foodItemsResponse.success && categoriesResponse.success) {
          const allCategories = categoriesResponse.data?.categoryResponse || []
          const foodCategories = allCategories
            .filter((cat: any) => cat.type === 'FOOD_ITEM' || cat.type === CategoryType.FOOD_ITEM)
            .map((cat: any) => cat.name)

          const rawItems = foodItemsResponse.data?.data?.data || 
                          foodItemsResponse.data?.data || 
                          foodItemsResponse.data?.foodItemResponseList || 
                          foodItemsResponse.data || [];
          
          const foodItemsArray = Array.isArray(rawItems) ? rawItems : [];

          const mappedFoodItems: MenuItem[] = foodItemsArray
            .filter((item: any) => {
              // Ensure we only show items that belong to a food category
              const itemCat = item.category?.categoryName || item.categoryName;
              return foodCategories.includes(itemCat);
            })
            .map((item: any) => ({
              id: item.foodItemId,
              name: item.name,
              category: item.category?.categoryName || item.categoryName || 'Uncategorized',
              descriptor: item.description || item.type,
              price: item.price,
              mrp: item.mrp || item.price * 1.2,
              taxPercent: 5,
              image: item.imageUrl || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
              stock: item.stockQuantity || item.stock || 0
            }))

          const categoryNames = ['All Items', ...foodCategories]

          setFoodItems(mappedFoodItems)
          setCategories(categoryNames)
        } else {
          showToast('Failed to load menu data')
        }

        if (tablesResponse.success) {
          const tables: TableItem[] = tablesResponse.data?.details || tablesResponse.data?.data || []
          if (tables.length > 0) {
            const tableNames = tables.map((t: TableItem) => t.tableName)
            const idMap: Record<string, number> = {}
            tables.forEach((t: TableItem) => {
              idMap[t.tableName] = t.tableID
            })
            setTableOptions(tableNames)
            setTableIdMap(idMap)
            setSelectedTable(tableNames[0])
            setTableMeta(
              tableNames.reduce<Record<string, TableMeta>>((acc, name) => {
                acc[name] = { seats: 4, status: 'available', zone: 'Main Hall', features: [], note: '' }
                return acc
              }, {})
            )
            setTableOrders((prev) => {
              const next: Record<string, TableOrderState> = {}
              tableNames.forEach((name) => {
                next[name] = prev[name] ?? { ...EMPTY_TABLE_ORDER, cart: [] }
              })
              return next
            })
          }
        } else {
          showToast('Failed to load tables')
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        showToast('Error loading menu data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const categoryCounts = useMemo(() => {
    return categories.reduce<Record<string, number>>((acc, category) => {
      acc[category] = category === 'All Items'
        ? foodItems.length
        : foodItems.filter((item) => item.category === category).length
      return acc
    }, {})
  }, [categories, foodItems])

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase()
    return foodItems.filter((item) => {
      const inCategory = activeCategory === 'All Items' || item.category === activeCategory
      const inSearch =
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      return inCategory && inSearch
    })
  }, [activeCategory, search, foodItems])

  const subtotal = useMemo(
    () => cart.reduce((sum, cartItem) => sum + cartItem.item.price * cartItem.qty, 0),
    [cart],
  )

  const mrpTotal = useMemo(
    () => cart.reduce((sum, cartItem) => sum + cartItem.item.mrp * cartItem.qty, 0),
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
  const deliveryAddress = useMemo(() => {
    const parts = [
      deliveryHouseBlock.trim(),
      deliveryLandmark.trim(),
      deliveryStreet.trim(),
      deliveryLocality.trim(),
    ].filter(Boolean)
    return parts.join(', ')
  }, [deliveryHouseBlock, deliveryLandmark, deliveryStreet, deliveryLocality])
  const grandTotal = taxableBase + gstAmount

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

  const buildCurrentTableOrder = (): TableOrderState => ({
    cart: cart.map((item) => ({ ...item })),
    discountPercent,
    discountDraft,
    showSplitPanel,
    splitPrimaryMethod,
    splitSecondaryMethod,
    splitPrimaryAmountDraft,
    paymentMethod,
  })

  const applyTableOrder = (order: TableOrderState) => {
    setCart(order.cart.map((item) => ({ ...item })))
    setDiscountPercent(order.discountPercent)
    setDiscountDraft(order.discountDraft)
    setShowSplitPanel(order.showSplitPanel)
    setSplitPrimaryMethod(order.splitPrimaryMethod)
    setSplitSecondaryMethod(order.splitSecondaryMethod)
    setSplitPrimaryAmountDraft(order.splitPrimaryAmountDraft)
    setPaymentMethod(order.paymentMethod)
    setShowDiscountEditor(false)
  }

  const handleSelectTable = (nextTable: string) => {
    if (nextTable === selectedTable) return

    const currentOrder = buildCurrentTableOrder()
    const nextOrder = tableOrders[nextTable] ?? { ...EMPTY_TABLE_ORDER, cart: [] }

    setTableOrders((prev) => ({
      ...prev,
      [selectedTable]: currentOrder,
      [nextTable]: prev[nextTable] ?? nextOrder,
    }))

    applyTableOrder(nextOrder)
    setSelectedTable(nextTable)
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

  useEffect(() => {
    const onOutsideClick = (event: MouseEvent) => {
      if (!paymentDropdownRef.current) return
      if (!paymentDropdownRef.current.contains(event.target as Node)) {
        setShowPaymentDropdown(false)
      }
    }

    if (showPaymentDropdown) {
      document.addEventListener('mousedown', onOutsideClick)
    }

    return () => {
      document.removeEventListener('mousedown', onOutsideClick)
    }
  }, [showPaymentDropdown])
  const handleAddTable = () => {
    const maxTableNumber = tableOptions.reduce((max, table) => {
      const match = table.match(/T(\d+)$/)
      const tableNumber = match ? Number.parseInt(match[1], 10) : 0
      return Number.isNaN(tableNumber) ? max : Math.max(max, tableNumber)
    }, 0)

    setTableFormName(`Table T${String(maxTableNumber + 1).padStart(2, '0')}`)
    setShowAddTableModal(true)
  }

  const confirmAddTable = async () => {
    const normalizedName = tableFormName.trim()

    if (!normalizedName) {
      showToast('Please enter a table name')
      return
    }

    if (tableOptions.includes(normalizedName)) {
      showToast('Table name already exists')
      return
    }

    try {
      const response = await tableService.createTable({ name: normalizedName })

      if (!response.success) {
        showToast(response.error || 'Failed to create table')
        return
      }

      const newTable = response.data
      const newTableName = newTable.tableName || newTable.name || normalizedName
      const newTableId = newTable.tableID || newTable.id

      const nextMeta: TableMeta = {
        seats: 4,
        status: 'available',
        zone: 'Main Hall',
        features: [],
        note: '',
      }

      const currentOrder = buildCurrentTableOrder()
      setTableOptions((prev) => [...prev, newTableName])
      setTableIdMap((prev) => ({ ...prev, [newTableName]: newTableId }))
      setTableOrders((prevOrders) => ({
        ...prevOrders,
        [selectedTable]: currentOrder,
        [newTableName]: { ...EMPTY_TABLE_ORDER, cart: [] },
      }))
      setTableMeta((prevMeta) => ({ ...prevMeta, [newTableName]: nextMeta }))
      applyTableOrder({ ...EMPTY_TABLE_ORDER, cart: [] })
      setSelectedTable(newTableName)
      showToast(`${newTableName} added`)
      setShowAddTableModal(false)
    } catch (error) {
      console.error('Error creating table:', error)
      showToast('Error creating table')
    }
  }

  const handleRemoveTable = () => {
    setTableToDelete(null)
    setShowDeleteTableModal(true)
  }

  const confirmDeleteTable = async () => {
    if (!tableToDelete) return

    const tableId = tableIdMap[tableToDelete]
    if (!tableId) {
      showToast('Cannot find table ID')
      return
    }

    try {
      const response = await tableService.deleteTable(tableId)

      if (!response.success) {
        showToast(response.error || 'Failed to delete table')
        return
      }

      setTableOptions((prev) => {
        if (prev.length <= 1) {
          showToast('At least one table is required')
          return prev
        }

        const nextOptions = prev.filter((table) => table !== tableToDelete)
        const selectedIndex = prev.indexOf(selectedTable)
        const nextSelectedIndex = Math.max(selectedIndex - 1, 0)
        const fallbackTable = nextOptions[nextSelectedIndex] ?? nextOptions[0]

        setTableOrders((prevOrders) => {
          const nextOrders = { ...prevOrders }
          delete nextOrders[tableToDelete]
          return nextOrders
        })

        setTableMeta((prevMeta) => {
          const nextMeta = { ...prevMeta }
          delete nextMeta[tableToDelete]
          return nextMeta
        })

        setTableIdMap((prev) => {
          const next = { ...prev }
          delete next[tableToDelete]
          return next
        })

        const fallbackOrder = tableOrders[fallbackTable] ?? { ...EMPTY_TABLE_ORDER, cart: [] }
        applyTableOrder(fallbackOrder)
        setSelectedTable(fallbackTable)
        showToast(`${tableToDelete} removed`)
        setShowDeleteTableModal(false)
        return nextOptions
      })
    } catch (error) {
      console.error('Error deleting table:', error)
      showToast('Error deleting table')
    }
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
      deliveryCustomerName,
      deliveryCustomerNumber,
      deliveryCityPinCode,
      deliveryLabel,
      deliveryHouseBlock,
      deliveryLandmark,
      deliveryStreet,
      deliveryLocality,
      deliveryAddress,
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
    setDeliveryCustomerName('')
    setDeliveryCustomerNumber('')
    setDeliveryCityPinCode('')
    setDeliveryLabel('Home')
    setDeliveryHouseBlock('')
    setDeliveryLandmark('')
    setDeliveryStreet('')
    setDeliveryLocality('')
    setTableOrders((prev) => ({
      ...prev,
      [selectedTable]: { ...EMPTY_TABLE_ORDER, cart: [] },
    }))
    setOrderNumber((prev) => prev + 1)
    showToast(`Bill ${currentOrderId} moved to hold`)
  }

  const restoreHeldBill = (held: HeldBill) => {
    const currentOrder = buildCurrentTableOrder()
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
    setDeliveryCustomerName(held.deliveryCustomerName || '')
    setDeliveryCustomerNumber(held.deliveryCustomerNumber || '')
    setDeliveryCityPinCode(held.deliveryCityPinCode || '')
    setDeliveryLabel(held.deliveryLabel || 'Home')
    setDeliveryHouseBlock(held.deliveryHouseBlock || '')
    setDeliveryLandmark(held.deliveryLandmark || '')
    setDeliveryStreet(held.deliveryStreet || '')
    setDeliveryLocality(held.deliveryLocality || '')
    setTableOrders((prev) => ({
      ...prev,
      [selectedTable]: currentOrder,
      [held.selectedTable]: {
        cart: held.cart.map((item) => ({ ...item })),
        discountPercent: held.discountPercent,
        discountDraft: String(held.discountPercent),
        showSplitPanel: held.splitEnabled,
        splitPrimaryMethod: held.splitPrimaryMethod,
        splitSecondaryMethod: held.splitSecondaryMethod,
        splitPrimaryAmountDraft: String(held.splitPrimaryAmount),
        paymentMethod: paymentMethod,
      },
    }))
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

  const handlePay = () => {
    if (cart.length === 0) {
      showToast('Cart is empty')
      return
    }

    if (serviceMode === 'Delivery' && deliveryCustomerName.trim().length === 0) {
      showToast('Please enter customer name for delivery')
      return
    }

    if (serviceMode === 'Delivery' && !/^\d{10}$/.test(deliveryCustomerNumber.trim())) {
      showToast('Please enter a valid 10-digit customer number')
      return
    }

    if (serviceMode === 'Delivery' && !/^\d{6}$/.test(deliveryCityPinCode.trim())) {
      showToast('Please enter a valid 6-digit city PIN code')
      return
    }

    if (
      serviceMode === 'Delivery' &&
      (deliveryHouseBlock.trim().length === 0 || deliveryStreet.trim().length === 0 || deliveryLocality.trim().length === 0)
    ) {
      showToast('Please fill house/building, street and locality for delivery')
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

    showToast('Payment completed')

    setCart([])
    setDiscountPercent(0)
    setDiscountDraft('0')
    setShowSplitPanel(false)
    setSplitPrimaryMethod('UPI')
    setSplitSecondaryMethod('Cash')
    setSplitPrimaryAmountDraft('0')
    setTakeawayName('')
    setDeliveryCustomerName('')
    setDeliveryCustomerNumber('')
    setDeliveryCityPinCode('')
    setDeliveryLabel('Home')
    setDeliveryHouseBlock('')
    setDeliveryLandmark('')
    setDeliveryStreet('')
    setDeliveryLocality('')
    setTableOrders((prev) => ({
      ...prev,
      [selectedTable]: { ...EMPTY_TABLE_ORDER, cart: [] },
    }))
    setOrderNumber((prev) => prev + 1)
  }

  return (
    <div className="db-page">
      <div className="db-header">
        <div className="db-header-left">
          <h1 className="db-title">POS / Billing</h1>
          <div className="db-online-badge">
            <span className="db-online-dot" />
            ONLINE & SYNCED
          </div>
        </div>
        <div className="pos-mode-tabs" role="tablist" aria-label="Service mode" style={{ margin: '0 auto', flexShrink: 0 }}>
          {SERVICE_MODES.map((mode) => (
            <button
              key={mode}
              className={`pos-mode-tab${serviceMode === mode ? ' active' : ''}`}
              onClick={() => setServiceMode(mode)}
              role="tab"
              aria-selected={serviceMode === mode ? "true" : "false"}
            >
              {mode}
            </button>
          ))}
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
              aria-expanded={showUserMenu ? "true" : "false"}
              aria-haspopup="menu"
            >
              <div className="db-user-avatar">SJ</div>
              <div className="db-user-info">
                <div className="db-user-name">Sarah Jenkins</div>
                <div className="db-user-role">Manager · Main Branch</div>
              </div>
              <ChevronDown size={14} />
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

      <div className="db-main-content" style={{ padding: '24px 32px' }}>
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
            {categories.map((category) => (
              <button
                key={category}
                className={`pos-category-tab${activeCategory === category ? ' active' : ''}`}
                onClick={() => setActiveCategory(category)}
                role="tab"
                aria-selected={activeCategory === category ? "true" : "false"}
              >
                {category}
                <span>{categoryCounts[category]}</span>
              </button>
            ))}
          </div>

          <div className="pos-items-grid">
            {loading ? (
              <div className="pos-loading">Loading menu items...</div>
            ) : (
              filteredMenu.map((menuItem) => (
                <article className={`pos-item-card${menuItem.stock <= 0 ? ' out-of-stock' : ''}`} key={menuItem.id}>
                  <button
                    type="button"
                    className="pos-item-image-btn"
                    onClick={() => menuItem.stock > 0 && addToCart(menuItem)}
                    disabled={menuItem.stock <= 0}
                    aria-label={menuItem.stock <= 0 ? `${menuItem.name} (Out of Stock)` : `Add ${menuItem.name}`}
                  >
                    <img src={menuItem.image} alt={menuItem.name} />
                    {menuItem.stock <= 0 && (
                      <div className="out-of-stock-overlay">
                        <span>OUT OF STOCK</span>
                      </div>
                    )}
                  </button>
                  <div className="pos-item-body">
                    <h3>{menuItem.name}</h3>
                    <div className="pos-item-footer">
                      <div className="pos-item-price-line">
                        <span className="pos-item-mrp">MRP {currency(menuItem.mrp)}</span>
                        <strong className="pos-item-price">{currency(menuItem.price)}</strong>
                      </div>
                      <button 
                        onClick={() => menuItem.stock > 0 && addToCart(menuItem)} 
                        disabled={menuItem.stock <= 0}
                        aria-label={`Add ${menuItem.name}`}
                        className={menuItem.stock <= 0 ? 'disabled' : ''}
                      >
                        {menuItem.stock <= 0 ? '✕' : '+'}
                      </button>
                    </div>
                  </div>
                </article>
            )))
            }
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
                  {tableOptions.map((table) => (
                    <button
                      key={table}
                      className={selectedTable === table ? 'active' : ''}
                      onClick={() => handleSelectTable(table)}
                    >
                      {table.replace('Table ', '')}
                    </button>
                  ))}
                  <button type="button" className="pos-add-table-btn" onClick={handleAddTable}>
                    + Add Table
                  </button>
                  <button type="button" className="pos-remove-table-btn" onClick={handleRemoveTable}>
                    - Remove Table
                  </button>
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
              </>
            )}

            {serviceMode === 'Delivery' && (
              <>
                <p>Delivery Details</p>
                <input
                  type="text"
                  placeholder="Customer name"
                  value={deliveryCustomerName}
                  onChange={(e) => setDeliveryCustomerName(e.target.value)}
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="Customer number"
                  value={deliveryCustomerNumber}
                  onChange={(e) => setDeliveryCustomerNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                />
                <div className="pos-delivery-label-row">
                  <label>Address label</label>
                  <div className="pos-delivery-label-options" role="tablist" aria-label="Address labels">
                    {DELIVERY_LABELS.map((label) => (
                      <button
                        key={label}
                        type="button"
                        className={deliveryLabel === label ? 'active' : ''}
                        onClick={() => setDeliveryLabel(label)}
                        role="tab"
                        aria-selected={deliveryLabel === label ? "true" : "false"}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="House no., floor, building/block"
                  value={deliveryHouseBlock}
                  onChange={(e) => setDeliveryHouseBlock(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Landmark / area name"
                  value={deliveryLandmark}
                  onChange={(e) => setDeliveryLandmark(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Street"
                  value={deliveryStreet}
                  onChange={(e) => setDeliveryStreet(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Locality"
                  value={deliveryLocality}
                  onChange={(e) => setDeliveryLocality(e.target.value)}
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="City PIN code"
                  value={deliveryCityPinCode}
                  onChange={(e) => setDeliveryCityPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
                <small>
                  Address preview: {deliveryAddress || 'Enter house/building, landmark, street and locality'}
                </small>
              </>
            )}
          </div>

          <div className="pos-order-actions">
            <button
              type="button"
              className={showDiscountEditor ? 'active' : ''}
              aria-expanded={showDiscountEditor ? "true" : "false"}
              onClick={() => {
                setDiscountDraft(String(discountPercent))
                setShowDiscountEditor((prev) => !prev)
              }}
            >
              <DiscountIcon />
              <span>Discount</span>
            </button>
            <button
              type="button"
              className={showSplitPanel ? 'active' : ''}
              aria-expanded={showSplitPanel ? "true" : "false"}
              onClick={() => setShowSplitPanel((prev) => !prev)}
            >
              <SplitIcon />
              <span>Split Bill</span>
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
                onChange={(e) => {
                  const val = e.target.value
                  setDiscountDraft(val)
                  const parsed = Number.parseInt(val, 10)
                  if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 80) {
                    setDiscountPercent(parsed)
                  }
                }}
              />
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
                  <button className="pos-remove-btn" onClick={() => removeItem(cartItem.item.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pos-bill-summary">
            <div>
              <span>Total MRP</span>
              <strong>{currency(mrpTotal)}</strong>
            </div>
            <div>
              <span>Subtotal</span>
              <strong>{currency(subtotal)}</strong>
            </div>
            <div>
              <span>Bill discount</span>
              <strong className="negative">-{currency(discountAmount)}</strong>
            </div>
            <div>
              <span>GST auto-calculation ({weightedTaxPercent.toFixed(1)}%)</span>
              <strong>{currency(gstAmount)}</strong>
            </div>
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
                aria-label={`Amount via ${splitPrimaryMethod}`}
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
          <div className="pos-payment-pay-row">
            <div className="pos-payment-mode-row" ref={paymentDropdownRef}>
              <label>Payment Mode</label>
              <button
                className="pos-payment-mode-btn"
                onClick={() => !showSplitPanel && setShowPaymentDropdown((prev) => !prev)}
                disabled={showSplitPanel}
                aria-expanded={showPaymentDropdown ? "true" : "false"}
                aria-haspopup="menu"
              >
                <span className="pos-payment-mode-text">{paymentMethod}</span>
                <ChevronDownIcon />
              </button>

              {showPaymentDropdown && !showSplitPanel && (
                <div className="pos-payment-dropdown-menu" role="menu" aria-label="Payment methods">
                  {PAYMENT_METHODS.map((method) => (
                    <button
                      key={method}
                      type="button"
                      className={`pos-payment-dropdown-item ${paymentMethod === method ? 'active' : ''}`}
                      onClick={() => {
                        setPaymentMethod(method)
                        setShowPaymentDropdown(false)
                      }}
                      role="menuitem"
                    >
                      <span>{method}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="pos-action-row">
              <button className="pos-primary" onClick={handlePay}>Pay</button>
            </div>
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

      {toast && <div className="billing-pos-toast">{toast}</div>}

      {/* Add Table Modal */}
      {showAddTableModal && (
        <div className="pos-modal-overlay" onClick={() => setShowAddTableModal(false)}>
          <div className="pos-modal pos-modal--table-editor" onClick={(e) => e.stopPropagation()}>
            <div className="pos-modal-header">
              <h2>Create Table</h2>
              <button className="pos-modal-close" onClick={() => setShowAddTableModal(false)}>×</button>
            </div>
            <div className="pos-modal-body">
              <div className="pos-modal-form-group">
                <label htmlFor="table-name">Table Name *</label>
                <input
                  id="table-name"
                  type="text"
                  placeholder="e.g., Table T07, Corner Table, VIP Table"
                  value={tableFormName}
                  onChange={(e) => setTableFormName(e.target.value)}
                  autoFocus
                />
              </div>
            </div>
            <div className="pos-modal-footer">
              <button className="pos-modal-btn-cancel" onClick={() => setShowAddTableModal(false)}>
                Cancel
              </button>
              <button className="pos-modal-btn-primary" onClick={confirmAddTable}>
                Create Table
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Table Modal */}
      {showDeleteTableModal && (
        <div className="pos-modal-overlay" onClick={() => setShowDeleteTableModal(false)}>
          <div className="pos-modal pos-modal--danger" onClick={(e) => e.stopPropagation()}>
            <div className="pos-modal-header">
              <h2>Delete Table</h2>
              <button className="pos-modal-close" onClick={() => setShowDeleteTableModal(false)}>×</button>
            </div>
            <div className="pos-modal-body">
              <p className="pos-modal-description">Select a table to delete:</p>
              <div className="pos-modal-table-list">
                {tableOptions.map((table) => (
                  <button
                    key={table}
                    type="button"
                    className={`pos-modal-table-item ${tableToDelete === table ? 'active' : ''}`}
                    onClick={() => setTableToDelete(table)}
                  >
                    <span className="pos-modal-table-name">{table}</span>
                    <span className="pos-modal-table-item-meta">
                      {tableMeta[table]?.seats ?? 4} seats • {tableMeta[table]?.zone ?? 'Main Hall'}
                    </span>
                    <span className={`pos-modal-status-chip status-${tableMeta[table]?.status ?? 'available'}`}>
                      {(tableMeta[table]?.status ?? 'available').toUpperCase()}
                    </span>
                    {selectedTable === table && <span className="pos-modal-table-badge">Currently active</span>}
                  </button>
                ))}
              </div>
              {tableToDelete && (
                <div className="pos-modal-warning">
                  ⚠️ Deleting <strong>{tableToDelete}</strong> will permanently remove this table and its data.
                </div>
              )}
            </div>
            <div className="pos-modal-footer">
              <button className="pos-modal-btn-cancel" onClick={() => setShowDeleteTableModal(false)}>
                Cancel
              </button>
              <button
                className="pos-modal-btn-danger"
                onClick={confirmDeleteTable}
                disabled={!tableToDelete || tableToDelete === selectedTable}
              >
                Delete Table
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  )
}

export default BillingPOS
