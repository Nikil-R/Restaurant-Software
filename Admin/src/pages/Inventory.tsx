import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package, Search, Plus, Download, Check, AlertTriangle,
  MoreHorizontal, Edit2, Trash, PackagePlus, ArrowLeft, ArrowUpRight,
  ArrowDownRight, Minus, RefreshCw, Trash2, Wallet, SlidersHorizontal,
  ChevronDown, Bell, LayoutDashboard, Filter, Upload, ImageIcon,
  Users, ChevronRight, UtensilsCrossed, X, GripVertical, CheckCircle, AlertCircle, ChefHat,
  Loader2, Settings
} from 'lucide-react';
import '../styles/inventory.css';
import '../styles/dashboard-new.css'; // Import dashboard styles for the header
import { categoryService, CategoryType } from '../services/categoryService';
import { foodItemService } from '../services/foodItemService';
import { foodItemVariantAPI } from '../utils/api';

/* ─────────────────────────────────────────────────────────────────────────────
   TYPES & INTERFACES
   ───────────────────────────────────────────────────────────────────────────── */
interface InventoryItem {
  id: number;
  name: string;
  category: string;
  categoryId?: number;
  sku?: string;
  stock: number;
  unit: string;
  status: 'In Stock' | 'Adequate' | 'Low Stock' | 'Critical' | 'Out of Stock';
  vendor: string;
  minStock: number;
  price?: number;
  active?: boolean;
  imageUrl?: string;
  type: 'kitchen' | 'food';
  shelfLife?: string;
  dietary?: 'Veg' | 'Egg' | 'Non-Veg';
  mrp?: number;
  taxRate?: string;
  ingredients?: Ingredient[];
  description?: string;
  availableDineIn?: boolean;
  availableTakeaway?: boolean;
  availableDelivery?: boolean;
}
interface Ingredient { name: string; qty: string; }
interface AddFormData {
  itemType: 'kitchen' | 'food';
  name: string;
  category: string;
  sku: string;
  description: string;
  unit: string;
  costPerUnit: string;
  vendor: string;
  openingStock: string;
  lowStockAlert: string;
  storageType: 'Dry' | 'Fridge' | 'Frozen';
  autoDeduct: boolean;
  trackWastage: boolean;
  autoReorder: boolean;
  sellingPrice: string;
  taxRate: string;
  type: 'VEG' | 'NON_VEG' | 'EGG';
  availableDineIn: boolean;
  availableTakeaway: boolean;
  availableDelivery: boolean;
  ingredients: Ingredient[];
  imageFile: File | null;
  imageUrl: string;
  clearImage: boolean;
  shelfLifeValue: string;
  shelfLifeUnit: string;
  mrp: string;
}
interface Toast { id: number; type: 'success' | 'error'; message: string; }
/* ======= Constants ======= */
const defaultForm: AddFormData = {
  itemType: 'food',
  name: '', category: '', sku: '', description: '',
  unit: 'Kilograms (kg)', costPerUnit: '', vendor: '',
  openingStock: '', lowStockAlert: '',
  storageType: 'Fridge', autoDeduct: true, trackWastage: true, autoReorder: false,
  sellingPrice: '', taxRate: '5% (Default Food Tax)',
  type: 'VEG', availableDineIn: true, availableTakeaway: true, availableDelivery: false,
  ingredients: [],
  imageFile: null,
  imageUrl: '',
  clearImage: false,
  shelfLifeValue: '',
  shelfLifeUnit: 'Days',
  mrp: '',
};
const KITCHEN_CATEGORIES = ['Vegetables', 'Bakery', 'Meat & Poultry', 'Dairy', 'Packaging', 'Spices', 'Beverages'];
const FOOD_CATEGORIES    = ['Starters', 'Mains', 'Desserts', 'Beverages', 'Snacks', 'Sides'];
const UNITS = ['Kilograms (kg)', 'Grams (g)', 'Litres (L)', 'Millilitres (ml)', 'Units', 'Boxes', 'Packets'];
const TAX_RATES = ['0% (Exempt)', '5% (Default Food Tax)', '12%', '18%', 'Custom'];
const OFFLINE_REASONS = [
  'Raw materials / Items out of stock',
  'High order rush / Kitchen is full',
  'Kitchen staff not available',
  'Nearing closing time',
  'Outlet timings are not correct',
  'Temporarily closed',
  'Issues with menu',
  'Closed due to LPG shortage',
  'Others'
];
const SEED_ITEMS: InventoryItem[] = [
  // ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ KITCHEN ITEMS (Stock / Ingredients) ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬
  { id: 1, name: 'Sourdough Burger Buns', category: 'Bakery', stock: 45, unit: 'Units', status: 'In Stock', vendor: 'City Bakery', minStock: 20, price: 45, type: 'kitchen', shelfLife: '3 Days' },
  { id: 2, name: 'Premium Ground Beef', category: 'Meat & Poultry', stock: 8.5, unit: 'kg', status: 'Low Stock', vendor: 'Prime Meats', minStock: 15, price: 920, type: 'kitchen', shelfLife: '5 Days' },
  { id: 3, name: 'Cheddar Cheese (Slices)', category: 'Dairy', stock: 120, unit: 'Units', status: 'In Stock', vendor: 'DairyCo', minStock: 50, price: 12, type: 'kitchen', shelfLife: '30 Days' },
  { id: 4, name: 'Pizza Dough Base (8")', category: 'Bakery', stock: 32, unit: 'Units', status: 'In Stock', vendor: 'City Bakery', minStock: 20, price: 85, type: 'kitchen', shelfLife: '2 Days' },
  { id: 5, name: 'Mozzarella (Shredded)', category: 'Dairy', stock: 5.2, unit: 'kg', status: 'In Stock', vendor: 'DairyCo', minStock: 3, price: 780, type: 'kitchen', shelfLife: '15 Days' },
  { id: 6, name: 'Pepperoni Slices', category: 'Meat & Poultry', stock: 2.5, unit: 'kg', status: 'In Stock', vendor: 'Prime Meats', minStock: 1, price: 1450, type: 'kitchen', shelfLife: '60 Days' },
  { id: 7, name: 'Frozen Potato Fries', category: 'Packaging', stock: 15.0, unit: 'kg', status: 'In Stock', vendor: 'Gourmet Foods', minStock: 10, price: 210, type: 'kitchen', shelfLife: '6 Months' },
  { id: 8, name: 'Refined Frying Oil', category: 'Packaging', stock: 20.0, unit: 'L', status: 'In Stock', vendor: 'Gourmet Foods', minStock: 10, price: 145, type: 'kitchen', shelfLife: '1 Year' },
  { id: 9, name: 'Chicken Breast (Boneless)', category: 'Meat & Poultry', stock: 6.4, unit: 'kg', status: 'Adequate', vendor: 'Prime Meats', minStock: 5, price: 420, type: 'kitchen', shelfLife: '4 Days' },
  { id: 10, name: 'Tortilla Wraps (10")', category: 'Bakery', stock: 40, unit: 'Units', status: 'Low Stock', vendor: 'Mexican Imports', minStock: 50, price: 18, type: 'kitchen', shelfLife: '7 Days' },
  { id: 11, name: 'Espresso Beans', category: 'Beverages', stock: 5.0, unit: 'kg', status: 'In Stock', vendor: 'Coffee Roasters Inc.', minStock: 2, price: 1850, type: 'kitchen', shelfLife: '6 Months' },
  { id: 12, name: 'Whole Milk (UHT)', category: 'Dairy', stock: 24, unit: 'L', status: 'In Stock', vendor: 'DairyCo', minStock: 12, price: 68, type: 'kitchen', shelfLife: '90 Days' },
  { id: 13, name: 'Caramel Syrup', category: 'Beverages', stock: 4.0, unit: 'L', status: 'In Stock', vendor: 'Coffee Roasters Inc.', minStock: 1, price: 550, type: 'kitchen', shelfLife: '1 Year' },
  { id: 14, name: 'Chocolate Ganache', category: 'Bakery', stock: 3.5, unit: 'kg', status: 'In Stock', vendor: 'In-House Bakery', minStock: 2, price: 450, type: 'kitchen', shelfLife: '7 Days' },
  { id: 15, name: 'Feta Cheese', category: 'Dairy', stock: 2.5, unit: 'kg', status: 'In Stock', vendor: 'DairyCo', minStock: 1, price: 1200, type: 'kitchen', shelfLife: '15 Days' },
  { id: 16, name: 'Kalamata Olives (Pitted)', category: 'Spices', stock: 1.8, unit: 'kg', status: 'Adequate', vendor: 'Gourmet Foods', minStock: 1, price: 850, type: 'kitchen', shelfLife: '6 Months' },
  { id: 17, name: 'Fresh Mint Leaves', category: 'Vegetables', stock: 0.5, unit: 'kg', status: 'Critical', vendor: 'Green Farms', minStock: 1, price: 150, type: 'kitchen', shelfLife: '2 Days' },
  { id: 18, name: 'Croissant Dough (Pre-mix)', category: 'Bakery', stock: 12.0, unit: 'kg', status: 'In Stock', vendor: 'In-House Bakery', minStock: 5, price: 210, type: 'kitchen', shelfLife: '3 Days' },
  { id: 19, name: 'Fresh Limes', category: 'Vegetables', stock: 3.5, unit: 'kg', status: 'In Stock', vendor: 'Green Farms', minStock: 2, price: 180, type: 'kitchen', shelfLife: '7 Days' },
  { id: 101, name: 'Classic Cheeseburger', category: 'Mains', sku: 'BRG-001', stock: 15, unit: 'Units', status: 'Adequate', vendor: 'Main Kitchen', minStock: 10, price: 249, mrp: 261.45, taxRate: '5% (Default Food Tax)', availableDineIn: true, availableTakeaway: true, availableDelivery: true, type: 'food', shelfLife: '1 Day', dietary: 'Non-Veg', 
    ingredients: [{ name: 'Sourdough Burger Buns', qty: '1 unit' }, { name: 'Premium Ground Beef', qty: '150g' }, { name: 'Cheddar Cheese (Slices)', qty: '1 slice' }] 
  },
  { id: 102, name: 'Pepperoni Pizza (8")', category: 'Mains', sku: 'PZ-002', stock: 8, unit: 'Units', status: 'Low Stock', vendor: 'Pizza Station', minStock: 15, price: 399, mrp: 418.95, taxRate: '5% (Default Food Tax)', availableDineIn: true, availableTakeaway: true, availableDelivery: true, type: 'food', shelfLife: '2 Days', dietary: 'Non-Veg',
    ingredients: [{ name: 'Pizza Dough Base (8")', qty: '1 unit' }, { name: 'Mozzarella (Shredded)', qty: '100g' }, { name: 'Pepperoni Slices', qty: '50g' }]
  },
  { id: 103, name: 'Crispy French Fries', category: 'Snacks', sku: 'SD-003', stock: 25, unit: 'Units', status: 'In Stock', vendor: 'Fryer Station', minStock: 10, price: 129, mrp: 135.45, taxRate: '5% (Default Food Tax)', availableDineIn: true, availableTakeaway: true, availableDelivery: true, type: 'food', shelfLife: '7 Days', dietary: 'Veg',
    ingredients: [{ name: 'Frozen Potato Fries', qty: '200g' }, { name: 'Refined Frying Oil', qty: '100ml' }]
  },
  { id: 104, name: 'Spicy Chicken Wrap', category: 'Mains', sku: 'WP-004', stock: 12, unit: 'Units', status: 'Adequate', vendor: 'Main Kitchen', minStock: 5, price: 199, mrp: 208.95, taxRate: '5% (Default Food Tax)', availableDineIn: true, availableTakeaway: true, availableDelivery: true, type: 'food', shelfLife: '1 Day', dietary: 'Non-Veg',
    ingredients: [{ name: 'Tortilla Wraps (10")', qty: '1 unit' }, { name: 'Chicken Breast (Boneless)', qty: '120g' }]
  },
  { id: 105, name: 'Iced Caramel Latte', category: 'Beverages', sku: 'BV-005', stock: 30, unit: 'Units', status: 'In Stock', vendor: 'Barista Counter', minStock: 10, price: 159, mrp: 166.95, taxRate: '5% (Default Food Tax)', availableDineIn: true, availableTakeaway: true, availableDelivery: true, type: 'food', shelfLife: '7 Days', dietary: 'Veg',
    ingredients: [{ name: 'Espresso Beans', qty: '18g' }, { name: 'Whole Milk (UHT)', qty: '200ml' }, { name: 'Caramel Syrup', qty: '30ml' }]
  },
  { id: 106, name: 'Chocolate Lava Cake', category: 'Desserts', sku: 'DS-006', stock: 20, unit: 'Units', status: 'In Stock', vendor: 'Bakery Dept', minStock: 5, price: 179, mrp: 187.95, taxRate: '5% (Default Food Tax)', availableDineIn: true, availableTakeaway: true, availableDelivery: true, type: 'food', shelfLife: '3 Days', dietary: 'Egg',
    ingredients: [{ name: 'Chocolate Ganache', qty: '80g' }]
  },
  { id: 107, name: 'Fresh Greek Salad', category: 'Starters', sku: 'SL-007', stock: 15, unit: 'Units', status: 'Adequate', vendor: 'Cold Section', minStock: 5, price: 189, mrp: 198.45, taxRate: '5% (Default Food Tax)', availableDineIn: true, availableTakeaway: true, availableDelivery: true, type: 'food', shelfLife: '7 Days', dietary: 'Veg',
    ingredients: [{ name: 'Feta Cheese', qty: '50g' }, { name: 'Kalamata Olives (Pitted)', qty: '30g' }]
  },
  { id: 108, name: 'Classic Mojito', category: 'Beverages', sku: 'BV-008', stock: 40, unit: 'Units', status: 'In Stock', vendor: 'Main Bar', minStock: 10, price: 219, mrp: 229.95, taxRate: '5% (Default Food Tax)', availableDineIn: true, availableTakeaway: true, availableDelivery: true, type: 'food', shelfLife: '14 Days', dietary: 'Veg',
    ingredients: [{ name: 'Fresh Mint Leaves', qty: '10g' }, { name: 'Fresh Limes', qty: '2 units' }]
  },
  { id: 109, name: 'Butter Croissant', category: 'Desserts', sku: 'DS-009', stock: 10, unit: 'Units', status: 'Low Stock', vendor: 'Bakery Dept', minStock: 20, price: 99, mrp: 103.95, taxRate: '5% (Default Food Tax)', availableDineIn: true, availableTakeaway: true, availableDelivery: true, type: 'food', shelfLife: '7 Days', dietary: 'Veg',
    ingredients: [{ name: 'Croissant Dough (Pre-mix)', qty: '1 unit' }]
  },
];

/* ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ Helpers ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ */
const computeStatus = (stock: number, minStock: number): InventoryItem['status'] => {
  if (stock === 0) return 'Out of Stock';
  if (stock < minStock / 2) return 'Critical';
  if (stock < minStock) return 'Low Stock';
  if (stock < minStock * 1.5) return 'Adequate';
  return 'In Stock';
};
/* --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- Component --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- */

