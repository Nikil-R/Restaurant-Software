// ========================================
// Staff Service - CRUD Operations
// ========================================

import { staffAPI, shiftAPI } from '../utils/api'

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

export interface ShiftItem {
  shiftId: number
  staffName: string
  shiftDay: string
  startTime: string
  endTime: string
  isActive: boolean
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
   * Create a new staff member (POST with FormData)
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

  /**
   * Get staff by ID (with full details and shifts)
   */
  async getStaffById(id: number | string) {
    return staffAPI.getById(id)
  }

  /**
   * Get all shifts (to join with staff for Today's Shift column)
   */
  async getAllShifts() {
    return shiftAPI.getAll()
  }

  /**
   * Update staff data (PUT with JSON body).
   */
  async updateStaff(
    id: number | string,
    data: { name: string; email: string; role: string; phoneNumber?: string; status?: string; shifts?: string }
  ) {
    const payload: Record<string, any> = {
      name: data.name,
      email: data.email,
      role: data.role,
    }
    if (data.phoneNumber) payload.phoneNumber = data.phoneNumber
    if (data.status) payload.status = data.status
    if (data.shifts) payload.shifts = data.shifts
    return staffAPI.update(id, payload)
  }

  /**
   * Update staff avatar separately (PATCH /avatar with multipart)
   */
  async updateStaffAvatar(id: number | string, file: File) {
    return staffAPI.updateAvatar(id, file)
  }

  /**
   * Soft-delete a staff member (DELETE)
   */
  async deleteStaff(id: number | string) {
    return staffAPI.delete(id)
  }
}

export const staffService = new StaffService()
export default staffService
