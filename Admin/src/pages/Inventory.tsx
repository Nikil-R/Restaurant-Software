import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Search, Bell, ChevronDown, Package, AlertTriangle, Wallet, Trash2, 
  Filter, SlidersHorizontal, Download, Plus, MoreHorizontal,
  RefreshCw, ArrowUpRight, ArrowDownRight, Minus, ArrowLeft, Check, Image as ImageIcon, ToggleRight,
  Edit2, PackagePlus, Trash
} from 'lucide-react';

// --- Types ---
interface InventoryItem {
  id: string;
  name: string;
  category: string;
  type: string;
  stock: number;
  unit: string;
  minStock: number;
  status: 'Critical' | 'Low Stock' | 'Adequate' | 'Out of Stock' | 'In Stock';
  vendor: string;
  active?: boolean;
  image?: string;
}

// --- Initial Data ---
const INITIAL_ITEMS: InventoryItem[] = [
  { id: '1', name: 'Avocado (Fresh)', category: 'Vegetables', type: 'Raw Materials', stock: 4.0, unit: 'kg', minStock: 10.0, status: 'Critical', vendor: 'GreenFarms Inc.', active: true },
  { id: '2', name: 'Sourdough Buns', category: 'Bakery', type: 'Finished Goods', stock: 12, unit: 'Units', minStock: 30, status: 'Low Stock', vendor: 'City Bakery Ltd.', active: true },
  { id: '3', name: 'Premium Ground Beef', category: 'Meat & Poultry', type: 'Raw Materials', stock: 45.5, unit: 'kg', minStock: 20, status: 'In Stock', vendor: 'Prime Meats Wholesale', active: true },
  { id: '4', name: 'Cheddar Cheese (Slices)', category: 'Dairy', type: 'Raw Materials', stock: 12.0, unit: 'kg', minStock: 5.0, status: 'Adequate', vendor: 'DairyCo Distributors', active: true },
  { id: '5', name: 'Whole Milk (1L)', category: 'Dairy', type: 'Raw Materials', stock: 0, unit: 'L', minStock: 10, status: 'Out of Stock', vendor: 'DairyCo Distributors', active: true },
  { id: '6', name: 'Truffle Oil', category: 'Condiments', type: 'Raw Materials', stock: 2.5, unit: 'L', minStock: 1.5, status: 'In Stock', vendor: 'Artisan Flavors', active: true },
  { id: '7', name: 'Kraft Paper Bags (Med)', category: 'Packaging', type: 'Packaging', stock: 250, unit: 'Units', minStock: 500, status: 'Low Stock', vendor: 'EcoPack Solutions', active: true },
  { id: '8', name: 'Craft IPA (Keg)', category: 'Beverages', type: 'Finished Goods', stock: 3, unit: 'Units', minStock: 2, status: 'Adequate', vendor: 'Local Brewers HQ', active: true },
  { id: '9', name: 'Atlantic Salmon (Whole)', category: 'Meat & Poultry', type: 'Raw Materials', stock: 8.5, unit: 'kg', minStock: 15.0, status: 'Critical', vendor: 'Ocean Catch', active: true },
  { id: '10', name: 'Arborio Rice', category: 'Dry Goods', type: 'Raw Materials', stock: 50.0, unit: 'kg', minStock: 15.0, status: 'In Stock', vendor: 'Global Grains', active: true },
  { id: '11', name: 'Organic Roma Tomatoes', category: 'Vegetables', type: 'Raw Materials', stock: 28.0, unit: 'kg', minStock: 25.0, status: 'Low Stock', vendor: 'GreenFarms Inc.', active: true },
  { id: '12', name: 'Takeaway Coffee Cups', category: 'Packaging', type: 'Packaging', stock: 0, unit: 'Units', minStock: 1000, status: 'Out of Stock', vendor: 'EcoPack Solutions', active: true },
];

