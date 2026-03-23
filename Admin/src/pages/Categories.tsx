import React, { useState, useRef } from 'react'
import { useTheme } from '../layouts/DashboardLayout'

interface Category {
  id: number
  name: string
  image: string | null
  itemCount: number
}

const SEED: Category[] = [
  { id: 1, name: 'Starters',     image: '/starters.png', itemCount: 12 },
  { id: 2, name: 'Main Course',  image: '/main.png',     itemCount: 24 },
  { id: 3, name: 'Beverages',    image: '/beverages.png', itemCount: 18 },
  { id: 4, name: 'Desserts',     image: '/desserts.png',  itemCount: 9  },
  { id: 5, name: 'Grills',       image: '/grills.png',    itemCount: 15 },
  { id: 6, name: 'Soups',        image: '/soups.png',     itemCount: 7  },
]

const MAX_ITEMS = 100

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
const IcoEdit = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
)
const IcoTrash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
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

interface ModalProps {
  mode: 'add' | 'edit'
  initial?: Category
  onSave: (name: string, image: string | null, itemCount: number) => void
  onClose: () => void
}

const CategoryModal: React.FC<ModalProps> = ({ mode, initial, onSave, onClose }) => {
  const [name, setName]           = useState(initial?.name ?? '')
  const [image, setImage]         = useState<string | null>(initial?.image ?? null)
  const [itemCount, setItemCount] = useState<number>(initial?.itemCount ?? 0)
  const [err, setErr]             = useState('')
  const fileRef                   = useRef<HTMLInputElement>(null)

  const readFile = (file: File) => {
    const r = new FileReader()
    r.onload = () => setImage(r.result as string)
    r.readAsDataURL(file)
  }

  const handleSave = () => {
    if (!name.trim()) { setErr('Category name is required.'); return }
    onSave(name.trim(), image, itemCount)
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

const ConfirmDelete: React.FC<{
  name: string
  onConfirm: () => void
  onCancel: () => void
}> = ({ name, onConfirm, onCancel }) => (
  <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
    <div className="modal-box confirm-box">
      <div className="modal-header">
        <h3>Delete Category</h3>
        <button className="modal-close" onClick={onCancel}><IcoClose /></button>
      </div>
      <div className="modal-body">
        <div className="confirm-icon">🗑️</div>
        <p>Are you sure you want to delete <strong>"{name}"</strong>?</p>
      </div>
      <div className="modal-footer">
        <button className="btn-cancel" onClick={onCancel}>Cancel</button>
        <button className="btn-danger" onClick={onConfirm}>Yes, Delete</button>
      </div>
    </div>
  </div>
)

let _nextId = SEED.length + 1

const Categories: React.FC = () => {
  const { isDark, toggleTheme } = useTheme()
  const [categories, setCategories] = useState<Category[]>(SEED)
  const [search,     setSearch]     = useState('')
  const [showAdd,    setShowAdd]    = useState(false)
  const [editCat,    setEditCat]    = useState<Category | null>(null)
  const [deleteCat,  setDeleteCat]  = useState<Category | null>(null)
  const [viewMode,   setViewMode]   = useState<'cards' | 'table'>('cards')
  const [activeBubble, setActiveBubble] = useState<number | null>(null)

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  const activeCatData = activeBubble !== null ? categories.find(c => c.id === activeBubble) : null

  const handleAdd = (name: string, image: string | null, itemCount: number) => {
    setCategories(p => [...p, { id: _nextId++, name, image, itemCount }])
    setShowAdd(false)
  }

  const handleEdit = (name: string, image: string | null, itemCount: number) => {
    if (!editCat) return
    setCategories(p => p.map(c => c.id === editCat.id ? { ...c, name, image, itemCount } : c))
    setEditCat(null)
  }

  const handleDelete = () => {
    if (!deleteCat) return
    setCategories(p => p.filter(c => c.id !== deleteCat.id))
    setDeleteCat(null)
  }

  return (
    <div className="categories-page">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Categories</h1>
          <div className="page-sub">
            {categories.length} {categories.length === 1 ? 'category' : 'categories'}
          </div>
        </div>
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
      </div>

      {/* Category Bubbles - right-aligned strip below search bar */}
      <div className="bubbles-strip">
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`category-bubble${activeBubble === cat.id ? ' active' : ''}`}
            onClick={() => setActiveBubble(prev => prev === cat.id ? null : cat.id)}
            title={cat.name}
          >
            {cat.image
              ? <img src={cat.image} alt={cat.name} className="bubble-img" />
              : <span className="bubble-placeholder">{cat.name.charAt(0)}</span>
            }
          </button>
        ))}
      </div>

      {/* Category Items Popup */}
      {activeCatData && (
        <div className="cat-popup-overlay" onClick={() => setActiveBubble(null)}>
          <div className="cat-popup-box" onClick={e => e.stopPropagation()}>
            <div className="cat-popup-header">
              {activeCatData.image && <img src={activeCatData.image} alt={activeCatData.name} className="cat-popup-img" />}
              <div>
                <h3>{activeCatData.name}</h3>
                <span className="cat-popup-count">{activeCatData.itemCount} ITEMS</span>
              </div>
              <button className="modal-close" onClick={() => setActiveBubble(null)}><IcoClose /></button>
            </div>
            <div className="cat-popup-body">
              {Array.from({ length: activeCatData.itemCount }, (_, i) => (
                <div key={i} className="cat-popup-item">
                  <span className="cat-popup-item-icon">🍽️</span>
                  <span>{activeCatData.name} Item #{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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
        <div className="category-grid">
          {filtered.map((cat) => (
            <div key={cat.id} className="category-card">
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
                    <span className="card-id">#{cat.id}</span>
                  </div>
                  <div className="card-actions">
                    <button 
                      className="btn-card-action" 
                      onClick={() => setEditCat(cat)} 
                      title="Edit"
                    >
                      <IcoEdit />
                    </button>
                    <button 
                      className="btn-card-action delete" 
                      onClick={() => setDeleteCat(cat)} 
                      title="Delete"
                    >
                      <IcoTrash />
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
        <div className="table-container">
          <table className="category-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Image</th>
                <th>Category Name</th>
                <th>Items</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((cat) => (
                <tr key={cat.id}>
                  <td><span className="table-id">#{cat.id}</span></td>
                  <td>
                    <div className="table-img">
                      {cat.image 
                        ? <img src={cat.image} alt={cat.name} /> 
                        : <div style={{ fontSize: 10, color: '#94a3b8' }}>N/A</div>
                      }
                    </div>
                  </td>
                  <td><span className="table-name">{cat.name}</span></td>
                  <td><span className="table-badge">{cat.itemCount} ITEMS</span></td>
                  <td>
                    <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                      <button className="btn-table-action" onClick={() => setEditCat(cat)} title="Edit">
                        <IcoEdit />
                      </button>
                      <button className="btn-table-action delete" onClick={() => setDeleteCat(cat)} title="Delete">
                        <IcoTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAdd   && <CategoryModal mode="add"  onSave={handleAdd}  onClose={() => setShowAdd(false)} />}
      {editCat   && <CategoryModal mode="edit" initial={editCat}   onSave={handleEdit} onClose={() => setEditCat(null)} />}
      {deleteCat && <ConfirmDelete name={deleteCat.name} onConfirm={handleDelete} onCancel={() => setDeleteCat(null)} />}
    </div>
  )
}

export default Categories
