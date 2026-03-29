import React, { useState, useRef } from 'react'
import { useTheme } from '../layouts/DashboardLayout'
import { Pencil } from 'lucide-react'

interface Category {
  id: number
  name: string
  description: string
  image: string | null
  itemCount: number
  active: boolean
}

interface FoodItem {
  id: number
  name: string
  price: number
  status: 'ACTIVE' | 'INACTIVE'
  image: string
}

const SEED: Category[] = [
  { id: 1, name: 'Starters',    description: 'Appetizers & finger foods', image: '/starters.png',   itemCount: 12, active: true },
  { id: 2, name: 'Main Course', description: 'Hearty entrees & signature dishes', image: '/main.png',        itemCount: 24, active: true },
  { id: 3, name: 'Beverages',   description: 'Refreshing hot & cold drinks', image: '/beverages.png',   itemCount: 18, active: true },
  { id: 4, name: 'Desserts',    description: 'Sweet treats & pastries', image: '/desserts.png',    itemCount: 9,  active: true },
  { id: 5, name: 'Grills',      description: 'BBQ meats & smoked specials', image: '/grills.png',      itemCount: 15, active: false },
  { id: 6, name: 'Soups',       description: 'Warm, comforting bowls', image: '/soups.png',       itemCount: 7,  active: true },
]