const Inventory: React.FC = () => {
  const [view, setView] = useState<'list' | 'add'>('list');
  const [items, setItems] = useState<InventoryItem[]>(INITIAL_ITEMS);
  const [search, setSearch] = useState('');
  const [activeSubtab, setActiveSubtab] = useState('Raw Materials');
  const [activeTab, setActiveTab] = useState('Stock Overview');
  
  // Filtering States
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Action Menu States
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const catRef = useRef<HTMLDivElement>(null);
  const statRef = useRef<HTMLDivElement>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(event.target as Node)) {
        setIsCategoryOpen(false);
      }
      if (statRef.current && !statRef.current.contains(event.target as Node)) {
        setIsStatusOpen(false);
      }
      if (actionMenuRef.current && !actionMenuRef.current.contains(event.target as Node)) {
        setOpenActionId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute Categories from Data dynamically
  const availableCategories = useMemo(() => {
    const cats = new Set(items.map(i => i.category));
    return ['All', ...Array.from(cats), 'Vegetables', 'Bakery', 'Meat & Poultry', 'Dairy', 'Beverages'].filter((v, i, a) => a.indexOf(v) === i);
  }, [items]);

  // Add item form state
  const initialFormState = {
    name: '',
    category: '',
    type: 'Raw Material',
    description: '',
    unit: 'Kilograms (kg)',
    sku: '',
    initialStock: '',
    lowStockAlert: '',
    vendor: '',
    cost: '',
    active: true,
    image: ''
  };
  const [formData, setFormData] = useState(initialFormState);

  // Stock Update Modal State
  const [stockUpdateItem, setStockUpdateItem] = useState<InventoryItem | null>(null);
  const [newStockCount, setNewStockCount] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setFormData({...formData, image: url});
    }
  };

  // --- Filtering ---
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // Search
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                            item.category.toLowerCase().includes(search.toLowerCase()) ||
                            item.vendor.toLowerCase().includes(search.toLowerCase());
      
      // Tabs
      const typeMapping: any = {
        'Raw Materials': 'Raw Materials',
        'Finished Goods': 'Finished Goods',
        'Packaging': 'Packaging'
      };
      // Allow cross-type visibility when not explicitly filtered, or filter when requested
      const matchesTab = item.type === typeMapping[activeSubtab] || 
                         (item.type === 'Raw Material' && activeSubtab === 'Raw Materials');
                         
      // Category Dropdown Filter
      const matchesCatDropdown = selectedCategory === 'All' || item.category === selectedCategory;
      
      // Status Dropdown Filter
      const checkStatus = (s: string) => {
        if (selectedStatus === 'All') return true;
        if (selectedStatus === 'Requires Action') return s === 'Critical' || s === 'Low Stock' || s === 'Out of Stock';
        return s === selectedStatus;
      };
      const matchesStatus = checkStatus(item.status);

      return matchesSearch && matchesTab && matchesCatDropdown && matchesStatus;
    });
  }, [items, search, activeSubtab, selectedCategory, selectedStatus]);

  // --- Handlers ---
  const handleSaveItem = (isDraft: boolean = false) => {
    if (!formData.name || !formData.category || !formData.initialStock || !formData.lowStockAlert) {
      alert("Please fill all required fields (Item Name, Category, Initial Stock, Low Stock Alert).");
      return;
    }
    
    const stockNum = parseFloat(formData.initialStock);
    const minStockNum = parseFloat(formData.lowStockAlert);
    let status = 'In Stock';
    if (stockNum === 0) status = 'Out of Stock';
    else if (stockNum < minStockNum) {
      status = stockNum < minStockNum / 2 ? 'Critical' : 'Low Stock';
    } else {
      status = 'Adequate';
    }

    const newItem: InventoryItem = {
      id: editingId || Math.random().toString(36).substr(2, 9),
      name: formData.name,
      category: formData.category,
      type: formData.type === 'Raw Material' ? 'Raw Materials' : formData.type,
      stock: stockNum,
      unit: formData.unit.includes('kg') ? 'kg' : formData.unit.includes('Units') ? 'Units' : 'L',
      minStock: minStockNum,
      status: status as any,
      vendor: formData.vendor || '-',
      active: isDraft ? false : formData.active,
      image: formData.image
    };
    
    if (editingId) {
      setItems(items.map(i => i.id === editingId ? newItem : i));
      setEditingId(null);
    } else {
      setItems([newItem, ...items]);
    }
    
    setView('list');
    setFormData(initialFormState);
  };

  const handleDiscard = () => {
    setFormData(initialFormState);
    setEditingId(null);
    setView('list');
  };

  const handleEditItem = (item: InventoryItem) => {
    setFormData({
      name: item.name,
      category: item.category,
      type: item.type === 'Raw Materials' ? 'Raw Material' : item.type,
      description: '',
      unit: item.unit === 'kg' ? 'Kilograms (kg)' : item.unit === 'L' ? 'Liters (L)' : 'Units',
      sku: '',
      initialStock: item.stock.toString(),
      lowStockAlert: item.minStock.toString(),
      vendor: item.vendor === '-' ? '' : item.vendor,
      cost: '',
      active: item.active !== false,
      image: item.image || ''
    });
    setEditingId(item.id);
    setView('add');
    setOpenActionId(null);
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('Are you sure you want to delete this inventory item?')) {
      setItems(items.filter(i => i.id !== id));
    }
    setOpenActionId(null);
  };

  const handleExportCSV = () => {
    if (filteredItems.length === 0) {
      alert("No items to export.");
      return;
    }
    const headers = ['ID', 'Item Name', 'Category', 'Type', 'Current Stock', 'Unit', 'Min Stock', 'Status', 'Preferred Vendor'];
    const csvRows = [headers.join(',')];
    
    for (const item of filteredItems) {
      const row = [
        item.id,
        `"${item.name.replace(/"/g, '""')}"`,
        `"${item.category}"`,
        `"${item.type}"`,
        item.stock,
        `"${item.unit}"`,
        item.minStock,
        `"${item.status}"`,
        `"${item.vendor.replace(/"/g, '""')}"`
      ];
      csvRows.push(row.join(','));
    }
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `inventory_export_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const getStatusColorClass = (status: string) => {
    switch(status) {
      case 'Critical': return 'badge-critical';
      case 'Low Stock': return 'badge-low';
      case 'In Stock': return 'badge-instock';
      case 'Adequate': return 'badge-instock';
      case 'Out of Stock': return 'badge-outofstock';
      default: return '';
    }
  };

  const getDotClass = (status: string) => {
    switch(status) {
      case 'Critical': return 'dot-red';
      case 'Low Stock': return 'dot-yellow';
      case 'In Stock': return 'dot-green';
      case 'Adequate': return 'dot-green';
      case 'Out of Stock': return 'dot-gray';
      default: return 'dot-gray';
    }
  };

  return (
    <div className="inv-container">
      <style>{`
        .inv-container { padding: 32px 40px; background-color: var(--bg); color: var(--text); min-height: 100vh; }
        .inv-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; flex-wrap: wrap; gap: 16px; }
        .inv-title { font-size: 32px; font-weight: 800; color: var(--text); margin: 0; display: flex; align-items: center; gap: 8px; letter-spacing: -.5px; }
        .inv-title-light { font-weight: 500; color: var(--text-muted); }
        .inv-header-right { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        
        .inv-top-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
        
        .inv-search { display: flex; align-items: center; background: var(--card-bg); border-radius: var(--radius-sm, 10px); padding: 10px 16px; width: 100%; max-width: 320px; border: 1px solid var(--border); transition: border-color .2s; }
        .inv-search:focus-within { border-color: var(--accent); }
        .inv-search input { border: none; background: transparent; outline: none; width: 100%; margin-left: 10px; color: var(--text); font-size: 14px; font-family: inherit; }
        .inv-search input::placeholder { color: var(--text-muted); }
        
        .inv-status-badge { display: flex; align-items: center; gap: 8px; background: rgba(16, 185, 129, 0.1); color: #10b981; padding: 8px 14px; border-radius: 20px; font-size: 13px; font-weight: 700; white-space: nowrap; }
        .inv-status-dot { width: 6px; height: 6px; border-radius: 50%; background: #10b981; }
        
        .inv-bell { padding: 10px; border-radius: var(--radius-sm, 10px); border: 1px solid var(--border); color: var(--text-muted); background: var(--card-bg); cursor: pointer; transition: all 0.2s; }
        .inv-bell:hover { background: var(--accent-light); color: var(--accent); border-color: var(--accent); }
        
        .inv-profile { display: flex; align-items: center; gap: 12px; cursor: pointer; background: var(--card-bg); padding: 6px 14px 6px 6px; border-radius: 30px; border: 1px solid var(--border); transition: all .2s; }
        .inv-profile:hover { border-color: var(--accent); }
        .inv-avatar { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; }
        .inv-profile-info { display: flex; flex-direction: column; }
        .inv-profile-name { font-size: 14px; font-weight: 800; color: var(--text); }
        .inv-profile-role { font-size: 12px; color: var(--text-muted); font-weight: 600; }
        
        .inv-tabs { display: flex; gap: 32px; border-bottom: 1px solid var(--border); margin-bottom: 24px; overflow-x: auto; white-space: nowrap; }
        .inv-tab { padding: 12px 0; font-size: 15px; font-weight: 700; color: var(--text-muted); cursor: pointer; position: relative; transition: color 0.2s; }
        .inv-tab:hover { color: var(--text); }
        .inv-tab.active { color: var(--accent); }
        .inv-tab.active::after { content: ''; position: absolute; bottom: -1px; left: 0; right: 0; height: 3px; background: var(--accent); border-radius: 3px 3px 0 0; }
        
        .inv-metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; margin-bottom: 24px; }
        .inv-metric-card { background: var(--card-bg); border-radius: var(--radius-card, 14px); padding: 24px; border: 1px solid var(--border); box-shadow: var(--shadow-card); display: flex; align-items: flex-start; gap: 16px; transition: transform 0.2s, box-shadow 0.2s; }
        .inv-metric-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.06); }
        .inv-metric-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .inv-metric-icon.blue { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
        .inv-metric-icon.red { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
        .inv-metric-icon.green { background: rgba(16, 185, 129, 0.1); color: #10b981; }
        .inv-metric-icon.yellow { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
        .inv-metric-content { flex: 1; min-width: 0; }
        .inv-metric-label { font-size: 14px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
        .inv-metric-value { font-size: 28px; font-weight: 800; color: var(--text); margin-bottom: 12px; letter-spacing: -0.5px; }
        .inv-metric-trend { font-size: 13px; display: flex; align-items: center; gap: 6px; font-weight: 700; }
        .inv-metric-trend.green { color: #10b981; }
        .inv-metric-trend.red { color: #ef4444; }
        .inv-metric-trend.gray { color: var(--text-muted); }
        
        .inv-main { display: grid; grid-template-columns: 2.2fr 1fr; gap: 24px; align-items: start; }
        .inv-table-section { background: var(--card-bg); border-radius: var(--radius-card, 14px); border: 1px solid var(--border); box-shadow: var(--shadow-card); overflow: visible; width: 100%; }
        .inv-table-header { padding: 24px; border-bottom: 1px solid var(--border); display: flex; flex-direction: column; gap: 20px; }
        .inv-subtabs { display: flex; gap: 12px; flex-wrap: wrap; }
        .inv-subtab { padding: 10px 18px; border-radius: var(--radius-sm, 10px); font-size: 14px; font-weight: 700; color: var(--text-muted); cursor: pointer; background: transparent; border: 1px solid transparent; transition: all 0.2s; white-space: nowrap; }
        .inv-subtab:hover { color: var(--text); background: var(--bg); }
        .inv-subtab.active { background: var(--bg); color: var(--text); border: 1px solid var(--border); box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
        .inv-filters { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: nowrap; padding-bottom: 4px; overflow: visible; }
        .inv-filters-left, .inv-filters-right { display: flex; gap: 12px; align-items: center; flex-wrap: nowrap; position: relative; }
        
        .inv-btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 18px; border-radius: var(--radius-sm, 10px); font-size: 14px; font-weight: 700; cursor: pointer; border: 1px solid var(--border); background: var(--card-bg); color: var(--text); transition: all 0.2s; white-space: nowrap; }
        .inv-btn:hover { background: var(--bg); border-color: var(--text-muted); }
        .inv-btn-primary { background: var(--accent); color: white; border: none; box-shadow: 0 4px 12px rgba(15,107,220,0.2); }
        .inv-btn-primary:hover { transform: translateY(-1px); background: var(--accent); box-shadow: 0 6px 16px rgba(15,107,220,0.3); border-color: transparent; }
        
        /* Dropdowns */
        .inv-dropdown-menu { position: absolute; top: 100%; left: 0; margin-top: 8px; background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius-sm, 10px); box-shadow: 0 10px 30px rgba(0,0,0,0.1); width: 220px; z-index: 50; display: flex; flex-direction: column; overflow: hidden; padding: 6px; }
        .inv-dropdown-item { padding: 10px 14px; font-size: 14px; font-weight: 600; color: var(--text); cursor: pointer; border-radius: 6px; display: flex; align-items: center; justify-content: space-between; transition: background 0.15s; }
        .inv-dropdown-item:hover { background: var(--bg); color: var(--accent); }
        .inv-dropdown-item.active { background: var(--accent); color: white; }
        .inv-dropdown-item.danger-text:hover { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
        
        .inv-table-wrapper { overflow-x: auto; min-height: 300px; padding-bottom: 120px; }
        .inv-table { width: 100%; border-collapse: collapse; min-width: 600px; }
        .inv-table th { text-align: left; padding: 18px 24px; font-size: 13px; text-transform: uppercase; color: var(--text-muted); font-weight: 800; letter-spacing: 0.5px; border-bottom: 1px solid var(--border); background: var(--bg); }
        .inv-table td { padding: 20px 24px; border-bottom: 1px solid var(--border); vertical-align: middle; }
        .inv-table tr:hover td { background: var(--bg); }
        .inv-table tr:last-child td { border-bottom: none; }
        
        .inv-item-details { display: flex; flex-direction: column; gap: 4px; }
        .inv-item-name { font-size: 15px; font-weight: 800; color: var(--text); display: flex; align-items: center; gap: 8px; }
        .inv-item-category { font-size: 13px; color: var(--text-muted); font-weight: 600; }
        .inv-stock-wrap { display: flex; align-items: center; gap: 12px; font-size: 15px; font-weight: 800; color: var(--text); white-space: nowrap; }
        .inv-stock-dot { width: 8px; height: 8px; border-radius: 50%; }
        .inv-stock-line { width: 32px; height: 3px; background: var(--border); border-radius: 3px; }
        .dot-red { background: #ef4444; }
        .dot-yellow { background: #f59e0b; }
        .dot-green { background: #10b981; }
        .dot-gray { background: var(--border); }
        
        .inv-badge { display: inline-flex; align-items: center; padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 800; white-space: nowrap; }
        .badge-critical { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
        .badge-low { background: rgba(245, 158, 11, 0.1); color: #d97706; }
        .badge-instock { background: rgba(16, 185, 129, 0.1); color: #059669; }
        .badge-outofstock { color: #ef4444; padding: 0; background: transparent; }
        
        .inv-vendor { display: flex; flex-direction: column; font-size: 14px; color: var(--text-muted); font-weight: 700; white-space: normal; line-height: 1.4; }
        .inv-action-btn { color: var(--text-muted); background: none; border: none; cursor: pointer; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 8px; transition: all 0.2s; }
        .inv-action-btn:hover { background: var(--border); color: var(--text); }
        
        .inv-sidebar { display: flex; flex-direction: column; gap: 24px; }
        .inv-card { background: var(--card-bg); border-radius: var(--radius-card, 14px); border: 1px solid var(--border); padding: 24px; box-shadow: var(--shadow-card); }
        .inv-card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .inv-card-title { font-size: 20px; font-weight: 800; color: var(--text); }
        .inv-link { font-size: 14px; font-weight: 700; color: var(--accent); text-decoration: none; background: none; border: none; cursor: pointer; }
        .inv-link:hover { text-decoration: underline; }
        .inv-req-item { display: flex; justify-content: space-between; align-items: flex-start; padding: 16px 0; border-bottom: 1px solid var(--border); position: relative; padding-left: 16px; }
        .inv-req-item:last-child { border-bottom: none; padding-bottom: 0; }
        .inv-req-item::before { content: ''; position: absolute; left: 0; top: 20px; bottom: 20px; width: 4px; border-radius: 4px; }
        .inv-req-item.border-red::before { background: #ef4444; }
        .inv-req-item.border-red-solid::before { background: #ef4444; }
        .inv-req-item.border-yellow::before { background: #f59e0b; }
        
        .inv-req-info { display: flex; flex-direction: column; gap: 6px; padding-right: 12px; }
        .inv-req-name { font-size: 15px; font-weight: 800; color: var(--text); }
        .inv-req-desc { font-size: 13px; color: var(--text-muted); font-weight: 600; }
        .inv-req-desc-red { font-size: 13px; color: #ef4444; font-weight: 700; }
        .inv-btn-sm { background: var(--accent-light); color: var(--accent); border: none; border-radius: var(--radius-sm, 8px); padding: 8px 14px; font-size: 13px; font-weight: 800; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .inv-btn-sm:hover { background: var(--accent); color: white; }
        
        .inv-quick-action { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border: 1px solid var(--border); border-radius: 12px; margin-bottom: 12px; cursor: pointer; transition: all 0.2s; background: transparent; }
        .inv-quick-action:last-child { margin-bottom: 0; }
        .inv-quick-action:hover { background: var(--bg); border-color: #cbd5e1; }
        .inv-qa-left { display: flex; align-items: center; gap: 16px; }
        .inv-qa-icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
        .inv-qa-icon.blue { background: #eff6ff; color: #3b82f6; }
        .inv-qa-icon.yellow { background: #fffbeb; color: #f59e0b; }
        .inv-qa-icon.green { background: #ecfdf5; color: #10b981; }
        .inv-qa-text { font-size: 15px; font-weight: 800; color: var(--text); }
        
        /* "Add Item" Form Styles */
        .inv-add-form { display: grid; grid-template-columns: 2fr 1.2fr; gap: 24px; align-items: start; }
        .inv-add-main-fields { display: flex; flex-direction: column; gap: 24px; }
        .inv-form-card { background: var(--card-bg); border-radius: var(--radius-card, 14px); border: 1px solid var(--border); padding: 32px; box-shadow: var(--shadow-card); }
        .inv-form-card.small-padding { padding: 24px; margin-bottom: 24px; }
        
        .inv-form-header { margin-bottom: 24px; }
        .inv-form-title { font-size: 18px; font-weight: 800; color: var(--text); margin-bottom: 8px; display: block; }
        .inv-form-desc { font-size: 14px; color: var(--text-muted); font-weight: 600; }
        
        .inv-form-group { margin-bottom: 24px; }
        .inv-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
        
        .inv-label { display: flex; justify-content: space-between; font-size: 14px; font-weight: 700; color: var(--text); margin-bottom: 10px; }
        .inv-label-req { color: #ef4444; margin-left: 4px; }
        .inv-label-opt { color: var(--text-muted); font-weight: 600; font-size: 13px; }
        
        .inv-input, .inv-select, .inv-textarea { width: 100%; border: 1px solid var(--border); border-radius: var(--radius-sm, 10px); background: transparent; color: var(--text); font-size: 15px; font-weight: 600; font-family: inherit; transition: border-color 0.2s; outline: none; }
        .inv-input, .inv-select { padding: 14px 16px; height: 52px; }
        .inv-select.has-value { color: var(--text); }
        .inv-select { color: var(--text-muted); }
        .inv-textarea { padding: 16px; min-height: 120px; resize: vertical; }
        
        .inv-input:focus, .inv-select:focus, .inv-textarea:focus { border-color: var(--accent); }
        .inv-input::placeholder, .inv-textarea::placeholder { color: var(--text-muted); font-weight: 500; }
        
        .inv-upload-box { border: 2px dashed var(--border); border-radius: var(--radius-sm, 10px); padding: 40px 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; background: var(--bg); cursor: pointer; transition: all 0.2s; }
        .inv-upload-box:hover { border-color: var(--accent); background: var(--accent-light); }
        .inv-upload-icon { width: 44px; height: 44px; background: white; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: var(--text-muted); margin-bottom: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .inv-upload-text { font-size: 14px; font-weight: 800; color: var(--accent); margin-bottom: 6px; }
        .inv-upload-hint { font-size: 13px; color: var(--text-muted); font-weight: 600; }
        
        .inv-input-icon-wrapper { position: relative; display: flex; align-items: center; }
        .inv-input-icon-wrapper svg { position: absolute; color: var(--text-muted); width: 18px; height: 18px; right: 16px; }
        
        .inv-input-symbol { position: absolute; left: 16px; font-size: 15px; font-weight: 700; color: var(--text-muted); }
        .inv-input-with-symbol { padding-left: 32px; }
        
        .inv-toggle-wrapper { display: flex; justify-content: space-between; align-items: center; }
        .inv-toggle-info { display: flex; flex-direction: column; gap: 4px; }
        
        .inv-btn-ghost { background: transparent; color: var(--text); border: 1px solid transparent; font-weight: 700; font-size: 15px;}
        .inv-btn-ghost:hover { background: var(--bg); border: 1px solid var(--border); }
        
        /* Responsive Media Queries */
        @media (max-width: 1280px) {
          .inv-metrics { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 1024px) {
          .inv-main, .inv-add-form { grid-template-columns: 1fr; }
          .inv-container { padding: 24px; }
        }
        @media (max-width: 768px) {
          .inv-metrics { grid-template-columns: 1fr; }
          .inv-form-row { grid-template-columns: 1fr; }
          .inv-top-bar { flex-direction: column; align-items: stretch; }
          .inv-search { max-width: none; }
          .inv-header { flex-direction: column; align-items: stretch; }
          .inv-header-right { justify-content: space-between; width: 100%; }
          .inv-filters, .inv-filters-left, .inv-filters-right { flex-wrap: wrap; }
        }
      `}</style>
      
      {/* Dynamic Header */}
      {view === 'list' ? (
        <div className="db-header" style={{ marginBottom: 24 }}>
          <div className="db-header-left">
            <h1 className="db-title">Inventory Management</h1>
            <div className="db-online-badge">
              <span className="db-online-dot" />
              Online & Synced
            </div>
          </div>
          <div className="db-header-right">
            <div className="db-dropdown-container">
              <button className="db-bell-btn" type="button" aria-label="Notifications">
                <Bell size={20} />
              </button>
            </div>
            <div className="db-dropdown-container">
              <div className="db-user-pill">
                <div className="db-user-avatar">SJ</div>
                <div className="db-user-info">
                  <div className="db-user-name">Sarah Jenkins</div>
                  <div className="db-user-role">Manager</div>
                </div>
                <ChevronDown size={16} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="inv-top-bar">
          <button className="inv-btn inv-btn-ghost" style={{ padding: 0 }} onClick={handleDiscard}>
            <ArrowLeft size={20} style={{ marginRight: 6 }}/> Back to Inventory
          </button>
          <div className="inv-filters-left" style={{ alignItems: 'center' }}>
            <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--text)', marginRight: 16, cursor: 'pointer' }} onClick={handleDiscard}>Discard</span>
            <button className="inv-btn" style={{ background: 'var(--bg)', borderColor: 'transparent' }} onClick={() => handleSaveItem(true)}>Save as Draft</button>
            <button className="inv-btn inv-btn-primary" onClick={() => handleSaveItem(false)}>
              <Check size={18} /> Save Item
            </button>
          </div>
        </div>
      )}

      {view === 'add' && (
        <h1 className="inv-title" style={{ marginBottom: 24, fontSize: 26 }}>
          {editingId ? 'Edit Item' : 'Add New Item'}
        </h1>
      )}

      {/* Tabs - Only show in list view */}
      {view === 'list' && (
        <div className="inv-tabs">
          {['Stock Overview', 'Purchase Entry', 'Vendors', 'Wastage Tracker', 'Consumption Reports'].map(tab => (
            <div 
              key={tab} 
              className={`inv-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </div>
          ))}
        </div>
      )}

      {/* Main Content */}
      {view === 'list' ? (
        activeTab === 'Stock Overview' ? (
        <>
          <div className="inv-metrics">
            <div className="inv-metric-card">
              <div className="inv-metric-icon blue">
                <Package size={24} />
              </div>
              <div className="inv-metric-content">
                <div className="inv-metric-label">Total SKU Items</div>
                <div className="inv-metric-value">{items.length}</div>
                <div className="inv-metric-trend green">
                  <ArrowUpRight size={16} /> Data synchronized
                </div>
              </div>
            </div>
            <div className="inv-metric-card">
              <div className="inv-metric-icon red">
                <AlertTriangle size={24} />
              </div>
              <div className="inv-metric-content">
                <div className="inv-metric-label">Low Stock Alerts</div>
                <div className="inv-metric-value">{items.filter(i => i.status === 'Low Stock' || i.status === 'Critical' || i.status === 'Out of Stock').length}</div>
                <div className="inv-metric-trend red">
                  <ArrowUpRight size={16} /> Needs attention
                </div>
              </div>
            </div>
            <div className="inv-metric-card">
              <div className="inv-metric-icon green">
                <Wallet size={24} />
              </div>
              <div className="inv-metric-content">
                <div className="inv-metric-label">Total Inventory Value</div>
                <div className="inv-metric-value">$14,250</div>
                <div className="inv-metric-trend green">
                  <ArrowDownRight size={16} /> -2.4% vs last week
                </div>
              </div>
            </div>
            <div className="inv-metric-card">
              <div className="inv-metric-icon yellow">
                <Trash2 size={24} />
              </div>
              <div className="inv-metric-content">
                <div className="inv-metric-label">Today's Wastage</div>
                <div className="inv-metric-value">$32.50</div>
                <div className="inv-metric-trend gray">
                  <Minus size={16} /> 2 items reported
                </div>
              </div>
            </div>
          </div>

          <div className="inv-main">
            <div className="inv-table-section">
              <div className="inv-table-header">
                <div className="inv-subtabs">
                  {['Raw Materials', 'Finished Goods', 'Packaging'].map((tab) => (
                    <button 
                      key={tab}
                      className={`inv-subtab ${activeSubtab === tab ? 'active' : ''}`}
                      onClick={() => setActiveSubtab(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <div className="inv-filters">
                  <div className="inv-filters-left">
                    <div className="inv-search" style={{ marginBottom: 0 }}>
                      <Search size={18} color="var(--text-muted)" />
                      <input 
                        type="text" 
                        placeholder="Search items, categories, or vendors..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    
                    {/* Category Dropdown */}
                    <div style={{ position: 'relative' }} ref={catRef}>
                      <button className="inv-btn" onClick={() => setIsCategoryOpen(!isCategoryOpen)}>
                        <Filter size={16} /> Category: {selectedCategory} <ChevronDown size={14} style={{ marginLeft: 4 }} />
                      </button>
                      {isCategoryOpen && (
                        <div className="inv-dropdown-menu">
                          {availableCategories.map(cat => (
                            <div 
                              key={cat} 
                              className={`inv-dropdown-item ${selectedCategory === cat ? 'active' : ''}`}
                              onClick={() => { setSelectedCategory(cat); setIsCategoryOpen(false); }}
                            >
                              {cat}
                              {selectedCategory === cat && <Check size={14} />}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    {/* Status / More Filters Dropdown */}
                    <div style={{ position: 'relative' }} ref={statRef}>
                      <button className="inv-btn" onClick={() => setIsStatusOpen(!isStatusOpen)}>
                        <SlidersHorizontal size={16} /> {selectedStatus === 'All' ? 'More Filters' : `Status: ${selectedStatus}`}
                      </button>
                      {isStatusOpen && (
                        <div className="inv-dropdown-menu">
                          {['All', 'Requires Action', 'In Stock', 'Adequate', 'Low Stock', 'Critical', 'Out of Stock'].map(stat => (
                            <div 
                              key={stat} 
                              className={`inv-dropdown-item ${selectedStatus === stat ? 'active' : ''}`}
                              onClick={() => { setSelectedStatus(stat); setIsStatusOpen(false); }}
                            >
                              {stat}
                              {selectedStatus === stat && <Check size={14} />}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="inv-filters-right">
                    <button className="inv-btn" onClick={handleExportCSV}>
                      <Download size={16} /> Export CSV
                    </button>
                    <button className="inv-btn inv-btn-primary" onClick={() => { setEditingId(null); setView('add'); }}>
                      <Plus size={16} /> Add Item
                    </button>
                  </div>
                </div>
              </div>
              <div className="inv-table-wrapper">
                <table className="inv-table">
                  <thead>
                    <tr>
                      <th>ITEM DETAILS</th>
                      <th>CURRENT STOCK</th>
                      <th>STATUS</th>
                      <th>PREFERRED VENDOR</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.length === 0 ? (
                      <tr>
                         <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '60px', fontWeight: 600 }}>No items match your active filters.</td>
                      </tr>
                    ) : (
                      filteredItems.map(item => (
                        <tr key={item.id} style={{ opacity: item.active === false ? 0.6 : 1 }}>
                          <td>
                            <div className="inv-item-details">
                              <span className="inv-item-name">
                                {item.name} {item.active === false && <span style={{ fontSize: 11, background: 'var(--border)', padding: '2px 6px', borderRadius: 4, marginLeft: 6 }}>Draft</span>}
                              </span>
                              <span className="inv-item-category">{item.category}</span>
                            </div>
                          </td>
                          <td>
                            <div className="inv-stock-wrap">
                              {item.stock} {item.unit} <div className="inv-stock-line"></div> <div className={`inv-stock-dot ${getDotClass(item.status)}`}></div>
                            </div>
                          </td>
                          <td><span className={`inv-badge ${getStatusColorClass(item.status)}`}>{item.status}</span></td>
                          <td>
                            <div className="inv-vendor">
                              {item.vendor}
                            </div>
                          </td>
                          <td style={{ position: 'relative' }}>
                            <button 
                              className="inv-action-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenActionId(openActionId === item.id ? null : item.id);
                              }}
                            >
                              <MoreHorizontal size={20} />
                            </button>
                            {/* Actions Dropdown */}
                            {openActionId === item.id && (
                              <div 
                                ref={actionMenuRef}
                                className="inv-dropdown-menu" 
                                style={{ right: 36, top: '50%', left: 'auto', marginTop: '-10px', width: 180 }}
                              >
                                <div className="inv-dropdown-item" onClick={() => handleEditItem(item)}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <Edit2 size={14} /> Edit Item details
                                  </div>
                                </div>
                                <div className="inv-dropdown-item" onClick={() => { 
                                  setStockUpdateItem(item); 
                                  setNewStockCount(item.stock.toString()); 
                                  setOpenActionId(null); 
                                }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <PackagePlus size={14} /> Update Stock count
                                  </div>
                                </div>
                                <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }}></div>
                                <div className="inv-dropdown-item danger-text" style={{ color: '#ef4444' }} onClick={() => handleDeleteItem(item.id)}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <Trash size={14} /> Delete this item
                                  </div>
                                </div>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="inv-sidebar">
              <div className="inv-card">
                <div className="inv-card-header">
                  <span className="inv-card-title">Requires Action</span>
                  <button className="inv-link" onClick={() => { setSelectedStatus('Requires Action'); window.scrollTo({ top: 400, behavior: 'smooth' }); }}>View All</button>
                </div>
                <div className="inv-req-list">
                  {items.filter(i => i.status === 'Critical' || i.status === 'Out of Stock' || i.status === 'Low Stock').slice(0, 3).map((item, idx) => (
                    <div key={item.id} className={`inv-req-item ${item.status === 'Out of Stock' ? 'border-red-solid' : item.status === 'Critical' ? 'border-red' : 'border-yellow'}`}>
                      <div className="inv-req-info">
                        <span className="inv-req-name">{item.name}</span>
                        {item.status === 'Out of Stock' ? (
                          <span className="inv-req-desc-red">Out of stock</span>
                        ) : (
                          <span className="inv-req-desc">Stock: {item.stock} {item.unit} (Min: {item.minStock} {item.unit})</span>
                        )}
                      </div>
                      <button className="inv-btn-sm" onClick={() => alert(`Ordering more ${item.name}...`)}>Order</button>
                    </div>
                  ))}
                  {items.filter(i => i.status === 'Critical' || i.status === 'Out of Stock' || i.status === 'Low Stock').length === 0 && (
                     <div style={{ color: 'var(--text-muted)', fontSize: 13, fontWeight: 600, padding: '10px 0' }}>All clear! No items require immediate action.</div>
                  )}
                </div>
              </div>
              
              <div className="inv-card">
                <div className="inv-card-header">
                  <span className="inv-card-title">Quick Actions</span>
                </div>
                <div className="inv-quick-actions-list">
                  {/* Dummy Buttons */}
                  <div className="inv-quick-action" style={{ cursor: 'default' }}>
                    <div className="inv-qa-left">
                      <div className="inv-qa-icon blue"><RefreshCw size={20} strokeWidth={2.4} /></div>
                      <span className="inv-qa-text">New Purchase Entry</span>
                    </div>
                    <ChevronDown size={18} className="inv-qa-chevron" style={{transform: 'rotate(-90deg)', color: '#475569'}} strokeWidth={2.5} />
                  </div>
                  <div className="inv-quick-action" style={{ cursor: 'default' }}>
                    <div className="inv-qa-left">
                      <div className="inv-qa-icon yellow"><Trash2 size={20} strokeWidth={2.4} /></div>
                      <span className="inv-qa-text">Record Wastage</span>
                    </div>
                    <ChevronDown size={18} className="inv-qa-chevron" style={{transform: 'rotate(-90deg)', color: '#475569'}} strokeWidth={2.5} />
                  </div>
                  {/* Functional Button */}
                  <div className="inv-quick-action" onClick={() => { setEditingId(null); setView('add'); }}>
                    <div className="inv-qa-left">
                      <div className="inv-qa-icon green"><Plus size={20} strokeWidth={2.4} /></div>
                      <span className="inv-qa-text">Add New Item</span>
                    </div>
                    <ChevronDown size={18} className="inv-qa-chevron" style={{transform: 'rotate(-90deg)', color: '#475569'}} strokeWidth={2.5} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', background: 'var(--card-bg)', borderRadius: 'var(--radius-card, 14px)', border: '1px solid var(--border)' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
              {activeTab === 'Purchase Entry' && <RefreshCw size={36} color="var(--accent)" />}
              {activeTab === 'Vendors' && <Package size={36} color="var(--accent)" />}
              {activeTab === 'Wastage Tracker' && <Trash2 size={36} color="var(--accent)" />}
              {activeTab === 'Consumption Reports' && <Wallet size={36} color="var(--accent)" />}
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 12 }}>{activeTab}</h2>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', fontWeight: 600, maxWidth: 400, textAlign: 'center', marginBottom: 32, lineHeight: 1.5 }}>
              This module is currently being developed. It will allow you to securely access all the dedicated tools, metrics, and data streams associated with {activeTab.toLowerCase()}.
            </p>
            <button className="inv-btn inv-btn-primary" onClick={() => setActiveTab('Stock Overview')}>
              <ArrowLeft size={16} /> Return to Stock Overview
            </button>
          </div>
        )
      ) : (
        /* ADD/EDIT ITEM VIEW */
        <div className="inv-add-form">
          <div className="inv-add-main-fields">
            <div className="inv-form-card">
              <div className="inv-form-header">
                <span className="inv-form-title">Basic Information</span>
                <span className="inv-form-desc">Details used to identify the item in the system and POS.</span>
              </div>
              
              <div className="inv-form-group">
                <div className="inv-label">Item Name <span className="inv-label-req">*</span></div>
                <input 
                  type="text" 
                  className="inv-input" 
                  placeholder="e.g., Organic Tomatoes" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              
              <div className="inv-form-row">
                <div>
                  <div className="inv-label">Category <span className="inv-label-req">*</span></div>
                  <select 
                    className={`inv-select ${formData.category ? 'has-value' : ''}`}
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="" disabled>Select category...</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Meat & Poultry">Meat & Poultry</option>
                    <option value="Dairy">Dairy</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Condiments">Condiments</option>
                  </select>
                </div>
                <div>
                  <div className="inv-label">Item Type</div>
                  <select 
                    className="inv-select has-value"
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value})}
                  >
                    <option value="Raw Material">Raw Material</option>
                    <option value="Finished Goods">Finished Goods</option>
                    <option value="Packaging">Packaging</option>
                  </select>
                </div>
              </div>
              
              <div className="inv-form-group" style={{ marginBottom: 0 }}>
                <div className="inv-label">Description <span className="inv-label-opt">Optional</span></div>
                <textarea 
                  className="inv-textarea" 
                  placeholder="Add details about origin, quality, or usage instructions..."
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                ></textarea>
              </div>
            </div>

            <div className="inv-form-card">
              <div className="inv-form-header">
                <span className="inv-form-title">Inventory Tracking</span>
                <span className="inv-form-desc">Set up how this item is counted and alerted.</span>
              </div>
              
              <div className="inv-form-row">
                <div>
                  <div className="inv-label">Unit of Measurement <span className="inv-label-req">*</span></div>
                  <select 
                    className="inv-select has-value"
                    value={formData.unit}
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                  >
                    <option value="Kilograms (kg)">Kilograms (kg)</option>
                    <option value="Liters (L)">Liters (L)</option>
                    <option value="Units">Units</option>
                    <option value="Grams (g)">Grams (g)</option>
                  </select>
                </div>
                <div>
                  <div className="inv-label">SKU / Barcode <span className="inv-label-opt">Optional</span></div>
                  <input 
                    type="text" 
                    className="inv-input" 
                    placeholder="Scan or type code" 
                    value={formData.sku}
                    onChange={e => setFormData({...formData, sku: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="inv-form-row" style={{ marginBottom: 0 }}>
                <div>
                  <div className="inv-label">Initial Stock <span className="inv-label-req">*</span></div>
                  <input 
                    type="number" 
                    className="inv-input" 
                    placeholder="0.00" 
                    value={formData.initialStock}
                    onChange={e => setFormData({...formData, initialStock: e.target.value})}
                  />
                </div>
                <div>
                  <div className="inv-label">Low Stock Alert At <span className="inv-label-req">*</span></div>
                  <input 
                    type="number" 
                    className="inv-input" 
                    placeholder="10.00" 
                    value={formData.lowStockAlert}
                    onChange={e => setFormData({...formData, lowStockAlert: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="inv-add-sidebar">
            <div className="inv-form-card small-padding">
              <div className="inv-form-title" style={{ fontSize: 16, marginBottom: 16 }}>Item Image</div>
              <div 
                className="inv-upload-box" 
                onClick={() => fileInputRef.current?.click()}
                style={{ padding: formData.image ? '8px' : '40px 24px' }}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  style={{ display: 'none' }} 
                />
                {formData.image ? (
                  <img src={formData.image} alt="Uploaded Item" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 'var(--radius-sm, 8px)' }} />
                ) : (
                  <>
                    <div className="inv-upload-icon">
                      <ImageIcon size={20} />
                    </div>
                    <span className="inv-upload-text">Click to upload image</span>
                    <span className="inv-upload-hint">SVG, PNG, JPG or GIF (max. 2MB)</span>
                  </>
                )}
              </div>
            </div>

            <div className="inv-form-card small-padding">
              <div className="inv-form-title" style={{ fontSize: 16, marginBottom: 16 }}>Purchasing Details</div>
              
              <div className="inv-form-group">
                <div className="inv-label">Preferred Vendor</div>
                <div className="inv-input-icon-wrapper">
                  <input 
                    type="text" 
                    className="inv-input" 
                    placeholder="Search vendors..." 
                    value={formData.vendor}
                    onChange={e => setFormData({...formData, vendor: e.target.value})}
                    style={{ paddingRight: 40 }}
                  />
                  <Search size={18} color="var(--text-muted)" />
                </div>
              </div>
              
              <div className="inv-form-group" style={{ marginBottom: 0 }}>
                <div className="inv-label">Cost per Unit</div>
                <div className="inv-input-icon-wrapper">
                  <span className="inv-input-symbol">$</span>
                  <input 
                    type="number" 
                    className="inv-input inv-input-with-symbol" 
                    placeholder="0.00" 
                    value={formData.cost}
                    onChange={e => setFormData({...formData, cost: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="inv-form-card small-padding" style={{ marginBottom: 0 }}>
              <div className="inv-form-title" style={{ fontSize: 16, marginBottom: 16 }}>Status & Visibility</div>
              <div className="inv-toggle-wrapper">
                <div className="inv-toggle-info">
                  <span className="inv-profile-name" style={{ fontSize: 15 }}>Active Item</span>
                  <span className="inv-profile-role" style={{ fontSize: 13, marginTop: 2 }}>Item can be used in orders</span>
                </div>
                <div 
                  style={{ color: formData.active ? 'var(--accent)' : 'var(--border)', cursor: 'pointer', transition: 'color 0.2s' }}
                  onClick={() => setFormData({...formData, active: !formData.active})}
                >
                  <ToggleRight size={48} fill={formData.active ? 'var(--accent)' : 'transparent'} color={formData.active ? 'white' : 'currentColor'} strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Update Stock Modal */}
      {stockUpdateItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(2px)' }}>
          <div style={{ background: 'var(--card-bg)', width: 440, borderRadius: 'var(--radius-card, 14px)', padding: 32, boxShadow: '0 20px 40px rgba(0,0,0,0.15)', border: '1px solid var(--border)' }}>
            <h2 style={{ margin: '0 0 8px 0', fontSize: 24, fontWeight: 800, color: 'var(--text)' }}>Update Stock</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: '0 0 24px 0', fontWeight: 600 }}>Adjusting stock for <b style={{color: 'var(--text)'}}>{stockUpdateItem.name}</b></p>
            
            <div style={{ marginBottom: 24, background: 'var(--bg)', padding: 16, borderRadius: 'var(--radius-sm, 10px)', border: '1px solid var(--border)' }}>
              <div className="inv-label" style={{ marginBottom: 12 }}>Current Stock: <span style={{ fontWeight: 800, color: 'var(--text)', marginLeft: 8 }}>{stockUpdateItem.stock} {stockUpdateItem.unit}</span></div>
              <div className="inv-label" style={{ marginTop: 16, marginBottom: 8 }}>New Stock Level</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input 
                  type="number" 
                  className="inv-input" 
                  value={newStockCount}
                  onChange={(e) => setNewStockCount(e.target.value)}
                  style={{ flex: 1, height: 48, background: 'var(--card-bg)' }}
                />
                <span style={{ fontWeight: 700, color: 'var(--text-muted)', width: 60 }}>{stockUpdateItem.unit}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button className="inv-btn" style={{ flex: 1, padding: 8 }} onClick={() => setNewStockCount((parseFloat(newStockCount || '0') + 1).toString())}>+1</button>
                <button className="inv-btn" style={{ flex: 1, padding: 8 }} onClick={() => setNewStockCount((parseFloat(newStockCount || '0') + 10).toString())}>+10</button>
                <button className="inv-btn" style={{ flex: 1, padding: 8 }} onClick={() => setNewStockCount((parseFloat(newStockCount || '0') - 1).toString())}>-1</button>
                <button className="inv-btn" style={{ flex: 1, padding: 8 }} onClick={() => setNewStockCount((parseFloat(newStockCount || '0') - 10).toString())}>-10</button>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="inv-btn" onClick={() => setStockUpdateItem(null)}>Cancel</button>
              <button className="inv-btn inv-btn-primary" onClick={() => {
                const stockNum = parseFloat(newStockCount);
                if(isNaN(stockNum) || stockNum < 0) return alert('Please enter a valid positive number.');
                
                const minStockNum = stockUpdateItem.minStock;
                let status = 'In Stock';
                if (stockNum === 0) status = 'Out of Stock';
                else if (stockNum < minStockNum) {
                  status = stockNum < minStockNum / 2 ? 'Critical' : 'Low Stock';
                } else {
                  status = 'Adequate';
                }
                
                setItems(items.map(i => i.id === stockUpdateItem.id ? { ...i, stock: stockNum, status: status as any } : i));
                setStockUpdateItem(null);
              }}>
                 Confirm Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