/* ─────────────────────────────────────────────────────────────────────────────
   COMPONENT: INVENTORY
   Main dashboard for managing kitchen stock and restaurant menu items.
   ───────────────────────────────────────────────────────────────────────────── */
const Inventory: React.FC = () => {
  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem('userData') || '{}')
  const rawName = storedUser?.name || storedUser?.username || storedUser?.email || 'Admin'
  const userName = rawName.toLowerCase() === 'admin2026@gmail.com' ? 'Admin' : rawName
  const userRole = (storedUser?.role || 'ADMIN').toUpperCase()
  const userInitials = userName.slice(0, 2).toUpperCase()

  /* ------------------------------------ State ------------------------------------ */
  const [view, setView]                 = useState<'list' | 'add'>('list');
  const [editingId, setEditingId]       = useState<number | null>(null);
  const [openActionId, setOpenActionId] = useState<number | null>(null);
  const [activeTab, setActiveTab]       = useState('Menu editor');
  const [selectedMenuType, setSelectedMenuType] = useState<'All' | 'Dine-in' | 'Takeaway' | 'Delivery'>('All');
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [activeSubtab, setActiveSubtab] = useState('Food Items');
  const [search, setSearch]             = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus]     = useState('All');
  const [isMeFilterOpen, setIsMeFilterOpen] = useState(false);
  const [isMiFilterOpen, setIsMiFilterOpen] = useState(false);
  const [selectedDietary, setSelectedDietary] = useState('All');
  const [isCatOpen, setIsCatOpen]   = useState(false);
  const [isStatOpen, setIsStatOpen] = useState(false);
  const [catActionId, setCatActionId] = useState<number | null>(null);

  /* ─────────────────────────────────────────────────────────────────────────────
     STATE MANAGEMENT
     ───────────────────────────────────────────────────────────────────────────── */
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [toasts, setToasts]             = useState<Toast[]>([]);
  const [expandedCats, setExpandedCats] = useState<number[]>([]);
  const [activeManageSubtab, setActiveManageSubtab] = useState<'Dishes' | 'Add Ons'>('Dishes');
  const [showOOSModal, setShowOOSModal] = useState(false);
  const [oosTarget, setOosTarget] = useState<{ type: 'category' | 'item', data: any } | null>(null);
  const [selectedOosOption, setSelectedOosOption] = useState<string>('2 Hours');
  const [stockUpdateItem, setStockUpdateItem] = useState<InventoryItem | null>(null);
  const [newStockCount, setNewStockCount]     = useState('');
  const [items, setItems] = useState<InventoryItem[]>(SEED_ITEMS);
  const [kitchenCats, setKitchenCats] = useState<any[]>([]);
  const [foodCats, setFoodCats]       = useState<any[]>([]);
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<{id?: number, idx: number, name: string} | null>(null);
  const [isAddingCat, setIsAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [catToDelete, setCatToDelete] = useState<{id: number, idx: number, name: string} | null>(null);
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);
  const [form, setForm]   = useState<AddFormData>(defaultForm);
  const [errors, setErrors] = useState<Partial<Record<keyof AddFormData, string>>>({});
  const setF = <K extends keyof AddFormData>(key: K, value: AddFormData[K]) => {
    setForm(f => ({ ...f, [key]: value }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: undefined }));
  };
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [isStatusSidebarOpen, setIsStatusSidebarOpen] = useState(false);
  const [selectedOfflineReason, setSelectedOfflineReason] = useState<string | null>(null);
  const [tempStatus, setTempStatus] = useState(true);

  const [isVariantModalOpen, setIsVariantModalOpen] = useState(false);
  const [variantStep, setVariantStep] = useState<1 | 2>(1);
  const [variantProperties, setVariantProperties] = useState([{ name: 'Quantity', options: ['Half', 'Full'] }]);
  const [variantPricing, setVariantPricing] = useState<{ id?: number, option: string, price: string, stock: string }[]>([]);
  const [initialVariantPricing, setInitialVariantPricing] = useState<{ id?: number, option: string, price: string, stock: string }[]>([]);

  /* ─────────────────────────────────────────────────────────────────────────────
     REFS & INTERACTION CONTROL
     ───────────────────────────────────────────────────────────────────────────── */
  const actionsRef   = useRef<HTMLDivElement>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);
  const meFilterRef   = useRef<HTMLDivElement>(null);
  const miFilterRef   = useRef<HTMLDivElement>(null);
  const catRef        = useRef<HTMLDivElement>(null);
  const formCatRef    = useRef<HTMLDivElement>(null);
  const statRef       = useRef<HTMLDivElement>(null);
  const userMenuRef   = useRef<HTMLDivElement>(null);
  const statusSidebarRef = useRef<HTMLDivElement>(null);
  const fileInputRef  = useRef<HTMLInputElement>(null);

  /* ------------------------------------ Toast helper ------------------------------------ */
  const addToast = useCallback((type: Toast['type'], message: string) => {
    const id = Date.now();
    setToasts(t => [...t, { id, type, message }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, [setToasts]);
  useEffect(() => {
    if (selectedCategory === 'All' && foodCats.length > 0) {
      setSelectedCategory(foodCats[0].name);
    }
  }, [foodCats, selectedCategory]);

  /* ------------------------------------ Click outside ------------------------------------ */
  useEffect(() => {
    const h = (e: MouseEvent) => {
      const target = e.target as Node;
      if (actionsRef.current && !actionsRef.current.contains(target)) setIsActionsOpen(false);
      if (actionMenuRef.current && !actionMenuRef.current.contains(target)) setOpenActionId(null);
      if (meFilterRef.current && !meFilterRef.current.contains(target)) setIsMeFilterOpen(false);
      if (miFilterRef.current && !miFilterRef.current.contains(target)) setIsMiFilterOpen(false);
      if (catRef.current && !catRef.current.contains(target)) setIsCatOpen(false);
      if (formCatRef.current && !formCatRef.current.contains(target)) setIsCatDropdownOpen(false);
      if (statRef.current && !statRef.current.contains(target)) setIsStatOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(target)) setShowUserMenu(false);
      if (statusSidebarRef.current && !statusSidebarRef.current.contains(target)) setIsStatusSidebarOpen(false);
      // Category actions (Menu Editor Sidebar)
      if (catActionId !== null && !(target as HTMLElement).closest('.me-cat-right')) {
        setCatActionId(null);
      }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [catActionId, setIsActionsOpen, setOpenActionId, setIsMeFilterOpen, setIsMiFilterOpen, setIsCatOpen, setIsCatDropdownOpen, setIsStatOpen, setShowUserMenu, setIsStatusSidebarOpen]);

  /* ------------------------------------ Fetch Categories from Backend ------------------------------------ */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryService.getAllCategories();
        // Handle different possible response structures
        const rawCats = response.data?.categoryResponse || 
                        response.data?.data?.categoryResponse || 
                        response.data?.data || 
                        response.data || [];
        const categoriesArray = Array.isArray(rawCats) ? rawCats : [];
        if (categoriesArray.length > 0) {
          // Filter out categories that are truly deleted (isActive=false AND displayOrder=null)
          // Categories that are just 'Out of Stock' have isActive=false but keep their displayOrder
          const activeOrOOS = categoriesArray.filter((c: any) => c.isActive !== false || c.displayOrder !== null);
          
          const k = activeOrOOS.filter((c: any) => c.type === 'KITCHEN_ITEM' || c.type === CategoryType.KITCHEN_ITEM);
          const f = activeOrOOS.filter((c: any) => c.type === 'FOOD_ITEM' || c.type === CategoryType.FOOD_ITEM);
          setKitchenCats(k);
          setFoodCats(f);
        }
      } catch (err) { 
        console.error('Error fetching categories:', err); 
        addToast('error', 'Failed to load categories');
      }
    };
    fetchCategories();
  }, [addToast]);

  /* ------------------------------------ Fetch Food Items from Backend ------------------------------------ */
  const fetchFoodItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await foodItemService.getAllFoodItems();
      const foodItemsArray = response.data?.data || response.data || [];
      if (Array.isArray(foodItemsArray)) {
        // Filter out truly deleted items (isActive=false)
        const activeItems = foodItemsArray.filter((item: any) => item.isActive !== false);
        const mappedItems: InventoryItem[] = activeItems.map((item: any) => {
          // Robustly extract category name and ID from various possible backend paths
          const catName = item.category?.categoryName || 
                          item.category?.name || 
                          item.categoryName || 
                          item.categoryNameString || 
                          'General';
          const catId = item.category?.categoryId || item.categoryId || undefined;
          // Map backend type enum to frontend dietary label
          const typeMap: Record<string, 'Veg' | 'Egg' | 'Non-Veg'> = { 'VEG': 'Veg', 'EGG': 'Egg', 'NON_VEG': 'Non-Veg' };
          const dietary = typeMap[item.type] || 'Veg';
          const stockQty = item.stockQuantity ?? item.stock ?? 0;
          const minStockQty = item.lowStockAlertQuantity ?? 10;
          // Safely parse variants in case the backend sends them as a JSON string
          let parsedVariants = item.variants || [];
          if (typeof item.variantJson === 'string') {
            try { parsedVariants = JSON.parse(item.variantJson); } catch (e) { console.error('Failed to parse variantJson', e); }
          } else if (typeof item.variantsJson === 'string') {
            try { parsedVariants = JSON.parse(item.variantsJson); } catch (e) { console.error('Failed to parse variantsJson', e); }
          }
          
          return {
            id: item.foodItemId || item.id || Math.random(),
            name: item.name || 'Unnamed Item',
            category: catName,
            categoryId: catId,
            sku: item.sku || `SKU-${item.foodItemId || 'NEW'}`,
            stock: stockQty,
            unit: 'Units',
            status: computeStatus(stockQty, minStockQty),
            vendor: 'Central Kitchen',
            minStock: minStockQty,
            price: item.price || 0,
            active: item.status === 'ACTIVE' || item.isActive === true,
            imageUrl: item.imageUrl || undefined,
            type: 'food' as const,
            shelfLife: item.description?.includes('Shelf Life:') ? item.description.replace('Shelf Life: ', '') : '7 Days',
            dietary,
            mrp: item.mrp || (item.price ? item.price * 1.05 : 0),
            taxRate: '5% (GST)',
            description: item.description || '',
            availableDineIn: item.availableDineIn ?? true,
            availableTakeaway: item.availableTakeaway ?? true,
            availableDelivery: item.availableDelivery ?? false,
            variants: Array.isArray(parsedVariants) ? parsedVariants : []
          };
        });
        setItems(prev => {
          const kitchenOnly = prev.filter(i => i.type === 'kitchen');
          return [...kitchenOnly, ...mappedItems];
        });
      }
    } catch (err: any) {
      console.error('[Food Items] Critical fetch error:', err);
      addToast('error', 'Inventory sync failed');
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);
  useEffect(() => {
    fetchFoodItems();
  }, [fetchFoodItems]);

  /* ─────────────────────────────────────────────────────────────────────────────
     FILTERING & TAB LOGIC
     ───────────────────────────────────────────────────────────────────────────── */
  const subtabItems = useMemo(() => {
    return items.filter(i => activeSubtab === 'Kitchen Items' ? i.type === 'kitchen' : i.type === 'food');
  }, [items, activeSubtab]);
  const ALL_CATEGORIES = useMemo(() => {
    return ['All', ...Array.from(new Set(subtabItems.map(i => i.category)))];
  }, [subtabItems]);
  const expiringItems = useMemo(() => {
    return subtabItems.filter(i => i.shelfLife && (
      i.shelfLife.startsWith('1 ') || 
      i.shelfLife.startsWith('2 ') || 
      i.shelfLife.startsWith('3 ')
    ));
  }, [subtabItems]);
  const filteredItems = useMemo(() => {
    const filtered = subtabItems.filter(item => {
      const q = search.toLowerCase();
      const ms = item.name.toLowerCase().includes(q) || item.vendor.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      const mc = selectedCategory === 'All' || item.category === selectedCategory;
      const mst = selectedStatus === 'All' ||
        (selectedStatus === 'Requires Action' && ['Low Stock', 'Critical', 'Out of Stock'].includes(item.status)) ||
        item.status === selectedStatus;
      return ms && mc && mst;
    });
    return filtered;
  }, [subtabItems, search, selectedCategory, selectedStatus]);
  const menuEditorItems = useMemo(() => {
    return items.filter(i => {
      if (i.type !== 'food') return false;
      // Category filter
      if (selectedCategory !== 'All' && i.category.trim().toLowerCase() !== selectedCategory.trim().toLowerCase()) return false;
      // Search filter
      if (search && !i.name.toLowerCase().includes(search.toLowerCase())) return false;
      // Dietary filter
      if (selectedDietary !== 'All' && i.dietary !== selectedDietary) return false;
      // Status filter
      if (selectedStatus !== 'All' && i.status !== selectedStatus) return false;
      // Availability filters
      if (selectedMenuType !== 'All') {
        if (selectedMenuType === 'Dine-in' && !i.availableDineIn) return false;
        if (selectedMenuType === 'Takeaway' && !i.availableTakeaway) return false;
        if (selectedMenuType === 'Delivery' && !i.availableDelivery) return false;
      }
      return true;
    });
  }, [items, search, selectedCategory, selectedMenuType, selectedDietary, selectedStatus]);
  const handleSync = () => {
    addToast('success', 'Menu changes published live successfully!');
  };
  const handleStatusContinue = () => {
    if (!tempStatus && !selectedOfflineReason) {
      addToast('error', 'Please select a reason for going offline');
      return;
    }
    setIsOnline(tempStatus);
    setIsStatusSidebarOpen(false);
    addToast('success', `Outlet is now ${tempStatus ? 'Online' : 'Offline'}`);
  };
  const openStatusSidebar = () => {
    setTempStatus(isOnline);
    setSelectedOfflineReason(null);
    setIsStatusSidebarOpen(true);
  };

  /* ------------------------------------ Status helpers ------------------------------------ */
  const getDotClass = (s: string) =>
    s === 'In Stock' || s === 'Adequate' ? 'dot-green' : s === 'Low Stock' ? 'dot-yellow' : 'dot-red';
  const getBadgeClass = (s: string) =>
    s === 'In Stock' || s === 'Adequate' ? 'badge-instock' : s === 'Low Stock' ? 'badge-low' : s === 'Critical' ? 'badge-critical' : 'badge-outofstock';

  /* ------------------------------------ Image upload ------------------------------------ */
  const processImageFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) { addToast('error', 'Please upload an image file (PNG, JPG, SVG).'); return; }
    if (file.size > 5 * 1024 * 1024) { addToast('error', 'Image must be under 5MB.'); return; }
    // Store the file for FormData and create preview
    const reader = new FileReader();
    reader.onload = e => {
      const url = e.target?.result as string;
      setImagePreview(url);
      setForm(f => ({ ...f, imageFile: file, imageUrl: url, clearImage: false }));
    };
    reader.readAsDataURL(file);
  }, [addToast, setImagePreview, setForm]);
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processImageFile(file);
    e.target.value = '';
  };
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processImageFile(file);
  }, [processImageFile]);

  /* ------------------------------------ Form validation ------------------------------------ */
  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!form.name.trim()) errs.name = 'Item name is required.';
    if (!form.category) errs.category = 'Please select a category.';
    if (form.itemType === 'kitchen') {
      if (!form.costPerUnit) errs.costPerUnit = 'Cost per unit is required.';
      if (form.openingStock && isNaN(parseFloat(form.openingStock))) errs.openingStock = 'Must be a number.';
    } else {
      if (!form.sellingPrice) errs.sellingPrice = 'Selling price is required.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  /* ------------------------------------ Save item ------------------------------------ */
  const handleSave = async (saveAndAdd = false) => {
    if (!validate()) { addToast('error', 'Please fix the errors before saving.'); return; }
    // Validate image file is present for new items
    if (!editingId && !form.imageFile) {
      addToast('error', 'Please upload an image file');
      return;
    }
    // Resolve category ID ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â use stored ID from editing item, else lookup by name
    let resolvedCatId: number | undefined;
    if (editingId) {
      const editingItem = items.find(i => i.id === editingId);
      resolvedCatId = editingItem?.categoryId;
    }
    if (!resolvedCatId) {
      const allCats = [...kitchenCats, ...foodCats];
      const catObj = allCats.find(c => c.name?.toLowerCase().trim() === form.category?.toLowerCase().trim());
      resolvedCatId = catObj?.categoryId;
    }
    if (!resolvedCatId) {
      addToast('error', 'Selected category is invalid.');
      return;
    }
    setIsSaving(true);
    try {
      const stock = parseFloat(form.openingStock || '0');
      const minStock = parseFloat(form.lowStockAlert || '0');
      const price = parseFloat(form.costPerUnit || form.sellingPrice || '0');
      const mrp = parseFloat(form.mrp || '0');
      // Build FormData to match backend @ModelAttribute expectations
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('categoryId', resolvedCatId.toString());
      formData.append('price', price.toString());
      formData.append('mrp', mrp.toString());
      formData.append('sku', form.sku || `SKU-${Date.now()}`);
      formData.append('description', form.description || (form.itemType === 'food' ? `Shelf Life: ${form.shelfLifeValue} ${form.shelfLifeUnit}` : ''));
      // Add availability flags (required by backend)
      formData.append('availableDineIn', form.availableDineIn.toString());
      formData.append('availableTakeaway', form.availableTakeaway.toString());
      formData.append('availableDelivery', form.availableDelivery.toString());
      // Add type enum for food items
      if (form.itemType === 'food') {
        formData.append('type', form.type);
      } else {
        formData.append('type', 'VEG'); // default for kitchen items
      }
      // Add image file if present
      if (form.imageFile) {
        formData.append('imageFile', form.imageFile);
      } else if (form.clearImage) {
        formData.append('clearImage', 'true');
      } else if (form.imageUrl) {
        // If we have an existing URL and are not clearing/replacing, 
        // send it back so the backend knows to keep it.
        formData.append('imageUrl', form.imageUrl);
      }

      // Add variantsJson if user interacted with variants, even if empty (to support deletion)
      const variantsToSave = (variantPricing || [])
        .filter(vp => vp.option.trim() !== '' || variantProperties[0]?.name === 'Regular')
        .map(vp => ({
          id: vp.id,
          propertyType: variantProperties[0]?.name || 'Size',
          variantValue: vp.option.trim(),
          price: parseFloat(vp.price || '0'),
          mrp: parseFloat(vp.price || '0') * 1.2,
          isActive: true
        }));
      
      // Always append for updates so backend can process deletions. 
      // For creation, empty array is fine too.
      formData.append('variantsJson', JSON.stringify(variantsToSave));
      formData.append('variantJson', JSON.stringify(variantsToSave));

      // Add stock and alert levels
      formData.append('stockQuantity', stock.toString());
      formData.append('lowStockAlertQuantity', minStock.toString());
      console.log('Sending FormData...');
      let response;
      if (editingId) {
        response = await foodItemService.updateFoodItem(editingId, formData);
      } else {
        response = await foodItemService.createFoodItem(formData);
      }
      if (response.success) {
        addToast('success', editingId ? `"${form.name}" updated successfully.` : `"${form.name}" added to inventory.`);
        console.log('[DEBUG] Backend Update Success. Response Data:', response.data);
        // Brief delay before refresh to ensure MySQL persistence is complete
        setTimeout(async () => {
          console.log('[DEBUG] Triggering fresh fetch from MySQL...');
          await fetchFoodItems(); 
          console.log('[DEBUG] Refresh complete. Table should be current.');
        }, 600); 
        if (saveAndAdd) {
          setForm(defaultForm);
          setImagePreview('');
          setErrors({});
          setEditingId(null);
        } else {
          handleDiscard();
        }
      } else {
        const errorMsg = response.data?.message || response.error || 'Server error';
        addToast('error', `Save Failed: ${errorMsg}`);
      }
    } catch (error: any) {
      console.error('Save error details:', error);
      addToast('error', 'Error occurred during save');
    } finally {
      setIsSaving(false);
    }
  };

  /* ------------------------------------ Edit ------------------------------------ */
  const handleEdit = (item: InventoryItem) => {
    setEditingId(item.id);
    // Map dietary back to type enum
    const typeValue = item.dietary === 'Veg' ? 'VEG' : item.dietary === 'Egg' ? 'EGG' : 'NON_VEG';
    setForm({
      ...defaultForm,
      itemType: item.type,
      name: item.name, category: item.category, unit: item.unit,
      sku: item.sku || '',
      description: item.description || '',
      vendor: item.vendor,
      costPerUnit: item.type === 'kitchen' ? String(item.price ?? '') : '',
      sellingPrice: item.type === 'food' ? String(item.price ?? '') : '',
      openingStock: String(item.stock),
      lowStockAlert: String(item.minStock),
      imageUrl: item.imageUrl ?? '',
      imageFile: null,
      clearImage: false,
      shelfLifeValue: item.shelfLife ? item.shelfLife.split(' ')[0] : '',
      shelfLifeUnit: (item.shelfLife ? item.shelfLife.split(' ')[1] : 'Days') as any,
      type: typeValue as 'VEG' | 'EGG' | 'NON_VEG',
      mrp: String(item.mrp ?? ''),
      taxRate: item.taxRate || '5% (Default Food Tax)',
      ingredients: item.ingredients ? [...item.ingredients] : [],
    });
    const itemImageUrl = item.imageUrl || '';
    setImagePreview(itemImageUrl);
    // Sync the form's imageUrl with the item's current URL to prevent loss during save
    setForm(f => ({ ...f, imageUrl: itemImageUrl }));
    setErrors({});
    setOpenActionId(null);

    // Populate variants if they exist
    if (item.variants && item.variants.length > 0) {
      setVariantStep(2);
      const propName = item.variants[0].propertyType || 'Regular';
      
      // We must preserve empty strings for the default 'Regular' variant
      const options = item.variants.map((v: any) => {
        if (v.variantValue !== undefined && v.variantValue !== null) return v.variantValue;
        if (v.variantName !== undefined && v.variantName !== null) return v.variantName;
        if (v.option !== undefined && v.option !== null) return v.option;
        return '';
      });
      
      setVariantProperties([{ name: propName, options: options.length > 0 ? options : [''] }]);
      
      const pricing = item.variants.map((v: any, index: number) => ({
        id: v.variantId || v.id,
        option: options[index],
        price: String(v.price || ''),
        stock: ''
      }));
      setVariantPricing(pricing);
      setInitialVariantPricing(JSON.parse(JSON.stringify(pricing)));
    } else {
      setVariantStep(1);
      setVariantProperties([{ name: 'Quantity', options: ['Half', 'Full'] }]);
      setVariantPricing([]);
      setInitialVariantPricing([]);
    }

    setView('add');
  };

  /* ------------------------------------ Delete ------------------------------------ */
  const handleDelete = (id: number) => {
    const item = items.find(i => i.id === id);
    if (item) setItemToDelete(item);
  };
  const confirmDeleteItem = async () => {
    if (!itemToDelete) return;
    const { id, name } = itemToDelete;
    setIsDeleting(true);
    try {
      const response = await foodItemService.deleteFoodItem(id);
      if (response.success) {
        setItems(prev => prev.filter(i => i.id !== id));
        setOpenActionId(null);
        addToast('success', `"${name}" deleted.`);
      } else {
        addToast('error', response.error || 'Failed to delete item.');
      }
    } catch (error: any) {
      addToast('error', error.message || 'Error occurred while deleting.');
    } finally {
      setIsDeleting(false);
      setItemToDelete(null);
    }
  };

  /* ------------------------------------ Discard ------------------------------------ */
  const handleDiscard = () => {
    setView('list');
    setEditingId(null);
    setForm(defaultForm);
    setImagePreview('');
    setErrors({});
  };

  /* ------------------------------------ Stock update ------------------------------------ */
  const confirmStockUpdate = async () => {
    if (!stockUpdateItem) return;
    const num = parseFloat(newStockCount);
    if (isNaN(num) || num < 0) { addToast('error', 'Please enter a valid positive number.'); return; }
    const captured = stockUpdateItem;
    // Resolve category ID ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â use stored ID from item, else lookup by name
    let resolvedCatId = captured.categoryId;
    if (!resolvedCatId) {
      const allCats = [...kitchenCats, ...foodCats];
      const catObj = allCats.find(c => c.name?.toLowerCase().trim() === captured.category?.toLowerCase().trim());
      resolvedCatId = catObj?.categoryId;
    }
    if (!resolvedCatId) {
      addToast('error', 'Item category data is missing. Please refresh.');
      return;
    }
    try {
      // Build a complete FormData for the PUT request to satisfy backend validation
      const formData = new FormData();
      formData.append('name', captured.name);
      formData.append('categoryId', resolvedCatId.toString());
      formData.append('price', String(captured.price || 0));
      formData.append('mrp', String(captured.mrp || 0));
      formData.append('status', 'ACTIVE');
      formData.append('stockQuantity', num.toString());
      formData.append('lowStockAlertQuantity', String(captured.minStock || 10)); // Use existing minStock
      formData.append('sku', captured.sku || `SKU-${captured.id}`);
      formData.append('description', captured.description || '');
      // Essential availability flags
      formData.append('availableDineIn', 'true');
      formData.append('availableTakeaway', 'true');
      formData.append('availableDelivery', 'false');
      // Mapping dietary values back to backend constants
      const dietMap: Record<string, string> = { 'Veg': 'VEG', 'Non-Veg': 'NON_VEG', 'Egg': 'EGG' };
      const dietType = captured.dietary ? (dietMap[captured.dietary] || 'VEG') : 'VEG';
      formData.append('type', dietType);
      const response = await foodItemService.updateFoodItem(captured.id, formData);
      console.log('Stock update result:', response);
      if (response.success) {
        setItems(prev => prev.map(i => i.id === captured.id
          ? { ...i, stock: num, status: computeStatus(num, i.minStock) }
          : i
        ));
        addToast('success', `Stock for "${captured.name}" updated to ${num} ${captured.unit}.`);
        setStockUpdateItem(null);
        setNewStockCount('');
      } else {
        addToast('error', response.error || 'Failed to update stock.');
      }
    } catch (error: any) {
      addToast('error', error.message || 'Error occurred while updating stock.');
    }
  };

  /* ------------------------------------ Toggle Out-of-Stock ------------------------------------ */
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const toggleOutOfStock = async (item: InventoryItem) => {
    let resolvedCatId = item.categoryId;
    if (!resolvedCatId) {
      const allCats = [...kitchenCats, ...foodCats];
      const catObj = allCats.find(c => c.name?.toLowerCase().trim() === item.category?.toLowerCase().trim());
      resolvedCatId = catObj?.categoryId;
    }
    if (!resolvedCatId) { addToast('error', 'Category data missing. Please refresh.'); return; }
    const isCurrentlyOOS = item.status === 'Out of Stock';
    // Toggle: if already OOS â†’ restore to minStock, else â†’ set to 0
    const newStock = isCurrentlyOOS ? item.minStock : 0;
    setTogglingId(item.id);
    try {
      const formData = new FormData();
      formData.append('name', item.name);
      formData.append('categoryId', resolvedCatId.toString());
      formData.append('price', String(item.price || 0));
      formData.append('mrp', String(item.mrp || 0));
      formData.append('status', 'ACTIVE');
      formData.append('stockQuantity', String(newStock));
      formData.append('lowStockAlertQuantity', String(item.minStock || 10));
      formData.append('sku', item.sku || `SKU-${item.id}`);
      formData.append('description', item.description || '');
      formData.append('availableDineIn', 'true');
      formData.append('availableTakeaway', 'true');
      formData.append('availableDelivery', 'false');
      const dietMap: Record<string, string> = { 'Veg': 'VEG', 'Non-Veg': 'NON_VEG', 'Egg': 'EGG' };
      formData.append('type', item.dietary ? (dietMap[item.dietary] || 'VEG') : 'VEG');
      const response = await foodItemService.updateFoodItem(item.id, formData);
      if (response.success) {
        setItems(prev => prev.map(i =>
          i.id === item.id
            ? { ...i, stock: newStock, status: computeStatus(newStock, i.minStock) }
            : i
        ));
        addToast('success',
          isCurrentlyOOS
            ? `"${item.name}" restored to stock (${newStock} ${item.unit}).`
            : `"${item.name}" marked as Out of Stock.`
        );
      } else {
        addToast('error', response.error || 'Failed to update stock.');
      }
    } catch (err: any) {
      addToast('error', err.message || 'Error occurred.');
    } finally {
      setTogglingId(null);
    }
  };
  const handleCategoryToggle = async (cat: any) => {
    const newStatus = !cat.isActive;
    if (!newStatus) {
      setOosTarget({ type: 'category', data: cat });
      setShowOOSModal(true);
      return;
    }
    // Direct turn on logic
    try {
      setFoodCats(prev => prev.map(c => c.categoryId === cat.categoryId ? { ...c, isActive: true } : c));
      await categoryService.updateCategory(cat.categoryId, {
        name: cat.name,
        isActive: true,
        displayOrder: cat.displayOrder,
        type: cat.type
      });

      const categoryItems = items.filter(i => i.categoryId === cat.categoryId);
      const updatePromises = categoryItems.map(async (item) => {
        if (item.stock <= 0) {
           const formData = new FormData();
           formData.append('name', item.name);
           formData.append('categoryId', cat.categoryId.toString());
           formData.append('price', String(item.price || 0));
           formData.append('status', 'ACTIVE');
           formData.append('stockQuantity', '100');
           formData.append('lowStockAlertQuantity', String(item.minStock || 10));
           formData.append('sku', item.sku || `SKU-${item.id}`);
           formData.append('description', item.description || '');
           formData.append('availableDineIn', 'true');
           formData.append('availableTakeaway', 'true');
           formData.append('availableDelivery', 'true');
           const dietMap: Record<string, string> = { 'Veg': 'VEG', 'Non-Veg': 'NON_VEG', 'Egg': 'EGG' };
           formData.append('type', item.dietary ? (dietMap[item.dietary] || 'VEG') : 'VEG');
           await foodItemService.updateFoodItem(item.id, formData);
        }
      });
      await Promise.all(updatePromises);
      setItems(prev => prev.map(i => i.categoryId === cat.categoryId ? { ...i, stock: 100, status: 'In Stock' } : i));

      addToast('success', `Category "${cat.name}" and its items are now In Stock.`);
    } catch (err) {
      setFoodCats(prev => prev.map(c => c.categoryId === cat.categoryId ? { ...c, isActive: false } : c));
      addToast('error', 'Failed to update category status.');
    }
  };
  const confirmOOSStatus = async () => {
    if (!oosTarget) return;
    const { type, data } = oosTarget;
    if (type === 'category') {
      const cat = data;
      try {
        setFoodCats(prev => prev.map(c => c.categoryId === cat.categoryId ? { ...c, isActive: false } : c));
        await categoryService.updateCategory(cat.categoryId, {
          name: cat.name,
          isActive: false,
          displayOrder: cat.displayOrder,
          type: cat.type
        });
        const categoryItems = items.filter(i => i.categoryId === cat.categoryId);
        const updatePromises = categoryItems.map(async (item) => {
          if (item.stock > 0) {
             const formData = new FormData();
             formData.append('name', item.name);
             formData.append('categoryId', cat.categoryId.toString());
             formData.append('price', String(item.price || 0));
             formData.append('status', 'ACTIVE');
             formData.append('stockQuantity', '0');
             formData.append('lowStockAlertQuantity', String(item.minStock || 10));
             formData.append('sku', item.sku || `SKU-${item.id}`);
             formData.append('description', item.description || '');
             formData.append('availableDineIn', 'true');
             formData.append('availableTakeaway', 'true');
             formData.append('availableDelivery', 'false');
             const dietMap: Record<string, string> = { 'Veg': 'VEG', 'Non-Veg': 'NON_VEG', 'Egg': 'EGG' };
             formData.append('type', item.dietary ? (dietMap[item.dietary] || 'VEG') : 'VEG');
             await foodItemService.updateFoodItem(item.id, formData);
          }
        });
        await Promise.all(updatePromises);
        setItems(prev => prev.map(i => i.categoryId === cat.categoryId ? { ...i, stock: 0, status: 'Out of Stock' } : i));
        addToast('success', `Category "${cat.name}" marked as Out of Stock until ${selectedOosOption}.`);
      } catch (err) {
        setFoodCats(prev => prev.map(c => c.categoryId === cat.categoryId ? { ...c, isActive: true } : c));
        addToast('error', 'Failed to update status.');
      }
    }
    setShowOOSModal(false);
  };
  const toggleCategoryExpand = (catId: number) => {
    setExpandedCats(prev => 
      prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]
    );
  };

  /* ------------------------------------ Export CSV ------------------------------------ */
  const handleExport = () => {
    const rows = [
      ['Name', 'Category', 'Stock', 'Unit', 'Status', 'Vendor', 'Min Stock', 'Price'],
      ...filteredItems.map(i => [i.name, i.category, i.stock, i.unit, i.status, i.vendor, i.minStock, i.price ?? '']),
    ];
    const csvContent = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: `inventory-${new Date().toISOString().split('T')[0]}.csv`,
    });
    a.click();
    addToast('success', 'CSV exported successfully.');
  };

  /* ------------------------------------ Ingredient helpers ------------------------------------ */
  const updateIngredient = (idx: number, field: keyof Ingredient, value: string) =>
    setForm(f => ({ ...f, ingredients: f.ingredients.map((ing, i) => i === idx ? { ...ing, [field]: value } : ing) }));
  const removeIngredient = (idx: number) =>
    setForm(f => ({ ...f, ingredients: f.ingredients.filter((_, i) => i !== idx) }));
  const addIngredient = () =>
    setForm(f => ({ ...f, ingredients: [...f.ingredients, { name: '', qty: '' }] }));

  /* ------------------------------------ Category Handlers ------------------------------------ */
  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    const isMenuEditor = activeTab === 'Menu editor';
    const type = (isMenuEditor || form.itemType === 'food') ? CategoryType.FOOD_ITEM : CategoryType.KITCHEN_ITEM;
    // Find highest display order across all categories
    const allExistingCats = [...kitchenCats, ...foodCats];
    const maxOrder = allExistingCats.reduce((max, cat) => Math.max(max, cat.displayOrder || 0), 0);
    const nextOrder = Math.max(maxOrder + 1, 100); // Default to starting at 100 if no categories exist
    try {
      const resp = await categoryService.createCategory({
        name: newCatName.trim(),
        isActive: true,
        displayOrder: nextOrder,
        type
      });
      if (resp.success) {
        const fetchResp = await categoryService.getAllCategories();
        if (fetchResp.success && fetchResp.data?.categoryResponse) {
          const all = fetchResp.data.categoryResponse;
          setKitchenCats(all.filter((c: any) => c.type === 'KITCHEN_ITEM' || c.type === CategoryType.KITCHEN_ITEM));
          setFoodCats(all.filter((c: any) => c.type === 'FOOD_ITEM' || c.type === CategoryType.FOOD_ITEM));
        }
        const addedName = newCatName.trim();
        setF('category', addedName);
        setSelectedCategory(addedName); // Also update sidebar selection
        setNewCatName('');
        setIsAddingCat(false);
        setIsCatDropdownOpen(false);
        addToast('success', `Category "${addedName}" added.`);
      } else { 
        addToast('error', resp.data?.message || resp.error || 'Failed to add category'); 
      }
    } catch (e: any) { 
      addToast('error', e.message || 'Network error'); 
    }
  };
  const handleUpdateCategory = async () => {
    if (!editingCat || !editingCat.name.trim()) return;
    const { id, idx, name } = editingCat;
    if (!id) { addToast('error', 'Cannot update local category'); setEditingCat(null); return; }
    try {
      const current = (form.itemType === 'kitchen' ? kitchenCats : foodCats)[idx];
      const resp = await categoryService.updateCategory(id, {
        name: name.trim(),
        isActive: true,
        displayOrder: current.displayOrder || 1,
        type: form.itemType === 'kitchen' ? CategoryType.KITCHEN_ITEM : CategoryType.FOOD_ITEM
      });
      if (resp.success) {
        const oldName = current.name;
        const newName = name.trim();
        if (form.itemType === 'kitchen') {
          setKitchenCats(prev => prev.map((c, i) => i === idx ? { ...c, name: newName } : c));
        } else {
          setFoodCats(prev => prev.map((c, i) => i === idx ? { ...c, name: newName } : c));
        }
        setItems(prev => prev.map(it => 
          ((form.itemType === 'kitchen' && it.type === 'kitchen') || (form.itemType === 'food' && it.type === 'food')) && it.category === oldName
            ? { ...it, category: newName } : it
        ));
        if (form.category === oldName) setF('category', newName);
        addToast('success', 'Category updated.');
      } else { addToast('error', resp.error || 'Failed to update category'); }
    } catch (e) { addToast('error', 'Network error'); }
    setEditingCat(null);
  };
  const handleDeleteCategory = (id: number, idx: number, name: string) => {
    setCatToDelete({ id, idx, name });
  };
  const confirmDeleteCategory = async () => {
    if (!catToDelete) return;
    const { id, idx, name } = catToDelete;
    setIsDeleting(true);
    try {
      const resp = await categoryService.deleteCategory(id);
      if (resp.success) {
        if (form.itemType === 'kitchen') {
          setKitchenCats(prev => prev.filter((_, i) => i !== idx));
        } else {
          setFoodCats(prev => prev.filter((_, i) => i !== idx));
        }
        if (form.category === name) setF('category', '');
        addToast('success', `Category "${name}" deleted.`);
      } else {
        addToast('error', resp.error || 'Failed to delete category');
      }
    } catch (e) {
      addToast('error', 'Network error');
    } finally {
      setIsDeleting(false);
      setCatToDelete(null);
    }
  };

  /* ─────────────────────────────────────────────────────────────────────────────
     MODAL & FORM RENDERING
     ───────────────────────────────────────────────────────────────────────────── */
  const renderAddForm = () => (
    <div className="add-item-page">
      {/* Sticky sub-header */}
      <div className="add-item-subheader">
        <div className="add-item-subheader-left">
          <button className="add-back-btn" onClick={handleDiscard} title="Back to inventory">
            <ArrowLeft size={18} />
          </button>
          <h2 className="add-item-title">{editingId ? 'Edit Item' : 'Add New Item'}</h2>
        </div>
        <div className="add-item-subheader-right">
          <button className="add-cancel-btn" onClick={handleDiscard}>Cancel</button>
          {!editingId && (
            <button className="add-another-btn" onClick={() => handleSave(true)} disabled={isSaving}>
              {isSaving ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Loader2 size={16} className="animate-spin" /> Saving...
                </span>
              ) : (
                'Save & Add Another'
              )}
            </button>
          )}
          <button className="add-save-btn" onClick={() => handleSave(false)} disabled={isSaving}>
            {isSaving ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Loader2 size={16} className="animate-spin" /> Saving...
              </span>
            ) : (
              <><Check size={15} /> {editingId ? 'Save Changes' : 'Save Item'}</>
            )}
          </button>
        </div>
      </div>
      <div className="add-item-body">
        {/* ------------------------------------ Left column ------------------------------------ */}
        <div className="add-item-main">
          {/* Item type toggle removed per user request - only doing food items */}
          {/* General Info */}
          <div className="add-form-card">
            <div className="add-form-card-header">
              <span className="add-form-card-title">General Information</span>
              <span className="add-form-card-subtitle">
                Core details that identify the product across the system.
              </span>
            </div>
            <div className="add-form-grid-2">
              <div className="add-form-field">
                <label className="add-form-label">Item Name <span className="req">*</span></label>
                <input
                  type="text"
                  className={`add-form-input${errors.name ? ' input-error' : ''}`}
                  placeholder="e.g., Classic Cheeseburger"
                  value={form.name}
                  onChange={e => setF('name', e.target.value)}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>
              <div className="add-form-field">
                <label className="add-form-label">Category <span className="req">*</span></label>
                <div className="custom-dropdown-wrap" ref={formCatRef}>
                  <div 
                    className={`add-form-input custom-dropdown-trigger${errors.category ? ' input-error' : ''}${isCatDropdownOpen ? ' active' : ''}`}
                    onClick={() => setIsCatDropdownOpen(!isCatDropdownOpen)}
                  >
                    <span className={form.category ? 'val-selected' : 'val-placeholder'}>
                      {form.category || 'Select Category'}
                    </span>
                    <ChevronDown size={16} className={`chevron-icon ${isCatDropdownOpen ? 'up' : ''}`} />
                  </div>
                  {isCatDropdownOpen && (
                    <div className="custom-dropdown-menu">
                      <div className="dropdown-search-wrap">
                        <Search size={14} />
                        <input 
                          type="text" 
                          placeholder="Search categories..." 
                          autoFocus
                          value={search}
                          onChange={e => setSearch(e.target.value)}
                          onClick={e => e.stopPropagation()}
                        />
                      </div>
                      <div className="dropdown-options-list">
                        {foodCats
                          .map((cat, originalIdx) => ({ cat, originalIdx }))
                          .filter(x => x.cat.name.toLowerCase().includes(search.toLowerCase()))
                          .map(({ cat, originalIdx }) => (
                          <div key={originalIdx} className="dropdown-option-item" onClick={() => { setF('category', cat.name); setIsCatDropdownOpen(false); }}>
                            {editingCat?.idx === originalIdx ? (
                              <div className="edit-cat-wrap" onClick={e => e.stopPropagation()}>
                                <input 
                                  value={editingCat.name} 
                                  onChange={e => setEditingCat({ ...editingCat, name: e.target.value })}
                                  onKeyDown={e => e.key === 'Enter' && handleUpdateCategory()}
                                  autoFocus 
                                />
                                <button className="cat-save-btn" onClick={handleUpdateCategory}><Check size={14} /></button>
                                <button className="cat-cancel-btn" onClick={() => setEditingCat(null)}><X size={14} /></button>
                              </div>
                            ) : (
                              <>
                                <span className="cat-name-text">{cat.name}</span>
                                <div className="cat-actions">
                                  <button 
                                    className="cat-edit-btn" 
                                    onClick={e => { e.stopPropagation(); setEditingCat({ id: cat.categoryId, idx: originalIdx, name: cat.name }); }}
                                    title="Edit Category"
                                  >
                                    <Edit2 size={12} />
                                  </button>
                                  <button 
                                    className="cat-delete-btn" 
                                    onClick={e => { e.stopPropagation(); handleDeleteCategory(cat.categoryId, originalIdx, cat.name); }}
                                    title="Delete Category"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                        {isAddingCat ? (
                          <div className="dropdown-add-new-wrap" onClick={e => e.stopPropagation()}>
                            <input 
                              placeholder="New category name..." 
                              value={newCatName} 
                              onChange={e => setNewCatName(e.target.value)}
                              onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                              autoFocus
                            />
                            <div className="add-cat-actions">
                              <button onClick={handleAddCategory} className="add-confirm"><Check size={14} /></button>
                              <button onClick={() => setIsAddingCat(false)} className="add-cancel"><X size={14} /></button>
                            </div>
                          </div>
                        ) : (
                          <button className="dropdown-add-btn" onClick={e => { e.stopPropagation(); setIsAddingCat(true); }}>
                            <Plus size={14} /> <span>Custom Category</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                {errors.category && <span className="field-error">{errors.category}</span>}
              </div>
            </div>
            <div className="add-form-field" style={{ marginTop: 16 }}>
              <label className="add-form-label">Short Code / SKU</label>
              <input type="text" className="add-form-input" placeholder={form.itemType === 'kitchen' ? 'e.g., RAJ-01' : 'e.g., BRG-001'}
                value={form.sku} onChange={e => setF('sku', e.target.value)} />
            </div>
            <div className="add-form-field" style={{ marginTop: 16 }}>
              <label className="add-form-label">Description (Optional)</label>
              <textarea
                className="add-form-input add-form-textarea"
                placeholder={form.itemType === 'kitchen' ? 'Add internal notes about this ingredient or supply...' : 'Add a short description for the digital menu...'}
                value={form.description}
                onChange={e => setF('description', e.target.value)}
              />
            </div>
          </div>
          {/* Purchase Details / Pricing */}
          {form.itemType === 'kitchen' ? (
            <div className="add-form-card">
              <div className="add-form-card-header">
                <span className="add-form-card-title">Purchase Details</span>
                <span className="add-form-card-subtitle">How this item is purchased and its base unit cost.</span>
              </div>
              <div className="add-form-grid-2">
                <div className="add-form-field">
                  <label className="add-form-label">Unit of Measurement (UoM) <span className="req">*</span></label>
                  <select className="add-form-input add-form-select" value={form.unit} onChange={e => setF('unit', e.target.value)}>
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <div className="add-form-field">
                  <label className="add-form-label">Cost per Unit <span className="req">*</span></label>
                  <div className="input-prefix-wrap">
                    <span className="input-prefix">₹</span>
                    <input type="number" min="0" step="0.01"
                      className={`add-form-input with-prefix${errors.costPerUnit ? ' input-error' : ''}`}
                      placeholder="0.00" value={form.costPerUnit}
                      onChange={e => setF('costPerUnit', e.target.value)} />
                  </div>
                  {errors.costPerUnit && <span className="field-error">{errors.costPerUnit}</span>}
                </div>
              </div>
              <div className="add-form-field" style={{ marginTop: 16 }}>
                <label className="add-form-label">Preferred Vendor</label>
                <input type="text" className="add-form-input" placeholder="Type vendor name..."
                  value={form.vendor} onChange={e => setF('vendor', e.target.value)} />
              </div>
            </div>
          ) : (
            <div className="add-form-card">
              <div className="add-form-card-header">
                <span className="add-form-card-title">Pricing &amp; Taxes</span>
                <span className="add-form-card-subtitle">Define the base menu price and final tax-inclusive MRP for billing.</span>
              </div>
              <div className="add-form-grid-3">
                <div className="add-form-field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div>
                      <label className="add-form-label">Base Price <span className="req">*</span></label>
                      <span className="add-form-card-subtitle" style={{ fontSize: 10, marginTop: -4, display: 'block' }}>Base price (excluding GST)</span>
                    </div>
                  </div>
                  <div className="input-prefix-wrap">
                    <span className="input-prefix">₹</span>
                    <input type="number" min="0" step="0.01"
                      className={`add-form-input with-prefix${errors.sellingPrice ? ' input-error' : ''}`}
                      placeholder="0.00" value={form.sellingPrice}
                      onChange={e => {
                        const val = e.target.value;
                        const num = parseFloat(val || '0');
                        const gst = parseInt(form.taxRate.match(/\d+/)?.[0] || '0');
                        // Calculate MRP from Excl. Selling Price
                        const inc = num * (1 + gst/100);
                        setForm(prev => ({ ...prev, sellingPrice: val, mrp: inc.toFixed(2) }));
                        if (errors.sellingPrice) setErrors(e => ({ ...e, sellingPrice: undefined }));
                      }} />
                  </div>
                  {errors.sellingPrice && <span className="field-error">{errors.sellingPrice}</span>}
                </div>
                <div className="add-form-field">
                  <label className="add-form-label">GST</label>
                  <span className="add-form-card-subtitle" style={{ fontSize: 10, marginTop: -4, display: 'block' }}>Government's tax</span>
                  <select className="add-form-input add-form-select" value={form.taxRate} onChange={e => {
                    const newTax = e.target.value;
                    const gst = parseInt(newTax.match(/\d+/)?.[0] || '0');
                    const price = parseFloat(form.sellingPrice || '0');
                    const inc = price * (1 + gst/100);
                    setForm(prev => ({ ...prev, taxRate: newTax, mrp: inc.toFixed(2) }));
                  }}>
                    {TAX_RATES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div className="add-form-field">
                  <label className="add-form-label">MRP</label>
                  <span className="add-form-card-subtitle" style={{ fontSize: 10, marginTop: -4, display: 'block' }}>Final price (including GST)</span>
                  <div className="input-prefix-wrap">
                    <span className="input-prefix">₹</span>
                    <input type="number" min="0" step="0.01"
                      className="add-form-input with-prefix"
                      placeholder="0.00" value={form.mrp}
                      onChange={e => {
                        const val = e.target.value;
                        const num = parseFloat(val || '0');
                        const gst = parseInt(form.taxRate.match(/\d+/)?.[0] || '0');
                        // Calculate Excl. Price from MRP
                        const excl = num / (1 + gst/100);
                        setForm(prev => ({ ...prev, mrp: val, sellingPrice: excl.toFixed(2) }));
                      }} />
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* Stock Management / Inventory Recipe */}
          {form.itemType === 'kitchen' ? (
            <div className="add-form-card">
              <div className="add-form-card-header-row">
                <div>
                  <span className="add-form-card-title">Stock Management</span>
                  <span className="add-form-card-subtitle">Set current levels and low stock warning triggers.</span>
                </div>
                <div className={`toggle-switch${form.autoDeduct ? ' on' : ''}`} onClick={() => setF('autoDeduct', !form.autoDeduct)} />
              </div>
              <div className="add-form-grid-2" style={{ marginTop: 20 }}>
                <div className="add-form-field">
                  <label className="add-form-label">Current Stock (Qty)</label>
                  <input type="number" min="0" step="any"
                    className={`add-form-input${errors.openingStock ? ' input-error' : ''}`}
                    placeholder="0.00" value={form.openingStock}
                    onChange={e => setF('openingStock', e.target.value)} />
                  {errors.openingStock && <span className="field-error">{errors.openingStock}</span>}
                </div>
                <div className="add-form-field">
                  <label className="add-form-label">Low Stock Alert Level</label>
                  <input type="number" min="0" step="any" className="add-form-input"
                    placeholder="e.g., 5.00" value={form.lowStockAlert}
                    onChange={e => setF('lowStockAlert', e.target.value)} />
                </div>
              </div>
            </div>
          ) : (
            <div className="add-form-card">
              <div className="add-form-card-header-row">
                <div>
                  <span className="add-form-card-title">Inventory Recipe (BOM)</span>
                  <span className="add-form-card-subtitle">Link raw materials to auto-deduct stock upon sale.</span>
                </div>
                <div className="toggle-switch on" />
              </div>
              <div style={{ marginTop: 20 }}>
                {form.ingredients.map((ing, idx) => (
                  <div key={idx} className="ingredient-row">
                    <GripVertical size={16} className="ingredient-drag" color="#94a3b8" />
                    <select
                      className="ing-input ing-name"
                      value={ing.name}
                      onChange={e => updateIngredient(idx, 'name', e.target.value)}
                    >
                      <option value="">Select Ingredient...</option>
                      {items.filter(i => i.type === 'kitchen').map(ki => (
                        <option key={ki.id} value={ki.name}>{ki.name} ({ki.unit})</option>
                      ))}
                      <option value="custom">+ Custom Ingredient</option>
                    </select>
                    {ing.name === 'custom' && (
                      <input 
                        type="text" 
                        className="ing-input" 
                        placeholder="Type name..." 
                        autoFocus
                        onChange={e => updateIngredient(idx, 'name', e.target.value)}
                      />
                    )}
                    <input
                      type="text"
                      className="ing-input ing-qty"
                      placeholder="Qty (e.g., 50g)"
                      value={ing.qty}
                      onChange={e => updateIngredient(idx, 'qty', e.target.value)}
                    />
                    <button className="ingredient-remove" onClick={() => removeIngredient(idx)} title="Remove">
                      <X size={16} />
                    </button>
                  </div>
                ))}
                <button className="add-ingredient-btn" onClick={addIngredient}>
                  <Plus size={15} /> Add Ingredient
                </button>
              </div>
            </div>
          )}
          {/* Stock Management for Food Items */}
          {form.itemType === 'food' && (
            <div className="add-form-card">
              <div className="add-form-card-header">
                <span className="add-form-card-title">Stock Management</span>
                <span className="add-form-card-subtitle">Set current stock levels and inventory alerts for this dish.</span>
              </div>
              <div className="add-form-grid-2">
                <div className="add-form-field">
                  <label className="add-form-label">Current Stock (Qty)</label>
                  <input type="number" min="0" step="any"
                    className={`add-form-input${errors.openingStock ? ' input-error' : ''}`}
                    placeholder="0.00" value={form.openingStock}
                    onChange={e => setF('openingStock', e.target.value)} />
                  {errors.openingStock && <span className="field-error">{errors.openingStock}</span>}
                </div>
                <div className="add-form-field">
                  <label className="add-form-label">Low Stock Alert Level</label>
                  <input type="number" min="0" step="any" className="add-form-input"
                    placeholder="e.g., 5.00" value={form.lowStockAlert}
                    onChange={e => setF('lowStockAlert', e.target.value)} />
                </div>
              </div>
            </div>
          )}
          {/* Variants Section - Conditionally Rendered */}
          {(form.itemType === 'food' && (form.availableTakeaway || form.availableDelivery)) && (
            <div className="add-form-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span className="add-form-card-title">Variants</span>
                <Minus size={16} color="#64748b" style={{ cursor: 'pointer' }} />
              </div>
              <span className="add-form-card-subtitle" style={{ display: 'block', marginBottom: 16 }}>
                You can offer variations of a item, such as size/base/crust, etc. When customers place an order, they must choose at least one from the defined variants.
              </span>
              
              {variantPricing.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {variantPricing.map((vp, idx) => (
                    <div key={idx} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      padding: '12px 16px', 
                      backgroundColor: '#f8fafc', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '8px' 
                    }}>
                      <span style={{ fontWeight: 500, color: '#1e293b' }}>
                        {vp.option || (variantProperties[0]?.name === 'Regular' ? 'Regular' : 'Default Variant')}
                      </span>
                      <span style={{ fontWeight: 600, color: '#059669' }}>
                        ₹{vp.price || '0'}
                      </span>
                    </div>
                  ))}
                  <button 
                    onClick={(e) => { 
                      e.preventDefault(); 
                      setVariantStep(2);
                      setIsVariantModalOpen(true);
                    }}
                    style={{
                      marginTop: '8px',
                      padding: '10px',
                      backgroundColor: '#eff6ff',
                      color: '#2563eb',
                      border: '1px dashed #bfdbfe',
                      borderRadius: '8px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#dbeafe'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#eff6ff'}
                  >
                    <Edit2 size={16} />
                    Edit Variants
                  </button>
                </div>
              ) : (
                <button 
                  className="create-variant-btn" 
                  onClick={(e) => { 
                    e.preventDefault(); 
                    setVariantStep(1);
                    setVariantProperties([{ name: 'Size', options: ['Small', 'Medium', 'Large'] }]);
                    setIsVariantModalOpen(true);
                  }}
                  style={{
                    width: '100%',
                    padding: '24px',
                    border: '1px solid #bfdbfe',
                    borderRadius: '12px',
                    backgroundColor: '#ffffff',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    color: '#2563eb',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                  }}
                >
                  <div style={{ 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    backgroundColor: '#3b82f6', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: 'white'
                  }}>
                    <Plus size={18} strokeWidth={3} />
                  </div>
                  Create a new variant
                </button>
              )}
            </div>
          )}
        </div>
        {/* ------------------------------------ Right sidebar ------------------------------------ */}
        <div className="add-item-sidebar">
          {/* Image upload */}
          <div className="add-form-card">
            <span className="add-form-card-title">Item Image</span>
            <span className="add-form-card-subtitle" style={{ display: 'block', marginBottom: 16 }}>
              {form.itemType === 'kitchen' ? 'Optional visual reference for staff.' : 'Shown on POS grid and digital menu.'}
            </span>
            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileInput} />
            {imagePreview ? (
              <div className="image-preview-container">
                <img src={imagePreview} alt="Item preview" className="image-preview-img" />
                <div className="image-preview-actions">
                  <button className="img-action-btn" onClick={() => fileInputRef.current?.click()}>Change</button>
                  <button className="img-action-btn danger" onClick={() => { 
                    setImagePreview(''); 
                    setForm(f => ({ ...f, imageUrl: '', imageFile: null, clearImage: true })); 
                  }}>Remove</button>
                </div>
              </div>
            ) : (
              <div
                className={`image-upload-area${isDragging ? ' dragging' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <div className="upload-icon-wrap">
                  <ImageIcon size={28} color="#94a3b8" />
                </div>
                <span className="upload-primary">Click to upload</span>
                <span className="upload-secondary">or drag and drop</span>
                <span className="upload-secondary">SVG, PNG, JPG (max. 5MB)</span>
              </div>
            )}
          </div>
          {/* Shelf Life */}
          <div className="add-form-card">
            <span className="add-form-card-title">Shelf Life</span>
            <span className="add-form-card-subtitle" style={{ display: 'block', marginBottom: 16 }}>Estimated longevity of the product.</span>
            <div className="add-form-grid-2" style={{ gridTemplateColumns: '85px 1fr', gap: '10px' }}>
              <input
                type="number"
                className="add-form-input"
                placeholder="0"
                value={form.shelfLifeValue}
                onChange={e => setF('shelfLifeValue', e.target.value)}
              />
              <select
                className="add-form-input add-form-select"
                style={{ paddingRight: '32px' }}
                value={form.shelfLifeUnit}
                onChange={e => setF('shelfLifeUnit', e.target.value)}
              >
                {['Days', 'Weeks', 'Months', 'Years'].map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>
          {/* Dietary Preference (Only for Food) - maps to backend 'type' enum */}
          {form.itemType === 'food' && (
            <div className="add-form-card">
              <span className="add-form-card-title">Dietary Preference</span>
              <span className="add-form-card-subtitle" style={{ display: 'block', marginBottom: 16 }}>Specify food classification.</span>
              <div className="dietary-selector">
                {[
                  { id: 'VEG', label: 'Veg', color: '#10b981' },
                  { id: 'EGG', label: 'Egg', color: '#f59e0b' },
                  { id: 'NON_VEG', label: 'Non-Veg', color: '#ef4444' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    className={`dietary-btn ${form.type === opt.id ? 'active' : ''}`}
                    onClick={() => setF('type', opt.id as 'VEG' | 'EGG' | 'NON_VEG')}
                  >
                    <div className="dietary-box" style={{ borderColor: opt.color }}>
                      <div className="dietary-dot" style={{ backgroundColor: opt.color }} />
                    </div>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* Storage / Dietary */}
          {form.itemType === 'kitchen' && (
            <div className="add-form-card">
              <span className="add-form-card-title">Storage Requirements</span>
              <span className="add-form-card-subtitle" style={{ display: 'block', marginBottom: 16 }}>Helps organize inventory sections.</span>
              <div className="storage-btn-group">
                {(['Dry', 'Fridge', 'Frozen'] as const).map(s => (
                  <button key={s} className={`storage-btn${form.storageType === s ? ' active' : ''}`} onClick={() => setF('storageType', s)}>{s}</button>
                ))}
              </div>
            </div>
          )}
          {/* Settings / Availability */}
          {form.itemType === 'kitchen' ? (
            <div className="add-form-card">
              <span className="add-form-card-title">Settings</span>
              <span className="add-form-card-subtitle" style={{ display: 'block', marginBottom: 16 }}>Tracking and automation rules.</span>
              <div className="settings-toggle-list">
                {[
                  { key: 'autoDeduct' as const, label: 'Auto-Deduct Stock', desc: 'Deplete inventory based on BOM' },
                  { key: 'trackWastage' as const, label: 'Track Wastage', desc: 'Allow logging spoilage/waste' },
                  { key: 'autoReorder' as const, label: 'Auto-Reorder', desc: 'Include in automatic vendor POs' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className={`settings-toggle-item${form[key] ? ' active' : ''}`} onClick={() => setF(key, !form[key])}>
                    <div className="settings-toggle-info">
                      <span className="settings-toggle-name">{label}</span>
                      <span className="settings-toggle-desc">{desc}</span>
                    </div>
                    <div className={`mini-toggle${form[key] ? ' on' : ''}`}><div className="mini-toggle-thumb" /></div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="add-form-card">
                <span className="add-form-card-title">Availability</span>
                <span className="add-form-card-subtitle" style={{ display: 'block', marginBottom: 16 }}>Where can customers order this?</span>
                <div className="settings-toggle-list">
                  {[
                    { key: 'availableDineIn' as const, label: 'Dine-in', desc: 'Available for table orders' },
                    { key: 'availableTakeaway' as const, label: 'Takeaway', desc: 'Available for pickup' },
                    { key: 'availableDelivery' as const, label: 'Delivery', desc: 'Available on delivery apps' },
                  ].map(({ key, label, desc }) => (
                    <div key={key} className={`settings-toggle-item${form[key] ? ' active' : ''}`} onClick={() => setF(key, !form[key])}>
                      <div className="settings-toggle-info">
                        <span className="settings-toggle-name">{label}</span>
                        <span className="settings-toggle-desc">{desc}</span>
                      </div>
                      <div className={`mini-toggle${form[key] ? ' on' : ''}`}><div className="mini-toggle-thumb" /></div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
  const renderMenuEditor = () => (
    <div className="menu-editor-container">
      <div className="me-main-content">
        <div className="me-left-panel">
          <div className="me-panel-header">
            <span className="me-panel-title">Categories ({foodCats.length})</span>
          </div>
          <div className="me-categories-list">
            {foodCats.map((cat, idx) => (
              <div key={cat.id || cat.categoryId || cat.name} className="me-category-item">
                {editingCat && (editingCat.id === cat.categoryId || (editingCat.idx === idx && activeTab === "Menu editor")) ? (
                  <div className="me-add-cat-input-wrap" onClick={e => e.stopPropagation()}>
                    <input 
                      value={editingCat.name} 
                      onChange={e => setEditingCat({...editingCat, name: e.target.value})}
                      onKeyDown={e => e.key === "Enter" && handleUpdateCategory()}
                      autoFocus
                    />
                    <div className="me-add-cat-actions">
                      <button onClick={handleUpdateCategory}><Check size={14} /></button>
                      <button onClick={() => setEditingCat(null)}><X size={14} /></button>
                    </div>
                  </div>
                ) : (
                  <div 
                    className={`me-category-header${selectedCategory.trim().toLowerCase() === cat.name.trim().toLowerCase() ? " active" : ""}`}
                    onClick={() => setSelectedCategory(cat.name)}
                  >
                    <div className="me-cat-info">
                      <span className="me-cat-name">{cat.name} ({items.filter(i => i.type === "food" && i.category.trim().toLowerCase() === cat.name.trim().toLowerCase()).length})</span>
                    </div>
                    <div className="me-cat-right">
                      <button 
                        className="me-cat-menu-btn" 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          setCatActionId(catActionId === cat.categoryId ? null : cat.categoryId); 
                        }}
                      >
                        <MoreHorizontal size={14} />
                      </button>
                      {catActionId === cat.categoryId && (
                        <div className="me-cat-dropdown">
                          <div className="me-cat-opt" onClick={(e) => { e.stopPropagation(); setEditingCat({id: cat.categoryId, idx: idx, name: cat.name}); setCatActionId(null); }}>Edit</div>
                          <div className="me-cat-opt danger" onClick={(e) => { e.stopPropagation(); setCatToDelete({id: cat.categoryId, idx: idx, name: cat.name}); setCatActionId(null); }}>Delete</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
            {isAddingCat ? (
              <div className="me-add-cat-input-wrap" onClick={e => e.stopPropagation()}>
                <input 
                  placeholder="Category Name" 
                  value={newCatName} 
                  onChange={e => setNewCatName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                  autoFocus
                />
                <div className="me-add-cat-actions">
                  <button onClick={handleAddCategory}><Check size={14} /></button>
                  <button onClick={() => setIsAddingCat(false)}><X size={14} /></button>
                </div>
              </div>
            ) : (
              <div className="me-add-cat-link" onClick={() => { setIsAddingCat(true); setNewCatName(''); }}>
                <span>Add Category</span>
                <Plus size={18} /> 
              </div>
            )}
          </div>
        </div>
        <div className="me-right-panel">
          {/* Breadcrumb removed per user request */}
          <div className="me-right-header">
            <div className="me-header-main-tools">
              <div className="me-search-box">
                <Search size={16} />
                <input 
                  type="text" 
                  placeholder="Search" 
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <button className="me-add-inline-btn" onClick={() => setView('add')}>
                <Plus size={16} /> Add New Item
              </button>
            </div>
            <div className="me-header-right-tools">
              <div className="me-filter-wrap" ref={meFilterRef}>
                <button 
                  className={`me-filter-btn${isMeFilterOpen ? ' active' : ''}`}
                  onClick={() => setIsMeFilterOpen(!isMeFilterOpen)}
                >
                  <Filter size={16} /> Filters
                  {(selectedDietary !== 'All' || selectedStatus !== 'All') && <span className="filter-dot" />}
                </button>
                {isMeFilterOpen && (
                  <div className="me-filter-popover">
                    <div className="filter-section">
                      <span className="filter-section-title">Dietary Preference</span>
                      <div className="filter-options-grid">
                        {['All', 'Veg', 'Non-Veg', 'Egg'].map(opt => (
                          <button 
                            key={opt} 
                            className={`filter-opt-btn${selectedDietary === opt ? ' selected' : ''}`}
                            onClick={() => setSelectedDietary(opt)}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="filter-section">
                      <span className="filter-section-title">Stock Status</span>
                      <div className="filter-options-grid">
                        {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map(opt => (
                          <button 
                            key={opt} 
                            className={`filter-opt-btn${selectedStatus === opt ? ' selected' : ''}`}
                            onClick={() => setSelectedStatus(opt)}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="filter-popover-footer">
                      <button className="filter-reset-btn" onClick={() => { setSelectedDietary('All'); setSelectedStatus('All'); }}>Reset All</button>
                      <button className="filter-apply-btn" onClick={() => setIsMeFilterOpen(false)}>Done</button>
                    </div>
                  </div>
                )}
              </div>
              <div className="me-touch-filters">
                {['All', 'Dine-in', 'Takeaway', 'Delivery'].map(type => (
                  <button 
                    key={type}
                    className={`me-touch-btn${selectedMenuType === type ? ' active' : ''}`}
                    onClick={() => setSelectedMenuType(type as any)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {/* Removed per user request */}
          <div className="me-items-grid">
            {isLoading ? (
              // Loading Skeleton
              [1, 2, 3, 4].map(i => (
                <div key={i} className="me-item-card skeleton">
                  <div className="skeleton-img" />
                  <div className="me-item-details">
                    <div className="skeleton-line title" />
                    <div className="skeleton-line subtitle" />
                  </div>
                </div>
              ))
            ) : menuEditorItems.length === 0 ? (
              <div className="me-empty-state">
                <ChefHat size={48} />
                <h3>No items found</h3>
                <p>Try adjusting your filters or category</p>
              </div>
            ) : menuEditorItems.map(item => (
              <div key={item.id} className="me-item-card list-view">
                <img src={item.imageUrl || 'https://via.placeholder.com/60'} alt={item.name} className="me-item-img-small" />
                <div className="me-item-details">
                  <div className="me-item-header">
                    <div className={`diet-icon ${item.dietary?.toLowerCase() || 'veg'}`}><div className="diet-dot" /></div>
                    <span className="me-item-name">{item.name}</span>
                  </div>
                  <div className="me-item-price-row">
                    {item.variants && item.variants.length > 0 ? (
                      <div className="me-item-variants-tags">
                        <span className="me-item-price" style={{ fontSize: '13px' }}>
                          From ₹{Math.min(...item.variants.map((v: any) => v.price || v.mrp || 0))}
                        </span>
                      </div>
                    ) : (
                      <span className="me-item-price">₹{item.price || item.mrp || 0}</span>
                    )}
                  </div>
                  <div className="me-item-stats">
                    {item.variants && item.variants.length > 0 && (
                      <span className="me-stat-tag variants">
                        {item.variants.length} Variants: {item.variants.map((v: any) => v.variantValue || v.name).filter(Boolean).join(', ')}
                      </span>
                    )}
                    <span className="me-stat-tag channels">
                      {[
                        item.availableDineIn ? 'Dine-In' : null,
                        item.availableTakeaway ? 'Takeaway' : null,
                        item.availableDelivery ? 'Delivery' : null
                      ].filter(Boolean).join(' | ') || 'No Channels'}
                    </span>
                    <span className={`me-stat-tag stock ${item.stock <= item.minStock ? 'low' : ''}`}>
                      Stock: {item.stock} {item.unit}
                    </span>
                  </div>
                </div>
                <div className="me-action-group">
                  <button className="me-action-btn edit" title="Edit Item" onClick={(e) => { e.stopPropagation(); handleEdit(item); }}>
                    <Edit2 size={16} />
                  </button>
                  <button className="me-action-btn stock" title="Update Stock" onClick={(e) => { e.stopPropagation(); setStockUpdateItem(item); }}>
                    <PackagePlus size={16} />
                  </button>
                  <button className="me-action-btn delete" title="Delete Item" onClick={(e) => { e.stopPropagation(); setItemToDelete(item); }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
  const renderManageInventory = () => {
    const filteredCats = foodCats.filter(cat => 
      cat.name.toLowerCase().includes(search.toLowerCase()) || 
      items.some(i => i.categoryId === cat.categoryId && i.name.toLowerCase().includes(search.toLowerCase()))
    );
    return (
      <div className="mi-redesign-container">
        {/* Header with Search & Filter */}
        <div className="mi-redesign-header">
          <div className="mi-search-wrapper">
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Search dishes or categories..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="mi-filter-wrapper" ref={miFilterRef}>
            <button 
              className={`mi-filter-trigger ${isMiFilterOpen ? 'active' : ''}`} 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsMiFilterOpen(prev => !prev);
              }}
            >
              <SlidersHorizontal size={18} />
              Filters
              {(selectedStatus !== 'All' || selectedDietary !== 'All') && <span className="filter-dot" />}
            </button>
            {isMiFilterOpen && (
              <div className="mi-filter-popover right-aligned">
                <div className="filter-section">
                  <span className="filter-section-title">Stock Status</span>
                  <div className="filter-options-grid">
                    {['All', 'In Stock', 'Out of Stock'].map(st => (
                      <button key={st} 
                        className={`filter-opt-btn ${selectedStatus === st ? 'selected' : ''}`}
                        onClick={() => setSelectedStatus(st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="filter-section">
                  <span className="filter-section-title">Dietary Preference</span>
                  <div className="filter-options-grid">
                    {['All', 'Veg', 'Non-Veg'].map(diet => (
                      <button key={diet} 
                        className={`filter-opt-btn ${selectedDietary === diet ? 'selected' : ''}`}
                        onClick={() => setSelectedDietary(diet)}
                      >
                        {diet}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="filter-popover-footer">
                  <button className="filter-reset-btn" onClick={() => { setSelectedStatus('All'); setSelectedDietary('All'); }}>Reset All</button>
                  <button className="filter-apply-btn" onClick={() => setIsMiFilterOpen(false)}>Done</button>
                </div>
              </div>
            )}
          </div>
        </div>
        {/* Sub-tabs: Dishes / Add Ons */}
        <div className="mi-tab-selector">
          <button 
            className={`mi-tab-btn ${activeManageSubtab === 'Dishes' ? 'active' : ''}`}
            onClick={() => setActiveManageSubtab('Dishes')}
          >
            Dishes
          </button>
          <button 
            className={`mi-tab-btn ${activeManageSubtab === 'Add Ons' ? 'active' : ''}`}
            onClick={() => setActiveManageSubtab('Add Ons')}
          >
            Add Ons
          </button>
        </div>
        {/* Category-based Hierarchy */}
        <div className="mi-categories-stack">
          {filteredCats.map(cat => {
            const catItems = items.filter(i => {
              const matchesCat = i.categoryId === cat.categoryId && i.type === 'food';
              if (!matchesCat) return false;
              // Active Subtab filter
              if (activeManageSubtab === 'Add Ons') return false; 
              // Search filter
              const matchesSearch = i.name.toLowerCase().includes(search.toLowerCase()) || cat.name.toLowerCase().includes(search.toLowerCase());
              if (!matchesSearch) return false;
              // Dietary filter
              if (selectedDietary !== 'All') {
                if (selectedDietary === 'Veg' && i.dietary !== 'Veg') return false;
                if (selectedDietary === 'Non-Veg' && i.dietary !== 'Non-Veg') return false;
              }
              // Status filter
              if (selectedStatus !== 'All') {
                if (selectedStatus === 'In Stock' && i.stock <= 0) return false;
                if (selectedStatus === 'Out of Stock' && i.stock > 0) return false;
              }
              return true;
            });
            // Don't show category if it has no items matching the filters (unless search is empty and we want to show empty cats)
            if (search !== '' && catItems.length === 0 && !cat.name.toLowerCase().includes(search.toLowerCase())) return null;
            if (selectedStatus !== 'All' && catItems.length === 0) return null;
            if (selectedDietary !== 'All' && catItems.length === 0) return null;
            const isExpanded = expandedCats.includes(cat.categoryId);
            // If we are in Add Ons tab, we don't want to list categories at all (keep it empty)
            if (activeManageSubtab === 'Add Ons') return null;
            return (
              <div key={cat.categoryId} className={`mi-category-block ${isExpanded ? 'is-expanded' : ''}`}>
                <div className="mi-category-row">
                  <div className="mi-cat-lead" onClick={() => toggleCategoryExpand(cat.categoryId)}>
                    <div className={`mi-expand-chevron ${isExpanded ? 'rotated' : ''}`}>
                      <ChevronRight size={20} />
                    </div>
                    <span className="mi-cat-label">{cat.name}</span>
                    <span className="mi-cat-qty">({catItems.length})</span>
                  </div>
                  <div className="mi-cat-trail">
                    <div className={`mi-status-indicator ${cat.isActive ? 'in-stock' : 'out-of-stock'}`}>
                      {cat.isActive ? 'In Stock' : 'Out of Stock'}
                    </div>
                    <button 
                      className={`mi-master-switch ${cat.isActive ? 'active' : ''}`}
                      onClick={() => handleCategoryToggle(cat)}
                    >
                      <div className="mi-switch-knob" />
                    </button>
                  </div>
                </div>
                {isExpanded && (
                  <div className="mi-items-expansion">
                    {catItems.length === 0 ? (
                      <div className="mi-empty-category">No items in this category</div>
                    ) : (
                      catItems.map(item => (
                        <div key={item.id} className="mi-food-row">
                          <div className="mi-item-main">
                            <div className={`mi-diet-dot ${item.dietary?.toLowerCase()}`} />
                            <span className="mi-item-name">{item.name}</span>
                          </div>
                          <div className="mi-item-stock-control">
                            <span className={`mi-stock-label ${item.stock > 0 ? 'available' : 'unavailable'}`}>
                              {item.stock > 0 ? 'In Stock' : 'Out of Stock'}
                            </span>
                            <button 
                              className={`mi-item-switch ${item.stock > 0 ? 'active' : ''}`}
                              onClick={() => toggleOutOfStock(item)}
                            >
                              <div className="mi-switch-knob" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderVariantModal = () => {
    if (!isVariantModalOpen) return null;

    const getDefaultOptions = (name: string) => {
      switch(name) {
        case 'Regular': return ['Regular'];
        case 'Size': return ['Small', 'Medium', 'Large'];
        case 'Quantity': return ['Half', 'Full'];
        case 'Spice Level': return ['Mild', 'Medium', 'Spicy'];
        case 'Add-ons': return ['Extra Cheese', 'Extra Mayo'];
        case 'Flavor': return ['Vanilla', 'Chocolate', 'Strawberry'];
        default: return [''];
      }
    };

    const handleNext = () => {
      const opts = variantProperties.flatMap(p => p.options.filter(o => o.trim()));
      
      // Preserve existing variant IDs and prices when navigating to Step 2
      const newPricing = opts.map(o => {
        const existing = variantPricing.find(vp => vp.option === o);
        if (existing) {
          return existing;
        }
        return { option: o, price: '', stock: '' };
      });
      
      setVariantPricing(newPricing);
      setVariantStep(2);
    };

    return (
      <div className="oos-modal-overlay" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="oos-modal-content" style={{ backgroundColor: 'white', borderRadius: '12px', width: '600px', maxWidth: '90%', display: 'flex', flexDirection: 'column', maxHeight: '90vh', overflow: 'hidden' }}>
          
          {/* Header */}
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <ArrowLeft size={20} style={{ cursor: 'pointer', color: '#1e293b' }} onClick={() => setIsVariantModalOpen(false)} />
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 600, color: '#1e293b' }}>Create Variants</h2>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '14px', fontWeight: 500 }}>
              <div 
                style={{ 
                  color: variantStep === 1 ? '#3b82f6' : '#64748b', 
                  borderBottom: variantStep === 1 ? '2px solid #3b82f6' : '2px solid transparent',
                  paddingBottom: '8px',
                  cursor: 'pointer'
                }}
                onClick={() => setVariantStep(1)}
              >
                Define Properties
              </div>
              <ChevronRight size={16} color="#94a3b8" style={{ marginBottom: '8px' }} />
              <div 
                style={{ 
                  color: variantStep === 2 ? '#3b82f6' : '#64748b', 
                  borderBottom: variantStep === 2 ? '2px solid #3b82f6' : '2px solid transparent',
                  paddingBottom: '8px',
                  cursor: variantStep === 2 ? 'pointer' : 'default'
                }}
                onClick={() => { if (variantStep === 2) setVariantStep(2); }}
              >
                Enter Pricing
              </div>
            </div>
          </div>
          
          {/* Body */}
          <div style={{ padding: '24px', overflowY: 'auto', flex: 1, backgroundColor: '#f8fafc' }}>
            {variantStep === 1 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {variantProperties.map((prop, pIdx) => (
                  <div key={pIdx} style={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, color: '#1e293b' }}>
                        <Edit2 size={16} color="#3b82f6" />
                        <select 
                          value={prop.name || 'Quantity'}
                          onChange={(e) => {
                            const newProps = [...variantProperties];
                            newProps[pIdx].name = e.target.value;
                            newProps[pIdx].options = getDefaultOptions(e.target.value);
                            setVariantProperties(newProps);
                          }}
                          style={{ 
                            border: 'none', 
                            fontWeight: 600, 
                            color: '#1e293b', 
                            fontSize: '16px', 
                            outline: 'none', 
                            cursor: 'pointer',
                            backgroundColor: 'transparent',
                            padding: 0
                          }}
                        >
                          <option value="Regular">Regular</option>
                          <option value="Size">Size</option>
                          <option value="Quantity">Quantity</option>
                          <option value="Spice Level">Spice Level</option>
                          <option value="Add-ons">Add-ons</option>
                          <option value="Flavor">Flavor</option>
                        </select>
                      </div>
                      <Trash2 size={16} color="#ef4444" style={{ cursor: 'pointer' }} onClick={() => {
                        const newProps = variantProperties.filter((_, i) => i !== pIdx);
                        setVariantProperties(newProps.length ? newProps : [{ name: 'Quantity', options: [''] }]);
                      }} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {prop.options.map((opt, oIdx) => (
                        <div key={oIdx}>
                          <label style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px', display: 'block', fontWeight: 500 }}>
                            {prop.name || 'Quantity'} {oIdx + 1}
                          </label>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <input 
                              type="text" 
                              value={opt}
                              onChange={(e) => {
                                const newProps = [...variantProperties];
                                newProps[pIdx].options[oIdx] = e.target.value;
                                setVariantProperties(newProps);
                              }}
                              style={{ 
                                flex: 1, 
                                padding: '10px 12px', 
                                border: '1px solid #cbd5e1', 
                                borderRadius: '6px', 
                                outline: 'none',
                                fontSize: '14px'
                              }}
                              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                              onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
                            />
                            <Trash2 size={16} color="#ef4444" style={{ cursor: 'pointer', opacity: 0.7 }} onClick={() => {
                              const newProps = [...variantProperties];
                              newProps[pIdx].options = newProps[pIdx].options.filter((_, i) => i !== oIdx);
                              if (newProps[pIdx].options.length === 0) newProps[pIdx].options = [''];
                              setVariantProperties(newProps);
                            }} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <button 
                      onClick={() => {
                        const newProps = [...variantProperties];
                        newProps[pIdx].options.push('');
                        setVariantProperties(newProps);
                      }}
                      style={{ 
                        marginTop: '16px', 
                        background: 'none', 
                        border: 'none', 
                        color: '#3b82f6', 
                        fontWeight: 600, 
                        fontSize: '13px',
                        cursor: 'pointer',
                        padding: 0
                      }}
                    >
                      + Add new {prop.name || 'Quantity'}
                    </button>
                  </div>
                ))}

                <button 
                  onClick={() => {
                    setVariantProperties([...variantProperties, { name: 'Size', options: getDefaultOptions('Size') }]);
                  }}
                  style={{
                    width: '100%',
                    padding: '24px',
                    border: '1px dashed #cbd5e1',
                    borderRadius: '8px',
                    backgroundColor: 'white',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    color: '#3b82f6',
                    fontWeight: 500,
                    cursor: 'pointer'
                  }}
                >
                  <Plus size={20} />
                  Add new property
                </button>
              </div>
            ) : (
              <div style={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                {variantPricing.map((vp, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: idx !== variantPricing.length - 1 ? '16px' : '0' }}>
                    <div style={{ flex: 1, fontWeight: 500, color: '#1e293b', fontSize: '14px', display: 'flex', alignItems: 'center' }}>
                      {vp.option || (variantProperties[0]?.name === 'Regular' ? 'Regular' : 'Default Variant')}
                      <span style={{ color: '#ef4444', marginLeft: '2px' }}>*</span>
                    </div>
                    <div style={{ flex: 2, display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input 
                        type="number" 
                        value={vp.price}
                        placeholder="Enter price"
                        onChange={e => {
                          const newPricing = [...variantPricing];
                          newPricing[idx].price = e.target.value;
                          setVariantPricing(newPricing);
                        }}
                        style={{ 
                          width: '100%',
                          padding: '10px 12px', 
                          border: '1px solid #cbd5e1', 
                          borderRadius: '6px', 
                          outline: 'none',
                          fontSize: '14px'
                        }}
                        onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                        onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
                      />
                      <button
                        title="Delete Variant"
                        onClick={(e) => {
                          e.preventDefault();
                          const newPricing = variantPricing.filter((_, i) => i !== idx);
                          setVariantPricing(newPricing);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          padding: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: '6px',
                          transition: 'background 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: 'white' }}>
            <button 
              onClick={() => {
                if (variantStep === 2) setVariantStep(1);
                else setIsVariantModalOpen(false);
              }}
              style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: 'white', color: '#475569', fontWeight: 500, cursor: 'pointer' }}
            >
              {variantStep === 2 ? 'Back' : 'Cancel'}
            </button>
            <button 
              onClick={() => {
                if (variantStep === 1) handleNext();
                else {
                  setIsVariantModalOpen(false);
                  addToast('success', 'Variants saved locally. Click Save Changes to update database.');
                }
              }}
              style={{ padding: '8px 24px', borderRadius: '6px', border: 'none', backgroundColor: '#3b82f6', color: 'white', fontWeight: 500, cursor: 'pointer' }}
            >
              {variantStep === 1 ? 'Next' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderOOSModal = () => {
    if (!showOOSModal) return null;
    const options = [
      '2 Hours',
      '4 Hours',
      'Next business day',
      'Custom date & time (upto 7 days)'
    ];
    return (
      <div className="oos-modal-overlay">
        <div className="oos-modal-content">
          <div className="oos-modal-header">
            <h3>When will this be back in stock?</h3>
            <button className="oos-modal-close" onClick={() => setShowOOSModal(false)}>
              <X size={20} />
            </button>
          </div>
          <div className="oos-modal-body">
            <p className="oos-modal-subtitle">Auto turn on item after</p>
            <div className="oos-options-list">
              {options.map(opt => (
                <label key={opt} className="oos-option-item">
                  <input 
                    type="radio" 
                    name="oos-time" 
                    checked={selectedOosOption === opt}
                    onChange={() => setSelectedOosOption(opt)}
                  />
                  <div className="oos-radio-custom" />
                  <span className="oos-option-label">{opt}</span>
                </label>
              ))}
              <div className="oos-divider" />
              <div className="oos-manual-section">
                <p className="oos-modal-subtitle">Manually turn on</p>
                <label className="oos-option-item">
                  <input 
                    type="radio" 
                    name="oos-time" 
                    checked={selectedOosOption === 'Manual'}
                    onChange={() => setSelectedOosOption('Manual')}
                  />
                  <div className="oos-radio-custom" />
                  <div className="oos-option-content">
                    <span className="oos-option-label">I will turn it on myself</span>
                    <p className="oos-option-subtext">
                      This item will not be visible to customers on the Menu till you switch it on.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>
          <div className="oos-modal-footer">
            <button className="oos-confirm-btn" onClick={confirmOOSStatus}>
              confirm
            </button>
          </div>
        </div>
      </div>
    );
  };
  /* ======= MAIN RENDER ======= */
  return (
    <div className="db-page">
      {/* Toast notifications */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            <span>{t.message}</span>
            <button className="toast-close" onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}><X size={14} /></button>
          </div>
        ))}
      </div>
      {/* -- Header ---------------------- */}
      <div className="db-header">
        <div className="db-header-left">
          <h1 className="db-title">Inventory Management</h1>
        </div>
        <div className="db-header-right" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div 
            className={`db-status-pill ${isOnline ? 'online' : 'offline'}`}
            onClick={openStatusSidebar}
            style={{ cursor: 'pointer' }}
          >
            <span className="status-dot" />
            <span className="status-text">{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
            <ChevronDown size={14} className="status-chevron" />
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
      {/* -- Body ------------------------ */}
      <div className="inv-content-scroll">
        {view === 'add' ? renderAddForm() : (
          <>
            {/* Top Level Module Tabs */}
            <div className="inv-module-tabs">
              {['Menu editor', 'Manage inventory'].map(tab => (
                <div 
                  key={tab} 
                  className={`inv-module-tab${activeTab === tab || (tab === 'Manage inventory' && ['Stock Overview', 'Purchase Entry', 'Vendors', 'Wastage Tracker', 'Consumption Reports'].includes(activeTab)) ? ' active' : ''}`} 
                  onClick={() => {
                    setActiveTab(tab);
                  }}
                >
                  {tab}
                </div>
              ))}
            </div>
            {activeTab === 'Menu editor' ? renderMenuEditor() : activeTab === 'Manage inventory' ? renderManageInventory() : (
              <div className="manage-inventory-content">
                {/* Secondary Tab bar removed */}
                {activeTab === 'Stock Overview' ? (
                  <div className="inv-dashboard-content">
                    {/* Top Row: Metrics & Actions */}
                    <div className="inv-top-row">
                      <div className="inv-metrics">
                        <div className="inv-metric-card">
                          <div className="inv-metric-icon blue"><Package size={22} /></div>
                          <div className="inv-metric-body">
                            <span className="inv-metric-label">Total Items</span>
                            <span className="inv-metric-value">{subtabItems.length}</span>
                            <span className="inv-metric-trend gray"><ArrowUpRight size={13} /> {subtabItems.filter(i => i.stock > 0).length} in stock</span>
                          </div>
                        </div>
                        <div className="inv-metric-card">
                          <div className="inv-metric-icon green"><Wallet size={22} /></div>
                          <div className="inv-metric-body">
                            <span className="inv-metric-label">Valuation (INR)</span>
                            <span className="inv-metric-value">₹{(subtabItems.reduce((acc, i) => acc + (i.stock * (i.price || 0)), 0) / 1000).toFixed(1)}k</span>
                            <span className="inv-metric-trend green"><ArrowUpRight size={13} /> Current Value</span>
                          </div>
                        </div>
                        <div className="inv-metric-card">
                          <div className="inv-metric-icon red"><AlertTriangle size={22} /></div>
                          <div className="inv-metric-body">
                            <span className="inv-metric-label">Low Stock</span>
                            <span className="inv-metric-value">{subtabItems.filter(i => ['Low Stock', 'Critical'].includes(i.status)).length}</span>
                            <span className="inv-metric-trend red"><ArrowUpRight size={13} /> {subtabItems.filter(i => i.status === 'Critical').length} critical</span>
                          </div>
                        </div>
                        <div className="inv-metric-card highlighting-red">
                          <div className="inv-metric-icon purple"><AlertCircle size={22} /></div>
                          <div className="inv-metric-body">
                            <span className="inv-metric-label">Expiring Soon</span>
                            <span className="inv-metric-value">{expiringItems.length}</span>
                            <span className="inv-metric-trend red"><ArrowDownRight size={13} /> Immediate action</span>
                          </div>
                        </div>
                      </div>
                      {/* Requires Action Module â€” Integrated at the top */}
                      <div className="inv-top-actions">
                        {(() => {
                          const alertItems = subtabItems.filter(i =>
                            ['Low Stock', 'Critical', 'Out of Stock'].includes(i.status)
                          );
                          if (alertItems.length === 0) {
                            return (
                              <div className="requires-action-panel ra-all-good top-compact">
                                <div className="ra-panel-header">
                                  <div className="ra-header-left">
                                    <div className="ra-pulse-ring"><Check size={18} /></div>
                                    <div>
                                      <span className="ra-panel-title">System Status</span>
                                      <span className="ra-panel-subtitle">All systems operational</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          const criticalItems = alertItems.filter(i => i.status === 'Out of Stock' || i.status === 'Critical');
                          const lowItems = alertItems.filter(i => i.status === 'Low Stock');
                          return (
                            <div className="requires-action-panel top-compact">
                              <div className="ra-panel-header">
                                <div className="ra-header-left">
                                  <div className="ra-pulse-ring"><AlertTriangle size={18} /></div>
                                  <div>
                                    <span className="ra-panel-title">Requires Action</span>
                                    <span className="ra-panel-subtitle">{alertItems.length} items need attention</span>
                                  </div>
                                </div>
                              </div>
                              <div className="ra-sections-vertical">
                                {criticalItems.length > 0 && (
                                  <div className="ra-mini-section ra-section-critical">
                                    <div className="ra-mini-label">CRITICAL ({criticalItems.length})</div>
                                    <div className="ra-mini-items">
                                      {criticalItems.slice(0, 4).map(i => (
                                        <div key={i.id} className="ra-mini-item">
                                          <div className="ra-mini-item-info">
                                            <span>{i.name}</span>
                                            <b>{i.stock} {i.unit}</b>
                                          </div>
                                          <button className="ra-mini-action-btn" onClick={() => setStockUpdateItem(i)}>
                                            <Plus size={12} />
                                            Restock
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {lowItems.length > 0 && (
                                  <div className="ra-mini-section">
                                    <div className="ra-mini-label">LOW STOCK ({lowItems.length})</div>
                                    <div className="ra-mini-items">
                                      {lowItems.slice(0, 4).map(i => (
                                        <div key={i.id} className="ra-mini-item">
                                          <div className="ra-mini-item-info">
                                            <span>{i.name}</span>
                                            <b>{i.stock} {i.unit}</b>
                                          </div>
                                          <button className="ra-mini-action-btn" onClick={() => setStockUpdateItem(i)}>Restock</button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="inv-main-grid">
                      {/* Table Section */}
                      <div className="inv-list-section">
                        <div className="inv-table-tools">
                          <div /> {/* Spacer for flex layout */}
                          <div className="inv-filter-bar">
                            <div className="inv-filter-group">
                              <div className="inv-search-mini">
                                <Search size={15} />
                                <input type="text" placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} />
                                {search && <button className="clear-search" onClick={() => setSearch('')}><X size={14} /></button>}
                                          </div>
                              <div style={{ position: 'relative' }} ref={catRef}>
                                <button className="inv-tool-btn" onClick={() => setIsCatOpen(p => !p)}>
                                  <Filter size={15} /><span>Category: {selectedCategory}</span><ChevronDown size={13} />
                                </button>
                                {isCatOpen && (
                                  <div className="inv-dropdown-menu">
                                    {ALL_CATEGORIES.map(c => (
                                      <div key={c} className={`inv-dropdown-item${selectedCategory === c ? ' active' : ''}`}
                                        onClick={() => { setSelectedCategory(c); setIsCatOpen(false); }}>
                                        {c} {selectedCategory === c && <Check size={13} />}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div style={{ position: 'relative' }} ref={statRef}>
                                <button className="inv-tool-btn" onClick={() => setIsStatOpen(p => !p)}>
                                  <SlidersHorizontal size={15} /><span>{selectedStatus === 'All' ? 'All Status' : selectedStatus}</span><ChevronDown size={13} />
                                </button>
                                {isStatOpen && (
                                  <div className="inv-dropdown-menu">
                                    {['All', 'In Stock', 'Adequate', 'Low Stock', 'Critical', 'Out of Stock'].map(s => (
                                      <div key={s} className={`inv-dropdown-item${selectedStatus === s ? ' active' : ''}`}
                                        onClick={() => { setSelectedStatus(s); setIsStatOpen(false); }}>{s}</div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="inv-filter-group">
                              <button className="inv-tool-btn" onClick={handleExport}><Download size={15} /><span>Export CSV</span></button>
                              <button className="inv-add-btn" onClick={() => { 
                                const type = activeSubtab === 'Kitchen Items' ? 'kitchen' : 'food';
                                setForm({ ...defaultForm, itemType: type }); 
                                setEditingId(null); 
                                setView('add'); 
                              }}>
                                <Plus size={16} /><span>Add Item</span>
                              </button>
                            </div>
                          </div>
                        </div>
                        {isLoading ? (
                          <div className="table-empty-state"><RefreshCw size={40} className="spin-icon" /><p>Loading...</p></div>
                        ) : filteredItems.length === 0 ? (
                          <div className="table-empty-state"><Package size={40} /><p>No items found.</p></div>
                        ) : (
                          <div className="inv-table-container">
                            <table className="inv-table">
                              <thead>
                                <tr>
                                  <th>ITEM DETAILS</th>
                                  <th>CURRENT STOCK</th>
                                  <th>STATUS</th>
                                  {activeSubtab === 'Kitchen Items' && <th>COST</th>}
                                  <th>OUT OF STOCK</th>
                                  <th></th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredItems.map(item => (
                                  <tr key={item.id}>
                                    <td>
                                      <div className="inv-item-info-row">
                                        <div className="inv-item-image">
                                          {item.imageUrl ? <img src={item.imageUrl} alt={item.name} /> : <ImageIcon size={20} />}
                                        </div>
                                        <div className="inv-item-details">
                                          <span className="inv-item-name">{item.name}</span>
                                          <span className="inv-item-secondary">{item.category}</span>
                                        </div>
                                      </div>
                                    </td>
                                    <td style={{ fontWeight: 800, color: '#0f172a' }}>{item.stock} {item.unit}</td>
                                    <td><span className={`inv-status-tag ${item.status.toLowerCase().replace(/\s+/g, '-')}`}>{item.status}</span></td>
                                    {activeSubtab === 'Kitchen Items' && <td style={{ fontWeight: 800, color: '#0f172a' }}>₹{item.price}</td>}
                                    <td>
                                      <button className={`oos-toggle-btn${item.status === 'Out of Stock' ? ' oos-active' : ''}`} onClick={() => toggleOutOfStock(item)}>
                                        <div className="oos-toggle-thumb" />
                                      </button>
                                    </td>
                                    <td style={{ position: 'relative' }}>
                                      <button className="action-dot-btn" onClick={(e) => { e.stopPropagation(); setOpenActionId(openActionId === item.id ? null : item.id); }}><MoreHorizontal size={18} /></button>
                                      {openActionId === item.id && (
                                        <div className="me-item-dropdown" ref={actionMenuRef} onClick={e => e.stopPropagation()} style={{ right: 0, top: 'calc(100% - 4px)', zIndex: 100 }}>
                                          <div className="me-item-opt" onClick={() => { handleEdit(item); }}>Edit Item</div>
                                          <div className="me-item-opt" onClick={() => { setStockUpdateItem(item); setOpenActionId(null); }}>Update Stock</div>
                                          <div className="me-item-opt danger" onClick={() => { setItemToDelete(item); setOpenActionId(null); }}>Delete Item</div>
                                        </div>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                      {/* Widget Section */}
                      <div className="inv-widget-section">
                        {/* Expiry */}
                        {expiringItems.length > 0 && (
                          <div className="inv-widget-card expiry-card">
                            <div className="widget-header"><span className="widget-title">Expiry Alerts</span></div>
                            <div className="expiry-alert-list">
                              {expiringItems.slice(0, 3).map(i => (
                                <div key={i.id} className="expiry-alert-item">
                                  <span>{i.name}</span>
                                  <b>{i.shelfLife}</b>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {/* Health Summary */}
                        <div className="inv-widget-card">
                          <div className="widget-header"><span className="widget-title">Stock Health</span></div>
                          <div className="health-list" style={{ gap: 16 }}>
                            {['In Stock', 'Low Stock', 'Critical', 'Out of Stock'].map(s => {
                              const count = subtabItems.filter(i => i.status === s).length;
                              const percentage = subtabItems.length > 0 ? (count / subtabItems.length) * 100 : 0;
                              return (
                                <div key={s} className="health-bar-container">
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                                    <span className="health-label">{s}</span>
                                    <b className="health-count">{count}</b>
                                  </div>
                                  <div className="health-bar-track">
                                    <div 
                                      className={`health-bar-fill ${s.toLowerCase().replace(/\s+/g, '-')}`} 
                                      style={{ width: `${percentage}%` }} 
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="inv-dashboard-content">
                    <div className="empty-state">
                      <LayoutDashboard size={44} color="#cbd5e1" />
                      <h3>Coming Soon</h3>
                      <p>The <b>{activeTab}</b> section is under development.</p>
                      <button className="inv-add-btn" onClick={() => setActiveTab('Stock Overview')}>Back to Overview</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
      {/* Stock Update Modal */}
      {stockUpdateItem !== null && (
        <div className="pos-modal-overlay" onClick={e => { if (e.target === e.currentTarget) setStockUpdateItem(null); }}>
          <div className="pos-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <h2>Update Stock</h2>
                <p style={{ margin: 0, marginTop: 4, fontSize: 14, color: '#64748b', fontWeight: 600 }}>
                  Adjusting stock for <b style={{ color: '#0f172a' }}>{stockUpdateItem.name}</b>
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setStockUpdateItem(null)}><X size={18} /></button>
            </div>
            <div className="modal-current-stock">
              Current: <b>{stockUpdateItem.stock} {stockUpdateItem.unit}</b> &nbsp;Â·&nbsp; Min: <b>{stockUpdateItem.minStock} {stockUpdateItem.unit}</b>
            </div>
            <div className="modal-input-wrap">
              <label>New Stock Count ({stockUpdateItem.unit})</label>
              <input
                type="number" min="0" step="any"
                value={newStockCount}
                onChange={e => setNewStockCount(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && confirmStockUpdate()}
                autoFocus
              />
            </div>
            <div className="modal-actions">
              <button className="add-cancel-btn" onClick={() => setStockUpdateItem(null)}>Cancel</button>
              <button className="add-save-btn" onClick={confirmStockUpdate}><Check size={15} /> Confirm Update</button>
            </div>
          </div>
        </div>
      )}
      {/* Category Delete Confirmation Modal */}
      {catToDelete !== null && (
        <div className="pos-modal-overlay" onClick={() => setCatToDelete(null)}>
          <div className="pos-modal pos-modal--danger" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <h2 style={{ color: '#e11d48', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={24} /> Delete Category
                </h2>
                <p style={{ margin: 0, marginTop: 8, fontSize: 14, color: '#64748b', lineHeight: 1.5 }}>
                  Are you sure you want to delete <b style={{ color: '#0f172a' }}>{catToDelete.name}</b>? This action cannot be undone and may affect items assigned to this category.
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setCatToDelete(null)}><X size={18} /></button>
            </div>
            <div className="modal-actions" style={{ marginTop: 24 }}>
              <button className="add-cancel-btn" onClick={() => setCatToDelete(null)} disabled={isDeleting}>
                Cancel
              </button>
              <button className="add-save-btn danger" style={{ backgroundColor: '#e11d48', minWidth: '140px' }} onClick={confirmDeleteCategory} disabled={isDeleting}>
                {isDeleting ? (
                  <RefreshCw size={14} className="spin-icon" />
                ) : (
                  <><Trash2 size={15} /> Confirm Delete</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Edit Category Modal */}
      {editingCat !== null && (
        <div className="pos-modal-overlay" onClick={() => setEditingCat(null)}>
          <div className="pos-modal" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <h2>Edit Category</h2>
                <p style={{ margin: 0, marginTop: 4, fontSize: 14, color: '#64748b', fontWeight: 600 }}>
                  Rename your menu category
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setEditingCat(null)}><X size={18} /></button>
            </div>
            <div className="modal-input-wrap">
              <label>Category Name</label>
              <input
                type="text"
                value={editingCat.name}
                onChange={e => setEditingCat({ ...editingCat, name: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && handleUpdateCategory()}
                autoFocus
              />
            </div>
            <div className="modal-actions">
              <button className="add-cancel-btn" onClick={() => setEditingCat(null)}>Cancel</button>
              <button className="add-save-btn" onClick={handleUpdateCategory}><Check size={15} /> Save Changes</button>
            </div>
          </div>
        </div>
      )}
      {/* Item Delete Confirmation Modal */}
      {itemToDelete !== null && (
        <div className="pos-modal-overlay" onClick={() => setItemToDelete(null)}>
          <div className="pos-modal pos-modal--danger" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <h2 style={{ color: '#e11d48', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={24} /> Delete Item
                </h2>
                <p style={{ margin: 0, marginTop: 8, fontSize: 14, color: '#64748b', lineHeight: 1.5 }}>
                  Are you sure you want to delete <b style={{ color: '#0f172a' }}>{itemToDelete.name}</b>? This will permanently remove it from the inventory and POS menu.
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setItemToDelete(null)} disabled={isDeleting}><X size={18} /></button>
            </div>
            <div className="modal-actions" style={{ marginTop: 24 }}>
              <button className="add-cancel-btn" onClick={() => setItemToDelete(null)} disabled={isDeleting}>
                Cancel
              </button>
              <button className="add-save-btn danger" style={{ backgroundColor: '#e11d48', minWidth: '140px' }} onClick={confirmDeleteItem} disabled={isDeleting}>
                {isDeleting ? (
                  <RefreshCw size={14} className="spin-icon" />
                ) : (
                  <><Trash2 size={15} /> Confirm Delete</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Outlet Status Sidebar */}
      <div className={`status-sidebar-overlay ${isStatusSidebarOpen ? 'open' : ''}`}>
        <div className={`status-sidebar ${isStatusSidebarOpen ? 'open' : ''}`} ref={statusSidebarRef}>
          <div className="status-sidebar-header">
            <h3>Outlet Status</h3>
            <button className="status-close-btn" onClick={() => setIsStatusSidebarOpen(false)}><X size={20} /></button>
          </div>
          <div className="status-sidebar-content">
            <div className="outlet-info-card">
              <div className="outlet-avatar">OP</div>
              <div className="outlet-details">
                <h4>Omni POS</h4>
                <p>Main Outlet Â· Terminal 1</p>
              </div>
            </div>
            <div className="status-toggle-section">
              <div className="status-toggle-label">
                <span className={`status-indicator ${tempStatus ? 'online' : 'offline'}`} />
                <div>
                  <div className="main-status-label">{tempStatus ? 'Online' : 'Offline'}</div>
                  <p className="status-subtext">{tempStatus ? 'Accepting new orders' : 'Not accepting orders'}</p>
                </div>
              </div>
              <button 
                className={`status-switch ${tempStatus ? 'active' : ''}`}
                onClick={() => setTempStatus(!tempStatus)}
              >
                <div className="switch-thumb" />
              </button>
            </div>
            {!tempStatus && (
              <div className="offline-reasons-section">
                <h5 className="section-title">Select reason for going offline</h5>
                <div className="reasons-list">
                  {OFFLINE_REASONS.map((reason) => (
                    <label key={reason} className={`reason-item ${selectedOfflineReason === reason ? 'selected' : ''}`}>
                      <input 
                        type="radio" 
                        name="offlineReason" 
                        value={reason} 
                        checked={selectedOfflineReason === reason}
                        onChange={() => setSelectedOfflineReason(reason)}
                      />
                      <div className="reason-radio-custom" />
                      <span className="reason-text">{reason}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="status-sidebar-footer">
            <button className="status-continue-btn" onClick={handleStatusContinue}>
              Continue
            </button>
          </div>
        </div>
      </div>
      {renderOOSModal()}
      {renderVariantModal()}
    </div>
  );
};
export default Inventory;
