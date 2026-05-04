import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTheme } from '../layouts/DashboardLayout'
import { useNavigate } from 'react-router-dom'
import { categoryService } from '../services/categoryService'

type ProductStatus = 'ACTIVE' | 'INACTIVE'

interface FoodProduct {
  id: number
  code: string
  name: string
  category: string
  price: number
  status: ProductStatus
  stock: number
  image: string | null
}

interface ProductFormState {
  name: string
  category_id: string
  price: string
  stock: string
  status: ProductStatus
  image: string | null
}

const LOW_STOCK_THRESHOLD = 10
const PAGE_SIZE = 8
const FOOD_ITEMS_URL = 'http://localhost:8083/api/v1/food-items'

const toFoodImageUrl = (name: string) => {
  const normalized = name.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim() || 'food'
  const tags = normalized.split(/\s+/).slice(0, 3).join(',')
  const lock = Array.from(normalized).reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return `https://loremflickr.com/128/128/${tags}?lock=${lock}`
}

const INITIAL_PRODUCTS: FoodProduct[] = []

const FILTERS = ['All', 'Active', 'Inactive', 'Low Stock'] as const
type FilterType = (typeof FILTERS)[number]

const toCurrency = (value: number) => `$${value.toFixed(2)}`

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)

const FilterIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
)

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)

const EditIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
  </svg>
)

const DeleteIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
)

const SunIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4" />
    <line x1="12" y1="2" x2="12" y2="5" />
    <line x1="12" y1="19" x2="12" y2="22" />
    <line x1="2" y1="12" x2="5" y2="12" />
    <line x1="19" y1="12" x2="22" y2="12" />
    <line x1="4.93" y1="4.93" x2="7.05" y2="7.05" />
    <line x1="16.95" y1="16.95" x2="19.07" y2="19.07" />
    <line x1="16.95" y1="7.05" x2="19.07" y2="4.93" />
    <line x1="4.93" y1="19.07" x2="7.05" y2="16.95" />
  </svg>
)

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3c-.02.27-.04.54-.04.81A9 9 0 0 0 20.19 13c.27 0 .54-.01.81-.03z" />
  </svg>
)

const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
)

const ProductsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.29 7 12 12 20.71 7" />
    <line x1="12" y1="22" x2="12" y2="12" />
  </svg>
)

const ActiveMenuIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <polyline points="8 12 11 15 16 9" />
  </svg>
)

const LowStockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

const defaultForm = (): ProductFormState => ({
  name: '',
  category_id: '',
  price: '',
  stock: '',
  status: 'ACTIVE',
  image: null,
})

const getProductInitial = (name: string) => name.trim().charAt(0).toUpperCase() || 'P'

