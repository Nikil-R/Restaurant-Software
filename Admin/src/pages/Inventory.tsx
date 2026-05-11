import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Package, Search, Plus, Download, Check, AlertTriangle,
  MoreHorizontal, Edit2, Trash, PackagePlus, ArrowLeft, ArrowUpRight,
  ArrowDownRight, Minus, RefreshCw, Trash2, Wallet, SlidersHorizontal,
  ChevronDown, Bell, LayoutDashboard, Filter, Upload, ImageIcon,
  Users, ChevronRight, UtensilsCrossed, X, GripVertical, CheckCircle, AlertCircle, Settings
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import '../styles/inventory.css';
import '../styles/dashboard-new.css'; // Import dashboard styles for the header
import { categoryService, CategoryType } from '../services/categoryService';
import { foodItemService } from '../services/foodItemService';

/* ───────────── Types ───────────── */
interface InventoryItem {
  id: number;
  name: string;
  category: string;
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

/* ───────────── Constants ───────────── */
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

const SEED_ITEMS: InventoryItem[] = [
  // ── KITCHEN ITEMS (Stock / Ingredients) ──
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

  { id: 101, name: 'Classic Cheeseburger', category: 'Mains', sku: 'BRG-001', stock: 15, unit: 'Units', status: 'Adequate', vendor: 'Main Kitchen', minStock: 10, price: 249, mrp: 261.45, taxRate: '5% (Default Food Tax)', type: 'food', shelfLife: '1 Day', dietary: 'Non-Veg', 
    ingredients: [{ name: 'Sourdough Burger Buns', qty: '1 unit' }, { name: 'Premium Ground Beef', qty: '150g' }, { name: 'Cheddar Cheese (Slices)', qty: '1 slice' }] 
  },
  { id: 102, name: 'Pepperoni Pizza (8")', category: 'Mains', sku: 'PZ-002', stock: 8, unit: 'Units', status: 'Low Stock', vendor: 'Pizza Station', minStock: 15, price: 399, mrp: 418.95, taxRate: '5% (Default Food Tax)', type: 'food', shelfLife: '2 Days', dietary: 'Non-Veg',
    ingredients: [{ name: 'Pizza Dough Base (8")', qty: '1 unit' }, { name: 'Mozzarella (Shredded)', qty: '100g' }, { name: 'Pepperoni Slices', qty: '50g' }]
  },
  { id: 103, name: 'Crispy French Fries', category: 'Snacks', sku: 'SD-003', stock: 25, unit: 'Units', status: 'In Stock', vendor: 'Fryer Station', minStock: 10, price: 129, mrp: 135.45, taxRate: '5% (Default Food Tax)', type: 'food', shelfLife: '7 Days', dietary: 'Veg',
    ingredients: [{ name: 'Frozen Potato Fries', qty: '200g' }, { name: 'Refined Frying Oil', qty: '100ml' }]
  },
  { id: 104, name: 'Spicy Chicken Wrap', category: 'Mains', sku: 'WP-004', stock: 12, unit: 'Units', status: 'Adequate', vendor: 'Main Kitchen', minStock: 5, price: 199, mrp: 208.95, taxRate: '5% (Default Food Tax)', type: 'food', shelfLife: '1 Day', dietary: 'Non-Veg',
    ingredients: [{ name: 'Tortilla Wraps (10")', qty: '1 unit' }, { name: 'Chicken Breast (Boneless)', qty: '120g' }]
  },
  { id: 105, name: 'Iced Caramel Latte', category: 'Beverages', sku: 'BV-005', stock: 30, unit: 'Units', status: 'In Stock', vendor: 'Barista Counter', minStock: 10, price: 159, mrp: 166.95, taxRate: '5% (Default Food Tax)', type: 'food', shelfLife: '7 Days', dietary: 'Veg',
    ingredients: [{ name: 'Espresso Beans', qty: '18g' }, { name: 'Whole Milk (UHT)', qty: '200ml' }, { name: 'Caramel Syrup', qty: '30ml' }]
  },
  { id: 106, name: 'Chocolate Lava Cake', category: 'Desserts', sku: 'DS-006', stock: 20, unit: 'Units', status: 'In Stock', vendor: 'Bakery Dept', minStock: 5, price: 179, mrp: 187.95, taxRate: '5% (Default Food Tax)', type: 'food', shelfLife: '3 Days', dietary: 'Egg',
    ingredients: [{ name: 'Chocolate Ganache', qty: '80g' }]
  },
  { id: 107, name: 'Fresh Greek Salad', category: 'Starters', sku: 'SL-007', stock: 15, unit: 'Units', status: 'Adequate', vendor: 'Cold Section', minStock: 5, price: 189, mrp: 198.45, taxRate: '5% (Default Food Tax)', type: 'food', shelfLife: '7 Days', dietary: 'Veg',
    ingredients: [{ name: 'Feta Cheese', qty: '50g' }, { name: 'Kalamata Olives (Pitted)', qty: '30g' }]
  },
  { id: 108, name: 'Classic Mojito', category: 'Beverages', sku: 'BV-008', stock: 40, unit: 'Units', status: 'In Stock', vendor: 'Main Bar', minStock: 10, price: 219, mrp: 229.95, taxRate: '5% (Default Food Tax)', type: 'food', shelfLife: '14 Days', dietary: 'Veg',
    ingredients: [{ name: 'Fresh Mint Leaves', qty: '10g' }, { name: 'Fresh Limes', qty: '2 units' }]
  },
  { id: 109, name: 'Butter Croissant', category: 'Desserts', sku: 'DS-009', stock: 10, unit: 'Units', status: 'Low Stock', vendor: 'Bakery Dept', minStock: 20, price: 99, mrp: 103.95, taxRate: '5% (Default Food Tax)', type: 'food', shelfLife: '7 Days', dietary: 'Veg',
    ingredients: [{ name: 'Croissant Dough (Pre-mix)', qty: '1 unit' }]
  },
];

/* ───────────── Helpers ───────────── */
const computeStatus = (stock: number, minStock: number): InventoryItem['status'] => {
  if (stock === 0) return 'Out of Stock';
  if (stock < minStock / 2) return 'Critical';
  if (stock < minStock) return 'Low Stock';
  if (stock < minStock * 1.5) return 'Adequate';
  return 'In Stock';
};
const storedUser = JSON.parse(localStorage.getItem('userData') || '{}')
const userEmail = storedUser?.email || 'admin@gmail.com'
const userRole = storedUser?.role || 'Admin'
const userInitials = userEmail.slice(0, 2).toUpperCase()
/* ═══════════════ Component ═══════════════ */
const Inventory: React.FC = () => {
 /* ── State ── */
  const navigate = useNavigate();
  const [view, setView]                 = useState<'list' | 'add'>('list');
  const [editingId, setEditingId]       = useState<number | null>(null);
  const [activeTab, setActiveTab]       = useState('Stock Overview');
  const [activeSubtab, setActiveSubtab] = useState('Food Items');
  const [search, setSearch]             = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus]     = useState('All');
  const [isCatOpen, setIsCatOpen]   = useState(false);
  const [isStatOpen, setIsStatOpen] = useState(false);
  const [openActionId, setOpenActionId] = useState<number | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [toasts, setToasts]             = useState<Toast[]>([]);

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
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  /* ── Refs ── */
  const actionMenuRef = useRef<HTMLDivElement>(null);
  const catRef        = useRef<HTMLDivElement>(null);
  const formCatRef    = useRef<HTMLDivElement>(null);
  const statRef       = useRef<HTMLDivElement>(null);
  const userMenuRef   = useRef<HTMLDivElement>(null);
  const fileInputRef  = useRef<HTMLInputElement>(null);