// Mock food items per category
const FOOD_ITEMS: Record<string, FoodItem[]> = {
  Starters: [
    { id: 101, name: 'Caesar Salad', price: 8.99, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/salad?lock=1' },
    { id: 102, name: 'Paneer Tikka', price: 9.99, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/indian,appetizer?lock=2' },
    { id: 103, name: 'Spring Rolls', price: 6.49, status: 'INACTIVE', image: 'https://loremflickr.com/80/80/springroll?lock=3' },
  ],
  'Main Course': [
    { id: 201, name: 'Butter Chicken', price: 14.99, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/chicken,curry?lock=10' },
    { id: 202, name: 'Veg Biryani', price: 11.99, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/biryani?lock=11' },
    { id: 203, name: 'Pasta Arrabiata', price: 13.49, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/pasta?lock=12' },
  ],
  Beverages: [
    { id: 301, name: 'Mango Lassi', price: 4.49, status: 'INACTIVE', image: 'https://loremflickr.com/80/80/mango,drink?lock=20' },
    { id: 302, name: 'Iced Coffee', price: 3.99, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/coffee?lock=21' },
  ],
  Desserts: [
    { id: 401, name: 'Chocolate Lava Cake', price: 6.99, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/chocolate,cake?lock=30' },
    { id: 402, name: 'Blueberry Cheesecake', price: 7.99, status: 'INACTIVE', image: 'https://loremflickr.com/80/80/cheesecake?lock=31' },
  ],
  Grills: [
    { id: 501, name: 'BBQ Ribeye Steak', price: 24.99, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/steak?lock=40' },
    { id: 502, name: 'Grilled Chicken', price: 18.99, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/grilled,chicken?lock=41' },
  ],
  Soups: [
    { id: 601, name: 'Tom Yum Soup', price: 7.49, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/soup?lock=50' },
    { id: 602, name: 'French Onion Soup', price: 6.99, status: 'ACTIVE', image: 'https://loremflickr.com/80/80/onion,soup?lock=51' },
  ],
}

const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
)
const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
)
const IcoSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
)
const IcoPlus = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)
const IcoClose = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)
const IcoUpload = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
  </svg>
)
const IcoGrid = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
)
const IcoList = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
)
const IcoArrowLeft = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
  </svg>
)

interface ModalProps {
  mode: 'add' | 'edit'
  initial?: Category
  onSave: (name: string, description: string, image: string | null, itemCount: number) => void
  onClose: () => void
}

const MAX_ITEMS = 100

const CategoryModal: React.FC<ModalProps> = ({ mode, initial, onSave, onClose }) => {
  const [name, setName]               = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [image, setImage]             = useState<string | null>(initial?.image ?? null)
  const [itemCount, setItemCount]     = useState<number>(initial?.itemCount ?? 0)
  const [err, setErr]                 = useState('')
  const fileRef                       = useRef<HTMLInputElement>(null)

  const readFile = (file: File) => {
    const r = new FileReader()
    r.onload = () => setImage(r.result as string)
    r.readAsDataURL(file)
  }

  const handleSave = () => {
    if (!name.trim()) { setErr('Category name is required.'); return }
    onSave(name.trim(), description.trim(), image, itemCount)
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h3>{mode === 'add' ? '+ Add Category' : 'Edit Category'}</h3>
          <button className="modal-close" onClick={onClose}><IcoClose /></button>
        </div>
        <div className="modal-body">
          <div className="form-field">
            <label>Category Name *</label>
            <input
              type="text"
              placeholder="e.g. Starters..."
              value={name}
              onChange={e => { setName(e.target.value); setErr('') }}
            />
            {err && <span style={{ fontSize: 11, color: '#e11d48' }}>{err}</span>}
          </div>
          <div className="form-field">
            <label>Description</label>
            <input
              type="text"
              placeholder="e.g. Appetizers & finger foods"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>Number of Items</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder={`0 – ${MAX_ITEMS}`}
              value={itemCount === 0 ? '' : itemCount}
              onChange={e => {
                const v = parseInt(e.target.value)
                if (e.target.value === '') { setItemCount(0); return }
                if (!isNaN(v) && v >= 0) setItemCount(Math.min(v, MAX_ITEMS))
              }}
            />
          </div>
          <div className="form-field">
            <label>Category Image</label>
            {image ? (
              <div className="img-preview-wrap">
                <img src={image} alt="preview" className="img-preview" />
                <button className="img-remove-btn" onClick={() => setImage(null)}>✕</button>
              </div>
            ) : (
              <div className="img-upload-area" onClick={() => fileRef.current?.click()}>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={e => { const f = e.target.files?.[0]; if (f) readFile(f) }}
                />
                <IcoUpload />
                <div className="img-upload-text">Click to upload</div>
              </div>
            )}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSave}>
            {mode === 'add' ? 'Add Category' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}

let _nextId = SEED.length + 1

const Categories: React.FC = () => {
  const { isDark, toggleTheme } = useTheme()
  const [categories, setCategories] = useState<Category[]>(SEED)
  const [search, setSearch]         = useState('')
  const [showAdd, setShowAdd]       = useState(false)
  const [editCat, setEditCat]       = useState<Category | null>(null)
  const [viewMode, setViewMode]     = useState<'cards' | 'table'>('cards')
  const [selectedCat, setSelectedCat] = useState<Category | null>(null)

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.description.toLowerCase().includes(search.toLowerCase())
  )

  const handleAdd = (name: string, description: string, image: string | null, itemCount: number) => {
    setCategories(p => [...p, { id: _nextId++, name, description, image, itemCount, active: true }])
    setShowAdd(false)
  }

  const handleEdit = (name: string, description: string, image: string | null, itemCount: number) => {
    if (!editCat) return
    setCategories(p => p.map(c => c.id === editCat.id ? { ...c, name, description, image, itemCount } : c))
    setEditCat(null)
  }

  const toggleActive = (id: number) => {
    setCategories(p => p.map(c => c.id === id ? { ...c, active: !c.active } : c))
  }

  // Foods to show for selected category
  const catFoods = selectedCat ? (FOOD_ITEMS[selectedCat.name] ?? []) : []

  return (
    <div className="categories-page">
      {/* ── Navigation Bar ── */}
      <nav className="categories-navbar">
        <div className="page-header-left">
          {selectedCat ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                className="cat-back-btn"
                onClick={() => setSelectedCat(null)}
                title="Back to categories"
              >
                <IcoArrowLeft />
              </button>
              <div>
                <h1>{selectedCat.name}</h1>
                <div className="page-sub">{catFoods.length} products in this category</div>
              </div>
            </div>
          ) : (
            <div>
              <h1 style={{fontSize: 26, margin: 0, fontWeight: 800, marginTop: -4}}>Categories</h1>
              <div className="page-sub" style={{marginTop: 4, fontWeight: 600}}>
                {categories.length} {categories.length === 1 ? 'category' : 'categories'}
              </div>
            </div>
          )}
        </div>

        {!selectedCat && (
          <div className="page-header-actions">
            <div className="search-bar">
              <IcoSearch />
              <input
                placeholder="Search..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <button className="theme-toggle-btn inline" onClick={toggleTheme} title="Toggle Theme">
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>

            <button className="btn-primary" onClick={() => setShowAdd(true)}>
              <IcoPlus /> Add Category
            </button>
          </div>
        )}
      </nav>

      {/* ── Category Food Products Panel ── */}
      {selectedCat ? (
        <div className="cat-products-panel">
          {catFoods.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🍽️</div>
              <h3>No products in {selectedCat.name}</h3>
            </div>
          ) : (
            <div className="cat-products-grid">
              {catFoods.map(item => (
                <div key={item.id} className="cat-product-card">
                  <div className="cat-product-img-wrap">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="cat-product-info">
                    <div className="cat-product-name">{item.name}</div>
                    <div className="cat-product-price">${item.price.toFixed(2)}</div>
                    <span className={`cat-product-status ${item.status === 'ACTIVE' ? 'active' : 'inactive'}`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* ── View Toggle Row ── */}
          <div className="view-actions-row">
            <div className="view-toggle-group">
              <button
                className={`view-toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
                title="Card View"
              >
                <IcoGrid />
              </button>
              <button
                className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Table View"
              >
                <IcoList />
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📂</div>
              <h3>No categories found</h3>
            </div>
          ) : viewMode === 'cards' ? (
            /* ── Card View ── */
            <div className="category-grid">
              {filtered.map(cat => (
                <div
                  key={cat.id}
                  className="category-card"
                  onClick={() => setSelectedCat(cat)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="card-image-wrap">
                    {cat.image ? (
                      <img src={cat.image} alt={cat.name} />
                    ) : (
                      <div className="card-image-placeholder">No Image</div>
                    )}
                  </div>
                  <div className="card-content">
                    <div className="card-header">
                      <div>
                        <h3 className="card-name">{cat.name}</h3>
                        <div className="card-description">{cat.description || 'No description provided'}</div>
                      </div>
                      <div className="card-actions">
                        <button
                          className="btn-card-edit"
                          onClick={e => { e.stopPropagation(); setEditCat(cat) }}
                          title="Edit"
                        >
                          <Pencil size={15} strokeWidth={2.2} />
                        </button>
                      </div>
                    </div>
                    <div className="card-stats">
                      <span className="card-item-count">{cat.itemCount} ITEMS</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* ── Table View ── */
            <div className="table-container">
              <table className="category-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Image</th>
                    <th>Description</th>
                    <th>Items</th>
                    <th style={{ textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(cat => (
                    <tr key={cat.id}>
                      <td>
                        <span
                          className="table-name"
                          style={{ cursor: 'pointer' }}
                          onClick={() => setSelectedCat(cat)}
                        >
                          {cat.name}
                        </span>
                      </td>
                      <td>
                        <div
                          className="table-img"
                          style={{ cursor: 'pointer' }}
                          onClick={() => setSelectedCat(cat)}
                        >
                          {cat.image
                            ? <img src={cat.image} alt={cat.name} />
                            : <div style={{ fontSize: 10, color: '#94a3b8' }}>N/A</div>
                          }
                        </div>
                      </td>
                      <td><span className="table-id">{cat.description}</span></td>
                      <td><span className="table-badge">{cat.itemCount} ITEMS</span></td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button
                            className={`cat-status-toggle ${cat.active ? 'active' : 'inactive'}`}
                            onClick={(e) => { e.stopPropagation(); toggleActive(cat.id); }}
                            title={cat.active ? 'Mark as Inactive' : 'Mark as Active'}
                          >
                            <span className="cat-status-dot" />
                            {cat.active ? 'Active' : 'Inactive'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {showAdd  && <CategoryModal mode="add"  onSave={handleAdd}  onClose={() => setShowAdd(false)} />}
      {editCat  && <CategoryModal mode="edit" initial={editCat}   onSave={handleEdit} onClose={() => setEditCat(null)} />}
    </div>
  )
}

export default Categories