const FoodProducts: React.FC = () => {
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useTheme()
  const [products, setProducts] = useState<FoodProduct[]>(INITIAL_PRODUCTS)
  const [categories, setCategories] = useState<{id: number, name: string}[]>([])
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterType>('All')
  const [showFilterMenu, setShowFilterMenu] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<FoodProduct | null>(null)
  const [form, setForm] = useState<ProductFormState>(defaultForm)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const filterMenuRef = useRef<HTMLDivElement>(null)

  const totalProducts = products.length

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((p) => {
      const searchMatch =
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q)

      if (!searchMatch) return false

      if (activeFilter === 'All') return true
      if (activeFilter === 'Active') return p.status === 'ACTIVE'
      if (activeFilter === 'Inactive') return p.status === 'INACTIVE'
      return p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD
    })
  }, [products, search, activeFilter])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredProducts.slice(start, start + PAGE_SIZE)
  }, [filteredProducts, currentPage])

  const activeCount = products.filter((p) => p.status === 'ACTIVE').length
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD).length

  const openAddModal = () => {
    setEditingProduct(null)
    setForm(defaultForm())
    setShowModal(true)
  }

  const openEditModal = (product: FoodProduct) => {
    setEditingProduct(product)
    setForm({
      name: product.name,
      category_id: '', // Will just reset or fetch matched ID
      price: String(product.price),
      stock: String(product.stock),
      status: product.status,
      image: product.image,
    })
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingProduct(null)
  }

  const handleImageUpload = (file?: File) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result || '') }))
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    const parsedPrice = Number.parseFloat(form.price)
    const parsedStock = Number.parseInt(form.stock, 10) || 0
    const catId = Number.parseInt(form.category_id, 10)

    if (!form.name.trim() || Number.isNaN(parsedPrice) || Number.isNaN(catId)) {
      alert("Please fill all required fields (Name, Category, Price)")
      return
    }

    const isAvailable = form.status === 'ACTIVE'
    const formData = new FormData()
    formData.append('name', form.name.trim())
    formData.append('categoryId', String(catId))
    formData.append('price', String(parsedPrice))
    formData.append('type', 'VEG')
    formData.append('availableDineIn', String(isAvailable))
    formData.append('availableTakeaway', String(isAvailable))
    formData.append('availableDelivery', String(isAvailable))
    
    try {
      setIsSaving(true)
      const res = await fetch(FOOD_ITEMS_URL, {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const errorText = await res.text()
        throw new Error(errorText || 'API Request Failed')
      }

      alert('Food Item Added Successfully!')
      closeModal()
      fetchFoods()
      window.dispatchEvent(new Event('foodItemAdded'))
    } catch (err: any) {
      console.error(err)
      alert(err?.message || 'Failed to add food item.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }

  const handleAdminLogout = () => {
    localStorage.removeItem('isAdminLoggedIn')
    navigate('/', { replace: true })
  }

  const fetchFoods = async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const res = await fetch(FOOD_ITEMS_URL)
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json?.message || `Failed to load food items (${res.status})`)
      }

      const items = Array.isArray(json?.data) ? json.data : []
      if (!Array.isArray(items)) {
        throw new Error('Unexpected response format from food items API.')
      }

      setProducts(
        items.map((item: any) => ({
          id: item.foodItemId,
          code: item.sku || `SKU-${item.foodItemId}`,
          name: item.name || 'Untitled',
          category: item.category?.categoryName || 'Unknown',
          price: typeof item.price === 'number' ? item.price : Number(item.price) || 0,
          status: item.availableDineIn || item.availableTakeaway || item.availableDelivery ? 'ACTIVE' : 'INACTIVE',
          stock: item.availableDineIn || item.availableTakeaway || item.availableDelivery ? 20 : 0,
          image: item.imageUrl || null,
        }))
      )
    } catch (err: any) {
      console.error('Fetch items error', err)
      setErrorMessage(err?.message || 'Unable to load food items. Please try again.')
      setProducts([])
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCats = async () => {
    try {
      const response = await categoryService.getAllCategories()
      if (response.success && Array.isArray(response.data?.categoryResponse)) {
        setCategories(
          response.data.categoryResponse.map((c: any) => ({ id: c.categoryId, name: c.name }))
        )
      } else {
        console.warn('Category fetch returned unexpected payload', response)
      }
    } catch (e) {
      console.error('Fetch cats error', e)
    }
  }

  useEffect(() => {
    fetchFoods()
    fetchCats()

    const handleNewFoodItem = () => {
      fetchFoods()
    }

    window.addEventListener('foodItemAdded', handleNewFoodItem)
    return () => {
      window.removeEventListener('foodItemAdded', handleNewFoodItem)
    }
  }, [])

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!filterMenuRef.current) return
      if (!filterMenuRef.current.contains(event.target as Node)) {
        setShowFilterMenu(false)
      }
    }

    if (showFilterMenu) {
      document.addEventListener('mousedown', handleOutsideClick)
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [showFilterMenu])

  const maxStock = Math.max(...products.map((p) => p.stock), 1)
  const pageStart = filteredProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const pageEnd = Math.min(currentPage * PAGE_SIZE, filteredProducts.length)

  return (
    <div className="food-products-page">
      <header className="food-topbar">
        <div className="food-topbar-actions">
          <button
            className={`food-icon-btn food-theme-btn${isDark ? ' active' : ''}`}
            onClick={toggleTheme}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>
          <button className="food-logout-btn" onClick={handleAdminLogout} aria-label="Admin logout">
            <LogoutIcon /> Admin Logout
          </button>
        </div>
      </header>

      <section className="food-content-wrap">
        <div className="food-heading-row">
          <div>
            <h1>Food Products</h1>
            <p>Menu inventory management</p>
          </div>
        </div>

        <div className="food-stats-grid">
          <article className="food-stat-card">
            <div className="food-stat-main">
              <div className="food-stat-icon total">
                <ProductsIcon />
              </div>
              <div className="food-stat-copy">
                <span>Total Products</span>
                <strong>{totalProducts}</strong>
              </div>
              <button className="food-stat-inline-btn" onClick={openAddModal}>
                <PlusIcon /> Add Product
              </button>
            </div>
            <small>+12.5% vs last month</small>
          </article>

          <article className="food-stat-card">
            <div className="food-stat-main">
              <div className="food-stat-icon active">
                <ActiveMenuIcon />
              </div>
              <div className="food-stat-copy">
                <span>Active Menu</span>
                <strong>{activeCount}</strong>
              </div>
            </div>
            <small>95.1% availability rate</small>
          </article>

          <article className="food-stat-card">
            <div className="food-stat-main">
              <div className="food-stat-icon low">
                <LowStockIcon />
              </div>
              <div className="food-stat-copy">
                <span>Low Stock</span>
                <strong>{lowStockCount.toString().padStart(2, '0')}</strong>
              </div>
            </div>
            <small>{lowStockCount} items need restock</small>
          </article>
        </div>

        <div className="food-table-wrap">
          <table className="food-table">
            <thead>
              <tr className="food-table-tools-row">
                <th colSpan={6}>
                  <div className="food-heading-actions food-toolbar-row">
                    <div className="food-search-shell">
                      <SearchIcon />
                      <input
                        type="text"
                        placeholder="Search product..."
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value)
                          setCurrentPage(1)
                        }}
                      />
                    </div>
                    <div className="food-toolbar-actions">
                      <div className="food-filter-group" ref={filterMenuRef}>
                        <button
                          className="food-secondary-btn"
                          onClick={() => setShowFilterMenu((prev) => !prev)}
                          aria-label="Open product filters"
                        >
                          <FilterIcon /> Filter: {activeFilter}
                        </button>

                        {showFilterMenu && (
                          <div className="food-filter-menu">
                            {FILTERS.map((filter) => (
                              <button
                                key={filter}
                                className={`food-filter-option${activeFilter === filter ? ' active' : ''}`}
                                onClick={() => {
                                  setActiveFilter(filter)
                                  setCurrentPage(1)
                                  setShowFilterMenu(false)
                                }}
                              >
                                {filter}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </th>
              </tr>
              <tr>
                <th>Product Details</th>
                <th>Category</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Stock Level</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6}>
                    <div className="food-empty">Loading food items…</div>
                  </td>
                </tr>
              )}

              {!isLoading && errorMessage && (
                <tr>
                  <td colSpan={6}>
                    <div className="food-empty food-error">{errorMessage}</div>
                  </td>
                </tr>
              )}

              {!isLoading && !errorMessage && products.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="food-empty">No food items available. Please add a new item.</div>
                  </td>
                </tr>
              )}

              {!isLoading && !errorMessage && products.length > 0 && paginatedProducts.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="food-empty">No products matched your search or filter.</div>
                  </td>
                </tr>
              )}

              {paginatedProducts.map((product) => {
                const stockPercent = Math.max(4, (product.stock / maxStock) * 100)
                const stockClass = product.stock === 0 ? 'out' : product.stock <= LOW_STOCK_THRESHOLD ? 'low' : 'good'
                const productImage = product.image || toFoodImageUrl(product.name)

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="food-product-cell">
                        <div className="food-product-thumb">
                          {productImage ? (
                            <img src={productImage} alt={product.name} />
                          ) : (
                            <span>{getProductInitial(product.name)}</span>
                          )}
                        </div>
                        <div>
                          <div className="food-product-name">{product.name}</div>
                          <div className="food-product-code">{product.code}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`food-category-tag ${product.category.toLowerCase().replace(/\s+/g, '-')}`}>
                        {product.category}
                      </span>
                    </td>
                    <td className="food-price">{toCurrency(product.price)}</td>
                    <td>
                      <span className={`food-status ${product.status === 'ACTIVE' ? 'active' : 'inactive'}`}>
                        {product.status}
                      </span>
                    </td>
                    <td>
                      <div className="food-stock-cell">
                        <span className={`food-stock-text ${stockClass}`}>
                          {product.stock === 0 ? 'Out of stock' : `${product.stock} units`}
                        </span>
                        <div className="food-stock-track">
                          <div className={`food-stock-fill ${stockClass}`} style={{ width: `${stockPercent}%` }} />
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="food-actions" style={{ justifyContent: 'flex-end' }}>
                        <button className="food-table-btn" title="Edit" onClick={() => openEditModal(product)}>
                          <EditIcon />
                        </button>
                        <button className="food-table-btn delete" title="Delete" onClick={() => handleDelete(product.id)}>
                          <DeleteIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          <div className="food-table-footer">
            <span>
              SHOWING {pageStart} TO {pageEnd} OF {totalProducts} ENTRIES
            </span>
            <div className="food-pagination">
              <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                {'<'}
              </button>
              {Array.from({ length: totalPages }).slice(0, 4).map((_, i) => {
                const page = i + 1
                return (
                  <button
                    key={page}
                    className={currentPage === page ? 'active' : ''}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                )
              })}
              <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                {'>'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add Product'}</h3>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>Product Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-field">
                <label>Category</label>
                <select 
                  className="food-select"
                  value={form.category_id} 
                  onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                >
                  <option value="">Select a Category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                  {categories.length === 0 && <option value="2">Main Course (Fallback ID 2)</option>}
                </select>
              </div>
              <div className="form-field">
                <label>Price</label>
                <input type="text" inputMode="decimal" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} />
              </div>
              <div className="form-field">
                <label>Stock</label>
                <input type="text" inputMode="numeric" value={form.stock} onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))} />
              </div>
              <div className="form-field">
                <label>Status</label>
                <select
                  className="food-select"
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as ProductStatus }))}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
              <div className="form-field">
                <label>Product Image</label>
                {form.image ? (
                  <div className="img-preview-wrap">
                    <img src={form.image} alt="Product preview" className="img-preview" />
                    <button className="img-remove-btn" type="button" onClick={() => setForm((p) => ({ ...p, image: null }))}>
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="img-upload-area" onClick={() => fileInputRef.current?.click()}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handleImageUpload(e.target.files?.[0])}
                    />
                    <div className="img-upload-icon">📸</div>
                    <div className="img-upload-text">Upload product image</div>
                    <div className="img-upload-hint">PNG/JPG up to 5MB</div>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal} disabled={isSaving}>
                Cancel
              </button>
              <button className="btn-save" onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FoodProducts
