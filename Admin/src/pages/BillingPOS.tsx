import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import { Bell, ChevronDown, GripVertical, Search, User, UserPlus, Settings } from 'lucide-react'
import { foodItemService } from '../services/foodItemService'
import { categoryService, CategoryType } from '../services/categoryService'
import { tableService, TableItem } from '../services/tableService'
import { orderService, OrderType as ApiOrderType, PaymentMethod as ApiPaymentMethod, OrderStatus, AddressLabel } from '../services/orderService'

type ServiceMode = 'Dine-in' | 'Takeaway' | 'Delivery'
type PaymentMethod = 'Cash' | 'UPI' | 'Card'
type TableStatus = 'available' | 'occupied' | 'billing'
type TableZone = 'Main Hall' | 'Window Side' | 'Private Booth' | 'Outdoor'
type CategoryKey = string
type DeliveryAddressLabel = 'Home' | 'Work' | 'Other'

interface MenuItem {
  id: number | string
  baseItemId?: number
  name: string
  category: string
  descriptor: string
  type: 'VEG' | 'NON_VEG' | 'EGG'
  price: number
  mrp: number
  taxPercent: number
  image: string
  stock: number
  availableDineIn: boolean
  availableTakeaway: boolean
  availableDelivery: boolean
  variants?: any[]
}

interface FoodCategoryOrder {
  categoryId: number
  name: string
  displayOrder: number
}

interface CartItem {
  item: MenuItem
  qty: number
}

interface TableOrderState {
  cart: CartItem[]
  discountPercent: number
  discountDraft: string
  discountType: 'percentage' | 'fixed'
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
  discountType: 'percentage' | 'fixed'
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
  deliveryLabel: DeliveryAddressLabel
  deliveryHouseBlock: string
  deliveryLandmark: string
  deliveryStreet: string
  deliveryLocality: string
  deliveryAddress: string
}

const START_ORDER_NUMBER = 1
const DEFAULT_TABLE = ''
const INITIAL_TABLE_OPTIONS: string[] = []
const EMPTY_TABLE_ORDER: TableOrderState = {
  cart: [],
  discountPercent: 0,
  discountDraft: '0',
  discountType: 'percentage',
  showSplitPanel: false,
  splitPrimaryMethod: 'UPI',
  splitSecondaryMethod: 'Cash',
  splitPrimaryAmountDraft: '',
  paymentMethod: 'Cash',
}

const SERVICE_MODES: ServiceMode[] = ['Dine-in', 'Takeaway', 'Delivery']
const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'UPI', 'Card']
const DELIVERY_LABELS: DeliveryAddressLabel[] = ['Home', 'Work', 'Other']
const CATEGORY_ORDER_DEBOUNCE_MS = 3000
const CATEGORY_ORDER_STORAGE_KEY = 'billingPosCategoryOrder'

const currency = (value: number) => `₹${Math.round(value)}`

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16.8" y2="16.8" />
  </svg>
)

const VegIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="3.5" fill="currentColor" />
  </svg>
)

const NonVegIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8 8l8 8M16 8l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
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

const getMenuItemsFromResponse = (responseData: any): any[] => {
  const rawItems =
    responseData?.data?.data ||
    responseData?.data ||
    responseData?.foodItemResponseList ||
    responseData ||
    []

  return Array.isArray(rawItems) ? rawItems : []
}

