import React from 'react'

const FoodProducts: React.FC = () => {
  return (
    <div className="food-products-page">
      <div className="empty-state">
        <div className="empty-state-icon">🍔</div>
        <h3>Food Products</h3>
        <p>Food product management will be available here. Add your menu items and assign them to categories.</p>
      </div>
    </div>
  )
}

export default FoodProducts
