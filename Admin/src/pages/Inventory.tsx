import React from 'react'

interface InventoryItem {
  id: string
  ingredient: string
  unit: string
  inStock: number
  reorderPoint: number
  status: 'Healthy' | 'Low' | 'Critical'
}

const INVENTORY_ITEMS: InventoryItem[] = [
  { id: 'INV-001', ingredient: 'Chicken Breast', unit: 'kg', inStock: 28, reorderPoint: 12, status: 'Healthy' },
  { id: 'INV-002', ingredient: 'Basmati Rice', unit: 'kg', inStock: 18, reorderPoint: 10, status: 'Healthy' },
  { id: 'INV-003', ingredient: 'Fresh Cream', unit: 'L', inStock: 6, reorderPoint: 8, status: 'Low' },
  { id: 'INV-004', ingredient: 'Cheddar Cheese', unit: 'kg', inStock: 4, reorderPoint: 7, status: 'Low' },
  { id: 'INV-005', ingredient: 'Tomato Puree', unit: 'L', inStock: 3, reorderPoint: 6, status: 'Critical' },
  { id: 'INV-006', ingredient: 'Olive Oil', unit: 'L', inStock: 15, reorderPoint: 8, status: 'Healthy' },
]

const Inventory: React.FC = () => {
  const healthy = INVENTORY_ITEMS.filter((item) => item.status === 'Healthy').length
  const low = INVENTORY_ITEMS.filter((item) => item.status === 'Low').length
  const critical = INVENTORY_ITEMS.filter((item) => item.status === 'Critical').length

  return (
    <div className="inventory-page">
      <div className="inventory-head">
        <div>
          <h1>Inventory</h1>
          <p>Stock monitoring and supply status</p>
        </div>
        <button className="food-primary-btn">+ Add Item</button>
      </div>

      <div className="inventory-metrics">
        <article className="inventory-metric-card">
          <span>Total Ingredients</span>
          <strong>{INVENTORY_ITEMS.length}</strong>
        </article>
        <article className="inventory-metric-card good">
          <span>Healthy Stock</span>
          <strong>{healthy}</strong>
        </article>
        <article className="inventory-metric-card low">
          <span>Needs Attention</span>
          <strong>{low + critical}</strong>
        </article>
      </div>

      <div className="inventory-table-wrap">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Ingredient</th>
              <th>Current Stock</th>
              <th>Reorder Point</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {INVENTORY_ITEMS.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.ingredient}</td>
                <td>
                  {item.inStock} {item.unit}
                </td>
                <td>
                  {item.reorderPoint} {item.unit}
                </td>
                <td>
                  <span className={`inventory-status ${item.status.toLowerCase()}`}>{item.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Inventory