  /* ── Toast helper ── */
  const addToast = useCallback((type: Toast['type'], message: string) => {
    const id = Date.now();
    setToasts(t => [...t, { id, type, message }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, [setToasts]);

  /* ── Click outside ── */
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target as Node)) setOpenActionId(null);
      if (catRef.current && !catRef.current.contains(e.target as Node)) setIsCatOpen(false);
      if (formCatRef.current && !formCatRef.current.contains(e.target as Node)) setIsCatDropdownOpen(false);
      if (statRef.current && !statRef.current.contains(e.target as Node)) setIsStatOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  /* ── Fetch Categories from Backend ── */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryService.getAllCategories();
        if (response.success && response.data?.categoryResponse) {
          const allCats = response.data.categoryResponse;
          const k = allCats.filter((c: any) => c.type === 'KITCHEN_ITEM' || c.type === CategoryType.KITCHEN_ITEM);
          const f = allCats.filter((c: any) => c.type === 'FOOD_ITEM' || c.type === CategoryType.FOOD_ITEM);
          setKitchenCats(k);
          setFoodCats(f);
        }
      } catch (err) { console.error('Error fetching categories:', err); }
    };
    fetchCategories();
  }, []);

  /* ── Fetch Food Items from Backend ── */
  const fetchFoodItems = useCallback(async () => {
    setIsLoading(true);
    console.log('[Food Items] Initiating background fetch...');
    try {
      const response = await foodItemService.getAllFoodItems();
      const rawItems = response.data?.data?.data || 
                       response.data?.data || 
                       response.data?.foodItemResponseList || 
                       response.data;

      const foodItemsArray = Array.isArray(rawItems) ? rawItems : [];
      if (foodItemsArray.length > 0) {
        const mappedItems: InventoryItem[] = foodItemsArray.map((item: any) => ({
          id: item.foodItemId || Math.random(),
          name: item.name || 'Unnamed Item',
          category: item.category?.categoryName || item.categoryName || 'General',
          sku: item.sku || `SKU-${item.foodItemId || 'NEW'}`,
          stock: item.stockQuantity || item.stock || 0,
          unit: 'Units',
          status: computeStatus(item.stockQuantity || item.stock || 0, item.lowStockAlertQuantity || 10),
          vendor: 'Central Kitchen',
          minStock: item.lowStockAlertQuantity || 10,
          price: item.price || 0,
          active: true,
          imageUrl: item.imageUrl || undefined,
          type: 'food' as const,
          shelfLife: '7 Days',
          dietary: item.type === 'NON_VEG' ? 'Non-Veg' : item.type === 'EGG' ? 'Egg' : 'Veg',
          mrp: item.mrp || (item.price ? item.price * 1.05 : 0),
          taxRate: '5% (GST)',
          description: item.description || '',
        }));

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

  /* ── Filtered items ── */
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

  const filteredItems = useMemo(() => subtabItems.filter(item => {
    const q = search.toLowerCase();
    const ms = item.name.toLowerCase().includes(q) || item.vendor.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
    const mc = selectedCategory === 'All' || item.category === selectedCategory;
    const mst = selectedStatus === 'All' ||
      (selectedStatus === 'Requires Action' && ['Low Stock', 'Critical', 'Out of Stock'].includes(item.status)) ||
      item.status === selectedStatus;
    return ms && mc && mst;
  }), [subtabItems, search, selectedCategory, selectedStatus]);

  /* ── Status helpers ── */
  const getDotClass = (s: string) =>
    s === 'In Stock' || s === 'Adequate' ? 'dot-green' : s === 'Low Stock' ? 'dot-yellow' : 'dot-red';

  const getBadgeClass = (s: string) =>
    s === 'In Stock' || s === 'Adequate' ? 'badge-instock' : s === 'Low Stock' ? 'badge-low' : s === 'Critical' ? 'badge-critical' : 'badge-outofstock';

  /* ── Image upload ── */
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

  /* ── Form validation ── */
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

  /* ── Save item ── */
  const handleSave = async (saveAndAdd = false) => {
    if (!validate()) { addToast('error', 'Please fix the errors before saving.'); return; }

    // Validate image file is present for new items
    if (!editingId && !form.imageFile) {
      addToast('error', 'Please upload an image file');
      return;
    }

    // Find category ID
    const allCats = [...kitchenCats, ...foodCats];
    const catObj = allCats.find(c => c.name === form.category);

    if (!catObj) {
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
      formData.append('categoryId', catObj.categoryId.toString());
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

  /* ── Edit ── */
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
    setView('add');
  };

  /* ── Delete ── */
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

  /* ── Discard ── */
  const handleDiscard = () => {
    setView('list');
    setEditingId(null);
    setForm(defaultForm);
    setImagePreview('');
    setErrors({});
  };

  /* ── Stock update ── */
  const confirmStockUpdate = async () => {
    if (!stockUpdateItem) return;
    const num = parseFloat(newStockCount);
    if (isNaN(num) || num < 0) { addToast('error', 'Please enter a valid positive number.'); return; }
    
    const captured = stockUpdateItem;
    
    // Find category ID
    const allCats = [...kitchenCats, ...foodCats];
    const catObj = allCats.find(c => c.name === captured.category);
    
    if (!catObj) {
      addToast('error', 'Item category data is missing. Please refresh.');
      return;
    }

    try {
      // Build a complete FormData for the PUT request to satisfy backend validation
      const formData = new FormData();
      formData.append('name', captured.name);
      formData.append('categoryId', catObj.categoryId.toString());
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

  /* ── Toggle Out-of-Stock ── */
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const toggleOutOfStock = async (item: InventoryItem) => {
    const allCats = [...kitchenCats, ...foodCats];
    const catObj  = allCats.find(c => c.name === item.category);
    if (!catObj) { addToast('error', 'Category data missing. Please refresh.'); return; }

    const isCurrentlyOOS = item.status === 'Out of Stock';
    // Toggle: if already OOS → restore to minStock, else → set to 0
    const newStock = isCurrentlyOOS ? item.minStock : 0;

    setTogglingId(item.id);
    try {
      const formData = new FormData();
      formData.append('name', item.name);
      formData.append('categoryId', catObj.categoryId.toString());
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

  /* ── Export CSV ── */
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

  /* ── Ingredient helpers ── */
  const updateIngredient = (idx: number, field: keyof Ingredient, value: string) =>
    setForm(f => ({ ...f, ingredients: f.ingredients.map((ing, i) => i === idx ? { ...ing, [field]: value } : ing) }));

  const removeIngredient = (idx: number) =>
    setForm(f => ({ ...f, ingredients: f.ingredients.filter((_, i) => i !== idx) }));

  const addIngredient = () =>
    setForm(f => ({ ...f, ingredients: [...f.ingredients, { name: '', qty: '' }] }));

  /* ── Category Handlers ── */
  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    const type = form.itemType === 'kitchen' ? CategoryType.KITCHEN_ITEM : CategoryType.FOOD_ITEM;
    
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
        setF('category', newCatName.trim());
        setNewCatName('');
        setIsAddingCat(false);
        setIsCatDropdownOpen(false);
        addToast('success', `Category "${newCatName.trim()}" added.`);
      } else { addToast('error', resp.error || 'Failed to add category'); }
    } catch (e) { addToast('error', 'Network error'); }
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


  /* ── setF helper ── */
  const setF = <K extends keyof AddFormData>(key: K, value: AddFormData[K]) => {
    setForm(f => ({ ...f, [key]: value }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: undefined }));
  };

  /* ═══════ RENDER ADD FORM ═══════ */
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
              {isSaving ? 'Saving…' : 'Save & Add Another'}
            </button>
          )}
          <button className="add-save-btn" onClick={() => handleSave(false)} disabled={isSaving}>
            {isSaving ? (
              <span className="spin-icon">↻</span>
            ) : (
              <><Check size={15} /> {editingId ? 'Save Changes' : 'Save Item'}</>
            )}
          </button>
        </div>
      </div>

      <div className="add-item-body">
        {/* ── Left column ── */}
        <div className="add-item-main">

          {/* Item type toggle */}
          {!editingId && (
            <div className="item-type-cards">
              <button
                className={`item-type-card${form.itemType === 'food' ? ' selected' : ''}`}
                onClick={() => setF('itemType', 'food')}
              >
                <div className={`item-type-icon${form.itemType === 'food' ? ' icon-blue' : ''}`}>
                  <UtensilsCrossed size={22} />
                </div>
                <div className="item-type-text">
                  <span className="item-type-name">Food Item</span>
                  <span className="item-type-desc">Menu items sold on POS.</span>
                </div>
                {form.itemType === 'food' && <span className="type-check"><Check size={14} /></span>}
              </button>
              <button
                className={`item-type-card${form.itemType === 'kitchen' ? ' selected' : ''}`}
                onClick={() => setF('itemType', 'kitchen')}
              >
                <div className={`item-type-icon${form.itemType === 'kitchen' ? ' icon-blue' : ''}`}>
                  <Package size={22} />
                </div>
                <div className="item-type-text">
                  <span className="item-type-name">Kitchen Item</span>
                  <span className="item-type-desc">Raw materials or supplies.</span>
                </div>
                {form.itemType === 'kitchen' && <span className="type-check"><Check size={14} /></span>}
              </button>
            </div>
          )}

          {/* General Info */}
          <div className="add-form-card">
            <div className="add-form-card-header">
              <span className="add-form-card-title">General Information</span>
              <span className="add-form-card-subtitle">
                {form.itemType === 'kitchen'
                  ? 'Core details that identify the raw material or supply.'
                  : 'Core details that identify the product across the system.'}
              </span>
            </div>
            <div className="add-form-grid-2">
              <div className="add-form-field">
                <label className="add-form-label">Item Name <span className="req">*</span></label>
                <input
                  type="text"
                  className={`add-form-input${errors.name ? ' input-error' : ''}`}
                  placeholder={form.itemType === 'kitchen' ? 'e.g., Premium Ground Chicken' : 'e.g., Classic Cheeseburger'}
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
                        {(form.itemType === 'kitchen' ? kitchenCats : foodCats)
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
        </div>

        {/* ── Right sidebar ── */}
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
          )}
        </div>
      </div>
    </div>
  );

  /* ═══════ MAIN RENDER ═══════ */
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

      {/* ── Header ─────────────────────── */}
      <div className="db-header">
        <div className="db-header-left">
          <h1 className="db-title">Inventory Management</h1>
          <div className="db-online-badge">
            <span className="db-online-dot" />
            ONLINE & SYNCED
          </div>
        </div>
        <div className="db-header-right">
          <button className="db-bell-btn" type="button" aria-label="Notifications"><Bell size={18} /></button>
          <button className="db-bell-btn" type="button" aria-label="Settings" onClick={() => navigate('/dashboard/settings')}><Settings size={18} /></button>
          <div className="db-dropdown-container" ref={userMenuRef}>
         <button className="pos-user-pill" type="button" onClick={() => setShowUserMenu(p => !p)}>
  <div className="pos-user-avatar">{userInitials}</div>
  <div className="pos-user-info">
    <div className="pos-user-name">{userEmail}</div>
    <div className="pos-user-role">{userRole}</div>
  </div>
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

      {/* ── Body ───────────────────────── */}
      <div className="inv-content-scroll">
        {view === 'add' ? renderAddForm() : (
          <>
            {/* Tab bar */}
            <div className="inv-tab-container">
              {['Stock Overview', 'Purchase Entry', 'Vendors', 'Wastage Tracker', 'Consumption Reports'].map(tab => (
                <div key={tab} className={`inv-tab${activeTab === tab ? ' active' : ''}`} onClick={() => setActiveTab(tab)}>{tab}</div>
              ))}
            </div>

            {activeTab === 'Stock Overview' ? (
              <div className="inv-dashboard-content">

                {/* Metrics row */}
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
                  <div className="inv-metric-card">
                    <div className="inv-metric-icon yellow"><Trash2 size={22} /></div>
                    <div className="inv-metric-body">
                      <span className="inv-metric-label">Wastage (MoM)</span>
                      <span className="inv-metric-value">₹0.0</span>
                      <span className="inv-metric-trend gray"><Minus size={13} /> 0 items reported</span>
                    </div>
                  </div>
                  <div className="inv-metric-card">
                    <div className="inv-metric-icon purple"><AlertCircle size={22} /></div>
                    <div className="inv-metric-body">
                      <span className="inv-metric-label">Expiring Soon</span>
                      <span className="inv-metric-value">{expiringItems.length}</span>
                      <span className="inv-metric-trend red"><ArrowDownRight size={13} /> Immediate action</span>
                    </div>
                  </div>
                </div>


                <div className="inv-main-grid">
                  {/* Table */}
                  <div className="inv-list-section">
                    <div className="inv-table-tools">
                      <div className="inv-subtab-pill">
                        {['Food Items', 'Kitchen Items'].map(t => (
                          <button key={t} className={`inv-subtab-item${activeSubtab === t ? ' active' : ''}`} onClick={() => { setActiveSubtab(t); setSelectedCategory('All'); }}>{t}</button>
                        ))}
                      </div>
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
                      <div className="table-empty-state">
                        <RefreshCw size={40} color="#3b82f6" className="spin-icon" />
                        <p>Loading inventory items...</p>
                      </div>
                    ) : filteredItems.length === 0 ? (
                      <div className="table-empty-state">
                        <Package size={40} color="#e2e8f0" />
                        <p>No items match your filters.</p>
                        <button className="inv-tool-btn" onClick={() => { setSearch(''); setSelectedCategory('All'); setSelectedStatus('All'); }}>Clear Filters</button>
                      </div>
                    ) : (
                      <div className="inv-table-container">
                        <table className="inv-table">
                          <thead>
                            <tr>
                              <th>ITEM DETAILS</th>
                              <th>CURRENT STOCK</th>
                              <th>STATUS</th>
                              {activeSubtab === 'Kitchen Items' && <th>COST PRICE</th>}
                              {activeSubtab === 'Kitchen Items' && <th>PREFERRED VENDOR</th>}
                              <th>OUT OF STOCK</th>
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredItems.map(item => (
                              <tr key={item.id}>
                                <td>
                                  <div className="inv-item-info">
                                    {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="item-thumb" />}
                                    <div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        {item.type === 'food' && item.dietary && (
                                          <div className="dietary-box small" style={{ borderColor: item.dietary === 'Veg' ? '#10b981' : item.dietary === 'Egg' ? '#f59e0b' : '#ef4444' }}>
                                            <div className="dietary-dot" style={{ backgroundColor: item.dietary === 'Veg' ? '#10b981' : item.dietary === 'Egg' ? '#f59e0b' : '#ef4444', width: 6, height: 6 }} />
                                          </div>
                                        )}
                                        <span className="inv-item-primary">{item.name}</span>
                                        {item.shelfLife && (item.shelfLife.startsWith('1 ') || item.shelfLife.startsWith('2 ') || item.shelfLife.startsWith('3 ')) && (
                                          <span className="expiry-tag">Expiring</span>
                                        )}
                                      </div>
                                      <span className="inv-item-secondary">{item.category}</span>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div className="inv-stock-display">
                                    <span className="inv-stock-value">{item.stock} {item.unit}</span>
                                    <div className="inv-stock-track"><div className={`inv-stock-dot ${getDotClass(item.status)}`} /></div>
                                  </div>
                                </td>
                                <td>
                                  <span className={`status-badge ${getBadgeClass(item.status)}`}>
                                    <span className="badge-dot" />
                                    {item.status}
                                  </span>
                                </td>
                                {activeSubtab === 'Kitchen Items' && <td><span className="vendor-name">₹{item.price ?? '—'}</span></td>}
                                {activeSubtab === 'Kitchen Items' && <td><span className="vendor-name">{item.vendor || '—'}</span></td>}
                                <td>
                                  <div className="oos-toggle-wrap">
                                    <button
                                      className={`oos-toggle-btn${item.status === 'Out of Stock' ? ' oos-active' : ''}`}
                                      onClick={() => toggleOutOfStock(item)}
                                      disabled={togglingId === item.id}
                                      title={item.status === 'Out of Stock' ? 'Restore to stock' : 'Mark as out of stock'}
                                    >
                                      <span className="oos-toggle-thumb" />
                                    </button>
                                    <span className={`oos-toggle-label${item.status === 'Out of Stock' ? ' oos-label-active' : ''}`}>
                                      {togglingId === item.id ? '…' : item.status === 'Out of Stock' ? 'OOS' : 'In Stock'}
                                    </span>
                                  </div>
                                </td>
                                <td style={{ position: 'relative' }}>
                                  <button className="action-dot-btn" onClick={() => setOpenActionId(openActionId === item.id ? null : item.id)}>
                                    <MoreHorizontal size={18} />
                                  </button>
                                  {openActionId === item.id && (
                                    <div ref={actionMenuRef} className="inv-dropdown-menu" style={{ right: 8, top: 40, width: 190 }}>
                                      <div className="inv-dropdown-item" onClick={() => handleEdit(item)}><Edit2 size={14} /> Edit Item</div>
                                      <div className="inv-dropdown-item" onClick={() => { setStockUpdateItem(item); setNewStockCount(String(item.stock)); setOpenActionId(null); }}>
                                        <PackagePlus size={14} /> Update Stock
                                      </div>
                                      <div className="dropdown-divider" />
                                      <div className="inv-dropdown-item danger-text" onClick={() => handleDelete(item.id)}><Trash size={14} /> Delete</div>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="table-footer">
                          Showing <b>{filteredItems.length}</b> of <b>{subtabItems.length}</b> {activeSubtab}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Widgets */}
                  <div className="inv-widget-section">
                    {/* Expiry Alerts */}
                    {expiringItems.length > 0 && (
                      <div className="inv-widget-card expiry-card" style={{ border: '1px solid #fecaca' }}>
                        <div className="widget-header">
                          <span className="widget-title text-red" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <AlertTriangle size={17} style={{ marginBottom: 1 }} /> Expiry Alerts
                          </span>
                          <span className="count-badge" style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fee2e2' }}>{expiringItems.length} Items</span>
                        </div>
                        <div className="expiry-alert-list">
                          {expiringItems.slice(0, 3).map(item => (
                            <div key={item.id} className="expiry-alert-item">
                              <div className="expiry-item-info">
                                <span className="expiry-item-name">{item.name}</span>
                                <span className="expiry-item-time">Expires: <b>{item.shelfLife}</b></span>
                              </div>
                              <div className="expiry-dot" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ── Requires Action ── */}
                    {(() => {
                      const alertItems = items.filter(i =>
                        (activeSubtab === 'Kitchen Items' ? i.type === 'kitchen' : i.type === 'food') &&
                        ['Low Stock', 'Critical', 'Out of Stock'].includes(i.status)
                      );
                      const outOfStock = alertItems.filter(i => i.status === 'Out of Stock' || i.status === 'Critical');
                      const lowStock   = alertItems.filter(i => i.status === 'Low Stock');
                      return (
                        <div className={`requires-action-panel${alertItems.length === 0 ? ' ra-all-good' : ''}`}>
                          {/* Header */}
                          <div className="ra-panel-header">
                            <div className="ra-header-left">
                              <div className="ra-pulse-ring">
                                <AlertTriangle size={18} />
                              </div>
                              <div>
                                <span className="ra-panel-title">Requires Action</span>
                                <span className="ra-panel-subtitle">
                                  {alertItems.length === 0 ? 'All items are well-stocked' : `${alertItems.length} item${alertItems.length > 1 ? 's' : ''} need attention`}
                                </span>
                              </div>
                            </div>
                            {alertItems.length > 0 && (
                              <button className="ra-view-all-btn" onClick={() => setSelectedStatus('Requires Action')}>View All</button>
                            )}
                          </div>

                          {alertItems.length === 0 ? (
                            <div className="ra-all-good-body">
                              <CheckCircle size={32} color="#10b981" />
                              <span className="ra-all-good-text">All items are well-stocked ✓</span>
                            </div>
                          ) : (
                            <div className="ra-sections">
                              {/* Out of Stock / Critical */}
                              {outOfStock.length > 0 && (
                                <div className="ra-section ra-section-critical">
                                  <div className="ra-section-label">
                                    <span className="ra-section-dot ra-dot-critical" />
                                    <span>Out of Stock / Critical</span>
                                    <span className="ra-section-count ra-count-critical">{outOfStock.length}</span>
                                  </div>
                                  <div className="ra-items-list">
                                    {outOfStock.slice(0, 3).map(item => (
                                      <div key={item.id} className="ra-item ra-item-critical">
                                        <div className="ra-item-info">
                                          <span className="ra-item-name">{item.name}</span>
                                          <span className="ra-item-meta ra-meta-critical">
                                            {item.status === 'Out of Stock' ? '⚠ Out of stock — 0 units remaining' : `⚠ Critical — ${item.stock} ${item.unit} (Min: ${item.minStock})`}
                                          </span>
                                        </div>
                                        <button
                                          className="ra-restock-btn ra-restock-critical"
                                          onClick={() => { setStockUpdateItem(item); setNewStockCount(String(item.minStock * 2)); }}
                                        >
                                          Restock
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Low Stock */}
                              {lowStock.length > 0 && (
                                <div className="ra-section ra-section-low">
                                  <div className="ra-section-label">
                                    <span className="ra-section-dot ra-dot-low" />
                                    <span>Low Stock Warning</span>
                                    <span className="ra-section-count ra-count-low">{lowStock.length}</span>
                                  </div>
                                  <div className="ra-items-list">
                                    {lowStock.slice(0, 3).map(item => (
                                      <div key={item.id} className="ra-item ra-item-low">
                                        <div className="ra-item-info">
                                          <span className="ra-item-name">{item.name}</span>
                                          <span className="ra-item-meta ra-meta-low">
                                            {item.stock} {item.unit} remaining · Min: {item.minStock}
                                          </span>
                                        </div>
                                        <button
                                          className="ra-restock-btn ra-restock-low"
                                          onClick={() => { setStockUpdateItem(item); setNewStockCount(String(item.minStock * 2)); }}
                                        >
                                          Order
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    <div className="inv-widget-card">
                      <div className="widget-header"><span className="widget-title">Quick Actions</span></div>
                      <div className="quick-actions-list">
                        <button className="qa-row-btn" onClick={() => { setForm({ ...defaultForm, itemType: 'kitchen' }); setView('add'); }}>
                          <div className="qa-row-left"><div className="qa-icon-wrap blue"><RefreshCw size={17} /></div><span>New Purchase Entry</span></div><ChevronRight size={17} />
                        </button>
                        <button className="qa-row-btn">
                          <div className="qa-row-left"><div className="qa-icon-wrap yellow"><Trash2 size={17} /></div><span>Record Wastage</span></div><ChevronRight size={17} />
                        </button>
                        <button className="qa-row-btn">
                          <div className="qa-row-left"><div className="qa-icon-wrap green"><Users size={17} /></div><span>Manage Vendors</span></div><ChevronRight size={17} />
                        </button>
                      </div>
                    </div>

                    {/* Live stock summary */}
                    <div className="inv-widget-card">
                      <div className="widget-header"><span className="widget-title">Stock Health</span></div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {[
                          { label: 'In Stock', count: items.filter(i => (activeSubtab === 'Kitchen Items' ? i.type === 'kitchen' : i.type === 'food') && (i.status === 'In Stock' || i.status === 'Adequate')).length, color: '#10b981' },
                          { label: 'Low Stock', count: items.filter(i => (activeSubtab === 'Kitchen Items' ? i.type === 'kitchen' : i.type === 'food') && i.status === 'Low Stock').length, color: '#f59e0b' },
                          { label: 'Critical', count: items.filter(i => (activeSubtab === 'Kitchen Items' ? i.type === 'kitchen' : i.type === 'food') && i.status === 'Critical').length, color: '#ef4444' },
                          { label: 'Out of Stock', count: items.filter(i => (activeSubtab === 'Kitchen Items' ? i.type === 'kitchen' : i.type === 'food') && i.status === 'Out of Stock').length, color: '#1e1e1e' },
                        ].map(({ label, count, color }) => {
                          const totalForSubtab = items.filter(i => (activeSubtab === 'Kitchen Items' ? i.type === 'kitchen' : i.type === 'food')).length;
                          return (
                            <div key={label} className="health-row">
                              <div className="health-dot" style={{ background: color }} />
                              <span className="health-label">{label}</span>
                              <div className="health-bar-wrap">
                                <div className="health-bar" style={{ width: `${totalForSubtab === 0 ? 0 : (count / totalForSubtab) * 100}%`, background: color }} />
                              </div>
                              <span className="health-count">{count}</span>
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
                  <h3>Module in Development</h3>
                  <p>The <b>{activeTab}</b> section is coming soon.</p>
                  <button className="inv-add-btn" onClick={() => setActiveTab('Stock Overview')}>Back to Overview</button>
                </div>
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
              Current: <b>{stockUpdateItem.stock} {stockUpdateItem.unit}</b> &nbsp;·&nbsp; Min: <b>{stockUpdateItem.minStock} {stockUpdateItem.unit}</b>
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
    </div>
  );
};

export default Inventory;