const getFoodCategoriesFromResponse = (responseData: any): FoodCategoryOrder[] => {
  const categoryResponse = responseData?.categoryResponse || []

  return categoryResponse
    .filter((cat: any) => 
      (cat.type === 'FOOD_ITEM' || cat.type === CategoryType.FOOD_ITEM) && 
      (cat.isActive !== false || cat.displayOrder !== null)
    )
    .sort((a: any, b: any) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .map((cat: any) => ({
      categoryId: cat.categoryId,
      name: cat.name,
      displayOrder: cat.displayOrder ?? 0,
    }))
}

const mapMenuItems = (items: any[], allowedCategories: string[]): MenuItem[] => {
  return items
    .filter((item: any) => {
      const itemCategory = item.category?.categoryName || item.categoryName
      return allowedCategories.includes(itemCategory)
    })
    .map((item: any) => {
      let parsedVariants = item.variants || [];
      if (typeof item.variantJson === 'string') {
        try { parsedVariants = JSON.parse(item.variantJson); } catch (e) {}
      } else if (typeof item.variantsJson === 'string') {
        try { parsedVariants = JSON.parse(item.variantsJson); } catch (e) {}
      }

      return {
      id: item.foodItemId,
      name: item.name,
      category: item.category?.categoryName || item.categoryName || 'Uncategorized',
      descriptor: item.description || item.type,
      type: (item.type || 'VEG') as 'VEG' | 'NON_VEG' | 'EGG',
      price: item.price,
      mrp: item.mrp || item.price * 1.2,
      taxPercent: 5,
      image: item.imageUrl || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
      stock: item.stockQuantity || item.stock || 0,
      availableDineIn: item.availableDineIn ?? true,
      availableTakeaway: item.availableTakeaway ?? true,
      availableDelivery: item.availableDelivery ?? true,
      variants: Array.isArray(parsedVariants) ? parsedVariants : [],
    }
  })
}

const applyStoredCategoryOrder = (categoryNames: string[]): string[] => {
  try {
    const raw = localStorage.getItem(CATEGORY_ORDER_STORAGE_KEY)
    if (!raw) return categoryNames

    const savedOrder = JSON.parse(raw)
    if (!Array.isArray(savedOrder)) return categoryNames

    const saved = savedOrder.filter((name: unknown): name is string => typeof name === 'string')
    const savedInCurrent = saved.filter((name) => categoryNames.includes(name))
    const remaining = categoryNames.filter((name) => !savedInCurrent.includes(name))

    if (savedInCurrent.length === 0) return categoryNames
    return [...savedInCurrent, ...remaining]
  } catch {
    return categoryNames
  }
}

const hasSameOrder = (left: string[], right: string[]): boolean => {
  if (left.length !== right.length) return false
  return left.every((item, index) => item === right[index])
}

const BillingPOS: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const userMenuRef = useRef<HTMLDivElement>(null)
  const paymentDropdownRef = useRef<HTMLDivElement>(null)
  const menuDebounceRef = useRef<number | null>(null)
  const categoryOrderDebounceRef = useRef<number | null>(null)
  const menuRequestIdRef = useRef(0)
  const categoriesRef = useRef<string[]>(['All Items'])
  const dragStartCategoriesRef = useRef<string[]>(['All Items'])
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
  const [deliveryLabel, setDeliveryLabel] = useState<DeliveryAddressLabel>('Home')
  const [deliveryHouseBlock, setDeliveryHouseBlock] = useState('')
  const [deliveryLandmark, setDeliveryLandmark] = useState('')
  const [deliveryStreet, setDeliveryStreet] = useState('')
  const [deliveryLocality, setDeliveryLocality] = useState('')
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('All Items')
  const [cart, setCart] = useState<CartItem[]>([])
  const [discountPercent, setDiscountPercent] = useState(0)
  const [discountDraft, setDiscountDraft] = useState('0')
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage')
  const [showDiscountEditor, setShowDiscountEditor] = useState(false)
  const [splitPrimaryMethod, setSplitPrimaryMethod] = useState<PaymentMethod>('UPI')
  const [splitSecondaryMethod, setSplitSecondaryMethod] = useState<PaymentMethod>('Cash')
  const [splitPrimaryAmountDraft, setSplitPrimaryAmountDraft] = useState('')
  const [showSplitPanel, setShowSplitPanel] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash')
  const [isPaying, setIsPaying] = useState(false)
  const location = useLocation()
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null)
  const [tableOrders, setTableOrders] = useState<Record<string, TableOrderState>>({
    [DEFAULT_TABLE]: {
      cart: [],
      discountPercent: 0,
      discountDraft: '0',
      discountType: 'percentage',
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

  // Profile Data
  const [profileData] = useState(() => {
    const stored = localStorage.getItem('userData')
    const user = stored ? JSON.parse(stored) : null
    const rawName = user?.name || user?.username || user?.email || 'Admin'
    return {
      name: rawName.toLowerCase() === 'admin2026@gmail.com' ? 'Admin' : rawName,
      role: (user?.role || 'ADMIN').toUpperCase(),
      email: user?.email || 'admin@gmail.com',
    }
  })

  const [showAddTableModal, setShowAddTableModal] = useState(false)
  const [showDeleteTableModal, setShowDeleteTableModal] = useState(false)
  const [tableFormName, setTableFormName] = useState('')
  const [foodItems, setFoodItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<string[]>(['All Items'])
  const [foodCategoryNames, setFoodCategoryNames] = useState<string[]>([])
  const [categoryIdMap, setCategoryIdMap] = useState<Record<string, number>>({})
  const [pendingCategoryOrder, setPendingCategoryOrder] = useState<string[] | null>(null)
  const [draggingCategory, setDraggingCategory] = useState<string | null>(null)
  const [dropTargetCategory, setDropTargetCategory] = useState<string | null>(null)
  const [dropTargetPosition, setDropTargetPosition] = useState<'before' | 'after' | null>(null)
  const [showTables, setShowTables] = useState(true)
  const [loading, setLoading] = useState(true)
  const [selectedItemForVariants, setSelectedItemForVariants] = useState<MenuItem | null>(null)
  const [showVariantModal, setShowVariantModal] = useState(false)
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
  const getTableItemCount = (tableName: string) =>
    tableOrders[tableName]?.cart.reduce((sum, item) => sum + item.qty, 0) ?? 0
  const getTableTileState = (tableName: string) => {
    const itemCount = getTableItemCount(tableName)

    if (tableName === selectedTable && itemCount > 0) return 'billing'
    if (itemCount > 0) return 'occupied'
    return tableMeta[tableName]?.status ?? 'available'
  }

  useEffect(() => {
    categoriesRef.current = categories
  }, [categories])

  const loadCategories = async () => {
    const response = await categoryService.getAllCategories()

    if (!response.success) {
      return { success: false as const }
    }

    const foodCategories = getFoodCategoriesFromResponse(response.data)
    const categoryNames = foodCategories.map((category: FoodCategoryOrder) => category.name)
    const orderedCategoryNames = applyStoredCategoryOrder(categoryNames)
    const idMap = foodCategories.reduce<Record<string, number>>((acc: Record<string, number>, category: FoodCategoryOrder) => {
      acc[category.name] = category.categoryId
      return acc
    }, {})

    setFoodCategoryNames(orderedCategoryNames)
    setCategoryIdMap(idMap)
    setCategories(['All Items', ...orderedCategoryNames])
    localStorage.setItem(CATEGORY_ORDER_STORAGE_KEY, JSON.stringify(orderedCategoryNames))

    // If backend order is behind local order (e.g., refresh before save completed),
    // queue a debounced sync so backend catches up while UI stays stable.
    if (!hasSameOrder(orderedCategoryNames, categoryNames)) {
      setPendingCategoryOrder(orderedCategoryNames)
    }

    return { success: true as const, categoryNames: orderedCategoryNames, idMap }
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoryResult, tablesResponse] = await Promise.all([
          loadCategories(),
          tableService.getAllTables(),
        ])

        if (!categoryResult.success) {
          showToast('Failed to load categories')
        }

        if (tablesResponse.success) {
          const tables: TableItem[] = tablesResponse.data?.details || tablesResponse.data?.data || []
          const activeTables = tables.filter((t: any) => t.is_active !== false && t.isActive !== false)
          if (activeTables.length > 0) {
            const tableNames = activeTables.map((t: TableItem) => t.tableName)
            const idMap: Record<string, number> = {}
            activeTables.forEach((t: TableItem) => {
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

  useEffect(() => {
    const requestId = ++menuRequestIdRef.current

    const fetchMenuItems = async () => {
      try {
        const foodItemsResponse = await foodItemService.getAllFoodItems()

        if (menuRequestIdRef.current !== requestId) return

        if (foodItemsResponse.success) {
          const mappedFoodItems = mapMenuItems(getMenuItemsFromResponse(foodItemsResponse.data), foodCategoryNames)
          setFoodItems(mappedFoodItems)
        } else {
          showToast('Failed to load menu items')
        }
      } catch (error) {
        if (menuRequestIdRef.current === requestId) {
          console.error('Error fetching menu items:', error)
          showToast('Error loading menu items')
        }
      } finally {
        if (menuRequestIdRef.current === requestId) {
          setLoading(false)
        }
      }
    }

    void fetchMenuItems()

    return () => {
      menuRequestIdRef.current += 1
    }
  }, [foodCategoryNames])

  useEffect(() => {
    if (categoryOrderDebounceRef.current !== null) {
      window.clearTimeout(categoryOrderDebounceRef.current)
    }

    if (!pendingCategoryOrder || pendingCategoryOrder.length === 0) {
      return
    }

    categoryOrderDebounceRef.current = window.setTimeout(async () => {
      try {
        const missingIdCategory = pendingCategoryOrder.find((categoryName) => !categoryIdMap[categoryName])
        if (missingIdCategory) {
          throw new Error(`Missing category id for ${missingIdCategory}`)
        }

        for (let index = 0; index < pendingCategoryOrder.length; index += 1) {
          const categoryName = pendingCategoryOrder[index]
          const categoryId = categoryIdMap[categoryName]
          const response = await categoryService.updateDisplayOrder(categoryId, index + 1)

          if (!response.success) {
            throw new Error(response.error || `Failed to update ${categoryName}`)
          }
        }

        await loadCategories()
        showToast('Category order saved')
      } catch (error) {
        console.error('Error saving category order:', error)
        showToast('Failed to save category order')
        await loadCategories()
      } finally {
        setPendingCategoryOrder(null)
      }
    }, CATEGORY_ORDER_DEBOUNCE_MS)

    return () => {
      if (categoryOrderDebounceRef.current !== null) {
        window.clearTimeout(categoryOrderDebounceRef.current)
      }
    }
  }, [pendingCategoryOrder, categoryIdMap])

  // Handle initialization from location state (for "Add Item" workflow)
  useEffect(() => {
    if (location.state?.editingOrder && foodItems.length > 0) {
      const { editingOrder } = location.state;
      console.log('Initializing existing order:', editingOrder.id);
      
      setEditingOrderId(editingOrder.id);
      
      const mode = editingOrder.type === 'Dine-In' ? 'Dine-in' : 
                   editingOrder.type === 'Takeaway' ? 'Takeaway' : 'Delivery';
      setServiceMode(mode);
      
      if (editingOrder.tableName) {
        setSelectedTable(editingOrder.tableName);
      }

      // Map existing items to cart
      const initialCart: CartItem[] = editingOrder.items.map((orderItem: any) => {
        const menuItem = foodItems.find(mi => mi.id === orderItem.id);
        if (menuItem) {
          return { item: menuItem, qty: orderItem.quantity };
        }
        return null;
      }).filter((item: any): item is CartItem => item !== null);

      if (initialCart.length > 0) {
        const targetTable = editingOrder.tableName || DEFAULT_TABLE;
        setTableOrders(prev => ({
          ...prev,
          [targetTable]: {
            ...(prev[targetTable] || EMPTY_TABLE_ORDER),
            cart: initialCart
          }
        }));
        
        setCart(initialCart);
      }

      // Clear the navigation state
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, foodItems, navigate, location.pathname]);

  const categoryCounts = useMemo(() => {
    return categories.reduce<Record<string, number>>((acc, category) => {
      const modeFiltered = foodItems.filter((item: MenuItem) => 
        (serviceMode === 'Dine-in' && item.availableDineIn) ||
        (serviceMode === 'Takeaway' && item.availableTakeaway) ||
        (serviceMode === 'Delivery' && item.availableDelivery)
      )

      acc[category] = category === 'All Items'
        ? modeFiltered.length
        : modeFiltered.filter((item: MenuItem) => item.category === category).length
      return acc
    }, {})
  }, [categories, foodItems, serviceMode])

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase()
    return foodItems.filter((item: MenuItem) => {
      const inCategory = activeCategory === 'All Items' || item.category === activeCategory
      const inSearch =
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      
      const isAvailable = 
        (serviceMode === 'Dine-in' && item.availableDineIn) ||
        (serviceMode === 'Takeaway' && item.availableTakeaway) ||
        (serviceMode === 'Delivery' && item.availableDelivery)

      // Item is visible if it's available in current mode OR if it's explicitly out of stock
      // This prevents items from disappearing when marked OOS
      return inCategory && inSearch && (isAvailable || item.stock <= 0)
    })
  }, [activeCategory, search, foodItems, serviceMode])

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

  const discountAmount = discountType === 'percentage' 
    ? Math.min(Math.max((subtotal * discountPercent) / 100, 0), subtotal)
    : Math.min(Math.max(discountPercent, 0), subtotal)
  const taxableBase = Math.max(subtotal - discountAmount, 0)
  const gstAmount = subtotal * (weightedTaxPercent / 100)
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
    discountType,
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
    setDiscountType(order.discountType)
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

      const nextMeta: TableMeta = {
        seats: 4,
        status: 'available',
        zone: 'Main Hall',
        features: [],
        note: '',
      }

      const currentOrder = buildCurrentTableOrder()
      setTableOptions((prev) => [...prev, normalizedName])
      setTableOrders((prevOrders) => ({
        ...prevOrders,
        [selectedTable]: currentOrder,
        [normalizedName]: { ...EMPTY_TABLE_ORDER, cart: [] },
      }))
      setTableMeta((prevMeta) => ({ ...prevMeta, [normalizedName]: nextMeta }))
      applyTableOrder({ ...EMPTY_TABLE_ORDER, cart: [] })
      setSelectedTable(normalizedName)
      showToast(`${normalizedName} added`)
      setShowAddTableModal(false)

      // Re-fetch tables to get correct IDs from backend
      const refreshResponse = await tableService.getAllTables()
      if (refreshResponse.success) {
        const freshTables: TableItem[] = refreshResponse.data?.details || refreshResponse.data?.data || []
        const activeFreshTables = freshTables.filter((t: any) => t.is_active !== false && t.isActive !== false)
        if (activeFreshTables.length > 0) {
          const freshIdMap: Record<string, number> = {}
          activeFreshTables.forEach((t: TableItem) => {
            freshIdMap[t.tableName] = t.tableID
          })
          setTableIdMap(freshIdMap)
        }
      }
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

  const handleItemClick = (item: MenuItem) => {
    const hasVariants = item.variants && item.variants.length > 0 && !(item.variants.length === 1 && (!item.variants[0].variantValue || item.variants[0].variantValue === 'Regular'))
    
    if (hasVariants) {
      setSelectedItemForVariants(item)
      setShowVariantModal(true)
    } else {
      addToCart(item)
    }
  }

  const updateQty = (itemId: number | string, delta: number) => {
    setCart((prev) =>
      prev
        .map((cartItem) =>
          cartItem.item.id === itemId ? { ...cartItem, qty: Math.max(1, cartItem.qty + delta) } : cartItem,
        )
        .filter((cartItem) => cartItem.qty > 0),
    )
  }

  const removeItem = (itemId: number | string) => {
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
      discountType,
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
    setDiscountType('percentage')
    setShowSplitPanel(false)
    setSplitPrimaryMethod('UPI')
    setSplitSecondaryMethod('Cash')
    setSplitPrimaryAmountDraft('')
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
    setDiscountType(held.discountType)
    setShowSplitPanel(held.splitEnabled)
    setSplitPrimaryMethod(held.splitPrimaryMethod)
    setSplitSecondaryMethod(held.splitSecondaryMethod)
    setSplitPrimaryAmountDraft(held.splitPrimaryAmount > 0 ? String(held.splitPrimaryAmount) : '')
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
        discountType: held.discountType,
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

  const handlePay = async () => {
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

    setIsPaying(true)
    
    try {
      // Map ServiceMode to ApiOrderType
      const apiOrderType = serviceMode === 'Dine-in' ? ApiOrderType.DINE_IN :
                          serviceMode === 'Takeaway' ? ApiOrderType.TAKEAWAY :
                          ApiOrderType.DELIVERY;

      // Map PaymentMethod to ApiPaymentMethod
      const apiPaymentMethod = showSplitPanel ? ApiPaymentMethod.SPLIT :
                              paymentMethod === 'Cash' ? ApiPaymentMethod.CASH :
                              paymentMethod === 'UPI' ? ApiPaymentMethod.UPI :
                              ApiPaymentMethod.CARD;

      // Construct Order Data
      const orderData = {
        orderType: apiOrderType,
        name: serviceMode === 'Dine-in' ? 'Walk-In Customer' :
              serviceMode === 'Takeaway' ? takeawayName :
              deliveryCustomerName,
        phoneNumber: serviceMode === 'Delivery' ? deliveryCustomerNumber : undefined,
        dineInId: serviceMode === 'Dine-in' ? tableIdMap[selectedTable] : undefined,
        addressLabel: serviceMode === 'Delivery' ? 
                      (deliveryLabel === 'Work' ? AddressLabel.WORK : AddressLabel.HOME) : 
                      undefined,
        houseNo: serviceMode === 'Delivery' ? deliveryHouseBlock : undefined,
        street: serviceMode === 'Delivery' ? deliveryStreet : undefined,
        area_name: serviceMode === 'Delivery' ? `${deliveryLandmark}, ${deliveryLocality}` : undefined,
        pincode: serviceMode === 'Delivery' ? parseInt(deliveryCityPinCode, 10) : undefined,
        paymentMethod: apiPaymentMethod,
        discount: discountAmount,
        orderStatus: OrderStatus.ACCEPTED,
        orderItemReqdtos: cart.map(cartItem => {
          let foodItemId = cartItem.item.id;
          let variantId = undefined;

          if (typeof cartItem.item.id === 'string' && cartItem.item.baseItemId) {
            foodItemId = cartItem.item.baseItemId;
            const parts = cartItem.item.id.split('-');
            variantId = parseInt(parts[1], 10);
          }

          return {
            foodItemId: Number(foodItemId),
            variantId: variantId,
            quantity: cartItem.qty
          };
        })
      };

      let response;
      if (editingOrderId) {
        response = await orderService.updateOrder(editingOrderId, orderData);
      } else {
        response = await orderService.createOrder(orderData);
      }

      if (response.success) {
        showToast(editingOrderId ? 'Order updated successfully' : 'Order created successfully')
        setEditingOrderId(null)
        
        setCart([])
        setDiscountPercent(0)
        setDiscountDraft('0')
        setShowSplitPanel(false)
        setSplitPrimaryMethod('UPI')
        setSplitSecondaryMethod('Cash')
        setSplitPrimaryAmountDraft('')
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
      } else {
        showToast(response.error || 'Failed to create order')
      }
    } catch (error) {
      console.error('Error during payment:', error)
      showToast('Error processing payment')
    } finally {
      setIsPaying(false)
    }
  }

  const handleCategoryDragStart = (event: React.DragEvent<HTMLButtonElement>, category: string) => {
    if (category === 'All Items') return
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', category)
    dragStartCategoriesRef.current = categories
    setDraggingCategory(category)
  }

  const handleCategoryDragOver = (event: React.DragEvent<HTMLButtonElement>, category: string) => {
    if (!draggingCategory || category === 'All Items' || category === draggingCategory) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'

    const rect = event.currentTarget.getBoundingClientRect()
    const isBefore = event.clientX < rect.left + rect.width / 2
    const targetPosition: 'before' | 'after' = isBefore ? 'before' : 'after'

    setCategories((prev) => {
      const pinned = prev.filter((tab) => tab === 'All Items')
      const movable = prev.filter((tab) => tab !== 'All Items')
      const fromIndex = movable.indexOf(draggingCategory)
      const targetIndex = movable.indexOf(category)

      if (fromIndex === -1 || targetIndex === -1) return prev

      let insertionIndex = targetPosition === 'before' ? targetIndex : targetIndex + 1

      if (fromIndex < insertionIndex) {
        insertionIndex -= 1
      }

      if (fromIndex === insertionIndex) return prev

      const nextMovable = [...movable]
      const [movedCategory] = nextMovable.splice(fromIndex, 1)
      nextMovable.splice(insertionIndex, 0, movedCategory)

      const nextCategories = [...pinned, ...nextMovable]
      categoriesRef.current = nextCategories
      localStorage.setItem(
        CATEGORY_ORDER_STORAGE_KEY,
        JSON.stringify(nextCategories.filter((tab) => tab !== 'All Items')),
      )
      return nextCategories
    })

    setDropTargetCategory(category)
    setDropTargetPosition(targetPosition)
  }

  const handleCategoryDrop = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault()

    const latestCategories = categoriesRef.current
    const savedCategories = dragStartCategoriesRef.current
    setDraggingCategory(null)
    setDropTargetCategory(null)
    setDropTargetPosition(null)

    void (async () => {
      const movableCategories = latestCategories.filter((category) => category !== 'All Items')
      const originalMovableCategories = savedCategories.filter((category) => category !== 'All Items')

      if (movableCategories.length === 0 || movableCategories.join('|') === originalMovableCategories.join('|')) {
        return
      }

      setPendingCategoryOrder(movableCategories)
    })()
  }

  const handleCategoryDragEnd = () => {
    setDraggingCategory(null)
    setDropTargetCategory(null)
    setDropTargetPosition(null)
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

          <div className="db-dropdown-container" ref={userMenuRef}>
            <div 
              className="db-user-pill" 
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <div className="db-user-avatar" style={{ backgroundColor: '#2563EB', color: '#fff' }}>
                {profileData.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="db-user-info">
                <div className="db-user-name">{profileData.name}</div>
                <div className="db-user-role">{profileData.role}</div>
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
                className={`pos-category-tab${activeCategory === category ? ' active' : ''}${draggingCategory === category ? ' dragging' : ''}${dropTargetCategory === category ? ' drop-target' : ''}${dropTargetCategory === category && dropTargetPosition === 'before' ? ' drop-before' : ''}${dropTargetCategory === category && dropTargetPosition === 'after' ? ' drop-after' : ''}`}
                onClick={() => setActiveCategory(category)}
                draggable={category !== 'All Items'}
                onDragStart={(event) => handleCategoryDragStart(event, category)}
                onDragOver={(event) => handleCategoryDragOver(event, category)}
                onDrop={handleCategoryDrop}
                onDragEnd={handleCategoryDragEnd}
                role="tab"
                aria-selected={activeCategory === category ? "true" : "false"}
                aria-grabbed={draggingCategory === category ? 'true' : 'false'}
              >
                {category !== 'All Items' && (
                  <span className="pos-category-drag-icon" aria-hidden="true">
                    <GripVertical size={12} />
                  </span>
                )}
                {category}
                <span className="pos-category-count">{categoryCounts[category]}</span>
              </button>
            ))}
          </div>

          <div className="pos-items-grid">
            {loading ? (
              <div className="pos-loading">Loading menu items...</div>
            ) : (
              filteredMenu.map((menuItem) => {
                const variantsCount = menuItem.variants?.filter((v: any) => v.variantValue && v.variantValue !== 'Regular').length || 0;
                return (
                  <article className={`pos-item-card${menuItem.stock <= 0 ? ' out-of-stock' : ''}`} key={menuItem.id}>
                    <button
                      type="button"
                      className="pos-item-image-btn"
                      onClick={() => menuItem.stock > 0 && handleItemClick(menuItem)}
                      disabled={menuItem.stock <= 0}
                      aria-label={menuItem.stock <= 0 ? `${menuItem.name} (Out of Stock)` : `Add ${menuItem.name}`}
                    >
                      <img src={menuItem.image} alt={menuItem.name} />
                      {variantsCount > 0 && (
                        <div className="pos-item-variants-badge">
                          {variantsCount} {variantsCount === 1 ? 'Variant' : 'Variants'}
                        </div>
                      )}
                      {menuItem.stock <= 0 && (
                        <div className="out-of-stock-overlay">
                          <span>OUT OF STOCK</span>
                        </div>
                      )}
                    </button>
                    <div className="pos-item-body">
                      <h3 style={{ display: 'flex', alignItems: 'center' }}>
                        <span style={{ 
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '14px', 
                          height: '14px', 
                          border: `1px solid ${menuItem.type === 'NON_VEG' ? '#b91c1c' : menuItem.type === 'EGG' ? '#b45309' : '#047857'}`,
                          borderRadius: '2px', 
                          marginRight: '6px',
                          flexShrink: 0,
                          backgroundColor: '#fff'
                        }}>
                          <span style={{
                            display: 'inline-block',
                            width: '6px',
                            height: '6px',
                            borderRadius: menuItem.type === 'NON_VEG' ? '0' : '50%',
                            clipPath: menuItem.type === 'NON_VEG' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : 'none',
                            backgroundColor: menuItem.type === 'NON_VEG' ? '#ef4444' : menuItem.type === 'EGG' ? '#f59e0b' : '#10b981'
                          }} />
                        </span>
                        {menuItem.name}
                      </h3>
                      <div className="pos-item-footer">
                        <div className="pos-item-price-line">
                          <strong className="pos-item-price">
                            {variantsCount > 0 && <span style={{ fontSize: '0.8em', fontWeight: 'normal', marginRight: '4px', color: '#64748b' }}>From</span>}
                            {currency(menuItem.price)}
                          </strong>
                        </div>
                        <button 
                          onClick={() => menuItem.stock > 0 && handleItemClick(menuItem)} 
                          disabled={menuItem.stock <= 0}
                          aria-label={`Add ${menuItem.name}`}
                          className={menuItem.stock <= 0 ? 'disabled' : ''}
                        >
                          {menuItem.stock <= 0 ? '✕' : '+'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              }))
            }
          </div>
        </section>

        <aside className="pos-order-panel">
          <div className="pos-order-head">
            <h2>Current Order</h2>
            <span>{currentOrderId}</span>
          </div>



          <div className="pos-service-panel">
            {serviceMode === 'Dine-in' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '16px' }}>
                  <p style={{ margin: 0, flex: 1 }}>Select Table</p>
                  <input
                    type="checkbox"
                    id="showTablesCheckbox"
                    checked={showTables}
                    onChange={(e) => {
                      setShowTables(e.target.checked)
                      if (!e.target.checked) {
                        setSelectedTable(DEFAULT_TABLE)
                      }
                    }}
                    style={{ cursor: 'pointer', width: '18px', height: '18px' }}
                  />
                </div>
                {showTables && (
                  <div className="pos-table-grid">
                    {tableOptions.map((table) => (
                      <button
                        key={table}
                        className={`pos-table-tile state-${getTableTileState(table)}${selectedTable === table ? ' active' : ''}`}
                        onClick={() => handleSelectTable(table)}
                      >
                        <span className="pos-table-tile-name">{table.replace('Table ', '')}</span>
                      </button>
                    ))}
                    <button type="button" className="pos-table-tile pos-table-action add" onClick={handleAddTable}>
                      + Add Table
                    </button>
                    <button type="button" className="pos-table-tile pos-table-action remove" onClick={handleRemoveTable}>
                      - Remove Table
                    </button>
                  </div>
                )}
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
              <div className="pos-delivery-form">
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
              </div>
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
            <div className="pos-discount-editor-card">
              <div className="discount-card-header">
                <h3>Apply Discount</h3>
                <button 
                  type="button" 
                  className="discount-close-btn"
                  onClick={() => setShowDiscountEditor(false)}
                  aria-label="Close discount editor"
                >
                  ✕
                </button>
              </div>

              <div className="discount-type-section">
                <p className="discount-type-label">Discount Type</p>
                <div className="discount-type-toggle">
                  <button
                    type="button"
                    className={`discount-type-btn ${discountType === 'percentage' ? 'active' : ''}`}
                    onClick={() => {
                      setDiscountType('percentage')
                      setDiscountDraft('0')
                      setDiscountPercent(0)
                    }}
                  >
                    <span className="symbol">%</span>
                    <span className="label">Percentage</span>
                  </button>
                  <button
                    type="button"
                    className={`discount-type-btn ${discountType === 'fixed' ? 'active' : ''}`}
                    onClick={() => {
                      setDiscountType('fixed')
                      setDiscountDraft('0')
                      setDiscountPercent(0)
                    }}
                  >
                    <span className="symbol">₹</span>
                    <span className="label">Fixed Amount</span>
                  </button>
                </div>
              </div>

              <div className="discount-input-section">
                <label htmlFor="discount-input" className="discount-input-label">
                  Enter {discountType === 'percentage' ? 'Percentage' : 'Amount'}
                </label>
                <div className="discount-input-wrapper">
                  <input
                    id="discount-input"
                    type="number"
                    min={0}
                    max={discountType === 'percentage' ? 100 : subtotal}
                    value={discountDraft}
                    onChange={(e) => {
                      const val = e.target.value
                      setDiscountDraft(val)
                      const parsed = Number.parseInt(val, 10)
                      const max = discountType === 'percentage' ? 100 : subtotal
                      if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= max) {
                        setDiscountPercent(parsed)
                      }
                    }}
                    placeholder={discountType === 'percentage' ? 'Enter 0-100' : 'Enter amount'}
                    className="discount-input"
                  />
                  <span className="discount-unit">
                    {discountType === 'percentage' ? '%' : '₹'}
                  </span>
                </div>
                <small className="discount-helper">
                  {discountType === 'percentage' 
                    ? `Max: 100%` 
                    : `Max: ${currency(subtotal)}`}
                </small>
              </div>

              <div className="discount-preview">
                <div className="preview-row">
                  <span>Subtotal</span>
                  <strong>{currency(subtotal)}</strong>
                </div>
                <div className="preview-row discount-amount">
                  <span>Discount</span>
                  <strong>-{currency(discountType === 'percentage' ? (subtotal * discountPercent) / 100 : Math.min(discountPercent, subtotal))}</strong>
                </div>
              </div>
            </div>
          )}

          <div className="pos-cart-list">
            {cart.length === 0 && <p className="pos-empty-cart">No items in cart</p>}
            {cart.map((cartItem) => (
              <div className="pos-cart-item" key={cartItem.item.id}>
                <div>
                  <h4 style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ 
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '12px', 
                      height: '12px', 
                      border: `1px solid ${cartItem.item.type === 'NON_VEG' ? '#b91c1c' : cartItem.item.type === 'EGG' ? '#b45309' : '#047857'}`,
                      borderRadius: '2px', 
                      marginRight: '6px',
                      flexShrink: 0,
                      backgroundColor: '#fff'
                    }}>
                      <span style={{
                        display: 'inline-block',
                        width: '5px',
                        height: '5px',
                        borderRadius: cartItem.item.type === 'NON_VEG' ? '0' : '50%',
                        clipPath: cartItem.item.type === 'NON_VEG' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : 'none',
                        backgroundColor: cartItem.item.type === 'NON_VEG' ? '#ef4444' : cartItem.item.type === 'EGG' ? '#f59e0b' : '#10b981'
                      }} />
                    </span>
                    {cartItem.item.name}
                  </h4>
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
                placeholder="Enter amount"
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
              <button 
                className="pos-primary" 
                onClick={handlePay} 
                disabled={isPaying}
              >
                {isPaying ? 'Processing...' : editingOrderId ? 'Update Order' : 'Pay'}
              </button>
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

      {/* Variant Selection Modal (Premium Redesign) */}
      {showVariantModal && selectedItemForVariants && (
        <div 
          className="pos-modal-overlay" 
          onClick={() => setShowVariantModal(false)}
          style={{
            backdropFilter: 'blur(8px)',
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            animation: 'fadeIn 0.2s ease-out'
          }}
        >
          <style>{`
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes slideUp { from { opacity: 0; transform: translateY(20px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
            .variant-card-btn {
              position: relative;
              overflow: hidden;
            }
            .variant-card-btn::after {
              content: '';
              position: absolute;
              inset: 0;
              background: linear-gradient(120deg, transparent, rgba(255,255,255,0.4), transparent);
              transform: translateX(-100%);
              transition: transform 0.6s ease;
            }
            .variant-card-btn:hover::after {
              transform: translateX(100%);
            }
          `}</style>
          
          <div 
            className="pos-modal" 
            style={{ 
              width: '440px', 
              borderRadius: '24px', 
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid rgba(255,255,255,0.4)',
              animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              background: '#ffffff'
            }} 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image Banner Area */}
            <div style={{ position: 'relative', height: '160px', overflow: 'hidden' }}>
              <img
                src={selectedItemForVariants.image}
                alt={selectedItemForVariants.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  display: 'block'
                }}
                onError={(e) => {
                  const target = e.currentTarget;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) parent.style.background = 'linear-gradient(135deg, #3b82f6, #8b5cf6)';
                }}
              />
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(15,23,42,0.75), transparent 60%)'
              }} />
              <button
                onClick={() => setShowVariantModal(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(4px)',
                  border: 'none',
                  color: 'white',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: '20px',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.4)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
              >×</button>
            </div>

            <div style={{ 
              padding: '24px', 
              position: 'relative',
              zIndex: 10
            }}>
              <h2 style={{ 
                margin: '0 0 4px 0', 
                fontSize: '22px', 
                fontWeight: 700, 
                color: '#0f172a',
                letterSpacing: '-0.02em'
              }}>
                {selectedItemForVariants.name}
              </h2>
              <p style={{ margin: '0 0 24px 0', fontSize: '14px', color: '#64748b', fontWeight: 500, background: '#fff', display: 'inline-block', padding: '4px 12px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                {selectedItemForVariants.variants?.[0]?.propertyType && selectedItemForVariants.variants[0].propertyType !== 'Regular'
                  ? `Select ${selectedItemForVariants.variants[0].propertyType}`
                  : 'Select a variant'}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {selectedItemForVariants.variants?.map((variant: any, idx: number) => {
                  if (!variant.variantValue || variant.variantValue === 'Regular') return null;
                  
                  const activePrice = variant.price || selectedItemForVariants.price;
                  const activeMrp = variant.mrp || selectedItemForVariants.mrp;
                  const hasDiscount = activeMrp > activePrice;
                  const savings = hasDiscount ? Math.round(((activeMrp - activePrice) / activeMrp) * 100) : 0;

                  return (
                    <button
                      key={idx}
                      className="variant-card-btn"
                      onClick={() => {
                        const variantItem: MenuItem = {
                          ...selectedItemForVariants,
                          id: `${selectedItemForVariants.id}-${variant.id || variant.variantId || idx}`,
                          baseItemId: typeof selectedItemForVariants.id === 'number' ? selectedItemForVariants.id : undefined,
                          name: `${selectedItemForVariants.name} (${variant.variantValue})`,
                          price: activePrice,
                          mrp: activeMrp
                        };
                        addToCart(variantItem);
                        setShowVariantModal(false);
                      }}
                      style={{
                        padding: '18px 20px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        border: '2px solid #f1f5f9',
                        borderRadius: '16px',
                        backgroundColor: '#ffffff',
                        cursor: 'pointer',
                        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                        color: '#1e293b',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.02)'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.borderColor = '#3b82f6';
                        e.currentTarget.style.backgroundColor = '#f0f9ff';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(59, 130, 246, 0.1), 0 4px 6px -2px rgba(59, 130, 246, 0.05)';
                        const icon = e.currentTarget.querySelector('.variant-add-icon') as HTMLElement;
                        if(icon) icon.style.opacity = '1';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.borderColor = '#f1f5f9';
                        e.currentTarget.style.backgroundColor = '#ffffff';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.02)';
                        const icon = e.currentTarget.querySelector('.variant-add-icon') as HTMLElement;
                        if(icon) icon.style.opacity = '0';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ textAlign: 'left' }}>
                          <span style={{ display: 'block', fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>
                            {variant.variantValue}
                          </span>
                          {hasDiscount && (
                            <span style={{ fontSize: '12px', color: '#10b981', fontWeight: 600 }}>
                              Save {savings}%
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ display: 'block', fontSize: '18px', color: '#3b82f6', fontWeight: 700 }}>
                            {currency(activePrice)}
                          </span>
                          {hasDiscount && (
                            <span style={{ display: 'block', fontSize: '13px', color: '#94a3b8', textDecoration: 'line-through', marginTop: '-2px' }}>
                              {currency(activeMrp)}
                            </span>
                          )}
                        </div>
                        <div className="variant-add-icon" style={{
                          opacity: 0,
                          transition: 'opacity 0.2s',
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: '#3b82f6',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                          fontWeight: 'bold'
                        }}>
                          +
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
  )
}

export default BillingPOS