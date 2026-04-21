// ========================================
// Staff Service - CRUD Operations
// ========================================

import { staffAPI } from '../utils/api'

// ========================================
// Types & Interfaces
// ========================================

export interface StaffItem {
  staffId: number
  name: string
  email: string
  role: string
  status: string
  avatarUrl: string
  isActive: boolean
  phoneNumber: string
}

export interface StaffRequest {
  name: string
  email: string
  role: string
  phoneNumber: string
  file?: File
  shifts?: string
}

// ========================================
// Staff Service
// ========================================

class StaffService {
  /**
   * Create a new staff member
   */
  async createStaff(formData: FormData) {
    return staffAPI.create(formData)
  }

  /**
   * Get all staff members
   */
  async getAllStaff() {
    return staffAPI.getAll()
  }
}

export const staffService = new StaffService()
export default staffService
