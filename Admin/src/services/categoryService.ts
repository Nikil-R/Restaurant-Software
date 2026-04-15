// ========================================
// Category Service - CRUD Operations
// ========================================

import { categoryAPI } from '../utils/api'

// ========================================
// Types & Interfaces
// ========================================

export enum CategoryType {
  KITCHEN_ITEM = 'KITCHEN_ITEM',
  FOOD_ITEM = 'FOOD_ITEM',
}

export interface CategoryRequest {
  name: string
  isActive: boolean
  displayOrder: number
  type: CategoryType
}

export interface CategoryResponse {
  message?: string
  statusCode?: number
  categoryId: number
  name: string
  isActive: boolean
  displayOrder: number
  type: string
  created_at?: string
  updated_at?: string
}

export interface CategorySingleResponse {
  categoryId: number
  name: string
  type: CategoryType
  displayOrder: number
  isActive: boolean
}

export interface CategoryListResponse {
  message: string
  status: number
  categoryResponse: CategorySingleResponse[]
}

export interface CategoryActionResponse {
  message: string
  status: number
}

// ========================================
// Category Service
// ========================================

class CategoryService {
  /**
   * Create a new category
   */
  async createCategory(category: CategoryRequest) {
    return categoryAPI.create(category);
  }

  /**
   * Get all categories
   */
  async getAllCategories() {
    return categoryAPI.getAll();
  }

  /**
   * Get category by ID
   */
  async getCategoryById(id: number) {
    return categoryAPI.getById(id);
  }

  /**
   * Update category
   */
  async updateCategory(id: number, category: CategoryRequest) {
    return categoryAPI.update(id, category);
  }

  /**
   * Delete category
   */
  async deleteCategory(id: number) {
    return categoryAPI.delete(id);
  }

  /**
   * Update display order only
   */
  async updateDisplayOrder(id: number, displayOrder: number) {
    return categoryAPI.updateDisplayOrder(id, displayOrder);
  }
}

export const categoryService = new CategoryService()
export default categoryService
