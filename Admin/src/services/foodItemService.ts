// ========================================
// Food Item Service - CRUD Operations
// ========================================

import { foodItemAPI } from '../utils/api'

// ========================================
// Types & Interfaces
// ========================================

export interface FoodItemRequestDto {
  name: string
  categoryId: number
  price: number
  status: 'ACTIVE' | 'INACTIVE'
  stock: number
  description?: string
  imageUrl?: string
  sku?: string
}

export interface FoodItemResponseDto {
  foodItemId: number
  name: string
  categoryId: number
  categoryName?: string
  price: number
  status: 'ACTIVE' | 'INACTIVE'
  stock: number
  description?: string
  imageUrl?: string
  sku?: string
  createdAt?: string
  updatedAt?: string
}

export interface FoodItemResponseWithMessDto {
  message: string
  statusCode: number
  data?: FoodItemResponseDto
}

export interface FoodItemListResponseDto {
  message: string
  statusCode: number
  data: FoodItemResponseDto[]
}

// ========================================
// Food Item Service
// ========================================

class FoodItemService {
  /**
   * Create a new food item (accepts FormData for file upload)
   */
  async createFoodItem(foodItem: FoodItemRequestDto | FormData) {
    return foodItemAPI.create(foodItem)
  }

  /**
   * Get all food items
   */
  async getAllFoodItems() {
    return foodItemAPI.getAll()
  }

  /**
   * Get food item by ID
   */
  async getFoodItemById(id: number) {
    return foodItemAPI.getById(id)
  }

  /**
   * Update food item (accepts FormData for file upload)
   */
  async updateFoodItem(id: number, foodItem: FoodItemRequestDto | FormData) {
    return foodItemAPI.update(id, foodItem)
  }

  /**
   * Delete food item
   */
  async deleteFoodItem(id: number) {
    return foodItemAPI.delete(id)
  }
}

export const foodItemService = new FoodItemService()
export default foodItemService
